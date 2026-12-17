/**
 * Faculty 13 (ENG-000): General & Civil Engineering English
 * Canonical TypeScript Data Models & State Contracts (Phase 2 -> Phase 3)
 *
 * Focus: English ONLY (General English Pre-A1..C2 + Civil Engineering ESP + M.Sc. 1264).
 */

import {
  CEFR_ORDER,
  type CefrLevel,
  type CivilDomainId,
  type EnglishSkillKind,
  type EnglishTrackId,
} from '../../../contracts/english_msc';

export {
  CEFR_ORDER,
  type CefrLevel,
  type CivilDomainId,
  type EnglishSkillKind,
  type EnglishTrackId,
};

export type BibliographyTier = 'Core' | 'Supplementary' | 'Reference Library';

export type BibliographyCategory =
  | 'grammar'
  | 'vocabulary'
  | 'pronunciation'
  | 'integrated_course'
  | 'engineering_esp'
  | 'technical_writing'
  | 'civil_conceptual'
  | 'organization'
  | 'online_portal';

export type ResourceAccessType =
  | 'Commercial Print/eBook'
  | 'Free Web (Copyrighted)'
  | 'Freemium'
  | 'Open License (CC BY-NC-SA 4.0)'
  | 'Official Organization Portal';

export interface EnglishBibliographyEntry {
  id: string;
  tier: BibliographyTier;
  category: BibliographyCategory;
  title: string;
  authorsOrOrg: string;
  edition?: string;
  publisher?: string;
  isbn13?: string;
  cefrRange: string;
  accessType: ResourceAccessType;
  officialUrl?: string;
  noteFa: string;
  noteEn: string;
  copyrightNoteFa: string;
  copyrightNoteEn: string;
  verifiedCorrectionNoteFa?: string;
}

/* ========================================================================= */
/* 1. SKILL TREE & LEARNING PATH                                             */
/* ========================================================================= */

export interface EnglishSkillNode {
  id: string;
  code: string;
  track: EnglishTrackId;
  cefrLevel: CefrLevel;
  skillFocus: EnglishSkillKind;
  civilDomain?: CivilDomainId;
  titleEn: string;
  titleFa: string;
  summaryFa: string;
  summaryEn: string;
  prereqNodeIds: string[];
  lessonIds: string[];
  targetPhase: number;
  status: 'active' | 'scheduled';
  estimatedMinutes: number;
  crossFacultyId?: string;
}

/* ========================================================================= */
/* 2. INTERACTIVE EXERCISES (ALL 16 PEDAGOGICAL TYPES)                       */
/* ========================================================================= */

export type EnglishExerciseType =
  | 'mcq'
  | 'fill_blank'
  | 'match_pairs'
  | 'sentence_order'
  | 'error_detection'
  | 'listening_mcq'
  | 'pronunciation_check'
  | 'sentence_build'
  | 'translation_bi'
  | 'reading_comp'
  | 'summary_write'
  | 'short_answer'
  | 'dialogue_complete'
  | 'esp_vocab'
  | 'tech_paragraph'
  | 'diagram_interpret';

export interface EnglishExerciseBase {
  id: string;
  lessonId: string;
  type: EnglishExerciseType;
  cefrLevel: CefrLevel;
  skill: EnglishSkillKind;
  civilDomain?: CivilDomainId;
  difficulty: 1 | 2 | 3;
  xpReward: number;
  promptEn: string;
  promptFa?: string;
  explanationFa: string;
  explanationEn: string;
  relatedTermIds?: string[];
}

export interface McqExercise extends EnglishExerciseBase {
  type:
    | 'mcq'
    | 'listening_mcq'
    | 'pronunciation_check'
    | 'reading_comp'
    | 'dialogue_complete'
    | 'esp_vocab'
    | 'tech_paragraph'
    | 'diagram_interpret';
  passageEn?: string;
  audioScriptEn?: string;
  options: string[];
  correctIndex: number;
}

export interface FillBlankExercise extends EnglishExerciseBase {
  type: 'fill_blank';
  sentenceWithBlankEn: string;
  acceptedAnswers: string[];
  wordBank?: string[];
}

export interface MatchPairsExercise extends EnglishExerciseBase {
  type: 'match_pairs';
  pairs: { left: string; right: string }[];
}

export interface SentenceOrderExercise extends EnglishExerciseBase {
  type: 'sentence_order';
  tokens: string[];
  correctSentence: string;
}

export interface ErrorDetectionExercise extends EnglishExerciseBase {
  type: 'error_detection';
  segments: string[];
  errorSegmentIndex: number;
  correctedSegment: string;
}

export interface OpenResponseExercise extends EnglishExerciseBase {
  type: 'sentence_build' | 'translation_bi' | 'summary_write' | 'short_answer';
  sourceText?: string;
  requiredKeywords: string[];
  modelAnswerEn: string;
  modelAnswerFa?: string;
}

export type EnglishExercise =
  | McqExercise
  | FillBlankExercise
  | MatchPairsExercise
  | SentenceOrderExercise
  | ErrorDetectionExercise
  | OpenResponseExercise;

/* ========================================================================= */
/* 3. LESSON CONTRACT (11 MANDATORY COMPONENTS)                              */
/* ========================================================================= */

export interface EnglishLessonExample {
  en: string;
  fa: string;
  noteFa?: string;
  highlightTerm?: string;
}

export interface EnglishLessonStep {
  titleEn: string;
  titleFa: string;
  bodyFa: string;
  bodyEn: string;
  formulaLatex?: string;
  tipFa?: string;
}

export interface EnglishLesson {
  id: string;
  code: string;
  skillNodeId: string;
  track: EnglishTrackId;
  cefrLevel: CefrLevel;
  skillFocus: EnglishSkillKind;
  civilDomain?: CivilDomainId;
  titleEn: string;
  titleFa: string;
  objectivesFa: string[];
  objectivesEn: string[];
  prereqLessonIds: string[];
  steps: EnglishLessonStep[];
  examples: EnglishLessonExample[];
  keyTermIds: string[];
  exercises: EnglishExercise[];
  endQuiz: McqExercise[];
  bibliographyIds: string[];
  crossFacultyLinks?: { facultyId: string; lessonId?: string; labelFa: string; labelEn: string }[];
  estimatedMinutes: number;
}

/* ========================================================================= */
/* 4. CIVIL ENGINEERING ESP GLOSSARY                                         */
/* ========================================================================= */

export interface CivilEnglishTerm {
  id: string;
  term: string;
  ipaUk: string;
  ipaUs: string;
  partOfSpeech: 'noun' | 'verb' | 'adjective' | 'phrase' | 'abbreviation';
  persianEquivalent: string;
  simpleDefEn: string;
  technicalDefEn: string;
  simpleExplFa: string;
  exampleEn: string;
  exampleFa: string;
  collocations: string[];
  synonyms: string[];
  relatedTerms: string[];
  confusableWith?: {
    term: string;
    differenceFa: string;
    differenceEn: string;
  }[];
  civilDomain: CivilDomainId;
  topicTag: string;
  formulaLatex?: string;
  sourceBibId: string;
  cefrLevel: CefrLevel;
  difficulty: 1 | 2 | 3;
  crossFacultyId?: string;
}

/* ========================================================================= */
/* 5. SPACED REPETITION (SM-2) & FLASHCARDS                                  */
/* ========================================================================= */

export type SrsRating = 0 | 1 | 2 | 3 | 4 | 5; // 0-2 lapse/again, 3 hard, 4 good, 5 easy

export interface SrsCardState {
  cardId: string;
  termOrPrompt: string;
  answer: string;
  sourceKind: 'glossary' | 'lesson' | 'mistake';
  easeFactor: number; // default 2.5, min 1.3
  intervalDays: number;
  repetitions: number;
  lapses: number;
  dueAt: string; // ISO date string
  lastReviewedAt?: string;
}

/* ========================================================================= */
/* 6. PLACEMENT TEST & M.SC. 1264 EXAM                                       */
/* ========================================================================= */

export interface PlacementQuestion {
  id: string;
  targetLevel: CefrLevel;
  section: 'grammar' | 'vocabulary' | 'reading' | 'esp_civil';
  weight: number;
  promptEn: string;
  passageEn?: string;
  options: string[];
  correctIndex: number;
  explanationFa: string;
  explanationEn: string;
}

export interface PlacementResult {
  completedAt: string;
  overallLevel: CefrLevel;
  espReadiness: 'foundation' | 'ready_for_esp' | 'advanced_esp';
  score: number;
  total: number;
  weightedPercent: number;
  sectionScores: Record<'grammar' | 'vocabulary' | 'reading' | 'esp_civil', { correct: number; total: number }>;
  recommendedNodeId: string;
  recommendedSummaryFa: string;
  recommendedSummaryEn: string;
  answers: Record<string, number>;
}

/* ========================================================================= */
/* 7. LEARNER STATE, REAL XP, STREAK, QUESTS & MISTAKE NOTEBOOK              */
/* ========================================================================= */

export interface SkillPerformanceMetric {
  correct: number;
  total: number;
  studyMinutes: number;
}

export interface MistakeEntry {
  id: string;
  exerciseId: string;
  lessonId: string;
  promptEn: string;
  userAnswer: string;
  correctAnswer: string;
  explanationFa: string;
  skill: EnglishSkillKind;
  wrongCount: number;
  lastWrongAt: string;
  resolved: boolean;
}

export interface DailyQuestProgress {
  id: string;
  titleFa: string;
  titleEn: string;
  target: number;
  current: number;
  xpBonus: number;
  completed: boolean;
}

export interface AchievementBadge {
  id: string;
  titleFa: string;
  titleEn: string;
  descriptionFa: string;
  descriptionEn: string;
  unlockedAt?: string;
}

export interface EnglishExamAttempt {
  id: string;
  examId: string;
  titleFa: string;
  dateIso: string;
  correct: number;
  total: number;
  percent: number;
  durationSeconds: number;
  origin: 'original_exam_style';
}

export interface EnglishLearnerState {
  schemaVersion: 1;
  placementResult?: PlacementResult;
  completedLessonIds: string[];
  completedNodeIds: string[];
  xpTotal: number;
  dailyGoalXp: number;
  dailyXpLog: Record<string, number>; // YYYY-MM-DD -> XP earned via real activities
  dailyMinutesLog: Record<string, number>; // YYYY-MM-DD -> real study minutes
  currentStreak: number;
  longestStreak: number;
  lastActiveDate?: string; // YYYY-MM-DD
  skillStats: Record<EnglishSkillKind, SkillPerformanceMetric>;
  favoriteTermIds: string[];
  srsCards: Record<string, SrsCardState>;
  mistakeNotebook: MistakeEntry[];
  examAttempts: EnglishExamAttempt[];
  unlockedAchievementIds: string[];
  accentPreference: 'en-US' | 'en-GB';
  speechRate: 0.75 | 1 | 1.15;
}
