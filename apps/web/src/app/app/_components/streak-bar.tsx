import type { StreakDay } from '@/lib/db/dashboard';

type Props = {
  days: StreakDay[];
  streakCurrent: number;
};

export function StreakBar({ days, streakCurrent }: Props) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center gap-1 text-sm font-semibold text-foreground">
        🔥 <span>{streakCurrent}</span>
      </div>

      <div className="flex flex-1 items-end justify-between gap-1">
        {days.map(({ label, date, done, isToday }) => (
          <div key={date} className="flex flex-col items-center gap-1">
            <div
              className={`h-2 w-2 rounded-full transition-colors ${
                done
                  ? 'bg-primary'
                  : isToday
                    ? 'bg-primary/40 ring-2 ring-primary/30'
                    : 'bg-border'
              }`}
            />
            <span
              className={`text-[10px] font-medium ${
                isToday ? 'text-primary' : 'text-text-3'
              }`}
            >
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
