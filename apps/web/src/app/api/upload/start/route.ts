import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const bodySchema = z.object({
  jobIds: z.array(z.string().uuid()).min(1).max(10),
});

const EDGE_FUNCTION_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/extract-page`;

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid-input' }, { status: 400 });
  }

  const { jobIds } = parsed.data;

  // Verify job ownership before triggering (RLS scopes query to session user)
  const { data: jobs } = await supabase
    .from('upload_jobs')
    .select('id')
    .in('id', jobIds)
    .eq('status', 'pending');

  const ownedIds = new Set((jobs ?? []).map((j) => j.id));

  // Fire-and-forget invocations — one per job
  for (const jobId of jobIds) {
    if (!ownedIds.has(jobId)) continue;
    fetch(EDGE_FUNCTION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ jobId }),
    }).catch((err) => {
      console.error('[upload/start] Edge Function invoke error:', err);
    });
  }

  return NextResponse.json({ accepted: jobIds.length }, { status: 202 });
}
