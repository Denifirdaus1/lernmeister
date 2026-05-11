'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, XCircle } from 'lucide-react';

type Job = {
  id: string;
  file_name: string;
  status: string;
  items_extracted: number | null;
  error_message: string | null;
};

export function UploadStatusBanner({ folderId }: { folderId: string }) {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const wasActiveRef = useRef(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    async function poll() {
      try {
        const res = await fetch(`/api/upload/status?folderId=${folderId}`);
        if (!res.ok || cancelled) return;
        const data: { jobs: Job[] } = await res.json();
        const currentJobs = data.jobs ?? [];
        setJobs(currentJobs);

        const active = currentJobs.some(
          (j) => j.status === 'pending' || j.status === 'processing',
        );

        if (active) {
          wasActiveRef.current = true;
          timer = setTimeout(poll, 3000);
        } else if (wasActiveRef.current) {
          wasActiveRef.current = false;
          router.refresh();
        }
      } catch {
        // ignore transient network errors
      }
    }

    poll();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [folderId, router]);

  const pending = jobs.filter(
    (j) => j.status === 'pending' || j.status === 'processing',
  );
  const failed = jobs.filter((j) => j.status === 'failed');

  if (pending.length === 0 && failed.length === 0) return null;

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4">
      {pending.length > 0 && (
        <div className="flex items-center gap-2 text-sm">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" />
          <span className="text-text-2">
            Extracting{' '}
            <span className="font-medium text-foreground">{pending.length}</span>{' '}
            {pending.length === 1 ? 'page' : 'pages'}…
          </span>
          <span className="ml-auto truncate text-xs text-text-3">
            {pending.map((j) => j.file_name).join(', ')}
          </span>
        </div>
      )}
      {failed.length > 0 && (
        <div className="flex items-center gap-2 text-sm text-destructive">
          <XCircle className="h-4 w-4 shrink-0" />
          <span>
            {failed.length} {failed.length === 1 ? 'page' : 'pages'} failed to
            extract
          </span>
        </div>
      )}
    </div>
  );
}
