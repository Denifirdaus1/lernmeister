-- ════════════════════════════════════════════════════════════════
-- 006_create_session_questions.sql
-- Per-question records within a session. Source for most-missed analytics.
-- ════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.session_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.review_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  knowledge_item_id uuid REFERENCES public.knowledge_items(id) ON DELETE SET NULL,
  question_type text NOT NULL CHECK (question_type IN (
    'multiple_choice',
    'fill_in_blank',
    'translation_l1_to_tl',
    'translation_tl_to_l1',
    'sentence_construction'
  )),
  question_prompt text NOT NULL,
  correct_answer text NOT NULL,
  user_answer text,
  is_correct boolean,
  time_taken_ms integer CHECK (time_taken_ms >= 0),
  ai_explanation text,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.session_questions IS 'Individual question records. knowledge_item_id SET NULL preserves question after item deletion.';

-- ── Indexes ──
CREATE INDEX IF NOT EXISTS session_questions_session_id_idx
  ON public.session_questions(session_id);
CREATE INDEX IF NOT EXISTS session_questions_user_id_idx
  ON public.session_questions(user_id);
CREATE INDEX IF NOT EXISTS session_questions_item_id_idx
  ON public.session_questions(knowledge_item_id);

-- Partial index: fast lookup of missed questions per user (most-missed dashboard)
CREATE INDEX IF NOT EXISTS session_questions_wrong_idx
  ON public.session_questions(user_id, knowledge_item_id)
  WHERE is_correct = false;
