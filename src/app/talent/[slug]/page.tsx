import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { LinkIcon, Tag } from "@/components/ui";
import { getProfileBySlug } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProfileBySlug(slug);
  return p ? { title: `${p.full_name} · ${p.headline}`, description: p.bio.slice(0, 160) } : { title: "Profile not found" };
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function TagList({ items, tone }: { items: string[]; tone?: "slate" | "indigo" }) {
  if (!items.length) return <p className="text-sm text-slate-400">Not listed</p>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((i) => (
        <Tag key={i} tone={tone}>{i}</Tag>
      ))}
    </div>
  );
}

export default async function TalentProfilePage({ params }: Props) {
  const { slug } = await params;
  const p = await getProfileBySlug(slug);
  if (!p) notFound();

  const links = [
    p.linkedin_url && { kind: "linkedin" as const, href: p.linkedin_url, label: "LinkedIn" },
    p.github_url && { kind: "github" as const, href: p.github_url, label: "GitHub" },
    p.portfolio_url && { kind: "portfolio" as const, href: p.portfolio_url, label: "Portfolio" },
    p.resume_url && { kind: "resume" as const, href: p.resume_url, label: "Résumé (PDF)" },
  ].filter(Boolean) as { kind: "linkedin" | "github" | "portfolio" | "resume"; href: string; label: string }[];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link href="/" className="text-sm font-medium text-indigo-600 hover:underline">← Back to directory</Link>

      {p.profile_status !== "approved" && (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
          This profile is <strong>{p.profile_status}</strong> and is not visible to the public. Only you and ChiEAC admins can see it.
        </p>
      )}

      <header className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <Avatar name={p.full_name} url={p.headshot_url} size={112} />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{p.full_name}</h1>
              {p.featured_candidate && <Tag tone="amber">★ Featured</Tag>}
            </div>
            <p className="mt-1 text-lg text-slate-700">{p.headline}</p>
            <p className="mt-2 text-sm text-slate-500">
              {[p.location && `📍 ${p.location}`, p.relocation_open && "Open to relocation", p.experience_level].filter(Boolean).join(" · ")}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`mailto:${p.email}?subject=${encodeURIComponent("Opportunity via Catalyst Talent Directory")}`}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <LinkIcon kind="email" /> Contact {p.full_name.split(" ")[0]}
              </a>
              {links.map((l) => (
                <a
                  key={l.kind}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <LinkIcon kind={l.kind} /> {l.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Section title="About">
            <p className="whitespace-pre-line text-slate-700">{p.bio || "No bio yet."}</p>
          </Section>

          <Section title="Featured projects">
            {p.projects.length === 0 ? (
              <p className="text-sm text-slate-400">No projects listed yet.</p>
            ) : (
              <ul className="space-y-4">
                {p.projects.map((pr, i) => (
                  <li key={`${pr.title}-${i}`} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {pr.url ? (
                          <a href={pr.url} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 hover:underline">
                            {pr.title} ↗
                          </a>
                        ) : (
                          pr.title
                        )}
                      </h3>
                      {pr.type && <Tag>{pr.type}</Tag>}
                    </div>
                    {pr.description && <p className="mt-1.5 text-sm text-slate-600">{pr.description}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Skills">
            <TagList items={p.skills} />
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Looking for">
            <TagList items={p.target_roles} tone="indigo" />
            {p.target_job_titles.length > 0 && (
              <p className="mt-3 text-sm text-slate-700">{p.target_job_titles.join(" · ")}</p>
            )}
          </Section>

          <Section title="Work preferences">
            <dl className="space-y-2 text-sm">
              <div><dt className="text-slate-500">Availability</dt><dd className="text-slate-900">{p.availability.join(", ") || "—"}</dd></div>
              <div><dt className="text-slate-500">Work type</dt><dd className="text-slate-900">{p.work_types.join(", ") || "—"}</dd></div>
              <div><dt className="text-slate-500">Relocation</dt><dd className="text-slate-900">{p.relocation_open ? "Open to relocating" : "Not open to relocating"}</dd></div>
              {p.work_authorization && (
                <div><dt className="text-slate-500">Work authorization</dt><dd className="text-slate-900">{p.work_authorization}</dd></div>
              )}
            </dl>
          </Section>

          <Section title="Languages & tech stack">
            <TagList items={[...p.programming_languages, ...p.tech_stack]} />
          </Section>

          <Section title="Education">
            <p className="text-sm text-slate-900">{p.education || "—"}</p>
            {p.education_level && <p className="mt-1 text-xs text-slate-500">{p.education_level}</p>}
          </Section>

          <Section title="Contact">
            <a href={`mailto:${p.email}`} className="break-all text-sm font-medium text-indigo-600 hover:underline">{p.email}</a>
          </Section>
        </div>
      </div>
    </div>
  );
}
