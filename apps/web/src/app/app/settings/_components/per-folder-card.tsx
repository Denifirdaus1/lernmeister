'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { updateFolderPrefs } from '../actions';

type QuestionTypes = {
  multiple_choice: boolean;
  fill_in_blank: boolean;
  translation_l1_to_tl: boolean;
  translation_tl_to_l1: boolean;
  sentence_construction: boolean;
};

const QT_LABELS: Record<keyof QuestionTypes, string> = {
  multiple_choice: 'Multiple Choice',
  fill_in_blank: 'Fill in Blank',
  translation_l1_to_tl: 'L1 → Target',
  translation_tl_to_l1: 'Target → L1',
  sentence_construction: 'Sentence Build',
};

type Props = {
  folderId: string;
  folderName: string;
  questionTypes: QuestionTypes;
  difficulty: 'relaxed' | 'challenging';
};

export function PerFolderCard({ folderId, folderName, questionTypes, difficulty }: Props) {
  const [types, setTypes] = useState<QuestionTypes>(questionTypes);
  const [diff, setDiff] = useState<'relaxed' | 'challenging'>(difficulty);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggleType(key: keyof QuestionTypes) {
    setTypes((prev) => ({ ...prev, [key]: !prev[key] }));
    setError(null);
  }

  function handleSave() {
    const enabledCount = Object.values(types).filter(Boolean).length;
    if (enabledCount === 0) {
      setError('At least one question type must be enabled.');
      return;
    }
    startTransition(async () => {
      const res = await updateFolderPrefs({
        folder_id: folderId,
        question_types: types,
        difficulty: diff,
      });
      if (res.ok) {
        toast.success(`${folderName} preferences saved`);
        setError(null);
      } else {
        toast.error(res.message ?? 'Failed to save');
      }
    });
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <h2 className="text-sm font-semibold text-foreground">{folderName}</h2>

      <div className="mt-4 flex flex-col gap-4">
        {/* Question types */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-text-2">Question Types</label>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(QT_LABELS) as (keyof QuestionTypes)[]).map((key) => (
              <button
                key={key}
                onClick={() => toggleType(key)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  types[key]
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-background text-text-2 hover:bg-surface'
                }`}
              >
                {QT_LABELS[key]}
              </button>
            ))}
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        {/* Difficulty */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-text-2">Difficulty</label>
          <div className="flex gap-2">
            {(['relaxed', 'challenging'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDiff(d)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium capitalize transition ${
                  diff === d
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-background text-foreground hover:bg-surface'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={pending}
          className="self-end rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-60"
        >
          {pending ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  );
}
