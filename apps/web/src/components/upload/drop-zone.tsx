'use client';

import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud } from 'lucide-react';
import { cn } from '@/lib/utils';

const ACCEPTED = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'application/pdf': ['.pdf'],
};
const MAX_SIZE = 10 * 1024 * 1024;

type Props = {
  onFiles: (files: File[]) => void;
  disabled?: boolean;
};

export function DropZone({ onFiles, disabled }: Props) {
  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted.length > 0) onFiles(accepted);
    },
    [onFiles],
  );

  const { getRootProps, getInputProps, isDragActive, fileRejections } =
    useDropzone({
      onDrop,
      accept: ACCEPTED,
      maxSize: MAX_SIZE,
      maxFiles: 10,
      disabled,
    });

  return (
    <div className="space-y-2">
      <div
        {...getRootProps()}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-10 transition',
          isDragActive
            ? 'border-primary bg-primary/5 text-primary'
            : 'border-border bg-surface text-text-2 hover:border-text-3 hover:bg-surface-2',
          disabled && 'cursor-not-allowed opacity-50',
        )}
      >
        <input {...getInputProps()} />
        <UploadCloud
          className={cn('h-8 w-8', isDragActive ? 'text-primary' : 'text-text-3')}
        />
        <div className="text-center">
          <p className="text-sm font-medium">
            {isDragActive
              ? 'Lepas file di sini…'
              : 'Drag & drop atau klik untuk pilih file'}
          </p>
          <p className="mt-1 text-xs text-text-3">
            JPEG, PNG, WEBP, PDF · Maks 10 MB per file · Maks 10 file
          </p>
        </div>
      </div>

      {fileRejections.length > 0 && (
        <ul className="space-y-1">
          {fileRejections.map(({ file, errors }) => (
            <li key={file.name} className="text-xs text-accent-red">
              <span className="font-medium">{file.name}</span>:{' '}
              {errors.map((e) => e.message).join(', ')}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
