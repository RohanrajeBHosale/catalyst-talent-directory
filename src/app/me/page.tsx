import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/ProfileForm";
import { SetupNotice } from "@/components/ui";
import { getCurrentUser, getMyProfile } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ProfileStatus } from "@/lib/types";

export const metadata: Metadata = { title: "My profile" };

const STATUS_COPY: Record<ProfileStatus, { tone: string; title: string; body: string }> = {
  pending: { tone: "border-amber-200 bg-amber-50 text-amber-900", title: "In review", body: "ChiEAC will review your profile and publish it to the directory. Any edit sends it back for a quick review." },
  approved: { tone: "border-emerald-200 bg-emerald-50 text-emerald-900", title: "Live in the directory", body: "Recruiters can find your profile. Saving changes sends it back for a quick review before the update goes live." },
  hidden: { tone: "border-slate-200 bg-slate-100 text-slate-800", title: "Hidden", body: "Your profile is hidden from the directory. Contact ChiEAC if you'd like it listed again." },
  rejected: { tone: "border-rose-200 bg-rose-50 text-rose-900", title: "Changes requested", body: "ChiEAC asked for changes before publishing. Update your profile and save to resubmit." },
};

export default async function MyProfilePage() {
  if (!isSupabaseConfigured) return <div className="px-4 py-16"><SetupNotice what="member profiles" /></div>;

  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/me");
  const profile = await getMyProfile(user.id);
  const status = profile ? STATUS_COPY[profile.profile_status] : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-slate-900">{profile ? "Edit your profile" : "Create your talent profile"}</h1>
      <p className="mt-1 text-sm text-slate-600">
        Fields marked * are required. Everything here is shown on your public profile once approved, except where noted.
      </p>

      {profile && status && (
        <div className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm ${status.tone}`}>
          <div>
            <p className="font-semibold">Status: {status.title}</p>
            <p className="mt-0.5">{status.body}</p>
          </div>
          <Link href={`/talent/${profile.slug}`} className="font-semibold underline">Preview profile</Link>
        </div>
      )}

      <div className="mt-6">
        <ProfileForm profile={profile} userId={user.id} userEmail={user.email ?? ""} mode="member" />
      </div>
    </div>
  );
}
