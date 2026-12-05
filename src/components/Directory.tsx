"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AVAILABILITY, EDUCATION_LEVELS, EXPERIENCE_LEVELS, ROLE_CATEGORIES, WORK_AUTHORIZATION, WORK_TYPES,
} from "@/lib/options";
import {
  BOOL_KEYS, EMPTY_FILTERS, LIST_KEYS, applyFilters, countActive, facet, filtersToQuery, type Filters,
} from "@/lib/filters";
import type { Profile } from "@/lib/types";
import { ProfileCard } from "./ProfileCard";
import { inputClass } from "./ui";

type ListKey = (typeof LIST_KEYS)[number];
type BoolKey = (typeof BOOL_KEYS)[number];
type Option = { value: string; count: number };

const LABELS: Record<ListKey | BoolKey, string> = {
  roles: "Target role",
  skills: "Skills",
  languages: "Programming languages",
  tech: "Tech stack",
  projectTypes: "Project type",
  experience: "Experience level",
  education: "Education level",
  availability: "Availability",
  workTypes: "Work type",
  workAuth: "Work authorization",
  relocation: "Open to relocation",
  hasGithub: "GitHub included",
  hasPortfolio: "Portfolio included",
  hasResume: "Resume uploaded",
};

function withCounts(fixed: readonly string[], counted: Option[]): Option[] {
  const map = new Map(counted.map((o) => [o.value, o.count]));
  return fixed.map((value) => ({ value, count: map.get(value) ?? 0 }));
}

export function Directory({ profiles, initialFilters }: { profiles: Profile[]; initialFilters: Filters }) {
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Keep the URL shareable without triggering a server round trip.
  useEffect(() => {
    const url = `${window.location.pathname}${filtersToQuery(filters)}`;
    window.history.replaceState(null, "", url);
  }, [filters]);

  const results = useMemo(() => applyFilters(profiles, filters), [profiles, filters]);
  const active = countActive(filters);

  const options = useMemo(() => {
    const counted = {
      roles: facet(profiles, (p) => p.target_roles),
      experience: facet(profiles, (p) => [p.experience_level ?? ""]),
      education: facet(profiles, (p) => [p.education_level ?? ""]),
      availability: facet(profiles, (p) => p.availability),
      workTypes: facet(profiles, (p) => p.work_types),
      workAuth: facet(profiles, (p) => [p.work_authorization ?? ""]),
    };
    return {
      roles: withCounts(ROLE_CATEGORIES, counted.roles),
      skills: facet(profiles, (p) => p.skills),
      languages: facet(profiles, (p) => p.programming_languages),
      tech: facet(profiles, (p) => p.tech_stack),
      projectTypes: facet(profiles, (p) => p.projects.map((pr) => pr.type ?? "")),
      experience: withCounts(EXPERIENCE_LEVELS, counted.experience),
      education: withCounts(EDUCATION_LEVELS, counted.education),
      availability: withCounts(AVAILABILITY, counted.availability),
      workTypes: withCounts(WORK_TYPES, counted.workTypes),
      workAuth: withCounts(WORK_AUTHORIZATION, counted.workAuth),
      locations: facet(profiles, (p) => [p.location]),
    } satisfies Record<ListKey | "locations", Option[]>;
  }, [profiles]);

  const toggle = (key: ListKey, value: string) =>
    setFilters((f) => ({
      ...f,
      [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value],
    }));

  const chips = [
    ...(filters.q ? [{ label: `“${filters.q}”`, clear: () => setFilters((f) => ({ ...f, q: "" })) }] : []),
    ...(filters.location ? [{ label: filters.location, clear: () => setFilters((f) => ({ ...f, location: "" })) }] : []),
    ...LIST_KEYS.flatMap((k) => filters[k].map((v) => ({ label: v, clear: () => toggle(k, v) }))),
    ...BOOL_KEYS.filter((k) => filters[k]).map((k) => ({
      label: LABELS[k],
      clear: () => setFilters((f) => ({ ...f, [k]: false })),
    })),
  ];

  const sidebar = (
    <div className="space-y-6">
      <div>
        <label htmlFor="location" className="mb-1.5 block text-sm font-semibold text-slate-900">Location</label>
        <select
          id="location"
          className={inputClass}
          value={filters.location}
          onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value }))}
        >
          <option value="">Any location</option>
          {options.locations.map((o) => (
            <option key={o.value} value={o.value}>{o.value} ({o.count})</option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-slate-900">Quick filters</legend>
        <div className="space-y-1.5">
          {BOOL_KEYS.map((k) => (
            <label key={k} className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
                checked={filters[k]}
                onChange={(e) => setFilters((f) => ({ ...f, [k]: e.target.checked }))}
              />
              {LABELS[k]}
            </label>
          ))}
        </div>
      </fieldset>

      <FacetGroup label={LABELS.workTypes} options={options.workTypes} selected={filters.workTypes} onToggle={(v) => toggle("workTypes", v)} />
      <FacetGroup label={LABELS.roles} options={options.roles} selected={filters.roles} onToggle={(v) => toggle("roles", v)} limit={11} />
      <FacetGroup label={LABELS.availability} options={options.availability} selected={filters.availability} onToggle={(v) => toggle("availability", v)} />
      <FacetGroup label={LABELS.languages} hint="matches all" options={options.languages} selected={filters.languages} onToggle={(v) => toggle("languages", v)} />
      <FacetGroup label={LABELS.tech} hint="matches all" options={options.tech} selected={filters.tech} onToggle={(v) => toggle("tech", v)} />
      <FacetGroup label={LABELS.skills} hint="matches all" options={options.skills} selected={filters.skills} onToggle={(v) => toggle("skills", v)} />
      <FacetGroup label={LABELS.projectTypes} options={options.projectTypes} selected={filters.projectTypes} onToggle={(v) => toggle("projectTypes", v)} />
      <FacetGroup label={LABELS.experience} options={options.experience} selected={filters.experience} onToggle={(v) => toggle("experience", v)} />
      <FacetGroup label={LABELS.education} options={options.education} selected={filters.education} onToggle={(v) => toggle("education", v)} />
      <FacetGroup label={LABELS.workAuth} hint="optional, shared by member" options={options.workAuth} selected={filters.workAuth} onToggle={(v) => toggle("workAuth", v)} />
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
      <div className="sticky top-16 z-20 -mx-4 border-b border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              aria-label="Search talent"
              placeholder="Search by name, skill, tool, role or project…"
              className={`${inputClass} pl-9 py-2.5`}
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 lg:hidden"
              onClick={() => setShowMobileFilters((s) => !s)}
              aria-expanded={showMobileFilters}
            >
              Filters{active ? ` (${active})` : ""}
            </button>
            <label htmlFor="sort" className="sr-only">Sort</label>
            <select
              id="sort"
              className={`${inputClass} w-auto py-2.5`}
              value={filters.sort}
              onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value as Filters["sort"] }))}
            >
              <option value="featured">Featured first</option>
              <option value="newest">Newest</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
        </div>
        {chips.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={c.clear}
                className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                aria-label={`Remove filter ${c.label}`}
              >
                {c.label} <span aria-hidden="true">×</span>
              </button>
            ))}
            <button type="button" className="text-xs font-medium text-slate-600 underline" onClick={() => setFilters(EMPTY_FILTERS)}>
              Clear all
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className={`${showMobileFilters ? "block" : "hidden"} rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-40 lg:block lg:max-h-[calc(100vh-11rem)] lg:overflow-y-auto`}>
          {sidebar}
        </aside>

        <section aria-live="polite">
          <p className="mb-4 text-sm text-slate-600">
            <span className="font-semibold text-slate-900">{results.length}</span> of {profiles.length} candidates
          </p>
          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="font-medium text-slate-900">No candidates match these filters.</p>
              <p className="mt-1 text-sm text-slate-600">Try removing a filter or searching a broader term.</p>
              <button type="button" onClick={() => setFilters(EMPTY_FILTERS)} className="mt-4 text-sm font-semibold text-indigo-600 hover:underline">
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((p) => (
                <ProfileCard key={p.id} profile={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function FacetGroup({
  label, hint, options, selected, onToggle, limit = 8,
}: {
  label: string;
  hint?: string;
  options: Option[];
  selected: string[];
  onToggle: (value: string) => void;
  limit?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  if (options.length === 0) return null;
  // Always show selected values even when collapsed.
  const visible = expanded ? options : options.filter((o, i) => i < limit || selected.includes(o.value));
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-slate-900">
        {label} {hint && <span className="font-normal text-slate-400">· {hint}</span>}
      </legend>
      <div className="space-y-1.5">
        {visible.map((o) => (
          <label key={o.value} className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
              checked={selected.includes(o.value)}
              onChange={() => onToggle(o.value)}
            />
            <span className="flex-1">{o.value}</span>
            <span className="text-xs text-slate-400">{o.count}</span>
          </label>
        ))}
      </div>
      {options.length > limit && (
        <button type="button" onClick={() => setExpanded((e) => !e)} className="mt-2 text-xs font-semibold text-indigo-600 hover:underline">
          {expanded ? "Show fewer" : `Show all ${options.length}`}
        </button>
      )}
    </fieldset>
  );
}
