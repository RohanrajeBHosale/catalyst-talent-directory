import Link from "next/link";

export default function ProfileNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold text-slate-900">Profile not found</h1>
      <p className="mt-2 text-slate-600">This profile may be awaiting review, hidden, or no longer listed.</p>
      <Link href="/" className="mt-6 inline-block font-semibold text-indigo-600 hover:underline">Browse the directory</Link>
    </div>
  );
}
