-- ════════════════════════════════════════════════════════════════
-- 002_create_folders.sql
-- User-defined study folders. AI detects language & topic from content.
-- ════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.folders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  detected_language text CHECK (detected_language ~ '^[a-z]{2}$'),
  detected_topic text,
  question_types jsonb NOT NULL DEFAULT jsonb_build_object(
    'multiple_choice', true,
    'fill_in_blank', true,
    'translation_l1_to_tl', true,
    'translation_tl_to_l1', true,
    'sentence_construction', false
  ),
  difficulty text NOT NULL DEFAULT 'relaxed'
    CHECK (difficulty IN ('relaxed', 'challenging')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.folders IS 'User-defined study folders. Topic & language detected from AI extraction.';
COMMENT ON COLUMN public.folders.question_types IS 'Per-folder enabled question types. At least one must be true (enforced at app layer).';

-- ── Indexes ──
CREATE INDEX IF NOT EXISTS folders_user_id_idx ON public.folders(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS folders_user_id_name_unique
  ON public.folders(user_id, name);

-- ── updated_at trigger ──
DROP TRIGGER IF EXISTS set_updated_at_folders ON public.folders;
CREATE TRIGGER set_updated_at_folders
BEFORE UPDATE ON public.folders
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
