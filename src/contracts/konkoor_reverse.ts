export type SubjectId =
  | 'english'
  | 'math'
  | 'solids'
  | 'geotech'
  | 'fluids'
  | 'design';

export type ViewTab = 'overview' | 'patterns' | 'formulas' | 'games' | 'shortcuts' | 'repeats' | 'quiz' | 'weakness' | 'archive';

export type QuizMode = 'adaptive' | 'sprint' | 'simulator' | 'custom';

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  subtitle: string;
  color: string;
  softBg: string;
  border: string;
  qCount1404_1405: number;
  qRange1404_1405: [number, number];
  qCount1402_1403: number;
  qCount1394_1401: number;
  recommendedMinutes110Q: number;
}

export interface ExamRegime {
  id: string;
  yearsLabel: string;
  totalQuestions: number;
  durationMinutes: number;
  minutesPerQuestion: number;
  notes: string;
  counts: Record<SubjectId, number>;
}

export interface ArchiveBooklet {
  year: number;
  dateLabel: string;
  controlCode: string;
  totalQuestions: number;
  durationMinutes: number;
  pages: number;
  bookletFile: string;
  keyFile: string;
  keyCoverage: string;
  keyComplete: boolean;
}

export interface OfficialKeyRecord {
  year: number;
  controlCode: string;
  totalQuestions: number;
  ranges: Record<SubjectId, [number, number]>;
  answers: number[]; // 1-based answer choices (1, 2, 3, or 4)
}

export interface TopicPattern {
  id: string;
  subject: SubjectId;
  subtopic: string;
  title: string;
  frequency8Y: number; // Out of 8 analyzed recent booklets (1398-1405)
  yearlyPresence: Record<number, 0 | 1 | 2>; // 0=absent, 1=single, 2=multiple
  difficulty: 'easy' | 'medium' | 'hard';
  avgSeconds: number;
  roiScore: number; // 0-100 calculated return on study time
  coreFormula: string;
  designerAlgorithm: string;
  classicTrap: string;
  quickTrick: string;
  simpleStory: string;
  symbolGuide: Array<{symbol: string; meaning: string}>;
  zeroToSolve: string[];
}

export interface DesignerMutationTemplate {
  id: string;
  subject: SubjectId;
  title: string;
  invariantCore: string;
  mutationAxis: string;
  examples: Array<{
    year: number;
    questionNumber: number;
    twist: string;
  }>;
  goldenRule: string;
}

export type DiagramId =
  | 'consolidation-drainage'
  | 'capillary-sand-1404'
  | 'open-channel-bump'
  | 'slope-retaining-1404'
  | 'horizontal-curve-1405'
  | 'torsion-composite-1405'
  | 'buoyancy-three-liquids'
  | 'retaining-wall-active'
  | 'mohr-plane-stress'
  | 'column-interaction-1404'
  | 'beam-shear-1404'
  | 'frame-sidesway-1405'
  | 'window-optimization-1405'
  | 'jet-plate-1405'
  | 'vertical-curve-1404'
  | 'mass-haul-1404';

export interface QuizQuestion {
  id: string;
  year: number;
  controlCode: string;
  questionNumber: number;
  subject: SubjectId;
  subtopicId: string;
  subtopicLabel: string;
  prompt: string;
  promptLtr?: boolean;
  contextPassage?: string;
  options: [string, string, string, string];
  optionsLtr?: boolean;
  correctOption: 1 | 2 | 3 | 4;
  difficulty: 'easy' | 'medium' | 'hard';
  targetSeconds: number;
  isHighYield: boolean;
  trapWarning: string;
  quickSolve: string;
  eli5Hint: string;
  stepByStep: string[];
  diagramId?: DiagramId;
}

export interface AttemptRecord {
  questionId: string;
  subject: SubjectId;
  subtopicId: string;
  selectedOption: 1 | 2 | 3 | 4 | null; // null = skipped
  isCorrect: boolean;
  timeSpentSeconds: number;
  timestamp: number;
  mode: QuizMode;
}

export interface PersistedProgress {
  attempts: AttemptRecord[];
  bookmarkedIds: string[];
  targetExamDate: string; // YYYY-MM-DD or empty when unset
  dailyStudyMinutes?: 15 | 30 | 60;
  masteredShortcutIds?: string[];
  formulaProgress?: Record<string, FormulaMemoryState>;
  memoryArcade?: MemoryArcadeProgress;
}

export type ShortcutCategory = SubjectId | 'general';

export type ShortcutKind = 'trick' | 'formula' | 'trap' | 'conversion';

export interface ShortcutItem {
  id: string;
  category: ShortcutCategory;
  kind: ShortcutKind;
  title: string;
  formula?: string;
  summary: string;
  example?: string;
  whenToUse: string;
  timeSavedSeconds: number;
  frequencyTag: 'her-sal' | 'por-tekrar' | 'zaman-saz';
  subtopicId?: string;
  keywords: string[];
}

export interface OptionDistribution {
  counts: [number, number, number, number];
  percentages: [number, number, number, number];
  total: number;
  maxStreak: {
    option: number;
    length: number;
    startQuestion: number;
    endQuestion: number;
    year: number;
  } | null;
}

export interface ScoreSummary {
  total: number;
  correct: number;
  wrong: number;
  skipped: number;
  accuracyPercent: number;
  konkoorPercent: number; // ((3C - W) / (3N)) * 100
  avgSeconds: number;
}

export type RepeatMatchType = 'exact' | 'near-exact' | 'template';

export interface RepeatedOccurrence {
  year: number;
  questionNumber: number;
  excerpt: string;
  excerptLtr?: boolean;
  note?: string;
  verifiedAnswer?: string;
  officialOption?: 1 | 2 | 3 | 4;
}

export interface RepeatedQuestionGroup {
  id: string;
  subject: SubjectId;
  matchType: RepeatMatchType;
  title: string;
  shortComparison: string;
  occurrences: RepeatedOccurrence[];
  takeaway: string;
  formula?: string;
  sameQuestionNumber?: boolean;
  subtopicId?: string;
}

export type FormulaImportance = 'critical' | 'high' | 'medium';

export type FormulaRating = 'again' | 'hard' | 'good' | 'easy';

export interface FormulaParameter {
  symbol: string; // KaTeX expression, e.g. "\\sigma'_v"
  name: string; // Short Persian name
  unit?: string; // Optional unit, e.g. "kPa"
  plainMeaning: string; // Dead-simple explanation in Persian
}

export interface FormulaItem {
  id: string;
  subject: Exclude<SubjectId, 'english'>;
  category: string; // e.g. "تحکیم و نشست", "قوس افقی"
  title: string;
  importance: FormulaImportance;
  latex: string; // Display KaTeX formula
  seenYears: number[]; // Actual years observed in 1394-1405 booklets
  eli5: string; // Simple analogy / intuition
  parameters: FormulaParameter[];
  memoryHook: string; // Memorable exam-room trick
  trap: string; // Designer trap (units, signs, factor of 2, etc.)
  quickExample?: string; // Short KaTeX worked example
  subtopicId?: string; // Links to quiz subtopic
  keywords: string[];
}

export interface FormulaMemoryState {
  box: 0 | 1 | 2 | 3 | 4 | 5; // 0=new, 1..5=Leitner boxes
  nextReviewAt: number; // Epoch ms
  lastReviewedAt: number; // Epoch ms
  reviewCount: number;
  lapseCount: number;
}

export type EnglishVaultCategory =
  | 'vocab_hard'
  | 'vocab_medium'
  | 'phrasal_verb'
  | 'idiom'
  | 'grammar';

export type MemoryDomain = 'english' | 'math' | 'mental' | 'formulas' | 'shortcuts' | 'concepts';

export type MathSubDeck =
  | 'math_laplace'
  | 'math_ode'
  | 'math_linear'
  | 'math_calculus';

export type MentalSubDeck =
  | 'mental_math'
  | 'mental_solids'
  | 'mental_geotech_fluids'
  | 'mental_approx';

export type FormulaSubjectDeck =
  | 'formula_math'
  | 'formula_solids'
  | 'formula_geotech'
  | 'formula_fluids'
  | 'formula_design';

export type ShortcutSubDeck =
  | 'sc_trick'
  | 'sc_trap'
  | 'sc_conversion'
  | 'sc_formula';

export type ConceptSubDeck =
  | 'concept_geotech'
  | 'concept_design'
  | 'concept_solids'
  | 'concept_fluids'
  | 'concept_repeats';

export type MemoryDeckFilter =
  | 'all'
  | EnglishVaultCategory
  | MathSubDeck
  | MentalSubDeck
  | FormulaSubjectDeck
  | ShortcutSubDeck
  | ConceptSubDeck
  | 'formulas'
  | 'weak';

export type MemoryGameKind =
  | 'true_or_trap'
  | 'match_madness'
  | 'lightning_blitz'
  | 'cloze_builder'
  | 'swipe_flash'
  | 'spell_forge';

export interface MentalCalcItem {
  id: string;
  subDeck: MentalSubDeck;
  topicLabelFa: string;
  difficulty: 'medium' | 'hard';
  /** Short problem prompt solvable in head (may include inline $...$ KaTeX). */
  promptFa: string;
  /** Optional display KaTeX expression for the quick calculation. */
  latex?: string;
  /** Exact concise answer (may include inline $...$ KaTeX). */
  answerFa: string;
  /** 3 realistic mental-calculation distractors. */
  distractorsFa: [string, string, string];
  /** 3-second zero-pen-and-paper mental trick. */
  threeSecondTrickFa: string;
  /** Classic Sanjesh calculation/unit trap. */
  trapFa: string;
  /** Accurate statement for True-or-Trap game. */
  trueStatementFa: string;
  /** Plausible wrong numerical/scaling statement for True-or-Trap game. */
  falseTrapStatementFa: string;
  /** Fill-in-the-blank prompt containing `_____`. */
  clozePromptFa: string;
  seenYears: number[];
}

export interface MathVaultItem {
  id: string;
  subDeck: MathSubDeck;
  topicLabelFa: string;
  difficulty: 'medium' | 'hard';
  titleFa: string;
  latex: string;
  /** Compact match/blitz right-side Persian label. */
  answerFa: string;
  /** Clear zero-pen-and-paper intuition in Persian. */
  detailFa: string;
  memoryHookFa: string;
  trapFa: string;
  trueStatementFa: string;
  falseTrapStatementFa: string;
  clozePromptFa: string;
  clozeAnswer: string;
  clozeAnswerIsLatex: boolean;
  clozeDistractors: [string, string, string];
  seenYears: number[];
}

export interface CivilFactItem {
  id: string;
  subDeck: Exclude<ConceptSubDeck, 'concept_repeats'>;
  subjectLabelFa: string;
  difficulty: 'medium' | 'hard';
  titleFa: string; // Compact prompt or code rule name
  answerFa: string; // Concise exact answer (fits Match/Blitz tile)
  detailFa: string; // Clear explanation without pen & paper
  memoryHookFa: string; // Couch-friendly sticky mnemonic
  trapFa: string; // What Sanjesh swaps to trick students
  trueStatementFa: string; // 100% accurate exam statement for True-or-Trap
  falseTrapStatementFa: string; // Plausible Sanjesh trap statement (FALSE!)
  clozePromptFa: string; // Fill-in-the-blank containing `_____`
  clozeAnswerFa: string;
  clozeDistractorsFa: [string, string, string];
  latex?: string;
  seenYears: number[];
}

export interface EnglishVaultItem {
  id: string;
  category: EnglishVaultCategory;
  difficulty: 'medium' | 'hard';
  term: string; // English word, phrasal verb, idiom, or grammar structure title
  pronunciation?: string; // Compact phonetic hint (IPA / stress)
  pos: string; // e.g., 'v.', 'adj.', 'n.', 'phrasal v.', 'idiom', 'grammar'
  meaningFa: string; // Clear, exam-exact Persian meaning
  memoryHookFa: string; // Sticky mnemonic, etymology, or visual hook
  trapFa: string; // Classic Sanjesh distractor / look-alike / grammar trap
  exampleEn: string; // Authentic Konkoor-style sentence with full answer
  clozeSentenceEn: string; // Sentence with `_____` blank for Cloze Builder game
  clozeAnswer: string; // Exact fill-in string that fits `_____`
  clozeDistractors: [string, string, string]; // 3 realistic Konkoor distractors
  seenYears: number[]; // Actual Code 1264 years (1394-1405)
  synonyms?: string[];
  antonyms?: string[];
}

export interface MemoryItemMastery {
  level: 0 | 1 | 2 | 3; // 0=new, 1=seen, 2=learning, 3=mastered
  correctCount: number;
  wrongCount: number;
  lastPlayedAt: number;
}

export interface MemoryArcadeProgress {
  xp: number;
  streak: number;
  bestCombo: number;
  gamesCompleted: number;
  bestScores: Partial<Record<MemoryGameKind, number>>;
  itemMastery: Record<string, MemoryItemMastery>;
}



