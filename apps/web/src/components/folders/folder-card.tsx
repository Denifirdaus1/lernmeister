import Link from 'next/link';
import type { FolderSummary } from '@/lib/db/folders';
import { folderAccentClass } from './folder-color';

const LANG_LABEL: Record<string, string> = {
  de: 'German',
  en: 'English',
  id: 'Indonesian',
  fr: 'French',
  es: 'Spanish',
  ja: 'Japanese',
  ko: 'Korean',
  zh: 'Chinese',
};

function formatLanguage(code: string | null): string {
  if (!code) return 'Belum terdeteksi';
  return LANG_LABEL[code] ?? code.toUpperCase();
}

export function FolderCard({ folder }: { folder: FolderSummary }) {
  const totalItems =
    folder.counts.vocab + folder.counts.grammar + folder.counts.exercise;

  return (
    <Link
      href={`/app/folders/${folder.id}`}
      className="group relative overflow-hidden rounded-xl border border-border bg-surface p-5 transition hover:-translate-y-0.5 hover:border-text-3 hover:shadow-lg"
    >
      <span
        aria-hidden
        className={`absolute inset-x-0 top-0 h-1 ${folderAccentClass(folder.id)}`}
      />

      <div className="mb-1 flex items-start justify-between gap-3">
        <h3 className="line-clamp-2 font-head text-base font-semibold text-foreground">
          {folder.name}
        </h3>
        {totalItems === 0 && (
          <span className="shrink-0 rounded-full border border-border bg-background px-2 py-0.5 text-xs text-text-3">
            Empty
          </span>
        )}
      </div>

      <p className="mb-4 text-xs text-text-2">
        {formatLanguage(folder.detected_language)}
        {folder.detected_topic ? ` · ${folder.detected_topic}` : ''}
      </p>

      <dl className="grid grid-cols-3 gap-2 border-t border-border pt-3 text-center">
        <Stat label="Vocab" value={folder.counts.vocab} />
        <Stat label="Grammar" value={folder.counts.grammar} />
        <Stat label="Exercises" value={folder.counts.exercise} />
      </dl>
    </Link>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-wide text-text-3">
        {label}
      </dt>
      <dd className="text-sm font-semibold text-foreground">{value}</dd>
    </div>
  );
}
