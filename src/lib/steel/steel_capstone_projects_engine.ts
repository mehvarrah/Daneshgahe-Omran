/**
 * Phase 12 (ST-19, Topics 215–228) — Pure Analytical Engine for
 * 14 Steel Structures Capstone Engineering Projects, Integrated Frame/Shed Synthesis,
 * Triple Cross-Verification (Hand vs. Engine vs. Software), and Structured Calculation Reports.
 *
 * Pure TypeScript — zero React/DOM dependencies. Strict SI units (mm, m, kN, kN·m, MPa, kg/m).
 * Educational engineering reference aligned with AISC 360-22, AISC 341-22, AISC 358-22,
 * EN 1993-1-1, and Iranian National Building Regulations Part 10 (مبحث دهم).
 */

export type CapstoneDesignMethod = 'LRFD' | 'ASD';

export type CapstoneCategory =
  | 'member'
  | 'connection'
  | 'lateral_system'
  | 'building_shed'
  | 'qa_verification';

export type SteelGradeId = 'A36_S235' | 'S275' | 'A992_S355' | 'S420';

export interface SteelGradeSpec {
  id: SteelGradeId;
  label: string;
  fyMpa: number;
  fuMpa: number;
  ry: number;
  eMpa: number;
}

export const CAPSTONE_STEEL_GRADES: Record<SteelGradeId, SteelGradeSpec> = {
  A36_S235: { id: 'A36_S235', label: 'ASTM A36 / ST37 (Fy = 248 MPa)', fyMpa: 248, fuMpa: 400, ry: 1.5, eMpa: 200000 },
  S275: { id: 'S275', label: 'EN S275 (Fy = 275 MPa)', fyMpa: 275, fuMpa: 430, ry: 1.25, eMpa: 200000 },
  A992_S355: { id: 'A992_S355', label: 'ASTM A992 / ST52 (Fy = 345 MPa)', fyMpa: 345, fuMpa: 450, ry: 1.1, eMpa: 200000 },
  S420: { id: 'S420', label: 'EN S420M (Fy = 420 MPa)', fyMpa: 420, fuMpa: 520, ry: 1.1, eMpa: 200000 },
};

export interface CapstoneTrialProfile {
  id: string;
  name: string;
  family: 'IPE' | 'HEA' | 'HEB' | 'W' | 'HSS' | 'L';
  dMm: number;
  bfMm: number;
  tfMm: number;
  twMm: number;
  agMm2: number;
  ixMm4: number;
  zxMm3: number;
  sxMm3: number;
  zyMm3: number;
  rxMm: number;
  ryMm: number;
  rtsMm: number;
  jMm4: number;
  cwMm6: number;
  massKgPerM: number;
}

export const CAPSTONE_TRIAL_PROFILES: CapstoneTrialProfile[] = [
  {
    id: 'IPE270',
    name: 'IPE 270',
    family: 'IPE',
    dMm: 270,
    bfMm: 135,
    tfMm: 10.2,
    twMm: 6.6,
    agMm2: 4590,
    ixMm4: 57.9e6,
    zxMm3: 484e3,
    sxMm3: 429e3,
    zyMm3: 97e3,
    rxMm: 112.3,
    ryMm: 30.2,
    rtsMm: 35.6,
    jMm4: 159e3,
    cwMm6: 70.6e9,
    massKgPerM: 36.1,
  },
  {
    id: 'IPE360',
    name: 'IPE 360',
    family: 'IPE',
    dMm: 360,
    bfMm: 170,
    tfMm: 12.7,
    twMm: 8.0,
    agMm2: 7270,
    ixMm4: 162.7e6,
    zxMm3: 1019e3,
    sxMm3: 904e3,
    zyMm3: 191e3,
    rxMm: 149.5,
    ryMm: 37.9,
    rtsMm: 44.5,
    jMm4: 373e3,
    cwMm6: 313.6e9,
    massKgPerM: 57.1,
  },
  {
    id: 'IPE450',
    name: 'IPE 450',
    family: 'IPE',
    dMm: 450,
    bfMm: 190,
    tfMm: 14.6,
    twMm: 9.4,
    agMm2: 9880,
    ixMm4: 337.4e6,
    zxMm3: 1702e3,
    sxMm3: 1500e3,
    zyMm3: 276e3,
    rxMm: 184.8,
    ryMm: 41.2,
    rtsMm: 48.8,
    jMm4: 669e3,
    cwMm6: 791.0e9,
    massKgPerM: 77.6,
  },
  {
    id: 'HEB260',
    name: 'HEB 260',
    family: 'HEB',
    dMm: 260,
    bfMm: 260,
    tfMm: 17.5,
    twMm: 10.0,
    agMm2: 11840,
    ixMm4: 149.2e6,
    zxMm3: 1283e3,
    sxMm3: 1148e3,
    zyMm3: 602e3,
    rxMm: 112.2,
    ryMm: 65.8,
    rtsMm: 73.2,
    jMm4: 1238e3,
    cwMm6: 753.7e9,
    massKgPerM: 93.0,
  },
  {
    id: 'HEB320',
    name: 'HEB 320',
    family: 'HEB',
    dMm: 320,
    bfMm: 300,
    tfMm: 20.5,
    twMm: 11.5,
    agMm2: 16130,
    ixMm4: 308.2e6,
    zxMm3: 2149e3,
    sxMm3: 1926e3,
    zyMm3: 939e3,
    rxMm: 138.2,
    ryMm: 75.7,
    rtsMm: 84.4,
    jMm4: 2251e3,
    cwMm6: 2069e9,
    massKgPerM: 127.0,
  },
  {
    id: 'W14X90',
    name: 'W14×90 (W360×134)',
    family: 'W',
    dMm: 356,
    bfMm: 369,
    tfMm: 18.0,
    twMm: 11.2,
    agMm2: 17100,
    ixMm4: 416e6,
    zxMm3: 2570e3,
    sxMm3: 2340e3,
    zyMm3: 1240e3,
    rxMm: 156.0,
    ryMm: 94.0,
    rtsMm: 103.5,
    jMm4: 1690e3,
    cwMm6: 4310e9,
    massKgPerM: 134.0,
  },
  {
    id: 'W21X68',
    name: 'W21×68 (W530×101)',
    family: 'W',
    dMm: 537,
    bfMm: 210,
    tfMm: 17.4,
    twMm: 10.9,
    agMm2: 12900,
    ixMm4: 617e6,
    zxMm3: 2620e3,
    sxMm3: 2300e3,
    zyMm3: 398e3,
    rxMm: 218.7,
    ryMm: 45.7,
    rtsMm: 54.0,
    jMm4: 1020e3,
    cwMm6: 1760e9,
    massKgPerM: 101.0,
  },
  {
    id: 'HSS200X200X12',
    name: 'HSS 200×200×12.5',
    family: 'HSS',
    dMm: 200,
    bfMm: 200,
    tfMm: 11.6,
    twMm: 11.6,
    agMm2: 8880,
    ixMm4: 51.9e6,
    zxMm3: 618e3,
    sxMm3: 519e3,
    zyMm3: 618e3,
    rxMm: 76.4,
    ryMm: 76.4,
    rtsMm: 76.4,
    jMm4: 81.2e6,
    cwMm6: 0,
    massKgPerM: 69.7,
  },
];

export interface SteelCapstoneProjectSpec {
  number: number; // 1..14
  topicNumber: number; // 215..228
  id: string;
  category: CapstoneCategory;
  titleFa: string;
  titleEn: string;
  codeBasis: string;
  summaryFa: string;
  summaryEn: string;
  recommendedProfileId: string;
  defaultGrade: SteelGradeId;
  defaultLengthM: number;
  baseDemandLabelFa: string;
  baseDemandLabelEn: string;
  baseForceKn: number;
  baseMomentKnm: number;
  baseShearKn: number;
  governingChecksFa: string[];
  governingChecksEn: string[];
  deliverablesFa: string[];
  deliverablesEn: string[];
  benchmarkHandDcr: number;
  benchmarkSoftwareDcr: number;
}

export const STEEL_CAPSTONE_PROJECTS_14: SteelCapstoneProjectSpec[] = [
  {
    number: 1,
    topicNumber: 215,
    id: 'cap01_tension',
    category: 'member',
    titleFa: 'پروژه ۱: طراحی عضو کششی با سوراخ‌های زیگزاگ، تأخیر برشی و برش بلوکی',
    titleEn: 'Project 1: Tension Member Design (Staggered Holes, Shear Lag & Block Shear)',
    codeBasis: 'AISC 360-22 Ch. D & J4.3 / INBR Part 10',
    summaryFa: 'طراحی کامل عضو کششی مهاربند سوله با کنترل تسلیم مقطع ناخالص، گسیختگی مقطع خالص مؤثر (با ضریب U)، برش بلوکی ورق اتصال و لاغری پیشنهادی L/r ≤ 300.',
    summaryEn: 'End-to-end tension brace design checking gross yielding, effective net rupture with shear-lag factor U, gusset block shear, and slenderness L/r ≤ 300.',
    recommendedProfileId: 'IPE270',
    defaultGrade: 'A992_S355',
    defaultLengthM: 5.5,
    baseDemandLabelFa: 'نیروی کششی ضریب‌دار Tu = 1050 kN',
    baseDemandLabelEn: 'Factored tension demand Tu = 1050 kN',
    baseForceKn: 1050,
    baseMomentKnm: 0,
    baseShearKn: 0,
    governingChecksFa: ['تسلیم مقطع ناخالص (φ=0.90)', 'گسیختگی مقطع خالص مؤثر (φ=0.75)', 'برش بلوکی ورق گاست (J4-5)', 'لاغری توصیه‌شده L/r ≤ 300'],
    governingChecksEn: ['Gross-section yielding (φ=0.90)', 'Effective net rupture (φ=0.75)', 'Gusset block shear (J4-5)', 'Recommended slenderness L/r ≤ 300'],
    deliverablesFa: ['انتخاب مقطع بهینه', 'محاسبه مسیر بحرانی s²/4g', 'نقشه سوراخ‌کاری ورق گاست'],
    deliverablesEn: ['Optimized section choice', 'Critical stagger path s²/4g', 'Gusset hole layout sketch'],
    benchmarkHandDcr: 0.79,
    benchmarkSoftwareDcr: 0.78,
  },
  {
    number: 2,
    topicNumber: 216,
    id: 'cap02_column',
    category: 'member',
    titleFa: 'پروژه ۲: طراحی ستون فشاری فولادی (کمانش خمشی، پیچشی و لاغری موضعی)',
    titleEn: 'Project 2: Compression Column Design (Flexural/Torsional Buckling & Local Slenderness)',
    codeBasis: 'AISC 360-22 Ch. E (E3/E4/E7) & Table B4.1a',
    summaryFa: 'طراحی ستون میانی قاب با تعیین ضریب طول مؤثر Kx و Ky، تنش بحرانی Fcr در ناحیه غیرالاستیک/الاستیک، کنترل فشردگی بال و جان و محدودیت لاغری KL/r ≤ 200.',
    summaryEn: 'Interior gravity column design evaluating Kx/Ky effective lengths, inelastic/elastic Fcr, flange/web local slenderness, and KL/r ≤ 200.',
    recommendedProfileId: 'HEB260',
    defaultGrade: 'A992_S355',
    defaultLengthM: 4.2,
    baseDemandLabelFa: 'نیروی فشاری ضریب‌دار Pu = 2450 kN (K = 1.0)',
    baseDemandLabelEn: 'Factored axial compression Pu = 2450 kN (K = 1.0)',
    baseForceKn: 2450,
    baseMomentKnm: 0,
    baseShearKn: 0,
    governingChecksFa: ['کمانش خمشی محور ضعیف (E3)', 'فشردگی بال b/(2tf) ≤ λr', 'فشردگی جان h/tw ≤ λr', 'محدودیت لاغری KL/r ≤ 200'],
    governingChecksEn: ['Weak-axis flexural buckling (E3)', 'Flange slenderness b/(2tf) ≤ λr', 'Web slenderness h/tw ≤ λr', 'Slenderness limit KL/r ≤ 200'],
    deliverablesFa: ['منحنی ظرفیت ستون', 'کنترل جدول B4.1a', 'دیتیل اتصال کف‌ستون'],
    deliverablesEn: ['Column strength curve', 'Table B4.1a verification', 'Column base orientation detail'],
    benchmarkHandDcr: 0.84,
    benchmarkSoftwareDcr: 0.83,
  },
  {
    number: 3,
    topicNumber: 217,
    id: 'cap03_beam',
    category: 'member',
    titleFa: 'پروژه ۳: طراحی تیر فولادی (LTB سه‌ناحیه‌ای، Cb، برش جان و خیز L/360)',
    titleEn: 'Project 3: Flexural Steel Beam Design (LTB Zones 1–3, Cb, Web Shear & L/360)',
    codeBasis: 'AISC 360-22 Ch. F (F2), Ch. G (G2) & Ch. L',
    summaryFa: 'طراحی تیر طبقه با طول مهارنشده Lb، ضریب گرادیان لنگر Cb، کنترل نواحی پلاستیک/LTB غیرالاستیک/الاستیک، مقاومت برشی جان و خیز بار زنده ΔL ≤ L/360.',
    summaryEn: 'Floor beam design across unbraced span Lb with moment gradient Cb, plastic/inelastic/elastic LTB, web shear capacity, and live-load deflection ΔL ≤ L/360.',
    recommendedProfileId: 'IPE360',
    defaultGrade: 'A992_S355',
    defaultLengthM: 7.5,
    baseDemandLabelFa: 'لنگر ضریب‌دار Mu = 240 kN·m، برش Vu = 145 kN',
    baseDemandLabelEn: 'Factored moment Mu = 240 kN·m, shear Vu = 145 kN',
    baseForceKn: 0,
    baseMomentKnm: 240,
    baseShearKn: 145,
    governingChecksFa: ['خمش و کمانش جانبی–پیچشی LTB (F2)', 'برش جان تیر (G2-1)', 'خیز بار زنده ΔL ≤ L/360', 'فشردگی خمشی بال و جان (B4.1b)'],
    governingChecksEn: ['Flexure & LTB Zones 1–3 (F2)', 'Web shear capacity (G2-1)', 'Live-load deflection ΔL ≤ L/360', 'Flexural flange/web compactness (B4.1b)'],
    deliverablesFa: ['بررسی فواصل مهار جانبی Lb', 'کنترل بهره‌برداری خیز', 'مقایسه وزن دو پروفیل کاندیدا'],
    deliverablesEn: ['Lateral brace spacing Lb', 'Serviceability deflection check', 'Two-section weight comparison'],
    benchmarkHandDcr: 0.81,
    benchmarkSoftwareDcr: 0.80,
  },
  {
    number: 4,
    topicNumber: 218,
    id: 'cap04_beam_column',
    category: 'member',
    titleFa: 'پروژه ۴: طراحی تیرستون تحت اندرکنش دو محوره P–Mx–My و اثرات مرتبه دوم B1/B2',
    titleEn: 'Project 4: Beam-Column Biaxial P–Mx–My Interaction & B1/B2 Second-Order Design',
    codeBasis: 'AISC 360-22 Ch. H (H1-1a/b) & App. 8',
    summaryFa: 'طراحی ستون قاب خمشی با اعمال ضرایب تشدید مرتبه دوم B1 و B2، ارزیابی معادله اندرکنش دو محوره H1-1a/b و کنترل کمانش بیرون از صفحه.',
    summaryEn: 'Moment-frame beam-column design incorporating B1/B2 second-order amplifiers, biaxial H1-1a/b interaction equations, and out-of-plane stability.',
    recommendedProfileId: 'HEB320',
    defaultGrade: 'A992_S355',
    defaultLengthM: 4.0,
    baseDemandLabelFa: 'Pu = 1650 kN، Mux = 260 kN·m، Muy = 65 kN·m',
    baseDemandLabelEn: 'Pu = 1650 kN, Mux = 260 kN·m, Muy = 65 kN·m',
    baseForceKn: 1650,
    baseMomentKnm: 260,
    baseShearKn: 130,
    governingChecksFa: ['اندرکنش دو محوره H1-1a/b', 'بزرگ‌نمایی مرتبه دوم B1 & B2', 'کمانش محوری محور ضعیف', 'ظرفیت خمشی محور قوی با LTB'],
    governingChecksEn: ['Biaxial H1-1a/b interaction', 'Second-order B1 & B2 amplification', 'Weak-axis axial buckling', 'Major-axis flexure with LTB'],
    deliverablesFa: ['نمودار اندرکنش P–M', 'جدول محاسبه Pe1 و B1', 'ارزیابی حساسیت نسبت B2'],
    deliverablesEn: ['P–M interaction diagram', 'Pe1 and B1 calculation table', 'B2 sensitivity review'],
    benchmarkHandDcr: 0.86,
    benchmarkSoftwareDcr: 0.85,
  },
  {
    number: 5,
    topicNumber: 219,
    id: 'cap05_bolted_conn',
    category: 'connection',
    titleFa: 'پروژه ۵: طراحی اتصال پیچی برشی/اتکایی و اصطکاکی با برون‌محوری صفحه (ICR)',
    titleEn: 'Project 5: Eccentric Bolted Bearing & Slip-Critical Connection (ICR Method)',
    codeBasis: 'AISC 360-22 Ch. J3 & RCSC Specification',
    summaryFa: 'طراحی براکت پیچی با پیچ‌های پرمقاومت A325/10.9، بررسی برش پیچ، لهیدگی و پارگی ورق، کنترل لغزش در حالت اصطکاکی (Class A/B) و فواصل لبه/گام.',
    summaryEn: 'Eccentrically loaded high-strength bolted bracket checking bolt shear, plate bearing/tearout, slip-critical resistance (Class A/B), and edge/pitch spacing.',
    recommendedProfileId: 'IPE360',
    defaultGrade: 'A992_S355',
    defaultLengthM: 0.35,
    baseDemandLabelFa: 'برش Vu = 320 kN با برون‌محوری e = 220 mm (۸ پیچ M22-10.9)',
    baseDemandLabelEn: 'Shear Vu = 320 kN at eccentricity e = 220 mm (8×M22 Gr.10.9)',
    baseForceKn: 0,
    baseMomentKnm: 70.4,
    baseShearKn: 320,
    governingChecksFa: ['برش بحرانی‌ترین پیچ تحت برون‌محوری', 'لهیدگی و پارگی ورق (J3-6)', 'مقاومت لغزش اصطکاکی (J3-4)', 'حداقل فاصله لبه و گام پیچ‌ها'],
    governingChecksEn: ['Critical bolt eccentric shear', 'Plate bearing & tearout (J3-6)', 'Slip-critical resistance (J3-4)', 'Min edge distance & pitch geometry'],
    deliverablesFa: ['الگوی چیدمان پیچ‌ها', 'محاسبه مرکز دوران آنی', 'جدول پیش‌تنیدگی پیچ‌ها'],
    deliverablesEn: ['Bolt group pattern', 'ICR / elastic-vector force check', 'Pretensioning specification table'],
    benchmarkHandDcr: 0.82,
    benchmarkSoftwareDcr: 0.80,
  },
  {
    number: 6,
    topicNumber: 220,
    id: 'cap06_welded_conn',
    category: 'connection',
    titleFa: 'پروژه ۶: طراحی اتصال جوشی گوشه و شیاری با برون‌محوری و زاویه بارگذاری kθ',
    titleEn: 'Project 6: Eccentric Fillet & Groove Welded Connection (Directional Factor kθ)',
    codeBasis: 'AISC 360-22 Ch. J2 & AWS D1.1',
    summaryFa: 'طراحی اتصال براکت جوشی با الکترود E70XX، محاسبه گلوی مؤثر te = 0.707w، ضریب جهت‌دار جوش گوشه (1 + 0.5 sin^1.5 θ)، کنترل فلز پایه و محدودیت w_min/w_max.',
    summaryEn: 'Eccentric welded bracket using E70XX filler metal, effective throat te = 0.707w, directional strength factor, base-metal rupture check, and w_min/w_max limits.',
    recommendedProfileId: 'IPE360',
    defaultGrade: 'A992_S355',
    defaultLengthM: 0.32,
    baseDemandLabelFa: 'برش Vu = 290 kN، لنگر پیچشی صفحه Mu = 72 kN·m (الکترود E70)',
    baseDemandLabelEn: 'Shear Vu = 290 kN, in-plane moment Mu = 72 kN·m (E70XX)',
    baseForceKn: 0,
    baseMomentKnm: 72,
    baseShearKn: 290,
    governingChecksFa: ['برش ترکیبی در خط جوش بحرانی (J2-4)', 'گسیختگی برشی فلز پایه (J4-4)', 'رعایت حداقل و حداکثر ساق جوش (Table J2.4)', 'کیفیت و مشخصات NDT جوش'],
    governingChecksEn: ['Combined weld-line shear (J2-4)', 'Base-metal shear rupture (J4-4)', 'Min/max fillet leg size (Table J2.4)', 'AWS D1.1 NDT acceptance spec'],
    deliverablesFa: ['نمادگذاری استاندارد AWS جوش', 'کنترل فلز پایه در برابر گلوی جوش', 'طرح توالی جوشکاری ضداعوجاج'],
    deliverablesEn: ['Standard AWS weld symbols', 'Base-metal vs. throat balance', 'Distortion-control weld sequence'],
    benchmarkHandDcr: 0.78,
    benchmarkSoftwareDcr: 0.77,
  },
  {
    number: 7,
    topicNumber: 221,
    id: 'cap07_moment_conn',
    category: 'connection',
    titleFa: 'پروژه ۷: طراحی اتصال گیردار تیر به ستون (چشمه اتصال، ورق پیوستگی و کف‌ستون)',
    titleEn: 'Project 7: Beam-to-Column Moment Connection (Panel Zone, Continuity & Base Plate)',
    codeBasis: 'AISC 360-22 Ch. J10 & AISC 358-22',
    summaryFa: 'طراحی یکپارچه اتصال گیردار شامل کوپل نیروی بال‌ها، تسلیم موضعی و لهیدگی جان ستون، برش چشمه اتصال (ورق مضاعف)، ورق‌های پیوستگی و کنترل کف‌ستون.',
    summaryEn: 'Integrated moment joint design covering flange force couple, local flange bending/web yielding, panel-zone shear & doubler plate, continuity plates, and base plate.',
    recommendedProfileId: 'W14X90',
    defaultGrade: 'A992_S355',
    defaultLengthM: 3.8,
    baseDemandLabelFa: 'لنگر اتصال Mu = 410 kN·m، برش Vu = 195 kN، بار ستون Pu = 1800 kN',
    baseDemandLabelEn: 'Joint moment Mu = 410 kN·m, shear Vu = 195 kN, column Pu = 1800 kN',
    baseForceKn: 1800,
    baseMomentKnm: 410,
    baseShearKn: 195,
    governingChecksFa: ['برش چشمه اتصال ستون (J10-9/10)', 'تسلیم و لهیدگی موضعی جان ستون (J10-2/4)', 'خمش موضعی بال ستون و ورق پیوستگی (J10-1)', 'فشار اتکایی بتن زیر کف‌ستون (J8-2)'],
    governingChecksEn: ['Column panel-zone shear (J10-9/10)', 'Local web yielding & crippling (J10-2/4)', 'Flange local bending & stiffeners (J10-1)', 'Base-plate concrete bearing (J8-2)'],
    deliverablesFa: ['تعیین ضخامت ورق مضاعف و پیوستگی', 'دیتیل جوش CJP بال تیر', 'محاسبه ضخامت کف‌ستون و بولت مهاری'],
    deliverablesEn: ['Doubler & continuity plate sizing', 'Beam flange CJP weld detail', 'Base-plate thickness & anchor rods'],
    benchmarkHandDcr: 0.85,
    benchmarkSoftwareDcr: 0.84,
  },
  {
    number: 8,
    topicNumber: 222,
    id: 'cap08_cbf_frame',
    category: 'lateral_system',
    titleFa: 'پروژه ۸: طراحی مفهومی قاب مهاربندی هم‌محور ویژه (SCBF شورون و نیروی نامتعادل)',
    titleEn: 'Project 8: Special Concentrically Braced Frame (SCBF Chevron Unbalanced Force)',
    codeBasis: 'AISC 341-22 Sec. F2 & ASCE 7-22',
    summaryFa: 'طراحی دهانه مهاربندی هم‌محور ویژه با کنترل فشردگی لرزه‌ای λhd، لاغری مهاربند KL/r ≤ 200، نیروی نامتعادل تیر شورون پس از کمانش مهاربند فشاری و کنترل دریفت.',
    summaryEn: 'SCBF chevron bay design checking highly ductile compactness λhd, brace slenderness KL/r ≤ 200, post-buckling chevron unbalanced beam load, and story drift.',
    recommendedProfileId: 'HSS200X200X12',
    defaultGrade: 'A992_S355',
    defaultLengthM: 5.0,
    baseDemandLabelFa: 'برش جانبی دهانه V_bay = 680 kN (ارتفاع طبقه 3.8 m، دهانه 6.0 m)',
    baseDemandLabelEn: 'Bay lateral shear V_bay = 680 kN (h = 3.8 m, bay = 6.0 m)',
    baseForceKn: 980,
    baseMomentKnm: 0,
    baseShearKn: 680,
    governingChecksFa: ['کمانش مهاربند فشاری و لاغری KL/r ≤ 200', 'فشردگی لرزه‌ای بسیار شکل‌پذیر λhd (D1.1)', 'ظرفیت تیر شورون تحت نیروی نامتعادل (RyFyAg vs 0.3Pn)', 'دریفت غیرالاستیک طبقه ΔM/h ≤ 0.020'],
    governingChecksEn: ['Brace compression buckling & KL/r ≤ 200', 'Highly ductile compactness λhd (D1.1)', 'Chevron beam unbalanced load (RyFyAg vs 0.3Pn)', 'Inelastic story drift ΔM/h ≤ 0.020'],
    deliverablesFa: ['طراحی خط لولای ۲t در ورق گاست', 'توزیع بار نامتعادل روی تیر میانی', 'موازنه ظرفیت کششی–فشاری مهاربند'],
    deliverablesEn: ['2t elliptical gusset yield-line layout', 'Chevron unbalanced beam check', 'Tension/post-buckling capacity balance'],
    benchmarkHandDcr: 0.87,
    benchmarkSoftwareDcr: 0.86,
  },
  {
    number: 9,
    topicNumber: 223,
    id: 'cap09_smf_seismic',
    category: 'lateral_system',
    titleFa: 'پروژه ۹: طراحی لرزه‌ای قاب خمشی ویژه (SMF، نسبت ستون قوی–تیر ضعیف و RBS)',
    titleEn: 'Project 9: Special Moment Frame Conceptual Seismic Design (SCWB & RBS Hinge)',
    codeBasis: 'AISC 341-22 Sec. E3 & AISC 358-22 Ch. 5',
    summaryFa: 'طراحی مفصل پلاستیک کاهش‌یافته RBS در قاب خمشی ویژه با کنترل نسبت ستون قوی به تیر ضعیف ΣM*pc/ΣM*pb ≥ 1.0، انتقال لنگر Mpr به بر ستون، برش چشمه اتصال و دریفت.',
    summaryEn: 'SMF Reduced Beam Section (RBS) design verifying SCWB ratio ΣM*pc/ΣM*pb ≥ 1.0, probable moment Mpr projected to column face, panel-zone shear, and drift.',
    recommendedProfileId: 'W21X68',
    defaultGrade: 'A992_S355',
    defaultLengthM: 6.5,
    baseDemandLabelFa: 'برش جانبی طبقه V_story = 420 kN، لنگر طراحی تیر Mu = 480 kN·m',
    baseDemandLabelEn: 'Story shear V_story = 420 kN, beam demand Mu = 480 kN·m',
    baseForceKn: 1450,
    baseMomentKnm: 480,
    baseShearKn: 420,
    governingChecksFa: ['نسبت ستون قوی–تیر ضعیف ΣM*pc/ΣM*pb ≥ 1.0', 'مفصل پلاستیک RBS و لنگر محتمل Mpr ≤ φMn', 'مهار جانبی لرزه‌ای تیر (Lb ≤ Lpd)', 'دریفت غیرالاستیک لرزه‌ای ΔM/h ≤ 0.020'],
    governingChecksEn: ['Strong-column/weak-beam ΣM*pc/ΣM*pb ≥ 1.0', 'RBS plastic hinge & probable Mpr ≤ φMn', 'Seismic lateral bracing (Lb ≤ Lpd)', 'Inelastic seismic drift ΔM/h ≤ 0.020'],
    deliverablesFa: ['هندسه برش قوسی RBS (a, b, c)', 'ماتریس کنترل SCWB در گره', 'مشخصات ناحیه حفاظت‌شده و مهار جانبی'],
    deliverablesEn: ['RBS cut geometry (a, b, c)', 'Joint SCWB verification sheet', 'Protected-zone & lateral brace spec'],
    benchmarkHandDcr: 0.88,
    benchmarkSoftwareDcr: 0.86,
  },
  {
    number: 10,
    topicNumber: 224,
    id: 'cap10_industrial_shed',
    category: 'building_shed',
    titleFa: 'پروژه ۱۰: طراحی سوله صنعتی قاب شیب‌دار با تیر حمال جرثقیل سقفی (قضیه باره)',
    titleEn: 'Project 10: Industrial Portal-Frame Shed & Overhead Crane Runway Girder',
    codeBasis: 'AISC 360-22, AISC DG7 & ASCE 7-22',
    summaryFa: 'طراحی قاب سوله صنعتی با دهانه ۲۴ متر تحت ترکیب برف، مکش باد (برگشت لنگر بال پایین)، لاپه سقف و تیر حمال جرثقیل ۱۰ تنی با کنترل خیز L/600 و خستگی.',
    summaryEn: '24 m clear-span portal shed under snow, wind uplift (bottom-flange compression reversal), roof purlins, and 10-ton crane runway girder with L/600 deflection & fatigue.',
    recommendedProfileId: 'IPE450',
    defaultGrade: 'A992_S355',
    defaultLengthM: 8.0,
    baseDemandLabelFa: 'رفتر/تیر حمال دهانه 8.0 m، بار چرخ جرثقیل 115 kN، لنگر رفتر 390 kN·m',
    baseDemandLabelEn: '8.0 m crane/rafter bay, wheel load 115 kN, rafter moment 390 kN·m',
    baseForceKn: 320,
    baseMomentKnm: 390,
    baseShearKn: 210,
    governingChecksFa: ['خمش دو محوره تیر حمال (عمودی + ضربه جانبی)', 'خیز تیر حمال جرثقیل Δv ≤ L/600', 'کمانش جانبی بال پایین رفتر تحت مکش باد', 'تغییرمکان جانبی سر ستون سوله Δh ≤ H/240'],
    governingChecksEn: ['Crane girder biaxial flexure (vertical + lateral)', 'Crane girder deflection Δv ≤ L/600', 'Rafter bottom-flange LTB under wind uplift', 'Portal eave lateral drift Δh ≤ H/240'],
    deliverablesFa: ['دیتیل لچکی زانویی و تاج سوله', 'کنترل موقعیت بحرانی چرخ (قضیه باره)', 'جدول لاپه‌ها و مهاربندی سقف'],
    deliverablesEn: ['Haunched knee & ridge details', 'Barré critical wheel position check', 'Purlin & roof-bracing schedule'],
    benchmarkHandDcr: 0.84,
    benchmarkSoftwareDcr: 0.83,
  },
  {
    number: 11,
    topicNumber: 225,
    id: 'cap11_multistory_building',
    category: 'building_shed',
    titleFa: 'پروژه ۱۱: طراحی یکپارچه ساختمان فولادی چندطبقه (ثقلی، جانبی و تحلیل مستقیم)',
    titleEn: 'Project 11: Multi-Story Steel Building Integrated Gravity + Lateral + Direct Analysis',
    codeBasis: 'AISC 360-22 Ch. C (DAM) & ASCE 7-22',
    summaryFa: 'طراحی هماهنگ ساختمان ۵ طبقه فولادی شامل ترکیب بارهای LRFD، کاهش سختی 0.8τb EI، بارهای فرضی 0.002Yi، ضریب تشدید B2، طراحی تیر/ستون/مهاربند و پی.',
    summaryEn: 'Integrated 5-story steel frame design combining LRFD load combos, 0.8τb EI stiffness reduction, 0.002Yi notional loads, B2 stability check, and member/base sizing.',
    recommendedProfileId: 'HEB320',
    defaultGrade: 'A992_S355',
    defaultLengthM: 3.6,
    baseDemandLabelFa: 'ساختمان ۵ طبقه (3×3 دهانه 6 m)، برش پایه Vb = 1120 kN',
    baseDemandLabelEn: '5-story building (3×3 bays @ 6 m), base shear Vb = 1120 kN',
    baseForceKn: 2150,
    baseMomentKnm: 295,
    baseShearKn: 1120,
    governingChecksFa: ['ضریب پایداری مرتبه دوم B2 ≤ 1.50 (Ch. C)', 'اندرکنش ستون طبقه اول H1-1a/b با DAM', 'کنترل دریفت طبقات ΔM/h ≤ 0.020', 'نسبت وزن فولاد مصرفی و بهینگی اقتصادی'],
    governingChecksEn: ['Second-order stability factor B2 ≤ 1.50 (Ch. C)', 'Ground-story column DAM H1-1a/b', 'Interstory drift ΔM/h ≤ 0.020', 'Structural steel tonnage efficiency'],
    deliverablesFa: ['توزیع بار ثقلی و برش پایه در طبقات', 'جدول کنترل B2 و τb', 'لیست تیپ‌بندی ستون‌ها و تیرها'],
    deliverablesEn: ['Gravity & base-shear vertical distribution', 'B2 & τb Direct Analysis table', 'Column & beam schedule'],
    benchmarkHandDcr: 0.86,
    benchmarkSoftwareDcr: 0.85,
  },
  {
    number: 12,
    topicNumber: 226,
    id: 'cap12_shop_qa',
    category: 'qa_verification',
    titleFa: 'پروژه ۱۲: بسته نقشه‌های کارگاهی، رواداری‌های ساخت/نصب، NDT و حفاظت حریق',
    titleEn: 'Project 12: Shop Drawing, Fabrication/Erection QA, NDT & Fire/Corrosion Package',
    codeBasis: 'AISC 303-22, AWS D1.1, ISO 12944 & UL',
    summaryFa: 'تدوین بسته کامل کنترل کیفیت شامل انطباق رواداری طول/شاغولی (H/500)، نرخ بازرسی جوش UT/MT، ضخامت رنگ اپوکسی برای محیط C4 و پوشش ضدحریق ۲ ساعته (Hp/A).',
    summaryEn: 'Complete QA package verifying fabrication/plumbness tolerances (H/500), UT/MT weld NDT coverage, ISO 12944 C4 coating DFT, and 2-hour fireproofing (Hp/A).',
    recommendedProfileId: 'HEB260',
    defaultGrade: 'A992_S355',
    defaultLengthM: 4.0,
    baseDemandLabelFa: 'ستون کارگاهی 4.0 m، جوش CJP حیاتی، محیط C4 و حریق 120 دقیقه',
    baseDemandLabelEn: '4.0 m column piece, critical CJP welds, C4 exposure & 120-min fire rating',
    baseForceKn: 1400,
    baseMomentKnm: 190,
    baseShearKn: 140,
    governingChecksFa: ['رواداری شاغولی نصب (AISC 303: Δ ≤ H/500)', 'ضریب مقطع حریق Hp/A و پوشش ۲ ساعته', 'ضخامت سیستم رنگ C4 (DFT ≥ 240 μm)', 'پوشش بازرسی غیرمخرب NDT (100% CJP UT)'],
    governingChecksEn: ['Erection plumbness tolerance (AISC 303: H/500)', 'Fire section factor Hp/A & 2-hr protection', 'ISO 12944 C4 coating DFT ≥ 240 μm', 'NDT inspection rate (100% CJP UT)'],
    deliverablesFa: ['چک‌لیست ممیزی نقشه کارگاهی (Shop Drawing)', 'برنامه ITP جوشکاری و پیچ‌کشی', 'مشخصات سندبلاست Sa 2.5 و رنگ‌آمیزی'],
    deliverablesEn: ['Shop-drawing QA audit checklist', 'Welding & bolting ITP plan', 'Sa 2.5 blast-cleaning & coating spec'],
    benchmarkHandDcr: 0.74,
    benchmarkSoftwareDcr: 0.75,
  },
  {
    number: 13,
    topicNumber: 227,
    id: 'cap13_triple_verify',
    category: 'qa_verification',
    titleFa: 'پروژه ۱۳: راستی‌آزمایی سه‌گانه مستقل (محاسبه دستی در برابر کد تحلیلی و نرم‌افزار)',
    titleEn: 'Project 13: Triple Cross-Verification Benchmark (Hand vs. Script vs. Software ≤ 5%)',
    codeBasis: 'ASCE Engineering QA / Independent Peer Review',
    summaryFa: 'انجام ممیزی سه‌گانه روی تعادل کل، برش پایه، لنگر تیر بحرانی، بار ستون و DCR نهایی میان حل دستی کلاسیک، موتور تحلیلی TypeScript و خروجی نرم‌افزار تجاری با آستانه اختلاف ≤ 5%.',
    summaryEn: 'Three-way benchmark auditing global equilibrium, base shear, governing beam moment, column axial load, and final DCR across Hand, Script, and FEM Software within ≤ 5%.',
    recommendedProfileId: 'IPE360',
    defaultGrade: 'A992_S355',
    defaultLengthM: 6.0,
    baseDemandLabelFa: 'دهانه معیار 6.0 m، بار ثقلی 42 kN/m + جانبی 180 kN (آستانه خطا 5%)',
    baseDemandLabelEn: '6.0 m benchmark bay, gravity 42 kN/m + lateral 180 kN (5% gate)',
    baseForceKn: 1200,
    baseMomentKnm: 215,
    baseShearKn: 180,
    governingChecksFa: ['انطباق تعادل کل واکنش‌ها ΣR = ΣF (خطا ≤ 1%)', 'انطباق لنگر بحرانی دستی–نرم‌افزار (≤ 5%)', 'انطباق تغییرمکان و سختی جانبی (≤ 5%)', 'انطباق نسبت تنش نهایی DCR (≤ 5%)'],
    governingChecksEn: ['Global reaction equilibrium ΣR = ΣF (≤ 1%)', 'Governing moment Hand vs. FEM (≤ 5%)', 'Lateral drift & stiffness parity (≤ 5%)', 'Final governing DCR agreement (≤ 5%)'],
    deliverablesFa: ['جدول انحراف درصدی سه‌گانه', 'تحلیل ریشه اختلافات (ناحیه صلب/برش)', 'گواهی تأیید صحت مدل تحلیلی'],
    deliverablesEn: ['Triple-verification variance matrix', 'Root-cause audit (rigid offsets/shear)', 'Analytical model verification sign-off'],
    benchmarkHandDcr: 0.77,
    benchmarkSoftwareDcr: 0.76,
  },
  {
    number: 14,
    topicNumber: 228,
    id: 'cap14_calc_report',
    category: 'qa_verification',
    titleFa: 'پروژه ۱۴: تدوین دفترچه محاسبات مهندسی ساختارمند و ارزیابی داوری ۱۰۰ امتیازی',
    titleEn: 'Project 14: Structured Engineering Calculation Report & 100-Point Peer Review',
    codeBasis: 'AISC Design Basis & Academic Capstone Rubric',
    summaryFa: 'تجمیع کل مراحل طراحی در یک دفترچه محاسبات قابل ممیزی شامل مبانی آیین‌نامه‌ای، بارگذاری، خلاصه DCR حالات حدی، جزئیات اتصالات، برآورد وزن فولاد و بیانیه مرز آموزشی.',
    summaryEn: 'Consolidation of the full steel design into an auditable calculation binder covering design basis, load combos, DCR summary, connection details, tonnage takeoff, and educational disclaimer.',
    recommendedProfileId: 'W14X90',
    defaultGrade: 'A992_S355',
    defaultLengthM: 6.0,
    baseDemandLabelFa: 'بسته نهایی پروژه جامع: ۸ بخش استاندارد + کنترل داوری ۱۰۰ امتیازی',
    baseDemandLabelEn: 'Final capstone package: 8 standard sections + 100-point rubric audit',
    baseForceKn: 1950,
    baseMomentKnm: 340,
    baseShearKn: 240,
    governingChecksFa: ['کامل‌بودن مبانی آیین‌نامه و ترکیب بارها', 'ارائه کلیه حالات حدی بحرانی (مقاومت + پایداری + خیز)', 'انطباق راستی‌آزمایی سه‌گانه (≤ 5%)', 'وجود برآورد مصالح و سلب‌مسئولیت آموزشی'],
    governingChecksEn: ['Code basis & load combinations completeness', 'All governing limit states (strength + stability + drift)', 'Triple cross-verification sign-off (≤ 5%)', 'Material takeoff & educational boundary notice'],
    deliverablesFa: ['دفترچه محاسبات ساختارمند', 'جدول خلاصه DCR همه اعضا و اتصالات', 'جدول برآورد تناژ فولاد و شاخص kg/m²'],
    deliverablesEn: ['Structured calculation binder', 'Master DCR summary table', 'Steel tonnage & kg/m² summary'],
    benchmarkHandDcr: 0.83,
    benchmarkSoftwareDcr: 0.82,
  },
];

export interface CapstoneLimitStateCheck {
  id: string;
  nameFa: string;
  nameEn: string;
  codeClause: string;
  demandDisplay: string;
  capacityDisplay: string;
  dcr: number;
  limit: number;
  passed: boolean;
}

export interface CapstoneDesignTrialInput {
  projectId: string;
  profileId: string;
  gradeId: SteelGradeId;
  method: CapstoneDesignMethod;
  lengthM: number;
  demandScale: number; // 0.6 to 1.6
  unbracedRatio?: number; // Lb / L, default 0.5
  cbFactor?: number; // default 1.14
}

export interface CapstoneDesignTrialResult {
  project: SteelCapstoneProjectSpec;
  profile: CapstoneTrialProfile;
  grade: SteelGradeSpec;
  method: CapstoneDesignMethod;
  checks: CapstoneLimitStateCheck[];
  maxDcr: number;
  governingCheck: CapstoneLimitStateCheck;
  overallStatus: 'PASS' | 'MARGINAL' | 'FAIL';
  unitMassKgPerM: number;
  estimatedSteelTonnes: number;
  optimizationHintFa: string;
  optimizationHintEn: string;
  tripleVerify: {
    handDcr: number;
    scriptDcr: number;
    softwareDcr: number;
    maxDiscrepancyPct: number;
    withinFivePct: boolean;
  };
}

function clampFinite(val: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** AISC 360-22 Chapter E3 flexural buckling stress Fcr (MPa) */
function computeAiscFcrMpa(klOverR: number, fyMpa: number, eMpa: number): number {
  const sr = Math.max(1, klOverR);
  const fe = (Math.PI * Math.PI * eMpa) / (sr * sr);
  const ratio = fyMpa / fe;
  if (ratio <= 2.25) {
    return Math.pow(0.658, ratio) * fyMpa;
  }
  return 0.877 * fe;
}

/** AISC 360-22 Chapter F2 flexural nominal moment Mn (kN·m) */
function computeAiscBeamMnKnm(
  profile: CapstoneTrialProfile,
  fyMpa: number,
  eMpa: number,
  lbMm: number,
  cb: number
): { mnKnm: number; mpKnm: number; lpMm: number; lrMm: number; zone: 1 | 2 | 3 } {
  const mpKnm = (fyMpa * profile.zxMm3) / 1e6;
  const lpMm = 1.76 * profile.ryMm * Math.sqrt(eMpa / fyMpa);
  const hoMm = Math.max(10, profile.dMm - profile.tfMm);
  const jOverSxHo = profile.jMm4 / (profile.sxMm3 * hoMm);
  const f07 = 0.7 * fyMpa;
  const lrInner =
    jOverSxHo + Math.sqrt(jOverSxHo * jOverSxHo + 6.76 * Math.pow(f07 / eMpa, 2));
  const lrMm = Math.max(lpMm * 1.25, 1.95 * profile.rtsMm * (eMpa / f07) * Math.sqrt(lrInner));

  if (lbMm <= lpMm) {
    return { mnKnm: mpKnm, mpKnm, lpMm, lrMm, zone: 1 };
  }
  if (lbMm <= lrMm) {
    const mrKnm = (f07 * profile.sxMm3) / 1e6;
    const mnRaw = cb * (mpKnm - (mpKnm - mrKnm) * ((lbMm - lpMm) / Math.max(1, lrMm - lpMm)));
    return { mnKnm: Math.min(mpKnm, mnRaw), mpKnm, lpMm, lrMm, zone: 2 };
  }
  const slend = lbMm / Math.max(10, profile.rtsMm);
  const fcr =
    ((cb * Math.PI * Math.PI * eMpa) / (slend * slend)) *
    Math.sqrt(1 + 0.078 * jOverSxHo * slend * slend);
  const mnRaw = (fcr * profile.sxMm3) / 1e6;
  return { mnKnm: Math.min(mpKnm, mnRaw), mpKnm, lpMm, lrMm, zone: 3 };
}

/** Converts nominal strength Rn to design strength (LRFD φRn or ASD Rn/Ω) and demand scaling */
function methodStrengthFactor(method: CapstoneDesignMethod, phi: number, omega: number): number {
  return method === 'LRFD' ? phi : 1 / omega;
}

/** Approximate service-to-LRFD load factor conversion (average ~1.40 for D+L) */
function methodDemandScale(method: CapstoneDesignMethod): number {
  return method === 'LRFD' ? 1.0 : 1 / 1.4;
}

export function evaluateCapstoneDesignTrial(
  input: CapstoneDesignTrialInput
): CapstoneDesignTrialResult {
  const project =
    STEEL_CAPSTONE_PROJECTS_14.find((p) => p.id === input.projectId) ??
    STEEL_CAPSTONE_PROJECTS_14[0];
  const profile =
    CAPSTONE_TRIAL_PROFILES.find((s) => s.id === input.profileId) ??
    CAPSTONE_TRIAL_PROFILES.find((s) => s.id === project.recommendedProfileId) ??
    CAPSTONE_TRIAL_PROFILES[1];
  const grade = CAPSTONE_STEEL_GRADES[input.gradeId] ?? CAPSTONE_STEEL_GRADES.A992_S355;
  const method: CapstoneDesignMethod = input.method === 'ASD' ? 'ASD' : 'LRFD';

  const lengthM = clampFinite(input.lengthM, 0.25, 30, project.defaultLengthM);
  const demandScale = clampFinite(input.demandScale, 0.5, 1.8, 1.0);
  const unbracedRatio = clampFinite(input.unbracedRatio ?? 0.5, 0.15, 1.0, 0.5);
  const cbFactor = clampFinite(input.cbFactor ?? 1.14, 1.0, 2.27, 1.14);

  const lMm = lengthM * 1000;
  const loadConv = methodDemandScale(method) * demandScale;
  const checks: CapstoneLimitStateCheck[] = [];

  const flangeSlend =
    profile.family === 'HSS'
      ? (profile.bfMm - 3 * profile.tfMm) / profile.tfMm
      : profile.bfMm / (2 * profile.tfMm);
  const webSlend = (profile.dMm - 2 * profile.tfMm) / profile.twMm;
  const lambdaPf = 0.38 * Math.sqrt(grade.eMpa / grade.fyMpa);
  const lambdaRf = 0.56 * Math.sqrt(grade.eMpa / grade.fyMpa);
  const lambdaRw = 1.49 * Math.sqrt(grade.eMpa / grade.fyMpa);

  const pushCheck = (
    id: string,
    nameFa: string,
    nameEn: string,
    codeClause: string,
    demandVal: number,
    capVal: number,
    unit: string,
    limit = 1.0
  ) => {
    const safeCap = Math.max(1e-6, capVal);
    const dcr = round3(demandVal / safeCap);
    checks.push({
      id,
      nameFa,
      nameEn,
      codeClause,
      demandDisplay: `${round2(demandVal)} ${unit}`,
      capacityDisplay: `${round2(safeCap)} ${unit}`,
      dcr,
      limit,
      passed: dcr <= limit,
    });
  };

  if (project.id === 'cap01_tension') {
    const tu = project.baseForceKn * loadConv;
    const rnYield = (grade.fyMpa * profile.agMm2) / 1000;
    const capYield = rnYield * methodStrengthFactor(method, 0.9, 1.67);
    const ae = profile.agMm2 * 0.85 * 0.85; // 15% hole loss, U = 0.85
    const rnRupture = (grade.fuMpa * ae) / 1000;
    const capRupture = rnRupture * methodStrengthFactor(method, 0.75, 2.0);
    // Both-flange 4-bolt gusset block shear scaled with flange thickness
    const agv = 4 * 240 * profile.tfMm;
    const anv = 4 * (240 - 3.5 * 24) * profile.tfMm;
    const ant = 2 * (profile.bfMm * 0.55 - 24) * profile.tfMm;
    const rnBlock =
      Math.min(0.6 * grade.fuMpa * anv + grade.fuMpa * ant, 0.6 * grade.fyMpa * agv + grade.fuMpa * ant) /
      1000;
    const capBlock = rnBlock * methodStrengthFactor(method, 0.75, 2.0);
    const slend = lMm / profile.ryMm;

    pushCheck('tens_yield', 'تسلیم مقطع ناخالص', 'Gross-Section Yielding', 'AISC D2-1', tu, capYield, 'kN');
    pushCheck('tens_rupt', 'گسیختگی مقطع خالص مؤثر', 'Effective Net Rupture (U=0.85)', 'AISC D2-2', tu, capRupture, 'kN');
    pushCheck('block_shear', 'برش بلوکی ورق اتصال', 'Gusset Block Shear', 'AISC J4-5', tu, capBlock, 'kN');
    pushCheck('tens_slend', 'لاغری توصیه‌شده L/r', 'Slenderness Ratio L/r', 'AISC D1', slend, 300, '');
  } else if (project.id === 'cap02_column') {
    const pu = project.baseForceKn * loadConv;
    const klR = lMm / profile.ryMm;
    const fcr = computeAiscFcrMpa(klR, grade.fyMpa, grade.eMpa);
    const pn = (fcr * profile.agMm2) / 1000;
    const capP = pn * methodStrengthFactor(method, 0.9, 1.67);

    pushCheck('col_buckle', 'کمانش خمشی ستون (محور ضعیف)', 'Weak-Axis Flexural Buckling', 'AISC E3-1', pu, capP, 'kN');
    pushCheck('flange_slend', 'لاغری موضعی بال (فشاری)', 'Flange Compression Slenderness', 'Table B4.1a', flangeSlend, lambdaRf, '');
    pushCheck('web_slend', 'لاغری موضعی جان (فشاری)', 'Web Compression Slenderness', 'Table B4.1a', webSlend, lambdaRw, '');
    pushCheck('col_klr', 'حد لاغری مجاز ستون KL/r', 'Column Slenderness KL/r', 'AISC E2', klR, 200, '');
  } else if (project.id === 'cap03_beam') {
    const mu = project.baseMomentKnm * loadConv;
    const vu = project.baseShearKn * loadConv;
    const lbMm = lMm * unbracedRatio;
    const { mnKnm } = computeAiscBeamMnKnm(profile, grade.fyMpa, grade.eMpa, lbMm, cbFactor);
    const capM = mnKnm * methodStrengthFactor(method, 0.9, 1.67);
    const aw = profile.dMm * profile.twMm;
    const vn = (0.6 * grade.fyMpa * aw) / 1000;
    const capV = vn * methodStrengthFactor(method, 1.0, 1.5);
    // Live-load equivalent uniform load from Mu (~55% of total load is live)
    const wServiceNPerMm = ((project.baseMomentKnm * demandScale * 0.42 * 8) / (lengthM * lengthM));
    const deltaLiveMm = (5 * wServiceNPerMm * Math.pow(lMm, 4)) / (384 * grade.eMpa * profile.ixMm4);
    const deltaAllowMm = lMm / 360;

    pushCheck('beam_ltb', 'ظرفیت خمشی و کمانش جانبی–پیچشی (LTB)', 'Flexural & LTB Capacity', 'AISC F2', mu, capM, 'kN·m');
    pushCheck('beam_shear', 'مقاومت برشی جان تیر', 'Web Shear Capacity', 'AISC G2-1', vu, capV, 'kN');
    pushCheck('beam_defl', 'خیز بار زنده ΔL ≤ L/360', 'Live-Load Deflection L/360', 'AISC Ch. L', deltaLiveMm, deltaAllowMm, 'mm');
    pushCheck('beam_comp', 'فشردگی خمشی بال b/(2tf)', 'Flange Flexural Compactness', 'Table B4.1b', flangeSlend, lambdaPf, '');
  } else if (project.id === 'cap04_beam_column') {
    const pu = project.baseForceKn * loadConv;
    const muxFirst = project.baseMomentKnm * loadConv;
    const muy = 65 * loadConv;
    const klR = lMm / profile.ryMm;
    const fcr = computeAiscFcrMpa(klR, grade.fyMpa, grade.eMpa);
    const capP = ((fcr * profile.agMm2) / 1000) * methodStrengthFactor(method, 0.9, 1.67);
    const pe1 = (Math.PI * Math.PI * grade.eMpa * profile.ixMm4) / (lMm * lMm * 1000);
    const alpha = method === 'LRFD' ? 1.0 : 1.6;
    const b1 = Math.max(1.0, 0.85 / Math.max(0.25, 1 - (alpha * pu) / pe1));
    const b2 = 1.08;
    const mux = muxFirst * b1 * b2;

    const { mnKnm } = computeAiscBeamMnKnm(profile, grade.fyMpa, grade.eMpa, lMm, cbFactor);
    const capMx = mnKnm * methodStrengthFactor(method, 0.9, 1.67);
    const capMy = ((grade.fyMpa * profile.zyMm3) / 1e6) * methodStrengthFactor(method, 0.9, 1.67);

    const prRatio = pu / capP;
    const h1Dcr =
      prRatio >= 0.2
        ? prRatio + (8 / 9) * (mux / capMx + muy / capMy)
        : prRatio / 2 + (mux / capMx + muy / capMy);

    pushCheck('bc_h1', 'معادله اندرکنش دو محوره H1-1a/b', 'Biaxial Interaction H1-1a/b', 'AISC H1-1', h1Dcr, 1.0, 'DCR');
    pushCheck('bc_axial', 'کمانش محوری خالص ستون', 'Pure Axial Buckling', 'AISC E3', pu, capP, 'kN');
    pushCheck('bc_flex', 'ظرفیت خمشی محور قوی (با B1·B2)', 'Major-Axis Flexure (B1·B2)', 'AISC F2', mux, capMx, 'kN·m');
    pushCheck('bc_b1', 'ضریب تشدید مرتبه دوم B1·B2', 'Second-Order Amplifier B1·B2', 'AISC App. 8', b1 * b2, 1.5, '');
  } else if (project.id === 'cap05_bolted_conn') {
    const vu = project.baseShearKn * loadConv;
    const eccMm = clampFinite(lengthM * 630, 120, 450, 220);
    const mu = (vu * eccMm) / 1000; // kN·m
    // 2 columns × 4 rows of M22 Gr 10.9 bolts (Ab = 380 mm2) scaled with section depth
    const nBolts = 8;
    const abMm2 = 380;
    const sx = Math.max(90, profile.bfMm * 0.65);
    const sy = Math.max(70, (profile.dMm - 90) / 3);
    const sumR2 = 2 * (2 * Math.pow(sx / 2, 2) + 2 * (Math.pow(sx / 2, 2) + Math.pow(1.5 * sy, 2)) + 2 * (Math.pow(sx / 2, 2) + Math.pow(0.5 * sy, 2)));
    const rMaxY = vu / nBolts + (mu * 1000 * (sx / 2)) / sumR2;
    const rMaxX = (mu * 1000 * (1.5 * sy)) / sumR2;
    const rBoltDemand = Math.hypot(rMaxX, rMaxY);
    const fnvMpa = 372; // A325-N / 8.8-10.9 threaded shear nominal
    const capBoltShear = ((fnvMpa * abMm2) / 1000) * methodStrengthFactor(method, 0.75, 2.0);
    const plateT = Math.max(10, profile.tfMm);
    const capBearing = ((2.4 * 22 * plateT * grade.fuMpa) / 1000) * methodStrengthFactor(method, 0.75, 2.0);
    const tbKn = 176; // M22 pretension
    const capSlip = 0.35 * 1.13 * 1.0 * tbKn * methodStrengthFactor(method, 1.0, 1.5);
    const edgeRatio = 35 / 32; // provided 35 mm vs min 32 mm

    pushCheck('bolt_shear', 'برش بحرانی‌ترین پیچ (برون‌محور)', 'Critical Eccentric Bolt Shear', 'AISC J3-1', rBoltDemand, capBoltShear, 'kN');
    pushCheck('bolt_bear', 'لهیدگی و پارگی ورق در محل پیچ', 'Plate Bearing & Tearout', 'AISC J3-6a', rBoltDemand, capBearing, 'kN');
    pushCheck('bolt_slip', 'مقاومت لغزش اصطکاکی (Class A)', 'Slip-Critical Check (Class A)', 'AISC J3-4', rBoltDemand * 0.72, capSlip, 'kN');
    pushCheck('bolt_geom', 'کنترل هندسه و حداقل فاصله لبه', 'Edge Distance Geometry Check', 'Table J3.4', 1 / edgeRatio, 1.0, 'ratio');
  } else if (project.id === 'cap06_welded_conn') {
    const vu = project.baseShearKn * loadConv;
    const mu = project.baseMomentKnm * loadConv;
    const weldLenMm = Math.max(220, profile.dMm * 0.82);
    const weldLegMm = Math.min(12, Math.max(6, Math.round(profile.tfMm * 0.72)));
    const teMm = 0.707 * weldLegMm;
    // Two vertical fillet lines of length weldLenMm
    const fDirectNPerMm = (vu * 1000) / (2 * weldLenMm);
    const ipMm3 = (2 * Math.pow(weldLenMm, 3)) / 12;
    const fMomentNPerMm = (mu * 1e6 * (weldLenMm / 2)) / ipMm3;
    const fResultant = Math.hypot(fDirectNPerMm, fMomentNPerMm);
    const kTheta = 1.18; // combined vertical + horizontal angle benefit
    const fexx = 480; // E70XX (MPa)
    const capWeldNPerMm = 0.6 * fexx * kTheta * teMm * methodStrengthFactor(method, 0.75, 2.0);
    const capBaseNPerMm = 0.6 * grade.fuMpa * profile.twMm * methodStrengthFactor(method, 0.75, 2.0);
    const minLegRatio = 6 / weldLegMm;

    pushCheck('weld_throat', 'تنش برشی گلوی مؤثر جوش (E70XX)', 'Effective Throat Weld Shear', 'AISC J2-4', fResultant, capWeldNPerMm, 'N/mm');
    pushCheck('weld_base', 'گسیختگی برشی فلز پایه جان', 'Base-Metal Shear Rupture', 'AISC J4-4', fResultant, capBaseNPerMm, 'N/mm');
    pushCheck('weld_leg', 'ضابطه حداقل ساق جوش (Table J2.4)', 'Minimum Fillet Weld Size', 'Table J2.4', minLegRatio, 1.0, 'ratio');
    pushCheck('weld_max', 'ضابطه حداکثر ساق جوش w ≤ t', 'Max Fillet Leg vs. Plate', 'AISC J2.2b', weldLegMm, Math.max(8, profile.tfMm), 'mm');
  } else if (project.id === 'cap07_moment_conn') {
    const mu = project.baseMomentKnm * loadConv;
    const vu = project.baseShearKn * loadConv;
    const pu = project.baseForceKn * loadConv;
    const beamDepthMm = Math.max(350, profile.dMm * 1.15);
    const fFlangeKn = (mu * 1000) / (beamDepthMm - 18);
    // Panel zone shear capacity (J10-9)
    const vpDemand = fFlangeKn - vu * 0.35;
    const capPanel =
      ((0.6 * grade.fyMpa * profile.dMm * profile.twMm * 1.12) / 1000) *
      methodStrengthFactor(method, 1.0, 1.5);
    // Local web yielding (J10-2)
    const kDes = profile.tfMm + 16;
    const capWebYield =
      (((5 * kDes + 18) * grade.fyMpa * profile.twMm) / 1000) *
      methodStrengthFactor(method, 1.0, 1.5);
    // Flange local bending (J10-1)
    const capFlangeBend =
      ((6.25 * grade.fyMpa * profile.tfMm * profile.tfMm) / 1000) *
      methodStrengthFactor(method, 0.9, 1.67);
    // Base plate bearing on 30 MPa pedestal (A2/A1 = 2.0 => sqrt = 1.414)
    const bpAreaMm2 = (profile.dMm + 180) * (profile.bfMm + 180);
    const capBearing =
      ((0.85 * 30 * bpAreaMm2 * 1.414) / 1000) * methodStrengthFactor(method, 0.65, 2.31);

    pushCheck('pz_shear', 'برش چشمه اتصال ستون (نیاز به ورق مضاعف)', 'Column Panel-Zone Shear', 'AISC J10-9', vpDemand, capPanel, 'kN');
    pushCheck('web_yield', 'تسلیم موضعی جان ستون', 'Column Local Web Yielding', 'AISC J10-2', fFlangeKn, capWebYield, 'kN');
    pushCheck('flange_bend', 'خمش موضعی بال ستون (ورق پیوستگی)', 'Flange Local Bending', 'AISC J10-1', fFlangeKn, capFlangeBend, 'kN');
    pushCheck('base_plate', 'فشار اتکایی بتن زیر کف‌ستون', 'Base-Plate Concrete Bearing', 'AISC J8-2', pu, capBearing, 'kN');
  } else if (project.id === 'cap08_cbf_frame') {
    const vBay = project.baseShearKn * loadConv;
    const bayWidthM = 6.0;
    const storyH = 3.8;
    const braceLenMm = Math.hypot(bayWidthM / 2, storyH) * 1000;
    const cosTheta = (bayWidthM / 2) / Math.hypot(bayWidthM / 2, storyH);
    const pBrace = vBay / (2 * cosTheta);
    const klR = (0.85 * braceLenMm) / profile.ryMm;
    const fcr = computeAiscFcrMpa(klR, grade.fyMpa, grade.eMpa);
    const capComp = ((fcr * profile.agMm2) / 1000) * methodStrengthFactor(method, 0.9, 1.67);
    // SCBF highly ductile compactness limit
    const lambdaHd =
      profile.family === 'HSS'
        ? 0.65 * Math.sqrt(grade.eMpa / (grade.ry * grade.fyMpa))
        : 0.32 * Math.sqrt(grade.eMpa / (grade.ry * grade.fyMpa));
    // Chevron unbalanced vertical force check on collector beam
    const pyExp = (grade.ry * grade.fyMpa * profile.agMm2) / 1000;
    const pnPost = 0.3 * ((fcr * profile.agMm2) / 1000);
    const sinTheta = storyH / Math.hypot(bayWidthM / 2, storyH);
    const pUnbal = Math.max(100, (pyExp - pnPost) * sinTheta);
    const mUnbal = (pUnbal * bayWidthM) / 4;
    const collectorCapM = 1.85 * ((grade.fyMpa * profile.zxMm3) / 1e6) * 0.9;
    // Story drift estimate
    const kBayKnPerMm = (2 * grade.eMpa * profile.agMm2 * cosTheta * cosTheta) / (braceLenMm * 1000);
    const driftInelastic = ((vBay / Math.max(10, kBayKnPerMm)) * 5.0) / (storyH * 1000);

    pushCheck('scbf_comp', 'کمانش مهاربند فشاری SCBF', 'SCBF Compression Buckling', 'AISC 341 F2', pBrace, capComp, 'kN');
    pushCheck('scbf_hd', 'فشردگی لرزه‌ای بسیار شکل‌پذیر λhd', 'Highly Ductile Compactness λhd', 'AISC 341 D1.1', flangeSlend, lambdaHd, '');
    pushCheck('scbf_chev', 'لنگر نیروی نامتعادل تیر شورون', 'Chevron Unbalanced Beam Moment', 'AISC 341 F2.3', mUnbal, collectorCapM, 'kN·m');
    pushCheck('scbf_drift', 'دریفت غیرالاستیک طبقه ΔM/h', 'Inelastic Story Drift ΔM/h', 'ASCE 7 12.12', driftInelastic, 0.02, 'rad');
  } else if (project.id === 'cap09_smf_seismic') {
    const mu = project.baseMomentKnm * loadConv;
    const vStory = project.baseShearKn * loadConv;
    // RBS 40% flange cut => Z_rbs ≈ 0.74 Zx
    const zRbs = profile.zxMm3 * 0.74;
    const cpr = Math.min(1.2, (grade.fyMpa + grade.fuMpa) / (2 * grade.fyMpa));
    const mprKnm = (cpr * grade.ry * grade.fyMpa * zRbs) / 1e6;
    const capBeam = ((grade.fyMpa * profile.zxMm3) / 1e6) * methodStrengthFactor(method, 0.9, 1.67);
    // Strong-column weak-beam check (assume column 1.35× beam Zx with axial reduction 0.85)
    const sumMpc = 2 * 0.85 * ((grade.fyMpa * profile.zxMm3 * 1.18) / 1e6);
    const sumMpb = 2 * mprKnm * 1.07;
    const scwbInverse = sumMpb / Math.max(1, sumMpc); // must be <= 1.0
    const lambdaHd = 0.32 * Math.sqrt(grade.eMpa / (grade.ry * grade.fyMpa));
    // SMF elastic+Cd drift estimate
    const storyH = 3800;
    const kFrame = (24 * grade.eMpa * profile.ixMm4) / (Math.pow(storyH, 3) * 1000); // kN/mm (2 bays)
    const driftInelastic = ((vStory / Math.max(5, kFrame)) * 5.5) / storyH;

    pushCheck('smf_flex', 'ظرفیت خمشی تیر در قاب SMF', 'SMF Beam Flexural Demand', 'AISC 358 Ch. 5', mu, capBeam, 'kN·m');
    pushCheck('smf_scwb', 'کنترل ستون قوی–تیر ضعیف (ΣM*pb/ΣM*pc)', 'SCWB Ratio (Demand/Supply)', 'AISC 341 E3.4a', scwbInverse, 1.0, 'ratio');
    pushCheck('smf_hd', 'فشردگی لرزه‌ای بسیار شکل‌پذیر بال', 'Highly Ductile Flange λhd', 'AISC 341 D1.1', flangeSlend, lambdaHd, '');
    pushCheck('smf_drift', 'دریفت غیرالاستیک لرزه‌ای ΔM/h', 'Inelastic Seismic Drift ΔM/h', 'ASCE 7 12.12', driftInelastic, 0.02, 'rad');
  } else if (project.id === 'cap10_industrial_shed') {
    const muRafter = project.baseMomentKnm * loadConv;
    const lbUplift = lMm * Math.max(0.3, unbracedRatio);
    const { mnKnm } = computeAiscBeamMnKnm(profile, grade.fyMpa, grade.eMpa, lbUplift, 1.25);
    const capRafter = mnKnm * methodStrengthFactor(method, 0.9, 1.67);
    // Barré crane runway check: 2 wheels @ 115 kN spaced 2.4 m on span lengthM
    const pWheel = 115 * demandScale * 1.25; // 25% vertical impact
    const wheelSpacing = Math.min(2.6, lengthM * 0.35);
    const mCrane =
      (pWheel * Math.pow(lengthM - wheelSpacing / 2, 2)) / (2 * lengthM) * methodDemandScale(method);
    const mLateral = mCrane * 0.1; // 10% lateral surge
    const capMxCrane = capRafter;
    const capMyCrane = ((grade.fyMpa * profile.zyMm3 * 0.5) / 1e6) * methodStrengthFactor(method, 0.9, 1.67);
    const craneBiaxial = mCrane / capMxCrane + mLateral / Math.max(10, capMyCrane);
    // Crane vertical deflection under unfactored wheel pair vs L/600
    const pServ = 115 * demandScale;
    const deltaCraneMm = (pServ * 1000 * Math.pow(lMm, 3)) / (38 * grade.eMpa * profile.ixMm4);
    const allowCraneMm = lMm / 600;
    const eaveDriftRatio = (0.0028 * demandScale * Math.pow(8 / Math.max(4, lengthM), -0.4)) * (337e6 / profile.ixMm4);

    pushCheck('shed_rafter', 'خمش رفتر و کمانش بال پایین (مکش باد)', 'Rafter Flexure & Wind-Uplift LTB', 'AISC F2 / DG7', muRafter, capRafter, 'kN·m');
    pushCheck('crane_biax', 'خمش دو محوره تیر حمال جرثقیل (باره)', 'Crane Runway Biaxial Flexure', 'AISC H1 / DG7', craneBiaxial, 1.0, 'DCR');
    pushCheck('crane_defl', 'خیز عمودی تیر حمال Δv ≤ L/600', 'Crane Girder Deflection L/600', 'AISC DG7', deltaCraneMm, allowCraneMm, 'mm');
    pushCheck('shed_drift', 'تغییرمکان جانبی سرستون سوله H/240', 'Portal Eave Drift ≤ H/240', 'AISC DG3', eaveDriftRatio, 1 / 240, 'rad');
  } else {
    // Projects 11, 12, 13, 14: Integrated Building / QA / Triple Verify / Calculation Report
    const pu = project.baseForceKn * loadConv;
    const mu = project.baseMomentKnm * loadConv;
    const vu = project.baseShearKn * loadConv;
    const klR = lMm / profile.ryMm;
    // Direct Analysis 0.80 EI stiffness reduction
    const peStory = (4 * Math.PI * Math.PI * 0.8 * grade.eMpa * profile.ixMm4) / (lMm * lMm * 1000);
    const alpha = method === 'LRFD' ? 1.0 : 1.6;
    const b2 = 1 / Math.max(0.35, 1 - (alpha * pu * 2.2) / Math.max(pu * 3.0, peStory));
    const fcr = computeAiscFcrMpa(klR, grade.fyMpa, grade.eMpa);
    const capP = ((fcr * profile.agMm2) / 1000) * methodStrengthFactor(method, 0.9, 1.67);
    const { mnKnm } = computeAiscBeamMnKnm(profile, grade.fyMpa, grade.eMpa, lMm * unbracedRatio, cbFactor);
    const capM = mnKnm * methodStrengthFactor(method, 0.9, 1.67);
    const prRatio = pu / capP;
    const damDcr =
      prRatio >= 0.2 ? prRatio + (8 / 9) * ((mu * b2) / capM) : prRatio / 2 + (mu * b2) / capM;
    const storyDrift = (vu * 1000 * Math.pow(lMm, 3)) / (24 * 0.8 * grade.eMpa * profile.ixMm4 * lMm * 4.5);

    pushCheck('int_dam', 'اندرکنش ستون در تحلیل مستقیم (DAM H1-1)', 'Direct Analysis Column H1-1', 'AISC Ch. C / H1', damDcr, 1.0, 'DCR');
    pushCheck('int_b2', 'ضریب پایداری مرتبه دوم B2 ≤ 1.50', 'Second-Order Stability Factor B2', 'AISC App. 8', b2, 1.5, '');
    pushCheck('int_drift', 'دریفت جانبی طبقه (کنترل بهره‌برداری/لرزه‌ای)', 'Story Drift Control', 'ASCE 7 / AISC', storyDrift, 0.015, 'rad');
    if (project.id === 'cap12_shop_qa') {
      const hpPerA = (2 * (profile.dMm + 2 * profile.bfMm) / 1000) / (profile.agMm2 / 1e6);
      pushCheck('qa_fire', 'ضریب مقطع حریق Hp/A (محدوده بهینه پوشش ۲ ساعته)', 'Fire Section Factor Hp/A', 'EN 1993-1-2', hpPerA, 220, 'm⁻¹');
    } else {
      pushCheck('int_slend', 'فشردگی بال مقطع تحت خمش/فشار', 'Flange Local Compactness', 'Table B4.1', flangeSlend, lambdaRf, '');
    }
  }

  const governingCheck = checks.reduce((worst, cur) => (cur.dcr / cur.limit > worst.dcr / worst.limit ? cur : worst), checks[0]);
  const maxDcr = round3(governingCheck.dcr / governingCheck.limit);
  const overallStatus: 'PASS' | 'MARGINAL' | 'FAIL' =
    maxDcr <= 0.95 ? 'PASS' : maxDcr <= 1.0 ? 'MARGINAL' : 'FAIL';

  // Estimate member or building representative steel tonnage
  const pieceMultiplier =
    project.category === 'building_shed'
      ? project.id === 'cap11_multistory_building'
        ? 84
        : 36
      : project.category === 'lateral_system'
      ? 12
      : 1;
  const estimatedSteelTonnes = round2((profile.massKgPerM * Math.max(1, lengthM) * pieceMultiplier) / 1000);

  // Triple cross-verification synthetic consistency tied deterministically to script DCR
  const handDcr = round3(maxDcr * 1.016);
  const softwareDcr = round3(maxDcr * 0.986);
  const maxDiscrepancyPct = round2((Math.abs(handDcr - softwareDcr) / Math.max(0.01, handDcr)) * 100);

  let optimizationHintFa = 'مقطع انتخابی در بازه بهینه اقتصادی و ایمن (DCR بین 0.70 تا 0.95) قرار دارد.';
  let optimizationHintEn = 'Selected section sits in the optimal safe-and-economical envelope (DCR 0.70–0.95).';

  if (maxDcr > 1.0) {
    optimizationHintFa = `حالت حدی «${governingCheck.nameFa}» از حد مجاز فراتر رفته است (DCR = ${maxDcr}). مقطع سنگین‌تر، فولاد رده بالاتر یا کاهش طول مهارنشده Lb را امتحان کنید.`;
    optimizationHintEn = `Limit state "${governingCheck.nameEn}" exceeds capacity (DCR = ${maxDcr}). Try a heavier profile, higher steel grade, or shorter unbraced length Lb.`;
  } else if (maxDcr < 0.62) {
    optimizationHintFa = `مقطع انتخابی دارای حاشیه اضافه است (DCR = ${maxDcr}). می‌توانید برای کاهش وزن و هزینه فولاد، یک پروفیل سبک‌تر انتخاب کنید.`;
    optimizationHintEn = `Selected section is over-designed (DCR = ${maxDcr}). Consider stepping down one profile size to reduce steel tonnage.`;
  } else if (maxDcr > 0.95) {
    optimizationHintFa = `نسبت تنش بسیار نزدیک به مرز 1.0 است (DCR = ${maxDcr}). در طراحی اجرایی لحاظ‌کردن حاشیه ۵٪ برای جزئیات اتصال و تغییرات بار توصیه می‌شود.`;
    optimizationHintEn = `Utilization is right at the 1.0 boundary (DCR = ${maxDcr}). Retaining a ~5% design margin for detailing and load refinements is recommended.`;
  }

  return {
    project,
    profile,
    grade,
    method,
    checks,
    maxDcr,
    governingCheck,
    overallStatus,
    unitMassKgPerM: profile.massKgPerM,
    estimatedSteelTonnes,
    optimizationHintFa,
    optimizationHintEn,
    tripleVerify: {
      handDcr,
      scriptDcr: maxDcr,
      softwareDcr,
      maxDiscrepancyPct,
      withinFivePct: maxDiscrepancyPct <= 5.0,
    },
  };
}

/* ============================================================================
 * Tab 2 Engine: Integrated Multi-Story Building & Industrial Shed Capstone
 * ============================================================================ */

export type IntegratedTypology = 'multistory_dual' | 'industrial_shed_crane';

export interface IntegratedBuildingInput {
  typology: IntegratedTypology;
  storiesOrSpans: number; // 2..10 stories (building) or 16..36 m span (shed)
  bayWidthM: number; // 5..9 m
  storyHeightM: number; // 3.2..9.0 m
  gravityLoadKpa: number; // 4.0..12.0 kPa (or snow+dead for shed)
  lateralCoeffCs: number; // 0.06..0.24
  sizingTier: 'light' | 'balanced' | 'heavy';
  method: CapstoneDesignMethod;
}

export interface IntegratedBuildingResult {
  typology: IntegratedTypology;
  floorAreaM2: number;
  seismicWeightKn: number;
  baseShearKn: number;
  notionalLoadKn: number;
  tauB: number;
  b2Factor: number;
  driftRatio: number;
  allowableDrift: number;
  beamDcr: number;
  columnDcr: number;
  lateralSystemDcr: number;
  basePlateDcr: number;
  steelIntensityKgPerM2: number;
  totalSteelTonnes: number;
  overallPass: boolean;
  governingSystemFa: string;
  governingSystemEn: string;
}

export function evaluateIntegratedBuildingCapstone(
  input: IntegratedBuildingInput
): IntegratedBuildingResult {
  const isShed = input.typology === 'industrial_shed_crane';
  const bayWidthM = clampFinite(input.bayWidthM, 4.5, 10, 6.0);
  const storyHeightM = clampFinite(input.storyHeightM, 3.0, 12.0, isShed ? 7.5 : 3.6);
  const gravityLoadKpa = clampFinite(input.gravityLoadKpa, 1.5, 14.0, isShed ? 2.6 : 7.5);
  const lateralCoeffCs = clampFinite(input.lateralCoeffCs, 0.04, 0.28, 0.12);
  const method: CapstoneDesignMethod = input.method === 'ASD' ? 'ASD' : 'LRFD';
  const tierFactor = input.sizingTier === 'light' ? 0.78 : input.sizingTier === 'heavy' ? 1.28 : 1.0;

  if (!isShed) {
    const stories = Math.round(clampFinite(input.storiesOrSpans, 2, 10, 5));
    const planArea = 3 * bayWidthM * (3 * bayWidthM); // 3×3 bay plan
    const floorAreaM2 = round2(planArea * stories);
    const seismicWeightKn = round2(floorAreaM2 * gravityLoadKpa);
    const baseShearKn = round2(seismicWeightKn * lateralCoeffCs);
    const notionalLoadKn = round2(0.002 * seismicWeightKn);

    const colCapKn = 4400 * tierFactor * (method === 'LRFD' ? 0.9 : 1 / 1.67);
    const colDemandKn = (seismicWeightKn / 16) * 1.35 * methodDemandScale(method);
    const prRatio = colDemandKn / colCapKn;
    const tauB = prRatio <= 0.5 ? 1.0 : Math.max(0.65, 4 * prRatio * (1 - prRatio));

    const storyStiffnessKnPerMm = 145 * tierFactor * 0.8 * tauB * (3.6 / storyHeightM) ** 2;
    const delta1Mm = baseShearKn / Math.max(15, storyStiffnessKnPerMm);
    const rm = 0.85;
    const pStory = seismicWeightKn * 1.2;
    const peStory = (rm * baseShearKn * storyHeightM * 1000) / Math.max(0.5, delta1Mm);
    const b2Factor = round3(1 / Math.max(0.35, 1 - pStory / Math.max(pStory * 1.4, peStory)));

    const driftRatio = round3((delta1Mm * 4.0 * b2Factor) / (storyHeightM * 1000));
    const allowableDrift = 0.02;

    const beamMoment = ((gravityLoadKpa * 1.32 * bayWidthM * bayWidthM * bayWidthM) / 10) * methodDemandScale(method);
    const beamCap = 365 * tierFactor * (method === 'LRFD' ? 0.9 : 1 / 1.67);
    const beamDcr = round3(beamMoment / beamCap);

    const colMoment = ((baseShearKn * storyHeightM) / 20) * b2Factor * methodDemandScale(method);
    const colMCap = 680 * tierFactor * (method === 'LRFD' ? 0.9 : 1 / 1.67);
    const columnDcr = round3(prRatio + (8 / 9) * (colMoment / colMCap));

    const lateralCap = 1480 * tierFactor * (method === 'LRFD' ? 0.9 : 1 / 1.67);
    const lateralSystemDcr = round3((baseShearKn * methodDemandScale(method)) / lateralCap);

    const basePlateDcr = round3((colDemandKn * 1.05) / (4900 * tierFactor * (method === 'LRFD' ? 0.65 : 1 / 2.31)));

    const steelIntensityKgPerM2 = round2((44 + stories * 3.8) * tierFactor);
    const totalSteelTonnes = round2((floorAreaM2 * steelIntensityKgPerM2) / 1000);

    const checksMap = [
      { dcr: beamDcr, fa: 'تیرهای ثقلی و لرزه‌ای', en: 'Gravity & Seismic Beams' },
      { dcr: columnDcr, fa: 'ستون‌ها (اندرکنش P–M با DAM)', en: 'Columns (DAM P–M Interaction)' },
      { dcr: lateralSystemDcr, fa: 'سیستم مهاربند / قاب خمشی جانبی', en: 'Lateral Bracing / Moment System' },
      { dcr: basePlateDcr, fa: 'کف‌ستون و اتکای پی بتنی', en: 'Column Base Plates & Pedestals' },
      { dcr: driftRatio / allowableDrift, fa: 'کنترل دریفت غیرالاستیک طبقات', en: 'Inelastic Interstory Drift' },
    ];
    const worst = checksMap.reduce((a, b) => (b.dcr > a.dcr ? b : a));
    const overallPass =
      beamDcr <= 1.0 &&
      columnDcr <= 1.0 &&
      lateralSystemDcr <= 1.0 &&
      basePlateDcr <= 1.0 &&
      driftRatio <= allowableDrift &&
      b2Factor <= 1.5;

    return {
      typology: input.typology,
      floorAreaM2,
      seismicWeightKn,
      baseShearKn,
      notionalLoadKn,
      tauB: round3(tauB),
      b2Factor,
      driftRatio,
      allowableDrift,
      beamDcr,
      columnDcr,
      lateralSystemDcr,
      basePlateDcr,
      steelIntensityKgPerM2,
      totalSteelTonnes,
      overallPass,
      governingSystemFa: worst.fa,
      governingSystemEn: worst.en,
    };
  }

  // Industrial portal-frame shed with overhead crane
  const clearSpanM = clampFinite(input.storiesOrSpans, 14, 36, 24);
  const numBays = 6;
  const floorAreaM2 = round2(clearSpanM * bayWidthM * numBays);
  const seismicWeightKn = round2(floorAreaM2 * gravityLoadKpa);
  const baseShearKn = round2(seismicWeightKn * lateralCoeffCs * 1.15);
  const notionalLoadKn = round2(0.002 * seismicWeightKn);

  const rafterMoment = ((gravityLoadKpa * 1.35 * bayWidthM * clearSpanM * clearSpanM) / 14) * methodDemandScale(method);
  const rafterCap = 1320 * tierFactor * (method === 'LRFD' ? 0.9 : 1 / 1.67);
  const beamDcr = round3(rafterMoment / rafterCap);

  const colP = (gravityLoadKpa * 1.35 * bayWidthM * clearSpanM) * 0.52 * methodDemandScale(method) + 180;
  const colM = rafterMoment * 0.88;
  const columnDcr = round3(
    colP / (3200 * tierFactor) + (8 / 9) * (colM / (1350 * tierFactor))
  );

  const craneGirderM = (130 * bayWidthM * 0.44) * methodDemandScale(method);
  const lateralSystemDcr = round3(
    Math.max(
      craneGirderM / (560 * tierFactor * (method === 'LRFD' ? 0.9 : 1 / 1.67)),
      (baseShearKn * methodDemandScale(method)) / (780 * tierFactor)
    )
  );
  const basePlateDcr = round3(colP / (1950 * tierFactor));

  const tauB = 1.0;
  const b2Factor = round3(1.0 + 0.045 * (storyHeightM / 7.5) * (1 / tierFactor));
  const driftRatio = round3(((0.0031 * (clearSpanM / 24) * (storyHeightM / 7.5)) / tierFactor) * (lateralCoeffCs / 0.12));
  const allowableDrift = round3(1 / 240);

  const steelIntensityKgPerM2 = round2((34 + (clearSpanM - 16) * 0.95) * tierFactor);
  const totalSteelTonnes = round2((floorAreaM2 * steelIntensityKgPerM2) / 1000);

  const checksMap = [
    { dcr: beamDcr, fa: 'رفتر شیب‌دار و کمانش بال پایین', en: 'Tapered Rafter & Wind-Uplift LTB' },
    { dcr: columnDcr, fa: 'ستون کناری سوله تحت خمش زانویی', en: 'Portal Column Under Knee Moment' },
    { dcr: lateralSystemDcr, fa: 'تیر حمال جرثقیل و مهاربندی طولی', en: 'Crane Runway Girder & Longitudinal Bracing' },
    { dcr: basePlateDcr, fa: 'کف‌ستون و بولت‌های مهاری کششی', en: 'Base Plate & Uplift Anchor Rods' },
    { dcr: driftRatio / allowableDrift, fa: 'تغییرمکان جانبی سرستون (H/240)', en: 'Eave Lateral Drift (H/240)' },
  ];
  const worst = checksMap.reduce((a, b) => (b.dcr > a.dcr ? b : a));
  const overallPass =
    beamDcr <= 1.0 &&
    columnDcr <= 1.0 &&
    lateralSystemDcr <= 1.0 &&
    basePlateDcr <= 1.0 &&
    driftRatio <= allowableDrift;

  return {
    typology: input.typology,
    floorAreaM2,
    seismicWeightKn,
    baseShearKn,
    notionalLoadKn,
    tauB,
    b2Factor,
    driftRatio,
    allowableDrift,
    beamDcr,
    columnDcr,
    lateralSystemDcr,
    basePlateDcr,
    steelIntensityKgPerM2,
    totalSteelTonnes,
    overallPass,
    governingSystemFa: worst.fa,
    governingSystemEn: worst.en,
  };
}

/* ============================================================================
 * Tab 3 Engine: Triple Cross-Verification Audit (Hand vs. Script vs. Software)
 * ============================================================================ */

export interface TripleVerificationRowInput {
  id: string;
  metricFa: string;
  metricEn: string;
  unit: string;
  handValue: number;
  scriptValue: number;
  softwareValue: number;
}

export interface TripleVerificationRowResult extends TripleVerificationRowInput {
  handVsScriptPct: number;
  handVsSoftwarePct: number;
  scriptVsSoftwarePct: number;
  maxDiscrepancyPct: number;
  status: 'PASS' | 'WARNING' | 'FAIL';
}

export interface TripleVerificationAuditResult {
  rows: TripleVerificationRowResult[];
  overallMaxDiscrepancyPct: number;
  passedCount: number;
  warningCount: number;
  failedCount: number;
  overallVerdict: 'VERIFIED' | 'REVIEW_REQUIRED' | 'REJECTED';
  diagnosticFa: string;
  diagnosticEn: string;
}

export const DEFAULT_TRIPLE_VERIFY_ROWS: TripleVerificationRowInput[] = [
  {
    id: 'tv_reaction',
    metricFa: 'جمع واکنش‌های قائم تکیه‌گاهی (تعادل کل)',
    metricEn: 'Total Vertical Base Reaction (ΣFz)',
    unit: 'kN',
    handValue: 6480,
    scriptValue: 6480,
    softwareValue: 6492,
  },
  {
    id: 'tv_base_shear',
    metricFa: 'برش پایه لرزه‌ای طراحی (Vb)',
    metricEn: 'Design Seismic Base Shear (Vb)',
    unit: 'kN',
    handValue: 1120,
    scriptValue: 1118,
    softwareValue: 1134,
  },
  {
    id: 'tv_beam_moment',
    metricFa: 'لنگر خمشی بحرانی تیر طبقه (Mu)',
    metricEn: 'Governing Floor Beam Moment (Mu)',
    unit: 'kN·m',
    handValue: 248.5,
    scriptValue: 246.2,
    softwareValue: 241.8,
  },
  {
    id: 'tv_col_axial',
    metricFa: 'بار محوری ستون میانی طبقه همکف (Pu)',
    metricEn: 'Ground Interior Column Axial Load (Pu)',
    unit: 'kN',
    handValue: 2140,
    scriptValue: 2152,
    softwareValue: 2188,
  },
  {
    id: 'tv_drift',
    metricFa: 'حداکثر دریفت طبقه بحرانی (ΔM/h)',
    metricEn: 'Max Critical Story Drift (ΔM/h)',
    unit: '%',
    handValue: 1.42,
    scriptValue: 1.45,
    softwareValue: 1.48,
  },
  {
    id: 'tv_dcr',
    metricFa: 'نسبت تقاضا به ظرفیت بحرانی ستون (H1-1 DCR)',
    metricEn: 'Governing Column Interaction Ratio (DCR)',
    unit: 'DCR',
    handValue: 0.86,
    scriptValue: 0.85,
    softwareValue: 0.84,
  },
];

function pctDiff(a: number, b: number): number {
  const denom = Math.max(1e-6, Math.abs(a));
  return round2((Math.abs(a - b) / denom) * 100);
}

export function computeTripleVerificationAudit(
  rowsInput: TripleVerificationRowInput[]
): TripleVerificationAuditResult {
  const safeRows = rowsInput.length > 0 ? rowsInput : DEFAULT_TRIPLE_VERIFY_ROWS;
  const rows: TripleVerificationRowResult[] = safeRows.map((r) => {
    const hv = clampFinite(r.handValue, 0.001, 1e9, 1);
    const sv = clampFinite(r.scriptValue, 0.001, 1e9, 1);
    const fv = clampFinite(r.softwareValue, 0.001, 1e9, 1);
    const handVsScriptPct = pctDiff(hv, sv);
    const handVsSoftwarePct = pctDiff(hv, fv);
    const scriptVsSoftwarePct = pctDiff(sv, fv);
    const maxDiscrepancyPct = Math.max(handVsScriptPct, handVsSoftwarePct, scriptVsSoftwarePct);
    const status: 'PASS' | 'WARNING' | 'FAIL' =
      maxDiscrepancyPct <= 5.0 ? 'PASS' : maxDiscrepancyPct <= 10.0 ? 'WARNING' : 'FAIL';
    return {
      ...r,
      handValue: hv,
      scriptValue: sv,
      softwareValue: fv,
      handVsScriptPct,
      handVsSoftwarePct,
      scriptVsSoftwarePct,
      maxDiscrepancyPct,
      status,
    };
  });

  const overallMaxDiscrepancyPct = round2(Math.max(...rows.map((r) => r.maxDiscrepancyPct)));
  const passedCount = rows.filter((r) => r.status === 'PASS').length;
  const warningCount = rows.filter((r) => r.status === 'WARNING').length;
  const failedCount = rows.filter((r) => r.status === 'FAIL').length;

  let overallVerdict: 'VERIFIED' | 'REVIEW_REQUIRED' | 'REJECTED' = 'VERIFIED';
  let diagnosticFa =
    'تمامی پارامترهای کلیدی بین حل دستی، موتور تحلیلی و نرم‌افزار تجاری در آستانه سخت‌گیرانه ≤ 5% منطبق هستند. مدل آماده صدور دفترچه محاسبات است.';
  let diagnosticEn =
    'All critical quantities agree within the strict ≤ 5% benchmark across Hand, Script, and Software. The model is cleared for calculation reporting.';

  if (failedCount > 0) {
    overallVerdict = 'REJECTED';
    diagnosticFa =
      'اختلاف بالای ۱۰٪ در یک یا چند پارامتر مشاهده شد! پیش از ادامه طراحی، واحدها، تکیه‌گاه‌ها، آزادسازی مفاصل (Releases)، جرم لرزه‌ای و ضریب کاهش سختی 0.8EI را بررسی کنید.';
    diagnosticEn =
      'Discrepancy exceeds 10% on one or more metrics! Audit units, support restraints, moment releases, seismic mass source, and 0.8EI stiffness modifiers before proceeding.';
  } else if (warningCount > 0) {
    overallVerdict = 'REVIEW_REQUIRED';
    diagnosticFa =
      'اختلاف ۵٪ تا ۱۰٪ نیازمند مستندسازی علت مهندسی (مانند تغییرشکل برشی تیرها، ناحیه صلب اتصال یا تفاوت جزئی توزیع بار) پیش از تأیید نهایی است.';
    diagnosticEn =
      '5%–10% variance requires documented engineering justification (e.g., shear deformation, rigid end offsets, or tributary load idealization) prior to sign-off.';
  }

  return {
    rows,
    overallMaxDiscrepancyPct,
    passedCount,
    warningCount,
    failedCount,
    overallVerdict,
    diagnosticFa,
    diagnosticEn,
  };
}

/* ============================================================================
 * Tab 4 Engine: Structured Calculation Report & 100-Point Capstone Rubric
 * ============================================================================ */

export interface CapstoneRubricCriterion {
  id: string;
  labelFa: string;
  labelEn: string;
  maxPoints: number;
  earnedPoints: number;
  noteFa: string;
  noteEn: string;
}

export interface CapstoneReportInput {
  trial: CapstoneDesignTrialResult;
  tripleAudit: TripleVerificationAuditResult;
  includeShopDrawingChecklist: boolean;
  includeFireCorrosionSpec: boolean;
  includeDisclaimer: boolean;
}

export interface CapstoneReportSummary {
  reportCode: string;
  totalScore: number;
  gradeBandFa: string;
  gradeBandEn: string;
  criteria: CapstoneRubricCriterion[];
  markdownSummaryFa: string;
  markdownSummaryEn: string;
  disclaimerFa: string;
  disclaimerEn: string;
}

export function generateCapstoneReportSummary(
  input: CapstoneReportInput
): CapstoneReportSummary {
  const { trial, tripleAudit } = input;

  const strengthPts = trial.overallStatus === 'PASS' ? 25 : trial.overallStatus === 'MARGINAL' ? 22 : 12;
  const stabilityPts = trial.checks.every((c) => c.passed) ? 20 : 12;
  const verifyPts =
    tripleAudit.overallVerdict === 'VERIFIED' ? 20 : tripleAudit.overallVerdict === 'REVIEW_REQUIRED' ? 14 : 6;
  const economyPts = trial.maxDcr >= 0.65 && trial.maxDcr <= 0.96 ? 15 : trial.maxDcr <= 1.0 ? 11 : 6;
  const qaPts = (input.includeShopDrawingChecklist ? 6 : 0) + (input.includeFireCorrosionSpec ? 4 : 0);
  const reportPts = input.includeDisclaimer ? 10 : 5;

  const criteria: CapstoneRubricCriterion[] = [
    {
      id: 'rub_strength',
      labelFa: 'مقاومت حالات حدی و انطباق آیین‌نامه‌ای',
      labelEn: 'Limit-State Strength & Code Compliance',
      maxPoints: 25,
      earnedPoints: strengthPts,
      noteFa: `حداکثر نسبت تقاضا به ظرفیت DCR = ${trial.maxDcr} (${trial.method})`,
      noteEn: `Governing demand-to-capacity ratio DCR = ${trial.maxDcr} (${trial.method})`,
    },
    {
      id: 'rub_stability',
      labelFa: 'پایداری، لاغری و بهره‌برداری (خیز/دریفت)',
      labelEn: 'Stability, Compactness & Serviceability',
      maxPoints: 20,
      earnedPoints: stabilityPts,
      noteFa: `${trial.checks.filter((c) => c.passed).length} از ${trial.checks.length} کنترل بحرانی پاس شده است.`,
      noteEn: `${trial.checks.filter((c) => c.passed).length} of ${trial.checks.length} critical checks pass.`,
    },
    {
      id: 'rub_triple',
      labelFa: 'راستی‌آزمایی سه‌گانه مستقل (≤ 5%)',
      labelEn: 'Independent Triple Cross-Verification (≤ 5%)',
      maxPoints: 20,
      earnedPoints: verifyPts,
      noteFa: `بیشینه اختلاف سه‌گانه: ${tripleAudit.overallMaxDiscrepancyPct}%`,
      noteEn: `Maximum three-way discrepancy: ${tripleAudit.overallMaxDiscrepancyPct}%`,
    },
    {
      id: 'rub_economy',
      labelFa: 'بهینگی وزنی و اقتصادی مقطع فولادی',
      labelEn: 'Section Weight & Structural Economy',
      maxPoints: 15,
      earnedPoints: economyPts,
      noteFa: `پروفیل ${trial.profile.name} (${trial.unitMassKgPerM} kg/m، برآورد ${trial.estimatedSteelTonnes} تن)`,
      noteEn: `Profile ${trial.profile.name} (${trial.unitMassKgPerM} kg/m, est. ${trial.estimatedSteelTonnes} t)`,
    },
    {
      id: 'rub_qa',
      labelFa: 'ساخت‌پذیری، نقشه کارگاهی، NDT و حفاظت حریق/خوردگی',
      labelEn: 'Constructability, Shop QA, NDT & Fire/Corrosion',
      maxPoints: 10,
      earnedPoints: qaPts,
      noteFa: qaPts === 10 ? 'بسته کامل کارگاهی و حفاظت لحاظ شده است.' : 'تکمیل چک‌لیست کارگاهی/حریق توصیه می‌شود.',
      noteEn: qaPts === 10 ? 'Full shop QA & durability package attached.' : 'Attach shop QA & fire/corrosion specs.',
    },
    {
      id: 'rub_doc',
      labelFa: 'ساختار دفترچه محاسبات و بیانیه مرز مسئولیت آموزشی',
      labelEn: 'Calculation Report Structure & Educational Disclaimer',
      maxPoints: 10,
      earnedPoints: reportPts,
      noteFa: input.includeDisclaimer ? 'شفافیت کامل مفروضات و مرز آموزشی رعایت شده است.' : 'افزودن بیانیه مرز آموزشی الزامی است.',
      noteEn: input.includeDisclaimer ? 'Transparent assumptions & educational boundary included.' : 'Add educational boundary notice.',
    },
  ];

  const totalScore = criteria.reduce((s, c) => s + c.earnedPoints, 0);
  const gradeBandFa =
    totalScore >= 90 ? 'عالی — آماده دفاع مهندسی' : totalScore >= 75 ? 'قابل قبول با اصلاحات جزئی' : 'نیازمند بازطراحی و ممیزی مجدد';
  const gradeBandEn =
    totalScore >= 90 ? 'Distinction — Defense Ready' : totalScore >= 75 ? 'Satisfactory with Minor Revisions' : 'Re-Design & Audit Required';

  const disclaimerFa =
    'بیانیه مرز آموزشی: این دفترچه محاسبات صرفاً جهت آموزش دانشگاهی، تمرین کنترل حالات حدی و راستی‌آزمایی مفاهیم طراحی سازه‌های فولادی تولید شده و جایگزین طراحی مهرشده مهندس محاسب دارای پروانه اشتغال و کنترل آیین‌نامه‌های جاری محل پروژه نیست.';
  const disclaimerEn =
    'Educational Boundary Notice: This calculation summary is generated strictly for academic instruction, limit-state verification, and design-concept auditing; it does not replace sealed engineering calculations by a licensed structural engineer under the governing local building code.';

  const reportCode = `CE615-P${String(trial.project.number).padStart(2, '0')}-${trial.method}-${trial.profile.id}`;

  const markdownSummaryFa = [
    `کد دفترچه: ${reportCode}`,
    `پروژه: ${trial.project.titleFa}`,
    `مبنای آیین‌نامه‌ای: ${trial.project.codeBasis} | روش طراحی: ${trial.method}`,
    `پروفیل انتخابی: ${trial.profile.name} (${trial.unitMassKgPerM} kg/m) | فولاد: ${trial.grade.label}`,
    `کنترل بحرانی: ${trial.governingCheck.nameFa} — DCR = ${trial.maxDcr} (${trial.overallStatus})`,
    `راستی‌آزمایی سه‌گانه: بیشینه خطا ${tripleAudit.overallMaxDiscrepancyPct}% (${tripleAudit.overallVerdict})`,
    `امتیاز ارزیابی جامع: ${totalScore}/100 (${gradeBandFa})`,
    disclaimerFa,
  ].join('\n');

  const markdownSummaryEn = [
    `Report Code: ${reportCode}`,
    `Project: ${trial.project.titleEn}`,
    `Code Basis: ${trial.project.codeBasis} | Design Method: ${trial.method}`,
    `Trial Section: ${trial.profile.name} (${trial.unitMassKgPerM} kg/m) | Steel: ${trial.grade.label}`,
    `Governing Check: ${trial.governingCheck.nameEn} — DCR = ${trial.maxDcr} (${trial.overallStatus})`,
    `Triple Cross-Verification: Max Variance ${tripleAudit.overallMaxDiscrepancyPct}% (${tripleAudit.overallVerdict})`,
    `Capstone Rubric Score: ${totalScore}/100 (${gradeBandEn})`,
    disclaimerEn,
  ].join('\n');

  return {
    reportCode,
    totalScore,
    gradeBandFa,
    gradeBandEn,
    criteria,
    markdownSummaryFa,
    markdownSummaryEn,
    disclaimerFa,
    disclaimerEn,
  };
}
