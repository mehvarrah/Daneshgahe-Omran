import type { AnimationSceneId, CalculatorId } from '../contracts/calculator_modes';

export type StartHereTarget =
  | { kind: 'civil_intro' }
  | { kind: 'calculator'; calcId: CalculatorId }
  | { kind: 'faculty'; facultyId: string }
  | { kind: 'animations'; sceneId: AnimationSceneId };

export interface StartHereExperience {
  id: string;
  image: string;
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
    image: '/images/first_day_bridge.webp',
    audienceFa: 'بدون پیش‌نیاز',
    audienceEn: 'For beginners',
    titleFa: 'آشنایی با مهندسی عمران',
    titleEn: 'Discover civil engineering',
    summaryFa: 'برای رسیدن به کلاس باید از رودخانه بگذری. اگر جای مهندس بودی، پل را کجا می‌ساختی؟',
    summaryEn: 'Your first class is across the river. Where would you build a footbridge?',
    ctaFa: 'شروع روز اول',
    ctaEn: 'Start your first day',
    target: { kind: 'civil_intro' },
  },
  {
    id: 'frame-fem-live',
    stepNumFa: '۰۲',
    stepNumEn: '02',
    image: '/images/lessons/steel_bim_workflow_workstation.webp',
    audienceFa: 'تحلیل سازه',
    audienceEn: 'Structural analysis',
    titleFa: 'تحلیل قاب و خرپا',
    titleEn: 'Analyze frames and trusses',
    summaryFa: 'بار و تکیه‌گاه را تغییر دهید و خیز سازه و نمودار لنگر را ببینید.',
    summaryEn: 'Change loads and supports to see deflections and bending moments.',
    ctaFa: 'اجرای حل‌گر قاب',
    ctaEn: 'Launch the frame solver',
    target: { kind: 'calculator', calcId: 'frame_2d' },
  },
  {
    id: 'soil-3d-lab',
    stepNumFa: '۰۳',
    stepNumEn: '03',
    image: '/images/lessons/geo_soil_lab_triaxial.webp',
    audienceFa: 'آزمایشگاه سه‌بعدی',
    audienceEn: '3D lab',
    titleFa: 'آزمایشگاه مکانیک خاک',
    titleEn: 'Soil mechanics lab',
    summaryFa: 'در هشت ایستگاه، از دانه‌بندی با الک تا تراکم و تحکیم خاک را تمرین کنید.',
    summaryEn: 'Practice sieve analysis, compaction and consolidation at eight lab stations.',
    ctaFa: 'ورود به دانشکدهٔ خاک',
    ctaEn: 'Visit geotechnics',
    target: { kind: 'faculty', facultyId: 'fac03' },
  },
  {
    id: 'studio-3d-mechanics',
    stepNumFa: '۰۴',
    stepNumEn: '04',
    image: '/images/lessons/steel_bolted_splice_joint.webp',
    audienceFa: 'استودیوی سه‌بعدی',
    audienceEn: '3D studio',
    titleFa: 'رفتار فولاد و اتصالات',
    titleEn: 'Steel and connections',
    summaryFa: 'کشش فولاد را شبیه‌سازی کنید و ۱۹ نوع اتصال را از نزدیک ببینید.',
    summaryEn: 'Simulate steel tension and explore 19 types of connections up close.',
    ctaFa: 'ورود به استودیو',
    ctaEn: 'Open the studio',
    target: { kind: 'animations', sceneId: 'tension_comp' },
  },
] as const;
