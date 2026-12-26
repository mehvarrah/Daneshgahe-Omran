import { z } from 'zod';
import {
  MASTERY_LEVEL_MAP,
  PLACEMENT_SKILL_DOMAINS,
  type MasteryLevelId,
  type MistakeCategoryId,
  type MistakeCategoryOrUnknown,
  type PlacementQuestionSpec,
  type PlacementSkillDomain,
} from '../../data/journey_phase4_catalog';
import { getSafe, setSafe } from '../../platform/safe_storage';
import type { Progress } from './progress';

export const MASTERY_STORAGE_KEY = 'omran_journey_mastery_v1';
export const DURABLE_MASTERY_GAP_MS = 24 * 60 * 60 * 1000; // 24 hours

export type EvidenceSourceKind =
  | 'mission'
  | 'placement'
  | 'review'
  | 'interactive'
  | 'transfer'
  | 'sprint';

const MistakeCategorySchema = z.enum([
  'conceptual',
  'calculation',
  'unit',
  'sign',
  'formula_selection',
  'prerequisite',
  'time',
  'unknown',
]);

export const MasteryEvidenceSchema = z.object({
  id: z.string().min(1),
  skillId: z.string().min(1),
  missionId: z.string().min(1),
  itemKey: z.string().min(1),
  ok: z.boolean(),
  hintUsed: z.boolean(),
  elapsedMs: z.number().min(0),
  suspectedGuess: z.boolean(),
  isFreshItem: z.boolean(),
  source: z.enum(['mission', 'placement', 'review', 'interactive', 'transfer', 'sprint']),
  answeredAt: z.string().datetime({ offset: true }),
});

export type MasteryEvidenceRecord = z.infer<typeof MasteryEvidenceSchema>;

export const MistakeEntrySchema = z.object({
  id: z.string().min(1),
  skillId: z.string().min(1),
  missionId: z.string().min(1),
  slot: z.number().int().min(0),
  prompt: z.string().min(1),
  category: MistakeCategorySchema,
  studentClassified: z.boolean(),
  remedialMissionId: z.string().min(1),
  remedialExerciseId: z.string().optional(),
  lessonUrl: z.string().min(1),
  resolved: z.boolean(),
  createdAt: z.string().datetime({ offset: true }),
  resolvedAt: z.string().datetime({ offset: true }).optional(),
});

export type MistakeNotebookEntry = z.infer<typeof MistakeEntrySchema>;

export const MasteryNotebookStoreSchema = z.object({
  version: z.literal(1),
  evidence: z.array(MasteryEvidenceSchema).max(600),
  mistakes: z.array(MistakeEntrySchema).max(300),
  lastPlacementAt: z.string().datetime({ offset: true }).optional(),
});

export type MasteryNotebookStore = z.infer<typeof MasteryNotebookStoreSchema>;

export function emptyMasteryStore(): MasteryNotebookStore {
  return { version: 1, evidence: [], mistakes: [] };
}

export function readMasteryStore(): MasteryNotebookStore {
  try {
    const raw = getSafe(MASTERY_STORAGE_KEY);
    if (!raw) return emptyMasteryStore();
    const parsed = MasteryNotebookStoreSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : emptyMasteryStore();
  } catch {
    return emptyMasteryStore();
  }
}

export function saveMasteryStore(store: MasteryNotebookStore): boolean {
  try {
    return setSafe(MASTERY_STORAGE_KEY, JSON.stringify(store));
  } catch {
    return false;
  }
}

/**
 * Detect implausibly fast responses that indicate a lucky guess rather than genuine reasoning.
 */
export function isSuspectedGuess(elapsedMs: number, expectedMinMs = 2400): boolean {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return false;
  const threshold = Math.max(1200, Math.min(2200, expectedMinMs * 0.65));
  return elapsedMs < threshold;
}

export function mapMissionToSkillId(missionId: string): string {
  const direct = PLACEMENT_SKILL_DOMAINS.find((d) => d.missionId === missionId);
  if (direct) return direct.skillId;
  if (/^f1_|moment|volume/.test(missionId)) return 'skill_statics_equilibrium';
  if (/stress|strain|f6_/.test(missionId)) return 'skill_stress_units';
  if (/bending|f2_|f5_|f7_/.test(missionId)) return 'skill_bending_deflection';
  if (/pressure|f3_|f8_|materials|f10_/.test(missionId)) return 'skill_geotech_effective_stress';
  return 'skill_statics_equilibrium';
}

export function classifyMistakeCategory(context: {
  engineErrorKind?: string;
  timedOut?: boolean;
  rushed?: boolean;
  prerequisiteWeak?: boolean;
  isFormulaExercise?: boolean;
}): MistakeCategoryOrUnknown {
  if (context.timedOut || context.rushed) return 'time';
  if (context.prerequisiteWeak) return 'prerequisite';
  switch (context.engineErrorKind) {
    case 'unit_mismatch':
      return 'unit';
    case 'sign_error':
      return 'sign';
    case 'value_out_of_tolerance':
    case 'invalid_number':
      return 'calculation';
    case 'common_misconception':
      return context.isFormulaExercise ? 'formula_selection' : 'conceptual';
    case 'concept_error':
      return 'conceptual';
    default:
      // Cause is ambiguous — return 'unknown' so the UI explicitly asks the learner!
      return 'unknown';
  }
}

export interface SkillMasterySummary {
  skillId: string;
  level: MasteryLevelId;
  rank: number;
  independentCount: number;
  distinctIndependentItems: number;
  assistedCount: number;
  guessedCount: number;
  openMistakesCount: number;
  hasSpacedFreshSolve: boolean;
  hadRecentLapse: boolean;
  fsrsDueDate?: string;
  reasonFa: string;
  reasonEn: string;
  nextStepFa: string;
  nextStepEn: string;
}

/**
 * Pure 5-level Mastery evaluator (+ 'needs_assessment').
 * Strictly ignores XP — evaluates independent non-guessed solves, hints,
 * same-day repetition vs. >=24h fresh-item spaced retention, and FSRS lapses.
 */
export function computeSkillMastery(
  domain: PlacementSkillDomain,
  progress: Progress,
  store: MasteryNotebookStore,
  _now: Date = new Date()
): SkillMasterySummary {
  const skillEvidence = store.evidence
    .filter((ev) => ev.skillId === domain.skillId || ev.missionId === domain.missionId)
    .slice()
    .sort((a, b) => Date.parse(a.answeredAt) - Date.parse(b.answeredAt));

  const openMistakes = store.mistakes.filter(
    (m) => !m.resolved && (m.skillId === domain.skillId || m.missionId === domain.missionId)
  );

  // Pull FSRS record for this mission if present (preserving FSRS!)
  const fsrsRecord =
    progress.records[`${domain.missionId}.0`] ?? progress.records[`${domain.missionId}.1`];
  const fsrsDueDate = fsrsRecord?.card.due;

  const independentPasses = skillEvidence.filter(
    (e) => e.ok && !e.hintUsed && !e.suspectedGuess
  );
  const assistedPasses = skillEvidence.filter((e) => e.ok && e.hintUsed);
  const guessedPasses = skillEvidence.filter((e) => e.ok && e.suspectedGuess && !e.hintUsed);

  const distinctIndependentKeys = new Set(independentPasses.map((e) => e.itemKey));
  const lastEvent = skillEvidence[skillEvidence.length - 1];
  const latestMiss = [...skillEvidence].reverse().find((e) => !e.ok);

  // Check if there was a forgetting/lapse event AFTER the latest independent pass, or an open FSRS missed flag
  const latestIndependentTs =
    independentPasses.length > 0
      ? Date.parse(independentPasses[independentPasses.length - 1].answeredAt)
      : 0;
  const latestMissTs = latestMiss ? Date.parse(latestMiss.answeredAt) : 0;
  const hadRecentLapse =
    Boolean(fsrsRecord?.missed) ||
    openMistakes.length > 0 ||
    (latestMissTs > 0 && latestMissTs >= latestIndependentTs);

  // Check for spaced fresh-item solve >= 24h after first independent solve (and after any prior lapse!)
  let hasSpacedFreshSolve = false;
  if (independentPasses.length >= 2) {
    const baseline = independentPasses[0];
    const baselineTs = Date.parse(baseline.answeredAt);
    for (let idx = 1; idx < independentPasses.length; idx++) {
      const candidate = independentPasses[idx];
      const candTs = Date.parse(candidate.answeredAt);
      const isFreshVariant =
        candidate.isFreshItem || candidate.itemKey !== baseline.itemKey;
      const gapOk = candTs - baselineTs >= DURABLE_MASTERY_GAP_MS;
      const afterLastLapse = candTs > latestMissTs;
      if (isFreshVariant && gapOk && afterLastLapse) {
        hasSpacedFreshSolve = true;
        break;
      }
    }
  }

  const hasApplicationOrTransfer = independentPasses.some(
    (e) => e.source === 'interactive' || e.source === 'transfer' || e.itemKey.includes('_t3')
  );

  // Determine level strictly without consulting progress.xp
  let level: MasteryLevelId = 'needs_assessment';
  let reasonFa = 'هنوز شواهد مستقل کافی برای این مهارت ثبت نشده است.';
  let reasonEn = 'Not enough independent evidence recorded for this skill yet.';
  let nextStepFa = 'تعیین سطح تطبیقی یا یک تمرین بدون راهنما انجام بده.';
  let nextStepEn = 'Complete an adaptive check or an unassisted problem.';

  if (skillEvidence.length === 0 && !fsrsRecord) {
    level = 'needs_assessment';
  } else if (independentPasses.length === 0 && assistedPasses.length === 0 && guessedPasses.length > 0) {
    // Guessed answer only -> never award mastery!
    level = 'needs_assessment';
    reasonFa = 'پاسخ خیلی سریع (احتمال حدس) ثبت شده و برای تأیید تسلط کافی نیست.';
    reasonEn = 'Response was too fast (suspected guess) and cannot confirm mastery.';
    nextStepFa = 'یک مسئلهٔ تازه را با آرامش و بدون حدس حل کن.';
    nextStepEn = 'Solve a fresh problem deliberately without guessing.';
  } else if (hadRecentLapse) {
    // Forgetting or active mistake demotes mastery back to familiarity/needs_assessment
    level = independentPasses.length > 0 || assistedPasses.length > 0 ? 'familiarity' : 'needs_assessment';
    reasonFa =
      'خطای اخیر یا فراموشی ثبت شده است؛ تسلط تا زمان رفع اشکال و مرور موفق مستقل کاهش می‌یابد.';
    reasonEn =
      'A recent lapse or unresolved mistake was detected; mastery pauses until independent recovery.';
    nextStepFa = 'ابتدا اشتباه باز در دفترچه را جبران کن و فردا یک مسئلهٔ تازه مرور کن.';
    nextStepEn = 'Repair the open mistake in your notebook, then complete a fresh review tomorrow.';
  } else if (independentPasses.length === 0 && assistedPasses.length > 0) {
    // Hint-assisted solve caps at Level 1 (Familiarity)
    level = 'familiarity';
    reasonFa = 'پاسخ با کمک راهنما ثبت شده است؛ برای سطح بعدی باید بدون راهنما حل کنی.';
    reasonEn = 'Solved with hints; solve independently without hints to advance.';
    nextStepFa = 'یک مسئلهٔ مشابه را بدون باز کردن راهنما حل کن.';
    nextStepEn = 'Solve a similar problem without opening hints.';
  } else if (hasSpacedFreshSolve && distinctIndependentKeys.size >= 2) {
    // Level 5: Durable Mastery — independent fresh problem after >=24h gap, zero open lapses
    level = 'durable_mastery';
    reasonFa =
      'حل مستقل مسئلهٔ تازه پس از فاصلهٔ زمانی (حداقل ۲۴ ساعت) بدون فراموشی تأیید شد.';
    reasonEn =
      'Independent fresh-item solve after a >= 24h spacing interval verified with no lapse.';
    nextStepFa = 'مرور دوره‌ای FSRS را در موعد بعدی حفظ کن.';
    nextStepEn = 'Maintain scheduled FSRS reviews to keep retention high.';
  } else if (distinctIndependentKeys.size >= 2 && hasApplicationOrTransfer) {
    // Level 4: Engineering Application (needs >= 24h spaced fresh solve to reach Level 5)
    level = 'engineering_application';
    reasonFa =
      'کاربرد مهندسی و انتقال را مستقل حل کردی؛ برای «تسلط پایدار» باید پس از فاصلهٔ ۲۴ ساعته مسئلهٔ تازه‌ای حل کنی.';
    reasonEn =
      'Independent application/transfer verified; solve a fresh item after >= 24h for Durable Mastery.';
    nextStepFa = 'فردا (پس از ۲۴ ساعت) یک مرور موفق مستقل روی مسئلهٔ تازه انجام بده.';
    nextStepEn = 'Return tomorrow (>= 24h) for an independent fresh-item review.';
  } else if (distinctIndependentKeys.size >= 2) {
    // Level 3: Problem Solving (distinct items solved independently; same-day repetition alone stops here)
    level = 'problem_solving';
    reasonFa =
      'حداقل ۲ مسئلهٔ مستقل متفاوت بدون راهنما حل کردی (تکرار هم‌روز به تنهایی تسلط پایدار نمی‌دهد).';
    reasonEn =
      'Solved 2+ distinct problems independently (same-day repetition alone never grants Durable Mastery).';
    nextStepFa = 'آزمایشگاه تعاملی یا مسئلهٔ انتقال این مهارت را حل کن و فردا مرور کن.';
    nextStepEn = 'Complete an interactive/transfer lab and review fresh tomorrow.';
  } else if (independentPasses.length >= 1) {
    // Level 2: Conceptual (only 1 distinct item solved independently — even if repeated multiple times today!)
    level = 'conceptual';
    reasonFa =
      independentPasses.length > 1
        ? 'تکرار یک سؤال واحد در همان روز فقط درک مفهوم را نشان می‌دهد؛ به یک مسئلهٔ مستقل متفاوت نیاز است.'
        : 'یک پاسخ درست مستقل بدون راهنما ثبت شد؛ برای «حل مسئله» حداقل یک مسئلهٔ مستقل دیگر حل کن.';
    reasonEn =
      independentPasses.length > 1
        ? 'Repeating the same item only shows conceptual familiarity; solve a distinct problem independently.'
        : 'One independent solve recorded; solve a second distinct problem to reach Problem Solving.';
    nextStepFa = 'یک سؤال مستقل متفاوت از همین مهارت را بدون راهنما حل کن.';
    nextStepEn = 'Solve one more distinct item in this skill independently.';
  } else if (lastEvent && !lastEvent.ok) {
    level = 'needs_assessment';
  }

  return {
    skillId: domain.skillId,
    level,
    rank: MASTERY_LEVEL_MAP[level].rank,
    independentCount: independentPasses.length,
    distinctIndependentItems: distinctIndependentKeys.size,
    assistedCount: assistedPasses.length,
    guessedCount: guessedPasses.length,
    openMistakesCount: openMistakes.length,
    hasSpacedFreshSolve,
    hadRecentLapse,
    fsrsDueDate,
    reasonFa,
    reasonEn,
    nextStepFa,
    nextStepEn,
  };
}

export interface AdaptivePlacementAnswer {
  skillId: string;
  questionId: string;
  tier: 1 | 2 | 3;
  ok: boolean;
  hintUsed: boolean;
  elapsedMs: number;
  suspectedGuess: boolean;
}

/**
 * Adaptive question selector for a single skill domain:
 * - Starts at Tier 2 (Solve).
 * - Independent non-guessed pass on Tier 2 -> probes Tier 3 (Transfer) to confirm placement.
 * - Miss, hint, or guess on Tier 2 -> drops to Tier 1 (Concept) to diagnose weak prerequisite.
 * - If still ambiguous after 2 questions -> serves the remaining tier as tie-breaker.
 */
export function pickNextAdaptiveQuestion(
  domain: PlacementSkillDomain,
  priorAnswers: AdaptivePlacementAnswer[]
): PlacementQuestionSpec | null {
  const answeredIds = new Set(priorAnswers.map((a) => a.questionId));
  const byTier = (tier: 1 | 2 | 3) =>
    domain.questions.find((q) => q.tier === tier && !answeredIds.has(q.id)) ?? null;

  if (priorAnswers.length === 0) {
    return byTier(2) ?? domain.questions[0] ?? null;
  }

  const first = priorAnswers[0];
  if (priorAnswers.length === 1) {
    if (first.ok && !first.hintUsed && !first.suspectedGuess) {
      return byTier(3) ?? byTier(1);
    }
    return byTier(1) ?? byTier(3);
  }

  // After 2 answers: stop early if decisively placed (2 independent passes) or decisively weak (2 misses)
  const independentPasses = priorAnswers.filter((a) => a.ok && !a.hintUsed && !a.suspectedGuess);
  const misses = priorAnswers.filter((a) => !a.ok);
  if (independentPasses.length >= 2 || misses.length >= 2) {
    return null;
  }

  // Mixed / hinted / guessed evidence -> probe the remaining 3rd question
  return domain.questions.find((q) => !answeredIds.has(q.id)) ?? null;
}

export type PlacementSkillVerdict =
  | 'placed'
  | 'needs_more_assessment'
  | 'needs_practice'
  | 'weak_prerequisite';

export interface AdaptivePlacementSkillReport {
  skillId: string;
  verdict: PlacementSkillVerdict;
  recommendedLevel: MasteryLevelId;
  answeredCount: number;
  independentCorrectCount: number;
  guessedCount: number;
  hintedCount: number;
  weakPrerequisiteIds: string[];
  summaryFa: string;
  summaryEn: string;
}

export interface AdaptivePlacementReport {
  skills: AdaptivePlacementSkillReport[];
  weakPrerequisiteIds: string[];
  placedMissionIds: string[];
}

/**
 * Evaluates multi-question adaptive placement across all skill domains.
 * Prevents a single lucky guess or assisted answer from skipping a multi-question skill,
 * flags insufficient evidence as 'needs_more_assessment', and detects weak prerequisites.
 */
export function evaluateAdaptivePlacement(
  answers: AdaptivePlacementAnswer[],
  domains: readonly PlacementSkillDomain[] = PLACEMENT_SKILL_DOMAINS
): AdaptivePlacementReport {
  const bySkill = new Map<string, AdaptivePlacementAnswer[]>();
  for (const ans of answers) {
    const list = bySkill.get(ans.skillId) ?? [];
    list.push(ans);
    bySkill.set(ans.skillId, list);
  }

  const initialVerdicts = new Map<string, PlacementSkillVerdict>();
  const rawReports: AdaptivePlacementSkillReport[] = domains.map((domain) => {
    const list = bySkill.get(domain.skillId) ?? [];
    const independentCorrect = list.filter((a) => a.ok && !a.hintUsed && !a.suspectedGuess);
    const guessed = list.filter((a) => a.suspectedGuess);
    const hinted = list.filter((a) => a.hintUsed);
    const misses = list.filter((a) => !a.ok);
    const passedTier2Or3 = independentCorrect.some((a) => a.tier >= 2);

    let verdict: PlacementSkillVerdict;
    let recommendedLevel: MasteryLevelId;
    let summaryFa: string;
    let summaryEn: string;

    if (list.length === 0) {
      verdict = 'needs_more_assessment';
      recommendedLevel = 'needs_assessment';
      summaryFa = 'هنوز پرسشی از این مهارت پاسخ داده نشده — نیاز به سنجش بیشتر.';
      summaryEn = 'No questions answered in this skill yet — needs more assessment.';
    } else if (independentCorrect.length >= 2 && passedTier2Or3 && misses.length === 0) {
      verdict = 'placed';
      recommendedLevel = independentCorrect.some((a) => a.tier === 3)
        ? 'engineering_application'
        : 'problem_solving';
      summaryFa =
        'تسلط عملی با چند سؤال مستقل تأیید شد؛ می‌توانی از مبانی این مهارت عبور کنی (تسلط پایدار پس از مرور ۲۴ ساعته ثبت می‌شود).';
      summaryEn =
        'Confirmed via multiple independent questions; ready to skip basics (Durable Mastery unlocks after >=24h review).';
    } else if (misses.length >= 1) {
      verdict = 'needs_practice';
      recommendedLevel = independentCorrect.length > 0 ? 'conceptual' : 'familiarity';
      summaryFa =
        'در این مهارت ضعف یا خطای محاسباتی/مفهومی دیده شد؛ با تمرین هدفمند و بررسی پیش‌نیازها شروع می‌کنیم.';
      summaryEn =
        'Gaps detected in this skill; start with targeted practice and prerequisite review.';
    } else {
      // Only 1 answer, or relied on hints / guessed quickly -> NEVER skip skill!
      verdict = 'needs_more_assessment';
      recommendedLevel = hinted.length > 0 ? 'familiarity' : 'needs_assessment';
      summaryFa =
        guessed.length > 0
          ? 'پاسخ خیلی سریع (حدسی) یا شواهد ناکافی بود — نیاز به سنجش بیشتر.'
          : hinted.length > 0
            ? 'پاسخ با راهنما بود — برای عبور از مهارت نیاز به سنجش مستقل بیشتر است.'
            : 'تک‌پاسخ برای عبور کامل کافی نیست — نیاز به سنجش بیشتر با سؤال دوم.';
      summaryEn =
        guessed.length > 0
          ? 'Fast/guessed response or insufficient evidence — needs more assessment.'
          : hinted.length > 0
            ? 'Hint-assisted answer — needs independent verification before placing out.'
            : 'A single correct answer is not enough to skip — needs more assessment.';
    }

    initialVerdicts.set(domain.skillId, verdict);
    return {
      skillId: domain.skillId,
      verdict,
      recommendedLevel,
      answeredCount: list.length,
      independentCorrectCount: independentCorrect.length,
      guessedCount: guessed.length,
      hintedCount: hinted.length,
      weakPrerequisiteIds: [],
      summaryFa,
      summaryEn,
    };
  });

  // Back-propagate weak prerequisites: if a downstream skill needs_practice and its prerequisite is NOT placed, flag it!
  const weakSet = new Set<string>();
  for (let idx = 0; idx < domains.length; idx++) {
    const domain = domains[idx];
    const report = rawReports[idx];
    if (report.verdict === 'needs_practice') {
      for (const prereqId of domain.prerequisiteSkillIds) {
        if (initialVerdicts.get(prereqId) !== 'placed') {
          report.weakPrerequisiteIds.push(prereqId);
          weakSet.add(prereqId);
        }
      }
    }
  }

  // Upgrade prerequisite verdict label to 'weak_prerequisite' if flagged by downstream struggle
  for (const report of rawReports) {
    if (weakSet.has(report.skillId) && report.verdict !== 'placed') {
      report.verdict = 'weak_prerequisite';
      report.summaryFa =
        'پیش‌نیاز ضعیف شناسایی شد: تقویت این مهارت کلید حل مسائل فصل‌های بعدی است.';
      report.summaryEn =
        'Weak prerequisite identified: reinforcing this skill unlocks downstream topics.';
    }
  }

  const placedMissionIds = domains
    .filter((_, idx) => rawReports[idx].verdict === 'placed')
    .map((d) => d.missionId);

  return {
    skills: rawReports,
    weakPrerequisiteIds: [...weakSet],
    placedMissionIds,
  };
}

export function appendMasteryEvidence(
  store: MasteryNotebookStore,
  entry: Omit<MasteryEvidenceRecord, 'id'>
): MasteryNotebookStore {
  const id = `ev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  return {
    ...store,
    evidence: [...store.evidence.slice(-599), { ...entry, id }],
  };
}

export function appendMistakeEntry(
  store: MasteryNotebookStore,
  entry: Omit<MistakeNotebookEntry, 'id' | 'resolved'>
): { store: MasteryNotebookStore; entry: MistakeNotebookEntry } {
  const id = `mk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const full: MistakeNotebookEntry = { ...entry, id, resolved: false };
  return {
    entry: full,
    store: {
      ...store,
      mistakes: [full, ...store.mistakes].slice(0, 300),
    },
  };
}

export function setMistakeEntryCategory(
  store: MasteryNotebookStore,
  mistakeId: string,
  category: MistakeCategoryId
): MasteryNotebookStore {
  return {
    ...store,
    mistakes: store.mistakes.map((m) =>
      m.id === mistakeId ? { ...m, category, studentClassified: true } : m
    ),
  };
}

export function resolveMistakesForMission(
  store: MasteryNotebookStore,
  missionId: string,
  slot?: number,
  nowIso: string = new Date().toISOString()
): MasteryNotebookStore {
  return {
    ...store,
    mistakes: store.mistakes.map((m) => {
      if (m.resolved) return m;
      if (m.missionId !== missionId) return m;
      if (slot !== undefined && m.slot !== slot) return m;
      return { ...m, resolved: true, resolvedAt: nowIso };
    }),
  };
}
