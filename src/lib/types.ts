export type ProfileStatus = "pending" | "approved" | "hidden" | "rejected";

export type Project = {
  title: string;
  url?: string;
  description?: string;
  type?: string;
};

export type Profile = {
  id: string;
  owner_id: string | null;
  slug: string;
  full_name: string;
  headline: string;
  bio: string;
  location: string;
  email: string;
  linkedin_url: string | null;
  github_url: string | null;
  portfolio_url: string | null;
  resume_url: string | null;
  headshot_url: string | null;
  skills: string[];
  programming_languages: string[];
  tech_stack: string[];
  target_roles: string[];
  target_job_titles: string[];
  projects: Project[];
  education: string;
  education_level: string | null;
  experience_level: string | null;
  work_types: string[];
  relocation_open: boolean;
  remote_open: boolean;
  availability: string[];
  work_authorization: string | null;
  profile_status: ProfileStatus;
  featured_candidate: boolean;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
};

/** Fields a member (or admin) can write through the profile form. */
export type ProfileInput = Omit<
  Profile,
  | "id"
  | "owner_id"
  | "slug"
  | "remote_open"
  | "profile_status"
  | "featured_candidate"
  | "admin_notes"
  | "created_at"
  | "updated_at"
>;
