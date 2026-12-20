import type {
  ChopraChapterRegistryItem,
  ChopraPartId,
  CrossFacultyRef,
} from '../../data/faculties/fac07/chopra_tracking_matrix';
import {
  CHOPRA_CH01_AUDIO_EPISODE,
  CHOPRA_CH02_AUDIO_EPISODE,
  CHOPRA_CH03_AUDIO_EPISODE,
  CHOPRA_CH04_AUDIO_EPISODE,
  CHOPRA_CH05_AUDIO_EPISODE,
  CHOPRA_CH06_AUDIO_EPISODE,
  CHOPRA_CH07_AUDIO_EPISODE,
  CHOPRA_CH08_AUDIO_EPISODE,
  formatAudioTime,
  type ChopraAudioEpisode,
} from './chopra_ch01_audio';

export type ChopraPhysicsMotif =
  | 'sdof_frame'
  | 'damped_decay'
  | 'resonance_peak'
  | 'pulse_duhamel'
  | 'newmark_steps'
  | 'response_spectrum'
  | 'hysteresis_loop'
  | 'rayleigh_beam'
  | 'mdof_frame'
  | 'eigen_modes'
  | 'damping_matrix'
  | 'tmd_modal'
  | 'cqc_spectrum'
  | 'nonclassical_damping'
  | 'ritz_reduction'
  | 'mdof_nonlinear'
  | 'continuous_beam'
  | 'fem_mesh'
  | 'tall_building'
  | 'pushover_curve'
  | 'base_isolation'
  | 'code_spectrum'
  | 'retrofit_curve'
  | 'fourier_freq'
  | 'notation_alpha'
  | 'index_pages';

export interface ChopraChapterVisualMeta {
  motif: ChopraPhysicsMotif;
  /** Compact governing equation or symbolic signature (KaTeX-safe, wrapped in $...$) */
  formulaTex: string;
  /** Concise 1-line intuitive hook in Persian */
  hookFa: string;
  /** Concise 1-line intuitive hook in English */
  hookEn: string;
  /** Localized Persian appendix label (replaces raw English appendix string in FA mode) */
  appendixFa?: string;
  /** Localized English appendix label */
  appendixEn?: string;
  /** Whether chapter has a dedicated interactive studio embedded inside the lesson */
  hasEmbeddedLab?: boolean;
}

/**
 * Single source of truth linking Chopra lessons to their uploaded Persian audio podcasts.
 * Automatically surfaces audio duration & chapter count on chapter entry cards.
 */
export const CHOPRA_AUDIO_EPISODES_BY_LESSON_ID: Readonly<Record<string, ChopraAudioEpisode>> = {
  f7_ch01: CHOPRA_CH01_AUDIO_EPISODE,
  f7_ch02: CHOPRA_CH02_AUDIO_EPISODE,
  f7_ch03: CHOPRA_CH03_AUDIO_EPISODE,
  f7_ch04: CHOPRA_CH04_AUDIO_EPISODE,
  f7_ch05: CHOPRA_CH05_AUDIO_EPISODE,
  f7_ch06: CHOPRA_CH06_AUDIO_EPISODE,
  f7_ch07: CHOPRA_CH07_AUDIO_EPISODE,
  f7_ch08: CHOPRA_CH08_AUDIO_EPISODE,
};

export const CHOPRA_CHAPTER_VISUAL_META: Readonly<Record<string, ChopraChapterVisualMeta>> = {
  f7_ch01: {
    motif: 'sdof_frame',
    formulaTex: '$m\\ddot{u} + c\\dot{u} + ku = p(t)$',
    hookFa: 'اصل دالامبر، مدل‌سازی قاب یک‌درجه‌آزادی، نیروی مؤثر زلزله و اصل برهم‌نهی.',
    hookEn: "d'Alembert's principle, SDOF portal frame idealization, and effective earthquake force.",
    appendixFa: 'ضمیمه ۱: ضرایب سختی المان خمشی (ص ۳۳–۳۴)',
    appendixEn: 'Appendix 1: Flexural Element Stiffness Coefficients (pp. 33–34)',
    hasEmbeddedLab: true,
  },
  f7_ch02: {
    motif: 'damped_decay',
    formulaTex: '$\\omega_D = \\omega_n\\sqrt{1-\\zeta^2}$',
    hookFa: 'ارتعاش آزاد نامیرا و میرا، کاهش لگاریتمی، انرژی و اصطکاک خشک کولنی.',
    hookEn: 'Undamped & viscous free vibration, logarithmic decrement, energy balance, and Coulomb friction.',
    hasEmbeddedLab: true,
  },
  f7_ch03: {
    motif: 'resonance_peak',
    formulaTex: '$R_d = \\frac{1}{\\sqrt{(1-\\beta^2)^2+(2\\zeta\\beta)^2}}$',
    hookFa: 'تشدید هارمونیک، ضریب بزرگ‌نمایی دینامیکی، جداسازی ارتعاش و سری فوریه.',
    hookEn: 'Harmonic resonance, dynamic amplification, vibration isolation, and Fourier series.',
    appendixFa: 'ضمیمه ۳: کاغذ لگاریتمی چهارطرفه (ص ۱۱۸–۱۱۹)',
    appendixEn: 'Appendix 3: Four-Way Logarithmic Graph Paper (pp. 118–119)',
  },
  f7_ch04: {
    motif: 'pulse_duhamel',
    formulaTex: '$u(t) = \\int_0^t p(\\tau)h(t-\\tau)\\,d\\tau$',
    hookFa: 'تابع ضربه دلتای دیراک، انتگرال دوهامل، بارهای پله‌ای و پالسی و طیف شوک.',
    hookEn: "Dirac impulse, Duhamel's integral, step & pulse loads, and shock spectra.",
  },
  f7_ch05: {
    motif: 'newmark_steps',
    formulaTex: '$\\hat{k}\\,u_{i+1} = \\hat{p}_i$',
    hookFa: 'انتگرال‌گیری گام‌به‌گام زمانی، تفاضل مرکزی، روش نیومارک و تکرار نیوتن–رافسون.',
    hookEn: 'Time-stepping integration, central difference, Newmark’s family, and Newton–Raphson.',
  },
  f7_ch06: {
    motif: 'response_spectrum',
    formulaTex: '$f_S = mA,\\; A = \\omega_n^2 D$',
    hookFa: 'تاریخچه لرزه‌ای ال‌سنترو، نیروی استاتیکی معادل، نمودار سه‌گانه $D\\text{–}V\\text{–}A$ و طیف طرح.',
    hookEn: 'El Centro response histories, equivalent static force, $D\\text{–}V\\text{–}A$ spectra, and design spectra.',
    appendixFa: 'ضمیمه ۶: رکورد زلزله ال‌سنترو ۱۹۴۰ (ص ۲۴۶–۲۵۱)',
    appendixEn: 'Appendix 6: El Centro 1940 Ground Motion Record (pp. 246–251)',
  },
  f7_ch07: {
    motif: 'hysteresis_loop',
    formulaTex: '$\\mu = u_m / u_y,\\; R_y = f_o / f_y$',
    hookFa: 'رفتار الاستوپلاستیک، حلقه‌های هیسترزیس، استهلاک انرژی و طیف پاسخ غیرالاستیک.',
    hookEn: 'Elastoplastic behavior, hysteresis energy dissipation, ductility, and inelastic spectra.',
  },
  f7_ch08: {
    motif: 'rayleigh_beam',
    formulaTex: '$\\omega_n^2 = \\tilde{k} / \\tilde{m}$',
    hookFa: 'تبدیل سازه‌های پیوسته به SDOF تعمیم‌یافته با تابع شکل مفروض و روش انرژی ریلی.',
    hookEn: 'Generalized SDOF reduction via shape functions and Rayleigh’s energy quotient.',
    appendixFa: 'ضمیمه ۸: نیروهای اینرسی اجسام صلب (ص ۳۳۸–۳۳۹)',
    appendixEn: 'Appendix 8: Inertia Forces for Rigid Bodies (pp. 338–339)',
  },
  f7_ch09: {
    motif: 'mdof_frame',
    formulaTex: '$\\mathbf{m}\\ddot{\\mathbf{u}} + \\mathbf{c}\\dot{\\mathbf{u}} + \\mathbf{k}\\mathbf{u} = \\mathbf{p}(t)$',
    hookFa: 'تشکیل ماتریس جرم و سختی MDOF، تراکم استاتیکی، پلان نامتقارن و تحریک چندتکیه‌گاهی.',
    hookEn: 'MDOF mass/stiffness formulation, static condensation, torsion, and multi-support excitation.',
  },
  f7_ch10: {
    motif: 'eigen_modes',
    formulaTex: '$(\\mathbf{k} - \\omega_n^2\\mathbf{m})\\boldsymbol{\\phi}_n = \\mathbf{0}$',
    hookFa: 'مسئله مقادیر ویژه، فرکانس‌های طبیعی، تعامد شکل مودها و حل عددی بردارهای ویژه.',
    hookEn: 'Eigenvalue problem, natural frequencies, modal orthogonality, and eigensolvers.',
  },
  f7_ch11: {
    motif: 'damping_matrix',
    formulaTex: '$\\mathbf{c} = a_0\\mathbf{m} + a_1\\mathbf{k}$',
    hookFa: 'میرایی آزمایشگاهی سازه‌ها، ساخت ماتریس میرایی ریلی و کاگی و میرایی غیرکلاسیک.',
    hookEn: 'Experimental damping ratios, Rayleigh & Caughey matrices, and nonclassical damping.',
  },
  f7_ch12: {
    motif: 'tmd_modal',
    formulaTex: '$\\mathbf{u}(t) = \\sum_{n=1}^N \\boldsymbol{\\phi}_n q_n(t)$',
    hookFa: 'تجزیه مودال معادلات کوپل‌شده، میراگر جرمی تنظیم‌شده (TMD) و روش شتاب مود.',
    hookEn: 'Modal decoupling, tuned mass dampers (TMD), modal contribution, and mode acceleration.',
  },
  f7_ch13: {
    motif: 'cqc_spectrum',
    formulaTex: '$r_o \\approx \\sqrt{\\sum_i \\sum_n \\rho_{in}\\,r_{io}r_{no}}$',
    hookFa: 'تحلیل تاریخچه پاسخ و طیف پاسخ مودال، قواعد ترکیب SRSS و CQC و زلزله چندمؤلفه‌ای.',
    hookEn: 'Modal RHA & RSA, SRSS and CQC combination rules, and multicomponent shaking.',
  },
  f7_ch14: {
    motif: 'nonclassical_damping',
    formulaTex: '$\\dot{\\mathbf{z}} = \\mathbf{A}\\mathbf{z} + \\mathbf{B}\\mathbf{p}(t)$',
    hookFa: 'تحلیل فضای حالت و مقادیر ویژه مختلط در سازه‌های دارای میراگر تکمیلی و اندرکنش خاک.',
    hookEn: 'Complex modes and state-space analysis for supplemental dampers and soil-structure systems.',
    appendixFa: 'ضمیمه ۱۴: اثبات روابط تحلیلی A14.1–A14.7 (ص ۶۴۸–۶۵۴)',
    appendixEn: 'Appendix 14: Analytical Derivations A14.1–A14.7 (pp. 648–654)',
  },
  f7_ch15: {
    motif: 'ritz_reduction',
    formulaTex: '$\\mathbf{u} = \\boldsymbol{\\Psi}\\mathbf{z}$',
    hookFa: 'کاهش ابعاد ماتریس‌ها با قیود سینماتیکی، روش ریلی–ریتز و بردارهای ریتز وابسته به بار.',
    hookEn: 'DOF reduction via kinematic constraints, Rayleigh–Ritz, and load-dependent Ritz vectors.',
  },
  f7_ch16: {
    motif: 'mdof_nonlinear',
    formulaTex: '$\\mathbf{m}\\ddot{\\mathbf{u}} + \\mathbf{c}\\dot{\\mathbf{u}} + \\mathbf{f}_S(\\mathbf{u}) = \\mathbf{p}(t)$',
    hookFa: 'انتگرال‌گیری عددی مستقیم برای سیستم‌های MDOF با میرایی غیرکلاسیک و رفتار غیرخطی.',
    hookEn: 'Direct numerical integration for nonclassically damped and inelastic MDOF systems.',
  },
  f7_ch17: {
    motif: 'continuous_beam',
    formulaTex: '$m\\frac{\\partial^2 u}{\\partial t^2} + EI\\frac{\\partial^4 u}{\\partial x^4} = p(x,t)$',
    hookFa: 'ارتعاش تیرها و ستون‌های پیوسته با جرم و سختی توزیع‌شده و بی‌نهایت مود طبیعی.',
    hookEn: 'Continuous Euler–Bernoulli beams with distributed mass, stiffness, and infinite modes.',
  },
  f7_ch18: {
    motif: 'fem_mesh',
    formulaTex: '$\\mathbf{m}_e = \\int_0^L \\bar{m}\\,\\mathbf{N}^T\\mathbf{N}\\,dx$',
    hookFa: 'گسسته‌سازی دینامیکی اجزای محدود، ماتریس جرم سازگار در برابر متمرکز و همگرایی مش.',
    hookEn: 'Dynamic FEM discretization, consistent vs. lumped mass matrices, and mesh convergence.',
  },
  f7_ch19: {
    motif: 'tall_building',
    formulaTex: '$\\rho = \\frac{\\sum (EI_b/L_b)}{\\sum (EI_c/h)}$',
    hookFa: 'اثر دوره تناوب، نسبت سختی تیر به ستون ($\\rho$) و مشارکت مودهای بالاتر در ساختمان‌های بلند.',
    hookEn: 'Impact of fundamental period, beam-to-column stiffness ratio $\\rho$, and higher modes.',
  },
  f7_ch20: {
    motif: 'pushover_curve',
    formulaTex: '$V_b\\text{–}u_r \\;(\\text{MPA / NRHA})$',
    hookFa: 'تحلیل تاریخچه زمانی غیرخطی ساختمان‌ها، توزیع شکل‌پذیری در ارتفاع و پوش‌آور مودال MPA.',
    hookEn: 'Nonlinear response history (NRHA), heightwise ductility demand, and Modal Pushover (MPA).',
  },
  f7_ch21: {
    motif: 'base_isolation',
    formulaTex: '$T_b \\gg T_f,\\; \\zeta_b \\approx 15\\%$',
    hookFa: 'فیزیک جداسازی لرزه‌ای پایه، افزایش دوره تناوب، کاهش شتاب طبقات و جابه‌جایی جداساز.',
    hookEn: 'Base isolation physics, period elongation, superstructure force reduction, and isolator drift.',
  },
  f7_ch22: {
    motif: 'code_spectrum',
    formulaTex: '$V_b = C_s W,\\; F_x = C_{vx}V_b$',
    hookFa: 'مقایسه مبانی دینامیکی آیین‌نامه‌های IBC، NBCC، مکزیک و یوروکد ۸ در تعیین برش پایه.',
    hookEn: 'Dynamic foundations of IBC, NBCC, Mexico, and Eurocode 8 base shear provisions.',
  },
  f7_ch23: {
    motif: 'retrofit_curve',
    formulaTex: '$\\delta_t = C_0 C_1 C_2 S_a (T_e/2\\pi)^2 g$',
    hookFa: 'ارزیابی عملکردی ساختمان‌های موجود در دستورالعمل‌های ATC-40، FEMA 356 و ASCE 41.',
    hookEn: 'Performance-based seismic evaluation in ATC-40, FEMA 356, and ASCE 41 guidelines.',
  },
  f7_app_a: {
    motif: 'fourier_freq',
    formulaTex: '$U(\\omega) = H(\\omega)\\,P(\\omega)$',
    hookFa: 'تابع پاسخ فرکانسی (FRF)، تبدیل فوریه پیوسته و گسسته (DFT/FFT) در تحلیل پاسخ.',
    hookEn: 'Frequency-response function (FRF), Fourier transform, and DFT/FFT response analysis.',
  },
  f7_app_b: {
    motif: 'notation_alpha',
    formulaTex: '$\\omega_n,\\; \\zeta,\\; \\phi_n,\\; \\Gamma_n,\\; M_n^*$',
    hookFa: 'مرجع یکپارچه تمامی نمادهای ریاضی، ماتریس‌ها و واحدهای مهندسی در کتاب چوپرا.',
    hookEn: 'Unified reference for all mathematical symbols, matrices, and units across Chopra 4e.',
  },
  f7_app_c: {
    motif: 'index_pages',
    formulaTex: '$\\text{Ch. } 1\\text{–}18 \\;\\cdot\\; \\text{Index}$',
    hookFa: 'کلید پاسخ عددی مسائل منتخب فصل‌های ۱ تا ۱۸ به همراه نمایه جامع موضوعی کتاب.',
    hookEn: 'Selected end-of-chapter problem answers (Ch. 1–18) and comprehensive subject index.',
  },
};

export interface ChopraPartMeta {
  id: ChopraPartId;
  roman: string;
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  pages: string;
}

export const CHOPRA_PARTS_META: readonly ChopraPartMeta[] = [
  {
    id: 'part1_sdof',
    roman: 'I',
    titleFa: 'بخش اول · سیستم‌های یک‌درجه‌آزادی (SDOF)',
    titleEn: 'Part I · Single-Degree-of-Freedom Systems',
    subtitleFa: 'مبانی معادله حرکت، ارتعاش آزاد و وادار، تحلیل عددی، طیف پاسخ و رفتار غیرخطی (فصل‌های ۱ تا ۸)',
    subtitleEn: 'Equations of motion, free & forced vibration, numerical stepping, spectra & inelasticity (Ch. 1–8)',
    pages: '1–344',
  },
  {
    id: 'part2_mdof',
    roman: 'II',
    titleFa: 'بخش دوم · سیستم‌های چنددرجه‌آزادی (MDOF)',
    titleEn: 'Part II · Multi-Degree-of-Freedom Systems',
    subtitleFa: 'ماتریس‌های دینامیکی، مودهای ارتعاشی، میرایی، تحلیل طیفی CQC/SRSS، سیستم‌های پیوسته و FEM (فصل‌های ۹ تا ۱۸)',
    subtitleEn: 'MDOF matrices, eigenmodes, damping, modal spectral analysis, continuous beams & FEM (Ch. 9–18)',
    pages: '345–754',
  },
  {
    id: 'part3_buildings',
    roman: 'III',
    titleFa: 'بخش سوم · پاسخ، طراحی و ارزیابی ساختمان‌های چندطبقه',
    titleEn: 'Part III · Multistory Buildings: Response, Design & Evaluation',
    subtitleFa: 'ساختمان‌های بلند خطی و غیرخطی، پوش‌آور مودال، جداسازی پایه، آیین‌نامه‌ها و بهسازی (فصل‌های ۱۹ تا ۲۳)',
    subtitleEn: 'Elastic & inelastic buildings, modal pushover, base isolation, codes & retrofit guidelines (Ch. 19–23)',
    pages: '755–881',
  },
  {
    id: 'appendices',
    roman: 'A–C',
    titleFa: 'ضمائم کتاب و نمایه مرجع',
    titleEn: 'Book Appendices & Subject Index',
    subtitleFa: 'حوزه فرکانس و FFT، جدول کامل نمادگذاری کتاب و پاسخ مسائل منتخب فصل‌های ۱ تا ۱۸',
    subtitleEn: 'Frequency-domain FFT analysis, complete notation guide, and selected problem answers',
    pages: '883–944',
  },
];

const FACULTY_SHORT_LABELS: Readonly<Record<CrossFacultyRef['facultyId'], { fa: string; en: string }>> = {
  fac01: { fa: 'استاتیک و مقاومت', en: 'Statics' },
  fac02: { fa: 'تحلیل سازه و FEM', en: 'Structural & FEM' },
  fac03: { fa: 'مکانیک خاک', en: 'Geotech' },
  fac05: { fa: 'بتن‌آرمه', en: 'Concrete' },
  fac06: { fa: 'سازه فولادی', en: 'Steel' },
  fac07: { fa: 'زلزله کاربردی', en: 'Applied Seismic' },
  fac11: { fa: 'سازه‌های خاص', en: 'Special Struct.' },
};

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

/**
 * Formats the editorial chapter folio number (e.g., "۰۱".."۲۳" in FA, "01".."23" in EN, or "A"/"B"/"C").
 */
export function formatChapterFolio(
  chapterNumber: ChopraChapterRegistryItem['chapterNumber'],
  isFa: boolean
): string {
  if (typeof chapterNumber === 'number') {
    const padded = String(chapterNumber).padStart(2, '0');
    return isFa ? toPersianDigits(padded) : padded;
  }
  if (chapterNumber === 'AppA') return 'A';
  if (chapterNumber === 'AppB') return 'B';
  return 'C';
}

/**
 * Removes redundant leading "فصل ۱:" / "Ch. 1:" / "Appendix A:" / "ضمیمه A:" prefixes
 * so the headline pairs cleanly beside the editorial folio badge.
 */
export function stripChapterPrefix(title: string): string {
  return title
    .replace(/^فصل\s+[۰-۹0-9]+\s*[:：\-–]\s*/u, '')
    .replace(/^ضمیمه\s+[A-C](?:\s+و\s+نمایه)?\s*[:：\-–]\s*/u, '')
    .replace(/^Ch\.\s*[0-9]+\s*[:：\-–]\s*/i, '')
    .replace(/^Appendix\s+[A-C](?:\s*&\s*Index)?\s*[:：\-–]\s*/i, '')
    .trim();
}

export function getFacultyShortLabel(
  facultyId: CrossFacultyRef['facultyId'],
  uiLang: 'fa' | 'en'
): string {
  return FACULTY_SHORT_LABELS[facultyId]?.[uiLang] ?? facultyId.toUpperCase();
}

export function getChapterAudioBadgeInfo(
  lessonId: string,
  uiLang: 'fa' | 'en'
): { durationText: string; chapterCount: number; episode: ChopraAudioEpisode } | null {
  const ep = CHOPRA_AUDIO_EPISODES_BY_LESSON_ID[lessonId];
  if (!ep) return null;
  const formatted = formatAudioTime(ep.defaultDurationSec);
  return {
    durationText: uiLang === 'fa' ? toPersianDigits(formatted) : formatted,
    chapterCount: ep.chapters.length,
    episode: ep,
  };
}

export interface ChopraChapterFilterOptions {
  partFilter: 'all' | ChopraPartId;
  audioOnly: boolean;
  query: string;
}

function normalizedTopic(text: string) {
  return text.toLowerCase()
    .replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15))
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[\s\u200c-]+/g, '');
}

export function filterChopraChapters(
  chapters: readonly ChopraChapterRegistryItem[],
  opts: ChopraChapterFilterOptions
): ChopraChapterRegistryItem[] {
  const q = normalizedTopic(opts.query);
  const number = /^(?:فصل|ch(?:apter)?\.?)?(\d{1,2})$/.exec(q);
  return chapters.filter((ch) => {
    if (opts.partFilter !== 'all' && ch.partId !== opts.partFilter) return false;
    if (opts.audioOnly && !CHOPRA_AUDIO_EPISODES_BY_LESSON_ID[ch.lessonId]) return false;
    if (!q) return true;
    if (number) return ch.chapterNumber === Number(number[1]);
    const visual = CHOPRA_CHAPTER_VISUAL_META[ch.lessonId];
    return [ch.code, ch.titleFa, ch.titleEn, String(ch.chapterNumber), ch.chapterAppendix,
      visual?.hookFa, visual?.hookEn].some(field => field && normalizedTopic(field).includes(q));
  });
}

export interface ChopraPartGroup {
  meta: ChopraPartMeta;
  chapters: ChopraChapterRegistryItem[];
  completedCount: number;
  audioCount: number;
}

export function groupChaptersByPart(
  chapters: readonly ChopraChapterRegistryItem[],
  completedSet: ReadonlySet<string>
): ChopraPartGroup[] {
  const byPart = new Map<ChopraPartId, ChopraChapterRegistryItem[]>();
  for (const ch of chapters) {
    const arr = byPart.get(ch.partId);
    if (arr) arr.push(ch);
    else byPart.set(ch.partId, [ch]);
  }

  const groups: ChopraPartGroup[] = [];
  for (const meta of CHOPRA_PARTS_META) {
    const list = byPart.get(meta.id);
    if (!list || list.length === 0) continue;
    let completedCount = 0;
    let audioCount = 0;
    for (const ch of list) {
      if (completedSet.has(ch.lessonId)) completedCount++;
      if (CHOPRA_AUDIO_EPISODES_BY_LESSON_ID[ch.lessonId]) audioCount++;
    }
    groups.push({ meta, chapters: list, completedCount, audioCount });
  }
  return groups;
}

/**
 * Deduplicates cross-faculty links by facultyId so cards show clean, scannable faculty destinations
 * instead of repeating raw internal lesson IDs.
 */
export function getConciseCrossLinks(
  links: readonly CrossFacultyRef[],
  maxItems = 2
): CrossFacultyRef[] {
  const seen = new Set<string>();
  const out: CrossFacultyRef[] = [];
  for (const lnk of links) {
    if (seen.has(lnk.facultyId)) continue;
    seen.add(lnk.facultyId);
    out.push(lnk);
    if (out.length >= maxItems) break;
  }
  return out;
}
