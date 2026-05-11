'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, BookOpen, Folder, Home, Settings } from 'lucide-react';
import type { SidebarUser } from './user-pill';
import { UserPill } from './user-pill';

const links = [
  { href: '/app', label: 'Dashboard', icon: Home, exact: true, badge: false },
  { href: '/app/folders', label: 'Folders', icon: Folder, exact: false, badge: false },
  { href: '/app/flashcards', label: 'Flashcards', icon: BookOpen, exact: false, badge: true },
  { href: '/app/settings', label: 'Settings', icon: Settings, exact: false, badge: false },
];

type Props = { user: SidebarUser; dueCount?: number };

export function MobileNav({ user, dueCount = 0 }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      {/* Top bar */}
      <header className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 md:hidden">
        <span className="text-base font-bold text-foreground">LernMeister</span>
        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="rounded-lg p-2 text-text-2 hover:bg-surface-2"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface transition-transform duration-200 md:hidden ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4">
          <span className="font-bold text-foreground">LernMeister</span>
          <button
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-text-2 hover:bg-surface-2"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-4">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = link.exact
              ? pathname === link.href
              : pathname === link.href || pathname.startsWith(link.href + '/');
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-text-2 hover:bg-surface-2 hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="flex-1">{link.label}</span>
                {link.badge && dueCount > 0 && (
                  <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                    {dueCount > 99 ? '99+' : dueCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-4">
          <UserPill user={user} />
        </div>
      </div>
    </>
  );
}
