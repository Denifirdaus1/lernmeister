'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserPill, type SidebarUser } from './user-pill';
import { BookOpen, Folder, Home, Settings } from 'lucide-react';

const links = [
  { href: '/app', label: 'Dashboard', icon: Home, exact: true, badge: false },
  { href: '/app/folders', label: 'Folders', icon: Folder, exact: false, badge: false },
  { href: '/app/flashcards', label: 'Flashcards', icon: BookOpen, exact: false, badge: true },
  { href: '/app/settings', label: 'Settings', icon: Settings, exact: false, badge: false },
];

export function AppSidebar({ user, dueCount = 0 }: { user: SidebarUser; dueCount?: number }) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 flex-col border-r border-border bg-surface md:flex">
      <div className="flex items-center gap-2 px-6 py-5">
        <span className="text-lg font-bold text-foreground">LernMeister</span>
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
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-text-2 hover:bg-surface-2 hover:text-foreground"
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
    </aside>
  );
}
