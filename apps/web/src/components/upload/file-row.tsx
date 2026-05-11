import { FileImage, CheckCircle2, XCircle, Loader2, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export type FileStatus = 'queued' | 'uploading' | 'pending' | 'processing' | 'done' | 'failed';

export type FileRowData = {
  id: string;
  name: string;
  size: number;
  status: FileStatus;
  progress?: number;
  itemsExtracted?: number;
  errorMessage?: string;
};

const STATUS_ICON: Record<FileStatus, React.ReactNode> = {
  queued: <Clock className="h-4 w-4 text-text-3" />,
  uploading: <Loader2 className="h-4 w-4 animate-spin text-primary" />,
  pending: <Loader2 className="h-4 w-4 animate-spin text-primary" />,
  processing: <Loader2 className="h-4 w-4 animate-spin text-accent-amber" />,
  done: <CheckCircle2 className="h-4 w-4 text-accent-green" />,
  failed: <XCircle className="h-4 w-4 text-accent-red" />,
};

const STATUS_LABEL: Record<FileStatus, string> = {
  queued: 'Queued',
  uploading: 'Uploading…',
  pending: 'Waiting…',
  processing: 'Extracting…',
  done: 'Done',
  failed: 'Failed',
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileRow({ file }: { file: FileRowData }) {
  const isActive = file.status === 'uploading' || file.status === 'processing' || file.status === 'pending';

  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-surface-2 text-text-3">
          <FileImage className="h-4 w-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-medium text-foreground">
              {file.name}
            </p>
            <div className="flex shrink-0 items-center gap-1.5">
              {STATUS_ICON[file.status]}
              <span
                className={cn(
                  'text-xs',
                  file.status === 'done' && 'text-accent-green',
                  file.status === 'failed' && 'text-accent-red',
                  file.status === 'processing' && 'text-accent-amber',
                  !['done', 'failed', 'processing'].includes(file.status) &&
                    'text-text-3',
                )}
              >
                {file.status === 'done' && file.itemsExtracted !== undefined
                  ? `+${file.itemsExtracted} items`
                  : STATUS_LABEL[file.status]}
              </span>
            </div>
          </div>

          <p className="mt-0.5 text-xs text-text-3">{formatBytes(file.size)}</p>

          {isActive && (
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-2">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-300',
                  file.status === 'processing'
                    ? 'bg-accent-amber animate-pulse'
                    : 'bg-primary',
                )}
                style={{
                  width:
                    file.status === 'uploading'
                      ? `${file.progress ?? 0}%`
                      : file.status === 'processing'
                        ? '80%'
                        : '40%',
                }}
              />
            </div>
          )}

          {file.status === 'failed' && file.errorMessage && (
            <p className="mt-1 truncate text-xs text-accent-red">
              {file.errorMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
