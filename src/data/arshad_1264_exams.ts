export type ArshadChoice = 1 | 2 | 3 | 4;

export type ArshadSubjectId =
  | 'english'
  | 'math'
  | 'solids'
  | 'geotech'
  | 'fluids'
  | 'design';

export type ArshadKeyStatus = 'final' | 'preliminary' | 'solved_from_booklet';

export interface ArshadSubjectMeta {
  readonly id: ArshadSubjectId;
  readonly shortFa: string;
  readonly shortEn: string;
  readonly titleFa: string;
  readonly titleEn: string;
  readonly scopeFa: string;
  readonly scopeEn: string;
  readonly primaryFacultyId: string;
  readonly relatedFacultyIds: readonly string[];
}

export interface ArshadExamSubjectSlice {
  readonly subjectId: ArshadSubjectId;
  readonly from: number;
  readonly to: number;
  readonly pdfPage: number;
}

export interface ArshadExamYear {
  readonly year:
    | 1405
    | 1404
    | 1403
    | 1402
    | 1401
    | 1400
    | 1399
    | 1398
    | 1397
    | 1396
    | 1395
    | 1394;
  readonly bookletCode: string;
  readonly dateFa: string;
  readonly dateEn: string;
  readonly totalQuestions: number;
  readonly durationMinutes: number;
  readonly bookletPages: number;
  readonly bookletPdfUrl: string;
  readonly keyPdfUrl: string;
  readonly keyStatus: ArshadKeyStatus;
  readonly keyNoteFa?: string;
  readonly keyNoteEn?: string;
  readonly subjects: readonly ArshadExamSubjectSlice[];
  readonly answerKey: readonly (ArshadChoice | null)[];
}

export interface ArshadSubdiscipline {
  readonly id: string;
  readonly titleFa: string;
  readonly titleEn: string;
  readonly weights: Readonly<Record<ArshadSubjectId, number>>;
}

export const ARSHAD_1264_SUBJECTS: readonly ArshadSubjectMeta[] = [
  {
    id: 'english',
    shortFa: 'زبان انگلیسی',
    shortEn: 'English',
    titleFa: 'زبان عمومی و تخصصی (انگلیسی)',
    titleEn: 'General & Civil Engineering English',
    scopeFa: 'واژگان، کلوزتست و درک مطلب تخصصی عمران',
    scopeEn: 'Vocabulary, cloze test & civil engineering reading passages',
    primaryFacultyId: 'fac13',
    relatedFacultyIds: ['fac13'],
  },
  {
    id: 'math',
    shortFa: 'ریاضیات',
    shortEn: 'Mathematics',
    titleFa: 'ریاضیات (عمومی ۱ و ۲، معادلات دیفرانسیل)',
    titleEn: 'Engineering Mathematics & ODEs',
    scopeFa: 'حسابان، سری‌ها، انتگرال‌های چندگانه و خطی، معادلات دیفرانسیل و لاپلاس',
    scopeEn: 'Calculus I & II, series, vector calculus, ODEs & Laplace transforms',
    primaryFacultyId: 'fac12',
    relatedFacultyIds: ['fac12'],
  },
  {
    id: 'solids',
    shortFa: 'مکانیک جامدات',
    shortEn: 'Solid Mechanics',
    titleFa: 'مکانیک جامدات (مقاومت مصالح، تحلیل سازه‌های ۱)',
    titleEn: 'Mechanics of Materials & Structural Analysis I',
    scopeFa: 'تنش و کرنش، خمش، برش، پیچش، دایره مور، خطوط تأثیر و تحلیل سازه‌های نامعین',
    scopeEn: 'Stress/strain, torsion, bending, Mohr circle, influence lines & indeterminate frames',
    primaryFacultyId: 'fac02',
    relatedFacultyIds: ['fac01', 'fac02'],
  },
  {
    id: 'geotech',
    shortFa: 'خاک و پی‌سازی',
    shortEn: 'Geotechnics',
    titleFa: 'مکانیک خاک و پی‌سازی',
    titleEn: 'Soil Mechanics & Foundation Engineering',
    scopeFa: 'روابط وزنی‌حجمی، طبقه‌بندی، تراوش، تنش مؤثر، تحکیم، مقاومت برشی، دیوار حائل و پی',
    scopeEn: 'Phase relations, classification, seepage, consolidation, shear strength, walls & footings',
    primaryFacultyId: 'fac03',
    relatedFacultyIds: ['fac03'],
  },
  {
    id: 'fluids',
    shortFa: 'سیالات و هیدرولیک',
    shortEn: 'Fluids & Hydraulics',
    titleFa: 'مکانیک سیالات و هیدرولیک',
    titleEn: 'Fluid Mechanics & Open-Channel Hydraulics',
    scopeFa: 'هیدرواستاتیک، سینماتیک و دینامیک سیالات، تحلیل ابعادی، جریان در لوله و کانال باز',
    scopeEn: 'Hydrostatics, fluid dynamics, dimensional analysis, pipe flow & open channels',
    primaryFacultyId: 'fac08',
    relatedFacultyIds: ['fac08'],
  },
  {
    id: 'design',
    shortFa: 'طراحی سازه و راه',
    shortEn: 'Design & Roads',
    titleFa: 'طراحی (فولاد ۱ و ۲، بتن ۱ و ۲، راه‌سازی و روسازی)',
    titleEn: 'Steel, Reinforced Concrete & Highway/Pavement Design',
    scopeFa: 'مبحث دهم و نهم مقررات ملی، اتصالات، تیر و ستون، قوس‌های مسیر و طرح روسازی',
    scopeEn: 'Steel & RC member/connection design, geometric alignment & asphalt pavement mix',
    primaryFacultyId: 'fac06',
    relatedFacultyIds: ['fac06', 'fac05', 'fac04'],
  },
] as const;

export const ARSHAD_1264_SUBJECT_MAP: Readonly<Record<ArshadSubjectId, ArshadSubjectMeta>> = {
  english: ARSHAD_1264_SUBJECTS[0],
  math: ARSHAD_1264_SUBJECTS[1],
  solids: ARSHAD_1264_SUBJECTS[2],
  geotech: ARSHAD_1264_SUBJECTS[3],
  fluids: ARSHAD_1264_SUBJECTS[4],
  design: ARSHAD_1264_SUBJECTS[5],
};

/**
 * Official Code 1264 (مهندسی عمران) subject coefficient matrix by M.Sc. sub-discipline.
 */
export const ARSHAD_1264_SUBDISCIPLINES: readonly ArshadSubdiscipline[] = [
  {
    id: 'structures',
    titleFa: 'مهندسی سازه',
    titleEn: 'Structural Engineering',
    weights: { english: 1, math: 2, solids: 3, geotech: 1, fluids: 1, design: 4 },
  },
  {
    id: 'earthquake',
    titleFa: 'مهندسی زلزله',
    titleEn: 'Earthquake Engineering',
    weights: { english: 1, math: 3, solids: 4, geotech: 2, fluids: 0, design: 2 },
  },
  {
    id: 'geotechnical',
    titleFa: 'مهندسی ژئوتکنیک',
    titleEn: 'Geotechnical Engineering',
    weights: { english: 1, math: 2, solids: 2, geotech: 4, fluids: 1, design: 2 },
  },
  {
    id: 'road',
    titleFa: 'مهندسی راه و ترابری',
    titleEn: 'Highway & Transportation',
    weights: { english: 1, math: 2, solids: 1, geotech: 3, fluids: 1, design: 4 },
  },
  {
    id: 'water',
    titleFa: 'مهندسی آب و سازه‌های هیدرولیکی',
    titleEn: 'Water & Hydraulic Structures',
    weights: { english: 1, math: 3, solids: 2, geotech: 1, fluids: 4, design: 1 },
  },
  {
    id: 'construction_mgmt',
    titleFa: 'مهندسی و مدیریت ساخت',
    titleEn: 'Construction Management',
    weights: { english: 2, math: 2, solids: 2, geotech: 2, fluids: 1, design: 3 },
  },
  {
    id: 'transport_traffic',
    titleFa: 'برنامه‌ریزی حمل‌ونقل',
    titleEn: 'Transportation Planning',
    weights: { english: 2, math: 3, solids: 1, geotech: 2, fluids: 1, design: 3 },
  },
] as const;

/**
 * Official Sanjesh Civil Engineering M.Sc. (کد ۱۲۶۴) exam archive (1394–1405),
 * ordered newest-first, with verified booklet page ranges and full 12-year answer keys (1,560 questions).
 * Years 1400–1405 use official Sanjesh keys; years 1394–1399 use full 135-question booklet-solved keys
 * (legacy attached key PDFs for 1394–1399 were partial / mismatched-code).
 */
export const ARSHAD_1264_EXAMS: readonly ArshadExamYear[] = [
  {
    year: 1405,
    bookletCode: '132A',
    dateFa: 'اسفند ۱۴۰۴ (نوبت ۱۴۰۵ · صبح پنج‌شنبه)',
    dateEn: '1405 Session (Code 132A)',
    totalQuestions: 110,
    durationMinutes: 220,
    bookletPages: 24,
    bookletPdfUrl: '/assets/aistudio/______-____-_____-1405_35db0933.pdf',
    keyPdfUrl: '/assets/aistudio/____-______-____-_____-1405_5bab014e.pdf',
    keyStatus: 'final',
    subjects: [
      { subjectId: 'english', from: 1, to: 25, pdfPage: 2 },
      { subjectId: 'math', from: 26, to: 40, pdfPage: 5 },
      { subjectId: 'solids', from: 41, to: 55, pdfPage: 9 },
      { subjectId: 'geotech', from: 56, to: 70, pdfPage: 13 },
      { subjectId: 'fluids', from: 71, to: 85, pdfPage: 16 },
      { subjectId: 'design', from: 86, to: 110, pdfPage: 19 },
    ],
    answerKey: [
      2, 1, 3, 1, 4, 4, 2, 3, 1, 3,
      2, 3, 1, 2, 1, 4, 3, 2, 4, 3,
      1, 3, 4, 2, 3, 4, 1, 2, 3, 1,
      2, 4, 3, 3, 1, 2, 4, 1, 3, 2,
      3, 2, 4, 1, 4, 2, 1, 4, 2, 3,
      2, 3, 2, 1, 4, 4, 2, 4, 1, 4,
      1, 3, 2, 1, 4, 2, 4, 2, 1, 3,
      3, 2, 1, 3, 4, 4, 2, 1, 1, 3,
      2, 4, 2, 3, 4, 1, 4, 2, 3, 4,
      1, 4, 3, 3, 2, 1, 4, 4, 1, 3,
      4, 3, 4, 2, 1, 4, 4, 2, 3, 1,
    ],
  },
  {
    year: 1404,
    bookletCode: '332C',
    dateFa: '۱۴۰۳/۱۲/۰۲ (نوبت ۱۴۰۴ · صبح پنج‌شنبه)',
    dateEn: '1404 Session (Code 332C)',
    totalQuestions: 110,
    durationMinutes: 220,
    bookletPages: 28,
    bookletPdfUrl: '/assets/aistudio/_____-____-_____-1404_dfa6d626.pdf',
    keyPdfUrl: '/assets/aistudio/____-______-____-_____-1404_9e705c56.pdf',
    keyStatus: 'final',
    subjects: [
      { subjectId: 'english', from: 1, to: 25, pdfPage: 2 },
      { subjectId: 'math', from: 26, to: 40, pdfPage: 6 },
      { subjectId: 'solids', from: 41, to: 55, pdfPage: 9 },
      { subjectId: 'geotech', from: 56, to: 70, pdfPage: 14 },
      { subjectId: 'fluids', from: 71, to: 85, pdfPage: 16 },
      { subjectId: 'design', from: 86, to: 110, pdfPage: 20 },
    ],
    answerKey: [
      4, 1, 3, 2, 3, 4, 2, 3, 1, 2,
      4, 3, 3, 1, 2, 1, 1, 4, 3, 2,
      4, 2, 4, 3, 2, 1, 4, 3, 1, 2,
      1, 2, 2, 3, 3, 3, 1, 4, 4, 2,
      1, 4, 2, 1, 3, 4, 3, 4, 2, 4,
      3, 2, 3, 1, 2, 2, 3, 2, 4, 2,
      3, 4, 1, 1, 2, 4, 1, 4, 3, 2,
      4, 1, 3, 1, 2, 3, 3, 4, 2, 1,
      2, 4, 3, 1, 1, 4, 2, 4, 3, 2,
      3, 1, 1, 4, 3, 2, 4, 2, 1, 4,
      3, 4, 1, 3, 2, 4, 2, 1, 4, 3,
    ],
  },
  {
    year: 1403,
    bookletCode: '165C',
    dateFa: '۱۴۰۲/۱۲/۰۴ (نوبت ۱۴۰۳ · صبح جمعه)',
    dateEn: '1403 Session (Code 165C)',
    totalQuestions: 130,
    durationMinutes: 250,
    bookletPages: 36,
    bookletPdfUrl: '/assets/aistudio/______-____-_____-1403_ad6d8dcd.pdf',
    keyPdfUrl: '/assets/aistudio/____-______-____-_____-1403_f342acfb.pdf',
    keyStatus: 'preliminary',
    subjects: [
      { subjectId: 'english', from: 1, to: 25, pdfPage: 2 },
      { subjectId: 'math', from: 26, to: 40, pdfPage: 6 },
      { subjectId: 'solids', from: 41, to: 60, pdfPage: 10 },
      { subjectId: 'geotech', from: 61, to: 80, pdfPage: 17 },
      { subjectId: 'fluids', from: 81, to: 100, pdfPage: 22 },
      { subjectId: 'design', from: 101, to: 130, pdfPage: 26 },
    ],
    answerKey: [
      2, 4, 1, 3, 3, 4, 1, 2, 2, 1,
      1, 4, 3, 2, 3, 2, 1, 2, 3, 3,
      1, 2, 4, 4, 1, 3, 1, 2, 2, 4,
      2, 3, 3, 2, 1, 4, 1, 4, 1, 4,
      2, 3, 4, 3, 2, 1, 4, 2, 1, 3,
      1, 4, 3, 2, 1, 3, 3, 4, 1, 4,
      3, 2, 4, 4, 2, 1, 1, 4, 3, 3,
      4, 1, 2, 4, 3, 2, 1, 4, 2, 2,
      4, 3, 1, 1, 2, 4, 1, 3, 2, 3,
      2, 4, 2, 1, 4, 2, 1, 3, 1, 2,
      1, 2, 4, 2, 3, 1, 4, 2, 3, 2,
      1, 4, 1, 4, 3, 2, 3, 4, 2, 4,
      2, 1, 4, 3, 1, 3, 2, 1, 2, 3,
    ],
  },
  {
    year: 1402,
    bookletCode: '935D',
    dateFa: '۱۴۰۱/۱۲/۱۲ (نوبت ۱۴۰۲ · عصر جمعه)',
    dateEn: '1402 Session (Code 935D)',
    totalQuestions: 130,
    durationMinutes: 250,
    bookletPages: 32,
    bookletPdfUrl: '/assets/aistudio/______-____-_____-1402_54439bd6.pdf',
    keyPdfUrl: '/assets/aistudio/____-______-____-_____-1402_3408ed4a.pdf',
    keyStatus: 'preliminary',
    subjects: [
      { subjectId: 'english', from: 1, to: 25, pdfPage: 2 },
      { subjectId: 'math', from: 26, to: 40, pdfPage: 5 },
      { subjectId: 'solids', from: 41, to: 60, pdfPage: 9 },
      { subjectId: 'geotech', from: 61, to: 80, pdfPage: 14 },
      { subjectId: 'fluids', from: 81, to: 100, pdfPage: 18 },
      { subjectId: 'design', from: 101, to: 130, pdfPage: 23 },
    ],
    answerKey: [
      4, 1, 3, 2, 2, 4, 1, 3, 3, 1,
      1, 2, 2, 3, 4, 4, 1, 1, 3, 2,
      1, 2, 3, 4, 2, 2, 2, 4, 1, 2,
      3, 2, 3, 1, 2, 1, 2, 4, 3, 3,
      1, 1, 2, 3, 4, 1, 3, 2, 2, 4,
      3, 2, 3, 1, 2, 4, 1, 4, 2, 4,
      1, 2, 3, 4, 1, 3, 1, 4, 3, 2,
      1, 3, 4, 2, 3, 2, 1, 1, 1, 4,
      3, 3, 2, 2, 1, 4, 3, 3, 1, 4,
      1, 4, 2, 3, 3, 1, 4, 1, 3, 4,
      2, 1, 3, 4, 4, 1, 3, 2, 2, 3,
      3, 1, 1, 2, 4, 3, 4, 2, 4, 1,
      3, 4, 1, 2, 2, 2, 4, 4, 1, 2,
    ],
  },
  {
    year: 1401,
    bookletCode: '665C',
    dateFa: '۱۴۰۱/۰۲/۳۰ (نوبت ۱۴۰۱ · صبح جمعه)',
    dateEn: '1401 Session (Code 665C)',
    totalQuestions: 135,
    durationMinutes: 250,
    bookletPages: 36,
    bookletPdfUrl: '/assets/aistudio/______-____-_____-1401_ef669986.pdf',
    keyPdfUrl: '/assets/aistudio/____-______-____-_____-1401_c86a5da8.pdf',
    keyStatus: 'preliminary',
    subjects: [
      { subjectId: 'english', from: 1, to: 30, pdfPage: 2 },
      { subjectId: 'math', from: 31, to: 45, pdfPage: 7 },
      { subjectId: 'solids', from: 46, to: 65, pdfPage: 10 },
      { subjectId: 'geotech', from: 66, to: 85, pdfPage: 16 },
      { subjectId: 'fluids', from: 86, to: 105, pdfPage: 20 },
      { subjectId: 'design', from: 106, to: 135, pdfPage: 24 },
    ],
    answerKey: [
      2, 3, 1, 4, 3, 2, 4, 2, 1, 1,
      3, 4, 2, 4, 1, 4, 1, 4, 3, 2,
      2, 3, 4, 1, 3, 2, 1, 3, 4, 1,
      1, 3, 1, 2, 4, 2, 1, 3, 4, 2,
      3, 4, 2, 1, 2, 2, 3, 3, 3, 4,
      1, 3, 4, 1, 2, 3, 2, 1, 2, 4,
      3, 1, 3, 4, 1, 4, 1, 3, 1, 4,
      3, 3, 4, 2, 2, 1, 4, 3, 2, 1,
      1, 4, 2, 3, 2, 3, 2, 1, 3, 1,
      4, 2, 2, 4, 1, 3, 2, 4, 1, 2,
      3, 3, 4, 4, 2, 2, 1, 4, 3, 1,
      2, 4, 1, 3, 2, 1, 2, 1, 2, 1,
      3, 2, 4, 2, 1, 1, 3, 2, 1, 4,
      4, 2, 1, 3, 2,
    ],
  },
  {
    year: 1400,
    bookletCode: '834C',
    dateFa: 'نوبت ۱۴۰۰ (صبح جمعه)',
    dateEn: '1400 Session (Code 834C)',
    totalQuestions: 135,
    durationMinutes: 250,
    bookletPages: 32,
    bookletPdfUrl: '/assets/aistudio/______-____-_____-1400_512fa81c.pdf',
    keyPdfUrl: '/assets/aistudio/____-______-____-_____-1400_452a36ab.pdf',
    keyStatus: 'preliminary',
    subjects: [
      { subjectId: 'english', from: 1, to: 30, pdfPage: 2 },
      { subjectId: 'math', from: 31, to: 45, pdfPage: 6 },
      { subjectId: 'solids', from: 46, to: 65, pdfPage: 9 },
      { subjectId: 'geotech', from: 66, to: 85, pdfPage: 15 },
      { subjectId: 'fluids', from: 86, to: 105, pdfPage: 20 },
      { subjectId: 'design', from: 106, to: 135, pdfPage: 23 },
    ],
    answerKey: [
      1, 3, 1, 4, 2, 2, 4, 4, 3, 2,
      3, 1, 4, 2, 3, 3, 2, 4, 4, 3,
      1, 2, 4, 2, 1, 3, 4, 3, 4, 2,
      2, 3, 4, 1, 3, 2, 4, 1, 2, 3,
      2, 3, 2, 2, 1, 2, 3, 1, 1, 1,
      4, 1, 4, 2, 1, 2, 2, 3, 3, 4,
      3, 3, 2, 3, 2, 1, 3, 2, 2, 3,
      4, 1, 3, 2, 4, 3, 2, 4, 1, 2,
      3, 3, 2, 4, 3, 3, 4, 1, 3, 2,
      2, 1, 4, 1, 2, 1, 3, 1, 2, 4,
      2, 3, 1, 3, 4, 4, 2, 3, 2, 4,
      3, 4, 1, 2, 3, 1, 4, 1, 2, 2,
      3, 1, 2, 4, 2, 2, 3, 4, 2, 2,
      1, 4, 2, 2, 3,
    ],
  },
  {
    year: 1399,
    bookletCode: '533B',
    dateFa: '۱۳۹۹/۰۵/۰۳ (نوبت ۱۳۹۹ · صبح جمعه)',
    dateEn: '1399 Session (Code 533B)',
    totalQuestions: 135,
    durationMinutes: 250,
    bookletPages: 32,
    bookletPdfUrl: '/assets/aistudio/1671281964_3c83c716.pdf',
    keyPdfUrl: '/assets/aistudio/arshadomran99_4828f31a.pdf',
    keyStatus: 'solved_from_booklet',
    keyNoteFa: 'کلید کامل ۱۳۵ سؤال مستقیماً از روی دفترچه رسمی 533B حل و استخراج شده است (فایل کلید قدیمی ضمیمه ناقص / مربوط به کد دفترچهٔ متفاوت بود)',
    keyNoteEn: 'Full 135-question key solved directly from official Booklet 533B (legacy attached key PDF was partial / mismatched booklet code)',
    subjects: [
      { subjectId: 'english', from: 1, to: 30, pdfPage: 2 },
      { subjectId: 'math', from: 31, to: 45, pdfPage: 6 },
      { subjectId: 'solids', from: 46, to: 65, pdfPage: 9 },
      { subjectId: 'geotech', from: 66, to: 85, pdfPage: 14 },
      { subjectId: 'fluids', from: 86, to: 105, pdfPage: 19 },
      { subjectId: 'design', from: 106, to: 135, pdfPage: 24 },
    ],
    answerKey: [
      2, 4, 2, 3, 1, 1, 3, 4, 2, 4,
      1, 4, 3, 2, 1, 4, 1, 2, 3, 1,
      1, 2, 3, 4, 1, 3, 4, 3, 2, 2,
      4, 4, 3, 1, 1, 3, 1, 4, 1, 3,
      1, 3, 2, 4, 3, 1, 3, 2, 3, 2,
      4, 3, 3, 1, 1, 2, 3, 4, 1, 3,
      2, 3, 1, 2, 4, 1, 2, 3, 3, 3,
      2, 1, 3, 1, 3, 2, 4, 3, 1, 1,
      4, 1, 4, 3, 2, 2, 3, 4, 4, 1,
      2, 3, 4, 2, 1, 2, 3, 1, 3, 4,
      2, 2, 3, 1, 4, 2, 1, 1, 2, 4,
      3, 4, 1, 3, 4, 4, 1, 2, 3, 2,
      1, 2, 1, 3, 3, 4, 3, 1, 3, 1,
      1, 3, 2, 2, 3,
    ],
  },
  {
    year: 1398,
    bookletCode: '933C',
    dateFa: '۱۳۹۸/۰۳/۲۴ (نوبت ۱۳۹۸ · صبح جمعه)',
    dateEn: '1398 Session (Code 933C)',
    totalQuestions: 135,
    durationMinutes: 250,
    bookletPages: 36,
    bookletPdfUrl: '/assets/aistudio/1671281706_c18c6542.pdf',
    keyPdfUrl: '/assets/aistudio/arshadomran98_13788d8b.pdf',
    keyStatus: 'solved_from_booklet',
    keyNoteFa: 'کلید کامل ۱۳۵ سؤال مستقیماً از روی دفترچه رسمی 933C حل و استخراج شده است (فایل کلید قدیمی ضمیمه ناقص / مربوط به کد دفترچهٔ متفاوت بود)',
    keyNoteEn: 'Full 135-question key solved directly from official Booklet 933C (legacy attached key PDF was partial / mismatched booklet code)',
    subjects: [
      { subjectId: 'english', from: 1, to: 30, pdfPage: 2 },
      { subjectId: 'math', from: 31, to: 45, pdfPage: 5 },
      { subjectId: 'solids', from: 46, to: 65, pdfPage: 9 },
      { subjectId: 'geotech', from: 66, to: 85, pdfPage: 14 },
      { subjectId: 'fluids', from: 86, to: 105, pdfPage: 20 },
      { subjectId: 'design', from: 106, to: 135, pdfPage: 26 },
    ],
    answerKey: [
      2, 1, 4, 3, 1, 4, 3, 2, 1, 3,
      3, 1, 3, 2, 4, 2, 3, 2, 1, 2,
      4, 2, 2, 1, 4, 3, 1, 3, 1, 2,
      1, 3, 3, 2, 4, 3, 1, 2, 4, 4,
      3, 4, 4, 1, 2, 2, 4, 4, 1, 3,
      2, 1, 1, 2, 3, 2, 3, 4, 3, 2,
      4, 3, 2, 1, 3, 1, 1, 2, 4, 2,
      2, 3, 3, 3, 1, 2, 4, 3, 4, 1,
      3, 4, 2, 1, 4, 2, 3, 1, 4, 4,
      3, 2, 3, 4, 1, 3, 2, 1, 1, 2,
      4, 2, 3, 3, 2, 2, 2, 2, 3, 1,
      3, 1, 2, 4, 4, 4, 3, 1, 4, 2,
      2, 3, 1, 1, 1, 3, 2, 4, 3, 1,
      1, 4, 2, 1, 3,
    ],
  },
  {
    year: 1397,
    bookletCode: '332B',
    dateFa: '۱۳۹۷/۰۲/۰۷ (نوبت ۱۳۹۷ · صبح جمعه)',
    dateEn: '1397 Session (Code 332B)',
    totalQuestions: 135,
    durationMinutes: 250,
    bookletPages: 36,
    bookletPdfUrl: '/assets/aistudio/1671281569_19824a40.pdf',
    keyPdfUrl: '/assets/aistudio/arshadomran97_04c3076a.pdf',
    keyStatus: 'solved_from_booklet',
    keyNoteFa: 'کلید کامل ۱۳۵ سؤال مستقیماً از روی دفترچه رسمی 332B حل و استخراج شده است (فایل کلید قدیمی ضمیمه ناقص / مربوط به کد دفترچهٔ متفاوت بود)',
    keyNoteEn: 'Full 135-question key solved directly from official Booklet 332B (legacy attached key PDF was partial / mismatched booklet code)',
    subjects: [
      { subjectId: 'english', from: 1, to: 30, pdfPage: 2 },
      { subjectId: 'math', from: 31, to: 45, pdfPage: 5 },
      { subjectId: 'solids', from: 46, to: 65, pdfPage: 8 },
      { subjectId: 'geotech', from: 66, to: 85, pdfPage: 14 },
      { subjectId: 'fluids', from: 86, to: 105, pdfPage: 19 },
      { subjectId: 'design', from: 106, to: 135, pdfPage: 23 },
    ],
    answerKey: [
      3, 4, 1, 4, 2, 3, 1, 4, 2, 3,
      2, 4, 1, 2, 3, 2, 4, 4, 2, 3,
      1, 1, 3, 1, 3, 4, 3, 2, 1, 2,
      1, 2, 1, 4, 2, 1, 4, 3, 2, 3,
      1, 1, 2, 4, 3, 2, 4, 3, 1, 4,
      3, 2, 2, 4, 1, 2, 2, 3, 4, 2,
      1, 1, 4, 2, 4, 2, 1, 1, 3, 4,
      1, 2, 4, 3, 3, 4, 4, 2, 4, 3,
      1, 2, 2, 3, 4, 3, 3, 2, 4, 1,
      3, 1, 2, 4, 2, 3, 4, 3, 2, 3,
      2, 2, 2, 3, 4, 1, 1, 3, 4, 4,
      2, 2, 1, 1, 2, 4, 3, 2, 1, 1,
      2, 1, 2, 1, 3, 3, 2, 1, 2, 4,
      1, 3, 4, 2, 1,
    ],
  },
  {
    year: 1396,
    bookletCode: '320C',
    dateFa: '۱۳۹۶/۰۲/۰۸ (نوبت ۱۳۹۶ · صبح جمعه)',
    dateEn: '1396 Session (Code 320C)',
    totalQuestions: 135,
    durationMinutes: 250,
    bookletPages: 32,
    bookletPdfUrl: '/assets/aistudio/1671281478_f4a6a013.pdf',
    keyPdfUrl: '/assets/aistudio/arshadomran96_a84071e5.pdf',
    keyStatus: 'solved_from_booklet',
    keyNoteFa: 'کلید کامل ۱۳۵ سؤال مستقیماً از روی دفترچه رسمی 320C حل و استخراج شده است (فایل کلید قدیمی ضمیمه ناقص / مربوط به کد دفترچهٔ متفاوت بود)',
    keyNoteEn: 'Full 135-question key solved directly from official Booklet 320C (legacy attached key PDF was partial / mismatched booklet code)',
    subjects: [
      { subjectId: 'english', from: 1, to: 30, pdfPage: 2 },
      { subjectId: 'math', from: 31, to: 45, pdfPage: 5 },
      { subjectId: 'solids', from: 46, to: 65, pdfPage: 8 },
      { subjectId: 'geotech', from: 66, to: 85, pdfPage: 14 },
      { subjectId: 'fluids', from: 86, to: 105, pdfPage: 19 },
      { subjectId: 'design', from: 106, to: 135, pdfPage: 24 },
    ],
    answerKey: [
      1, 3, 4, 3, 1, 3, 2, 4, 2, 3,
      4, 1, 3, 2, 4, 3, 4, 2, 1, 4,
      3, 4, 3, 2, 1, 2, 4, 4, 2, 1,
      4, 1, 4, 3, 1, 2, 3, 2, 3, 4,
      1, 2, 4, 1, 3, 3, 1, 3, 1, 2,
      4, 3, 2, 1, 2, 1, 3, 2, 4, 2,
      3, 3, 4, 1, 2, 2, 4, 1, 3, 3,
      2, 4, 1, 3, 3, 2, 1, 4, 1, 2,
      2, 3, 4, 4, 2, 4, 4, 3, 2, 1,
      2, 4, 2, 3, 1, 3, 4, 4, 3, 2,
      1, 3, 1, 4, 2, 4, 2, 2, 2, 1,
      3, 1, 3, 4, 3, 2, 3, 3, 2, 4,
      3, 2, 2, 3, 4, 2, 1, 3, 4, 1,
      1, 4, 4, 2, 2,
    ],
  },
  {
    year: 1395,
    bookletCode: '322A',
    dateFa: '۱۳۹۵/۰۲/۱۷ (نوبت ۱۳۹۵ · صبح جمعه)',
    dateEn: '1395 Session (Code 322A)',
    totalQuestions: 135,
    durationMinutes: 250,
    bookletPages: 36,
    bookletPdfUrl: '/assets/aistudio/1671279983_d23199ba.pdf',
    keyPdfUrl: '/assets/aistudio/arshadomran95_43d9ea21.pdf',
    keyStatus: 'solved_from_booklet',
    keyNoteFa: 'کلید کامل ۱۳۵ سؤال مستقیماً از روی دفترچه رسمی 322A حل و استخراج شده است (فایل کلید قدیمی ضمیمه ناقص / مربوط به کد دفترچهٔ متفاوت بود)',
    keyNoteEn: 'Full 135-question key solved directly from official Booklet 322A (legacy attached key PDF was partial / mismatched booklet code)',
    subjects: [
      { subjectId: 'english', from: 1, to: 30, pdfPage: 2 },
      { subjectId: 'math', from: 31, to: 45, pdfPage: 5 },
      { subjectId: 'solids', from: 46, to: 65, pdfPage: 8 },
      { subjectId: 'geotech', from: 66, to: 85, pdfPage: 14 },
      { subjectId: 'fluids', from: 86, to: 105, pdfPage: 20 },
      { subjectId: 'design', from: 106, to: 135, pdfPage: 27 },
    ],
    answerKey: [
      1, 3, 2, 1, 4, 3, 4, 4, 4, 2,
      2, 1, 3, 3, 3, 1, 2, 3, 4, 1,
      3, 1, 2, 4, 2, 1, 4, 2, 1, 3,
      4, 1, 1, 4, 3, 4, 1, 2, 1, 3,
      3, 2, 4, 2, 4, 3, 2, 2, 1, 3,
      1, 4, 1, 4, 2, 1, 3, 3, 2, 4,
      1, 2, 4, 2, 2, 3, 3, 2, 2, 2,
      4, 2, 1, 4, 4, 1, 1, 3, 1, 4,
      2, 1, 4, 3, 4, 3, 2, 1, 4, 1,
      2, 4, 2, 2, 3, 4, 3, 1, 3, 2,
      4, 4, 1, 3, 2, 4, 2, 1, 3, 1,
      3, 1, 1, 2, 3, 4, 1, 1, 2, 4,
      1, 4, 3, 2, 3, 2, 1, 4, 3, 2,
      3, 2, 4, 1, 2,
    ],
  },
  {
    year: 1394,
    bookletCode: '209C',
    dateFa: '۱۳۹۳/۱۱/۱۵ (نوبت ۱۳۹۴ · عصر چهارشنبه)',
    dateEn: '1394 Session (Code 209C)',
    totalQuestions: 135,
    durationMinutes: 250,
    bookletPages: 32,
    bookletPdfUrl: '/assets/aistudio/1671279769_f058e87b.pdf',
    keyPdfUrl: '/assets/aistudio/arshadomran94_a9524f5b.pdf',
    keyStatus: 'solved_from_booklet',
    keyNoteFa: 'کلید کامل ۱۳۵ سؤال مستقیماً از روی دفترچه رسمی 209C حل و استخراج شده است (فایل کلید قدیمی ضمیمه ناقص / مربوط به کد دفترچهٔ متفاوت بود)',
    keyNoteEn: 'Full 135-question key solved directly from official Booklet 209C (legacy attached key PDF was partial / mismatched booklet code)',
    subjects: [
      { subjectId: 'english', from: 1, to: 30, pdfPage: 2 },
      { subjectId: 'math', from: 31, to: 45, pdfPage: 4 },
      { subjectId: 'solids', from: 46, to: 65, pdfPage: 7 },
      { subjectId: 'geotech', from: 66, to: 85, pdfPage: 13 },
      { subjectId: 'fluids', from: 86, to: 105, pdfPage: 19 },
      { subjectId: 'design', from: 106, to: 135, pdfPage: 25 },
    ],
    answerKey: [
      4, 2, 3, 4, 1, 1, 3, 2, 4, 3,
      3, 1, 4, 1, 3, 1, 3, 2, 3, 3,
      4, 1, 4, 4, 3, 2, 4, 1, 1, 3,
      1, 2, 3, 4, 4, 1, 4, 2, 3, 3,
      1, 2, 1, 3, 2, 3, 2, 2, 3, 1,
      4, 3, 2, 2, 4, 3, 4, 4, 2, 2,
      1, 3, 3, 1, 1, 2, 3, 1, 2, 3,
      2, 4, 1, 4, 3, 1, 3, 3, 4, 2,
      3, 1, 1, 2, 1, 4, 2, 1, 4, 3,
      3, 4, 1, 4, 3, 4, 2, 2, 4, 1,
      4, 2, 3, 3, 1, 2, 4, 1, 2, 4,
      1, 3, 3, 3, 1, 4, 2, 2, 4, 1,
      4, 4, 3, 4, 1, 1, 3, 2, 2, 4,
      1, 3, 1, 3, 4,
    ],
  },
] as const;

export function getArshadExamByYear(year: number): ArshadExamYear | undefined {
  return ARSHAD_1264_EXAMS.find((exam) => exam.year === year);
}

export function countOfficialKeyedQuestions(exam: ArshadExamYear): number {
  let count = 0;
  for (const key of exam.answerKey) {
    if (key !== null) count += 1;
  }
  return count;
}
