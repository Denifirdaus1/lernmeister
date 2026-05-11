import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const { data: session } = await supabase
    .from('review_sessions')
    .select('id, status, started_at, score, questions_total, questions_correct')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .maybeSingle();

  if (!session) {
    return NextResponse.json({ error: 'session not found' }, { status: 404 });
  }
  if (session.status !== 'in_progress') {
    return NextResponse.json({ ok: true });
  }

  const endedAt = new Date().toISOString();
  const durationSeconds = Math.round(
    (Date.now() - new Date(session.started_at).getTime()) / 1000,
  );

  await supabase
    .from('review_sessions')
    .update({
      status: 'completed',
      ended_at: endedAt,
      duration_seconds: durationSeconds,
    })
    .eq('id', params.id);

  // Update streak
  await (supabase.rpc as unknown as (fn: string, args: Record<string, unknown>) => Promise<unknown>)(
    'update_streak',
    { p_user_id: user.id },
  );

  return NextResponse.json({ ok: true });
}
