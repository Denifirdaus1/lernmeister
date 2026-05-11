import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';
import type { QuestionType } from '@/lib/openai/generate-questions';

const bodySchema = z.object({
  questionType: z.string(),
  prompt: z.string(),
  options: z.array(z.string()).default([]),
  correctAnswer: z.string(),
  userAnswer: z.string(),
  knowledgeItemId: z.string().uuid(),
  aiExplanation: z.string(),
  timeMs: z.number().int().min(0),
});

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  // Verify session ownership
  const { data: session } = await supabase
    .from('review_sessions')
    .select('id, status, score, questions_total, questions_correct')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .maybeSingle();

  if (!session) {
    return NextResponse.json({ error: 'session not found' }, { status: 404 });
  }
  if (session.status !== 'in_progress') {
    return NextResponse.json({ error: 'session already ended' }, { status: 409 });
  }

  const raw = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const {
    questionType,
    prompt,
    correctAnswer,
    userAnswer,
    knowledgeItemId,
    aiExplanation,
    timeMs,
  } = parsed.data;

  // Score
  const isCorrect =
    userAnswer.trim().toLowerCase() === correctAnswer.trim().toLowerCase();
  let scoreDelta = 0;
  if (isCorrect) {
    scoreDelta = 10;
    if (timeMs <= 10_000) {
      scoreDelta += Math.round(5 * (1 - timeMs / 10_000));
    }
  }

  // Insert session_question row
  await supabase.from('session_questions').insert({
    session_id: params.id,
    user_id: user.id,
    knowledge_item_id: knowledgeItemId,
    question_type: questionType as QuestionType,
    question_prompt: prompt,
    correct_answer: correctAnswer,
    user_answer: userAnswer,
    is_correct: isCorrect,
    time_taken_ms: timeMs,
    ai_explanation: aiExplanation,
  });

  // Update session aggregate
  await supabase
    .from('review_sessions')
    .update({
      score: session.score + scoreDelta,
      questions_total: session.questions_total + 1,
      questions_correct: session.questions_correct + (isCorrect ? 1 : 0),
    })
    .eq('id', params.id);

  // Update knowledge_item stats (fetch + increment)
  const { data: kItem } = await supabase
    .from('knowledge_items')
    .select('times_seen, times_correct')
    .eq('id', knowledgeItemId)
    .maybeSingle();

  if (kItem) {
    await supabase
      .from('knowledge_items')
      .update({
        times_seen: kItem.times_seen + 1,
        times_correct: kItem.times_correct + (isCorrect ? 1 : 0),
      })
      .eq('id', knowledgeItemId);
  }

  return NextResponse.json({
    isCorrect,
    correctAnswer,
    aiExplanation,
    scoreDelta,
    totalScore: session.score + scoreDelta,
  });
}
