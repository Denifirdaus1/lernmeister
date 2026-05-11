import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const bodySchema = z.object({ knowledgeItemId: z.string().uuid() });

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
    .select('id')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .maybeSingle();

  if (!session) {
    return NextResponse.json({ error: 'session not found' }, { status: 404 });
  }

  const raw = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid input' }, { status: 400 });
  }

  const { knowledgeItemId } = parsed.data;

  const { data: flashcard, error } = await supabase
    .from('flashcards')
    .upsert(
      {
        user_id: user.id,
        knowledge_item_id: knowledgeItemId,
        is_manually_added: true,
      },
      { onConflict: 'knowledge_item_id,user_id', ignoreDuplicates: true },
    )
    .select('id')
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ flashcardId: flashcard?.id ?? null });
}
