-- ════════════════════════════════════════════════════════════════
-- 011_cron_cleanup.sql
-- Schedule cleanup_stale_uploads() to run every 5 minutes.
-- Dual-deletion strategy: immediate delete on success (Edge Fn)
-- + cron fallback here for failure/abandonment cases.
-- ════════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Unschedule existing job (idempotent re-run)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'cleanup-stale-uploads') THEN
    PERFORM cron.unschedule('cleanup-stale-uploads');
  END IF;
END;
$$;

SELECT cron.schedule(
  'cleanup-stale-uploads',
  '*/5 * * * *',
  $$SELECT public.cleanup_stale_uploads();$$
);
