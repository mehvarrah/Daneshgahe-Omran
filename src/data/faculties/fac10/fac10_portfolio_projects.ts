/**
 * Faculty 10 (fac10 / CE-950) — Phase 14 Capstone Projects & Portfolio Verification Data
 * Purely educational, hypothetical project scenarios explicitly tagged (`داده فرضی/آموزشی`).
 * Version-locked references: 1404 Price Lists, Pub. 55 Rev. 3 (1403), Code 12 Rev. 5 (1403),
 * Circulars 96/1232579 & 101/173073, Pub. 4311 / EPC 1403/370309, ISO 19650 / 31000 / 9001.
 */

import type { ConstructionModeId } from '../../../contracts/calculator_modes';

export interface Fac10CapstoneStep {
  id: string;
  stageNum: number;
  titleFa: string;
  titleEn: string;
  deliverableFa: string;
  deliverableEn: string;
  qaCheckFa: string;
  qaCheckEn: string;
  moduleCode: string;
  lessonId: string;
  workshopId: string;
  calculatorMode?: ConstructionModeId;
  toolsPairFa: string;
  toolsPairEn: string;
}

export interface Fac10PortfolioCapstone {
  id: string;
  code: string;
  isHypothetical: true;
  badgeFa: string;
  badgeEn: string;
  titleFa: string;
  titleEn: string;
  scenarioFa: string;
  scenarioEn: string;
  governingDocsFa: string[];
  governingDocsEn: string[];
  linkedWorkshopIds: string[];
  linkedRoleIds: string[];
  steps: Fac10CapstoneStep[];
}

export interface Fac10PortfolioQaCriterion {
  id: string;
  code: string;
  titleFa: string;
  titleEn: string;
  detailFa: string;
  detailEn: string;
}

export const FAC10_PORTFOLIO_CAPSTONES: Fac10PortfolioCapstone[] = [
  {
    id: 'cap_01_urban_tower',
    code: 'CAP-01',
    isHypothetical: true,
    badgeFa: 'پروژه آموزشی و فرضی · چرخه کامل ساختمان شهری',
    badgeEn: 'Hypothetical Educational Case · Urban RC Building Cycle',
    titleFa: 'پروژه جامع ۱ · ساختمان بتنی ۸ طبقه شهری (دفتر فنی تا کارگاه و صورت‌وضعیت)',
    titleEn: 'Capstone 1 · 8-Story Urban RC Building (Technical Office, Billing & Site Control)',
    scenarioFa:
      'ساختمان فرضی بتنی با ۲ زیرزمین و ۶ طبقه روی همکف (زیربنای کل فرضی ۳٬۶۰۰ مترمربع). هدف: تبدیل نقشه‌های هماهنگ معماری و سازه به ریزمتره مستند، برآورد فهرست‌بهای ابنیه ۱۴۰۴، کنترل تعدیل و صورت‌وضعیت موقت و برنامه اجرایی کارگاه و ایمنی مبحث ۱۲.',
    scenarioEn:
      'Hypothetical 8-story concrete building (2 basements + 6 upper levels, 3,600 m2 training footprint). Connects coordinated architectural/structural drawings into QTO, 1404 Building Price List estimate, escalation & progress billing, S-curve EVM tracking, and site HSE control.',
    governingDocsFa: [
      'فهرست‌بهای ابنیه ۱۴۰۴ (۱۴۰۳/۷۴۲۹۴۸)',
      'دستورالعمل تعدیل ۱۰۱/۱۷۳۰۷۳',
      'نشریه ۵۵ تجدیدنظر سوم (۱۴۰۳/۵۶۹۴۵۰)',
      'مبحث ۱۲ ویرایش پنجم (آذر ۱۴۰۳)',
    ],
    governingDocsEn: [
      '1404 Building Price List (1403/742948)',
      'Escalation Instruction 101/173073',
      'Publication 55 Rev. 3 (1403/569450)',
      'National Code 12 Rev. 5 (2024)',
    ],
    linkedWorkshopIds: [
      'ws_01_qto',
      'ws_02_estimate',
      'ws_04_escalation',
      'ws_05_billing',
      'ws_06_control',
      'ws_09_site',
    ],
    linkedRoleIds: [
      'role_tech_office',
      'role_qs_estimator',
      'role_billing_escalation',
      'role_planner_control',
      'role_site_superintendent',
    ],
    steps: [
      {
        id: 'cap_01_s1',
        stageNum: 1,
        titleFa: 'ریزمتره و لیست‌وفر آرماتور (BBS) بدون دوباره‌شماری گره‌ها',
        titleEn: 'Overlap-Free Concrete, Formwork & Rebar BBS Take-Off',
        deliverableFa: 'جدول ریزمتره تیر/ستون/دال با کسر فصل مشترک و جدول وزن میلگرد به تفکیک قطر',
        deliverableEn: 'Beam-column-slab QTO sheet deducting joint intersections + bar schedule by diameter',
        qaCheckFa: 'تطبیق حجم بتن خالص با پرت سفارش (Waste Factor) و جداسازی کامل هر دو عدد',
        qaCheckEn: 'Verify net concrete volume is kept distinct from batch-order waste margin',
        moduleCode: 'CM-202',
        lessonId: 'f10_takeoff',
        workshopId: 'ws_01_qto',
        calculatorMode: 'takeoff_concrete',
        toolsPairFa: 'Excel / LibreOffice Calc',
        toolsPairEn: 'Excel / free LibreOffice Calc',
      },
      {
        id: 'cap_01_s2',
        stageNum: 2,
        titleFa: 'برآورد پایه با فهرست‌بهای ابنیه ۱۴۰۴ و کنترل ضرایب فصل',
        titleEn: 'Base BoQ Pricing via 1404 Building Price List & Preamble Multipliers',
        deliverableFa: 'فایل BoQ با کد دقیق فصل/ردیف ۱۴۰۴، استناد بند مقدمه و علامت‌گذاری اقلام ستاره‌دار',
        deliverableEn: 'Priced BoQ citing exact 1404 item codes, preamble rules & starred-item flags',
        qaCheckFa: 'قفل بودن سال مبنا (۱۴۰۴) و عدم اختلاط کد یا نرخ سال‌های گذشته',
        qaCheckEn: 'Verify 1404 version locking with zero cross-year price-list mixing',
        moduleCode: 'CM-402',
        lessonId: 'f10_pricelist_1404',
        workshopId: 'ws_02_estimate',
        calculatorMode: 'takeoff_concrete',
        toolsPairFa: 'Excel / LibreOffice Calc',
        toolsPairEn: 'Excel / free LibreOffice Calc',
      },
      {
        id: 'cap_01_s3',
        stageNum: 3,
        titleFa: 'کاربرگ صورت‌وضعیت موقت، کسورات قانونی و تعدیل فصلی',
        titleEn: 'Interim Payment Certificate, Retention Deductions & Seasonal Escalation',
        deliverableFa: 'صورت‌وضعیت ماهانه با مصالح پای‌کار، استهلاک پیش‌پرداخت، حسن انجام کار ۱۰٪ و کاربرگ تعدیل',
        deliverableEn: 'Monthly certificate with materials on site, 10% retention & escalation worksheet',
        qaCheckFa: 'تفکیک کامل مبالغ مشمول تعدیل از اقلام غیرمشمول و برچسب شاخص فرضی',
        qaCheckEn: 'Separate escalation-eligible sums from excluded amounts & label training indices',
        moduleCode: 'CM-601',
        lessonId: 'f10_billing',
        workshopId: 'ws_05_billing',
        calculatorMode: 'earned_value',
        toolsPairFa: 'Excel / LibreOffice Calc',
        toolsPairEn: 'Excel / free LibreOffice Calc',
      },
      {
        id: 'cap_01_s4',
        stageNum: 4,
        titleFa: 'شبکه CPM، منحنی S و پایش ارزش کسب‌شده (EVM)',
        titleEn: 'CPM Baseline Schedule, S-Curve & Earned Value Diagnostics',
        deliverableFa: 'جدول فعالیت‌های بحرانی، گزارش ماهانه CPI/SPI و برنامه جبرانی انحراف برنامه',
        deliverableEn: 'Critical path log, monthly CPI/SPI/EAC briefing & recovery schedule note',
        qaCheckFa: 'هم‌خوانی وزن مالی فعالیت‌های WBS با مبلغ کل برآورد مرحله ۲',
        qaCheckEn: 'Verify WBS budget baseline sum reconciles against Stage 2 total estimate',
        moduleCode: 'CM-803',
        lessonId: 'f10_control',
        workshopId: 'ws_06_control',
        calculatorMode: 'earned_value',
        toolsPairFa: 'Primavera P6 / ProjectLibre · Power BI Free',
        toolsPairEn: 'Primavera P6 / free ProjectLibre · free Power BI',
      },
      {
        id: 'cap_01_s5',
        stageNum: 5,
        titleFa: 'تجهیز کارگاه، نقاط توقف نشریه ۵۵ ویرایش ۳ و کنترل ایمنی مبحث ۱۲',
        titleEn: 'Site Logistics, Pub. 55 Rev. 3 Hold Points & Code 12 Rev. 5 Safety Plan',
        deliverableFa: 'چیدمان جانمایی کارگاه (شعاع تاور/دپوی میلگرد)، چک‌لیست ITP و گزارش نرخ TRIR',
        deliverableEn: 'Crane/laydown site layout plan, concrete ITP checklist & OSHA/Code 12 safety log',
        qaCheckFa: 'رعایت حریم تاج گود، جداسازی مسیر تردد خودرو و استناد دقیق مبحث ۱۲ ویرایش ۵',
        qaCheckEn: 'Confirm excavation crest setback, one-way haul loop & Code 12 Rev. 5 alignment',
        moduleCode: 'CM-1103',
        lessonId: 'f10_hse',
        workshopId: 'ws_09_site',
        calculatorMode: 'safety_qc',
        toolsPairFa: 'چک‌لیست میدانی · ابزار ۲۶',
        toolsPairEn: 'Field Checklists · Tool #26',
      },
    ],
  },
  {
    id: 'cap_02_infra_claims',
    code: 'CAP-02',
    isHypothetical: true,
    badgeFa: 'پروژه آموزشی و فرضی · قرارداد زیرساختی و ادعا',
    badgeEn: 'Hypothetical Educational Case · Infrastructure Tender & Claims',
    titleFa: 'پروژه جامع ۲ · مناقصه زیرساختی، تجزیه‌بها و پرونده ادعای تأخیر (۴۳۱۱ / EPC / FIDIC)',
    titleEn: 'Capstone 2 · Civil Infrastructure Tender, Unit-Rate & Forensic EOT Claim',
    scenarioFa:
      'سناریوی فرضی احداث تقاطع غیرهمسطح و ابنیه فنی زیربنایی در قالب قرارداد فهرست‌بها/طرح‌وساخت. دانشجو از تجزیه‌بهای اقلام خاص (۹۶/۱۲۳۲۵۷۹) و ارزیابی دوپاکتی ۳ پیشنهاد پیمانکار تا تحلیل علت تأخیر بحرانی (Time Impact Analysis) و تنظیم لایحه تمدید مدت مستند پیش می‌رود.',
    scenarioEn:
      'Hypothetical urban grade-separation & civil culvert package. Guides the learner from non-schedule unit-rate analysis (96/1232579) and 2-envelope tender scoring across 3 hypothetical bids to forensic delay analysis and EOT claim substantiation.',
    governingDocsFa: [
      'بخشنامه تجزیه‌بهای ۹۶/۱۲۳۲۵۷۹ (سقف تخفیف ۱۰٪ بالاسری)',
      'نشریه ۴۳۱۱ (اصلاحیه ۱۳۹۸) و همسان EPC (۱۴۰۳/۳۷۰۳۰۹)',
      'نظام فنی و اجرایی یکپارچه کشور (۲۵۲۵۴)',
      'پروتکل تاخیرات SCL ویرایش دوم و FIDIC 2017',
    ],
    governingDocsEn: [
      'Unit-Rate Circular 96/1232579 (10% Overhead Discount Cap)',
      'Pub. 4311 General Conditions & EPC Form 1403/370309',
      'National Unified Technical System Decree 25254',
      'SCL Delay & Disruption Protocol 2nd Ed. / FIDIC 2017',
    ],
    linkedWorkshopIds: ['ws_03_unit_rate', 'ws_04_escalation', 'ws_07_tender', 'ws_08_claims'],
    linkedRoleIds: ['role_unit_rate', 'role_contracts_claims', 'role_cost_control', 'role_project_manager'],
    steps: [
      {
        id: 'cap_02_s1',
        stageNum: 1,
        titleFa: 'تجزیه‌بهای اقلام ستاره‌دار در ۶ جدول بخشنامه ۹۶/۱۲۳۲۵۷۹',
        titleEn: 'Starred Item Unit-Rate Analysis across Circular 96/1232579 Tables 1–6',
        deliverableFa: 'کاربرگ شفاف هزینه مصالح، دستمزد، ماشین‌آلات، حمل و کنترل ضریب بالاسری ۱.۳۰ / ۱.۱۷',
        deliverableEn: 'Transparent labor/plant/material/haul sheet auditing 1.30 vs 1.17 floor',
        qaCheckFa: 'تأیید قید بودن برچسب نرخ بازار فرضی/آموزشی و استناد راندمان ماشین‌آلات',
        qaCheckEn: 'Confirm hypothetical market rate labeling & explicit equipment productivity basis',
        moduleCode: 'CM-302',
        lessonId: 'f10_unit_rate',
        workshopId: 'ws_03_unit_rate',
        calculatorMode: 'equipment_prod',
        toolsPairFa: 'Excel / LibreOffice Calc',
        toolsPairEn: 'Excel / free LibreOffice Calc',
      },
      {
        id: 'cap_02_s2',
        stageNum: 2,
        titleFa: 'تحلیل ریسک قیمتی و شبیه‌سازی عدم قطعیت هزینه و زمان (ISO 31000)',
        titleEn: 'Cost Sensitivity & Schedule Risk Register Audit (ISO 31000 / Monte Carlo)',
        deliverableFa: 'ثبت ریسک کمّی‌شده، شاخص ریسک P80 و سپر احتیاطی مجاز پیش از پیشنهاد قیمت',
        deliverableEn: 'Quantified risk register, P80 reserve sizing & tender price sensitivity check',
        qaCheckFa: 'تفکیک شفاف ریسک قابل انتقال پیمانکار از ریسک مالکیت کارفرما',
        qaCheckEn: 'Differentiate contractor-allocated risk vs. employer risk events cleanly',
        moduleCode: 'CM-1101',
        lessonId: 'f10_risk_mgmt',
        workshopId: 'ws_07_tender',
        calculatorMode: 'cpm_pert',
        toolsPairFa: 'Excel / LibreOffice · Python/SciPy (آزاد)',
        toolsPairEn: 'Excel / LibreOffice · free Python/SciPy',
      },
      {
        id: 'cap_02_s3',
        stageNum: 3,
        titleFa: 'ارزیابی فنی–مالی دوپاکتی مناقصه بین ۳ پیمانکار فرضی',
        titleEn: 'Two-Envelope Tender Evaluation & Unbalanced Bid Screening (3 Bids)',
        deliverableFa: 'جدول امتیاز فنی–مالی، آزمون نرخ بالاسری غیرعادی و یادداشت پیشنهاد برنده به کمیسیون',
        deliverableEn: 'Weighted technical-commercial scoring memo + front-loading anomaly screen',
        qaCheckFa: 'بررسی عدم نقض سقف تخفیف ۱۰٪ بالاسری و منطق تطبیق قیمت تراز‌شده',
        qaCheckEn: 'Verify 10% overhead discount cap compliance & equalized price formula audit',
        moduleCode: 'CM-701',
        lessonId: 'f10_tender_delivery',
        workshopId: 'ws_07_tender',
        calculatorMode: 'earned_value',
        toolsPairFa: 'Excel / LibreOffice Calc',
        toolsPairEn: 'Excel / free LibreOffice Calc',
      },
      {
        id: 'cap_02_s4',
        stageNum: 4,
        titleFa: 'تفکیک احکام تعدیل در صورت‌وضعیت و کنترل مرزهای ماده ۳۰ و ۳۷ نشریه ۴۳۱۱',
        titleEn: 'Escalation Boundary Audit & Variations Under Pub. 4311 Art. 29/30/37',
        deliverableFa: 'جدول تحلیل حدود ±۲۵٪ تغییرات مقادیر و اثر تعدیل اقلام کار جدید بر جریان نقدی',
        deliverableEn: '±25% quantity variation boundary audit + new-item escalation impact table',
        qaCheckFa: 'استناد دقیق ماده ۲۹ (تغییر مقادیر) و ماده ۳۰ (تاخیرات مجاز/غیرمجاز)',
        qaCheckEn: 'Cite Pub. 4311 Art. 29 (±25% variation) & Art. 30 (time extension grounds)',
        moduleCode: 'CM-702',
        lessonId: 'f10_contracts_4311',
        workshopId: 'ws_04_escalation',
        calculatorMode: 'earned_value',
        toolsPairFa: 'Excel / LibreOffice Calc',
        toolsPairEn: 'Excel / free LibreOffice Calc',
      },
      {
        id: 'cap_02_s5',
        stageNum: 5,
        titleFa: 'تحلیل تأخیر هم‌زمان (Concurrent Delay) و لایحه نهایی EOT / SCL',
        titleEn: 'Concurrent Delay Windows Analysis & Formal EOT Substantiation Dossier',
        deliverableFa: 'ماتریس رویدادهای تأخیر کارفرما–پیمانکار، پیش‌نویس اخطار زمانی و مقایسه با FIDIC 2017',
        deliverableEn: 'Chronological delay log, time-bar notice check & 4311 vs. FIDIC Cl. 20 memo',
        qaCheckFa: 'پرهیز کامل از ادعای حقوقی قطعی و ارجاع بررسی حقوقی نهایی به وکیل پروژه',
        qaCheckEn: 'Explicitly frame deliverable as technical support (not formal legal counsel)',
        moduleCode: 'CM-703',
        lessonId: 'f10_fidic_claims',
        workshopId: 'ws_08_claims',
        calculatorMode: 'cpm_pert',
        toolsPairFa: 'ProjectLibre / Primavera P6 · واژه‌پرداز آزاد/تجاری',
        toolsPairEn: 'ProjectLibre / P6 · Word / LibreOffice Writer',
      },
    ],
  },
  {
    id: 'cap_03_bim_lifecycle',
    code: 'CAP-03',
    isHypothetical: true,
    badgeFa: 'پروژه آموزشی و فرضی · BIM 4D/5D و چرخه عمر دارایی',
    badgeEn: 'Hypothetical Educational Case · 4D/5D BIM & Asset Handover',
    titleFa: 'پروژه جامع ۳ · دوقلوی دیجیتال و هماهنگی 4D/5D تا تحویل بهره‌برداری (O&M)',
    titleEn: 'Capstone 3 · ISO 19650 CDE, 4D/5D Quantity Reconciliation & Asset Handover',
    scenarioFa:
      'چرخه یکپارچه اطلاعات از تبادل فایل‌های IFC بین رشته‌های سازه، معماری و MEP در چهار دروازه CDE تا تداخل‌سنجی 4D، ممیزی خطای متره 5D در برابر فهرست‌بها و بستن پرونده راه‌اندازی و تحویل (As-Built & NRM 3). هر دو مسیر نرم‌افزاری تجاری و آزاد/رایگان پشتیبانی می‌شود.',
    scenarioEn:
      'End-to-end information management workflow from federated IFC exchange across ISO 19650 CDE gates to 4D crane/MEP clash resolution, 5D BoQ reconciliation against manual QTO, and Commissioning/NRM 3 O&M handover via commercial or free FOSS tools.',
    governingDocsFa: [
      'سری استاندارد ISO 19650-1/2 و buildingSMART IFC 4',
      'BIM Handbook 4th Ed. (2025) & UK BIM Framework',
      'نشریه ۵۵ ویرایش ۳ (بخش مستندسازی چون‌ساخت)',
      'RICS NRM 3 (2nd Ed.) — هزینه چرخه عمر و نگهداری دارایی',
    ],
    governingDocsEn: [
      'ISO 19650-1/2 & buildingSMART IFC 4 Open Standard',
      'BIM Handbook 4th Ed. (2025) & UK BIM Framework',
      'Pub. 55 Rev. 3 (As-Built & Handover Documentation)',
      'RICS NRM 3 (2nd Ed.) — Asset Maintenance & LCCA',
    ],
    linkedWorkshopIds: ['ws_01_qto', 'ws_06_control', 'ws_09_site', 'ws_10_bim'],
    linkedRoleIds: ['role_bim_4d5d', 'role_qs_estimator', 'role_planner_control', 'role_project_manager'],
    steps: [
      {
        id: 'cap_03_s1',
        stageNum: 1,
        titleFa: 'تنظیم BEP و عبور کانتینرها از دروازه‌های CDE (WIP -> Published)',
        titleEn: 'ISO 19650 Container Naming & CDE Gate Approval Audit (S0 -> A4)',
        deliverableFa: 'جدول ممیزی هم‌راستایی مختصات (Shared Coordinates) و پاک‌سازی خطاهای IfcProxy',
        deliverableEn: 'Shared-coordinate checklist & zero-IfcBuildingElementProxy compliance log',
        qaCheckFa: 'تضمین عدم ورود فایل فاقد کد نام‌گذاری BEP به محدوده Shared/Published',
        qaCheckEn: 'Verify non-BEP or proxy-broken models stay blocked at WIP gate',
        moduleCode: 'CM-1201',
        lessonId: 'f10_modern',
        workshopId: 'ws_10_bim',
        calculatorMode: 'takeoff_concrete',
        toolsPairFa: 'Revit / Navisworks یا Bonsai / IfcOpenShell (آزاد)',
        toolsPairEn: 'Revit / Navisworks or free FOSS Bonsai / IfcOpenShell',
      },
      {
        id: 'cap_03_s2',
        stageNum: 2,
        titleFa: 'نگاشت ساختار WBS برنامه‌ریزی به اشیاء IFC و تشخیص تداخل 4D',
        titleEn: 'WBS-to-IFC Linking, Hard/Soft Clash Resolution & 4D Crane Sequencing',
        deliverableFa: 'گزارش Clash میانی سازه–تاسیسات، رفع برخورد بازوی تاورکرین و شبیه‌ساز ۱۶ هفته‌ای 4D',
        deliverableEn: 'Structural-MEP clash log, crane-sweep fix & 16-week 4D timeline review',
        qaCheckFa: 'تطبیق هر فعالیت زمان‌بندی WBS با شناسه GUID / کلاس IFC متناظر',
        qaCheckEn: 'Verify each schedule WBS line item maps deterministically to IFC entities',
        moduleCode: 'CM-1202',
        lessonId: 'f10_bim_4d5d',
        workshopId: 'ws_10_bim',
        calculatorMode: 'cpm_pert',
        toolsPairFa: 'Navisworks / Synchro یا Blender/Bonsai + ProjectLibre',
        toolsPairEn: 'Navisworks / Synchro or free Bonsai + ProjectLibre',
      },
      {
        id: 'cap_03_s3',
        stageNum: 3,
        titleFa: 'آشتی مقادیر 5D BIM با ریزمتره دستی کارگاه ۱ (کشف دوباره‌شماری و قالب‌تراشی)',
        titleEn: '5D BIM vs. Manual Price-List QTO Reconciliation & Variance Sign-Off',
        deliverableFa: 'جدول CSV آشتی ۵بعدی با کسر تلاقی تیر–ستون، پرت واقعی میلگرد و تفکیک بازشوهای قالب‌بندی',
        deliverableEn: 'Exported 5D reconciliation CSV correcting concrete overlaps & opening deductions',
        qaCheckFa: 'صفر کردن اختلاف عددی با مرجع دستی ممیزی‌شده در کارگاه ۱۰',
        qaCheckEn: 'Eliminate net variance gap between raw model output and audited BoQ',
        moduleCode: 'CM-1202',
        lessonId: 'f10_bim_4d5d',
        workshopId: 'ws_10_bim',
        calculatorMode: 'takeoff_concrete',
        toolsPairFa: 'Bonsai Costing / Excel / آزمایشگاه کارگاه ۱۰',
        toolsPairEn: 'Free Bonsai Costing / Excel / Workshop 10 Lab',
      },
      {
        id: 'cap_03_s4',
        stageNum: 4,
        titleFa: 'تحلیل هزینه چرخه عمر (LCCA) و مهندسی ارزش تجهیزات تاسیساتی (RICS NRM 3)',
        titleEn: 'Value Engineering & Life-Cycle Cost Analysis (LCCA) for Facility Systems',
        deliverableFa: 'مقایسه ارزش فعلی خالص (NPV) دو گزینه سیستم تاسیسات بر اساس عمر مفید و هزینه انرژی/نگهداری',
        deliverableEn: 'NPV LCCA comparison of two MEP options across CapEx, OpEx & renewal cycles',
        qaCheckFa: 'ذکر نرخ تنزیل واقعی و تفکیک هزینه‌های سرمایه‌ای اولیه از بهره‌برداری ۳۰ساله',
        qaCheckEn: 'State explicit real discount rate and separate CapEx vs 30-yr OpEx/renewal',
        moduleCode: 'CM-1002',
        lessonId: 'f10_value_lcca',
        workshopId: 'ws_06_control',
        calculatorMode: 'earned_value',
        toolsPairFa: 'Excel / LibreOffice Calc',
        toolsPairEn: 'Excel / free LibreOffice Calc',
      },
      {
        id: 'cap_03_s5',
        stageNum: 5,
        titleFa: 'بسته نهایی راه‌اندازی (Commissioning)، نقشه‌های چون‌ساخت و تحویل قطعی',
        titleEn: 'Commissioning Checklists, As-Built Package & Defect Liability Closure',
        deliverableFa: 'لیست رفع نواقص (Snag/Punch List)، کتابچه O&M و سند آزادسازی تضمین دوره تحویل',
        deliverableEn: 'Signed snag-closure matrix, COBie/O&M dossier & final handover checklist',
        qaCheckFa: 'تطبیق وضعیت تحویل موقت، دوره تضمین و تحویل قطعی با ماده ۳۹ و ۴۱ نشریه ۴۳۱۱',
        qaCheckEn: 'Verify provisional/final handover milestones match Pub. 4311 Art. 39 & 41',
        moduleCode: 'CM-1302',
        lessonId: 'f10_handover_dl',
        workshopId: 'ws_09_site',
        calculatorMode: 'safety_qc',
        toolsPairFa: 'چک‌لیست مستندات O&M / ابزار ۲۶',
        toolsPairEn: 'O&M Handover Pack / Tool #26',
      },
    ],
  },
];

export const FAC10_PORTFOLIO_QA_CRITERIA: Fac10PortfolioQaCriterion[] = [
  {
    id: 'qa_version_lock',
    code: 'QA-01',
    titleFa: 'قفل دقیق نسخه اسناد و فهرست‌بها',
    titleEn: 'Strict Document & Price-List Version Locking',
    detailFa:
      'ذکر صریح سال مبنا (فهرست‌بهای ۱۴۰۴، نشریه ۵۵ تجدیدنظر سوم، مبحث ۱۲ ویرایش پنجم) در هدر هر کاربرگ و پرهیز از ترکیب نرخ یا ضرایب سال‌های مختلف.',
    detailEn:
      'State active edition explicitly on every header (1404 Price Lists, Pub. 55 Rev. 3, Code 12 Rev. 5) with zero cross-year mixing.',
  },
  {
    id: 'qa_hypothetical_tag',
    code: 'QA-02',
    titleFa: 'مرزبندی داده‌های فرضی آموزشی با ارقام واقعی',
    titleEn: 'Hypothetical vs. Official Data Separation',
    detailFa:
      'برچسب زدن شفاف نرخ‌های بازار، شاخص‌های تعدیل تمرینی و تعداد روز کارگاه به‌عنوان «داده فرضی/آموزشی» تا اشتباهاً جای استعلام رسمی یا مشاوره حقوقی استفاده نشود.',
    detailEn:
      'Explicitly tag practice market rates, training indices, and sample project quantities as hypothetical educational inputs.',
  },
  {
    id: 'qa_traceable_math',
    code: 'QA-03',
    titleFa: 'محاسبه مرحله‌ای و قابل ممیزی (Audit Trail)',
    titleEn: 'Transparent Formula & Audit Trail',
    detailFa:
      'نمایش فرمول‌ها، کسر گره‌ها، ضرایب ارتفاع/منطقه و رفرنس نقشه/ماده پیمان در کنار اعداد نهایی — پرهیز کامل از اعداد بی‌منبع.',
    detailEn:
      'Expose formula logic, overlap deductions, regional/height coefficients, and clause citations beside every final output.',
  },
  {
    id: 'qa_dual_tools',
    code: 'QA-04',
    titleFa: 'استقلال از انحصار نرم‌افزاری (تجاری + آزاد/رایگان)',
    titleEn: 'Vendor-Neutral Dual Toolchain (Commercial + FOSS)',
    detailFa:
      'امکان تولید خروجی هم در ابزارهای تجاری رایج بازار و هم در جایگزین‌های آزاد/رایگان (LibreOffice Calc، ProjectLibre، Bonsai/IfcOpenShell، Python).',
    detailEn:
      'Ensure deliverables remain reproducible using both commercial standards and free open-source tools (LibreOffice, ProjectLibre, Bonsai).',
  },
  {
    id: 'qa_role_alignment',
    code: 'QA-05',
    titleFa: 'انطباق خروجی با نقش شغلی هدف مصاحبه',
    titleEn: 'Direct Alignment with Target Career Role Artifact',
    detailFa:
      'پوشش کامل چک‌لیست «نمونه‌کار قابل ارائه» برای نقش منتخب در جدول مسیرهای ۱۰گانه شغلی و اتصال آن به پروژه‌های جامع.',
    detailEn:
      'Directly satisfy the portfolio deliverable criteria specified for the active role among the 10 career tracks.',
  },
];
