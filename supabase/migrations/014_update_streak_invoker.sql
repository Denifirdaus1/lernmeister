-- ════════════════════════════════════════════════════════════════
-- 014_update_streak_invoker.sql
-- Switch update_streak() from SECURITY DEFINER → SECURITY INVOKER.
--
-- Rationale:
--   The caller's own UPDATE on public.users is already permitted by the
--   RLS policy users_update_own (auth.uid() = id). No elevated privileges
--   are required. Running as INVOKER eliminates the advisor warning and
--   subjects the function to the normal RLS enforcement path.
-- ════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.update_streak()
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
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
