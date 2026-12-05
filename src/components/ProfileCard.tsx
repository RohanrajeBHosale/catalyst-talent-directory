import Link from "next/link";
import type { Profile } from "@/lib/types";
import { Avatar } from "./Avatar";
import { LinkIcon, Tag } from "./ui";

export function ProfileCard({ profile: p }: { profile: Profile }) {
  const topSkills = [...p.programming_languages, ...p.tech_stack, ...p.skills].slice(0, 6);
  const links = [
    p.linkedin_url && { kind: "linkedin" as const, href: p.linkedin_url, label: "LinkedIn" },
    p.github_url && { kind: "github" as const, href: p.github_url, label: "GitHub" },
    p.portfolio_url && { kind: "portfolio" as const, href: p.portfolio_url, label: "Portfolio" },
  ].filter(Boolean) as { kind: "linkedin" | "github" | "portfolio"; href: string; label: string }[];

  return (
    <article className="relative flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md">
      {p.featured_candidate && (
        <span className="absolute right-4 top-4">
          <Tag tone="amber">★ Featured</Tag>
        </span>
      )}
      <div className="flex items-start gap-4">
        <Avatar name={p.full_name} url={p.headshot_url} size={56} />
        <div className="min-w-0 pr-16">
          <h3 className="truncate text-base font-semibold text-slate-900">{p.full_name}</h3>
          <p className="mt-0.5 line-clamp-2 text-sm text-slate-600">{p.headline}</p>
          {p.location && <p className="mt-1 text-xs text-slate-500">📍 {p.location}{p.relocation_open ? " · open to relocation" : ""}</p>}
        </div>
      </div>

      {p.target_roles.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {p.target_roles.map((r) => (
            <Tag key={r} tone="indigo">{r}</Tag>
          ))}
        </div>
      )}

      {topSkills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {topSkills.map((s) => (
            <Tag key={s}>{s}</Tag>
          ))}
        </div>
      )}

      <p className="mt-3 text-xs text-slate-500">
        {[p.availability.join(", "), p.work_types.join(" / "), p.experience_level].filter(Boolean).join(" · ")}
      </p>

      <div className="mt-auto flex items-center justify-between gap-2 pt-5">
        <div className="flex items-center gap-1">
          {links.map((l) => (
            <a
              key={l.kind}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              aria-label={`${p.full_name} on ${l.label}`}
              title={l.label}
            >
              <LinkIcon kind={l.kind} />
            </a>
          ))}
        </div>
        <Link
          href={`/talent/${p.slug}`}
          className="rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-slate-700"
        >
          View profile<span className="sr-only">: {p.full_name}</span>
        </Link>
      </div>
    </article>
  );
}
