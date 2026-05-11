import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Trophy, Target, Clock, RotateCcw } from 'lucide-react';

type Props = { params: { sessionId: string } };

type MissedQuestion = {
  id: string;
  question_prompt: string;
  correct_answer: string;
  user_answer: string | null;
  question_type: string;
  ai_explanation: string | null;
};

export default async function SummaryPage({ params }: Props) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) notFound();

  const { data: session } = await supabase
    .from('review_sessions')
    .select(
      'id, status, score, questions_total, questions_correct, duration_seconds, scheduled_duration_min, folder_ids',
    )
    .eq('id', params.sessionId)
    .eq('user_id', user.id)
    .maybeSingle();

  if (!session) notFound();

  const { data: missed } = await supabase
    .from('session_questions')
    .select('id, question_prompt, correct_answer, user_answer, question_type, ai_explanation')
    .eq('session_id', params.sessionId)
    .eq('is_correct', false)
    .order('created_at', { ascending: true });

  const folderId = (session.folder_ids as string[])[0];
  const accuracy =
    session.questions_total > 0
      ? Math.round((session.questions_correct / session.questions_total) * 100)
      : 0;

  const durationMin = session.duration_seconds
    ? Math.ceil(session.duration_seconds / 60)
    : session.scheduled_duration_min;

  return (
    <div className="mx-auto w-full max-w-2xl py-6">
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Trophy className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-head text-2xl font-bold text-foreground">
            Session Complete!
          </h1>
          <p className="mt-1 text-sm text-text-2">
            Great work — here&apos;s how you did
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3">
          <StatCard
            icon={<Trophy className="h-5 w-5" />}
            label="Score"
            value={String(session.score)}
            accent
          />
          <StatCard
            icon={<Target className="h-5 w-5" />}
            label="Accuracy"
            value={`${accuracy}%`}
          />
          <StatCard
            icon={<Clock className="h-5 w-5" />}
            label="Duration"
            value={`${durationMin}m`}
          />
        </div>

        <div className="rounded-xl border border-border bg-surface p-4 text-center text-sm text-text-2">
          {session.questions_correct} correct out of {session.questions_total} questions
        </div>

        {/* Missed items */}
        {missed && missed.length > 0 && (
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-foreground">
              Review these ({missed.length})
            </h2>
            {(missed as MissedQuestion[]).map((q) => (
              <div
                key={q.id}
                className="rounded-xl border border-border bg-background p-4"
              >
                <p className="text-sm font-medium text-foreground">{q.question_prompt}</p>
                {q.user_answer && (
                  <p className="mt-1 text-xs text-destructive line-through">
                    {q.user_answer}
                  </p>
                )}
                <p className="mt-1 text-sm text-accent-green">
                  ✓ {q.correct_answer}
                </p>
                {q.ai_explanation && (
                  <p className="mt-2 text-xs text-text-3">{q.ai_explanation}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-2 sm:flex-row">
          {folderId && (
            <Link
              href={`/app/folders/${folderId}`}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground hover:bg-surface-2"
            >
              Back to Folder
            </Link>
          )}
          {folderId && (
            <StartAgainButton folderId={folderId} />
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center gap-1 rounded-xl border p-4 ${
        accent
          ? 'border-primary/30 bg-primary/5'
          : 'border-border bg-surface'
      }`}
    >
      <span className={accent ? 'text-primary' : 'text-text-3'}>{icon}</span>
      <span className="text-xl font-bold text-foreground">{value}</span>
      <span className="text-xs text-text-3">{label}</span>
    </div>
  );
}

function StartAgainButton({ folderId }: { folderId: string }) {
  return (
    <Link
      href={`/app/folders/${folderId}`}
      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-white hover:bg-primary/90"
    >
      <RotateCcw className="h-4 w-4" />
      Study Again
    </Link>
  );
}
