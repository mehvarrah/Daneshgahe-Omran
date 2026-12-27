import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  GitCompare,
  Lock,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  computeFac10DashboardSnapshot,
  toggleFac10WorkshopDone,
} from '../../lib/construction/fac10_progress';

export type ConstructionPriceListTab =
  | 'pl_explorer_1404'
  | 'pl_workshop2_boq'
  | 'pl_mismatch_audit'
  | 'pl_version_diff';

interface ConstructionPriceListLabProps {
  langMode: LangMode;
  defaultTab?: ConstructionPriceListTab;
  onOpenCalculatorMode?: () => void;
  embeddedInWorkshop?: boolean;
}

type DisciplineId =
  | 'ALL'
  | 'abnieh_742948'
  | 'rah_744461'
  | 'mech_743593'
  | 'elec_743716'
  | 'water_trans_744070'
  | 'water_dist_743244'
  | 'sewer_744150'
  | 'irrig_743169';

interface DisciplineMeta {
  id: Exclude<DisciplineId, 'ALL'>;
  circular: string;
  issueDate: string;
  titleFa: string;
  titleEn: string;
  scopeFa: string;
  scopeEn: string;
}

const DISCIPLINES_1404: DisciplineMeta[] = [
  {
    id: 'abnieh_742948',
    circular: '۱۴۰۳/۷۴۲۹۴۸ (ضابطه 03030723)',
    issueDate: '۱۴۰۳/۱۲/۲۹',
    titleFa: 'ابنیه ۱۴۰۴',
    titleEn: 'Building 1404',
    scopeFa: 'خاک‌برداری ساختمانی، بتن، قالب، آرماتور، اسکلت فلزی، عایق، دیوار و نازک‌کاری',
    scopeEn: 'Building earthwork, RC concrete, formwork, steel, masonry, insulation & finishes',
  },
  {
    id: 'rah_744461',
    circular: '۱۴۰۳/۷۴۴۴۶۱',
    issueDate: '۱۴۰۳/۱۲/۲۹',
    titleFa: 'راه، راه‌آهن و فرودگاه ۱۴۰۴',
    titleEn: 'Highway, Rail & Airport 1404',
    scopeFa: 'خاک‌برداری و خاک‌ریزی جاده، زیراساس، اساس، قیرپاشی، آسفالت و ابنیه فنی',
    scopeEn: 'Roadway grading, subbase, base, prime coat, hot-mix asphalt & culverts',
  },
  {
    id: 'mech_743593',
    circular: '۱۴۰۳/۷۴۳۵۹۳',
    issueDate: '۱۴۰۳/۱۲/۲۹',
    titleFa: 'تأسیسات مکانیکی ۱۴۰۴',
    titleEn: 'Mechanical MEP 1404',
    scopeFa: 'لوله‌کشی آب و فاضلاب داخلی، گرمایش، تهویه مطبوع، موتورخانه و عایق لوله',
    scopeEn: 'Building plumbing, HVAC ducting, boiler/chiller plant & pipe insulation',
  },
  {
    id: 'elec_743716',
    circular: '۱۴۰۳/۷۴۳۷۱۶',
    issueDate: '۱۴۰۳/۱۲/۲۹',
    titleFa: 'تأسیسات برقی ۱۴۰۴',
    titleEn: 'Electrical MEP 1404',
    scopeFa: 'سیم و کابل، سینی کابل، تابلوهای فشار ضعیف/متوسط، روشنایی و ارتینگ',
    scopeEn: 'Power cabling, cable trays, switchgear panels, lighting & earthing',
  },
  {
    id: 'water_trans_744070',
    circular: '۱۴۰۳/۷۴۴۰۷۰',
    issueDate: '۱۴۰۳/۱۲/۲۹',
    titleFa: 'خطوط انتقال آب ۱۴۰۴',
    titleEn: 'Water Transmission 1404',
    scopeFa: 'لوله‌های قطور فولادی/داکتیل/GRP، بلوک مهار، حوضچه شیرآلات و حفاظت کاتدیک',
    scopeEn: 'Large trunk mains (steel/DI/GRP), thrust blocks, valve chambers & cathodic protection',
  },
  {
    id: 'water_dist_743244',
    circular: '۱۴۰۳/۷۴۳۲۴۴',
    issueDate: '۱۴۰۳/۱۲/۲۹',
    titleFa: 'شبکه توزیع آب ۱۴۰۴',
    titleEn: 'Water Distribution 1404',
    scopeFa: 'لوله‌گذاری شبکه شهری پلی‌اتیلن/چدن، انشعابات، شیرفلکه و تست فشار شبکه',
    scopeEn: 'Urban PE/DI distribution grids, service taps, hydrants & hydrostatic testing',
  },
  {
    id: 'sewer_744150',
    circular: '۱۴۰۳/۷۴۴۱۵۰',
    issueDate: '۱۴۰۳/۱۲/۲۹',
    titleFa: 'شبکه جمع‌آوری فاضلاب ۱۴۰۴',
    titleEn: 'Sewerage Collection 1404',
    scopeFa: 'ترانشه عمیق و سپرکوبی، لوله‌گذاری ثقلی شیب‌دار، منهول و تست نشت',
    scopeEn: 'Deep shored trenches, gravity sewer laying, manholes & leakage testing',
  },
  {
    id: 'irrig_743169',
    circular: '۱۴۰۳/۷۴۳۱۶۹',
    issueDate: '۱۴۰۳/۱۲/۲۹',
    titleFa: 'آبیاری و زهکشی ۱۴۰۴',
    titleEn: 'Irrigation & Drainage 1404',
    scopeFa: 'کانال‌های بتنی ذوزنقه‌ای، دریچه‌های آبگیر و لوله‌های زهکش کشاورزی',
    scopeEn: 'Lined irrigation canals, turnout gates & subsurface drainage pipes',
  },
];

interface TrainingScheduleTemplate {
  id: string;
  disciplineId: Exclude<DisciplineId, 'ALL'>;
  sampleRefCode: string;
  chapterFa: string;
  chapterEn: string;
  titleFa: string;
  titleEn: string;
  unit: string;
  hypotheticalRateM: number;
  preambleRuleFa: string;
  preambleRuleEn: string;
  deemedIncludedFa: string;
  deemedIncludedEn: string;
  defaultCitationFa: string;
  defaultCitationEn: string;
  isStarredDefault?: boolean;
}

const TRAINING_PRICE_ITEMS: TrainingScheduleTemplate[] = [
  {
    id: 'itm_earth_cut',
    disciplineId: 'abnieh_742948',
    sampleRefCode: 'ABN-1404 · Ch.03 (Training)',
    chapterFa: 'فصل ۰۳ · عملیات خاکی با ماشین',
    chapterEn: 'Ch. 03 · Machine Earthwork',
    titleFa: 'خاک‌برداری پی و گودبرداری با ماشین در زمین معمولی (حجم درجا BCM)',
    titleEn: 'Machine foundation excavation in normal soil (Bank m³)',
    unit: 'm³',
    hypotheticalRateM: 0.28,
    preambleRuleFa: 'ملاک اندازه‌گیری حجم هندسی درجا (`BCM`) با حریم کارگاهی مجاز مقدمه؛ تبدیل تورم برای حمل جداست (فصل ۰۲ مختص عملیات خاکی با دست است).',
    preambleRuleEn: 'Measured strictly in bank volume (`BCM`) inside allowable working clearance; haul beyond site limit priced separately (Ch. 02 is manual earthwork).',
    deemedIncludedFa: 'ریگلاژ سطح، جمع‌آوری و بارگیری روی وسیله حمل کوتاه‌برد در محل کارگاه',
    deemedIncludedEn: 'Trimming, loosening, and on-site short-haul loading',
    defaultCitationFa: 'مطابق بند مقدمه فصل ۰۳ ابنیه ۱۴۰۴ (عملیات خاکی با ماشین — حجم هندسی گود BCM)',
    defaultCitationEn: 'Per 1404 Building Ch. 03 Preamble (machine earthwork — net bank pit geometry)',
  },
  {
    id: 'itm_conc_rc',
    disciplineId: 'abnieh_742948',
    sampleRefCode: 'ABN-1404 · Ch.08 (Training)',
    chapterFa: 'فصل ۰۸ · بتن درجا',
    chapterEn: 'Ch. 08 · Cast-in-Place Concrete',
    titleFa: 'تهیه و اجرای بتن سازه‌ای با عیار مشخص در پی، ستون، تیر و دال (بدون همپوشانی گره)',
    titleEn: 'Structural RC concrete placement across footings, columns, beams & slabs (non-overlapping)',
    unit: 'm³',
    hypotheticalRateM: 4.2,
    preambleRuleFa: 'حجم از روی نقشه‌های اجرایی با کسر کامل همپوشانی تیر–ستون–دال؛ ردیف افزوده عیار و پمپاژ طبق مقدمه فصل ۰۸.',
    preambleRuleEn: 'Net blueprint volume deducting column–beam–slab intersections; grade & pump extra-over items checked against Ch. 08 rules.',
    deemedIncludedFa: 'ریختن، ویبره استاندارد، ماله سطحی و مراقبت اولیه رطوبتی طبق نشریه ۵۵ ویرایش ۳',
    deemedIncludedEn: 'Placement, consolidation vibration, screeding & baseline moist curing per Pub. 55 Rev. 3',
    defaultCitationFa: 'مطابق مقدمه فصل ۰۸ ابنیه ۱۴۰۴ (کسر گره مشترک ستون–دال–تیر)',
    defaultCitationEn: 'Per 1404 Building Ch. 08 Preamble (joint overlaps deducted)',
  },
  {
    id: 'itm_formwork',
    disciplineId: 'abnieh_742948',
    sampleRefCode: 'ABN-1404 · Ch.05/06 (Training)',
    chapterFa: 'فصل ۰۵ (چوبی) / ۰۶ (فلزی) · قالب‌بندی',
    chapterEn: 'Ch. 05 (Timber) / Ch. 06 (Steel) · Formwork',
    titleFa: 'قالب‌بندی چوبی یا فلزی سطوح در تماس مستقیم با بتن (ستون، جان تیر، زیر دال)',
    titleEn: 'Contact formwork across wetted concrete faces (columns, hanging beam webs, slab soffits)',
    unit: 'm²',
    hypotheticalRateM: 1.45,
    preambleRuleFa: 'صرفاً سطوح تماس بتن تازه اندازه‌گیری می‌شوند؛ کف پی روی مگر و سطح بالای دال قالب محسوب نمی‌شوند.',
    preambleRuleEn: 'Measure strictly wetted contact concrete faces; open slab tops and blinding-supported footing bottoms excluded.',
    deemedIncludedFa: 'روغن قالب، سیم‌بندی، گوه، پشت‌بند و داربست پایه تا ارتفاع مجاز مقدمه',
    deemedIncludedEn: 'Form release oil, tie wires, wedges, props & standard-height shoring',
    defaultCitationFa: 'مطابق مقدمه فصول ۰۵ و ۰۶ ابنیه ۱۴۰۴ (سطح تماس خالص؛ روغن و مهاربند مشمول بهاست)',
    defaultCitationEn: 'Per 1404 Building Ch. 05 & 06 Preambles (contact surface; ties/oil included)',
  },
  {
    id: 'itm_rebar_light',
    disciplineId: 'abnieh_742948',
    sampleRefCode: 'ABN-1404 · Ch.07-L (Training)',
    chapterFa: 'فصل ۰۷ · آرماتوربندی (سایز سبک)',
    chapterEn: 'Ch. 07 · Rebar (<=10 mm Band)',
    titleFa: 'تهیه، برش، خم و نصب آرماتور خاموت و سنجاقی با قطر ۱۰ میلی‌متر و کمتر (`Φ8 / Φ10`)',
    titleEn: 'Supply, cut, bend & fix light stirrup/tie rebar <= 10 mm (`Φ8 / Φ10`)',
    unit: 'kg',
    hypotheticalRateM: 0.52,
    preambleRuleFa: 'تفکیک اجباری از سایزهای `Φ12` به بالا در جدول BBS؛ وزن از فرمول `d²/162.2` با احتساب قلاب لرزه‌ای و وصله نقشه.',
    preambleRuleEn: 'Strictly separated from `>=12 mm` main bars; weight calculated from cut-length BBS via `d²/162.2`.',
    deemedIncludedFa: 'سیم آرماتوربندی، اسپیسر پلاستیکی/بتنی متعارف و پرت استاندارد برش کارگاهی',
    deemedIncludedEn: 'Binding wire, standard bar chairs/spacers & normal workshop cut waste',
    defaultCitationFa: 'مطابق فصل ۰۷ ابنیه ۱۴۰۴ — گروه قطر تا ۱۰ میلی‌متر جدا از میلگرد طولی',
    defaultCitationEn: 'Per 1404 Building Ch. 07 — Light diameter tier <=10 mm separate from main bars',
  },
  {
    id: 'itm_rebar_heavy',
    disciplineId: 'abnieh_742948',
    sampleRefCode: 'ABN-1404 · Ch.07-H (Training)',
    chapterFa: 'فصل ۰۷ · آرماتوربندی (سایز سنگین)',
    chapterEn: 'Ch. 07 · Rebar (>=12 mm Band)',
    titleFa: 'تهیه، برش، خم و نصب آرماتور طولی با قطر ۱۲ میلی‌متر و بیشتر (`Φ12–Φ32`)',
    titleEn: 'Supply, cut, bend & fix longitudinal rebar >= 12 mm (`Φ12–Φ32`)',
    unit: 'kg',
    hypotheticalRateM: 0.46,
    preambleRuleFa: 'وصله همپوشانی مجاز مطابق نقشه سازه در طول برش محاسبه می‌شود (وصله مکانیکی کوپلر ردیف مجزا دارد).',
    preambleRuleEn: 'Code-stipulated lap splices included in cut length; mechanical couplers billed separately.',
    deemedIncludedFa: 'تخلیه، زنگ‌زدایی سطحی، سیم‌بندی و اسپیسر متعارف',
    deemedIncludedEn: 'Unloading, light wire brushing, tying & spacers',
    defaultCitationFa: 'مطابق فصل ۰۷ ابنیه ۱۴۰۴ — گروه قطر ۱۲ میلی‌متر به بالا',
    defaultCitationEn: 'Per 1404 Building Ch. 07 — Main diameter tier >=12 mm',
  },
  {
    id: 'itm_asphalt_rah',
    disciplineId: 'rah_744461',
    sampleRefCode: 'RAH-1404 · Ch.09 (Training)',
    chapterFa: 'فصل ۰۹ راه · روسازی آسفالتی',
    chapterEn: 'Highway Ch. 09 · Hot-Mix Asphalt',
    titleFa: 'تهیه و پخش آسفالت گرم بیندر یا توپکا در محوطه و مسیر با غلطک‌زنی کامل',
    titleEn: 'Hot-mix asphalt binder/wearing course supply, lay & compaction',
    unit: 'ton',
    hypotheticalRateM: 2.1,
    preambleRuleFa: 'ملاک پرداخت وزن واقعی باسکول در محدوده ضخامت و چگالی مصوب طرح اختلاط مارشال و نشریه ۱۰۱ است.',
    preambleRuleEn: 'Paid by metric ton within approved Marshall mix density and Pub. 101 thickness tolerances.',
    deemedIncludedFa: 'پخش با فینیشر، کوبیدن با غلطک چرخ‌آهنی و لاستیکی و تکمیل درزهای طولی/عرضی',
    deemedIncludedEn: 'Paver laydown, steel/pneumatic rolling & longitudinal/transverse joint finishing',
    defaultCitationFa: 'مطابق فهرست راه ۱۴۰۴ (`۱۴۰۳/۷۴۴۴۶۱`) — تبدیل حجم به تن با وزن مخصوص کوبیده',
    defaultCitationEn: 'Per 1404 Highway `744461` — compacted tonnage conversion audited',
  },
  {
    id: 'itm_mech_pipe',
    disciplineId: 'mech_743593',
    sampleRefCode: 'MECH-1404 · Ch.04 (Training)',
    chapterFa: 'فصل ۰۴ مکانیک · لوله‌کشی داخل بنا',
    chapterEn: 'Mech Ch. 04 · Building Piping',
    titleFa: 'تهیه و نصب لوله تأسیساتی چندلایه/گالوانیزه داخل ساختمان به همراه تست فشار',
    titleEn: 'Supply & install indoor plumbing/heating piping including hydrostatic test',
    unit: 'm',
    hypotheticalRateM: 1.1,
    preambleRuleFa: 'بر اساس طول محوری خط لوله بدون کسر طول اتصالات کوچک؛ عایق و ساپورت سنگین طبق فصل جداگانه.',
    preambleRuleEn: 'Measured along pipe centerline; heavy structural racks & specialized insulation checked per chapter preamble.',
    deemedIncludedFa: 'قلاویز/اتصال متعارف، بست سبک دیواری و آزمایش فشار اولیه خط',
    deemedIncludedEn: 'Routine joints, standard wall clips & baseline pressure testing',
    defaultCitationFa: 'مطابق فهرست تأسیسات مکانیکی ۱۴۰۴ (`۱۴۰۳/۷۴۳۵۹۳`)',
    defaultCitationEn: 'Per 1404 Mechanical `743593` Ch. 04',
  },
  {
    id: 'itm_elec_tray_cable',
    disciplineId: 'elec_743716',
    sampleRefCode: 'ELEC-1404 · Ch.03 (Training)',
    chapterFa: 'فصل ۰۳ برق · کابل‌کشی روی سینی',
    chapterEn: 'Elec Ch. 03 · Cable on Tray',
    titleFa: 'کشیدن و بست‌زدن کابل قدرت فشار ضعیف روی سینی کابل گالوانیزه (سینی جداگانه)',
    titleEn: 'Pulling & cleating LV power cable atop galvanized cable tray (tray billed separately)',
    unit: 'm',
    hypotheticalRateM: 0.95,
    preambleRuleFa: 'متراژ بر حسب طول مسیر واقعی به علاوه سربندی‌های مجاز تابلو؛ نباید با ردیف کابل دفنی خاکی اشتباه شود.',
    preambleRuleEn: 'Actual route length plus panel termination allowance; never mix with direct-buried soil trench cable rates.',
    deemedIncludedFa: 'بست کمربندی، برچسب شماره کابل و آزمایش مگااهم (`Megger`)',
    deemedIncludedEn: 'Cable ties, circuit ID tags & Megger insulation test',
    defaultCitationFa: 'مطابق فهرست تأسیسات برقی ۱۴۰۴ (`۱۴۰۳/۷۴۳۷۱۶`) — کابل روی سینی (سینی جدا)',
    defaultCitationEn: 'Per 1404 Electrical `743716` — tray-mounted cable route',
  },
  {
    id: 'itm_water_trans',
    disciplineId: 'water_trans_744070',
    sampleRefCode: 'WT-1404 · Ch.03 (Training)',
    chapterFa: 'فصل ۰۳ انتقال آب · خط لوله قطور',
    chapterEn: 'Water Trans Ch. 03 · Trunk Main',
    titleFa: 'جاسازی، رگلاژ بستر و نصب لوله انتقال آب فشارقوی (`DN >= 400 mm`) با تست هیدرواستاتیک',
    titleEn: 'Bedding, alignment & jointing large transmission main (`DN >= 400 mm`) w/ hydro-test',
    unit: 'm',
    hypotheticalRateM: 3.4,
    preambleRuleFa: 'حفر ترانشه در عرض پرداختی مصوب مقدمه (`D_o + 2c`) و بلوک مهار زانوها جداگانه محاسبه می‌شود.',
    preambleRuleEn: 'Trenching capped at preamble pay width (`D_o + 2c`); concrete thrust blocks measured separately.',
    deemedIncludedFa: 'جاگذاری درون ترانشه آماده، آزمایش آب‌بندی خط و گندزدایی مقدماتی',
    deemedIncludedEn: 'Trench lowering, joint alignment, hydro-testing & baseline disinfection',
    defaultCitationFa: 'مطابق فهرست خطوط انتقال آب ۱۴۰۴ (`۱۴۰۳/۷۴۴۰۷۰`)',
    defaultCitationEn: 'Per 1404 Water Transmission `744070`',
  },
  {
    id: 'itm_water_dist',
    disciplineId: 'water_dist_743244',
    sampleRefCode: 'WD-1404 · Ch.04 (Training)',
    chapterFa: 'فصل ۰۴ توزیع آب · شبکه شهری',
    chapterEn: 'Water Dist Ch. 04 · Urban Grid',
    titleFa: 'لوله‌گذاری پلی‌اتیلن شبکه توزیع آب شهری (`DN 90–200 mm`) و جوش الکتروفیوژن',
    titleEn: 'Urban PE water distribution network laying (`DN 90–200 mm`) & electrofusion joints',
    unit: 'm',
    hypotheticalRateM: 0.72,
    preambleRuleFa: 'مخصوص شبکه شهری با فشار توزیع؛ متمایز از لوله‌کشی داخل ساختمان (مکانیک) و خط انتقال قطور.',
    preambleRuleEn: 'Dedicated urban street grid; distinct from indoor building plumbing and cross-country trunk mains.',
    deemedIncludedFa: 'جوش لب‌به‌لب/الکتروفیوژن متعارف و شست‌وشوی خط',
    deemedIncludedEn: 'Routine fusion joints & flushing',
    defaultCitationFa: 'مطابق فهرست شبکه توزیع آب ۱۴۰۴ (`۱۴۰۳/۷۴۳۲۴۴`)',
    defaultCitationEn: 'Per 1404 Water Distribution `743244`',
  },
  {
    id: 'itm_sewer_trench',
    disciplineId: 'sewer_744150',
    sampleRefCode: 'SEW-1404 · Ch.02 (Training)',
    chapterFa: 'فصل ۰۲ فاضلاب · ترانشه شیب‌دار',
    chapterEn: 'Sewer Ch. 02 · Gravity Trench',
    titleFa: 'حفاری ترانشه ثقلی شبکه فاضلاب با کنترل عرض پرداختی مقدمه و رگلاژ کف شیب‌دار',
    titleEn: 'Gravity sewer trench excavation strictly within preamble pay width & laser-graded invert',
    unit: 'm³',
    hypotheticalRateM: 0.36,
    preambleRuleFa: 'حجم پرداختی برابر `L × B_pay(D_o, H) × H_avg` است؛ عرض اضافی پاکت بیل بدون دستورکار پرداخت نمی‌شود.',
    preambleRuleEn: 'Pay volume capped at `L × B_pay(D_o, H) × H_avg`; unapproved bucket over-excavation disallowed.',
    deemedIncludedFa: 'دقت تراز شیب بستر، پله ایمنی یا هدایت آب سطحی جزئی مطابق فصل',
    deemedIncludedEn: 'Invert slope grading accuracy & minor surface runoff control',
    defaultCitationFa: 'مطابق فهرست فاضلاب ۱۴۰۴ (`۱۴۰۳/۷۴۴۱۵۰`) — جدول عرض پرداختی مقدمه',
    defaultCitationEn: 'Per 1404 Sewerage `744150` — Preamble Trench Pay-Width Table',
  },
  {
    id: 'itm_irrig_canal',
    disciplineId: 'irrig_743169',
    sampleRefCode: 'IRR-1404 · Ch.05 (Training)',
    chapterFa: 'فصل ۰۵ آبیاری · پوشش بتنی کانال',
    chapterEn: 'Irrigation Ch. 05 · Canal Lining',
    titleFa: 'تسطیح و بتن‌ریزی پوشش شیب‌دار کانال ذوزنقه‌ای آبیاری با درز انبساط',
    titleEn: 'Trimming & concrete lining for trapezoidal irrigation canals w/ expansion joints',
    unit: 'm³',
    hypotheticalRateM: 3.9,
    preambleRuleFa: 'همپوشانی صفحات شیب‌دار و کف کانال از مقطع عرضی تیپ محاسبه و نوار درزگیر/واتراستاپ جدا کنترل می‌شود.',
    preambleRuleEn: 'Measured from typical trapezoidal cross-section thickness; joint sealants/waterstops checked separately.',
    deemedIncludedFa: 'رگلاژ نهایی بستر، عمل‌آوری سطح باز کانال و شمشه شیب‌دار',
    deemedIncludedEn: 'Slope trimming, open-surface curing & sloped screeding',
    defaultCitationFa: 'مطابق فهرست آبیاری و زهکشی ۱۴۰۴ (`۱۴۰۳/۷۴۳۱۶۹`)',
    defaultCitationEn: 'Per 1404 Irrigation `743169`',
  },
  {
    id: 'itm_starred_facade',
    disciplineId: 'abnieh_742948',
    sampleRefCode: '*STARRED-96 · Clause 29',
    chapterFa: 'ردیف ستاره‌دار (*) · قیمت جدید',
    chapterEn: '*Starred Item · Circular 96/1232579',
    titleFa: '* نمای سنگی خشک اسکوپ‌شده با زیرسازی استیل (نیازمند تجزیه‌بهای کارگاه ۳)',
    titleEn: '* Anchored dry-stone facade w/ stainless substructure (Requires WS 3 Unit Rate)',
    unit: 'm²',
    hypotheticalRateM: 21.79,
    preambleRuleFa: 'فاقد ردیف منطبق در فهرست ابنیه؛ مستلزم پیوست ماده ۲۹ نشریه ۴۳۱۱ و جداول ۱ تا ۶ بخشنامه ۹۶/۱۲۳۲۵۷۹ است.',
    preambleRuleEn: 'Uncodified in base Building list; requires Clause 29 + Circular 96/1232579 unit-rate dossier.',
    deemedIncludedFa: 'کارگر + ابزار بالابر + مصالح سنگ و رولپلاک با پرت + حمل مطابق آنالیز جدول ۵',
    deemedIncludedEn: 'Crew + hoist + waste-adjusted stone/pins + haul per Table 5 analysis',
    defaultCitationFa: '* ردیف ستاره‌دار — مستند به تجزیه‌بهای بخشنامه ۹۶/۱۲۳۲۵۷۹ (فاقد ردیف در ابنیه ۱۴۰۴)',
    defaultCitationEn: '* Starred Item — substantiated via Circular 96/1232579 unit-rate sheet',
    isStarredDefault: true,
  },
];

interface MismatchCase {
  id: string;
  code: string;
  disciplineFa: string;
  disciplineEn: string;
  scenarioFa: string;
  scenarioEn: string;
  optionAFa: string;
  optionAEn: string;
  optionBFa: string;
  optionBEn: string;
  correctOption: 'A' | 'B';
  reasonFa: string;
  reasonEn: string;
}

const MISMATCH_CASES: MismatchCase[] = [
  {
    id: 'mis_rebar',
    code: 'TRAP-01 · ابنیه ۷۴۲۹۴۸',
    disciplineFa: 'ابنیه ۱۴۰۴',
    disciplineEn: 'Building 1404',
    scenarioFa:
      'در لیست‌وفر ستون‌های طبقه همکف، `1,800 kg` خاموت `Φ8` و `9,200 kg` میلگرد طولی `Φ20` داریم. پیمانکار کل `11,000 kg` را با ردیف «آرماتوربندی با قطر ۱۲ میلی‌متر و بیشتر» صورت‌وضعیت کرده است.',
    scenarioEn:
      'Column BBS contains 1,800 kg of Φ8 stirrups and 9,200 kg of Φ20 main bars. Contractor billed all 11,000 kg under ">=12 mm main rebar".',
    optionAFa: 'قبول کل ۱۱ تن زیر یک ردیف چون جمع وزن درست است',
    optionAEn: 'Accept 11 tons on one code since total kg matches',
    optionBFa: 'تفکیک اجباری ۱,۸۰۰ کیلوگرم در ردیف سایز ≤10 mm و ۹,۲۰۰ کیلوگرم در ردیف ≥12 mm',
    optionBEn: 'Split strictly into <=10 mm (1,800 kg) and >=12 mm (9,200 kg) bands',
    correctOption: 'B',
    reasonFa:
      'فهرست ابنیه بازه‌های قطر آرماتور را به علت تفاوت شدید زمان خم‌وبست و تعداد قطعات در هر کیلوگرم تفکیک کرده است؛ ادغام آن خطای ممیزی مقدمه فصل ۰۷ است.',
    reasonEn:
      'Ch. 07 separates diameter tiers because small stirrups require far more bending/tying hours per kg.',
  },
  {
    id: 'mis_cable',
    code: 'TRAP-02 · برق ۷۴۳۷۱۶',
    disciplineFa: 'تأسیسات برقی ۱۴۰۴',
    disciplineEn: 'Electrical 1404',
    scenarioFa:
      'در راهروی تصفیه‌خانه، کابل برق روی **سینی کابل سقفی گالوانیزه** کشیده شده، اما پیمانکار کد ردیف «کابل‌کشی داخل ترانشه خاکی با آجرچینی و نوار اخطار» را انتخاب کرده چون تیتر «کابل قدرت NYY» مشابه بوده است.',
    scenarioEn:
      'LV power cable sits on ceiling cable trays inside a plant corridor, yet the tender cites "Direct-buried trench cable with warning tape".',
    optionAFa: 'رد کد دفنی و انتخاب دو سطر مجزای سینی کابل + کابل‌کشی روی سینی',
    optionAEn: 'Reject buried code; split into cable tray + on-tray cable pulling',
    optionBFa: 'قبول کد دفنی چون سایز کابل مشابه است',
    optionBEn: 'Accept buried code because cable size matches',
    correctOption: 'A',
    reasonFa:
      'انتخاب بر اساس شباهت دو کلمه در عنوان ممنوع است؛ ردیف دفنی هزینه ماسه‌بادی و حفاظت خاک را در دل خود دارد و با نصب سینی سقفی مغایر است.',
    reasonEn:
      'Title matching fails: buried rates include sand bedding and trench protection missing on ceiling trays.',
  },
  {
    id: 'mis_trench',
    code: 'TRAP-03 · فاضلاب ۷۴۴۱۵۰',
    disciplineFa: 'شبکه فاضلاب ۱۴۰۴',
    disciplineEn: 'Sewerage 1404',
    scenarioFa:
      'عرض پرداختی مصوب مقدمه برای لوله `DN300` برابر `0.95 m` است، اما بیل بکهو با باکت `1.30 m` کنده و پیمانکار حجم `1.30 m` را بدون صورت‌جلسه ریزش در متره آورده است.',
    scenarioEn:
      'Allowable preamble pay width for DN300 sewer is 0.95 m, but contractor dug 1.30 m wide with a wide bucket and billed full 1.30 m width without variation minutes.',
    optionAFa: 'پرداخت مطابق گود واقعی ۱.۳۰ متر چون خاک واقعاً کنده شده',
    optionAEn: 'Pay full 1.30 m width since soil was actually dug',
    optionBFa: 'پرداخت محدود به عرض ۰.۹۵ متر جدول مقدمه فصل (کسر اضافه کندن پیمانکار)',
    optionBEn: 'Cap payment strictly at 0.95 m preamble width',
    correctOption: 'B',
    reasonFa:
      'مقدمات فصول آب و فاضلاب صریحاً عرض پرداختی ترانشه را محدود کرده‌اند تا اضافه کندن غیرضروری ماشین پیمانکار به کارفرما تحمیل نشود.',
    reasonEn:
      'Water/Sewer preambles cap billable trench width to prevent charging owners for oversized contractor buckets.',
  },
  {
    id: 'mis_asphalt',
    code: 'TRAP-04 · راه ۷۴۴۴۶۱',
    disciplineFa: 'راه ۱۴۰۴',
    disciplineEn: 'Highway 1404',
    scenarioFa:
      'آسفالت گرم بیندر محوطه با مساحت `1,000 m²` و ضخامت `6 cm` اجرا شده است. برآوردگر حجم `60 m³` را مستقیم بدون ضرب در وزن مخصوص (`2.35 ton/m³`) وارد ردیف آسفالت بر حسب «تن» کرده است!',
    scenarioEn:
      '1,000 m² yard paved with 6 cm hot-mix asphalt (`60 m³`). Estimator entered `60` directly into a metric-ton Price List item without multiplying by 2.35 t/m³.',
    optionAFa: 'نیاز به اصلاح فوری: تبدیل m³ به تن (`60 × 2.35 = 141 ton`)',
    optionAEn: 'Must fix immediately: convert m³ to tons (`60 × 2.35 = 141 ton`)',
    optionBFa: 'تفاوتی ندارد؛ ۶۰ تن معادل ۶۰ مترمکعب فرض می‌شود',
    optionBEn: 'Equivalent; 60 m³ equals 60 tons',
    correctOption: 'A',
    reasonFa:
      'اشتباه واحد `m³` در برابر `ton` باعث کم‌برآورد ۵۷ درصدی مقدار آسفالت می‌شود؛ واحد سطر متره باید ۱۰۰٪ منطبق با واحد فهرست باشد.',
    reasonEn:
      'Confusing m³ with metric tons understates asphalt quantity by 57%; unit identity is mandatory.',
  },
];

interface BoqRow {
  rowId: string;
  item: TrainingScheduleTemplate;
  qty: number;
  citationNote: string;
  isStarred: boolean;
}

export const ConstructionPriceListLab: React.FC<ConstructionPriceListLabProps> = ({
  langMode,
  defaultTab = 'pl_explorer_1404',
  onOpenCalculatorMode,
  embeddedInWorkshop = false,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] = useState<ConstructionPriceListTab>(defaultTab);

  // Tab 1: Explorer Filters
  const [selectedDisc, setSelectedDisc] = useState<DisciplineId>('ALL');
  const [unitFilter, setUnitFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedItemId, setExpandedItemId] = useState<string>('itm_conc_rc');

  // Tab 2: Workshop 2 Documented BoQ Sheet (seeded from Workshop 1 quantities)
  const [boqRows, setBoqRows] = useState<BoqRow[]>(() => [
    {
      rowId: 'ws2_1',
      item: TRAINING_PRICE_ITEMS[0], // Earthwork 320 BCM
      qty: 320,
      citationNote: TRAINING_PRICE_ITEMS[0].defaultCitationFa,
      isStarred: false,
    },
    {
      rowId: 'ws2_2',
      item: TRAINING_PRICE_ITEMS[1], // Concrete 120 m³
      qty: 120,
      citationNote: TRAINING_PRICE_ITEMS[1].defaultCitationFa,
      isStarred: false,
    },
    {
      rowId: 'ws2_3',
      item: TRAINING_PRICE_ITEMS[2], // Formwork 480 m²
      qty: 480,
      citationNote: TRAINING_PRICE_ITEMS[2].defaultCitationFa,
      isStarred: false,
    },
    {
      rowId: 'ws2_4',
      item: TRAINING_PRICE_ITEMS[3], // Light rebar 3,200 kg
      qty: 3200,
      citationNote: TRAINING_PRICE_ITEMS[3].defaultCitationFa,
      isStarred: false,
    },
    {
      rowId: 'ws2_5',
      item: TRAINING_PRICE_ITEMS[4], // Heavy rebar 11,800 kg
      qty: 11800,
      citationNote: TRAINING_PRICE_ITEMS[4].defaultCitationFa,
      isStarred: false,
    },
    {
      rowId: 'ws2_6',
      item: TRAINING_PRICE_ITEMS[12], // Starred facade 180 m²
      qty: 180,
      citationNote: TRAINING_PRICE_ITEMS[12].defaultCitationFa,
      isStarred: true,
    },
  ]);

  const [ws2Done, setWs2Done] = useState(() =>
    computeFac10DashboardSnapshot().completedWorkshopIds.includes('ws_02_estimate')
  );

  // Tab 3: Mismatch Trap Answers
  const [trapAnswers, setTrapAnswers] = useState<Record<string, 'A' | 'B'>>({});

  // Tab 4: Base-Year Locking Simulator
  const [contractBaseYear, setContractBaseYear] = useState<'1401' | '1402' | '1404'>('1402');
  const [selectedItemYear, setSelectedItemYear] = useState<'1401' | '1402' | '1404'>('1404');
  const [escalationMultiplier, setEscalationMultiplier] = useState(1.62);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TRAINING_PRICE_ITEMS.filter((it) => {
      if (selectedDisc !== 'ALL' && it.disciplineId !== selectedDisc) return false;
      if (unitFilter !== 'ALL' && it.unit !== unitFilter) return false;
      if (!q) return true;
      return (
        it.titleFa.toLowerCase().includes(q) ||
        it.titleEn.toLowerCase().includes(q) ||
        it.chapterFa.toLowerCase().includes(q) ||
        it.chapterEn.toLowerCase().includes(q) ||
        it.sampleRefCode.toLowerCase().includes(q) ||
        it.preambleRuleFa.toLowerCase().includes(q)
      );
    });
  }, [selectedDisc, unitFilter, searchQuery]);

  const boqSummary = useMemo(() => {
    let baseSum = 0;
    let starredSum = 0;
    for (const r of boqRows) {
      const sub = r.qty * r.item.hypotheticalRateM;
      if (r.isStarred) starredSum += sub;
      else baseSum += sub;
    }
    const grand = baseSum + starredSum;
    const starredShare = grand > 0 ? (starredSum / grand) * 100 : 0;
    return { baseSum, starredSum, grand, starredShare };
  }, [boqRows]);

  const yearLockRes = useMemo(() => {
    const isLockedMatch = contractBaseYear === selectedItemYear;
    const rateIndexMap = { '1401': 10.0, '1402': 12.0, '1404': 19.2 } as const;
    const baseRate = rateIndexMap[contractBaseYear];
    const pickedRate = rateIndexMap[selectedItemYear];
    const validTotal = 100 * baseRate * escalationMultiplier;
    const usedTotal = 100 * pickedRate * escalationMultiplier;
    const distortionPct = ((usedTotal - validTotal) / validTotal) * 100;
    return {
      isLockedMatch,
      baseRate,
      pickedRate,
      validTotal,
      usedTotal,
      distortionPct,
    };
  }, [contractBaseYear, selectedItemYear, escalationMultiplier]);

  const handleAddToWs2 = (item: TrainingScheduleTemplate) => {
    setBoqRows((prev) => [
      ...prev,
      {
        rowId: `ws2_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        item,
        qty: item.unit === 'kg' ? 1000 : 100,
        citationNote: uiLang === 'fa' ? item.defaultCitationFa : item.defaultCitationEn,
        isStarred: Boolean(item.isStarredDefault),
      },
    ]);
    setActiveTab('pl_workshop2_boq');
  };

  const handleExportCsv = () => {
    const header = [
      'SampleRefCode',
      'Discipline',
      'Title',
      'Unit',
      'Qty',
      'HypotheticalUnitRate_M_IRR',
      'HypotheticalSubtotal_M_IRR',
      'IsStarred',
      'PreambleCitation',
    ];
    const lines = boqRows.map((r) => [
      `"${r.item.sampleRefCode}"`,
      `"${r.item.disciplineId}"`,
      `"${(uiLang === 'fa' ? r.item.titleFa : r.item.titleEn).replace(/"/g, '""')}"`,
      `"${r.item.unit}"`,
      r.qty,
      r.item.hypotheticalRateM,
      (r.qty * r.item.hypotheticalRateM).toFixed(2),
      r.isStarred ? 'YES_STARRED_96_1232579' : 'NO',
      `"${r.citationNote.replace(/"/g, '""')}"`,
    ]);
    const csvContent = '\uFEFF' + [header.join(','), ...lines.map((l) => l.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workshop2_1404_training_boq.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleToggleWs2 = () => {
    toggleFac10WorkshopDone('ws_02_estimate');
    setWs2Done(computeFac10DashboardSnapshot().completedWorkshopIds.includes('ws_02_estimate'));
  };

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#647783]/15 dark:border-[#243B4E]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
            <span className="font-semibold text-[#0066D6] dark:text-[#64B5FF]">
              {embeddedInWorkshop
                ? t('کارگاه ۲ و کتابخانه فهرست‌بهای ۱۴۰۴', 'Workshop 2 & 1404 Price List Studio')
                : t('کتابخانه تعاملی فهارس بهای واحد پایه ۱۴۰۴ (Track D)', 'Track D Interactive 1404 Iranian Price List Library')}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t('۸ رشته ابلاغی ۱۴۰۳/۱۲/۲۹ س.ب.ب', '8 PBO 1404 Trades (Issued 1403/12/29)')}</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-700 dark:text-amber-300 font-medium">
              {t('نرخ‌های عددی جدول آموزشی و فرضی‌اند (مرجع رسمی: nezamfanni.ir)', 'Training Sample Rates (Verify PDF at nezamfanni.ir)')}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white">
            {t(
              'جست‌وجوگر فهارس ۱۴۰۴، برآورد مستند کارگاه ۲، ممیزی تله ردیف مشابه و قفل سال مبنا',
              '1404 Price List Explorer, Workshop 2 Documented BoQ, Mismatch Audit & Base-Year Locking'
            )}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {embeddedInWorkshop && (
            <button
 type="button"
 onClick={handleToggleWs2}
 className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
 ws2Done
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-white'
 }`}
 >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{ws2Done ? t('کارگاه ۲ تکمیل شد', 'Workshop 2 Done') : t('ثبت تکمیل کارگاه ۲', 'Mark Workshop 2 Done')}</span>
            </button>
          )}
          <a
            href="https://nezamfanni.ir"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:bg-[#F4F6F8] dark:hover:bg-[#0B1722]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>nezamfanni.ir</span>
          </a>
          {onOpenCalculatorMode && (
            <button
 type="button"
 onClick={onOpenCalculatorMode}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] text-white dark:text-white text-xs font-bold cursor-pointer transition-colors"
 >
              <Calculator className="w-3.5 h-3.5" />
              <span>{t('آزمایشگاه ساخت', 'Construction Lab')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-[#F4F6F8] dark:bg-[#0B1722] p-1.5 rounded-xl border border-[#647783]/15 dark:border-[#243B4E]">
        {(
          [
            { id: 'pl_explorer_1404', icon: BookOpen, fa: '۱. جست‌وجوگر ۸ رشته ۱۴۰۴', en: '1. 1404 8-Trade Explorer' },
            { id: 'pl_workshop2_boq', icon: FileSpreadsheet, fa: '۲. کارگاه ۲: جدول برآورد و CSV', en: '2. WS 2: Documented BoQ' },
            { id: 'pl_mismatch_audit', icon: ShieldAlert, fa: '۳. تله ردیف مشابه نامتناسب', en: '3. Mismatch Audit Traps' },
            { id: 'pl_version_diff', icon: GitCompare, fa: '۴. مقایسه سالانه و قفل سال مبنا', en: '4. Version Diff & Year Lock' },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
 active
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'text-[#4A6170] dark:text-[#B9C8D3] hover:bg-white/70 dark:hover:bg-[#122333]'
 }`}
 >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{t(tab.fa, tab.en)}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: 8-Discipline 1404 Explorer & Preamble Linker */}
      {activeTab === 'pl_explorer_1404' && (
        <div className="space-y-4">
          {/* Official 8 Circulars Reference Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {DISCIPLINES_1404.map((d) => {
              const active = selectedDisc === d.id;
              return (
                <button
 key={d.id}
 type="button"
 onClick={() => setSelectedDisc(active ? 'ALL' : d.id)}
 className={`p-2.5 rounded-xl border text-start transition-colors cursor-pointer ${
 active
 ? 'border-[#173B59] bg-[#173B59] hover:bg-[#1F4E75] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] text-[#173B59] dark:text-white hover:border-[#007AFF]/65'
 }`}
 >
                  <div className="font-bold truncate">{uiLang === 'fa' ? d.titleFa : d.titleEn}</div>
                  <div
                    className={`font-mono-tabular text-[11px] truncate ${
                      active ? 'text-white/90 dark:text-[#0B1722]/85' : 'text-[#647783] dark:text-[#94A8B6]'
                    }`}
                  >
                    {d.circular}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Search & Unit Filters */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[#647783] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(
                  'جست‌وجوی ردیف، فصل، کلیدواژه یا شرط مقدمه (مثلاً: ترانشه، آرماتور، آسفالت، سینی)...',
                  'Search item title, chapter, keyword or preamble rule...'
                )}
                className="w-full ps-8 pe-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] text-xs text-[#173B59] dark:text-white focus:outline-hidden focus:border-[#007AFF]"
              />
            </div>
            <select
              value={unitFilter}
              onChange={(e) => setUnitFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] text-xs text-[#173B59] dark:text-white"
            >
              <option value="ALL">{t('همه واحدها', 'All Units')}</option>
              <option value="m³">m³</option>
              <option value="m²">m²</option>
              <option value="kg">kg</option>
              <option value="m">m</option>
              <option value="ton">ton</option>
            </select>
            {selectedDisc !== 'ALL' && (
              <button
 type="button"
 onClick={() => setSelectedDisc('ALL')}
 className="px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] text-xs font-semibold text-[#173B59] dark:text-white cursor-pointer"
 >
                {t('نمایش همه ۸ رشته', 'Show All 8 Trades')}
              </button>
            )}
          </div>

          {/* Item Cards */}
          <div className="space-y-2.5">
            {filteredItems.map((it) => {
              const disc = DISCIPLINES_1404.find((d) => d.id === it.disciplineId)!;
              const isExpanded = expandedItemId === it.id;
              return (
                <div
                  key={it.id}
                  className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-3.5 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#647783] dark:text-[#94A8B6]">
                        <span className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#64B5FF]">
                          {it.sampleRefCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{uiLang === 'fa' ? disc.titleFa : disc.titleEn} ({disc.circular})</span>
                        <span aria-hidden="true">·</span>
                        <span>{uiLang === 'fa' ? it.chapterFa : it.chapterEn}</span>
                      </div>
                      <button
 type="button"
 onClick={() => setExpandedItemId(isExpanded ? '' : it.id)}
 className="text-start font-bold text-sm text-[#173B59] dark:text-white hover:underline cursor-pointer"
 >
                        {uiLang === 'fa' ? it.titleFa : it.titleEn}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-end font-mono-tabular">
                        <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                          {t('واحد:', 'Unit:')} <strong>{it.unit}</strong>
                        </div>
                        <div className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                          {it.hypotheticalRateM.toFixed(2)} {t('M-فرضی', 'M-hyp')}
                        </div>
                      </div>
                      <button
 type="button"
 onClick={() => handleAddToWs2(it)}
 className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] dark:bg-[#1F4E75] dark:text-white text-white text-[11px] font-semibold cursor-pointer"
 >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t('کارگاه ۲', 'WS 2')}</span>
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="pt-2.5 mt-1 border-t border-[#647783]/15 dark:border-[#243B4E] grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <div className="font-semibold text-[#173B59] dark:text-white mb-0.5">
                          {t('شرط مقدمه و نحوه اندازه‌گیری:', 'Chapter Preamble & Measurement Rule:')}
                        </div>
                        <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                          {uiLang === 'fa' ? it.preambleRuleFa : it.preambleRuleEn}
                        </p>
                      </div>
                      <div>
                        <div className="font-semibold text-[#173B59] dark:text-white mb-0.5">
                          {t('اقلام فرعی مشمول در دل بهای واحد:', 'Deemed-Included Auxiliary Scope:')}
                        </div>
                        <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                          {uiLang === 'fa' ? it.deemedIncludedFa : it.deemedIncludedEn}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: Workshop 2 Documented Project BoQ Sheet & CSV Export */}
      {activeTab === 'pl_workshop2_boq' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-3.5 rounded-xl border border-[#647783]/15 dark:border-[#243B4E]">
            <div className="grid grid-cols-3 gap-4 text-xs">
              <div>
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('جمع ردیف‌های فهرستی (فرضی)', 'Base Schedule Subtotal')}</div>
                <div className="font-mono-tabular font-bold text-sm text-[#173B59] dark:text-white">
                  {boqSummary.baseSum.toFixed(1)} M
                </div>
              </div>
              <div>
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('ردیف‌های ستاره‌دار (*)', 'Starred Items Subtotal')}</div>
                <div className="font-mono-tabular font-bold text-sm text-amber-700 dark:text-amber-300">
                  {boqSummary.starredSum.toFixed(1)} M ({boqSummary.starredShare.toFixed(1)}%)
                </div>
              </div>
              <div>
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('جمع برآورد تمرینی کارگاه ۲', 'Workshop 2 Training Total')}</div>
                <div className="font-mono-tabular font-bold text-base text-emerald-700 dark:text-emerald-300">
                  {boqSummary.grand.toFixed(1)} M
                </div>
              </div>
            </div>

            <button
 type="button"
 onClick={handleExportCsv}
 className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] dark:bg-[#1F4E75] dark:text-white text-white text-xs font-bold cursor-pointer"
 >
              <Download className="w-3.5 h-3.5" />
              <span>{t('خروجی جدول تمرینی (CSV)', 'Export Training BoQ (CSV)')}</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {boqRows.map((row) => {
              const subtotal = row.qty * row.item.hypotheticalRateM;
              return (
                <div
                  key={row.rowId}
                  className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/35 dark:bg-[#0B1722] p-3.5 space-y-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
                        <span>{row.item.sampleRefCode}</span>
                        <span aria-hidden="true">·</span>
                        <span>{row.item.unit}</span>
                        {row.isStarred && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-bold text-amber-700 dark:text-amber-300">
                              {t('ستاره‌دار (نیازمند آنالیز ۹۶/۱۲۳۲۵۷۹)', 'STARRED (WS 3 Unit Rate)')}
                            </span>
                          </>
                        )}
                      </div>
                      <div className="font-bold text-[#173B59] dark:text-white">
                        {uiLang === 'fa' ? row.item.titleFa : row.item.titleEn}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1.5">
                        <span className="text-[#647783] dark:text-[#94A8B6]">{t('مقدار:', 'Qty:')}</span>
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={row.qty}
                          onChange={(e) => {
                            const v = Math.max(0, Number(e.target.value) || 0);
                            setBoqRows((prev) =>
                              prev.map((x) => (x.rowId === row.rowId ? { ...x, qty: v } : x))
                            );
                          }}
                          className="w-24 px-2 py-1 rounded-md border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-end text-[#173B59] dark:text-white"
                        />
                      </label>
                      <div className="w-24 text-end font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                        {subtotal.toFixed(1)} M
                      </div>
                      <button
 type="button"
 onClick={() => setBoqRows((prev) => prev.filter((x) => x.rowId !== row.rowId))}
 className="p-1.5 rounded-md text-[#647783] hover:text-rose-600 cursor-pointer"
 title={t('حذف سطر', 'Remove row')}
 >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center pt-1.5 border-t border-[#647783]/15 dark:border-[#243B4E]">
                    <div className="sm:col-span-9">
                      <input
                        type="text"
                        value={row.citationNote}
                        onChange={(e) => {
                          const v = e.target.value;
                          setBoqRows((prev) =>
                            prev.map((x) => (x.rowId === row.rowId ? { ...x, citationNote: v } : x))
                          );
                        }}
                        placeholder={t('دلیل مستند انتخاب ردیف و استناد به مقدمه...', 'Documented preamble justification...')}
                        className="w-full px-2.5 py-1.5 rounded-md border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[11px] text-[#4A6170] dark:text-[#B9C8D3]"
                      />
                    </div>
                    <div className="sm:col-span-3 flex justify-end">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] font-semibold text-[#173B59] dark:text-white">
                        <input
                          type="checkbox"
                          checked={row.isStarred}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setBoqRows((prev) =>
                              prev.map((x) => (x.rowId === row.rowId ? { ...x, isStarred: checked } : x))
                            );
                          }}
                          className="accent-[#007AFF]"
                        />
                        <span>{t('ردیف ستاره‌دار (*)', 'Flag Starred (*)')}</span>
                      </label>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Similar-Title Mismatch Audit */}
      {activeTab === 'pl_mismatch_audit' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
          {MISMATCH_CASES.map((mc) => {
            const picked = trapAnswers[mc.id];
            const isCorrect = picked === mc.correctOption;
            return (
              <div
                key={mc.id}
                className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-4 space-y-3"
              >
                <div className="flex items-center justify-between font-mono-tabular text-[11px] text-[#0066D6] dark:text-[#64B5FF] font-bold">
                  <span>{mc.code}</span>
                  <span>{uiLang === 'fa' ? mc.disciplineFa : mc.disciplineEn}</span>
                </div>
                <p className="text-[#173B59] dark:text-white font-semibold leading-relaxed">
                  {uiLang === 'fa' ? mc.scenarioFa : mc.scenarioEn}
                </p>
                <div className="space-y-1.5">
                  {(['A', 'B'] as const).map((opt) => (
                    <button
 key={opt}
 type="button"
 onClick={() => setTrapAnswers((p) => ({ ...p, [mc.id]: opt }))}
 className={`w-full text-start p-2.5 rounded-lg border cursor-pointer transition-colors ${
 picked === opt
 ? opt === mc.correctOption
 ? 'border-emerald-600 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-semibold'
 : 'border-rose-600 bg-rose-500/10 text-rose-800 dark:text-rose-200 font-semibold'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-white'
 }`}
 >
                      {opt}) {opt === 'A' ? (uiLang === 'fa' ? mc.optionAFa : mc.optionAEn) : (uiLang === 'fa' ? mc.optionBFa : mc.optionBEn)}
                    </button>
                  ))}
                </div>
                {picked && (
                  <div
                    className={`p-2.5 rounded-lg leading-relaxed ${
                      isCorrect
                        ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                        : 'bg-rose-500/10 text-rose-800 dark:text-rose-200'
                    }`}
                  >
                    <strong>{isCorrect ? t('تأیید فنی:', 'Verified:') : t('اصلاح ممیزی:', 'Audit Note:')}</strong>{' '}
                    {uiLang === 'fa' ? mc.reasonFa : mc.reasonEn}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: Multi-Year Diff & Base-Year Locking Simulator */}
      {activeTab === 'pl_version_diff' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
          <div className="lg:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-[#007AFF]" />
                <span>{t('شبیه‌ساز قفل سال مبنا (`Base-Year Lock Enforcement`)', 'Base-Year Edition Locking Simulator')}</span>
              </span>
              <span
                className={`inline-flex items-center gap-1 font-bold ${
                  yearLockRes.isLockedMatch ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {yearLockRes.isLockedMatch ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                <span>
                  {yearLockRes.isLockedMatch
                    ? t('منطبق — قفل سال رعایت شده', 'Locked Match — Valid')
                    : t('خطای اختلاط سال — رد صورت‌وضعیت!', 'Edition Drift — Rejected!')}
                </span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="rounded-lg bg-white dark:bg-[#122333] p-3 border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('مبلغ صحیح با قفل مبنا', 'Valid Locked Total')}</div>
                <div className="font-mono-tabular font-bold text-sm text-emerald-700 dark:text-emerald-300 mt-0.5">
                  {yearLockRes.validTotal.toFixed(0)} M
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] p-3 border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('مبلغ محاسبه‌شده با ردیف فعلی', 'Entered Rate Total')}</div>
                <div className={`font-mono-tabular font-bold text-sm mt-0.5 ${yearLockRes.isLockedMatch ? 'text-[#173B59] dark:text-white' : 'text-rose-600 dark:text-rose-400'}`}>
                  {yearLockRes.usedTotal.toFixed(0)} M
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] p-3 border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('انحراف خطای تعدیل مضاعف', 'Inflation Distortion')}</div>
                <div className={`font-mono-tabular font-bold text-sm mt-0.5 ${yearLockRes.isLockedMatch ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'}`}>
                  {yearLockRes.distortionPct >= 0 ? '+' : ''}
                  {yearLockRes.distortionPct.toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Version Diff Key Changes Matrix */}
            <div className="rounded-lg bg-white dark:bg-[#122333] p-3 border border-[#647783]/15 dark:border-[#243B4E] space-y-2">
              <div className="font-bold text-[#173B59] dark:text-white">
                {t('جدول مقایسه ساختاری نسخه‌های پیشین در برابر فهارس ۱۴۰۴ (برای برآورد پروژه‌های جدید)', 'Structural Diff Highlights (Legacy Editions → 1404 PBO Release)')}
              </div>
              <ul className="space-y-1.5 text-[#4A6170] dark:text-[#B9C8D3] list-disc ps-4">
                <li>
                  {t(
                    'هم‌سویی مشخصات فنی ابنیه و راه ۱۴۰۴ با ویرایش سوم نشریه ۵۵ (بخشنامه ۱۴۰۳/۵۶۹۴۵۰) و نشریه ۱۰۱ تجدیدنظر سوم.',
                    '1404 Building & Highway items align with Pub. 55 Rev. 3 (`1403/569450`) and Pub. 101 Rev. 3.'
                  )}
                </li>
                <li>
                  {t(
                    'بازنگری و کدگذاری برخی اقلام پرتکرار جدید که پیش‌تر در سال‌های قبل به صورت ردیف ستاره‌دار می‌آمدند.',
                    'Codification of recurring modern systems that previously required Clause 29 Starred Item dossiers.'
                  )}
                </li>
                <li>
                  {t(
                    'تاکید اکید: تمام تغییرات فوق فقط برای مناقصه‌ها و برآوردهای جدید سال ۱۴۰۴ است و حق تغییر کد پیمان‌های جاری سال‌های ۱۴۰۱–۱۴۰۲ را ندارد.',
                    'Strict boundary: applies solely to new 1404 tenders; never retrofit into ongoing 1401/1402 contracts.'
                  )}
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/30 dark:bg-[#0B1722] p-4 space-y-4">
            <div className="space-y-1.5">
              <div className="font-semibold text-[#173B59] dark:text-white">
                {t('۱. سال مبنای قفل‌شده در موافقت‌نامه پیمان', '1. Contract Agreement Locked Base Year')}
              </div>
              <div className="flex gap-2">
                {(['1401', '1402', '1404'] as const).map((y) => (
                  <button
 key={y}
 type="button"
 onClick={() => setContractBaseYear(y)}
 className={`flex-1 py-2 rounded-lg border font-mono-tabular font-bold cursor-pointer ${
 contractBaseYear === y
 ? 'bg-[#173B59] text-white border-[#173B59] dark:bg-[#1F4E75] dark:text-white dark:border-[#64B5FF]'
 : 'bg-white dark:bg-[#122333] border-[#647783]/25 text-[#173B59] dark:text-white'
 }`}
 >
                    {y}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="font-semibold text-[#173B59] dark:text-white">
                {t('۲. سال ردیفی که مهندس در برگه صورت‌وضعیت وارد کرده', '2. Price List Edition Picked on Billing Sheet')}
              </div>
              <div className="flex gap-2">
                {(['1401', '1402', '1404'] as const).map((y) => (
                  <button
 key={y}
 type="button"
 onClick={() => setSelectedItemYear(y)}
 className={`flex-1 py-2 rounded-lg border font-mono-tabular font-bold cursor-pointer ${
 selectedItemYear === y
 ? 'bg-[#173B59] text-white border-[#173B59] dark:bg-[#1F4E75] dark:text-white dark:border-[#64B5FF]'
 : 'bg-white dark:bg-[#122333] border-[#647783]/25 text-[#173B59] dark:text-white'
 }`}
 >
                    {y}
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="font-semibold text-[#173B59] dark:text-white">
                  {t('ضریب شاخص تعدیل دوره اجرا (فرضی)', 'Execution Period Escalation Ratio')}
                </span>
                <span className="font-mono-tabular font-bold">{escalationMultiplier.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={2.4}
                step={0.02}
                value={escalationMultiplier}
                onChange={(e) => setEscalationMultiplier(Number(e.target.value))}
                className="w-full accent-[#173B59] dark:accent-[#007AFF]"
              />
            </label>
          </div>
        </div>
      )}
    </section>
  );
};
