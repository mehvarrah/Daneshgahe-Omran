import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Download,
  DollarSign,
  HardHat,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import type { ConstructionModeId } from '../../lib/construction/construction_calculator';
import { solveAci214ConcreteQc } from '../../lib/construction/fac10_engineering_solvers';

export type ConstructionCostRiskSafetyTab =
  | 'cost_cashflow_lcca'
  | 'risk_iso31000_mc'
  | 'quality_iso9001_aci214'
  | 'hse_code12_osha';

interface ConstructionCostRiskSafetyLabProps {
  langMode: LangMode;
  defaultTab?: ConstructionCostRiskSafetyTab;
  onOpenCalculatorMode?: (mode?: ConstructionModeId) => void;
}

interface RiskRow {
  id: string;
  code: string;
  titleFa: string;
  titleEn: string;
  ownerFa: string;
  ownerEn: string;
  likelihood: number; // 1..5
  impact: number; // 1..5
  response: 'mitigate' | 'transfer' | 'avoid' | 'accept';
  residualLikelihood: number;
  residualImpact: number;
  costExposureUnits: number;
}

const INITIAL_RISKS: RiskRow[] = [
  {
    id: 'r1',
    code: 'RSK-01',
    titleFa: 'ریزش موضعی جداره گود و نشست همسایه (مکانیک خاک)',
    titleEn: 'Excavation wall lateral drift & adjacent building settlement',
    ownerFa: 'سرپرست اجرا / ژئوتکنیک',
    ownerEn: 'Site Lead / Geotech Eng.',
    likelihood: 3,
    impact: 5,
    response: 'mitigate',
    residualLikelihood: 1,
    residualImpact: 4,
    costExposureUnits: 140,
  },
  {
    id: 'r2',
    code: 'RSK-02',
    titleFa: 'جهش نرخ میلگرد و سیمان در دوره اجرای اسکلت',
    titleEn: 'Rebar & cement price spike during frame erection',
    ownerFa: 'مدیر تدارکات / دفتر فنی',
    ownerEn: 'Procurement / Cost Lead',
    likelihood: 4,
    impact: 4,
    response: 'transfer',
    residualLikelihood: 2,
    residualImpact: 3,
    costExposureUnits: 110,
  },
  {
    id: 'r3',
    code: 'RSK-03',
    titleFa: 'تأخیر تأیید نقشه چون‌ساخت یا مجوز انشعابات شهری',
    titleEn: 'Municipal utility connection & crane permit delay',
    ownerFa: 'مدیر پروژه',
    ownerEn: 'Project Manager',
    likelihood: 4,
    impact: 3,
    response: 'mitigate',
    residualLikelihood: 2,
    residualImpact: 2,
    costExposureUnits: 75,
  },
  {
    id: 'r4',
    code: 'RSK-04',
    titleFa: 'افت مقاومت بتن کارگاهی در هوای سرد پاییز',
    titleEn: 'Cold-weather concrete strength drop & delayed stripping',
    ownerFa: 'مهندس کنترل کیفیت (QC)',
    ownerEn: 'QA/QC Engineer',
    likelihood: 3,
    impact: 4,
    response: 'mitigate',
    residualLikelihood: 1,
    residualImpact: 3,
    costExposureUnits: 60,
  },
  {
    id: 'r5',
    code: 'RSK-05',
    titleFa: 'تداخل کانال هوا با تیر بتنی در طبقه تأسیسات',
    titleEn: 'MEP duct vs. concrete beam clash on plant floor',
    ownerFa: 'هماهنگ‌کننده BIM / ناظر',
    ownerEn: 'BIM / Design Lead',
    likelihood: 3,
    impact: 3,
    response: 'avoid',
    residualLikelihood: 1,
    residualImpact: 2,
    costExposureUnits: 45,
  },
  {
    id: 'r6',
    code: 'RSK-06',
    titleFa: 'خرابی موقت جرثقیل برجی یا قطع برق کارگاه',
    titleEn: 'Temporary tower crane outage / grid blackout',
    ownerFa: 'مسئول ماشین‌آلات و HSE',
    ownerEn: 'Plant & HSE Officer',
    likelihood: 2,
    impact: 3,
    response: 'accept',
    residualLikelihood: 2,
    residualImpact: 2,
    costExposureUnits: 35,
  },
];

const CODE12_AUDIT_ITEMS = [
  { id: 'c1', chapterFa: 'فصل ۲ و ۳ · مسئولیت عوامل و مجوز کار', chapterEn: 'Ch. 2–3 · Actor Duties & PTW Logs', itemFa: 'تعیین مسئول ایمنی و ثبت مجوزهای کار روزانه گود، ارتفاع و برق', itemEn: 'Designated HSE lead & active daily PTW logs' },
  { id: 'c2', chapterFa: 'فصل ۴ · ایمنی گودبرداری و ترانشه', chapterEn: 'Ch. 4 · Excavation & Trench Shoring', itemFa: 'پایدارسازی ترانشه >1.2m، نردبان خروج (<7.5m) و حفاظ لبه گود', itemEn: 'Shoring/trench box >1.2m, egress ladders & pit guardrails' },
  { id: 'c3', chapterFa: 'فصل ۵ · کار در ارتفاع (>1.8m) و داربست', chapterEn: 'Ch. 5 · Work at Height (>1.8m)', itemFa: 'نرده حفاظ دوپله‌ای، پاخور (Toe-board) و بازرسی تگ داربست', itemEn: 'Dual guardrails, toe-boards & green scaffold inspection tags' },
  { id: 'c4', chapterFa: 'فصل ۶ و ۷ · برق موقت (RCD 30mA) و تاورکرین', chapterEn: 'Ch. 6–7 · Temp Power RCD & Cranes', itemFa: 'کلید محافظ جان ۳۰ میلی‌آمپر روی تمام تابلوها + تست لیمیت‌سوییچ کرین', itemEn: 'Tested 30mA RCD breakers & calibrated crane load limiters' },
  { id: 'c5', chapterFa: 'فصل ۸ تا ۱۱ · حریق، مصالح و محیط زیست', chapterEn: 'Ch. 8–11 · Fire, Storage & Env.', itemFa: 'کپسول‌های شارژشده، تفکیک پسماند و کنترل گردوغبار/حوضچه شست‌وشو', itemEn: 'Serviced fire extinguishers, waste sorting & washout pits' },
];

function deterministicRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function sampleTriangular(u: number, min: number, mode: number, max: number): number {
  const fc = (mode - min) / Math.max(1e-9, max - min);
  if (u < fc) {
    return min + Math.sqrt(u * (max - min) * (mode - min));
  }
  return max - Math.sqrt((1 - u) * (max - min) * (max - mode));
}

function normalPdf(x: number, mean: number, std: number): number {
  const z = (x - mean) / Math.max(0.01, std);
  return Math.exp(-0.5 * z * z) / (Math.max(0.01, std) * Math.sqrt(2 * Math.PI));
}

export const ConstructionCostRiskSafetyLab: React.FC<ConstructionCostRiskSafetyLabProps> = ({
  langMode,
  defaultTab = 'cost_cashflow_lcca',
  onOpenCalculatorMode,
}) => {
  const [activeTab, setActiveTab] = useState<ConstructionCostRiskSafetyTab>(defaultTab);
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  // ---------------- TAB 1: Cash Flow & LCCA / VE ----------------
  const [contractTotal, setContractTotal] = useState<number>(1200);
  const [advancePct, setAdvancePct] = useState<number>(20);
  const [marginPct, setMarginPct] = useState<number>(10);
  const [paymentLagMonths, setPaymentLagMonths] = useState<number>(1);
  const [retentionPct, setRetentionPct] = useState<number>(10);

  // Price vs Qty Variance Inputs
  const [qtyBud, setQtyBud] = useState<number>(500);
  const [rateBud, setRateBud] = useState<number>(1.0);
  const [qtyAct, setQtyAct] = useState<number>(540);
  const [rateAct, setRateAct] = useState<number>(1.1);

  // LCCA Inputs
  const [lccaYears, setLccaYears] = useState<number>(30);
  const [realDiscountPct, setRealDiscountPct] = useState<number>(5);
  const [capexA, setCapexA] = useState<number>(800);
  const [omA, setOmA] = useState<number>(115);
  const [capexB, setCapexB] = useState<number>(1050);
  const [omB, setOmB] = useState<number>(75);

  const cashFlowModel = useMemo(() => {
    const months = 8;
    const totalCost = contractTotal * (1 - marginPct / 100);
    const weights = [0.08, 0.12, 0.16, 0.18, 0.16, 0.14, 0.10, 0.06]; // S-curve distribution sums to 1.0
    const advanceAmt = (contractTotal * advancePct) / 100;
    const rows: {
      m: number;
      costOut: number;
      billed: number;
      cashIn: number;
      cumOut: number;
      cumIn: number;
      netCash: number;
    }[] = [];

    let cumOut = 0;
    let cumIn = advanceAmt;
    const billedByMonth: number[] = [];

    for (let i = 0; i < months; i++) {
      const costOut = totalCost * weights[i];
      const billed = contractTotal * weights[i];
      billedByMonth.push(billed);

      const srcIdx = i - paymentLagMonths;
      let cashIn = 0;
      if (srcIdx >= 0) {
        const netFactor = Math.max(0, 1 - retentionPct / 100 - advancePct / 100);
        cashIn = billedByMonth[srcIdx] * netFactor;
      }
      cumOut += costOut;
      cumIn += cashIn;
      rows.push({
        m: i + 1,
        costOut,
        billed,
        cashIn,
        cumOut,
        cumIn,
        netCash: cumIn - cumOut,
      });
    }

    // Trailing collection months after work finishes
    for (let extra = 1; extra <= paymentLagMonths; extra++) {
      const idx = months - 1 + extra;
      const srcIdx = idx - paymentLagMonths;
      let cashIn = 0;
      if (srcIdx >= 0 && srcIdx < months) {
        const netFactor = Math.max(0, 1 - retentionPct / 100 - advancePct / 100);
        cashIn = billedByMonth[srcIdx] * netFactor;
      }
      cumIn += cashIn;
      rows.push({
        m: idx + 1,
        costOut: 0,
        billed: 0,
        cashIn,
        cumOut,
        cumIn,
        netCash: cumIn - cumOut,
      });
    }

    const peakDeficit = Math.min(0, ...rows.map((r) => r.netCash));
    const maxVal = Math.max(contractTotal, ...rows.map((r) => Math.max(r.cumIn, r.cumOut)));
    const priceVar = qtyAct * (rateBud - rateAct);
    const qtyVar = rateBud * (qtyBud - qtyAct);
    return { rows, peakDeficit, maxVal, advanceAmt, totalCost, priceVar, qtyVar, totalVar: priceVar + qtyVar };
  }, [contractTotal, advancePct, marginPct, paymentLagMonths, retentionPct, qtyBud, rateBud, qtyAct, rateAct]);

  const lccaModel = useMemo(() => {
    const r = Math.max(0.005, realDiscountPct / 100);
    const pvf = (1 - Math.pow(1 + r, -lccaYears)) / r;
    const renewalYr = Math.min(lccaYears, 15);
    const renewalFactor = 1 / Math.pow(1 + r, renewalYr);
    const lccA = capexA + omA * pvf + 120 * renewalFactor;
    const lccB = capexB + omB * pvf + 70 * renewalFactor;
    return { pvf, lccA, lccB, delta: lccB - lccA };
  }, [lccaYears, realDiscountPct, capexA, omA, capexB, omB]);

  // ---------------- TAB 2: ISO 31000 Risk Matrix & Monte Carlo ----------------
  const [risks, setRisks] = useState<RiskRow[]>(INITIAL_RISKS);
  const [mcSpreadPct, setMcSpreadPct] = useState<number>(28);
  const [mcSeed, setMcSeed] = useState<number>(1405);
  const [selectedRiskCell, setSelectedRiskCell] = useState<{ l: number; i: number } | null>(null);

  const monteCarloStats = useMemo(() => {
    const basePackages = [
      { name: 'Earthwork', base: 140, lowMult: 0.92, highMult: 1 + mcSpreadPct / 100 },
      { name: 'Structure', base: 360, lowMult: 0.95, highMult: 1 + (mcSpreadPct * 0.85) / 100 },
      { name: 'MEP', base: 260, lowMult: 0.93, highMult: 1 + (mcSpreadPct * 1.1) / 100 },
      { name: 'Finishes', base: 240, lowMult: 0.94, highMult: 1 + (mcSpreadPct * 0.75) / 100 },
    ];
    const baseTotal = basePackages.reduce((acc, p) => acc + p.base, 0); // 1000
    const rng = deterministicRand(mcSeed);
    const trials = 1000;
    const samples: number[] = [];

    for (let k = 0; k < trials; k++) {
      // Coupled inflation factor modeling mild correlation across packages
      const macroFactor = (rng() - 0.5) * 0.14;
      let sum = 0;
      for (const pkg of basePackages) {
        const u = Math.min(0.999, Math.max(0.001, rng() + macroFactor));
        sum += sampleTriangular(u, pkg.base * pkg.lowMult, pkg.base, pkg.base * pkg.highMult);
      }
      samples.push(sum);
    }
    samples.sort((a, b) => a - b);
    const p50 = samples[Math.floor(trials * 0.5)];
    const p80 = samples[Math.floor(trials * 0.8)];
    const p90 = samples[Math.floor(trials * 0.9)];
    const minV = samples[0];
    const maxV = samples[trials - 1];

    // 12 histogram bins
    const binCount = 12;
    const step = Math.max(1, (maxV - minV) / binCount);
    const bins = Array.from({ length: binCount }, (_, b) => {
      const lo = minV + b * step;
      const hi = lo + step;
      const count = samples.filter((v) => (b === binCount - 1 ? v >= lo && v <= hi : v >= lo && v < hi)).length;
      return { lo, hi, count };
    });
    const maxBin = Math.max(1, ...bins.map((b) => b.count));

    return { baseTotal, p50, p80, p90, minV, maxV, bins, maxBin, samples };
  }, [mcSpreadPct, mcSeed]);

  const riskPortfolio = useMemo(() => {
    const preEmv = risks.reduce((acc, r) => acc + (r.likelihood / 5) * r.costExposureUnits, 0);
    const resEmv = risks.reduce((acc, r) => acc + (r.residualLikelihood / 5) * r.costExposureUnits, 0);
    return { preEmv, resEmv };
  }, [risks]);

  const exportRiskCsv = () => {
    const headers = ['Code', 'Risk', 'Owner', 'Pre_L', 'Pre_I', 'Pre_Score', 'Response', 'Res_L', 'Res_I', 'Res_Score', 'Exposure_Units'];
    const lines = risks.map((r) =>
      [
        r.code,
        `"${r.titleEn.replace(/"/g, '""')}"`,
        `"${r.ownerEn}"`,
        r.likelihood,
        r.impact,
        r.likelihood * r.impact,
        r.response,
        r.residualLikelihood,
        r.residualImpact,
        r.residualLikelihood * r.residualImpact,
        r.costExposureUnits,
      ].join(',')
    );
    const bom = '\uFEFF';
    const blob = new Blob([bom + [headers.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fac10_risk_register_montecarlo.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // ---------------- TAB 3: ISO 9001, ACI 318 / ACI 214 Concrete QC & PAF ----------------
  const [fcDesign, setFcDesign] = useState<number>(30);
  const [cylRaw, setCylRaw] = useState<string>(
    '33.5, 36.2, 34.8, 38.0, 35.1, 32.9, 37.4, 34.0, 36.8, 35.5, 33.8, 37.1, 35.9, 34.6, 36.4'
  );
  const [preventionSpend, setPreventionSpend] = useState<number>(25);

  const qcStats = useMemo(() => {
    const vals = cylRaw
      .split(/[,;\s]+/)
      .map((s) => Number(s.trim()))
      .filter((v) => Number.isFinite(v) && v > 5 && v < 120);

    const aci = solveAci214ConcreteQc(vals, fcDesign);
    const margin = aci.mean - aci.fcrRequired;
    const indivPass = aci.belowMinCount === 0;
    const plantPass = aci.n >= 3 && aci.overallPass;

    // PAF model (educational simulation)
    const failureCost = Math.max(10, Math.round(280 * Math.exp(-0.048 * preventionSpend)));
    const appraisalCost = 18;
    const totalQualityCost = preventionSpend + appraisalCost + failureCost;

    return {
      vals,
      n: aci.n,
      mean: aci.mean,
      std: aci.sd,
      stdAdjusted: aci.sdAdjusted,
      sampleSizeFactor: aci.sampleSizeFactor,
      usesFixedTableMargin: aci.usesFixedTableMargin,
      cov: aci.covPct,
      fcr: aci.fcrRequired,
      margin,
      minIndiv: aci.minSpecimenObserved,
      indivFloor: aci.minSpecimenAllowed,
      indivPass,
      minThreeConsecAvg: aci.minThreeConsecAvg,
      failedThreeConsecCount: aci.failedThreeConsecCount,
      aci214Rating: aci.aci214Rating,
      plantPass,
      failureCost,
      appraisalCost,
      totalQualityCost,
    };
  }, [cylRaw, fcDesign, preventionSpend]);

  // ---------------- TAB 4: Code 12 (Rev. 5) & OSHA TRIR / LTIFR ----------------
  const [workedHours, setWorkedHours] = useState<number>(384000);
  const [recordables, setRecordables] = useState<number>(4);
  const [lostTimeCases, setLostTimeCases] = useState<number>(1);
  const [nearMisses, setNearMisses] = useState<number>(38);
  const [checkedCode12, setCheckedCode12] = useState<Record<string, boolean>>({
    c1: true,
    c2: true,
    c3: false,
    c4: true,
    c5: false,
  });

  const hseMetrics = useMemo(() => {
    const hrs = Math.max(1000, workedHours);
    const trir = (recordables * 200000) / hrs;
    const ltifr = (lostTimeCases * 1000000) / hrs;
    const nearRatio = recordables > 0 ? nearMisses / recordables : nearMisses;
    const auditedCount = CODE12_AUDIT_ITEMS.filter((i) => checkedCode12[i.id]).length;
    return { trir, ltifr, nearRatio, auditedCount };
  }, [workedHours, recordables, lostTimeCases, nearMisses, checkedCode12]);

  const tabItems: { id: ConstructionCostRiskSafetyTab; labelFa: string; labelEn: string; icon: React.ReactNode }[] = [
    { id: 'cost_cashflow_lcca', labelFa: 'جریان نقدی، LCCA و ارزش', labelEn: 'Cash Flow & LCCA / VE', icon: <DollarSign className="w-3.5 h-3.5" /> },
    { id: 'risk_iso31000_mc', labelFa: 'ریسک ISO 31000 و مونت‌کارلو', labelEn: 'ISO 31000 & Monte Carlo', icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'quality_iso9001_aci214', labelFa: 'کیفیت ITP و ACI 214 بتن', labelEn: 'ISO 9001 ITP & ACI 214 QC', icon: <ClipboardCheck className="w-3.5 h-3.5" /> },
    { id: 'hse_code12_osha', labelFa: 'ایمنی مبحث ۱۲ و OSHA TRIR', labelEn: 'Code 12 HSE & OSHA', icon: <HardHat className="w-3.5 h-3.5" /> },
  ];

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="rounded-2xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-5 space-y-5 shadow-sm"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#647783]/15 dark:border-[#243B4E]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
            <span>{t('فاز ۱۲ · گرایش‌های J و K', 'Phase 12 · Tracks J & K')}</span>
            <span aria-hidden="true">·</span>
            <span>{t('داده‌های شبیه‌ساز: فرضی و آموزشی', 'Simulation Inputs: Hypothetical / Educational')}</span>
          </div>
          <h3 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#007AFF]" />
            <span>{t('آزمایشگاه هزینه، جریان نقدی، ریسک ISO 31000، کیفیت و HSE کارگاه', 'Cost, Cash Flow, ISO 31000 Risk, QA/QC & Site HSE Lab')}</span>
          </h3>
        </div>
        {onOpenCalculatorMode && (
          <button
 type="button"
 onClick={() => onOpenCalculatorMode(activeTab === 'cost_cashflow_lcca' ? 'earned_value' : 'safety_qc')}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#173B59]/25 dark:border-[#64B5FF]/35 text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:bg-[#F2F5F7] dark:hover:bg-[#0B1722] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
 >
            <Calculator className="w-3.5 h-3.5" />
            <span>{t('آزمایشگاه ساخت (EVM / QC / HSE)', 'Construction Lab (EVM / QC)')}</span>
          </button>
        )}
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#F2F5F7] dark:bg-[#0B1722] border border-[#647783]/15 dark:border-[#243B4E]">
        {tabItems.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
 isActive
 ? 'bg-[#173B59] dark:bg-[#1F4E75] text-white dark:text-white shadow-sm'
 : 'text-[#647783] dark:text-[#94A8B6] hover:text-[#173B59] dark:hover:text-white'
 }`}
 >
              {tab.icon}
              <span>{t(tab.labelFa, tab.labelEn)}</span>
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: CASH FLOW & LCCA ==================== */}
      {activeTab === 'cost_cashflow_lcca' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left stage: Sawtooth Cash Flow Chart */}
            <div className="lg:col-span-7 space-y-3">
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                    {t('منحنی جریان نقدی تجمعی و سقف سرمایه در گردش (داده آموزشی)', 'Cumulative Cash-In vs. Cash-Out & Working-Capital Gap')}
                  </h4>
                  <span className="text-xs font-mono tabular-nums font-bold text-rose-700 dark:text-rose-300">
                    {t('بیشینه کسری نقدینگی:', 'Peak Overdraft:')} {cashFlowModel.peakDeficit.toFixed(1)}
                  </span>
                </div>

                <div className="overflow-x-auto" dir="ltr">
                  <svg viewBox="0 0 640 240" className="w-full min-w-[480px] h-56">
                    <line x1="48" y1="20" x2="48" y2="195" stroke="#94A3B8" strokeWidth="1" />
                    <line x1="48" y1="195" x2="615" y2="195" stroke="#94A3B8" strokeWidth="1" />
                    {[0.25, 0.5, 0.75, 1.0].map((frac, idx) => {
                      const y = 195 - frac * 165;
                      return (
                        <g key={idx}>
                          <line x1="48" y1={y} x2="615" y2={y} stroke="#CBD5E1" strokeOpacity="0.35" strokeDasharray="3 3" />
                          <text x="42" y={y + 4} textAnchor="end" fontSize="10" fill="#64748B">
                            {Math.round(frac * cashFlowModel.maxVal)}
                          </text>
                        </g>
                      );
                    })}
                    {/* Polyline Cash-Out (Slate/Red) & Cash-In (Teal/Gold) */}
                    {(() => {
                      const n = cashFlowModel.rows.length;
                      const dx = 545 / Math.max(1, n);
                      const outPts = ['48,195'];
                      const inPts = [`48,${195 - (cashFlowModel.advanceAmt / cashFlowModel.maxVal) * 165}`];
                      cashFlowModel.rows.forEach((r, idx) => {
                        const x = 48 + (idx + 1) * dx;
                        const yOut = 195 - (r.cumOut / cashFlowModel.maxVal) * 165;
                        const yIn = 195 - (r.cumIn / cashFlowModel.maxVal) * 165;
                        outPts.push(`${x.toFixed(1)},${yOut.toFixed(1)}`);
                        inPts.push(`${x.toFixed(1)},${yIn.toFixed(1)}`);
                      });
                      return (
                        <>
                          <polyline fill="none" stroke="#E11D48" strokeWidth="2.5" points={outPts.join(' ')} />
                          <polyline fill="none" stroke="#0284C7" strokeWidth="2.5" points={inPts.join(' ')} />
                          {cashFlowModel.rows.map((r, idx) => {
                            const x = 48 + (idx + 1) * dx;
                            const yOut = 195 - (r.cumOut / cashFlowModel.maxVal) * 165;
                            const yIn = 195 - (r.cumIn / cashFlowModel.maxVal) * 165;
                            return (
                              <g key={r.m}>
                                <circle cx={x} cy={yOut} r="3" fill="#E11D48" />
                                <circle cx={x} cy={yIn} r="3" fill="#0284C7" />
                                <text x={x} y="213" textAnchor="middle" fontSize="10" fill="#64748B">
                                  M{r.m}
                                </text>
                              </g>
                            );
                          })}
                        </>
                      );
                    })()}
                    <rect x="70" y="10" width="12" height="3" fill="#0284C7" />
                    <text x="87" y="14" fontSize="10" fill="#0284C7" fontWeight="bold">
                      Σ Cash-In (Receipts)
                    </text>
                    <rect x="220" y="10" width="12" height="3" fill="#E11D48" />
                    <text x="237" y="14" fontSize="10" fill="#E11D48" fontWeight="bold">
                      Σ Cash-Out (Costs)
                    </text>
                  </svg>
                </div>

                {/* Summary strip */}
                <div className="grid grid-cols-3 gap-2 text-xs pt-2 border-t border-[#647783]/15 dark:border-[#243B4E]">
                  <div>
                    <div className="text-[#647783] dark:text-[#94A8B6]">{t('پیش‌پرداخت (ماه ۰)', 'Advance (M0)')}</div>
                    <div className="font-mono tabular-nums font-bold text-[#173B59] dark:text-white">{cashFlowModel.advanceAmt.toFixed(0)}</div>
                  </div>
                  <div>
                    <div className="text-[#647783] dark:text-[#94A8B6]">{t('کل هزینه ساخت', 'Total Cost Out')}</div>
                    <div className="font-mono tabular-nums font-bold text-[#173B59] dark:text-white">{cashFlowModel.totalCost.toFixed(0)}</div>
                  </div>
                  <div>
                    <div className="text-[#647783] dark:text-[#94A8B6]">{t('تفکیک انحراف بتن', 'Price / Qty Split')}</div>
                    <div className="font-mono tabular-nums font-bold text-amber-700 dark:text-amber-300">
                      {cashFlowModel.priceVar.toFixed(0)} / {cashFlowModel.qtyVar.toFixed(0)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right controls */}
            <div className="lg:col-span-5 space-y-3 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4">
              <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                {t('پارامترهای جریان نقدی و تفکیک انحراف', 'Cash-Flow Parameters & Variance Split')}
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="text-[#647783] dark:text-[#94A8B6]">{t('مبلغ پیمان:', 'Contract:')}{' '}
                    <strong className="font-mono tabular-nums text-[#173B59] dark:text-white">{contractTotal}</strong>
                  </span>
                  <input type="range" min={600} max={3000} step={100} value={contractTotal} onChange={(e) => setContractTotal(Number(e.target.value))} className="w-full" />
                </label>
                <label className="space-y-1">
                  <span className="text-[#647783] dark:text-[#94A8B6]">{t('پیش‌پرداخت:', 'Advance:')}{' '}
                    <strong className="font-mono tabular-nums text-[#173B59] dark:text-white">{advancePct}%</strong>
                  </span>
                  <input type="range" min={0} max={30} step={5} value={advancePct} onChange={(e) => setAdvancePct(Number(e.target.value))} className="w-full" />
                </label>
                <label className="space-y-1">
                  <span className="text-[#647783] dark:text-[#94A8B6]">{t('تأخیر وصول کارفرما:', 'Pay Lag:')}{' '}
                    <strong className="font-mono tabular-nums text-[#173B59] dark:text-white">{paymentLagMonths} mo</strong>
                  </span>
                  <input type="range" min={0} max={3} step={1} value={paymentLagMonths} onChange={(e) => setPaymentLagMonths(Number(e.target.value))} className="w-full" />
                </label>
                <label className="space-y-1">
                  <span className="text-[#647783] dark:text-[#94A8B6]">{t('سپرده حسن انجام کار (%):', 'Retention (%):')}{' '}
                    <strong className="font-mono tabular-nums text-[#173B59] dark:text-white">{retentionPct}%</strong>
                  </span>
                  <input type="range" min={0} max={15} step={1} value={retentionPct} onChange={(e) => setRetentionPct(Number(e.target.value))} className="w-full" />
                </label>
                <label className="space-y-1 sm:col-span-2">
                  <span className="text-[#647783] dark:text-[#94A8B6]">{t('حاشیه سود ناخالص پیمانکار (%):', 'Contractor Gross Margin (%):')}{' '}
                    <strong className="font-mono tabular-nums text-[#173B59] dark:text-white">{marginPct}%</strong>
                  </span>
                  <input type="range" min={5} max={20} step={1} value={marginPct} onChange={(e) => setMarginPct(Number(e.target.value))} className="w-full" />
                </label>
              </div>

              <div className="pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] space-y-2">
                <div className="text-xs font-semibold text-[#173B59] dark:text-white">
                  {t('تفکیک انحراف نرخ در برابر مصرف (AACE)', 'Price vs. Usage Variance Decomposer')}
                </div>
                <div className="grid grid-cols-4 gap-2 text-xs">
                  <label className="space-y-0.5">
                    <span className="text-[11px] text-[#647783]">Q_bud</span>
                    <input type="number" value={qtyBud} onChange={(e) => setQtyBud(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono tabular-nums" />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[11px] text-[#647783]">P_bud</span>
                    <input type="number" step="0.1" value={rateBud} onChange={(e) => setRateBud(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono tabular-nums" />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[11px] text-[#647783]">Q_act</span>
                    <input type="number" value={qtyAct} onChange={(e) => setQtyAct(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono tabular-nums" />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[11px] text-[#647783]">P_act</span>
                    <input type="number" step="0.1" value={rateAct} onChange={(e) => setRateAct(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono tabular-nums" />
                  </label>
                </div>
                <div className="flex flex-wrap gap-3 text-xs font-mono tabular-nums pt-1">
                  <span>ΔPrice: <strong>{cashFlowModel.priceVar.toFixed(1)}</strong></span>
                  <span>ΔQty: <strong>{cashFlowModel.qtyVar.toFixed(1)}</strong></span>
                  <span>CV: <strong className={cashFlowModel.totalVar < 0 ? 'text-rose-600' : 'text-emerald-600'}>{cashFlowModel.totalVar.toFixed(1)}</strong></span>
                </div>
              </div>
            </div>
          </div>

          {/* LCCA & VE Comparator Row */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                {t('مقایسه‌گر هزینه چرخه عمر (LCCA / ISO 15686-5) و مهندسی ارزش', 'Life-Cycle Costing (ISO 15686-5 / NRM 3) vs. Value Engineering Comparator')}
              </h4>
              <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                <span>{t('افق:', 'Horizon:')} {lccaYears} yr</span>
                <span>{t('نرخ تنزیل واقعی:', 'Real r:')} {realDiscountPct}%</span>
                <span>PVF: {lccaModel.pvf.toFixed(2)}</span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-6 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-[#647783]">N (Years): {lccaYears}</span>
                <input type="range" min={10} max={50} step={5} value={lccaYears} onChange={(e) => setLccaYears(Number(e.target.value))} className="w-full" />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">Discount r (%): {realDiscountPct}%</span>
                <input type="range" min={2} max={10} step={1} value={realDiscountPct} onChange={(e) => setRealDiscountPct(Number(e.target.value))} className="w-full" />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">CAPEX A</span>
                <input type="number" value={capexA} onChange={(e) => setCapexA(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono tabular-nums" />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">O&M A/yr</span>
                <input type="number" value={omA} onChange={(e) => setOmA(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono tabular-nums" />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">CAPEX B (VE)</span>
                <input type="number" value={capexB} onChange={(e) => setCapexB(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono tabular-nums" />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">O&M B/yr</span>
                <input type="number" value={omB} onChange={(e) => setOmB(Number(e.target.value) || 0)} className="w-full px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono tabular-nums" />
              </label>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] text-xs">
              <div className="flex flex-wrap gap-4 font-mono tabular-nums">
                <span>LCC_A: <strong>{lccaModel.lccA.toFixed(1)}</strong></span>
                <span>LCC_B (VE): <strong>{lccaModel.lccB.toFixed(1)}</strong></span>
              </div>
              <div className="inline-flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>
                  {lccaModel.delta < 0
                    ? t(`گزینه مهندسی ارزش (B) به میزان ${Math.abs(lccaModel.delta).toFixed(1)} واحد در چرخه عمر به‌صرفه‌تر است.`, `VE Option B saves ${Math.abs(lccaModel.delta).toFixed(1)} PV units over lifecycle.`)
                    : t(`گزینه پایه (A) به میزان ${lccaModel.delta.toFixed(1)} واحد به‌صرفه‌تر است.`, `Baseline Option A holds a ${lccaModel.delta.toFixed(1)} PV unit edge.`)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: ISO 31000 & MONTE CARLO ==================== */}
      {activeTab === 'risk_iso31000_mc' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* 5x5 Heatmap Matrix */}
            <div className="lg:col-span-5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                  {t('ماتریس احتمال–پیامد ۵×۵ (ISO 31000)', '5×5 Likelihood–Impact Risk Heatmap')}
                </h4>
                {selectedRiskCell && (
                  <button
 type="button"
 onClick={() => setSelectedRiskCell(null)}
 className="text-xs text-[#0284C7] underline cursor-pointer"
 >
                    {t('پاک‌کردن فیلتر', 'Clear')}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-6 gap-1 text-[11px] font-mono tabular-nums text-center">
                <div className="font-bold text-[#647783] self-center">L \ I</div>
                {[1, 2, 3, 4, 5].map((imp) => (
                  <div key={imp} className="font-bold text-[#647783] py-1">I={imp}</div>
                ))}
                {[5, 4, 3, 2, 1].map((lik) => (
                  <React.Fragment key={lik}>
                    <div className="font-bold text-[#647783] self-center">L={lik}</div>
                    {[1, 2, 3, 4, 5].map((imp) => {
                      const score = lik * imp;
                      const count = risks.filter((r) => r.likelihood === lik && r.impact === imp).length;
                      const cellBg =
                        score >= 15
                          ? 'bg-rose-600/20 text-rose-800 dark:text-rose-200 border-rose-500/40'
                          : score >= 8
                          ? 'bg-amber-500/20 text-amber-800 dark:text-amber-200 border-amber-500/40'
                          : 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border-emerald-500/30';
                      const isSel = selectedRiskCell?.l === lik && selectedRiskCell?.i === imp;
                      return (
                        <button
 key={`${lik}-${imp}`}
 type="button"
 onClick={() => setSelectedRiskCell(isSel ? null : { l: lik, i: imp })}
 className={`h-10 rounded border text-xs font-bold flex flex-col items-center justify-center cursor-pointer transition-transform ${cellBg} ${
 isSel ? 'ring-2 ring-[#173B59] dark:ring-[#007AFF]' : ''
 }`}
 >
                          <span>{score}</span>
                          {count > 0 && <span className="text-[10px]">({count})</span>}
                        </button>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
              <div className="flex flex-wrap justify-between gap-2 text-xs pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] font-mono tabular-nums">
                <span>Pre-Mitigation EMV: <strong>{riskPortfolio.preEmv.toFixed(1)}</strong></span>
                <span>Residual EMV: <strong className="text-emerald-700 dark:text-emerald-300">{riskPortfolio.resEmv.toFixed(1)}</strong></span>
              </div>
            </div>

            {/* Right: 1,000-Trial Monte Carlo Simulator */}
            <div className="lg:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                  <BarChart3 className="w-4 h-4 text-[#007AFF]" />
                  <span>{t('شبیه‌ساز ۱٬۰۰۰تکراری مونت‌کارلو هزینه (آموزشی)', '1,000-Trial Cost Monte Carlo Histogram')}</span>
                </h4>
                <button
 type="button"
 onClick={() => setMcSeed((s) => s + 17)}
 className="px-2.5 py-1 rounded bg-[#173B59] dark:bg-[#1F4E75] text-white dark:text-white text-xs font-semibold cursor-pointer"
 >
                  {t('اجرای مجدد مونت‌کارلو', 'Re-Sample 1,000x')}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="flex-1 min-w-[200px] space-y-1">
                  <span className="text-[#647783] dark:text-[#94A8B6]">
                    {t('دامنه عدم قطعیت رو به بالا:', 'Upside Cost Uncertainty Spread:')}{' '}
                    <strong className="font-mono tabular-nums text-[#173B59] dark:text-white">+{mcSpreadPct}%</strong>
                  </span>
                  <input type="range" min={10} max={50} step={2} value={mcSpreadPct} onChange={(e) => setMcSpreadPct(Number(e.target.value))} className="w-full" />
                </label>
                <div className="flex gap-3 font-mono tabular-nums">
                  <span>Base: <strong>{monteCarloStats.baseTotal}</strong></span>
                  <span>P50: <strong>{monteCarloStats.p50.toFixed(0)}</strong></span>
                  <span className="text-amber-700 dark:text-amber-300">P80: <strong>{monteCarloStats.p80.toFixed(0)}</strong></span>
                  <span className="text-rose-700 dark:text-rose-300">P90: <strong>{monteCarloStats.p90.toFixed(0)}</strong></span>
                </div>
              </div>

              <div className="overflow-x-auto" dir="ltr">
                <svg viewBox="0 0 600 185" className="w-full min-w-[420px] h-44">
                  <line x1="40" y1="150" x2="575" y2="150" stroke="#94A3B8" strokeWidth="1" />
                  {monteCarloStats.bins.map((b, idx) => {
                    const barW = 515 / monteCarloStats.bins.length - 4;
                    const x = 45 + idx * (515 / monteCarloStats.bins.length);
                    const h = (b.count / monteCarloStats.maxBin) * 120;
                    const y = 150 - h;
                    const mid = (b.lo + b.hi) / 2;
                    const fill = mid > monteCarloStats.p80 ? '#E11D48' : mid > monteCarloStats.p50 ? '#007AFF' : '#0284C7';
                    return (
                      <g key={idx}>
                        <rect x={x} y={y} width={barW} height={h} rx="2" fill={fill} fillOpacity="0.82" />
                        <text x={x + barW / 2} y="166" textAnchor="middle" fontSize="9" fill="#64748B">
                          {Math.round(b.lo)}
                        </text>
                      </g>
                    );
                  })}
                  <text x="45" y="16" fontSize="10" fill="#64748B">
                    Contingency Buffer (P80 - Base) = +{(monteCarloStats.p80 - monteCarloStats.baseTotal).toFixed(0)} units
                  </text>
                </svg>
              </div>
            </div>
          </div>

          {/* Interactive Risk Register Table */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                {t('دفتر ثبت ریسک قابل ویرایش کارگاه', 'Interactive Project Risk Register')}
              </h4>
              <button
 type="button"
 onClick={exportRiskCsv}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#647783]/30 text-xs font-semibold text-[#173B59] dark:text-white hover:bg-white dark:hover:bg-[#122333] cursor-pointer"
 >
                <Download className="w-3.5 h-3.5" />
                <span>{t('خروجی CSV', 'Export CSV')}</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start border-collapse">
                <thead>
                  <tr className="border-b border-[#647783]/20 text-[#647783] dark:text-[#94A8B6]">
                    <th className="py-2 px-2 text-start">{t('کد', 'Code')}</th>
                    <th className="py-2 px-2 text-start">{t('شرح ریسک', 'Risk Description')}</th>
                    <th className="py-2 px-2 text-start">{t('مالک', 'Owner')}</th>
                    <th className="py-2 px-2 text-center">L (1-5)</th>
                    <th className="py-2 px-2 text-center">I (1-5)</th>
                    <th className="py-2 px-2 text-center">{t('نمره', 'Score')}</th>
                    <th className="py-2 px-2 text-start">{t('استراتژی', 'Response')}</th>
                    <th className="py-2 px-2 text-center">{t('باقیمانده', 'Residual')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#647783]/15 dark:divide-[#243B4E]">
                  {risks
                    .filter((r) => !selectedRiskCell || (r.likelihood === selectedRiskCell.l && r.impact === selectedRiskCell.i))
                    .map((r) => {
                      const pre = r.likelihood * r.impact;
                      const res = r.residualLikelihood * r.residualImpact;
                      return (
                        <tr key={r.id}>
                          <td className="py-2 px-2 font-mono tabular-nums font-bold">{r.code}</td>
                          <td className="py-2 px-2">{t(r.titleFa, r.titleEn)}</td>
                          <td className="py-2 px-2 text-[#647783] dark:text-[#94A8B6]">{t(r.ownerFa, r.ownerEn)}</td>
                          <td className="py-2 px-2 text-center">
                            <input
                              type="number"
                              min={1}
                              max={5}
                              value={r.likelihood}
                              onChange={(e) => {
                                const val = Math.min(5, Math.max(1, Number(e.target.value) || 1));
                                setRisks((prev) => prev.map((x) => (x.id === r.id ? { ...x, likelihood: val } : x)));
                              }}
                              className="w-12 px-1 py-0.5 text-center rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono tabular-nums"
                            />
                          </td>
                          <td className="py-2 px-2 text-center">
                            <input
                              type="number"
                              min={1}
                              max={5}
                              value={r.impact}
                              onChange={(e) => {
                                const val = Math.min(5, Math.max(1, Number(e.target.value) || 1));
                                setRisks((prev) => prev.map((x) => (x.id === r.id ? { ...x, impact: val } : x)));
                              }}
                              className="w-12 px-1 py-0.5 text-center rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono tabular-nums"
                            />
                          </td>
                          <td className="py-2 px-2 text-center font-mono tabular-nums font-bold">
                            <span className={pre >= 15 ? 'text-rose-600' : pre >= 8 ? 'text-amber-600' : 'text-emerald-600'}>
                              {pre}
                            </span>
                          </td>
                          <td className="py-2 px-2">
                            <select
                              value={r.response}
                              onChange={(e) => {
                                const resp = e.target.value as RiskRow['response'];
                                setRisks((prev) => prev.map((x) => (x.id === r.id ? { ...x, response: resp } : x)));
                              }}
                              className="px-2 py-0.5 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-xs"
                            >
                              <option value="mitigate">Mitigate</option>
                              <option value="transfer">Transfer</option>
                              <option value="avoid">Avoid</option>
                              <option value="accept">Accept</option>
                            </select>
                          </td>
                          <td className="py-2 px-2 text-center font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-300">
                            {res}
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

      {/* ==================== TAB 3: QUALITY ISO 9001 & ACI 214 ==================== */}
      {activeTab === 'quality_iso9001_aci214' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                  {t('منحنی توزیع نرمال نمونه‌های بتن و مرز f′cr (ACI 214 / 318)', 'ACI 214 Concrete Normal Curve & f′cr Threshold')}
                </h4>
                <span className="inline-flex items-center gap-1 text-xs font-bold">
                  {qcStats.plantPass ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700 dark:text-emerald-300">{t('قابل قبول (PASS)', 'PASS')}</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      <span className="text-rose-700 dark:text-rose-300">{t('رد آماری / نیازمند اصلاح (FAIL)', 'FAIL')}</span>
                    </>
                  )}
                </span>
              </div>

              <div className="overflow-x-auto" dir="ltr">
                <svg viewBox="0 0 600 205" className="w-full min-w-[440px] h-48">
                  <line x1="35" y1="165" x2="575" y2="165" stroke="#94A3B8" strokeWidth="1" />
                  {(() => {
                    const minX = Math.max(10, fcDesign - 12);
                    const maxX = Math.max(fcDesign + 22, qcStats.mean + 14);
                    const mapX = (val: number) => 45 + ((val - minX) / (maxX - minX)) * 520;
                    const stdPlot = Math.max(1.2, qcStats.std);
                    const peakPdf = normalPdf(qcStats.mean, qcStats.mean, stdPlot);
                    const pts: string[] = [];
                    for (let i = 0; i <= 80; i++) {
                      const xv = minX + (i / 80) * (maxX - minX);
                      const yv = normalPdf(xv, qcStats.mean, stdPlot);
                      const py = 165 - (yv / peakPdf) * 125;
                      pts.push(`${mapX(xv).toFixed(1)},${py.toFixed(1)}`);
                    }
                    const xFc = mapX(fcDesign);
                    const xFcr = mapX(qcStats.fcr);
                    const xMean = mapX(qcStats.mean);
                    return (
                      <>
                        <polyline fill="none" stroke="#0284C7" strokeWidth="2.5" points={pts.join(' ')} />
                        <line x1={xFc} y1="25" x2={xFc} y2="165" stroke="#E11D48" strokeWidth="2" strokeDasharray="4 3" />
                        <text x={xFc - 4} y="20" textAnchor="end" fontSize="10" fill="#E11D48" fontWeight="bold">
                          f&apos;c={fcDesign}
                        </text>
                        <line x1={xFcr} y1="25" x2={xFcr} y2="165" stroke="#007AFF" strokeWidth="2" strokeDasharray="4 3" />
                        <text x={xFcr + 4} y="32" fontSize="10" fill="#007AFF" fontWeight="bold">
                          f&apos;cr={qcStats.fcr.toFixed(1)}
                        </text>
                        <line x1={xMean} y1="40" x2={xMean} y2="165" stroke="#059669" strokeWidth="2" />
                        <text x={xMean + 4} y="48" fontSize="10" fill="#059669" fontWeight="bold">
                          Mean={qcStats.mean.toFixed(1)}
                        </text>
                      </>
                    );
                  })()}
                </svg>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] font-mono tabular-nums">
                <div>
                  <div className="text-[#647783]">Mean (n={qcStats.n})</div>
                  <div className="font-bold">{qcStats.mean.toFixed(2)} MPa</div>
                </div>
                <div>
                  <div className="text-[#647783]">
                    {qcStats.usesFixedTableMargin
                      ? 's / n<15 Table'
                      : `s×${qcStats.sampleSizeFactor.toFixed(2)} / COV`}
                  </div>
                  <div className="font-bold">
                    {qcStats.std.toFixed(2)} ({qcStats.stdAdjusted.toFixed(2)}) / {qcStats.cov.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-[#647783]">
                    ACI 318 f&apos;cr ({fcDesign > 35 ? '>35' : '≤35'})
                  </div>
                  <div className="font-bold text-amber-700 dark:text-amber-300">{qcStats.fcr.toFixed(2)} MPa</div>
                </div>
                <div>
                  <div className="text-[#647783]">Min / 3-Avg</div>
                  <div className={`font-bold ${qcStats.indivPass && qcStats.failedThreeConsecCount === 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {qcStats.minIndiv.toFixed(1)} / {qcStats.minThreeConsecAvg !== null ? qcStats.minThreeConsecAvg.toFixed(1) : '—'}
                  </div>
                </div>
              </div>
              {qcStats.usesFixedTableMargin && (
                <div className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-300/60 dark:border-amber-800/50 rounded-lg px-2.5 py-1.5">
                  {t(
                    'تعداد نمونه‌ها کمتر از ۱۵ سری است (n < 15): مطابق جدول ۵-۳-۲-۲ ACI 318 حاشیه ثابت استاندارد به جای انحراف معیار کارگاهی اعمال شد.',
                    'Fewer than 15 test records (n < 15): per ACI 318 Table 5.3.2.2, fixed overdesign margin governs instead of sample std dev.'
                  )}
                </div>
              )}
              {qcStats.failedThreeConsecCount > 0 && (
                <div className="text-[11px] font-semibold text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 border border-rose-300/60 dark:border-rose-800/50 rounded-lg px-2.5 py-1.5">
                  {t(
                    `رد معیار میانگین ۳ آزمون متوالی (ACI 318 §26.12.3.1): ${qcStats.failedThreeConsecCount} پنجره زیر f'c=${fcDesign} MPa افتاد!`,
                    `Failed 3-consecutive running average check (ACI 318 §26.12.3.1): ${qcStats.failedThreeConsecCount} window(s) below f'c=${fcDesign} MPa!`
                  )}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 space-y-3">
              <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                {t('ورود نتایج آزمایش استوانه‌ای و پیش‌فرض کارخانه', 'Cylinder Test Series & Plant Presets')}
              </h4>
              <div className="flex flex-wrap gap-1.5 text-xs">
                <button
 type="button"
 onClick={() => setCylRaw('34.5, 36.0, 35.2, 37.1, 35.8, 34.9, 36.5, 35.4, 34.8, 36.2, 35.7, 35.1, 36.3, 34.9, 35.6')}
 className="px-2.5 py-1 rounded bg-white dark:bg-[#122333] border border-[#647783]/25 cursor-pointer"
 >
                  {t('بچینگ کنترل‌شده (n=15)', 'Tight Plant (n=15)')}
                </button>
                <button
 type="button"
 onClick={() => setCylRaw('31.0, 38.5, 29.2, 41.0, 34.5, 27.8, 39.2, 33.4, 42.1, 30.5, 28.9, 29.4, 29.8, 36.0, 35.2')}
 className="px-2.5 py-1 rounded bg-white dark:bg-[#122333] border border-[#647783]/25 cursor-pointer"
 >
                  {t('بچینگ پرنوسان (Erratic)', 'Erratic Plant')}
                </button>
              </div>
              <label className="block text-xs space-y-1">
                <span className="text-[#647783] dark:text-[#94A8B6]">
                  f&apos;c Design (MPa): {fcDesign} MPa ({fcDesign > 35 ? 'High-Strength >35 MPa' : 'Standard ≤35 MPa'})
                </span>
                <input type="range" min={20} max={55} step={5} value={fcDesign} onChange={(e) => setFcDesign(Number(e.target.value))} className="w-full" />
              </label>
              <label className="block text-xs space-y-1">
                <span className="text-[#647783] dark:text-[#94A8B6]">{t('نمونه‌های ۲۸ روزه (MPa، با کاما جدا شوند):', '28-day Cylinder Strengths (MPa):')}</span>
                <textarea
                  rows={2}
                  value={cylRaw}
                  onChange={(e) => setCylRaw(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono tabular-nums text-xs"
                  dir="ltr"
                />
              </label>

              {/* PAF Quality Economics */}
              <div className="pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] space-y-2 text-xs">
                <div className="font-semibold text-[#173B59] dark:text-white">
                  {t('شبیه‌ساز هزینه کیفیت PAF (پیشگیری در برابر COPQ)', 'PAF Quality Economics (Prevention vs. COPQ Rework)')}
                </div>
                <label className="block space-y-1">
                  <span className="text-[#647783]">{t('بودجه پیشگیری (ITP/آموزش/اسپیسر):', 'Prevention Outlay:')}{' '}
                    <strong className="font-mono tabular-nums text-[#173B59] dark:text-white">{preventionSpend}</strong>
                  </span>
                  <input type="range" min={5} max={80} step={5} value={preventionSpend} onChange={(e) => setPreventionSpend(Number(e.target.value))} className="w-full" />
                </label>
                <div className="flex flex-wrap justify-between gap-2 font-mono tabular-nums">
                  <span>Appraisal: {qcStats.appraisalCost}</span>
                  <span className="text-rose-600">COPQ Rework: {qcStats.failureCost}</span>
                  <span>Total: <strong>{qcStats.totalQualityCost}</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: CODE 12 REV 5 & OSHA ==================== */}
      {activeTab === 'hse_code12_osha' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* OSHA Calculator */}
            <div className="lg:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 space-y-3">
              <h4 className="text-sm font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#007AFF]" />
                <span>{t('محاسبه‌گر شاخص‌های ایمنی OSHA (TRIR & LTIFR)', 'OSHA Incident Frequency Calculator (TRIR & LTIFR)')}</span>
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="text-[#647783]">{t('مجموع نفر–ساعت کارکرد:', 'Total Worked Hours:')}</span>
                  <input type="number" step={10000} value={workedHours} onChange={(e) => setWorkedHours(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono tabular-nums" />
                </label>
                <label className="space-y-1">
                  <span className="text-[#647783]">{t('حوادث قابل ثبت (N_rec):', 'OSHA Recordables:')}</span>
                  <input type="number" min={0} value={recordables} onChange={(e) => setRecordables(Math.max(0, Number(e.target.value) || 0))} className="w-full px-2.5 py-1.5 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono tabular-nums" />
                </label>
                <label className="space-y-1">
                  <span className="text-[#647783]">{t('حوادث منجر به غیبت (LTI):', 'Lost-Time Cases:')}</span>
                  <input type="number" min={0} value={lostTimeCases} onChange={(e) => setLostTimeCases(Math.max(0, Number(e.target.value) || 0))} className="w-full px-2.5 py-1.5 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono tabular-nums" />
                </label>
                <label className="space-y-1">
                  <span className="text-[#647783]">{t('شبه‌حوادث ثبت‌شده (Near Miss):', 'Logged Near-Misses:')}</span>
                  <input type="number" min={0} value={nearMisses} onChange={(e) => setNearMisses(Math.max(0, Number(e.target.value) || 0))} className="w-full px-2.5 py-1.5 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono tabular-nums" />
                </label>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] text-xs font-mono tabular-nums">
                <div>
                  <div className="text-[#647783]">TRIR (/200k)</div>
                  <div className="text-base font-bold text-[#173B59] dark:text-white">{hseMetrics.trir.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-[#647783]">LTIFR (/1M)</div>
                  <div className="text-base font-bold text-[#173B59] dark:text-white">{hseMetrics.ltifr.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-[#647783]">Near-Miss Ratio</div>
                  <div className="text-base font-bold text-emerald-700 dark:text-emerald-300">{hseMetrics.nearRatio.toFixed(1)}×</div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs pt-1">
                {hseMetrics.trir <= 2.5 ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                      {t('وضعیت ایمنی کارگاه در محدوده مطلوب است (TRIR ≤ 2.5)', 'Site TRIR sits within strong benchmark (≤ 2.5)')}
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span className="text-rose-700 dark:text-rose-300 font-semibold">
                      {t('وضعیت هشدار: نیاز به بازرسی فوری و توقف عملیات پرخطر (TRIR > 2.5)', 'Elevated risk: mandatory safety stand-down & audit required (TRIR > 2.5)')}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Code 12 Rev 5 Checklist */}
            <div className="lg:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                  {t('چک‌لیست مبحث دوازدهم (ویرایش پنجم، آذر ۱۴۰۳)', 'National Building Code Part 12 (5th Ed.) Audit')}
                </h4>
                <span className="text-xs font-mono tabular-nums font-bold text-[#0284C7]">
                  {hseMetrics.auditedCount} / {CODE12_AUDIT_ITEMS.length}
                </span>
              </div>
              <div className="space-y-2">
                {CODE12_AUDIT_ITEMS.map((item) => {
                  const checked = !!checkedCode12[item.id];
                  return (
                    <label
                      key={item.id}
                      className="flex items-start gap-2.5 p-2 rounded-lg border border-[#647783]/15 dark:border-[#243B4E] bg-white dark:bg-[#122333] cursor-pointer text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => setCheckedCode12((prev) => ({ ...prev, [item.id]: e.target.checked }))}
                        className="mt-0.5"
                      />
                      <div className="space-y-0.5">
                        <div className="font-semibold text-[#173B59] dark:text-white">{t(item.chapterFa, item.chapterEn)}</div>
                        <div className="text-[#647783] dark:text-[#94A8B6]">{t(item.itemFa, item.itemEn)}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Paid vs Free Tools Note */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 text-xs space-y-2">
            <div className="font-bold text-[#173B59] dark:text-white">
              {t('جعبه ابزار حرفه‌ای و رایگان تحلیل ریسک، هزینه، کیفیت و HSE', 'Paid Enterprise vs. Free Open Tools Stack')}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[#647783] dark:text-[#94A8B6]">
              <div>
                <strong className="text-[#173B59] dark:text-white">{t('ابزارهای تجاری سازمانی:', 'Commercial Stack:')}</strong>{' '}
                {t('Primavera Risk Analysis / Palisade @RISK (مونت‌کارلو) · Oracle Aconex / Procore (ثبت NCR، ITP و HSE) · Microsoft Excel', 'Primavera Risk Analysis / @RISK · Oracle Aconex / Procore Field · MS Excel')}
              </div>
              <div>
                <strong className="text-[#173B59] dark:text-white">{t('جایگزین‌های رایگان / متن‌باز:', 'Free & Open Alternatives:')}</strong>{' '}
                {t('Python + NumPy / SciPy و R (شبیه‌سازی مونت‌کارلو رایگان) · LibreOffice Calc (جدول جریان نقدی و ACI 214) · Power BI Desktop Free (داشبورد TRIR و NCR)', 'Python/NumPy & R (Monte Carlo) · LibreOffice Calc (Cash flow & ACI 214) · Power BI Desktop Free (HSE/QC KPIs)')}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
