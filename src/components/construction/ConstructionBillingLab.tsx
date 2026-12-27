import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  Lock,
  PackageCheck,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  computeFac10DashboardSnapshot,
  toggleFac10WorkshopDone,
} from '../../lib/construction/fac10_progress';
import { solveClause29Compliance } from '../../lib/construction/fac10_engineering_solvers';
import { RichMathText } from '../lesson/TextbookMath';

export type ConstructionBillingTab =
  | 'bill_ipc_audit'
  | 'bill_workshop5_sheet'
  | 'bill_materials_retention'
  | 'bill_error_hunt';

interface ConstructionBillingLabProps {
  langMode: LangMode;
  defaultTab?: ConstructionBillingTab;
  onOpenCalculatorMode?: () => void;
  embeddedInWorkshop?: boolean;
}

interface IpcGateDoc {
  id: string;
  titleFa: string;
  titleEn: string;
  criticalRuleFa: string;
  criticalRuleEn: string;
  rejectionRiskFa: string;
  rejectionRiskEn: string;
}

const IPC_GATE_DOCS: IpcGateDoc[] = [
  {
    id: 'doc_qto_backup',
    titleFa: '۱. ریزمتره محوربندی‌شده و کد فهرست‌بهای قفل‌شده',
    titleEn: '1. Axis-Tagged Detailed QTO & Locked Base Code',
    criticalRuleFa: 'هر ردیف صورت‌وضعیت به شیت محاسبات هندسی (محور، طبقه، شماره نقشه) و سال مبنای قفل‌شده متصل باشد.',
    criticalRuleEn: 'Every billed line traces back to axis/level geometry sheets and locked contract base-year items.',
    rejectionRiskFa: 'بدون ریزمتره، ناظر حق کسر کل ردیف تا ارائه مستندات را دارد.',
    rejectionRiskEn: 'Without traceable QTO backups, the consultant may hold the entire line certification.',
  },
  {
    id: 'doc_hidden_minutes',
    titleFa: '۲. صورت‌جلسه کارهای پوشیده (امضا پیش از بتن‌ریزی/دفن)',
    titleEn: '2. Hidden-Work Site Minutes (Signed Prior to Casting/Backfill)',
    criticalRuleFa: 'عمق واقعی شفته/پی، وزن میلگرد مدفون، لوله دفنی و بستر خاک‌ریزی پیش از پوشانده‌شدن باید با ناظر مقیم صورت‌جلسه شود.',
    criticalRuleEn: 'Trench depth, buried rebar, blinding, and underground conduits require signed field minutes before concealment.',
    rejectionRiskFa: 'پاس‌نشدن در رسیدگی دیوان محاسبات و حذف اضافه‌عمق/آرماتور مدفون در صورت‌وضعیت قطعی.',
    rejectionRiskEn: 'Post-burying claims routinely face disallowance during final account & statutory audit.',
  },
  {
    id: 'doc_work_order',
    titleFa: '۳. دستورکار کتبی ابلاغی (`Work Order`) برای کار اضافی/جدید',
    titleEn: '3. Written Work Order / Site Instruction for Scope Additions',
    criticalRuleFa: 'اجرای شفاهی یا تغییر جزئیات بدون ابلاغ کتبی مشاور/کارفرما مجوز ورود به صورت‌وضعیت و کار ستاره‌دار نیست.',
    criticalRuleEn: 'Verbal site requests never authorize payment for extra scope or Clause 29c Starred Items.',
    rejectionRiskFa: 'رد کامل بهای کارهای بدون دستورکار به‌عنوان کار بدون مجوز کارفرما.',
    rejectionRiskEn: 'Uninstructed additions risk total rejection as unauthorized contractor work.',
  },
  {
    id: 'doc_qa_reports',
    titleFa: '۴. تاییدیه آزمایشگاه کنترل کیفیت (مقاومت بتن، تراکم، جوش)',
    titleEn: '4. Passing QA/QC Test Certificates (Concrete, Compaction, NDT)',
    criticalRuleFa: 'گزارش قبولی تراکم لایه خاکی، نمونه ۷/۲۸ روزه بتن و آزمایش غیرمخرب جوش ضمیمه بخش مربوطه باشد.',
    criticalRuleEn: 'Attach compaction pass slips, 7/28-day concrete breaks, and weld NDT approvals for billed elements.',
    rejectionRiskFa: 'توقف پرداخت فصل مربوطه یا جریمه افت کیفیت وفق مشخصات فنی.',
    rejectionRiskEn: 'Withholding payment on non-conforming lots or triggering quality penalty deductions.',
  },
];

interface BoqBillLine {
  id: string;
  code: string;
  titleFa: string;
  titleEn: string;
  cumAmountBase: number;
  noteFa: string;
  noteEn: string;
}

const DEFAULT_BILL_LINES: BoqBillLine[] = [
  {
    id: 'line_excav',
    code: '030201',
    titleFa: 'گودبرداری و عملیات خاکی پی با ماشین (فصل ۳ ابنیه · دارای صورت‌جلسه)',
    titleEn: 'Machine Foundation Excavation & Earthwork (Ch. 03 · Minuted)',
    cumAmountBase: 6400,
    noteFa: 'داده آموزشی فرضی · تجمعی از شروع (فصل ۰۴ بنایی با سنگ است)',
    noteEn: 'Hypothetical training figure · Cumulative (Ch. 03 = Machine Earthwork)',
  },
  {
    id: 'line_conc',
    code: '080202',
    titleFa: 'بتن آماده سازه‌ای و قالب‌بندی فونداسیون و ستون‌ها (فصل ۵ و ۸)',
    titleEn: 'Structural Concrete & Formwork (Ch. 05 & 08)',
    cumAmountBase: 14200,
    noteFa: 'آزمایشگاه ۲۸ روزه تاییدشده',
    noteEn: '28-day cylinder QA passed',
  },
  {
    id: 'line_rebar',
    code: '070102',
    titleFa: 'آرماتوربندی نصب‌شده در سازه (تفکیک خاموت و طولی طبق BBS)',
    titleEn: 'Installed Rebar (Split Stirrups/Main Bars per BBS)',
    cumAmountBase: 9800,
    noteFa: 'میلگردهای باقی‌مانده در انبار از این سطر مجزا هستند',
    noteEn: 'Yard stockpile excluded from this installed line',
  },
  {
    id: 'line_starred',
    code: '29C-*1',
    titleFa: 'کار جدید ستاره‌دار مصوب با دستورکار کتبی (همسان‌شده مبنا)',
    titleEn: 'Approved Clause 29c Starred Work (Base-Deflated)',
    cumAmountBase: 2600,
    noteFa: 'دارای مجوز ماده ۲۹ و صورت‌جلسه',
    noteEn: 'Authorized Work Order attached',
  },
];

interface BillingTrapCase {
  id: string;
  titleFa: string;
  titleEn: string;
  scenarioFa: string;
  scenarioEn: string;
  trapLabelFa: string;
  trapLabelEn: string;
  options: { id: string; labelFa: string; labelEn: string }[];
  correctId: string;
  explanationFa: string;
  explanationEn: string;
}

const BILLING_TRAP_CASES: BillingTrapCase[] = [
  {
    id: 'trap_mos_double',
    titleFa: 'تله ۱: دو بار پرداخت برای میلگرد مصرف‌شده در سقف',
    titleEn: 'Trap 1: Double-Paying Installed Rebar via Un-Cleared Stockpiles',
    scenarioFa:
      'در صورت‌وضعیت ۲ بابت ۸۰ تن میلگرد دپو در انبار کارگاه پول مصالح پای‌کار پرداخت شده بود. در ماه ۳ تمام ۸۰ تن بسته و بتن‌ریزی شده و کامل در فصل ۰۷ صورت‌وضعیت ۳ آمده، اما کارشناس فراموش کرده بخش مصالح پای‌کار را صفر کند!',
    scenarioEn:
      'IPC #2 paid Materials on Site for 80 tons of yard rebar. In Month 3, all 80 tons are installed and billed in full under Chapter 07, yet the engineer left the 80 tons sitting inside Materials on Site!',
    trapLabelFa: 'نوع تخلف حسابداری چیست؟',
    trapLabelEn: 'What is the core billing audit violation?',
    options: [
      {
        id: 'opt_double',
        labelFa: 'پرداخت مضاعف: کارفرما هم پول آرماتور نصب‌شده را داده و هم هنوز پول انبار آن را پس نگرفته است',
        labelEn: 'Double Payment: client pays full installed rebar rate while leaving stockpile credit un-cleared',
      },
      {
        id: 'opt_ok',
        labelFa: 'ایرادی ندارد و پای‌کار در صورت‌وضعیت قطعی خودبه‌خود حذف می‌شود',
        labelEn: 'Acceptable until Final Account closure removes stockpiles',
      },
      {
        id: 'opt_tax',
        labelFa: 'فقط مربوط به درصد مالیات تکلیفی است',
        labelEn: 'Only affects statutory tax percentage',
      },
    ],
    correctId: 'opt_double',
    explanationFa:
      'به محض نصب مصالح در کار دائم و درج در فصول فهرست‌بها، باید دقیقاً همان مقدار از جدول مصالح پای‌کار کم شود؛ در غیر این صورت پیمانکار حدود ۱۰۰٪ + ۶۰٪ اضافه دریافت نقدی غیرمجاز می‌گیرد.',
    explanationEn:
      'Whenever stockpiled material enters permanent work, Materials on Site must drop dollar-for-dollar to prevent paying for the same steel twice.',
  },
  {
    id: 'trap_hidden',
    titleFa: 'تله ۲: اضافه‌عمق پی بدون صورت‌جلسه پیش از بتن‌ریزی',
    titleEn: 'Trap 2: Extra Footing Depth Billed Without Pre-Cast Site Minutes',
    scenarioFa:
      'پیمانکار در صورت‌وضعیت ۵ ادعا می‌کند به دلیل سستی خاک کف پی، ۴۵ سانتی‌متر بیشتر گودبرداری و بتن مگر ریخته شده و باید پرداخت شود؛ اما هیچ صورت‌جلسه امضاشده با ناظر پیش از اجرای مگر وجود ندارد.',
    scenarioEn:
      'Contractor claims 45 cm of extra footing excavation & blinding in IPC #5 due to soft subgrade, but no Site Minutes were signed by the Resident Engineer prior to pouring.',
    trapLabelFa: 'تصمیم صحیح ناظر و دفتر فنی چیست؟',
    trapLabelEn: 'What is the compliant Resident Engineer ruling?',
    options: [
      {
        id: 'opt_reject_min',
        labelFa: 'رد ردیف مازاد تا زمان احراز فنی مجاز (چون کار پوشیده فاقد صورت‌جلسه و دستورکار معتبر قابل تایید خودکار نیست)',
        labelEn: 'Disallow extra buried claim lacking contemporaneous signed minutes and written instruction',
      },
      {
        id: 'opt_pay_oral',
        labelFa: 'تایید بر اساس حرف شفاهی سرپرست کارگاه پیمانکار',
        labelEn: 'Approve based on contractor superintendent’s verbal assurance',
      },
      {
        id: 'opt_add_retention',
        labelFa: 'پرداخت در ردیف مصالح پای‌کار',
        labelEn: 'Park the claim inside Materials on Site',
      },
    ],
    correctId: 'opt_reject_min',
    explanationFa:
      'عملیات پوشیده بدون صورت‌جلسه مشترک قبل از بتن‌ریزی/خاک‌ریزی یکی از رایج‌ترین موارد برگشت صورت‌وضعیت در رسیدگی نهایی و دیوان محاسبات است.',
    explanationEn:
      'Concealed work without pre-pour joint measurement minutes cannot pass independent technical audit or final account review.',
  },
  {
    id: 'trap_non_cum',
    titleFa: 'تله ۳: تغییر صورت‌وضعیت ماه قبل در روش غیرتجمعی',
    titleEn: 'Trap 3: Monthly-Only Non-Cumulative Certificate Drift',
    scenarioFa:
      'در صورت‌وضعیت ۳ بابت ۵۰۰ مترمربع دیوارچینی اشتباه تایپ و ۱۰۰ مترمربع بیشتر پول داده شده است. کارشناس در صورت‌وضعیت ۴ صرفاً کارکرد ماه چهارم را تایپ می‌کند بدون آنکه جمع تجمعی از روز اول را بازشماری کند.',
    scenarioEn:
      'IPC #3 over-certified masonry by 100 m². For IPC #4, the office submits only Month 4 increment instead of re-accumulating Day-1 quantities minus G_3.',
    trapLabelFa: 'نتیجه این روش اشتباه در پایان پروژه چیست؟',
    trapLabelEn: 'What financial error occurs under non-cumulative billing?',
    options: [
      {
        id: 'opt_drift',
        labelFa: 'اضافه‌پرداخت ۱۰۰ مترمربع تا انتهای پیمان باقی می‌ماند و خودبه‌خود اصلاح نمی‌شود',
        labelEn: 'The 100 m² overpayment stays embedded permanently instead of self-reconciling',
      },
      {
        id: 'opt_adv',
        labelFa: 'مبلغ پیش‌پرداخت دو برابر می‌شود',
        labelEn: 'Advance payment doubles automatically',
      },
      {
        id: 'opt_safe',
        labelFa: 'خطا خودش با نرخ تعدیل صفر می‌شود',
        labelEn: 'Escalation automatically cancels measurement mistakes',
      },
    ],
    correctId: 'opt_drift',
    explanationFa:
      'در سیستم استاندارد تجمعی (`G_4 - G_3`) چون تجمعی ۴ بر مبنای متراژ صحیح کل دیوار بسته می‌شود، به طور خودکار ۱۰۰ مترمربع اضافی ماه ۳ از صورت‌وضعیت ۴ کسر و تراز صاف می‌شود.',
    explanationEn:
      'Cumulative `G_4 - G_3` billing automatically reverses prior-month over-measurements the moment cumulative Day-1 totals are corrected.',
  },
  {
    id: 'trap_adv_cap',
    titleFa: 'تله ۴: کسر پیش‌پرداخت بیشتر از ۱۰۰٪ مبلغ دریافت‌شده',
    titleEn: 'Trap 4: Advance Amortization Exceeding 100% of Principal Paid',
    scenarioFa:
      'کل پیش‌پرداخت اولیه واریزی به پیمانکار ۶٬۰۰۰ واحد بوده و تا صورت‌وضعیت قبل ۵٬۷۰۰ واحد آن مستهلک شده است. اکنون نرخ کسر ۲۰٪ روی ناخالص ۳٬۰۰۰ واحدی دوره جدید (`۶۰۰ واحد`) اعمال شده است!',
    scenarioEn:
      'Total initial advance paid was 6,000 units; 5,700 has already been amortized. Now 20% of a 3,000-unit IPC (`600 units`) is deducted mechanically!',
    trapLabelFa: 'چقدر از پیمانکار اضافه‌کسر شده و سقف مجاز چیست؟',
    trapLabelEn: 'How much is over-deducted and what is the lawful cap?',
    options: [
      {
        id: 'opt_cap',
        labelFa: '۳۰۰ واحد اضافه‌کسر شده؛ سقف استهلاک این دوره فقط مانده‌ی `۶٬۰۰۰ − ۵٬۷۰۰ = ۳۰۰` واحد است',
        labelEn: '300 units over-deducted; current recovery must cap at remaining `6,000 − 5,700 = 300` units',
      },
      {
        id: 'opt_600',
        labelFa: 'باید ۶۰۰ واحد کسر شود چون نرخ پیش‌پرداخت ۲۰٪ بوده است',
        labelEn: '600 must deduct unconditionally because contractual rate is 20%',
      },
      {
        id: 'opt_ret',
        labelFa: 'باید به حساب سپرده ۱۰٪ اضافه گردد',
        labelEn: 'Redirect extra 300 into 10% retention',
      },
    ],
    correctId: 'opt_cap',
    explanationFa:
      'فرمول استاندارد بازپرداخت همیشه `min(rate × ΔG_k, TotalAdvance - PriorAmortized)` است تا پس از بازگشت ۱۰۰٪ اصل پیش‌پرداخت، کسر قسط فوراً متوقف شود.',
    explanationEn:
      'Cover sheets must enforce `min(nominal_deduction, remaining_unamortized_advance)` so deductions terminate cleanly once 100% of the advance is repaid.',
  },
];

const fmtNum = (n: number, dec = 0): string =>
  n.toLocaleString('en-US', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });

export const ConstructionBillingLab: React.FC<ConstructionBillingLabProps> = ({
  langMode,
  defaultTab = 'bill_ipc_audit',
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

  const [activeTab, setActiveTab] = useState<ConstructionBillingTab>(defaultTab);
  const [ws5MarkedDone, setWs5MarkedDone] = useState<boolean>(() =>
    computeFac10DashboardSnapshot().completedWorkshopIds.includes('ws_05_billing')
  );

  // Tab 1: IPC Gate & Clause 29
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({
    doc_qto_backup: true,
    doc_hidden_minutes: false,
    doc_work_order: true,
    doc_qa_reports: true,
  });
  const [c0Amount, setC0Amount] = useState<number>(40000);
  const [qtyAdd, setQtyAdd] = useState<number>(8400);
  const [qtyRed, setQtyRed] = useState<number>(1200);
  const [newWorksStarred, setNewWorksStarred] = useState<number>(3200);

  // Tab 2: Workshop 5 Financial Cover Sheet (`ws_05_billing`)
  const [lines, setLines] = useState<BoqBillLine[]>(DEFAULT_BILL_LINES);
  const [kContract, setKContract] = useState<number>(1.0);
  const [priorGrossCum, setPriorGrossCum] = useState<number>(22500);
  const [mosDeliveredCum, setMosDeliveredCum] = useState<number>(3400);
  const [mosInstalledCum, setMosInstalledCum] = useState<number>(2100);
  const [mosPayFactor, setMosPayFactor] = useState<number>(0.7);
  const [totalAdvancePaid, setTotalAdvancePaid] = useState<number>(8000);
  const [priorAdvAmortized, setPriorAdvAmortized] = useState<number>(4500);
  const [advRatePct, setAdvRatePct] = useState<number>(20);
  const [retRatePct, setRetRatePct] = useState<number>(10);
  const [sampleStatPct, setSampleStatPct] = useState<number>(7);
  const [siteBackcharges, setSiteBackcharges] = useState<number>(140);

  // Tab 3: Stockpile & 5%+5% Retention Simulator
  const [simDeliveredTons, setSimDeliveredTons] = useState<number>(120);
  const [simInstalledTons, setSimInstalledTons] = useState<number>(85);
  const [simRatePerTon, setSimRatePerTon] = useState<number>(25);
  const [simMosFraction, setSimMosFraction] = useState<number>(0.65);
  const [finalGrossAccount, setFinalGrossAccount] = useState<number>(50000);

  // Tab 4: Audit Error Hunt
  const [answers, setAnswers] = useState<Record<string, string>>({});

  // Tab 1 calculations
  const docChecklistCount = useMemo(
    () => IPC_GATE_DOCS.filter((d) => checkedDocs[d.id]).length,
    [checkedDocs]
  );

  const clause29Metrics = useMemo(
    () =>
      solveClause29Compliance({
        initialContractC0: c0Amount,
        qtyAdditions: qtyAdd,
        qtyReductions: qtyRed,
        newWorksStarred,
      }),
    [c0Amount, qtyAdd, qtyRed, newWorksStarred]
  );

  // Tab 2 Workshop 5 Financial Cover Sheet calculations
  const ws5Summary = useMemo(() => {
    const boqBaseSum = lines.reduce((acc, row) => acc + Math.max(0, row.cumAmountBase), 0);
    const boqContractScaled = boqBaseSum * Math.max(0.1, kContract);
    const mosRemainingQty = Math.max(0, mosDeliveredCum - mosInstalledCum);
    const mosAllowedCum = mosRemainingQty * Math.min(1, Math.max(0, mosPayFactor));
    const currentGrossCum = boqContractScaled + mosAllowedCum;
    const periodGross = currentGrossCum - priorGrossCum;

    const remainingAdvance = Math.max(0, totalAdvancePaid - priorAdvAmortized);
    const nominalAdv = periodGross > 0 ? periodGross * (advRatePct / 100) : 0;
    const actualAdvDeduction = Math.min(nominalAdv, remainingAdvance);
    const advCapped = nominalAdv > remainingAdvance + 0.01;

    const retentionDeduction = periodGross > 0 ? periodGross * (retRatePct / 100) : 0;
    const sampleStatDeduction = periodGross > 0 ? periodGross * (sampleStatPct / 100) : 0;
    const totalDeductions =
      actualAdvDeduction + retentionDeduction + sampleStatDeduction + Math.max(0, siteBackcharges);
    const netCashPayable = periodGross - totalDeductions;

    return {
      boqBaseSum,
      boqContractScaled,
      mosRemainingQty,
      mosAllowedCum,
      currentGrossCum,
      periodGross,
      remainingAdvance,
      nominalAdv,
      actualAdvDeduction,
      advCapped,
      retentionDeduction,
      sampleStatDeduction,
      totalDeductions,
      netCashPayable,
      newAdvAmortizedTotal: priorAdvAmortized + actualAdvDeduction,
    };
  }, [
    lines,
    kContract,
    mosDeliveredCum,
    mosInstalledCum,
    mosPayFactor,
    priorGrossCum,
    totalAdvancePaid,
    priorAdvAmortized,
    advRatePct,
    retRatePct,
    sampleStatPct,
    siteBackcharges,
  ]);

  // Tab 3 Stockpile & Retention math
  const simRetention = useMemo(() => {
    const netStockTons = Math.max(0, simDeliveredTons - simInstalledTons);
    const installedValue = simInstalledTons * simRatePerTon;
    const mosCredit = netStockTons * simRatePerTon * simMosFraction;
    const total10Pct = finalGrossAccount * 0.1;
    const releaseProv5 = total10Pct * 0.5;
    const holdFinal5 = total10Pct * 0.5;
    return {
      netStockTons,
      installedValue,
      mosCredit,
      total10Pct,
      releaseProv5,
      holdFinal5,
    };
  }, [simDeliveredTons, simInstalledTons, simRatePerTon, simMosFraction, finalGrossAccount]);

  const trapScore = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const c of BILLING_TRAP_CASES) {
      if (answers[c.id]) {
        answered += 1;
        if (answers[c.id] === c.correctId) correct += 1;
      }
    }
    return { answered, correct, total: BILLING_TRAP_CASES.length };
  }, [answers]);

  const updateLineAmount = (id: string, val: number) => {
    setLines((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, cumAmountBase: Number.isFinite(val) ? val : 0 } : row
      )
    );
  };

  const resetWorkshop5 = () => {
    setLines(DEFAULT_BILL_LINES);
    setKContract(1.0);
    setPriorGrossCum(22500);
    setMosDeliveredCum(3400);
    setMosInstalledCum(2100);
    setMosPayFactor(0.7);
    setTotalAdvancePaid(8000);
    setPriorAdvAmortized(4500);
    setAdvRatePct(20);
    setRetRatePct(10);
    setSampleStatPct(7);
    setSiteBackcharges(140);
  };

  const handleExportCsv = () => {
    const rows = [
      ['Section', 'Code/Item', 'Description', 'Value (Hypothetical Training Units)'],
      ...lines.map((l) => [
        'BoQ Cumulative',
        l.code,
        l.titleEn.replace(/,/g, ';'),
        l.cumAmountBase.toFixed(2),
      ]),
      ['Summary', 'K_contract', 'Contract Tender Factor', kContract.toFixed(3)],
      ['Summary', 'BoQ_Scaled', 'Cumulative BoQ Value (Scaled)', ws5Summary.boqContractScaled.toFixed(2)],
      ['Stockpile', 'MOS_Delivered', 'Delivered to Site (Cum)', mosDeliveredCum.toFixed(2)],
      ['Stockpile', 'MOS_Installed', 'Installed / Cleared from Stockpile (Cum)', mosInstalledCum.toFixed(2)],
      ['Stockpile', 'MOS_Credit', 'Allowed Materials on Site Credit', ws5Summary.mosAllowedCum.toFixed(2)],
      ['IPC', 'G_k', 'Current Cumulative Gross IPC', ws5Summary.currentGrossCum.toFixed(2)],
      ['IPC', 'G_{k-1}', 'Prior Cumulative Gross IPC', priorGrossCum.toFixed(2)],
      ['IPC', 'Delta_G_k', 'Period Gross Increment', ws5Summary.periodGross.toFixed(2)],
      ['Deduction', 'Clause36_Adv', 'Capped Advance Amortization', (-ws5Summary.actualAdvDeduction).toFixed(2)],
      ['Deduction', 'Clause35_Ret', 'Performance Retention Hold (10%)', (-ws5Summary.retentionDeduction).toFixed(2)],
      ['Deduction', 'Sample_Stat', 'Sample Statutory Withholding (Training %)', (-ws5Summary.sampleStatDeduction).toFixed(2)],
      ['Deduction', 'Backcharges', 'Site Utility & Backcharges', (-siteBackcharges).toFixed(2)],
      ['Net Cash', 'Net_Payable', 'Net Cash Payable This IPC', ws5Summary.netCashPayable.toFixed(2)],
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workshop5_billing_audit_training.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleToggleWorkshop5 = () => {
    const next = toggleFac10WorkshopDone('ws_05_billing');
    setWs5MarkedDone(next.includes('ws_05_billing'));
  };

  const TABS: { id: ConstructionBillingTab; labelFa: string; labelEn: string }[] = [
    { id: 'bill_ipc_audit', labelFa: '۱. مدارک و ماده ۲۹', labelEn: '1. IPC Gate & Clause 29' },
    { id: 'bill_workshop5_sheet', labelFa: '۲. کارگاه ۵ (صورت‌وضعیت و کسورات)', labelEn: '2. Workshop 5 (Cover Sheet)' },
    { id: 'bill_materials_retention', labelFa: '۳. مصالح پای‌کار و سپرده ۱۰٪', labelEn: '3. Stockpile & 10% Retention' },
    { id: 'bill_error_hunt', labelFa: '۴. شکار خطاهای صورت‌وضعیتی', labelEn: '4. Billing Error Hunt' },
  ];

  // Dynamic SVG bar dimensions for Tab 3 waterfall
  const wfMax = Math.max(1, ws5Summary.periodGross, 100);
  const wfScale = (v: number) => Math.max(4, Math.min(100, (Math.abs(v) / wfMax) * 100));

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="rounded-2xl border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] shadow-sm overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 py-4 bg-[#F4F6F8] dark:bg-[#0B1722] border-b border-[#647783]/20 dark:border-[#243B4E] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
            <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
              CM-601 · CM-602 · ws_05_billing
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t('صورت‌وضعیت موقت، کارگاه ۵، مصالح پای‌کار و تسویه قطعی', 'IPC Audit, Workshop 5 Cover Sheet & Final Closure')}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#173B59] dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-[#007AFF] shrink-0" />
            <span>
              {t('استودیوی تعاملی صورت‌وضعیت‌نویسی و حسابرسی پیمان (کارگاه ۵)', 'Interactive Progress Billing & Cover-Sheet Studio (Workshop 5)')}
            </span>
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!embeddedInWorkshop && (
            <button
 type="button"
 onClick={handleToggleWorkshop5}
 className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
 ws5MarkedDone
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-white'
 }`}
 >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {ws5MarkedDone
                  ? t('کارگاه ۵ تکمیل شد', 'Workshop 5 Completed')
                  : t('ثبت تکمیل کارگاه ۵', 'Mark Workshop 5 Done')}
              </span>
            </button>
          )}
          {onOpenCalculatorMode && (
            <button
 type="button"
 onClick={onOpenCalculatorMode}
 className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#173B59]/25 dark:border-[#64B5FF]/40 text-[#173B59] dark:text-[#64B5FF] hover:border-[#007AFF]/65 cursor-pointer"
 >
              <Calculator className="w-3.5 h-3.5" />
              <span>{t('آزمایشگاه محاسباتی ساخت', 'Construction Lab')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab Bar */}
      <div className="px-4 py-2.5 bg-white dark:bg-[#122333] border-b border-[#647783]/15 dark:border-[#243B4E] flex flex-wrap gap-2">
        {TABS.map((tb) => {
          const active = activeTab === tb.id;
          return (
            <button
 key={tb.id}
 type="button"
 onClick={() => setActiveTab(tb.id)}
 className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
 active
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#4A6170] dark:text-[#B9C8D3] hover:text-[#173B59] dark:hover:text-white'
 }`}
 >
              {uiLang === 'fa' ? tb.labelFa : tb.labelEn}
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* TAB 1: IPC DOCUMENT GATE & CLAUSE 29 THRESHOLDS                   */}
      {/* ================================================================= */}
      {activeTab === 'bill_ipc_audit' && (
        <div className="p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* 4-Doc Gate */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-[#007AFF]" />
                  <span>{t('گیت ۴ مدرک پشتیبان صورت‌وضعیت موقت', '4-Document IPC Audit Gate')}</span>
                </h4>
                <span
                  className={`text-xs font-mono-tabular font-bold ${
                    docChecklistCount === IPC_GATE_DOCS.length
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {docChecklistCount} / {IPC_GATE_DOCS.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {IPC_GATE_DOCS.map((doc) => {
                  const ok = !!checkedDocs[doc.id];
                  return (
                    <label
                      key={doc.id}
                      className={`block rounded-xl border p-3.5 cursor-pointer transition-colors ${
                        ok
                          ? 'border-emerald-500/35 bg-emerald-50/40 dark:bg-emerald-950/20'
                          : 'border-rose-300/60 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/20'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={ok}
                          onChange={(e) =>
                            setCheckedDocs((prev) => ({ ...prev, [doc.id]: e.target.checked }))
                          }
                          className="mt-1 w-4 h-4 accent-[#173B59]"
                        />
                        <div className="space-y-1 text-xs">
                          <div className="font-bold text-[#173B59] dark:text-white">
                            {uiLang === 'fa' ? doc.titleFa : doc.titleEn}
                          </div>
                          <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                            {uiLang === 'fa' ? doc.criticalRuleFa : doc.criticalRuleEn}
                          </p>
                          {!ok && (
                            <p className="text-rose-700 dark:text-rose-300 font-semibold">
                              {t('خطر توقف:', 'Audit Hold Risk:')}{' '}
                              {uiLang === 'fa' ? doc.rejectionRiskFa : doc.rejectionRiskEn}
                            </p>
                          )}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div
                className={`rounded-xl border p-3.5 text-xs font-semibold ${
                  docChecklistCount === IPC_GATE_DOCS.length
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200'
                }`}
              >
                {docChecklistCount === IPC_GATE_DOCS.length
                  ? t(
                      'تمام ۴ رکن پشتیبان تایید شده است؛ پرونده صورت‌وضعیت آماده ورود به بررسی مالی مشاور است.',
                      'All 4 IPC audit pillars verified — package ready for financial certification.'
                    )
                  : t(
                      'پرونده ناقص است! وجود حتی یک کار پوشیده بی‌صورت‌جلسه یا تغییر بدون دستورکار موجب برگشت/کسری در رسیدگی می‌شود.',
                      'Package incomplete — un-minuted hidden work or missing Work Orders will trigger line deductions.'
                    )}
              </div>
            </div>

            {/* Clause 29 Threshold Checker */}
            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-4">
                <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                  {t('محاسبه‌گر حدود تغییر مقادیر (±۲۵٪) و کار جدید (۱۰٪) — ماده ۲۹', 'Clause 29 Threshold Checker (±25% Qty & 10% New Works)')}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                      {t('مبلغ اولیه پیمان C₀ (فرضی)', 'Original Contract C₀ (Hypothetical)')}
                    </span>
                    <input
                      type="number"
                      min={100}
                      value={c0Amount}
                      onChange={(e) => setC0Amount(Math.max(100, Number(e.target.value) || 0))}
                      dir="ltr"
                      className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                      {t('تجمع افزایش مقادیر (+ΔC)', 'Cumulative Positive Qty (+ΔC)')}
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={qtyAdd}
                      onChange={(e) => setQtyAdd(Math.max(0, Number(e.target.value) || 0))}
                      dir="ltr"
                      className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                      {t('تجمع کاهش مقادیر (−ΔC)', 'Cumulative Negative Qty (−ΔC)')}
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={qtyRed}
                      onChange={(e) => setQtyRed(Math.max(0, Number(e.target.value) || 0))}
                      dir="ltr"
                      className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                      {t('کارهای جدید ستاره‌دار (بند ج)', 'Clause 29c New Works (Starred)')}
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={newWorksStarred}
                      onChange={(e) => setNewWorksStarred(Math.max(0, Number(e.target.value) || 0))}
                      dir="ltr"
                      className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                    />
                  </label>
                </div>

                {/* Live 4-Bound Statutory Clause 29 Gauge Cards (Pub. 4311) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div
                    className={`rounded-xl border p-3 space-y-1 ${
                      clause29Metrics.withinAdd25 && clause29Metrics.withinRed25
                        ? 'border-emerald-500/35 bg-emerald-500/10'
                        : 'border-rose-500/40 bg-rose-500/10'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                      {t('تغییر مقادیر بند الف/ب (افزایش ≤۲۵٪ و کاهش ≤۲۵٪ مجزا)', 'Clause 29a/b Qty Bounds (+≤25% & −≤25% Independently)')}
                    </div>
                    <div dir="ltr" className="text-base font-extrabold font-mono-tabular text-[#173B59] dark:text-white flex items-center gap-2 flex-wrap">
                      <span className={clause29Metrics.withinAdd25 ? '' : 'text-rose-700 dark:text-rose-300'}>
                        +{clause29Metrics.addPct.toFixed(1)}%
                      </span>
                      <span className="text-[#647783]">/</span>
                      <span className={clause29Metrics.withinRed25 ? '' : 'text-rose-700 dark:text-rose-300'}>
                        −{clause29Metrics.redPct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-[11px] text-[#4A6170] dark:text-[#94A8B6]">
                      {t('تغییر خالص کل (با ستاره‌دار):', 'Net Incl. New Works:')}{' '}
                      <span dir="ltr" className="font-mono-tabular font-bold">
                        {clause29Metrics.netPct >= 0 ? '+' : ''}
                        {clause29Metrics.netPct.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div
                    className={`rounded-xl border p-3 space-y-1 ${
                      clause29Metrics.withinNew10 && clause29Metrics.withinCombined25
                        ? 'border-emerald-500/35 bg-emerald-500/10'
                        : 'border-rose-500/40 bg-rose-500/10'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                      {t('کارهای جدید بند ج (≤۱۰٪) + جمع افزایش و جدید (≤۲۵٪)', 'Clause 29c New Works (≤10%) & Combined (+ΔC+New ≤25%)')}
                    </div>
                    <div dir="ltr" className="text-base font-extrabold font-mono-tabular text-[#173B59] dark:text-white flex items-center gap-2 flex-wrap">
                      <span className={clause29Metrics.withinNew10 ? '' : 'text-rose-700 dark:text-rose-300'}>
                        {clause29Metrics.newPct.toFixed(1)}%
                      </span>
                      <span className="text-xs text-[#647783]">|</span>
                      <span className={clause29Metrics.withinCombined25 ? '' : 'text-rose-700 dark:text-rose-300'}>
                        Σ={clause29Metrics.combinedAddAndNewPct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                      {clause29Metrics.overallCompliant
                        ? t('تمام ۴ سقف قانونی ماده ۲۹ رعایت شده است', 'All 4 statutory Clause 29 bounds compliant')
                        : !clause29Metrics.withinRed25
                        ? t('عبور کاهش مقادیر از ۲۵٪ (حق فسخ/تجدیدنظر بند ب)!', 'Reductions exceed 25% (Clause 29b breach)!')
                        : !clause29Metrics.withinNew10
                        ? t('عبور کار جدید از ۱۰٪ — نیاز به مجوز/الحاقیه!', 'New works exceed 10% — requires addendum!')
                        : t('عبور مجموع افزایش و کار جدید از سقف ۲۵٪!', 'Combined additions + new works exceed 25% cap!')}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-amber-300/60 dark:border-amber-800/50 bg-amber-50/70 dark:bg-amber-950/20 p-3 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2 leading-relaxed">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <span>
                    {t(
                      'احتیاط حقوقی: برخی قراردادها نحوه محاسبه سقف ±۲۵٪ (خالص یا مجزا برای افزایش/کاهش) یا درصد کار جدید را در شرایط خصوصی تغییر می‌دهند؛ همیشه متن شرایط خصوصی همان پیمان را کنترل کنید.',
                      'Contractual Caution: Particular Conditions in some contracts modify whether ±25% nets reductions or specifies stricter caps—always verify your governing contract text.'
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: WORKSHOP 5 FINANCIAL COVER SHEET (`ws_05_billing`)         */}
      {/* ================================================================= */}
      {activeTab === 'bill_workshop5_sheet' && (
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                {t('کارگاه عملی ۵ (`ws_05_billing`) · واحد اعداد: میلیون واحد فرضی آموزشی', 'Workshop 5 (`ws_05_billing`) · Hypothetical M-Unit Training Ledger')}
              </div>
              <h4 className="text-sm sm:text-base font-extrabold text-[#173B59] dark:text-white">
                {t('کاربرگ تجمعی صورت‌وضعیت موقت، مصالح پای‌کار و روکش مالی کسورات', 'Cumulative IPC Schedule, Stockpile Anti-Double-Count & Deductions Cover Sheet')}
              </h4>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
 type="button"
 onClick={resetWorkshop5}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] text-xs font-semibold text-[#4A6170] dark:text-[#B9C8D3] hover:text-[#173B59] cursor-pointer"
 >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('بازنشانی داده‌ها', 'Reset')}</span>
              </button>
              <button
 type="button"
 onClick={handleExportCsv}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#1F4E75] text-white dark:text-white text-xs font-bold cursor-pointer"
 >
                <Download className="w-3.5 h-3.5" />
                <span>{t('دانلود CSV صورت‌وضعیت', 'Export Audit CSV')}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Left: BoQ cumulative + Materials on Site + Parameters */}
            <div className="xl:col-span-7 space-y-4">
              <div className="overflow-x-auto rounded-xl border border-[#647783]/20 dark:border-[#243B4E]">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F4F6F8] dark:bg-[#0B1722] border-b border-[#647783]/20 dark:border-[#243B4E] text-[#647783] dark:text-[#94A8B6]">
                      <th className="py-2.5 px-3 text-start">{t('کد', 'Code')}</th>
                      <th className="py-2.5 px-3 text-start">{t('شرح کارکرد تجمعی فصول (داده فرضی)', 'Cumulative BoQ Line (Hypothetical)')}</th>
                      <th className="py-2.5 px-3 text-end">{t('مبلغ تجمعی پایه', 'Cum. Base Amt')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lines.map((row) => (
                      <tr key={row.id} className="border-b border-[#647783]/15 dark:border-[#243B4E]/70">
                        <td dir="ltr" className="py-2.5 px-3 font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                          {row.code}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-[#173B59] dark:text-white">
                            {uiLang === 'fa' ? row.titleFa : row.titleEn}
                          </div>
                          <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                            {uiLang === 'fa' ? row.noteFa : row.noteEn}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-end">
                          <input
                            type="number"
                            min={0}
                            step={100}
                            value={row.cumAmountBase}
                            onChange={(e) => updateLineAmount(row.id, Number(e.target.value))}
                            dir="ltr"
                            className="w-28 px-2.5 py-1.5 rounded-lg border border-[#647783]/30 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] text-end font-mono-tabular font-bold text-[#173B59] dark:text-white"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Contract parameters & Stockpile anti-double-count inputs */}
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                    {t('ضریب پیمان K', 'Tender Factor K')}
                  </span>
                  <input
                    type="number"
                    min={0.5}
                    max={2}
                    step={0.01}
                    value={kContract}
                    onChange={(e) => setKContract(Math.max(0.5, Number(e.target.value) || 1))}
                    dir="ltr"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                    <RichMathText text={t('تجمعی قبلی $G_{k-1}$', 'Prior Gross $G_{k-1}$')} />
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={priorGrossCum}
                    onChange={(e) => setPriorGrossCum(Math.max(0, Number(e.target.value) || 0))}
                    dir="ltr"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                    {t('قبوض کارگاهی / جرائم فرضی', 'Site Backcharges')}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={20}
                    value={siteBackcharges}
                    onChange={(e) => setSiteBackcharges(Math.max(0, Number(e.target.value) || 0))}
                    dir="ltr"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                  />
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                    {t('مصالح واردشده تجمعی (انبار)', 'Delivered Stockpile (Cum)')}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={mosDeliveredCum}
                    onChange={(e) => setMosDeliveredCum(Math.max(0, Number(e.target.value) || 0))}
                    dir="ltr"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                    {t('مصالح مصرف‌شده در کار دائم', 'Installed/Consumed (Deducted)')}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={mosInstalledCum}
                    onChange={(e) => setMosInstalledCum(Math.max(0, Number(e.target.value) || 0))}
                    dir="ltr"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                    {t('ضریب پرداخت پای‌کار (۰–۱)', 'Stockpile Pay Factor')}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={1}
                    step={0.05}
                    value={mosPayFactor}
                    onChange={(e) =>
                      setMosPayFactor(Math.min(1, Math.max(0, Number(e.target.value) || 0)))
                    }
                    dir="ltr"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                  />
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                    {t('کل پیش‌پرداخت اولیه (فرضی)', 'Initial Advance Paid')}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={250}
                    value={totalAdvancePaid}
                    onChange={(e) => setTotalAdvancePaid(Math.max(0, Number(e.target.value) || 0))}
                    dir="ltr"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                    {t('استهلاک‌شده تا دوره قبل', 'Prior Advance Amortized')}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={priorAdvAmortized}
                    onChange={(e) => setPriorAdvAmortized(Math.max(0, Number(e.target.value) || 0))}
                    dir="ltr"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                    {t('نرخ کسر پیش‌پرداخت ٪', 'Advance Recovery %')}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={40}
                    step={1}
                    value={advRatePct}
                    onChange={(e) =>
                      setAdvRatePct(Math.min(40, Math.max(0, Number(e.target.value) || 0)))
                    }
                    dir="ltr"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                  />
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                    {t('سپرده حسن انجام کار ٪ (ماده ۳۵)', 'Retention % (Clause 35)')}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    step={1}
                    value={retRatePct}
                    onChange={(e) =>
                      setRetRatePct(Math.min(15, Math.max(0, Number(e.target.value) || 0)))
                    }
                    dir="ltr"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                  />
                </label>
                <label className="space-y-1 sm:col-span-2">
                  <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                    {t('نرخ کسورات قانونی نمونه فرضی ٪ (بیمه/مالیات آموزشی)', 'Sample Contractual Tax/Social Deduction % (Hypothetical)')}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    step={0.5}
                    value={sampleStatPct}
                    onChange={(e) =>
                      setSampleStatPct(Math.min(25, Math.max(0, Number(e.target.value) || 0)))
                    }
                    dir="ltr"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                  />
                </label>
              </div>
            </div>

            {/* Right: Financial Cover Sheet Waterfall Card */}
            <div className="xl:col-span-5 space-y-4">
              <div className="rounded-xl border border-[#173B59]/20 dark:border-[#007AFF]/30 bg-[#F4F6F8]/80 dark:bg-[#0B1722] p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-[#647783]/20 dark:border-[#243B4E] pb-2">
                  <span className="font-extrabold text-sm text-[#173B59] dark:text-white">
                    {t('روکش مالی صورت‌وضعیت دوره جاری', 'IPC Financial Cover Sheet')}
                  </span>
                  <span className="font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                    M-units
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#4A6170] dark:text-[#B9C8D3]">
                      {t('کارکرد تجمعی فصول (× K)', 'Scaled Cumulative BoQ')}
                    </span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-[#173B59] dark:text-white">
                      {fmtNum(ws5Summary.boqContractScaled, 1)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4A6170] dark:text-[#B9C8D3]">
                      {t('مصالح پای‌کار خالص (تحویلی − مصرفی)', 'Net Stockpile Credit (Delivered − Installed)')}
                    </span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-[#173B59] dark:text-white">
                      +{fmtNum(ws5Summary.mosAllowedCum, 1)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-[#647783]/25 pt-1.5">
                    <span className="font-semibold text-[#173B59] dark:text-white">
                      {t('جمع ناخالص تجمعی دوره G_k', 'Cumulative Gross G_k')}
                    </span>
                    <span dir="ltr" className="font-mono-tabular font-extrabold text-[#173B59] dark:text-white">
                      {fmtNum(ws5Summary.currentGrossCum, 1)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#647783] dark:text-[#94A8B6]">
                    <span><RichMathText text={t('کسر ناخالص صورت‌وضعیت قبلی $G_{k-1}$', 'Less Prior Cumulative $G_{k-1}$')} /></span>
                    <span dir="ltr" className="font-mono-tabular">
                      -{fmtNum(priorGrossCum, 1)}
                    </span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-white dark:bg-[#122333] px-2.5 py-2 border border-[#647783]/20 dark:border-[#243B4E]">
                    <span className="font-bold text-[#173B59] dark:text-white">
                      {t('کارکرد ناخالص این دوره (ΔG_k)', 'Period Gross Increment (ΔG_k)')}
                    </span>
                    <span dir="ltr" className="font-mono-tabular font-extrabold text-[#173B59] dark:text-[#64B5FF]">
                      {fmtNum(ws5Summary.periodGross, 1)}
                    </span>
                  </div>

                  {/* Deductions */}
                  <div className="pt-1 space-y-1.5">
                    <div className="flex justify-between text-rose-700 dark:text-rose-300">
                      <span>
                        {t('استهلاک پیش‌پرداخت (ماده ۳۶)', 'Advance Recovery (Clause 36)')}{' '}
                        {ws5Summary.advCapped && (
                          <span className="text-[10px] font-bold">[{t('سقف اعمال شد', 'CAPPED')}]</span>
                        )}
                      </span>
                      <span dir="ltr" className="font-mono-tabular font-semibold">
                        -{fmtNum(ws5Summary.actualAdvDeduction, 1)}
                      </span>
                    </div>
                    <div className="flex justify-between text-rose-700 dark:text-rose-300">
                      <span>{t(`سپرده حسن انجام کار (${retRatePct}٪ · ماده ۳۵)`, `Retention (${retRatePct}% · Clause 35)`)}</span>
                      <span dir="ltr" className="font-mono-tabular font-semibold">
                        -{fmtNum(ws5Summary.retentionDeduction, 1)}
                      </span>
                    </div>
                    <div className="flex justify-between text-rose-700 dark:text-rose-300">
                      <span>{t(`کسورات نمونه (${sampleStatPct}٪ آموزشی)`, `Sample Statutory (${sampleStatPct}%)`)}</span>
                      <span dir="ltr" className="font-mono-tabular font-semibold">
                        -{fmtNum(ws5Summary.sampleStatDeduction, 1)}
                      </span>
                    </div>
                    <div className="flex justify-between text-rose-700 dark:text-rose-300">
                      <span>{t('قبوض کارگاهی و جرائم آزمایشی', 'Site Backcharges')}</span>
                      <span dir="ltr" className="font-mono-tabular font-semibold">
                        -{fmtNum(siteBackcharges, 1)}
                      </span>
                    </div>
                  </div>

                  {/* Net cash */}
                  <div className="rounded-xl bg-[#173B59] dark:bg-[#1E476A] text-white p-3.5 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] text-white/80">
                        {t('خالص مبلغ قابل پرداخت دوره (Net Cash)', 'Net Cash Payable This IPC')}
                      </div>
                      <div className="text-[10px] font-mono-tabular text-[#64B5FF]">
                        {t('مانده پیش‌پرداخت بعد از سند:', 'Remaining Advance:')}{' '}
                        {fmtNum(Math.max(0, totalAdvancePaid - ws5Summary.newAdvAmortizedTotal), 1)}
                      </div>
                    </div>
                    <div dir="ltr" className="text-xl font-black font-mono-tabular text-[#64B5FF]">
                      {fmtNum(ws5Summary.netCashPayable, 1)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Compact SVG Waterfall Bar */}
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3.5 space-y-2">
                <div className="text-[11px] font-bold text-[#4A6170] dark:text-[#94A8B6]">
                  {t('نمودار آبشاری تبدیل ناخالص دوره به خالص نقدی', 'Gross-to-Net Cash Waterfall')}
                </div>
                <svg viewBox="0 0 360 110" className="w-full h-28" role="img" aria-label="IPC Cash Waterfall">
                  <rect x="8" y="12" width={`${wfScale(ws5Summary.periodGross) * 2.2}`} height="14" rx="3" fill="#173B59" />
                  <text x="245" y="23" fontSize="10" fill="currentColor" className="text-[#173B59] dark:text-slate-200 font-mono-tabular">
                    Gross: {fmtNum(ws5Summary.periodGross, 0)}
                  </text>

                  <rect x="8" y="34" width={`${wfScale(ws5Summary.actualAdvDeduction) * 2.2}`} height="12" rx="3" fill="#E11D48" opacity="0.8" />
                  <text x="245" y="44" fontSize="10" fill="currentColor" className="text-rose-700 dark:text-rose-300 font-mono-tabular">
                    Adv: -{fmtNum(ws5Summary.actualAdvDeduction, 0)}
                  </text>

                  <rect x="8" y="54" width={`${wfScale(ws5Summary.retentionDeduction) * 2.2}`} height="12" rx="3" fill="#007AFF" />
                  <text x="245" y="64" fontSize="10" fill="currentColor" className="text-amber-700 dark:text-amber-300 font-mono-tabular">
                    Ret 10%: -{fmtNum(ws5Summary.retentionDeduction, 0)}
                  </text>

                  <rect x="8" y="74" width={`${wfScale(ws5Summary.sampleStatDeduction + siteBackcharges) * 2.2}`} height="12" rx="3" fill="#647783" />
                  <text x="245" y="84" fontSize="10" fill="currentColor" className="text-[#4A6170] dark:text-slate-300 font-mono-tabular">
                    Stat+Back: -{fmtNum(ws5Summary.sampleStatDeduction + siteBackcharges, 0)}
                  </text>

                  <rect x="8" y="92" width={`${wfScale(Math.max(0, ws5Summary.netCashPayable)) * 2.2}`} height="14" rx="3" fill="#10B981" />
                  <text x="245" y="103" fontSize="10" fontWeight="bold" fill="currentColor" className="text-emerald-700 dark:text-emerald-300 font-mono-tabular">
                    Net: {fmtNum(ws5Summary.netCashPayable, 0)}
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: MATERIALS ON SITE & 5%+5% RETENTION MILESTONES             */}
      {/* ================================================================= */}
      {activeTab === 'bill_materials_retention' && (
        <div className="p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            {/* Clause 37 Materials on Site */}
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-4">
              <h4 className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-[#007AFF]" />
                <span>{t('شبیه‌ساز مصالح پای‌کار و قانون صفرشدن (ماده ۳۷)', 'Materials on Site Lifecycle & Anti-Double-Count (Clause 37)')}</span>
              </h4>

              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                      {t('کل میلگرد واردشده به کارگاه (تن)', 'Total Steel Delivered to Site (tons)')}
                    </span>
                    <span dir="ltr" className="font-mono-tabular font-bold">{simDeliveredTons} t</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={250}
                    value={simDeliveredTons}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setSimDeliveredTons(next);
                      if (simInstalledTons > next) setSimInstalledTons(next);
                    }}
                    className="w-full accent-[#173B59]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                      {t('میلگرد نصب‌شده در اسکلت و صورت‌وضعیت‌شده (تن)', 'Steel Installed & Billed Permanently (tons)')}
                    </span>
                    <span dir="ltr" className="font-mono-tabular font-bold">{simInstalledTons} t</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={simDeliveredTons}
                    value={simInstalledTons}
                    onChange={(e) => setSimInstalledTons(Number(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                      {t('نرخ پایه هر تن (فرضی)', 'Base Rate / ton (Hypothetical)')}
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={simRatePerTon}
                      onChange={(e) => setSimRatePerTon(Math.max(1, Number(e.target.value) || 1))}
                      dir="ltr"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                      {t('ضریب پرداخت انبار (مثلاً ۰.۶۵)', 'Stockpile Factor (e.g., 0.65)')}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={1}
                      step={0.05}
                      value={simMosFraction}
                      onChange={(e) =>
                        setSimMosFraction(Math.min(1, Math.max(0, Number(e.target.value) || 0)))
                      }
                      dir="ltr"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs">
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] p-2.5">
                  <div className="text-[10px] text-[#647783] dark:text-[#94A8B6]">{t('موجودی انبار', 'Yard Remaining')}</div>
                  <div dir="ltr" className="text-sm font-extrabold font-mono-tabular text-[#173B59] dark:text-white">
                    {simRetention.netStockTons} t
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] p-2.5">
                  <div className="text-[10px] text-[#647783] dark:text-[#94A8B6]">{t('بهای کار دائم', 'Permanent Billed')}</div>
                  <div dir="ltr" className="text-sm font-extrabold font-mono-tabular text-emerald-700 dark:text-emerald-300">
                    {fmtNum(simRetention.installedValue, 0)}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] p-2.5">
                  <div className="text-[10px] text-[#647783] dark:text-[#94A8B6]">{t('اعتبار پای‌کار', 'MOS Credit')}</div>
                  <div dir="ltr" className="text-sm font-extrabold font-mono-tabular text-[#007AFF]">
                    {fmtNum(simRetention.mosCredit, 0)}
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-[#4A6170] dark:text-[#94A8B6] leading-relaxed">
                {t(
                  'نکته کلیدی ماده ۴۰ (قطعی): هنگام بستن صورت‌وضعیت قطعی باید `موجودی انبار = ۰` شود و تمام اعتبار مصالح پای‌کار تسویه گردد.',
                  'Clause 40 Final Account Rule: Upon closure, remaining stockpile credit zeroes out completely so only permanent As-Built works stay certified.'
                )}
              </p>
            </div>

            {/* Clause 35 5% + 5% Retention Timeline */}
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-4">
              <h4 className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#007AFF]" />
                <span>{t('مسیر آزادسازی سپرده حسن انجام کار ۱۰٪ (۵٪ + ۵٪ · ماده ۳۵)', 'Clause 35 Performance Retention (5% + 5%) Release Timeline')}</span>
              </h4>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                  {t('مبلغ کل صورت‌وضعیت قطعی مصوب (فرضی)', 'Approved Final Account Gross Sum (Hypothetical)')}
                </span>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  value={finalGrossAccount}
                  onChange={(e) => setFinalGrossAccount(Math.max(1000, Number(e.target.value) || 1000))}
                  dir="ltr"
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>

              {/* Milestone SVG timeline */}
              <div className="rounded-xl bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] p-3">
                <svg viewBox="0 0 380 120" className="w-full h-28" role="img" aria-label="Retention 5% + 5% Release Milestones">
                  <line x1="30" y1="45" x2="350" y2="45" stroke="#94A8B6" strokeWidth="3" strokeDasharray="4 4" />
                  <circle cx="55" cy="45" r="9" fill="#173B59" />
                  <text x="55" y="25" fontSize="10" textAnchor="middle" fill="currentColor" className="text-[#173B59] dark:text-slate-200 font-bold">
                    IPC Hold 10%
                  </text>
                  <text x="55" y="72" fontSize="10" textAnchor="middle" fill="currentColor" className="text-[#173B59] dark:text-[#64B5FF] font-mono-tabular font-bold">
                    {fmtNum(simRetention.total10Pct, 0)}
                  </text>

                  <circle cx="195" cy="45" r="9" fill="#007AFF" />
                  <text x="195" y="25" fontSize="10" textAnchor="middle" fill="currentColor" className="text-[#173B59] dark:text-slate-200 font-bold">
                    Provisional + Final Acct
                  </text>
                  <text x="195" y="72" fontSize="10" textAnchor="middle" fill="currentColor" className="text-amber-700 dark:text-amber-300 font-mono-tabular font-bold">
                    Release 5%: {fmtNum(simRetention.releaseProv5, 0)}
                  </text>

                  <circle cx="330" cy="45" r="9" fill="#10B981" />
                  <text x="330" y="25" fontSize="10" textAnchor="middle" fill="currentColor" className="text-[#173B59] dark:text-slate-200 font-bold">
                    Final Handover
                  </text>
                  <text x="330" y="72" fontSize="10" textAnchor="middle" fill="currentColor" className="text-emerald-700 dark:text-emerald-300 font-mono-tabular font-bold">
                    Release 5%: {fmtNum(simRetention.holdFinal5, 0)}
                  </text>

                  <text x="190" y="102" fontSize="9.5" textAnchor="middle" fill="#647783">
                    Defect Liability Period (Verify specific contract Particular Conditions & guarantee swaps)
                  </text>
                </svg>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] p-3">
                  <div className="font-bold text-[#173B59] dark:text-white">
                    {t('مرحله اول آزادسازی (۵٪)', '1st Half Release (5%)')}
                  </div>
                  <div dir="ltr" className="text-base font-black font-mono-tabular text-[#007AFF]">
                    {fmtNum(simRetention.releaseProv5, 0)}
                  </div>
                  <p className="text-[11px] text-[#647783] dark:text-[#94A8B6] mt-0.5">
                    {t('پس از تحویل موقت و تصویب صورت‌وضعیت قطعی', 'After Provisional Handover & Final Account approval')}
                  </p>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] p-3">
                  <div className="font-bold text-[#173B59] dark:text-white">
                    {t('مرحله دوم آزادسازی (۵٪)', '2nd Half Release (5%)')}
                  </div>
                  <div dir="ltr" className="text-base font-black font-mono-tabular text-emerald-700 dark:text-emerald-300">
                    {fmtNum(simRetention.holdFinal5, 0)}
                  </div>
                  <p className="text-[11px] text-[#647783] dark:text-[#94A8B6] mt-0.5">
                    {t('پس از پایان دوره تضمین و صدور تحویل قطعی (ماده ۵۲)', 'Upon Defect Liability completion & Final Handover')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: AUDIT ERROR HUNT                                           */}
      {/* ================================================================= */}
      {activeTab === 'bill_error_hunt' && (
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#007AFF]" />
              <span>{t('ممیزی ۴ پرونده واقعی صورت‌وضعیت و کشف مغایرت‌های پنهان', 'Audit 4 Real-World IPC Files & Catch Billing Traps')}</span>
            </h4>
            <div className="text-xs font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
              {t('امتیاز ممیزی:', 'Audit Score:')} {trapScore.correct} / {trapScore.total}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BILLING_TRAP_CASES.map((tc) => {
              const selected = answers[tc.id];
              const isCorrect = selected === tc.correctId;
              return (
                <div
                  key={tc.id}
                  className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-3"
                >
                  <div className="space-y-1">
                    <h5 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white">
                      {uiLang === 'fa' ? tc.titleFa : tc.titleEn}
                    </h5>
                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      {uiLang === 'fa' ? tc.scenarioFa : tc.scenarioEn}
                    </p>
                  </div>

                  <div className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
                    {uiLang === 'fa' ? tc.trapLabelFa : tc.trapLabelEn}
                  </div>

                  <div className="space-y-1.5">
                    {tc.options.map((opt) => {
                      const chosen = selected === opt.id;
                      const rightChoice = opt.id === tc.correctId;
                      let cls =
                        'border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-slate-200';
                      if (selected) {
                        if (rightChoice) {
                          cls =
                            'border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-semibold';
                        } else if (chosen) {
                          cls =
                            'border-rose-500/50 bg-rose-500/10 text-rose-800 dark:text-rose-200';
                        }
                      }
                      return (
                        <button
 key={opt.id}
 type="button"
 onClick={() => setAnswers((prev) => ({ ...prev, [tc.id]: opt.id }))}
 className={`w-full text-start px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${cls}`}
 >
                          {uiLang === 'fa' ? opt.labelFa : opt.labelEn}
                        </button>
                      );
                    })}
                  </div>

                  {selected && (
                    <div
                      className={`rounded-lg border p-2.5 text-[11px] leading-relaxed ${
                        isCorrect
                          ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                          : 'border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-200'
                      }`}
                    >
                      {uiLang === 'fa' ? tc.explanationFa : tc.explanationEn}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
