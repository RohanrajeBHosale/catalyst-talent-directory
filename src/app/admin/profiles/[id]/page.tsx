import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProfileForm } from "@/components/ProfileForm";
import { getProfileByIdForAdmin } from "@/lib/data";
import { adminGate } from "../../guard";

export const metadata: Metadata = { title: "Edit profile" };

export default async function AdminEditProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const blocked = await adminGate(`/admin/profiles/${id}`);
  if (blocked) return blocked;

  const profile = await getProfileByIdForAdmin(id);
  if (!profile) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link href="/admin" className="text-sm font-medium text-indigo-600 hover:underline">← Back to dashboard</Link>
      <h1 className="mt-3 text-2xl font-bold text-slate-900">Edit {profile.full_name}</h1>
      <p className="mt-1 text-sm text-slate-600">
        Admin edits keep the profile&apos;s current status ({profile.profile_status}). Uploads go into the member&apos;s file folder.
      </p>
      <div className="mt-6">
        <ProfileForm profile={profile} userId={profile.owner_id ?? `admin-${profile.id}`} userEmail={profile.email} mode="admin" />
      </div>
    </div>
  );
}
