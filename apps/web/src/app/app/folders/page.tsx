import { Suspense } from 'react';
import { listFolders } from '@/lib/db/folders';
import { FolderCard } from '@/components/folders/folder-card';
import { FolderEmptyState } from '@/components/folders/folder-empty-state';
import { NewFolderButton } from '@/components/folders/new-folder-dialog';
import { FolderSearch } from '@/components/folders/folder-search';

type Props = {
  searchParams: { q?: string };
};

export const metadata = { title: 'My Folders — LernMeister' };

async function FolderGrid({ search }: { search?: string }) {
  const folders = await listFolders(search);

  if (folders.length === 0) {
    return (
      <FolderEmptyState hasSearch={!!search} searchTerm={search} />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {folders.map((folder) => (
        <FolderCard key={folder.id} folder={folder} />
      ))}
    </div>
  );
}

export default async function FoldersPage({ searchParams }: Props) {
  const search = searchParams.q?.trim() || undefined;
  const totalFolders = await listFolders();

  return (
    <div className="flex h-full flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-head text-2xl font-bold text-foreground">
            My Folders
          </h1>
          <p className="mt-0.5 text-sm text-text-2">
            {totalFolders.length} folder
            {totalFolders.length !== 1 ? 's' : ''}
          </p>
        </div>
        <NewFolderButton />
      </div>

      <Suspense>
        <FolderSearch />
      </Suspense>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-40 animate-pulse rounded-xl border border-border bg-surface"
              />
            ))}
          </div>
        }
      >
        <FolderGrid search={search} />
      </Suspense>
    </div>
  );
}
