/**
 * Faculty 10: Construction Engineering & Management (CE-950)
 * Core Curriculum Map, Competencies, Mastery Levels, 10 Career Roles,
 * 10 Practical Workshops & Verified Source Registry Seed.
 *
 * Verified Date: 2026-12-08 (1405/09/17 SH)
 * NOTE: Preserves all 12 existing fac10 subtopic IDs (`f10_*`) and Tool #26 modes.
 */

import type { ConstructionModeId } from '../../../contracts/calculator_modes';

export const FAC10_LAST_SCIENTIFIC_REVIEW = '2026-12-08';

export type Fac10LevelId = 'L1' | 'L2' | 'L3' | 'L4';

export type Fac10CompetencyId =
  | 'COMP-1'
  | 'COMP-2'
  | 'COMP-3'
  | 'COMP-4'
  | 'COMP-5'
  | 'COMP-6';

export type Fac10TrackId =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L'
  | 'M';

export interface Fac10LevelDef {
  id: Fac10LevelId;
  titleFa: string;
  titleEn: string;
  audienceFa: string;
  audienceEn: string;
  outcomeFa: string;
  outcomeEn: string;
}

export interface Fac10CompetencyDef {
  id: Fac10CompetencyId;
  titleFa: string;
  titleEn: string;
  tracks: Fac10TrackId[];
  summaryFa: string;
  summaryEn: string;
}

export interface Fac10TrackDef {
  id: Fac10TrackId;
  titleFa: string;
  titleEn: string;
  execPhase: number;
  summaryFa: string;
  summaryEn: string;
}

export interface Fac10CurriculumModule {
  code: string;
  trackId: Fac10TrackId;
  level: Fac10LevelId;
  titleFa: string;
  titleEn: string;
  competencies: Fac10CompetencyId[];
  prereqCodes: string[];
  crossFacultyPrereqs?: { facultyId: string; labelFa: string; labelEn: string }[];
  existingLessonId?: string;
  /** Target execution phase when dedicated module is authored (if not yet active) */
  targetExecPhase: number;
  status: 'active_core' | 'planned_exec';
  linkedConstructionMode?: ConstructionModeId;
  workshopNums: number[];
  keyRefs: string[];
}

export interface Fac10WorkshopDef {
  num: number;
  id: string;
  titleFa: string;
  titleEn: string;
  targetExecPhase: number;
  moduleCodes: string[];
  dataOriginLabelFa: string;
  dataOriginLabelEn: string;
  deliverableFa: string;
  deliverableEn: string;
  linkedConstructionMode?: ConstructionModeId;
}

export interface Fac10CareerRoleDef {
  id: string;
  titleFa: string;
  titleEn: string;
  focusFa: string;
  focusEn: string;
  requiredModuleCodes: string[];
  coreSkillsFa: string[];
  coreSkillsEn: string[];
  softwarePaidAndFreeFa: string;
  softwarePaidAndFreeEn: string;
  keyDocumentsFa: string[];
  keyDocumentsEn: string[];
  portfolioArtifactFa: string;
  portfolioArtifactEn: string;
}

export interface Fac10VerifiedSourceCard {
  id: string;
  region: 'IR' | 'INTL';
  category: 'pricelist' | 'adjustment' | 'contract' | 'spec_hse' | 'standard' | 'textbook';
  titleFa: string;
  titleEn: string;
  codeOrIsbn: string;
  issuerFa: string;
  issuerEn: string;
  editionYearFa: string;
  editionYearEn: string;
  validityStatus: 'active' | 'archived_superseded' | 'pending_release';
  validityLabelFa: string;
  validityLabelEn: string;
  officialUrl: string;
  verifiedDate: string;
  noteFa: string;
  noteEn: string;
}

export const FAC10_LEVELS: Fac10LevelDef[] = [
  {
    id: 'L1',
    titleFa: 'سطح ۱ · مبانی و نقشه‌خوانی',
    titleEn: 'Level 1 · Foundations & Blueprint Reading',
    audienceFa: 'دانشجوی تازه‌وارد و بدون پیش‌زمینه کارگاهی',
    audienceEn: 'Incoming student with zero site experience',
    outcomeFa: 'شناخت ارکان پروژه، خواندن نقشه‌های معماری/سازه/تأسیسات، تحلیل واحدها و ساختار WBS',
    outcomeEn: 'Master project roles, multi-discipline blueprint reading, unit conversions, and WBS.',
  },
  {
    id: 'L2',
    titleFa: 'سطح ۲ · کارشناس عملیاتی دفتر فنی و اجرا',
    titleEn: 'Level 2 · Operational Site & Technical Office',
    audienceFa: 'مهندس تازه‌کار دفتر فنی و سرپرست کارگاه مقدماتی',
    audienceEn: 'Junior technical office engineer & site supervisor',
    outcomeFa: 'ریزمتره و خلاصه متره دقیق، استخراج مستند ردیف فهرست‌بها، شبکه CPM و ایمنی کارگاه',
    outcomeEn: 'Produce clean QTO/BoQ sheets, cite Price List rules, build CPM schedules & HSE checks.',
  },
  {
    id: 'L3',
    titleFa: 'سطح ۳ · مهندس حرفه‌ای برآورد، کنترل و پیمان',
    titleEn: 'Level 3 · Practitioner Estimation, Control & Contracts',
    audienceFa: 'کارشناس دفتر فنی، کنترل پروژه و رسیدگی به صورت‌وضعیت',
    audienceEn: 'Mid-level QS, project control & billing specialist',
    outcomeFa: 'تجزیه‌بها (۹۶/۱۲۳۲۵۷۹)، تعدیل (۱۰۱/۱۷۳۰۷۳)، صورت‌وضعیت موقت/قطعی، EVM و نشریه ۴۳۱۱/۵۵',
    outcomeEn: 'Execute unit-rate breakdowns, index escalation, payment audits, EVM & contract administration.',
  },
  {
    id: 'L4',
    titleFa: 'سطح ۴ · راهبردی، دعاوی، BIM 4D/5D و مدیریت',
    titleEn: 'Level 4 · Senior Claims, 4D/5D BIM & Management',
    audienceFa: 'مدیر پروژه، سرپرست دفتر فنی و هماهنگ‌کننده BIM',
    audienceEn: 'Project manager, technical office lead & BIM coordinator',
    outcomeFa: 'تحلیل تأخیر و ادعا (۴۳۱۱ / FIDIC / SCL)، مهندسی ارزش، اتصال مدل BIM 4D/5D و Portfolio',
    outcomeEn: 'Lead forensic delay claims, value engineering, 4D/5D BIM reconciliation & delivery.',
  },
];

export const FAC10_COMPETENCIES: Fac10CompetencyDef[] = [
  {
    id: 'COMP-1',
    titleFa: 'سازمان‌دهی و راهبری ساخت',
    titleEn: 'Construction Governance & Delivery',
    tracks: ['A', 'M'],
    summaryFa: 'چرخه عمر، RACI، WBS، نظام فنی و اجرایی، راه‌اندازی و تحویل پروژه',
    summaryEn: 'Project lifecycle, RACI, WBS, integrated technical system, commissioning & handover.',
  },
  {
    id: 'COMP-2',
    titleFa: 'متره، نقشه‌خوانی و برآورد مهندسی',
    titleEn: 'Quantity Take-Off & Cost Estimation',
    tracks: ['B', 'C'],
    summaryFa: 'متره بدون دوباره‌شماری، لیست‌وفر BBS، تجزیه‌بها، بالاسری و تحلیل حساسیت',
    summaryEn: 'Overlap-free QTO, bar-bending schedules, unit-rate breakdown, overhead & sensitivity.',
  },
  {
    id: 'COMP-3',
    titleFa: 'نظام فنی، فهرست‌بها، تعدیل و صورت‌وضعیت',
    titleEn: 'Price Lists, Escalation & Progress Billing',
    tracks: ['D', 'E', 'F'],
    summaryFa: 'انتخاب مستند ردیف فهرست‌بهای ۱۴۰۴، تفکیک سال مبنا، کاربرگ تعدیل و رسیدگی کسورات',
    summaryEn: 'Documented 1404 Price List selection, base-year locking, escalation & billing verification.',
  },
  {
    id: 'COMP-4',
    titleFa: 'برنامه‌ریزی، کنترل پروژه و مدیریت هزینه',
    titleEn: 'Planning, EVM Control & Cost Engineering',
    tracks: ['H', 'J'],
    summaryFa: 'CPM/PERT، تسطیح منابع، منحنی S، شاخص‌های CPI/SPI/EAC، جریان نقدی و LCCA',
    summaryEn: 'CPM/PERT networks, resource leveling, S-curves, EVM forecasting, cash flow & LCCA.',
  },
  {
    id: 'COMP-5',
    titleFa: 'حقوق مهندسی، مناقصات و قراردادها',
    titleEn: 'Procurement, Contracts & Claims',
    tracks: ['G'],
    summaryFa: 'انواع قرارداد، نشریه ۴۳۱۱، همسان جدید EPC، FIDIC 2017/2022 و مدیریت ادعا/تأخیر',
    summaryEn: 'Contract models, Publication 4311, updated EPC form, FIDIC & delay/claim protocols.',
  },
  {
    id: 'COMP-6',
    titleFa: 'مهندسی کارگاه، کیفیت، HSE و BIM',
    titleEn: 'Field Operations, QA/QC, HSE & BIM',
    tracks: ['I', 'K', 'L'],
    summaryFa: 'روش‌های اجرا (نشریه ۵۵ ویرایش ۳)، مبحث ۱۲ ویرایش ۵، ISO 9001/45001/19650 و BIM 4D/5D',
    summaryEn: 'Site methods (Pub. 55 Rev. 3), Code 12 Rev. 5, ISO quality/safety & 4D/5D BIM workflows.',
  },
];

export const FAC10_TRACKS: Fac10TrackDef[] = [
  { id: 'A', titleFa: 'مبانی مدیریت ساخت', titleEn: 'Construction Management Foundations', execPhase: 3, summaryFa: 'ارکان پروژه، WBS، RACI و نظام فنی و اجرایی', summaryEn: 'Project lifecycle, stakeholders, WBS, RACI & governance' },
  { id: 'B', titleFa: 'متره و نقشه‌خوانی', titleEn: 'Blueprint Reading & QTO', execPhase: 4, summaryFa: 'متره خاکی، بتنی، فولادی، معماری، راه و تأسیسات', summaryEn: 'Earthwork, concrete, steel, finishes & civil/MEP take-off' },
  { id: 'C', titleFa: 'برآورد و تجزیه‌بها', titleEn: 'Cost Estimating & Unit-Rate Analysis', execPhase: 5, summaryFa: 'تجزیه‌بها (۹۶/۱۲۳۲۵۷۹)، بالاسری و تحلیل حساسیت', summaryEn: 'Resource rate breakdown, overhead & price uncertainty' },
  { id: 'D', titleFa: 'فهرست‌بهای ایران', titleEn: 'Iranian Official Price Lists', execPhase: 6, summaryFa: 'فهارس ۱۴۰۴ در ۸ رشته، مقدمه، پیوست‌ها و مقایسه سالانه', summaryEn: '1404 base price lists across 8 trades & citation rules' },
  { id: 'E', titleFa: 'تعدیل آحاد بها', titleEn: 'Price Escalation & Adjustment', execPhase: 7, summaryFa: 'دستورالعمل ۱۰۱/۱۷۳۰۷۳، شاخص فصلی و کاربرگ تعدیل', summaryEn: 'Base vs execution periods, quarterly indices & worksheets' },
  { id: 'F', titleFa: 'صورت‌وضعیت و رسیدگی', titleEn: 'Progress Billing & Auditing', execPhase: 8, summaryFa: 'صورت‌وضعیت موقت/قطعی، مصالح پای‌کار، پیش‌پرداخت و سپرده', summaryEn: 'Interim/final bills, materials on site, retention & closure' },
  { id: 'G', titleFa: 'قراردادها و مناقصات', titleEn: 'Tendering, Contracts & Claims', execPhase: 9, summaryFa: 'نشریه ۴۳۱۱، EPC جدید، مناقصه، FIDIC و SCL Protocol', summaryEn: 'Tender evaluation, Pub. 4311, EPC, FIDIC & delay claims' },
  { id: 'H', titleFa: 'برنامه‌ریزی و کنترل پروژه', titleEn: 'Scheduling & EVM Control', execPhase: 10, summaryFa: 'CPM/PERT، تسطیح منابع، منحنی S، EVM و برنامه جبرانی', summaryEn: 'PDM networks, resource leveling, S-curve, EVM & recovery' },
  { id: 'I', titleFa: 'مدیریت کارگاه و اجرا', titleEn: 'Site Operations & Equipment', execPhase: 11, summaryFa: 'تجهیز کارگاه، ماشین‌آلات، نشریه ۵۵ ویرایش ۳ و ساخت ناب', summaryEn: 'Site layout, fleet balance, Pub. 55 Rev. 3 & Lean PPC' },
  { id: 'J', titleFa: 'مدیریت هزینه و بهره‌وری', titleEn: 'Cost Control, LCCA & Value Eng.', execPhase: 12, summaryFa: 'جریان نقدی، مهندسی ارزش، هزینه چرخه عمر و هزینه کیفیت', summaryEn: 'Cash flow, value engineering, LCCA & cost of quality' },
  { id: 'K', titleFa: 'ریسک، کیفیت، HSE و پایداری', titleEn: 'Risk, QA/QC, HSE & Sustainability', execPhase: 12, summaryFa: 'ISO 31000/9001/45001، مبحث ۱۲ ویرایش ۵ و کنترل آماری بتن', summaryEn: 'Risk matrix, ITP, Code 12 Rev. 5, OSHA TRIR & ACI 214' },
  { id: 'L', titleFa: 'BIM و مدیریت اطلاعات', titleEn: '4D/5D BIM & CDE (ISO 19650)', execPhase: 13, summaryFa: 'تداخل‌سنجی، زمان‌بندی 4D، برآورد 5D و آشتی مقادیر', summaryEn: 'Clash checks, 4D sequencing, 5D take-off & CDE governance' },
  { id: 'M', titleFa: 'تحویل و بهره‌برداری', titleEn: 'Commissioning & Asset Handover', execPhase: 11, summaryFa: 'راه‌اندازی، نقشه‌های چون‌ساخت، تحویل موقت/قطعی و O&M', summaryEn: 'Commissioning, As-Built docs, defect liability & NRM 3' },
];

export const FAC10_MODULES: Fac10CurriculumModule[] = [
  // Track A
  {
    code: 'CM-101',
    trackId: 'A',
    level: 'L1',
    titleFa: 'ساختار صنعت ساخت، چرخه عمر پروژه، ارکان سه‌گانه و نظام فنی و اجرایی کشور',
    titleEn: 'Construction Industry Structure, Project Lifecycle & Technical System Governance',
    competencies: ['COMP-1'],
    prereqCodes: [],
    existingLessonId: 'f10_execution',
    targetExecPhase: 3,
    status: 'active_core',
    linkedConstructionMode: 'cpm_pert',
    workshopNums: [],
    keyRefs: ['تصویب‌نامه ۲۵۲۵۴/ت ۵۷۶۹۷ هـ', 'PMBOK 8th Ed.', 'Sears et al. 6th Ed.'],
  },
  {
    code: 'CM-102',
    trackId: 'A',
    level: 'L1',
    titleFa: 'محدوده، WBS، ماتریس RACI، مکاتبات، صورت‌جلسات و تیپ‌شناسی پروژه‌ها',
    titleEn: 'Scope Governance, WBS, RACI Matrix, Site Correspondence & Project Typologies',
    competencies: ['COMP-1'],
    prereqCodes: ['CM-101'],
    existingLessonId: 'f10_pm',
    targetExecPhase: 3,
    status: 'active_core',
    linkedConstructionMode: 'cpm_pert',
    workshopNums: [6],
    keyRefs: ['PMBOK 8th Ed.', 'Hendrickson CMU Open Book'],
  },

  // Track B
  {
    code: 'CM-201',
    trackId: 'B',
    level: 'L1',
    titleFa: 'نقشه‌خوانی هماهنگ معماری، سازه و تأسیسات (MEP)، واحدها و قواعد اندازه‌گیری',
    titleEn: 'Coordinated Architectural/Structural/MEP Blueprints & Measurement Rules',
    competencies: ['COMP-2'],
    prereqCodes: ['CM-101'],
    crossFacultyPrereqs: [{ facultyId: 'fac12', labelFa: 'ریاضیات A4: تبدیل واحدها', labelEn: 'Math A4: Unit Analysis' }],
    existingLessonId: 'f10_blueprints',
    targetExecPhase: 4,
    status: 'active_core',
    linkedConstructionMode: 'takeoff_concrete',
    workshopNums: [1],
    keyRefs: ['Peterson 10th Ed.', 'RICS NRM 2'],
  },
  {
    code: 'CM-202',
    trackId: 'B',
    level: 'L2',
    titleFa: 'متره عملیات خاکی (BCM/LCM)، بتن مگر/سازه‌ای، قالب‌بندی و لیست‌وفر آرماتور (BBS)',
    titleEn: 'Earthwork, Blinding/Structural Concrete, Formwork & Rebar BBS Take-Off',
    competencies: ['COMP-2'],
    prereqCodes: ['CM-201'],
    crossFacultyPrereqs: [
      { facultyId: 'fac05', labelFa: 'دانشکده ۵: بتن‌آرمه', labelEn: 'Fac 05: RC Design' },
      { facultyId: 'fac09', labelFa: 'دانشکده ۹: احجام خاکی', labelEn: 'Fac 09: Earthwork Volumes' },
    ],
    existingLessonId: 'f10_takeoff',
    targetExecPhase: 4,
    status: 'active_core',
    linkedConstructionMode: 'takeoff_concrete',
    workshopNums: [1],
    keyRefs: ['فهرست‌بهای ابنیه ۱۴۰۴', 'Peterson 10th Ed.'],
  },
  {
    code: 'CM-203',
    trackId: 'B',
    level: 'L2',
    titleFa: 'متره اسکلت فلزی (جوش/پیچ)، دیوارچینی، نازک‌کاری، عایق، نما و کنترل کسورات/پرت',
    titleEn: 'Structural Steel, Masonry, Finishes, Insulation, Cladding & Deductions/Waste',
    competencies: ['COMP-2'],
    prereqCodes: ['CM-202'],
    crossFacultyPrereqs: [{ facultyId: 'fac06', labelFa: 'دانشکده ۶: فولاد', labelEn: 'Fac 06: Steel Design' }],
    existingLessonId: 'f10_qto_steel',
    targetExecPhase: 4,
    status: 'active_core',
    linkedConstructionMode: 'takeoff_concrete',
    workshopNums: [1],
    keyRefs: ['فهرست‌بهای ابنیه ۱۴۰۴', 'نشریه ۵۵ ویرایش ۳'],
  },
  {
    code: 'CM-204',
    trackId: 'B',
    level: 'L2',
    titleFa: 'متره کارهای راه، ابنیه فنی، آب‌وفاضلاب و تأسیسات مکانیکی و برقی دفتر فنی',
    titleEn: 'Infrastructure (Highway/Water/Sewer) & MEP Quantity Take-Off Fundamentals',
    competencies: ['COMP-2'],
    prereqCodes: ['CM-202'],
    crossFacultyPrereqs: [
      { facultyId: 'fac04', labelFa: 'دانشکده ۴: راهسازی', labelEn: 'Fac 04: Highway' },
      { facultyId: 'fac08', labelFa: 'دانشکده ۸: آب و فاضلاب', labelEn: 'Fac 08: Water' },
    ],
    existingLessonId: 'f10_qto_infra',
    targetExecPhase: 4,
    status: 'active_core',
    linkedConstructionMode: 'takeoff_concrete',
    workshopNums: [1],
    keyRefs: ['فهارس ۱۴۰۴ راه/مکانیک/برق/آب', 'نشریه ۱۰۱ آرا ۱۴۰۴'],
  },

  // Track C
  {
    code: 'CM-301',
    trackId: 'C',
    level: 'L2',
    titleFa: 'متره در برابر برآورد و بودجه؛ طبقه‌بندی برآورد (قیاسی، پارامتریک، تفصیلی AACE 18R-97)',
    titleEn: 'QTO vs Estimate vs Budget & Estimate Classification (AACE 18R-97 / RICS NRM 1)',
    competencies: ['COMP-2'],
    prereqCodes: ['CM-202'],
    existingLessonId: 'f10_est_types',
    targetExecPhase: 5,
    status: 'active_core',
    linkedConstructionMode: 'earned_value',
    workshopNums: [2],
    keyRefs: ['AACE RP 18R-97', 'RICS NRM 1 (2022)'],
  },
  {
    code: 'CM-302',
    trackId: 'C',
    level: 'L3',
    titleFa: 'تجزیه‌بهای واحد و آنالیز قیمت (بخشنامه ۹۶/۱۲۳۲۵۷۹): کارگر، ماشین‌آلات، مصالح و حمل',
    titleEn: 'Unit-Rate Cost Breakdown (Circular 96/1232579): Labor, Equipment, Material & Haul',
    competencies: ['COMP-2', 'COMP-3'],
    prereqCodes: ['CM-301', 'CM-203'],
    existingLessonId: 'f10_unit_rate',
    targetExecPhase: 5,
    status: 'active_core',
    linkedConstructionMode: 'takeoff_concrete',
    workshopNums: [3],
    keyRefs: ['بخشنامه ۹۶/۱۲۳۲۵۷۹', 'Peurifoy 10th Ed.'],
  },
  {
    code: 'CM-303',
    trackId: 'C',
    level: 'L3',
    titleFa: 'هزینه‌های مستقیم/غیرمستقیم، ضریب بالاسری (۱.۳۰ / ۱.۴۱ و سقف ۱۰٪)، حساسیت و گزارش برآورد',
    titleEn: 'Direct/Indirect Costs, Overhead Coefficients, Price Risk Sensitivity & Estimate Reporting',
    competencies: ['COMP-2', 'COMP-4'],
    prereqCodes: ['CM-302'],
    crossFacultyPrereqs: [{ facultyId: 'fac12', labelFa: 'ریاضیات H: آمار و عدم قطعیت', labelEn: 'Math H: Uncertainty' }],
    existingLessonId: 'f10_overhead_risk',
    targetExecPhase: 5,
    status: 'active_core',
    linkedConstructionMode: 'earned_value',
    workshopNums: [3, 7],
    keyRefs: ['بخشنامه ۹۶/۱۲۳۲۵۷۹ (پیوست ۳)', 'AACE RP 10S-90'],
  },

  // Track D
  {
    code: 'CM-401',
    trackId: 'D',
    level: 'L2',
    titleFa: 'ساختار فهرست‌بهای واحد پایه ایران: مقدمه، دستورالعمل کاربرد، پیوست‌ها و جداسازی سال مبنا',
    titleEn: 'Iranian Price List Architecture: Preambles, Application Rules, Appendices & Year Locking',
    competencies: ['COMP-3'],
    prereqCodes: ['CM-101', 'CM-202'],
    existingLessonId: 'f10_pricelist_core',
    targetExecPhase: 6,
    status: 'active_core',
    linkedConstructionMode: 'takeoff_concrete',
    workshopNums: [2],
    keyRefs: ['فهارس بهای ۱۴۰۴ (سازمان برنامه و بودجه)'],
  },
  {
    code: 'CM-402',
    trackId: 'D',
    level: 'L3',
    titleFa: 'کاربرد عملی فهارس ۱۴۰۴ ابنیه (۷۴۲۹۴۸)، راه (۷۴۴۴۶۱)، مکانیک (۷۴۳۵۹۳) و برق (۷۴۳۷۱۶)',
    titleEn: 'Applied 1404 Price Lists: Building, Highway, Mechanical & Electrical Citation Audit',
    competencies: ['COMP-3'],
    prereqCodes: ['CM-401'],
    existingLessonId: 'f10_pricelist_1404',
    targetExecPhase: 6,
    status: 'active_core',
    linkedConstructionMode: 'takeoff_concrete',
    workshopNums: [2],
    keyRefs: ['بخشنامه‌های ۱۴۰۳/۷۴۲۹۴۸، ۷۴۴۴۶۱، ۷۴۳۵۹۳، ۷۴۳۷۱۶'],
  },
  {
    code: 'CM-403',
    trackId: 'D',
    level: 'L3',
    titleFa: 'فهارس ۱۴۰۴ آب، فاضلاب و آبیاری (۷۴۴۰۷۰ تا ۷۴۳۱۶۹)، مقایسه سالانه و ردیف‌های ستاره‌دار',
    titleEn: 'Water/Sewer/Irrigation 1404 Price Lists, Multi-Year Diff & Starred Items Justification',
    competencies: ['COMP-3'],
    prereqCodes: ['CM-402'],
    existingLessonId: 'f10_pricelist_water',
    targetExecPhase: 6,
    status: 'active_core',
    linkedConstructionMode: 'takeoff_concrete',
    workshopNums: [2, 3],
    keyRefs: ['بخشنامه‌های ۱۴۰۳/۷۴۴۰۷۰، ۷۴۳۲۴۴، ۷۴۴۱۵۰، ۷۴۳۱۶۹'],
  },

  // Track E
  {
    code: 'CM-501',
    trackId: 'E',
    level: 'L3',
    titleFa: 'فلسفه تعدیل آحاد بها، دستورالعمل پایه ۱۰۱/۱۷۳۰۷۳، دوره مبنا/کارکرد و تفکیک با مابه‌التفاوت',
    titleEn: 'Price Escalation Fundamentals (101/173073): Base/Work Periods & Non-Escalation Items',
    competencies: ['COMP-3'],
    prereqCodes: ['CM-402'],
    existingLessonId: 'f10_escalation_core',
    targetExecPhase: 7,
    status: 'active_core',
    linkedConstructionMode: 'earned_value',
    workshopNums: [4],
    keyRefs: ['بخشنامه ۱۰۱/۱۷۳۰۷۳ (۱۳۸۲/۰۹/۱۵)', 'شاخص‌های فصلی سازمان برنامه'],
  },
  {
    code: 'CM-502',
    trackId: 'E',
    level: 'L3',
    titleFa: 'محاسبه مرحله‌ای کاربرگ تعدیل، اقلام مشمول/غیرمشمول، ضرایب کاهنده و کنترل خطای شاخص',
    titleEn: 'Auditable Escalation Worksheets, Eligible Sums, Reduction Factors & Index Verification',
    competencies: ['COMP-3'],
    prereqCodes: ['CM-501'],
    existingLessonId: 'f10_escalation_worksheet',
    targetExecPhase: 7,
    status: 'active_core',
    linkedConstructionMode: 'earned_value',
    workshopNums: [4],
    keyRefs: ['بخشنامه ۱۰۱/۱۷۳۰۷۳'],
  },

  // Track F
  {
    code: 'CM-601',
    trackId: 'F',
    level: 'L3',
    titleFa: 'تنظیم صورت‌وضعیت موقت، اتصال به ریزمتره، صورت‌جلسات کارگاهی، کار جدید و تغییر مقادیر (±۲۵٪)',
    titleEn: 'Interim Progress Billing, Backup Sheets, Site Minutes, New Works & ±25% Quantity Rules',
    competencies: ['COMP-3', 'COMP-5'],
    prereqCodes: ['CM-202', 'CM-402'],
    existingLessonId: 'f10_billing',
    targetExecPhase: 8,
    status: 'active_core',
    linkedConstructionMode: 'takeoff_concrete',
    workshopNums: [5],
    keyRefs: ['نشریه ۴۳۱۱ (ماده ۲۹، ۳۰، ۳۷)', 'فهرست‌بهای ۱۴۰۴'],
  },
  {
    code: 'CM-602',
    trackId: 'F',
    level: 'L3',
    titleFa: 'صورت‌وضعیت قطعی، پیش‌پرداخت، مصالح پای‌کار، سپرده حسن انجام کار (۱۰٪) و حسابرسی مغایرت‌ها',
    titleEn: 'Final Account Closure, Advance Amortization, Materials on Site & Contractual Deductions',
    competencies: ['COMP-3'],
    prereqCodes: ['CM-601', 'CM-502'],
    existingLessonId: 'f10_billing_final',
    targetExecPhase: 8,
    status: 'active_core',
    linkedConstructionMode: 'earned_value',
    workshopNums: [5],
    keyRefs: ['نشریه ۴۳۱۱ (ماده ۳۶–۴۰)', 'نظام فنی و اجرایی'],
  },

  // Track G
  {
    code: 'CM-701',
    trackId: 'G',
    level: 'L2',
    titleFa: 'انواع قرارداد و روش‌های تحویل (فهرست‌بها، مقطوع، مدیریت پیمان، EPC)، مناقصه و سلسله‌مراتب اسناد',
    titleEn: 'Project Delivery Models, Tendering Procedures & Contractual Document Hierarchy',
    competencies: ['COMP-5'],
    prereqCodes: ['CM-101'],
    existingLessonId: 'f10_tender_delivery',
    targetExecPhase: 9,
    status: 'active_core',
    linkedConstructionMode: 'earned_value',
    workshopNums: [7],
    keyRefs: ['نظام فنی ۲۵۲۵۴', 'قانون برگزاری مناقصات'],
  },
  {
    code: 'CM-702',
    trackId: 'G',
    level: 'L3',
    titleFa: 'شرایط عمومی پیمان ایران: نشریه ۴۳۱۱ و همسان جدید EPC صنعتی (۱۴۰۳/۳۷۰۳۰۹ جایگزین ۵۴۹۰)',
    titleEn: 'Iranian General Conditions: Publication 4311 & Updated Industrial EPC Contract Form',
    competencies: ['COMP-5'],
    prereqCodes: ['CM-701', 'CM-601'],
    existingLessonId: 'f10_contracts_4311',
    targetExecPhase: 9,
    status: 'active_core',
    linkedConstructionMode: 'earned_value',
    workshopNums: [7, 8],
    keyRefs: ['نشریه ۴۳۱۱ (۷۸/۰۳/۰۳)', 'بخشنامه اصلاحی EPC ۱۴۰۳/۳۷۰۳۰۹'],
  },
  {
    code: 'CM-703',
    trackId: 'G',
    level: 'L4',
    titleFa: 'قراردادهای FIDIC 2017/2022 (Red/Yellow/Silver)، Claims/EOT، SCL Protocol و تحلیل تطبیقی',
    titleEn: 'FIDIC 2017/2022 Suite, Variations, EOT Notices, SCL Delay Protocol & Comparative Study',
    competencies: ['COMP-5'],
    prereqCodes: ['CM-702'],
    crossFacultyPrereqs: [{ facultyId: 'fac13', labelFa: 'دانشکده ۱۳: انگلیسی مدیریت ساخت', labelEn: 'Fac 13: CEM ESP' }],
    existingLessonId: 'f10_fidic_claims',
    targetExecPhase: 9,
    status: 'active_core',
    linkedConstructionMode: 'cpm_pert',
    workshopNums: [8],
    keyRefs: ['FIDIC 2017 (2022 Reprint)', 'SCL Delay Protocol 2nd Ed. (2017)'],
  },

  // Track H
  {
    code: 'CM-801',
    trackId: 'H',
    level: 'L2',
    titleFa: 'زمان‌بندی شبکه‌ای PDM/AON، روابط پیش‌نیازی، تقویم، گذر رفت/برگشت CPM، شناوری و PERT',
    titleEn: 'PDM Precedence Networks, Calendars, Forward/Backward CPM Float & Probabilistic PERT',
    competencies: ['COMP-4'],
    prereqCodes: ['CM-102'],
    crossFacultyPrereqs: [{ facultyId: 'fac12', labelFa: 'ریاضیات H2: توزیع احتمال', labelEn: 'Math H2: Distributions' }],
    existingLessonId: 'f10_planning',
    targetExecPhase: 10,
    status: 'active_core',
    linkedConstructionMode: 'cpm_pert',
    workshopNums: [6],
    keyRefs: ['Mubarak 5th Ed. (2025)', 'PMI Practice Standard for Scheduling (3rd Ed.)'],
  },
  {
    code: 'CM-802',
    trackId: 'H',
    level: 'L3',
    titleFa: 'برنامه مبنا (Baseline)، تخصیص و تسطیح منابع، پیشرفت فیزیکی/وزنی، منحنی S و گزارش‌های دوره‌ای',
    titleEn: 'Schedule Baselines, Resource Leveling, Weighting Progress, S-Curves & Site Reporting',
    competencies: ['COMP-4'],
    prereqCodes: ['CM-801'],
    existingLessonId: 'f10_scheduling_baseline',
    targetExecPhase: 10,
    status: 'active_core',
    linkedConstructionMode: 'cpm_pert',
    workshopNums: [6],
    keyRefs: ['Kerzner 14th Ed. (2025)', 'Mubarak 5th Ed.'],
  },
  {
    code: 'CM-803',
    trackId: 'H',
    level: 'L3',
    titleFa: 'ارزش کسب‌شده (EVM): PV/EV/AC، شاخص‌های CPI/SPI، پیش‌بینی EAC/TCPI، تحلیل تأخیر و جبرانی',
    titleEn: 'Earned Value Management (EVM), Forensic Delay Analysis (AACE 29R-03) & Recovery Plans',
    competencies: ['COMP-4'],
    prereqCodes: ['CM-802', 'CM-601'],
    existingLessonId: 'f10_control',
    targetExecPhase: 10,
    status: 'active_core',
    linkedConstructionMode: 'earned_value',
    workshopNums: [6, 8],
    keyRefs: ['PMBOK 8th Ed.', 'AACE RP 29R-03'],
  },

  // Track I
  {
    code: 'CM-901',
    trackId: 'I',
    level: 'L2',
    titleFa: 'تجهیز و برچیدن کارگاه، جانمایی سایت، لجستیک، تسطیح نیروی کار و بالانس ناوگان ماشین‌آلات',
    titleEn: 'Site Mobilization, Logistics Layout, Crew Allocation & Excavator–Haul Fleet Matching',
    competencies: ['COMP-6', 'COMP-4'],
    prereqCodes: ['CM-102'],
    crossFacultyPrereqs: [{ facultyId: 'fac03', labelFa: 'دانشکده ۳: مکانیک خاک', labelEn: 'Fac 03: Geotech' }],
    existingLessonId: 'f10_resources',
    targetExecPhase: 11,
    status: 'active_core',
    linkedConstructionMode: 'equipment_prod',
    workshopNums: [9],
    keyRefs: ['Peurifoy 10th Ed. (2024)', 'فهرست‌بهای ابنیه ۱۴۰۴ (تجهیز)'],
  },
  {
    code: 'CM-902',
    trackId: 'I',
    level: 'L2',
    titleFa: 'روش‌های اجرا مطابق نشریه ۵۵ (تجدیدنظر سوم ۱۴۰۳/۵۶۹۴۵۰) و نشریه ۱۰۱ آرا: خاک، بتن و فولاد',
    titleEn: 'Field Execution Methods (Pub. 55 Rev. 3 & Pub. 101 ARA): Earth, Concrete & Steel',
    competencies: ['COMP-6'],
    prereqCodes: ['CM-901'],
    crossFacultyPrereqs: [
      { facultyId: 'fac05', labelFa: 'دانشکده ۵: تکنولوژی بتن', labelEn: 'Fac 05: Concrete Tech' },
      { facultyId: 'fac06', labelFa: 'دانشکده ۶: اتصالات فولادی', labelEn: 'Fac 06: Steel Connections' },
    ],
    existingLessonId: 'f10_execution_methods',
    targetExecPhase: 11,
    status: 'active_core',
    linkedConstructionMode: 'safety_qc',
    workshopNums: [9],
    keyRefs: ['نشریه ۵۵ تجدیدنظر سوم (۱۴۰۳/۵۶۹۴۵۰)', 'Allen & Iano 8th Ed.'],
  },
  {
    code: 'CM-903',
    trackId: 'I',
    level: 'L3',
    titleFa: 'مدیریت پیمانکاران جزء، رفع تداخلات روزانه، سیستم آخرین برنامه‌ریز (Lean PPC) و رفع نقص',
    titleEn: 'Subcontractor Coordination, Lean Last Planner (PPC), Daily Logs & Snag Closure',
    competencies: ['COMP-6'],
    prereqCodes: ['CM-902'],
    existingLessonId: 'f10_equipment',
    targetExecPhase: 11,
    status: 'active_core',
    linkedConstructionMode: 'equipment_prod',
    workshopNums: [9],
    keyRefs: ['CIOB Code of Practice', 'Sears et al. 6th Ed.'],
  },

  // Track J
  {
    code: 'CM-1001',
    trackId: 'J',
    level: 'L3',
    titleFa: 'بودجه، جریان نقدی پروژه (Cash Flow)، تعهدات مالی، هزینه واقعی و کنترل انحرافات',
    titleEn: 'Project Budgeting, Cash-Flow Forecasting, Financial Commitments & Variance Control',
    competencies: ['COMP-4'],
    prereqCodes: ['CM-803', 'CM-303'],
    existingLessonId: 'f10_cost',
    targetExecPhase: 12,
    status: 'active_core',
    linkedConstructionMode: 'earned_value',
    workshopNums: [5, 6],
    keyRefs: ['AACE Cost Engineering Terminology (10S-90)', 'PMBOK Cost'],
  },
  {
    code: 'CM-1002',
    trackId: 'J',
    level: 'L4',
    titleFa: 'بهره‌وری ماشین‌آلات و کار، هزینه چرخه عمر (LCCA)، مهندسی ارزش (VE) و هزینه دوباره‌کاری',
    titleEn: 'Productivity Optimization, Life-Cycle Costing (LCCA), Value Engineering & COPQ',
    competencies: ['COMP-4'],
    prereqCodes: ['CM-1001'],
    crossFacultyPrereqs: [{ facultyId: 'fac12', labelFa: 'ریاضیات I1: بهینه‌سازی', labelEn: 'Math I1: Optimization' }],
    existingLessonId: 'f10_value_lcca',
    targetExecPhase: 12,
    status: 'active_core',
    linkedConstructionMode: 'earned_value',
    workshopNums: [10],
    keyRefs: ['RICS NRM 3 (2nd Ed.)', 'CII Best Practices'],
  },

  // Track K
  {
    code: 'CM-1101',
    trackId: 'K',
    level: 'L3',
    titleFa: 'مدیریت ریسک پروژه‌های عمرانی (ISO 31000): ماتریس احتمال–پیامد، مونت‌کارلو و ثبت ریسک',
    titleEn: 'Construction Risk Management (ISO 31000): Qualitative Matrix, Monte Carlo & Register',
    competencies: ['COMP-6', 'COMP-4'],
    prereqCodes: ['CM-102'],
    crossFacultyPrereqs: [{ facultyId: 'fac12', labelFa: 'ریاضیات H5: مونت‌کارلو', labelEn: 'Math H5: Monte Carlo' }],
    existingLessonId: 'f10_risk_mgmt',
    targetExecPhase: 12,
    status: 'active_core',
    linkedConstructionMode: 'cpm_pert',
    workshopNums: [6, 7],
    keyRefs: ['ISO 31000', 'PMBOK Risk'],
  },
  {
    code: 'CM-1102',
    trackId: 'K',
    level: 'L3',
    titleFa: 'مدیریت کیفیت (ISO 9001)، برنامه بازرسی و آزمون (ITP)، کنترل آماری بتن (ACI 214/INSO) و NCR',
    titleEn: 'Quality Systems (ISO 9001), Inspection & Test Plans (ITP), Statistical QC & NCR',
    competencies: ['COMP-6'],
    prereqCodes: ['CM-902'],
    existingLessonId: 'f10_qc',
    targetExecPhase: 12,
    status: 'active_core',
    linkedConstructionMode: 'safety_qc',
    workshopNums: [9],
    keyRefs: ['ISO 9001:2015', 'INSO 6044 & INSO 3132', 'نشریه ۵۵ ویرایش ۳'],
  },
  {
    code: 'CM-1103',
    trackId: 'K',
    level: 'L2',
    titleFa: 'ایمنی، بهداشت و محیط زیست کارگاه: مبحث ۱۲ (ویرایش ۵)، ISO 45001/14001 و OSHA TRIR/LTIFR',
    titleEn: 'Construction HSE & Sustainability: Code 12 (Rev. 5), ISO 45001/14001 & OSHA Metrics',
    competencies: ['COMP-6'],
    prereqCodes: ['CM-101'],
    existingLessonId: 'f10_hse',
    targetExecPhase: 12,
    status: 'active_core',
    linkedConstructionMode: 'safety_qc',
    workshopNums: [9],
    keyRefs: ['مبحث ۱۲ مقررات ملی (ویرایش ۵، آذر ۱۴۰۳)', 'OSHA 1926', 'UK HSE CDM 2015'],
  },

  // Track L
  {
    code: 'CM-1201',
    trackId: 'L',
    level: 'L3',
    titleFa: 'مبانی BIM، سطوح جزئیات (LOD 100–500)، محیط داده مشترک (CDE)، سری ISO 19650 و OpenBIM IFC',
    titleEn: 'BIM Foundations, LOD Standards, Common Data Environment (ISO 19650) & OpenBIM IFC',
    competencies: ['COMP-6'],
    prereqCodes: ['CM-102', 'CM-201'],
    existingLessonId: 'f10_modern',
    targetExecPhase: 13,
    status: 'active_core',
    linkedConstructionMode: 'takeoff_concrete',
    workshopNums: [10],
    keyRefs: ['ISO 19650-1/2', 'BIM Handbook 4th Ed. (2025)', 'buildingSMART IFC'],
  },
  {
    code: 'CM-1202',
    trackId: 'L',
    level: 'L4',
    titleFa: 'تداخل‌سنجی مدل‌ها، اتصال به WBS و زمان‌بندی (4D BIM)، برآورد 5D و محدودیت متره خودکار',
    titleEn: 'Clash Detection, WBS-Linked 4D Simulation, 5D Cost Integration & QTO Auditing',
    competencies: ['COMP-6', 'COMP-2'],
    prereqCodes: ['CM-1201', 'CM-801', 'CM-202'],
    existingLessonId: 'f10_bim_4d5d',
    targetExecPhase: 13,
    status: 'active_core',
    linkedConstructionMode: 'takeoff_concrete',
    workshopNums: [10],
    keyRefs: ['BIM Handbook 4th Ed.', 'UK BIM Framework'],
  },

  // Track M
  {
    code: 'CM-1301',
    trackId: 'M',
    level: 'L4',
    titleFa: 'راه‌اندازی (Commissioning)، تهیه نقشه‌های چون‌ساخت (As-Built) و مستندات نگهداری (O&M)',
    titleEn: 'Building Commissioning, As-Built Documentation & Operations/Maintenance Handover',
    competencies: ['COMP-1'],
    prereqCodes: ['CM-903', 'CM-1201'],
    existingLessonId: 'f10_commissioning',
    targetExecPhase: 11,
    status: 'active_core',
    linkedConstructionMode: 'safety_qc',
    workshopNums: [9, 10],
    keyRefs: ['نشریه ۵۵ ویرایش ۳ (جلد ۱ مستندسازی)', 'CMAA Standards'],
  },
  {
    code: 'CM-1302',
    trackId: 'M',
    level: 'L4',
    titleFa: 'تحویل موقت و قطعی، دوره تضمین و رفع نقص، مدیریت دارایی (NRM 3) و درس‌آموخته‌ها',
    titleEn: 'Provisional/Final Handover, Defect Liability Period, Asset Lifecycle (NRM 3) & Closeout',
    competencies: ['COMP-1', 'COMP-5'],
    prereqCodes: ['CM-1301', 'CM-702'],
    existingLessonId: 'f10_handover_dl',
    targetExecPhase: 11,
    status: 'active_core',
    linkedConstructionMode: 'earned_value',
    workshopNums: [5, 8],
    keyRefs: ['نشریه ۴۳۱۱ (ماده ۳۹ و ۴۱)', 'RICS NRM 3 (2021)'],
  },
];

export const FAC10_WORKSHOPS: Fac10WorkshopDef[] = [
  {
    num: 1,
    id: 'ws_01_qto',
    titleFa: 'کارگاه ۱ · متره کامل ساختمان',
    titleEn: 'Workshop 1 · Full Building Quantity Take-Off',
    targetExecPhase: 4,
    moduleCodes: ['CM-201', 'CM-202', 'CM-203', 'CM-204'],
    dataOriginLabelFa: 'نقشه آموزشی هماهنگ معماری–سازه',
    dataOriginLabelEn: 'Coordinated Educational Architectural/Structural Plans',
    deliverableFa: 'برگه ریزمتره، خلاصه متره، BBS آرماتور و کنترل مغایرت',
    deliverableEn: 'Detailed take-off, summary BoQ, rebar BBS & discrepancy audit',
    linkedConstructionMode: 'takeoff_concrete',
  },
  {
    num: 2,
    id: 'ws_02_estimate',
    titleFa: 'کارگاه ۲ · برآورد پروژه با فهرست‌بهای ۱۴۰۴',
    titleEn: 'Workshop 2 · Project Estimate via 1404 Price Lists',
    targetExecPhase: 6,
    moduleCodes: ['CM-301', 'CM-401', 'CM-402', 'CM-403'],
    dataOriginLabelFa: 'فهرست‌بهای ۱۴۰۴ + مقادیر کارگاه ۱',
    dataOriginLabelEn: 'Official 1404 Price List Structure + Workshop 1 QTO',
    deliverableFa: 'جدول برآورد مستند به مقدمه و تشخیص اقلام نیازمند تجزیه‌بها',
    deliverableEn: 'Priced BoQ with preamble citations & starred-item flags',
  },
  {
    num: 3,
    id: 'ws_03_unit_rate',
    titleFa: 'کارگاه ۳ · تجزیه‌بها و آنالیز نرخ واحد',
    titleEn: 'Workshop 3 · Unit-Rate Breakdown (Circular 96/1232579)',
    targetExecPhase: 5,
    moduleCodes: ['CM-302', 'CM-303'],
    dataOriginLabelFa: 'ساختار رسمی ۹۶/۱۲۳۲۵۷۹ + نرخ‌های فرضی/آموزشی',
    dataOriginLabelEn: 'Official 96/1232579 Templates + Hypothetical Training Rates',
    deliverableFa: 'آنالیز کارگر، ماشین‌آلات، مصالح، حمل و ضریب بالاسری قابل بازبینی',
    deliverableEn: 'Traceable resource unit-rate sheet with overhead analysis',
  },
  {
    num: 4,
    id: 'ws_04_escalation',
    titleFa: 'کارگاه ۴ · تعدیل آحاد بها',
    titleEn: 'Workshop 4 · Contract Price Escalation',
    targetExecPhase: 7,
    moduleCodes: ['CM-501', 'CM-502'],
    dataOriginLabelFa: 'دستورالعمل پایه ۱۰۱/۱۷۳۰۷۳ + شاخص آموزشی برچسب‌دار',
    dataOriginLabelEn: 'Instruction 101/173073 + Labeled Training Indices',
    deliverableFa: 'کاربرگ تعدیل فصلی با تفکیک مبالغ مشمول و غیرمشمول',
    deliverableEn: 'Auditable seasonal escalation certificate',
  },
  {
    num: 5,
    id: 'ws_05_billing',
    titleFa: 'کارگاه ۵ · صورت‌وضعیت و رسیدگی',
    titleEn: 'Workshop 5 · Interim & Final Progress Billing',
    targetExecPhase: 8,
    moduleCodes: ['CM-601', 'CM-602'],
    dataOriginLabelFa: 'مقادیر کارگاه ۱ و ۲ + کسورات قراردادی نمونه',
    dataOriginLabelEn: 'Workshops 1–2 Data + Sample Contract Deductions',
    deliverableFa: 'صورت‌وضعیت موقت، صورت‌جلسات، مصالح پای‌کار و کاربرگ رسیدگی',
    deliverableEn: 'Monthly payment certificate, backup logs & audit reconciliation',
  },
  {
    num: 6,
    id: 'ws_06_control',
    titleFa: 'کارگاه ۶ · کنترل پروژه (CPM، منحنی S و EVM)',
    titleEn: 'Workshop 6 · Project Planning, S-Curve & EVM',
    targetExecPhase: 10,
    moduleCodes: ['CM-102', 'CM-801', 'CM-802', 'CM-803'],
    dataOriginLabelFa: 'پروژه آموزشی ۱۴ فعالیتی و داده‌های پیشرفت فرضی',
    dataOriginLabelEn: '14-Activity Educational Schedule & Progress Updates',
    deliverableFa: 'شبکه مسیر بحرانی، تسطیح منابع، منحنی S، داشبورد EVM و برنامه جبرانی',
    deliverableEn: 'Critical path network, leveled baseline, S-curve, EVM & recovery plan',
    linkedConstructionMode: 'earned_value',
  },
  {
    num: 7,
    id: 'ws_07_tender',
    titleFa: 'کارگاه ۷ · مناقصه و ارزیابی پیشنهادها',
    titleEn: 'Workshop 7 · Tendering & Bid Evaluation',
    targetExecPhase: 9,
    moduleCodes: ['CM-303', 'CM-701', 'CM-702', 'CM-1101'],
    dataOriginLabelFa: 'اسناد مناقصه نمونه + ۳ پیشنهاد پیمانکار فرضی',
    dataOriginLabelEn: 'Sample Tender Package + 3 Hypothetical Contractor Bids',
    deliverableFa: 'جدول ارزیابی فنی–مالی، کنترل سقف تخفیف بالاسری و ماتریس ریسک',
    deliverableEn: 'Technical-commercial bid comparison & overhead compliance audit',
  },
  {
    num: 8,
    id: 'ws_08_claims',
    titleFa: 'کارگاه ۸ · مدیریت ادعا و تحلیل تأخیر',
    titleEn: 'Workshop 8 · Claims & Forensic Delay Analysis',
    targetExecPhase: 9,
    moduleCodes: ['CM-702', 'CM-703', 'CM-803'],
    dataOriginLabelFa: 'سناریوی آموزشی تأخیر و مکاتبات نمونه',
    dataOriginLabelEn: 'Educational Delay Scenario & Correspondence Pack',
    deliverableFa: 'لایحه تمدید مدت (EOT)، تحلیل هم‌زمانی تأخیر و مقایسه ۴۳۱۱/FIDIC',
    deliverableEn: 'EOT claim substantiation dossier & 4311/FIDIC notice check',
  },
  {
    num: 9,
    id: 'ws_09_site',
    titleFa: 'کارگاه ۹ · مدیریت کارگاه، کیفیت و HSE',
    titleEn: 'Workshop 9 · Site Layout, Fleet, QA/QC & HSE',
    targetExecPhase: 11,
    moduleCodes: ['CM-901', 'CM-902', 'CM-903', 'CM-1102', 'CM-1103'],
    dataOriginLabelFa: 'جانمایی سایت آموزشی + داده آمار ایمنی و بتن فرضی',
    dataOriginLabelEn: 'Sample Site Plan + Hypothetical HSE & Concrete Test Logs',
    deliverableFa: 'پلان تجهیز کارگاه، برنامه ITP، فرم NCR و گزارش روزانه کارگاه',
    deliverableEn: 'Site logistics plan, ITP checklist, NCR report & daily log',
    linkedConstructionMode: 'safety_qc',
  },
  {
    num: 10,
    id: 'ws_10_bim',
    titleFa: 'کارگاه ۱۰ · BIM 4D/5D و آشتی مقادیر',
    titleEn: 'Workshop 10 · 4D/5D BIM & Quantity Reconciliation',
    targetExecPhase: 13,
    moduleCodes: ['CM-1201', 'CM-1202', 'CM-1301'],
    dataOriginLabelFa: 'مدل آموزشی سازه/معماری + خروجی مقادیر نمونه',
    dataOriginLabelEn: 'Educational BIM Sample Quantities vs Manual Take-Off',
    deliverableFa: 'جدول نگاشت WBS-Model، گزارش Clash و آشتی مغایرت متره ۵ بعدی',
    deliverableEn: 'WBS-Model link sheet, clash log & 5D take-off variance audit',
    linkedConstructionMode: 'takeoff_concrete',
  },
];

export const FAC10_CAREER_ROLES: Fac10CareerRoleDef[] = [
  {
    id: 'role_tech_office',
    titleFa: 'کارشناس دفتر فنی',
    titleEn: 'Technical Office Engineer',
    focusFa: 'نقشه‌خوانی میان‌رشته‌ای، متره، دستورکار، صورت‌جلسه و ردیف‌یابی فهرست‌بها',
    focusEn: 'Blueprint coordination, quantity take-off, site instructions, minutes & Price Lists.',
    requiredModuleCodes: ['CM-101', 'CM-102', 'CM-201', 'CM-202', 'CM-203', 'CM-401', 'CM-402', 'CM-601', 'CM-902'],
    coreSkillsFa: ['خواندن همزمان نقشه‌های معماری، سازه و MEP', 'تنظیم ریزمتره و خلاصه متره بدون دوباره‌شماری', 'انطباق اجرا با نشریه ۵۵ ویرایش ۳'],
    coreSkillsEn: ['Multi-discipline drawing coordination', 'Overlap-free QTO sheets', 'Pub. 55 Rev. 3 compliance'],
    softwarePaidAndFreeFa: 'Excel (یا LibreOffice Calc آزاد) · Revit Viewer / Bonsai (آزاد)',
    softwarePaidAndFreeEn: 'Excel (or free LibreOffice Calc) · Revit Viewer / free Bonsai',
    keyDocumentsFa: ['فهرست‌بهای ۱۴۰۴ ابنیه و تأسیسات', 'نشریه ۵۵ ویرایش ۳', 'نشریه ۴۳۱۱'],
    keyDocumentsEn: ['1404 Building/MEP Price Lists', 'Publication 55 Rev. 3', 'Publication 4311'],
    portfolioArtifactFa: 'دفترچه کامل ریزمتره، صورت‌جلسه کارگاهی و پیش‌نویس صورت‌وضعیت یک طبقه',
    portfolioArtifactEn: 'Complete 1-story QTO workbook, site minutes & draft interim certificate',
  },
  {
    id: 'role_qs_estimator',
    titleFa: 'کارشناس متره و برآورد',
    titleEn: 'Quantity Surveyor & Estimator',
    focusFa: 'استخراج دقیق مقادیر خالص، لیست‌وفر BBS، طبقه‌بندی برآورد و گزارش مفروضات',
    focusEn: 'Net quantities, rebar BBS, multi-tier cost estimating & defensible assumptions reports.',
    requiredModuleCodes: ['CM-201', 'CM-202', 'CM-203', 'CM-204', 'CM-301', 'CM-401', 'CM-402', 'CM-403', 'CM-1202'],
    coreSkillsFa: ['تفکیک حجم خالص از پرت سفارشی', 'انتخاب مستند ردیف فهرست‌بها همراه بند مقدمه', 'برآورد قیاسی، پارامتریک و تفصیلی (AACE / NRM)'],
    coreSkillsEn: ['Net vs waste separation', 'Preamble-backed item citation', 'AACE 18R-97 & RICS NRM 1/2'],
    softwarePaidAndFreeFa: 'Excel / LibreOffice Calc · ابزارهای متره ۵ بعدی / Bonsai IFC',
    softwarePaidAndFreeEn: 'Excel / LibreOffice Calc · 5D QTO / free Bonsai IFC',
    keyDocumentsFa: ['فهارس ۱۴۰۴ ابنیه/راه/آب/تأسیسات', 'RICS NRM 1 & 2', 'AACE RP 18R-97'],
    keyDocumentsEn: ['1404 Price Lists (8 trades)', 'RICS NRM 1 & 2', 'AACE RP 18R-97'],
    portfolioArtifactFa: 'فایل جامع متره، لیست‌وفر آرماتور و برآورد پایه پیش از مناقصه با تحلیل مغایرت',
    portfolioArtifactEn: 'Full pre-tender QTO, BBS tonnage & priced BoQ with variance notes',
  },
  {
    id: 'role_unit_rate',
    titleFa: 'کارشناس تجزیه‌بها',
    titleEn: 'Unit-Rate & Cost Analyst',
    focusFa: 'آنالیز قیمت کارگر، ماشین‌آلات، مصالح، حمل و ضریب بالاسری برای آیتم‌های ستاره‌دار و مناقصه',
    focusEn: 'Decomposing labor, plant, materials, haul & overhead for starred items and tenders.',
    requiredModuleCodes: ['CM-301', 'CM-302', 'CM-303', 'CM-401', 'CM-403', 'CM-901', 'CM-1002'],
    coreSkillsFa: ['تفکیک نرخ واقعی بازار از مبنای فهرست‌بها', 'تنظیم جداول ۱ تا ۶ بخشنامه ۹۶/۱۲۳۲۵۷۹', 'کنترل سقف مجاز تخفیف ۱۰٪ بالاسری'],
    coreSkillsEn: ['Market vs Price List rate distinction', 'Circular 96/1232579 Tables 1–6', 'Overhead discount cap check'],
    softwarePaidAndFreeFa: 'Excel / LibreOffice Calc · جداول آنالیز تعاملی دانشکده',
    softwarePaidAndFreeEn: 'Excel / LibreOffice Calc · Built-in unit-rate analyzer',
    keyDocumentsFa: ['بخشنامه ۹۶/۱۲۳۲۵۷۹ و پیوست ۳', 'فهارس ۱۴۰۴', 'Peurifoy Equipment Methods'],
    keyDocumentsEn: ['Circular 96/1232579', '1404 Price Lists', 'Peurifoy 10th Ed.'],
    portfolioArtifactFa: 'آنالیز ۵ ردیف ستاره‌دار غیرفهرست‌بهایی همراه گزارش تحلیل حساسیت قیمت مصالح',
    portfolioArtifactEn: '5 starred non-schedule unit-rate sheets with price sensitivity report',
  },
  {
    id: 'role_billing_escalation',
    titleFa: 'کارشناس صورت‌وضعیت و تعدیل',
    titleEn: 'Billing & Escalation Specialist',
    focusFa: 'رسیدگی صورت‌وضعیت موقت و قطعی، مصالح پای‌کار، سپرده‌ها و محاسبه تعدیل فصلی',
    focusEn: 'Auditing interim/final certificates, materials on site, retention & price escalation.',
    requiredModuleCodes: ['CM-401', 'CM-402', 'CM-501', 'CM-502', 'CM-601', 'CM-602', 'CM-702'],
    coreSkillsFa: ['تشخیص مبالغ مشمول و غیرمشمول تعدیل', 'قفل نسخه مبنای پیمان و دوره شاخص', 'بستن حساب قطعی و آزادسازی تضامین'],
    coreSkillsEn: ['Escalation-eligible scope isolation', 'Contract base-year locking', 'Final account closure'],
    softwarePaidAndFreeFa: 'Excel / LibreOffice Calc · جدول شاخص و کاربرگ تعدیل',
    softwarePaidAndFreeEn: 'Excel / LibreOffice Calc · Escalation worksheet engine',
    keyDocumentsFa: ['دستورالعمل تعدیل ۱۰۱/۱۷۳۰۷۳', 'نشریه ۴۳۱۱ (ماده ۲۹–۴۱)', 'فهارس ۱۴۰۴'],
    keyDocumentsEn: ['Instruction 101/173073', 'Publication 4311', '1404 Price Lists'],
    portfolioArtifactFa: 'پکیج صورت‌وضعیت موقت + کاربرگ تعدیل ۴ دوره با ردیابی کسورات و پیش‌پرداخت',
    portfolioArtifactEn: 'Interim billing dossier + 4-quarter auditable escalation calculation',
  },
  {
    id: 'role_planner_control',
    titleFa: 'کارشناس برنامه‌ریزی و کنترل پروژه',
    titleEn: 'Planning & Project Control Engineer',
    focusFa: 'طراحی WBS، شبکه CPM/PERT، تسطیح منابع، منحنی S، مدیریت ارزش کسب‌شده (EVM) و جبرانی',
    focusEn: 'WBS, PDM/CPM networks, resource leveling, S-curves, EVM & recovery scheduling.',
    requiredModuleCodes: ['CM-102', 'CM-801', 'CM-802', 'CM-803', 'CM-901', 'CM-1001', 'CM-1202'],
    coreSkillsFa: ['تشخیص مسیر بحرانی و شناوری آزاد/کل', 'محاسبه CPI، SPI، EAC و TCPI', 'طراحی برنامه جبرانی و گزارش مدیریتی'],
    coreSkillsEn: ['Critical path & float diagnostics', 'CPI/SPI/EAC/TCPI analysis', 'Recovery schedule design'],
    softwarePaidAndFreeFa: 'Primavera P6 / MS Project / جایگزین آزاد ProjectLibre · Power BI Desktop (رایگان)',
    softwarePaidAndFreeEn: 'Primavera P6 / MS Project / free ProjectLibre · free Power BI Desktop',
    keyDocumentsFa: ['PMBOK 8th Ed.', 'PMI Practice Standard for Scheduling', 'AACE RP 29R-03'],
    keyDocumentsEn: ['PMBOK 8th Ed.', 'PMI Scheduling Standard', 'AACE RP 29R-03'],
    portfolioArtifactFa: 'برنامه زمان‌بندی Baseline + داشبورد ماهانه S-Curve/EVM و تحلیل ریسک تأخیر',
    portfolioArtifactEn: 'Baseline schedule file + monthly S-Curve/EVM dashboard & recovery plan',
  },
  {
    id: 'role_contracts_claims',
    titleFa: 'کارشناس قراردادها و پیمان',
    titleEn: 'Contracts & Claims Specialist',
    focusFa: 'مناقصات، تفسیر شرایط عمومی/خصوصی ۴۳۱۱ و EPC، مکاتبات اخطار، تمدید مدت (EOT) و دعاوی',
    focusEn: 'Tendering, 4311 & EPC interpretation, formal notices, EOT substantiation & FIDIC claims.',
    requiredModuleCodes: ['CM-101', 'CM-601', 'CM-602', 'CM-701', 'CM-702', 'CM-703', 'CM-803', 'CM-1302'],
    coreSkillsFa: ['تفکیک حکم قانون از شرایط خصوصی پیمان', 'ثبت وقایع، اخطارهای زمانی و لایحه تأخیر', 'مقایسه ساختاری ۴۳۱۱، EPC و FIDIC 2017'],
    coreSkillsEn: ['General vs Particular conditions boundaries', 'Contemporaneous records & EOT', '4311/EPC vs FIDIC comparison'],
    softwarePaidAndFreeFa: 'واژه‌پرداز + Excel/LibreOffice + ابزار تحلیل شبکه تاخیرات',
    softwarePaidAndFreeEn: 'Word processor + Excel/LibreOffice + delay-impact schedule tracker',
    keyDocumentsFa: ['نظام فنی ۲۵۲۵۴', 'نشریه ۴۳۱۱', 'همسان EPC ۱۴۰۳/۳۷۰۳۰۹', 'FIDIC 2017 & SCL Protocol'],
    keyDocumentsEn: ['Decree 25254', 'Pub. 4311', 'EPC 1403/370309', 'FIDIC 2017 & SCL Protocol'],
    portfolioArtifactFa: 'پرونده شبیه‌سازی‌شده لایحه EOT، ارزیابی ۳ پیشنهاد مناقصه و پیش‌نویس اخطار قراردادی',
    portfolioArtifactEn: 'Simulated EOT claim dossier, 3-bid evaluation memo & formal notice letter',
  },
  {
    id: 'role_site_superintendent',
    titleFa: 'سرپرست کارگاه',
    titleEn: 'Site Superintendent',
    focusFa: 'جانمایی تجهیز کارگاه، هماهنگی اکیپ‌ها و ماشین‌آلات، ITP کنترل کیفیت و ایمنی روزانه HSE',
    focusEn: 'Site logistics, crew/equipment productivity, ITP hold points, Lean PPC & daily HSE.',
    requiredModuleCodes: ['CM-101', 'CM-901', 'CM-902', 'CM-903', 'CM-1102', 'CM-1103', 'CM-1301'],
    coreSkillsFa: ['بالانس ناوگان خاکی و حذف زمان بیکاری', 'کنترل نقاط توقف اجرا (نشریه ۵۵ ویرایش ۳)', 'پایش TRIR و مبحث ۱۲ ویرایش پنجم'],
    coreSkillsEn: ['Loader-hauler cycle matching', 'Hold-point inspection (Pub. 55)', 'Code 12 Rev. 5 & TRIR audit'],
    softwarePaidAndFreeFa: 'چک‌لیست موبایل کارگاه + Excel / LibreOffice + آزمایشگاه ابزار ۲۶',
    softwarePaidAndFreeEn: 'Mobile site checklist + Excel / LibreOffice + Tool #26 Labs',
    keyDocumentsFa: ['نشریه ۵۵ تجدیدنظر سوم (۱۴۰۳)', 'مبحث ۱۲ ویرایش پنجم (۱۴۰۳)', 'INSO 3132/6044/389'],
    keyDocumentsEn: ['Pub. 55 Rev. 3 (1403)', 'Nat. Code 12 Rev. 5 (1403)', 'INSO 3132/6044/389'],
    portfolioArtifactFa: 'پلان تجهیز کارگاه، گزارش یک روز عملیاتی، فرم عدم انطباق (NCR) و چک‌لیست تحویل',
    portfolioArtifactEn: 'Site layout sketch, full daily report, NCR corrective form & handover checklist',
  },
  {
    id: 'role_project_manager',
    titleFa: 'مدیر پروژه',
    titleEn: 'Construction Project Manager',
    focusFa: 'یکپارچه‌سازی زمان، هزینه، کیفیت، قرارداد، ریسک ذی‌نفعان و تحویل بهره‌برداری',
    focusEn: 'Integrating schedule, cost, risk, stakeholder alignment, contracts & final closeout.',
    requiredModuleCodes: ['CM-101', 'CM-102', 'CM-303', 'CM-702', 'CM-803', 'CM-1001', 'CM-1002', 'CM-1101', 'CM-1302'],
    coreSkillsFa: ['تصمیم‌گیری توازن زمان–هزینه (Time-Cost Trade-off)', 'مدیریت ریسک و جریان نقدی کلان', 'راهبری جلسات و حل اختلاف قراردادی'],
    coreSkillsEn: ['Time-cost crashing trade-offs', 'Portfolio cash-flow & risk governance', 'Executive dispute avoidance'],
    softwarePaidAndFreeFa: 'Power BI Desktop (رایگان) / داشبورد وب · ProjectLibre / MS Project',
    softwarePaidAndFreeEn: 'Free Power BI Desktop / Web dashboards · ProjectLibre / MS Project',
    keyDocumentsFa: ['PMBOK 8th Ed.', 'ISO 21502 & ISO 31000', 'نظام فنی و اجرایی + نشریه ۴۳۱۱'],
    keyDocumentsEn: ['PMBOK 8th Ed.', 'ISO 21502 & 31000', 'Decree 25254 & Pub. 4311'],
    portfolioArtifactFa: 'داشبورد یکپارچه مدیریتی وضعیت پروژه، ماتریس ریسک کمی و گزارش تحویل نهایی',
    portfolioArtifactEn: 'Executive project health dashboard, risk register & closeout lessons-learned report',
  },
  {
    id: 'role_bim_4d5d',
    titleFa: 'کارشناس BIM 4D/5D',
    titleEn: 'BIM 4D/5D Coordinator',
    focusFa: 'هماهنگی مدل در CDE (`ISO 19650`)، تشخیص تداخل، شبیه‌سازی زمان 4D و آشتی متره 5D',
    focusEn: 'CDE management (ISO 19650), clash coordination, 4D sequencing & 5D QTO verification.',
    requiredModuleCodes: ['CM-201', 'CM-202', 'CM-801', 'CM-802', 'CM-1201', 'CM-1202', 'CM-1301'],
    coreSkillsFa: ['مدیریت سطوح LOD 100–500 و تبادل IFC', 'نگاشت دقیق اشیاء مدل به ساختار WBS', 'شناسایی محدودیت‌ها و خطاهای متره خودکار'],
    coreSkillsEn: ['LOD 100–500 & open IFC', 'Model-to-WBS object mapping', 'Auditing automated QTO blind spots'],
    softwarePaidAndFreeFa: 'Revit / Navisworks (لایسنس دانشجویی ۱ ساله) یا جایگزین کراس‌پلتفرم آزاد Bonsai / IfcOpenShell',
    softwarePaidAndFreeEn: 'Revit / Navisworks (1-yr Student License) or free FOSS Bonsai / IfcOpenShell',
    keyDocumentsFa: ['سری ISO 19650-1/2', 'buildingSMART IFC', 'BIM Handbook 4th Ed. (2025)'],
    keyDocumentsEn: ['ISO 19650-1/2', 'buildingSMART IFC', 'BIM Handbook 4th Ed.'],
    portfolioArtifactFa: 'گزارش Clash میان‌رشته‌ای + ماتریس تطبیق متره ۵ بعدی مدل با متره دستی کارگاه ۱',
    portfolioArtifactEn: 'Multi-trade clash log + 5D model vs manual take-off reconciliation sheet',
  },
  {
    id: 'role_cost_control',
    titleFa: 'کارشناس کنترل هزینه',
    titleEn: 'Cost Control Engineer',
    focusFa: 'کنترل بودجه، تعهدات مالی، هزینه واقعی، پیش‌بینی EAC/TCPI، مهندسی ارزش و هزینه چرخه عمر',
    focusEn: 'Budget tracking, commitments, AC vs EV variance, EAC/TCPI, Value Engineering & LCCA.',
    requiredModuleCodes: ['CM-301', 'CM-302', 'CM-303', 'CM-803', 'CM-1001', 'CM-1002', 'CM-1101'],
    coreSkillsFa: ['تفکیک تعهدات (Commitments) از پرداخت واقعی', 'تحلیل انحراف هزینه کارگاه و پیش‌بینی EAC', 'ارزیابی مهندسی ارزش و LCCA'],
    coreSkillsEn: ['Commitment vs AC cash tracking', 'EAC/TCPI cost variance diagnostics', 'Value Engineering & LCCA'],
    softwarePaidAndFreeFa: 'Excel / LibreOffice Calc · Power BI Desktop (رایگان)',
    softwarePaidAndFreeEn: 'Excel / LibreOffice Calc · free Power BI Desktop',
    keyDocumentsFa: ['AACE RP 10S-90 / 18R-97', 'بخشنامه ۹۶/۱۲۳۲۵۷۹', 'RICS NRM 1 & 3'],
    keyDocumentsEn: ['AACE RP 10S-90 / 18R-97', 'Circular 96/1232579', 'RICS NRM 1 & 3'],
    portfolioArtifactFa: 'گزارش ماهانه کنترل هزینه، تحلیل جریان نقدی و پیشنهاد بهینه‌سازی هزینه پروژه',
    portfolioArtifactEn: 'Monthly cost-control pack, cash-flow forecast & value-engineering brief',
  },
];

export const FAC10_VERIFIED_SOURCES: Fac10VerifiedSourceCard[] = [
  {
    id: 'src_ir_nezam_25254',
    region: 'IR',
    category: 'contract',
    titleFa: 'آیین‌نامه نظام فنی و اجرایی یکپارچه کشور (ماده ۳۴)',
    titleEn: 'National Unified Technical & Executive System Regulation',
    codeOrIsbn: 'مصوبه ۲۵۲۵۴/ت ۵۷۶۹۷ هـ',
    issuerFa: 'هیئت وزیران / سازمان برنامه و بودجه',
    issuerEn: 'Council of Ministers / Plan & Budget Org (PBO)',
    editionYearFa: 'مصوب ۱۴۰۰/۰۲/۰۵ · ابلاغ ۱۴۰۰/۰۳/۰۸',
    editionYearEn: 'Approved 1400/02/05 SH',
    validityStatus: 'active',
    validityLabelFa: 'معتبر و لازم‌الاجرا',
    validityLabelEn: 'Active & Binding',
    officialUrl: 'https://nezamfanni.ir',
    verifiedDate: '2026-12-08',
    noteFa: 'حاکم بر طرح‌های تملک دارایی‌های سرمایه‌ای و دستگاه‌های اجرایی ماده ۵.',
    noteEn: 'Governs public capital development projects in Iran.',
  },
  {
    id: 'src_ir_fh_abnieh_1404',
    region: 'IR',
    category: 'pricelist',
    titleFa: 'فهرست‌بهای واحد پایه رشته ابنیه (نسخه ۱۴۰۴)',
    titleEn: 'Base Unit Price List — Building Works (1404 Edition)',
    codeOrIsbn: '۱۴۰۳/۷۴۲۹۴۸ (ضابطه 03030723)',
    issuerFa: 'سازمان برنامه و بودجه کشور',
    issuerEn: 'Plan & Budget Organization (PBO)',
    editionYearFa: 'سال ۱۴۰۴ (ابلاغ ۱۴۰۳/۱۲/۲۹)',
    editionYearEn: '1404 SH (Issued 1403/12/29)',
    validityStatus: 'active',
    validityLabelFa: 'آخرین نسخه کامل راستی‌آزمایی‌شده',
    validityLabelEn: 'Latest Verified Complete Edition',
    officialUrl: 'https://nezamfanni.ir',
    verifiedDate: '2026-12-08',
    noteFa: 'تا ۱۴۰۵/۰۹/۱۷ ابلاغ کامل فهارس ۱۴۰۵ با تأخیر مواجه بوده و ۱۴۰۴ مبنای معتبر فعلی است؛ همراه ۷ رشته دیگر (راه ۷۴۴۴۶۱، مکانیک ۷۴۳۵۹۳، برق ۷۴۳۷۱۶، خطوط آب ۷۴۴۰۷۰، توزیع ۷۴۳۲۴۴، فاضلاب ۷۴۴۱۵۰، آبیاری ۷۴۳۱۶۹).',
    noteEn: 'Latest complete verified edition across 8 major disciplines; 1405 full release experienced approval delay.',
  },
  {
    id: 'src_ir_unit_rate_96',
    region: 'IR',
    category: 'adjustment',
    titleFa: 'دستورالعمل نحوه ارائه تجزیه‌بها و ضریب بالاسری',
    titleEn: 'Unit-Rate Price Breakdown & Overhead Coefficient Instruction',
    codeOrIsbn: 'بخشنامه ۹۶/۱۲۳۲۵۷۹',
    issuerFa: 'سازمان برنامه و بودجه کشور',
    issuerEn: 'Plan & Budget Organization (PBO)',
    editionYearFa: '۱۳۹۶/۰۳/۳۱',
    editionYearEn: '1396/03/31 SH',
    validityStatus: 'active',
    validityLabelFa: 'معتبر و ملاک عمل',
    validityLabelEn: 'Active Standard',
    officialUrl: 'https://nezamfanni.ir',
    verifiedDate: '2026-12-08',
    noteFa: 'شامل جداول ۱ تا ۶ و ضریب بالاسری ۱.۳۰ (عمرانی مناقصه) و ۱.۴۱ (غیرعمرانی) با سقف تخفیف ۱۰٪ (حداقل ۱.۱۷).',
    noteEn: 'Defines Tables 1–6 and overhead multipliers (1.30 / 1.41) with 10% max bid discount cap.',
  },
  {
    id: 'src_ir_adjustment_101',
    region: 'IR',
    category: 'adjustment',
    titleFa: 'دستورالعمل نحوه تعدیل آحاد بهای پیمان‌ها (سند پایه)',
    titleEn: 'Contract Price Escalation Instruction (Base Circular)',
    codeOrIsbn: 'بخشنامه ۱۰۱/۱۷۳۰۷۳',
    issuerFa: 'سازمان مدیریت و برنامه‌ریزی وقت / س.ب.ب',
    issuerEn: 'Management & Planning Org / PBO',
    editionYearFa: '۱۳۸۲/۰۹/۱۵ + شاخص‌های فصلی',
    editionYearEn: '1382/09/15 SH + Quarterly Indices',
    validityStatus: 'active',
    validityLabelFa: 'سند پایه معتبر',
    validityLabelEn: 'Valid Base Instruction',
    officialUrl: 'https://nezamfanni.ir',
    verifiedDate: '2026-12-08',
    noteFa: 'شماره دقیق بخشنامه الحاقیه مهر ۱۴۰۵ تا زمان مشاهده متن رسمی در nezamfanni.ir به‌صورت شفاف قید نشده است.',
    noteEn: 'Base escalation instruction; exact Mehr 1405 addendum number flagged pending direct portal inspection.',
  },
  {
    id: 'src_ir_4311_epc',
    region: 'IR',
    category: 'contract',
    titleFa: 'موافقت‌نامه و شرایط عمومی پیمان (نشریه ۴۳۱۱) + همسان جدید EPC',
    titleEn: 'General Conditions of Contract (Pub. 4311) & Updated Industrial EPC',
    codeOrIsbn: '۴۳۱۱ (۱۰۲/۱۰۸۸۵۴/۸۴۲) · EPC (۱۴۰۳/۳۷۰۳۰۹)',
    issuerFa: 'سازمان برنامه و بودجه کشور',
    issuerEn: 'Plan & Budget Organization (PBO)',
    editionYearFa: '۴۳۱۱: ۱۳۷۸/۰۳/۰۳ (اصلاحیه ۱۳۹۸) · EPC: ۱۴۰۳/۰۷/۲۸',
    editionYearEn: '4311: 1378 SH · EPC Amend.: 1403 SH',
    validityStatus: 'active',
    validityLabelFa: 'معتبر (جایگزین نشریه ۵۴۹۰ قدیمی)',
    validityLabelEn: 'Active (Replaces legacy Pub. 5490)',
    officialUrl: 'https://nezamfanni.ir',
    verifiedDate: '2026-12-08',
    noteFa: 'نشریه ۴۳۱۱ ویژه پیمان‌های سه‌عاملی؛ نشریه ۵۴۹۰ قدیمی منسوخ و با نسخه ۱۴۰۲/۱۴۰۳ جایگزین شده است.',
    noteEn: 'Pub. 4311 governs 3-party contracts; legacy Pub. 5490 superseded by 1402/1403 EPC conditions.',
  },
  {
    id: 'src_ir_pub55_rev3',
    region: 'IR',
    category: 'spec_hse',
    titleFa: 'نشریه ۵۵ — مشخصات فنی عمومی کارهای ساختمانی (تجدیدنظر سوم)',
    titleEn: 'Publication 55 — General Technical Specifications for Building Works (Rev. 3)',
    codeOrIsbn: 'بخشنامه ۱۴۰۳/۵۶۹۴۵۰ (۱۰ جلد)',
    issuerFa: 'مرکز تحقیقات راه، مسکن و شهرسازی / س.ب.ب',
    issuerEn: 'BHRC / Plan & Budget Organization',
    editionYearFa: 'ابلاغ ۱۴۰۳/۱۱/۰۳ · اجرا از ۱۴۰۴/۰۴/۰۱',
    editionYearEn: 'Issued 1403/11/03 · Effective 1404/04/01 SH',
    validityStatus: 'active',
    validityLabelFa: 'معتبر (نسخه ۱۳۸۳ برای کار جدید منسوخ)',
    validityLabelEn: 'Active (1383 Rev. 2 Superseded)',
    officialUrl: 'https://bhrc.ac.ir',
    verifiedDate: '2026-12-08',
    noteFa: 'همراه نشریه ۱۰۱ آرا تجدیدنظر سوم (۳۴۸۷۰۱/۱۴۰۴) جایگزین کامل نسخه‌های ۱۳۸۲ و ۱۳۸۳ شده است.',
    noteEn: 'Alongside Pub. 101 Rev. 3 (1404), supersedes 1383 editions for new contracts.',
  },
  {
    id: 'src_ir_code12_v5',
    region: 'IR',
    category: 'spec_hse',
    titleFa: 'مبحث دوازدهم مقررات ملی ساختمان (ایمنی، بهداشت و محیط زیست در اجرا)',
    titleEn: 'Iranian National Building Code — Part 12 (Construction HSE)',
    codeOrIsbn: 'ویرایش پنجم (۱۱ فصل)',
    issuerFa: 'دفتر مقررات ملی ساختمان · وزارت راه و شهرسازی',
    issuerEn: 'Office of National Building Regulations (MRUD)',
    editionYearFa: 'آذر ۱۴۰۳ + استعلام‌های ۱۴۰۴',
    editionYearEn: 'Azar 1403 SH (5th Edition)',
    validityStatus: 'active',
    validityLabelFa: 'معتبر و لازم‌الاجرا',
    validityLabelEn: 'Active & Mandatory',
    officialUrl: 'https://inbr.ir',
    verifiedDate: '2026-12-08',
    noteFa: 'جایگزین ویرایش ۱۳۹۲؛ شامل استانداردهای ملی INSO 3132 (میلگرد)، INSO 6044 (بتن) و INSO 389 (سیمان).',
    noteEn: 'Replaces 1392 edition; paired with INSO 3132, 6044, and 389 material standards.',
  },
  {
    id: 'src_intl_pmbok8',
    region: 'INTL',
    category: 'standard',
    titleFa: 'راهنمای گستره دانش مدیریت پروژه (PMBOK 8th) + استاندارد زمان‌بندی',
    titleEn: 'PMI PMBOK® Guide (8th Ed.) & Practice Standard for Scheduling (3rd Ed.)',
    codeOrIsbn: 'ISBN 978-1-62825-829-5',
    issuerFa: 'مؤسسه مدیریت پروژه (PMI)',
    issuerEn: 'Project Management Institute (PMI)',
    editionYearFa: '۲۰۲۵/۲۰۲۶ (مکمل ویرایش هفتم ۲۰۲۱)',
    editionYearEn: '2025/2026 Print',
    validityStatus: 'active',
    validityLabelFa: 'پولی / رایگان برای اعضا',
    validityLabelEn: 'Commercial / Member Access',
    officialUrl: 'https://www.pmi.org',
    verifiedDate: '2026-12-08',
    noteFa: 'مرجع اصلی مبانی WBS، مدیریت محدوده، ریسک، زمان‌بندی و EVM.',
    noteEn: 'Primary global reference for WBS, scheduling, risk & EVM principles.',
  },
  {
    id: 'src_intl_fidic_scl',
    region: 'INTL',
    category: 'contract',
    titleFa: 'قراردادهای FIDIC 2017 (چاپ ۲۰۲۲) و پروتکل تأخیر و اختلال SCL',
    titleEn: 'FIDIC Rainbow Suite 2017 (2022 Reprint) & SCL Delay Protocol (2nd Ed.)',
    codeOrIsbn: 'FIDIC Red/Yellow/Silver · SCL 2017',
    issuerFa: 'فدراسیون بین‌المللی مهندسان مشاور / انجمن حقوق ساخت',
    issuerEn: 'FIDIC & Society of Construction Law (UK)',
    editionYearFa: 'FIDIC 2022 · SCL 2017 (رایگان رسمی)',
    editionYearEn: 'FIDIC 2022 Reprint · SCL Feb 2017',
    validityStatus: 'active',
    validityLabelFa: 'FIDIC پولی · SCL دانلود رسمی رایگان',
    validityLabelEn: 'FIDIC Licensed · SCL Official Free PDF',
    officialUrl: 'https://www.scl.org.uk/resources/delay-disruption-protocol',
    verifiedDate: '2026-12-08',
    noteFa: 'مرجع تطبیقی Variations، EOT و Notices بدون فرض یکسانی آثار حقوقی با نشریه ۴۳۱۱.',
    noteEn: 'Comparative claim/delay benchmark paired strictly without equating legal regimes to Pub. 4311.',
  },
  {
    id: 'src_intl_rics_aace_iso',
    region: 'INTL',
    category: 'standard',
    titleFa: 'قواعد متره RICS NRM 1-3، توصیه‌های AACE و سری ISO 19650 / 9001 / 45001',
    titleEn: 'RICS NRM 1–3, AACE RPs (18R-97/29R-03) & ISO 19650 / 9001 / 45001 / 31000',
    codeOrIsbn: 'NRM 2021–22 · AACE · ISO',
    issuerFa: 'RICS / AACE International / ISO',
    issuerEn: 'RICS / AACE / ISO',
    editionYearFa: 'نسخه‌های جاری تأییدشده ۲۰۲۶',
    editionYearEn: 'Current Active Editions (2026)',
    validityStatus: 'active',
    validityLabelFa: 'NRM عمومی · ISO/AACE اشتراکی',
    validityLabelEn: 'NRM Public · ISO/AACE Subscription',
    officialUrl: 'https://www.rics.org',
    verifiedDate: '2026-12-08',
    noteFa: 'همراه کتاب آزاد پروژه دانشگاه CMU (Hendrickson) و منابع رایگان OSHA 1926 و buildingSMART.',
    noteEn: 'Complemented by free CMU Hendrickson web textbook, OSHA 1926 & buildingSMART IFC.',
  },
];
