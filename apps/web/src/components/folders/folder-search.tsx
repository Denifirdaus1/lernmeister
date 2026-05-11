'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';

const DEBOUNCE_MS = 250;

/**
 * Search input that pushes `?q=` to the URL with a debounce. Server component
 * page reads the param to filter results.
 */
export function FolderSearch() {
  const router = useRouter();
  const params = useSearchParams();
  const initial = params.get('q') ?? '';
  const [value, setValue] = useState(initial);

  // Sync local state if the URL changes externally (e.g. browser back).
  useEffect(() => {
    setValue(params.get('q') ?? '');
  }, [params]);

  useEffect(() => {
    const handle = setTimeout(() => {
      const current = params.get('q') ?? '';
      if (value === current) return;
      const next = new URLSearchParams(params.toString());
      if (value) next.set('q', value);
      else next.delete('q');
      const qs = next.toString();
      router.replace(qs ? `/app/folders?${qs}` : '/app/folders');
    }, DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [value, params, router]);

  return (
    <div className="relative w-full max-w-sm">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-3" />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Cari folder…"
        className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-text-3 focus:border-primary focus:ring-1 focus:ring-primary"
      />
    </div>
  );
}
