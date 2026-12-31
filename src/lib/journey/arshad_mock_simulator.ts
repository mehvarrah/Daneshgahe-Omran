import {
  ARSHAD_1264_EXAMS,
  ARSHAD_1264_SUBDISCIPLINES,
  ARSHAD_1264_SUBJECTS,
  type ArshadChoice,
  type ArshadSubjectId,
} from '../../data/arshad/arshad_1264_exams';
import type { ArshadPassageCrop } from '../../data/arshad/arshad_1264_q_types';
import { ARSHAD_1264_QUESTIONS } from '../../data/arshad/arshad_1264_questions';
import { getSafe, saveValidatedJson } from '../../platform/storage/safe_storage';
import { journeyKey } from '../../platform/storage/journey_sync_store';
import {
  ARSHAD_DISPUTED_QUESTION_IDS,
  computeSanjeshPercent,
  round2,
  type ArshadSubdisciplineScore,
} from './arshad_1264_engine';
import {
  resolveOfficialEnglishTranslationFa,
  resolveOfficialPassageTranslationFa,
} from './arshad_english_translations';
import {
  getSyntheticArshadBank,
  getSyntheticBankStats,
  type SyntheticDiagramSpec,
} from './arshad_synthetic_bank';
import { mulberry32 } from './arshad_synthetic_bank/types';

export type MockQuestionSource = 'official' | 'synthetic';

export type MockBlueprintId = 'modern_110' | 'classic_135' | 'half_55' | 'subject_focus';

export type MockSourceMix =
  | 'balanced_50_50'
  | 'designer_heavy_70_30'
  | 'synthetic_only'
  | 'official_only';

export interface MockExamQuestion {
  readonly id: string;
  readonly examNumber: number;
  readonly subjectId: ArshadSubjectId;
  readonly source: MockQuestionSource;
  readonly originLabelFa: string;
  readonly originLabelEn: string;
  readonly patternId: string;
  readonly patternFa: string;
  readonly patternEn: string;
  readonly promptFa: string;
  readonly promptEn: string;
  readonly english?: boolean;
  readonly englishPartLabel?: string;
  readonly englishDirectionsEn?: string;
  readonly englishStemEn?: string;
  readonly translationFa?: string;
  readonly passageId?: string;
  readonly passageTitleFa?: string;
  readonly passageTitleEn?: string;
  readonly passageDirectionsEn?: string;
  readonly passageBodyEn?: readonly string[];
  readonly passageTranslationFa?: readonly string[];
  readonly passageCrop?: ArshadPassageCrop;
  readonly nativeDiagramId?: string;
  readonly syntheticDiagram?: SyntheticDiagramSpec;
  readonly bookletPdfUrl?: string;
  readonly pdfPage?: number;
  readonly figureBand?: readonly [number, number];
  readonly optionsFa: readonly [string, string, string, string];
  readonly optionsEn: readonly [string, string, string, string];
  readonly correctChoice: ArshadChoice;
  readonly solutionFa: string;
  readonly solutionEn: string;
  readonly examTipFa: string;
  readonly examTipEn: string;
  readonly facultyId: string;
  readonly lessonId: string;
  readonly facultyNameFa: string;
  readonly facultyNameEn: string;
  readonly lessonTitleFa: string;
  readonly lessonTitleEn: string;
}

export interface MockBlueprintMeta {
  readonly id: MockBlueprintId;
  readonly titleFa: string;
  readonly titleEn: string;
  readonly subtitleFa: string;
  readonly subtitleEn: string;
  readonly totalQuestions: number;
  readonly durationMinutes: number;
  readonly quotas: Readonly<Record<ArshadSubjectId, number>>;
}

export const MOCK_BLUEPRINTS: readonly MockBlueprintMeta[] = [
  {
    id: 'modern_110',
    titleFa: 'کنکور استاندارد ۱۴۰۴–۱۴۰۵ (۱۱۰ سؤال)',
    titleEn: 'Modern Sanjesh 1404–1405 (110 Qs)',
    subtitleFa: '۲۲۰ دقیقه · دقیقاً مطابق بودجه‌بندی جدید سازمان سنجش',
    subtitleEn: '220 min · Exact current Sanjesh Code 1264 blueprint',
    totalQuestions: 110,
    durationMinutes: 220,
    quotas: { english: 25, math: 15, solids: 15, geotech: 15, fluids: 15, design: 25 },
  },
  {
    id: 'classic_135',
    titleFa: 'کنکور کامل ۱۳۵ سؤالی (۲۵۰ دقیقه)',
    titleEn: 'Classic Full Konkoor (135 Qs)',
    subtitleFa: '۲۵۰ دقیقه · بودجه‌بندی کامل ۳۵ سؤالی طراحی و ۲۰ سؤالی دروس پایه',
    subtitleEn: '250 min · Full 135-question extended endurance blueprint',
    totalQuestions: 135,
    durationMinutes: 250,
    quotas: { english: 30, math: 15, solids: 20, geotech: 20, fluids: 20, design: 30 },
  },
  {
    id: 'half_55',
    titleFa: 'نیم‌آزمون شبیه‌ساز (۵۵ سؤال)',
    titleEn: 'Compact Half-Mock (55 Qs)',
    subtitleFa: '۱۱۰ دقیقه · شبیه‌سازی کامل ۶ درس با نصف زمان کنکور',
    subtitleEn: '110 min · Full 6-subject proportional simulation in half time',
    totalQuestions: 55,
    durationMinutes: 110,
    quotas: { english: 12, math: 8, solids: 8, geotech: 8, fluids: 7, design: 12 },
  },
  {
    id: 'subject_focus',
    titleFa: 'آزمون تک‌درس شبیه‌ساز',
    titleEn: 'Single-Subject Timed Mock',
    subtitleFa: 'سهمیه کامل یک درس (۱۵ یا ۲۵ سؤال) با زمان استاندارد سنجش',
    subtitleEn: 'Full modern quota for one subject (15 or 25 Qs, 2 min/Q)',
    totalQuestions: 15,
    durationMinutes: 30,
    quotas: { english: 25, math: 15, solids: 15, geotech: 15, fluids: 15, design: 25 },
  },
] as const;

export interface MockSourceMixMeta {
  readonly id: MockSourceMix;
  readonly titleFa: string;
  readonly titleEn: string;
  readonly descFa: string;
  readonly descEn: string;
  readonly syntheticRatio: number;
}

export const MOCK_SOURCE_MIXES: readonly MockSourceMixMeta[] = [
  {
    id: 'balanced_50_50',
    titleFa: 'ترکیبی ۵۰٪ رسمی + ۵۰٪ تألیفی',
    titleEn: 'Balanced 50% Official + 50% Designer',
    descFa: 'ترکیب تصادفی آرشیو ۱۲ ساله سنجش و ۱٬۵۶۰ سؤال هم‌الگوی طراحان',
    descEn: 'Random 50/50 blend of 12-year official archive and 1,560 designer items',
    syntheticRatio: 0.5,
  },
  {
    id: 'designer_heavy_70_30',
    titleFa: '۷۰٪ تألیفی هم‌الگو + ۳۰٪ رسمی',
    titleEn: '70% Designer + 30% Official',
    descFa: 'اولویت با سؤالات جدید تألیفی برای جلوگیری از حفظ شدن تست‌های سال‌های قبل',
    descEn: 'Emphasizes fresh algorithmic designer items mixed with official anchors',
    syntheticRatio: 0.7,
  },
  {
    id: 'synthetic_only',
    titleFa: '۱۰۰٪ بانک تألیفی هم‌الگوی طراحان',
    titleEn: '100% Designer-Pattern Bank (1,560)',
    descFa: 'صرفاً از ۱٬۵۶۰ سؤال طراحی‌شده با الگوریتم طراحان سنجش',
    descEn: 'Exclusively sampled from the 1,560 designer-pattern questions',
    syntheticRatio: 1.0,
  },
  {
    id: 'official_only',
    titleFa: '۱۰۰٪ آرشیو رسمی ۱۲ ساله سنجش',
    titleEn: '100% Official 1394–1405 Archive (1,560)',
    descFa: 'ترکیب تصادفی از ۱٬۵۶۰ سؤال واقعی کنکورهای ۱۳۹۴ تا ۱۴۰۵',
    descEn: 'Randomly assembled solely from the 1,560 official archive questions',
    syntheticRatio: 0.0,
  },
] as const;

export interface MockExamConfig {
  readonly blueprintId: MockBlueprintId;
  readonly sourceMix: MockSourceMix;
  readonly focusSubjectId?: ArshadSubjectId;
  readonly seed?: number;
  readonly prioritizeUnseen?: boolean;
  readonly seenIds?: ReadonlySet<string>;
}

export interface MockSubjectSlice {
  readonly subjectId: ArshadSubjectId;
  readonly from: number;
  readonly to: number;
  readonly count: number;
}

export interface GeneratedMockPaper {
  readonly id: string;
  readonly bookletCode: string;
  readonly seed: number;
  readonly blueprintId: MockBlueprintId;
  readonly sourceMix: MockSourceMix;
  readonly focusSubjectId: ArshadSubjectId | 'all';
  readonly createdAt: string;
  readonly durationMinutes: number;
  readonly totalQuestions: number;
  readonly officialCount: number;
  readonly syntheticCount: number;
  readonly slices: readonly MockSubjectSlice[];
  readonly questions: readonly MockExamQuestion[];
}

export interface MockSourceSplitScore {
  readonly total: number;
  readonly correct: number;
  readonly wrong: number;
  readonly blank: number;
  readonly percent: number;
}

export interface MockSubjectScore {
  readonly subjectId: ArshadSubjectId;
  readonly from: number;
  readonly to: number;
  readonly total: number;
  readonly correct: number;
  readonly wrong: number;
  readonly blank: number;
  readonly percent: number;
}

export interface MockQuestionGradeItem {
  readonly question: MockExamQuestion;
  readonly selected: ArshadChoice | null;
  readonly status: 'correct' | 'wrong' | 'blank';
}

export interface MockExamGradeReport {
  readonly paperId: string;
  readonly bookletCode: string;
  readonly blueprintId: MockBlueprintId;
  readonly sourceMix: MockSourceMix;
  readonly focusSubjectId: ArshadSubjectId | 'all';
  readonly total: number;
  readonly answered: number;
  readonly correct: number;
  readonly wrong: number;
  readonly blank: number;
  readonly overallPercent: number;
  readonly officialStats: MockSourceSplitScore;
  readonly syntheticStats: MockSourceSplitScore;
  readonly subjects: readonly MockSubjectScore[];
  readonly subdisciplines: readonly ArshadSubdisciplineScore[];
  readonly items: readonly MockQuestionGradeItem[];
}

export interface MockHistoryRecord {
  readonly id: string;
  readonly bookletCode: string;
  readonly blueprintId: MockBlueprintId;
  readonly sourceMix: MockSourceMix;
  readonly focusSubjectId: ArshadSubjectId | 'all';
  readonly completedAt: string;
  readonly elapsedSeconds: number;
  readonly total: number;
  readonly officialCount: number;
  readonly syntheticCount: number;
  readonly correct: number;
  readonly wrong: number;
  readonly blank: number;
  readonly overallPercent: number;
  readonly officialPercent: number;
  readonly syntheticPercent: number;
  readonly subjectPercents: Readonly<Partial<Record<ArshadSubjectId, number>>>;
}

export interface UnifiedPoolStats {
  readonly totalPool: number;
  readonly officialTotal: number;
  readonly syntheticTotal: number;
  readonly patternCount: number;
  readonly syntheticPassageCount: number;
  readonly illustratedSyntheticCount: number;
  readonly translatedEnglishCount: number;
  readonly bySubject: Readonly<
    Record<ArshadSubjectId, { official: number; synthetic: number; total: number }>
  >;
}

const PDF_BY_YEAR = new Map<number, string>(
  ARSHAD_1264_EXAMS.map((exam) => [exam.year, exam.bookletPdfUrl])
);

let cachedUnifiedPool: readonly MockExamQuestion[] | null = null;
let cachedPoolStats: UnifiedPoolStats | null = null;

/**
 * Unifies all 1,560 official Sanjesh archive questions + 1,560 algorithmic Sanjesh-pattern
 * synthetic questions into a single 3,120-question pool.
 */
export function getUnifiedArshadPool(): readonly MockExamQuestion[] {
  if (!cachedUnifiedPool) {
    const official: MockExamQuestion[] = ARSHAD_1264_QUESTIONS.map((q) => ({
      id: q.id,
      examNumber: 0,
      subjectId: q.subjectId,
      source: 'official',
      originLabelFa: `سراسری رسمی ${q.year} · سؤال ${q.questionNumber}`,
      originLabelEn: `Official Sanjesh ${q.year} · Q${q.questionNumber}`,
      patternId: `official_${q.subjectId}_${q.lessonId}`,
      patternFa: q.techTopic || q.lessonTitleFa,
      patternEn: q.lessonTitleEn,
      promptFa: q.promptFa,
      promptEn: q.promptEn,
      english: q.english,
      englishPartLabel: q.englishPartLabel,
      englishDirectionsEn: q.englishDirectionsEn,
      englishStemEn: q.englishStemEn,
      translationFa: resolveOfficialEnglishTranslationFa(q),
      passageId: q.passageId,
      passageTitleFa: q.passageTitleFa,
      passageTitleEn: q.passageTitleEn,
      passageDirectionsEn: q.passageDirectionsEn,
      passageBodyEn: q.passageBodyEn,
      passageTranslationFa: resolveOfficialPassageTranslationFa(q),
      passageCrop: q.passageCrop,
      nativeDiagramId: q.nativeDiagramId,
      bookletPdfUrl: PDF_BY_YEAR.get(q.year),
      pdfPage: q.pdfPage,
      figureBand: q.figureBand,
      optionsFa: q.optionsFa,
      optionsEn: q.optionsEn,
      correctChoice: q.correctChoice,
      solutionFa: q.solutionFa,
      solutionEn: q.solutionEn,
      examTipFa: q.examTipFa,
      examTipEn: q.examTipEn,
      facultyId: q.facultyId,
      lessonId: q.lessonId,
      facultyNameFa: q.facultyNameFa,
      facultyNameEn: q.facultyNameEn,
      lessonTitleFa: q.lessonTitleFa,
      lessonTitleEn: q.lessonTitleEn,
    }));

    const synthetic: MockExamQuestion[] = getSyntheticArshadBank().map((q) => ({
      id: q.id,
      examNumber: 0,
      subjectId: q.subjectId,
      source: 'synthetic',
      originLabelFa: `تألیفی هم‌الگو · ${q.patternFa}`,
      originLabelEn: `Designer Pattern · ${q.patternEn}`,
      patternId: q.patternId,
      patternFa: q.patternFa,
      patternEn: q.patternEn,
      promptFa: q.promptFa,
      promptEn: q.promptEn,
      english: q.english,
      englishPartLabel: q.englishPartLabel,
      translationFa: q.translationFa,
      passageId: q.passageId,
      passageTitleFa: q.passageTitleFa,
      passageTitleEn: q.passageTitleEn,
      passageBodyEn: q.passageBodyEn,
      passageTranslationFa: q.passageTranslationFa,
      syntheticDiagram: q.syntheticDiagram,
      optionsFa: q.optionsFa,
      optionsEn: q.optionsEn,
      correctChoice: q.correctChoice,
      solutionFa: q.solutionFa,
      solutionEn: q.solutionEn,
      examTipFa: q.examTipFa,
      examTipEn: q.examTipEn,
      facultyId: q.facultyId,
      lessonId: q.lessonId,
      facultyNameFa: q.facultyNameFa,
      facultyNameEn: q.facultyNameEn,
      lessonTitleFa: q.lessonTitleFa,
      lessonTitleEn: q.lessonTitleEn,
    }));

    cachedUnifiedPool = [...official, ...synthetic];
  }
  return cachedUnifiedPool;
}

export function getUnifiedPoolStats(): UnifiedPoolStats {
  if (!cachedPoolStats) {
    const pool = getUnifiedArshadPool();
    const synStats = getSyntheticBankStats();
    const bySubject: Record<ArshadSubjectId, { official: number; synthetic: number; total: number }> = {
      english: { official: 0, synthetic: 0, total: 0 },
      math: { official: 0, synthetic: 0, total: 0 },
      solids: { official: 0, synthetic: 0, total: 0 },
      geotech: { official: 0, synthetic: 0, total: 0 },
      fluids: { official: 0, synthetic: 0, total: 0 },
      design: { official: 0, synthetic: 0, total: 0 },
    };
    let officialTotal = 0;
    let syntheticTotal = 0;
    let translatedEnglishCount = 0;
    for (const q of pool) {
      if (q.source === 'official') {
        officialTotal += 1;
        bySubject[q.subjectId].official += 1;
      } else {
        syntheticTotal += 1;
        bySubject[q.subjectId].synthetic += 1;
      }
      bySubject[q.subjectId].total += 1;
      if ((q.subjectId === 'english' || q.english) && q.translationFa && q.translationFa.trim().length > 0) {
        translatedEnglishCount += 1;
      }
    }
    cachedPoolStats = {
      totalPool: pool.length,
      officialTotal,
      syntheticTotal,
      patternCount: synStats.patternCount,
      syntheticPassageCount: synStats.passageCount,
      illustratedSyntheticCount: synStats.diagramCount,
      translatedEnglishCount,
      bySubject,
    };
  }
  return cachedPoolStats;
}

function shuffleInPlace<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Picks `count` questions from `candidates` while prioritizing unseen IDs and spreading picks
 * across distinct topic/pattern buckets so every mock exam covers the full syllabus breadth.
 */
function sampleDiverseQuestions(
  candidates: readonly MockExamQuestion[],
  count: number,
  rng: () => number,
  seenIds: ReadonlySet<string>,
  prioritizeUnseen: boolean
): MockExamQuestion[] {
  if (count <= 0 || candidates.length === 0) return [];

  const unseen = prioritizeUnseen
    ? candidates.filter((q) => !seenIds.has(q.id))
    : [...candidates];
  const seen = prioritizeUnseen
    ? candidates.filter((q) => seenIds.has(q.id))
    : [];

  const pickFromTier = (tier: readonly MockExamQuestion[], need: number): MockExamQuestion[] => {
    if (need <= 0 || tier.length === 0) return [];
    const byPattern = new Map<string, MockExamQuestion[]>();
    for (const q of tier) {
      const list = byPattern.get(q.patternId) ?? [];
      list.push(q);
      byPattern.set(q.patternId, list);
    }
    const keys = shuffleInPlace(Array.from(byPattern.keys()), rng);
    for (const k of keys) {
      shuffleInPlace(byPattern.get(k)!, rng);
    }

    const picked: MockExamQuestion[] = [];
    let progress = true;
    while (picked.length < need && progress) {
      progress = false;
      const roundKeys = shuffleInPlace([...keys], rng);
      for (const k of roundKeys) {
        if (picked.length >= need) break;
        const bucket = byPattern.get(k)!;
        if (bucket.length > 0) {
          picked.push(bucket.pop()!);
          progress = true;
        }
      }
    }
    return picked;
  };

  const firstPass = pickFromTier(unseen, count);
  if (firstPass.length >= count) return firstPass.slice(0, count);
  const secondPass = pickFromTier(seen, count - firstPass.length);
  return [...firstPass, ...secondPass];
}

/**
 * Passage-coherent sampler for English: guarantees cloze & reading passages stay intact
 * as consecutive question blocks rather than orphaned fragments!
 */
function sampleEnglishBucket(
  candidates: readonly MockExamQuestion[],
  count: number,
  rng: () => number,
  seenIds: ReadonlySet<string>,
  prioritizeUnseen: boolean
): MockExamQuestion[] {
  if (count <= 0 || candidates.length === 0) return [];

  const standalone: MockExamQuestion[] = [];
  const passageMap = new Map<string, MockExamQuestion[]>();

  for (const q of candidates) {
    if (q.passageId) {
      const list = passageMap.get(q.passageId) ?? [];
      list.push(q);
      passageMap.set(q.passageId, list);
    } else {
      standalone.push(q);
    }
  }

  // Only keep clean passages of size 3..6 so passage blocks remain coherent
  const passageGroups = Array.from(passageMap.values()).filter(
    (grp) => grp.length >= 3 && grp.length <= 6
  );

  // Target ~40% of English questions as intact passages when count >= 10
  const targetPassageQs = count >= 20 ? Math.min(10, Math.floor(count * 0.45)) : count >= 10 ? 5 : 0;
  const chosenPassages: MockExamQuestion[] = [];

  if (targetPassageQs > 0 && passageGroups.length > 0) {
    // Score each passage by how many unseen items it has
    const sortedGroups = [...passageGroups].sort((a, b) => {
      if (!prioritizeUnseen) return 0;
      const unseenA = a.filter((q) => !seenIds.has(q.id)).length;
      const unseenB = b.filter((q) => !seenIds.has(q.id)).length;
      return unseenB - unseenA;
    });

    // Partition into unseen-first and seen-second, shuffling within each tier
    const freshGroups = shuffleInPlace(
      sortedGroups.filter((g) => g.some((q) => !seenIds.has(q.id))),
      rng
    );
    const oldGroups = shuffleInPlace(
      sortedGroups.filter((g) => g.every((q) => seenIds.has(q.id))),
      rng
    );
    const ordered = prioritizeUnseen ? [...freshGroups, ...oldGroups] : shuffleInPlace(sortedGroups, rng);

    for (const grp of ordered) {
      if (chosenPassages.length + grp.length <= targetPassageQs + 1 && chosenPassages.length < targetPassageQs) {
        chosenPassages.push(...grp);
      }
    }
  }

  const standaloneNeed = Math.max(0, count - chosenPassages.length);
  const pickedStandalone = sampleDiverseQuestions(
    standalone,
    standaloneNeed,
    rng,
    seenIds,
    prioritizeUnseen
  );

  // If standalone didn't cover everything (rare), top up from remaining candidates
  const combined = [...pickedStandalone, ...chosenPassages];
  if (combined.length < count) {
    const usedIds = new Set(combined.map((q) => q.id));
    const remaining = candidates.filter((q) => !usedIds.has(q.id));
    combined.push(
      ...sampleDiverseQuestions(remaining, count - combined.length, rng, seenIds, prioritizeUnseen)
    );
  }

  return combined.slice(0, count);
}

export function createRandomSeed(): number {
  const now = Date.now() & 0x7fffffff;
  const rand = Math.floor(Math.random() * 0x7fffffff);
  return ((now ^ (rand * 2654435761)) >>> 0) || 1337;
}

function formatBookletCode(seed: number): string {
  const num = 100 + (seed % 900);
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const ch = letters[(seed >>> 8) % letters.length];
  return `SIM-${num}${ch}`;
}

/**
 * Generates a fresh randomized Sanjesh-blueprint Mock Konkoor exam paper combining
 * the 1,560 official archive questions and the 1,560 synthetic designer-pattern questions.
 */
export function generateMockExam(config: MockExamConfig): GeneratedMockPaper {
  const seed = config.seed ?? createRandomSeed();
  const rng = mulberry32(seed);
  const blueprint =
    MOCK_BLUEPRINTS.find((b) => b.id === config.blueprintId) ?? MOCK_BLUEPRINTS[0];
  const mixMeta =
    MOCK_SOURCE_MIXES.find((m) => m.id === config.sourceMix) ?? MOCK_SOURCE_MIXES[0];
  const prioritizeUnseen = config.prioritizeUnseen ?? true;
  const seenIds = config.seenIds ?? new Set<string>();

  // Filter out audit-disputed official print-error items so every mock exam is clean
  const cleanPool = getUnifiedArshadPool().filter(
    (q) => !ARSHAD_DISPUTED_QUESTION_IDS.has(q.id)
  );

  const activeSubjects: readonly ArshadSubjectId[] =
    config.blueprintId === 'subject_focus' && config.focusSubjectId
      ? [config.focusSubjectId]
      : ARSHAD_1264_SUBJECTS.map((s) => s.id);

  const assembled: MockExamQuestion[] = [];
  const slices: MockSubjectSlice[] = [];
  let officialCount = 0;
  let syntheticCount = 0;

  for (const subjectId of activeSubjects) {
    const quota = blueprint.quotas[subjectId];
    const synTarget =
      mixMeta.syntheticRatio === 1
        ? quota
        : mixMeta.syntheticRatio === 0
          ? 0
          : Math.round(quota * mixMeta.syntheticRatio);
    const offTarget = quota - synTarget;

    const officialCandidates = cleanPool.filter(
      (q) => q.subjectId === subjectId && q.source === 'official'
    );
    const syntheticCandidates = cleanPool.filter(
      (q) => q.subjectId === subjectId && q.source === 'synthetic'
    );

    const pickedOfficial =
      subjectId === 'english'
        ? sampleEnglishBucket(officialCandidates, offTarget, rng, seenIds, prioritizeUnseen)
        : sampleDiverseQuestions(officialCandidates, offTarget, rng, seenIds, prioritizeUnseen);

    const pickedSynthetic =
      subjectId === 'english'
        ? sampleEnglishBucket(syntheticCandidates, synTarget, rng, seenIds, prioritizeUnseen)
        : sampleDiverseQuestions(syntheticCandidates, synTarget, rng, seenIds, prioritizeUnseen);

    let subjectPicked: MockExamQuestion[];
    if (subjectId === 'english') {
      // Keep passage blocks intact at the end of English, shuffle standalone Vocab/Grammar together!
      const standaloneItems = shuffleInPlace(
        [...pickedOfficial, ...pickedSynthetic].filter((q) => !q.passageId),
        rng
      );
      const passageGroups = new Map<string, MockExamQuestion[]>();
      for (const q of [...pickedOfficial, ...pickedSynthetic]) {
        if (!q.passageId) continue;
        const list = passageGroups.get(q.passageId) ?? [];
        list.push(q);
        passageGroups.set(q.passageId, list);
      }
      const orderedPassages = shuffleInPlace(Array.from(passageGroups.values()), rng).flat();
      subjectPicked = [...standaloneItems, ...orderedPassages];
    } else {
      // Interleave official & synthetic randomly so source is truly blind during the exam!
      subjectPicked = shuffleInPlace([...pickedOfficial, ...pickedSynthetic], rng);
    }

    const from = assembled.length + 1;
    for (const q of subjectPicked) {
      if (q.source === 'official') officialCount += 1;
      else syntheticCount += 1;
      assembled.push({
        ...q,
        examNumber: assembled.length + 1,
      });
    }
    const to = assembled.length;
    slices.push({ subjectId, from, to, count: to - from + 1 });
  }

  const totalQuestions = assembled.length;
  const durationMinutes =
    config.blueprintId === 'subject_focus'
      ? Math.max(20, totalQuestions * 2)
      : blueprint.durationMinutes;

  const bookletCode = formatBookletCode(seed);
  return {
    id: `mock-${seed}-${Date.now()}`,
    bookletCode,
    seed,
    blueprintId: config.blueprintId,
    sourceMix: config.sourceMix,
    focusSubjectId:
      config.blueprintId === 'subject_focus' && config.focusSubjectId
        ? config.focusSubjectId
        : 'all',
    createdAt: new Date().toISOString(),
    durationMinutes,
    totalQuestions,
    officialCount,
    syntheticCount,
    slices,
    questions: assembled,
  };
}

/**
 * Grades a completed randomized Mock Konkoor paper using official Sanjesh 3:1 negative marking,
 * 7-track M.Sc. Civil Engineering weighted scores, and Official vs Synthetic accuracy breakdown.
 */
export function gradeMockExam(
  paper: GeneratedMockPaper,
  answers: Readonly<Record<string, ArshadChoice | undefined>>
): MockExamGradeReport {
  let totalCorrect = 0;
  let totalWrong = 0;
  let totalBlank = 0;

  let offTotal = 0;
  let offCorrect = 0;
  let offWrong = 0;
  let offBlank = 0;

  let synTotal = 0;
  let synCorrect = 0;
  let synWrong = 0;
  let synBlank = 0;

  const subBuckets = new Map<
    ArshadSubjectId,
    { total: number; correct: number; wrong: number; blank: number }
  >();
  const items: MockQuestionGradeItem[] = [];

  for (const q of paper.questions) {
    const selected = answers[q.id] ?? null;
    const bucket = subBuckets.get(q.subjectId) ?? { total: 0, correct: 0, wrong: 0, blank: 0 };
    bucket.total += 1;
    if (q.source === 'official') offTotal += 1;
    else synTotal += 1;

    let status: 'correct' | 'wrong' | 'blank';
    if (selected === null) {
      status = 'blank';
      totalBlank += 1;
      bucket.blank += 1;
      if (q.source === 'official') offBlank += 1;
      else synBlank += 1;
    } else if (selected === q.correctChoice) {
      status = 'correct';
      totalCorrect += 1;
      bucket.correct += 1;
      if (q.source === 'official') offCorrect += 1;
      else synCorrect += 1;
    } else {
      status = 'wrong';
      totalWrong += 1;
      bucket.wrong += 1;
      if (q.source === 'official') offWrong += 1;
      else synWrong += 1;
    }

    subBuckets.set(q.subjectId, bucket);
    items.push({ question: q, selected, status });
  }

  const subjects: MockSubjectScore[] = [];
  const percentBySubject = new Map<ArshadSubjectId, number>();

  for (const slice of paper.slices) {
    const b = subBuckets.get(slice.subjectId);
    if (!b || b.total === 0) continue;
    const pct = computeSanjeshPercent(b.correct, b.wrong, b.total);
    percentBySubject.set(slice.subjectId, pct);
    subjects.push({
      subjectId: slice.subjectId,
      from: slice.from,
      to: slice.to,
      total: b.total,
      correct: b.correct,
      wrong: b.wrong,
      blank: b.blank,
      percent: pct,
    });
  }

  const subdisciplines: ArshadSubdisciplineScore[] = ARSHAD_1264_SUBDISCIPLINES.map((sub) => {
    let weightedSum = 0;
    let totalWeight = 0;
    for (const [subjectKey, weight] of Object.entries(sub.weights) as [ArshadSubjectId, number][]) {
      if (weight <= 0 || !percentBySubject.has(subjectKey)) continue;
      weightedSum += (percentBySubject.get(subjectKey) ?? 0) * weight;
      totalWeight += weight;
    }
    return {
      id: sub.id,
      titleFa: sub.titleFa,
      titleEn: sub.titleEn,
      weightedPercent: totalWeight > 0 ? round2(weightedSum / totalWeight) : 0,
      totalWeight,
    };
  });

  return {
    paperId: paper.id,
    bookletCode: paper.bookletCode,
    blueprintId: paper.blueprintId,
    sourceMix: paper.sourceMix,
    focusSubjectId: paper.focusSubjectId,
    total: paper.totalQuestions,
    answered: totalCorrect + totalWrong,
    correct: totalCorrect,
    wrong: totalWrong,
    blank: totalBlank,
    overallPercent: computeSanjeshPercent(totalCorrect, totalWrong, paper.totalQuestions),
    officialStats: {
      total: offTotal,
      correct: offCorrect,
      wrong: offWrong,
      blank: offBlank,
      percent: computeSanjeshPercent(offCorrect, offWrong, offTotal),
    },
    syntheticStats: {
      total: synTotal,
      correct: synCorrect,
      wrong: synWrong,
      blank: synBlank,
      percent: computeSanjeshPercent(synCorrect, synWrong, synTotal),
    },
    subjects,
    subdisciplines,
    items,
  };
}

export const MOCK_HISTORY_KEY = 'omran_arshad_mock_sim_history_v1';
export const MOCK_SEEN_IDS_KEY = 'omran_arshad_mock_sim_seen_v1';

export function readMockHistory(owner?: string | null): MockHistoryRecord[] {
  try {
    const raw = getSafe(journeyKey(MOCK_HISTORY_KEY, owner));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MockHistoryRecord[]) : [];
  } catch {
    return [];
  }
}

export function appendMockHistory(
  record: MockHistoryRecord,
  owner?: string | null
): MockHistoryRecord[] {
  const existing = readMockHistory(owner);
  if (existing.some((r) => r.id === record.id)) return existing;
  const next = [record, ...existing].slice(0, 60);
  saveValidatedJson(journeyKey(MOCK_HISTORY_KEY, owner), next);
  return next;
}

export function readSeenMockIds(owner?: string | null): Set<string> {
  try {
    const raw = getSafe(journeyKey(MOCK_SEEN_IDS_KEY, owner));
    if (!raw) return new Set<string>();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set<string>();
    return new Set(parsed.filter((v): v is string => typeof v === 'string'));
  } catch {
    return new Set<string>();
  }
}

export function recordSeenMockIds(
  ids: readonly string[],
  owner?: string | null
): Set<string> {
  const set = readSeenMockIds(owner);
  for (const id of ids) set.add(id);
  const arr = Array.from(set).slice(-3200);
  saveValidatedJson(journeyKey(MOCK_SEEN_IDS_KEY, owner), arr);
  return new Set(arr);
}

export function clearSeenMockIds(owner?: string | null): void {
  saveValidatedJson(journeyKey(MOCK_SEEN_IDS_KEY, owner), []);
}
