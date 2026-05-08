-- ════════════════════════════════════════════════════════════════
-- 012_security_hardening.sql
-- Fixes findings from Supabase security advisor:
--   - Revoke EXECUTE on SECURITY DEFINER functions from anon/authenticated
--     where those functions should ONLY run from triggers / service_role.
--   - Pin search_path on all plpgsql functions.
--   - Harden update_streak to use auth.uid() instead of trusting the argument.
-- ════════════════════════════════════════════════════════════════

-- ── set_updated_at: pin search_path ──
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ── Revoke RPC access on trigger-only functions ──
REVOKE ALL ON FUNCTION public.handle_new_user()          FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.create_flashcard_for_vocab() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_updated_at()           FROM PUBLIC, anon, authenticated;

-- ── Revoke RPC access on service-role-only functions ──
REVOKE ALL ON FUNCTION public.cleanup_stale_uploads() FROM PUBLIC, anon, authenticated;
GRANT  EXECUTE ON FUNCTION public.cleanup_stale_uploads() TO service_role;

-- ── Harden update_streak: remove user_id arg, derive from auth.uid() ──
-- The old (uuid) signature could be abused to increment other users' streaks.
DROP FUNCTION IF EXISTS public.update_streak(uuid);

CREATE OR REPLACE FUNCTION public.update_streak()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  caller_id uuid := auth.uid();
  last_date date;
BEGIN
  IF caller_id IS NULL THEN
    RAISE EXCEPTION 'update_streak: no authenticated user';
  END IF;

  SELECT streak_last_date INTO last_date
  FROM public.users
  WHERE id = caller_id;

  IF last_date = CURRENT_DATE THEN
    RETURN;
  ELSIF last_date = CURRENT_DATE - INTERVAL '1 day' THEN
    UPDATE public.users
      SET streak_current = streak_current + 1,
          streak_last_date = CURRENT_DATE
      WHERE id = caller_id;
  ELSE
    UPDATE public.users
      SET streak_current = 1,
          streak_last_date = CURRENT_DATE
      WHERE id = caller_id;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.update_streak() FROM PUBLIC, anon;
GRANT  EXECUTE ON FUNCTION public.update_streak() TO authenticated, service_role;
