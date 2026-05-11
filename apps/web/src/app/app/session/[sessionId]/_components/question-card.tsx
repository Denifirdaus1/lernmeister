'use client';

import { useState } from 'react';
import type { GeneratedQuestion } from '@/stores/session-store';

type Props = {
  question: GeneratedQuestion;
  onAnswer: (answer: string) => void;
  disabled: boolean;
};

export function QuestionCard({ question, onAnswer, disabled }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [chips, setChips] = useState<string[]>(
    question.type === 'sentence_construction' ? [...(question.options ?? [])] : [],
  );
  const [builtSentence, setBuiltSentence] = useState<string[]>([]);
  const [freeInput, setFreeInput] = useState('');

  function handleOptionClick(opt: string) {
    if (disabled || selected) return;
    setSelected(opt);
    onAnswer(opt);
  }

  function handleChipClick(word: string, idx: number) {
    if (disabled) return;
    setChips((prev) => prev.filter((_, i) => i !== idx));
    setBuiltSentence((prev) => [...prev, word]);
  }

  function handleBuiltClick(word: string, idx: number) {
    if (disabled) return;
    setBuiltSentence((prev) => prev.filter((_, i) => i !== idx));
    setChips((prev) => [...prev, word]);
  }

  function handleFreeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!freeInput.trim() || disabled) return;
    onAnswer(freeInput.trim());
  }

  function handleSentenceSubmit() {
    if (disabled || builtSentence.length === 0) return;
    onAnswer(builtSentence.join(' '));
  }

  const isMultiOption =
    question.type === 'multiple_choice' || question.type === 'fill_in_blank';
  const isFree =
    question.type === 'translation_l1_to_tl' ||
    question.type === 'translation_tl_to_l1';

  return (
    <div className="flex flex-col gap-6">
      {/* Question type badge */}
      <span className="self-start rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
        {question.type.replace(/_/g, ' ')}
      </span>

      {/* Prompt */}
      <p className="text-xl font-semibold leading-snug text-foreground">
        {question.prompt}
      </p>

      {/* Options (MC / Fill in blank) */}
      {isMultiOption && question.options.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {question.options.map((opt) => (
            <button
              key={opt}
              onClick={() => handleOptionClick(opt)}
              disabled={disabled}
              className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all ${
                selected === opt
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-background text-foreground hover:border-primary/40 hover:bg-surface'
              } disabled:cursor-default`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {/* Free translation input */}
      {isFree && (
        <form onSubmit={handleFreeSubmit} className="flex gap-2">
          <input
            type="text"
            value={freeInput}
            onChange={(e) => setFreeInput(e.target.value)}
            disabled={disabled}
            placeholder="Type your answer…"
            autoFocus
            className="flex-1 rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-text-3 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={disabled || !freeInput.trim()}
            className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50"
          >
            Submit
          </button>
        </form>
      )}

      {/* Sentence construction */}
      {question.type === 'sentence_construction' && (
        <div className="flex flex-col gap-4">
          {/* Built sentence area */}
          <div className="min-h-12 rounded-xl border border-border bg-surface px-4 py-2.5">
            {builtSentence.length === 0 ? (
              <span className="text-sm text-text-3">Tap words below to build the sentence…</span>
            ) : (
              <div className="flex flex-wrap gap-2">
                {builtSentence.map((w, i) => (
                  <button
                    key={`built-${i}`}
                    onClick={() => handleBuiltClick(w, i)}
                    disabled={disabled}
                    className="rounded-lg border border-primary/40 bg-primary/10 px-3 py-1 text-sm font-medium text-primary"
                  >
                    {w}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Word chips */}
          <div className="flex flex-wrap gap-2">
            {chips.map((w, i) => (
              <button
                key={`chip-${i}`}
                onClick={() => handleChipClick(w, i)}
                disabled={disabled}
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground hover:border-primary/40 hover:bg-surface disabled:opacity-50"
              >
                {w}
              </button>
            ))}
          </div>

          <button
            onClick={handleSentenceSubmit}
            disabled={disabled || builtSentence.length === 0}
            className="self-end rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50"
          >
            Submit
          </button>
        </div>
      )}
    </div>
  );
}
