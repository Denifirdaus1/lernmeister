import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { applySm2, nextDueDate } from '@/lib/sm2';
import type { Quality } from '@/lib/sm2';
import { z } from 'zod';

const bodySchema = z.object({
  rating: z.union([z.literal(0), z.literal(3), z.literal(4), z.literal(5)]),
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

  const raw = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: 'rating must be 0, 3, 4, or 5' }, { status: 400 });
  }
  const { rating } = parsed.data;

  // Fetch card (RLS ensures ownership)
  const { data: card, error } = await supabase
    .from('flashcards')
    .select('id, ef, interval_days, repetitions, user_id')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .maybeSingle();

  if (error || !card) {
    return NextResponse.json({ error: 'flashcard not found' }, { status: 404 });
  }

  const prevState = {
    ef: Number(card.ef),
    interval: card.interval_days,
    repetitions: card.repetitions,
  };

  const newState = applySm2(prevState, rating as Quality);
  const dueDate = rating === 0 ? nextDueDate(0) : nextDueDate(newState.interval);

  // Update flashcard
  await supabase
    .from('flashcards')
    .update({
      ef: newState.ef,
      interval_days: newState.interval,
      repetitions: newState.repetitions,
      due_date: dueDate,
      last_reviewed_at: new Date().toISOString(),
    })
    .eq('id', params.id);

  // Append audit row
  await supabase.from('flashcard_reviews').insert({
    flashcard_id: params.id,
    user_id: user.id,
    rating,
    ef_before: prevState.ef,
    interval_before: prevState.interval,
    ef_after: newState.ef,
    interval_after: newState.interval,
  });

  return NextResponse.json({
    newDueDate: dueDate,
    newInterval: newState.interval,
    newEf: newState.ef,
  });
}
