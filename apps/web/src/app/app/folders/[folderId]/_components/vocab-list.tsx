import { listKnowledgeItems } from '@/lib/db/knowledge-items';
import { EditItemButton } from './edit-item-dialog';
import { DeleteItemButton } from './delete-item-button';
import { SearchBox } from './search-box';

type VocabContent = {
  term?: string;
  article?: string;
  plural?: string;
  translation?: string;
  context?: string;
  example_sentence?: string;
};

export async function VocabList({
  folderId,
  search,
}: {
  folderId: string;
  search?: string;
}) {
  const items = await listKnowledgeItems(folderId, 'vocabulary', search);

  return (
    <div className="flex flex-col gap-4">
      <SearchBox defaultValue={search} />

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-14 text-center">
          <p className="text-sm font-medium text-foreground">
            {search
              ? `No vocabulary matches "${search}"`
              : 'No vocabulary yet'}
          </p>
          <p className="mt-1 text-xs text-text-3">
            {search
              ? 'Try a different search term.'
              : 'Upload pages to extract vocabulary.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface text-left">
                <th className="px-4 py-3 font-medium text-text-2">Term</th>
                <th className="px-4 py-3 font-medium text-text-2">
                  Translation
                </th>
                <th className="hidden px-4 py-3 font-medium text-text-2 md:table-cell">
                  Context
                </th>
                <th className="w-16 px-2 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-background">
              {items.map((item) => {
                const c = item.content as VocabContent;
                const term = [c.article, c.term].filter(Boolean).join(' ');
                const plural = c.plural ? `Pl. ${c.plural}` : null;
                return (
                  <tr key={item.id} className="group hover:bg-surface">
                    <td className="px-4 py-3">
                      <span className="font-medium text-foreground">{term}</span>
                      {plural && (
                        <span className="ml-2 text-xs text-text-3">{plural}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-text-2">
                      {c.translation ?? '—'}
                    </td>
                    <td className="hidden px-4 py-3 text-text-3 md:table-cell">
                      {c.context ?? c.example_sentence ?? '—'}
                    </td>
                    <td className="px-2 py-3">
                      <div className="flex items-center gap-1">
                        <EditItemButton
                          itemId={item.id}
                          itemType={item.item_type}
                          content={item.content as Record<string, unknown>}
                        />
                        <DeleteItemButton itemId={item.id} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
