# Catalyst Talent Directory

A searchable talent directory for **ChiEAC Data Science Alliance** members. Members create one profile with their résumé, GitHub, LinkedIn, portfolio, skills and projects. Recruiters search and filter everyone in one place. ChiEAC admins review every profile before it goes public.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (Postgres, Auth, Storage) · Vercel

## Features

| For | What they get |
| --- | --- |
| **Recruiters** | Public directory with full-text search and 15 filters (location, relocation, remote/hybrid/in-person, target role, skills, programming languages, tech stack, project type, experience, education, availability, work authorization, and whether GitHub, portfolio or résumé is included). Shareable filter URLs. Individual profile pages with a one-click contact button. |
| **Members** | Passwordless email sign-in, a guided profile form with validation, headshot and résumé uploads, a project editor, and a status banner showing whether the profile is in review, live, hidden or needs changes. |
| **Admins** | Review queue, approve / request changes / hide / feature / edit / delete, and CSV export of member data. |

Security is enforced in the database, not just the UI. Row-level security means the public only ever reads approved profiles. Members can only write their own row and files. A trigger stops members from publishing or featuring themselves and sends any edit back to review.

## Project structure

```
src/
  app/
    page.tsx                 Directory (search + filters)
    talent/[slug]/           Public profile page
    login/, auth/            Magic-link sign-in, callback, sign-out
    me/                      Member's own profile form
    admin/                   Dashboard, edit page, CSV export route
  components/                Directory, ProfileCard, ProfileForm, AdminTable, …
  lib/
    data.ts                  Data access (Supabase, or sample data in demo mode)
    filters.ts               Search/filter/sort logic + URL sync
    validate.ts              Profile validation rules
    csv.ts                   CSV export
    supabase/                Browser + server clients
  data/sample-profiles.json  12 fictional profiles
  proxy.ts                   Refreshes the auth session cookie
supabase/
  migrations/                Schema, RLS policies, trigger, storage buckets
  seed.sql                   Sample profiles (generated)
docs/                        Admin, member and recruiter guides
tests/                       Unit tests (node --test)
```

## Run it locally

Requires Node 20+.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without Supabase settings the app runs in **demo mode**: the directory and profile pages show the fictional sample profiles, and sign-in, member and admin pages explain how to connect a project.

## Connect Supabase

1. Create a project at [supabase.com](https://supabase.com) (the free tier is enough).
2. In **SQL Editor**, run `supabase/migrations/20261205000000_init.sql`, then optionally `supabase/seed.sql` for sample profiles. With the Supabase CLI you can run `supabase link` and then `supabase db push` instead.
3. In **Authentication → URL Configuration**, set the Site URL to your site (e.g. `http://localhost:3000` or your Vercel URL) and add `<site>/auth/callback` to Redirect URLs.
4. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key from **Project Settings → API**.
5. Make yourself an admin: sign in once at `/login`, then run in the SQL editor:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.org';
   ```
6. Restart `npm run dev`. An **Admin** link now appears in the header.

> Supabase's built-in email sender is rate-limited and meant for testing. Before launch, add a custom SMTP provider under **Authentication → Emails**.

## Deploy to Vercel

1. Push this repo to GitHub and import it in Vercel.
2. Add the environment variables `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `NEXT_PUBLIC_SITE_URL` (your production URL).
3. Deploy, then add `https://<your-domain>/auth/callback` to Supabase's Redirect URLs.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm test` | Unit tests for filtering, validation and CSV export |
| `npm run seed:generate` | Rebuild `supabase/seed.sql` from `src/data/sample-profiles.json` |

## Data model

One `profiles` row per member. It covers every field in the project brief, plus `programming_languages`, `target_job_titles`, `education_level`, `work_authorization`, `admin_notes` and `owner_id`, which links the row to the member's login. Projects are stored as a JSON array of `{ title, url, description, type }`, which replaces separate `project_titles` and `project_urls` columns. `remote_open` is generated from `work_types`. The CSV export still includes `project_titles` and `project_urls` columns.

`profile_status` is one of `pending`, `approved`, `hidden` or `rejected` (shown as "changes requested").

## Guides

- [Admin guide](docs/admin-guide.md)
- [Member submission guide](docs/member-guide.md)
- [Recruiter guide](docs/recruiter-guide.md)

## Releases

| Tag | Milestone |
| --- | --- |
| `v0.1.0-phase1` | Planning and database setup |
| `v0.2.0-phase2` | Talent directory, search and filters |
| `v0.3.0-phase3` | Profile pages, member submissions, admin review |
| `v1.0.0` | Documentation and launch-ready release |

## License

All rights reserved. Provided for review and evaluation only; any other use, by any organization, requires a separate paid agreement. See [LICENSE](LICENSE).
