import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateQuestions } from '@/lib/openai/generate-questions';
import { z } from 'zod';

const bodySchema = z.object({
  usedItemIds: z.array(z.string()).default([]),
});

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const { data: session } = await supabase
    .from('review_sessions')
    .select('id, status, folder_ids')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .maybeSingle();

  if (!session) {
    return NextResponse.json({ error: 'session not found' }, { status: 404 });
  }
  if (session.status !== 'in_progress') {
    return NextResponse.json({ done: true, questions: [] });
  }

  const raw = await request.json().catch(() => ({}));
  const { usedItemIds } = bodySchema.parse(raw);

  const folderId = (session.folder_ids as string[])[0];
  if (!folderId) return NextResponse.json({ error: 'no folder' }, { status: 500 });

  // Get folder config
  const { data: folder } = await supabase
    .from('folders')
    .select('detected_language, difficulty, question_types')
    .eq('id', folderId)
    .maybeSingle();

  // Get user preferences
  const { data: userProfile } = await supabase
    .from('users')
    .select('native_language')
    .eq('id', user.id)
    .maybeSingle();

  // Get used item IDs from DB (defensive server-side source of truth)
  const { data: usedRows } = await supabase
    .from('session_questions')
    .select('knowledge_item_id')
    .eq('session_id', params.id);

  const serverUsedIds = (usedRows ?? [])
    .map((r) => r.knowledge_item_id)
    .filter(Boolean) as string[];

  const allExcluded = Array.from(new Set([...usedItemIds, ...serverUsedIds]));

  const { data: items } = await supabase
    .from('knowledge_items')
    .select('id, item_type, content')
    .eq('folder_id', folderId as string)
    .in('item_type', ['vocabulary', 'grammar_pattern']);

  const available = (items ?? []).filter((i) => !allExcluded.includes(i.id));

  if (available.length < 5) {
    return NextResponse.json({ done: true, questions: [] });
  }

  const questions = await generateQuestions({
    items: items!.map((i) => ({
      id: i.id,
      item_type: i.item_type,
      content: i.content as Record<string, unknown>,
    })),
    excludedItemIds: allExcluded,
    nativeLanguage: userProfile?.native_language ?? 'id',
    targetLanguage: folder?.detected_language ?? 'de',
    enabledTypes: (folder?.question_types as Record<string, boolean>) ?? {
      multiple_choice: true,
      fill_in_blank: true,
      translation_l1_to_tl: true,
      translation_tl_to_l1: true,
      sentence_construction: false,
    },
    difficulty: folder?.difficulty ?? 'relaxed',
    count: 20,
  });

  return NextResponse.json({ done: false, questions });
}
