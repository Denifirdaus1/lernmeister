'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { DropZone } from '@/components/upload/drop-zone';
import { FileRow, type FileRowData, type FileStatus } from '@/components/upload/file-row';
import { PrivacyBanner } from '@/components/upload/privacy-banner';
import { useUploadStatus } from '@/hooks/use-upload-status';
import { createClient } from '@/lib/supabase/browser';

type LocalFile = FileRowData & { file: File };

export default function UploadPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const folderId = searchParams.get('folderId') ?? '';

  const [files, setFiles] = useState<LocalFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [jobIds, setJobIds] = useState<string[]>([]);
  const pollEnabled = jobIds.length > 0;

  const { data: statusData } = useUploadStatus(folderId, pollEnabled);

  // Merge server-side job statuses into local file list
  useEffect(() => {
    if (!statusData) return;
    const jobMap = new Map(statusData.jobs.map((j) => [j.id, j]));
    setFiles((prev) =>
      prev.map((f) => {
        const serverJob = f.id ? jobMap.get(f.id) : undefined;
        if (!serverJob) return f;
        return {
          ...f,
          status: serverJob.status as FileStatus,
          itemsExtracted: serverJob.items_extracted ?? undefined,
          errorMessage: serverJob.error_message ?? undefined,
        };
      }),
    );
  }, [statusData]);

  // Notify when all jobs complete
  const notifiedRef = useRef(false);
  useEffect(() => {
    if (jobIds.length === 0 || notifiedRef.current) return;
    const done = files.filter((f) => f.status === 'done').length;
    const failed = files.filter((f) => f.status === 'failed').length;
    if (done + failed === jobIds.length && jobIds.length > 0) {
      notifiedRef.current = true;
      const total = files.reduce((s, f) => s + (f.itemsExtracted ?? 0), 0);
      if (done > 0) toast.success(`+${total} items extracted from ${done} file(s)`);
      if (failed > 0) toast.error(`${failed} file(s) failed — check details below`);
    }
  }, [files, jobIds]);

  const handleFiles = useCallback((newFiles: File[]) => {
    const rows: LocalFile[] = newFiles.map((f) => ({
      id: '',
      name: f.name,
      size: f.size,
      status: 'queued',
      progress: 0,
      file: f,
    }));
    setFiles((prev) => [...prev, ...rows]);
  }, []);

  async function startUpload() {
    if (!folderId) {
      toast.error('Pilih folder dulu');
      return;
    }
    const queued = files.filter((f) => f.status === 'queued');
    if (queued.length === 0) return;

    setIsUploading(true);

    // 1. Init — get signed URLs + job IDs
    const initRes = await fetch('/api/upload/init', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        folderId,
        files: queued.map((f) => ({ name: f.name, size: f.size, mime: f.file.type })),
      }),
    });

    if (!initRes.ok) {
      toast.error('Gagal inisialisasi upload');
      setIsUploading(false);
      return;
    }

    const { jobs } = (await initRes.json()) as {
      jobs: { jobId: string; storagePath: string }[];
    };

    // Assign job IDs to local files
    setFiles((prev) => {
      let qIdx = 0;
      return prev.map((f) => {
        if (f.status !== 'queued') return f;
        const job = jobs[qIdx++];
        return job ? { ...f, id: job.jobId, status: 'uploading' as FileStatus } : f;
      });
    });

    // 2. Upload each file directly to Supabase Storage via browser SDK (user JWT)
    const supabase = createClient();
    const newJobIds: string[] = [];
    for (let i = 0; i < queued.length; i++) {
      const job = jobs[i];
      const localFile = queued[i];
      if (!job || !localFile) continue;

      const { error: uploadErr } = await supabase.storage
        .from('temp-uploads')
        .upload(job.storagePath, localFile.file, {
          contentType: localFile.file.type,
          upsert: false,
        });

      if (uploadErr) {
        toast.error(`Gagal upload ${localFile.name}: ${uploadErr.message}`);
        setFiles((prev) =>
          prev.map((f) =>
            f.id === job.jobId
              ? { ...f, status: 'failed' as FileStatus, errorMessage: uploadErr.message }
              : f,
          ),
        );
        continue;
      }

      setFiles((prev) =>
        prev.map((f) =>
          f.id === job.jobId ? { ...f, status: 'pending' as FileStatus, progress: 100 } : f,
        ),
      );
      newJobIds.push(job.jobId);
    }

    setJobIds((prev) => [...prev, ...newJobIds]);

    // 3. Trigger extraction
    await fetch('/api/upload/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobIds: newJobIds }),
    });

    setIsUploading(false);
  }

  const queuedCount = files.filter((f) => f.status === 'queued').length;
  const allDone =
    files.length > 0 &&
    files.every((f) => f.status === 'done' || f.status === 'failed');

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        {folderId ? (
          <Link
            href={`/app/folders/${folderId}`}
            className="rounded-md p-1.5 text-text-2 transition hover:bg-surface-2 hover:text-foreground"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
        ) : (
          <Link
            href="/app/folders"
            className="rounded-md p-1.5 text-text-2 transition hover:bg-surface-2 hover:text-foreground"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
        )}
        <div>
          <h1 className="font-head text-2xl font-bold text-foreground">
            Upload Pages
          </h1>
          <p className="text-sm text-text-2">
            Upload halaman buku untuk diekstrak AI
          </p>
        </div>
      </div>

      <PrivacyBanner />

      <DropZone onFiles={handleFiles} disabled={isUploading} />

      {files.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">
            {files.length} file{files.length !== 1 ? 's' : ''}
          </p>
          {files.map((f, i) => (
            <FileRow key={`${f.id || f.name}-${i}`} file={f} />
          ))}
        </div>
      )}

      {files.length > 0 && (
        <div className="flex items-center justify-between gap-4">
          {allDone && folderId && (
            <button
              onClick={() => router.push(`/app/folders/${folderId}`)}
              className="text-sm font-medium text-primary hover:underline"
            >
              Lihat hasil di folder →
            </button>
          )}
          <button
            onClick={startUpload}
            disabled={isUploading || queuedCount === 0}
            className="ml-auto rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            {isUploading
              ? 'Mengupload…'
              : queuedCount > 0
                ? `Upload ${queuedCount} file${queuedCount !== 1 ? 's' : ''}`
                : 'Semua diupload'}
          </button>
        </div>
      )}
    </div>
  );
}
