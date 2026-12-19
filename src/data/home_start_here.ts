import type { AnimationSceneId, CalculatorId } from '../contracts/calculator_modes';

export type StartHereTarget =
  | { kind: 'civil_intro' }
  | { kind: 'calculator'; calcId: CalculatorId }
  | { kind: 'faculty'; facultyId: string }
  | { kind: 'animations'; sceneId: AnimationSceneId };

export interface StartHereExperience {
  id: string;
  stepNumFa: string;
  stepNumEn: string;
  audienceFa: string;
  audienceEn: string;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
  ctaFa: string;
  ctaEn: string;
  target: StartHereTarget;
}

/**
 * Curated 4-card newcomer onboarding deck ("از اینجا شروع کنید / Start Here").
 * Gives first-time visitors four instant, high-clarity entry points across
 * foundational learning, live SI FEM solving, 3D geotechnics, and 3D structural mechanics.
 */
export const START_HERE_EXPERIENCES: readonly StartHereExperience[] = [
  {
    id: 'zero-roadmap',
    stepNumFa: '۰۱',
    stepNumEn: '01',
    audienceFa: 'شروع از صفر · بدون پیش‌نیاز',
    audienceEn: 'Start From Zero · No Prerequisites',
    titleFa: 'پیش‌فصل ۰: نقشهٔ کامل مهندسی عمران',
    titleEn: 'Pre-Chapter 0: Civil Engineering Primer',
    summaryFa: 'آشنایی تصویری با گرایش‌ها، استاتیک پایه و مسیر یادگیری مرحله‌به‌مرحله در چند دقیقه.',
    summaryEn: 'Visual overview of civil branches, foundational statics, and your guided study path.',
    ctaFa: 'شروع پیش‌فصل ۰',
    ctaEn: 'Open Pre-Chapter 0',
    target: { kind: 'civil_intro' },
  },
  {
    id: 'frame-fem-live',
    stepNumFa: '۰۲',
    stepNumEn: '02',
    audienceFa: 'آزمایشگاه محاسباتی فوری · SI',
    audienceEn: 'Instant SI Solver · Live FEM',
    titleFa: 'تحلیلگر قاب و خرپای دوبعدی FEM',
    titleEn: '2D Frame & Truss FEM Analyzer',
    summaryFa: 'تکیه‌گاه و بارها را تغییر دهید و نمودار لنگر، برش و تغییرشکل سازه را زنده ببینید.',
    summaryEn: 'Adjust loads and supports to inspect live bending, shear, axial, and deflected shapes.',
    ctaFa: 'اجرای حل‌گر قاب',
    ctaEn: 'Launch Frame FEM',
    target: { kind: 'calculator', calcId: 'frame_2d' },
  },
  {
    id: 'soil-3d-lab',
    stepNumFa: '۰۳',
    stepNumEn: '03',
    audienceFa: 'آزمایشگاه سه‌بعدی · ۸ ایستگاه',
    audienceEn: '3D Interactive Lab · 8 Stations',
    titleFa: 'آزمایشگاه سه‌بعدی مکانیک خاک و پی',
    titleEn: '3D Soil Mechanics & Geotech Lab',
    summaryFa: 'دانه‌بندی، تراکم پراکتور، تحکیم، برش مستقیم و سه‌محوری را در محیط سه‌بعدی اجرا کنید.',
    summaryEn: 'Run sieve, Proctor compaction, oedometer, direct shear, and triaxial tests in 3D.',
    ctaFa: 'ورود به دانشکده خاک',
    ctaEn: 'Enter Geotech Faculty',
    target: { kind: 'faculty', facultyId: 'fac03' },
  },
  {
    id: 'studio-3d-mechanics',
    stepNumFa: '۰۴',
    stepNumEn: '04',
    audienceFa: 'شبیه‌سازی سه‌بعدی · شکست و اتصالات',
    audienceEn: '3D Simulation · Failure & Connections',
    titleFa: 'استودیو شکست، کمانش و اتصالات فولادی',
    titleEn: '3D Failure, Buckling & Steel Studio',
    summaryFa: 'تست کشش فولاد، ترک برشی ۴۵ درجه تیر طره، کمانش اوئلر و ۱۹ اتصال سه‌بعدی AISC.',
    summaryEn: 'Explore steel necking, 45° cantilever shear fracture, Euler buckling, and 19 3D connections.',
    ctaFa: 'باز کردن استودیو ۳بعدی',
    ctaEn: 'Open 3D Studio',
    target: { kind: 'animations', sceneId: 'tension_comp' },
  },
] as const;
