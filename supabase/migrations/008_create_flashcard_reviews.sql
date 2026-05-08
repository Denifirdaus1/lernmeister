-- ════════════════════════════════════════════════════════════════
-- 008_create_flashcard_reviews.sql
-- Append-only log of every flashcard review event. Audit + analytics.
-- ════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.flashcard_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  flashcard_id uuid NOT NULL REFERENCES public.flashcards(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating IN (0, 3, 4, 5)),
  ef_before numeric(4,2) NOT NULL,
  interval_before integer NOT NULL,
  ef_after numeric(4,2) NOT NULL,
  interval_after integer NOT NULL,
  reviewed_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.flashcard_reviews IS 'Append-only SM-2 review log. Never updated or deleted (except via retention policy).';

-- ── Indexes ──
CREATE INDEX IF NOT EXISTS flashcard_reviews_flashcard_id_idx
  ON public.flashcard_reviews(flashcard_id);
CREATE INDEX IF NOT EXISTS flashcard_reviews_user_id_idx
  ON public.flashcard_reviews(user_id);
CREATE INDEX IF NOT EXISTS flashcard_reviews_reviewed_at_idx
  ON public.flashcard_reviews(reviewed_at DESC);
