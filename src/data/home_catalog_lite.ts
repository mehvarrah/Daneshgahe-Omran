import type { FacultyId } from './university_faculties';
import type { CalculatorId } from '../contracts/calculator_modes';

/**
 * Lightweight, zero-dependency Home & Shell catalog metadata.
 * Allows the initial Home route (`/`), Footer, and Clean/Hash Router to render
 * with 100% parity while deferring the 270+ KB full catalog bundles
 * (`university_faculties.ts`, `mecmovies.json`, `translations_fa.ts`,
 * `calculators_catalog.ts`, `study_progress.ts`, `faculty_lessons_loader.ts`)
 * until the user navigates away from Home or opens search.
 *
 * Strictly verified against canonical sources by `home_catalog_lite.test.ts`.
 */
export interface HomeFacultySummary {
  id: FacultyId;
  num: number;
  code: string;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
  totalLessons: number;
  activeLessons: number;
  canonicalAssetsCount: number;
}

export interface HomeChapterLite {
  id: string;
  num: number | null;
  faShort: string;
  enShort: string;
  total: number;
  movieKeys: readonly string[];
}

export const HOME_STUDY_PROGRESS_EVENT = 'daneshkade-study-progress-updated';

export const HOME_STATS = {
  totalFaculties: 14,
  totalSubtopics: 450,
  activeSubtopics: 434,
  sharedToolSubtopics: 16,
  upcomingSubtopics: 0,
} as const;

export const HOME_FAC12_ACTIVE_VIRTUAL_LABS_COUNT = 15;
export const HOME_CALCULATORS_COUNT = 28;
export const HOME_TOTAL_MODULES_COUNT = 164;
export const HOME_SOIL_3D_STATIONS_COUNT = 8;
export const HOME_STEEL_3D_CONNECTIONS_COUNT = 19;

export const HOME_FACULTIES_LITE: readonly HomeFacultySummary[] = [
  {
    id: 'fac01',
    num: 1,
    code: 'CE-100',
    titleFa: 'استاتیک و مقاومت مصالح',
    titleEn: 'Statics & Mechanics of Materials',
    summaryFa:
      'پایه علمی تحلیل تنش، کرنش، پیچش، خمش، برش، تغییرشکل تیرها، دایره مور و معیارهای شکست (شامل تمام ۱۶ فصل و ۱۶۴ ماژول تعاملی پایه).',
    summaryEn:
      'Core foundation covering equilibrium, stress, strain, torsion, bending, shear, beam deflections, Mohr’s circle, and failure criteria (all 16 foundation chapters & 164 interactive modules).',
    totalLessons: 21,
    activeLessons: 21,
    canonicalAssetsCount: 30,
  },
  {
    id: 'fac02',
    num: 2,
    code: 'CE-200',
    titleFa: 'تحلیل سازه',
    titleEn: 'Structural Analysis',
    summaryFa:
      'تحلیل سازه‌های معین و نامعین استاتیکی، خرپا و قاب، روش‌های انرژی و کار مجازی، تحلیل ماتریسی، مبانی اجزای محدود و تحلیل مرتبه دوم P-Δ.',
    summaryEn:
      'Determinate & indeterminate structures, trusses, frames, energy & virtual work methods, matrix stiffness analysis, FEM basics, and 2nd-order P-Δ analysis.',
    totalLessons: 35,
    activeLessons: 35,
    canonicalAssetsCount: 11,
  },
  {
    id: 'fac03',
    num: 3,
    code: 'CE-300',
    titleFa: 'مکانیک خاک و مهندسی پی',
    titleEn: 'Soil Mechanics & Foundation Engineering',
    summaryFa:
      'فیزیک و طبقه‌بندی خاک، نفوذپذیری و تراوش، تنش مؤثر، تحکیم، مقاومت برشی، فشار جانبی، دیوار حائل، ظرفیت باربری، نشست و طراحی پی سطحی و عمیق.',
    summaryEn:
      'Soil classification, seepage, effective stress, consolidation, shear strength, earth pressure, retaining walls, bearing capacity, settlement, and shallow/deep foundations.',
    totalLessons: 36,
    activeLessons: 36,
    canonicalAssetsCount: 7,
  },
  {
    id: 'fac04',
    num: 4,
    code: 'CE-400',
    titleFa: 'راهسازی و مهندسی حمل‌ونقل',
    titleEn: 'Highway & Transportation Engineering',
    summaryFa:
      'مطالعات مسیر، طراحی هندسی قوس‌های افقی و قائم، دید توقف و سبقت، روسازی انعطاف‌پذیر و صلب، مهندسی ترافیک، زهکشی و عملیات خاکی.',
    summaryEn:
      'Route selection, horizontal & vertical alignment, sight distance, flexible & rigid pavements, traffic engineering, drainage, earthwork, and pavement maintenance.',
    totalLessons: 39,
    activeLessons: 39,
    canonicalAssetsCount: 14,
  },
  {
    id: 'fac05',
    num: 5,
    code: 'CE-500',
    titleFa: 'مهندسی بتن و بتن‌آرمه',
    titleEn: 'Concrete Technology & Reinforced Concrete',
    summaryFa:
      'دو مسیر آموزشی مستقل و هم‌پیوند: (الف) تکنولوژی بتن (سیمان، هیدراتاسیون، سنگ‌دانه، طرح اختلاط، بتن تازه/سخت‌شده، آزمایشگاه، اجرا، دوام، بتن‌های ویژه و QC) و (ب) تحلیل و طراحی سازه‌های بتن‌آرمه (تیر، برش/پیچش، ستون P–M، دال، دیوار برشی، پی، لرزه‌ای، پیش‌تنیده و مقاوم‌سازی).',
    summaryEn:
      'Two independent yet linked learning tracks: (A) Concrete Technology (cement, hydration, aggregates, mix design, fresh/hardened properties, lab testing, execution, durability, special concretes & QC) and (B) RC Analysis & Design (beams, shear/torsion, P–M columns, slabs, walls, footings, seismic, prestressed & retrofit).',
    totalLessons: 36,
    activeLessons: 36,
    canonicalAssetsCount: 8,
  },
  {
    id: 'fac06',
    num: 6,
    code: 'CE-600',
    titleFa: 'مهندسی فولاد',
    titleEn: 'Structural Steel Design',
    summaryFa:
      'رفتار فولاد ساختمانی، اعضای کششی و فشاری، کمانش کلی و موضعی، طراحی تیر و ستون و تیرورق، اتصالات پیچی و جوشی، مهاربندها، خستگی و حفاظت.',
    summaryEn:
      'Structural steel mechanics, tension & compression members, global & local buckling, beam/column/plate-girder design, bolted & welded connections, bracing, fatigue & corrosion.',
    totalLessons: 22,
    activeLessons: 22,
    canonicalAssetsCount: 13,
  },
  {
    id: 'fac07',
    num: 7,
    code: 'CE-700',
    titleFa: 'مهندسی زلزله و دینامیک سازه',
    titleEn: 'Earthquake Engineering & Structural Dynamics',
    summaryFa:
      'لرزه‌شناسی مهندسی، ارتعاش سیستم‌های SDOF و MDOF، طیف پاسخ، تحلیل طیفی و تاریخچه زمانی، رفتار غیرخطی، شکل‌پذیری، جداسازهای لرزه‌ای و بهسازی.',
    summaryEn:
      'Engineering seismology, SDOF/MDOF vibration, response spectra, modal & time-history analysis, inelastic behavior, ductility, base isolation, dampers, and seismic retrofit.',
    totalLessons: 50,
    activeLessons: 50,
    canonicalAssetsCount: 6,
  },
  {
    id: 'fac08',
    num: 8,
    code: 'CE-800',
    titleFa: 'مهندسی آب و محیط‌زیست',
    titleEn: 'Water Resources & Environmental Engineering',
    summaryFa:
      'مکانیک سیالات، هیدرولیک کانال‌های باز و لوله‌های تحت فشار، هیدرولوژی، سازه‌های هیدرولیکی، منابع آب و تصفیه آب و فاضلاب.',
    summaryEn:
      'Fluid mechanics, open-channel & pipe hydraulics, engineering hydrology, hydraulic structures, water resources, water/wastewater treatment, and environmental engineering.',
    totalLessons: 27,
    activeLessons: 27,
    canonicalAssetsCount: 8,
  },
  {
    id: 'fac09',
    num: 9,
    code: 'CE-900',
    titleFa: 'نقشه‌برداری و ژئوماتیک',
    titleEn: 'Surveying & Geomatics Engineering',
    summaryFa:
      'ترازیابی، پیمایش، نقشه‌برداری مسیر و ساختمانی، ژئودزی، تعیین موقعیت ماهواره‌ای GPS/GNSS، فتوگرامتری، GIS و محاسبه حجم عملیات خاکی.',
    summaryEn:
      'Leveling, traversing, route & construction surveying, geodesy, GPS/GNSS positioning, photogrammetry, GIS, and area/earthwork volume calculations.',
    totalLessons: 10,
    activeLessons: 10,
    canonicalAssetsCount: 5,
  },
  {
    id: 'fac10',
    num: 10,
    code: 'CE-950',
    titleFa: 'مدیریت ساخت و اجرا',
    titleEn: 'Construction Engineering & Management',
    summaryFa:
      'اصول اجرای ساختمان، برنامه‌ریزی و کنترل پروژه (CPM/PERT/EVM)، متره و برآورد، صورت‌وضعیت، مدیریت هزینه و منابع، ایمنی کارگاه و BIM.',
    summaryEn:
      'Building construction practices, scheduling & control (CPM/PERT/EVM), quantity take-off, progress billing, cost & resource management, site safety, QA/QC, and BIM.',
    totalLessons: 51,
    activeLessons: 51,
    canonicalAssetsCount: 5,
  },
  {
    id: 'fac11',
    num: 11,
    code: 'CE-990',
    titleFa: 'سازه‌های خاص',
    titleEn: 'Special Structures (Bridges, Tunnels & Tall Buildings)',
    summaryFa:
      'پل‌سازی و طراحی مقدماتی پل، تونل و سازه‌های زیرزمینی، ساختمان‌های بلندمرتبه، سازه‌های صنعتی، دریایی و مهندسی سواحل.',
    summaryEn:
      'Bridge engineering, tunnels & underground structures, tall buildings, industrial facilities, offshore structures, coastal engineering, and special shells/spatial structures.',
    totalLessons: 17,
    activeLessons: 17,
    canonicalAssetsCount: 7,
  },
  {
    id: 'fac12',
    num: 12,
    code: 'CE-000',
    titleFa: 'دانشکده ریاضیات و محاسبات مهندسی عمران',
    titleEn: 'Mathematics & Computational Civil Engineering',
    summaryFa:
      'مرجع مرکزی ریاضیات دانشگاه عمران از پایه تا تحصیلات تکمیلی: پیش‌نیازها، ریاضی ۱ و ۲، جبر خطی و ماتریس‌ها، معادلات دیفرانسیل، ریاضیات مهندسی، محاسبات عددی، آمار و احتمال، بهینه‌سازی، برنامه‌نویسی علمی و ریاضیات پیشرفته عمران.',
    summaryEn:
      'Central mathematics hub for civil engineering from zero prerequisites to graduate modeling: Calculus I & II, Linear Algebra, ODEs, Engineering Math (Fourier/Laplace/PDE), Numerical Methods, Probability & Statistics, Optimization, Scientific Computing, and Continuum/FEM Foundations.',
    totalLessons: 63,
    activeLessons: 63,
    canonicalAssetsCount: 3,
  },
  {
    id: 'fac13',
    num: 13,
    code: 'ENG-000',
    titleFa: 'دانشکده زبان انگلیسی عمومی و تخصصی مهندسی عمران',
    titleEn: 'Faculty of General & Civil Engineering English',
    summaryFa:
      'دانشکده اختصاصی زبان انگلیسی دانشگاه دیجیتال عمران (صرفاً زبان انگلیسی): مسیر علمی CEFR از Pre-A1 تا C2، انگلیسی تخصصی ۷ حوزه مهندسی عمران، واژه‌نامه فنی با IPA و هم‌آیی‌ها، مرور فاصله‌دار SM-2 و آمادگی آزمون کارشناسی ارشد عمران (کد ۱۲۶۴).',
    summaryEn:
      'Dedicated English-only faculty of the Civil Engineering Digital University: structured CEFR Pre-A1 to C2 four-skills progression paired with 7-domain Civil Engineering ESP, IPA-annotated technical glossary, SM-2 spaced repetition, and Iranian Civil M.Sc. (Code 1264) preparation.',
    totalLessons: 9,
    activeLessons: 9,
    canonicalAssetsCount: 6,
  },
  {
    id: 'fac14',
    num: 14,
    code: 'CE-050',
    titleFa: 'علوم پایه و مکانیک مهندسی',
    titleEn: 'Basic Sciences & Engineering Mechanics',
    summaryFa:
      'دانشکدهٔ علوم پایه و مکانیک مهندسی: فیزیک ۱ و ۲، شیمی عمومی و شیمی مصالح، رسم فنی و نقشه‌کشی ساختمان، دینامیک مهندسی (سینماتیک و سینتیک ذره و جسم صلب و ارتعاش مقدماتی) و دروس عمومی و حرفه‌ای؛ پایهٔ علمی همهٔ دانشکده‌های تخصصی عمران.',
    summaryEn:
      'Basic Sciences & Engineering Mechanics faculty: Physics I & II, general and materials chemistry, technical drawing & building drafting, engineering dynamics (particle and rigid-body kinematics/kinetics and introductory vibration), and general & professional courses — the scientific foundation of every civil specialty faculty.',
    totalLessons: 34,
    activeLessons: 34,
    canonicalAssetsCount: 2,
  },
];

export const HOME_FACULTIES_LITE_MAP = new Map<string, HomeFacultySummary>(
  HOME_FACULTIES_LITE.map((f) => [f.id, f])
);

export function getHomeFacultyLiteById(id: string): HomeFacultySummary | undefined {
  return HOME_FACULTIES_LITE_MAP.get(id);
}

export const VALID_FACULTY_IDS = new Set<string>(HOME_FACULTIES_LITE.map((f) => f.id));

export type FacultyCluster = 'all' | 'foundations' | 'structures' | 'infra' | 'mgmt_special';

export const HOME_FACULTY_CLUSTERS: Record<Exclude<FacultyCluster, 'all'>, readonly FacultyId[]> = {
  foundations: ['fac14', 'fac12', 'fac13', 'fac01'],
  structures: ['fac02', 'fac05', 'fac06', 'fac07'],
  infra: ['fac03', 'fac04', 'fac08'],
  mgmt_special: ['fac09', 'fac10', 'fac11'],
};

export const VALID_CALC_IDS = new Set<CalculatorId>([
  'axial_stress',
  'strain',
  'axial_deform',
  'torsion_angle',
  'torsion_shear',
  'section_inertia',
  'bending_stress',
  'transverse_shear',
  'beam_reactions',
  'beam_deflection',
  'stress_transform',
  'pressure_vessel',
  'combined_load',
  'factor_safety',
  'column_buckling',
  'frame_2d',
  'chopra_dynamics',
  'statics_lab',
  'structural_lab',
  'geotech_lab',
  'highway_lab',
  'concrete_lab',
  'steel_lab',
  'seismic_lab',
  'water_env_lab',
  'surveying_lab',
  'construction_lab',
  'special_structures_lab',
]);

function makeChapterKeys(chId: string, count: number): string[] {
  const numStr = chId.slice(2);
  const out: string[] = [];
  for (let i = 1; i <= count; i++) {
    if (chId === 'ch12' && i === 14) {
      out.push('ch12/m12_14_dup');
    } else {
      out.push(`${chId}/m${numStr}_${String(i).padStart(2, '0')}_s000.html`);
    }
  }
  return out;
}

export const HOME_CHAPTERS_LITE: readonly HomeChapterLite[] = [
  { id: 'ch01', num: 1, faShort: 'تنش (Stress)', enShort: 'Stress', total: 13, movieKeys: makeChapterKeys('ch01', 13) },
  { id: 'ch02', num: 2, faShort: 'کرنش (Strain)', enShort: 'Strain', total: 5, movieKeys: makeChapterKeys('ch02', 5) },
  { id: 'ch03', num: 3, faShort: 'خواص مکانیکی مصالح', enShort: 'Mechanical Properties of Materials', total: 3, movieKeys: makeChapterKeys('ch03', 3) },
  { id: 'ch04', num: 4, faShort: 'مفاهیم طراحی', enShort: 'Design Concepts', total: 3, movieKeys: makeChapterKeys('ch04', 3) },
  { id: 'ch05', num: 5, faShort: 'تغییرشکل محوری', enShort: 'Axial Deformation', total: 15, movieKeys: makeChapterKeys('ch05', 15) },
  { id: 'ch06', num: 6, faShort: 'پیچش (Torsion)', enShort: 'Torsion', total: 24, movieKeys: makeChapterKeys('ch06', 24) },
  { id: 'ch07', num: 7, faShort: 'تعادل تیرها', enShort: 'Equilibrium of Beams', total: 3, movieKeys: makeChapterKeys('ch07', 3) },
  { id: 'ch08', num: 8, faShort: 'خمش (Bending)', enShort: 'Bending', total: 23, movieKeys: makeChapterKeys('ch08', 23) },
  { id: 'ch09', num: 9, faShort: 'تنش برشی در تیرها', enShort: 'Shear Stress In Beams', total: 13, movieKeys: makeChapterKeys('ch09', 13) },
  { id: 'ch10', num: 10, faShort: 'خیز تیرها', enShort: 'Beam Deflections', total: 14, movieKeys: makeChapterKeys('ch10', 14) },
  { id: 'ch11', num: 11, faShort: 'تیرهای نامعین استاتیکی', enShort: 'Statically Indeterminate Beams', total: 4, movieKeys: makeChapterKeys('ch11', 4) },
  { id: 'ch12', num: 12, faShort: 'تبدیلات تنش', enShort: 'Stress Transformations', total: 19, movieKeys: makeChapterKeys('ch12', 19) },
  { id: 'ch13', num: 13, faShort: 'تبدیلات کرنش', enShort: 'Strain Transformations', total: 7, movieKeys: makeChapterKeys('ch13', 7) },
  { id: 'ch14', num: 14, faShort: 'مخازن جدارنازک تحت فشار', enShort: 'Thin-Walled Pressure Vessels', total: 5, movieKeys: makeChapterKeys('ch14', 5) },
  { id: 'ch15', num: 15, faShort: 'بارگذاری‌های مرکب', enShort: 'Combined Loads', total: 7, movieKeys: makeChapterKeys('ch15', 7) },
  { id: 'ch16', num: null, faShort: 'ضمائم (Appendices)', enShort: 'Appendices', total: 6, movieKeys: makeChapterKeys('ch16', 6) },
];

export const VALID_CHAPTER_IDS = new Set<string>(HOME_CHAPTERS_LITE.map((c) => c.id));

export function readCompletedLessonIdsLite(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem('daneshkade_completed_lessons_v1');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function readLessonBookmarksLite(): string[] {
  if (typeof window === 'undefined') return [];
  const readList = (key: string): string[] => {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  };
  const unified = readList('daneshkade_study_bookmarks_v1');
  const leg04 = readList('daneshkade_fac04_bookmarks');
  const leg03 = readList('daneshkade_fac03_bookmarks');
  if (leg04.length === 0 && leg03.length === 0) return unified;
  return Array.from(new Set([...unified, ...leg04, ...leg03]));
}

export function readLessonNotesLite(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const readMap = (key: string): Record<string, string> => {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      const out: Record<string, string> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'string' && v.trim().length > 0) out[k] = v;
      }
      return out;
    } catch {
      return {};
    }
  };
  return {
    ...readMap('daneshkade_fac04_notes'),
    ...readMap('daneshkade_fac03_notes'),
    ...readMap('daneshkade_study_notes_v1'),
  };
}

export function readLastStudiedLessonLite(): {
  facultyId: string;
  lessonId: string;
  titleFa?: string;
  titleEn?: string;
} | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem('daneshkade_last_lesson_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.facultyId === 'string' && typeof parsed.lessonId === 'string') {
        return {
          facultyId: parsed.facultyId,
          lessonId: parsed.lessonId,
          ...(typeof parsed.titleFa === 'string' && parsed.titleFa.trim() ? { titleFa: parsed.titleFa } : {}),
          ...(typeof parsed.titleEn === 'string' && parsed.titleEn.trim() ? { titleEn: parsed.titleEn } : {}),
        };
      }
    }
    const leg04 = window.localStorage.getItem('daneshkade_fac04_last_lesson');
    if (leg04) return { facultyId: 'fac04', lessonId: leg04 };
    const leg03 = window.localStorage.getItem('daneshkade_fac03_last_lesson');
    if (leg03) return { facultyId: 'fac03', lessonId: leg03 };
  } catch {
    // Ignore storage restriction
  }
  return null;
}

export function getOwnerFacultyForChapterLite(_chapterId: string): FacultyId {
  return 'fac01';
}
