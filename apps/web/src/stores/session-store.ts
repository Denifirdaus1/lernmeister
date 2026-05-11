import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { GeneratedQuestion } from '@/lib/openai/generate-questions';

export type { GeneratedQuestion };

type Feedback = {
  isCorrect: boolean;
  correctAnswer: string;
  explanation: string;
  scoreDelta: number;
};

type SessionState = {
  sessionId: string | null;
  folderId: string | null;
  folderName: string | null;
  queue: GeneratedQuestion[];
  currentIdx: number;
  usedItemIds: string[];
  score: number;
  questionsAnswered: number;
  questionsCorrect: number;
  timerSeconds: number;
  feedback: Feedback | null;
  isEnded: boolean;
  isFetchingNextBatch: boolean;
};

type SessionActions = {
  initSession: (params: {
    sessionId: string;
    folderId: string;
    folderName: string;
    questions: GeneratedQuestion[];
    durationMin: number;
  }) => void;
  setFeedback: (feedback: Feedback) => void;
  clearFeedback: () => void;
  advanceQueue: () => void;
  addToQueue: (questions: GeneratedQuestion[]) => void;
  markAnswered: (itemId: string, correct: boolean, scoreDelta: number) => void;
  tickTimer: () => void;
  setEnded: () => void;
  setFetchingNextBatch: (v: boolean) => void;
  reset: () => void;
};

export type SessionStore = SessionState & SessionActions;

const INITIAL_STATE: SessionState = {
  sessionId: null,
  folderId: null,
  folderName: null,
  queue: [],
  currentIdx: 0,
  usedItemIds: [],
  score: 0,
  questionsAnswered: 0,
  questionsCorrect: 0,
  timerSeconds: 0,
  feedback: null,
  isEnded: false,
  isFetchingNextBatch: false,
};

export const useSessionStore = create<SessionStore>()(
  persist(
    (set) => ({
      ...INITIAL_STATE,

      initSession({ sessionId, folderId, folderName, questions, durationMin }) {
        set({
          ...INITIAL_STATE,
          sessionId,
          folderId,
          folderName,
          queue: questions,
          timerSeconds: durationMin * 60,
        });
      },

      setFeedback(feedback) {
        set({ feedback });
      },

      clearFeedback() {
        set({ feedback: null });
      },

      advanceQueue() {
        set((s) => ({ currentIdx: s.currentIdx + 1, feedback: null }));
      },

      addToQueue(questions) {
        set((s) => ({ queue: [...s.queue, ...questions], isFetchingNextBatch: false }));
      },

      markAnswered(itemId, correct, scoreDelta) {
        set((s) => ({
          usedItemIds: [...s.usedItemIds, itemId],
          questionsAnswered: s.questionsAnswered + 1,
          questionsCorrect: s.questionsCorrect + (correct ? 1 : 0),
          score: s.score + scoreDelta,
        }));
      },

      tickTimer() {
        set((s) => ({
          timerSeconds: Math.max(0, s.timerSeconds - 1),
        }));
      },

      setEnded() {
        set({ isEnded: true });
      },

      setFetchingNextBatch(v) {
        set({ isFetchingNextBatch: v });
      },

      reset() {
        set(INITIAL_STATE);
      },
    }),
    {
      name: 'lernmeister-session',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? sessionStorage : localStorage,
      ),
    },
  ),
);
