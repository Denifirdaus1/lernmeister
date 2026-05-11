import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { FlashcardSession } from './_components/flashcard-session';
import type { FlashcardItem } from '@/stores/flashcard-store';

type Props = { params: { scope: string } };

export default async function FlashcardScopePage({ params }: Props) {
  const { scope } = params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) notFound();

  const today = new Date().toISOString().slice(0, 10);

  let query = supabase
    .from('flashcards')
    .select(
      'id, ef, interval_days, repetitions, due_date, knowledge_item:knowledge_items(id, content, folder_id)',
    )
    .eq('user_id', user.id)
    .lte('due_date', today)
    .order('due_date', { ascending: true })
    .limit(50);

  if (scope !== 'all') {
    // scope is a folderId — join filter
    query = query.eq('knowledge_items.folder_id', scope);
  }

  const { data, error } = await query;
  if (error) notFound();

  // Filter out rows where the join returned nothing (scope filter)
  const cards = (data ?? []).filter(
    (row) => row.knowledge_item !== null,
  ) as unknown as FlashcardItem[];

  return (
    <div className="mx-auto w-full max-w-lg py-6">
      <FlashcardSession cards={cards} />
    </div>
  );
}
