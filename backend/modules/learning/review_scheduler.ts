export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface ReviewScheduleState {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
}

export interface NextReviewScheduleResult extends ReviewScheduleState {
  nextReviewAt: Date;
  lastReviewedAt: Date;
}

export interface ReviewLearningAnchor {
  facultyId: string;
  contentId: string;
}

export function computeNextReviewSchedule(
  prev: ReviewScheduleState | null,
  rating: ReviewRating,
  now: Date = new Date()
): NextReviewScheduleResult {
  const baseEase = prev?.easeFactor ?? 2.5;
  const prevInterval = prev?.intervalDays ?? 0;
  const prevReps = prev?.repetitions ?? 0;
  const prevLapses = prev?.lapses ?? 0;

  let easeFactor = baseEase;
  let intervalDays = prevInterval;
  let repetitions = prevReps;
  let lapses = prevLapses;

  if (rating === 'again') {
    repetitions = 0;
    lapses += 1;
    // SM-2 lapse: card is due again the same day (interval 0).
    intervalDays = 0;
    easeFactor = Math.max(1.3, baseEase - 0.2);
  } else if (rating === 'hard') {
    repetitions += 1;
    intervalDays = Math.max(1, prevInterval > 0 ? Math.round(prevInterval * 1.2) : 1);
    easeFactor = Math.max(1.3, baseEase - 0.15);
  } else if (rating === 'good') {
    repetitions += 1;
    intervalDays =
      prevReps === 0 ? 1 : prevReps === 1 ? 6 : Math.max(1, Math.round(prevInterval * baseEase));
  } else {
    repetitions += 1;
    intervalDays =
      prevReps === 0 ? 4 : Math.max(1, Math.round((prevInterval || 6) * baseEase * 1.3));
    easeFactor = Math.min(3.0, baseEase + 0.15);
  }

  const nextReviewAt = new Date(now.getTime() + intervalDays * 86_400_000);
  return {
    easeFactor: Math.round(easeFactor * 100) / 100,
    intervalDays,
    repetitions,
    lapses,
    nextReviewAt,
    lastReviewedAt: now,
  };
}

export function resolveLearningAnchorForReview(deckOrExamId: string): ReviewLearningAnchor {
  // Chopra decks/exams (fac07) use chopra_chNN ids; the lesson content id
  // is f7_chNN (e.g. chopra_ch08_checkpoint -> f7_ch08).
  const chopra = deckOrExamId.match(/^chopra_(ch\d{1,2})(?:_|$)/i);
  if (chopra) {
    return { facultyId: 'fac07', contentId: `f7_${chopra[1].toLowerCase()}` };
  }
  const match = deckOrExamId.match(/f(\d{1,2})_([a-z0-9_]+)/i);
  if (match) {
    const num = Number.parseInt(match[1], 10);
    if (num >= 1 && num <= 13) {
      return {
        facultyId: `fac${String(num).padStart(2, '0')}`,
        contentId: `f${match[1]}_${match[2]}`,
      };
    }
  }
  return { facultyId: 'fac07', contentId: deckOrExamId };
}
