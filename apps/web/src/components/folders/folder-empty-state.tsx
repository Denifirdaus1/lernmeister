import { FolderPlus } from 'lucide-react';

export function FolderEmptyState({
  hasSearch,
  searchTerm,
}: {
  hasSearch: boolean;
  searchTerm?: string;
}) {
  if (hasSearch) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-surface px-6 py-12 text-center">
        <p className="text-sm text-text-2">
          Tidak ada folder dengan nama
          <span className="font-medium text-foreground"> &ldquo;{searchTerm}&rdquo;</span>.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-dashed border-border bg-surface px-6 py-16 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 text-text-2">
        <FolderPlus className="h-6 w-6" />
      </div>
      <h2 className="mb-1 font-head text-lg font-semibold text-foreground">
        Belum ada folder
      </h2>
      <p className="mx-auto max-w-sm text-sm text-text-2">
        Bikin folder pertamamu untuk mulai mengorganisir materi belajar dari
        buku bahasa apapun.
      </p>
    </div>
  );
}
