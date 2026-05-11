import { useQuery } from '@tanstack/react-query';

export type UploadJob = {
  id: string;
  file_name: string;
  file_size_bytes: number | null;
  status: 'pending' | 'processing' | 'done' | 'failed';
  items_extracted: number | null;
  error_message: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
};

async function fetchStatus(folderId: string): Promise<{ jobs: UploadJob[] }> {
  const r = await fetch(`/api/upload/status?folderId=${folderId}`);
  if (!r.ok) throw new Error('Failed to fetch upload status');
  return r.json() as Promise<{ jobs: UploadJob[] }>;
}

/**
 * Polls upload job status for a folder every 3 seconds while any job is
 * pending or processing. Stops polling once all are done/failed.
 */
export function useUploadStatus(folderId: string, enabled = true) {
  return useQuery({
    queryKey: ['upload-status', folderId],
    queryFn: () => fetchStatus(folderId),
    enabled,
    refetchInterval: (query) => {
      const jobs = query.state.data?.jobs;
      const hasActive = jobs?.some(
        (j) => j.status === 'pending' || j.status === 'processing',
      );
      return hasActive ? 3000 : false;
    },
  });
}
