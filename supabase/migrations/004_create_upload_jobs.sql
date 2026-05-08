-- ════════════════════════════════════════════════════════════════
-- 004_create_upload_jobs.sql
-- Background extraction job tracking.
-- Plus cleanup_stale_uploads() — used by cron in 011.
-- ════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.upload_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  folder_id uuid NOT NULL REFERENCES public.folders(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_size_bytes integer CHECK (file_size_bytes > 0),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'processing', 'done', 'failed')),
  items_extracted integer CHECK (items_extracted >= 0),
  error_message text,
  storage_path text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.upload_jobs IS 'Tracks AI extraction pipeline jobs. Rows retained 7 days post-completion.';

-- ── Indexes ──
CREATE INDEX IF NOT EXISTS upload_jobs_folder_id_idx ON public.upload_jobs(folder_id);
CREATE INDEX IF NOT EXISTS upload_jobs_user_id_idx ON public.upload_jobs(user_id);
CREATE INDEX IF NOT EXISTS upload_jobs_status_idx ON public.upload_jobs(status);
CREATE INDEX IF NOT EXISTS upload_jobs_created_at_idx ON public.upload_jobs(created_at);

-- ── Cleanup stale uploads ──
-- Removes upload_jobs rows stuck in pending/processing > 15min,
-- and deletes their storage objects. Scheduled via pg_cron in 011.
CREATE OR REPLACE FUNCTION public.cleanup_stale_uploads()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  deleted_count integer := 0;
  stale_job RECORD;
BEGIN
  FOR stale_job IN
    SELECT id, storage_path
    FROM public.upload_jobs
    WHERE status IN ('pending', 'processing')
      AND created_at < now() - INTERVAL '15 minutes'
  LOOP
    -- Try to delete the storage object (best-effort, non-blocking)
    IF stale_job.storage_path IS NOT NULL THEN
      BEGIN
        DELETE FROM storage.objects
        WHERE bucket_id = 'temp-uploads'
          AND name = stale_job.storage_path;
      EXCEPTION WHEN OTHERS THEN
        -- swallow: file might already be gone
        NULL;
      END;
    END IF;

    UPDATE public.upload_jobs
      SET status = 'failed',
          error_message = COALESCE(error_message, 'cleanup: stale (>15min)'),
          storage_path = NULL,
          completed_at = COALESCE(completed_at, now())
      WHERE id = stale_job.id;

    deleted_count := deleted_count + 1;
  END LOOP;

  -- Also purge any orphaned storage objects > 15min regardless of job state
  DELETE FROM storage.objects
  WHERE bucket_id = 'temp-uploads'
    AND created_at < now() - INTERVAL '15 minutes';

  -- Hard-delete upload_jobs older than 7 days (audit retention policy)
  DELETE FROM public.upload_jobs
  WHERE created_at < now() - INTERVAL '7 days';

  RETURN deleted_count;
END;
$$;

REVOKE ALL ON FUNCTION public.cleanup_stale_uploads() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cleanup_stale_uploads() TO service_role;
