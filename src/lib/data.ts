import "server-only";

import samples from "@/data/sample-profiles.json";
import { isSupabaseConfigured } from "./supabase/config";
import { createClient } from "./supabase/server";
import type { Profile } from "./types";

const sampleProfiles = samples as unknown as Profile[];

function sortForDirectory(list: Profile[]) {
  return [...list].sort(
    (a, b) =>
      Number(b.featured_candidate) - Number(a.featured_candidate) ||
      b.updated_at.localeCompare(a.updated_at),
  );
}

/** Approved profiles for the public directory. */
export async function getPublicProfiles(): Promise<Profile[]> {
  if (!isSupabaseConfigured) return sortForDirectory(sampleProfiles);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("profile_status", "approved")
    .order("featured_candidate", { ascending: false })
    .order("updated_at", { ascending: false });
  if (error) throw new Error(`Could not load profiles: ${error.message}`);
  return (data ?? []) as Profile[];
}

/** One profile by slug. RLS decides visibility: public sees approved, owners and admins see more. */
export async function getProfileBySlug(slug: string): Promise<Profile | null> {
  if (!isSupabaseConfigured) return sampleProfiles.find((p) => p.slug === slug) ?? null;
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").eq("slug", slug).maybeSingle();
  return (data as Profile | null) ?? null;
}

export async function getCurrentUser() {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

export async function getIsAdmin(): Promise<boolean> {
  if (!isSupabaseConfigured) return false;
  const supabase = await createClient();
  const { data } = await supabase.rpc("is_admin");
  return data === true;
}

export async function getMyProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").eq("owner_id", userId).maybeSingle();
  return (data as Profile | null) ?? null;
}

/** Every profile, for admins only (RLS returns only approved rows to anyone else). */
export async function getAllProfilesForAdmin(): Promise<Profile[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load profiles: ${error.message}`);
  return (data ?? []) as Profile[];
}

export async function getProfileByIdForAdmin(id: string): Promise<Profile | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  return (data as Profile | null) ?? null;
}
