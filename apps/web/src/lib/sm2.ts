/**
 * SM-2 Spaced Repetition Algorithm
 * Quality mapping: Again=0, Hard=3, Good=4, Easy=5
 */

export type Quality = 0 | 3 | 4 | 5;

export interface CardState {
  ef: number;
  interval: number;
  repetitions: number;
}

function roundTo2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Apply one SM-2 review step.
 *
 * Hard (quality=3) override: interval × 1.2 instead of the standard progression.
 * The EF update formula is applied for all quality ≥ 3.
 */
export function applySm2(state: CardState, quality: Quality): CardState {
  let { ef, interval, repetitions } = state;

  if (quality === 0) {
    // Again — full reset
    repetitions = 0;
    interval = 1;
  } else if (quality === 3) {
    // Hard — interval grows slowly, repetitions do not advance
    interval = Math.max(1, Math.round(interval * 1.2));
    // repetitions intentionally not incremented (card stays "learning")
  } else {
    // Good (4) or Easy (5) — standard SM-2 interval progression
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * ef);
    }
    repetitions += 1;
  }

  // EF update — applied for all quality ≥ 0 (quality 0 also lowers EF)
  ef = ef + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (ef < 1.3) ef = 1.3;

  return { ef: roundTo2(ef), interval, repetitions };
}

/** Returns today + interval days as ISO date string (YYYY-MM-DD). */
export function nextDueDate(intervalDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + intervalDays);
  return d.toISOString().slice(0, 10);
}
