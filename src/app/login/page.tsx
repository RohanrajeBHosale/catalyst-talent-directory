import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { SetupNotice } from "@/components/ui";
import { getCurrentUser } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/me";

  if (!isSupabaseConfigured) {
    return <div className="px-4 py-16"><SetupNotice what="sign-in" /></div>;
  }
  if (await getCurrentUser()) redirect(safeNext);

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Sign in</h1>
        <p className="mt-2 text-sm text-slate-600">
          ChiEAC members sign in to create or update their profile. Admins sign in to review profiles.
          We&apos;ll email you a one-time sign-in link, no password needed.
        </p>
        {error === "link" && (
          <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">
            That sign-in link expired or was already used. Request a new one below.
          </p>
        )}
        <LoginForm next={safeNext} />
      </div>
    </div>
  );
}
