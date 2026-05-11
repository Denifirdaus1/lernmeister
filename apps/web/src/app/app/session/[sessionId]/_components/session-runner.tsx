'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Bookmark, StopCircle, Loader2 } from 'lucide-react';
import { useSessionStore } from '@/stores/session-store';
import { TimerPill } from './timer-pill';
import { QuestionCard } from './question-card';
import { FeedbackCard } from './feedback-card';

export function SessionRunner({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const store = useSessionStore();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const endingRef = useRef(false);

  const currentQuestion = store.queue[store.currentIdx];
  const remaining = store.queue.length - store.currentIdx;
  const questionsLeft = remaining - 1;

  // Guard: if store doesn't have this session, redirect
  useEffect(() => {
    if (!store.sessionId || store.sessionId !== sessionId) {
      router.replace('/app/folders');
    }
  }, [store.sessionId, sessionId, router]);

  // Timer
  useEffect(() => {
    if (store.isEnded || !store.sessionId) return;
    timerRef.current = setInterval(() => {
      useSessionStore.getState().tickTimer();
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.isEnded, store.sessionId]);

  // Timer = 0 → end session
  useEffect(() => {
    if (store.timerSeconds === 0 && !store.isEnded && store.sessionId) {
      handleEndSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.timerSeconds]);

  // Pre-fetch next batch when queue is running low
  useEffect(() => {
    if (
      remaining <= 5 &&
      !store.isFetchingNextBatch &&
      !store.isEnded &&
      store.sessionId
    ) {
      fetchNextBatch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);

  const fetchNextBatch = useCallback(async () => {
    if (!store.sessionId || store.isFetchingNextBatch) return;
    store.setFetchingNextBatch(true);
    try {
      const res = await fetch(`/api/sessions/${store.sessionId}/next-batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usedItemIds: store.usedItemIds }),
      });
      const data = await res.json();
      if (data.done || !data.questions?.length) {
        // No more items — let session finish naturally
      } else {
        store.addToQueue(data.questions);
      }
    } catch {
      store.setFetchingNextBatch(false);
    }
  }, [store]);

  async function handleAnswer(answer: string) {
    if (!currentQuestion || !store.sessionId) return;
    const timeMs = 0;
    
    try {
      const res = await fetch(`/api/sessions/${store.sessionId}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionType: currentQuestion.type,
          prompt: currentQuestion.prompt,
          options: currentQuestion.options ?? [],
          correctAnswer: currentQuestion.correct_answer,
          userAnswer: answer,
          knowledgeItemId: currentQuestion.knowledge_item_id,
          aiExplanation: currentQuestion.ai_explanation,
          timeMs,
        }),
      });

      const data = await res.json();
      if (!res.ok) return;

      store.markAnswered(
        currentQuestion.knowledge_item_id,
        data.isCorrect,
        data.scoreDelta,
      );
      store.setFeedback({
        isCorrect: data.isCorrect,
        correctAnswer: data.correctAnswer,
        explanation: data.aiExplanation,
        scoreDelta: data.scoreDelta,
      });
    } catch {
      // Optimistic local feedback even if network fails
      const isCorrect =
        answer.trim().toLowerCase() ===
        currentQuestion.correct_answer.trim().toLowerCase();
      const scoreDelta = isCorrect ? 10 : 0;
      store.markAnswered(currentQuestion.knowledge_item_id, isCorrect, scoreDelta);
      store.setFeedback({
        isCorrect,
        correctAnswer: currentQuestion.correct_answer,
        explanation: currentQuestion.ai_explanation,
        scoreDelta,
      });
    }
  }

  const handleEndSession = useCallback(
    async () => {
      if (endingRef.current || !store.sessionId) return;
      endingRef.current = true;
      if (timerRef.current) clearInterval(timerRef.current);
      store.setEnded();
      await fetch(`/api/sessions/${store.sessionId}/end`, { method: 'POST' });
      router.push(`/app/session/${store.sessionId}/summary`);
    },
    [store, router],
  );

  function handleNext() {
    store.clearFeedback();
    if (questionsLeft <= 0) {
      handleEndSession();
      return;
    }
    store.advanceQueue();
  }

  async function handleBookmark() {
    if (!currentQuestion || !store.sessionId) return;
    await fetch(`/api/sessions/${store.sessionId}/bookmark`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ knowledgeItemId: currentQuestion.knowledge_item_id }),
    });
  }

  if (!store.sessionId || store.sessionId !== sessionId) {
    return null;
  }

  if (!currentQuestion) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-text-2">Loading questions…</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header bar */}
      <div className="flex items-center justify-between gap-3">
        <TimerPill seconds={store.timerSeconds} />

        <span className="text-sm text-text-3">
          {store.questionsAnswered + 1} / {store.queue.length}
        </span>

        <div className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-sm font-semibold text-foreground">
          {store.score} pts
        </div>
      </div>

      {/* Question card */}
      <div className="rounded-xl border border-border bg-surface p-6">
        <QuestionCard
          question={currentQuestion}
          onAnswer={handleAnswer}
          disabled={!!store.feedback}
        />
      </div>

      {/* Feedback */}
      {store.feedback && (
        <FeedbackCard
          isCorrect={store.feedback.isCorrect}
          correctAnswer={store.feedback.correctAnswer}
          explanation={store.feedback.explanation}
          scoreDelta={store.feedback.scoreDelta}
          onNext={handleNext}
          isLast={questionsLeft <= 0}
        />
      )}

      {/* Action bar */}
      {!store.feedback && (
        <div className="flex items-center justify-between">
          <button
            onClick={handleBookmark}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm text-text-2 hover:bg-surface"
          >
            <Bookmark className="h-4 w-4" />
            Bookmark
          </button>
          <button
            onClick={() => handleEndSession()}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm text-text-2 hover:bg-surface"
          >
            <StopCircle className="h-4 w-4" />
            End Session
          </button>
        </div>
      )}
    </div>
  );
}
