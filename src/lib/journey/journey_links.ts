import type {
  MemoryDomain,
  PersistedProgress as ReversePersistedProgress,
  SubjectId as ReverseSubjectId,
  ViewTab as ReverseViewTab,
} from '../../contracts/konkoor_reverse';
import type { ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import type { MistakeCategoryOrUnknown } from '../../data/journey/journey_mastery_catalog';
import { KONKOOR_FORMULAS } from '../../data/konkoor_reverse/formulas';
import { QUESTION_BANK } from '../../data/konkoor_reverse/question_bank';
import { getMissedQuestionIds } from '../konkoor_reverse/adaptive_engine';
import { computeFormulaStats } from '../konkoor_reverse/formula_engine';
import type { Progress } from './progress_state';
import type { MasteryNotebookStore } from './study_records';

export type ReverseHubTab = Exclude<ReverseViewTab, 'archive'>;

export interface ReverseDeepLink {
  tab: ReverseHubTab;
  subject?: ReverseSubjectId;
  gameDomain?: MemoryDomain;
}

export interface SubjectReverseLinks {
  arshadSubject: ArshadSubjectId;
  patternsLink: ReverseDeepLink;
  gamesLink: ReverseDeepLink;
  formulasLink: ReverseDeepLink;
  gamesLabelFa: string;
  gamesLabelEn: string;
}

const SUBJECT_REVERSE_MAP: Record<ArshadSubjectId, SubjectReverseLinks> = {
  math: {
    arshadSubject: 'math',
    patternsLink: { tab: 'patterns', subject: 'math' },
    gamesLink: { tab: 'games', gameDomain: 'math' },
    formulasLink: { tab: 'formulas' },
    gamesLabelFa: 'بازی بی‌قلم ریاضیات',
    gamesLabelEn: 'Zero-paper math games',
  },
  english: {
    arshadSubject: 'english',
    patternsLink: { tab: 'games', gameDomain: 'english' },
    gamesLink: { tab: 'games', gameDomain: 'english' },
    formulasLink: { tab: 'games', gameDomain: 'english' },
    gamesLabelFa: 'بازی واژگان و گرامر',
    gamesLabelEn: 'English & grammar games',
  },
  solids: {
    arshadSubject: 'solids',
    patternsLink: { tab: 'patterns', subject: 'solids' },
    gamesLink: { tab: 'games', gameDomain: 'formulas' },
    formulasLink: { tab: 'formulas' },
    gamesLabelFa: 'بازی فرمول‌های سازه و مقاومت',
    gamesLabelEn: 'Solids & structures formula games',
  },
  fluids: {
    arshadSubject: 'fluids',
    patternsLink: { tab: 'patterns', subject: 'fluids' },
    gamesLink: { tab: 'games', gameDomain: 'mental' },
    formulasLink: { tab: 'formulas' },
    gamesLabelFa: 'محاسبهٔ ذهنی و سیالات',
    gamesLabelEn: 'Mental math & fluids games',
  },
  geotech: {
    arshadSubject: 'geotech',
    patternsLink: { tab: 'patterns', subject: 'geotech' },
    gamesLink: { tab: 'games', gameDomain: 'concepts' },
    formulasLink: { tab: 'formulas' },
    gamesLabelFa: 'بازی مفاهیم و آزمایش خاک',
    gamesLabelEn: 'Geotech concepts & lab games',
  },
  design: {
    arshadSubject: 'design',
    patternsLink: { tab: 'patterns', subject: 'design' },
    gamesLink: { tab: 'games', gameDomain: 'concepts' },
    formulasLink: { tab: 'formulas' },
    gamesLabelFa: 'آیین‌نامهٔ بتن، فولاد و راه',
    gamesLabelEn: 'Design code memory games',
  },
};

export function mapArshadSubjectToReverse(subject: ArshadSubjectId): SubjectReverseLinks {
  return SUBJECT_REVERSE_MAP[subject] ?? SUBJECT_REVERSE_MAP.math;
}

export interface MistakeReverseRemedy {
  target: ReverseDeepLink;
  labelFa: string;
  labelEn: string;
}

const MISTAKE_REVERSE_MAP: Record<MistakeCategoryOrUnknown, MistakeReverseRemedy> = {
  formula_selection: {
    target: { tab: 'formulas' },
    labelFa: 'مرور لایتنر فرمول‌ها',
    labelEn: 'Leitner formula review',
  },
  unit: {
    target: { tab: 'shortcuts' },
    labelFa: 'تمرین تبدیل واحدها',
    labelEn: 'Unit conversion shortcuts',
  },
  calculation: {
    target: { tab: 'games', gameDomain: 'mental' },
    labelFa: 'تمرین محاسبهٔ ذهنی',
    labelEn: 'Mental calculation drills',
  },
  sign: {
    target: { tab: 'shortcuts' },
    labelFa: 'تله‌های علامت و میان‌بُر',
    labelEn: 'Sign traps & shortcuts',
  },
  conceptual: {
    target: { tab: 'games', gameDomain: 'concepts' },
    labelFa: 'بازی مفاهیم و تکراری‌ها',
    labelEn: 'Concepts & code games',
  },
  prerequisite: {
    target: { tab: 'patterns' },
    labelFa: 'الگوهای پرتکرار کنکور',
    labelEn: 'High-yield exam patterns',
  },
  time: {
    target: { tab: 'games', gameDomain: 'shortcuts' },
    labelFa: 'بازی میان‌بُرهای ۲ثانیه‌ای',
    labelEn: '2-second shortcut games',
  },
  unknown: {
    target: { tab: 'weakness' },
    labelFa: 'تحلیل عملکرد مهندسی معکوس',
    labelEn: 'Reverse weakness report',
  },
};

export function mapMistakeCategoryToReverse(
  category: MistakeCategoryOrUnknown
): MistakeReverseRemedy {
  return MISTAKE_REVERSE_MAP[category] ?? MISTAKE_REVERSE_MAP.unknown;
}

const SKILL_TO_ARSHAD_SUBJECT: Record<string, ArshadSubjectId> = {
  skill_statics_equilibrium: 'solids',
  skill_stress_units: 'solids',
  skill_bending_deflection: 'solids',
  skill_geotech_effective_stress: 'geotech',
  units: 'math',
  math: 'math',
  konkoor: 'math',
  english: 'english',
  statics: 'solids',
  mechanics: 'solids',
  solids: 'solids',
  soil: 'geotech',
  geotech: 'geotech',
  fluids: 'fluids',
  structures: 'design',
  design: 'design',
  concrete: 'design',
  steel: 'design',
};

export function mapSkillIdToArshadSubject(skillId: string): ArshadSubjectId {
  return SKILL_TO_ARSHAD_SUBJECT[skillId] ?? 'math';
}

export interface PracticePulseInput {
  dueCount: number;
  mistakesCount: number;
  masteredCount: number;
  totalCards: number;
}

export interface PlannedFocusHint {
  subjectId: ArshadSubjectId;
  titleFa: string;
  titleEn: string;
  minutes: number;
}

export interface JourneyCrossPulse {
  dueFormulasCount: number;
  masteredFormulasCount: number;
  totalFormulasCount: number;
  reverseMissedCount: number;
  totalXp: number;
  memoryArcadeXp: number;
  memoryGamesCompleted: number;
  memoryMasteredCards: number;
  openMistakesCount: number;
  quickPracticeDue: number;
  quickPracticeMistakes: number;
  quickPracticeMastered: number;
  topPlannedSubject: PlannedFocusHint | null;
  recommendedReverseLink: ReverseDeepLink;
}

export function buildJourneyCrossPulse(input: {
  masteryStore: MasteryNotebookStore;
  reverseProgress: ReversePersistedProgress;
  journey: Pick<Progress, 'xp' | 'study'>;
  practice: PracticePulseInput;
  topPlannedSubject?: PlannedFocusHint | null;
}): JourneyCrossPulse {
  const { masteryStore, reverseProgress, practice, topPlannedSubject = null } = input;
  const formulaStats = computeFormulaStats(
    KONKOOR_FORMULAS,
    reverseProgress.formulaProgress ?? {}
  );
  const missedSet = new Set(getMissedQuestionIds(reverseProgress.attempts ?? []));
  const reverseMissedCount = QUESTION_BANK.filter((q) => missedSet.has(q.id)).length;
  const arcade = reverseProgress.memoryArcade;
  const syncedXp = Object.values(input.journey.study?.arcadeXp ?? {}).reduce((sum, xp) => sum + xp, 0);
  // Guest or legacy saves can predate the first account sync.
  const memoryArcadeXp = Math.max(syncedXp, arcade?.xp ?? 0);
  const memoryMasteredCards = arcade
    ? Object.values(arcade.itemMastery ?? {}).filter((m) => m.level >= 3).length
    : 0;
  const openMistakesCount = masteryStore.mistakes.filter((m) => !m.resolved).length;

  let recommendedReverseLink: ReverseDeepLink;
  if (formulaStats.dueCount > 0) {
    recommendedReverseLink = { tab: 'formulas' };
  } else if (reverseMissedCount > 0) {
    recommendedReverseLink = { tab: 'weakness' };
  } else if (topPlannedSubject) {
    recommendedReverseLink = mapArshadSubjectToReverse(topPlannedSubject.subjectId).gamesLink;
  } else {
    recommendedReverseLink = { tab: 'games', gameDomain: 'english' };
  }

  return {
    dueFormulasCount: formulaStats.dueCount,
    masteredFormulasCount: formulaStats.masteredCount,
    totalFormulasCount: KONKOOR_FORMULAS.length,
    reverseMissedCount,
    totalXp: input.journey.xp + memoryArcadeXp,
    memoryArcadeXp,
    memoryGamesCompleted: arcade?.gamesCompleted ?? 0,
    memoryMasteredCards,
    openMistakesCount,
    quickPracticeDue: practice.dueCount,
    quickPracticeMistakes: practice.mistakesCount,
    quickPracticeMastered: practice.masteredCount,
    topPlannedSubject,
    recommendedReverseLink,
  };
}
