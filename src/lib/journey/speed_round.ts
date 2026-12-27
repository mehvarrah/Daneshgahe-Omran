import { journeyKey } from '../../platform/storage/journey_sync_store';
import { z } from 'zod';
import type { ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import type { Goal } from '../../data/journey';
import { getSafe, saveValidatedJson } from '../../platform/storage/safe_storage';
import { computeSanjeshPercent, round2 } from './arshad_1264_engine';
import {
  PRACTICE_DECK,
  isCardMistake,
  type PracticeCard,
  type PracticeSourceFilter,
  type PracticeState,
} from './practice_studio';

export const SPEED_ROUND_STORAGE_KEY = 'omran_speed_rounds_v1';

export interface SpeedRoundPreset {
  readonly id: 'flash_5' | 'standard_10' | 'endurance_15';
  readonly count: 5 | 10 | 15;
  readonly minutes: number;
  readonly labelFa: string;
  readonly labelEn: string;
}

export const SPEED_ROUND_PRESETS: readonly SpeedRoundPreset[] = [
  { id: 'flash_5', count: 5, minutes: 5, labelFa: '۵ سؤال · ۵ دقیقه', labelEn: '5 Qs · 5 min' },
  { id: 'standard_10', count: 10, minutes: 12, labelFa: '۱۰ سؤال · ۱۲ دقیقه', labelEn: '10 Qs · 12 min' },
  { id: 'endurance_15', count: 15, minutes: 18, labelFa: '۱۵ سؤال · ۱۸ دقیقه', labelEn: '15 Qs · 18 min' },
] as const;

export interface SpeedRoundQuestionResult {
  readonly card: PracticeCard;
  readonly selectedIndex: number | null;
  readonly correctIndex: number;
  readonly status: 'correct' | 'wrong' | 'blank';
  readonly riskyFlag: boolean;
  readonly elapsedSeconds: number;
}

export interface SpeedRoundReport {
  readonly total: number;
  readonly correct: number;
  readonly wrong: number;
  readonly blank: number;
  readonly rawPercent: number;
  readonly sanjeshPercent: number;
  /** Exact percentage points lost due to 3:1 negative marking compared to raw accuracy. */
  readonly negativePenaltyPoints: number;
  /** Number of wrong answers that the student had flagged as risky/uncertain. */
  readonly riskyWrongCount: number;
  /** Number of correct answers that were flagged as risky/uncertain. */
  readonly riskyCorrectCount: number;
  /** Counterfactual Sanjesh % if all flagged risky answers had been left blank. */
  readonly ifRiskySkippedPercent: number;
  /** Positive when skipping flagged questions would have improved the 3:1 score. */
  readonly riskySkipDelta: number;
  /** Exact percentage points gained if all wrong answers had been left blank (no penalty). */
  readonly ifAllWrongBlankPercent: number;
  readonly avgSecondsPerAnswered: number;
  readonly totalElapsedSeconds: number;
  readonly negativeMarkingUsed: boolean;
  readonly items: readonly SpeedRoundQuestionResult[];
}

export interface SpeedRoundHistoryEntry {
  readonly id: string;
  readonly completedAt: string;
  readonly presetId: SpeedRoundPreset['id'];
  readonly subjectId: ArshadSubjectId | 'all';
  readonly source: PracticeSourceFilter;
  readonly total: number;
  readonly correct: number;
  readonly wrong: number;
  readonly blank: number;
  readonly rawPercent: number;
  readonly sanjeshPercent: number;
  readonly negativeMarkingUsed: boolean;
  readonly elapsedSeconds: number;
}

const historyEntrySchema = z.object({
  id: z.string().min(1).max(60),
  completedAt: z.string().min(10).max(40),
  presetId: z.enum(['flash_5', 'standard_10', 'endurance_15']),
  subjectId: z.union([
    z.literal('all'),
    z.enum(['english', 'math', 'solids', 'geotech', 'fluids', 'design']),
  ]),
  source: z.enum(['all', 'university', 'archive']),
  total: z.number().int().min(1).max(50),
  correct: z.number().int().min(0).max(50),
  wrong: z.number().int().min(0).max(50),
  blank: z.number().int().min(0).max(50),
  rawPercent: z.number().min(0).max(100),
  sanjeshPercent: z.number().min(-34).max(100),
  negativeMarkingUsed: z.boolean(),
  elapsedSeconds: z.number().int().min(0).max(7200),
});

const historySchema = z.array(historyEntrySchema).max(25);

export function defaultNegativeMarkingForGoal(goal: Goal): boolean {
  return goal === 'exam';
}

export function validateSpeedRoundHistory(raw: unknown): SpeedRoundHistoryEntry[] {
  const parsed = historySchema.safeParse(raw);
  return parsed.success ? parsed.data : [];
}

export function readSpeedRoundHistory(owner?: string | null): SpeedRoundHistoryEntry[] {
  try {
    const raw = getSafe(journeyKey(SPEED_ROUND_STORAGE_KEY, owner));
    if (!raw) return [];
    return validateSpeedRoundHistory(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function appendSpeedRoundHistory(
  entry: SpeedRoundHistoryEntry, owner?: string | null
): SpeedRoundHistoryEntry[] {
  const next = [entry, ...readSpeedRoundHistory(owner)].slice(0, 25);
  saveValidatedJson(journeyKey(SPEED_ROUND_STORAGE_KEY, owner), next);
  return next;
}

function deterministicShuffle(cards: PracticeCard[], seed: number): PracticeCard[] {
  return cards
    .map((card, idx) => ({
      card,
      weight: ((idx * 2654435761 + seed * 1597334677) >>> 0) % 100000,
    }))
    .sort((a, b) => a.weight - b.weight)
    .map((x) => x.card);
}

/**
 * Counts how many MCQ cards are eligible for Speed Round under the given filters.
 */
export function countSpeedRoundPool(
  state: PracticeState,
  options: {
    source: PracticeSourceFilter;
    subjectId: ArshadSubjectId | 'all';
    mistakesOnly?: boolean;
  }
): number {
  return PRACTICE_DECK.filter((card) => {
    if (card.kind !== 'mcq' || card.correctIndex === undefined) return false;
    if (options.source !== 'all' && card.source !== options.source) return false;
    if (options.subjectId !== 'all' && card.subjectId !== options.subjectId) return false;
    if (options.mistakesOnly && !isCardMistake(state.records[card.id])) return false;
    return true;
  }).length;
}

/**
 * Builds a randomized, non-duplicate Speed Round queue strictly from MCQ cards.
 * Slightly favors unseen and previously-missed cards when building general rounds.
 */
export function buildSpeedRoundCards(
  state: PracticeState,
  options: {
    source: PracticeSourceFilter;
    subjectId: ArshadSubjectId | 'all';
    count: number;
    mistakesOnly?: boolean;
    seed?: number;
  }
): PracticeCard[] {
  const seed = options.seed ?? Date.now() % 10000;
  const pool = PRACTICE_DECK.filter((card) => {
    if (card.kind !== 'mcq' || card.correctIndex === undefined) return false;
    if (options.source !== 'all' && card.source !== options.source) return false;
    if (options.subjectId !== 'all' && card.subjectId !== options.subjectId) return false;
    if (options.mistakesOnly && !isCardMistake(state.records[card.id])) return false;
    return true;
  });

  if (options.mistakesOnly) {
    return deterministicShuffle(pool, seed).slice(0, options.count);
  }

  const mistakes = deterministicShuffle(
    pool.filter((c) => isCardMistake(state.records[c.id])),
    seed + 3
  );
  const fresh = deterministicShuffle(
    pool.filter((c) => !state.records[c.id]),
    seed + 7
  );
  const rest = deterministicShuffle(
    pool.filter((c) => state.records[c.id] && !isCardMistake(state.records[c.id])),
    seed + 13
  );

  // Mix up to ~30% mistakes with fresh items so rounds stay brisk and challenging
  const mistakeQuota = Math.min(mistakes.length, Math.max(1, Math.floor(options.count * 0.3)));
  const combined = [...mistakes.slice(0, mistakeQuota), ...fresh, ...mistakes.slice(mistakeQuota), ...rest];
  const seen = new Set<string>();
  const unique: PracticeCard[] = [];
  for (const card of combined) {
    if (seen.has(card.id)) continue;
    seen.add(card.id);
    unique.push(card);
    if (unique.length >= options.count) break;
  }
  return unique;
}

/**
 * Evaluates a finished Speed Round with authentic Sanjesh 3:1 negative marking,
 * counterfactual risky-guess analysis, and per-question timing stats.
 */
export function evaluateSpeedRound(
  cards: readonly PracticeCard[],
  answers: Readonly<Record<string, number | undefined>>,
  riskyFlags: Readonly<Record<string, boolean | undefined>>,
  timeByCard: Readonly<Record<string, number | undefined>>,
  options: { negativeMarkingUsed: boolean; totalElapsedSeconds: number }
): SpeedRoundReport {
  const items: SpeedRoundQuestionResult[] = [];
  let correct = 0;
  let wrong = 0;
  let blank = 0;
  let riskyWrongCount = 0;
  let riskyCorrectCount = 0;
  let answeredSeconds = 0;
  let answeredCount = 0;

  for (const card of cards) {
    const selected = answers[card.id] ?? null;
    const correctIndex = card.correctIndex ?? 0;
    const riskyFlag = Boolean(riskyFlags[card.id]);
    const elapsedSeconds = Math.max(0, Math.round(timeByCard[card.id] ?? 0));

    let status: 'correct' | 'wrong' | 'blank';
    if (selected === null) {
      status = 'blank';
      blank += 1;
    } else if (selected === correctIndex) {
      status = 'correct';
      correct += 1;
      answeredCount += 1;
      answeredSeconds += elapsedSeconds;
      if (riskyFlag) riskyCorrectCount += 1;
    } else {
      status = 'wrong';
      wrong += 1;
      answeredCount += 1;
      answeredSeconds += elapsedSeconds;
      if (riskyFlag) riskyWrongCount += 1;
    }

    items.push({
      card,
      selectedIndex: selected,
      correctIndex,
      status,
      riskyFlag,
      elapsedSeconds,
    });
  }

  const total = cards.length;
  const rawPercent = total > 0 ? round2((correct / total) * 100) : 0;
  const sanjeshPercent = computeSanjeshPercent(correct, wrong, total);
  const negativePenaltyPoints = round2(Math.max(0, rawPercent - sanjeshPercent));

  const ifRiskySkippedPercent = computeSanjeshPercent(
    correct - riskyCorrectCount,
    wrong - riskyWrongCount,
    total
  );
  const riskySkipDelta = round2(ifRiskySkippedPercent - sanjeshPercent);
  const ifAllWrongBlankPercent = computeSanjeshPercent(correct, 0, total);

  return {
    total,
    correct,
    wrong,
    blank,
    rawPercent,
    sanjeshPercent,
    negativePenaltyPoints,
    riskyWrongCount,
    riskyCorrectCount,
    ifRiskySkippedPercent,
    riskySkipDelta,
    ifAllWrongBlankPercent,
    avgSecondsPerAnswered: answeredCount > 0 ? Math.round(answeredSeconds / answeredCount) : 0,
    totalElapsedSeconds: Math.max(0, Math.round(options.totalElapsedSeconds)),
    negativeMarkingUsed: options.negativeMarkingUsed,
    items,
  };
}

export function getBestSpeedScore(
  history: readonly SpeedRoundHistoryEntry[],
  negativeMarkingOnly?: boolean
): number | null {
  const relevant =
    negativeMarkingOnly === undefined
      ? history
      : history.filter((h) => h.negativeMarkingUsed === negativeMarkingOnly);
  if (relevant.length === 0) return null;
  return relevant.reduce((best, entry) => {
    const score = entry.negativeMarkingUsed ? entry.sanjeshPercent : entry.rawPercent;
    return score > best ? score : best;
  }, -Infinity);
}
