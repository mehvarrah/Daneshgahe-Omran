import type { ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import {
  PRACTICE_CARD_MAP,
  PRACTICE_DECK,
  isCardDue,
  isCardMistake,
  isCardSlow,
  type PracticeCard,
  type PracticeSourceFilter,
  type PracticeState,
} from './practice_studio';

export type RadarSortMode = 'frequency' | 'weakest' | 'progress';
export type RadarPriorityTier = 'high' | 'medium' | 'low';

export const RADAR_ARCHIVE_YEARS = [
  1394, 1395, 1396, 1397, 1398, 1399, 1400, 1401, 1402, 1403, 1404, 1405,
] as const;

export interface PatternTopicRow {
  readonly key: string;
  readonly source: 'university' | 'archive';
  readonly subjectId: ArshadSubjectId;
  readonly titleFa: string;
  readonly titleEn: string;
  readonly lessonUrl: string;
  readonly lessonLabelFa: string;
  readonly lessonLabelEn: string;
  readonly cardIds: readonly string[];
  readonly total: number;
  readonly seen: number;
  readonly mastered: number;
  readonly mistakes: number;
  readonly slow: number;
  readonly due: number;
  readonly masteryPercent: number;
  readonly sharePercent: number;
  readonly yearsPresent: readonly number[];
  readonly yearCount: number;
  readonly priorityTier: RadarPriorityTier;
  readonly completed: boolean;
}

export interface PatternRadarSummary {
  readonly totalTopics: number;
  readonly totalCards: number;
  readonly highPriorityCount: number;
  readonly highPriorityCards: number;
  readonly highPriorityShare: number;
  readonly highPriorityMastered: number;
  readonly highPriorityCompletedTopics: number;
  readonly completedTopics: number;
}

export interface PatternRadarResult {
  readonly summary: PatternRadarSummary;
  readonly rows: readonly PatternTopicRow[];
}

function classifyEnglishPart(card: PracticeCard): {
  key: string;
  titleFa: string;
  titleEn: string;
} {
  const label = (card.arshadQuestion?.englishPartLabel ?? '').toLowerCase();
  const pid = (card.arshadQuestion?.passageId ?? '').toLowerCase();
  const pTitle = (card.arshadQuestion?.passageTitleEn ?? '').toLowerCase();
  if (label.includes('cloze') || pid.includes('cloze') || pTitle.includes('cloze')) {
    return {
      key: 'en_cloze',
      titleFa: 'کلوز تست (گرامر و واژگان در متن)',
      titleEn: 'Cloze Test (Grammar & Context)',
    };
  }
  if (label.includes('reading') || Boolean(pid)) {
    return {
      key: 'en_reading',
      titleFa: 'درک مطلب تخصصی عمران',
      titleEn: 'Reading Comprehension',
    };
  }
  return {
    key: 'en_vocab',
    titleFa: 'واژگان و اصطلاحات پرتکرار',
    titleEn: 'High-Frequency Vocabulary & Idioms',
  };
}

/**
 * Deterministic topic bucket key for grouping PracticeCards into an actionable
 * 80/20 checklist (splits English by skill type, technical archive by university lesson,
 * and university foundation drills by drill/vocab module).
 */
export function getPatternTopicKey(card: PracticeCard): string {
  if (card.source === 'archive' && card.arshadQuestion) {
    if (card.subjectId === 'english') {
      return classifyEnglishPart(card).key;
    }
    return `lesson_${card.arshadQuestion.lessonId}`;
  }
  // University drills/vocab: uni_drill_bending_0 -> uni_drill_bending
  const parts = card.id.split('_');
  return parts.length >= 3 ? parts.slice(0, -1).join('_') : card.id;
}

function getTopicDisplayMeta(card: PracticeCard): { titleFa: string; titleEn: string } {
  if (card.source === 'archive' && card.arshadQuestion) {
    if (card.subjectId === 'english') {
      const en = classifyEnglishPart(card);
      return { titleFa: en.titleFa, titleEn: en.titleEn };
    }
    return {
      titleFa: card.arshadQuestion.lessonTitleFa,
      titleEn: card.arshadQuestion.lessonTitleEn,
    };
  }
  return { titleFa: card.titleFa, titleEn: card.titleEn };
}

function classifyPriorityTier(
  source: 'university' | 'archive',
  yearCount: number,
  total: number
): RadarPriorityTier {
  if (source === 'university') {
    return 'high';
  }
  if (yearCount >= 4 || total >= 8) return 'high';
  if (yearCount >= 2 || total >= 4) return 'medium';
  return 'low';
}

function round1(value: number): number {
  return Math.round((value + Number.EPSILON) * 10) / 10;
}

/**
 * Computes the live 80/20 Pattern Radar from actual PRACTICE_DECK cards and
 * the student's real PracticeState records (zero fabricated percentages).
 */
export function computePatternRadar(
  state: PracticeState,
  options: {
    source: PracticeSourceFilter;
    subjectId: ArshadSubjectId | 'all';
    sortBy?: RadarSortMode;
    tierFilter?: RadarPriorityTier | 'all';
    now?: Date;
  }
): PatternRadarResult {
  const now = options.now ?? new Date();
  const sortBy = options.sortBy ?? 'frequency';
  const tierFilter = options.tierFilter ?? 'all';

  // First build buckets across the active source + subject slice
  const scopedCards = PRACTICE_DECK.filter((card) => {
    if (options.source !== 'all' && card.source !== options.source) return false;
    if (options.subjectId !== 'all' && card.subjectId !== options.subjectId) return false;
    return true;
  });

  const bucketMap = new Map<
    string,
    {
      sample: PracticeCard;
      cardIds: string[];
      years: Set<number>;
      seen: number;
      mastered: number;
      mistakes: number;
      slow: number;
      due: number;
    }
  >();

  for (const card of scopedCards) {
    const key = getPatternTopicKey(card);
    let bucket = bucketMap.get(key);
    if (!bucket) {
      bucket = {
        sample: card,
        cardIds: [],
        years: new Set<number>(),
        seen: 0,
        mastered: 0,
        mistakes: 0,
        slow: 0,
        due: 0,
      };
      bucketMap.set(key, bucket);
    }
    bucket.cardIds.push(card.id);
    if (card.year) bucket.years.add(card.year);

    const rec = state.records[card.id];
    if (!rec) continue;
    bucket.seen += 1;
    if (rec.mastered) bucket.mastered += 1;
    if (isCardMistake(rec)) bucket.mistakes += 1;
    else if (isCardSlow(rec)) bucket.slow += 1;
    if (isCardDue(rec, now)) bucket.due += 1;
  }

  const totalCards = scopedCards.length;
  const allRows: PatternTopicRow[] = [];

  for (const [key, bucket] of bucketMap.entries()) {
    const meta = getTopicDisplayMeta(bucket.sample);
    const total = bucket.cardIds.length;
    const yearsPresent = [...bucket.years].sort((a, b) => a - b);
    const yearCount = yearsPresent.length;
    const priorityTier = classifyPriorityTier(bucket.sample.source, yearCount, total);

    allRows.push({
      key,
      source: bucket.sample.source,
      subjectId: bucket.sample.subjectId,
      titleFa: meta.titleFa,
      titleEn: meta.titleEn,
      lessonUrl: bucket.sample.lessonUrl,
      lessonLabelFa: bucket.sample.lessonLabelFa,
      lessonLabelEn: bucket.sample.lessonLabelEn,
      cardIds: bucket.cardIds,
      total,
      seen: bucket.seen,
      mastered: bucket.mastered,
      mistakes: bucket.mistakes,
      slow: bucket.slow,
      due: bucket.due,
      masteryPercent: total > 0 ? Math.round((bucket.mastered / total) * 100) : 0,
      sharePercent: totalCards > 0 ? round1((total / totalCards) * 100) : 0,
      yearsPresent,
      yearCount,
      priorityTier,
      completed: total > 0 && bucket.mastered >= total,
    });
  }

  const highRows = allRows.filter((r) => r.priorityTier === 'high');
  const highPriorityCards = highRows.reduce((sum, r) => sum + r.total, 0);
  const highPriorityMastered = highRows.reduce((sum, r) => sum + r.mastered, 0);

  const summary: PatternRadarSummary = {
    totalTopics: allRows.length,
    totalCards,
    highPriorityCount: highRows.length,
    highPriorityCards,
    highPriorityShare: totalCards > 0 ? round1((highPriorityCards / totalCards) * 100) : 0,
    highPriorityMastered,
    highPriorityCompletedTopics: highRows.filter((r) => r.completed).length,
    completedTopics: allRows.filter((r) => r.completed).length,
  };

  const filteredRows =
    tierFilter === 'all' ? allRows : allRows.filter((r) => r.priorityTier === tierFilter);

  const sortedRows = filteredRows.slice().sort((a, b) => {
    if (sortBy === 'weakest') {
      const alertA = a.mistakes * 3 + a.slow * 2 + a.due;
      const alertB = b.mistakes * 3 + b.slow * 2 + b.due;
      if (alertB !== alertA) return alertB - alertA;
    } else if (sortBy === 'progress') {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (a.masteryPercent !== b.masteryPercent) return a.masteryPercent - b.masteryPercent;
    }
    // Primary 80/20 frequency tie-breaker
    if (b.yearCount !== a.yearCount) return b.yearCount - a.yearCount;
    if (b.total !== a.total) return b.total - a.total;
    return a.titleFa.localeCompare(b.titleFa, 'fa');
  });

  return { summary, rows: sortedRows };
}

/**
 * Builds a focused micro-card queue strictly from one topic bucket, prioritizing
 * mistakes -> overdue reviews -> slow cards -> fresh cards.
 */
export function buildTopicPracticeQueue(
  state: PracticeState,
  topicRow: PatternTopicRow,
  options?: { limit?: number; now?: Date }
): PracticeCard[] {
  const now = options?.now ?? new Date();
  const limit = Math.max(1, Math.min(options?.limit ?? 10, 50));

  const mistakeCards: PracticeCard[] = [];
  const dueCards: PracticeCard[] = [];
  const slowCards: PracticeCard[] = [];
  const freshCards: PracticeCard[] = [];
  const masteredCards: PracticeCard[] = [];

  for (const id of topicRow.cardIds) {
    const card = PRACTICE_CARD_MAP[id];
    if (!card) continue;
    const rec = state.records[id];
    if (!rec) {
      freshCards.push(card);
    } else if (isCardMistake(rec)) {
      mistakeCards.push(card);
    } else if (isCardDue(rec, now)) {
      dueCards.push(card);
    } else if (isCardSlow(rec)) {
      slowCards.push(card);
    } else {
      masteredCards.push(card);
    }
  }

  return [...mistakeCards, ...dueCards, ...slowCards, ...freshCards, ...masteredCards].slice(
    0,
    limit
  );
}

/**
 * Finds the highest-impact uncompleted topic row for the one-tap CTA on the Radar summary.
 */
export function pickNextPriorityTopic(rows: readonly PatternTopicRow[]): PatternTopicRow | null {
  const uncompleted = rows.filter((r) => !r.completed);
  if (uncompleted.length === 0) return rows[0] ?? null;
  const withMistakes = uncompleted.find((r) => r.mistakes > 0);
  if (withMistakes) return withMistakes;
  return uncompleted[0];
}
