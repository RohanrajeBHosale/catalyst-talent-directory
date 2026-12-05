import { getPublicProfiles } from "@/lib/data";

export default async function Home() {
  const profiles = await getPublicProfiles();
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold">Catalyst Talent Directory</h1>
      <p className="mt-2 text-slate-600">{profiles.length} profiles loaded. Directory UI coming in Phase 2.</p>
    </div>
  );
}
