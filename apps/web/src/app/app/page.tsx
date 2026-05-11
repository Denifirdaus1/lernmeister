import Link from 'next/link';
import { getDashboardData } from '@/lib/db/dashboard';
import { Greeting } from './_components/greeting';
import { StreakBar } from './_components/streak-bar';
import { StatCards } from './_components/stat-cards';
import { RecentFolders } from './_components/recent-folders';
import { MostMissed } from './_components/most-missed';

export const revalidate = 60;

export default async function AppPage() {
  const data = await getDashboardData();

  return (
    <div className="flex flex-col gap-6">
      {/* Top row: greeting + streak */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <Greeting name={data.displayName} dueToday={data.dueToday} />
        <div className="sm:w-64">
          <StreakBar days={data.streakDays} streakCurrent={data.streakCurrent} />
        </div>
      </div>

      {/* Stat cards */}
      <StatCards
        totalVocab={data.totalVocab}
        accuracyPct={data.accuracyPct}
        dueToday={data.dueToday}
        sessionsDone={data.sessionsDone}
      />

      {/* Quick actions */}
      <div className="flex gap-2">
        {data.dueToday > 0 && (
          <Link
            href="/app/flashcards"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
          >
            Review Flashcards ({data.dueToday})
          </Link>
        )}
        <Link
          href="/app/folders"
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface"
        >
          My Folders
        </Link>
      </div>

      {/* Recent folders + most missed side by side on large screens */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RecentFolders folders={data.recentFolders} />
        <MostMissed words={data.missedWords} />
      </div>
    </div>
  );
}
