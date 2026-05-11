import 'server-only';
import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/lib/supabase/types';

export type KnowledgeItem = Database['public']['Tables']['knowledge_items']['Row'];

export type ItemType = 'vocabulary' | 'grammar_pattern' | 'exercise_type' | 'topic_context';

export async function listKnowledgeItems(
  folderId: string,
  itemType: ItemType,
  search?: string,
): Promise<KnowledgeItem[]> {
  const supabase = await createClient();

  let query = supabase
    .from('knowledge_items')
    .select('*')
    .eq('folder_id', folderId)
    .eq('item_type', itemType)
    .order('created_at', { ascending: true });

  if (search) {
    // JSONB ilike on content->>term or content->>translation
    query = query.or(
      `content->>term.ilike.%${search}%,content->>translation.ilike.%${search}%,content->>pattern_name.ilike.%${search}%,content->>description.ilike.%${search}%`,
    );
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as KnowledgeItem[];
}

export async function getKnowledgeItemCounts(
  folderId: string,
): Promise<Record<ItemType, number>> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('knowledge_items')
    .select('item_type')
    .eq('folder_id', folderId);

  if (error) throw error;

  const counts: Record<ItemType, number> = {
    vocabulary: 0,
    grammar_pattern: 0,
    exercise_type: 0,
    topic_context: 0,
  };

  for (const row of data ?? []) {
    const t = row.item_type as ItemType;
    if (t in counts) counts[t]++;
  }

  return counts;
}
