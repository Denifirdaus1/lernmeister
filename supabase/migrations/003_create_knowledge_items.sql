-- ════════════════════════════════════════════════════════════════
-- 003_create_knowledge_items.sql
-- AI-extracted learning units (vocabulary / grammar / exercise / topic).
-- Core data table — feeds question generation & flashcards.
-- ════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.knowledge_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  folder_id uuid NOT NULL REFERENCES public.folders(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  item_type text NOT NULL CHECK (item_type IN (
    'vocabulary', 'grammar_pattern', 'exercise_type', 'topic_context'
  )),
  target_language text NOT NULL CHECK (target_language ~ '^[a-z]{2}$'),
  content jsonb NOT NULL,
  source_page_hint text,
  times_seen integer NOT NULL DEFAULT 0 CHECK (times_seen >= 0),
  times_correct integer NOT NULL DEFAULT 0 CHECK (times_correct >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT knowledge_items_correct_le_seen CHECK (times_correct <= times_seen)
);

COMMENT ON TABLE public.knowledge_items IS 'AI-extracted learning units. content schema varies by item_type.';

-- ── Indexes ──
CREATE INDEX IF NOT EXISTS knowledge_items_folder_id_idx
  ON public.knowledge_items(folder_id);
CREATE INDEX IF NOT EXISTS knowledge_items_user_id_idx
  ON public.knowledge_items(user_id);
CREATE INDEX IF NOT EXISTS knowledge_items_folder_type_idx
  ON public.knowledge_items(folder_id, item_type);
CREATE INDEX IF NOT EXISTS knowledge_items_content_gin
  ON public.knowledge_items USING gin (content);
