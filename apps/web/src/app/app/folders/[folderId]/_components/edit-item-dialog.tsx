'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { updateItem } from '../actions';

type VocabContent = {
  term?: string;
  article?: string;
  plural?: string;
  translation?: string;
  context?: string;
  example_sentence?: string;
  example_translation?: string;
};

type GrammarContent = {
  pattern_name?: string;
  rule?: string;
  examples?: string[];
  related_patterns?: string[];
};

type ExerciseContent = {
  format?: string;
  description?: string;
  page_hint?: string;
};

type ItemContent = VocabContent | GrammarContent | ExerciseContent;

type Props = {
  itemId: string;
  itemType: string;
  content: Record<string, unknown>;
};

function Field({
  label,
  name,
  defaultValue,
  multiline,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  multiline?: boolean;
}) {
  const cls =
    'mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50';
  return (
    <div>
      <label className="text-xs font-medium text-text-2">{label}</label>
      {multiline ? (
        <textarea
          name={name}
          defaultValue={defaultValue ?? ''}
          rows={3}
          className={`${cls} resize-none`}
        />
      ) : (
        <input
          type="text"
          name={name}
          defaultValue={defaultValue ?? ''}
          className={cls}
        />
      )}
    </div>
  );
}

export function EditItemButton({ itemId, itemType, content }: Props) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);

    let newContent: ItemContent = {};

    if (itemType === 'vocabulary') {
      newContent = {
        ...(content as VocabContent),
        term: fd.get('term') as string,
        article: (fd.get('article') as string) || undefined,
        plural: (fd.get('plural') as string) || undefined,
        translation: fd.get('translation') as string,
        context: (fd.get('context') as string) || undefined,
        example_sentence: (fd.get('example_sentence') as string) || undefined,
        example_translation:
          (fd.get('example_translation') as string) || undefined,
      };
    } else if (itemType === 'grammar') {
      const examplesRaw = fd.get('examples') as string;
      newContent = {
        ...(content as GrammarContent),
        pattern_name: fd.get('pattern_name') as string,
        rule: fd.get('rule') as string,
        examples: examplesRaw
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };
    } else {
      newContent = {
        ...(content as ExerciseContent),
        format: fd.get('format') as string,
        description: fd.get('description') as string,
        page_hint: (fd.get('page_hint') as string) || undefined,
      };
    }

    startTransition(async () => {
      const result = await updateItem({ id: itemId, content: newContent });
      if (!result.ok) {
        setError(result.message ?? result.code);
        return;
      }
      setOpen(false);
      router.refresh();
    });
  }

  const v = content as VocabContent;
  const g = content as GrammarContent;
  const ex = content as ExerciseContent;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded p-1 text-text-3 opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100"
        title="Edit"
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={`Edit ${itemType === 'vocabulary' ? 'Vocabulary' : itemType === 'grammar' ? 'Grammar' : 'Exercise'}`}
        className="max-w-lg"
      >
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-3">
            {itemType === 'vocabulary' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Term" name="term" defaultValue={v.term} />
                  <Field
                    label="Article (der/die/das)"
                    name="article"
                    defaultValue={v.article}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Plural" name="plural" defaultValue={v.plural} />
                  <Field
                    label="Translation"
                    name="translation"
                    defaultValue={v.translation}
                  />
                </div>
                <Field
                  label="Context"
                  name="context"
                  defaultValue={v.context}
                />
                <Field
                  label="Example Sentence"
                  name="example_sentence"
                  defaultValue={v.example_sentence}
                  multiline
                />
                <Field
                  label="Example Translation"
                  name="example_translation"
                  defaultValue={v.example_translation}
                  multiline
                />
              </>
            )}

            {itemType === 'grammar' && (
              <>
                <Field
                  label="Pattern Name"
                  name="pattern_name"
                  defaultValue={g.pattern_name}
                />
                <Field
                  label="Rule"
                  name="rule"
                  defaultValue={g.rule}
                  multiline
                />
                <div>
                  <label className="text-xs font-medium text-text-2">
                    Examples (one per line)
                  </label>
                  <textarea
                    name="examples"
                    defaultValue={(g.examples ?? []).join('\n')}
                    rows={4}
                    className="mt-1 w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </>
            )}

            {itemType !== 'vocabulary' && itemType !== 'grammar' && (
              <>
                <Field label="Format" name="format" defaultValue={ex.format} />
                <Field
                  label="Description"
                  name="description"
                  defaultValue={ex.description}
                  multiline
                />
                <Field
                  label="Page Hint"
                  name="page_hint"
                  defaultValue={ex.page_hint}
                />
              </>
            )}

            {error && <p className="text-xs text-destructive">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-border px-4 py-2 text-sm text-text-2 hover:bg-surface-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-60"
              >
                {isPending ? 'Saving…' : 'Save'}
              </button>
            </div>
          </form>
      </Dialog>
    </>
  );
}
