'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { deleteItem } from '../actions';

export function DeleteItemButton({ itemId }: { itemId: string }) {
  const [confirm, setConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleClick() {
    if (!confirm) {
      setConfirm(true);
      setTimeout(() => setConfirm(false), 3000);
      return;
    }
    startTransition(async () => {
      await deleteItem({ id: itemId });
      router.refresh();
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      title={confirm ? 'Click again to confirm' : 'Delete'}
      className={`rounded p-1 opacity-0 transition-all group-hover:opacity-100 ${
        confirm
          ? 'text-destructive opacity-100'
          : 'text-text-3 hover:text-destructive'
      } disabled:opacity-40`}
    >
      <Trash2 className="h-3.5 w-3.5" />
    </button>
  );
}
