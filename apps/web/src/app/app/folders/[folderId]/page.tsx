import { Suspense } from 'react';
import { getKnowledgeItemCounts } from '@/lib/db/knowledge-items';
import { UploadStatusBanner } from './_components/upload-status-banner';
import { KnowledgeTabs } from './_components/tabs';
import { VocabList } from './_components/vocab-list';
import { GrammarList } from './_components/grammar-list';
import { ExercisesList } from './_components/exercises-list';

type Props = {
  params: { folderId: string };
  searchParams: { tab?: string; q?: string };
};

export default async function FolderDetailPage({ params, searchParams }: Props) {
  const { folderId } = params;
  const activeTab = searchParams.tab ?? 'vocabulary';
  const search = searchParams.q;

  const counts = await getKnowledgeItemCounts(folderId);

  const tabs = [
    { key: 'vocabulary', label: 'Vocabulary', count: counts.vocabulary },
    { key: 'grammar_pattern', label: 'Grammar', count: counts.grammar_pattern },
    { key: 'exercise_type', label: 'Exercises', count: counts.exercise_type },
  ];

  return (
    <div className="flex flex-col gap-4">
      <UploadStatusBanner folderId={folderId} />

      <KnowledgeTabs tabs={tabs} activeTab={activeTab} />

      <Suspense
        key={`${activeTab}-${search ?? ''}`}
        fallback={
          <div className="flex items-center justify-center py-16 text-sm text-text-3">
            Loading…
          </div>
        }
      >
        {activeTab === 'vocabulary' && (
          <VocabList folderId={folderId} search={search} />
        )}
        {activeTab === 'grammar_pattern' && <GrammarList folderId={folderId} />}
        {activeTab === 'exercise_type' && <ExercisesList folderId={folderId} />}
      </Suspense>
    </div>
  );
}
