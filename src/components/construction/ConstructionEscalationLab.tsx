import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Lock,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  computeFac10DashboardSnapshot,
  toggleFac10WorkshopDone,
} from '../../lib/construction/fac10_progress';
import { solveEscalationLine } from '../../lib/construction/fac10_engineering_solvers';

export type ConstructionEscalationTab =
  | 'esc_rules_scope'
  | 'esc_workshop4_sheet'
  | 'esc_audit_traps'
  | 'esc_provisional_final';

interface ConstructionEscalationLabProps {
  langMode: LangMode;
  defaultTab?: ConstructionEscalationTab;
  onOpenCalculatorMode?: () => void;
  embeddedInWorkshop?: boolean;
}

interface QuarterOption {
  id: string;
  labelFa: string;
  labelEn: string;
  precedingId: string;
  precedingFa: string;
  precedingEn: string;
}

const QUARTER_OPTIONS: QuarterOption[] = [
  {
    id: '1403_q1',
    labelFa: 'بهار ۱۴۰۳ (فروردین–خرداد)',
    labelEn: 'Spring 1403 (Q1)',
    precedingId: '1402_q4',
    precedingFa: 'زمستان ۱۴۰۲ (فصل ماقبل مهلت پیشنهاد)',
    precedingEn: 'Winter 1402 (Preceding Quarter)',
  },
  {
    id: '1403_q2',
    labelFa: 'تابستان ۱۴۰۳ (تیر–شهریور)',
    labelEn: 'Summer 1403 (Q2)',
    precedingId: '1403_q1',
    precedingFa: 'بهار ۱۴۰۳ (فصل ماقبل مهلت پیشنهاد)',
    precedingEn: 'Spring 1403 (Preceding Quarter)',
  },
  {
    id: '1403_q3',
    labelFa: 'پاییز ۱۴۰۳ (مهر–آذر)',
    labelEn: 'Autumn 1403 (Q3)',
    precedingId: '1403_q2',
    precedingFa: 'تابستان ۱۴۰۳ (فصل ماقبل مهلت پیشنهاد)',
    precedingEn: 'Summer 1403 (Preceding Quarter)',
  },
  {
    id: '1403_q4',
    labelFa: 'زمستان ۱۴۰۳ (دی–اسفند)',
    labelEn: 'Winter 1403 (Q4)',
    precedingId: '1403_q3',
    precedingFa: 'پاییز ۱۴۰۳ (فصل ماقبل مهلت پیشنهاد)',
    precedingEn: 'Autumn 1403 (Preceding Quarter)',
  },
];

interface ScopeAuditCategory {
  id: string;
  itemFa: string;
  itemEn: string;
  eligibleInBoq: boolean;
  mechanismFa: string;
  mechanismEn: string;
  reasonFa: string;
  reasonEn: string;
}

const SCOPE_AUDIT_MATRIX: ScopeAuditCategory[] = [
  {
    id: 'cat_base_boq',
    itemFa: 'کارکرد ردیف‌های پایه فهرست‌بها (بتن، خاک‌برداری، میلگرد)',
    itemEn: 'Base Price List schedule items (earthwork, concrete, rebar)',
    eligibleInBoq: true,
    mechanismFa: 'تعدیل آحاد بها (شاخص فصل / رشته)',
    mechanismEn: 'Price Escalation (Chapter / Trade Index)',
    reasonFa: 'دارای نرخ قفل‌شده سال مبنای پیمان است؛ تورم دوره اجرا با شاخص جبران می‌شود.',
    reasonEn: 'Anchored to contract base-year rates; inflation adjusts via PBO indices.',
  },
  {
    id: 'cat_qty_var',
    itemFa: 'تغییر مقادیر کار (افزایش یا کاهش تا ±۲۵٪ مبلغ پیمان، ماده ۲۹)',
    itemEn: 'Physical Quantity Variations (±25% under Clause 29)',
    eligibleInBoq: true,
    mechanismFa: '۱) اصلاح حجم به نرخ پایه · ۲) تعدیل از دوره اجرای همان حجم',
    mechanismEn: '1) Volume delta at base rate · 2) Escalated in work quarter',
    reasonFa: 'خود افزایش حجم «تعدیل» نیست؛ اما چون به نرخ پایه قیمت‌گذاری می‌شود، روی مقدار اضافی در فصل اجرا تعدیل تعلق می‌گیرد.',
    reasonEn: 'Volume change itself is not inflation, yet because it prices at base rates, its execution quarter attracts escalation.',
  },
  {
    id: 'cat_starred_curr',
    itemFa: 'ردیف ستاره‌دار قیمت‌گذاری‌شده با استعلام بازار روزِ دوره اجرا',
    itemEn: 'Starred Item priced directly from execution-quarter market quotes',
    eligibleInBoq: false,
    mechanismFa: 'غیرمشمول تعدیل (یا همسان‌سازی به دوره مبنا پیش از تعدیل)',
    mechanismEn: 'Excluded (unless deflated back to Base Quarter)',
    reasonFa: 'قیمت روزِ دوره اجرا خودش تورم را در دل خود دارد؛ تعدیل دادن مجدد مصداق دریافت دو بار تورم است.',
    reasonEn: 'Current spot prices already embed inflation; adjusting them again pays double inflation.',
  },
  {
    id: 'cat_mob',
    itemFa: 'هزینه تجهیز و برچیدن کارگاه (در قراردادهای فاقد شاخص تجهیز)',
    itemEn: 'Site Mobilization & Demobilization (when unindexed)',
    eligibleInBoq: false,
    mechanismFa: 'غیرمشمول در تعدیل عادی فصول اجرایی',
    mechanismEn: 'Excluded from chapter material indices',
    reasonFa: 'تجهیز کارگاه ماهیت مقطوع/خدماتی متنوع دارد و طبق دستورالعمل پایه با ضرایب مصالح ساختمانی تعدیل نمی‌شود مگر تصریح رسمی وجود داشته باشد.',
    reasonEn: 'Lump-sum preliminaries do not track structural chapter indices unless explicitly stipulated.',
  },
  {
    id: 'cat_special_diff',
    itemFa: 'مابه‌التفاوت‌های خاص مصالح (مثلاً قیر یا فولاد با مصوبه جداگانه)',
    itemEn: 'Special Material Price Differentials (factored steel/bitumen)',
    eligibleInBoq: false,
    mechanismFa: 'پرداخت با فرمول مابه‌التفاوت خاص + خروج از سبد تعدیل عمومی',
    mechanismEn: 'Paid under Special Differential + Carved out of Escalation',
    reasonFa: 'قانون منع پرداخت مضاعف: هر قلمی که مابه‌التفاوت خاص بگیرد در همان پیمان از شمول تعدیل عمومی خارج می‌شود.',
    reasonEn: 'Anti-double-payment rule: items compensated via special differentials exit general index escalation.',
  },
];

interface WorksheetChapterRow {
  id: string;
  chapterCode: string;
  titleFa: string;
  titleEn: string;
  eligible: boolean;
  cumQ1: number;
  cumQ2: number;
  baseIdx: number;
  q1Idx: number;
  q2Idx: number;
  noteFa: string;
  noteEn: string;
}

const DEFAULT_WORKSHEET_ROWS: WorksheetChapterRow[] = [
  {
    id: 'ws_ch03',
    chapterCode: 'Ch. 03',
    titleFa: 'عملیات خاکی با ماشین و گودبرداری (فصل ۰۳ ابنیه)',
    titleEn: 'Machine Earthwork & Foundation Excavation (Ch. 03)',
    eligible: true,
    cumQ1: 2200,
    cumQ2: 3000,
    baseIdx: 210.0,
    q1Idx: 231.0,
    q2Idx: 245.7,
    noteFa: 'مشمول کامل در حدود مدت مجاز پیمان (فصل ۰۴ بنایی با سنگ است)',
    noteEn: 'Fully eligible within authorized duration (Ch. 03 = Machine Earthwork)',
  },
  {
    id: 'ws_ch08',
    chapterCode: 'Ch. 08',
    titleFa: 'بتن‌ریزی درجا (فصل ۰۸ ابنیه)',
    titleEn: 'Cast-in-Place Concrete (Ch. 08)',
    eligible: true,
    cumQ1: 1800,
    cumQ2: 4900,
    baseIdx: 200.0,
    q1Idx: 224.0,
    q2Idx: 244.0,
    noteFa: 'کارکرد خالص فصل ۲ = تفاضل تجمعی (۳٬۱۰۰)',
    noteEn: 'Q2 increment = cumulative delta (3,100)',
  },
  {
    id: 'ws_ch07',
    chapterCode: 'Ch. 07',
    titleFa: 'آرماتوربندی و فولاد مصرفی (فصل ۰۷ ابنیه)',
    titleEn: 'Reinforcing Steel & Bar Bending (Ch. 07)',
    eligible: true,
    cumQ1: 1500,
    cumQ2: 3200,
    baseIdx: 250.0,
    q1Idx: 280.0,
    q2Idx: 242.5,
    noteFa: 'تعدیل منفی دوره ۲ (I < I₀): طبق ۱۰۱/۱۷۳۰۷۳ ضریب ۰٫۹۵ تخفیف اعمال نمی‌شود (ضریب ۱٫۰۰)',
    noteEn: 'Negative Q2 deflation (I < I₀): per 101/173073 full 1.00 applies (no 0.95 reduction)',
  },
  {
    id: 'ws_mob_excl',
    chapterCode: 'App. / *',
    titleFa: 'پیوست تجهیز کارگاه + ردیف ستاره‌دار به نرخ روز اجرا',
    titleEn: 'Mobilization Appendix + Current-Spot Starred Work',
    eligible: false,
    cumQ1: 650,
    cumQ2: 950,
    baseIdx: 200.0,
    q1Idx: 224.0,
    q2Idx: 244.0,
    noteFa: 'غیرمشمول تعدیل طبق ساختار پیمان (فصل ۰۱ ابنیه مختص تخریب است)',
    noteEn: 'Non-eligible scope — strictly zeroed out (Ch. 01 is Demolition)',
  },
];

interface AuditTrapScenario {
  id: string;
  titleFa: string;
  titleEn: string;
  submissionFa: string;
  submissionEn: string;
  options: {
    id: 'A' | 'B';
    labelFa: string;
    labelEn: string;
    isCorrect: boolean;
  }[];
  explanationFa: string;
  explanationEn: string;
}

const AUDIT_TRAPS: AuditTrapScenario[] = [
  {
    id: 'trap_cum_double',
    titleFa: 'پرونده ۱ · استفاده از مبلغ تجمعی به‌جای کارکرد دوره',
    titleEn: 'Case 1 · Multiplying Cumulative Certificate Total Instead of Period Delta',
    submissionFa:
      'صورت‌وضعیت ۱ فصل ۸ در بهار ۲٬۰۰۰ M-IRR بود (با شاخص بهار تعدیل گرفت). در تابستان تجمعی به ۵٬۰۰۰ M-IRR رسید؛ کارشناس کل ۵٬۰۰۰ را در شاخص تابستان ضرب کرد.',
    submissionEn:
      'Q1 cumulative Ch.8 was 2,000 M-units (already escalated at Q1 index). Q2 cumulative reached 5,000 M-units and analyst multiplied the entire 5,000 by Q2 index.',
    options: [
      {
        id: 'A',
        labelFa: 'تأیید محاسبه روی کل ۵٬۰۰۰ M-IRR',
        labelEn: 'Approve calculation on full 5,000 cumulative sum',
        isCorrect: false,
      },
      {
        id: 'B',
        labelFa: 'رد و اصلاح به تفاضل دوره (ΔS = ۵٬۰۰۰ − ۲٬۰۰۰ = ۳٬۰۰۰ M-IRR)',
        labelEn: 'Reject & restrict to net Q2 increment (5,000 - 2,000 = 3,000)',
        isCorrect: true,
      },
    ],
    explanationFa:
      'مبلغ ۲٬۰۰۰ قبلاً در دوره بهار ساخته شده و شاخص بهار گرفته است؛ ضرب دوباره آن در شاخص بالاتر تابستان تخلف محاسباتی و پرداخت مضاعف است.',
    explanationEn:
      'The first 2,000 M-units were built and escalated in Spring; applying higher Summer inflation retroactively violates Circular 101/173073.',
  },
  {
    id: 'trap_base_q',
    titleFa: 'پرونده ۲ · انتخاب فصل مناقصه به‌عنوان دوره مبنا',
    titleEn: 'Case 2 · Setting Bid Submission Quarter as Base Quarter',
    submissionFa:
      'آخرین مهلت تسلیم پیشنهاد بر اثر اصلاحیه مناقصه به ۱۵ مهر (پاییز ۱۴۰۳) موکول شد؛ پیمانکار در کاربرگ فصل پاییز ۱۴۰۳ را به‌عنوان شاخص مبنا (I_0) ثبت کرد.',
    submissionEn:
      'Tender addendum pushed final bid deadline to Mehr 15 (Autumn 1403); contractor entered Autumn 1403 index as I_0.',
    options: [
      {
        id: 'A',
        labelFa: 'الزام به اصلاح دوره مبنا به فصل ماقبل یعنی «تابستان ۱۴۰۳»',
        labelEn: 'Require correcting Base Period to preceding quarter (Summer 1403)',
        isCorrect: true,
      },
      {
        id: 'B',
        labelFa: 'پذیرش پاییز ۱۴۰۳ به خاطر روز اول مهر بودن مناقصه',
        labelEn: 'Accept Autumn 1403 since deadline was early in the quarter',
        isCorrect: false,
      },
    ],
    explanationFa:
      'طبق تعریف صریح بخشنامه ۱۰۱/۱۷۳۰۷۳، دوره مبنا همیشه «سه‌ماهه ماقبل فصلی است که آخرین مهلت تسلیم پیشنهاد در آن واقع شده»؛ حتی یک روز ورود به پاییز، تابستان را دوره مبنا می‌کند.',
    explanationEn:
      'Circular 101/173073 always selects the quarter preceding the final extended bid submission quarter—Summer 1403 here.',
  },
  {
    id: 'trap_contract_k',
    titleFa: 'پرونده ۳ · حذف ضریب تخفیف پیمان (K = 0.88) در تعدیل',
    titleEn: 'Case 3 · Omitting Contract Tender Discount (K = 0.88) in Escalation',
    submissionFa:
      'پیمانکار در مناقصه با ۱۲٪ تخفیف (K = 0.88) برنده شده است، اما در کاربرگ تعدیل، کارکرد را بر اساس قیمت خام فهرست‌بها با فرض K = 1.00 تعدیل کرده است.',
    submissionEn:
      'Contractor won with a 12% discount (K = 0.88) but computed escalation on undiscounted gross BoQ values (K = 1.00).',
    options: [
      {
        id: 'A',
        labelFa: 'تأیید است، چون تورم بازار ربطی به تخفیف پیمانکار ندارد',
        labelEn: 'Approve — market inflation ignores tender discounts',
        isCorrect: false,
      },
      {
        id: 'B',
        labelFa: 'اعمال الزامی ضریب پیمان K = 0.88 روی کارکرد مشمول تعدیل',
        labelEn: 'Enforce tender multiplier K = 0.88 on escalatable work',
        isCorrect: true,
      },
    ],
    explanationFa:
      'ارزش واقعی هر واحد کار برای پیمانکار همان نرخ قراردادشده (۰.۸۸ برابر نرخ پایه) است؛ تعدیل نیز ضریب نسبی بر مبلغ پرداختی پیمان است، نه برآورد اولیه کارفرما.',
    explanationEn:
      'Escalation scales the actual contracted price (0.88 × base BoQ), never pre-tender gross estimates.',
  },
  {
    id: 'trap_unexcused_delay',
    titleFa: 'پرونده ۴ · استفاده از شاخص‌های بالاتر در دوره تأخیر غیرمجاز',
    titleEn: 'Case 4 · Claiming Higher Post-Deadline Indices Without Approved EOT',
    submissionFa:
      'مدت قراردادی پروژه آخر زمستان ۱۴۰۳ تمام شده و هیچ تمدید مدتی تحت ماده ۳۰ نشریه ۴۳۱۱ ابلاغ نشده است؛ پیمانکار برای کارهای تابستان ۱۴۰۴ شاخص بالاتر تابستان ۱۴۰۴ را مطالبه کرده است.',
    submissionEn:
      'Original completion lapsed in Winter 1403 with zero approved Clause 30 EOT; contractor claims higher Summer 1404 indices for late work.',
    options: [
      {
        id: 'A',
        labelFa: 'محدودیت/تعلیق رشد شاخص در دوره تأخیر غیرمجاز تا زمان تصویب لایحه تأخیر',
        labelEn: 'Freeze upward index growth for unexcused delay until EOT is approved',
        isCorrect: true,
      },
      {
        id: 'B',
        labelFa: 'پرداخت خودکار شاخص تابستان ۱۴۰۴ پیش از بررسی علل تأخیر',
        labelEn: 'Pay Summer 1404 escalation automatically regardless of delay cause',
        isCorrect: false,
      },
    ],
    explanationFa:
      'در چارچوب نظام فنی و اجرایی، پیمانکار نمی‌تواند با تاخیر غیرمجاز خود کارفرما را متحمل تورم دوره‌های بعدی کند؛ آزادسازی شاخص دوره جدید منوط به تمدید مدت مجاز مصوب است.',
    explanationEn:
      'Contractors cannot profit from higher inflation occurring during their own unexcused delays; releasing post-deadline indices requires Clause 30 EOT approval.',
  },
];

export const ConstructionEscalationLab: React.FC<ConstructionEscalationLabProps> = ({
  langMode,
  defaultTab = 'esc_rules_scope',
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

  const [activeTab, setActiveTab] = useState<ConstructionEscalationTab>(defaultTab);

  // Tab 1: Contract & Base Period Rules
  const [bidQuarterId, setBidQuarterId] = useState<string>('1403_q2');
  const [contractModel, setContractModel] = useState<'indexed_boq' | 'fixed_lump' | 'epc_special'>('indexed_boq');

  // Tab 2: Workshop 4 Multi-Quarter Escalation Worksheet
  const [contractK, setContractK] = useState<number>(0.92);
  const [reductionC, setReductionC] = useState<number>(0.95);
  const [rows, setRows] = useState<WorksheetChapterRow[]>(DEFAULT_WORKSHEET_ROWS);
  const [ws4Done, setWs4Done] = useState<boolean>(() =>
    computeFac10DashboardSnapshot().completedWorkshopIds.includes('ws_04_escalation')
  );

  // Tab 3: Audit Traps
  const [trapAnswers, setTrapAnswers] = useState<Record<string, 'A' | 'B'>>({});

  // Tab 4: Provisional vs Final & Unexcused Delay Simulator
  const [simBaseWork, setSimBaseWork] = useState<number>(4500);
  const [simI0, setSimI0] = useState<number>(200);
  const [simIProv, setSimIProv] = useState<number>(236);
  const [simIFinal, setSimIFinal] = useState<number>(244);
  const [simIDelayCap, setSimIDelayCap] = useState<number>(224);
  const [simDelayState, setSimDelayState] = useState<'authorized' | 'unexcused_delay'>('authorized');

  const selectedQuarter = useMemo(
    () => QUARTER_OPTIONS.find((q) => q.id === bidQuarterId) || QUARTER_OPTIONS[1],
    [bidQuarterId]
  );

  const worksheetComputed = useMemo(() => {
    let totalQ1Work = 0;
    let totalQ2Work = 0;
    let totalQ1Esc = 0;
    let totalQ2Esc = 0;

    const lineResults = rows.map((row) => {
      const dq1 = row.cumQ1;
      const dq2 = row.cumQ2 - row.cumQ1;
      const q1Res = solveEscalationLine({
        netWork: dq1,
        baseIdx: row.baseIdx,
        periodIdx: row.q1Idx,
        kFactor: contractK,
        policyFactor: reductionC,
        eligible: row.eligible,
        fullDeflationRule: true,
      });
      const q2Res = solveEscalationLine({
        netWork: dq2,
        baseIdx: row.baseIdx,
        periodIdx: row.q2Idx,
        kFactor: contractK,
        policyFactor: reductionC,
        eligible: row.eligible,
        fullDeflationRule: true,
      });
      const f1 = q1Res.netEscFactor;
      const f2 = q2Res.netEscFactor;
      const e1 = q1Res.escalationAmount;
      const e2 = q2Res.escalationAmount;
      if (row.eligible) {
        totalQ1Work += dq1;
        totalQ2Work += dq2;
        totalQ1Esc += e1;
        totalQ2Esc += e2;
      }
      return {
        ...row,
        dq1,
        dq2,
        f1,
        f2,
        e1,
        e2,
        lineTotalEsc: e1 + e2,
      };
    });

    return {
      lineResults,
      totalQ1Work,
      totalQ2Work,
      totalQ1Esc,
      totalQ2Esc,
      grandEsc: totalQ1Esc + totalQ2Esc,
    };
  }, [rows, contractK, reductionC]);

  const updateRowField = (
    rowId: string,
    field: 'cumQ1' | 'cumQ2' | 'baseIdx' | 'q1Idx' | 'q2Idx',
    rawVal: string
  ) => {
    const val = Number(rawVal);
    if (!Number.isFinite(val)) return;
    setRows((prev) =>
      prev.map((r) => (r.id === rowId ? { ...r, [field]: Math.max(0, val) } : r))
    );
  };

  const toggleRowEligible = (rowId: string) => {
    setRows((prev) => prev.map((r) => (r.id === rowId ? { ...r, eligible: !r.eligible } : r)));
  };

  const handleResetWorksheet = () => {
    setContractK(0.92);
    setReductionC(0.95);
    setRows(DEFAULT_WORKSHEET_ROWS);
  };

  const handleExportCsv = () => {
    const header = [
      'Chapter',
      'Description',
      'Eligible',
      'Cum_Q1_M_IRR',
      'Cum_Q2_M_IRR',
      'Delta_Q1',
      'Delta_Q2',
      'Hypothetical_I0',
      'Hypothetical_I1',
      'Hypothetical_I2',
      'Contract_K',
      'Policy_Cadj',
      'Esc_Q1_M_IRR',
      'Esc_Q2_M_IRR',
      'Total_Esc_M_IRR',
    ];
    const body = worksheetComputed.lineResults.map((r) => [
      `"${r.chapterCode}"`,
      `"${(uiLang === 'fa' ? r.titleFa : r.titleEn).replace(/"/g, '""')}"`,
      r.eligible ? 'YES' : 'EXCLUDED',
      r.cumQ1.toFixed(2),
      r.cumQ2.toFixed(2),
      r.dq1.toFixed(2),
      r.dq2.toFixed(2),
      r.baseIdx.toFixed(2),
      r.q1Idx.toFixed(2),
      r.q2Idx.toFixed(2),
      contractK.toFixed(3),
      reductionC.toFixed(3),
      r.e1.toFixed(2),
      r.e2.toFixed(2),
      r.lineTotalEsc.toFixed(2),
    ]);
    const csv = '\uFEFF' + [header.join(','), ...body.map((b) => b.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'workshop4_escalation_101_training.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleToggleWs4 = () => {
    toggleFac10WorkshopDone('ws_04_escalation');
    setWs4Done(computeFac10DashboardSnapshot().completedWorkshopIds.includes('ws_04_escalation'));
  };

  const reconCalc = useMemo(() => {
    const provRes = solveEscalationLine({
      netWork: simBaseWork,
      baseIdx: simI0,
      periodIdx: simIProv,
      kFactor: contractK,
      policyFactor: reductionC,
      eligible: true,
      fullDeflationRule: true,
    });
    const finalRawRes = solveEscalationLine({
      netWork: simBaseWork,
      baseIdx: simI0,
      periodIdx: simIFinal,
      kFactor: contractK,
      policyFactor: reductionC,
      eligible: true,
      fullDeflationRule: true,
    });
    const finalAllowedRes = solveEscalationLine({
      netWork: simBaseWork,
      baseIdx: simI0,
      periodIdx: simIFinal,
      kFactor: contractK,
      policyFactor: reductionC,
      eligible: true,
      isUnexcusedDelay: simDelayState !== 'authorized',
      delayCapIdx: simIDelayCap,
      fullDeflationRule: true,
    });
    const eProv = provRes.escalationAmount;
    const eFinalRaw = finalRawRes.escalationAmount;
    const eFinalAllowed = finalAllowedRes.escalationAmount;
    const settlementDelta = eFinalAllowed - eProv;
    const delayWithheld = eFinalRaw - eFinalAllowed;
    return {
      effectiveFinalIdx: finalAllowedRes.effectiveIdx,
      eProv,
      eFinalRaw,
      eFinalAllowed,
      settlementDelta,
      delayWithheld,
    };
  }, [simBaseWork, simI0, simIProv, simIFinal, simIDelayCap, simDelayState, contractK, reductionC]);

  const trapScore = useMemo(
    () =>
      AUDIT_TRAPS.reduce((acc, tr) => {
        const picked = trapAnswers[tr.id];
        const chosen = tr.options.find((o) => o.id === picked);
        return acc + (chosen?.isCorrect ? 1 : 0);
      }, 0),
    [trapAnswers]
  );

  const tabs: { id: ConstructionEscalationTab; fa: string; en: string }[] = [
    { id: 'esc_rules_scope', fa: 'قواعد ۱۰۱/۱۷۳۰۷۳ و شمول', en: '101/173073 & Scope Rules' },
    { id: 'esc_workshop4_sheet', fa: 'کارگاه ۴ · کاربرگ تعدیل', en: 'WS 4 · Escalation Sheet' },
    { id: 'esc_audit_traps', fa: 'ممیزی خطاهای کاربرگ', en: 'Worksheet Audit Traps' },
    { id: 'esc_provisional_final', fa: 'علی‌الحساب، قطعی و تأخیر', en: 'Provisional vs. Final' },
  ];

  // Live SVG bar heights for Tab 4
  const maxChartVal = Math.max(
    Math.abs(reconCalc.eProv),
    Math.abs(reconCalc.eFinalRaw),
    Math.abs(reconCalc.eFinalAllowed),
    100
  );

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#647783]/15 dark:border-[#243B4E]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
            <span className="font-semibold text-[#0066D6] dark:text-[#64B5FF]">
              {embeddedInWorkshop
                ? t('کارگاه ۴ · تعدیل آحاد بهای پیمان‌ها', 'Workshop 4 · Contract Price Escalation')
                : t('آزمایشگاه تعدیل آحاد بها (Track E)', 'Track E Interactive Escalation Lab')}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t('سند پایه ۱۰۱/۱۷۳۰۷۳ (۱۳۸۲/۰۹/۱۵)', 'Base Circular 101/173073')}</span>
            <span aria-hidden="true">·</span>
            <span>{t('تمام شاخص‌ها آموزشی فرضی هستند', 'All Indices Labeled Hypothetical')}</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#173B59] dark:text-white">
            {t(
              'استودیوی تعاملی تعدیل آحاد بها، دوره مبنا و کاربرگ قابل حسابرسی',
              'Interactive Escalation Period Lock, Auditable Worksheet & Audit Simulator'
            )}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenCalculatorMode && (
            <button
 type="button"
 onClick={onOpenCalculatorMode}
 className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#173B59]/25 dark:border-[#64B5FF]/35 bg-[#F4F6F8]/70 dark:bg-[#0B1722] text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:border-[#007AFF]/65 transition-colors cursor-pointer whitespace-nowrap"
 >
              <Calculator className="w-3.5 h-3.5" />
              <span>{t('آزمایشگاه کنترل هزینه EVM', 'EVM Cost Lab')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Transparent Labeled-Data Disclaimer */}
      <div className="rounded-xl border border-[#007AFF]/35 bg-[#007AFF]/10 px-4 py-3 text-xs text-[#0066D6] dark:text-[#7CC4FF] flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#0066D6] dark:text-[#64B5FF]" />
        <p className="leading-relaxed">
          {t(
            'تضمین اصالت مقرراتی: ساختار کاربرگ بر پایه بخشنامه پایه «۱۰۱/۱۷۳۰۷۳» ابلاغی ۱۳۸۲/۰۹/۱۵ طراحی شده است. شماره بخشنامه‌های الحاقی یا شاخص‌های رسمی منتشرنشده جعل نشده‌اند و کلیه اعداد شاخص این ابزار صراحتاً «شاخص آموزشی فرضی» هستند.',
            'Authenticity Guarantee: Worksheet logic mirrors PBO base Circular 101/173073 (1382/09/15 SH). No unverified addendum numbers or real quarterly index tables are fabricated—every numerical index inside this simulator is explicitly a labeled hypothetical training figure.'
          )}
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F4F6F8] dark:bg-[#0B1722] rounded-xl border border-[#647783]/15 dark:border-[#243B4E]">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 active
 ? 'bg-[#173B59] text-white shadow-xs'
 : 'text-[#4A6170] dark:text-[#B9C8D3] hover:text-[#173B59] dark:hover:text-white'
 }`}
 >
              {uiLang === 'fa' ? tab.fa : tab.en}
            </button>
          );
        })}
      </div>

      {/* =================================================================== */}
      {/* TAB 1: BASE RULES, CONTRACT GOVERNANCE & ELIGIBILITY MATRIX        */}
      {/* =================================================================== */}
      {activeTab === 'esc_rules_scope' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Left Zone: Contract & Base Period Selector */}
            <div className="lg:col-span-5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4 space-y-4">
              <div className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#007AFF]" />
                <span>{t('۱) احراز قرارداد و قفل دوره مبنا', '1) Contract Model & Base Quarter Lock')}</span>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#4A6170] dark:text-[#B9C8D3]">
                  {t('نوع قرارداد و وضعیت شمول تعدیل', 'Contract Delivery Model & Governance')}
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    {
                      id: 'indexed_boq' as const,
                      fa: 'پیمان فهرست‌بهایی مشمول ۱۰۱/۱۷۳۰۷۳ (شاخص فصلی)',
                      en: 'Indexed PBO Price List Contract (Circular 101/173073)',
                    },
                    {
                      id: 'fixed_lump' as const,
                      fa: 'قرارداد سرجمع کوتاه‌مدت فاقد تعدیل (Fixed Price)',
                      en: 'Short-Duration Fixed-Price Contract (No Escalation)',
                    },
                    {
                      id: 'epc_special' as const,
                      fa: 'پیمان EPC یا دارای مابه‌التفاوت مصالح خاص',
                      en: 'EPC / Contract with Special Material Differentials',
                    },
                  ].map((opt) => (
                    <button
 key={opt.id}
 type="button"
 onClick={() => setContractModel(opt.id)}
 className={`text-start px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
 contractModel === opt.id
 ? 'border-[#173B59] dark:border-[#64B5FF] bg-white dark:bg-[#122333] text-[#173B59] dark:text-white font-semibold'
 : 'border-[#647783]/20 dark:border-[#243B4E] text-[#4A6170] dark:text-[#94A8B6]'
 }`}
 >
                      {uiLang === 'fa' ? opt.fa : opt.en}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E]">
                <label
                  htmlFor="esc-bid-quarter"
                  className="block text-xs font-semibold text-[#4A6170] dark:text-[#B9C8D3]"
                >
                  {t('فصل حاوی آخرین مهلت تسلیم پیشنهاد مناقصه', 'Quarter of Final Bid Submission Deadline')}
                </label>
                <select
                  id="esc-bid-quarter"
                  value={bidQuarterId}
                  onChange={(e) => setBidQuarterId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-xs font-semibold text-[#173B59] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
                >
                  {QUARTER_OPTIONS.map((q) => (
                    <option key={q.id} value={q.id}>
                      {uiLang === 'fa' ? q.labelFa : q.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              {/* Outcome Verdict */}
              <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5 space-y-1.5">
                <div className="text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6]">
                  {t('حکم خودکار بر اساس مدل و مهلت مناقصه', 'Automated Governance Result')}
                </div>
                {contractModel === 'indexed_boq' ? (
                  <>
                    <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{t(`دوره مبنای قطعی: ${selectedQuarter.precedingFa}`, `Locked Base Period: ${selectedQuarter.precedingEn}`)}</span>
                    </div>
                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      {t(
                        'فقط کارکرد ردیف‌های پایه فهرست‌بها در مدت مجاز پیمان با تفاضل دوره‌ای تعدیل می‌شود.',
                        'Only Base Price List increments within authorized contract time qualify for quarterly escalation.'
                      )}
                    </p>
                  </>
                ) : contractModel === 'fixed_lump' ? (
                  <>
                    <div className="text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{t('هشدار: تعدیل شاخصی صفر (قرارداد فاقد تعدیل)', 'Blocked: Zero Index Escalation (Fixed-Price)')}</span>
                    </div>
                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      {t(
                        'هیچ فرمول تعدیل عمومی حق اعمال ندارد مگر اینکه بخشنامه فوق‌العاده لازم‌الاجرا یا ماده صریح شرایط خصوصی تجویز کرده باشد.',
                        'Never apply generic escalation formulas when the contract expressly defines fixed non-escalatable pricing.'
                      )}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="text-xs font-bold text-[#0066D6] dark:text-[#64B5FF] flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>{t(`تفکیک الزامی (مبنا: ${selectedQuarter.precedingFa})`, `Strict Carve-Out Required (Base: ${selectedQuarter.precedingEn})`)}</span>
                    </div>
                    <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      {t(
                        'اقلام دارای مابه‌التفاوت مصالح خاص یا بخش ارزی باید پیش از محاسبه شاخص از کاربرگ تعدیل عمومی خارج شوند.',
                        'Items paid under Special Material Differentials or foreign currency must be removed before index escalation.'
                      )}
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Right Zone: Scope Eligibility Comparison Table */}
            <div className="lg:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/30 dark:bg-[#0B1722]/70 p-4 space-y-3">
              <div className="text-sm font-bold text-[#173B59] dark:text-white">
                {t('۲) مرز تعدیل با تغییر مقادیر، کار جدید و مابه‌التفاوت‌های خاص', '2) Escalation vs. Quantity Change, Starred Works & Special Differentials')}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#647783]/20 dark:border-[#243B4E] text-[#647783] dark:text-[#94A8B6]">
                      <th className="text-start py-2 pe-3">{t('قلم / رویداد مالی', 'Item / Cost Event')}</th>
                      <th className="text-start py-2 px-3">{t('شمول تعدیل عمومی', 'Escalation Status')}</th>
                      <th className="text-start py-2 ps-3">{t('مکانیزم صحیح و دلیل', 'Proper Mechanism & Rationale')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#647783]/15 dark:divide-[#243B4E]">
                    {SCOPE_AUDIT_MATRIX.map((row) => (
                      <tr key={row.id}>
                        <td className="py-2.5 pe-3 font-semibold text-[#173B59] dark:text-white align-top">
                          {uiLang === 'fa' ? row.itemFa : row.itemEn}
                        </td>
                        <td className="py-2.5 px-3 align-top whitespace-nowrap">
                          {row.eligibleInBoq ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>{t('مشمول', 'Eligible')}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-300">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              <span>{t('غیرمشمول', 'Excluded')}</span>
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 ps-3 text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed align-top">
                          <div className="font-semibold text-[#173B59] dark:text-[#D5DFE6]">
                            {uiLang === 'fa' ? row.mechanismFa : row.mechanismEn}
                          </div>
                          <div>{uiLang === 'fa' ? row.reasonFa : row.reasonEn}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: WORKSHOP 4 — MULTI-CHAPTER INTERACTIVE ESCALATION WORKSHEET  */}
      {/* =================================================================== */}
      {activeTab === 'esc_workshop4_sheet' && (
        <div className="space-y-4">
          {/* Controls Strip */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-[#173B59] dark:text-white">
                  <span>{t('ضریب پیمان (K = 1 − تخفیف)', 'Contract Factor (K)')}</span>
                  <span dir="ltr" className="font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
                    {contractK.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.75}
                  max={1.15}
                  step={0.01}
                  value={contractK}
                  onChange={(e) => setContractK(Number(e.target.value))}
                  className="w-full accent-[#173B59] dark:accent-[#007AFF] cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-[#173B59] dark:text-white">
                  <span>{t('ضریب کاهنده دستورالعمل نمونه (C_adj)', 'Sample Policy Factor (C_adj)')}</span>
                  <span dir="ltr" className="font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
                    {reductionC.toFixed(3)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.9}
                  max={1.0}
                  step={0.005}
                  value={reductionC}
                  onChange={(e) => setReductionC(Number(e.target.value))}
                  className="w-full accent-[#173B59] dark:accent-[#007AFF] cursor-pointer"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
 type="button"
 onClick={handleResetWorksheet}
 className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-xs font-semibold text-[#4A6170] dark:text-[#B9C8D3] hover:text-[#173B59] cursor-pointer whitespace-nowrap"
 >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('بازنشانی ارقام آموزشی', 'Reset Training Numbers')}</span>
              </button>
              <button
 type="button"
 onClick={handleExportCsv}
 className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#173B59]/25 dark:border-[#64B5FF]/35 bg-white dark:bg-[#122333] text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:border-[#007AFF]/65 cursor-pointer whitespace-nowrap"
 >
                <Download className="w-3.5 h-3.5" />
                <span>{t('خروجی CSV کاربرگ تعدیل', 'Download Worksheet CSV')}</span>
              </button>
              <button
 type="button"
 onClick={handleToggleWs4}
 className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
 ws4Done
 ? 'bg-emerald-600 text-white'
 : 'bg-[#173B59] hover:bg-[#1F4E75] text-white'
 }`}
 >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {ws4Done ? t('کارگاه ۴ تکمیل ثبت شد', 'Workshop 4 Recorded') : t('ثبت تکمیل کارگاه ۴', 'Mark Workshop 4 Done')}
                </span>
              </button>
            </div>
          </div>

          {/* Interactive Spreadsheet Table */}
          <div className="overflow-x-auto rounded-xl border border-[#647783]/20 dark:border-[#243B4E]">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#F4F6F8] dark:bg-[#0B1722] border-b border-[#647783]/20 dark:border-[#243B4E] text-[#4A6170] dark:text-[#B9C8D3]">
                  <th className="text-start p-2.5">{t('فصل / سرفصل', 'Chapter')}</th>
                  <th className="text-start p-2.5">{t('شمول', 'Eligible')}</th>
                  <th className="text-end p-2.5 whitespace-nowrap">{t('تجمعی ق ۱ (S1)', 'Cum Q1 (S1)')}</th>
                  <th className="text-end p-2.5 whitespace-nowrap">{t('تجمعی ق ۲ (S2)', 'Cum Q2 (S2)')}</th>
                  <th className="text-end p-2.5 whitespace-nowrap">{t('خالص ق ۲ (ΔS2)', 'Net Q2 (ΔS2)')}</th>
                  <th className="text-end p-2.5 whitespace-nowrap">{t('مبنا I0 (فرضی)', 'Base I0*')}</th>
                  <th className="text-end p-2.5 whitespace-nowrap">{t('شاخص ق ۱ (فرضی)', 'Idx Q1*')}</th>
                  <th className="text-end p-2.5 whitespace-nowrap">{t('شاخص ق ۲ (فرضی)', 'Idx Q2*')}</th>
                  <th className="text-end p-2.5 whitespace-nowrap">{t('تعدیل ق ۱', 'Esc Q1')}</th>
                  <th className="text-end p-2.5 whitespace-nowrap">{t('تعدیل ق ۲', 'Esc Q2')}</th>
                  <th className="text-end p-2.5 whitespace-nowrap">{t('جمع تعدیل', 'Total Esc')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#647783]/15 dark:divide-[#243B4E]">
                {worksheetComputed.lineResults.map((r) => (
                  <tr
                    key={r.id}
                    className={
                      r.eligible
                        ? 'bg-white dark:bg-[#122333]'
                        : 'bg-[#F4F6F8]/60 dark:bg-[#0B1722]/60 text-[#647783] dark:text-[#94A8B6]'
                    }
                  >
                    <td className="p-2.5 min-w-[190px]">
                      <div className="font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                        <span className="font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
                          {r.chapterCode}
                        </span>
                        <span>·</span>
                        <span>{uiLang === 'fa' ? r.titleFa : r.titleEn}</span>
                      </div>
                      <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                        {uiLang === 'fa' ? r.noteFa : r.noteEn}
                      </div>
                    </td>
                    <td className="p-2.5">
                      <button
 type="button"
 onClick={() => toggleRowEligible(r.id)}
 className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
 r.eligible
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
 }`}
 >
                        {r.eligible ? t('مشمول', 'Eligible') : t('غیرمشمول', 'Excluded')}
                      </button>
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        value={r.cumQ1}
                        onChange={(e) => updateRowField(r.id, 'cumQ1', e.target.value)}
                        className="w-20 text-end font-mono-tabular px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] text-[#173B59] dark:text-white"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        value={r.cumQ2}
                        onChange={(e) => updateRowField(r.id, 'cumQ2', e.target.value)}
                        className="w-20 text-end font-mono-tabular px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] text-[#173B59] dark:text-white"
                      />
                    </td>
                    <td
                      dir="ltr"
                      className={`p-2.5 text-end font-mono-tabular font-semibold ${
                        r.dq2 < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-[#173B59] dark:text-white'
                      }`}
                    >
                      {r.dq2.toFixed(0)}
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        step="0.5"
                        value={r.baseIdx}
                        disabled={!r.eligible}
                        onChange={(e) => updateRowField(r.id, 'baseIdx', e.target.value)}
                        className="w-16 text-end font-mono-tabular px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] text-[#173B59] dark:text-white disabled:opacity-45"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        step="0.5"
                        value={r.q1Idx}
                        disabled={!r.eligible}
                        onChange={(e) => updateRowField(r.id, 'q1Idx', e.target.value)}
                        className="w-16 text-end font-mono-tabular px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] text-[#173B59] dark:text-white disabled:opacity-45"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        step="0.5"
                        value={r.q2Idx}
                        disabled={!r.eligible}
                        onChange={(e) => updateRowField(r.id, 'q2Idx', e.target.value)}
                        className="w-16 text-end font-mono-tabular px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] text-[#173B59] dark:text-white disabled:opacity-45"
                      />
                    </td>
                    <td
                      dir="ltr"
                      className={`p-2.5 text-end font-mono-tabular ${
                        r.e1 < 0 ? 'text-rose-600 dark:text-rose-400 font-semibold' : ''
                      }`}
                    >
                      {r.eligible ? r.e1.toFixed(2) : '0.00'}
                    </td>
                    <td
                      dir="ltr"
                      className={`p-2.5 text-end font-mono-tabular ${
                        r.e2 < 0 ? 'text-rose-600 dark:text-rose-400 font-semibold' : ''
                      }`}
                    >
                      {r.eligible ? r.e2.toFixed(2) : '0.00'}
                    </td>
                    <td
                      dir="ltr"
                      className={`p-2.5 text-end font-mono-tabular font-bold ${
                        r.lineTotalEsc < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-[#173B59] dark:text-[#64B5FF]'
                      }`}
                    >
                      {r.eligible ? r.lineTotalEsc.toFixed(2) : '0.00'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-[#F4F6F8] dark:bg-[#0B1722] border-t border-[#647783]/25 dark:border-[#243B4E] font-bold text-[#173B59] dark:text-white">
                  <td colSpan={4} className="p-3">
                    {t('جمع کل کارکرد مشمول و تعدیل قابل پرداخت (میلیون ریال فرضی)', 'Total Escalatable Principal & Net Adjustment (Hypothetical M-IRR)')}
                  </td>
                  <td dir="ltr" className="p-3 text-end font-mono-tabular">
                    {worksheetComputed.totalQ2Work.toFixed(0)}
                  </td>
                  <td colSpan={3} className="p-3 text-center text-[11px] font-normal text-[#647783] dark:text-[#94A8B6]">
                    {t('*شاخص آموزشی فرضی', '*Hypothetical Index')}
                  </td>
                  <td dir="ltr" className="p-3 text-end font-mono-tabular">
                    {worksheetComputed.totalQ1Esc.toFixed(2)}
                  </td>
                  <td dir="ltr" className="p-3 text-end font-mono-tabular">
                    {worksheetComputed.totalQ2Esc.toFixed(2)}
                  </td>
                  <td dir="ltr" className="p-3 text-end font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
                    {worksheetComputed.grandEsc.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Totals Readout Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-3.5">
              <div className="text-[#647783] dark:text-[#94A8B6]">
                {t('جمع کارکرد مشمول دو دوره (قبل از ضریب K)', 'Eligible Work Principal (Q1 + Q2)')}
              </div>
              <div dir="ltr" className="text-base font-bold font-mono-tabular text-[#173B59] dark:text-white mt-0.5">
                {(worksheetComputed.totalQ1Work + worksheetComputed.totalQ2Work).toLocaleString('en-US')} M-IRR
              </div>
            </div>
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-3.5">
              <div className="text-[#647783] dark:text-[#94A8B6]">
                {t('تعدیل دوره دوم (توجه به تعدیل منفی Ch.07)', 'Q2 Net Escalation (Incl. Negative Ch.07)')}
              </div>
              <div dir="ltr" className="text-base font-bold font-mono-tabular text-[#173B59] dark:text-white mt-0.5">
                {worksheetComputed.totalQ2Esc.toFixed(2)} M-IRR
              </div>
            </div>
            <div className="rounded-xl border border-[#007AFF]/35 bg-[#007AFF]/10 p-3.5">
              <div className="text-[#0066D6] dark:text-[#64B5FF] font-semibold">
                {t('مجموع تعدیل تجمعی کاربرگ', 'Audited Total Cumulative Escalation')}
              </div>
              <div dir="ltr" className="text-base font-bold font-mono-tabular text-[#173B59] dark:text-white mt-0.5">
                {worksheetComputed.grandEsc.toFixed(2)} M-IRR
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: WORKSHEET AUDIT TRAPS DRILL                                  */}
      {/* =================================================================== */}
      {activeTab === 'esc_audit_traps' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold text-[#173B59] dark:text-white">
              {t('آزمون ممیزی خطاهای رایج در کاربرگ تعدیل پیمانکاران', 'Escalation Worksheet Audit Traps Drill')}
            </div>
            <div className="text-xs font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
              {t(`امتیاز ممیزی: ${trapScore} از ${AUDIT_TRAPS.length}`, `Audit Score: ${trapScore} / ${AUDIT_TRAPS.length}`)}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {AUDIT_TRAPS.map((tr) => {
              const picked = trapAnswers[tr.id];
              const chosenOpt = tr.options.find((o) => o.id === picked);
              return (
                <div
                  key={tr.id}
                  className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-4 space-y-3"
                >
                  <div className="text-sm font-bold text-[#173B59] dark:text-white">
                    {uiLang === 'fa' ? tr.titleFa : tr.titleEn}
                  </div>
                  <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                    {uiLang === 'fa' ? tr.submissionFa : tr.submissionEn}
                  </p>
                  <div className="space-y-2">
                    {tr.options.map((opt) => {
                      const active = picked === opt.id;
                      return (
                        <button
 key={opt.id}
 type="button"
 onClick={() => setTrapAnswers((prev) => ({ ...prev, [tr.id]: opt.id }))}
 className={`w-full text-start px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
 active
 ? opt.isCorrect
 ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
 : 'border-rose-500/50 bg-rose-500/10 text-rose-800 dark:text-rose-200'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-white hover:border-[#007AFF]/65'
 }`}
 >
                          {opt.id}. {uiLang === 'fa' ? opt.labelFa : opt.labelEn}
                        </button>
                      );
                    })}
                  </div>
                  {chosenOpt && (
                    <div
                      className={`rounded-lg p-3 text-xs leading-relaxed border ${
                        chosenOpt.isCorrect
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                          : 'border-rose-500/30 bg-rose-500/10 text-rose-900 dark:text-rose-200'
                      }`}
                    >
                      <div className="font-bold mb-1">
                        {chosenOpt.isCorrect ? t('✔ رأی حسابرس صحیح است', '✔ Correct Audit Ruling') : t('✘ خطای رسیدگی', '✘ Incorrect Ruling')}
                      </div>
                      {uiLang === 'fa' ? tr.explanationFa : tr.explanationEn}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: PROVISIONAL VS FINAL RECONCILIATION & DELAY INDEX CAP        */}
      {/* =================================================================== */}
      {activeTab === 'esc_provisional_final' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Zone: Live Chart Visual Stage */}
          <div className="lg:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-4 flex flex-col justify-between space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#007AFF]" />
                <span>{t('مقایسه بصری تعدیل علی‌الحساب، قطعی و سقف تأخیر غیرمجاز', 'Provisional vs. Final & Delay-Capped Reconciliation')}</span>
              </div>
              <span className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                {t('شاخص آموزشی فرضی', 'Hypothetical Indices')}
              </span>
            </div>

            {/* Clean SVG Horizontal Bar Comparison */}
            <svg
              viewBox="0 0 560 220"
              className="w-full h-56 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E] p-2"
              role="img"
              aria-label={t('نمودار مقایسه تعدیل علی‌الحساب و قطعی', 'Escalation reconciliation bar chart')}
            >
              {[
                {
                  label: uiLang === 'fa' ? 'تعدیل علی‌الحساب (پرداخت موقت)' : 'Provisional Paid',
                  val: reconCalc.eProv,
                  color: '#647783',
                  y: 36,
                },
                {
                  label: uiLang === 'fa' ? 'تعدیل با شاخص قطعی دوره' : 'Final Index Uncapped',
                  val: reconCalc.eFinalRaw,
                  color: '#007AFF',
                  y: 102,
                },
                {
                  label:
                    simDelayState === 'authorized'
                      ? uiLang === 'fa'
                        ? 'تعدیل قطعی نهایی مجاز'
                        : 'Final Allowed (On Time)'
                      : uiLang === 'fa'
                      ? 'تعدیل قطعی با مسدودسازی تأخیر'
                      : 'Capped Final (Unexcused Delay)',
                  val: reconCalc.eFinalAllowed,
                  color: reconCalc.eFinalAllowed < 0 ? '#DC2626' : '#173B59',
                  y: 168,
                },
              ].map((bar) => {
                const widthPct = Math.min(1, Math.max(0.03, Math.abs(bar.val) / (maxChartVal * 1.15)));
                const barW = Math.round(widthPct * 340);
                return (
                  <g key={bar.label}>
                    <text
                      x="18"
                      y={bar.y - 10}
                      className="fill-[#4A6170] dark:fill-[#B9C8D3]"
                      fontSize="11"
                      fontWeight="600"
                    >
                      {bar.label}
                    </text>
                    <rect
                      x="18"
                      y={bar.y}
                      width="340"
                      height="24"
                      rx="6"
                      fill="#E2E8F0"
                      opacity="0.35"
                    />
                    <rect x="18" y={bar.y} width={barW} height="24" rx="6" fill={bar.color} />
                    <text
                      x="372"
                      y={bar.y + 16}
                      className="fill-[#173B59] dark:fill-white font-mono-tabular"
                      fontSize="12"
                      fontWeight="700"
                    >
                      {bar.val.toFixed(1)} M-IRR
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Settlement Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3">
                <div className="text-[#647783] dark:text-[#94A8B6]">
                  {t('مابه‌التفاوت تسویه علی‌الحساب به قطعی (ΔE)', 'Provisional-to-Final Settlement (ΔE)')}
                </div>
                <div
                  dir="ltr"
                  className={`text-base font-bold font-mono-tabular mt-0.5 ${
                    reconCalc.settlementDelta < 0
                      ? 'text-rose-700 dark:text-rose-300'
                      : 'text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {reconCalc.settlementDelta >= 0 ? '+' : ''}
                  {reconCalc.settlementDelta.toFixed(2)} M-IRR
                </div>
                <div className="text-[11px] text-[#647783] dark:text-[#94A8B6] mt-0.5">
                  {reconCalc.settlementDelta < 0
                    ? t('تعدیل منفی / کسر از صورت‌وضعیت بعدی', 'Negative clawback deducted next cycle')
                    : t('بستانکاری قابل پرداخت پس از ابلاغ قطعی', 'Payable balance on final circular')}
                </div>
              </div>

              <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3">
                <div className="text-[#647783] dark:text-[#94A8B6]">
                  {t('اثر مسدودسازی شاخص در تأخیر غیرمجاز', 'Unexcused Delay Withholding Impact')}
                </div>
                <div dir="ltr" className="text-base font-bold font-mono-tabular text-[#173B59] dark:text-[#64B5FF] mt-0.5">
                  {reconCalc.delayWithheld.toFixed(2)} M-IRR
                </div>
                <div className="text-[11px] text-[#647783] dark:text-[#94A8B6] mt-0.5">
                  {simDelayState === 'authorized'
                    ? t('مدت مجاز / تمدید ماده ۳۰ برقرار است', 'Authorized contract period active')
                    : t(`شاخص روی سقف مجاز ${simIDelayCap} متوقف شد`, `Index frozen at authorized ceiling ${simIDelayCap}`)}
                </div>
              </div>
            </div>
          </div>

          {/* Right Zone: Interactive Sliders */}
          <div className="lg:col-span-5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4 space-y-4">
            <div className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-[#007AFF]" />
              <span>{t('تنظیم متغیرهای شبیه‌ساز تسویه', 'Reconciliation Controls')}</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold text-[#173B59] dark:text-white mb-1">
                  <span>{t('کارکرد مشمول دوره (M-IRR)', 'Period Eligible Work (M-IRR)')}</span>
                  <span dir="ltr" className="font-mono-tabular">{simBaseWork.toLocaleString('en-US')}</span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={10000}
                  step={250}
                  value={simBaseWork}
                  onChange={(e) => setSimBaseWork(Number(e.target.value))}
                  className="w-full accent-[#173B59] dark:accent-[#007AFF] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between font-semibold text-[#173B59] dark:text-white mb-1">
                  <span>{t('شاخص مبنا I_0 (فرضی)', 'Base Index I_0 (Hypothetical)')}</span>
                  <span dir="ltr" className="font-mono-tabular">{simI0}</span>
                </div>
                <input
                  type="range"
                  min={150}
                  max={250}
                  step={5}
                  value={simI0}
                  onChange={(e) => setSimI0(Number(e.target.value))}
                  className="w-full accent-[#173B59] dark:accent-[#007AFF] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between font-semibold text-[#173B59] dark:text-white mb-1">
                  <span>{t('شاخص علی‌الحساب پرداختی I_prov (فرضی)', 'Provisional Paid Index I_prov')}</span>
                  <span dir="ltr" className="font-mono-tabular">{simIProv}</span>
                </div>
                <input
                  type="range"
                  min={170}
                  max={290}
                  step={2}
                  value={simIProv}
                  onChange={(e) => setSimIProv(Number(e.target.value))}
                  className="w-full accent-[#173B59] dark:accent-[#007AFF] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between font-semibold text-[#173B59] dark:text-white mb-1">
                  <span>{t('شاخص قطعی منتشرشده I_final (فرضی)', 'Published Final Index I_final')}</span>
                  <span dir="ltr" className="font-mono-tabular">{simIFinal}</span>
                </div>
                <input
                  type="range"
                  min={170}
                  max={310}
                  step={2}
                  value={simIFinal}
                  onChange={(e) => setSimIFinal(Number(e.target.value))}
                  className="w-full accent-[#173B59] dark:accent-[#007AFF] cursor-pointer"
                />
              </div>

              <div className="pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] space-y-2">
                <div className="font-semibold text-[#173B59] dark:text-white">
                  {t('وضعیت زمانی اجرای کار (ماده ۳۰ نشریه ۴۳۱۱)', 'Contract Schedule Status (Pub. 4311 Cl. 30)')}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
 type="button"
 onClick={() => setSimDelayState('authorized')}
 className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
 simDelayState === 'authorized'
 ? 'border-[#173B59] dark:border-[#64B5FF] bg-[#173B59] text-white'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#4A6170] dark:text-[#B9C8D3]'
 }`}
 >
                    {t('در مدت مجاز / تمدید', 'Within Authorized EOT')}
                  </button>
                  <button
 type="button"
 onClick={() => setSimDelayState('unexcused_delay')}
 className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
 simDelayState === 'unexcused_delay'
 ? 'border-rose-600 bg-rose-600 text-white'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#4A6170] dark:text-[#B9C8D3]'
 }`}
 >
                    {t('تأخیر غیرمجاز پیمانکار', 'Unexcused Delay')}
                  </button>
                </div>

                {simDelayState === 'unexcused_delay' && (
                  <div className="pt-1">
                    <div className="flex justify-between font-semibold text-rose-700 dark:text-rose-300 mb-1">
                      <span>{t('شاخص فصل خاتمه مجاز (سقف)', 'Authorized End-Quarter Cap')}</span>
                      <span dir="ltr" className="font-mono-tabular">{simIDelayCap}</span>
                    </div>
                    <input
                      type="range"
                      min={180}
                      max={270}
                      step={2}
                      value={simIDelayCap}
                      onChange={(e) => setSimIDelayCap(Number(e.target.value))}
                      className="w-full accent-rose-600 cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
