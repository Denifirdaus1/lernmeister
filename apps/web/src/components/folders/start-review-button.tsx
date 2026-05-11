'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlayCircle, Loader2 } from 'lucide-react';
import { useSessionStore } from '@/stores/session-store';

type Props = { folderId: string; folderName: string; disabled?: boolean };

export function StartReviewButton({ folderId, folderName, disabled }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const initSession = useSessionStore((s) => s.initSession);

  async function handleClick() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folderId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to start session');
        return;
      }
      initSession({
        sessionId: data.sessionId,
        folderId,
        folderName,
        questions: data.questions,
        durationMin: data.durationMin,
      });
      router.push(`/app/session/${data.sessionId}`);
    } catch {
      setError('Network error — please try again');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={handleClick}
        disabled={loading || disabled}
        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white transition hover:bg-primary/90 disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <PlayCircle className="h-4 w-4" />
        )}
        {loading ? 'Generating…' : 'Start Review'}
      </button>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
