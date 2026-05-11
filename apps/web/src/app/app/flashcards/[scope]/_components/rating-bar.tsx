'use client';

import type { Quality } from '@/lib/sm2';

type RatingConfig = {
  quality: Quality;
  label: string;
  sublabel: string;
  className: string;
};

const RATINGS: RatingConfig[] = [
  {
    quality: 0,
    label: 'Again',
    sublabel: 'Forgot',
    className:
      'border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20',
  },
  {
    quality: 3,
    label: 'Hard',
    sublabel: 'Difficult',
    className:
      'border-orange-400/40 bg-orange-400/10 text-orange-500 hover:bg-orange-400/20',
  },
  {
    quality: 4,
    label: 'Good',
    sublabel: 'Correct',
    className:
      'border-accent-green/40 bg-accent-green/10 text-accent-green hover:bg-accent-green/20',
  },
  {
    quality: 5,
    label: 'Easy',
    sublabel: 'Perfect',
    className:
      'border-primary/40 bg-primary/10 text-primary hover:bg-primary/20',
  },
];

type Props = {
  disabled: boolean;
  onRate: (quality: Quality) => void;
};

export function RatingBar({ disabled, onRate }: Props) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {RATINGS.map(({ quality, label, sublabel, className }) => (
        <button
          key={quality}
          onClick={() => onRate(quality)}
          disabled={disabled}
          className={`flex flex-col items-center rounded-xl border px-2 py-3 text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-30 ${className}`}
        >
          {label}
          <span className="text-xs font-normal opacity-70">{sublabel}</span>
        </button>
      ))}
    </div>
  );
}
