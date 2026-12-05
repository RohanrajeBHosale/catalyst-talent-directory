import type { Profile } from "./types";

export type Filters = {
  q: string;
  location: string;
  roles: string[];
  skills: string[];
  languages: string[];
  tech: string[];
  projectTypes: string[];
  experience: string[];
  education: string[];
  availability: string[];
  workTypes: string[];
  workAuth: string[];
  relocation: boolean;
  hasGithub: boolean;
  hasPortfolio: boolean;
  hasResume: boolean;
  sort: "featured" | "newest" | "name";
};

export const EMPTY_FILTERS: Filters = {
  q: "",
  location: "",
  roles: [],
  skills: [],
  languages: [],
  tech: [],
  projectTypes: [],
  experience: [],
  education: [],
  availability: [],
  workTypes: [],
  workAuth: [],
  relocation: false,
  hasGithub: false,
  hasPortfolio: false,
  hasResume: false,
  sort: "featured",
};

type ListKey = {
  [K in keyof Filters]: Filters[K] extends string[] ? K : never;
}[keyof Filters];
type BoolKey = { [K in keyof Filters]: Filters[K] extends boolean ? K : never }[keyof Filters];

export const LIST_KEYS: ListKey[] = [
  "roles", "skills", "languages", "tech", "projectTypes", "experience", "education", "availability", "workTypes", "workAuth",
];
export const BOOL_KEYS: BoolKey[] = ["relocation", "hasGithub", "hasPortfolio", "hasResume"];

const lower = (s: string) => s.toLowerCase();
const hasAll = (have: string[], want: string[]) => {
  const set = new Set(have.map(lower));
  return want.every((w) => set.has(lower(w)));
};
const hasAny = (have: string[], want: string[]) => {
  const set = new Set(have.map(lower));
  return want.some((w) => set.has(lower(w)));
};

function searchText(p: Profile) {
  return [
    p.full_name, p.headline, p.bio, p.location, p.education,
    ...p.skills, ...p.programming_languages, ...p.tech_stack, ...p.target_roles, ...p.target_job_titles,
    ...p.projects.flatMap((pr) => [pr.title, pr.description ?? "", pr.type ?? ""]),
  ]
    .join(" ")
    .toLowerCase();
}

/**
 * Within a group, roles/experience/etc. match ANY selected value.
 * Skills, languages and tech stack must match ALL selected values,
 * so "Python + SQL" narrows results the way recruiters expect.
 */
export function applyFilters(profiles: Profile[], f: Filters): Profile[] {
  const terms = f.q.toLowerCase().split(/\s+/).filter(Boolean);

  const result = profiles.filter((p) => {
    if (terms.length) {
      const text = searchText(p);
      if (!terms.every((t) => text.includes(t))) return false;
    }
    if (f.location && p.location !== f.location) return false;
    if (f.roles.length && !hasAny(p.target_roles, f.roles)) return false;
    if (f.skills.length && !hasAll(p.skills, f.skills)) return false;
    if (f.languages.length && !hasAll(p.programming_languages, f.languages)) return false;
    if (f.tech.length && !hasAll(p.tech_stack, f.tech)) return false;
    if (f.projectTypes.length && !hasAny(p.projects.map((pr) => pr.type ?? ""), f.projectTypes)) return false;
    if (f.experience.length && !f.experience.includes(p.experience_level ?? "")) return false;
    if (f.education.length && !f.education.includes(p.education_level ?? "")) return false;
    if (f.availability.length && !hasAny(p.availability, f.availability)) return false;
    if (f.workTypes.length && !hasAny(p.work_types, f.workTypes)) return false;
    if (f.workAuth.length && !f.workAuth.includes(p.work_authorization ?? "")) return false;
    if (f.relocation && !p.relocation_open) return false;
    if (f.hasGithub && !p.github_url) return false;
    if (f.hasPortfolio && !p.portfolio_url) return false;
    if (f.hasResume && !p.resume_url) return false;
    return true;
  });

  const sorters: Record<Filters["sort"], (a: Profile, b: Profile) => number> = {
    featured: (a, b) =>
      Number(b.featured_candidate) - Number(a.featured_candidate) || b.updated_at.localeCompare(a.updated_at),
    newest: (a, b) => b.created_at.localeCompare(a.created_at),
    name: (a, b) => a.full_name.localeCompare(b.full_name),
  };
  return result.sort(sorters[f.sort]);
}

export function countActive(f: Filters) {
  return (
    (f.q ? 1 : 0) +
    (f.location ? 1 : 0) +
    LIST_KEYS.reduce((n, k) => n + f[k].length, 0) +
    BOOL_KEYS.reduce((n, k) => n + (f[k] ? 1 : 0), 0)
  );
}

// URL <-> filters --------------------------------------------------------------

export function filtersFromParams(params: Record<string, string | string[] | undefined>): Filters {
  const get = (k: string) => {
    const v = params[k];
    return Array.isArray(v) ? v[0] ?? "" : v ?? "";
  };
  const f: Filters = { ...EMPTY_FILTERS, q: get("q"), location: get("location") };
  for (const k of LIST_KEYS) {
    const raw = get(k);
    f[k] = raw ? raw.split("|").filter(Boolean) : [];
  }
  for (const k of BOOL_KEYS) f[k] = get(k) === "1";
  const sort = get("sort");
  if (sort === "newest" || sort === "name") f.sort = sort;
  return f;
}

export function filtersToQuery(f: Filters): string {
  const sp = new URLSearchParams();
  if (f.q) sp.set("q", f.q);
  if (f.location) sp.set("location", f.location);
  for (const k of LIST_KEYS) if (f[k].length) sp.set(k, f[k].join("|"));
  for (const k of BOOL_KEYS) if (f[k]) sp.set(k, "1");
  if (f.sort !== "featured") sp.set("sort", f.sort);
  const s = sp.toString();
  return s ? `?${s}` : "";
}

/** Distinct values (with counts) present in the data, most common first. */
export function facet(profiles: Profile[], pick: (p: Profile) => string[]) {
  const counts = new Map<string, number>();
  for (const p of profiles) for (const v of new Set(pick(p).filter(Boolean))) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([value, count]) => ({ value, count }));
}
