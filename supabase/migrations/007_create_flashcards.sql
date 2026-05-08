-- ════════════════════════════════════════════════════════════════
-- 007_create_flashcards.sql
-- SM-2 spaced repetition state. Auto-generated from vocabulary items
-- via AFTER INSERT trigger on knowledge_items.
-- ════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.flashcards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  knowledge_item_id uuid NOT NULL REFERENCES public.knowledge_items(id) ON DELETE CASCADE,
  ef numeric(4,2) NOT NULL DEFAULT 2.50 CHECK (ef >= 1.30),
  interval_days integer NOT NULL DEFAULT 1 CHECK (interval_days >= 0),
  repetitions integer NOT NULL DEFAULT 0 CHECK (repetitions >= 0),
  due_date date NOT NULL DEFAULT CURRENT_DATE,
  is_manually_added boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_reviewed_at timestamptz
);

COMMENT ON TABLE public.flashcards IS 'SM-2 spaced repetition card state. One per (user, knowledge_item).';

-- ── Indexes ──
CREATE INDEX IF NOT EXISTS flashcards_user_id_due_idx
  ON public.flashcards(user_id, due_date);
CREATE UNIQUE INDEX IF NOT EXISTS flashcards_knowledge_item_user_unique
  ON public.flashcards(knowledge_item_id, user_id);

-- ── Auto-create flashcard when a vocabulary knowledge_item is inserted ──
CREATE OR REPLACE FUNCTION public.create_flashcard_for_vocab()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.item_type = 'vocabulary' THEN
    INSERT INTO public.flashcards (user_id, knowledge_item_id, is_manually_added)
    VALUES (NEW.user_id, NEW.id, false)
    ON CONFLICT (knowledge_item_id, user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_vocab_inserted ON public.knowledge_items;
CREATE TRIGGER on_vocab_inserted
AFTER INSERT ON public.knowledge_items
FOR EACH ROW EXECUTE FUNCTION public.create_flashcard_for_vocab();
