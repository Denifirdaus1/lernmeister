import Link from 'next/link';
import { ChevronRight, FolderOpen } from 'lucide-react';
import type { RecentFolder } from '@/lib/db/dashboard';

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3_600_000);
  if (h < 1) return 'just now';
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return `${Math.floor(d / 7)}w ago`;
}

type Props = { folders: RecentFolder[] };

export function RecentFolders({ folders }: Props) {
  if (folders.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-foreground">Recent Folders</h2>
        <div className="rounded-xl border border-dashed border-border py-10 text-center">
          <FolderOpen className="mx-auto mb-2 h-6 w-6 text-text-3" />
          <p className="text-sm text-text-3">No sessions yet.</p>
          <Link
            href="/app/upload"
            className="mt-2 inline-block text-xs text-primary hover:underline"
          >
            Upload your first document →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">Recent Folders</h2>
        <Link href="/app/folders" className="text-xs text-primary hover:underline">
          View all
        </Link>
      </div>
      <div className="flex flex-col gap-2">
        {folders.map((f) => (
          <Link
            key={f.id}
            href={`/app/folders/${f.id}`}
            className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3 hover:bg-surface-2"
          >
            <div>
              <p className="text-sm font-medium text-foreground">{f.name}</p>
              <p className="text-xs text-text-3">
                Last reviewed {timeAgo(f.lastSessionAt)}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-text-3" />
          </Link>
        ))}
      </div>
    </div>
  );
}
