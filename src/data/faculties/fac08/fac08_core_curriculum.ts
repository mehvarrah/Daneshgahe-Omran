import type {
  AcademicBibliographyEntry,
  ReadinessCheckItem,
} from '../../university_lessons_types';
import type { WaterEnvModeId } from '../../../contracts/calculator_modes';

export const FAC08_LAST_SCIENTIFIC_REVIEW = '2026-12-16';

export type WaterGroupId =
  | 'group_a'
  | 'group_b'
  | 'group_c'
  | 'group_d'
  | 'group_e'
  | 'group_f'
  | 'group_g';

export type WaterTrackId =
  | 'freshman_zero'
  | 'bs_core'
  | 'ms_software'
  | 'capstone_project';

export type WaterReviewStatus = 'published' | 'in_review' | 'draft';

export type Fac08DifficultyLevel =
  | 'intro_zero'
  | 'undergraduate'
  | 'graduate_software'
  | 'capstone';

export interface Fac08GroupDescriptor {
  id: WaterGroupId;
  letterFa: string;
  code: string;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
  targetTrack: WaterTrackId;
}

export interface Fac08TrackDescriptor {
  id: WaterTrackId;
  titleFa: string;
  titleEn: string;
  audienceFa: string;
  audienceEn: string;
  summaryFa: string;
  summaryEn: string;
  badgeCode: string;
}

export interface Fac08CurriculumModule {
  code: string;
  groupId: WaterGroupId;
  trackId: WaterTrackId;
  level: Fac08DifficultyLevel;
  reviewStatus: WaterReviewStatus;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
  /** Live lesson key in FAC08_WATER_LESSONS (if already active) */
  activeLessonId?: string;
  /** Target modular chunk key for Phase 3–5 rollout */
  targetChunkKey: WaterGroupId;
  prereqCodes: string[];
  recommendedWaterMode?: WaterEnvModeId;
  relatedCalcId?: 'water_env_lab' | 'pressure_vessel';
  softwareTools: string[];
  bibliographyIds: string[];
  lastReviewedDate: string;
  authorNoteFa: string;
}

export interface Fac08PrereqRefresher {
  id: string;
  titleFa: string;
  titleEn: string;
  whyNeededFa: string;
  whyNeededEn: string;
  explanationFa: string;
  explanationEn: string;
  keyFormulaLatex: string;
  miniExampleFa: string;
  miniExampleEn: string;
  miniExampleLatex: string;
  crossFacultyTarget?: { facultyId: string; lessonId: string; labelFa: string; labelEn: string };
}

export interface Fac08CrossFacultyBridge {
  id: string;
  targetFacultyId: string;
  targetFacultyCode: string;
  targetFacultyFa: string;
  targetFacultyEn: string;
  targetLessonId?: string;
  boundaryRuleFa: string;
  boundaryRuleEn: string;
  sharedConceptFa: string;
  sharedConceptEn: string;
  direction: 'prerequisite' | 'bidirectional' | 'application';
}

export interface Fac08VirtualLabItem {
  id: string;
  labNum: number;
  titleFa: string;
  titleEn: string;
  groupId: WaterGroupId;
  status: 'active_now';
  calcId: 'water_env_lab' | 'pressure_vessel';
  waterMode?: WaterEnvModeId;
  hostLessonId: string;
  goalFa: string;
  goalEn: string;
  parametersFa: string;
  parametersEn: string;
}

export interface Fac08PracticalLabProtocol {
  id: string;
  code: string;
  category: 'hydraulics' | 'hydrometry' | 'water_quality';
  titleFa: string;
  titleEn: string;
  instrumentsFa: string;
  instrumentsEn: string;
  procedureFa: string[];
  procedureEn: string[];
  qaSafetyFa: string;
  qaSafetyEn: string;
  hostLessonId: string;
}

export interface Fac08CapstoneCase {
  id: string;
  code: string;
  titleFa: string;
  titleEn: string;
  dataTag: 'synthetic_sample';
  standardsCitedFa: string;
  standardsCitedEn: string;
  softwareChain: string[];
  scenarioFa: string;
  scenarioEn: string;
  deliverablesFa: string[];
  deliverablesEn: string[];
  linkedLessonIds: string[];
  recommendedWaterMode: WaterEnvModeId;
}

export interface Fac08SoftwareItem {
  id: string;
  name: string;
  vendorOrOrg: string;
  licenseType: 'Open / Public Domain' | 'Open Source (GPL/MIT)' | 'Scientific Stack';
  domainFa: string;
  domainEn: string;
  roleInFac08Fa: string;
  roleInFac08En: string;
  officialUrl: string;
}

export interface Fac08GlossaryTerm {
  id: string;
  category: 'fluids' | 'hydraulics' | 'hydrology' | 'treatment' | 'environment';
  termFa: string;
  termEn: string;
  symbol?: string;
  unit?: string;
  definitionFa: string;
  definitionEn: string;
  formulaLatex?: string;
}

export interface Fac08IranStandardNote {
  id: string;
  code: string;
  authorityFa: string;
  authorityEn: string;
  titleFa: string;
  titleEn: string;
  statusNoteFa: string;
  statusNoteEn: string;
  scopeFa: string;
  scopeEn: string;
  validityStatus: 'active_code' | 'supersedes_obsolete' | 'verify_latest_limits';
}

export const FAC08_EDITORIAL_DISCLAIMER = {
  fa: 'این محتوا با هدف آموزش مهندسی آب و محیط‌زیست تدوین شده و جایگزین کنترل ارقام نهایی از متن رسمی ویرایش معتبر استانداردها (استاندارد ملی ۱۰۵۳ و ۱۰۱۱، نشریه ۳-۱۱۷، ضابطه ۱۱۸، نشریه ۲۸۲ و حدود مجاز سازمان حفاظت محیط‌زیست) در پروژه‌های اجرایی نیست.',
  en: 'Designed for civil and environmental engineering education; always verify current statutory limits and official code editions (INSO 1053/1011, Pub. 3-117, Code 118, Pub. 282, and EPA Iran discharge permits) prior to final project design.',
};

export const FAC08_GROUPS: readonly Fac08GroupDescriptor[] = [
  {
    id: 'group_a',
    letterFa: 'گروه الف',
    code: 'HYD-A',
    titleFa: 'پایه‌ها و زبان مشترک علمی (از صفر)',
    titleEn: 'Foundations & Common Scientific Language (From Zero)',
    summaryFa: 'فیزیک و شیمی آب، هیدرواستاتیک، معادلات پیوستگی، برنولی، مومنتوم و آنالیز ابعادی.',
    summaryEn: 'Water physics/chemistry, hydrostatics, continuity, Bernoulli energy, momentum & dimensional analysis.',
    targetTrack: 'freshman_zero',
  },
  {
    id: 'group_b',
    letterFa: 'گروه ب',
    code: 'HYD-B',
    titleFa: 'هیدرولیک کاربردی و سازه‌های آبی',
    titleEn: 'Applied Hydraulics & Hydraulic Structures',
    summaryFa: 'جریان تحت فشار و ضربه قوچ، کانال‌های باز، پروفیل‌های GVF، پرش هیدرولیکی، رسوب، سرریزها و سدهای وزنی.',
    summaryEn: 'Pressurized pipes & water hammer, open channels, GVF profiles, hydraulic jumps, sediment, spillways & gravity dams.',
    targetTrack: 'bs_core',
  },
  {
    id: 'group_c',
    letterFa: 'گروه پ',
    code: 'HYD-C',
    titleFa: 'هیدرولوژی مهندسی، منابع آب و اقلیم',
    titleEn: 'Engineering Hydrology, Water Resources & Climate',
    summaryFa: 'بارش و IDF، تبخیر-تعرق، نفوذ SCS-CN، هیدروگراف، روندیابی سیل، آب زیرزمینی، مدیریت حوضه و تاب‌آوری اقلیمی.',
    summaryEn: 'Rainfall/IDF, ET, SCS-CN infiltration, unit hydrographs, flood routing, groundwater wells, IWRM & climate resilience.',
    targetTrack: 'bs_core',
  },
  {
    id: 'group_d',
    letterFa: 'گروه ت',
    code: 'WAT-D',
    titleFa: 'آبرسانی و مهندسی تصفیه آب شرب',
    titleEn: 'Water Supply & Drinking Water Treatment',
    summaryFa: 'نیاز آبی، کیفیت آب (WHO و ۱۰۵۳/۱۰۱۱)، انتقال و ذخیره (نشریه ۳-۱۱۷)، انعقاد، ته‌نشینی، فیلتراسیون و گندزدایی.',
    summaryEn: 'Water demand, potable standards (WHO & INSO 1053/1011), conveyance/storage (Pub. 3-117), coagulation, settling, filtration & disinfection.',
    targetTrack: 'bs_core',
  },
  {
    id: 'group_e',
    letterFa: 'گروه ث',
    code: 'WWT-E',
    titleFa: 'فاضلاب، کنترل آلودگی و اقتصاد چرخشی',
    titleEn: 'Wastewater, Pollution Control & Circular Reuse',
    summaryFa: 'شبکه فاضلاب و آب سطحی (ضابطه ۱۱۸)، BOD/COD، لجن فعال، فرآیندهای بی‌هوازی، تصفیه لجن و بازچرخانی ایمن پساب.',
    summaryEn: 'Sewer & stormwater design (Code 118), BOD/COD kinetics, activated sludge, anaerobic reactors, biosolids & safe water reuse.',
    targetTrack: 'bs_core',
  },
  {
    id: 'group_f',
    letterFa: 'گروه ج',
    code: 'ENV-F',
    titleFa: 'مهندسی محیط‌زیست، اکوهیدرولیک و پایداری',
    titleEn: 'Environmental Engineering, Ecohydraulics & Sustainability',
    summaryFa: 'مدل اکسیژن رودخانه (Streeter–Phelps)، انتقال آلاینده در آب زیرزمینی، شیرابه پسماند، EIA و راه‌حل‌های مبتنی بر طبیعت.',
    summaryEn: 'Stream DO sag (Streeter–Phelps), groundwater contaminant transport, leachate control, EIA & nature-based solutions.',
    targetTrack: 'ms_software',
  },
  {
    id: 'group_g',
    letterFa: 'گروه چ',
    code: 'LAB-G',
    titleFa: 'نرم‌افزارها، داده هیدرولوژیکی و پروژه‌های جامع',
    titleEn: 'Computational Workflows, Data & Integrated Capstones',
    summaryFa: 'گردش‌کار EPANET، EPA SWMM، HEC-RAS، HEC-HMS، QGIS برای حوضه و تحلیل سری‌های زمانی آب در پایتون.',
    summaryEn: 'Engineering workflows for EPANET, EPA SWMM, HEC-RAS, HEC-HMS, QGIS watershed delineation & Python time-series analytics.',
    targetTrack: 'capstone_project',
  },
];

export const FAC08_TRACKS: readonly Fac08TrackDescriptor[] = [
  {
    id: 'freshman_zero',
    titleFa: 'مسیر ۱ · شروع از صفر (دبیرستان تا مبانی سیالات)',
    titleEn: 'Track 1 · From-Zero Foundations',
    audienceFa: 'دانشجویان ورودی جدید و مرور سریع پیش‌نیازهای فیزیک و شیمی آب',
    audienceEn: 'Freshmen & rapid physics/chemistry refreshers',
    summaryFa: 'درک شهودی فشار، وزن مخصوص، چرخه آب، غلظت mg/L و معادله انرژی بدون فرض قبلی پیچیده.',
    summaryEn: 'Intuitive grasp of pressure, water density, hydrologic cycle, mg/L chemistry & energy line.',
    badgeCode: 'ZERO-101',
  },
  {
    id: 'bs_core',
    titleFa: 'مسیر ۲ · هسته کارشناسی عمران (گروه‌های ب، پ، ت، ث)',
    titleEn: 'Track 2 · Core Undergraduate Civil Curriculum',
    audienceFa: 'دروس اصلی مکانیک سیالات، هیدرولیک، هیدرولوژی، سازه‌های آبی و آب و فاضلاب',
    audienceEn: 'Core B.Sc. fluids, hydraulics, hydrology, structures & water/wastewater',
    summaryFa: 'پوشش کامل مباحث کلاسیک، حل دستی مرحله‌به‌مرحله، ضوابط ایران (۳-۱۱۷، ۱۱۸، ۲۸۲) و ابزار ۲۵.',
    summaryEn: 'Full step-by-step analytical design, verified Iranian codes & Tool #25 lab workflows.',
    badgeCode: 'BSc-CORE',
  },
  {
    id: 'ms_software',
    titleFa: 'مسیر ۳ · ارشد، مدل‌سازی و تاب‌آوری زیست‌محیطی',
    titleEn: 'Track 3 · Graduate Modeling & Eco-Resilience',
    audienceFa: 'گرایش‌های مهندسی آب، سازه‌های هیدرولیکی، منابع آب و مهندسی محیط‌زیست',
    audienceEn: 'Water resources, hydraulic structures & environmental M.Sc. tracks',
    summaryFa: 'اکوهیدرولیک، انتقال آلاینده، تحلیل فراوانی اقلیمی و گردش‌کارهای EPANET/SWMM/HEC-RAS/QGIS.',
    summaryEn: 'Ecohydraulics, solute transport, climate risk & EPANET/SWMM/HEC-RAS/QGIS modeling.',
    badgeCode: 'MSc-SIM',
  },
  {
    id: 'capstone_project',
    titleFa: 'مسیر ۴ · کارگاه‌های عملی و پروژه‌های جامع طراحی',
    titleEn: 'Track 4 · Applied Labs & Capstone Projects',
    audienceFa: 'تلفیق محاسبات عددی، انتخاب استاندارد و ممیزی گزارش مهندسی',
    audienceEn: 'End-to-end engineering design audits & multi-stage capstones',
    summaryFa: 'پروژه آبرسانی شهرک، طراحی حوضچه آرامش و تصفیه‌خانه کامل با چک‌لیست کنترل کیفیت.',
    summaryEn: 'Municipal supply, spillway stilling basin & treatment train capstones with QA audits.',
    badgeCode: 'CAP-LAB',
  },
];

export const FAC08_CORE_ORIENTATION = {
  introFa:
    'دانشکده آب و محیط‌زیست (CE-800) همه حوزه‌های آب در مهندسی عمران را در یک نقشه پیوسته از فیزیک دبیرستانی آب تا طراحی شبکه آبرسانی، فاضلاب، هیدرولوژی سیلاب، تصفیه‌خانه و مدل‌سازی محیط‌زیست سازمان‌دهی می‌کند.',
  introEn:
    'The Faculty of Water & Environmental Engineering (CE-800) unifies fluid fundamentals, pressurized/open-channel hydraulics, hydrology, water/wastewater treatment, ecohydraulics, and open engineering software workflows.',
  howToStudyFa: [
    'اگر پیش‌نیاز مکانیک سیالات یا شیمی آب را فراموش کرده‌اید، از بخش «مرور پیش‌نیاز از صفر» و گروه الف شروع کنید.',
    'برای هر درس کارشناسی و ارشد، ابتدا پل شهودی و فرمول‌ها را بخوانید و سپس مستقیماً در ۷ حالت ابزار ۲۵ (`water_env_lab`) — از لوله و مانینگ تا پروفیل GVF و هاردی‌کراس — عددگذاری کنید.',
    'مباحث مشترک با خاک (تراوش و روانگرایی)، راه (کالورت بزرگراه)، تنش لوله و ریاضیات از طریق ماتریس پیوند به دانشکده‌های مرجع ارجاع شده‌اند تا هیچ درسی دوباره تکرار نشود.',
  ],
  howToStudyEn: [
    'Start in Group A and Prerequisite Refreshers if you need a clean from-zero review of hydrostatics or mg/L chemistry.',
    'Pair each core lesson with interactive experiments across all 7 modes of Tool #25 (`water_env_lab`), including Specific Energy/GVF and Hardy-Cross pipe loops.',
    'Shared topics (soil seepage, highway culverts, pipe hoop stress, ODEs) link directly to partner faculties without duplication.',
  ],
  readinessQuestions: [
    {
      id: 'w_rq1',
      qFa: 'در فشار هیدروستاتیک داخل یک مخزن آب آرام در دمای ۲۰ درجه سانتی‌گراد، افزایش ۱ متر عمق تقریباً چند کیلوپاسکال فشار اضافه می‌کند؟',
      qEn: 'In static water at 20°C, how much pressure increase does 1 m of extra depth produce?',
      optionsFa: ['حدود ۰.۹۸ kPa', 'حدود ۹.۸۱ kPa', 'حدود ۹۸.۱ kPa', 'فشار به عمق بستگی ندارد'],
      optionsEn: ['About 0.98 kPa', 'About 9.81 kPa', 'About 98.1 kPa', 'Independent of depth'],
      correctIndex: 1,
      explanationFa: 'طبق $p = \\gamma h$ با $\\gamma \\approx 9.81\\;\\text{kN/m}^3$، هر ۱ متر ستون آب فشار را $9.81\\;\\text{kPa}$ افزایش می‌دهد.',
      explanationEn: 'Using $p = \\gamma h$ with $\\gamma \\approx 9.81\\;\\text{kN/m}^3$, 1 m of water adds $9.81\\;\\text{kPa}$.',
    },
    {
      id: 'w_rq2',
      qFa: 'کدام عدد بی‌بعد تعیین می‌کند رژیم جریان در کانال روباز زیربحرانی است یا فوق‌بحرانی؟',
      qEn: 'Which dimensionless number governs subcritical vs. supercritical regime in open-channel flow?',
      optionsFa: ['عدد رینولدز ($Re$)', 'عدد فرود ($Fr$)', 'عدد ماخ ($Ma$)', 'عدد اویلر ($Eu$)'],
      optionsEn: ['Reynolds number ($Re$)', 'Froude number ($Fr$)', 'Mach number ($Ma$)', 'Euler number ($Eu$)'],
      correctIndex: 1,
      explanationFa: 'عدد فرود $Fr = V/\\sqrt{g D_h}$ نسبت نیروی اینرسی به نیروی ثقل است؛ $Fr < 1$ زیربحرانی و $Fr > 1$ فوق‌بحرانی است.',
      explanationEn: 'Froude number $Fr = V/\\sqrt{g D_h}$ compares inertia to gravity ($Fr<1$ subcritical, $Fr>1$ supercritical).',
    },
    {
      id: 'w_rq3',
      qFa: 'واحد غلظت $\\text{mg/L}$ در محلول‌های آبی رقیق تقریباً معادل کدام عبارت است؟',
      qEn: 'In dilute aqueous solutions, $1\\;\\text{mg/L}$ is approximately equivalent to:',
      optionsFa: ['۱ درصد وزنی', '۱ قسمت در میلیون ($1\\;\\text{ppm}$)', '۱ کیلوگرم بر مترمکعب', '۱ مولار'],
      optionsEn: ['1% by mass', '1 part per million ($1\\;\\text{ppm}$)', '1 kg/m³', '1 molar'],
      correctIndex: 1,
      explanationFa: 'چون جرم ۱ لیتر آب تقریباً $1\\;\\text{kg} = 10^6\\;\\text{mg}$ است، $1\\;\\text{mg/L} \\approx 1\\;\\text{ppm}$ و برابر $1\\;\\text{g/m}^3$ خواهد بود.',
      explanationEn: 'Since 1 L of water weighs $1\\;\\text{kg} = 10^6\\;\\text{mg}$, $1\\;\\text{mg/L} \\approx 1\\;\\text{ppm} = 1\\;\\text{g/m}^3$.',
    },
    {
      id: 'w_rq4',
      qFa: 'در تصفیه آب شرب، حذف ذرات در حوضچه ته‌نشینی ایده‌آل هازن بیش از همه به کدام پارامتر هندسی وابسته است؟',
      qEn: 'In ideal Hazen discrete settling, particle removal efficiency depends primarily on which tank dimension?',
      optionsFa: ['عمق حوضچه ($H$)', 'سطح پلان افقی حوضچه ($A_s = L \\cdot W$)', 'ارتفاع سرریز خروجی', 'ضخامت دیوار بتنی'],
      optionsEn: ['Tank depth ($H$)', 'Plan surface area ($A_s = L \\cdot W$)', 'Effluent weir height', 'Concrete wall thickness'],
      correctIndex: 1,
      explanationFa: 'نرخ بارگذاری سطحی $\\text{SOR} = Q / A_s$ مستقل از عمق است؛ هر ذره‌ای با سرعت ته‌نشینی $v_s \\ge Q/A_s$ به‌طور کامل ته‌نشین می‌شود.',
      explanationEn: 'Surface overflow rate $\\text{SOR} = Q / A_s$ depends strictly on plan area, not depth.',
    },
  ] satisfies ReadinessCheckItem[],
};

export const FAC08_PREREQ_REFRESHERS: readonly Fac08PrereqRefresher[] = [
  {
    id: 'pre_water_density_pressure',
    titleFa: 'چگالی، وزن مخصوص و فشار هیدرواستاتیک',
    titleEn: 'Density, Specific Weight & Hydrostatic Pressure',
    whyNeededFa: 'اساس محاسبه بار آب روی دریچه‌ها، دیوار سدها و فشار شبکه لوله‌هاست.',
    whyNeededEn: 'Foundation for gate forces, dam loading, and water-main pressures.',
    explanationFa: 'فشار آب ساکن فقط به عمق عمودی از سطح آزاد ($h$) و وزن مخصوص آب ($\\gamma = \\rho g$) بستگی دارد و به شکل ظرف ربطی ندارد.',
    explanationEn: 'Static water pressure depends solely on vertical depth below the free surface ($h$) and specific weight ($\\gamma = \\rho g$).',
    keyFormulaLatex: 'p = \\gamma\\,h = \\rho\\,g\\,h,\\qquad \\gamma_{\\text{water}} \\approx 9.81\\;\\text{kN/m}^3',
    miniExampleFa: 'فشار در کف مخزن ارتفاعی با عمق آب ۶ متر:',
    miniExampleEn: 'Gauge pressure at the bottom of a 6 m deep reservoir:',
    miniExampleLatex: 'p = 9.81 \\times 6 = 58.86\\;\\text{kPa}',
  },
  {
    id: 'pre_mass_continuity',
    titleFa: 'پیوستگی جریان، دبی حجمی و تبدیل واحدها',
    titleEn: 'Flow Continuity, Volumetric Discharge & Unit Conversions',
    whyNeededFa: 'رایج‌ترین خطای دانشجویان آب، اشتباه بین لیتر بر ثانیه، مترمکعب بر ساعت و مترمکعب بر روز است.',
    whyNeededEn: 'Converting between L/s, m³/h, and m³/day prevents 10x–1000x sizing errors.',
    explanationFa: 'برای سیال تراکم‌ناپذیر (آب) در جریان ماندگار، دبی حجمی $Q = A \\cdot V$ در تمام مقاطع یک خط لوله بدون انشعاب ثابت است.',
    explanationEn: 'For steady incompressible flow, volumetric discharge $Q = A \\cdot V$ remains constant along an unbranched conduit.',
    keyFormulaLatex: 'Q = A_1 V_1 = A_2 V_2,\\qquad 1\\;\\text{m}^3/\\text{s} = 1000\\;\\text{L/s} = 3600\\;\\text{m}^3/\\text{hr} = 86{,}400\\;\\text{m}^3/\\text{day}',
    miniExampleFa: 'دبی تصفیه‌خانه $12{,}000\\;\\text{m}^3/\\text{day}$ بر حسب لیتر بر ثانیه:',
    miniExampleEn: 'A $12{,}000\\;\\text{m}^3/\\text{day}$ treatment plant flow in L/s:',
    miniExampleLatex: 'Q = \\frac{12{,}000 \\times 1000}{86{,}400} = 138.9\\;\\text{L/s}',
  },
  {
    id: 'pre_aq_chem_units',
    titleFa: 'شیمی پایه آب: غلظت mg/L، اکسیژن و کینتیک مرتبه اول',
    titleEn: 'Water Chemistry Basics: mg/L, DO & First-Order Kinetics',
    whyNeededFa: 'برای خواندن جدول استاندارد ۱۰۵۳، دوز کلر، تصفیه و مدل BOD رودخانه ضروری است.',
    whyNeededEn: 'Essential for INSO 1053 limits, chlorine dosing, and BOD river modeling.',
    explanationFa: 'نرخ تجزیه بسیاری از آلاینده‌ها متناسب با غلظت باقی‌مانده است که معادله نمایی پایه $e$ را نتیجه می‌دهد.',
    explanationEn: 'Many biological and chemical reactions follow first-order exponential decay over time.',
    keyFormulaLatex: 'C(t) = C_0\\,e^{-k t},\\qquad \\text{Mass Flow} = Q\\,(\\text{m}^3/\\text{day}) \\times C\\,(\\text{mg/L}) \\times 10^{-3}\\;[\\text{kg/day}]',
    miniExampleFa: 'بار آلاینده روزانه دبی $5000\\;\\text{m}^3/\\text{day}$ با $\\text{BOD}_5 = 200\\;\\text{mg/L}$:',
    miniExampleEn: 'Daily organic mass load for $5000\\;\\text{m}^3/\\text{day}$ at $\\text{BOD}_5=200\\;\\text{mg/L}$:',
    miniExampleLatex: '\\dot{M} = 5000 \\times 200 \\times 10^{-3} = 1000\\;\\text{kg/day}',
    crossFacultyTarget: {
      facultyId: 'fac12',
      lessonId: 'f12_e1',
      labelFa: 'مرور معادلات دیفرانسیل مرتبه اول در دانشکده ریاضی',
      labelEn: 'Review 1st-Order ODEs in Math Faculty',
    },
  },
];

export const FAC08_CURRICULUM_MODULES: readonly Fac08CurriculumModule[] = [
  // Group A: Foundations
  {
    code: 'CE-801A',
    groupId: 'group_a',
    trackId: 'freshman_zero',
    level: 'intro_zero',
    reviewStatus: 'published',
    titleFa: 'فیزیک و شیمی آب از صفر، چرخه آب و زبان واحدها',
    titleEn: 'Water Physics/Chemistry from Zero, Water Cycle & Units',
    summaryFa: 'ویسکوزیته، کشش سطحی، فشار بخار/کاویتاسیون، pH، سختی، کدورت و تراز جرم پایه.',
    summaryEn: 'Viscosity, surface tension, vapor pressure/cavitation, pH, hardness, turbidity & mass balance.',
    activeLessonId: 'f8_water_zero',
    targetChunkKey: 'group_a',
    prereqCodes: [],
    softwareTools: ['Spreadsheet / Python'],
    bibliographyIds: ['bib_w_usgs_school', 'bib_w_who_gdwq'],
    lastReviewedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
    authorNoteFa: 'پوشش کامل مبانی فیزیک و شیمی آب از سطح پایه همراه با تمرین تعاملی، فلش‌کارت و مثال‌های سه‌سطحی.',
  },
  {
    code: 'CE-801',
    groupId: 'group_a',
    trackId: 'bs_core',
    level: 'undergraduate',
    reviewStatus: 'published',
    titleFa: 'مکانیک سیالات مهندسی: خواص سیال، هیدروستاتیک، شناوری، برنولی، مومنتوم، لایه مرزی و تشابه',
    titleEn: 'Engineering Fluid Mechanics: Statics, Buoyancy, Kinematics, Bernoulli, Momentum, Boundary Layers & Similitude',
    summaryFa: 'ویسکوزیته و مویینگی، دریچه‌های مایل/منحنی، پایداری متاسنتریک GM، قضیه انتقال رینولدز، ونتوری/کاویتاسیون، مومنتوم زانویی، ناویر–استوکس، درگ و تشابه فرود/رینولدز.',
    summaryEn: 'Viscosity & capillarity, inclined/curved gates, metacentric GM stability, RTT, Venturi cavitation, bend momentum, Navier–Stokes, drag & Froude/Reynolds similitude.',
    activeLessonId: 'f8_fluids',
    targetChunkKey: 'group_a',
    prereqCodes: ['CE-801A'],
    recommendedWaterMode: 'pipe_hydraulics',
    relatedCalcId: 'water_env_lab',
    softwareTools: ['CE-801 Fluid Studio (4 Labs)', 'Water Lab Mode 1'],
    bibliographyIds: ['bib_w_mit_1060', 'bib_w_munson_fluids', 'bib_w_white_fluids', 'bib_w_cengel_fluids', 'bib_w_tudelft_ocw'],
    lastReviewedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
    authorNoteFa: 'نسخه کامل دانشگاهی مکانیک سیالات منطبق بر سرفصل MIT 1.060 و مراجع مانسون، وایت و سنجل به همراه استودیوی تعاملی ۴ آزمایش زنده.',
  },

  // Group B: Applied Hydraulics & Structures
  {
    code: 'CE-802',
    groupId: 'group_b',
    trackId: 'bs_core',
    level: 'undergraduate',
    reviewStatus: 'published',
    titleFa: 'هیدرولیک جریان در لوله‌های تحت فشار، پمپاژ و ضربه قوچ',
    titleEn: 'Closed-Conduit Hydraulics: Darcy–Weisbach, Pumping & Water Hammer',
    summaryFa: 'محاسبه افت اصطکاکی و موضعی، هیزن-ویلیامز، پمپ‌ها، شبکه‌های حلقوی و کنترل موج فشار.',
    summaryEn: 'Pipe friction, minor losses, Hazen–Williams, pump sizing, pipe loops & Joukowsky surge.',
    activeLessonId: 'f8_hydraulics',
    targetChunkKey: 'group_b',
    prereqCodes: ['CE-801'],
    recommendedWaterMode: 'pipe_hydraulics',
    relatedCalcId: 'water_env_lab',
    softwareTools: ['EPANET 2.2', 'Water Lab Modes 1 & 7'],
    bibliographyIds: ['bib_w_epa_epanet', 'bib_w_pub_3_117'],
    lastReviewedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
    authorNoteFa: 'شامل افت دارسی–ویسباخ، هیزن–ویلیامز، ضربه قوچ ژوکوفسکی، توان پمپاژ و پیوند مخازن تحت فشار.',
  },
  {
    code: 'CE-804',
    groupId: 'group_b',
    trackId: 'bs_core',
    level: 'undergraduate',
    reviewStatus: 'published',
    titleFa: 'هیدرولیک کانال‌های باز: مانینگ، انرژی مخصوص، عمق بحرانی و GVF',
    titleEn: 'Open-Channel Flow: Manning, Specific Energy, Critical Depth & GVF Profiles',
    summaryFa: 'مقطع بهینه هیدرولیکی، عدد فرود، منحنی‌های M/S/C/H/A و محاسبه پروفیل سطح آب.',
    summaryEn: 'Best hydraulic section, Froude classification, M/S/C/H/A profiles & Standard Step basics.',
    activeLessonId: 'f8_open_channel',
    targetChunkKey: 'group_b',
    prereqCodes: ['CE-801'],
    recommendedWaterMode: 'gvf_specific_energy',
    relatedCalcId: 'water_env_lab',
    softwareTools: ['HEC-RAS', 'Water Lab Modes 2 & 6'],
    bibliographyIds: ['bib_w_usace_hecras', 'bib_w_pub_282'],
    lastReviewedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
    authorNoteFa: 'شامل حلگر مانینگ، منحنی انرژی مخصوص $E(y)$، عمق بحرانی و پروفیل‌های GVF (M1/M2/S1/S2).',
  },
  {
    code: 'CE-805',
    groupId: 'group_b',
    trackId: 'bs_core',
    level: 'undergraduate',
    reviewStatus: 'published',
    titleFa: 'سازه‌های هیدرولیکی: سرریزها، آبگیرها، جهش هیدرولیکی و پایداری سد وزنی',
    titleEn: 'Hydraulic Structures: Spillways, Intakes, Hydraulic Jump Basins & Dam Stability',
    summaryFa: 'معادله بلانژه، حوضچه آرامش، آبگیرهای کانال (نشریه ۲۸۲)، فشار زیرپی و کنترل لغزش.',
    summaryEn: 'Belanger sequent depth, USBR stilling basins, Pub. 282 intakes, uplift & sliding stability.',
    activeLessonId: 'f8_structures',
    targetChunkKey: 'group_b',
    prereqCodes: ['CE-804'],
    recommendedWaterMode: 'hydrology_structures',
    relatedCalcId: 'water_env_lab',
    softwareTools: ['HEC-RAS', 'Water Lab Mode 3'],
    bibliographyIds: ['bib_w_pub_282', 'bib_w_usace_hecras'],
    lastReviewedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
    authorNoteFa: 'طراحی سرریز اوجی، حوضچه آرامش بلانژه، پایداری سد وزنی و پیوند با ژئوتکنیک برای تراوش زیرپی.',
  },
  {
    code: 'CE-805B',
    groupId: 'group_b',
    trackId: 'ms_software',
    level: 'graduate_software',
    reviewStatus: 'published',
    titleFa: 'انتقال رسوب، آب‌شستگی پایه‌ها و مهندسی رودخانه طبیعت‌محور',
    titleEn: 'Sediment Transport, Pier Scour & River Engineering',
    summaryFa: 'آستانه حرکت شیلدز، بار بستر و معلق، آب‌شستگی موضعی و تثبیت سواحل رودخانه.',
    summaryEn: 'Shields incipient motion, bed/suspended load, local scour & nature-based bank protection.',
    activeLessonId: 'f8_sediment_river',
    targetChunkKey: 'group_b',
    prereqCodes: ['CE-804', 'CE-805'],
    recommendedWaterMode: 'gvf_specific_energy',
    relatedCalcId: 'water_env_lab',
    softwareTools: ['HEC-RAS Sediment', 'Water Lab Mode 6'],
    bibliographyIds: ['bib_w_tudelft_ocw', 'bib_w_iahr_portal'],
    lastReviewedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
    authorNoteFa: 'شامل پارامتر شیلدز، عدد راوس، آب‌شستگی پایه پل (HEC-18/CSU) و حفاظت ساحل طبیعت‌محور.',
  },

  // Group C: Hydrology, Water Resources & Climate
  {
    code: 'CE-803',
    groupId: 'group_c',
    trackId: 'bs_core',
    level: 'undergraduate',
    reviewStatus: 'published',
    titleFa: 'هیدرولوژی مهندسی: چرخه آب، زمان تمرکز، روش منطقی، SCS-CN و روندیابی',
    titleEn: 'Engineering Hydrology: Rainfall-Runoff, Kirpich, Rational/SCS-CN & Routing',
    summaryFa: 'تحلیل بارش و منحنی IDF، نفوذ، هیدروگراف واحد، روندیابی ماسکینگهام و مخزن.',
    summaryEn: 'Storm IDF curves, abstractions, unit hydrographs, Muskingum & reservoir flood routing.',
    activeLessonId: 'f8_hydrology',
    targetChunkKey: 'group_c',
    prereqCodes: ['CE-801'],
    recommendedWaterMode: 'hydrology_structures',
    relatedCalcId: 'water_env_lab',
    softwareTools: ['HEC-HMS', 'Water Lab Mode 3'],
    bibliographyIds: ['bib_w_usace_hechms', 'bib_w_wmo_hydro'],
    lastReviewedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
    authorNoteFa: 'برآورد زمان تمرکز کیرپیچ، سیلاب منطقی، SCS-CN، روندیابی ماسکینگهام و پیوند دوطرفه با زهکشی راه.',
  },
  {
    code: 'CE-803B',
    groupId: 'group_c',
    trackId: 'ms_software',
    level: 'graduate_software',
    reviewStatus: 'published',
    titleFa: 'هیدرولوژی آماری، آب زیرزمینی، مدیریت منابع آب (IWRM) و اقلیم',
    titleEn: 'Flood Frequency, Groundwater Wells, IWRM & Climate Resilience',
    summaryFa: 'توزیع گامبل و لوگ-پیرسون III، معادلات چاه تیس/تیئم، بهینه‌سازی مخزن و گزارش‌های IPCC/UNESCO.',
    summaryEn: 'Gumbel/LP-III flood frequency, Theis/Thiem wells, reservoir allocation & IPCC climate scenarios.',
    activeLessonId: 'f8_groundwater_iwrm',
    targetChunkKey: 'group_c',
    prereqCodes: ['CE-803'],
    recommendedWaterMode: 'hydrology_structures',
    relatedCalcId: 'water_env_lab',
    softwareTools: ['HEC-HMS', 'QGIS', 'Python'],
    bibliographyIds: ['bib_w_mit_1731', 'bib_w_ipcc_ar6', 'bib_w_unesco_wwdr'],
    lastReviewedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
    authorNoteFa: 'تحلیل فراوانی سیلاب گامبل، ریسک هیدرولوژیکی، هیدرولیک چاه تیئم/کوپر–جیکوب و مدیریت یکپارچه حوضه.',
  },

  // Group D: Water Supply & Potable Treatment
  {
    code: 'CE-806',
    groupId: 'group_d',
    trackId: 'bs_core',
    level: 'undergraduate',
    reviewStatus: 'published',
    titleFa: 'تصفیه آب شرب: استاندارد کیفیت، انعقاد، ته‌نشینی، صافی شنی و گندزدایی',
    titleEn: 'Potable Water Treatment: Standards, Coagulation, Settling, Filtration & Disinfection',
    summaryFa: 'مقایسه استاندارد ۱۰۵۳/۱۰۱۱ ایران با WHO، گرادیان سرعت G، نرخ بارگذاری سطحی SOR و فرآیند کلرزنی/RO.',
    summaryEn: 'WHO & INSO 1053/1011 criteria, Camp G·tau, clarifier SOR, rapid sand filters & C·t disinfection.',
    activeLessonId: 'f8_water_treat',
    targetChunkKey: 'group_d',
    prereqCodes: ['CE-801', 'CE-802'],
    recommendedWaterMode: 'water_treatment',
    relatedCalcId: 'water_env_lab',
    softwareTools: ['Water Lab Mode 4', 'EPANET Water Quality'],
    bibliographyIds: ['bib_w_who_gdwq', 'bib_w_inso_1053', 'bib_w_pub_3_117'],
    lastReviewedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
    authorNoteFa: 'زنجیره کامل تصفیه شرب شامل $G\\tau$ انعقاد، $\\text{SOR}$ ته‌نشینی، بافل $C\\cdot t$ و ممیزی WHO/1053.',
  },

  // Group E: Wastewater & Circular Economy
  {
    code: 'CE-807',
    groupId: 'group_e',
    trackId: 'bs_core',
    level: 'undergraduate',
    reviewStatus: 'published',
    titleFa: 'جمع‌آوری و تصفیه فاضلاب: ضابطه ۱۱۸، BOD/COD، لجن فعال و تصفیه بی‌هوازی',
    titleEn: 'Wastewater Engineering: Code 118 Sewers, BOD/COD, Activated Sludge & Reuse',
    summaryFa: 'طراحی شبکه فاضلاب با سرعت خودشویندگی، بیوراکتور لجن فعال، هاضم لجن و ضوابط تخلیه پساب.',
    summaryEn: 'Self-cleansing sewer hydraulics (Code 118), activated sludge SRT, sludge digestion & safe reuse.',
    activeLessonId: 'f8_ww_treat',
    targetChunkKey: 'group_e',
    prereqCodes: ['CE-804', 'CE-806'],
    recommendedWaterMode: 'wastewater_bod',
    relatedCalcId: 'water_env_lab',
    softwareTools: ['EPA SWMM', 'Water Lab Mode 5'],
    bibliographyIds: ['bib_w_code_118', 'bib_w_wef_mop8', 'bib_w_epa_swmm'],
    lastReviewedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
    authorNoteFa: 'طراحی لوله‌های نیمه‌پر طبق ضابطه ۱۱۸، سینتیک BOD/COD، لجن فعال و مدل اکسیژن استریتر–فلپس.',
  },

  // Group F: Environmental Engineering & Ecohydraulics
  {
    code: 'CE-808',
    groupId: 'group_f',
    trackId: 'ms_software',
    level: 'graduate_software',
    reviewStatus: 'published',
    titleFa: 'کیفیت آب رودخانه، انتقال آلاینده زیرزمینی، EIA و راه‌حل‌های مبتنی بر طبیعت',
    titleEn: 'Stream Water Quality, Solute Transport, EIA & Nature-Based Solutions',
    summaryFa: 'مدل اکسیژن Streeter–Phelps، پخش هیدرودینامیکی، مدیریت شیرابه، ارزیابی اثرات محیط‌زیست و اکوهیدرولیک.',
    summaryEn: 'Streeter–Phelps DO sag, advection-dispersion, landfill leachate, EIA & environmental flows.',
    activeLessonId: 'f8_env_eco',
    targetChunkKey: 'group_f',
    prereqCodes: ['CE-807', 'CE-803'],
    recommendedWaterMode: 'wastewater_bod',
    relatedCalcId: 'water_env_lab',
    softwareTools: ['Water Lab Mode 5', 'Python'],
    bibliographyIds: ['bib_w_epa_iran_law', 'bib_w_tudelft_ocw', 'bib_w_ihe_delft'],
    lastReviewedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
    authorNoteFa: 'انتقال فرارفت–پراکندگی آلاینده، ضریب تاخیر جذب، تالاب مصنوعی (NbS) و ضوابط زیست‌محیطی.',
  },

  // Group G: Software Workflows & Capstone
  {
    code: 'CE-809',
    groupId: 'group_g',
    trackId: 'capstone_project',
    level: 'capstone',
    reviewStatus: 'published',
    titleFa: 'نرم‌افزارهای تخصصی آب (EPANET، SWMM، HEC-RAS، HEC-HMS، QGIS) و پروژه جامع',
    titleEn: 'Water Software Stack (EPANET, SWMM, HEC-RAS, HEC-HMS, QGIS) & Capstones',
    summaryFa: 'آموزش گام‌به‌گام ورود داده، کالیبراسیون، کنترل خطای عددی و تحویل پروژه جامع آبرسانی و سیلاب.',
    summaryEn: 'Step-by-step data prep, calibration, sanity checks & end-to-end urban supply/flood capstones.',
    activeLessonId: 'f8_software_capstone',
    targetChunkKey: 'group_g',
    prereqCodes: ['CE-802', 'CE-803', 'CE-804', 'CE-806', 'CE-807'],
    recommendedWaterMode: 'hardy_cross_network',
    relatedCalcId: 'water_env_lab',
    softwareTools: ['EPANET 2.2', 'EPA SWMM', 'HEC-RAS', 'HEC-HMS', 'QGIS', 'Water Lab Mode 7'],
    bibliographyIds: ['bib_w_epa_epanet', 'bib_w_epa_swmm', 'bib_w_usace_hecras', 'bib_w_usace_hechms', 'bib_w_qgis'],
    lastReviewedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
    authorNoteFa: 'گردش‌کار پیوسته نرم‌افزارهای آزاد مهندسی آب، پایداری عددی کورانت، هاردی‌کراس و ممیزی پروژه جامع.',
  },
];

export const FAC08_CROSS_FACULTY_BRIDGES: readonly Fac08CrossFacultyBridge[] = [
  {
    id: 'br_w_fac01',
    targetFacultyId: 'fac01',
    targetFacultyCode: 'CE-100',
    targetFacultyFa: 'ایستایی و مکانیک مصالح',
    targetFacultyEn: 'Statics & Mechanics of Materials',
    targetLessonId: 'f1_equilibrium',
    boundaryRuleFa: 'تنش محیطی جدار لوله‌ها ($\\sigma_\\theta = p r / t$) و ممان اینرسی در `fac01` و ابزار ۱۲ می‌ماند؛ در `fac08` تنها بار هیدرولیکی و فشار ضربه قوچ به آن ارجاع می‌شود.',
    boundaryRuleEn: 'Cylinder hoop stress & section inertia remain in `fac01`/Tool #12; `fac08` supplies design + surge pressures.',
    sharedConceptFa: 'ضخامت جدار لوله تحت فشار و ضربه قوچ',
    sharedConceptEn: 'Pressurized Pipe Wall Hoop Stress & Surge',
    direction: 'prerequisite',
  },
  {
    id: 'br_w_fac02',
    targetFacultyId: 'fac02',
    targetFacultyCode: 'CE-200',
    targetFacultyFa: 'تحلیل سازه‌ها',
    targetFacultyEn: 'Structural Analysis',
    targetLessonId: 'f2_det_beams_nvm',
    boundaryRuleFa: 'تحلیل قاب‌ها و تیرها در `fac02` پوشش داده می‌شود؛ `fac08` فقط بارگذاری هیدرواستاتیکی، بالازدگی پی و کنترل پایداری کلی سد/مخزن را بررسی می‌کند.',
    boundaryRuleEn: 'Member structural analysis stays in `fac02`; `fac08` focuses on hydrostatic/uplift loading & dam overturning checks.',
    sharedConceptFa: 'بار آب روی سازه‌های مهاربندی و دیواره مخازن',
    sharedConceptEn: 'Hydrostatic Loading on Retaining Walls & Tanks',
    direction: 'prerequisite',
  },
  {
    id: 'br_w_fac03',
    targetFacultyId: 'fac03',
    targetFacultyCode: 'CE-300',
    targetFacultyFa: 'مکانیک خاک و پی',
    targetFacultyEn: 'Geotechnical Engineering',
    targetLessonId: 'f3_permeability',
    boundaryRuleFa: 'مکانیک تراوش، شبکه جریان، پایداری شیروانی و روانگرایی (نشریه ۵۲۵) در `fac03` می‌ماند؛ `fac08` هیدرولیک چاه‌ها، دبی نشت زیر سرریز و فیلتر زهکشی را متصل می‌کند.',
    boundaryRuleEn: 'Seepage flow nets, slope stability & liquefaction (Pub. 525) stay in `fac03`; `fac08` links well hydraulics & spillway uplift.',
    sharedConceptFa: 'نفوذپذیری دارسی، نشت زیر سد و آب زیرزمینی',
    sharedConceptEn: 'Darcy Permeability, Dam Seepage & Aquifers',
    direction: 'bidirectional',
  },
  {
    id: 'br_w_fac04',
    targetFacultyId: 'fac04',
    targetFacultyCode: 'CE-400',
    targetFacultyFa: 'راهسازی و ترابری',
    targetFacultyEn: 'Highway & Transportation',
    targetLessonId: 'f4_drainage',
    boundaryRuleFa: 'زهکشی سطحی جسم راه و آبروهای جاده‌ای در `fac04` است؛ `fac08` هیدرولوژی جامع حوضه، شبکه‌های شهری SWMM و هیدرولیک کامل کانال را پوشش می‌دهد.',
    boundaryRuleEn: 'Roadside ditches & highway culverts stay in `fac04`; `fac08` covers basin hydrology, urban SWMM & open-channel theory.',
    sharedConceptFa: 'روش منطقی، SCS-CN و طراحی هیدرولیکی کالورت',
    sharedConceptEn: 'Rational / SCS-CN Runoff & Culvert Hydraulics',
    direction: 'bidirectional',
  },
  {
    id: 'br_w_fac09',
    targetFacultyId: 'fac09',
    targetFacultyCode: 'CE-900',
    targetFacultyFa: 'نقشه‌برداری و ژئوماتیک',
    targetFacultyEn: 'Surveying & Geomatics',
    targetLessonId: 'f9_photogram',
    boundaryRuleFa: 'اصول کلی فتوگرامتری و GIS در `fac09` تدریس می‌شود؛ `fac08` منحصراً استخراج DEM مرز حوضه و شیب آبراهه در QGIS را آموزش می‌دهد.',
    boundaryRuleEn: 'General GIS & photogrammetry live in `fac09`; `fac08` applies QGIS specifically to DEM watershed delineation.',
    sharedConceptFa: 'استخراج مدل رقومی ارتفاع (DEM) برای مرز حوضه آبریز',
    sharedConceptEn: 'DEM Watershed Delineation & River Slope Extraction',
    direction: 'application',
  },
  {
    id: 'br_w_fac12',
    targetFacultyId: 'fac12',
    targetFacultyCode: 'MATH-100',
    targetFacultyFa: 'ریاضیات مهندسی عمران',
    targetFacultyEn: 'Engineering Mathematics',
    targetLessonId: 'f12_e1',
    boundaryRuleFa: 'تئوری حل معادلات دیفرانسیل، آمار و روش‌های عددی در `fac12` است؛ `fac08` از آن‌ها در منحنی Streeter–Phelps، فراوانی سیل و گام عددی GVF بهره می‌برد.',
    boundaryRuleEn: 'ODE theory, statistics & numerical schemes live in `fac12`; `fac08` applies them to DO sag, flood frequency & GVF steps.',
    sharedConceptFa: 'معادلات دیفرانسیل، توزیع‌های حدی و محاسبات عددی',
    sharedConceptEn: 'ODE Decay, Extreme-Value Statistics & Numerical Steps',
    direction: 'prerequisite',
  },
  {
    id: 'br_w_fac13',
    targetFacultyId: 'fac13',
    targetFacultyCode: 'ENG-000',
    targetFacultyFa: 'زبان انگلیسی عمومی و تخصصی',
    targetFacultyEn: 'General & Civil Engineering English',
    targetLessonId: 'eng_esp_hyd_01',
    boundaryRuleFa: 'آموزش ساختار زبان، تلفظ و تست‌های ارشد ۱۲۶۴ در `fac13` است و واژگان فنی آب و محیط‌زیست `fac08` با ماژول‌های ESP-HYD و ESP-ENV هم‌راستا هستند.',
    boundaryRuleEn: 'Language training & M.Sc. 1264 drills remain in `fac13`, aligned with `fac08` hydrology/environmental vocabulary.',
    sharedConceptFa: 'واژگان و متون تخصصی هیدرولیک و محیط‌زیست (ESP)',
    sharedConceptEn: 'Hydraulic & Environmental ESP Terminology',
    direction: 'bidirectional',
  },
];

export const FAC08_VIRTUAL_LABS_PLAN: readonly Fac08VirtualLabItem[] = [
  {
    id: 'wlab_pipe',
    labNum: 1,
    titleFa: 'آزمایشگاه هیدرولیک لوله‌های تحت فشار و توان پمپاژ',
    titleEn: 'Pressurized Pipe Hydraulics & Pump Power Lab',
    groupId: 'group_b',
    status: 'active_now',
    calcId: 'water_env_lab',
    waterMode: 'pipe_hydraulics',
    hostLessonId: 'f8_hydraulics',
    goalFa: 'محاسبه سرعت، عدد رینولدز، ضریب اصطکاک سوامی–جین، افت موضعی، مقایسه هیزن–ویلیامز و توان شفت پمپ.',
    goalEn: 'Compute velocity, Reynolds regime, Swamee–Jain f, minor losses, Hazen–Williams head & pump kW.',
    parametersFa: 'قطر $D$، طول $L$، دبی $Q$، زبری $\\varepsilon$، $C_{\\text{HW}}$ و راندمان پمپ $\\eta$',
    parametersEn: 'Diameter $D$, length $L$, discharge $Q$, roughness $\\varepsilon$, $C_{\\text{HW}}$, efficiency $\\eta$',
  },
  {
    id: 'wlab_channel',
    labNum: 2,
    titleFa: 'آزمایشگاه کانال روباز ذوزنقه‌ای، مانینگ و رژیم عدد فرود',
    titleEn: 'Trapezoidal Open-Channel Manning & Froude Lab',
    groupId: 'group_b',
    status: 'active_now',
    calcId: 'water_env_lab',
    waterMode: 'open_channel',
    hostLessonId: 'f8_open_channel',
    goalFa: 'تعیین سطح مقطع، محیط خیس‌شده، شعاع هیدرولیکی، دبی مانینگ، عدد فرود و عمق بحرانی تقریبی.',
    goalEn: 'Solve wetted area/perimeter, hydraulic radius, Manning Q, Froude number & specific energy.',
    parametersFa: 'عرض کف $b$، عمق $y$، شیب دیواره $z$، شیب بستر $S_0$ و زبری مانینگ $n$',
    parametersEn: 'Bottom width $b$, depth $y$, side slope $z$, bed slope $S_0$, Manning $n$',
  },
  {
    id: 'wlab_hydro_jump',
    labNum: 3,
    titleFa: 'آزمایشگاه رواناب منطقی حوضه و جهش هیدرولیکی بلانژه',
    titleEn: 'Rational Flood Runoff & Hydraulic Jump Stilling Basin Lab',
    groupId: 'group_c',
    status: 'active_now',
    calcId: 'water_env_lab',
    waterMode: 'hydrology_structures',
    hostLessonId: 'f8_structures',
    goalFa: 'تخمین دبی سیلاب منطقی و کنترل اعماق مزدوج و درصد استهلاک انرژی جهش در حوضچه آرامش.',
    goalEn: 'Compute Rational peak runoff, Belanger sequent depth y₂ & spillway jump energy dissipation.',
    parametersFa: 'مساحت $A$، ضریب رواناب $C$، شدت $i$، عمق پنجه $y_1$ و سرعت $V_1$',
    parametersEn: 'Catchment area $A$, runoff coeff. $C$, intensity $i$, toe depth $y_1$ & velocity $V_1$',
  },
  {
    id: 'wlab_water_treat',
    labNum: 4,
    titleFa: 'آزمایشگاه زنجیره تصفیه آب: بارگذاری سطحی SOR و اختلاط سریع G',
    titleEn: 'Potable Clarifier SOR & Coagulation Gradient G Lab',
    groupId: 'group_d',
    status: 'active_now',
    calcId: 'water_env_lab',
    waterMode: 'water_treatment',
    hostLessonId: 'f8_water_treat',
    goalFa: 'کنترل ابعاد حوضچه ته‌نشینی، زمان ماند هیدرولیکی و شدت برش کمپ و استین در اختلاط سریع.',
    goalEn: 'Verify clarifier SOR, detention time, and rapid-mix velocity gradient $G$ & $G\\tau$.',
    parametersFa: 'دبی تصفیه‌خانه $Q$، ابعاد حوضچه $L,W,H$، حجم اختلاط سریع و توان پدل $P$',
    parametersEn: 'Plant flow $Q$, tank dimensions $L,W,H$, mixer volume & impeller power $P$',
  },
  {
    id: 'wlab_do_sag',
    labNum: 5,
    titleFa: 'آزمایشگاه سینتیک BOD و منحنی افت اکسیژن محلول استریتر–فلپس',
    titleEn: 'Wastewater BOD & Streeter–Phelps River DO-Sag Lab',
    groupId: 'group_f',
    status: 'active_now',
    calcId: 'water_env_lab',
    waterMode: 'wastewater_bod',
    hostLessonId: 'f8_ww_treat',
    goalFa: 'تبدیل $\\text{BOD}_5$ به $L_0$ و یافتن زمان بحرانی $t_c$ و حداقل اکسیژن محلول رودخانه.',
    goalEn: 'Convert $\\text{BOD}_5$ to $L_0$ and compute river critical time $t_c$ & minimum DO.',
    parametersFa: '$\\text{BOD}_5$، $\\text{DO}_0$، $\\text{DO}_{\\text{sat}}$، ضرایب $k_d$ و $k_r$',
    parametersEn: '$\\text{BOD}_5$, initial/saturated DO, deoxygenation $k_d$ & reaeration $k_r$',
  },
  {
    id: 'wlab_pipe_stress',
    labNum: 6,
    titleFa: 'آزمایشگاه تنش جدار لوله تحت فشار (اشتراکی ابزار ۱۲)',
    titleEn: 'Pressurized Pipe Wall Stress Lab (Shared Tool #12)',
    groupId: 'group_b',
    status: 'active_now',
    calcId: 'pressure_vessel',
    hostLessonId: 'f8_hydraulics',
    goalFa: 'بررسی تنش محیطی و طولی جدار لوله فولادی در برابر فشار کاری و موج ضربه قوچ.',
    goalEn: 'Check cylindrical pipe hoop & longitudinal stress under working + water-hammer pressure.',
    parametersFa: 'فشار داخلی $p$، شعاع داخلی $r$ و ضخامت جدار $t$',
    parametersEn: 'Internal pressure $p$, inner radius $r$ & wall thickness $t$',
  },
  {
    id: 'wlab_gvf_energy',
    labNum: 7,
    titleFa: 'شبیه‌ساز انرژی مخصوص، عمق بحرانی و پروفیل متغیر تدریجی (GVF)',
    titleEn: 'Specific Energy E(y), Critical Depth & GVF Profile Simulator',
    groupId: 'group_b',
    status: 'active_now',
    calcId: 'water_env_lab',
    waterMode: 'gvf_specific_energy',
    hostLessonId: 'f8_open_channel',
    goalFa: 'محاسبه دقیق عمق نرمال $y_n$ و عمق بحرانی $y_c$، تشخیص نوع شیب (M/S/C) و پروفیل M1/M2/S1/S2 همراه با رسم هم‌زمان منحنی $E(y)$ و سطح آب.',
    goalEn: 'Solve exact normal depth $y_n$ and critical depth $y_c$, classify M1/M2/S1/S2 GVF curves, and plot dual Specific Energy + water-surface diagrams.',
    parametersFa: 'دبی $Q$، عرض کف $b$، شیب دیواره $z$، شیب بستر $S_0$، زبری $n$ و عمق مرزی $y_{\\text{ctrl}}$',
    parametersEn: 'Discharge $Q$, bottom width $b$, side slope $z$, bed slope $S_0$, Manning $n$ & control depth $y_{\\text{ctrl}}$',
  },
  {
    id: 'wlab_hardy_cross',
    labNum: 8,
    titleFa: 'شبیه‌ساز شبکه لوله‌ای دوحلقه‌ای هاردی‌کراس و ضربه قوچ ژوکوفسکی',
    titleEn: 'Two-Loop Hardy Cross Pipe Network & Joukowsky Water Hammer Lab',
    groupId: 'group_g',
    status: 'active_now',
    calcId: 'water_env_lab',
    waterMode: 'hardy_cross_network',
    hostLessonId: 'f8_software_capstone',
    goalFa: 'موازنه تکراری دبی و افت هد در شبکه ۵ لوله‌ای دوحلقه‌ای همراه با محاسبه فشار ضربه قوچ $\\Delta H$ و زمان بحرانی بستن شیر $t_{\\text{crit}}$.',
    goalEn: 'Iterative Hardy Cross balancing for a 5-pipe two-loop water network plus Joukowsky surge $\\Delta H$ and critical valve-closure time $t_{\\text{crit}}$.',
    parametersFa: 'دبی کل ورودی $Q_{\\text{in}}$، مقاومت لوله‌ها $K_1..K_5$، سرعت موج $c$ و طول خط لوله $L$',
    parametersEn: 'Inflow $Q_{\\text{in}}$, pipe resistances $K_1..K_5$, wave celerity $c$ & pipeline length $L$',
  },
];

export const FAC08_SOFTWARE_ECOSYSTEM: readonly Fac08SoftwareItem[] = [
  {
    id: 'sw_epanet',
    name: 'US EPA EPANET 2.2',
    vendorOrOrg: 'U.S. Environmental Protection Agency',
    licenseType: 'Open / Public Domain',
    domainFa: 'شبکه‌های توزیع آب تحت فشار و کیفیت کلر/سن آب',
    domainEn: 'Pressurized water distribution hydraulics & water quality',
    roleInFac08Fa: 'شبیه‌سازی گره‌ها، مخازن ارتفاعی، پمپ‌ها، شیرهای فشارشکن و ماندگاری کلر در گروه ب و چ.',
    roleInFac08En: 'Models junctions, tanks, pumps, PRVs, and chlorine decay in Groups B & G.',
    officialUrl: 'https://www.epa.gov/water-research/epanet',
  },
  {
    id: 'sw_swmm',
    name: 'US EPA SWMM',
    vendorOrOrg: 'U.S. Environmental Protection Agency',
    licenseType: 'Open / Public Domain',
    domainFa: 'مدیریت رواناب شهری، شبکه جمع‌آوری فاضلاب و LID',
    domainEn: 'Urban stormwater runoff, sewer collection & LID systems',
    roleInFac08Fa: 'تحلیل دینامیکی رواناب زیرحوضه‌های شهری، پس‌زدگی منهول و کنترل سیلاب معابر.',
    roleInFac08En: 'Dynamic rainfall-runoff routing, sewer surcharge & green LID modeling.',
    officialUrl: 'https://www.epa.gov/water-research/storm-water-management-model-swmm',
  },
  {
    id: 'sw_hecras',
    name: 'USACE HEC-RAS',
    vendorOrOrg: 'U.S. Army Corps of Engineers (HEC)',
    licenseType: 'Open / Public Domain',
    domainFa: 'هیدرولیک رودخانه ۱بعدی و ۲بعدی، پهنه‌بندی سیل و رسوب',
    domainEn: '1D/2D river hydraulics, floodplain mapping & sediment',
    roleInFac08Fa: 'محاسبه پروفیل‌های GVF، مدل‌سازی پل/کالورت، شکست سد و نقشه‌برداری پهنه سیلاب.',
    roleInFac08En: 'GVF water surface profiles, bridge/culvert hydraulics, dam breach & floodplains.',
    officialUrl: 'https://www.hec.usace.army.mil',
  },
  {
    id: 'sw_hechms',
    name: 'USACE HEC-HMS',
    vendorOrOrg: 'U.S. Army Corps of Engineers (HEC)',
    licenseType: 'Open / Public Domain',
    domainFa: 'هیدرولوژی حوضه آبریز و روندیابی مخزن',
    domainEn: 'Watershed rainfall-runoff & reservoir routing',
    roleInFac08Fa: 'تلفیق مدل تلفات SCS-CN، هیدروگراف واحد کلارک/SCS و روندیابی سیلاب حوضه.',
    roleInFac08En: 'SCS-CN loss accounting, unit hydrographs & detention basin routing.',
    officialUrl: 'https://www.hec.usace.army.mil',
  },
  {
    id: 'sw_qgis',
    name: 'QGIS (Hydrology & DEM)',
    vendorOrOrg: 'QGIS Project / OSGeo',
    licenseType: 'Open Source (GPL/MIT)',
    domainFa: 'تعیین مرز حوضه آبریز و استخراج شبکه آبراهه از DEM',
    domainEn: 'DEM terrain hydro-processing & catchment delineation',
    roleInFac08Fa: 'استخراج مساحت، طول آبراهه اصلی و شیب حوضه جهت تغذیه مدل‌های HEC-HMS و HEC-RAS.',
    roleInFac08En: 'Extracts watershed boundaries, stream order and slopes for HMS/RAS models.',
    officialUrl: 'https://qgis.org',
  },
];

export const FAC08_BIBLIOGRAPHY: readonly AcademicBibliographyEntry[] = [
  {
    id: 'bib_w_mit_1060',
    title: 'MIT OpenCourseWare 1.060: Engineering Mechanics II (Fluid Mechanics for Civil & Environmental Engineers)',
    authorsOrOrg: 'Prof. Heidi Nepf · Massachusetts Institute of Technology (MIT OCW)',
    publisher: 'MIT OpenCourseWare',
    year: '2006+',
    edition: 'Open Civil Engineering Fluid Mechanics Course',
    isbnOrDoi: 'ocw.mit.edu · 1.060',
    language: 'EN',
    level: 'Undergraduate',
    topicsFa: 'هیدروستاتیک، پایداری شناوری، سینماتیک سیال، برنولی، قضیه انتقال رینولدز، مومنتوم حجم کنترل، لایه مرزی و درگ',
    topicsEn: 'Hydrostatics, buoyancy stability, kinematics, Bernoulli, RTT, control-volume momentum, boundary layers & drag',
    sourceType: 'Open Courseware',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://ocw.mit.edu/courses/1-060-engineering-mechanics-ii-spring-2006/',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_munson_fluids',
    title: 'Munson, Young and Okiishi’s Fundamentals of Fluid Mechanics (8th / 9th Ed., SI)',
    authorsOrOrg: 'Gerhart, P.M., Gerhart, A.L., & Hochstein, J.I. (orig. Munson, Young, Okiishi)',
    publisher: 'Wiley',
    year: '2016–2020',
    edition: '8th / 9th Edition (SI Units)',
    isbnOrDoi: 'ISBN 978-1-119-08070-1',
    language: 'EN',
    level: 'Undergraduate',
    topicsFa: 'مرجع اصلی کارشناسی عمران: خواص آب SI، دریچه‌های مایل/منحنی، پایداری متاسنتریک، ونتوری، ناویر–استوکس و تحلیل ابعادی باکینگهام',
    topicsEn: 'Core B.Sc. reference: SI water properties, inclined/curved gates, metacentric stability, Venturi, Navier–Stokes & Buckingham Pi',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.wiley.com',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_white_fluids',
    title: 'Fluid Mechanics (8th / 9th Edition, SI)',
    authorsOrOrg: 'White, F.M. & Xue, H.',
    publisher: 'McGraw-Hill Education',
    year: '2016–2021',
    edition: '8th / 9th Edition',
    isbnOrDoi: 'ISBN 978-1-260-22231-9',
    language: 'EN',
    level: 'Undergraduate',
    topicsFa: 'تحلیل حجم کنترل و دیفرانسیلی، لایه مرزی بلازیوس و آشفته، ضرایب درگ اجسام عمرانی (پایه پل، استوانه، کره) و تشابه مدل فیزیکی',
    topicsEn: 'Control-volume & differential analysis, Blasius/turbulent boundary layers, bluff-body drag coefficients & hydraulic similitude',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.mheducation.com',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_cengel_fluids',
    title: 'Fluid Mechanics: Fundamentals and Applications (4th Edition, SI)',
    authorsOrOrg: 'Cengel, Y.A. & Cimbala, J.M.',
    publisher: 'McGraw-Hill Education',
    year: '2018',
    edition: '4th Edition (SI)',
    isbnOrDoi: 'ISBN 978-1-259-69653-4',
    language: 'EN',
    level: 'Undergraduate',
    topicsFa: 'آموزش شهودی و مهندسی ویسکوزیته، مانومتری، کاویتاسیون در ارتفاعات، معادله انرژی اصلاح‌شده و نیروی تکیه‌گاهی خم‌های لوله',
    topicsEn: 'Intuitive engineering coverage of viscosity, manometry, altitude cavitation, extended energy equation & pipe-bend thrust',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.mheducation.com',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_mit_1731',
    title: 'MIT OpenCourseWare 1-731: Water Resource Systems',
    authorsOrOrg: 'Massachusetts Institute of Technology (MIT OCW)',
    publisher: 'MIT OpenCourseWare',
    year: '2006',
    edition: 'Fall 2006 Open Course',
    isbnOrDoi: 'ocw.mit.edu · 1-731',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'بهینه‌سازی سیستم‌های منابع آب، برنامه‌ریزی خطی/پویا و تخصیص آب مخازن',
    topicsEn: 'Water resource systems optimization, reservoir operation & basin allocation',
    sourceType: 'Open Courseware',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://ocw.mit.edu',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_tudelft_ocw',
    title: 'TU Delft OpenCourseWare (Hydrology of Catchments, Rivers & Deltas · Irrigation & Drainage · Hydrological Measurements · Building with Nature)',
    authorsOrOrg: 'Delft University of Technology (TU Delft)',
    publisher: 'TU Delft OCW',
    year: 'Open',
    edition: 'OCW Course Collection',
    isbnOrDoi: 'ocw.tudelft.nl',
    language: 'EN',
    level: 'Undergraduate',
    topicsFa: 'هیدرولوژی حوضه و دلتا، آبیاری و زهکشی، هیدرومتری و مهندسی سازه‌های طبیعت‌محور',
    topicsEn: 'Catchment hydrology, irrigation & drainage structures, hydrometry & Building with Nature',
    sourceType: 'Open Courseware',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://ocw.tudelft.nl',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_ihe_delft',
    title: 'IHE Delft Open Education & Water OCW (QGIS Hydrology & Wastewater)',
    authorsOrOrg: 'IHE Delft Institute for Water Education',
    publisher: 'IHE Delft',
    year: 'Open',
    edition: 'OpenCourseWare Portal',
    isbnOrDoi: 'ocw.un-ihe.org',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'کاربرد QGIS در هیدرولوژی، مدل‌سازی منابع آب و تصفیه فاضلاب',
    topicsEn: 'QGIS for hydrology, water systems & wastewater open educational modules',
    sourceType: 'Open Courseware',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://ocw.un-ihe.org',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_who_gdwq',
    title: 'Guidelines for Drinking-water Quality (4th Ed. incl. Addenda) & Compendium of Drinking-Water Systems and Technologies',
    authorsOrOrg: 'World Health Organization (WHO)',
    publisher: 'WHO Press',
    year: '2011–2024',
    edition: '4th Edition (Rolling Addenda 1–3)',
    isbnOrDoi: 'ISBN 9789240113992 (Compendium)',
    language: 'EN',
    level: 'Reference Portal',
    topicsFa: 'حدود مجاز میکروبی و شیمیایی آب شرب، برنامه‌های ایمنی آب (WSP) و انتخاب زنجیره تصفیه',
    topicsEn: 'Microbial/chemical drinking-water criteria, Water Safety Plans & treatment selection',
    sourceType: 'Official Agency Portal',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.who.int',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_epa_epanet',
    title: 'EPANET 2.2 User Manual & Water Distribution Modeling Documentation',
    authorsOrOrg: 'U.S. Environmental Protection Agency (US EPA)',
    publisher: 'US EPA Water Research',
    year: '2020+',
    edition: 'EPANET 2.2 Official Release',
    isbnOrDoi: 'epa.gov/water-research/epanet',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'تحلیل هیدرولیکی شبکه‌های توزیع تحت فشار، افت هد، پمپ‌ها و مدل کیفیت آب',
    topicsEn: 'Pressurized pipe network solver, pump curves, valve control & chlorine decay',
    sourceType: 'Official Agency Portal',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.epa.gov/water-research/epanet',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_epa_swmm',
    title: 'Storm Water Management Model (SWMM) Hydrology & Hydraulics Reference Manuals',
    authorsOrOrg: 'U.S. Environmental Protection Agency (US EPA)',
    publisher: 'US EPA Water Research',
    year: '2015+',
    edition: 'SWMM 5.x Official Documentation',
    isbnOrDoi: 'epa.gov/water-research/storm-water-management-model-swmm',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'رواناب شهری، شبکه‌های جمع‌آوری فاضلاب و آب‌های سطحی و فناوری‌های LID',
    topicsEn: 'Urban stormwater runoff, dynamic wave sewer routing & LID infiltration',
    sourceType: 'Official Agency Portal',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.epa.gov/water-research/storm-water-management-model-swmm',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_usace_hecras',
    title: 'HEC-RAS River Analysis System: Hydraulic Reference & User Manuals',
    authorsOrOrg: 'U.S. Army Corps of Engineers · Hydrologic Engineering Center',
    publisher: 'USACE HEC',
    year: 'Ongoing',
    edition: 'HEC-RAS Official Documentation',
    isbnOrDoi: 'hec.usace.army.mil',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'پروفیل جریان ماندگار و غیرماندگار ۱بعدی/۲بعدی، سرریز، پل، کالورت و انتقال رسوب',
    topicsEn: '1D/2D steady & unsteady open-channel profiles, bridges, culverts & sediment',
    sourceType: 'Official Agency Portal',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.hec.usace.army.mil',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_usace_hechms',
    title: 'HEC-HMS Hydrologic Modeling System: Technical Reference Manual',
    authorsOrOrg: 'U.S. Army Corps of Engineers · Hydrologic Engineering Center',
    publisher: 'USACE HEC',
    year: 'Ongoing',
    edition: 'HEC-HMS Official Documentation',
    isbnOrDoi: 'hec.usace.army.mil',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'شبیه‌سازی بارش–رواناب حوضه آبریز، تلفات نفوذ SCS-CN، هیدروگراف واحد و روندیابی مخزن',
    topicsEn: 'Watershed precipitation-runoff, SCS-CN losses, unit hydrographs & reservoir routing',
    sourceType: 'Official Agency Portal',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.hec.usace.army.mil',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_qgis',
    title: 'QGIS Documentation & Hydrological Terrain Analysis Guide',
    authorsOrOrg: 'QGIS Development Team / OSGeo',
    publisher: 'QGIS.org',
    year: 'Ongoing',
    edition: 'Long-Term Release Docs',
    isbnOrDoi: 'qgis.org',
    language: 'EN',
    level: 'Undergraduate',
    topicsFa: 'پردازش DEM، پر کردن چاله‌ها، استخراج جهت جریان، مرز حوضه و شیب آبراهه‌ها',
    topicsEn: 'DEM processing, flow accumulation, catchment boundaries & channel slope extraction',
    sourceType: 'Official Agency Portal',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://qgis.org',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_usgs_school',
    title: 'USGS Water Science School & National Water Resources Portal',
    authorsOrOrg: 'U.S. Geological Survey (USGS)',
    publisher: 'USGS',
    year: 'Ongoing',
    edition: 'Educational & Hydrometric Portal',
    isbnOrDoi: 'usgs.gov',
    language: 'EN',
    level: 'Introductory',
    topicsFa: 'آموزش شهودی چرخه آب، تبخیر-تعرق، آب‌های زیرزمینی و داده‌های جریان رودخانه‌ای',
    topicsEn: 'Accessible water cycle fundamentals, groundwater concepts & stream gauging data',
    sourceType: 'Official Agency Portal',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.usgs.gov',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_unesco_wwdr',
    title: 'UNESCO United Nations World Water Development Report (WWDR)',
    authorsOrOrg: 'UNESCO World Water Assessment Programme (WWAP)',
    publisher: 'UNESCO',
    year: 'Annual',
    edition: 'Annual Flagship Report Series',
    isbnOrDoi: 'unesco.org/reports/wwdr',
    language: 'EN',
    level: 'Reference Portal',
    topicsFa: 'وضعیت جهانی آب شیرین، حکمرانی منابع آب و داده‌های کمبود آب',
    topicsEn: 'Global freshwater assessment, water governance & scarcity trends',
    sourceType: 'Official Agency Portal',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.unesco.org',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_fao_aquastat',
    title: 'FAO AQUASTAT & Land and Water Resources (SOLAW)',
    authorsOrOrg: 'Food and Agriculture Organization of the United Nations (FAO)',
    publisher: 'FAO',
    year: 'Ongoing',
    edition: 'Global Water Information System',
    isbnOrDoi: 'fao.org/aquastat',
    language: 'EN',
    level: 'Reference Portal',
    topicsFa: 'آمار جهانی مصرف آب کشاورزی، منابع آب تجدیدپذیر و مدیریت پایدار آب و خاک',
    topicsEn: 'Global renewable water statistics, irrigation demand & land-water sustainability',
    sourceType: 'Official Agency Portal',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.fao.org/aquastat',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_wmo_hydro',
    title: 'WMO Operational Hydrology & Hydrological Observing System (WHOS)',
    authorsOrOrg: 'World Meteorological Organization (WMO)',
    publisher: 'WMO',
    year: 'Ongoing',
    edition: 'Operational Hydrology Standards',
    isbnOrDoi: 'wmo.int',
    language: 'EN',
    level: 'Reference Portal',
    topicsFa: 'استاندارد پایش هیدرومتری، پیش‌بینی سیلاب و خشکسالی و مدیریت یکپارچه',
    topicsEn: 'Hydrometric observation standards, flood/drought forecasting & IWRM support',
    sourceType: 'Official Agency Portal',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://wmo.int',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_ipcc_ar6',
    title: 'IPCC Sixth Assessment Report (AR6): WGI Ch. 8 (Water Cycle) & WGII Ch. 4 (Water)',
    authorsOrOrg: 'Intergovernmental Panel on Climate Change (IPCC)',
    publisher: 'IPCC',
    year: '2021–2023',
    edition: 'AR6 Synthesis & Working Groups',
    isbnOrDoi: 'ipcc.ch (AR6 WGI Ch.8 / WGII Ch.4)',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'تغییرات چرخه آب اقلیمی، تشدید سیلاب و خشکسالی، کاهش ذوب برف و تاب‌آوری زیرساخت',
    topicsEn: 'Climate water-cycle shifts, extreme flood/drought intensification & adaptation',
    sourceType: 'Official Agency Portal',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.ipcc.ch',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_wef_mop8',
    title: 'WEF Manual of Practice No. 8 (MOP 8): Design of Water Resource Recovery Facilities',
    authorsOrOrg: 'Water Environment Federation (WEF)',
    publisher: 'WEF',
    year: 'Reference',
    edition: 'MOP 8 (Paid / Subscription)',
    isbnOrDoi: 'wef.org · MOP 8',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'ضوابط مهندسی طراحی تصفیه‌خانه‌های فاضلاب و بازیابی منابع',
    topicsEn: 'Authoritative wastewater treatment & resource recovery plant design manual',
    sourceType: 'Design Code / Manual',
    accessType: 'Subscription / Standards Body',
    officialUrl: 'https://www.wef.org',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_iahr_portal',
    title: 'IAHR & IWA Hydro-Environment and Water Engineering Reference Portals',
    authorsOrOrg: 'IAHR / International Water Association',
    publisher: 'IAHR / IWA',
    year: 'Ongoing',
    edition: 'Professional Society Standards & Journals',
    isbnOrDoi: 'iahr.org · iwa-network.org',
    language: 'EN',
    level: 'Reference Portal',
    topicsFa: 'پژوهش‌های هیدرولیک محیط‌زیستی، انتقال رسوب و مدیریت بین‌المللی تصفیه آب و فاضلاب',
    topicsEn: 'Hydro-environment hydraulics, sediment dynamics & global water management networks',
    sourceType: 'Official Agency Portal',
    accessType: 'Subscription / Standards Body',
    officialUrl: 'https://www.iahr.org',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_pub_3_117',
    title: 'نشریه شماره ۳-۱۱۷: ضوابط طراحی سامانه‌های انتقال و توزیع آب شهری و روستایی (جایگزین نشریه ۱۱۷ منسوخ)',
    authorsOrOrg: 'سازمان برنامه و بودجه کشور / وزارت نیرو',
    publisher: 'نظام فنی و اجرایی کشور',
    year: '۱۳۹۲+',
    edition: 'جایگزین رسمی نشریه ۱۱۷ (۱۳۷۲)',
    isbnOrDoi: 'Pub. 3-117 (ایران)',
    language: 'FA',
    level: 'Graduate / Code',
    topicsFa: 'سرانه و نوسانات مصرف، سرعت و فشار مجاز شبکه توزیع، خطوط انتقال و مخازن ذخیره آب',
    topicsEn: 'Iran water transmission/distribution design code (supersedes obsolete Pub. 117)',
    sourceType: 'Design Code / Manual',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.mporg.ir',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_code_118',
    title: 'ضابطه شماره ۱۱۸: مبانی و ضوابط طراحی شبکه‌های فاضلاب و آب‌های سطحی (جایگزین نشریه ۳-۱۱۸ و ۱۶۳ منسوخ)',
    authorsOrOrg: 'سازمان برنامه و بودجه کشور / وزارت نیرو',
    publisher: 'نظام فنی و اجرایی کشور',
    year: 'ابلاغ رسمی بازنگری',
    edition: 'جایگزین رسمی نشریه ۳-۱۱۸ و ۱۶۳',
    isbnOrDoi: 'Code 118 (ایران)',
    language: 'FA',
    level: 'Graduate / Code',
    topicsFa: 'دبی فاضلاب و ضریب پیک، سرعت خودشویندگی، نسبت پرشدگی لوله، منهول‌ها و جمع‌آوری آب سطحی',
    topicsEn: 'Iran sewer & stormwater collection design code (supersedes obsolete Pub. 3-118 & 163)',
    sourceType: 'Design Code / Manual',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.mporg.ir',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_pub_282',
    title: 'نشریه شماره ۲۸۲: ضوابط هیدرولیکی طراحی ساختمان‌های تنظیم سطح آب و آبگیرها در کانال‌های روباز',
    authorsOrOrg: 'سازمان برنامه و بودجه کشور / وزارت نیرو',
    publisher: 'نظام فنی و اجرایی کشور',
    year: 'مرجع فنی',
    edition: 'نشریه ۲۸۲',
    isbnOrDoi: 'Pub. 282 (ایران)',
    language: 'FA',
    level: 'Graduate / Code',
    topicsFa: 'طراحی هیدرولیکی آبگیرها، سرریزهای تنظیم سطح و ساختمان‌های شبکه‌های آبیاری و کانال روباز',
    topicsEn: 'Hydraulic design criteria for open-channel water-level control structures & intakes',
    sourceType: 'Design Code / Manual',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.mporg.ir',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_inso_1053',
    title: 'استاندارد ملی ایران ۱۰۵۳ (ویژگی‌های فیزیکی و شیمیایی آب آشامیدنی) و ۱۰۱۱ (ویژگی‌های میکروبی)',
    authorsOrOrg: 'سازمان ملی استاندارد ایران',
    publisher: 'INSO / ISIRI',
    year: 'تجدیدنظرهای رسمی',
    edition: 'INSO 1053 & INSO 1011 (تطبیق ارقام از آخرین ویرایش رسمی ضروری است)',
    isbnOrDoi: 'INSO 1053 / 1011',
    language: 'FA',
    level: 'Graduate / Code',
    topicsFa: 'حدود مجاز کدورت، pH، TDS، سختی، نیترات، فلوراید، فلزات سنگین و شاخص‌های میکروبی آب شرب',
    topicsEn: 'Iranian National Drinking Water physical-chemical (1053) & microbial (1011) standards',
    sourceType: 'Design Code / Manual',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://isiri.gov.ir',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_w_epa_iran_law',
    title: 'استاندارد حدود مجاز تخلیه فاضلاب (مستند به ماده ۴۶ قانون توزیع عادلانه آب و ماده ۵ آیین‌نامه جلوگیری از آلودگی آب)',
    authorsOrOrg: 'سازمان حفاظت محیط زیست ایران',
    publisher: 'هیئت وزیران / سازمان حفاظت محیط زیست',
    year: 'مصوب ۱۳۷۳/۰۲/۱۸',
    edition: 'سه کاربری (آب‌های سطحی، چاه جاذب، کشاورزی/آبیاری)',
    isbnOrDoi: 'ماده ۵ آیین‌نامه جلوگیری از آلودگی آب',
    language: 'FA',
    level: 'Graduate / Code',
    topicsFa: 'ضوابط قانونی تخلیه پساب تصفیه‌خانه‌ها و حدود مجاز آلاینده‌ها (اعداد دقیق بر اساس متن مصوب کنترل شوند)',
    topicsEn: 'Iran wastewater discharge limits into surface water, soakaway wells & agricultural reuse',
    sourceType: 'Design Code / Manual',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.doe.ir',
    verifiedDate: FAC08_LAST_SCIENTIFIC_REVIEW,
  },
];

export const FAC08_IRAN_STANDARDS_AUDIT: readonly Fac08IranStandardNote[] = [
  {
    id: 'ir_3_117',
    code: 'نشریه ۳-۱۱۷',
    authorityFa: 'سازمان برنامه و بودجه کشور / وزارت نیرو',
    authorityEn: 'Plan & Budget Org. / Ministry of Energy',
    titleFa: 'ضوابط طراحی سامانه‌های انتقال و توزیع آب شهری و روستایی',
    titleEn: 'Design Criteria for Water Transmission & Distribution Systems',
    statusNoteFa: 'جایگزین معتبر فعلی برای نشریه ۱۱۷ قدیمی (چاپ ۱۳۷۲ منسوخ شده است).',
    statusNoteEn: 'Current enforceable code superseding obsolete Pub. 117 (1993).',
    scopeFa: 'برآورد جمعیت و نیاز آبی، ضرایب پیک ساعتی/روزانه، فشار حداقل و حداکثر شبکه و لوله‌های انتقال.',
    scopeEn: 'Demand forecasting, peaking factors, network pressure envelopes & mains.',
    validityStatus: 'supersedes_obsolete',
  },
  {
    id: 'ir_code_118',
    code: 'ضابطه ۱۱۸',
    authorityFa: 'سازمان برنامه و بودجه کشور / وزارت نیرو',
    authorityEn: 'Plan & Budget Org. / Ministry of Energy',
    titleFa: 'مبانی و ضوابط طراحی شبکه‌های فاضلاب و آب‌های سطحی',
    titleEn: 'Sewerage & Stormwater Collection Design Criteria',
    statusNoteFa: 'جایگزین رسمی نشریه ۳-۱۱۸ (۱۳۷۱) و نشریه ۱۶۳ منسوخ‌شده.',
    statusNoteEn: 'Supersedes obsolete Pub. 3-118 (1992) and Pub. 163.',
    scopeFa: 'سرعت خودشویندگی، حداقل شیب، حداکثر نسبت پرشدگی لوله فاضلاب، منهول و جمع‌آوری آب سطحی.',
    scopeEn: 'Self-cleansing velocity, minimum slope, d/D filling ratio, manholes & storm drains.',
    validityStatus: 'supersedes_obsolete',
  },
  {
    id: 'ir_282',
    code: 'نشریه ۲۸۲',
    authorityFa: 'سازمان برنامه و بودجه کشور / وزارت نیرو',
    authorityEn: 'Plan & Budget Org. / Ministry of Energy',
    titleFa: 'ضوابط هیدرولیکی طراحی ساختمان‌های تنظیم سطح آب و آبگیرها در کانال‌های روباز',
    titleEn: 'Open-Channel Regulators & Intakes Hydraulic Design',
    statusNoteFa: 'مرجع معتبر سازه‌های آبگیر و تنظیم سطح در شبکه‌های آبیاری و کانال‌های انتقال.',
    statusNoteEn: 'Active reference for canal regulators, weirs & turnout intakes.',
    scopeFa: 'سرریزهای تنظیم تراز، آبگیرها، دریچه‌ها و کنترل رژیم جریان در کانال‌های روباز.',
    scopeEn: 'Water-level regulators, canal intakes, gates & open-channel transitions.',
    validityStatus: 'active_code',
  },
  {
    id: 'ir_1053_1011',
    code: 'استاندارد ۱۰۵۳ و ۱۰۱۱',
    authorityFa: 'سازمان ملی استاندارد ایران',
    authorityEn: 'Iranian National Standards Organization (INSO)',
    titleFa: 'ویژگی‌های فیزیکی و شیمیایی (۱۰۵۳) و میکروبی (۱۰۱۱) آب آشامیدنی',
    titleEn: 'Drinking Water Physical-Chemical (1053) & Microbial (1011) Standards',
    statusNoteFa: 'به دلیل بازنگری‌های متعدد، هنگام درج ارقام جدول حد مجاز حتماً متن آخرین ویرایش رسمی استعلام شود.',
    statusNoteEn: 'Multiple revisions exist; always verify exact numerical thresholds from latest official INSO text.',
    scopeFa: 'کدورت، سختی، TDS، نیترات، فلزات سنگین (۱۰۵۳) و کلی‌فرم/میکروبیولوژی (۱۰۱۱).',
    scopeEn: 'Turbidity, hardness, TDS, nitrates, heavy metals (1053) & pathogens (1011).',
    validityStatus: 'verify_latest_limits',
  },
  {
    id: 'ir_epa_discharge',
    code: 'ماده ۵ آیین‌نامه آلودگی آب',
    authorityFa: 'سازمان حفاظت محیط زیست',
    authorityEn: 'Iran Department of Environment (DoE)',
    titleFa: 'استاندارد حدود مجاز تخلیه فاضلاب و استفاده مجدد از پساب',
    titleEn: 'Wastewater Discharge & Agricultural Reuse Limits',
    statusNoteFa: 'مستند به ماده ۴۶ قانون توزیع عادلانه آب (۱۳۶۱) و مصوبه ۱۳۷۳/۰۲/۱۸؛ ارقام جدول باید از متن مصوب کنترل شوند.',
    statusNoteEn: 'Based on Water Law Art. 46 (1982) & 1994 cabinet bylaw; cross-check exact table limits from official text.',
    scopeFa: 'سه گروه پذیرنده: تخلیه به آب‌های سطحی، چاه جاذب و مصرف کشاورزی/آبیاری.',
    scopeEn: 'Three discharge classes: surface water, absorption wells & agricultural reuse.',
    validityStatus: 'verify_latest_limits',
  },
  {
    id: 'ir_misattributed_warn',
    code: 'هشدار اصلاحی ۵۲۵ و ۱۲۲',
    authorityFa: 'ممیزی علمی پروژه',
    authorityEn: 'Technical Source Audit Note',
    titleFa: 'عدم انتساب نادرست نشریات غیرآبی (نشریه ۵۲۵ = روانگرایی خاک؛ نشریه ۱۲۲ = غیرآبی)',
    titleEn: 'Audit Alert: Pub. 525 (Liquefaction) & Pub. 122 Are Not Water Codes',
    statusNoteFa: 'در ممیزی زنده مشخص شد نشریه ۵۲۵ مربوط به روانگرایی ژئوتکنیکی (fac03) و نشریه ۱۲۲ خارج از ضوابط آب است؛ از ارجاع اشتباه جلوگیری می‌شود.',
    statusNoteEn: 'Live verification confirmed Pub. 525 belongs to soil liquefaction (fac03) and Pub. 122 is non-water; excluded from water code citations.',
    scopeFa: 'حفظ پاکیزگی و دقت ارجاعات نظام فنی و اجرایی در سراسر دانشکده آب.',
    scopeEn: 'Maintains strict citation hygiene across all Water & Environment lessons.',
    validityStatus: 'active_code',
  },
];

export const FAC08_GLOSSARY: readonly Fac08GlossaryTerm[] = [
  {
    id: 'wg_egl',
    category: 'fluids',
    termFa: 'خط انرژی کل',
    termEn: 'Energy Grade Line (EGL)',
    symbol: 'H = z + \\frac{p}{\\gamma} + \\frac{V^2}{2g}',
    unit: 'm',
    definitionFa: 'مجموع هد ارتفاعی، فشاری و سرعتی سیال در واحد وزن که در جهت جریان واقعی پیوسته افت می‌کند.',
    definitionEn: 'Sum of elevation, pressure, and velocity heads per unit fluid weight; decreases along real flow.',
    formulaLatex: 'H = z + \\frac{p}{\\gamma} + \\frac{V^2}{2g}',
  },
  {
    id: 'wg_reynolds',
    category: 'fluids',
    termFa: 'عدد رینولدز',
    termEn: 'Reynolds Number',
    symbol: 'Re',
    unit: 'dimensionless',
    definitionFa: 'نسبت نیروی اینرسی به نیروی لزجت که رژیم جریان آرام، انتقالی یا آشفته را در لوله تعیین می‌کند.',
    definitionEn: 'Ratio of inertial to viscous forces distinguishing laminar ($Re<2100$) and turbulent ($Re>4000$) pipe flow.',
    formulaLatex: 'Re = \\frac{V\\,D}{\\nu}',
  },
  {
    id: 'wg_darcy',
    category: 'hydraulics',
    termFa: 'افت اصطکاکی دارسی–ویسباخ',
    termEn: 'Darcy–Weisbach Friction Loss',
    symbol: 'h_f',
    unit: 'm',
    definitionFa: 'کاهش هد فشاری ناشی از تنش برشی دیواره لوله به کمک ضریب اصطکاک $f$.',
    definitionEn: 'Pipe friction head loss scaled by friction factor $f$, length-to-diameter ratio, and velocity head.',
    formulaLatex: 'h_f = f\\,\\frac{L}{D}\\,\\frac{V^2}{2g}',
  },
  {
    id: 'wg_water_hammer',
    category: 'hydraulics',
    termFa: 'ضربه قوچ (موج ژوکوفسکی)',
    termEn: 'Water Hammer (Joukowsky Surge)',
    symbol: '\\Delta P',
    unit: 'Pa',
    definitionFa: 'افزایش ناگهانی فشار در خط لوله ناشی از بسته شدن سریع شیر یا قطع برق ایستگاه پمپاژ.',
    definitionEn: 'Transient acoustic pressure surge triggered by rapid valve closure or pump trip.',
    formulaLatex: '\\Delta P = \\rho\\,c\\,\\Delta V',
  },
  {
    id: 'wg_froude',
    category: 'hydraulics',
    termFa: 'عدد فرود',
    termEn: 'Froude Number',
    symbol: 'Fr',
    unit: 'dimensionless',
    definitionFa: 'شاخص رژیم جریان کانال باز که نسبت سرعت جریان به سرعت موج گرانشی کم‌عمق را می‌سنجد.',
    definitionEn: 'Ratio of open-channel velocity to shallow gravity wave speed ($Fr < 1$ subcritical, $Fr > 1$ supercritical).',
    formulaLatex: 'Fr = \\frac{V}{\\sqrt{g\\,(A/T)}}',
  },
  {
    id: 'wg_jump',
    category: 'hydraulics',
    termFa: 'جهش هیدرولیکی و عمق مزدوج',
    termEn: 'Hydraulic Jump & Sequent Depth',
    symbol: 'y_2',
    unit: 'm',
    definitionFa: 'تبدیل سریع جریان فوق‌بحرانی به زیربحرانی با استهلاک شدید انرژی در حوضچه آرامش.',
    definitionEn: 'Rapid supercritical-to-subcritical transition governed by momentum conservation to dissipate spillway energy.',
    formulaLatex: '\\frac{y_2}{y_1} = \\frac{1}{2}\\left(\\sqrt{1 + 8\\,Fr_1^2} - 1\\right)',
  },
  {
    id: 'wg_tc',
    category: 'hydrology',
    termFa: 'زمان تمرکز حوضه',
    termEn: 'Time of Concentration',
    symbol: 't_c',
    unit: 'min',
    definitionFa: 'زمان حرکت رواناب از دورترین نقطه هیدرولیکی حوضه تا مقطع خروجی؛ مبنای انتخاب مدت رگبار طراحی.',
    definitionEn: 'Travel time from the hydraulically most distant catchment boundary to the outlet.',
    formulaLatex: 't_c = 0.0195\\,L^{0.77}\\,S^{-0.385}',
  },
  {
    id: 'wg_scs_cn',
    category: 'hydrology',
    termFa: 'شماره منحنی رواناب (SCS-CN)',
    termEn: 'SCS Runoff Curve Number',
    symbol: 'CN',
    unit: '30–98',
    definitionFa: 'پارامتر تجربی بیانگر پتانسیل رواناب‌زایی حوضه بر پایه گروه هیدرولوژیکی خاک و کاربری اراضی.',
    definitionEn: 'Empirical index combining soil hydrologic group and land cover to quantify storm runoff depth.',
    formulaLatex: 'S = \\frac{25400}{CN} - 254',
  },
  {
    id: 'wg_sor',
    category: 'treatment',
    termFa: 'نرخ بارگذاری سطحی (SOR)',
    termEn: 'Surface Overflow Rate',
    symbol: '\\text{SOR}',
    unit: 'm/day',
    definitionFa: 'دبی ورودی تقسیم بر مساحت افقی حوضچه ته‌نشینی که سرعت سقوط بحرانی ذرات را تعیین می‌کند.',
    definitionEn: 'Clarifier flow per unit plan surface area ($Q/A_s$), equal to critical settling velocity.',
    formulaLatex: '\\text{SOR} = \\frac{Q}{L\\cdot W}',
  },
  {
    id: 'wg_camp_g',
    category: 'treatment',
    termFa: 'گرادیان سرعت اختلاط ($G$)',
    termEn: 'Camp–Stein Velocity Gradient',
    symbol: 'G',
    unit: 's⁻¹',
    definitionFa: 'معیار شدت آشفتگی در حوض اختلاط سریع و لخته‌سازی متناسب با ریشه دوم توان ورودی به حجم.',
    definitionEn: 'Turbulent shear intensity inside coagulation and flocculation chambers.',
    formulaLatex: 'G = \\sqrt{\\frac{P}{\\mu\\,V}}',
  },
  {
    id: 'wg_bod5',
    category: 'environment',
    termFa: 'اکسیژن‌خواهی بیوشیمیایی ۵روزه',
    termEn: '5-Day Biochemical Oxygen Demand (BOD₅)',
    symbol: '\\text{BOD}_5',
    unit: 'mg/L',
    definitionFa: 'مقدار اکسیژن مصرف‌شده توسط باکتری‌های هوازی برای تجزیه مواد آلی طی ۵ روز در ۲۰ درجه سانتی‌گراد.',
    definitionEn: 'Dissolved oxygen consumed by aerobic microbes oxidizing organic matter over 5 days at 20°C.',
    formulaLatex: '\\text{BOD}_5 = L_0\\left(1 - e^{-5k}\\right)',
  },
  {
    id: 'wg_do_sag',
    category: 'environment',
    termFa: 'منحنی افت اکسیژن استریتر–فلپس',
    termEn: 'Streeter–Phelps DO Sag',
    symbol: 'D(t)',
    unit: 'mg/L',
    definitionFa: 'پیش‌بینی کمبود اکسیژن محلول در پایین‌دست نقطه تخلیه فاضلاب بر اثر رقابت مصرف میکروبی و بازهوادهی.',
    definitionEn: 'Stream dissolved oxygen deficit curve balancing deoxygenation ($k_d$) and atmospheric reaeration ($k_r$).',
    formulaLatex: 'D(t) = \\frac{k_d L_0}{k_r - k_d}\\left(e^{-k_d t} - e^{-k_r t}\\right) + D_0 e^{-k_r t}',
  },
];

export const FAC08_PRACTICAL_LAB_PROTOCOLS: readonly Fac08PracticalLabProtocol[] = [
  {
    id: 'plab_pipe_moody',
    code: 'LAB-P01',
    category: 'hydraulics',
    titleFa: 'آزمایش افت اصطکاکی لوله و کالیبراسیون نمودار مودی',
    titleEn: 'Pipe Friction Head-Loss & Moody Diagram Calibration',
    instrumentsFa: 'میز هیدرولیک، لوله آزمایش با پیزومتر تفاضلی، دبی‌سنج حجمی/زمان‌سنج و دماسنج آب',
    instrumentsEn: 'Hydraulic bench, test pipe with differential piezometer, volumetric tank/stopwatch & thermometer',
    procedureFa: [
      'دمای آب را برای تعیین ویسکوزیته سینماتیکی $\\nu$ ثبت کرده و لوله‌های پیزومتر را هواگیری کامل کنید.',
      'در ۶ تا ۸ دبی مختلف (از آرام تا آشفته)، دبی $Q$ و افت هد $\\Delta h$ بین دو مقطع به فاصله $L$ را قرائت کنید.',
      'عدد رینولدز $Re = VD/\\nu$ و ضریب اصطکاک تجربی $f = \\Delta h \\cdot 2gD/(LV^2)$ را محاسبه و با معادله سوامی–جین مقایسه کنید.',
    ],
    procedureEn: [
      'Record water temperature for kinematic viscosity $\\nu$ and purge all air bubbles from piezometer lines.',
      'Measure discharge $Q$ and piezometric head drop $\\Delta h$ over length $L$ across 6–8 flow rates.',
      'Compute experimental $Re$ and Darcy friction factor $f$ and compare against Swamee–Jain predictions.',
    ],
    qaSafetyFa: 'حباب هوا در شیلنگ پیزومتر خطای سیستماتیک ایجاد می‌کند؛ از باز و بسته کردن ناگهانی شیر برای جلوگیری از ضربه فشاری روی ستون شیشه‌ای پرهیز کنید.',
    qaSafetyEn: 'Trapped air in manometer tubing skews readings; open/close control valves slowly to protect glass piezometers.',
    hostLessonId: 'f8_hydraulics',
  },
  {
    id: 'plab_flume_jump',
    code: 'LAB-P02',
    category: 'hydraulics',
    titleFa: 'آزمایش فلوم کانال باز: دریچه کشویی، عمق بحرانی و پرش هیدرولیکی',
    titleEn: 'Open-Channel Flume: Sluice Gate, Critical Depth & Hydraulic Jump',
    instrumentsFa: 'فلوم شیشه‌ای با شیب قابل تنظیم، دریچه کشویی، سرریز لبه تیز و عمق‌سنج سوزنی (Point Gauge)',
    instrumentsEn: 'Tilting glass-walled flume, sluice gate, tailgate weir & Vernier point gauge',
    procedureFa: [
      'دبی ثابت $Q$ را تنظیم کرده و با دریچه کشویی جریان فوق‌بحرانی ($y_1 < y_c$) ایجاد کنید.',
      'با بالا آوردن سرریز انتهایی، پرش هیدرولیکی را در بخش میانی فلوم تثبیت و اعماق $y_1$ و $y_2$ را با عمق‌سنج سوزنی ثبت کنید.',
      'نسبت تجربی $y_2/y_1$ و افت انرژی $\\Delta E = (y_2-y_1)^3/(4y_1y_2)$ را با معادله بلانژه تطبیق دهید.',
    ],
    procedureEn: [
      'Establish steady discharge $Q$ and set a sluice gate to produce supercritical depth $y_1 < y_c$.',
      'Raise the downstream tailgate to stabilize a hydraulic jump mid-flume and record $y_1, y_2$ with a point gauge.',
      'Compare measured $y_2/y_1$ and head loss $\\Delta E$ against the Belanger momentum equation.',
    ],
    qaSafetyFa: 'کف فلوم را پیش از آزمایش تراز صفر کنید؛ از پاشش آب به کلیدهای برق پمپ فلوم جلوگیری شود.',
    qaSafetyEn: 'Zero the point gauge on the flume bed before testing and keep splash away from pump electrical controls.',
    hostLessonId: 'f8_structures',
  },
  {
    id: 'plab_stream_gauging',
    code: 'LAB-P03',
    category: 'hydrometry',
    titleFa: 'هیدرومتری میدانی رودخانه: اندازه‌گیری دبی به روش سرعت–سطح مقطع',
    titleEn: 'Field Hydrometry: Velocity-Area Streamflow Gauging',
    instrumentsFa: 'مولینه جریان (Current Meter / ADCP)، متر نواری عرض رودخانه و میله عمق‌سنج',
    instrumentsEn: 'Propeller/electromagnetic current meter, tagline tape & wading rod',
    procedureFa: [
      'مقطعی مستقیم، یکنواخت و بدون گرداب انتخاب کرده و عرض رودخانه را به ۱۰ تا ۲۰ نوار عمودی تقسیم کنید.',
      'در هر نوار، عمق $d_i$ و سرعت را در تراز $0.6 d_i$ (یا میانگین $0.2 d_i$ و $0.8 d_i$ در اعماق بالای $0.75\\;\\text{m}$) قرائت کنید.',
      'دبی کل را از جمع $Q = \\sum (b_i d_i V_i)$ محاسبه و با منحنی دبی–اشل ایستگاه مقایسه کنید.',
    ],
    procedureEn: [
      'Select a straight, uniform reach and divide stream width into 10–20 vertical panels.',
      'Measure panel depth $d_i$ and velocity at $0.6 d_i$ (or average of $0.2 d_i$ and $0.8 d_i$ when $d_i > 0.75\\;\\text{m}$).',
      'Sum elemental discharges $Q = \\sum b_i d_i V_i$ to verify the station rating curve.',
    ],
    qaSafetyFa: 'ورود پیاده به رودخانه تنها زمانی مجاز است که حاصل‌ضرب عمق در سرعت ($d \\cdot V$) در محدوده ایمن دستورالعمل ایمنی میدانی باشد؛ در سیلاب فقط از پل یا کابل‌وی استفاده کنید.',
    qaSafetyEn: 'Never wade when depth-velocity product exceeds field safety limits; use bridge or cableway gauging during high flows.',
    hostLessonId: 'f8_hydrology',
  },
  {
    id: 'plab_jar_test',
    code: 'LAB-P04',
    category: 'water_quality',
    titleFa: 'آزمایش جار (Jar Test)، pH، هدایت الکتریکی (EC) و کدورت‌سنجی',
    titleEn: 'Coagulation Jar Test, pH, Electrical Conductivity & Turbidity',
    instrumentsFa: 'دستگاه جار ۶‌بشره، کدورت‌سنج نفلومتریک (NTU)، pH‌متر و EC‌متر کالیبره‌شده',
    instrumentsEn: '6-beaker jar tester, nephelometric turbidimeter (NTU), calibrated pH & EC meters',
    procedureFa: [
      'pH‌متر را با بافرهای استاندارد ۴، ۷ و ۱۰ و کدورت‌سنج را با استاندارد فورمازین کالیبره کنید.',
      'دوزهای پلکانی منعقدکننده (مثلاً ۱۰ تا ۶۰ میلی‌گرم بر لیتر آلوم) را به بشرها اضافه کرده، ۱ دقیقه اختلاط سریع و ۲۰ دقیقه لخته‌سازی آرام و ۳۰ دقیقه ته‌نشینی اعمال کنید.',
      'کدورت و pH آب زلال‌شده هر بشر را ثبت و دوز بهینه را برای طراحی تصفیه‌خانه رسم کنید.',
    ],
    procedureEn: [
      'Calibrate pH meter with pH 4/7/10 buffers and turbidimeter with formazin standards.',
      'Dose incremental coagulant across 6 beakers, apply rapid mix (1 min), flocculation (20 min), and settling (30 min).',
      'Measure supernatant turbidity and pH to plot the optimum coagulant dosage curve.',
    ],
    qaSafetyFa: 'هنگام کار با محلول‌های اسیدی/قلیایی و نمک‌های منعقدکننده از دستکش و عینک آزمایشگاهی استفاده کرده و پسماند آزمایشگاهی را طبق دستورالعمل محیط‌زیست دفع کنید.',
    qaSafetyEn: 'Wear gloves and safety goggles when handling coagulants or calibration buffers; follow institutional chemical disposal protocols.',
    hostLessonId: 'f8_water_treat',
  },
  {
    id: 'plab_do_bod',
    code: 'LAB-P05',
    category: 'water_quality',
    titleFa: 'اندازه‌گیری اکسیژن محلول (DO) و آزمون ۵روزه BOD₅',
    titleEn: 'Dissolved Oxygen (DO) & 5-Day Biochemical Oxygen Demand (BOD₅)',
    instrumentsFa: 'DO‌متر غشایی/اپتیکال، بطری‌های شیشه‌ای ۳۰۰ میلی‌لیتری BOD و انکوباتور ۲۰ درجه سانتی‌گراد',
    instrumentsEn: 'Optical/membrane DO probe, 300 mL glass BOD bottles & 20°C dark incubator',
    procedureFa: [
      'نمونه فاضلاب را با آب رقیق‌سازی هوادهی‌شده و مواد مغذی به نسبت مشخص ($P$) رقیق کرده و بدون حباب در بطری BOD مهروموم کنید.',
      'اکسیژن اولیه $\\text{DO}_0$ را قرائت کرده و بطری‌ها را به مدت ۵ روز در تاریکی و دمای $20^\\circ\\text{C}$ نگهداری کنید.',
      'پس از ۵ روز $\\text{DO}_5$ را قرائت و $\\text{BOD}_5 = (\\text{DO}_0 - \\text{DO}_5)/P$ را (به‌شرط افت حداقل $2\\;\\text{mg/L}$ و باقی‌مانده $\\ge 1\\;\\text{mg/L}$) محاسبه کنید.',
    ],
    procedureEn: [
      'Dilute sample with aerated nutrient dilution water at fraction $P$ and water-seal 300 mL bottles bubble-free.',
      'Record initial $\\text{DO}_0$ and incubate in complete darkness at $20^\\circ\\text{C}$ for 5 days.',
      'Measure $\\text{DO}_5$ and compute $\\text{BOD}_5 = (\\text{DO}_0 - \\text{DO}_5)/P$ (valid when depletion $\\ge 2$ and residual $\\ge 1\\;\\text{mg/L}$).',
    ],
    qaSafetyFa: 'نمونه‌های فاضلاب خام دارای عوامل بیماری‌زا هستند؛ رعایت بهداشت زیستی (دستکش، شست‌وشو و ضدعفونی سطوح) الزامی است.',
    qaSafetyEn: 'Raw wastewater samples carry biohazard risks; strictly wear PPE and disinfect work surfaces after handling.',
    hostLessonId: 'f8_ww_treat',
  },
];

export const FAC08_CAPSTONE_CASES: readonly Fac08CapstoneCase[] = [
  {
    id: 'cap_w_supply',
    code: 'CAP-801',
    titleFa: 'پروژه جامع ۱: شبکه آبرسانی و ایستگاه پمپاژ شهرک جدید (داده آموزشی فرضی)',
    titleEn: 'Capstone 1: New Town Water Supply & Looped Network (Synthetic Sample)',
    dataTag: 'synthetic_sample',
    standardsCitedFa: 'مبتنی بر ضوابط نشریه ۳-۱۱۷ و استاندارد کیفیت ۱۰۵۳/۱۰۱۱ (ارقام مصرف و توپوگرافی آموزشی فرضی هستند)',
    standardsCitedEn: 'Structured per Iran Pub. 3-117 & INSO 1053/1011 (synthetic demand & elevation dataset)',
    softwareChain: ['Water Lab Mode 1 & 7', 'EPANET 2.2'],
    scenarioFa: 'طراحی خط انتقال و شبکه توزیع دوحلقه‌ای برای جمعیت طرح فرضی ۱۸٬۰۰۰ نفر با کنترل سرعت (۰.۶ تا ۲.۰ m/s)، فشار حداقل/حداکثر شبکه، توان پمپاژ و تحلیل ضربه قوچ ژوکوفسکی.',
    scenarioEn: 'Design a transmission main and looped distribution network for a synthetic 18,000-resident town verifying velocities, nodal pressures, pump kW, and Joukowsky surge protection.',
    deliverablesFa: [
      'برآورد دبی متوسط، پیک روزانه و پیک ساعتی به همراه کنترل حجم مخزن ذخیره',
      'حل دستی توازن دبی دوحلقه به روش هاردی‌کراس (ابزار ۲۵ حالت ۷) و تطبیق با خروجی EPANET',
      'کنترل تنش محیطی جدار لوله تحت موج ضربه قوچ (ابزار ۱۲) و انتخاب زمان بستن ایمن شیر',
    ],
    deliverablesEn: [
      'Average, max-day, and peak-hour demand schedule plus storage tank sizing',
      'Manual 2-loop Hardy Cross balance (Tool #25 Mode 7) cross-checked against EPANET 2.2',
      'Surge-pressure hoop stress audit (Tool #12) and safe valve-closure specification',
    ],
    linkedLessonIds: ['f8_hydraulics', 'f8_water_treat', 'f8_software_capstone'],
    recommendedWaterMode: 'hardy_cross_network',
  },
  {
    id: 'cap_w_flood_spillway',
    code: 'CAP-802',
    titleFa: 'پروژه جامع ۲: سیلاب حوضه، پروفیل GVF رودخانه و حوضچه آرامش سرریز (داده آموزشی فرضی)',
    titleEn: 'Capstone 2: Catchment Flood, River GVF Profile & Stilling Basin (Synthetic Sample)',
    dataTag: 'synthetic_sample',
    standardsCitedFa: 'مبتنی بر نشریه ۲۸۲ و چارچوب هیدرولوژی/هیدرولیک USACE (داده‌های بارش و مقطع آموزشی فرضی هستند)',
    standardsCitedEn: 'Structured per Iran Pub. 282 & USACE HEC-HMS/HEC-RAS workflow (synthetic catchment data)',
    softwareChain: ['QGIS', 'HEC-HMS', 'HEC-RAS', 'Water Lab Modes 3 & 6'],
    scenarioFa: 'استخراج سیلاب طرح ۱۰۰ساله یک حوضه کوهپایه‌ای فرضی، تعیین پروفیل پس‌زدگی M1 بالادست سرریز اوجی، طراحی حوضچه آرامش بلانژه و برآورد آب‌شستگی پایه پل پایین‌دست.',
    scenarioEn: 'Route a synthetic 100-year flood, compute upstream M1 backwater behind an ogee spillway, size the Belanger stilling basin, and check downstream pier scour.',
    deliverablesFa: [
      'محاسبه $t_c$ کیرپیچ، رواناب SCS-CN و دبی پیک سیلاب در حالت پایه و سناریوی +۱۵٪ بارش اقلیمی',
      'رسم منحنی انرژی مخصوص $E(y)$ و پروفیل M1/S2 در حالت ۶ ابزار ۲۵ و مقایسه با HEC-RAS',
      'تعیین طول و عمق کف حوضچه آرامش ($y_2$) و کنترل ضریب اطمینان لغزش و واژگونی سرریز',
    ],
    deliverablesEn: [
      'Kirpich $t_c$, SCS-CN runoff, and baseline vs. +15% climate-adjusted peak discharge',
      'Specific energy $E(y)$ and M1/S2 GVF curve verification in Tool #25 Mode 6 & HEC-RAS',
      'Stilling basin sequent depth ($y_2$), apron elevation, and gravity dam stability audit',
    ],
    linkedLessonIds: ['f8_open_channel', 'f8_structures', 'f8_sediment_river', 'f8_hydrology'],
    recommendedWaterMode: 'gvf_specific_energy',
  },
  {
    id: 'cap_w_ww_river',
    code: 'CAP-803',
    titleFa: 'پروژه جامع ۳: شبکه فاضلاب شهری، تصفیه‌خانه لجن فعال و ممیزی اکسیژن رودخانه (داده آموزشی فرضی)',
    titleEn: 'Capstone 3: Urban Sewer Network, Activated Sludge & River DO Audit (Synthetic Sample)',
    dataTag: 'synthetic_sample',
    standardsCitedFa: 'مبتنی بر ضابطه ۱۱۸ و ماده ۵ آیین‌نامه جلوگیری از آلودگی آب (ارقام جمعیتی و کیفی آموزشی فرضی هستند)',
    standardsCitedEn: 'Structured per Iran Code 118 & DoE Art. 5 wastewater framework (synthetic municipal dataset)',
    softwareChain: ['EPA SWMM', 'Water Lab Mode 5'],
    scenarioFa: 'طراحی خط اصلی فاضلاب نیمه‌پر با کنترل سرعت خودشویندگی، ابعادگذاری حوض هوادهی لجن فعال برای کاهش ۹۰٪ BOD و کنترل کف منحنی اکسیژن رودخانه پذیرنده در کم‌آبی تابستان.',
    scenarioEn: 'Size a self-cleansing gravity trunk sewer, design an activated sludge aeration basin (>90% BOD removal), and verify summer low-flow river DO sag compliance.',
    deliverablesFa: [
      'کنترل نسبت پرشدگی $d/D$ و سرعت خودشویندگی خط اصلی فاضلاب طبق ضابطه ۱۱۸',
      'محاسبه حجم حوض هوادهی ($F/M$, $HRT$, $SRT$) و ارزیابی گزینه بازچرخانی ایمن پساب برای آبیاری',
      'شبیه‌سازی منحنی استریتر–فلپس در حالت ۵ ابزار ۲۵ و اثبات حفظ $\\text{DO}_{\\min} \\ge 4.0\\;\\text{mg/L}$',
    ],
    deliverablesEn: [
      'Code 118 partial-full pipe velocity and filling ratio ($d/D$) verification',
      'Activated sludge basin sizing ($F/M$, $HRT$, $SRT$) and circular agricultural reuse screening',
      'Tool #25 Mode 5 Streeter–Phelps simulation confirming receiving stream $\\text{DO}_{\\min} \\ge 4.0\\;\\text{mg/L}$',
    ],
    linkedLessonIds: ['f8_ww_treat', 'f8_env_eco', 'f8_software_capstone'],
    recommendedWaterMode: 'wastewater_bod',
  },
];
