'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from '@/app/app/actions';

export type SidebarUser = {
  id: string;
  email: string;
  name: string | null;
};

export function UserPill({ user }: { user: SidebarUser }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSignOut() {
    startTransition(async () => {
      await signOut();
      router.push('/');
      router.refresh();
    });
  }

  const initial =
    user.name?.charAt(0)?.toUpperCase() ||
    user.email.charAt(0)?.toUpperCase() ||
    '?';

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-surface-2"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          {initial}
        </div>
        <div className="flex-1 overflow-hidden">
          <p className="truncate text-sm font-medium text-foreground">
            {user.name || user.email}
          </p>
          <p className="truncate text-xs text-text-3">{user.email}</p>
        </div>
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setOpen(false)}
          />
          <div className="absolute bottom-full left-0 right-0 z-20 mb-1 rounded-lg border border-border bg-surface p-1 shadow-lg">
            <button
              onClick={handleSignOut}
              disabled={isPending}
              className="w-full rounded-md px-3 py-2 text-left text-sm text-text-2 transition hover:bg-surface-2 hover:text-foreground disabled:opacity-50"
            >
              {isPending ? 'Signing out…' : 'Sign Out'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
