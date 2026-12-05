-- Tighten who can call the SECURITY DEFINER functions through the API.
-- The trigger function only ever runs as a trigger; nobody should call it directly.
revoke execute on function public.profiles_before_write() from public, anon, authenticated;

-- Only signed-in users need to ask "am I an admin?". RLS policies that use it are
-- all scoped to `authenticated`, and the trigger runs it as its owner.
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
