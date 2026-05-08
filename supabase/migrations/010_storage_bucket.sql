-- ════════════════════════════════════════════════════════════════
-- 010_storage_bucket.sql
-- temp-uploads: private bucket for raw file intake.
-- TTL 15min (enforced by cleanup_stale_uploads + Edge Fn immediate delete).
--
-- Path convention: {user_id}/{job_id}/{filename}
-- ════════════════════════════════════════════════════════════════

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'temp-uploads',
  'temp-uploads',
  false,
  10485760, -- 10 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ── Storage RLS policies ──
-- Users can only INSERT/SELECT/DELETE within their own user_id prefix.
-- No UPDATE policy ⇒ files are immutable post-upload.

DROP POLICY IF EXISTS temp_uploads_insert_own ON storage.objects;
CREATE POLICY temp_uploads_insert_own ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'temp-uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS temp_uploads_select_own ON storage.objects;
CREATE POLICY temp_uploads_select_own ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'temp-uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS temp_uploads_delete_own ON storage.objects;
CREATE POLICY temp_uploads_delete_own ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'temp-uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
