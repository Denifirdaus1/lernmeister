'use client';

import { Timer } from 'lucide-react';

function fmt(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function TimerPill({ seconds }: { seconds: number }) {
  const urgent = seconds <= 60 && seconds > 0;
  return (
    <div
      className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-mono font-medium transition-colors ${
        urgent
          ? 'border-destructive/40 bg-destructive/10 text-destructive'
          : 'border-border bg-surface text-text-2'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${urgent ? 'animate-pulse bg-destructive' : 'bg-primary'}`}
      />
      <Timer className="h-3.5 w-3.5" />
      {fmt(seconds)}
    </div>
  );
}
