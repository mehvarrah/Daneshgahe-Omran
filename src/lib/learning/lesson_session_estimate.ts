/**
 * Human-capacity session estimate for a university lesson.
 *
 * A newcomer facing a long lesson cannot tell whether it fits in one sitting.
 * This pure module turns the lesson's size (words / sections / exercises)
 * into two honest numbers instead of one intimidating total:
 *
 *   - core («هسته»): read the lesson once, work the first couple of
 *     exercises — enough to understand and move on.
 *   - deepening («تعمیق»): the remaining exercises plus a re-read/notes
 *     pass — optional, for mastery, can be a separate sitting.
 *
 * Rates are deliberately slow (study pace, not skimming): technical Persian
 * prose with formulas is read far below plain-text speed, and each section
 * costs a small orientation pause. Estimates are rounded to whole minutes
 * and floored so a tiny lesson never claims "0 minutes".
 *
 * Wiring point (not yet connected): the lesson header in
 * `src/components/lesson/UniversityLessonView.tsx` (or the lesson header in
 * FacultiesPortalView) — those files are owned by other in-flight work.
 * Call `estimateLessonSessionFromLesson(lesson)` there and render
 * `labelFa` / `labelEn` next to the lesson title.
 */

export interface LessonSessionInput {
  /** Total words of lesson prose (see {@link countWords}). */
  wordCount?: number;
  /** Number of content sections the student scrolls through. */
  sectionCount?: number;
  /** Total exercises attached to the lesson. */
  exerciseCount?: number;
}

export interface LessonSessionEstimate {
  coreMinutes: number;
  deepeningMinutes: number;
  totalMinutes: number;
  /** «هسته حدود X دقیقه · تعمیق +Y دقیقه» with Persian digits. */
  labelFa: string;
  /** "Core ~X min · Deepening +Y min". */
  labelEn: string;
}

/** Study-pace reading speed for technical prose with formulas (words/min). */
export const STUDY_WORDS_PER_MINUTE = 110;
/** Orientation pause per section (heading, figure, formula block). */
export const SECTION_OVERHEAD_MINUTES = 0.75;
/** Exercises included in the core pass; the rest are deepening. */
export const CORE_EXERCISE_COUNT = 2;
export const CORE_EXERCISE_MINUTES = 4;
export const DEEPENING_EXERCISE_MINUTES = 5;
/** Deepening also budgets a re-read/notes pass as a share of reading time. */
export const DEEPENING_REREAD_SHARE = 0.25;

const MIN_CORE_MINUTES = 5;

const faNumber = (n: number): string => n.toLocaleString('fa-IR');

const cleanCount = (value: number | undefined): number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : 0;

/** Count words across prose fragments (Persian, English, or mixed). */
export function countWords(texts: Iterable<string | null | undefined>): number {
  let total = 0;
  for (const text of texts) {
    if (!text) continue;
    const words = text.trim().split(/\s+/).filter(Boolean);
    total += words.length;
  }
  return total;
}

export function estimateLessonSession(
  input: LessonSessionInput,
): LessonSessionEstimate {
  const wordCount = cleanCount(input.wordCount);
  const sectionCount = cleanCount(input.sectionCount);
  const exerciseCount = cleanCount(input.exerciseCount);

  const readingMinutes = wordCount / STUDY_WORDS_PER_MINUTE;
  const coreExercises = Math.min(exerciseCount, CORE_EXERCISE_COUNT);
  const deepeningExercises = exerciseCount - coreExercises;

  const coreMinutes = Math.max(
    MIN_CORE_MINUTES,
    Math.round(
      readingMinutes +
        sectionCount * SECTION_OVERHEAD_MINUTES +
        coreExercises * CORE_EXERCISE_MINUTES,
    ),
  );
  const deepeningMinutes = Math.round(
    deepeningExercises * DEEPENING_EXERCISE_MINUTES +
      readingMinutes * DEEPENING_REREAD_SHARE,
  );

  return {
    coreMinutes,
    deepeningMinutes,
    totalMinutes: coreMinutes + deepeningMinutes,
    labelFa: `هسته حدود ${faNumber(coreMinutes)} دقیقه · تعمیق +${faNumber(deepeningMinutes)} دقیقه`,
    labelEn: `Core ~${coreMinutes} min · Deepening +${deepeningMinutes} min`,
  };
}

/**
 * Structural slice of a StandardUniversityLesson — kept structural so this
 * module stays dependency-free and testable without the full catalog.
 */
export interface LessonSessionSource {
  introductionFa?: string;
  conceptualExplanationFa?: readonly string[];
  definitions?: readonly unknown[];
  formulas?: readonly unknown[];
  commonMistakesFa?: readonly string[];
  practicalNotesFa?: readonly string[];
  summaryFa?: string;
  exercises?: readonly unknown[];
}

export function estimateLessonSessionFromLesson(
  lesson: LessonSessionSource,
): LessonSessionEstimate {
  const prose: (string | undefined)[] = [
    lesson.introductionFa,
    ...(lesson.conceptualExplanationFa ?? []),
    ...(lesson.commonMistakesFa ?? []),
    ...(lesson.practicalNotesFa ?? []),
    lesson.summaryFa,
  ];
  // A "section" is each block the student orients in: explanation
  // paragraphs plus the definition/formula blocks when present.
  const sectionCount =
    (lesson.conceptualExplanationFa?.length ?? 0) +
    (lesson.definitions?.length ? 1 : 0) +
    (lesson.formulas?.length ? 1 : 0) +
    (lesson.commonMistakesFa?.length ? 1 : 0);

  return estimateLessonSession({
    wordCount: countWords(prose),
    sectionCount,
    exerciseCount: lesson.exercises?.length ?? 0,
  });
}
