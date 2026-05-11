import type { MissedWord } from '@/lib/db/dashboard';

type Props = { words: MissedWord[] };

export function MostMissed({ words }: Props) {
  if (words.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-foreground">Most Missed Words</h2>
        <p className="text-sm text-text-3">Nothing missed yet 🎉</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-foreground">Most Missed Words</h2>
      <div className="overflow-hidden rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface">
              <th className="px-4 py-2.5 text-left font-medium text-text-3">Word</th>
              <th className="px-4 py-2.5 text-left font-medium text-text-3">Translation</th>
              <th className="px-4 py-2.5 text-right font-medium text-text-3">Missed</th>
            </tr>
          </thead>
          <tbody>
            {words.map((w, i) => (
              <tr
                key={w.id}
                className={`border-b border-border last:border-0 ${
                  i % 2 === 0 ? 'bg-background' : 'bg-surface'
                }`}
              >
                <td className="px-4 py-2.5 font-medium text-foreground">{w.term}</td>
                <td className="px-4 py-2.5 text-text-2">{w.translation || '—'}</td>
                <td className="px-4 py-2.5 text-right">
                  <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">
                    {w.timesWrong}×
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
