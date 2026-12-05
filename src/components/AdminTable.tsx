"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Profile, ProfileStatus } from "@/lib/types";
import { Avatar } from "./Avatar";
import { inputClass, secondaryButtonClass } from "./ui";

const TABS: { key: ProfileStatus | "all"; label: string }[] = [
  { key: "pending", label: "Needs review" },
  { key: "approved", label: "Published" },
  { key: "hidden", label: "Hidden" },
  { key: "rejected", label: "Changes requested" },
  { key: "all", label: "All" },
];

const BADGE: Record<ProfileStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  approved: "bg-emerald-100 text-emerald-900",
  hidden: "bg-slate-200 text-slate-700",
  rejected: "bg-rose-100 text-rose-900",
};

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export function AdminTable({ profiles }: { profiles: Profile[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<ProfileStatus | "all">(() => (profiles.some((p) => p.profile_status === "pending") ? "pending" : "all"));
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [, startTransition] = useTransition();

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: profiles.length };
    for (const p of profiles) c[p.profile_status] = (c[p.profile_status] ?? 0) + 1;
    return c;
  }, [profiles]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return profiles.filter(
      (p) =>
        (tab === "all" || p.profile_status === tab) &&
        (!q || [p.full_name, p.email, p.headline, p.location].join(" ").toLowerCase().includes(q)),
    );
  }, [profiles, tab, query]);

  async function update(p: Profile, patch: Partial<Pick<Profile, "profile_status" | "featured_candidate" | "admin_notes">>) {
    setBusyId(p.id);
    setError("");
    const { error } = await createClient().from("profiles").update(patch).eq("id", p.id);
    setBusyId(null);
    if (error) setError(`Couldn't update ${p.full_name}: ${error.message}`);
    else startTransition(() => router.refresh());
  }

  async function requestChanges(p: Profile) {
    const note = window.prompt(`What should ${p.full_name} change? (saved as an admin note)`, p.admin_notes ?? "");
    if (note === null) return;
    await update(p, { profile_status: "rejected", admin_notes: note || null });
  }

  async function remove(p: Profile) {
    if (!window.confirm(`Permanently delete ${p.full_name}'s profile? This can't be undone. Hiding is usually better.`)) return;
    setBusyId(p.id);
    const { error } = await createClient().from("profiles").delete().eq("id", p.id);
    setBusyId(null);
    if (error) setError(`Couldn't delete ${p.full_name}: ${error.message}`);
    else startTransition(() => router.refresh());
  }

  const action = "rounded-md px-2.5 py-1 text-xs font-semibold disabled:opacity-50";

  return (
    <div className="mt-6">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Needs review", counts.pending ?? 0],
          ["Published", counts.approved ?? 0],
          ["Featured", profiles.filter((p) => p.featured_candidate).length],
          ["Total profiles", profiles.length],
        ].map(([label, n]) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
            <dt className="text-xs font-medium text-slate-500">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold text-slate-900">{n}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" className="flex flex-wrap gap-1 rounded-xl bg-slate-200/60 p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${tab === t.key ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
            >
              {t.label} <span className="text-slate-400">{counts[t.key] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input type="search" aria-label="Search profiles" placeholder="Search name, email…" className={`${inputClass} w-56`} value={query} onChange={(e) => setQuery(e.target.value)} />
          <a href={`/admin/export${tab === "all" ? "" : `?status=${tab}`}`} className={secondaryButtonClass}>
            Export CSV
          </a>
        </div>
      </div>

      {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-800">{error}</p>}

      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Roles</th>
              <th className="px-4 py-3">Files</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-500">No profiles here.</td></tr>
            )}
            {rows.map((p) => {
              const busy = busyId === p.id;
              return (
                <tr key={p.id} className={busy ? "opacity-60" : ""}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={p.full_name} url={p.headshot_url} size={36} />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900">
                          {p.full_name} {p.featured_candidate && <span title="Featured" className="text-amber-500">★</span>}
                        </p>
                        <p className="max-w-xs truncate text-xs text-slate-500">{p.headline}</p>
                        <p className="text-xs text-slate-400">{p.email}</p>
                        {p.admin_notes && <p className="mt-1 max-w-xs text-xs italic text-rose-700">Note: {p.admin_notes}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${BADGE[p.profile_status]}`}>{p.profile_status}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{p.target_roles.join(", ") || "—"}</td>
                  <td className="px-4 py-3 text-xs">
                    <div className="flex flex-col gap-0.5">
                      {p.resume_url ? <a href={p.resume_url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">Résumé</a> : <span className="text-slate-400">No résumé</span>}
                      {p.github_url ? <a href={p.github_url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">GitHub</a> : <span className="text-slate-400">No GitHub</span>}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">{fmt(p.updated_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-1">
                      {p.profile_status !== "approved" && (
                        <button disabled={busy} onClick={() => update(p, { profile_status: "approved", admin_notes: null })} className={`${action} bg-emerald-600 text-white hover:bg-emerald-700`}>
                          Approve
                        </button>
                      )}
                      {p.profile_status === "pending" && (
                        <button disabled={busy} onClick={() => requestChanges(p)} className={`${action} bg-rose-50 text-rose-800 hover:bg-rose-100`}>
                          Request changes
                        </button>
                      )}
                      {p.profile_status !== "hidden" && (
                        <button disabled={busy} onClick={() => update(p, { profile_status: "hidden" })} className={`${action} bg-slate-100 text-slate-700 hover:bg-slate-200`}>
                          Hide
                        </button>
                      )}
                      <button disabled={busy} onClick={() => update(p, { featured_candidate: !p.featured_candidate })} className={`${action} bg-amber-50 text-amber-900 hover:bg-amber-100`}>
                        {p.featured_candidate ? "Unfeature" : "Feature"}
                      </button>
                      <Link href={`/admin/profiles/${p.id}`} className={`${action} bg-slate-100 text-slate-700 hover:bg-slate-200`}>Edit</Link>
                      <Link href={`/talent/${p.slug}`} className={`${action} text-indigo-600 hover:bg-indigo-50`}>View</Link>
                      <button disabled={busy} onClick={() => remove(p)} className={`${action} text-rose-700 hover:bg-rose-50`}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
