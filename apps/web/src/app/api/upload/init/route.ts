import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_ACTIVE_JOBS = 20;

const bodySchema = z.object({
  folderId: z.string().uuid(),
  files: z
    .array(
      z.object({
        name: z.string().min(1),
        size: z.number().int().min(1).max(MAX_SIZE),
        mime: z.string().refine((m) => ALLOWED_MIME.has(m), {
          message: 'Unsupported file type',
        }),
      }),
    )
    .min(1)
    .max(10),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'invalid-input', details: parsed.error.issues },
      { status: 400 },
    );
  }
  const { folderId, files } = parsed.data;

  // Verify folder ownership via RLS (0 rows = not found or not owner)
  const { data: folder } = await supabase
    .from('folders')
    .select('id')
    .eq('id', folderId)
    .maybeSingle();
  if (!folder) {
    return NextResponse.json({ error: 'folder-not-found' }, { status: 404 });
  }

  // Rate limit: max active jobs per user (RLS scopes to this user)
  const { count } = await supabase
    .from('upload_jobs')
    .select('id', { count: 'exact', head: true })
    .in('status', ['pending', 'processing']);
  if ((count ?? 0) + files.length > MAX_ACTIVE_JOBS) {
    return NextResponse.json({ error: 'too-many-jobs' }, { status: 429 });
  }

  // Create one upload_job per file. Storage upload happens client-side via
  // Supabase browser SDK (user JWT + storage RLS policy temp_uploads_insert_own).
  const results: { jobId: string; storagePath: string }[] = [];

  for (const file of files) {
    const { data: job, error: jobErr } = await supabase
      .from('upload_jobs')
      .insert({
        user_id: user.id,
        folder_id: folderId,
        file_name: file.name,
        file_size_bytes: file.size,
        status: 'pending',
        storage_path: null,
      })
      .select('id')
      .single();

    if (jobErr || !job) {
      return NextResponse.json(
        { error: 'db-error', message: jobErr?.message },
        { status: 500 },
      );
    }

    const storagePath = `${user.id}/${job.id}/${file.name}`;

    await supabase
      .from('upload_jobs')
      .update({ storage_path: storagePath })
      .eq('id', job.id);

    results.push({ jobId: job.id, storagePath });
  }

  return NextResponse.json({ jobs: results });
}
