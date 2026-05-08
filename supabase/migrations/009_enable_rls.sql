-- ════════════════════════════════════════════════════════════════
-- 009_enable_rls.sql
-- Row Level Security on ALL tables. Required from migration zero.
--
-- Pattern:
--   users: auth.uid() = id
--   all others: auth.uid() = user_id
--
-- Service role bypasses RLS — used by Edge Functions for trusted writes.
-- ════════════════════════════════════════════════════════════════

-- ── Enable RLS ──
ALTER TABLE public.users              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.folders            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_items    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upload_jobs        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_sessions    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_questions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcards         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcard_reviews  ENABLE ROW LEVEL SECURITY;

-- Defensive: force RLS even for table owners (except BYPASSRLS roles).
ALTER TABLE public.users              FORCE ROW LEVEL SECURITY;
ALTER TABLE public.folders            FORCE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_items    FORCE ROW LEVEL SECURITY;
ALTER TABLE public.upload_jobs        FORCE ROW LEVEL SECURITY;
ALTER TABLE public.review_sessions    FORCE ROW LEVEL SECURITY;
ALTER TABLE public.session_questions  FORCE ROW LEVEL SECURITY;
ALTER TABLE public.flashcards         FORCE ROW LEVEL SECURITY;
ALTER TABLE public.flashcard_reviews  FORCE ROW LEVEL SECURITY;

-- ════════════════════════════════════════════════════════════════
-- users — user can read/update only their own profile.
-- INSERT is handled by the handle_new_user() trigger (SECURITY DEFINER).
-- DELETE is handled by CASCADE from auth.users deletion.
-- ════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS users_select_own ON public.users;
CREATE POLICY users_select_own ON public.users
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS users_update_own ON public.users;
CREATE POLICY users_update_own ON public.users
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ════════════════════════════════════════════════════════════════
-- folders — full CRUD scoped to owner.
-- ════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS folders_all_own ON public.folders;
CREATE POLICY folders_all_own ON public.folders
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ════════════════════════════════════════════════════════════════
-- knowledge_items — full CRUD scoped to owner.
-- ════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS knowledge_items_all_own ON public.knowledge_items;
CREATE POLICY knowledge_items_all_own ON public.knowledge_items
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ════════════════════════════════════════════════════════════════
-- upload_jobs — full CRUD scoped to owner.
-- Edge Function writes via service_role (bypasses RLS).
-- ════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS upload_jobs_all_own ON public.upload_jobs;
CREATE POLICY upload_jobs_all_own ON public.upload_jobs
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ════════════════════════════════════════════════════════════════
-- review_sessions — full CRUD scoped to owner.
-- ════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS review_sessions_all_own ON public.review_sessions;
CREATE POLICY review_sessions_all_own ON public.review_sessions
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ════════════════════════════════════════════════════════════════
-- session_questions — full CRUD scoped to owner.
-- ════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS session_questions_all_own ON public.session_questions;
CREATE POLICY session_questions_all_own ON public.session_questions
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ════════════════════════════════════════════════════════════════
-- flashcards — full CRUD scoped to owner.
-- ════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS flashcards_all_own ON public.flashcards;
CREATE POLICY flashcards_all_own ON public.flashcards
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ════════════════════════════════════════════════════════════════
-- flashcard_reviews — INSERT & SELECT only (append-only).
-- No UPDATE/DELETE policies ⇒ forbidden for authenticated users.
-- Retention cleanup (post-MVP) can run via service_role.
-- ════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS flashcard_reviews_select_own ON public.flashcard_reviews;
CREATE POLICY flashcard_reviews_select_own ON public.flashcard_reviews
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS flashcard_reviews_insert_own ON public.flashcard_reviews;
CREATE POLICY flashcard_reviews_insert_own ON public.flashcard_reviews
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
