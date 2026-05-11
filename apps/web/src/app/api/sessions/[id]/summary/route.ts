import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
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

  const { data: session, error } = await supabase
    .from('review_sessions')
    .select(
      'id, status, score, questions_total, questions_correct, duration_seconds, scheduled_duration_min, started_at, ended_at, folder_ids',
    )
    .eq('id', params.id)
    .eq('user_id', user.id)
    .maybeSingle();

  if (error || !session) {
    return NextResponse.json({ error: 'session not found' }, { status: 404 });
  }

  // Get missed questions (is_correct = false)
  const { data: missed } = await supabase
    .from('session_questions')
    .select('id, question_prompt, correct_answer, user_answer, question_type, ai_explanation')
    .eq('session_id', params.id)
    .eq('is_correct', false)
    .order('created_at', { ascending: true });

  const accuracy =
    session.questions_total > 0
      ? Math.round((session.questions_correct / session.questions_total) * 100)
      : 0;

  return NextResponse.json({
    sessionId: session.id,
    status: session.status,
    score: session.score,
    questionsTotal: session.questions_total,
    questionsCorrect: session.questions_correct,
    accuracy,
    durationSeconds: session.duration_seconds,
    scheduledDurationMin: session.scheduled_duration_min,
    missed: missed ?? [],
  });
}
