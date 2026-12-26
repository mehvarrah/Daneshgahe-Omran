import { z } from 'zod';
import {
  initialProgress,
  recordAnswer,
  type Mode,
  type Progress,
  type Target,
} from './progress_state.ts';
import { mergeStudy } from './study_records.ts';
import { placementIds, validItem } from './mission_catalog.ts';
import type { Goal, Specialty } from '../../data/journey';

export const JourneyAttemptEventSchema = z
  .object({
    attemptId: z.string().trim().min(1).max(120),
    itemId: z.string().trim().min(1).max(120),
    slot: z.number().int().min(0).max(500),
    ok: z.boolean(),
    mode: z.enum(['lesson', 'placement', 'review', 'sprint']),
    answeredAt: z.string().datetime({ offset: true }),
    sprintGoal: z.enum(['exam', 'engineer', 'graduate']).optional(),
    sprintScore: z.number().int().min(0).max(5).optional(),
  })
  .strict().refine(e => validItem(e.itemId, e.slot) && (e.mode !== 'placement' || placementIds.has(e.itemId)));

export type JourneyAttemptEvent = z.infer<typeof JourneyAttemptEventSchema>;

export interface JourneyPreferencesPatch {
  goal: Goal;
  target: Target;
  specialty: Specialty;
  examDate?: string | null;
  best?: Progress['best'];
  startAt?: string;
}

export function createJourneyAttemptId(): string {
  try {
    if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
      return globalThis.crypto.randomUUID();
    }
  } catch {
    // Fall back to timestamp + random entropy
  }
  return `ja_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

function compareDateTime(a: string | null, b: string | null): number {
  if (!a && !b) return 0;
  if (!a) return -1;
  if (!b) return 1;
  return a.localeCompare(b);
}

/**
 * Deterministically merges two valid Journey Progress snapshots without losing passed cards,
 * XP, best streaks, placement credits, or timed-challenge high scores.
 */
export function mergeJourneyProgress(
  base: Progress | null,
  incoming: Progress
): Progress {
  if (!base) return incoming;

  const mergedRecords: Progress['records'] = { ...base.records };
  for (const [key, inc] of Object.entries(incoming.records)) {
    const prev = mergedRecords[key];
    if (!prev) {
      mergedRecords[key] = inc;
      continue;
    }
    const cmp = compareDateTime(inc.card.last_review, prev.card.last_review);
    const newerCard = cmp >= 0 ? inc.card : prev.card;
    const newerMissed = cmp >= 0 ? inc.missed : prev.missed;
    mergedRecords[key] = {
      passed: prev.passed || inc.passed,
      missed: newerMissed,
      card: {
        ...newerCard,
        reps: Math.max(prev.card.reps, inc.card.reps),
        lapses: Math.max(prev.card.lapses, inc.card.lapses),
      },
    };
  }

  const placedSet = new Set<string>([...base.placed, ...incoming.placed]);
  const placed = Array.from(placedSet);

  const best: Progress['best'] = { ...base.best };
  for (const goal of ['exam', 'engineer', 'graduate'] as const) {
    const a = base.best[goal];
    const b = incoming.best[goal];
    if (a !== undefined || b !== undefined) {
      best[goal] = Math.max(a ?? 0, b ?? 0);
    }
  }

  const dayCmp = incoming.day.localeCompare(base.day);
  const day = dayCmp >= 0 ? incoming.day : base.day;
  const daily =
    dayCmp > 0
      ? incoming.daily
      : dayCmp < 0
        ? base.daily
        : Math.max(base.daily, incoming.daily);
  const streak =
    dayCmp > 0
      ? incoming.streak
      : dayCmp < 0
        ? base.streak
        : Math.max(base.streak, incoming.streak);

  return {
    examDate: incoming.examDate === undefined ? base.examDate : incoming.examDate,
    goal: incoming.goal,
    target: incoming.target,
    specialty: incoming.specialty,
    startAt: incoming.startAt ?? base.startAt,
    records: mergedRecords,
    study: mergeStudy(base.study, incoming.study),
    placed,
    xp: Math.max(base.xp, incoming.xp),
    day,
    daily,
    streak,
    bestStreak: Math.max(base.bestStreak, incoming.bestStreak, streak),
    best,
  };
}

export function applyAttemptEvents(
  base: Progress | null,
  events: readonly JourneyAttemptEvent[],
  preferences?: JourneyPreferencesPatch
): Progress {
  let state: Progress = base
    ? {
        ...base,
        ...(preferences
          ? {
              goal: preferences.goal,
              target: preferences.target,
              specialty: preferences.specialty,
              startAt: preferences.startAt,
            }
          : {}),
      }
    : {
        ...initialProgress(
          preferences?.goal ?? 'exam',
          preferences?.target ?? 4,
          preferences?.specialty ?? 'structures'
        ),
        ...(preferences?.startAt ? { startAt: preferences.startAt } : {}),
      };

  if (preferences?.examDate !== undefined) state.examDate = preferences.examDate;
  if (preferences?.best) {
    const best = { ...state.best };
    for (const goal of ['exam', 'engineer', 'graduate'] as const) {
      const score = preferences.best[goal];
      if (score !== undefined) best[goal] = Math.max(best[goal] ?? 0, score);
    }
    state = { ...state, best };
  }

  const unique = new Map<string, JourneyAttemptEvent>();
  for (const event of events) if (!unique.has(event.attemptId)) unique.set(event.attemptId, event);
  const ordered = [...unique.values()].sort((a, b) => Date.parse(a.answeredAt) - Date.parse(b.answeredAt));
  for (const ev of ordered) {
    const parsedDate = new Date(ev.answeredAt);
    const now = Number.isFinite(parsedDate.getTime()) ? parsedDate : new Date();
    state = recordAnswer(state, { id: ev.itemId, slot: ev.slot }, ev.ok, ev.mode as Mode, now);
    if (ev.sprintGoal && ev.sprintScore !== undefined) {
      const currentBest = state.best[ev.sprintGoal] ?? -1;
      if (ev.sprintScore > currentBest) {
        state = {
          ...state,
          best: { ...state.best, [ev.sprintGoal]: ev.sprintScore },
        };
      }
    }
  }
  return state;
}
