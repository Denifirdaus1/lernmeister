'use client';

import { useEffect } from 'react';
import { useFlashcardStore } from '@/stores/flashcard-store';
import type { FlashcardItem } from '@/stores/flashcard-store';
import type { Quality } from '@/lib/sm2';
import { FlashcardScene } from './flashcard-scene';
import { RatingBar } from './rating-bar';
import { ProgressDots } from './progress-dots';
import { EmptyState } from './empty-state';

export function FlashcardSession({ cards }: { cards: FlashcardItem[] }) {
  const store = useFlashcardStore();

  useEffect(() => {
    store.init(cards);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = store.cards[store.currentIdx];
  const isDone = store.currentIdx >= store.cards.length;

  if (isDone || store.cards.length === 0) {
    return <EmptyState />;
  }

  async function handleRate(quality: Quality) {
    if (!current) return;
    store.advance();
    // Fire-and-forget — optimistic advance already done
    await fetch(`/api/flashcards/${current.id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating: quality }),
    });
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Progress */}
      <div className="flex items-center justify-between text-sm text-text-3">
        <span>
          {store.reviewed} / {store.cards.length} reviewed
        </span>
        <span className="text-xs">Tap card to reveal</span>
      </div>

      <ProgressDots total={store.cards.length} current={store.currentIdx} />

      {/* Card */}
      {current && (
        <FlashcardScene
          content={current.knowledge_item.content}
          isFlipped={store.isFlipped}
          onFlip={store.flip}
        />
      )}

      {/* Rating buttons — only active after flip */}
      <RatingBar disabled={!store.isFlipped} onRate={handleRate} />

      {store.isFlipped && (
        <p className="text-center text-xs text-text-3">
          Rate how well you remembered this card
        </p>
      )}
    </div>
  );
}
