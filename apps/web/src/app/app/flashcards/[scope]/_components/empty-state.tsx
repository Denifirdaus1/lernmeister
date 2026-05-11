import Link from 'next/link';
import { PartyPopper } from 'lucide-react';

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
        <PartyPopper className="h-8 w-8 text-primary" />
      </div>
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-foreground">All caught up!</h2>
        <p className="text-sm text-text-2">
          No cards due today. Come back tomorrow to keep your streak going.
        </p>
      </div>
      <Link
        href="/app/flashcards"
        className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface"
      >
        Back to Flashcards
      </Link>
    </div>
  );
}
