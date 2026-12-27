import {
  ARSHAD_1264_EXAMS,
  ARSHAD_1264_SUBJECT_MAP,
  type ArshadExamYear,
  type ArshadSubjectId,
} from './arshad_1264_exams';
import type {
  ArshadExtractedQuestion,
  ArshadMissionSpec,
  ArshadYearBankSpec,
} from './arshad_1264_q_types';
import { UNIVERSITY_FACULTIES } from '../university_faculties';
import { Y1405_ITEMS_A, Y1405_PASSAGES } from './arshad_1264_y1405_a';
import { Y1405_ITEMS_B } from './arshad_1264_y1405_b';
import { Y1404_ITEMS_A, Y1404_PASSAGES } from './arshad_1264_y1404_a';
import { Y1404_ITEMS_B } from './arshad_1264_y1404_b';
import { Y1403_ITEMS_A, Y1403_PASSAGES } from './arshad_1264_y1403_a';
import { Y1403_ITEMS_B } from './arshad_1264_y1403_b';
import { Y1402_ITEMS_A, Y1402_PASSAGES } from './arshad_1264_y1402_a';
import { Y1402_ITEMS_B } from './arshad_1264_y1402_b';
import { Y1401_ITEMS_A, Y1401_PASSAGES } from './arshad_1264_y1401_a';
import { Y1401_ITEMS_B } from './arshad_1264_y1401_b';
import { Y1400_ITEMS_A, Y1400_PASSAGES } from './arshad_1264_y1400_a';
import { Y1400_ITEMS_B } from './arshad_1264_y1400_b';
import { Y1399_ITEMS_A, Y1399_PASSAGES } from './arshad_1264_y1399_a';
import { Y1399_ITEMS_B } from './arshad_1264_y1399_b';
import { Y1398_ITEMS_A, Y1398_PASSAGES } from './arshad_1264_y1398_a';
import { Y1398_ITEMS_B } from './arshad_1264_y1398_b';
import { Y1397_ITEMS_A, Y1397_PASSAGES } from './arshad_1264_y1397_a';
import { Y1397_ITEMS_B } from './arshad_1264_y1397_b';
import { Y1396_ITEMS_A, Y1396_PASSAGES } from './arshad_1264_y1396_a';
import { Y1396_ITEMS_B } from './arshad_1264_y1396_b';
import { Y1395_ITEMS_A, Y1395_PASSAGES } from './arshad_1264_y1395_a';
import { Y1395_ITEMS_B } from './arshad_1264_y1395_b';
import { Y1394_ITEMS_A, Y1394_PASSAGES } from './arshad_1264_y1394_a';
import { Y1394_ITEMS_B } from './arshad_1264_y1394_b';

export type {
  ArshadExtractedQuestion,
  ArshadMissionSpec,
  ArshadPassage,
  ArshadPassageCrop,
} from './arshad_1264_q_types';

interface LessonMeta {
  readonly facultyId: string;
  readonly facultyNameFa: string;
  readonly facultyNameEn: string;
  readonly lessonId: string;
  readonly lessonTitleFa: string;
  readonly lessonTitleEn: string;
}

const LESSON_LOOKUP = new Map<string, LessonMeta>();
const FACULTY_FIRST_LESSON = new Map<string, LessonMeta>();

for (const faculty of UNIVERSITY_FACULTIES) {
  for (const sub of faculty.subtopics) {
    const meta: LessonMeta = {
      facultyId: faculty.id,
      facultyNameFa: faculty.titleFa,
      facultyNameEn: faculty.titleEn,
      lessonId: sub.id,
      lessonTitleFa: sub.titleFa,
      lessonTitleEn: sub.titleEn,
    };
    LESSON_LOOKUP.set(sub.id, meta);
    if (!FACULTY_FIRST_LESSON.has(faculty.id)) {
      FACULTY_FIRST_LESSON.set(faculty.id, meta);
    }
  }
}

const YEAR_BANKS: readonly ArshadYearBankSpec[] = [
  {
    year: 1405,
    bookletCode: '132A',
    passages: Y1405_PASSAGES,
    items: [...Y1405_ITEMS_A, ...Y1405_ITEMS_B],
  },
  {
    year: 1404,
    bookletCode: '332C',
    passages: Y1404_PASSAGES,
    items: [...Y1404_ITEMS_A, ...Y1404_ITEMS_B],
  },
  {
    year: 1403,
    bookletCode: '165C',
    passages: Y1403_PASSAGES,
    items: [...Y1403_ITEMS_A, ...Y1403_ITEMS_B],
  },
  {
    year: 1402,
    bookletCode: '935D',
    passages: Y1402_PASSAGES,
    items: [...Y1402_ITEMS_A, ...Y1402_ITEMS_B],
  },
  {
    year: 1401,
    bookletCode: '665C',
    passages: Y1401_PASSAGES,
    items: [...Y1401_ITEMS_A, ...Y1401_ITEMS_B],
  },
  {
    year: 1400,
    bookletCode: '834C',
    passages: Y1400_PASSAGES,
    items: [...Y1400_ITEMS_A, ...Y1400_ITEMS_B],
  },
  {
    year: 1399,
    bookletCode: '533B',
    passages: Y1399_PASSAGES,
    items: [...Y1399_ITEMS_A, ...Y1399_ITEMS_B],
  },
  {
    year: 1398,
    bookletCode: '933C',
    passages: Y1398_PASSAGES,
    items: [...Y1398_ITEMS_A, ...Y1398_ITEMS_B],
  },
  {
    year: 1397,
    bookletCode: '332B',
    passages: Y1397_PASSAGES,
    items: [...Y1397_ITEMS_A, ...Y1397_ITEMS_B],
  },
  {
    year: 1396,
    bookletCode: '320C',
    passages: Y1396_PASSAGES,
    items: [...Y1396_ITEMS_A, ...Y1396_ITEMS_B],
  },
  {
    year: 1395,
    bookletCode: '322A',
    passages: Y1395_PASSAGES,
    items: [...Y1395_ITEMS_A, ...Y1395_ITEMS_B],
  },
  {
    year: 1394,
    bookletCode: '209C',
    passages: Y1394_PASSAGES,
    items: [...Y1394_ITEMS_A, ...Y1394_ITEMS_B],
  },
];

const LESSON_ALIAS_MAP: Readonly<Record<string, string>> = {
  f13_lab_msc1264: 'eng_msc_1264',
  f13_lab_glossary: 'eng_gen_c1_c2',
};

function expandYearBank(spec: ArshadYearBankSpec): ArshadExtractedQuestion[] {
  const examMeta = ARSHAD_1264_EXAMS.find((e) => e.year === spec.year);
  const keyAlignmentStatus: 'matched_final' | 'matched_preliminary' | 'solved_from_booklet' =
    examMeta?.keyStatus === 'final'
      ? 'matched_final'
      : examMeta?.keyStatus === 'solved_from_booklet'
        ? 'solved_from_booklet'
        : 'matched_preliminary';

  return spec.items.map((row) => {
    const [qNum, subjectId, pdfPage, correctChoice, promptFa, optionsFa, solutionFa, examTipFa, rawLessonId, flags] = row;
    const passage = flags?.passage ? spec.passages[flags.passage] : undefined;
    const subjectMeta = ARSHAD_1264_SUBJECT_MAP[subjectId];
    const resolvedLessonId = LESSON_ALIAS_MAP[rawLessonId] ?? rawLessonId;
    const lessonMeta =
      LESSON_LOOKUP.get(resolvedLessonId) ??
      FACULTY_FIRST_LESSON.get(subjectMeta.primaryFacultyId)!;

    const english = Boolean(flags?.en);
    const promptEn = english
      ? promptFa
      : `[${spec.year} · ${spec.bookletCode} · Q${qNum}] ${promptFa}`;

    // Phase 7 honest language disclosure:
    // English items have authentic English stems/options but Persian step-by-step solutions;
    // Persian technical items currently have Persian prompts and solutions only (no English translation yet).
    const translationStatus = english ? 'en_stem_fa_solution' : 'fa_only';
    const availableLanguages: readonly ('fa' | 'en')[] = english ? ['en', 'fa'] : ['fa'];

    return {
      id: `q_${spec.year}_${qNum}`,
      missionId: `k${spec.year}_${subjectId}`,
      year: spec.year,
      bookletCode: spec.bookletCode,
      questionNumber: qNum,
      subjectId,
      pdfPage,
      figureBand: flags?.fig,
      passageId: passage?.id,
      passageTitleFa: passage?.titleFa,
      passageTitleEn: passage?.titleEn,
      passageSummaryFa: passage?.summaryFa,
      passageCrop: passage?.crop,
      promptFa,
      promptEn,
      english,
      optionsFa,
      optionsEn: optionsFa,
      correctChoice,
      solutionFa,
      solutionEn: solutionFa,
      examTipFa,
      examTipEn: examTipFa,
      facultyId: lessonMeta.facultyId,
      lessonId: lessonMeta.lessonId,
      chapterId: flags?.ch,
      facultyNameFa: lessonMeta.facultyNameFa,
      facultyNameEn: lessonMeta.facultyNameEn,
      lessonTitleFa: lessonMeta.lessonTitleFa,
      lessonTitleEn: lessonMeta.lessonTitleEn,
      curriculumAdded: flags?.added,
      passageDirectionsEn: passage?.directionsEn,
      passageBodyEn: passage?.bodyEn,
      englishPartLabel: flags?.partLabel,
      englishDirectionsEn: flags?.directionsEn,
      englishStemEn: flags?.stemEn,
      englishTargetWord: flags?.targetWord,
      englishBlankNumber: flags?.blankNum,
      nativeCard: flags?.nativeCard,
      techTopic: flags?.techTopic,
      nativeDiagramId: flags?.diagramId,
      availableLanguages,
      translationStatus,
      keyAlignmentStatus,
    };
  });
}

/**
 * Complete 1,560-question archive of Civil Engineering M.Sc. (Code 1264) official
 * Sanjesh booklets spanning all 12 years (1405–1394):
 * 1405 (110) + 1404 (110) + 1403 (130) + 1402 (130) + 1401 (135) + 1400 (135)
 * + 1399..1394 (6 × 135 = 810) = 1,560.
 */
export const ARSHAD_1264_QUESTIONS: readonly ArshadExtractedQuestion[] = YEAR_BANKS.flatMap(
  expandYearBank
);

export const ARSHAD_1264_QUESTION_MAP: Readonly<Record<string, ArshadExtractedQuestion>> =
  Object.fromEntries(ARSHAD_1264_QUESTIONS.map((q) => [q.id, q]));

export function getArshadQuestionsByYear(
  year: ArshadExamYear['year']
): readonly ArshadExtractedQuestion[] {
  return ARSHAD_1264_QUESTIONS.filter((q) => q.year === year);
}

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
function toFaNum(val: number | string): string {
  return String(val).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

const SUBJECT_PLAYBOOK: Readonly<
  Record<
    ArshadSubjectId,
    {
      readonly introFa: string;
      readonly introEn: string;
      readonly strategyFa: string;
      readonly strategyEn: string;
      readonly hintFa: string;
      readonly hintEn: string;
    }
  >
> = {
  english: {
    introFa: 'پوشش کامل تمام سؤالات واژگان، کلوزتست و ۳ متن درک مطلب دفترچهٔ رسمی زبان ارشد عمران با نمایش متن اصلی دفترچه و ترجمه و تحلیل تشریحی.',
    introEn: 'Complete official Code 1264 vocabulary, cloze test, and 3 civil-engineering reading passages with PDF excerpts & step-by-step explanations.',
    strategyFa: 'در واژگان به حرف اضافهٔ پس از جای خالی و بار معنایی جمله، و در درک مطلب به کلمات کلیدی و ارجاع ضمایر دقت کنید.',
    strategyEn: 'Check adjacent prepositions and sentence polarity in vocabulary, and anchor reading answers on paragraph keywords.',
    hintFa: 'برای سؤالات کلوزتست و درک مطلب، باکس «متن رسمی دفترچه» را باز کنید تا دقیقاً متن و کلمات خط‌کشی‌شدهٔ سنجش را ببینید.',
    hintEn: 'Expand the official booklet passage box on cloze and reading items to inspect underlined words and markers.',
  },
  math: {
    introFa: 'پوشش کامل تمام ۱۵ سؤال ریاضی عمومی ۱ و ۲ و معادلات دیفرانسیل همین دوره؛ حل سریع با روش‌های میانبر کنکوری.',
    introEn: 'Complete coverage of all 15 Calculus I/II and Differential Equations items from this official booklet.',
    strategyFa: 'از تقریب‌های تیلور، استرلینگ، قضایای دیورژانس/گرین و خواص مشتق‌گیری لاپلاس برای حل زیر ۹۰ ثانیه استفاده کنید.',
    strategyEn: 'Use Taylor/Stirling expansions, Divergence/Green theorems, and Laplace properties for sub-90s solutions.',
    hintFa: 'پیش از محاسبهٔ مستقیم، تقارن دامنه، حالت خاص $z=0$ و خواص تبدیل لاپلاس را بسنجید.',
    hintEn: 'Check symmetry, trivial roots, and Laplace transform properties before brute-force algebra.',
  },
  solids: {
    introFa: 'پوشش کامل تمام سؤالات مقاومت مصالح و تحلیل سازه‌های ۱ همین دفترچه به همراه شکل‌های رسمی سنجش و اتصال به فصول دانشگاه.',
    introEn: 'Complete Mechanics of Materials & Structural Analysis items with official booklet figures and university lesson links.',
    strategyFa: 'قانون هوک تعمیم‌یافته، دایرهٔ مور سه‌بعدی، خط تأثیر مولر–برسلو و سازگاری تغییرشکل‌ها را در واحدهای SI پایدار بنویسید.',
    strategyEn: 'Apply generalized Hooke law, 3D Mohr circle, Müller-Breslau influence lines, and compatibility consistently.',
    hintFa: 'در سؤالات شکل‌دار، شکل رسمی دفترچه مستقیماً روی کارت سؤال نمایش داده می‌شود و می‌توانید کل صفحه را هم ببینید.',
    hintEn: 'Official booklet diagrams render inline on each figure question with a one-click full-page toggle.',
  },
  geotech: {
    introFa: 'پوشش کامل تمام سؤالات مکانیک خاک و پی‌سازی همین دوره؛ شامل روابط فازی، تراوش، تنش مؤثر، تحکیم، مقاومت برشی و پی.',
    introEn: 'Complete Soil Mechanics & Foundation Engineering items spanning phase relations, seepage, consolidation, shear & footings.',
    strategyFa: 'اتحاد $Se=G_s w$، نسبت $t \\propto H_{dr}^2 / C_v$ و رابطهٔ تنش کل و مؤثر در آزمایش سه‌محوری CU/CD را معیار حل قرار دهید.',
    strategyEn: 'Anchor on $Se=G_s w$, drainage path scaling $t \\propto H_{dr}^2/C_v$, and total vs. effective triaxial stresses.',
    hintFa: 'در تحکیم به یک‌طرفه یا دوطرفه بودن زهکشی و در مقاومت برشی به علامت فشار آب حفره‌ای $u_f$ دقت کنید.',
    hintEn: 'Verify 1-way vs. 2-way drainage in consolidation and the sign of excess pore pressure $u_f$ in CU tests.',
  },
  fluids: {
    introFa: 'پوشش کامل تمام سؤالات مکانیک سیالات و هیدرولیک همین دوره؛ شامل هیدرواستاتیک، سینماتیک، مومنتوم، لوله و کانال باز.',
    introEn: 'Complete Fluid Mechanics & Hydraulics items spanning hydrostatics, kinematics, momentum, pipes & open channels.',
    strategyFa: 'در کانال‌ها به شیب کف ($\\cos\\theta$) و نوع جریان زیربحرانی/فوق‌بحرانی و در هیدرواستاتیک به فشار نسبی سطح آزاد توجه کنید.',
    strategyEn: 'Account for bed slope ($\\cos\\theta$) in steep channels, subcritical/supercritical controls, and free-surface datum.',
    hintFa: 'تراز مبدأ برنولی را محل خروج به اتمسفر بگیرید و بی‌بعد بودن ضریب دارسی و عدد فرود را فراموش نکنید.',
    hintEn: 'Measure Bernoulli head to the atmospheric exit and check dimensional consistency.',
  },
  design: {
    introFa: 'پوشش کامل تمام سؤالات طراحی سازه‌های فولادی (مبحث دهم)، بتنی (مبحث نهم) و راه‌سازی و روسازی (نشریه ۴۱۵) همین دوره.',
    introEn: 'Complete Steel (INBC Ch. 10), Concrete (INBC Ch. 9), and Highway/Pavement Design (Pub. 415) questions for this year.',
    strategyFa: 'بندهای سقف آیین‌نامه‌ای (مانند $F\'_{nt} \\le F_{nt}$، $\\sqrt{A_2/A_1} \\le 2$ و $L_s = V^3/(27.5 R_c)$) تعیین‌کنندهٔ پاسخ دقیق هستند.',
    strategyEn: 'Code caps ($F\'_{nt}\\le F_{nt}$, $\\sqrt{A_2/A_1}\\le 2$, $L_s=V^3/(27.5R_c)$) decide the exact answer.',
    hintFa: 'سقف‌های آیین‌نامه‌ای، واحد سرعت ($\\text{km/h}$) و تفاوت ضریب $K$ طراحی با تئوری را کنترل کنید.',
    hintEn: 'Verify code upper caps, speed units (km/h), and design vs. theoretical $K$ factors.',
  },
};

function buildMissions(): readonly ArshadMissionSpec[] {
  const missions: ArshadMissionSpec[] = [];

  for (const exam of ARSHAD_1264_EXAMS) {
    for (const slice of exam.subjects) {
      const qs = ARSHAD_1264_QUESTIONS.filter(
        (q) => q.year === exam.year && q.subjectId === slice.subjectId
      );
      if (qs.length === 0) continue;

      // Prefer a text-self-contained question (no diagram required) for the worked example intro
      const sample = qs.find((q) => !q.figureBand && !q.passageCrop) ?? qs[0];
      const subj = ARSHAD_1264_SUBJECT_MAP[slice.subjectId];
      const book = SUBJECT_PLAYBOOK[slice.subjectId];
      const missionId = `k${exam.year}_${slice.subjectId}`;

      const faSteps = sample.solutionFa
        .split(/(?<=[.!؟])\s+|\n+/)
        .map((line) => line.trim())
        .filter(Boolean);
      const steps = (faSteps.length ? faSteps : [sample.solutionFa]).slice(0, 3).map((line) => ({
        fa: line,
        en: line,
      }));

      missions.push({
        id: missionId,
        year: exam.year,
        bookletCode: exam.bookletCode,
        subjectId: slice.subjectId,
        title: [
          `${subj.shortFa} کنکور ${toFaNum(exam.year)} (${toFaNum(qs.length)} سؤال)`,
          `${exam.year} Konkoor · ${subj.shortEn} (${qs.length} Qs)`,
        ],
        facultyId: sample.facultyId,
        lessonId: sample.lessonId,
        chapterId: sample.chapterId,
        notesFa: [
          `دفترچهٔ رسمی ${exam.bookletCode} — پوشش ۱۰۰٪ سؤالات شمارهٔ ${toFaNum(slice.from)} تا ${toFaNum(slice.to)} (${toFaNum(qs.length)} سؤال کامل) · ${book.introFa}`,
          book.strategyFa,
        ],
        notesEn: [
          `Official Booklet ${exam.bookletCode} — 100% coverage of Q${slice.from}–Q${slice.to} (${qs.length} full questions) · ${book.introEn}`,
          book.strategyEn,
        ],
        hintFa: `${book.hintFa} · نکتهٔ کلیدی نمونه: ${sample.examTipFa}`,
        hintEn: `${book.hintEn} · Key tip: ${sample.examTipEn}`,
        worked: {
          titleFa: `نمونهٔ تشریحی از کنکور ${toFaNum(exam.year)} (سؤال ${toFaNum(sample.questionNumber)})`,
          titleEn: `Worked Sample · ${exam.year} Konkoor (Q${sample.questionNumber})`,
          givenFa: sample.promptFa,
          givenEn: sample.promptEn,
          steps,
          answerFa: `${exam.keyStatus === 'solved_from_booklet' ? 'پاسخ تشریحی دفترچه' : 'پاسخ رسمی سنجش'}: گزینهٔ ${toFaNum(sample.correctChoice)} (${sample.optionsFa[sample.correctChoice - 1]}) — ${sample.examTipFa}`,
          answerEn: `${exam.keyStatus === 'solved_from_booklet' ? 'Booklet Solved Key' : 'Official Sanjesh Key'}: Choice ${sample.correctChoice} (${sample.optionsEn[sample.correctChoice - 1]}) — ${sample.examTipEn}`,
        },
        questionIds: qs.map((q) => q.id),
      });
    }
  }

  return missions;
}

/**
 * 72 guided Konkoor missions (12 years × 6 subjects) wired directly into Learning Journey,
 * collectively covering all 1,560 official questions across 1405–1394.
 */
export const ARSHAD_1264_MISSIONS: readonly ArshadMissionSpec[] = buildMissions();

export const ARSHAD_1264_MISSION_MAP: Readonly<Record<string, ArshadMissionSpec>> =
  Object.fromEntries(ARSHAD_1264_MISSIONS.map((m) => [m.id, m]));

export function getArshadMissionIdsForYear(year: ArshadExamYear['year']): readonly string[] {
  return ARSHAD_1264_MISSIONS.filter((m) => m.year === year).map((m) => m.id);
}
