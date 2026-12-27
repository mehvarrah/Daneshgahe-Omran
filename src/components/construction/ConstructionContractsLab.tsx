import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Clock,
  Download,
  Gavel,
  RotateCcw,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  computeFac10DashboardSnapshot,
  toggleFac10WorkshopDone,
} from '../../lib/construction/fac10_progress';
import { solveDelayAndProlongation } from '../../lib/construction/fac10_engineering_solvers';

export type ConstructionContractsTab =
  | 'con_delivery_tender'
  | 'con_4311_epc'
  | 'con_fidic_notices'
  | 'con_workshop8_claims';

interface ConstructionContractsLabProps {
  langMode: LangMode;
  defaultTab?: ConstructionContractsTab;
  onOpenCalculatorMode?: () => void;
  embeddedInWorkshop?: boolean;
}

interface DeliveryModelCard {
  id: string;
  nameFa: string;
  nameEn: string;
  designOwnerFa: string;
  designOwnerEn: string;
  priceRiskFa: string;
  priceRiskEn: string;
  bestFitFa: string;
  bestFitEn: string;
}

const DELIVERY_MODELS: DeliveryModelCard[] = [
  {
    id: 'dm_dbb',
    nameFa: 'طرح–مناقصه–ساخت (`DBB`) + فهرست‌بها',
    nameEn: 'Design-Bid-Build (`DBB`) + Unit-Price BoQ',
    designOwnerFa: 'کارفرما / مشاور مستقل',
    designOwnerEn: 'Owner / Consultant',
    priceRiskFa: 'ریسک تغییر مقادیر تا حدود ماده ۲۹ با کارفرما؛ نرخ واحد قفل‌شده',
    priceRiskEn: 'Client holds quantity-delta risk (Clause 29 bounds); base unit rates locked',
    bestFitFa: 'ساختمان‌های عمرانی، راه، ابنیه و طرح‌های دارای نقشه اجرایی آماده پیش از مناقصه',
    bestFitEn: 'Public buildings, highways, and civil works with completed designs prior to tender',
  },
  {
    id: 'dm_epc',
    nameFa: 'طراحی، تدارک و ساخت (`EPC / Turnkey`)',
    nameEn: 'Engineering, Procurement & Construction (`EPC`)',
    designOwnerFa: 'پیمانکار یکپارچه EPC',
    designOwnerEn: 'Single-Point EPC Contractor',
    priceRiskFa: 'قیمت مقطوع + ریسک متراژ تفصیلی و ضمانت عملکرد بر دوش پیمانکار',
    priceRiskEn: 'Lump-sum budget + detailed sizing & performance guarantee risk on Contractor',
    bestFitFa: 'پالایشگاه، نیروگاه، تصفیه‌خانه و طرح‌های صنعتی تجهیزات‌محور با الزامات کارفرمای شفاف',
    bestFitEn: 'Process plants, power, water treatment & equipment-heavy industry with clear Employer Requirements',
  },
  {
    id: 'dm_mc',
    nameFa: 'مدیریت پیمان / هزینه + حق‌الزحمه (`MC / Cost-Plus`)',
    nameEn: 'Management Contracting / Cost-Plus Fee',
    designOwnerFa: 'کارفرما + هماهنگی سریع اجرا',
    designOwnerEn: 'Owner + Fast-Track Packaging',
    priceRiskFa: 'شفافیت کامل فاکتورها (`Open-Book`) + ریسک بالای سقف هزینه برای کارفرما',
    priceRiskEn: 'Open-book cost reimbursement + Client carries primary cost overrun exposure',
    bestFitFa: 'بازسازی اضطراری، بیمارستان‌های هم‌زمان (`Fast-Track`) یا پروژه‌های با ابهام بالای زیرزمینی',
    bestFitEn: 'Urgent repairs, fast-track complex builds, or high-uncertainty underground scopes',
  },
];

interface TenderBidder {
  id: string;
  nameFa: string;
  nameEn: string;
  techScore: number;
  bidPriceB: number;
  overheadFactor: number;
  earlySharePct: number;
}

const DEFAULT_BIDDERS: TenderBidder[] = [
  {
    id: 'bid_a',
    nameFa: 'پیمانکار الف (صنعت سازه پیشرو)',
    nameEn: 'Bidder A (Pishro Struct.)',
    techScore: 86,
    bidPriceB: 108,
    overheadFactor: 1.24,
    earlySharePct: 26,
  },
  {
    id: 'bid_b',
    nameFa: 'پیمانکار ب (نرخ شکن زیر سقف بالاسری)',
    nameEn: 'Bidder B (Sub-Floor Low Bid)',
    techScore: 74,
    bidPriceB: 95,
    overheadFactor: 1.11,
    earlySharePct: 44,
  },
  {
    id: 'bid_c',
    nameFa: 'پیمانکار ج (مجهز و منطبق)',
    nameEn: 'Bidder C (Compliant Balanced)',
    techScore: 80,
    bidPriceB: 102,
    overheadFactor: 1.19,
    earlySharePct: 28,
  },
];

interface ClauseComparisonRow {
  topicFa: string;
  topicEn: string;
  pub4311Fa: string;
  pub4311En: string;
  epcNewFa: string;
  epcNewEn: string;
}

const REGIME_COMPARE_ROWS: ClauseComparisonRow[] = [
  {
    topicFa: 'ساختار طرفین و طراحی',
    topicEn: 'Parties & Design Scope',
    pub4311Fa: 'سه‌عاملی (کارفرما + مشاور طراح/ناظر + پیمانکار مجری)',
    pub4311En: 'Tripartite (Employer + Consultant Designer + Builder)',
    epcNewFa: 'دوعاملی محوری (کارفرما + پیمانکار یکپارچه EPC · طراحی با پیمانکار)',
    epcNewEn: 'Employer + EPC Contractor (Contractor owns engineering & supply)',
  },
  {
    topicFa: 'جایگزینی نسخه معتبر',
    topicEn: 'Active Edition Status',
    pub4311Fa: 'نشریه ۴۳۱۱ (۱۳۷۸/۰۳/۰۳ + اصلاحیه‌ها — معتبر برای عمرانی)',
    pub4311En: 'Pub. 4311 (1378 SH + updates — active for civil works)',
    epcNewFa: 'همسان جدید EPC (۱۴۰۲ + اصلاحیه ۱۴۰۳/۳۷۰۳۰۹ · نشریه ۵۴۹۰ منسوخ)',
    epcNewEn: 'Updated EPC (`1403/370309` — legacy Pub. 5490 superseded)',
  },
  {
    topicFa: 'پرداخت و تحویل پروژه',
    topicEn: 'Payment & Handover Basis',
    pub4311Fa: 'مبتنی بر مقادیر فهرست‌بها، صورت‌وضعیت تجمعی و تحویل موقت/قطعی (ماده ۳۹–۴۱)',
    pub4311En: 'Measured BoQ items & Cl. 39–41 Provisional/Final Handover',
    epcNewFa: 'پرداخت مایل‌استون/وزنی و منوط به تست‌های راه‌اندازی و ضمانت عملکرد',
    epcNewEn: 'Milestone/weighted payments & Commissioning Performance Guarantees',
  },
  {
    topicFa: 'توقف، فسخ و خاتمه',
    topicEn: 'Suspension & Termination',
    pub4311Fa: 'تعلیق (ماده ۴۹)، فسخ به تقصیر (ماده ۴۶)، خاتمه غیرتقصیری (ماده ۴۸)',
    pub4311En: 'Suspension (Cl. 49), Default (Cl. 46), Convenience (Cl. 48)',
    epcNewFa: 'چارچوب اختصاصی همسان EPC شامل نقص عملکرد و سقف خسارت تاخیر/عملکرد',
    epcNewEn: 'Dedicated EPC defaults, liquidated damages caps & make-good remedies',
  },
];

const PRECEDENCE_ORDER: { id: string; fa: string; en: string }[] = [
  { id: 'p1', fa: '۱. موافقت‌نامه و اصلاحیه‌های پاسخ به استعلام مناقصه', en: '1. Signed Contract Agreement & Tender Addenda' },
  { id: 'p2', fa: '۲. شرایط خصوصی پیمان (اختصاصی پروژه)', en: '2. Particular Conditions (Project-Specific Overrides)' },
  { id: 'p3', fa: '۳. شرایط عمومی پیمان (نشریه ۴۳۱۱ یا EPC جدید)', en: '3. General Conditions (Pub. 4311 or Updated EPC)' },
  { id: 'p4', fa: '۴. مشخصات فنی خصوصی و عمومی (مثلاً نشریه ۵۵ ویرایش ۳)', en: '4. Particular & General Technical Specifications (e.g., Pub. 55 Rev. 3)' },
  { id: 'p5', fa: '۵. نقشه‌های اجرایی و جداول فهرست مقادیر', en: '5. Execution Drawings & Priced BoQ Schedules' },
];

type FidicBookKey = 'red' | 'yellow' | 'silver';

const FIDIC_BOOKS: Record<
  FidicBookKey,
  {
    titleFa: string;
    titleEn: string;
    designFa: string;
    designEn: string;
    adminFa: string;
    adminEn: string;
    priceFa: string;
    priceEn: string;
    riskNoteFa: string;
    riskNoteEn: string;
  }
> = {
  red: {
    titleFa: 'FIDIC Red Book (2017/2022) — ساخت با طراحی کارفرما',
    titleEn: 'FIDIC Red Book (2017/2022) — Construction (Employer Design)',
    designFa: 'طراحی با کارفرما (بخش‌هایی ممکن است محدود به پیمانکار واگذار شود)',
    designEn: 'Employer supplies design (Contractor handles minor elements if specified)',
    adminFa: 'اداره توسط مهندس مشاور مستقل (`Engineer`, Sub-Clause 3.7)',
    adminEn: 'Administered by independent `Engineer` (Sub-Clause 3.7 determinations)',
    priceFa: 'مبتنی بر اندازه‌گیری مجدد فهرست مقادیر (`Re-measurement BoQ`)',
    priceEn: 'Re-measured against Bills of Quantities',
    riskNoteFa: 'نزدیک‌ترین همتای ساختاری بین‌المللی به تقسیم نقش نشریه ۴۳۱۱ ایران (با اختلافات حقوقی مهم).',
    riskNoteEn: 'Closest international role split to Iranian Pub. 4311 (distinct governing law/notice rules apply).',
  },
  yellow: {
    titleFa: 'FIDIC Yellow Book (2017/2022) — طراحی و ساخت تجهیزات (`Plant & D-B`)',
    titleEn: 'FIDIC Yellow Book (2017/2022) — Plant & Design-Build',
    designFa: 'طراحی و ساخت بر اساس «الزامات کارفرما» توسط پیمانکار',
    designEn: 'Contractor designs & builds to satisfy `Employer’s Requirements`',
    adminFa: 'اداره توسط مهندس مشاور (`Engineer`) و آزمون‌های پس از تکمیل',
    adminEn: 'Administered by `Engineer` with Tests on Completion',
    priceFa: 'قیمت مقطوع (`Lump-Sum`) بر پایه برنامه پرداخت',
    priceEn: 'Lump-sum Contract Price with payment schedule',
    riskNoteFa: 'پرکاربرد در پروژه‌های آب، تصفیه‌خانه، تأسیسات مکانیکی-برقی و حمل‌ونقل ریلی.',
    riskNoteEn: 'Widely deployed across water treatment, power, MEP plant, and rail systems.',
  },
  silver: {
    titleFa: 'FIDIC Silver Book (2017/2022) — کلیددر‌دست (`EPC / Turnkey`)',
    titleEn: 'FIDIC Silver Book (2017/2022) — EPC / Turnkey Projects',
    designFa: 'پیمانکار مسئول کل طراحی، تدارک، ساخت و تحویل آماده بهره‌برداری',
    designEn: 'Contractor holds near-total design, procurement, site & commissioning responsibility',
    adminFa: 'نماینده کارفرما (`Employer’s Representative`) بدون نقش مهندس بی‌طرف سنتی',
    adminEn: '`Employer’s Representative` replaces traditional Engineer intermediary',
    priceFa: 'مقطوع با ریسک‌های زمین‌شناسی/مقادیر عموماً منتقل‌شده به پیمانکار',
    priceEn: 'Strict Lump Sum transferring ground/quantity uncertainty heavily to Contractor',
    riskNoteFa: 'بالاترین انتقال ریسک به پیمانکار همراه با نیاز به اطمینان شدید در الزامات اولیه کارفرما.',
    riskNoteEn: 'Maximum Contractor risk allocation; requires ultra-clear upfront Employer Requirements.',
  },
};

export const ConstructionContractsLab: React.FC<ConstructionContractsLabProps> = ({
  langMode,
  defaultTab = 'con_delivery_tender',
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

  const [activeTab, setActiveTab] = useState<ConstructionContractsTab>(defaultTab);
  const [ws7Done, setWs7Done] = useState<boolean>(() =>
    computeFac10DashboardSnapshot().completedWorkshopIds.includes('ws_07_tender')
  );
  const [ws8Done, setWs8Done] = useState<boolean>(() =>
    computeFac10DashboardSnapshot().completedWorkshopIds.includes('ws_08_claims')
  );

  // Tab 1: Workshop 7 Tender Evaluator
  const [bidders, setBidders] = useState<TenderBidder[]>(DEFAULT_BIDDERS);
  const [techWeight, setTechWeight] = useState<number>(40);
  const [minTechPass, setMinTechPass] = useState<number>(65);
  const [enforceOverheadCap, setEnforceOverheadCap] = useState<boolean>(true);

  // Tab 2: Document Precedence quick quiz
  const [conflictChoice, setConflictChoice] = useState<string>('');

  // Tab 3: FIDIC suite + Notice Time-Bar Simulator
  const [fidicBook, setFidicBook] = useState<FidicBookKey>('red');
  const [awareDay, setAwareDay] = useState<number>(60);
  const [noticeSentDay, setNoticeSentDay] = useState<number>(84);
  const [detailSentDay, setDetailSentDay] = useState<number>(138);

  // Tab 4: Workshop 8 Concurrent Delay & EOT Studio
  const [baseDuration, setBaseDuration] = useState<number>(200);
  const [empStart, setEmpStart] = useState<number>(60);
  const [empEnd, setEmpEnd] = useState<number>(115);
  const [conStart, setConStart] = useState<number>(90);
  const [conEnd, setConEnd] = useState<number>(140);
  const [forceMajeureSole, setForceMajeureSole] = useState<number>(10);
  const [nonCritDelay, setNonCritDelay] = useState<number>(12);
  const [nonCritFloat, setNonCritFloat] = useState<number>(20);
  const [dailyProlongRate, setDailyProlongRate] = useState<number>(12);
  const [dailyLdRate, setDailyLdRate] = useState<number>(10);

  // Workshop 7 calculations
  const tenderEval = useMemo(() => {
    const commWeight = 100 - techWeight;
    const evaluated = bidders.map((b) => {
      const failsTech = b.techScore < minTechPass;
      const failsOverhead = enforceOverheadCap && b.overheadFactor < 1.17;
      const frontLoadRisk = b.earlySharePct >= 38;
      const compliant = !failsTech && !failsOverhead;
      return { ...b, failsTech, failsOverhead, frontLoadRisk, compliant };
    });

    const compliantPrices = evaluated.filter((x) => x.compliant).map((x) => x.bidPriceB);
    const pMin = compliantPrices.length > 0 ? Math.min(...compliantPrices) : 1;

    const scored = evaluated.map((b) => {
      const commScore = b.compliant && b.bidPriceB > 0 ? (pMin / b.bidPriceB) * 100 : 0;
      const totalScore = b.compliant
        ? (techWeight / 100) * b.techScore + (commWeight / 100) * commScore
        : 0;
      return { ...b, commScore, totalScore };
    });

    const winner = scored
      .filter((x) => x.compliant)
      .sort((a, b) => b.totalScore - a.totalScore)[0];

    return { commWeight, pMin, scored, winner };
  }, [bidders, techWeight, minTechPass, enforceOverheadCap]);

  // Tab 3 Notice deadlines
  const fidicClock = useMemo(() => {
    const noticeLimit = awareDay + 28;
    const detailLimit = awareDay + 84;
    const noticeOnTime = noticeSentDay <= noticeLimit && noticeSentDay >= awareDay;
    const detailOnTime = detailSentDay <= detailLimit && detailSentDay >= noticeSentDay;
    return { noticeLimit, detailLimit, noticeOnTime, detailOnTime };
  }, [awareDay, noticeSentDay, detailSentDay]);

  // Workshop 8 Concurrent Delay + Clause 50 Liquidated Damages (via pure SCL/4311 solver)
  const delayStats = useMemo(() => {
    const eS = Math.max(0, Math.min(empStart, empEnd));
    const eE = Math.max(eS, empEnd);
    const cS = Math.max(0, Math.min(conStart, conEnd));
    const cE = Math.max(cS, conEnd);

    const empTotal = eE - eS;
    const conTotal = cE - cS;
    const overlapStart = Math.max(eS, cS);
    const overlapEnd = Math.min(eE, cE);

    const solved = solveDelayAndProlongation({
      baseDuration,
      empStart: eS,
      empDur: empTotal,
      conStart: cS,
      conDur: conTotal,
      forceMajeureSole,
      nonCritFloat,
      nonCritEmployerDelay: nonCritDelay,
      dailyOverhead: dailyProlongRate,
      dailyLiquidatedDamages: dailyLdRate,
    });

    return {
      eS,
      eE,
      cS,
      cE,
      empTotal,
      conTotal,
      overlapStart,
      overlapEnd,
      concurrentDays: solved.concurrentDays,
      soleEmpDays: solved.soleEmpDays,
      soleConDays: solved.soleConDays,
      nonCritEot: solved.nonCritEot,
      netEotDays: solved.netEotDays,
      revisedContractEnd: solved.revisedCompletion,
      compensableDays: solved.compensableDays,
      prolongationAmount: solved.prolongationCost,
      liquidatedDamagesCost: solved.liquidatedDamagesCost,
      netFinancialSettlement: solved.netFinancialSettlement,
    };
  }, [
    baseDuration,
    empStart,
    empEnd,
    conStart,
    conEnd,
    forceMajeureSole,
    nonCritDelay,
    nonCritFloat,
    dailyProlongRate,
    dailyLdRate,
  ]);

  const updateBidder = (id: string, patch: Partial<TenderBidder>) => {
    setBidders((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const resetWs7 = () => {
    setBidders(DEFAULT_BIDDERS);
    setTechWeight(40);
    setMinTechPass(65);
    setEnforceOverheadCap(true);
  };

  const resetWs8 = () => {
    setBaseDuration(200);
    setEmpStart(60);
    setEmpEnd(115);
    setConStart(90);
    setConEnd(140);
    setForceMajeureSole(10);
    setNonCritDelay(12);
    setNonCritFloat(20);
    setDailyProlongRate(12);
  };

  const exportWs7Csv = () => {
    const rows = [
      ['Bidder', 'Tech Score', 'Price (Hypothetical B-IRR)', 'Overhead Factor', 'Early Cash %', 'Compliant', 'Comm Score', 'Total Score'],
      ...tenderEval.scored.map((b) => [
        b.nameEn.replace(/,/g, ';'),
        String(b.techScore),
        String(b.bidPriceB),
        b.overheadFactor.toFixed(2),
        String(b.earlySharePct),
        b.compliant ? 'YES' : 'DISQUALIFIED',
        b.commScore.toFixed(2),
        b.totalScore.toFixed(2),
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workshop7_tender_eval_training.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportWs8Csv = () => {
    const rows = [
      ['Metric', 'Value', 'Unit / Basis'],
      ['Original Duration T0', String(baseDuration), 'days'],
      ['Employer Critical Delay (EC)', `${delayStats.eS}-${delayStats.eE} (${delayStats.empTotal}d)`, 'days'],
      ['Contractor Critical Delay (NE)', `${delayStats.cS}-${delayStats.cE} (${delayStats.conTotal}d)`, 'days'],
      ['Concurrent Overlap (SCL Time Only)', String(delayStats.concurrentDays), 'days'],
      ['Sole Employer Compensable Days', String(delayStats.soleEmpDays), 'days'],
      ['Sole Force Majeure (EN)', String(forceMajeureSole), 'days'],
      ['Non-Critical Spillover EOT', String(delayStats.nonCritEot), 'days'],
      ['Total Approved EOT', String(delayStats.netEotDays), 'days'],
      ['Revised Completion Day', String(delayStats.revisedContractEnd), 'day'],
      ['Sole Contractor Unexcused Delay', String(delayStats.soleConDays), 'days'],
      ['Compensable Prolongation Days', String(delayStats.compensableDays), 'days'],
      ['Prolongation Amount (Hypothetical)', delayStats.prolongationAmount.toFixed(1), 'M-units'],
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workshop8_claims_eot_training.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleToggleWs7 = () => {
    const next = toggleFac10WorkshopDone('ws_07_tender');
    setWs7Done(next.includes('ws_07_tender'));
  };

  const handleToggleWs8 = () => {
    const next = toggleFac10WorkshopDone('ws_08_claims');
    setWs8Done(next.includes('ws_08_claims'));
  };

  const TABS: { id: ConstructionContractsTab; labelFa: string; labelEn: string }[] = [
    { id: 'con_delivery_tender', labelFa: '۱. مدل‌های تحویل و کارگاه ۷ (مناقصه)', labelEn: '1. Delivery & WS 7 (Tender)' },
    { id: 'con_4311_epc', labelFa: '۲. نشریه ۴۳۱۱، EPC جدید و سلسله‌مراتب', labelEn: '2. Pub. 4311 & Updated EPC' },
    { id: 'con_fidic_notices', labelFa: '۳. FIDIC 2017 و مهلت اخطار ۲۸ روزه', labelEn: '3. FIDIC Suite & 28d Notice' },
    { id: 'con_workshop8_claims', labelFa: '۴. کارگاه ۸ (تحلیل هم‌زمانی تأخیر و EOT)', labelEn: '4. WS 8 (Claims & Concurrency)' },
  ];

  // Timeline SVG mapping bounds
  const svgMaxDay = Math.max(180, delayStats.eE + 20, delayStats.cE + 20, baseDuration);
  const toX = (day: number) => 24 + (day / svgMaxDay) * 320;

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="rounded-2xl border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] shadow-sm overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 py-4 bg-[#F4F6F8] dark:bg-[#0B1722] border-b border-[#647783]/20 dark:border-[#243B4E] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
            <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
              CM-701 · CM-702 · CM-703 · ws_07_tender & ws_08_claims
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t('مناقصه، نشریه ۴۳۱۱، همسان EPC جدید، FIDIC و تحلیل تأخیر SCL', 'Tendering, Pub. 4311, EPC 1403/370309, FIDIC & SCL Delay Protocol')}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#173B59] dark:text-white flex items-center gap-2">
            <Scale className="w-5 h-5 text-[#007AFF] shrink-0" />
            <span>
              {t('استودیوی قراردادها، مناقصات و مدیریت ادعاها (کارگاه‌های ۷ و ۸)', 'Contracts, Tendering & Claims Forensic Studio (Workshops 7 & 8)')}
            </span>
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!embeddedInWorkshop && (
            <>
              <button
 type="button"
 onClick={handleToggleWs7}
 className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
 ws7Done
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-white'
 }`}
 >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{ws7Done ? t('کارگاه ۷ تکمیل شد', 'WS 7 Done') : t('ثبت کارگاه ۷', 'Mark WS 7')}</span>
              </button>
              <button
 type="button"
 onClick={handleToggleWs8}
 className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
 ws8Done
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-white'
 }`}
 >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{ws8Done ? t('کارگاه ۸ تکمیل شد', 'WS 8 Done') : t('ثبت کارگاه ۸', 'Mark WS 8')}</span>
              </button>
            </>
          )}
          {onOpenCalculatorMode && (
            <button
 type="button"
 onClick={onOpenCalculatorMode}
 className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#173B59]/25 dark:border-[#64B5FF]/40 text-[#173B59] dark:text-[#64B5FF] hover:border-[#007AFF]/65 cursor-pointer"
 >
              <Calculator className="w-3.5 h-3.5" />
              <span>{t('آزمایشگاه ساخت', 'Construction Lab')}</span>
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
      {/* TAB 1: DELIVERY MODELS & WORKSHOP 7 TENDER EVALUATION             */}
      {/* ================================================================= */}
      {activeTab === 'con_delivery_tender' && (
        <div className="p-5 sm:p-6 space-y-6">
          {/* Delivery Models Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {DELIVERY_MODELS.map((dm) => (
              <div
                key={dm.id}
                className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-2 text-xs"
              >
                <div className="font-extrabold text-[#173B59] dark:text-[#64B5FF]">
                  {uiLang === 'fa' ? dm.nameFa : dm.nameEn}
                </div>
                <div>
                  <span className="font-semibold text-[#647783] dark:text-[#94A8B6]">
                    {t('مسئول طراحی:', 'Design Owner:')}{' '}
                  </span>
                  <span className="text-[#173B59] dark:text-white">
                    {uiLang === 'fa' ? dm.designOwnerFa : dm.designOwnerEn}
                  </span>
                </div>
                <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                  {uiLang === 'fa' ? dm.priceRiskFa : dm.priceRiskEn}
                </p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold leading-relaxed">
                  {t('کاربرد بهینه:', 'Best Fit:')} {uiLang === 'fa' ? dm.bestFitFa : dm.bestFitEn}
                </p>
              </div>
            ))}
          </div>

          {/* Workshop 7 Two-Envelope Audit Workbench */}
          <div className="rounded-xl border border-[#173B59]/20 dark:border-[#007AFF]/30 bg-white dark:bg-[#0B1722] p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                  {t('کارگاه ۷ (`ws_07_tender`) · داده‌های پیشنهاد مالی به میلیارد واحد فرضی', 'Workshop 7 (`ws_07_tender`) · Hypothetical B-Unit Tenders')}
                </div>
                <h4 className="text-sm font-extrabold text-[#173B59] dark:text-white">
                  {t('میز ارزیابی مناقصه دوپاکتی، کنترل سقف بالاسری ۱.۱۷ و ریسک Front-Loading', 'Two-Envelope Tender Evaluator, 1.17 Overhead Screen & Front-Loading Audit')}
                </h4>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
 type="button"
 onClick={resetWs7}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] text-xs font-semibold text-[#4A6170] dark:text-[#B9C8D3] cursor-pointer"
 >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('بازنشانی', 'Reset')}</span>
                </button>
                <button
 type="button"
 onClick={exportWs7Csv}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#1F4E75] text-white dark:text-white text-xs font-bold cursor-pointer"
 >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t('خروجی CSV مناقصه', 'Export Bid CSV')}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#F4F6F8] dark:bg-[#122333] p-3 rounded-xl">
              <label className="space-y-1">
                <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                  {t(`وزن امتیاز فنی: ${techWeight}٪ (مالی ${tenderEval.commWeight}٪)`, `Tech Weight: ${techWeight}% (Price ${tenderEval.commWeight}%)`)}
                </span>
                <input
                  type="range"
                  min={20}
                  max={60}
                  step={5}
                  value={techWeight}
                  onChange={(e) => setTechWeight(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                  {t('حدنصاب فنی (از ۱۰۰)', 'Min Technical Pass')}
                </span>
                <input
                  type="number"
                  min={40}
                  max={90}
                  value={minTechPass}
                  onChange={(e) => setMinTechPass(Math.max(40, Math.min(90, Number(e.target.value) || 65)))}
                  dir="ltr"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] font-mono-tabular"
                />
              </label>
              <label className="flex items-center gap-2 pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enforceOverheadCap}
                  onChange={(e) => setEnforceOverheadCap(e.target.checked)}
                  className="w-4 h-4 accent-[#173B59]"
                />
                <span className="font-semibold text-[#173B59] dark:text-white">
                  {t('اعمال سقف ۱۰٪ بخشنامه ۹۶/۱۲۳۲۵۷۹ (حداقل ۱.۱۷)', 'Enforce 96/1232579 Min Overhead (1.17)')}
                </span>
              </label>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#647783]/20 dark:border-[#243B4E] text-[#647783] dark:text-[#94A8B6]">
                    <th className="py-2 px-2 text-start">{t('پیشنهاددهنده', 'Bidder')}</th>
                    <th className="py-2 px-2 text-center">{t('فنی', 'Tech')}</th>
                    <th className="py-2 px-2 text-center">{t('قیمت (B-IRR فرضی)', 'Price (B)')}</th>
                    <th className="py-2 px-2 text-center">{t('بالاسری', 'Ovh')}</th>
                    <th className="py-2 px-2 text-center">{t('سهم فصل اول٪', 'Early %')}</th>
                    <th className="py-2 px-2 text-center">{t('وضعیت و ریسک', 'Compliance & Risk')}</th>
                    <th className="py-2 px-2 text-end">{t('امتیاز کل', 'Total')}</th>
                  </tr>
                </thead>
                <tbody>
                  {tenderEval.scored.map((b) => {
                    const isWinner = tenderEval.winner?.id === b.id;
                    return (
                      <tr
                        key={b.id}
                        className={`border-b border-[#647783]/15 dark:border-[#243B4E]/60 ${
                          isWinner ? 'bg-emerald-50/60 dark:bg-emerald-950/25' : ''
                        }`}
                      >
                        <td className="py-2.5 px-2 font-bold text-[#173B59] dark:text-white">
                          {uiLang === 'fa' ? b.nameFa : b.nameEn}
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={b.techScore}
                            onChange={(e) => updateBidder(b.id, { techScore: Number(e.target.value) || 0 })}
                            dir="ltr"
                            className="w-16 px-1.5 py-1 rounded border border-[#647783]/30 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] text-center font-mono-tabular"
                          />
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          <input
                            type="number"
                            min={10}
                            value={b.bidPriceB}
                            onChange={(e) => updateBidder(b.id, { bidPriceB: Math.max(10, Number(e.target.value) || 10) })}
                            dir="ltr"
                            className="w-20 px-1.5 py-1 rounded border border-[#647783]/30 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] text-center font-mono-tabular"
                          />
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          <input
                            type="number"
                            min={0.8}
                            max={1.5}
                            step={0.01}
                            value={b.overheadFactor}
                            onChange={(e) => updateBidder(b.id, { overheadFactor: Number(e.target.value) || 1.0 })}
                            dir="ltr"
                            className="w-16 px-1.5 py-1 rounded border border-[#647783]/30 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] text-center font-mono-tabular"
                          />
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          <input
                            type="number"
                            min={5}
                            max={80}
                            value={b.earlySharePct}
                            onChange={(e) => updateBidder(b.id, { earlySharePct: Number(e.target.value) || 20 })}
                            dir="ltr"
                            className="w-16 px-1.5 py-1 rounded border border-[#647783]/30 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] text-center font-mono-tabular"
                          />
                        </td>
                        <td className="py-2.5 px-2 text-center space-y-0.5">
                          <div className="font-semibold">
                            {b.compliant ? (
                              <span className="text-emerald-700 dark:text-emerald-300">
                                {isWinner ? t('برنده منطبق', 'Compliant Winner') : t('منطبق', 'Compliant')}
                              </span>
                            ) : (
                              <span className="text-rose-700 dark:text-rose-300">
                                {b.failsOverhead
                                  ? t('مردود: بالاسری < ۱.۱۷', 'DQ: Ovh < 1.17')
                                  : t('مردود: زیر حد فنی', 'DQ: Low Tech')}
                              </span>
                            )}
                          </div>
                          {b.frontLoadRisk && (
                            <div className="text-[10px] font-bold text-amber-700 dark:text-amber-300">
                              {t('هشدار Front-Loading', 'Front-Load Risk')}
                            </div>
                          )}
                        </td>
                        <td dir="ltr" className="py-2.5 px-2 text-end font-mono-tabular font-extrabold text-[#173B59] dark:text-[#64B5FF]">
                          {b.compliant ? b.totalScore.toFixed(2) : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: PUB 4311 VS UPDATED EPC & PRECEDENCE                       */}
      {/* ================================================================= */}
      {activeTab === 'con_4311_epc' && (
        <div className="p-5 sm:p-6 space-y-6">
          <div className="overflow-x-auto rounded-xl border border-[#647783]/20 dark:border-[#243B4E]">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#F4F6F8] dark:bg-[#0B1722] border-b border-[#647783]/20 dark:border-[#243B4E] text-[#647783] dark:text-[#94A8B6]">
                  <th className="py-2.5 px-3 text-start">{t('محور مقایسه', 'Dimension')}</th>
                  <th className="py-2.5 px-3 text-start">{t('نشریه ۴۳۱۱ (سه‌عاملی عمرانی)', 'Publication 4311 (Civil Works)')}</th>
                  <th className="py-2.5 px-3 text-start">{t('همسان جدید EPC (۱۴۰۳/۳۷۰۳۰۹ جایگزین ۵۴۹۰)', 'Updated EPC (1403/370309 replacing 5490)')}</th>
                </tr>
              </thead>
              <tbody>
                {REGIME_COMPARE_ROWS.map((r, i) => (
                  <tr key={i} className="border-b border-[#647783]/15 dark:border-[#243B4E]/60">
                    <td className="py-2.5 px-3 font-bold text-[#173B59] dark:text-[#64B5FF]">
                      {uiLang === 'fa' ? r.topicFa : r.topicEn}
                    </td>
                    <td className="py-2.5 px-3 text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      {uiLang === 'fa' ? r.pub4311Fa : r.pub4311En}
                    </td>
                    <td className="py-2.5 px-3 text-[#173B59] dark:text-white leading-relaxed">
                      {uiLang === 'fa' ? r.epcNewFa : r.epcNewEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Precedence & Clause Conflict Tester */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-2.5 text-xs">
              <h4 className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <Gavel className="w-4 h-4 text-[#007AFF]" />
                <span>{t('سلسله‌مراتب متعارف اسناد پیمان (اولویت بالا به پایین)', 'Contractual Order of Precedence (High to Low)')}</span>
              </h4>
              {PRECEDENCE_ORDER.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E] px-3 py-2 font-semibold text-[#173B59] dark:text-slate-200"
                >
                  {uiLang === 'fa' ? item.fa : item.en}
                </div>
              ))}
            </div>

            <div className="lg:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-3 text-xs">
              <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                {t('آزمون سریع: تفکیک ماده ۴۶ (فسخ) از ماده ۴۸ (خاتمه) و ۴۹ (تعلیق)', 'Quick Audit: Clause 46 vs. Clause 48 vs. Clause 49')}
              </h4>
              <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                {t(
                  'کارفرما به دلیل کمبود اعتبار بودجه‌ای پروژه را بدون هیچ تقصیری از پیمانکار برای همیشه متوقف می‌کند. کدام اقدام حقوقی در نشریه ۴۳۱۱ معتبر است؟',
                  'The Employer permanently cancels a contract due to budget reallocation without any Contractor default. Which Pub. 4311 remedy governs?'
                )}
              </p>
              <div className="space-y-1.5">
                {[
                  {
                    id: 'c48',
                    fa: 'ماده ۴۸ (خاتمه پیمان) — تسویه کامل کارکرد، پای‌کار مصوب و آزادی ضمانت‌نامه‌ها',
                    en: 'Clause 48 (Convenience Termination) — settle earned work/stockpiles & release bonds',
                  },
                  {
                    id: 'c46',
                    fa: 'ماده ۴۶ (فسخ) و ضبط ضمانت‌نامه انجام تعهدات پیمانکار',
                    en: 'Clause 46 (Default Termination) with bond forfeiture',
                  },
                ].map((opt) => (
                  <button
 key={opt.id}
 type="button"
 onClick={() => setConflictChoice(opt.id)}
 className={`w-full text-start px-3 py-2 rounded-lg border cursor-pointer ${
 conflictChoice === opt.id
 ? opt.id === 'c48'
 ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-bold'
 : 'border-rose-500/50 bg-rose-500/10 text-rose-800 dark:text-rose-200'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-slate-200'
 }`}
 >
                    {uiLang === 'fa' ? opt.fa : opt.en}
                  </button>
                ))}
              </div>
              {conflictChoice && (
                <p className="text-[11px] text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                  {conflictChoice === 'c48'
                    ? t('دقیقاً صحیح است: ماده ۴۶ صرفاً ویژه تقصیر پیمانکار است؛ توقف دائم بدون تقصیر تحت ماده ۴۸ تسویه می‌شود.', 'Exact: Clause 46 requires Contractor default; non-fault stopping settles under Clause 48.')
                    : t('نادرست! ضبط تضمین در نبود تقصیر پیمانکار وجاهت ندارد و ماده ۴۸ حاکم است.', 'Incorrect! Forfeiting bonds without Contractor default violates Clause 48.')}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: FIDIC 2017/2022 & 28-DAY NOTICE TIME-BAR                   */}
      {/* ================================================================= */}
      {activeTab === 'con_fidic_notices' && (
        <div className="p-5 sm:p-6 space-y-6">
          {/* Book Selector */}
          <div className="flex flex-wrap gap-2">
            {(['red', 'yellow', 'silver'] as const).map((k) => (
              <button
 key={k}
 type="button"
 onClick={() => setFidicBook(k)}
 className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
 fidicBook === k
 ? 'border-[#173B59] bg-[#173B59] hover:bg-[#1F4E75] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-slate-200'
 }`}
 >
                {k === 'red' ? 'Red Book' : k === 'yellow' ? 'Yellow Book' : 'Silver Book (EPC)'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-3 text-xs">
              <h4 className="text-sm font-extrabold text-[#173B59] dark:text-[#64B5FF]">
                {uiLang === 'fa' ? FIDIC_BOOKS[fidicBook].titleFa : FIDIC_BOOKS[fidicBook].titleEn}
              </h4>
              <div className="space-y-2">
                <div>
                  <span className="font-bold text-[#173B59] dark:text-white">{t('طراحی:', 'Design:')} </span>
                  <span className="text-[#4A6170] dark:text-[#B9C8D3]">
                    {uiLang === 'fa' ? FIDIC_BOOKS[fidicBook].designFa : FIDIC_BOOKS[fidicBook].designEn}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-[#173B59] dark:text-white">{t('مدیریت پیمان:', 'Administration:')} </span>
                  <span className="text-[#4A6170] dark:text-[#B9C8D3]">
                    {uiLang === 'fa' ? FIDIC_BOOKS[fidicBook].adminFa : FIDIC_BOOKS[fidicBook].adminEn}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-[#173B59] dark:text-white">{t('پرداخت:', 'Pricing:')} </span>
                  <span className="text-[#4A6170] dark:text-[#B9C8D3]">
                    {uiLang === 'fa' ? FIDIC_BOOKS[fidicBook].priceFa : FIDIC_BOOKS[fidicBook].priceEn}
                  </span>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] p-3 text-[11px] font-semibold text-[#173B59] dark:text-slate-200">
                  {uiLang === 'fa' ? FIDIC_BOOKS[fidicBook].riskNoteFa : FIDIC_BOOKS[fidicBook].riskNoteEn}
                </div>
              </div>
            </div>

            {/* 28-Day / 84-Day Clock Simulator */}
            <div className="lg:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-4 text-xs">
              <h4 className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#007AFF]" />
                <span>{t('شبیه‌ساز مهلت اخطار ۲۸ روزه (`20.2.1`) و تفصیلی ۸۴ روزه (`20.2.4`)', 'FIDIC 2017 Claim Notice (28d) & Fully Detailed Claim (84d) Clock')}</span>
              </h4>

              <div className="grid grid-cols-3 gap-2.5">
                <label className="space-y-1">
                  <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">{t('روز آگاهی', 'Awareness Day')}</span>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={awareDay}
                    onChange={(e) => setAwareDay(Math.max(1, Number(e.target.value) || 1))}
                    dir="ltr"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">{t('روز ارسال اخطار', 'Notice Sent Day')}</span>
                  <input
                    type="number"
                    min={1}
                    max={600}
                    value={noticeSentDay}
                    onChange={(e) => setNoticeSentDay(Math.max(1, Number(e.target.value) || 1))}
                    dir="ltr"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">{t('روز لایحه کامل', 'Detailed Claim Day')}</span>
                  <input
                    type="number"
                    min={1}
                    max={700}
                    value={detailSentDay}
                    onChange={(e) => setDetailSentDay(Math.max(1, Number(e.target.value) || 1))}
                    dir="ltr"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div
                  className={`rounded-xl border p-3 ${
                    fidicClock.noticeOnTime
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200'
                  }`}
                >
                  <div className="text-[11px] font-semibold">{t('مهلت ۲۸ روزه اخطار (تا روز)', '28d Notice Limit (Day)')}</div>
                  <div dir="ltr" className="text-lg font-black font-mono-tabular">
                    Day {fidicClock.noticeLimit}
                  </div>
                  <div className="text-[11px] font-bold">
                    {fidicClock.noticeOnTime
                      ? t('در مهلت مجاز ارسال شد', 'Compliant Notice Sent')
                      : t('خطر Time-Bar و سقوط ادعا!', 'TIME-BARRED RISK!')}
                  </div>
                </div>
                <div
                  className={`rounded-xl border p-3 ${
                    fidicClock.detailOnTime
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                      : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200'
                  }`}
                >
                  <div className="text-[11px] font-semibold">{t('مهلت ۸۴ روزه ادعای تفصیلی', '84d Fully Detailed Claim')}</div>
                  <div dir="ltr" className="text-lg font-black font-mono-tabular">
                    Day {fidicClock.detailLimit}
                  </div>
                  <div className="text-[11px] font-bold">
                    {fidicClock.detailOnTime
                      ? t('تحویل در بازه ۸۴ روزه', 'Within 84d Window')
                      : t('تجاوز از مهلت تفصیلی', 'Past 84d Window')}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-amber-300/60 dark:border-amber-800/50 bg-amber-50/70 dark:bg-amber-950/20 p-3 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <span>
                  {t(
                    'هشدار تطبیقی: سقوط ۲۸ روزه (`Time-Bar`) ویژه قراردادهای FIDIC است و نباید به‌صورت مکانیکی به پیمان‌های نشریه ۴۳۱۱ ایران تسری یابد.',
                    'Comparative Note: Strict 28-day automatic forfeiture is FIDIC-specific and does not transplant mechanically onto Iranian Pub. 4311.'
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: WORKSHOP 8 CONCURRENT DELAY & EOT FORENSIC STUDIO          */}
      {/* ================================================================= */}
      {activeTab === 'con_workshop8_claims' && (
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                {t('کارگاه ۸ (`ws_08_claims`) · پروتکل SCL (۲۰۱۷) و ماده ۳۰ نشریه ۴۳۱۱ (داده‌های آموزشی فرضی)', 'Workshop 8 (`ws_08_claims`) · SCL Protocol (2017) Forensic Concurrency Lab')}
              </div>
              <h4 className="text-sm sm:text-base font-extrabold text-[#173B59] dark:text-white">
                {t('تحلیل هم‌زمانی تأخیر کارفرما و پیمانکار، تفکیک EOT زمانی از هزینه بالاسری', 'Employer vs. Contractor Critical Delay Concurrency & EOT Prolongation Workbench')}
              </h4>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
 type="button"
 onClick={resetWs8}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] text-xs font-semibold text-[#4A6170] dark:text-[#B9C8D3] cursor-pointer"
 >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('بازنشانی سناریو', 'Reset')}</span>
              </button>
              <button
 type="button"
 onClick={exportWs8Csv}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#1F4E75] text-white dark:text-white text-xs font-bold cursor-pointer"
 >
                <Download className="w-3.5 h-3.5" />
                <span>{t('خروجی CSV لایحه EOT', 'Export EOT Dossier CSV')}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Inputs */}
            <div className="xl:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">{t('مدت اولیه T₀ (روز)', 'Baseline T₀ (d)')}</span>
                <input
                  type="number"
                  min={30}
                  value={baseDuration}
                  onChange={(e) => setBaseDuration(Math.max(30, Number(e.target.value) || 30))}
                  dir="ltr"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">{t('شروع تأخیر کارفرما (EC)', 'Employer Delay Start')}</span>
                <input
                  type="number"
                  min={0}
                  value={empStart}
                  onChange={(e) => setEmpStart(Math.max(0, Number(e.target.value) || 0))}
                  dir="ltr"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">{t('پایان تأخیر کارفرما (EC)', 'Employer Delay End')}</span>
                <input
                  type="number"
                  min={empStart}
                  value={empEnd}
                  onChange={(e) => setEmpEnd(Math.max(empStart, Number(e.target.value) || empStart))}
                  dir="ltr"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>

              <label className="space-y-1">
                <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">{t('نرخ روزانه کارگاه (فرضی)', 'Daily Rate (M-units)')}</span>
                <input
                  type="number"
                  min={0}
                  value={dailyProlongRate}
                  onChange={(e) => setDailyProlongRate(Math.max(0, Number(e.target.value) || 0))}
                  dir="ltr"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">{t('شروع تأخیر پیمانکار (NE)', 'Contractor Delay Start')}</span>
                <input
                  type="number"
                  min={0}
                  value={conStart}
                  onChange={(e) => setConStart(Math.max(0, Number(e.target.value) || 0))}
                  dir="ltr"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">{t('پایان تأخیر پیمانکار (NE)', 'Contractor Delay End')}</span>
                <input
                  type="number"
                  min={conStart}
                  value={conEnd}
                  onChange={(e) => setConEnd(Math.max(conStart, Number(e.target.value) || conStart))}
                  dir="ltr"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>

              <label className="space-y-1">
                <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">{t('فورس‌ماژور غیرهم‌پوشان (EN)', 'Sole Force Majeure (EN)')}</span>
                <input
                  type="number"
                  min={0}
                  value={forceMajeureSole}
                  onChange={(e) => setForceMajeureSole(Math.max(0, Number(e.target.value) || 0))}
                  dir="ltr"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">{t('تاخیر کارفرما روی فعالیت غیربحرانی (d)', 'Employer Non-Critical Delay (d)')}</span>
                <input
                  type="number"
                  min={0}
                  value={nonCritDelay}
                  onChange={(e) => setNonCritDelay(Math.max(0, Number(e.target.value) || 0))}
                  dir="ltr"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">{t('شناوری کل آن فعالیت (TF)', 'Task Total Float (TF)')}</span>
                <input
                  type="number"
                  min={0}
                  value={nonCritFloat}
                  onChange={(e) => setNonCritFloat(Math.max(0, Number(e.target.value) || 0))}
                  dir="ltr"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1 sm:col-span-2 lg:col-span-3">
                <span className="font-semibold text-[#4A6170] dark:text-[#94A8B6]">
                  {t('نرخ خسارت تأخیر غیرمجاز روزانه (ماده ۵۰ نشریه ۴۳۱۱ / LD فرضی)', 'Daily Liquidated Damages Rate (Pub. 4311 Clause 50 / Hypothetical M-units)')}
                </span>
                <input
                  type="number"
                  min={0}
                  value={dailyLdRate}
                  onChange={(e) => setDailyLdRate(Math.max(0, Number(e.target.value) || 0))}
                  dir="ltr"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
            </div>

            {/* Live SVG Timeline & Results */}
            <div className="xl:col-span-6 space-y-4">
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-2">
                <div className="text-[11px] font-bold text-[#4A6170] dark:text-[#94A8B6]">
                  {t('نمودار هم‌پوشانی تأخیر کارفرما (آبی)، پیمانکار (قرمز) و هم‌زمانی SCL (طلایی)', 'Forensic Concurrent Overlap Timeline (SCL 2017)')}
                </div>
                <svg viewBox="0 0 368 118" className="w-full h-28" role="img" aria-label="Concurrent Delay Timeline">
                  <line x1="24" y1="92" x2="344" y2="92" stroke="#94A8B6" strokeWidth="1.5" />
                  {/* Employer Bar */}
                  <rect
                    x={toX(delayStats.eS)}
                    y="16"
                    width={Math.max(4, toX(delayStats.eE) - toX(delayStats.eS))}
                    height="18"
                    rx="4"
                    fill="#173B59"
                  />
                  <text x="24" y="12" fontSize="9.5" fill="currentColor" className="text-[#173B59] dark:text-slate-200 font-bold">
                    Employer EC: {delayStats.eS}–{delayStats.eE} ({delayStats.empTotal}d)
                  </text>

                  {/* Contractor Bar */}
                  <rect
                    x={toX(delayStats.cS)}
                    y="44"
                    width={Math.max(4, toX(delayStats.cE) - toX(delayStats.cS))}
                    height="18"
                    rx="4"
                    fill="#E11D48"
                    opacity="0.85"
                  />
                  <text x="24" y="75" fontSize="9.5" fill="currentColor" className="text-rose-700 dark:text-rose-300 font-bold">
                    Contractor NE: {delayStats.cS}–{delayStats.cE} ({delayStats.conTotal}d)
                  </text>

                  {/* Concurrent highlight */}
                  {delayStats.concurrentDays > 0 && (
                    <rect
                      x={toX(delayStats.overlapStart)}
                      y="16"
                      width={Math.max(4, toX(delayStats.overlapEnd) - toX(delayStats.overlapStart))}
                      height="46"
                      rx="3"
                      fill="#007AFF"
                      opacity="0.38"
                      stroke="#007AFF"
                      strokeWidth="1.5"
                    />
                  )}
                  <text x="24" y="108" fontSize="9.5" fill="currentColor" className="text-[#007AFF] font-bold font-mono-tabular">
                    Concurrent Overlap = {delayStats.concurrentDays}d (Time Only / No Prolongation $)
                  </text>
                </svg>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs">
                <div className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] p-3">
                  <div className="text-[10px] text-[#647783] dark:text-[#94A8B6]">{t('کل EOT مجاز', 'Approved EOT')}</div>
                  <div dir="ltr" className="text-lg font-black font-mono-tabular text-emerald-700 dark:text-emerald-300">
                    +{delayStats.netEotDays} d
                  </div>
                </div>
                <div className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] p-3">
                  <div className="text-[10px] text-[#647783] dark:text-[#94A8B6]">{t('هم‌زمانی (بدون پول)', 'Concurrent (Time)')}</div>
                  <div dir="ltr" className="text-lg font-black font-mono-tabular text-[#007AFF]">
                    {delayStats.concurrentDays} d
                  </div>
                </div>
                <div className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] p-3">
                  <div className="text-[10px] text-[#647783] dark:text-[#94A8B6]">{t('تأخیر غیرمجاز پیمانکار', 'Sole Contractor NE')}</div>
                  <div dir="ltr" className="text-lg font-black font-mono-tabular text-rose-700 dark:text-rose-300">
                    {delayStats.soleConDays} d
                  </div>
                </div>
                <div className="rounded-xl bg-[#173B59] dark:bg-[#1E476A] text-white p-3">
                  <div className="text-[10px] text-white/80">{t('تراز مالی (بالاسری − جریمه ۵۰)', 'Net Settlement (Claim − LD)')}</div>
                  <div dir="ltr" className="text-lg font-black font-mono-tabular text-[#64B5FF]">
                    {delayStats.netFinancialSettlement >= 0 ? '+' : ''}
                    {delayStats.netFinancialSettlement.toLocaleString('en-US')} M
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-amber-300/60 dark:border-amber-800/50 bg-amber-50/70 dark:bg-amber-950/20 p-3 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <span>
                  {t(
                    `پایان مجاز تمدیدشده: روز ${delayStats.revisedContractEnd}. مطالبه بالاسری کارفرما (${delayStats.compensableDays} روز): +${delayStats.prolongationAmount.toLocaleString('en-US')} M | خسارت تأخیر غیرمجاز ماده ۵۰ (${delayStats.soleConDays} روز): −${delayStats.liquidatedDamagesCost.toLocaleString('en-US')} M.`,
                    `Revised completion = Day ${delayStats.revisedContractEnd}. Employer Prolongation (${delayStats.compensableDays}d): +${delayStats.prolongationAmount.toLocaleString('en-US')} M | Contractor Clause 50 LD (${delayStats.soleConDays}d): −${delayStats.liquidatedDamagesCost.toLocaleString('en-US')} M.`
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
