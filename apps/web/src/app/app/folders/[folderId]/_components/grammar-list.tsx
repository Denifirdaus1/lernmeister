import { listKnowledgeItems } from '@/lib/db/knowledge-items';
import { EditItemButton } from './edit-item-dialog';
import { DeleteItemButton } from './delete-item-button';

type GrammarContent = {
  pattern_name?: string;
  rule?: string;
  examples?: string[];
};

export async function GrammarList({ folderId }: { folderId: string }) {
  const items = await listKnowledgeItems(folderId, 'grammar_pattern');

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-14 text-center">
        <p className="text-sm font-medium text-foreground">No grammar patterns yet</p>
        <p className="mt-1 text-xs text-text-3">
          Upload pages to extract grammar rules.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => {
        const c = item.content as GrammarContent;
        return (
          <div
            key={item.id}
            className="group relative rounded-xl border border-border bg-background p-4 hover:border-primary/30"
          >
            <div className="absolute right-2 top-2 flex items-center gap-1">
              <EditItemButton
                itemId={item.id}
                itemType={item.item_type}
                content={item.content as Record<string, unknown>}
              />
              <DeleteItemButton itemId={item.id} />
            </div>

            <p className="pr-10 text-sm font-semibold text-foreground">
              {c.pattern_name ?? 'Unnamed pattern'}
            </p>

            {c.rule && (
              <p className="mt-1 text-xs text-text-2">{c.rule}</p>
            )}

            {c.examples && c.examples.length > 0 && (
              <ul className="mt-2 space-y-1">
                {c.examples.map((ex, i) => (
                  <li key={i} className="text-xs text-text-3 before:mr-1.5 before:content-['→']">
                    {ex}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
