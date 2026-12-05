import type { ProfileInput } from "./types";

export const HEADSHOT_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const HEADSHOT_MAX = 2 * 1024 * 1024;
export const RESUME_TYPES = ["application/pdf"];
export const RESUME_MAX = 5 * 1024 * 1024;

export type FieldErrors = Partial<Record<keyof ProfileInput | "headshot" | "resume", string>>;

/** Adds https:// when a member types "github.com/me". Empty stays null. */
export function normalizeUrl(raw: string | null | undefined): string | null {
  const v = (raw ?? "").trim();
  if (!v) return null;
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

function isUrl(v: string) {
  try {
    const u = new URL(v);
    return (u.protocol === "http:" || u.protocol === "https:") && u.hostname.includes(".");
  } catch {
    return false;
  }
}

export function validateProfile(
  input: ProfileInput,
  files: { headshot?: File | null; resume?: File | null } = {},
): FieldErrors {
  const e: FieldErrors = {};
  if (input.full_name.trim().length < 2) e.full_name = "Enter your full name.";
  if (input.headline.trim().length < 5) e.headline = "Add a short headline, like “Data Analyst · SQL & Power BI”.";
  if (input.headline.length > 160) e.headline = "Keep the headline under 160 characters.";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.email.trim())) e.email = "Enter a valid email address.";
  if (!input.location.trim()) e.location = "Add your city and state, e.g. “Chicago, IL”.";
  if (input.bio.trim().length < 40) e.bio = "Write at least a couple of sentences (40+ characters).";
  if (input.bio.length > 2000) e.bio = "Keep your bio under 2,000 characters.";
  if (input.target_roles.length === 0) e.target_roles = "Pick at least one role area.";
  if (input.skills.length + input.programming_languages.length + input.tech_stack.length === 0)
    e.skills = "Add at least one skill, language or tool.";
  if (input.availability.length === 0) e.availability = "Choose at least one type of opportunity.";
  if (input.work_types.length === 0) e.work_types = "Choose at least one work type.";

  const urlChecks: [keyof ProfileInput, string | null, string?][] = [
    ["linkedin_url", input.linkedin_url, "linkedin.com"],
    ["github_url", input.github_url, "github.com"],
    ["portfolio_url", input.portfolio_url],
  ];
  for (const [key, value, host] of urlChecks) {
    if (!value) continue;
    if (!isUrl(value)) e[key] = "Enter a valid link.";
    else if (host && !new URL(value).hostname.endsWith(host)) e[key] = `This should be a ${host} link.`;
  }

  input.projects.forEach((p, i) => {
    if (!p.title.trim()) e.projects = `Project ${i + 1} needs a title.`;
    else if (p.url && !isUrl(p.url)) e.projects = `Project “${p.title}” has an invalid link.`;
  });

  if (files.headshot) {
    if (!HEADSHOT_TYPES.includes(files.headshot.type)) e.headshot = "Headshot must be a JPG, PNG or WebP image.";
    else if (files.headshot.size > HEADSHOT_MAX) e.headshot = "Headshot must be 2 MB or smaller.";
  }
  if (files.resume) {
    if (!RESUME_TYPES.includes(files.resume.type)) e.resume = "Résumé must be a PDF.";
    else if (files.resume.size > RESUME_MAX) e.resume = "Résumé must be 5 MB or smaller.";
  }
  return e;
}
