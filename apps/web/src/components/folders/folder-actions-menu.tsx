'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { renameFolder, deleteFolder } from '@/app/app/folders/actions';

type Props = {
  folderId: string;
  folderName: string;
};

export function FolderActionsMenu({ folderId, folderName }: Props) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [name, setName] = useState(folderName);
  const [isPending, startTransition] = useTransition();

  function openRename() {
    setMenuOpen(false);
    setName(folderName);
    setRenameOpen(true);
  }
  function openDelete() {
    setMenuOpen(false);
    setDeleteOpen(true);
  }

  function handleRename(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || trimmed === folderName) {
      setRenameOpen(false);
      return;
    }
    startTransition(async () => {
      const result = await renameFolder({ id: folderId, name: trimmed });
      if (!result.ok) {
        toast.error(
          result.code === 'duplicate-name'
            ? 'Sudah ada folder dengan nama itu'
            : (result.message ?? 'Gagal rename folder'),
        );
        return;
      }
      toast.success('Folder berhasil direname');
      setRenameOpen(false);
      router.refresh();
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteFolder({ id: folderId });
      if (!result.ok) {
        toast.error(result.message ?? 'Gagal menghapus folder');
        setDeleteOpen(false);
        return;
      }
      toast.success('Folder dihapus');
      router.push('/app/folders');
    });
  }

  return (
    <>
      <div className="relative">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Folder actions"
          className="rounded-lg border border-border bg-surface px-3 py-2 transition hover:bg-surface-2"
        >
          <MoreHorizontal className="h-4 w-4 text-text-2" />
        </button>

        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute right-0 top-full z-20 mt-1 w-40 rounded-lg border border-border bg-surface p-1 shadow-lg">
              <button
                onClick={openRename}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-text-2 transition hover:bg-surface-2 hover:text-foreground"
              >
                <Pencil className="h-3.5 w-3.5" />
                Rename
              </button>
              <button
                onClick={openDelete}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-accent-red transition hover:bg-surface-2"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </>
        )}
      </div>

      <Dialog
        open={renameOpen}
        onClose={() => !isPending && setRenameOpen(false)}
        title="Rename Folder"
      >
        <form onSubmit={handleRename} className="space-y-4">
          <input
            type="text"
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRenameOpen(false)}
              disabled={isPending}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-2 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending || !name.trim()}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {isPending ? 'Menyimpan…' : 'Simpan'}
            </button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={deleteOpen}
        onClose={() => !isPending && setDeleteOpen(false)}
        title="Hapus Folder?"
        description={`Folder "${folderName}" beserta semua isinya akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`}
      >
        <div className="flex justify-end gap-2">
          <button
            onClick={() => setDeleteOpen(false)}
            disabled={isPending}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-2 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={handleDelete}
            disabled={isPending}
            className="rounded-lg bg-accent-red px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? 'Menghapus…' : 'Hapus'}
          </button>
        </div>
      </Dialog>
    </>
  );
}
