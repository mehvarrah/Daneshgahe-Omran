import { journeyKey } from '../../platform/storage/journey_sync_store';
import { z } from 'zod';
import {
  ARSHAD_1264_EXAMS,
  ARSHAD_1264_SUBJECTS,
  type ArshadChoice,
  type ArshadExamYear,
  type ArshadSubjectId,
} from '../../data/arshad/arshad_1264_exams';
import {
  ARSHAD_1264_QUESTIONS,
  type ArshadExtractedQuestion,
} from '../../data/arshad/arshad_1264_questions';
import { examMissionSubject } from './mission_catalog';
import type { Goal } from '../../data/journey';
import { drills, vocabulary } from '../../data/journey/journey_drills';
import { getSafe, saveValidatedJson } from '../../platform/storage/safe_storage';
import { buildCleanPath } from '../routing/hash_route';
import { shuffleMcqOptions } from '../learning/quiz_options';
import { UNIVERSITY_FACULTIES } from '../../data/university_faculties';

export type PracticeSourceFilter = 'all' | 'university' | 'archive';
export type PracticeQueueMode = 'smart' | 'mistakes' | 'due' | 'fresh';
export type MistakeReason = 'formula' | 'trap' | 'careless' | 'concept';

export interface PracticeCard {
  readonly id: string;
  readonly source: 'university' | 'archive';
  readonly subjectId: ArshadSubjectId;
  readonly kind: 'mcq' | 'numeric';
  readonly titleFa: string;
  readonly titleEn: string;
  readonly promptFa: string;
  readonly promptEn: string;
  readonly optionsFa?: readonly string[];
  readonly optionsEn?: readonly string[];
  readonly correctIndex?: number; // 0-based for mcq
  readonly numericAnswer?: number; // SI numeric value for drills
  readonly tipFa: string;
  readonly tipEn: string;
  readonly solutionFa: string;
  readonly solutionEn: string;
  readonly lessonUrl: string;
  readonly lessonLabelFa: string;
  readonly lessonLabelEn: string;
  readonly slowThresholdSec: number;
  readonly year?: ArshadExamYear['year'];
  readonly arshadQuestion?: ArshadExtractedQuestion;
  readonly arshadPdfUrl?: string;
}

export interface PracticeCardRecord {
  attempts: number;
  correct: number;
  wrong: number;
  streak: number;
  lastResult: 'correct' | 'wrong' | 'skipped';
  lastSeconds: number;
  slow: boolean;
  mastered: boolean;
  reason?: MistakeReason;
  lastAnsweredAt: string; // ISO string
  nextDueAt: string; // ISO string
}

export interface PracticeState {
  version: 1;
  records: Record<string, PracticeCardRecord>;
  todayDay: string; // YYYY-MM-DD local
  todaySolved: number;
  todayCorrect: number;
  lastSourceFilter: PracticeSourceFilter;
}

export interface PracticeSubjectSummary {
  subjectId: ArshadSubjectId;
  total: number;
  seen: number;
  mastered: number;
  due: number;
  mistakes: number;
  slow: number;
}

export interface PracticeOverview {
  total: number;
  seen: number;
  fresh: number;
  mastered: number;
  mistakes: number;
  slow: number;
  due: number;
  todaySolved: number;
  todayCorrect: number;
  accuracyPercent: number;
  subjects: PracticeSubjectSummary[];
}

export const QUICK_PRACTICE_STORAGE_KEY = 'omran_quick_practice_v1';

/** Spaced repetition intervals (days) after consecutive correct answers. */
export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 21] as const;

const DAY_MS = 86_400_000;

const recordSchema = z.object({
  attempts: z.number().int().min(0).max(100_000),
  correct: z.number().int().min(0).max(100_000),
  wrong: z.number().int().min(0).max(100_000),
  streak: z.number().int().min(0).max(100_000),
  lastResult: z.enum(['correct', 'wrong', 'skipped']),
  lastSeconds: z.number().min(0).max(3600),
  slow: z.boolean(),
  mastered: z.boolean(),
  reason: z.enum(['formula', 'trap', 'careless', 'concept']).optional(),
  lastAnsweredAt: z.string().min(10).max(40),
  nextDueAt: z.string().min(10).max(40),
});

const stateSchema = z.object({
  version: z.literal(1),
  records: z.record(z.string().min(1).max(80), recordSchema),
  todayDay: z.string().regex(/^(|\d{4}-\d{2}-\d{2})$/),
  todaySolved: z.number().int().min(0).max(100_000),
  todayCorrect: z.number().int().min(0).max(100_000),
  lastSourceFilter: z.enum(['all', 'university', 'archive']).default('all'),
});

export function localDayKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function initialPracticeState(defaultSource: PracticeSourceFilter = 'all'): PracticeState {
  return {
    version: 1,
    records: {},
    todayDay: '',
    todaySolved: 0,
    todayCorrect: 0,
    lastSourceFilter: defaultSource,
  };
}

export function defaultSourceForGoal(goal: Goal): PracticeSourceFilter {
  return goal === 'exam' ? 'all' : 'university';
}

export function validatePracticeState(raw: unknown): PracticeState | null {
  const parsed = stateSchema.safeParse(raw);
  if (!parsed.success) return null;
  return parsed.data;
}

export function readPracticeState(defaultSource: PracticeSourceFilter = 'all', owner?: string | null): PracticeState {
  try {
    const raw = getSafe(journeyKey(QUICK_PRACTICE_STORAGE_KEY, owner));
    if (!raw) return initialPracticeState(defaultSource);
    return validatePracticeState(JSON.parse(raw)) ?? initialPracticeState(defaultSource);
  } catch {
    return initialPracticeState(defaultSource);
  }
}

export function savePracticeState(state: PracticeState, owner?: string | null): boolean {
  return saveValidatedJson(journeyKey(QUICK_PRACTICE_STORAGE_KEY, owner), state);
}

const LESSON_FACULTY_MAP = new Map(
  UNIVERSITY_FACULTIES.flatMap((f) => f.subtopics.map((s) => [s.id, f.id] as const))
);

const DRILL_SUBJECT_MAP: Readonly<Record<string, ArshadSubjectId>> = {
  volume: 'math',
  moment: 'solids',
  stress: 'solids',
  strain: 'solids',
  axial: 'solids',
  torsion: 'solids',
  bending: 'solids',
  reaction: 'solids',
  pressure: 'geotech',
  flow: 'fluids',
};

const PDF_BY_YEAR = new Map(ARSHAD_1264_EXAMS.map((e) => [e.year, e.bookletPdfUrl] as const));

function buildLessonUrlForDrill(lessonId: string): string {
  if (lessonId.startsWith('ch')) {
    return buildCleanPath({ view: 'chapter', chapterId: lessonId });
  }
  const facultyId = LESSON_FACULTY_MAP.get(lessonId);
  return buildCleanPath({ view: 'faculties', facultyId, lessonId });
}

function buildLessonUrlForArshad(q: ArshadExtractedQuestion): string {
  if (q.chapterId) {
    return buildCleanPath({ view: 'chapter', chapterId: q.chapterId });
  }
  return buildCleanPath({ view: 'faculties', facultyId: q.facultyId, lessonId: q.lessonId });
}

function buildPracticeDeck(): readonly PracticeCard[] {
  const cards: PracticeCard[] = [];

  // 1. University foundational numerical drills (for ALL civil students)
  for (const [id, drill] of Object.entries(drills)) {
    const subjectId = DRILL_SUBJECT_MAP[id] ?? examMissionSubject(id) ?? 'solids';
    const lessonUrl = buildLessonUrlForDrill(drill.lesson);
    for (let slot = 0; slot < 2; slot += 1) {
      cards.push({
        id: `uni_drill_${id}_${slot}`,
        source: 'university',
        subjectId,
        kind: 'numeric',
        titleFa: drill.title[0],
        titleEn: drill.title[1],
        promptFa: drill.prompts[slot][0],
        promptEn: drill.prompts[slot][1],
        numericAnswer: drill.answers[slot],
        tipFa: `${drill.example} — ${drill.guide[0]}`,
        tipEn: `${drill.example} — ${drill.guide[1]}`,
        solutionFa: drill.workings[slot],
        solutionEn: drill.workings[slot],
        lessonUrl,
        lessonLabelFa: 'مرور درس اصلی در دانشگاه',
        lessonLabelEn: 'Review lesson in university',
        slowThresholdSec: 90,
      });
    }
  }

  // 2. University engineering English quick cards
  for (const [id, vocab] of Object.entries(vocabulary)) {
    const options = vocab.words.map(([w]) => w);
    const lessonUrl = buildCleanPath({ view: 'faculties', facultyId: 'fac13' });
    vocab.words.forEach(([word, meaningFa, sentence], idx) => {
      // Shuffle so the correct word is not always at its list position.
      // (Archive cards keep booklet order: their PDF crop shows the options.)
      const shuffled = shuffleMcqOptions(options, idx, `uni_vocab_${id}_${idx}`);
      cards.push({
        id: `uni_vocab_${id}_${idx}`,
        source: 'university',
        subjectId: 'english',
        kind: 'mcq',
        titleFa: vocab.title[0],
        titleEn: vocab.title[1],
        promptFa: sentence.replace('___', '____'),
        promptEn: sentence.replace('___', '____'),
        optionsFa: shuffled.options,
        optionsEn: shuffled.options,
        correctIndex: shuffled.correctIndex,
        tipFa: `معنی واژه هدف: «${meaningFa}»`,
        tipEn: `Target meaning: ${meaningFa} (${word})`,
        solutionFa: `${sentence.replace('___', word)} — ${word}: ${meaningFa}`,
        solutionEn: `${sentence.replace('___', word)} — ${word} (${meaningFa})`,
        lessonUrl,
        lessonLabelFa: 'باز کردن دانشکده زبان',
        lessonLabelEn: 'Open Language Faculty',
        slowThresholdSec: 45,
      });
    });
  }

  // 3. Official 1400–1405 Civil Engineering M.Sc. bank (all 750 native cards)
  for (const q of ARSHAD_1264_QUESTIONS) {
    cards.push({
      id: `arshad_${q.id}`,
      source: 'archive',
      subjectId: q.subjectId,
      kind: 'mcq',
      titleFa: q.techTopic ?? q.englishPartLabel ?? q.lessonTitleFa,
      titleEn: q.englishPartLabel ?? q.lessonTitleEn,
      promptFa: q.promptFa,
      promptEn: q.promptEn,
      optionsFa: q.optionsFa,
      optionsEn: q.optionsEn,
      correctIndex: q.correctChoice - 1,
      tipFa: q.examTipFa,
      tipEn: q.examTipEn,
      solutionFa: q.solutionFa,
      solutionEn: q.solutionEn,
      lessonUrl: buildLessonUrlForArshad(q),
      lessonLabelFa: `${q.facultyNameFa}: ${q.lessonTitleFa}`,
      lessonLabelEn: `${q.facultyNameEn}: ${q.lessonTitleEn}`,
      slowThresholdSec: q.subjectId === 'english' ? 60 : 120,
      year: q.year,
      arshadQuestion: q,
      arshadPdfUrl: PDF_BY_YEAR.get(q.year),
    });
  }

  return cards;
}

export const PRACTICE_DECK: readonly PracticeCard[] = buildPracticeDeck();

export const PRACTICE_CARD_MAP: Readonly<Record<string, PracticeCard>> = Object.fromEntries(
  PRACTICE_DECK.map((c) => [c.id, c])
);

export function isCardDue(record: PracticeCardRecord | undefined, now: Date): boolean {
  if (!record) return false;
  if (record.lastResult === 'wrong') return true;
  const dueMs = Date.parse(record.nextDueAt);
  return Number.isFinite(dueMs) && dueMs <= now.getTime();
}

export function isCardMistake(record: PracticeCardRecord | undefined): boolean {
  return Boolean(record && record.lastResult === 'wrong');
}

export function isCardSlow(record: PracticeCardRecord | undefined): boolean {
  return Boolean(record && record.slow && record.lastResult !== 'wrong');
}

export function filterPracticeDeck(
  source: PracticeSourceFilter,
  subjectId: ArshadSubjectId | 'all'
): PracticeCard[] {
  return PRACTICE_DECK.filter((card) => {
    if (source !== 'all' && card.source !== source) return false;
    if (subjectId !== 'all' && card.subjectId !== subjectId) return false;
    return true;
  });
}

export function computePracticeOverview(
  state: PracticeState,
  source: PracticeSourceFilter,
  now: Date = new Date()
): PracticeOverview {
  const pool = filterPracticeDeck(source, 'all');
  const todayKey = localDayKey(now);
  const todaySolved = state.todayDay === todayKey ? state.todaySolved : 0;
  const todayCorrect = state.todayDay === todayKey ? state.todayCorrect : 0;

  let seen = 0;
  let mastered = 0;
  let mistakes = 0;
  let slow = 0;
  let due = 0;

  const bySubject = new Map<ArshadSubjectId, PracticeSubjectSummary>();
  for (const subj of ARSHAD_1264_SUBJECTS) {
    bySubject.set(subj.id, {
      subjectId: subj.id,
      total: 0,
      seen: 0,
      mastered: 0,
      due: 0,
      mistakes: 0,
      slow: 0,
    });
  }

  for (const card of pool) {
    const bucket = bySubject.get(card.subjectId)!;
    bucket.total += 1;
    const rec = state.records[card.id];
    if (!rec) continue;
    seen += 1;
    bucket.seen += 1;
    if (rec.mastered) {
      mastered += 1;
      bucket.mastered += 1;
    }
    if (isCardMistake(rec)) {
      mistakes += 1;
      bucket.mistakes += 1;
    } else if (isCardSlow(rec)) {
      slow += 1;
      bucket.slow += 1;
    }
    if (isCardDue(rec, now)) {
      due += 1;
      bucket.due += 1;
    }
  }

  return {
    total: pool.length,
    seen,
    fresh: Math.max(0, pool.length - seen),
    mastered,
    mistakes,
    slow,
    due,
    todaySolved,
    todayCorrect,
    accuracyPercent: todaySolved > 0 ? Math.round((todayCorrect / todaySolved) * 100) : 0,
    subjects: ARSHAD_1264_SUBJECTS.map((s) => bySubject.get(s.id)!),
  };
}

function deterministicScoreSort(cards: PracticeCard[], seed: number): PracticeCard[] {
  return cards
    .map((card, idx) => ({
      card,
      weight: ((idx * 2654435761 + seed * 1013904223) >>> 0) % 10000,
    }))
    .sort((a, b) => a.weight - b.weight)
    .map((item) => item.card);
}

/**
 * Builds an ordered micro-card queue prioritizing mistakes, overdue reviews,
 * slow cards, and fresh items according to the chosen mode.
 */
export function buildPracticeQueue(
  state: PracticeState,
  options: {
    source: PracticeSourceFilter;
    subjectId: ArshadSubjectId | 'all';
    mode: PracticeQueueMode;
    limit?: number;
    now?: Date;
    shuffleSeed?: number;
  }
): PracticeCard[] {
  const now = options.now ?? new Date();
  const pool = filterPracticeDeck(options.source, options.subjectId);
  const limit = Math.max(1, Math.min(options.limit ?? 10, 50));

  const mistakeCards: PracticeCard[] = [];
  const slowDueCards: PracticeCard[] = [];
  const regularDueCards: PracticeCard[] = [];
  const freshCards: PracticeCard[] = [];

  for (const card of pool) {
    const rec = state.records[card.id];
    if (!rec) {
      freshCards.push(card);
    } else if (isCardMistake(rec)) {
      mistakeCards.push(card);
    } else if (isCardDue(rec, now)) {
      if (rec.slow) slowDueCards.push(card);
      else regularDueCards.push(card);
    } else if (isCardSlow(rec)) {
      slowDueCards.push(card);
    }
  }

  const seed = options.shuffleSeed ?? 1;
  const freshOrdered =
    options.mode === 'fresh' || seed > 1
      ? deterministicScoreSort(freshCards, seed)
      : freshCards;

  const sortByOldestDue = (list: PracticeCard[]) =>
    list.slice().sort((a, b) => {
      const dueA = Date.parse(state.records[a.id]?.nextDueAt ?? '0');
      const dueB = Date.parse(state.records[b.id]?.nextDueAt ?? '0');
      return dueA - dueB;
    });

  let ordered: PracticeCard[];
  switch (options.mode) {
    case 'mistakes':
      ordered = [...sortByOldestDue(mistakeCards), ...sortByOldestDue(slowDueCards)];
      break;
    case 'due':
      ordered = [
        ...sortByOldestDue(mistakeCards),
        ...sortByOldestDue(regularDueCards),
        ...sortByOldestDue(slowDueCards),
      ];
      break;
    case 'fresh':
      ordered = freshOrdered;
      break;
    case 'smart':
    default:
      ordered = [
        ...sortByOldestDue(mistakeCards),
        ...sortByOldestDue(regularDueCards),
        ...sortByOldestDue(slowDueCards),
        ...freshOrdered,
      ];
      break;
  }

  return ordered.slice(0, limit);
}

/**
 * Records a user answer (or explicit "I know this / Skip" / "Review tomorrow")
 * and computes the next spaced-repetition interval (1 -> 3 -> 7 -> 21 days).
 */
export function recordPracticeResult(
  state: PracticeState,
  card: PracticeCard,
  outcome: {
    result: 'correct' | 'wrong' | 'skipped';
    elapsedSeconds: number;
    reason?: MistakeReason;
    now?: Date;
  }
): PracticeState {
  const now = outcome.now ?? new Date();
  const prev = state.records[card.id];
  const safeSeconds = Math.max(0, Math.min(3600, Math.round(outcome.elapsedSeconds)));
  const isSlow = outcome.result === 'correct' && safeSeconds > card.slowThresholdSec;
  const dayKey = localDayKey(now);
  const sameDay = state.todayDay === dayKey;

  let streak = prev?.streak ?? 0;
  let intervalDays = 1;
  let mastered = prev?.mastered ?? false;

  if (outcome.result === 'correct') {
    streak += 1;
    if (isSlow) {
      // Keep slow cards closer so speed improves next round
      intervalDays = 1;
      mastered = false;
    } else {
      const idx = Math.min(streak - 1, REVIEW_INTERVAL_DAYS.length - 1);
      intervalDays = REVIEW_INTERVAL_DAYS[idx];
      mastered = streak >= 2 && !isSlow;
    }
  } else if (outcome.result === 'wrong') {
    streak = 0;
    intervalDays = 1;
    mastered = false;
  } else {
    // Explicit "Skip / Send to tomorrow" without counting as solved/wrong
    intervalDays = 1;
  }

  const nextDueMs =
    outcome.result === 'wrong'
      ? now.getTime() // stays in mistakes box immediately until repaired
      : now.getTime() + intervalDays * DAY_MS;

  const nextRecord: PracticeCardRecord = {
    attempts: (prev?.attempts ?? 0) + (outcome.result === 'skipped' ? 0 : 1),
    correct: (prev?.correct ?? 0) + (outcome.result === 'correct' ? 1 : 0),
    wrong: (prev?.wrong ?? 0) + (outcome.result === 'wrong' ? 1 : 0),
    streak,
    lastResult: outcome.result,
    lastSeconds: safeSeconds,
    slow: isSlow,
    mastered,
    ...(outcome.result === 'wrong' && outcome.reason ? { reason: outcome.reason } : {}),
    lastAnsweredAt: now.toISOString(),
    nextDueAt: new Date(nextDueMs).toISOString(),
  };

  const countSolved = outcome.result !== 'skipped';

  return {
    ...state,
    todayDay: countSolved ? dayKey : state.todayDay,
    todaySolved: countSolved ? (sameDay ? state.todaySolved + 1 : 1) : state.todaySolved,
    todayCorrect:
      outcome.result === 'correct'
        ? sameDay
          ? state.todayCorrect + 1
          : 1
        : sameDay
          ? state.todayCorrect
          : 0,
    records: {
      ...state.records,
      [card.id]: nextRecord,
    },
  };
}

/** Quick helper to mark a card's mistake reason after reviewing feedback. */
export function tagMistakeReason(
  state: PracticeState,
  cardId: string,
  reason: MistakeReason
): PracticeState {
  const prev = state.records[cardId];
  if (!prev) return state;
  return {
    ...state,
    records: {
      ...state.records,
      [cardId]: {
        ...prev,
        reason,
      },
    },
  };
}

/** Explicit "I already know this" fast-track mark (mastered, next review in 21 days). */
export function markCardMastered(
  state: PracticeState,
  card: PracticeCard,
  now: Date = new Date()
): PracticeState {
  const prev = state.records[card.id];
  return {
    ...state,
    records: {
      ...state.records,
      [card.id]: {
        attempts: prev?.attempts ?? 0,
        correct: prev?.correct ?? 0,
        wrong: prev?.wrong ?? 0,
        streak: Math.max(prev?.streak ?? 0, 4),
        lastResult: 'correct',
        lastSeconds: prev?.lastSeconds ?? 0,
        slow: false,
        mastered: true,
        lastAnsweredAt: now.toISOString(),
        nextDueAt: new Date(now.getTime() + 21 * DAY_MS).toISOString(),
      },
    },
  };
}

/** Grade a numeric drill response allowing small floating-point / rounding tolerance. */
export function checkNumericPracticeAnswer(rawInput: string, expected: number): boolean {
  const normalized = rawInput
    .trim()
    .replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)))
    .replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))
    .replace(/٫/g, '.')
    .replace(/−/g, '-')
    .replace(/,/g, '');
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return false;
  const val = Number(normalized);
  if (!Number.isFinite(val)) return false;
  const tol = Math.max(0.01, Math.abs(expected) * 0.01);
  return Math.abs(val - expected) <= tol;
}

export function formatIntervalHint(record: PracticeCardRecord | undefined, fa: boolean): string {
  if (!record) return fa ? 'جدید' : 'New';
  if (record.lastResult === 'wrong') return fa ? 'در جعبه مرور فوری' : 'In mistake box';
  if (record.slow) return fa ? 'کند — مرور فردا' : 'Slow — review tomorrow';
  if (record.mastered) return fa ? 'تسلط · مرور دوره‌ای' : 'Mastered';
  return fa ? 'در صف مرور' : 'Scheduled';
}

export function getMistakeReasonLabels(fa: boolean): ReadonlyArray<{ id: MistakeReason; label: string }> {
  return fa
    ? [
        { id: 'formula', label: 'فرمول یادم رفت' },
        { id: 'trap', label: 'تله طراح' },
        { id: 'careless', label: 'بی‌دقتی' },
        { id: 'concept', label: 'ابهام مفهومی' },
      ]
    : [
        { id: 'formula', label: 'Forgot formula' },
        { id: 'trap', label: 'Question trap' },
        { id: 'careless', label: 'Careless slip' },
        { id: 'concept', label: 'Concept gap' },
      ];
}

export function choiceToArshadChoice(zeroBased: number): ArshadChoice {
  return Math.min(4, Math.max(1, zeroBased + 1)) as ArshadChoice;
}
