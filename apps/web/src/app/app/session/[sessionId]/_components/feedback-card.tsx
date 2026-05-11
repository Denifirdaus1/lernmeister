'use client';

import { CheckCircle2, XCircle } from 'lucide-react';

type Props = {
  isCorrect: boolean;
  correctAnswer: string;
  explanation: string;
  scoreDelta: number;
  onNext: () => void;
  isLast: boolean;
};

export function FeedbackCard({
  isCorrect,
  correctAnswer,
  explanation,
  scoreDelta,
  onNext,
  isLast,
}: Props) {
  return (
    <div
      className={`rounded-xl border p-5 ${
        isCorrect
          ? 'border-accent-green/40 bg-accent-green/10'
          : 'border-destructive/30 bg-destructive/10'
      }`}
    >
      <div className="flex items-start gap-3">
        {isCorrect ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-green" />
        ) : (
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
        )}
        <div className="flex-1 space-y-1">
          <p className="text-sm font-semibold text-foreground">
            {isCorrect ? 'Correct!' : 'Not quite'}
            {scoreDelta > 0 && (
              <span className="ml-2 text-xs font-normal text-accent-green">
                +{scoreDelta} pts
              </span>
            )}
          </p>
          {!isCorrect && (
            <p className="text-sm text-text-2">
              Correct answer:{' '}
              <span className="font-medium text-foreground">{correctAnswer}</span>
            </p>
          )}
          <p className="text-sm text-text-2">{explanation}</p>
        </div>
      </div>

      <button
        onClick={onNext}
        autoFocus
        className="mt-4 w-full rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background hover:opacity-90"
      >
        {isLast ? 'View Summary' : 'Next Question'}
      </button>
    </div>
  );
}
