import type { StandardUniversityLesson } from '../university_lessons_types';
import type {
  FluidChapterSpec,
  FluidSevenPartSectionRule,
  FluidTrackId,
} from './types';

/**
 * Mandatory 7-part pedagogical contract for every Civil Engineering Fluid Mechanics chapter
 * (Stage 4 of the master curriculum specification), mapped directly onto StandardUniversityLesson
 * so UniversityLessonView renders every chapter natively with zero duplicated UI shells.
 */
export const FLUID_SEVEN_PART_TEMPLATE: readonly FluidSevenPartSectionRule[] = [
  {
    partNumber: 1,
    key: 'metadata',
    titleFa: '۱. شناسنامه فصل',
    titleEn: '1. Chapter Identity & Metadata',
    mandatoryCriteriaFa: [
      'عنوان دقیق فارسی و انگلیسی، جایگاه در نقشه ۱۴ فصلی و پیش‌نیازها',
      'حداقل ۳ هدف یادگیری قابل سنجش، زمان مطالعه تخمینی و منابع اصلی/مکمل با شماره فصل دقیق',
    ],
    mapsToStandardLessonFields: ['code', 'titleFa', 'titleEn', 'learningObjectivesFa', 'prerequisitesFa', 'academicExt.bibliographyIds'],
  },
  {
    partNumber: 2,
    key: 'conceptual_intro',
    titleFa: '۲. مقدمه مفهومی و شهود فیزیکی',
    titleEn: '2. Conceptual Introduction & Physical Intuition',
    mandatoryCriteriaFa: [
      'بیان مسئله واقعی مهندسی عمران که این مبحث برای حل آن شکل گرفته است',
      'ایجاد شهود فیزیکی پیش از ورود به فرمول‌ها و ترسیم ارتباط با فصل قبلی و بعدی',
    ],
    mapsToStandardLessonFields: ['introductionFa', 'conceptualExplanationFa', 'practicalNotesFa'],
  },
  {
    partNumber: 3,
    key: 'scientific_derivation',
    titleFa: '۳. آموزش علمی مرحله‌به‌مرحله',
    titleEn: '3. Step-by-Step Scientific Derivation',
    mandatoryCriteriaFa: [
      'حرکت منظم از تعریف → فرضیات مدل → قانون حاکم → کاربرد عمرانی',
      'معرفی هر نماد، واحد SI و دامنه/محدودیت اعتبار در اولین استفاده بدون حذف گام‌های کلیدی',
    ],
    mapsToStandardLessonFields: ['definitions', 'formulas', 'units'],
  },
  {
    partNumber: 4,
    key: 'worked_examples',
    titleFa: '۴. مثال‌های حل‌شده چهارسطحی',
    titleEn: '4. Four-Tier Worked Examples',
    mandatoryCriteriaFa: [
      'حداقل ۴ مثال: (۱) مفهومی، (۲) عددی ساده، (۳) چندمرحله‌ای عمران، (۴) چالشی',
      'نمایش داده‌ها، مجهول، فرضیات، جایگذاری با واحد SI، کنترل معقول‌بودن پاسخ و برچسب صریح «داده آموزشی فرضی»',
    ],
    mapsToStandardLessonFields: ['workedExample', 'academicExt.tieredExamples', 'academicExt.interactiveWalkthroughs'],
  },
  {
    partNumber: 5,
    key: 'common_mistakes',
    titleFa: '۵. خطاهای رایج و تله‌های محاسباتی',
    titleEn: '5. Common Mistakes & Diagnostic Traps',
    mandatoryCriteriaFa: [
      'پوشش خطاهای پرتکرار: فشار مطلق/گیج، برنولی خارج از فرضیات، خلط هد و فشار، واحد SI، ضریب اصطکاک، Re/Fr و قرارداد علامت مومنتوم',
    ],
    mapsToStandardLessonFields: ['commonMistakesFa'],
  },
  {
    partNumber: 6,
    key: 'exercises_assessment',
    titleFa: '۶. تمرین طبقه‌بندی‌شده و آزمون خودسنجی',
    titleEn: '6. Tiered Exercises & Self-Assessment',
    mandatoryCriteriaFa: [
      'پرسش مفهومی، مسئله محاسباتی، مسئله ترکیبی، تمرین ترسیم نمودار و خودسنجی با بازخورد تشریحی',
      'جداسازی کامل پاسخ تشریحی (بازشو/مخفی) از صورت سؤال',
    ],
    mapsToStandardLessonFields: ['exercises', 'academicExt.tieredExercises', 'academicExt.readinessCheck'],
  },
  {
    partNumber: 7,
    key: 'summary_glossary',
    titleFa: '۷. جمع‌بندی، جدول نمادها و واژه‌نامه',
    titleEn: '7. Summary, Symbol Table & Bilingual Glossary',
    mandatoryCriteriaFa: [
      'خلاصه مفهومی، فرمول‌های کلیدی با شرایط کاربرد، جدول نمادها/واحدهای SI، واژه‌نامه فارسی–انگلیسی و مسیر مطالعه بیشتر',
    ],
    mapsToStandardLessonFields: ['summaryFa', 'units', 'references', 'academicExt.flashcards', 'academicExt.crossFacultyLinks'],
  },
];

export function filterChaptersByTrack(
  chapters: readonly FluidChapterSpec[],
  track: FluidTrackId
): FluidChapterSpec[] {
  if (track === 'foundation') {
    return [...chapters];
  }
  if (track === 'extended') {
    return [...chapters];
  }
  return [...chapters];
}

export function getTrackChapterFocusLabel(
  chapter: FluidChapterSpec,
  track: FluidTrackId,
  lang: 'fa' | 'en'
): string {
  if (track === 'foundation') {
    if (chapter.number <= 6) {
      return lang === 'fa' ? 'اولویت اول مسیر پایه (بنیاد ضروری)' : 'Foundation Priority 1 (Essential Base)';
    }
    return lang === 'fa' ? 'هسته الزامی با مثال‌های ساده' : 'Core Topics + Guided Examples';
  }
  if (track === 'extended') {
    if (chapter.optionalExtendedTopicsFa.length > 0) {
      return lang === 'fa'
        ? `هسته + ${chapter.optionalExtendedTopicsFa.length} مبحث تکمیلی نظری`
        : `Core + ${chapter.optionalExtendedTopicsEn.length} Extended Theory Topics`;
    }
    return lang === 'fa' ? 'هسته کامل و تحلیل عدم‌قطعیت' : 'Full Core + Uncertainty Analysis';
  }
  return lang === 'fa' ? 'هسته استاندارد کارشناسی عمران' : 'Standard B.Sc. Civil Core';
}

export interface FluidCourseProgressSummary {
  totalChapters: number;
  completedChapters: number;
  completionPct: number;
  nextRecommendedChapter: FluidChapterSpec | null;
}

export function computeFluidCourseProgress(
  chapters: readonly FluidChapterSpec[],
  completedIds: readonly string[]
): FluidCourseProgressSummary {
  const doneSet = new Set(completedIds);
  let completedChapters = 0;
  let nextRecommendedChapter: FluidChapterSpec | null = null;

  for (const ch of chapters) {
    if (doneSet.has(ch.id)) {
      completedChapters += 1;
    } else if (!nextRecommendedChapter) {
      const prereqsMet = ch.prereqChapterIds.every((pid) => doneSet.has(pid));
      if (prereqsMet) {
        nextRecommendedChapter = ch;
      }
    }
  }

  if (!nextRecommendedChapter) {
    nextRecommendedChapter = chapters.find((ch) => !doneSet.has(ch.id)) || null;
  }

  const totalChapters = chapters.length;
  const completionPct =
    totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;

  return {
    totalChapters,
    completedChapters,
    completionPct,
    nextRecommendedChapter,
  };
}

export interface FluidLessonValidationReport {
  ok: boolean;
  missingParts: string[];
}

/**
 * Validates that any published Fluid Mechanics chapter lesson complies with the 7-part template.
 */
export function validateFluidLessonAgainstSevenPartRule(
  lesson: StandardUniversityLesson
): FluidLessonValidationReport {
  const missing: string[] = [];

  if (!lesson.titleFa || !lesson.titleEn || lesson.learningObjectivesFa.length < 3) {
    missing.push('part1_metadata_objectives');
  }
  if (!lesson.introductionFa || lesson.conceptualExplanationFa.length < 2) {
    missing.push('part2_conceptual_intro');
  }
  if (lesson.definitions.length < 2 || lesson.formulas.length < 2 || lesson.units.length < 2) {
    missing.push('part3_scientific_derivation');
  }
  const hasPrimaryExample = Boolean(lesson.workedExample?.steps?.length);
  const tieredExampleCount = lesson.academicExt?.tieredExamples?.length || 0;
  const walkthroughCount = lesson.academicExt?.interactiveWalkthroughs?.length || 0;
  if (!hasPrimaryExample && tieredExampleCount < 1 && walkthroughCount < 1) {
    missing.push('part4_worked_examples');
  }
  if (lesson.commonMistakesFa.length < 2) {
    missing.push('part5_common_mistakes');
  }
  const totalExercises =
    lesson.exercises.length + (lesson.academicExt?.tieredExercises?.length || 0);
  if (totalExercises < 3) {
    missing.push('part6_exercises_assessment');
  }
  if (!lesson.summaryFa || lesson.references.length < 2) {
    missing.push('part7_summary_references');
  }

  return { ok: missing.length === 0, missingParts: missing };
}
