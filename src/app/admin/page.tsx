import type { Metadata } from "next";
import { AdminTable } from "@/components/AdminTable";
import { getAllProfilesForAdmin } from "@/lib/data";
import { adminGate } from "./guard";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminPage() {
  const blocked = await adminGate("/admin");
  if (blocked) return blocked;

  const profiles = await getAllProfilesForAdmin();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">Review submissions, publish or hide profiles, and feature standout candidates.</p>
        </div>
      </div>
      <AdminTable profiles={profiles} />
    </div>
  );
}
