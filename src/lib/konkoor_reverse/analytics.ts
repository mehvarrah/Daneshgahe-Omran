import type {
  OfficialKeyRecord,
  OptionDistribution,
  SubjectId,
  TopicPattern,
} from '../../contracts/konkoor_reverse';
import {
  ARSHAD_1264_QUESTIONS,
  type ArshadExtractedQuestion,
} from '../../data/arshad/arshad_1264_questions';

export interface ArshadSubjectBankStat {
  subjectId: SubjectId;
  count: number;
  sharePercent: number;
  avgPerYear: number;
}

export interface ArshadLessonFrequencyStat {
  lessonId: string;
  subjectId: SubjectId;
  titleFa: string;
  titleEn: string;
  count: number;
  yearsAppeared: number;
  totalYears: number;
  sharePercent: number;
}

export interface Arshad12YearBankStats {
  totalQuestions: number;
  yearCount: number;
  minYear: number;
  maxYear: number;
  bySubject: ArshadSubjectBankStat[];
  topLessons: ArshadLessonFrequencyStat[];
}

const SUBJECT_ORDER: readonly SubjectId[] = [
  'english',
  'math',
  'solids',
  'geotech',
  'fluids',
  'design',
];

/**
 * Derive exact historical exam statistics directly from the extracted 12-year
 * Arshad 1264 question bank (1394–1405, N = 1,560) instead of hardcoded estimates.
 */
export function computeArshad12YearBankStats(
  questions: readonly ArshadExtractedQuestion[] = ARSHAD_1264_QUESTIONS,
  topLessonLimit = 6,
): Arshad12YearBankStats {
  const years = new Set<number>();
  const subjectCounts: Record<SubjectId, number> = {
    english: 0,
    math: 0,
    solids: 0,
    geotech: 0,
    fluids: 0,
    design: 0,
  };
  const lessonBuckets = new Map<
    string,
    {
      lessonId: string;
      subjectId: SubjectId;
      titleFa: string;
      titleEn: string;
      count: number;
      years: Set<number>;
    }
  >();

  for (const q of questions) {
    years.add(q.year);
    const subj = q.subjectId as SubjectId;
    if (subj in subjectCounts) {
      subjectCounts[subj] += 1;
    }

    const bucket = lessonBuckets.get(q.lessonId);
    if (bucket) {
      bucket.count += 1;
      bucket.years.add(q.year);
    } else {
      lessonBuckets.set(q.lessonId, {
        lessonId: q.lessonId,
        subjectId: subj,
        titleFa: q.lessonTitleFa,
        titleEn: q.lessonTitleEn,
        count: 1,
        years: new Set([q.year]),
      });
    }
  }

  const sortedYears = Array.from(years).sort((a, b) => a - b);
  const yearCount = sortedYears.length;
  const totalQuestions = questions.length;

  const bySubject: ArshadSubjectBankStat[] = SUBJECT_ORDER.map((subjectId) => {
    const count = subjectCounts[subjectId];
    return {
      subjectId,
      count,
      sharePercent: computeSubjectShare(count, totalQuestions),
      avgPerYear: yearCount > 0 ? Math.round((count / yearCount) * 10) / 10 : 0,
    };
  });

  const topLessons: ArshadLessonFrequencyStat[] = Array.from(lessonBuckets.values())
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      if (b.years.size !== a.years.size) return b.years.size - a.years.size;
      return a.lessonId.localeCompare(b.lessonId);
    })
    .slice(0, Math.max(1, topLessonLimit))
    .map((item) => ({
      lessonId: item.lessonId,
      subjectId: item.subjectId,
      titleFa: item.titleFa,
      titleEn: item.titleEn,
      count: item.count,
      yearsAppeared: item.years.size,
      totalYears: yearCount,
      sharePercent: computeSubjectShare(item.count, totalQuestions),
    }));

  return {
    totalQuestions,
    yearCount,
    minYear: sortedYears[0] ?? 0,
    maxYear: sortedYears[sortedYears.length - 1] ?? 0,
    bySubject,
    topLessons,
  };
}

/**
 * Compute exact option distribution (1/2/3/4) and maximum consecutive streak
 * from verified official Sanjesh answer keys.
 */
export function computeOptionDistribution(
  keys: OfficialKeyRecord[],
  filterYear: number | 'all' = 'all',
  filterSubject: SubjectId | 'all' = 'all',
): OptionDistribution {
  const counts: [number, number, number, number] = [0, 0, 0, 0];
  let maxStreak: OptionDistribution['maxStreak'] = null;

  const selectedKeys =
    filterYear === 'all' ? keys : keys.filter((k) => k.year === filterYear);

  for (const record of selectedKeys) {
    const [startQ, endQ] =
      filterSubject === 'all'
        ? [1, record.answers.length]
        : record.ranges[filterSubject];

    let curOpt = 0;
    let curLen = 0;
    let curStart = startQ;

    for (let q = startQ; q <= endQ; q++) {
      const opt = record.answers[q - 1];
      if (!opt || opt < 1 || opt > 4) continue;
      counts[opt - 1] += 1;

      if (opt === curOpt) {
        curLen += 1;
      } else {
        curOpt = opt;
        curLen = 1;
        curStart = q;
      }

      if (!maxStreak || curLen > maxStreak.length) {
        maxStreak = {
          option: curOpt,
          length: curLen,
          startQuestion: curStart,
          endQuestion: q,
          year: record.year,
        };
      }
    }
  }

  const total = counts[0] + counts[1] + counts[2] + counts[3];
  const percentages: [number, number, number, number] =
    total === 0
      ? [0, 0, 0, 0]
      : [
          Math.round((counts[0] / total) * 1000) / 10,
          Math.round((counts[1] / total) * 1000) / 10,
          Math.round((counts[2] / total) * 1000) / 10,
          Math.round((counts[3] / total) * 1000) / 10,
        ];

  return {
    counts,
    percentages,
    total,
    maxStreak,
  };
}

/**
 * Compute percentage share of each subject across exam regimes.
 */
export function computeSubjectShare(
  count: number,
  totalQuestions: number,
): number {
  if (totalQuestions <= 0) return 0;
  return Math.round((count / totalQuestions) * 1000) / 10;
}

/**
 * Sort patterns by highest ROI first, then frequency.
 */
export function rankPatternsByROI(patterns: TopicPattern[]): TopicPattern[] {
  return [...patterns].sort((a, b) => {
    if (b.roiScore !== a.roiScore) return b.roiScore - a.roiScore;
    if (b.frequency8Y !== a.frequency8Y) return b.frequency8Y - a.frequency8Y;
    return a.avgSeconds - b.avgSeconds;
  });
}

/**
 * Compute chi-square uniformity statistic against 25% expected per option.
 * Smaller values mean more uniform (less guessable).
 */
export function computeUniformityChiSquare(
  counts: [number, number, number, number],
): number {
  const total = counts[0] + counts[1] + counts[2] + counts[3];
  if (total === 0) return 0;
  const expected = total / 4;
  const chi = counts.reduce((sum, c) => sum + ((c - expected) ** 2) / expected, 0);
  return Math.round(chi * 100) / 100;
}
