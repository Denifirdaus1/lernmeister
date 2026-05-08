-- ════════════════════════════════════════════════════════════════
-- 001_create_users.sql
-- users table (mirrors auth.users) + generic updated_at trigger
-- + handle_new_user trigger + update_streak function
-- ════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  display_name text,
  avatar_url text,
  native_language text NOT NULL DEFAULT 'id',
  session_duration_min integer NOT NULL DEFAULT 30
    CHECK (session_duration_min BETWEEN 10 AND 60),
  streak_current integer NOT NULL DEFAULT 0 CHECK (streak_current >= 0),
  streak_last_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT users_email_unique UNIQUE (email)
);

COMMENT ON TABLE public.users IS 'Application-level user profile. Mirrors auth.users 1:1 via trigger.';

-- ── Generic updated_at trigger function (reused across tables) ──
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_updated_at_users ON public.users;
CREATE TRIGGER set_updated_at_users
BEFORE UPDATE ON public.users
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── Auto-create public.users row on auth.users insert (OAuth signup) ──
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, display_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name',
      split_part(NEW.email, '@', 1)
    ),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ── Streak update (called from review session completion) ──
CREATE OR REPLACE FUNCTION public.update_streak(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  last_date date;
BEGIN
  SELECT streak_last_date INTO last_date
  FROM public.users
  WHERE id = p_user_id;

  IF last_date = CURRENT_DATE THEN
    RETURN;  -- already reviewed today
  ELSIF last_date = CURRENT_DATE - INTERVAL '1 day' THEN
    UPDATE public.users
      SET streak_current = streak_current + 1,
          streak_last_date = CURRENT_DATE
      WHERE id = p_user_id;
  ELSE
    UPDATE public.users
      SET streak_current = 1,
          streak_last_date = CURRENT_DATE
      WHERE id = p_user_id;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.update_streak(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_streak(uuid) TO authenticated, service_role;
