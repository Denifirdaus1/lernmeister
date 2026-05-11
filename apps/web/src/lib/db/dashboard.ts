import 'server-only';
import { createClient } from '@/lib/supabase/server';

export type StreakDay = {
  label: string;
  date: string;
  done: boolean;
  isToday: boolean;
};

export type RecentFolder = {
  id: string;
  name: string;
  lastSessionAt: string;
};

export type MissedWord = {
  id: string;
  term: string;
  translation: string;
  timesWrong: number;
  timesSeen: number;
};

export type DashboardData = {
  displayName: string | null;
  streakCurrent: number;
  streakDays: StreakDay[];
  totalVocab: number;
  accuracyPct: number | null;
  dueToday: number;
  sessionsDone: number;
  recentFolders: RecentFolder[];
  missedWords: MissedWord[];
};

const WEEK_LABELS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function getDashboardData(): Promise<DashboardData> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('unauthenticated');

  const today = new Date();
  const todayStr = isoDate(today);

  // Build last-7-days date array (Mon–Sun labels, shifted to actual dates)
  const sevenDays: { date: string; label: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dow = d.getDay(); // 0=Sun,1=Mon…
    const labelIdx = dow === 0 ? 6 : dow - 1; // shift to Mo=0
    sevenDays.push({ date: isoDate(d), label: WEEK_LABELS[labelIdx] ?? '' });
  }

  const sevenDaysAgo = sevenDays[0]!.date;

  const [
    profileRes,
    vocabRes,
    sessionsRes,
    dueRes,
    sessionsDoneRes,
    recentSessionsRes,
    missedRes,
    weekSessionsRes,
  ] = await Promise.all([
    // 1. User profile
    supabase
      .from('users')
      .select('display_name, streak_current')
      .eq('id', user.id)
      .single(),

    // 2. Total vocab
    supabase
      .from('knowledge_items')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('item_type', 'vocabulary'),

    // 3. Last 7 completed sessions for accuracy
    supabase
      .from('review_sessions')
      .select('questions_correct, questions_total')
      .eq('user_id', user.id)
      .eq('status', 'completed')
      .order('started_at', { ascending: false })
      .limit(7),

    // 4. Due today
    supabase
      .from('flashcards')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .lte('due_date', todayStr),

    // 5. Sessions done total
    supabase
      .from('review_sessions')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('status', 'completed'),

    // 6. Recent sessions (for folder lookup)
    supabase
      .from('review_sessions')
      .select('folder_ids, started_at')
      .eq('user_id', user.id)
      .eq('status', 'completed')
      .order('started_at', { ascending: false })
      .limit(10),

    // 7. Most missed vocab (times_seen - times_correct DESC)
    supabase
      .from('knowledge_items')
      .select('id, content, times_seen, times_correct')
      .eq('user_id', user.id)
      .eq('item_type', 'vocabulary')
      .gt('times_seen', 0)
      .order('times_correct', { ascending: true })
      .limit(10),

    // 8. Sessions in last 7 days for streak bar
    supabase
      .from('review_sessions')
      .select('started_at')
      .eq('user_id', user.id)
      .eq('status', 'completed')
      .gte('started_at', `${sevenDaysAgo}T00:00:00Z`),
  ]);

  // Accuracy
  const sessions = sessionsRes.data ?? [];
  const totalCorrect = sessions.reduce((s, r) => s + (r.questions_correct ?? 0), 0);
  const totalQ = sessions.reduce((s, r) => s + (r.questions_total ?? 0), 0);
  const accuracyPct = totalQ > 0 ? Math.round((totalCorrect / totalQ) * 100) : null;

  // Streak bar
  const sessionDates = new Set(
    (weekSessionsRes.data ?? []).map((r) => r.started_at.slice(0, 10)),
  );
  const streakDays: StreakDay[] = sevenDays.map(({ date, label }) => ({
    label,
    date,
    done: sessionDates.has(date),
    isToday: date === todayStr,
  }));

  // Recent folders (deduplicated, max 3)
  const seenFolderIds = new Set<string>();
  const recentFolderIds: string[] = [];
  const recentSessionTimes: Record<string, string> = {};

  for (const s of recentSessionsRes.data ?? []) {
    const fid = (s.folder_ids as string[])[0];
    if (fid && !seenFolderIds.has(fid)) {
      seenFolderIds.add(fid);
      recentFolderIds.push(fid);
      recentSessionTimes[fid] = s.started_at;
      if (recentFolderIds.length >= 3) break;
    }
  }

  let recentFolders: RecentFolder[] = [];
  if (recentFolderIds.length > 0) {
    const { data: folderRows } = await supabase
      .from('folders')
      .select('id, name')
      .in('id', recentFolderIds);

    recentFolders = (folderRows ?? []).map((f) => ({
      id: f.id,
      name: f.name,
      lastSessionAt: recentSessionTimes[f.id] ?? '',
    }));
  }

  // Most missed words
  const missedWords: MissedWord[] = (missedRes.data ?? [])
    .map((item) => {
      const c = item.content as Record<string, unknown>;
      return {
        id: item.id,
        term: String(c.term ?? ''),
        translation: String(c.translation ?? ''),
        timesWrong: (item.times_seen ?? 0) - (item.times_correct ?? 0),
        timesSeen: item.times_seen ?? 0,
      };
    })
    .filter((w) => w.timesWrong > 0)
    .sort((a, b) => b.timesWrong - a.timesWrong)
    .slice(0, 10);

  return {
    displayName: profileRes.data?.display_name ?? null,
    streakCurrent: profileRes.data?.streak_current ?? 0,
    streakDays,
    totalVocab: vocabRes.count ?? 0,
    accuracyPct,
    dueToday: dueRes.count ?? 0,
    sessionsDone: sessionsDoneRes.count ?? 0,
    recentFolders,
    missedWords,
  };
}
