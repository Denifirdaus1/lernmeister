'use client';

import type { VocabContent } from '@/stores/flashcard-store';

type Props = {
  content: VocabContent;
  isFlipped: boolean;
  onFlip: () => void;
};

export function FlashcardScene({ content, isFlipped, onFlip }: Props) {
  return (
    <div
      className="relative mx-auto w-full max-w-md cursor-pointer select-none"
      style={{ perspective: '1200px', height: '280px' }}
      onClick={onFlip}
      role="button"
      aria-label={isFlipped ? 'Card back' : 'Click to reveal answer'}
    >
      <div
        className="relative h-full w-full transition-transform duration-500"
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-border bg-surface p-8 shadow-lg"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <p className="text-xs font-medium uppercase tracking-widest text-text-3">
            {isFlipped ? '' : 'Tap to reveal'}
          </p>
          <p className="mt-3 text-4xl font-bold text-foreground">
            {content.article ? (
              <span>
                <span className="mr-2 text-2xl font-normal text-text-3">
                  {content.article}
                </span>
                {content.term}
              </span>
            ) : (
              content.term
            )}
          </p>
          {content.plural && (
            <p className="mt-1 text-sm text-text-3">pl. {content.plural}</p>
          )}
          <p className="mt-4 text-xs text-text-3">Tap to flip</p>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-8 shadow-lg"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <p className="text-2xl font-semibold text-foreground">
            {content.translation || '—'}
          </p>
          {content.example_sentence && (
            <div className="mt-2 space-y-1 text-center">
              <p className="text-sm italic text-text-2">{content.example_sentence}</p>
              {content.example_translation && (
                <p className="text-xs text-text-3">{content.example_translation}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
