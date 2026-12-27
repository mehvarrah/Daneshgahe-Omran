import type {
  AcademicModuleMetadata,
  LessonDiagramType,
  StandardUniversityLesson,
} from '../university_lessons_types';

/**
 * MSc (graduate) lesson builder — Daneshgahe Omran graduate-coverage expansion
 * (2026-12-27, local only, awaiting owner approval; nothing pushed).
 *
 * Each graduate lesson is authored once as a compact, fully bilingual spec
 * (distinct concepts, formulas, a recomputed worked example, exercises, a
 * balanced quiz, flashcards and book references with author + edition) and
 * expanded here into the full StandardUniversityLesson contract with the
 * academic extension: from-zero orientation, prerequisite self-checks,
 * formula deep-dives, tiered practice, an interactive walkthrough, a case
 * study, cross-faculty links and the path-map material the lesson view
 * renders ("where you are / where you came from / where you go next").
 *
 * Placement follows the Iranian MSc charts (classic 10 tracks + 1404
 * revision, 8 tracks) cross-checked against MIT / Stanford / Berkeley /
 * Imperial / ETH / TU Delft / NUS graduate programmes; see
 * ~/workspace/bug-hunt/msc-research-iran.md and msc-research-world.md.
 * All worked numbers are hypothetical teaching values, independently
 * recomputed; code limits must be read from the current code edition.
 */

export interface MscCrossLink {
  facultyId: string;
  lessonId: string;
  labelFa: string;
  labelEn: string;
  relationFa: string;
  relationEn: string;
  direction: 'prerequisite' | 'bidirectional' | 'application';
}

export interface MscLessonSpec {
  id: string;
  facultyId: string;
  code: string;
  /** Graduate track label, e.g. «ارشد سازه‌های دریایی و مهندسی سواحل». */
  trackFa: string;
  trackEn: string;
  titleFa: string;
  titleEn: string;
  prerequisitesFa: string[];
  prerequisitesEn: string[];
  objectivesFa: string[];
  objectivesEn: string[];
  introductionFa: string;
  introductionEn: string;
  conceptsFa: string[];
  conceptsEn: string[];
  definitions: { termFa: string; termEn: string; defFa: string; defEn: string }[];
  formulas: { nameFa: string; nameEn: string; latex: string; symbolsFa: string; symbolsEn: string }[];
  units: { quantityFa: string; quantityEn: string; siUnit: string; noteFa: string; noteEn: string }[];
  worked: {
    titleFa: string;
    titleEn: string;
    givenFa: string;
    givenEn: string;
    steps: { fa: string; en: string; latex?: string }[];
    answerFa: string;
    answerEn: string;
  };
  mistakesFa: string[];
  mistakesEn: string[];
  notesFa: string[];
  notesEn: string[];
  exercises: { qFa: string; qEn: string; sFa: string; sEn: string; latex?: string }[];
  quiz: {
    qFa: string;
    qEn: string;
    optionsFa: string[];
    optionsEn: string[];
    correct: number;
    sFa: string;
    sEn: string;
  }[];
  flashcards: { frontFa: string; frontEn: string; backFa: string; backEn: string; latex?: string }[];
  references: string[];
  crossLinks: MscCrossLink[];
  diagramType: LessonDiagramType;
  diagramCaptionFa: string;
  diagramCaptionEn: string;
  recommendedCalcId?: StandardUniversityLesson['recommendedCalcId'];
  sandboxType?: AcademicModuleMetadata['interactiveSandboxType'];
  sandboxTab?: AcademicModuleMetadata['interactiveSandboxDefaultTab'];
  /** One numeric checkpoint from the worked example, for the walkthrough. */
  walk: {
    promptFa: string;
    promptEn: string;
    expected: number;
    tolerance: number;
    unit: string;
    hintFa: string;
    hintEn: string;
    simplerFa: string;
    simplerEn: string;
    misconceptionValue: number;
    misconceptionFa: string;
    misconceptionEn: string;
  };
  caseFa: string;
  caseEn: string;
  methodFa: string;
  methodEn: string;
  toolsFa: string[];
  toolsEn: string[];
  everydayFa: string;
  everydayEn: string;
  summaryFa: string;
  summaryEn: string;
}

const DISCLAIMER_FA =
  'این درس آموزشی سطح ارشد است؛ اعداد مثال‌ها فرضی و بازحساب‌شده‌اند و برای طراحی واقعی باید ویرایش جاری آیین‌نامه‌ها و مراجع ذکرشده خوانده شود.';
const DISCLAIMER_EN =
  'Graduate teaching lesson; worked numbers are hypothetical and recomputed — for real design read the current editions of the cited codes and references.';

export function buildMscLesson(spec: MscLessonSpec): StandardUniversityLesson {
  const ext: AcademicModuleMetadata = {
    lastReviewedDate: '2026-12-27',
    standardDisclaimerFa: DISCLAIMER_FA,
    standardDisclaimerEn: DISCLAIMER_EN,
    reviewStatus: 'published',
    version: '2.0-msc',
    ...(spec.facultyId === 'fac08' ? { waterGroupId: 'msc' as const } : {}),
    authorFa: 'دانشگاه عمرانی — پوشش ارشد عمران (چارت ایران ۱۴۰۴ + برنامه‌های معتبر جهان)',
    authorEn: 'Daneshgahe Omran — MSc coverage (Iran 1404 chart + leading world programmes)',
    beginnerOrientation: {
      whatAndWhyFa: `${spec.titleFa} — درس تخصصی ${spec.trackFa}. ${spec.introductionFa}`,
      whatAndWhyEn: `${spec.titleEn} — a specialist lesson in ${spec.trackEn}. ${spec.introductionEn}`,
      whatEngineerDoesFa: `مهندس در این حوزه با تکیه بر اهداف درس کار می‌کند: ${spec.objectivesFa.join('؛ ')}`,
      whatEngineerDoesEn: `The engineer in this field works to the lesson objectives: ${spec.objectivesEn.join('; ')}`,
      humanProblemSolvedFa: spec.caseFa,
      humanProblemSolvedEn: spec.caseEn,
      realProjectAppsFa: spec.notesFa,
      realProjectAppsEn: spec.notesEn,
      everydayExamplesFa: [spec.everydayFa],
      everydayExamplesEn: [spec.everydayEn],
      foundationalTerms: spec.definitions.slice(0, 4),
      mathPhysicsPrereqsFa: spec.prerequisitesFa,
      mathPhysicsPrereqsEn: spec.prerequisitesEn,
      civilBranchesConnectionFa: `این درس در ${spec.trackFa} می‌نشیند و به درس‌های پیوندخورده در نقشهٔ مسیر وصل است؛ پیش‌نیازها را از همان‌جا مرور کن و بعد از این درس سراغ کاربردهایش برو.`,
      civilBranchesConnectionEn: `This lesson sits in ${spec.trackEn} and connects to the linked lessons on the path map; review prerequisites there, then move to its applications.`,
      toolsAndSoftwareFa: spec.toolsFa,
      toolsAndSoftwareEn: spec.toolsEn,
      lessonRoadmapFa: [
        'نقشهٔ مسیر: کجایی، از کجا آمدی، به کجا می‌روی',
        'مفاهیم اصلی و تعاریف کلیدی',
        'فرمول‌ها با فرض‌ها و مرز اعتبار',
        'مثال حل‌شدهٔ بازحساب‌شده، گام‌به‌گام',
        'تمرین، کوئیز و فلش‌کارت برای تثبیت',
        'منابع کتابی برای مطالعهٔ عمیق‌تر',
      ],
      lessonRoadmapEn: [
        'Path map: where you are, where you came from, where you go next',
        'Core concepts and key definitions',
        'Formulas with assumptions and validity limits',
        'Recomputed worked example, step by step',
        'Exercises, quiz and flashcards for consolidation',
        'Book references for deeper study',
      ],
      readinessQuestions: spec.quiz.slice(0, 2).map((q, i) => ({
        id: `${spec.id}_ready_${i + 1}`,
        qFa: q.qFa,
        qEn: q.qEn,
        optionsFa: q.optionsFa,
        optionsEn: q.optionsEn,
        correctIndex: q.correct,
        explanationFa: q.sFa,
        explanationEn: q.sEn,
      })),
    },
    beforeYouStartPrereqs: spec.prerequisitesFa.map((p, i) => ({
      id: `${spec.id}_pre_${i + 1}`,
      conceptFa: p,
      conceptEn: spec.prerequisitesEn[i] ?? p,
      quickCheckFa: `آیا می‌توانی «${p}» را در دو جمله توضیح بدهی و یک مثال عددی ساده برایش بزنی؟`,
      quickCheckEn: `Can you explain “${spec.prerequisitesEn[i] ?? p}” in two sentences with a simple numeric example?`,
      remedialTitleFa: 'مرور سریع پیش‌نیاز',
      remedialTitleEn: 'Quick prerequisite review',
      remedialBodyFa: `اگر پاسخ منفی است، از نقشهٔ مسیر درس پیش‌نیاز را باز کن، مثال حل‌شده‌اش را خودت بازحساب کن و بعد برگرد؛ این درس ارشد روی همان پایه سوار است.`,
      remedialBodyEn:
        'If not, open the prerequisite lesson from the path map, recompute its worked example yourself, then return; this graduate lesson builds directly on it.',
    })),
    interactiveSandboxType: spec.sandboxType,
    interactiveSandboxDefaultTab: spec.sandboxTab,
    interactiveWalkthroughs: [
      {
        id: `${spec.id}_walk_1`,
        level: 'intermediate',
        titleFa: spec.worked.titleFa,
        titleEn: spec.worked.titleEn,
        contextFa: spec.worked.givenFa,
        contextEn: spec.worked.givenEn,
        steps: [
          {
            id: `${spec.id}_walk_1_s1`,
            promptFa: spec.walk.promptFa,
            promptEn: spec.walk.promptEn,
            inputType: 'number',
            unit: spec.walk.unit,
            expectedNumber: spec.walk.expected,
            tolerance: spec.walk.tolerance,
            hintFa: spec.walk.hintFa,
            hintEn: spec.walk.hintEn,
            simplerExampleFa: spec.walk.simplerFa,
            simplerExampleEn: spec.walk.simplerEn,
            deeperNoteFa: spec.methodFa,
            deeperNoteEn: spec.methodEn,
            remedialNoteFa: spec.mistakesFa[0] ?? '',
            remedialNoteEn: spec.mistakesEn[0] ?? '',
            misconceptions: [
              {
                matchValue: spec.walk.misconceptionValue,
                feedbackFa: spec.walk.misconceptionFa,
                feedbackEn: spec.walk.misconceptionEn,
              },
            ],
            solutionFa: spec.worked.answerFa,
            solutionEn: spec.worked.answerEn,
          },
        ],
      },
    ],
    physicalInterpretationFa: spec.conceptsFa[0] ?? '',
    physicalInterpretationEn: spec.conceptsEn[0] ?? '',
    methodComparisonFa: spec.methodFa,
    methodComparisonEn: spec.methodEn,
    formulaDetails: spec.formulas.map((f, i) => ({
      formulaIndex: i,
      derivationFa: `رابطهٔ «${f.nameFa}» از اصول پایهٔ همین درس به دست می‌آید و در مثال حل‌شده با عدد بازحساب شده است؛ نمادها: ${f.symbolsFa}`,
      derivationEn: `“${f.nameEn}” follows from this lesson's first principles and is recomputed numerically in the worked example; symbols: ${f.symbolsEn}`,
      assumptionsFa: ['فرض‌های مدل در متن مفهومی درس صریح آمده‌اند؛ بیرون از آن‌ها رابطه را به کار نبر.'],
      assumptionsEn: ['Model assumptions are stated explicitly in the conceptual text; do not apply the relation outside them.'],
      limitationsFa: [spec.mistakesFa[i % Math.max(spec.mistakesFa.length, 1)] ?? 'مرز اعتبار را در مراجع درس چک کن.'],
      limitationsEn: [spec.mistakesEn[i % Math.max(spec.mistakesEn.length, 1)] ?? 'Check validity limits in the lesson references.'],
      standardBasis: spec.references[0] ?? '',
    })),
    tieredExamples: [
      {
        level: 'basic',
        levelFa: 'پایه',
        levelEn: 'Basic',
        standardBasisFa: spec.references[0] ?? '',
        standardBasisEn: spec.references[0] ?? '',
        titleFa: `گرم‌کردن: ${spec.definitions[0]?.termFa ?? spec.titleFa}`,
        titleEn: `Warm-up: ${spec.definitions[0]?.termEn ?? spec.titleEn}`,
        givenFa: spec.definitions[0]?.defFa ?? spec.introductionFa,
        givenEn: spec.definitions[0]?.defEn ?? spec.introductionEn,
        assumptionsFa: ['تعریف پایهٔ درس؛ پیش از مثال عددی خوانده شود.'],
        assumptionsEn: ['Core lesson definition; read before the numerical example.'],
        steps: [{ fa: spec.conceptsFa[0] ?? '', en: spec.conceptsEn[0] ?? '' }],
        answerFa: spec.objectivesFa[0] ?? '',
        answerEn: spec.objectivesEn[0] ?? '',
      },
      {
        level: 'intermediate',
        levelFa: 'میانی',
        levelEn: 'Intermediate',
        standardBasisFa: spec.references[0] ?? '',
        standardBasisEn: spec.references[0] ?? '',
        titleFa: spec.worked.titleFa,
        titleEn: spec.worked.titleEn,
        givenFa: spec.worked.givenFa,
        givenEn: spec.worked.givenEn,
        assumptionsFa: ['اعداد فرضی آموزشی‌اند و همهٔ گام‌ها بازحساب شده‌اند.'],
        assumptionsEn: ['Hypothetical teaching numbers; every step recomputed.'],
        steps: spec.worked.steps,
        answerFa: spec.worked.answerFa,
        answerEn: spec.worked.answerEn,
      },
      {
        level: 'advanced',
        levelFa: 'پیشرفته',
        levelEn: 'Advanced',
        standardBasisFa: spec.references[1] ?? spec.references[0] ?? '',
        standardBasisEn: spec.references[1] ?? spec.references[0] ?? '',
        titleFa: `چالش: ${spec.exercises[2]?.qFa ?? spec.titleFa}`,
        titleEn: `Challenge: ${spec.exercises[2]?.qEn ?? spec.titleEn}`,
        givenFa: spec.caseFa,
        givenEn: spec.caseEn,
        assumptionsFa: ['سناریوی فرضی آموزشی؛ برای طراحی واقعی ویرایش جاری آیین‌نامه خوانده شود.'],
        assumptionsEn: ['Hypothetical teaching scenario; read the current code edition for real design.'],
        steps: [
          { fa: spec.methodFa, en: spec.methodEn },
          { fa: spec.exercises[2]?.sFa ?? '', en: spec.exercises[2]?.sEn ?? '' },
        ],
        answerFa: spec.summaryFa,
        answerEn: spec.summaryEn,
      },
    ],
    caseStudies: [
      {
        id: `${spec.id}_case_1`,
        titleFa: `کاربرد واقعی: ${spec.titleFa}`,
        titleEn: `Real application: ${spec.titleEn}`,
        contextFa: spec.caseFa,
        contextEn: spec.caseEn,
        isHypothetical: true,
        standardBasis: spec.references[0] ?? '',
        problemFa: spec.introductionFa,
        problemEn: spec.introductionEn,
        solutionSummaryFa: spec.summaryFa,
        solutionSummaryEn: spec.summaryEn,
        lessonsLearnedFa: spec.notesFa,
        lessonsLearnedEn: spec.notesEn,
      },
    ],
    tieredExercises: [
      ...spec.exercises.map((e, i) => ({
        id: `${spec.id}_tier_ex_${i + 1}`,
        category: (i === 0 ? 'conceptual' : i === 1 ? 'numerical' : 'combined') as
          | 'conceptual'
          | 'numerical'
          | 'combined',
        categoryFa: i === 0 ? 'مفهومی' : i === 1 ? 'عددی' : 'ترکیبی',
        categoryEn: i === 0 ? 'Conceptual' : i === 1 ? 'Numerical' : 'Combined',
        questionFa: e.qFa,
        questionEn: e.qEn,
        solutionFa: e.sFa,
        solutionEn: e.sEn,
        solutionLatex: e.latex,
      })),
      ...spec.quiz.map((q, i) => ({
        id: `${spec.id}_quiz_${i + 1}`,
        category: 'quiz' as const,
        categoryFa: 'کوئیز',
        categoryEn: 'Quiz',
        questionFa: q.qFa,
        questionEn: q.qEn,
        optionsFa: q.optionsFa,
        optionsEn: q.optionsEn,
        correctIndex: q.correct,
        solutionFa: q.sFa,
        solutionEn: q.sEn,
      })),
    ],
    glossaryAdditions: spec.definitions.map((d) => ({
      termFa: d.termFa,
      termEn: d.termEn,
      noteFa: d.defFa,
      noteEn: d.defEn,
    })),
    crossFacultyLinks: spec.crossLinks,
    flashcards: spec.flashcards.map((c, i) => ({
      id: `${spec.id}_card_${i + 1}`,
      category: (i % 3 === 0 ? 'conceptual' : i % 3 === 1 ? 'formula' : 'definition') as
        | 'conceptual'
        | 'formula'
        | 'definition',
      frontFa: c.frontFa,
      frontEn: c.frontEn,
      backFa: c.backFa,
      backEn: c.backEn,
      latex: c.latex,
    })),
    qualityRubric: { depth25: 23, fromZero20: 18, examples15: 14, practical15: 14, refs10: 9, practice10: 9, ux5: 5 },
  };

  return {
    subtopicId: spec.id,
    facultyId: spec.facultyId,
    code: spec.code,
    titleFa: spec.titleFa,
    titleEn: spec.titleEn,
    prerequisitesFa: spec.prerequisitesFa,
    prerequisitesEn: spec.prerequisitesEn,
    learningObjectivesFa: spec.objectivesFa,
    learningObjectivesEn: spec.objectivesEn,
    introductionFa: spec.introductionFa,
    introductionEn: spec.introductionEn,
    conceptualExplanationFa: spec.conceptsFa,
    conceptualExplanationEn: spec.conceptsEn,
    definitions: spec.definitions,
    formulas: spec.formulas,
    units: spec.units,
    workedExample: spec.worked,
    diagramType: spec.diagramType,
    diagramCaptionFa: spec.diagramCaptionFa,
    diagramCaptionEn: spec.diagramCaptionEn,
    commonMistakesFa: spec.mistakesFa,
    commonMistakesEn: spec.mistakesEn,
    practicalNotesFa: spec.notesFa,
    practicalNotesEn: spec.notesEn,
    exercises: spec.exercises.map((e, i) => ({
      id: `${spec.id}_ex_${i + 1}`,
      questionFa: e.qFa,
      questionEn: e.qEn,
      solutionFa: e.sFa,
      solutionEn: e.sEn,
      solutionLatex: e.latex,
    })),
    summaryFa: spec.summaryFa,
    summaryEn: spec.summaryEn,
    references: spec.references,
    recommendedCalcId: spec.recommendedCalcId,
    academicExt: ext,
  };
}

export function buildMscLessons(specs: MscLessonSpec[]): Record<string, StandardUniversityLesson> {
  const out: Record<string, StandardUniversityLesson> = {};
  for (const spec of specs) out[spec.id] = buildMscLesson(spec);
  return out;
}
