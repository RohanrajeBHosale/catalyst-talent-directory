import { Directory } from "@/components/Directory";
import { getPublicProfiles } from "@/lib/data";
import { filtersFromParams } from "@/lib/filters";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [profiles, params] = await Promise.all([getPublicProfiles(), searchParams]);
  const roleCount = new Set(profiles.flatMap((p) => p.target_roles)).size;
  const openNow = profiles.filter((p) => p.availability.some((a) => a === "Full-time" || a === "Internship")).length;

  return (
    <>
      <section className="border-b border-slate-200 bg-gradient-to-b from-indigo-50 to-slate-50">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
          {!isSupabaseConfigured && (
            <p className="mb-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900">
              Demo mode · showing fictional sample profiles
            </p>
          )}
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Find ChiEAC fellows ready for your next role
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600">
            Résumés, GitHub, portfolios and projects in one place. Filter by skill, tech stack, location and
            availability to find candidates in data, AI, software, security, cloud and product.
          </p>
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <div><dt className="inline text-slate-500">Candidates </dt><dd className="inline font-semibold text-slate-900">{profiles.length}</dd></div>
            <div><dt className="inline text-slate-500">Role areas </dt><dd className="inline font-semibold text-slate-900">{roleCount}</dd></div>
            <div><dt className="inline text-slate-500">Open to full-time or internships </dt><dd className="inline font-semibold text-slate-900">{openNow}</dd></div>
          </dl>
        </div>
      </section>
      <Directory profiles={profiles} initialFilters={filtersFromParams(params)} />
    </>
  );
}
