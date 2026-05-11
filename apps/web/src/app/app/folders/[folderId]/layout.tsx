import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, BookOpen, Layers, Dumbbell, UploadCloud } from 'lucide-react';
import { getFolder } from '@/lib/db/folders';
import { FolderActionsMenu } from '@/components/folders/folder-actions-menu';
import { StartReviewButton } from '@/components/folders/start-review-button';
import { folderAccentClass } from '@/components/folders/folder-color';

type Props = {
  children: React.ReactNode;
  params: { folderId: string };
};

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

export async function generateMetadata({ params }: Props) {
  const folder = await getFolder(params.folderId);
  return { title: folder ? `${folder.name} — LernMeister` : 'Folder' };
}

export default async function FolderDetailLayout({ children, params }: Props) {
  const folder = await getFolder(params.folderId);
  if (!folder) notFound();

  const accentBg = folderAccentClass(folder.id);
  const langLabel =
    LANG_LABEL[folder.detected_language ?? ''] ??
    folder.detected_language?.toUpperCase() ??
    null;

  return (
    <div className="flex h-full flex-col gap-6">
      <nav className="flex items-center gap-1 text-sm text-text-3">
        <Link href="/app/folders" className="hover:text-foreground">
          My Folders
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">{folder.name}</span>
      </nav>

      <div className="relative overflow-hidden rounded-xl border border-border bg-surface p-6">
        <span
          aria-hidden
          className={`absolute inset-x-0 top-0 h-1.5 ${accentBg}`}
        />

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="font-head text-2xl font-bold text-foreground truncate">
              {folder.name}
            </h1>
            <p className="mt-1 text-sm text-text-2">
              {[langLabel, folder.detected_topic].filter(Boolean).join(' · ') ||
                'Belum ada informasi bahasa'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <StartReviewButton
              folderId={folder.id}
              folderName={folder.name}
              disabled={folder.counts.vocab + folder.counts.grammar < 5}
            />
            <Link
              href={`/app/upload?folderId=${folder.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition hover:bg-surface-2"
            >
              <UploadCloud className="h-4 w-4" />
              Add Pages
            </Link>
            <FolderActionsMenu
              folderId={folder.id}
              folderName={folder.name}
            />
          </div>
        </div>

        <dl className="mt-5 flex flex-wrap gap-6">
          <Stat
            icon={<BookOpen className="h-4 w-4" />}
            label="Vocabulary"
            value={folder.counts.vocab}
          />
          <Stat
            icon={<Layers className="h-4 w-4" />}
            label="Grammar"
            value={folder.counts.grammar}
          />
          <Stat
            icon={<Dumbbell className="h-4 w-4" />}
            label="Exercises"
            value={folder.counts.exercise}
          />
        </dl>
      </div>

      {children}
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-text-3">{icon}</span>
      <dt className="text-sm text-text-2">{label}</dt>
      <dd className="text-sm font-semibold text-foreground">{value}</dd>
    </div>
  );
}
