/**
 * Pure SM-2 Spaced Repetition Engine for Faculty 13 (ENG-000).
 * Deterministic, timezone-safe (ISO date math), and unit-tested with node:test.
 */

import type { SrsCardState, SrsRating } from '../../data/faculties/fac13/fac13_english_types';

export const DEFAULT_EASE_FACTOR = 2.5;
export const MIN_EASE_FACTOR = 1.3;
export const MAX_INTERVAL_DAYS = 365;

export function addDaysIso(baseDate: Date, days: number): string {
  const next = new Date(baseDate.getTime() + days * 24 * 60 * 60 * 1000);
  return next.toISOString();
}

export function createSrsCard(params: {
  cardId: string;
  termOrPrompt: string;
  answer: string;
  sourceKind: SrsCardState['sourceKind'];
  now?: Date;
}): SrsCardState {
  const now = params.now ?? new Date();
  return {
    cardId: params.cardId,
    termOrPrompt: params.termOrPrompt,
    answer: params.answer,
    sourceKind: params.sourceKind,
    easeFactor: DEFAULT_EASE_FACTOR,
    intervalDays: 0,
    repetitions: 0,
    lapses: 0,
    dueAt: now.toISOString(),
  };
}

/**
 * Applies the SM-2 algorithm to a flashcard review.
 * Rating: 0..2 = lapse (reset reps to 0, review next day), 3 = hard, 4 = good, 5 = easy.
 */
export function reviewSrsCard(
  card: SrsCardState,
  rating: SrsRating,
  now: Date = new Date()
): SrsCardState {
  const q = Math.max(0, Math.min(5, Math.round(rating))) as SrsRating;
  let { easeFactor, intervalDays, repetitions, lapses } = card;

  if (q < 3) {
    repetitions = 0;
    intervalDays = 1;
    lapses += 1;
  } else {
    if (repetitions === 0) {
      intervalDays = q === 5 ? 4 : 1;
    } else if (repetitions === 1) {
      intervalDays = q === 5 ? 8 : q === 3 ? 4 : 6;
    } else {
      const mult = q === 3 ? Math.max(1.2, easeFactor * 0.8) : q === 5 ? easeFactor * 1.15 : easeFactor;
      intervalDays = Math.round(intervalDays * mult);
    }
    repetitions += 1;
  }

  // Standard SM-2 ease factor update
  const updatedEf = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  easeFactor = Math.max(MIN_EASE_FACTOR, Number(updatedEf.toFixed(2)));
  intervalDays = Math.max(1, Math.min(MAX_INTERVAL_DAYS, intervalDays));

  return {
    ...card,
    easeFactor,
    intervalDays,
    repetitions,
    lapses,
    lastReviewedAt: now.toISOString(),
    dueAt: addDaysIso(now, intervalDays),
  };
}

export function getDueSrsCards(
  cardsMap: Record<string, SrsCardState>,
  now: Date = new Date()
): SrsCardState[] {
  const nowMs = now.getTime();
  return Object.values(cardsMap)
    .filter((card) => new Date(card.dueAt).getTime() <= nowMs)
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
}

export function getSrsDeckStats(
  cardsMap: Record<string, SrsCardState>,
  now: Date = new Date()
) {
  const all = Object.values(cardsMap);
  const due = getDueSrsCards(cardsMap, now);
  const mastered = all.filter((c) => c.repetitions >= 3 && c.intervalDays >= 14);
  const learning = all.filter((c) => c.repetitions > 0 && !(c.repetitions >= 3 && c.intervalDays >= 14));
  const fresh = all.filter((c) => c.repetitions === 0);

  return {
    total: all.length,
    dueCount: due.length,
    masteredCount: mastered.length,
    learningCount: learning.length,
    newCount: fresh.length,
  };
}
