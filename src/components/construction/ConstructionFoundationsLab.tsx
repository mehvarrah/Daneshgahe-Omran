import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GitFork,
  Layers,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';

export type FoundationsLabTab = 'lifecycle_actors' | 'wbs_raci_studio' | 'site_docs_typology';

interface ConstructionFoundationsLabProps {
  langMode: LangMode;
  defaultTab?: FoundationsLabTab;
}

interface LifecycleStage {
  id: string;
  num: string;
  titleFa: string;
  titleEn: string;
  gateFa: string;
  gateEn: string;
  regBasisFa: string;
  regBasisEn: string;
  actors: {
    employerFa: string;
    employerEn: string;
    consultantFa: string;
    consultantEn: string;
    contractorFa: string;
    contractorEn: string;
  };
}

const LIFECYCLE_STAGES: LifecycleStage[] = [
  {
    id: 'st1',
    num: '01',
    titleFa: 'پیدایش، توجیه و مطالعات پیش‌طراحی',
    titleEn: 'Initiation, Feasibility & Pre-Design',
    gateFa: 'تأیید گزارش توجیهی فنی، اقتصادی و زیست‌محیطی (گزارش شناخت و موافقت‌نامه)',
    gateEn: 'Approved feasibility study, project charter & baseline budget authorization',
    regBasisFa: 'تصویب‌نامه ۲۵۲۵۴/ت ۵۷۶۹۷ هـ (نظام فنی و اجرایی — مراحل طرح‌های تملک دارایی)',
    regBasisEn: 'Iranian Technical System Decree 25254 (Phase 1 studies) / PMBOK Initiating',
    actors: {
      employerFa: 'تعیین نیاز طرح، تأمین اعتبار و تصویب منشور پروژه',
      employerEn: 'Defines strategic need, secures funding & signs Project Charter',
      consultantFa: 'مطالعات شناخت، مکان‌یابی، ژئوتکنیک اولیه و برآورد مقدماتی (AACE Class 4/5)',
      consultantEn: 'Runs feasibility, site/geotech scoping & Class 4/5 order-of-magnitude estimate',
      contractorFa: 'هنوز در قراردادهای سنتی (DBB) انتخاب نشده؛ در EPC/ECI امکان مشاوره ساخت‌پذیری',
      contractorEn: 'Not yet appointed in DBB; early contractor involvement (ECI) only in DB/EPC',
    },
  },
  {
    id: 'st2',
    num: '02',
    titleFa: 'طراحی پایه، تفصیلی و اسناد مناقصه',
    titleEn: 'Engineering Design & Tender Documents',
    gateFa: 'نقشه‌های فاز ۲ تاییدشده (IFC/مهر نظام مهندسی) + متره و برآورد مبنا (فهرست‌بهای سال)',
    gateEn: 'Stamped Phase-2 drawings, coordinated MEP specs & Engineer’s Cost Estimate',
    regBasisFa: 'مقررات ملی ساختمان + فهارس بهای ۱۴۰۴ + نشریه ۵۵ ویرایش ۳',
    regBasisEn: 'National Building Codes + 1404 Price Lists + Pub. 55 Rev. 3',
    actors: {
      employerFa: 'بازبینی طرح، تصویب برآورد محرمانه مبنا و صدور مجوز مناقصه',
      employerEn: 'Approves design baseline, confidential budget & tender release',
      consultantFa: 'تولید نقشه‌های معماری/سازه/تأسیسات بدون تداخل + فهرست مقادیر و شرایط خصوصی',
      consultantEn: 'Produces clash-checked drawings, BoQ & Particular Conditions',
      contractorFa: 'شرکت در مناقصه، بازدید کارگاه و تسلیم پاکات الف/ب/ج',
      contractorEn: 'Attends site walk, audits BoQ risks & submits technical/commercial bid',
    },
  },
  {
    id: 'st3',
    num: '03',
    titleFa: 'مناقصه، ارزیابی، ابلاغ قرارداد و تحویل کارگاه',
    titleEn: 'Tendering, Award & Site Handover',
    gateFa: 'امضای پیمان، تسلیم ضمانت‌نامه حسن انجام تعهدات و صورت‌جلسه تحویل زمین',
    gateEn: 'Signed contract, performance bond & formal site possession minutes',
    regBasisFa: 'قانون برگزاری مناقصات + بخشنامه ۹۶/۱۲۳۲۵۷۹ (کنترل سقف ۱۰٪ بالاسری) + ماده ۲۸ نشریه ۴۳۱۱',
    regBasisEn: 'Procurement Law + Circular 96/1232579 + Pub. 4311 Art. 28 Site Handover',
    actors: {
      employerFa: 'ارزیابی مالی–فنی، ابلاغ قرارداد و تحویل زمین بدون معارض به پیمانکار',
      employerEn: 'Evaluates bids, awards contract & hands over unencumbered site',
      consultantFa: 'پاسخ فنی به ابهامات مناقصه و معرفی دستگاه نظارت مقیم و عالیه',
      consultantEn: 'Issues tender clarifications & appoints resident supervision team',
      contractorFa: 'تأیید بازدید محل، سپردن تضامین و ارائه برنامه زمان‌بندی تفصیلی پایه',
      contractorEn: 'Provides performance guarantees & submits baseline CPM schedule',
    },
  },
  {
    id: 'st4',
    num: '04',
    titleFa: 'تجهیز کارگاه، اجرای گودبرداری، سازه و نازک‌کاری',
    titleEn: 'Mobilization & Field Construction (Hold Points)',
    gateFa: 'تأیید نقاط توقف (Hold Points)، کنترل کیفیت آزمایشگاهی، صورت‌جلسات و صورت‌وضعیت ماهانه',
    gateEn: 'Signed Hold-Point inspections, QA/QC tests, site minutes & monthly certificates',
    regBasisFa: 'نشریه ۴۳۱۱ (ماده ۲۹–۳۷) + مبحث ۱۲ (ویرایش ۵) + نشریه ۵۵ ویرایش ۳',
    regBasisEn: 'Pub. 4311 + Nat. Code 12 Rev. 5 HSE + Pub. 55 Rev. 3 Workmanship',
    actors: {
      employerFa: 'پرداخت به موقع صورت‌وضعیت‌های تاییدشده و تصویب دستورکارهای مالی جدید',
      employerEn: 'Pays certified interim bills on time & approves variation budgets',
      consultantFa: 'نظارت عالیه و کارگاهی (دستگاه نظارت)، بررسی نقشه‌های کارگاهی و رسیدگی صورت‌وضعیت',
      consultantEn: 'Inspects hold points, reviews shop drawings/RFIs & verifies interim bills',
      contractorFa: 'اجرا مطابق نقشه و برنامه، مدیریت اکیپ‌ها/پیمانکاران جزء، ایمنی کارگاه و مستندسازی',
      contractorEn: 'Executes works safely per specs, manages subcontractors & logs daily progress',
    },
  },
  {
    id: 'st5',
    num: '05',
    titleFa: 'راه‌اندازی (Commissioning)، نقشه‌های چون‌ساخت و تحویل موقت',
    titleEn: 'Commissioning, As-Built & Provisional Handover',
    gateFa: 'آزمون یکپارچه تأسیسات، تحویل نقشه‌های چون‌ساخت و صورت‌جلسه تحویل موقت + فهرست نواقص',
    gateEn: 'System commissioning tests, As-Built dossier & Provisional Acceptance with snag list',
    regBasisFa: 'ماده ۳۹ نشریه ۴۳۱۱ + جلد ۱ نشریه ۵۵ ویرایش ۳ (مستندسازی و تحویل)',
    regBasisEn: 'Pub. 4311 Art. 39 Provisional Handover + Pub. 55 Rev. 3 Vol. 1',
    actors: {
      employerFa: 'تشکیل کمیسیون تحویل موقت و تحویل‌گیری بهره‌برداری آزمایشی',
      employerEn: 'Convenes acceptance committee & accepts provisional facility handover',
      consultantFa: 'بازرسی فهرست نواقص (Punch/Snag List) و کنترل تطابق نقشه‌های چون‌ساخت',
      consultantEn: 'Compiles punch list, verifies As-Built drawings & certifies readiness',
      contractorFa: 'رفع کامل نواقص در مهلت مقرر، آموزش اپراتورها و تسلیم صورت‌وضعیت قطعی',
      contractorEn: 'Closes snag items, trains O&M crew & submits Final Account',
    },
  },
  {
    id: 'st6',
    num: '06',
    titleFa: 'دوره تضمین، تحویل قطعی و مدیریت دانش دارایی',
    titleEn: 'Defect Liability, Final Handover & Knowledge Closeout',
    gateFa: 'پایان دوره تضمین، صورت‌جلسه تحویل قطعی، آزادسازی باقی‌مانده سپرده و ثبت درس‌آموخته‌ها',
    gateEn: 'Defect-liability clearance, Final Acceptance certificate, retention release & closeout',
    regBasisFa: 'ماده ۴۱ و ۴۲ نشریه ۴۳۱۱ + استاندارد مدیریت دارایی RICS NRM 3',
    regBasisEn: 'Pub. 4311 Art. 41–42 Final Handover & Retention Release + RICS NRM 3',
    actors: {
      employerFa: 'بهره‌برداری/نگهداری و آزادسازی نهایی ضمانت‌نامه‌ها و سپرده حسن انجام کار',
      employerEn: 'Operates asset (O&M) & releases final retention/bonds upon clearance',
      consultantFa: 'بازدید پایانی پایان دوره تضمین و تأیید عدم وجود عیب ناشی از اجرا',
      consultantEn: 'Conducts end-of-defect-liability inspection & signs final clearance',
      contractorFa: 'رفع عیوب احتمالی دوره تضمین و آرشیو درس‌آموخته‌ها برای مناقصات آینده',
      contractorEn: 'Rectifies latent defects during liability window & archives lessons learned',
    },
  },
];

interface DeliveryOption {
  id: string;
  nameFa: string;
  nameEn: string;
  designReqFa: string;
  designReqEn: string;
  riskOwnerFa: string;
  riskOwnerEn: string;
  irDocFa: string;
  irDocEn: string;
  bestForFa: string;
  bestForEn: string;
}

const DELIVERY_MODELS: DeliveryOption[] = [
  {
    id: 'unit_price',
    nameFa: 'فهرست‌بهایی (مبتنی بر متره)',
    nameEn: 'Unit Price (Re-measured BoQ)',
    designReqFa: 'متوسط تا کامل (تغییرات مقدار تا حدود ±۲۵٪ در ماده ۲۹ مدیریت می‌شود)',
    designReqEn: 'Moderate to Complete (quantities re-measured in field)',
    riskOwnerFa: 'تغییر مقادیر با کارفرما؛ بهره‌وری اجرای هر واحد با پیمانکار',
    riskOwnerEn: 'Quantity risk on Employer; unit execution productivity on Contractor',
    irDocFa: 'نشریه ۴۳۱۱ (شرایط عمومی) + فهارس بهای ۱۴۰۴ + دستورالعمل تعدیل',
    irDocEn: 'Publication 4311 + 1404 Base Price Lists + Escalation Circulars',
    bestForFa: 'پروژه‌های ابنیه، راه و زیربنایی دارای عدم‌قطعیت مقادیر خاکی/پی',
    bestForEn: 'Buildings, highways & civil works where sub-surface quantities vary',
  },
  {
    id: 'lump_sum',
    nameFa: 'مبلغ مقطوع (Lump Sum / سرجمع)',
    nameEn: 'Lump Sum / Fixed-Price',
    designReqFa: 'بسیار بالا (نقشه‌های فاز ۲ و مشخصات باید ۱۰۰٪ بدون ابهام باشند)',
    designReqEn: 'Very High (100% complete IFC drawings & specs required before tender)',
    riskOwnerFa: 'ریسک خطای برآورد و افزایش مقادیر محدوده مصوب با پیمانکار است',
    riskOwnerEn: 'Quantity estimation & scope execution cost risk rests on Contractor',
    irDocFa: 'قرارداد سرجمع / مقطوع با رعایت ضوابط نظام فنی و اجرایی',
    irDocEn: 'Fixed Lump-Sum Contract Form / FIDIC Red or Yellow variants',
    bestForFa: 'پروژه‌های تکراری، استاندارد یا پروژه‌هایی با طراحی کاملاً نهایی‌شده',
    bestForEn: 'Standardized buildings or projects with frozen, fully detailed designs',
  },
  {
    id: 'epc',
    nameFa: 'طرح و ساخت / پیمانکاری عمومی (EPC / DB)',
    nameEn: 'Engineering–Procurement–Construction (EPC / Design–Build)',
    designReqFa: 'کارفرما «مبانی و مشخصات عملکردی (CAR/RFP)» را می‌دهد؛ طراحی با پیمانکار',
    designReqEn: 'Employer sets performance requirements; Contractor owns full design',
    riskOwnerFa: 'تک‌نقطه‌ای: همپوشانی طراحی، تدارکات و ساخت تماماً بر عهده پیمانکار EPC',
    riskOwnerEn: 'Single-point responsibility across engineering, procurement & construction',
    irDocFa: 'شرایط عمومی همسان جدید EPC صنعتی (بخشنامه ۱۴۰۳/۳۷۰۳۰۹ جایگزین ۵۴۹۰) / FIDIC Silver',
    irDocEn: 'Updated Iranian Industrial EPC (1403/370309 replacing 5490) / FIDIC Silver',
    bestForFa: 'پالایشگاه، نیروگاه، تصفیه‌خانه و پروژه‌های صنعتی نیازمند همزمانی طراحی–ساخت',
    bestForEn: 'Industrial plants, power/water facilities & fast-track design-build',
  },
  {
    id: 'cost_plus',
    nameFa: 'مدیریت پیمان / امانی–درصدی (Cost-Plus)',
    nameEn: 'Construction Management at Fee / Cost-Plus',
    designReqFa: 'پایین تا متوسط (اجرا می‌تواند همزمان با تکمیل طراحی آغاز شود)',
    designReqEn: 'Low to Moderate (fast-track start before full detailed design)',
    riskOwnerFa: 'ریسک هزینه مستقیم با کارفرما؛ نیازمند حسابرسی شفاف فاکتورها و دستمزد',
    riskOwnerEn: 'Direct cost risk stays with Employer; requires open-book cost auditing',
    irDocFa: 'قرارداد مدیریت پیمان (توافقی/خصوصی با شفافیت اسناد مثبته هزینه)',
    irDocEn: 'Management Contracting / Open-Book Cost-Plus Agreements',
    bestForFa: 'بازسازی بناهای خاص، پروژه‌های اضطراری یا طرح‌های با محدوده متغیر',
    bestForEn: 'Urgent repairs, complex retrofits, or evolving R&D facilities',
  },
];

interface RaciRow {
  id: string;
  taskFa: string;
  taskEn: string;
  defaultAssignments: Record<'emp' | 'pm' | 'cons' | 'sup' | 'cont', 'R' | 'A' | 'C' | 'I'>;
}

const RACI_ACTORS: { id: 'emp' | 'pm' | 'cons' | 'sup' | 'cont'; fa: string; en: string }[] = [
  { id: 'emp', fa: 'کارفرما', en: 'Employer' },
  { id: 'pm', fa: 'مدیر طرح / پروژه', en: 'PM / 4th Factor' },
  { id: 'cons', fa: 'مشاور طراح', en: 'Designer' },
  { id: 'sup', fa: 'دستگاه نظارت', en: 'Site Supervision' },
  { id: 'cont', fa: 'پیمانکار اجرا', en: 'Contractor' },
];

const RACI_INITIAL_ROWS: RaciRow[] = [
  {
    id: 'r1',
    taskFa: 'تصویب منشور، بودجه و ابلاغ تغییر مبلغ پیمان',
    taskEn: 'Approve Project Charter, Budget & Financial Variations',
    defaultAssignments: { emp: 'A', pm: 'R', cons: 'C', sup: 'C', cont: 'I' },
  },
  {
    id: 'r2',
    taskFa: 'تهیه و ارسال نقشه کارگاهی (Shop Drawing) و RFI',
    taskEn: 'Prepare & Submit Shop Drawings / Technical RFI',
    defaultAssignments: { emp: 'I', pm: 'I', cons: 'C', sup: 'A', cont: 'R' },
  },
  {
    id: 'r3',
    taskFa: 'بازرسی نقطه توقف (Hold Point) پیش از بتن‌ریزی',
    taskEn: 'Inspect & Release Pre-Pour Structural Hold Point',
    defaultAssignments: { emp: 'I', pm: 'I', cons: 'C', sup: 'A', cont: 'R' },
  },
  {
    id: 'r4',
    taskFa: 'تهیه صورت‌وضعیت موقت و کنترل ریزمتره',
    taskEn: 'Draft Monthly Interim Certificate & QTO Backup',
    defaultAssignments: { emp: 'A', pm: 'C', cons: 'I', sup: 'C', cont: 'R' },
  },
  {
    id: 'r5',
    taskFa: 'مدیریت ایمنی کارگاه (مبحث ۱۲ ویرایش ۵) و گزارش روزانه',
    taskEn: 'Maintain Site HSE Compliance & Daily Field Logs',
    defaultAssignments: { emp: 'I', pm: 'C', cons: 'I', sup: 'C', cont: 'A' },
  },
];

interface WbsBranch {
  id: string;
  code: string;
  titleFa: string;
  titleEn: string;
  weightPct: number;
  packages: { code: string; titleFa: string; titleEn: string; weightPct: number }[];
}

const SAMPLE_WBS: WbsBranch[] = [
  {
    id: 'w1',
    code: '1.1',
    titleFa: 'تجهیز کارگاه، گودبرداری و پی‌سازی',
    titleEn: 'Mobilization, Excavation & Foundations',
    weightPct: 18,
    packages: [
      { code: '1.1.1', titleFa: 'تجهیز، حصارکشی و جانمایی HSE', titleEn: 'Site Setup & HSE Fencing', weightPct: 4 },
      { code: '1.1.2', titleFa: 'خاک‌برداری و پایدارسازی دیواره گود', titleEn: 'Excavation & Shoring', weightPct: 7 },
      { code: '1.1.3', titleFa: 'بتن مگر، عایق و پی گسترده', titleEn: 'Blinding, Waterproofing & Raft Footing', weightPct: 7 },
    ],
  },
  {
    id: 'w2',
    code: '1.2',
    titleFa: 'اسکلت سازه‌ای و سقف‌ها',
    titleEn: 'Structural Frame & Slabs',
    weightPct: 34,
    packages: [
      { code: '1.2.1', titleFa: 'ستون‌ها و دیوارهای برشی طبقات', titleEn: 'Columns & Shear Walls', weightPct: 16 },
      { code: '1.2.2', titleFa: 'تیرها، دال سقف و آزمایش بتن ۲۸ روزه', titleEn: 'Beams, Slabs & 28-Day QA Tests', weightPct: 18 },
    ],
  },
  {
    id: 'w3',
    code: '1.3',
    titleFa: 'سفت‌کاری، نما و تأسیسات مکانیکی/برقی (MEP)',
    titleEn: 'Masonry, Facade & MEP Rough-In',
    weightPct: 28,
    packages: [
      { code: '1.3.1', titleFa: 'دیوارچینی و وال‌پست لرزه‌ای', titleEn: 'Masonry & Seismic Wall Ties', weightPct: 11 },
      { code: '1.3.2', titleFa: 'لوله‌کشی مکانیکی، کانال‌کشی و برق', titleEn: 'Mechanical Piping, Ducts & Electrical', weightPct: 17 },
    ],
  },
  {
    id: 'w4',
    code: '1.4',
    titleFa: 'نازک‌کاری، راه‌اندازی و تحویل موقت',
    titleEn: 'Finishes, Commissioning & Handover',
    weightPct: 20,
    packages: [
      { code: '1.4.1', titleFa: 'کف‌سازی، کاشی، رنگ و نصب تجهیزات', titleEn: 'Flooring, Painting & Fixtures', weightPct: 14 },
      { code: '1.4.2', titleFa: 'تست یکپارچه، چون‌ساخت و تحویل موقت', titleEn: 'Commissioning, As-Built & Acceptance', weightPct: 6 },
    ],
  },
];

interface SiteDocSpec {
  id: string;
  code: string;
  titleFa: string;
  titleEn: string;
  initiatorFa: string;
  initiatorEn: string;
  approverFa: string;
  approverEn: string;
  legalWeightFa: string;
  legalWeightEn: string;
  trapFa: string;
  trapEn: string;
}

const SITE_DOCS: SiteDocSpec[] = [
  {
    id: 'rfi',
    code: 'RFI',
    titleFa: 'درخواست اطلاعات فنی (Request for Information)',
    titleEn: 'Request for Information (RFI)',
    initiatorFa: 'پیمانکار (دفتر فنی کارگاه)',
    initiatorEn: 'Contractor Technical Office',
    approverFa: 'دستگاه نظارت / مشاور طراح',
    approverEn: 'Resident Supervision / Designer',
    legalWeightFa: 'مستندسازی رسمی ابهام نقشه پیش از اجرا؛ تاریخ ثبت آن در ادعای تأخیر (EOT) حیاتی است.',
    legalWeightEn: 'Formal record of drawing ambiguity before execution; timestamps feed EOT delay logs.',
    trapFa: 'شروع اجرای کار مبهم با «توافق شفاهی» بدون صدور RFI و گرفتن پاسخ کتبی.',
    trapEn: 'Executing ambiguous details on verbal assurance without logged RFI response.',
  },
  {
    id: 'si',
    code: 'SI / CVO',
    titleFa: 'دستورکار کارگاهی (Site Instruction)',
    titleEn: 'Engineer’s Site Instruction',
    initiatorFa: 'مهندس ناظر مقیم / مشاور (در حدود اختیارات)',
    initiatorEn: 'Resident Engineer / Consultant (within mandate)',
    approverFa: 'کارفرما (در صورت تغییر هزینه یا مدت پیمان)',
    approverEn: 'Employer (whenever cost or contract duration is impacted)',
    legalWeightFa: 'مستند پایه برای پرداخت کارهای جدید یا تغییرات؛ باید تاریخ، نقشه پیوست و شرح دقیق داشته باشد.',
    legalWeightEn: 'Primary entitlement trigger for variations; requires date, drawing ref & clear scope.',
    trapFa: 'اجرای دستورکار دارای بار مالی جدید بدون تأیید مقام مجاز کارفرما در پیمان.',
    trapEn: 'Executing cost-bearing instructions issued beyond the site engineer’s contractual authority.',
  },
  {
    id: 'mom',
    code: 'MOM',
    titleFa: 'صورت‌جلسه کارگاهی (Minutes of Meeting)',
    titleEn: 'Site Meeting Minutes & Progress Log',
    initiatorFa: 'مشترک (پیمانکار و دستگاه نظارت)',
    initiatorEn: 'Joint (Contractor & Supervision)',
    approverFa: 'امضای مشترک کارفرما، مشاور و پیمانکار در موارد تعهدآور',
    approverEn: 'Signed jointly by Employer, Consultant & Contractor for binding scope',
    legalWeightFa: 'تنها مبنای رسمی برای ثبت مقادیر پنهان‌شونده (مثل عمق گود یا پی پیش از پرکردن) در صورت‌وضعیت.',
    legalWeightEn: 'Mandatory evidence for concealed works (e.g. trench depth before backfill) in billing.',
    trapFa: 'نوشتن صورت‌جلسه با اعداد کلی بدون پیوست کردن کروکی، عکس تاریخ‌دار و نام و امضای کامل.',
    trapEn: 'Vague minutes lacking dimensioned sketches, dated photos, or authorized signatories.',
  },
  {
    id: 'daily',
    code: 'DPR',
    titleFa: 'گزارش روزانه کارگاه و ثبت دانش (Daily Log & Lessons Learned)',
    titleEn: 'Daily Site Report & Knowledge Log',
    initiatorFa: 'سرپرست کارگاه و دفتر فنی پیمانکار',
    initiatorEn: 'Site Superintendent & Field Engineer',
    approverFa: 'تأیید رویت دستگاه نظارت مقیم به‌صورت روزانه/هفتگی',
    approverEn: 'Countersigned daily/weekly by Resident Site Supervisor',
    legalWeightFa: 'شامل آمار نفرات هر اکیپ، ماشین‌آلات فعال/متوقف، شرایط جوی و حوادث؛ سند اصلی دفاع در دعاوی تأخیر.',
    legalWeightEn: 'Tracks labor headcount, active/idle equipment, weather & incidents for delay substantiation.',
    trapFa: 'تکمیل فرمالیته گزارش‌ها در پایان ماه که باعث از بین رفتن اعتبار حقوقی تاریخ‌ها می‌شود.',
    trapEn: 'Back-filling daily logs at month-end, destroying evidentiary credibility in disputes.',
  },
];

export const ConstructionFoundationsLab: React.FC<ConstructionFoundationsLabProps> = ({
  langMode,
  defaultTab = 'lifecycle_actors',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] = useState<FoundationsLabTab>(defaultTab);
  const [selectedStageId, setSelectedStageId] = useState<string>(LIFECYCLE_STAGES[0].id);
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string>(DELIVERY_MODELS[0].id);

  // Interactive Time-Cost Trade-off Simulator (Hypothetical Educational Data)
  const [normalDays, setNormalDays] = useState<number>(100);
  const [directCost, setDirectCost] = useState<number>(800);
  const [dailyIndirect, setDailyIndirect] = useState<number>(3.5);
  const [crashDays, setCrashDays] = useState<number>(10);
  const [crashSlope, setCrashSlope] = useState<number>(2.2);

  // Interactive RACI Auditor State
  const [raciRowId, setRaciRowId] = useState<string>(RACI_INITIAL_ROWS[2].id);
  const [customRaci, setCustomRaci] = useState<
    Record<'emp' | 'pm' | 'cons' | 'sup' | 'cont', 'R' | 'A' | 'C' | 'I'>
  >(() => RACI_INITIAL_ROWS[2].defaultAssignments);

  // Interactive WBS Package Selector
  const [selectedBranchId, setSelectedBranchId] = useState<string>(SAMPLE_WBS[0].id);
  // Site Doc Selector
  const [selectedDocId, setSelectedDocId] = useState<string>(SITE_DOCS[0].id);

  const selectedStage = useMemo(
    () => LIFECYCLE_STAGES.find((s) => s.id === selectedStageId) || LIFECYCLE_STAGES[0],
    [selectedStageId]
  );

  const selectedDelivery = useMemo(
    () => DELIVERY_MODELS.find((d) => d.id === selectedDeliveryId) || DELIVERY_MODELS[0],
    [selectedDeliveryId]
  );

  const tradeOff = useMemo(() => {
    const tNorm = Math.max(10, Number.isFinite(normalDays) ? normalDays : 100);
    const cDir = Math.max(0, Number.isFinite(directCost) ? directCost : 800);
    const cInd = Math.max(0, Number.isFinite(dailyIndirect) ? dailyIndirect : 3.5);
    const cDays = Math.min(Math.max(0, Number.isFinite(crashDays) ? crashDays : 0), tNorm - 5);
    const sCrash = Math.max(0, Number.isFinite(crashSlope) ? crashSlope : 2.2);

    const normalTotal = cDir + cInd * tNorm;
    const crashedDuration = tNorm - cDays;
    const addedDirect = sCrash * cDays;
    const crashedDirect = cDir + addedDirect;
    const crashedIndirect = cInd * crashedDuration;
    const crashedTotal = crashedDirect + crashedIndirect;
    const netSavings = normalTotal - crashedTotal;

    return {
      normalTotal,
      crashedDuration,
      addedDirect,
      crashedTotal,
      netSavings,
      economical: sCrash < cInd,
    };
  }, [normalDays, directCost, dailyIndirect, crashDays, crashSlope]);

  const raciAudit = useMemo(() => {
    const vals = Object.values(customRaci);
    const aCount = vals.filter((v) => v === 'A').length;
    const rCount = vals.filter((v) => v === 'R').length;
    const issuesFa: string[] = [];
    const issuesEn: string[] = [];
    if (aCount === 0) {
      issuesFa.push('خطای حاکمیتی: هیچ پاسخ‌گوی نهایی (A) برای این فعالیت تعیین نشده است.');
      issuesEn.push('Governance Error: Zero Accountable (A) owner assigned to this deliverable.');
    } else if (aCount > 1) {
      issuesFa.push(`خطای تضاد مسئولیت: ${aCount} نهاد همزمان علامت A دارند! در هر ردیف RACI باید دقیقاً یک A وجود داشته باشد.`);
      issuesEn.push(`Split Accountability Error: ${aCount} actors marked (A). Every RACI row must have exactly ONE Accountable.`);
    }
    if (rCount === 0 && aCount === 0) {
      issuesFa.push('هیچ مجری مستقیم (R) تعیین نشده است.');
      issuesEn.push('No Responsible (R) executor assigned.');
    } else if (rCount === 0) {
      issuesFa.push('توصیه: به‌جز حالت‌های خاصی که همان شخص A خود مجری است، بهتر است یک R مشخص داشته باشید.');
      issuesEn.push('Advisory: Unless A executes the task personally, assign an explicit Responsible (R).');
    }
    return {
      ok: aCount === 1 && (rCount >= 1 || aCount === 1),
      strictOk: aCount === 1 && rCount >= 1,
      aCount,
      rCount,
      issuesFa,
      issuesEn,
    };
  }, [customRaci]);

  const selectedBranch = useMemo(
    () => SAMPLE_WBS.find((b) => b.id === selectedBranchId) || SAMPLE_WBS[0],
    [selectedBranchId]
  );

  const selectedDoc = useMemo(
    () => SITE_DOCS.find((d) => d.id === selectedDocId) || SITE_DOCS[0],
    [selectedDocId]
  );

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs"
    >
      {/* Studio Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#647783]/15 dark:border-[#243B4E]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
            <span className="font-semibold text-[#0066D6] dark:text-[#64B5FF]">
              {t('استودیو تعاملی محور A · مبانی مدیریت ساخت', 'Track A Interactive Foundations Lab')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">CM-101 &amp; CM-102</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white">
            {t(
              'آزمایشگاه چرخه عمر، نظام ۲۵۲۵۴، WBS/RACI، مکاتبات کارگاهی و موازنه زمان–هزینه',
              'Project Lifecycle, Decree 25254, WBS/RACI Auditor, Site Docs & Time–Cost Lab'
            )}
          </h3>
        </div>

        {/* Clean Tab Bar */}
        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/15 dark:border-[#243B4E]">
          {(
            [
              { id: 'lifecycle_actors', fa: 'چرخه عمر، قرارداد و زمان–هزینه', en: 'Lifecycle, Contracts & Trade-Off', icon: Layers },
              { id: 'wbs_raci_studio', fa: 'ممیزی WBS و ماتریس RACI', en: 'WBS & RACI Matrix Auditor', icon: GitFork },
              { id: 'site_docs_typology', fa: 'تیپ‌شناسی و مکاتبات کارگاه', en: 'Typologies & Site Docs', icon: FileText },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
 active
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'text-[#4A6170] dark:text-[#94A8B6] hover:text-[#173B59] dark:hover:text-white'
 }`}
 >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{uiLang === 'fa' ? tab.fa : tab.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: LIFECYCLE, ACTORS, DELIVERY & TIME-COST SIMULATOR */}
      {activeTab === 'lifecycle_actors' && (
        <div className="space-y-6">
          {/* 1A. 6-Stage Project Lifecycle & Actors Explorer */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#007AFF]" />
                <span>{t('کاوشگر چرخه عمر پروژه و مسئولیت ارکان (۲۵۲۵۴ و PMBOK)', 'Lifecycle Stage Gates & Actor Responsibilities')}</span>
              </div>
              <span className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                {t('روی هر مرحله کلیک کنید', 'Select a lifecycle phase')}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {LIFECYCLE_STAGES.map((st) => {
                const selected = st.id === selectedStage.id;
                return (
                  <button
 key={st.id}
 type="button"
 onClick={() => setSelectedStageId(st.id)}
 className={`text-start rounded-xl border p-2.5 transition-colors cursor-pointer space-y-1 ${
 selected
 ? 'border-[#173B59] dark:border-[#64B5FF] bg-[#173B59] text-white'
 : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] text-[#173B59] dark:text-white hover:border-[#007AFF]/65'
 }`}
 >
                    <div className={`text-[11px] font-mono-tabular font-bold ${selected ? 'text-[#64B5FF]' : 'text-[#647783] dark:text-[#94A8B6]'}`}>
                      {st.num}
                    </div>
                    <div className="text-xs font-semibold leading-snug">
                      {uiLang === 'fa' ? st.titleFa : st.titleEn}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Stage Detail Card */}
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4 space-y-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#647783]/15 dark:border-[#243B4E]">
                <div className="font-bold text-sm text-[#173B59] dark:text-white">
                  {selectedStage.num} · {uiLang === 'fa' ? selectedStage.titleFa : selectedStage.titleEn}
                </div>
                <span className="font-mono-tabular text-[11px] text-[#0066D6] dark:text-[#64B5FF] font-semibold">
                  {uiLang === 'fa' ? selectedStage.regBasisFa : selectedStage.regBasisEn}
                </span>
              </div>

              <div className="rounded-lg border border-[#007AFF]/30 bg-[#F2F8FF] dark:bg-[#182633] p-3 text-[#4A6170] dark:text-[#D5DFE6]">
                <strong className="text-[#173B59] dark:text-white">
                  {t('دروازه خروج مرحله (Stage Gate): ', 'Stage-Gate Deliverable: ')}
                </strong>
                {uiLang === 'fa' ? selectedStage.gateFa : selectedStage.gateEn}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3 space-y-1">
                  <div className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                    {t('۱. کارفرما (رکن اول)', '1. Employer / Owner')}
                  </div>
                  <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                    {uiLang === 'fa' ? selectedStage.actors.employerFa : selectedStage.actors.employerEn}
                  </p>
                </div>
                <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3 space-y-1">
                  <div className="font-bold text-[#173B59] dark:text-[#7DB4DD]">
                    {t('۲. مشاور و دستگاه نظارت (رکن دوم)', '2. Consultant & Site Supervision')}
                  </div>
                  <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                    {uiLang === 'fa' ? selectedStage.actors.consultantFa : selectedStage.actors.consultantEn}
                  </p>
                </div>
                <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3 space-y-1">
                  <div className="font-bold text-emerald-700 dark:text-emerald-400">
                    {t('۳. پیمانکار و پیمانکار جزء (رکن سوم)', '3. Contractor & Subcontractors')}
                  </div>
                  <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                    {uiLang === 'fa' ? selectedStage.actors.contractorFa : selectedStage.actors.contractorEn}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 1B. Delivery Models Comparator & Time-Cost Trade-Off Calculator */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E]">
            {/* Delivery Matrix */}
            <div className="lg:col-span-6 space-y-3">
              <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#007AFF]" />
                <span>{t('مقایسه‌گر روش‌های تحویل و توزیع ریسک پیمان', 'Project Delivery & Risk Allocation Matrix')}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DELIVERY_MODELS.map((dm) => {
                  const active = dm.id === selectedDelivery.id;
                  return (
                    <button
 key={dm.id}
 type="button"
 onClick={() => setSelectedDeliveryId(dm.id)}
 className={`text-start px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
 active
 ? 'border-[#173B59] dark:border-[#64B5FF] bg-[#173B59] text-white'
 : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] text-[#173B59] dark:text-white'
 }`}
 >
                      {uiLang === 'fa' ? dm.nameFa : dm.nameEn}
                    </button>
                  );
                })}
              </div>
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4 space-y-2 text-xs">
                <div>
                  <strong className="text-[#173B59] dark:text-[#64B5FF]">
                    {t('بلوغ طراحی پیش از مناقصه: ', 'Required Design Readiness: ')}
                  </strong>
                  <span className="text-[#4A6170] dark:text-[#B9C8D3]">
                    {uiLang === 'fa' ? selectedDelivery.designReqFa : selectedDelivery.designReqEn}
                  </span>
                </div>
                <div>
                  <strong className="text-[#173B59] dark:text-[#64B5FF]">
                    {t('توزیع ریسک هزینه/مقدار: ', 'Cost & Quantity Risk Owner: ')}
                  </strong>
                  <span className="text-[#4A6170] dark:text-[#B9C8D3]">
                    {uiLang === 'fa' ? selectedDelivery.riskOwnerFa : selectedDelivery.riskOwnerEn}
                  </span>
                </div>
                <div>
                  <strong className="text-[#173B59] dark:text-[#64B5FF]">
                    {t('اسناد حاکم نمونه (ایران / بین‌المللی): ', 'Reference Contract Forms: ')}
                  </strong>
                  <span className="text-[#4A6170] dark:text-[#B9C8D3]">
                    {uiLang === 'fa' ? selectedDelivery.irDocFa : selectedDelivery.irDocEn}
                  </span>
                </div>
                <div>
                  <strong className="text-[#173B59] dark:text-[#64B5FF]">
                    {t('بهترین کاربرد: ', 'Optimal Use Case: ')}
                  </strong>
                  <span className="text-[#4A6170] dark:text-[#B9C8D3]">
                    {uiLang === 'fa' ? selectedDelivery.bestForFa : selectedDelivery.bestForEn}
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Time-Cost Trade-Off Sandbox */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                  <Calculator className="w-4 h-4 text-[#007AFF]" />
                  <span>{t('موازنه‌گر زمان–هزینه (مثال آموزشی فرضی)', 'Time–Cost Crashing Sandbox (Educational)')}</span>
                </div>
                <span className="text-[11px] font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                  S_c vs C_indirect
                </span>
              </div>

              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4 space-y-3 text-xs">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <label className="space-y-1">
                    <span className="block text-[11px] text-[#4A6170] dark:text-[#94A8B6]">
                      {t('مدت عادی T (روز)', 'Normal Days T')}
                    </span>
                    <input
                      type="number"
                      min={15}
                      max={1000}
                      value={normalDays}
                      onChange={(e) => setNormalDays(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="block text-[11px] text-[#4A6170] dark:text-[#94A8B6]">
                      {t('هزینه مستقیم (واحد)', 'Direct Cost (Units)')}
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={directCost}
                      onChange={(e) => setDirectCost(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="block text-[11px] text-[#4A6170] dark:text-[#94A8B6]">
                      {t('بالاسری روزانه C_ind', 'Daily Overhead')}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={dailyIndirect}
                      onChange={(e) => setDailyIndirect(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="block text-[11px] text-[#4A6170] dark:text-[#94A8B6]">
                      {t('روز تسریع مسیر بحرانی', 'Crash Days (Critical)')}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={Math.max(0, normalDays - 5)}
                      value={crashDays}
                      onChange={(e) => setCrashDays(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                    />
                  </label>
                  <label className="space-y-1 sm:col-span-2">
                    <span className="block text-[11px] text-[#4A6170] dark:text-[#94A8B6]">
                      {t('شیب هزینه تسریع فعالیت بحرانی S_c (واحد/روز)', 'Crash Cost Slope S_c (Units/day)')}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={0.1}
                      value={crashSlope}
                      onChange={(e) => setCrashSlope(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E]">
                  <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E] p-2.5">
                    <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{t('هزینه کل عادی', 'Normal Total')}</div>
                    <div className="text-sm font-bold font-mono-tabular text-[#173B59] dark:text-white">
                      {tradeOff.normalTotal.toFixed(1)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E] p-2.5">
                    <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                      {t(`هزینه کل (${tradeOff.crashedDuration} روز)`, `Crashed (${tradeOff.crashedDuration}d)`)}
                    </div>
                    <div className="text-sm font-bold font-mono-tabular text-[#173B59] dark:text-white">
                      {tradeOff.crashedTotal.toFixed(1)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E] p-2.5">
                    <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{t('تفاوت خالص', 'Net Delta')}</div>
                    <div
                      className={`text-sm font-bold font-mono-tabular ${
                        tradeOff.netSavings >= 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {tradeOff.netSavings >= 0 ? `+${tradeOff.netSavings.toFixed(1)}` : tradeOff.netSavings.toFixed(1)}
                    </div>
                  </div>
                </div>

                <div className="text-[11px] leading-relaxed text-[#4A6170] dark:text-[#B9C8D3]">
                  {tradeOff.economical
                    ? t(
                        'شرط اقتصادی برقرار است (S_c < C_indirect): فشرده‌سازی فعالیت بحرانی باعث کاهش هزینه کل پروژه می‌شود.',
                        'Economical (S_c < C_indirect): Crashing this critical task lowers total project cost.'
                      )
                    : t(
                        'هشدار هزینه (S_c >= C_indirect): هزینه مستقیم تسریع از صرفه‌جویی بالاسری روزانه بیشتر است و فقط در صورت جریمه تاخیر قرارداد توجیه دارد.',
                        'Cost Alert (S_c >= C_indirect): Direct crash penalty exceeds daily overhead savings unless liquidated damages justify it.'
                      )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WBS 100% RULE & INTERACTIVE RACI MATRIX AUDITOR */}
      {activeTab === 'wbs_raci_studio' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* WBS Explorer */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                <GitFork className="w-4 h-4 text-[#007AFF]" />
                <span>{t('ساختار شکست کار (WBS) و قانون ۱۰۰٪', 'WBS Hierarchy & 100% Rule')}</span>
              </div>
              <span className="font-mono-tabular text-xs font-bold text-emerald-700 dark:text-emerald-400">
                Σ = {SAMPLE_WBS.reduce((s, b) => s + b.weightPct, 0)}%
              </span>
            </div>

            <div className="space-y-2">
              {SAMPLE_WBS.map((br) => {
                const selected = br.id === selectedBranch.id;
                const pkgSum = br.packages.reduce((s, p) => s + p.weightPct, 0);
                return (
                  <button
 key={br.id}
 type="button"
 onClick={() => setSelectedBranchId(br.id)}
 className={`w-full text-start rounded-xl border p-3 transition-colors cursor-pointer space-y-1.5 ${
 selected
 ? 'border-[#173B59] dark:border-[#64B5FF] bg-[#173B59] text-white'
 : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] text-[#173B59] dark:text-white hover:border-[#007AFF]/65'
 }`}
 >
                    <div className="flex items-center justify-between text-xs font-mono-tabular">
                      <span className="font-bold">WBS {br.code}</span>
                      <span className={selected ? 'text-[#64B5FF]' : 'text-[#647783] dark:text-[#94A8B6]'}>
                        {br.weightPct}% (Σ packages = {pkgSum}%)
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-semibold">
                      {uiLang === 'fa' ? br.titleFa : br.titleEn}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-3.5 space-y-2">
              <div className="text-xs font-bold text-[#173B59] dark:text-white">
                {t(`بسته‌های کاری زیرمجموعه ${selectedBranch.code}:`, `Work Packages under ${selectedBranch.code}:`)}
              </div>
              {selectedBranch.packages.map((pkg) => (
                <div
                  key={pkg.code}
                  className="flex items-center justify-between gap-2 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E] px-3 py-2 text-xs"
                >
                  <span className="font-medium text-[#173B59] dark:text-slate-200">
                    <span className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#64B5FF] me-2">
                      {pkg.code}
                    </span>
                    {uiLang === 'fa' ? pkg.titleFa : pkg.titleEn}
                  </span>
                  <span className="font-mono-tabular font-bold text-[#173B59] dark:text-white">
                    {pkg.weightPct}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive RACI Matrix Auditor */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4 text-[#007AFF]" />
                <span>{t('ممیزی تعاملی ماتریس مسئولیت RACI', 'Interactive RACI Governance Auditor')}</span>
              </div>
              <span className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                {t('قاعده طلایی: دقیقاً یک «A» در هر ردیف', 'Golden Rule: Exactly ONE "A" per row')}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {RACI_INITIAL_ROWS.map((row) => {
                const active = row.id === raciRowId;
                return (
                  <button
 key={row.id}
 type="button"
 onClick={() => {
 setRaciRowId(row.id);
 setCustomRaci(row.defaultAssignments);
 }}
 className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
 active
 ? 'border-[#173B59] dark:border-[#64B5FF] bg-[#173B59] text-white'
 : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] text-[#4A6170] dark:text-[#B9C8D3]'
 }`}
 >
                    {uiLang === 'fa' ? row.taskFa : row.taskEn}
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4 space-y-3">
              <div className="text-xs text-[#4A6170] dark:text-[#B9C8D3]">
                {t(
                  'نقش هر رکن را برای تمرین ممیزی تغییر دهید: R (مجری کار)، A (پاسخ‌گوی نهایی / تاییدکننده)، C (مشورت‌شونده)، I (مطلع‌شونده).',
                  'Toggle roles to test governance validation: R (Responsible), A (Accountable), C (Consulted), I (Informed).'
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                {RACI_ACTORS.map((actor) => {
                  const val = customRaci[actor.id];
                  return (
                    <div
                      key={actor.id}
                      className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-2.5 space-y-2 text-center"
                    >
                      <div className="text-[11px] font-bold text-[#173B59] dark:text-white min-h-[28px] flex items-center justify-center">
                        {uiLang === 'fa' ? actor.fa : actor.en}
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {(['R', 'A', 'C', 'I'] as const).map((code) => (
                          <button
 key={code}
 type="button"
 onClick={() =>
 setCustomRaci((prev) => ({ ...prev, [actor.id]: code }))
 }
 className={`py-1 rounded text-xs font-mono-tabular font-bold cursor-pointer ${
 val === code
 ? code === 'A'
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white'
 : code === 'R'
 ? 'bg-[#173B59] text-white'
 : 'bg-[#647783] text-white'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#647783] dark:text-[#94A8B6]'
 }`}
 >
                            {code}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Validation Output */}
              <div
                className={`rounded-xl border p-3 text-xs flex items-start gap-2 ${
                  raciAudit.strictOk
                    ? 'border-emerald-500/35 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-900 dark:text-emerald-200'
                    : 'border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/25 text-amber-950 dark:text-amber-200'
                }`}
              >
                {raciAudit.strictOk ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  {raciAudit.strictOk ? (
                    <span>
                      {t(
                        'ماتریس RACI این فعالیت معتبر است: دقیقاً یک پاسخ‌گوی نهایی (A) و حداقل یک مجری مستقیم (R) وجود دارد.',
                        'Valid RACI governance: Exactly one Accountable (A) owner and at least one Responsible (R) executor.'
                      )}
                    </span>
                  ) : (
                    (uiLang === 'fa' ? raciAudit.issuesFa : raciAudit.issuesEn).map((msg, i) => (
                      <div key={i}>{msg}</div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PROJECT TYPOLOGIES & SITE DOCUMENTATION DISCIPLINE */}
      {activeTab === 'site_docs_typology' && (
        <div className="space-y-5">
          {/* Project Typology Table */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-[#007AFF]" />
              <span>{t('تفاوت مهندسی و قراردادی پروژه‌های ساختمانی، عمرانی و صنعتی', 'Typology Matrix: Building vs. Civil Infrastructure vs. Heavy Industrial')}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#647783]/20 dark:border-[#243B4E] text-[#647783] dark:text-[#94A8B6]">
                    <th className="text-start py-2 pe-3">{t('شاخص مقایسه', 'Dimension')}</th>
                    <th className="text-start py-2 px-3">{t('ساختمانی (ابنیه)', 'Building / Vertical')}</th>
                    <th className="text-start py-2 px-3">{t('عمرانی / زیربنایی', 'Civil / Infrastructure')}</th>
                    <th className="text-start py-2 ps-3">{t('صنعتی (EPC)', 'Heavy Industrial')}</th>
                  </tr>
                </thead>
                <tbody className="text-[#1A242D] dark:text-slate-200">
                  <tr className="border-b border-[#647783]/15 dark:border-[#243B4E]">
                    <td className="py-2.5 pe-3 font-bold text-[#173B59] dark:text-[#64B5FF]">
                      {t('توزیع ریسک و هزینه غالب', 'Dominant Cost & Risk')}
                    </td>
                    <td className="py-2.5 px-3">{t('تداخل معماری–سازه–MEP و تغییر سلیقه کارفرما', 'Arch/Struct/MEP clashes & finishes scope')}</td>
                    <td className="py-2.5 px-3">{t('ژئوتکنیک خطی، معارض تاسیسات شهری و ماشین‌آلات خاکی', 'Linear geotech, ROW utilities & earthwork fleet')}</td>
                    <td className="py-2.5 ps-3">{t('تجهیزات مکانیکی/ابزاردقیق (Long-Lead) و P&ID', 'Long-lead process equipment & piping loops')}</td>
                  </tr>
                  <tr className="border-b border-[#647783]/15 dark:border-[#243B4E]">
                    <td className="py-2.5 pe-3 font-bold text-[#173B59] dark:text-[#64B5FF]">
                      {t('فرمت متداول پیمان (ایران)', 'Typical Contract Form')}
                    </td>
                    <td className="py-2.5 px-3">{t('فهرست‌بهای ابنیه ۴۳۱۱ یا پیمان مقطوع سرجمع', 'Building 1404 Price List (4311) or Lump Sum')}</td>
                    <td className="py-2.5 px-3">{t('فهرست‌بهای راه/آب ۴۳۱۱ با تعدیل فصلی', 'Highway/Water Price List + Quarterly Escalation')}</td>
                    <td className="py-2.5 ps-3">{t('همسان جدید EPC (۱۴۰۳/۳۷۰۳۰۹) / FIDIC Silver', 'Updated EPC (1403/370309) / FIDIC Silver')}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pe-3 font-bold text-[#173B59] dark:text-[#64B5FF]">
                      {t('تمرکز راه‌اندازی (Commissioning)', 'Commissioning Focus')}
                    </td>
                    <td className="py-2.5 px-3">{t('آسانسور، چیلر/BMS و اعلام حریق', 'HVAC, elevators, fire/BMS systems')}</td>
                    <td className="py-2.5 px-3">{t('تست هیدرواستاتیک خط، روسازی و ایمنی ترافیک', 'Pipeline hydrotest, IRI pavement & traffic safety')}</td>
                    <td className="py-2.5 ps-3">{t('پیش‌راه‌اندازی سرد/گرم (Pre-Comm & Performance Test)', 'Cold/Hot loops & Performance Guarantee Tests')}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Site Correspondence Explorer */}
          <div className="space-y-3 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E]">
            <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#007AFF]" />
              <span>{t('نظام مکاتبات مهندسی کارگاه (RFI، دستورکار، صورت‌جلسه و گزارش روزانه)', 'Site Correspondence & Record Discipline')}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SITE_DOCS.map((doc) => {
                const active = doc.id === selectedDoc.id;
                return (
                  <button
 key={doc.id}
 type="button"
 onClick={() => setSelectedDocId(doc.id)}
 className={`text-start rounded-xl border p-2.5 cursor-pointer transition-colors space-y-0.5 ${
 active
 ? 'border-[#173B59] dark:border-[#64B5FF] bg-[#173B59] text-white'
 : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] text-[#173B59] dark:text-white'
 }`}
 >
                    <div className={`text-[11px] font-mono-tabular font-bold ${active ? 'text-[#64B5FF]' : 'text-[#647783] dark:text-[#94A8B6]'}`}>
                      {doc.code}
                    </div>
                    <div className="text-xs font-semibold truncate">
                      {uiLang === 'fa' ? doc.titleFa.split('(')[0] : doc.titleEn.split('(')[0]}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1.5">
                <div>
                  <strong className="text-[#173B59] dark:text-[#64B5FF]">{t('صادرکننده: ', 'Initiated By: ')}</strong>
                  <span className="text-[#4A6170] dark:text-[#B9C8D3]">{uiLang === 'fa' ? selectedDoc.initiatorFa : selectedDoc.initiatorEn}</span>
                </div>
                <div>
                  <strong className="text-[#173B59] dark:text-[#64B5FF]">{t('مرجع تأیید/تصویب: ', 'Approved By: ')}</strong>
                  <span className="text-[#4A6170] dark:text-[#B9C8D3]">{uiLang === 'fa' ? selectedDoc.approverFa : selectedDoc.approverEn}</span>
                </div>
                <div>
                  <strong className="text-[#173B59] dark:text-[#64B5FF]">{t('وزن قراردادی و مالی: ', 'Contractual Weight: ')}</strong>
                  <span className="text-[#4A6170] dark:text-[#B9C8D3]">{uiLang === 'fa' ? selectedDoc.legalWeightFa : selectedDoc.legalWeightEn}</span>
                </div>
              </div>
              <div className="rounded-lg border border-rose-500/25 bg-rose-50/50 dark:bg-rose-950/20 p-3 space-y-1">
                <div className="font-bold text-rose-800 dark:text-rose-300">
                  {t('خطای رایج کارگاهی:', 'Common Field Trap:')}
                </div>
                <p className="text-[#4A6170] dark:text-[#D5DFE6] leading-relaxed">
                  {uiLang === 'fa' ? selectedDoc.trapFa : selectedDoc.trapEn}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
