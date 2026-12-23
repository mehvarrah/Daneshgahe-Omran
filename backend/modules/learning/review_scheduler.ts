export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface ReviewScheduleState {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
}

export interface ComputedReviewSchedule extends ReviewScheduleState {
  nextReviewAt: Date;
  lastReviewedAt: Date;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MIN_EASE = 1.3;
const MAX_EASE = 3.2;
const DEFAULT_EASE = 2.5;
const MAX_INTERVAL_DAYS = 365;

function clampEase(ease: number): number {
  const safe = Number.isFinite(ease) ? ease : DEFAULT_EASE;
  return Math.round(Math.max(MIN_EASE, Math.min(MAX_EASE, safe)) * 100) / 100;
}

/**
 * Deterministic bounded SM-2 flashcard interval scheduler.
 * Keeps `ease_factor >= 1.3` to satisfy PostgreSQL `flashcard_reviews` CHECK constraint.
 */
export function computeNextReviewSchedule(
  previous: ReviewScheduleState | null,
  rating: ReviewRating,
  now: Date = new Date()
): ComputedReviewSchedule {
  const prevEase = previous ? clampEase(previous.easeFactor) : DEFAULT_EASE;
  const prevInterval = previous ? Math.max(0, Math.floor(previous.intervalDays)) : 0;
  const prevReps = previous ? Math.max(0, Math.floor(previous.repetitions)) : 0;
  const prevLapses = previous ? Math.max(0, Math.floor(previous.lapses)) : 0;

  let easeFactor = prevEase;
  let intervalDays = prevInterval;
  let repetitions = prevReps;
  let lapses = prevLapses;

  if (rating === 'again') {
    repetitions = 0;
    lapses = prevLapses + 1;
    easeFactor = clampEase(prevEase - 0.2);
    // Due again today (in 10 minutes) so failed cards stay visible in "Today's Review"
    intervalDays = 0;
    return {
      easeFactor,
      intervalDays,
      repetitions,
      lapses,
      lastReviewedAt: now,
      nextReviewAt: new Date(now.getTime() + 10 * 60 * 1000),
    };
  }

  if (rating === 'hard') {
    easeFactor = clampEase(prevEase - 0.15);
    repetitions = prevReps + 1;
    if (prevReps === 0) {
      intervalDays = 1;
    } else if (prevReps === 1) {
      intervalDays = 3;
    } else {
      intervalDays = Math.max(prevInterval + 1, Math.round(prevInterval * 1.2));
    }
  } else if (rating === 'good') {
    repetitions = prevReps + 1;
    if (prevReps === 0) {
      intervalDays = 1;
    } else if (prevReps === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.max(prevInterval + 1, Math.round(prevInterval * prevEase));
    }
  } else {
    // easy
    easeFactor = clampEase(prevEase + 0.15);
    repetitions = prevReps + 1;
    if (prevReps === 0) {
      intervalDays = 4;
    } else if (prevReps === 1) {
      intervalDays = 10;
    } else {
      intervalDays = Math.max(prevInterval + 2, Math.round(prevInterval * prevEase * 1.3));
    }
  }

  intervalDays = Math.min(MAX_INTERVAL_DAYS, Math.max(1, intervalDays));

  return {
    easeFactor,
    intervalDays,
    repetitions,
    lapses,
    lastReviewedAt: now,
    nextReviewAt: new Date(now.getTime() + intervalDays * MS_PER_DAY),
  };
}

/**
 * Pure helper mapping known deck/exam IDs to their canonical faculty and lesson anchor
 * so "Today's Review" links directly back to the exact chapter (starting with Chopra Ch. 8).
 */
export function resolveLearningAnchorForReview(id: string): {
  facultyId: string | null;
  contentId: string | null;
} {
  const normalized = id.toLowerCase();
  const chopraMatch = normalized.match(/chopra[_-]?ch0?([1-9]|1[0-9]|2[0-3])/);
  if (chopraMatch) {
    const chNum = Number.parseInt(chopraMatch[1], 10);
    return {
      facultyId: 'fac07',
      contentId: `f7_ch${String(chNum).padStart(2, '0')}`,
    };
  }
  const lessonMatch = normalized.match(/^(f(\d{1,2})_[a-z0-9_]+)/);
  if (lessonMatch) {
    const facNum = Number.parseInt(lessonMatch[2], 10);
    if (facNum >= 1 && facNum <= 13) {
      return {
        facultyId: `fac${String(facNum).padStart(2, '0')}`,
        contentId: lessonMatch[1],
      };
    }
  }
  return { facultyId: null, contentId: null };
}
