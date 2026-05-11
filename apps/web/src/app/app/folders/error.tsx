'use client';

export default function FoldersError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
      <p className="text-sm font-medium text-foreground">Could not load folders</p>
      <button
        onClick={reset}
        className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-surface"
      >
        Try again
      </button>
    </div>
  );
}
