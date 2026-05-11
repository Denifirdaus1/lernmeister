-- 016_better_auth_users.sql
-- Adapt public.users for Better Auth (replaces Supabase Auth integration)

-- Drop the foreign key constraint from public.users to auth.users.
-- Better Auth manages its own user table; our public.users stores profile data.
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_id_fkey;

-- Drop the Supabase Auth auto-create trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Drop the trigger function (no longer needed with Better Auth)
DROP FUNCTION IF EXISTS handle_new_user();

-- Note: Better Auth will auto-create its own tables (user, account, session, verification).
-- Our public.users table links by UUID to Better Auth users via the application layer.
