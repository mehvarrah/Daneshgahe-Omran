import {
  ARSHAD_1264_EXAMS,
  ARSHAD_1264_SUBJECT_MAP,
  type ArshadExamYear,
  type ArshadSubjectId,
} from './arshad_1264_exams';
import { ARSHAD_1264_QUESTIONS_RECENT } from './arshad_1264_q_recent';
import { ARSHAD_1264_QUESTIONS_ARCHIVE } from './arshad_1264_q_archive';
import type { ArshadExtractedQuestion, ArshadMissionSpec } from './arshad_1264_q_types';

export type { ArshadExtractedQuestion, ArshadMissionSpec } from './arshad_1264_q_types';

/**
 * All 72 verbatim extracted Civil Engineering M.Sc. (Code 1264) questions
 * spanning 6 official years (1405–1400) × 6 exam subjects × 2 questions each.
 */
export const ARSHAD_1264_QUESTIONS: readonly ArshadExtractedQuestion[] = [
  ...ARSHAD_1264_QUESTIONS_RECENT,
  ...ARSHAD_1264_QUESTIONS_ARCHIVE,
];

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
    introFa: 'سؤالات واژگان و درک ساختار دفترچهٔ رسمی زبان ارشد عمران با تمرکز بر همایندها و بافت جملات علمی-مهندسی.',
    introEn: 'Official Code 1264 vocabulary & collocation items focused on academic and civil engineering prose.',
    strategyFa: 'قبل از ترجمهٔ تک‌واژه‌ای، حرف اضافهٔ پس از جای خالی و بار معنایی مثبت/منفی جمله را بررسی کنید.',
    strategyEn: 'Check the preposition after the blank and sentence polarity before translating individual options.',
    hintFa: 'به همایندهای ثابت آکادمیک و حروف اضافهٔ متصل به جای خالی دقت کنید.',
    hintEn: 'Look closely at academic collocations and prepositions adjacent to the blank.',
  },
  math: {
    introFa: 'سؤالات منتخب ریاضی عمومی ۱ و ۲ و معادلات دیفرانسیل از دفترچهٔ رسمی همین سال؛ حل سریع با روش‌های میانبر کنکوری.',
    introEn: 'Selected Calculus I/II and Differential Equations items from this official booklet with exam-speed methods.',
    strategyFa: 'از تقریب‌های تیلور، استرلینگ، قضایای دیورژانس/گرین و خواص مشتق‌گیری لاپلاس برای حل زیر ۹۰ ثانیه استفاده کنید.',
    strategyEn: 'Use Taylor/Stirling expansions, Divergence/Green theorems, and Laplace properties for sub-90s solutions.',
    hintFa: 'پیش از محاسبهٔ مستقیم، تقارن دامنه، حالت خاص $z=0$ و خواص لاپلاس را بسنجید.',
    hintEn: 'Check symmetry, trivial roots ($z=0$), and Laplace differentiation rules before brute-force algebra.',
  },
  solids: {
    introFa: 'سؤالات منتخب مقاومت مصالح و تحلیل سازه‌های ۱ از دفترچهٔ رسمی کنکور؛ متصل به فصل‌های تعاملی مک‌موویز و تحلیل سازه.',
    introEn: 'Official Mechanics of Materials & Structural Analysis items linked directly to MecMovies & Structural Analysis lessons.',
    strategyFa: 'قانون هوک تعمیم‌یافته، دایرهٔ مور سه‌بعدی، کرنش قطر و نسبت $I/A^2$ را در واحدهای SI پایدار بنویسید.',
    strategyEn: 'Apply generalized Hooke law, 3D Mohr circle checks, diagonal strain, and SI consistency carefully.',
    hintFa: 'تفاوت تنش برشی داخل صفحه با مطلق سه‌بعدی و تفاوت تغییر طول نسبی با مطلق را بررسی کنید.',
    hintEn: 'Distinguish in-plane vs. absolute 3D max shear, and relative strain vs. absolute elongation.',
  },
  geotech: {
    introFa: 'سؤالات منتخب مکانیک خاک و پی‌سازی از دفترچهٔ رسمی همین سال؛ شامل روابط فازی، تحکیم ترزاقی و مقاومت برشی.',
    introEn: 'Official Soil Mechanics & Foundation Engineering items covering phase relations, consolidation, and shear strength.',
    strategyFa: 'اتحاد $Se=G_s w$، نسبت $t \\propto H_{dr}^2 / C_v$ و رابطهٔ تنش کل و مؤثر در آزمایش سه‌محوری CU/CD را معیار حل قرار دهید.',
    strategyEn: 'Anchor on $Se=G_s w$, drainage path scaling $t \\propto H_{dr}^2/C_v$, and total vs. effective triaxial stresses.',
    hintFa: 'در تحکیم به یک‌طرفه یا دوطرفه بودن زهکشی و در مقاومت برشی به علامت فشار آب حفره‌ای $u_f$ دقت کنید.',
    hintEn: 'Verify 1-way vs. 2-way drainage in consolidation and the sign of excess pore pressure $u_f$ in CU tests.',
  },
  fluids: {
    introFa: 'سؤالات منتخب مکانیک سیالات و هیدرولیک از دفترچهٔ رسمی همین سال؛ شامل هیدرواستاتیک، لوله‌ها و کانال‌های روباز.',
    introEn: 'Official Fluid Mechanics & Hydraulics items spanning hydrostatics, pipe networks, and open channels.',
    strategyFa: 'در کانال‌ها به شیب کف ($\\cos\\theta$) و نوع جریان زیربحرانی/فوق‌بحرانی و در لوله‌های موازی به $1/\\sqrt{f_e}$ توجه کنید.',
    strategyEn: 'Account for bed slope ($\\cos\\theta$) in steep channels and $1/\\sqrt{f_e}$ summation in parallel pipes.',
    hintFa: 'تراز مبدأ برنولی را محل خروج به اتمسفر بگیرید و بی‌بعد بودن ضریب دارسی را فراموش نکنید.',
    hintEn: 'Measure Bernoulli head to the atmospheric exit and check dimensional consistency.',
  },
  design: {
    introFa: 'سؤالات منتخب طراحی سازه‌های فولادی (مبحث دهم)، بتنی (مبحث نهم) و راه‌سازی (نشریه ۴۱۵) از دفترچهٔ رسمی کنکور.',
    introEn: 'Official Steel (INBC Ch. 10), Concrete (INBC Ch. 9), and Highway Design (Pub. 415) exam questions.',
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
      const pair = ARSHAD_1264_QUESTIONS.filter(
        (q) => q.year === exam.year && q.subjectId === slice.subjectId
      );
      if (pair.length < 2) continue;
      const [q1, q2] = pair;
      const subj = ARSHAD_1264_SUBJECT_MAP[slice.subjectId];
      const book = SUBJECT_PLAYBOOK[slice.subjectId];
      const missionId = `k${exam.year}_${slice.subjectId}`;

      const faSteps = q1.solutionFa
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const enSteps = q1.solutionEn
        .split(/(?<=\.)\s+/)
        .map((line) => line.trim())
        .filter(Boolean);

      missions.push({
        id: missionId,
        year: exam.year,
        bookletCode: exam.bookletCode,
        subjectId: slice.subjectId,
        title: [
          `${subj.shortFa} کنکور ${toFaNum(exam.year)}`,
          `${exam.year} Konkoor · ${subj.shortEn}`,
        ],
        facultyId: q1.facultyId,
        lessonId: q1.lessonId,
        chapterId: q1.chapterId,
        notesFa: [
          `دفترچهٔ رسمی ${exam.bookletCode} (سؤالات شمارهٔ ${toFaNum(q1.questionNumber)} و ${toFaNum(q2.questionNumber)}) — ${book.introFa}`,
          book.strategyFa,
        ],
        notesEn: [
          `Official Booklet ${exam.bookletCode} (Q${q1.questionNumber} & Q${q2.questionNumber}) — ${book.introEn}`,
          book.strategyEn,
        ],
        hintFa: `${book.hintFa} · نکتهٔ کلیدی این گام: ${q1.examTipFa}`,
        hintEn: `${book.hintEn} · Key tip: ${q1.examTipEn}`,
        worked: {
          titleFa: `مرور تشریحی نمونهٔ واقعی کنکور ${toFaNum(exam.year)} (سؤال ${toFaNum(q1.questionNumber)})`,
          titleEn: `Worked Example · ${exam.year} Konkoor (Q${q1.questionNumber})`,
          givenFa: q1.promptFa,
          givenEn: q1.promptEn,
          steps: faSteps.slice(0, 3).map((faLine, idx) => ({
            fa: faLine,
            en: enSteps[idx] ?? enSteps[enSteps.length - 1] ?? q1.solutionEn,
          })),
          answerFa: `پاسخ رسمی سنجش: گزینهٔ ${toFaNum(q1.correctChoice)} (${q1.optionsFa[q1.correctChoice - 1]}) — ${q1.examTipFa}`,
          answerEn: `Official Sanjesh Key: Choice ${q1.correctChoice} (${q1.optionsEn[q1.correctChoice - 1]}) — ${q1.examTipEn}`,
        },
        questionIds: [q1.id, q2.id],
      });
    }
  }

  return missions;
}

/**
 * 36 guided Konkoor missions (6 years × 6 subjects) wired directly into Learning Journey.
 */
export const ARSHAD_1264_MISSIONS: readonly ArshadMissionSpec[] = buildMissions();

export const ARSHAD_1264_MISSION_MAP: Readonly<Record<string, ArshadMissionSpec>> =
  Object.fromEntries(ARSHAD_1264_MISSIONS.map((m) => [m.id, m]));

export function getArshadMissionIdsForYear(year: ArshadExamYear['year']): readonly string[] {
  return ARSHAD_1264_MISSIONS.filter((m) => m.year === year).map((m) => m.id);
}
