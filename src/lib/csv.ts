import type { Profile } from "./types";

const COLUMNS: [string, (p: Profile) => unknown][] = [
  ["id", (p) => p.id],
  ["full_name", (p) => p.full_name],
  ["headline", (p) => p.headline],
  ["email", (p) => p.email],
  ["location", (p) => p.location],
  ["profile_status", (p) => p.profile_status],
  ["featured_candidate", (p) => p.featured_candidate],
  ["target_roles", (p) => p.target_roles],
  ["target_job_titles", (p) => p.target_job_titles],
  ["skills", (p) => p.skills],
  ["programming_languages", (p) => p.programming_languages],
  ["tech_stack", (p) => p.tech_stack],
  ["experience_level", (p) => p.experience_level],
  ["education_level", (p) => p.education_level],
  ["education", (p) => p.education],
  ["availability", (p) => p.availability],
  ["work_types", (p) => p.work_types],
  ["relocation_open", (p) => p.relocation_open],
  ["remote_open", (p) => p.remote_open],
  ["work_authorization", (p) => p.work_authorization],
  ["linkedin_url", (p) => p.linkedin_url],
  ["github_url", (p) => p.github_url],
  ["portfolio_url", (p) => p.portfolio_url],
  ["resume_url", (p) => p.resume_url],
  ["headshot_url", (p) => p.headshot_url],
  ["project_titles", (p) => p.projects.map((x) => x.title)],
  ["project_urls", (p) => p.projects.map((x) => x.url ?? "")],
  ["bio", (p) => p.bio],
  ["admin_notes", (p) => p.admin_notes],
  ["created_at", (p) => p.created_at],
  ["updated_at", (p) => p.updated_at],
];

function cell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let s = Array.isArray(value) ? value.join("; ") : String(value);
  // Stop spreadsheet apps from treating member-entered text as a formula.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function profilesToCsv(profiles: Profile[]): string {
  const header = COLUMNS.map(([name]) => name).join(",");
  const rows = profiles.map((p) => COLUMNS.map(([, get]) => cell(get(p))).join(","));
  return "﻿" + [header, ...rows].join("\r\n") + "\r\n";
}
