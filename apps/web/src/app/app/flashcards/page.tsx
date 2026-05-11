import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { BookOpen, ChevronRight } from 'lucide-react';

export default async function FlashcardsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/');

  const today = new Date().toISOString().slice(0, 10);

  // Total due count
  const { count: totalDue } = await supabase
    .from('flashcards')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .lte('due_date', today);

  // Per-folder due counts
  const { data: dueRows } = await supabase
    .from('flashcards')
    .select('knowledge_item:knowledge_items(folder_id)')
    .eq('user_id', user.id)
    .lte('due_date', today);

  const folderDueCounts: Record<string, number> = {};
  for (const row of dueRows ?? []) {
    const fid = (row.knowledge_item as { folder_id: string } | null)?.folder_id;
    if (fid) folderDueCounts[fid] = (folderDueCounts[fid] ?? 0) + 1;
  }

  // Get folder names
  const folderIds = Object.keys(folderDueCounts);
  const { data: folders } = folderIds.length
    ? await supabase.from('folders').select('id, name').in('id', folderIds)
    : { data: [] };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-head text-2xl font-bold text-foreground">Flashcards</h1>
          <p className="mt-1 text-sm text-text-2">
            {totalDue ?? 0} card{totalDue !== 1 ? 's' : ''} due today
          </p>
        </div>
        {(totalDue ?? 0) > 0 && (
          <Link
            href="/app/flashcards/all"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
          >
            Study All
          </Link>
        )}
      </div>

      {(totalDue ?? 0) === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-20 text-center">
          <BookOpen className="mb-3 h-8 w-8 text-text-3" />
          <p className="text-sm font-medium text-foreground">All caught up!</p>
          <p className="mt-1 text-xs text-text-3">No cards due today. Come back tomorrow.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-foreground">By Folder</h2>
          {(folders ?? []).map((folder) => {
            const due = folderDueCounts[folder.id] ?? 0;
            if (!due) return null;
            return (
              <Link
                key={folder.id}
                href={`/app/flashcards/${folder.id}`}
                className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3 hover:bg-surface-2"
              >
                <span className="text-sm font-medium text-foreground">{folder.name}</span>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                    {due} due
                  </span>
                  <ChevronRight className="h-4 w-4 text-text-3" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
