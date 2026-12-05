"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  AVAILABILITY, EDUCATION_LEVELS, EXPERIENCE_LEVELS, PROJECT_TYPES, ROLE_CATEGORIES, SUGGESTED_LANGUAGES,
  SUGGESTED_SKILLS, SUGGESTED_TECH, WORK_AUTHORIZATION, WORK_TYPES,
} from "@/lib/options";
import { createClient } from "@/lib/supabase/client";
import type { Profile, ProfileInput, Project } from "@/lib/types";
import { normalizeUrl, validateProfile, type FieldErrors } from "@/lib/validate";
import { Avatar } from "./Avatar";
import { TagInput } from "./TagInput";
import { buttonClass, inputClass, secondaryButtonClass } from "./ui";

function toInput(p: Profile | null, email: string): ProfileInput {
  return {
    full_name: p?.full_name ?? "",
    headline: p?.headline ?? "",
    bio: p?.bio ?? "",
    location: p?.location ?? "",
    email: p?.email ?? email,
    linkedin_url: p?.linkedin_url ?? "",
    github_url: p?.github_url ?? "",
    portfolio_url: p?.portfolio_url ?? "",
    resume_url: p?.resume_url ?? null,
    headshot_url: p?.headshot_url ?? null,
    skills: p?.skills ?? [],
    programming_languages: p?.programming_languages ?? [],
    tech_stack: p?.tech_stack ?? [],
    target_roles: p?.target_roles ?? [],
    target_job_titles: p?.target_job_titles ?? [],
    projects: p?.projects ?? [],
    education: p?.education ?? "",
    education_level: p?.education_level ?? "",
    experience_level: p?.experience_level ?? "",
    work_types: p?.work_types ?? [],
    relocation_open: p?.relocation_open ?? false,
    availability: p?.availability ?? [],
    work_authorization: p?.work_authorization ?? "",
  };
}

function Field({ label, htmlFor, error, hint, children }: { label: string; htmlFor: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      {hint && <p className="mb-1.5 text-xs text-slate-500">{hint}</p>}
      {children}
      {error && <p className="mt-1 text-xs text-rose-700">{error}</p>}
    </div>
  );
}

function CheckGroup({ legend, options, value, onChange, error }: { legend: string; options: readonly string[]; value: string[]; onChange: (v: string[]) => void; error?: string }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-slate-700">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <label key={o} className={`cursor-pointer rounded-full border px-3 py-1 text-sm ${on ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-indigo-400"}`}>
              <input type="checkbox" className="sr-only" checked={on} onChange={() => onChange(on ? value.filter((v) => v !== o) : [...value, o])} />
              {o}
            </label>
          );
        })}
      </div>
      {error && <p className="mt-1 text-xs text-rose-700">{error}</p>}
    </fieldset>
  );
}

function Card({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

export function ProfileForm({
  profile, userId, userEmail, mode,
}: {
  profile: Profile | null;
  /** Owner of the storage folder for uploads. */
  userId: string;
  userEmail: string;
  mode: "member" | "admin";
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProfileInput>(() => toInput(profile, userEmail));
  const [headshot, setHeadshot] = useState<File | null>(null);
  const [resume, setResume] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof ProfileInput>(key: K, value: ProfileInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  };

  const setProject = (i: number, patch: Partial<Project>) =>
    set("projects", form.projects.map((p, idx) => (idx === i ? { ...p, ...patch } : p)));

  const localPreview = useMemo(() => (headshot ? URL.createObjectURL(headshot) : null), [headshot]);
  useEffect(() => () => { if (localPreview) URL.revokeObjectURL(localPreview); }, [localPreview]);
  const headshotPreview = localPreview ?? form.headshot_url;

  async function upload(bucket: "headshots" | "resumes", file: File) {
    const supabase = createClient();
    const ext = file.name.split(".").pop()?.toLowerCase() || (bucket === "resumes" ? "pdf" : "jpg");
    const path = `${userId}/${bucket === "headshots" ? "headshot" : "resume"}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: true });
    if (error) throw new Error(`Upload failed: ${error.message}`);
    return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    const cleaned: ProfileInput = {
      ...form,
      full_name: form.full_name.trim(),
      headline: form.headline.trim(),
      bio: form.bio.trim(),
      location: form.location.trim(),
      email: form.email.trim(),
      education: form.education.trim(),
      linkedin_url: normalizeUrl(form.linkedin_url),
      github_url: normalizeUrl(form.github_url),
      portfolio_url: normalizeUrl(form.portfolio_url),
      education_level: form.education_level || null,
      experience_level: form.experience_level || null,
      work_authorization: form.work_authorization || null,
      projects: form.projects
        .filter((p) => p.title.trim() || p.url?.trim() || p.description?.trim())
        .map((p) => ({
          title: p.title.trim(),
          url: normalizeUrl(p.url) ?? undefined,
          description: p.description?.trim() || undefined,
          type: p.type || undefined,
        })),
    };

    const found = validateProfile(cleaned, { headshot, resume });
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById("form-errors")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSaving(true);
    try {
      if (headshot) cleaned.headshot_url = await upload("headshots", headshot);
      if (resume) cleaned.resume_url = await upload("resumes", resume);

      const supabase = createClient();
      const { error } = profile
        ? await supabase.from("profiles").update(cleaned).eq("id", profile.id)
        : await supabase.from("profiles").insert({ ...cleaned, owner_id: userId });
      if (error) throw new Error(error.message);

      setHeadshot(null);
      setResume(null);
      setForm(cleaned);
      setSaved(true);
      router.refresh();
      if (mode === "admin") router.push("/admin");
      else window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const errorCount = Object.keys(errors).length;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div id="form-errors">
        {errorCount > 0 && (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            <p className="font-semibold">Please fix {errorCount} {errorCount === 1 ? "field" : "fields"} below:</p>
            <ul className="mt-1 list-disc pl-5">
              {Object.values(errors).map((m) => <li key={m}>{m}</li>)}
            </ul>
          </div>
        )}
        {serverError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">{serverError}</div>}
        {saved && (
          <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            {mode === "admin" ? "Profile saved." : "Saved! Your profile is in the review queue. ChiEAC will publish it after a quick check."}
          </div>
        )}
      </div>

      <Card title="The basics" description="This is what recruiters see first on your directory card.">
        <div className="flex items-center gap-5">
          <Avatar name={form.full_name || "?"} url={headshotPreview ?? null} size={80} />
          <Field label="Headshot" htmlFor="headshot" hint="JPG, PNG or WebP, up to 2 MB. A clear, friendly photo works best." error={errors.headshot}>
            <input id="headshot" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setHeadshot(e.target.files?.[0] ?? null)} className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-medium hover:file:bg-slate-200" />
          </Field>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name *" htmlFor="full_name" error={errors.full_name}>
            <input id="full_name" className={inputClass} value={form.full_name} onChange={(e) => set("full_name", e.target.value)} autoComplete="name" />
          </Field>
          <Field label="Location *" htmlFor="location" error={errors.location}>
            <input id="location" className={inputClass} value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="Chicago, IL" />
          </Field>
        </div>
        <Field label="Professional headline *" htmlFor="headline" error={errors.headline} hint="One line about what you do, e.g. “Data Analyst · SQL, Python & Power BI”.">
          <input id="headline" className={inputClass} value={form.headline} maxLength={160} onChange={(e) => set("headline", e.target.value)} />
        </Field>
        <Field label="Short bio *" htmlFor="bio" error={errors.bio} hint={`${form.bio.length}/2000 · What you're great at, what you've built, and what you're looking for.`}>
          <textarea id="bio" rows={5} className={inputClass} value={form.bio} maxLength={2000} onChange={(e) => set("bio", e.target.value)} />
        </Field>
      </Card>

      <Card title="Contact and links">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Contact email *" htmlFor="email" error={errors.email} hint="Shown on your public profile so recruiters can reach you.">
            <input id="email" type="email" className={inputClass} value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
          </Field>
          <Field label="LinkedIn" htmlFor="linkedin" error={errors.linkedin_url}>
            <input id="linkedin" className={inputClass} value={form.linkedin_url ?? ""} onChange={(e) => set("linkedin_url", e.target.value)} placeholder="linkedin.com/in/your-name" />
          </Field>
          <Field label="GitHub" htmlFor="github" error={errors.github_url}>
            <input id="github" className={inputClass} value={form.github_url ?? ""} onChange={(e) => set("github_url", e.target.value)} placeholder="github.com/your-handle" />
          </Field>
          <Field label="Portfolio website" htmlFor="portfolio" error={errors.portfolio_url}>
            <input id="portfolio" className={inputClass} value={form.portfolio_url ?? ""} onChange={(e) => set("portfolio_url", e.target.value)} placeholder="yourname.dev" />
          </Field>
        </div>
        <Field label="Résumé (PDF)" htmlFor="resume" error={errors.resume} hint="PDF up to 5 MB. Uploading a new file replaces the old link.">
          <div className="flex flex-wrap items-center gap-3">
            <input id="resume" type="file" accept="application/pdf" onChange={(e) => setResume(e.target.files?.[0] ?? null)} className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-medium hover:file:bg-slate-200" />
            {form.resume_url && !resume && (
              <>
                <a href={form.resume_url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-indigo-600 hover:underline">Current résumé ↗</a>
                <button type="button" className="text-sm text-slate-500 hover:text-rose-700" onClick={() => set("resume_url", null)}>Remove</button>
              </>
            )}
          </div>
        </Field>
      </Card>

      <Card title="What you're looking for">
        <CheckGroup legend="Role areas *" options={ROLE_CATEGORIES} value={form.target_roles} onChange={(v) => set("target_roles", v)} error={errors.target_roles} />
        <TagInput label="Target job titles" hint="e.g. Junior Data Analyst, Software Engineer I" value={form.target_job_titles} onChange={(v) => set("target_job_titles", v)} max={8} />
        <CheckGroup legend="Open to *" options={AVAILABILITY} value={form.availability} onChange={(v) => set("availability", v)} error={errors.availability} />
        <CheckGroup legend="Preferred work type *" options={WORK_TYPES} value={form.work_types} onChange={(v) => set("work_types", v)} error={errors.work_types} />
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={form.relocation_open} onChange={(e) => set("relocation_open", e.target.checked)} />
          I&apos;m open to relocating
        </label>
        <Field label="Work authorization (optional)" htmlFor="auth" hint="Only shared if you choose. Leave blank to keep it private.">
          <select id="auth" className={inputClass} value={form.work_authorization ?? ""} onChange={(e) => set("work_authorization", e.target.value)}>
            <option value="">Prefer not to share</option>
            {WORK_AUTHORIZATION.map((o) => <option key={o}>{o}</option>)}
          </select>
        </Field>
      </Card>

      <Card title="Skills and tools">
        <TagInput label="Programming languages" value={form.programming_languages} onChange={(v) => set("programming_languages", v)} suggestions={SUGGESTED_LANGUAGES} />
        <TagInput label="Tech stack and tools" value={form.tech_stack} onChange={(v) => set("tech_stack", v)} suggestions={SUGGESTED_TECH} />
        <TagInput label="Skills" hint="Methods and strengths, e.g. A/B testing, data visualization, user research." value={form.skills} onChange={(v) => set("skills", v)} suggestions={SUGGESTED_SKILLS} error={errors.skills} />
      </Card>

      <Card title="Experience and education">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Experience level" htmlFor="exp">
            <select id="exp" className={inputClass} value={form.experience_level ?? ""} onChange={(e) => set("experience_level", e.target.value)}>
              <option value="">Select…</option>
              {EXPERIENCE_LEVELS.map((o) => <option key={o}>{o}</option>)}
            </select>
          </Field>
          <Field label="Highest education level" htmlFor="edu-level">
            <select id="edu-level" className={inputClass} value={form.education_level ?? ""} onChange={(e) => set("education_level", e.target.value)}>
              <option value="">Select…</option>
              {EDUCATION_LEVELS.map((o) => <option key={o}>{o}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Education" htmlFor="education" hint="Degree or program and school, e.g. “B.S. Computer Science, UIC”.">
          <input id="education" className={inputClass} value={form.education} onChange={(e) => set("education", e.target.value)} />
        </Field>
      </Card>

      <Card title="Featured projects" description="Up to 6 projects. Link to a repo, live demo or write-up.">
        {errors.projects && <p className="text-xs text-rose-700">{errors.projects}</p>}
        {form.projects.map((p, i) => (
          <div key={i} className="space-y-3 rounded-xl border border-slate-200 p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
              <input aria-label={`Project ${i + 1} title`} className={inputClass} placeholder="Project title" value={p.title} onChange={(e) => setProject(i, { title: e.target.value })} />
              <select aria-label={`Project ${i + 1} type`} className={inputClass} value={p.type ?? ""} onChange={(e) => setProject(i, { type: e.target.value })}>
                <option value="">Project type…</option>
                {PROJECT_TYPES.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <input aria-label={`Project ${i + 1} link`} className={inputClass} placeholder="https://github.com/you/project" value={p.url ?? ""} onChange={(e) => setProject(i, { url: e.target.value })} />
            <textarea aria-label={`Project ${i + 1} description`} rows={2} className={inputClass} placeholder="One or two sentences: what it does and the result." value={p.description ?? ""} onChange={(e) => setProject(i, { description: e.target.value })} />
            <button type="button" className="text-sm text-slate-500 hover:text-rose-700" onClick={() => set("projects", form.projects.filter((_, idx) => idx !== i))}>
              Remove project
            </button>
          </div>
        ))}
        {form.projects.length < 6 && (
          <button type="button" className={secondaryButtonClass} onClick={() => set("projects", [...form.projects, { title: "", url: "", description: "", type: "" }])}>
            + Add project
          </button>
        )}
      </Card>

      <div className="sticky bottom-0 -mx-4 flex items-center justify-end gap-3 border-t border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        {mode === "member" && <p className="mr-auto hidden text-xs text-slate-500 sm:block">Saving sends your profile to ChiEAC for review before it appears publicly.</p>}
        <button type="submit" className={buttonClass} disabled={saving}>
          {saving ? "Saving…" : profile ? "Save changes" : "Submit profile for review"}
        </button>
      </div>
    </form>
  );
}
