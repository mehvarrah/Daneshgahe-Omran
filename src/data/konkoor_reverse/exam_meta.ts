import type { ArchiveBooklet, ExamRegime, SubjectId, SubjectMeta } from '../../contracts/konkoor_reverse';
import { ARSHAD_1264_EXAMS } from '../arshad/arshad_1264_exams';

/**
 * Subject metadata aligned with Daneshgahe Omran's academic blue/slate palette.
 */
export const SUBJECTS: SubjectMeta[] = [
  {
    id: 'english',
    name: 'زبان عمومی و تخصصی',
    shortName: 'زبان',
    subtitle: 'واژگان، کلوز و ۳ درک مطلب عمرانی',
    color: '#0066D6',
    softBg: '#E5F2FF',
    border: '#B8D8F8',
    qCount1404_1405: 25,
    qRange1404_1405: [1, 25],
    qCount1402_1403: 25,
    qCount1394_1401: 30,
    recommendedMinutes110Q: 35,
  },
  {
    id: 'math',
    name: 'ریاضیات مهندسی و عمومی',
    shortName: 'ریاضی',
    subtitle: 'ریاضی ۱ و ۲ و معادلات دیفرانسیل',
    color: '#155CAF',
    softBg: '#E8F0FA',
    border: '#BDD1EA',
    qCount1404_1405: 15,
    qRange1404_1405: [26, 40],
    qCount1402_1403: 15,
    qCount1394_1401: 15,
    recommendedMinutes110Q: 35,
  },
  {
    id: 'solids',
    name: 'مکانیک جامدات',
    shortName: 'جامدات',
    subtitle: 'مقاومت مصالح و تحلیل سازه‌ها ۱',
    color: '#3B556E',
    softBg: '#EDF2F7',
    border: '#CBD5E1',
    qCount1404_1405: 15,
    qRange1404_1405: [41, 55],
    qCount1402_1403: 20,
    qCount1394_1401: 20,
    recommendedMinutes110Q: 35,
  },
  {
    id: 'geotech',
    name: 'مکانیک خاک و پی‌سازی',
    shortName: 'خاک و پی',
    subtitle: 'تحکیم، برش، دیوار حائل، ظرفیت باربری و شمع',
    color: '#9A5B13',
    softBg: '#FBF2E6',
    border: '#E9CFAF',
    qCount1404_1405: 15,
    qRange1404_1405: [56, 70],
    qCount1402_1403: 20,
    qCount1394_1401: 20,
    recommendedMinutes110Q: 30,
  },
  {
    id: 'fluids',
    name: 'مکانیک سیالات و هیدرولیک',
    shortName: 'سیالات',
    subtitle: 'هیدرواستاتیک، برنولی، لوله و کانال باز',
    color: '#0D6E7A',
    softBg: '#E6F4F6',
    border: '#B5DCE0',
    qCount1404_1405: 15,
    qRange1404_1405: [71, 85],
    qCount1402_1403: 20,
    qCount1394_1401: 20,
    recommendedMinutes110Q: 30,
  },
  {
    id: 'design',
    name: 'طراحی (فولاد، بتن، راه)',
    shortName: 'طراحی',
    subtitle: 'فولادی ۱ و ۲، بتنی ۱ و ۲، راه‌سازی و روسازی',
    color: '#7C4D3A',
    softBg: '#F7EFEA',
    border: '#E0C7BC',
    qCount1404_1405: 25,
    qRange1404_1405: [86, 110],
    qCount1402_1403: 30,
    qCount1394_1401: 30,
    recommendedMinutes110Q: 55,
  },
];

export const SUBJECT_MAP: Record<SubjectId, SubjectMeta> = SUBJECTS.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<SubjectId, SubjectMeta>
);

export const EXAM_REGIMES: ExamRegime[] = [
  {
    id: '1394-1401',
    yearsLabel: '۱۳۹۴ تا ۱۴۰۱',
    totalQuestions: 135,
    durationMinutes: 250,
    minutesPerQuestion: 1.85,
    notes: 'دوره کلاسیک با ۳۰ سؤال زبان و ۲۰ سؤال برای هر درس تخصصی.',
    counts: {
      english: 30,
      math: 15,
      solids: 20,
      geotech: 20,
      fluids: 20,
      design: 30,
    },
  },
  {
    id: '1402-1403',
    yearsLabel: '۱۴۰۲ تا ۱۴۰۳',
    totalQuestions: 130,
    durationMinutes: 250,
    minutesPerQuestion: 1.92,
    notes: 'حذف ۵ سؤال تخصصی/کلوز زبان (۳۰ ← ۲۵) با حفظ زمان کل ۲۵۰ دقیقه.',
    counts: {
      english: 25,
      math: 15,
      solids: 20,
      geotech: 20,
      fluids: 20,
      design: 30,
    },
  },
  {
    id: '1404-1405',
    yearsLabel: '۱۴۰۴ تا ۱۴۰۵',
    totalQuestions: 110,
    durationMinutes: 220,
    minutesPerQuestion: 2.0,
    notes: 'فرمت فعلی: سهم ریاضی از ۱۱٫۱٪ به ۱۳٫۶٪ افزایش یافته و هر سؤال دقیقاً ۲ دقیقه زمان دارد.',
    counts: {
      english: 25,
      math: 15,
      solids: 15,
      geotech: 15,
      fluids: 15,
      design: 25,
    },
  },
];

/**
 * Derived directly from Daneshgahe Omran's single-source-of-truth ARSHAD_1264_EXAMS.
 */
export const ARCHIVE_BOOKLETS: ArchiveBooklet[] = ARSHAD_1264_EXAMS.map((exam) => {
  const keyedCount = exam.answerKey.filter((k) => k !== null).length;
  const keyComplete = keyedCount === exam.totalQuestions;
  const toFa = (n: number) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
  return {
    year: exam.year,
    dateLabel: exam.dateFa,
    controlCode: exam.bookletCode,
    totalQuestions: exam.totalQuestions,
    durationMinutes: exam.durationMinutes,
    pages: exam.bookletPages,
    bookletFile: exam.bookletPdfUrl,
    keyFile: exam.keyPdfUrl,
    keyCoverage: keyComplete
      ? `۱ تا ${toFa(exam.totalQuestions)} (کامل)`
      : `۱ تا ${toFa(keyedCount)} (بخشی از کلید در PDF خالی است)`,
    keyComplete,
  };
});
