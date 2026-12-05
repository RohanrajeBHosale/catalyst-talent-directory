-- Catalyst Talent Directory: initial schema
-- Tables, row-level security, triggers and storage buckets.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.profile_status as enum ('pending', 'approved', 'hidden', 'rejected');

-- ---------------------------------------------------------------------------
-- Admins: users listed here can review, edit, feature and hide any profile.
-- Add one with:  insert into public.admins (user_id) values ('<auth user uuid>');
-- ---------------------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

grant execute on function public.is_admin() to anon, authenticated;

create policy "Admins can see the admin list"
  on public.admins for select
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id                    uuid primary key default gen_random_uuid(),
  owner_id              uuid unique references auth.users (id) on delete set null,
  slug                  text unique,

  -- Identity and contact
  full_name             text not null check (char_length(full_name) between 2 and 120),
  headline              text not null check (char_length(headline) between 2 and 160),
  bio                   text not null default '' check (char_length(bio) <= 2000),
  location              text not null default '' check (char_length(location) <= 120),
  email                 text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),

  -- Links and files
  linkedin_url          text check (linkedin_url is null or linkedin_url ~* '^https?://'),
  github_url            text check (github_url is null or github_url ~* '^https?://'),
  portfolio_url         text check (portfolio_url is null or portfolio_url ~* '^https?://'),
  resume_url            text check (resume_url is null or resume_url ~* '^https?://'),
  headshot_url          text check (headshot_url is null or headshot_url ~* '^https?://'),

  -- Skills and goals
  skills                text[] not null default '{}',
  programming_languages text[] not null default '{}',
  tech_stack            text[] not null default '{}',
  target_roles          text[] not null default '{}',   -- role categories, e.g. 'Data Science'
  target_job_titles     text[] not null default '{}',   -- free text, e.g. 'Junior Data Analyst'

  -- Projects: [{ "title": "...", "url": "...", "description": "...", "type": "..." }]
  projects              jsonb not null default '[]'::jsonb check (jsonb_typeof(projects) = 'array'),

  -- Background
  education             text not null default '',
  education_level       text,
  experience_level      text,

  -- Work preferences
  work_types            text[] not null default '{}',   -- 'Remote', 'Hybrid', 'In-person'
  relocation_open       boolean not null default false,
  remote_open           boolean generated always as ('Remote' = any (work_types)) stored,
  availability          text[] not null default '{}',   -- 'Internship', 'Full-time', 'Contract', 'Volunteer'
  work_authorization    text,                           -- optional, only if the member chooses to share

  -- Moderation
  profile_status        public.profile_status not null default 'pending',
  featured_candidate    boolean not null default false,
  admin_notes           text,

  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index profiles_status_idx on public.profiles (profile_status);
create index profiles_featured_idx on public.profiles (featured_candidate) where featured_candidate;
create index profiles_skills_idx on public.profiles using gin (skills);
create index profiles_tech_stack_idx on public.profiles using gin (tech_stack);
create index profiles_target_roles_idx on public.profiles using gin (target_roles);

-- Slug and timestamps -------------------------------------------------------
create or replace function public.profiles_before_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  -- Only requests from regular API users are restricted. SQL editor, migrations,
  -- seeds and the service role (auth.role() not anon/authenticated) are trusted.
  restricted boolean := coalesce(auth.role(), '') in ('anon', 'authenticated') and not public.is_admin();
begin
  if tg_op = 'INSERT' then
    if new.slug is null or new.slug = '' then
      new.slug := trim(both '-' from regexp_replace(lower(new.full_name), '[^a-z0-9]+', '-', 'g'))
                  || '-' || substr(replace(new.id::text, '-', ''), 1, 6);
    end if;
    -- Members can't publish or feature themselves.
    if restricted then
      new.profile_status := 'pending';
      new.featured_candidate := false;
      new.admin_notes := null;
    end if;
  else
    new.updated_at := now();
    new.id := old.id;
    new.created_at := old.created_at;
    if restricted then
      -- Members editing their own profile send it back for review,
      -- and can't change moderation fields or ownership.
      new.owner_id := old.owner_id;
      new.slug := old.slug;
      new.featured_candidate := old.featured_candidate;
      new.admin_notes := old.admin_notes;
      new.profile_status := case when old.profile_status = 'hidden' then 'hidden'::public.profile_status
                                 else 'pending'::public.profile_status end;
    end if;
  end if;
  return new;
end;
$$;

create trigger profiles_before_write
  before insert or update on public.profiles
  for each row execute function public.profiles_before_write();

-- Row-level security ---------------------------------------------------------
alter table public.profiles enable row level security;

create policy "Anyone can read approved profiles"
  on public.profiles for select
  to anon, authenticated
  using (profile_status = 'approved');

create policy "Members can read their own profile"
  on public.profiles for select
  to authenticated
  using (owner_id = (select auth.uid()));

create policy "Members can create their own profile"
  on public.profiles for insert
  to authenticated
  with check (owner_id = (select auth.uid()));

create policy "Members can update their own profile"
  on public.profiles for update
  to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "Members can delete their own profile"
  on public.profiles for delete
  to authenticated
  using (owner_id = (select auth.uid()));

create policy "Admins can read all profiles"
  on public.profiles for select
  to authenticated
  using ((select public.is_admin()));

create policy "Admins can update all profiles"
  on public.profiles for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can delete profiles"
  on public.profiles for delete
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Storage: public buckets for headshots and resumes.
-- Each member uploads into a folder named after their user id.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('headshots', 'headshots', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('resumes',   'resumes',   true, 5242880, array['application/pdf'])
on conflict (id) do nothing;

create policy "Members upload into their own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('headshots', 'resumes')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Members update files in their own folder"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('headshots', 'resumes')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Members delete files in their own folder"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('headshots', 'resumes')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Admins manage all profile files"
  on storage.objects for all
  to authenticated
  using (bucket_id in ('headshots', 'resumes') and (select public.is_admin()))
  with check (bucket_id in ('headshots', 'resumes') and (select public.is_admin()));
