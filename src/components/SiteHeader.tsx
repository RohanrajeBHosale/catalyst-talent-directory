import Image from "next/image";
import Link from "next/link";
import { getCurrentUser, getIsAdmin } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function SiteHeader() {
  const user = await getCurrentUser();
  const isAdmin = user ? await getIsAdmin() : false;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/chieac-logo.webp" alt="ChiEAC" width={750} height={217} priority className="h-9 w-auto" />
          <span className="hidden border-l border-slate-200 pl-3 leading-tight sm:block">
            <span className="block text-sm font-bold text-brand-900">Catalyst Talent Directory</span>
            <span className="block text-xs text-slate-500">Data Science Alliance</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm font-medium text-slate-600 sm:gap-2">
          <Link href="/" className="rounded-md px-2.5 py-1.5 hover:bg-brand-50 hover:text-brand-900">Directory</Link>
          {isAdmin && (
            <Link href="/admin" className="rounded-md px-2.5 py-1.5 hover:bg-brand-50 hover:text-brand-900">Admin</Link>
          )}
          {user ? (
            <>
              <Link href="/me" className="rounded-md px-2.5 py-1.5 hover:bg-brand-50 hover:text-brand-900">My profile</Link>
              <form action="/auth/signout" method="post">
                <button className="rounded-md px-2.5 py-1.5 hover:bg-brand-50 hover:text-brand-900">Sign out</button>
              </form>
            </>
          ) : (
            <Link
              href={isSupabaseConfigured ? "/login?next=/me" : "/me"}
              className="rounded-sm bg-brand-700 px-3 py-1.5 font-semibold text-white hover:bg-brand-800"
            >
              Members: add your profile
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
