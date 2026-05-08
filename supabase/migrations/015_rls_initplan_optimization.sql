-- ════════════════════════════════════════════════════════════════
-- 015_rls_initplan_optimization.sql
-- Wrap auth.uid() in (select ...) so Postgres evaluates it ONCE per query
-- via InitPlan instead of re-evaluating per row.
--
-- Reference: https://supabase.com/docs/guides/database/postgres/row-level-security#call-functions-with-select
-- Linter: 0003_auth_rls_initplan
-- ════════════════════════════════════════════════════════════════

DROP POLICY IF EXISTS users_select_own ON public.users;
CREATE POLICY users_select_own ON public.users
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = id);

DROP POLICY IF EXISTS users_update_own ON public.users;
CREATE POLICY users_update_own ON public.users
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

DROP POLICY IF EXISTS folders_all_own ON public.folders;
CREATE POLICY folders_all_own ON public.folders
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS knowledge_items_all_own ON public.knowledge_items;
CREATE POLICY knowledge_items_all_own ON public.knowledge_items
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS upload_jobs_all_own ON public.upload_jobs;
CREATE POLICY upload_jobs_all_own ON public.upload_jobs
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS review_sessions_all_own ON public.review_sessions;
CREATE POLICY review_sessions_all_own ON public.review_sessions
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS session_questions_all_own ON public.session_questions;
CREATE POLICY session_questions_all_own ON public.session_questions
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS flashcards_all_own ON public.flashcards;
CREATE POLICY flashcards_all_own ON public.flashcards
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS flashcard_reviews_select_own ON public.flashcard_reviews;
CREATE POLICY flashcard_reviews_select_own ON public.flashcard_reviews
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS flashcard_reviews_insert_own ON public.flashcard_reviews;
CREATE POLICY flashcard_reviews_insert_own ON public.flashcard_reviews
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);
