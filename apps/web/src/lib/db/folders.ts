import 'server-only';
import { createClient } from '@/lib/supabase/server';

export type FolderItemCounts = {
  vocab: number;
  grammar: number;
  exercise: number;
};

export type FolderSummary = {
  id: string;
  name: string;
  detected_language: string | null;
  detected_topic: string | null;
  difficulty: string;
  created_at: string;
  updated_at: string;
  counts: FolderItemCounts;
};

/**
 * Build a counts map keyed by folder_id from a list of `{folder_id, item_type}` rows.
 * Unknown item_types are ignored.
 */
function tallyCounts(
  rows: { folder_id: string; item_type: string }[],
): Map<string, FolderItemCounts> {
  const out = new Map<string, FolderItemCounts>();
  for (const row of rows) {
    let entry = out.get(row.folder_id);
    if (!entry) {
      entry = { vocab: 0, grammar: 0, exercise: 0 };
      out.set(row.folder_id, entry);
    }
    if (row.item_type === 'vocabulary') entry.vocab++;
    else if (row.item_type === 'grammar_pattern') entry.grammar++;
    else if (row.item_type === 'exercise_type') entry.exercise++;
  }
  return out;
}

/**
 * List the current user's folders with vocab/grammar/exercise counts.
 * RLS scopes results to the authenticated user automatically.
 *
 * @param search Case-insensitive substring filter on folder name. Optional.
 */
export async function listFolders(search?: string): Promise<FolderSummary[]> {
  const supabase = await createClient();

  let foldersQuery = supabase
    .from('folders')
    .select(
      'id, name, detected_language, detected_topic, difficulty, created_at, updated_at',
    )
    .order('updated_at', { ascending: false });

  const trimmed = search?.trim();
  if (trimmed) {
    // Escape PostgREST wildcards before interpolating into ilike.
    const safe = trimmed.replace(/[%_]/g, (m) => `\\${m}`);
    foldersQuery = foldersQuery.ilike('name', `%${safe}%`);
  }

  const { data: folders, error: foldersError } = await foldersQuery;
  if (foldersError) throw foldersError;
  if (!folders || folders.length === 0) return [];

  const folderIds = folders.map((f) => f.id);
  const { data: items, error: itemsError } = await supabase
    .from('knowledge_items')
    .select('folder_id, item_type')
    .in('folder_id', folderIds);
  if (itemsError) throw itemsError;

  const countsByFolder = tallyCounts(items ?? []);

  return folders.map((f) => ({
    ...f,
    counts: countsByFolder.get(f.id) ?? { vocab: 0, grammar: 0, exercise: 0 },
  }));
}

/**
 * Fetch a single folder owned by the current user, with item counts.
 * Returns null if the folder doesn't exist or belongs to another user (RLS).
 */
export async function getFolder(id: string): Promise<FolderSummary | null> {
  const supabase = await createClient();

  const { data: folder, error: folderError } = await supabase
    .from('folders')
    .select(
      'id, name, detected_language, detected_topic, difficulty, created_at, updated_at',
    )
    .eq('id', id)
    .maybeSingle();
  if (folderError) throw folderError;
  if (!folder) return null;

  const { data: items, error: itemsError } = await supabase
    .from('knowledge_items')
    .select('folder_id, item_type')
    .eq('folder_id', folder.id);
  if (itemsError) throw itemsError;

  const countsByFolder = tallyCounts(items ?? []);
  return {
    ...folder,
    counts: countsByFolder.get(folder.id) ?? {
      vocab: 0,
      grammar: 0,
      exercise: 0,
    },
  };
}
