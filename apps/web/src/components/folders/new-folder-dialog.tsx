'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { createFolder } from '@/app/app/folders/actions';

export function NewFolderButton() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    startTransition(async () => {
      const result = await createFolder({ name: trimmed });
      if (!result.ok) {
        if (result.code === 'duplicate-name') {
          toast.error('Sudah ada folder dengan nama itu');
        } else {
          toast.error(result.message ?? 'Gagal membuat folder');
        }
        return;
      }
      toast.success('Folder dibuat');
      setOpen(false);
      setName('');
      router.push(`/app/folders/${result.data.id}`);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
      >
        <Plus className="h-4 w-4" />
        New Folder
      </button>

      <Dialog
        open={open}
        onClose={() => {
          if (!isPending) {
            setOpen(false);
            setName('');
          }
        }}
        title="Bikin Folder Baru"
        description="Kasih nama yang gampang diingat — misalnya bab atau topik dari bukumu."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="folder-name"
              className="mb-1 block text-sm font-medium text-text-2"
            >
              Nama folder
            </label>
            <input
              id="folder-name"
              type="text"
              required
              maxLength={80}
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Misal: Kapitel 3 — Berufe"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setName('');
              }}
              disabled={isPending}
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition hover:bg-surface-2 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending || !name.trim()}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
            >
              {isPending ? 'Membuat…' : 'Buat'}
            </button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
