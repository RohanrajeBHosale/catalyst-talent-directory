import { redirect } from "next/navigation";
import { SetupNotice } from "@/components/ui";
import { getCurrentUser, getIsAdmin } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/** Returns a page to render instead when the visitor isn't an admin, or null when they are. */
export async function adminGate(path: string) {
  if (!isSupabaseConfigured) return <div className="px-4 py-16"><SetupNotice what="the admin dashboard" /></div>;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(path)}`);
  if (!(await getIsAdmin())) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold text-slate-900">Admins only</h1>
        <p className="mt-2 text-slate-600">
          You&apos;re signed in as {user.email}, which isn&apos;t a ChiEAC admin account. Ask an existing admin to add you.
        </p>
      </div>
    );
  }
  return null;
}
