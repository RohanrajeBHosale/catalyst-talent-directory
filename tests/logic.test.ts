import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { applyFilters, EMPTY_FILTERS, filtersFromParams, filtersToQuery } from "../src/lib/filters.ts";
import { normalizeUrl, validateProfile } from "../src/lib/validate.ts";
import { profilesToCsv } from "../src/lib/csv.ts";
import type { Profile, ProfileInput } from "../src/lib/types.ts";

const profiles: Profile[] = JSON.parse(readFileSync(new URL("../src/data/sample-profiles.json", import.meta.url), "utf8"));

test("search matches every term across fields", () => {
  const r = applyFilters(profiles, { ...EMPTY_FILTERS, q: "python forecasting" });
  assert.deepEqual(r.map((p) => p.full_name), ["Amara Okafor"]);
});

test("languages must all match; roles match any", () => {
  const both = applyFilters(profiles, { ...EMPTY_FILTERS, languages: ["Python", "Go"] });
  assert.ok(both.every((p) => p.programming_languages.includes("Python") && p.programming_languages.includes("Go")));
  const roles = applyFilters(profiles, { ...EMPTY_FILTERS, roles: ["Cybersecurity", "UX/UI"] });
  assert.ok(roles.length >= 2);
  assert.ok(roles.every((p) => p.target_roles.some((r) => r === "Cybersecurity" || r === "UX/UI")));
});

test("boolean filters", () => {
  const r = applyFilters(profiles, { ...EMPTY_FILTERS, hasGithub: true, hasPortfolio: true, relocation: true });
  assert.ok(r.length > 0);
  assert.ok(r.every((p) => p.github_url && p.portfolio_url && p.relocation_open));
});

test("featured profiles sort first", () => {
  const r = applyFilters(profiles, EMPTY_FILTERS);
  const firstNonFeatured = r.findIndex((p) => !p.featured_candidate);
  assert.ok(r.slice(firstNonFeatured).every((p) => !p.featured_candidate));
});

test("filters round-trip through the URL", () => {
  const f = { ...EMPTY_FILTERS, q: "data", roles: ["AI/ML", "Data Science"], hasResume: true, sort: "name" as const };
  const params = Object.fromEntries(new URLSearchParams(filtersToQuery(f).slice(1)));
  assert.deepEqual(filtersFromParams(params), f);
});

const valid: ProfileInput = {
  full_name: "Test Person", headline: "Data Analyst · SQL", bio: "I analyze data for nonprofits and build dashboards people use.",
  location: "Chicago, IL", email: "test@example.com", linkedin_url: "https://www.linkedin.com/in/test", github_url: null,
  portfolio_url: null, resume_url: null, headshot_url: null, skills: ["SQL"], programming_languages: [], tech_stack: [],
  target_roles: ["Data Analytics"], target_job_titles: [], projects: [], education: "", education_level: null,
  experience_level: null, work_types: ["Remote"], relocation_open: false, availability: ["Full-time"], work_authorization: null,
};

test("valid profile has no errors", () => {
  assert.deepEqual(validateProfile(valid), {});
});

test("validation catches bad input", () => {
  const e = validateProfile({ ...valid, email: "nope", github_url: "https://gitlab.com/me", target_roles: [], bio: "short" });
  assert.ok(e.email && e.github_url && e.target_roles && e.bio);
});

test("file checks", () => {
  const big = { type: "image/png", size: 3 * 1024 * 1024 } as File;
  const doc = { type: "application/msword", size: 1000 } as File;
  const e = validateProfile(valid, { headshot: big, resume: doc });
  assert.ok(e.headshot && e.resume);
});

test("normalizeUrl adds https", () => {
  assert.equal(normalizeUrl("github.com/me"), "https://github.com/me");
  assert.equal(normalizeUrl("  "), null);
  assert.equal(normalizeUrl("http://x.com"), "http://x.com");
});

test("CSV escapes quotes, commas and formula injection", () => {
  const p = { ...profiles[0], full_name: '=HYPERLINK("x")', bio: 'Hi, "there"' };
  const csv = profilesToCsv([p]);
  const lines = csv.split("\r\n");
  assert.equal(lines.length, 3);
  assert.ok(lines[1].includes(`"'=HYPERLINK(""x"")"`));
  assert.ok(lines[1].includes(`"Hi, ""there"""`));
});
