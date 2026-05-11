import { create } from 'zustand';

export type VocabContent = {
  term: string;
  article?: string | null;
  plural?: string | null;
  translation?: string;
  example_sentence?: string;
  example_translation?: string;
};

export type FlashcardItem = {
  id: string;
  ef: number;
  interval_days: number;
  repetitions: number;
  due_date: string;
  knowledge_item: {
    id: string;
    content: VocabContent;
    folder_id: string;
  };
};

type FlashcardState = {
  cards: FlashcardItem[];
  currentIdx: number;
  isFlipped: boolean;
  reviewed: number;
};

type FlashcardActions = {
  init: (cards: FlashcardItem[]) => void;
  flip: () => void;
  advance: () => void;
  reset: () => void;
};

export type FlashcardStore = FlashcardState & FlashcardActions;

const INITIAL: FlashcardState = {
  cards: [],
  currentIdx: 0,
  isFlipped: false,
  reviewed: 0,
};

export const useFlashcardStore = create<FlashcardStore>()((set) => ({
  ...INITIAL,

  init(cards) {
    set({ ...INITIAL, cards });
  },

  flip() {
    set({ isFlipped: true });
  },

  advance() {
    set((s) => ({
      currentIdx: s.currentIdx + 1,
      isFlipped: false,
      reviewed: s.reviewed + 1,
    }));
  },

  reset() {
    set(INITIAL);
  },
}));
