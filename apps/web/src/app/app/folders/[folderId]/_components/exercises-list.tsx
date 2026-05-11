import { listKnowledgeItems } from '@/lib/db/knowledge-items';
import { EditItemButton } from './edit-item-dialog';
import { DeleteItemButton } from './delete-item-button';

type ExerciseContent = {
  format?: string;
  description?: string;
  page_hint?: string;
};

const FORMAT_LABEL: Record<string, string> = {
  fill_in_blank: 'Fill in the Blank',
  matching: 'Matching',
  multiple_choice: 'Multiple Choice',
  translation: 'Translation',
  free_writing: 'Free Writing',
};

export async function ExercisesList({ folderId }: { folderId: string }) {
  const items = await listKnowledgeItems(folderId, 'exercise_type');

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-14 text-center">
        <p className="text-sm font-medium text-foreground">No exercises yet</p>
        <p className="mt-1 text-xs text-text-3">
          Upload pages to extract practice exercises.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const c = item.content as ExerciseContent;
        const formatLabel =
          FORMAT_LABEL[c.format ?? ''] ?? c.format ?? 'Exercise';
        return (
          <div
            key={item.id}
            className="group relative flex flex-col rounded-xl border border-border bg-background p-4 hover:border-primary/30"
          >
            <div className="absolute right-2 top-2 flex items-center gap-1">
              <EditItemButton
                itemId={item.id}
                itemType={item.item_type}
                content={item.content as Record<string, unknown>}
              />
              <DeleteItemButton itemId={item.id} />
            </div>

            <span className="inline-flex w-fit items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              {formatLabel}
            </span>

            <p className="mt-2 pr-10 text-sm text-text-2">
              {c.description ?? '—'}
            </p>

            {c.page_hint && (
              <p className="mt-auto pt-3 text-xs text-text-3">
                Halaman {c.page_hint}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
