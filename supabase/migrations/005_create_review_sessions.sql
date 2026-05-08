-- ════════════════════════════════════════════════════════════════
-- 005_create_review_sessions.sql
-- User review sessions. One row per 30-min session (or abandoned).
-- ════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.review_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  folder_ids uuid[] NOT NULL CHECK (cardinality(folder_ids) >= 1),
  status text NOT NULL DEFAULT 'in_progress'
    CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  score integer NOT NULL DEFAULT 0 CHECK (score >= 0),
  questions_total integer NOT NULL DEFAULT 0 CHECK (questions_total >= 0),
  questions_correct integer NOT NULL DEFAULT 0 CHECK (questions_correct >= 0),
  duration_seconds integer CHECK (duration_seconds >= 0),
  scheduled_duration_min integer NOT NULL DEFAULT 30
    CHECK (scheduled_duration_min BETWEEN 10 AND 60),
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  CONSTRAINT review_sessions_correct_le_total CHECK (questions_correct <= questions_total)
);

COMMENT ON TABLE public.review_sessions IS 'Review session records. folder_ids is array to support multi-folder sessions.';

-- ── Indexes ──
CREATE INDEX IF NOT EXISTS review_sessions_user_id_idx
  ON public.review_sessions(user_id);
CREATE INDEX IF NOT EXISTS review_sessions_user_started_idx
  ON public.review_sessions(user_id, started_at DESC);
CREATE INDEX IF NOT EXISTS review_sessions_status_idx
  ON public.review_sessions(status);
