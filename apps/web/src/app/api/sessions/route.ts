import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateQuestions } from '@/lib/openai/generate-questions';
import { z } from 'zod';

const bodySchema = z.object({
  folderId: z.string().uuid(),
  durationMin: z.number().int().min(10).max(60).optional(),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const raw = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const { folderId } = parsed.data;

  // Get user preferences
  const { data: userProfile } = await supabase
    .from('users')
    .select('native_language, session_duration_min')
    .eq('id', user.id)
    .maybeSingle();

  const nativeLanguage = userProfile?.native_language ?? 'id';
  const durationMin = parsed.data.durationMin ?? userProfile?.session_duration_min ?? 30;

  // Get folder (ownership enforced by RLS)
  const { data: folder, error: folderError } = await supabase
    .from('folders')
    .select('id, detected_language, difficulty, question_types')
    .eq('id', folderId)
    .maybeSingle();

  if (folderError || !folder) {
    return NextResponse.json({ error: 'folder not found' }, { status: 404 });
  }

  // Get knowledge items (vocabulary + grammar_pattern only for question generation)
  const { data: items, error: itemsError } = await supabase
    .from('knowledge_items')
    .select('id, item_type, content')
    .eq('folder_id', folderId)
    .in('item_type', ['vocabulary', 'grammar_pattern']);

  if (itemsError) {
    return NextResponse.json({ error: itemsError.message }, { status: 500 });
  }

  if (!items || items.length < 5) {
    return NextResponse.json(
      { error: 'Not enough knowledge items. Upload more pages first.' },
      { status: 422 },
    );
  }

  // Create session
  const { data: session, error: sessionError } = await supabase
    .from('review_sessions')
    .insert({
      user_id: user.id,
      folder_ids: [folderId],
      scheduled_duration_min: durationMin,
      status: 'in_progress',
    })
    .select('id')
    .single();

  if (sessionError || !session) {
    return NextResponse.json({ error: 'Failed to create session' }, { status: 500 });
  }

  // Generate first batch of questions
  try {
    const questions = await generateQuestions({
      items: items.map((i) => ({
        id: i.id,
        item_type: i.item_type,
        content: i.content as Record<string, unknown>,
      })),
      excludedItemIds: [],
      nativeLanguage,
      targetLanguage: folder.detected_language ?? 'de',
      enabledTypes: (folder.question_types as Record<string, boolean>) ?? {
        multiple_choice: true,
        fill_in_blank: true,
        translation_l1_to_tl: true,
        translation_tl_to_l1: true,
        sentence_construction: false,
      },
      difficulty: folder.difficulty,
      count: 20,
    });

    return NextResponse.json({
      sessionId: session.id,
      questions,
      durationMin,
    });
  } catch (err) {
    // Clean up the session row if AI generation fails
    await supabase.from('review_sessions').delete().eq('id', session.id);
    const msg = err instanceof Error ? err.message : 'Failed to generate questions';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
