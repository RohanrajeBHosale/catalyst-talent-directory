export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/**
 * When Supabase isn't configured the app runs in demo mode:
 * the directory and profile pages read bundled sample profiles,
 * and sign-in, submission and admin pages explain how to connect a project.
 */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
