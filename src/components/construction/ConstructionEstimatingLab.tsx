import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  Scale,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  computeFac10DashboardSnapshot,
  toggleFac10WorkshopDone,
} from '../../lib/construction/fac10_progress';
import { solveSkewedPertPortfolio } from '../../lib/construction/fac10_engineering_solvers';

export type ConstructionEstimatingTab =
  | 'aace_classes'
  | 'unit_rate_96'
  | 'overhead_cap'
  | 'sensitivity_tornado';

interface ConstructionEstimatingLabProps {
  langMode: LangMode;
  defaultTab?: ConstructionEstimatingTab;
  onOpenCalculatorMode?: () => void;
  embeddedInWorkshop?: boolean;
}

interface AaceClassSpec {
  cls: 5 | 4 | 3 | 2 | 1;
  defMin: number;
  defMax: number;
  lowMin: number;
  lowMax: number;
  highMin: number;
  highMax: number;
  purposeFa: string;
  purposeEn: string;
  methodFa: string;
  methodEn: string;
}

const AACE_SPECS: AaceClassSpec[] = [
  {
    cls: 5,
    defMin: 0,
    defMax: 2,
    lowMin: -50,
    lowMax: -20,
    highMin: 30,
    highMax: 100,
    purposeFa: 'غربالگری مفهومی اولیه (ایده)',
    purposeEn: 'Concept Screening',
    methodFa: 'قیاسی / ظرفیت نمایی / RICS سرانگشتی',
    methodEn: 'Analogous / Capacity Exponent',
  },
  {
    cls: 4,
    defMin: 1,
    defMax: 15,
    lowMin: -30,
    lowMax: -15,
    highMin: 20,
    highMax: 50,
    purposeFa: 'امکان‌سنجی و مطالعات فاز صفر',
    purposeEn: 'Study or Feasibility',
    methodFa: 'پارامتریک / هزینه عنصری NRM 1',
    methodEn: 'Parametric / Elemental Factors',
  },
  {
    cls: 3,
    defMin: 10,
    defMax: 40,
    lowMin: -20,
    lowMax: -10,
    highMin: 10,
    highMax: 30,
    purposeFa: 'تصویب بودجه و مجوز اعتبار',
    purposeEn: 'Budget Authorization / Control',
    methodFa: 'نیمه‌تفصیلی اقلام عمده + متره اولیه',
    methodEn: 'Semi-Detailed Unit Cost Lines',
  },
  {
    cls: 2,
    defMin: 30,
    defMax: 75,
    lowMin: -15,
    lowMax: -5,
    highMin: 5,
    highMax: 20,
    purposeFa: 'مناقصه و خط پایه کنترل پروژه',
    purposeEn: 'Control or Bid / Tender Baseline',
    methodFa: 'تفصیلی فهرست‌بهایی با مقادیر وایستاده',
    methodEn: 'Detailed Forced Take-Off & BoQ',
  },
  {
    cls: 1,
    defMin: 65,
    defMax: 100,
    lowMin: -10,
    lowMax: -3,
    highMin: 3,
    highMax: 15,
    purposeFa: 'چک‌انجینیر دقیق و برآورد قطعی اجرا',
    purposeEn: 'Check Estimate or Definitive Bid',
    methodFa: 'ریزمتره کامل فاز ۲ + تجزیه‌بها ۹۶/۱۲۳۲۵۷۹',
    methodEn: 'Full IFC QTO + Circular 96/1232579 Breakdown',
  },
];

interface UnitRateAuditCase {
  id: string;
  code: string;
  titleFa: string;
  titleEn: string;
  submittedFa: string;
  submittedEn: string;
  hasError: boolean;
  diagnosisFa: string;
  diagnosisEn: string;
}

const UNIT_RATE_AUDIT_CASES: UnitRateAuditCase[] = [
  {
    id: 'ur_audit_1',
    code: 'UR-96-01',
    titleFa: 'دستمزد قالب‌بند در جدول ۱ (بدون بار بیمه کارفرما)',
    titleEn: 'Table 1 Formwork Crew Rate Omitting Employer Insurance',
    submittedFa:
      'پیمانکار نرخ تمام‌شده یک ساعت قالب‌بند را صرفاً از تقسیم مزد خالص روزانه `16 M-IRR` بر `8 hr` برابر `2.0 M-IRR/hr` وارد کرده و حق بیمه کارفرما، عیدی و ساعات غیرمفید کارگاه را صفر گذاشته است.',
    submittedEn:
      'Contractor computed hourly carpenter cost strictly from net daily wage (`16 / 8 = 2.0 units/hr`) without employer social security, statutory severance, or idle time adjustment.',
    hasError: true,
    diagnosisFa:
      'مغایرت کم‌برآورد دستمزد: مطابق ساختار جدول ۱ بخشنامه ۹۶/۱۲۳۲۵۷۹، دستمزد تمام‌شده باید شامل بیمه سهم کارفرما، مزایای قانونی و تقسیم بر ساعات مفید (~۷ ساعت) باشد که نرخ واقعی را ۳۵–۵۵٪ بالا می‌برد.',
    diagnosisEn:
      'Understated Table 1 labor: statutory burden (~35–55% for insurance/benefits) and productive clock hours (~7.0 hr/day) must be embedded.',
  },
  {
    id: 'ur_audit_2',
    code: 'UR-96-02',
    titleFa: 'افزودن بالاسری دفتر مرکزی درون بهای مصالح جدول ۳',
    titleEn: 'Embedding Corporate G&A Overhead Inside Table 3 Materials',
    submittedFa:
      'در آنالیز ردیف ستاره‌دار نمای سنگی، پیمانکار ۲۵٪ هزینه دفتر مرکزی را روی قیمت سنگ جدول ۳ افزوده و سپس کل جدول ۵ را دوباره در ضریب بالاسری `1.30` ضرب کرده است.',
    submittedEn:
      'For a starred stone facade item, contractor added 25% head-office G&A onto Table 3 stone cost and then multiplied Table 5 by the `1.30` overhead factor again.',
    hasError: true,
    diagnosisFa:
      'خطای دوباره‌شماری بالاسری: جداول ۱ تا ۵ صرفاً هزینه مستقیم خالص را نشان می‌دهند و هزینه‌های عمومی کارگاه و دفتر مرکزی فقط یک‌بار از طریق ضریب بالاسری جدول ۶ اعمال می‌شوند.',
    diagnosisEn:
      'Double-counted overhead error: Tables 1–5 hold strictly direct costs; home-office G&A applies only once via Table 6 overhead multiplier.',
  },
  {
    id: 'ur_audit_3',
    code: 'UR-96-03',
    titleFa: 'وزن حمل یک مترمکعب درجا خاک در جدول ۴ (`1.85 ton/BCM`)',
    titleEn: 'Table 4 Soil Haulage Tonnage Basis (`1.85 ton/BCM`)',
    submittedFa:
      'برای خاک‌برداری با ۲۵٪ تورم (`LCM`)، تعداد سرویس کامیون از روی حجم سست `1.25 m³` حساب شده ولی برای هزینه حمل تن‌کیلومتر جدول ۴ جرم همان `1.85 ton` در نظر گرفته شده است.',
    submittedEn:
      'With 25% soil swell, truck trip count uses expanded loose `1.25 m³` volume, while Table 4 ton·km haul cost bills the constant `1.85 ton` bank mass.',
    hasError: false,
    diagnosisFa:
      'مورد دقیق و استاندارد: تورم خاک حجم ظرف کمپرسی (`LCM`) را تغییر می‌دهد، اما جرم ماده (`1.85 ton`) در جدول ۴ تن‌کیلومتر ثابت می‌ماند.',
    diagnosisEn:
      'Verified clean: swelling inflates loose volume for truck sizing without altering true hauled tonnage (`1.85 ton`) in Table 4.',
  },
];

export const ConstructionEstimatingLab: React.FC<ConstructionEstimatingLabProps> = ({
  langMode,
  defaultTab = 'aace_classes',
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

  const [activeTab, setActiveTab] = useState<ConstructionEstimatingTab>(defaultTab);

  // Tab 1: AACE 18R-97 & Bid Evaluation State
  const [definitionPct, setDefinitionPct] = useState(45);
  const [ownerEstimate, setOwnerEstimate] = useState(100000);
  const [contractorBid, setContractorBid] = useState(91000);

  // Tab 2: Workshop 3 Circular 96/1232579 Unit-Rate Builder
  const [presetMode, setPresetMode] = useState<'concrete_col' | 'earth_haul'>('concrete_col');
  const [crewHourlyCost, setCrewHourlyCost] = useState(15.0);
  const [equipHourlyCost, setEquipHourlyCost] = useState(30.0);
  const [idealHourlyOut, setIdealHourlyOut] = useState(12.0);
  const [efficiencyMin, setEfficiencyMin] = useState(50);
  const [matNetRate, setMatNetRate] = useState(42.0);
  const [matWastePct, setMatWastePct] = useState(4);
  const [haulMassTon, setHaulMassTon] = useState(2.4);
  const [haulDistKm, setHaulDistKm] = useState(5.0);
  const [haulTariff, setHaulTariff] = useState(0.25);

  const [auditedCases, setAuditedCases] = useState<Record<string, 'flagged_error' | 'marked_ok'>>({});
  const [ws3Done, setWs3Done] = useState(() =>
    computeFac10DashboardSnapshot().completedWorkshopIds.includes('ws_03_unit_rate')
  );

  // Tab 3: Overhead 1.30 / 1.41 & 10% Discount Cap
  const [contractRegime, setContractRegime] = useState<'public_130' | 'nonpublic_141'>('public_130');
  const [directBaseTotal, setDirectBaseTotal] = useState(60000);
  const [proposedOverhead, setProposedOverhead] = useState(1.22);

  // Tab 4: Tornado Sensitivity & PERT Risk Reserve
  const [rebarBase, setRebarBase] = useState(32000);
  const [rebarSwingPct, setRebarSwingPct] = useState(25);
  const [concBase, setConcBase] = useState(24000);
  const [concSwingPct, setConcSwingPct] = useState(12);
  const [laborBase, setLaborBase] = useState(18000);
  const [laborSwingPct, setLaborSwingPct] = useState(15);
  const [mepBase, setMepBase] = useState(26000);
  const [mepSwingPct, setMepSwingPct] = useState(18);
  const [confidenceLevel, setConfidenceLevel] = useState<'P80' | 'P90'>('P80');

  // Computations Tab 1
  const activeAace = useMemo(() => {
    if (definitionPct <= 2) return AACE_SPECS[0];
    if (definitionPct <= 15) return AACE_SPECS[1];
    if (definitionPct <= 35) return AACE_SPECS[2];
    if (definitionPct <= 70) return AACE_SPECS[3];
    return AACE_SPECS[4];
  }, [definitionPct]);

  const bidDeltaPct = useMemo(
    () => ((contractorBid - ownerEstimate) / Math.max(1, ownerEstimate)) * 100,
    [contractorBid, ownerEstimate]
  );

  // Computations Tab 2
  const applyPreset = (mode: 'concrete_col' | 'earth_haul') => {
    setPresetMode(mode);
    if (mode === 'concrete_col') {
      setCrewHourlyCost(15.0);
      setEquipHourlyCost(30.0);
      setIdealHourlyOut(12.0);
      setEfficiencyMin(50);
      setMatNetRate(42.0);
      setMatWastePct(4);
      setHaulMassTon(2.4);
      setHaulDistKm(5.0);
      setHaulTariff(0.25);
    } else {
      setCrewHourlyCost(6.5);
      setEquipHourlyCost(26.0);
      setIdealHourlyOut(78.0);
      setEfficiencyMin(50);
      setMatNetRate(0);
      setMatWastePct(0);
      setHaulMassTon(1.85);
      setHaulDistKm(8.0);
      setHaulTariff(0.28);
    }
  };

  const unitRateRes = useMemo(() => {
    const ef = efficiencyMin / 60;
    const effectiveOut = Math.max(0.1, idealHourlyOut * ef);
    const labor = crewHourlyCost / effectiveOut;
    const equip = equipHourlyCost / effectiveOut;
    const mat = matNetRate * (1 + matWastePct / 100);
    const haul = haulMassTon * haulDistKm * haulTariff;
    const direct = labor + equip + mat + haul;
    return {
      ef,
      effectiveOut,
      labor,
      equip,
      mat,
      haul,
      direct,
      shares: {
        labor: direct > 0 ? (labor / direct) * 100 : 0,
        equip: direct > 0 ? (equip / direct) * 100 : 0,
        mat: direct > 0 ? (mat / direct) * 100 : 0,
        haul: direct > 0 ? (haul / direct) * 100 : 0,
      },
    };
  }, [
    efficiencyMin,
    idealHourlyOut,
    crewHourlyCost,
    equipHourlyCost,
    matNetRate,
    matWastePct,
    haulMassTon,
    haulDistKm,
    haulTariff,
  ]);

  // Computations Tab 3
  const overheadRes = useMemo(() => {
    const kBase = contractRegime === 'public_130' ? 1.3 : 1.41;
    const kMin = Number((kBase * 0.9).toFixed(3));
    const discountPct = ((kBase - proposedOverhead) / kBase) * 100;
    const compliant = proposedOverhead >= kMin - 1e-4;
    const baseTotal = directBaseTotal * kBase;
    const proposedTotal = directBaseTotal * proposedOverhead;
    const minLegalTotal = directBaseTotal * kMin;
    return {
      kBase,
      kMin,
      discountPct,
      compliant,
      baseTotal,
      proposedTotal,
      minLegalTotal,
    };
  }, [contractRegime, directBaseTotal, proposedOverhead]);

  // Computations Tab 4 (Skewed PERT Expected Mean Shift + RSS Std Dev)
  const tornadoRes = useMemo(() => {
    const rawRows = [
      {
        id: 'rebar',
        labelFa: 'آرماتور و فولاد',
        labelEn: 'Rebar & Structural Steel',
        base: rebarBase,
        swingPct: rebarSwingPct,
        lowDelta: (-rebarBase * (rebarSwingPct * 0.4)) / 100,
        highDelta: (rebarBase * (rebarSwingPct * 0.6)) / 100,
      },
      {
        id: 'mep',
        labelFa: 'تأسیسات MEP و نما',
        labelEn: 'MEP & Envelope',
        base: mepBase,
        swingPct: mepSwingPct,
        lowDelta: (-mepBase * (mepSwingPct * 0.35)) / 100,
        highDelta: (mepBase * (mepSwingPct * 0.65)) / 100,
      },
      {
        id: 'conc',
        labelFa: 'بتن آماده و مصالح پایه',
        labelEn: 'Ready-Mix Concrete',
        base: concBase,
        swingPct: concSwingPct,
        lowDelta: (-concBase * (concSwingPct * 0.35)) / 100,
        highDelta: (concBase * (concSwingPct * 0.65)) / 100,
      },
      {
        id: 'labor',
        labelFa: 'دستمزد و تولید اکیپ',
        labelEn: 'Crew & Equipment Output',
        base: laborBase,
        swingPct: laborSwingPct,
        lowDelta: (-laborBase * (laborSwingPct * 0.3)) / 100,
        highDelta: (laborBase * (laborSwingPct * 0.7)) / 100,
      },
    ];

    const zVal = confidenceLevel === 'P80' ? 0.842 : 1.282;
    const pert = solveSkewedPertPortfolio(rawRows, zVal);

    const rows = rawRows
      .map((r, idx) => ({
        ...r,
        totalSwing: pert.items[idx].span,
        sd: pert.items[idx].sd,
        meanShift: pert.items[idx].meanShift,
      }))
      .sort((a, b) => b.totalSwing - a.totalSwing);

    const maxAbsDelta = Math.max(
      1,
      ...rows.map((r) => Math.max(Math.abs(r.lowDelta), Math.abs(r.highDelta)))
    );

    const sdLinearTrap = rows.reduce((acc, r) => acc + r.sd, 0);

    return {
      baseSum: pert.baseSum,
      expectedMeanSum: pert.expectedMeanSum,
      meanShiftSum: pert.meanShiftSum,
      spreadBuffer: pert.spreadBuffer,
      rows,
      maxAbsDelta,
      sdPortfolio: pert.sdPortfolio,
      sdLinearTrap,
      zVal,
      contingency: pert.contingencyNeeded,
      contingencyPct: pert.contingencyPct,
      targetBudget: pert.targetBudget,
    };
  }, [
    rebarBase,
    rebarSwingPct,
    concBase,
    concSwingPct,
    laborBase,
    laborSwingPct,
    mepBase,
    mepSwingPct,
    confidenceLevel,
  ]);

  const handleToggleWs3 = () => {
    toggleFac10WorkshopDone('ws_03_unit_rate');
    setWs3Done(
      computeFac10DashboardSnapshot().completedWorkshopIds.includes('ws_03_unit_rate')
    );
  };

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs"
    >
      {/* Header & Track Metadata Strip (No Static Pill Clusters) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#647783]/15 dark:border-[#243B4E]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
            <span className="font-semibold text-[#0066D6] dark:text-[#64B5FF]">
              {embeddedInWorkshop
                ? t('کارگاه ۳ و آزمایشگاه برآورد و تجزیه‌بها', 'Workshop 3 & Estimating Studio')
                : t('آزمایشگاه برآورد، تجزیه‌بها و تحلیل ریسک (Track C)', 'Track C Cost Estimating & Unit-Rate Lab')}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t('مبنای بخشنامه ۹۶/۱۲۳۲۵۷۹ و AACE 18R-97', 'Circular 96/1232579 & AACE 18R-97')}</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-700 dark:text-amber-300 font-medium">
              {t('نرخ‌های پولی آموزشی و فرضی', 'Hypothetical Training Rates')}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white">
            {t(
              'مخروط دقت برآورد، جداول ۱ تا ۶ تجزیه‌بها، سقف ۱۰٪ بالاسری و نمودار حساسیت تورنادو',
              'AACE Accuracy Funnel, Tables 1–6 Unit-Rate Builder, Overhead Cap & Tornado Sensitivity'
            )}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {embeddedInWorkshop && (
            <button
 type="button"
 onClick={handleToggleWs3}
 className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
 ws3Done
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-white'
 }`}
 >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{ws3Done ? t('کارگاه ۳ تکمیل شد', 'Workshop 3 Done') : t('ثبت تکمیل کارگاه ۳', 'Mark Workshop 3 Done')}</span>
            </button>
          )}
          {onOpenCalculatorMode && (
            <button
 type="button"
 onClick={onOpenCalculatorMode}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] text-white dark:text-white text-xs font-bold cursor-pointer transition-colors"
 >
              <Calculator className="w-3.5 h-3.5" />
              <span>{t('آزمایشگاه محاسباتی ساخت', 'Open Construction Lab')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-[#F4F6F8] dark:bg-[#0B1722] p-1.5 rounded-xl border border-[#647783]/15 dark:border-[#243B4E]">
        {(
          [
            {
              id: 'aace_classes',
              icon: Layers,
              fa: '۱. کلاس AACE و مناقصه',
              en: '1. AACE Classes & Bid Audit',
            },
            {
              id: 'unit_rate_96',
              icon: ClipboardCheck,
              fa: '۲. کارگاه ۳: تجزیه‌بهای ۹۶/۱۲۳۲۵۷۹',
              en: '2. WS 3: Circular 96/1232579',
            },
            {
              id: 'overhead_cap',
              icon: Scale,
              fa: '۳. بالاسری (۱.۳۰/۱.۴۱) و سقف ۱۰٪',
              en: '3. Overhead & 10% Cap',
            },
            {
              id: 'sensitivity_tornado',
              icon: BarChart3,
              fa: '۴. تورنادو و ذخیره ریسک PERT',
              en: '4. Tornado & PERT Contingency',
            },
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

      {/* TAB 1: AACE 18R-97 & Tender Bid Spread Audit */}
      {activeTab === 'aace_classes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Visual Cone & Bid Spread */}
          <div className="lg:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4 space-y-4">
            <div className="flex items-center justify-between text-xs text-[#647783] dark:text-[#94A8B6]">
              <span className="font-semibold text-[#173B59] dark:text-white">
                {t('مخروط دقت AACE RP 18R-97 (کلاس ۵ تا ۱)', 'AACE RP 18R-97 Accuracy Funnel (Classes 5 → 1)')}
              </span>
              <span className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#64B5FF]">
                {t(`کلاس فعال: ${activeAace.cls}`, `Active: Class ${activeAace.cls}`)}
              </span>
            </div>

            <svg viewBox="0 0 460 190" className="w-full h-44 bg-white dark:bg-[#122333] rounded-lg border border-[#647783]/15 dark:border-[#243B4E]">
              <line x1="36" y1="95" x2="435" y2="95" stroke="#647783" strokeDasharray="4 4" strokeOpacity="0.45" />
              <text x="40" y="20" fontSize="10" fill="#647783">
                +100%
              </text>
              <text x="40" y="178" fontSize="10" fill="#647783">
                -50%
              </text>
              {AACE_SPECS.map((sp, i) => {
                const x = 68 + i * 76;
                const yTop = 95 - sp.highMax * 0.72;
                const yBot = 95 - sp.lowMin * 0.72;
                const barH = Math.max(10, yBot - yTop);
                const isCur = sp.cls === activeAace.cls;
                return (
                  <g key={sp.cls}>
                    <rect
                      x={x}
                      y={yTop}
                      width="44"
                      height={barH}
                      rx="6"
                      fill={isCur ? '#007AFF' : '#173B59'}
                      fillOpacity={isCur ? 0.9 : 0.25}
                      stroke={isCur ? '#0066D6' : '#647783'}
                      strokeWidth={isCur ? 2 : 1}
                    />
                    <text
                      x={x + 22}
                      y={yTop - 5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="bold"
                      fill={isCur ? '#0066D6' : '#647783'}
                    >
                      +{sp.highMax}%
                    </text>
                    <text
                      x={x + 22}
                      y={yBot + 12}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="bold"
                      fill={isCur ? '#0066D6' : '#647783'}
                    >
                      {sp.lowMin}%
                    </text>
                    <text
                      x={x + 22}
                      y={99}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="bold"
                      fill={isCur ? '#0B1722' : '#647783'}
                    >
                      C{sp.cls}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-white dark:bg-[#122333] p-3 border border-[#647783]/15 dark:border-[#243B4E] space-y-1">
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('کاربرد مهندسی کلاس فعال', 'Class Application')}</div>
                <div className="font-bold text-[#173B59] dark:text-white">
                  {uiLang === 'fa' ? activeAace.purposeFa : activeAace.purposeEn}
                </div>
                <div className="text-[#4A6170] dark:text-[#B9C8D3]">
                  {uiLang === 'fa' ? activeAace.methodFa : activeAace.methodEn}
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] p-3 border border-[#647783]/15 dark:border-[#243B4E] space-y-1">
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('وضعیت پیشنهاد پیمانکار در برابر برآورد', 'Bid vs. Check Estimate Status')}</div>
                <div className="font-mono-tabular font-bold text-base text-[#173B59] dark:text-white">
                  {bidDeltaPct >= 0 ? '+' : ''}
                  {bidDeltaPct.toFixed(1)}%
                </div>
                <div
                  className={`inline-flex items-center gap-1 font-semibold ${
                    bidDeltaPct < -18
                      ? 'text-rose-600 dark:text-rose-400'
                      : bidDeltaPct > 20
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {bidDeltaPct < -18 ? <AlertTriangle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>
                    {bidDeltaPct < -18
                      ? t('هشدار قیمت غیرمتعارف پایین (ALB Audit)', 'Abnormally Low Bid Risk — Audit Required')
                      : bidDeltaPct > 20
                        ? t('بیش از ۲۰٪ بالاتر از برآورد مهندس', 'Significantly Above Engineer Estimate')
                        : t('در محدوده طبیعی رقابت مناقصه', 'Within Competitive Tender Range')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="lg:col-span-5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/30 dark:bg-[#0B1722] p-4 space-y-4">
            <label className="block space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-[#173B59] dark:text-white">
                  {t('درصد تکمیل نقشه‌ها و تعریف پروژه', 'Engineering Definition Maturity')}
                </span>
                <span className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#64B5FF]">{definitionPct}%</span>
              </div>
              <input
                type="range"
                min={1}
                max={98}
                step={1}
                value={definitionPct}
                onChange={(e) => setDefinitionPct(Number(e.target.value))}
                className="w-full accent-[#173B59] dark:accent-[#007AFF] cursor-pointer"
              />
            </label>

            <label className="block space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-[#173B59] dark:text-white">
                  {t('برآورد مهندس مشاور (میلیون واحد فرضی)', 'Engineer Check Estimate (M-units)')}
                </span>
                <span className="font-mono-tabular font-bold text-[#173B59] dark:text-white">
                  {ownerEstimate.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min={50000}
                max={200000}
                step={5000}
                value={ownerEstimate}
                onChange={(e) => setOwnerEstimate(Number(e.target.value))}
                className="w-full accent-[#173B59] dark:accent-[#007AFF] cursor-pointer"
              />
            </label>

            <label className="block space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-[#173B59] dark:text-white">
                  {t('مبلغ پیشنهاد پیمانکار در مناقصه (فرضی)', 'Contractor Tender Bid (M-units)')}
                </span>
                <span className="font-mono-tabular font-bold text-[#173B59] dark:text-white">
                  {contractorBid.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min={35000}
                max={240000}
                step={1000}
                value={contractorBid}
                onChange={(e) => setContractorBid(Number(e.target.value))}
                className="w-full accent-[#173B59] dark:accent-[#007AFF] cursor-pointer"
              />
            </label>

            <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed pt-2 border-t border-[#647783]/15 dark:border-[#243B4E]">
              {t(
                'نکته RICS NRM 1: پیش از رسیدن درصد تعریف به کلاس ۱ و ۲ (مناقصه)، به جای عدد تک‌نقطه‌ای حتماً بازه دوطرفه کلاس متناظر را گزارش دهید.',
                'RICS NRM 1 note: until drawings reach Class 1/2 readiness, always report the class Low/High accuracy envelope rather than a single point number.'
              )}
            </p>
          </div>
        </div>
      )}

      {/* TAB 2: Workshop 3 Circular 96/1232579 Unit-Rate Builder & Audit */}
      {activeTab === 'unit_rate_96' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
 type="button"
 onClick={() => applyPreset('concrete_col')}
 className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
 presetMode === 'concrete_col'
 ? 'border-[#173B59] bg-[#173B59] hover:bg-[#1F4E75] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'border-[#647783]/25 dark:border-[#243B4E] text-[#4A6170] dark:text-[#B9C8D3]'
 }`}
 >
                {t('قالب ردیف ستاره‌دار: بتن‌ریزی پمپی (m³)', 'Starred Item: Pumped Concrete (m³)')}
              </button>
              <button
 type="button"
 onClick={() => applyPreset('earth_haul')}
 className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
 presetMode === 'earth_haul'
 ? 'border-[#173B59] bg-[#173B59] hover:bg-[#1F4E75] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'border-[#647783]/25 dark:border-[#243B4E] text-[#4A6170] dark:text-[#B9C8D3]'
 }`}
 >
                {t('قالب کارگاه ۳: خاک‌برداری و حمل (BCM)', 'WS 3 Case: Excavation & Haul (BCM)')}
              </button>
            </div>
            <span className="text-xs text-[#647783] dark:text-[#94A8B6]">
              {t('خروجی جدول ۵ پیش از بالاسری جدول ۶', 'Table 5 Direct Unit Rate (Pre-Overhead)')}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Stacked Breakdown Visualization */}
            <div className="lg:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4 space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-[#647783] dark:text-[#94A8B6]">
                  {t('بهای مستقیم واحد (جدول ۵ — میلیون واحد فرضی)', 'Table 5 Direct Unit Rate (Hypothetical M-units)')}
                </span>
                <span className="text-2xl font-bold font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">
                  {unitRateRes.direct.toFixed(2)}
                </span>
              </div>

              {/* Composition Stacked Bar */}
              <div className="h-6 w-full rounded-lg overflow-hidden flex border border-[#647783]/20 dark:border-[#243B4E]">
                <div
                  style={{ width: `${unitRateRes.shares.labor}%` }}
                  className="bg-sky-600 transition-[width]"
                  title="Table 1 Labor"
                />
                <div
                  style={{ width: `${unitRateRes.shares.equip}%` }}
                  className="bg-amber-500 transition-[width]"
                  title="Table 2 Equipment"
                />
                <div
                  style={{ width: `${unitRateRes.shares.mat}%` }}
                  className="bg-[#173B59] transition-[width]"
                  title="Table 3 Material"
                />
                <div
                  style={{ width: `${unitRateRes.shares.haul}%` }}
                  className="bg-emerald-600 transition-[width]"
                  title="Table 4 Haul"
                />
              </div>

              {/* 4 Resource Cards */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg bg-white dark:bg-[#122333] p-2.5 border border-[#647783]/15 dark:border-[#243B4E]">
                  <div className="text-sky-700 dark:text-sky-300 font-semibold">{t('جدول ۱ · نیروی انسانی', 'Table 1 · Labor')}</div>
                  <div className="font-mono-tabular font-bold text-sm text-[#173B59] dark:text-white mt-0.5">
                    {unitRateRes.labor.toFixed(2)} ({unitRateRes.shares.labor.toFixed(1)}%)
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] p-2.5 border border-[#647783]/15 dark:border-[#243B4E]">
                  <div className="text-amber-700 dark:text-amber-300 font-semibold">{t('جدول ۲ · ماشین‌آلات', 'Table 2 · Equipment')}</div>
                  <div className="font-mono-tabular font-bold text-sm text-[#173B59] dark:text-white mt-0.5">
                    {unitRateRes.equip.toFixed(2)} ({unitRateRes.shares.equip.toFixed(1)}%)
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] p-2.5 border border-[#647783]/15 dark:border-[#243B4E]">
                  <div className="text-[#173B59] dark:text-[#64B5FF] font-semibold">{t('جدول ۳ · مصالح با پرت', 'Table 3 · Material + Waste')}</div>
                  <div className="font-mono-tabular font-bold text-sm text-[#173B59] dark:text-white mt-0.5">
                    {unitRateRes.mat.toFixed(2)} ({unitRateRes.shares.mat.toFixed(1)}%)
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] p-2.5 border border-[#647783]/15 dark:border-[#243B4E]">
                  <div className="text-emerald-700 dark:text-emerald-300 font-semibold">{t('جدول ۴ · حمل تن‌کیلومتر', 'Table 4 · Ton·km Haul')}</div>
                  <div className="font-mono-tabular font-bold text-sm text-[#173B59] dark:text-white mt-0.5">
                    {unitRateRes.haul.toFixed(2)} ({unitRateRes.shares.haul.toFixed(1)}%)
                  </div>
                </div>
              </div>

              <div className="text-xs text-[#4A6170] dark:text-[#B9C8D3] font-mono-tabular">
                {t('تولید ساعتی مؤثر کارگاه:', 'Effective Hourly Output:')}{' '}
                <strong className="text-[#173B59] dark:text-white">
                  {unitRateRes.effectiveOut.toFixed(1)} {presetMode === 'concrete_col' ? 'm³/hr' : 'BCM/hr'}
                </strong>{' '}
                ({(unitRateRes.ef * 100).toFixed(0)}%)
              </div>
            </div>

            {/* Sliders */}
            <div className="lg:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/30 dark:bg-[#0B1722] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#173B59] dark:text-white">{t('اکیپ کارگر با بیمه (/hr)', 'Burdened Crew (/hr)')}</span>
                  <span className="font-mono-tabular font-bold">{crewHourlyCost.toFixed(1)}</span>
                </div>
                <input type="range" min={2} max={35} step={0.5} value={crewHourlyCost} onChange={(e) => setCrewHourlyCost(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#173B59] dark:text-white">{t('هزینه ماشین‌آلات (/hr)', 'Equip. Rate (/hr)')}</span>
                  <span className="font-mono-tabular font-bold">{equipHourlyCost.toFixed(1)}</span>
                </div>
                <input type="range" min={2} max={60} step={1} value={equipHourlyCost} onChange={(e) => setEquipHourlyCost(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#173B59] dark:text-white">{t('راندمان کارگاهی (دقیقه/ساعت)', 'Job Eff. (min/hr)')}</span>
                  <span className="font-mono-tabular font-bold">{efficiencyMin} min</span>
                </div>
                <input type="range" min={35} max={60} step={1} value={efficiencyMin} onChange={(e) => setEfficiencyMin(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#173B59] dark:text-white">{t('نرخ پایه مصالح (فرضی)', 'Base Material Rate')}</span>
                  <span className="font-mono-tabular font-bold">{matNetRate.toFixed(1)}</span>
                </div>
                <input type="range" min={10} max={100} step={1} value={matNetRate} onChange={(e) => setMatNetRate(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#173B59] dark:text-white">{t('پرت مصالح (%) و تولید اسمی', 'Waste % & Ideal Output')}</span>
                  <span className="font-mono-tabular font-bold">{matWastePct}% · {idealHourlyOut.toFixed(1)}/hr</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="range" min={0} max={15} step={1} value={matWastePct} onChange={(e) => setMatWastePct(Number(e.target.value))} aria-label="Material Waste Percent" className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
                  <input type="range" min={1} max={15} step={0.5} value={idealHourlyOut} onChange={(e) => setIdealHourlyOut(Number(e.target.value))} aria-label="Ideal Hourly Output" className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
                </div>
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#173B59] dark:text-white">{t('مسافت حمل تا کارگاه / دپو (km)', 'Haul Distance (km)')}</span>
                  <span className="font-mono-tabular font-bold">{haulDistKm} km ({haulMassTon} t × {haulTariff})</span>
                </div>
                <input type="range" min={1} max={30} step={1} value={haulDistKm} onChange={(e) => setHaulDistKm(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
              </label>
            </div>
          </div>

          {/* Workshop 3 Audit Challenge */}
          <div className="space-y-2.5 pt-3 border-t border-[#647783]/15 dark:border-[#243B4E]">
            <div className="flex items-center gap-2 text-sm font-bold text-[#173B59] dark:text-white">
              <ShieldAlert className="w-4 h-4 text-[#007AFF]" />
              <span>{t('چالش ممیزی کارگاه ۳: تشخیص خطای تجزیه‌بهای ارائه‌شده', 'Workshop 3 Audit Challenge: Spot Circular 96/1232579 Violations')}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {UNIT_RATE_AUDIT_CASES.map((c) => {
                const choice = auditedCases[c.id];
                const isCorrect =
                  (choice === 'flagged_error' && c.hasError) || (choice === 'marked_ok' && !c.hasError);
                return (
                  <div
                    key={c.id}
                    className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-3.5 space-y-2.5 text-xs"
                  >
                    <div className="font-mono-tabular text-[11px] text-[#0066D6] dark:text-[#64B5FF] font-bold">
                      {c.code}
                    </div>
                    <div className="font-bold text-[#173B59] dark:text-white">
                      {uiLang === 'fa' ? c.titleFa : c.titleEn}
                    </div>
                    <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                      {uiLang === 'fa' ? c.submittedFa : c.submittedEn}
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
 type="button"
 onClick={() => setAuditedCases((p) => ({ ...p, [c.id]: 'flagged_error' }))}
 className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
 choice === 'flagged_error'
 ? 'bg-rose-600 text-white border-rose-600'
 : 'bg-white dark:bg-[#122333] border-[#647783]/25 text-[#173B59] dark:text-white'
 }`}
 >
                        {t('دارای خطاست', 'Flag Error')}
                      </button>
                      <button
 type="button"
 onClick={() => setAuditedCases((p) => ({ ...p, [c.id]: 'marked_ok' }))}
 className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
 choice === 'marked_ok'
 ? 'bg-emerald-600 text-white border-emerald-600'
 : 'bg-white dark:bg-[#122333] border-[#647783]/25 text-[#173B59] dark:text-white'
 }`}
 >
                        {t('صحیح است', 'Verified Clean')}
                      </button>
                    </div>
                    {choice && (
                      <div
                        className={`p-2 rounded-lg text-[11px] leading-relaxed ${
                          isCorrect
                            ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                            : 'bg-rose-500/10 text-rose-800 dark:text-rose-200'
                        }`}
                      >
                        {uiLang === 'fa' ? c.diagnosisFa : c.diagnosisEn}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Circular 96/1232579 Overhead Multiplier & 10% Cap */}
      {activeTab === 'overhead_cap' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#173B59] dark:text-white">
                {t('گیج تطابق ضریب بالاسری — بند ۵ بخشنامه ۹۶/۱۲۳۲۵۷۹', 'Circular 96/1232579 Clause 5 Overhead Compliance Gauge')}
              </span>
              <span
                className={`inline-flex items-center gap-1 font-bold ${
                  overheadRes.compliant ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {overheadRes.compliant ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                <span>
                  {overheadRes.compliant
                    ? t('مجاز و منطبق با سقف ۱۰٪', 'Compliant within 10% Cap')
                    : t('غیرمجاز — عبور از کف قانونی', 'Non-Compliant — Below Floor')}
                </span>
              </span>
            </div>

            {/* Horizontal Compliance Track SVG */}
            <svg viewBox="0 0 460 110" className="w-full h-28 bg-white dark:bg-[#122333] rounded-lg border border-[#647783]/15 dark:border-[#243B4E]">
              {/* Map 1.00 -> 1.50 onto x = 30..430 */}
              {(() => {
                const mapX = (k: number) => 30 + ((Math.min(1.5, Math.max(1.0, k)) - 1.0) / 0.5) * 400;
                const xMin = mapX(overheadRes.kMin);
                const xBase = mapX(overheadRes.kBase);
                const xProp = mapX(proposedOverhead);
                return (
                  <g>
                    <rect x={30} y={42} width={xMin - 30} height={18} rx={4} fill="#e11d48" fillOpacity={0.2} />
                    <rect x={xMin} y={42} width={xBase - xMin} height={18} fill="#10b981" fillOpacity={0.28} />
                    <rect x={xBase} y={42} width={430 - xBase} height={18} rx={4} fill="#007AFF" fillOpacity={0.22} />

                    <line x1={xMin} y1={28} x2={xMin} y2={76} stroke="#059669" strokeWidth={2} />
                    <text x={xMin} y={21} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#059669">
                      K_min {overheadRes.kMin.toFixed(3)}
                    </text>

                    <line x1={xBase} y1={28} x2={xBase} y2={76} stroke="#173B59" strokeWidth={2} strokeDasharray="3 2" />
                    <text x={xBase} y={21} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#647783">
                      K_base {overheadRes.kBase.toFixed(2)}
                    </text>

                    <circle
                      cx={xProp}
                      cy={51}
                      r={8}
                      fill={overheadRes.compliant ? '#059669' : '#e11d48'}
                      stroke="#ffffff"
                      strokeWidth={2}
                    />
                    <text x={xProp} y={92} textAnchor="middle" fontSize="11" fontWeight="bold" fill={overheadRes.compliant ? '#059669' : '#e11d48'}>
                      {proposedOverhead.toFixed(3)} ({overheadRes.discountPct >= 0 ? `-${overheadRes.discountPct.toFixed(1)}%` : `+${Math.abs(overheadRes.discountPct).toFixed(1)}%`})
                    </text>
                  </g>
                );
              })()}
            </svg>

            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-lg bg-white dark:bg-[#122333] p-3 border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('مبنای قانونی پایه', 'Base Price')}</div>
                <div className="font-mono-tabular font-bold text-sm text-[#173B59] dark:text-white mt-0.5">
                  {overheadRes.baseTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] p-3 border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('حداقل مبلغ قانونی (۱۰٪)', 'Min Compliant Total')}</div>
                <div className="font-mono-tabular font-bold text-sm text-emerald-700 dark:text-emerald-300 mt-0.5">
                  {overheadRes.minLegalTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] p-3 border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('مبلغ با ضریب پیشنهادی', 'Proposed Total')}</div>
                <div className={`font-mono-tabular font-bold text-sm mt-0.5 ${overheadRes.compliant ? 'text-[#173B59] dark:text-white' : 'text-rose-600 dark:text-rose-400'}`}>
                  {overheadRes.proposedTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/30 dark:bg-[#0B1722] p-4 space-y-4 text-xs">
            <div className="space-y-1.5">
              <div className="font-semibold text-[#173B59] dark:text-white">
                {t('نوع طرح و مبنای ضریب بالاسری', 'Contract Classification (96/1232579)')}
              </div>
              <div className="grid grid-cols-1 gap-2">
                <button
 type="button"
 onClick={() => setContractRegime('public_130')}
 className={`px-3 py-2 rounded-lg border text-start cursor-pointer ${
 contractRegime === 'public_130'
 ? 'border-[#173B59] bg-[#173B59] hover:bg-[#1F4E75] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white font-bold'
 : 'border-[#647783]/25 bg-white dark:bg-[#122333] text-[#173B59] dark:text-white'
 }`}
 >
                  {t('عمرانی تملک دارایی مناقصه‌ای · K = 1.30 (کف ۱.۱۷۰)', 'Public Tendered Capital · K = 1.30 (Floor 1.170)')}
                </button>
                <button
 type="button"
 onClick={() => setContractRegime('nonpublic_141')}
 className={`px-3 py-2 rounded-lg border text-start cursor-pointer ${
 contractRegime === 'nonpublic_141'
 ? 'border-[#173B59] bg-[#173B59] hover:bg-[#1F4E75] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white font-bold'
 : 'border-[#647783]/25 bg-white dark:bg-[#122333] text-[#173B59] dark:text-white'
 }`}
 >
                  {t('غیرعمرانی / سایر موارد · K = 1.41 (کف ۱.۲۶۹)', 'Non-Public / Special · K = 1.41 (Floor 1.269)')}
                </button>
              </div>
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="font-semibold text-[#173B59] dark:text-white">
                  {t('جمع کل بهای مستقیم جدول ۵ (میلیون فرضی)', 'Direct Table 5 Base Cost (M-units)')}
                </span>
                <span className="font-mono-tabular font-bold">{directBaseTotal.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={20000}
                max={120000}
                step={2000}
                value={directBaseTotal}
                onChange={(e) => setDirectBaseTotal(Number(e.target.value))}
                className="w-full accent-[#173B59] dark:accent-[#007AFF]"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="font-semibold text-[#173B59] dark:text-white">
                  {t('ضریب بالاسری پیشنهادی پیمانکار', 'Proposed Overhead Coefficient')}
                </span>
                <span className="font-mono-tabular font-bold">{proposedOverhead.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min={1.02}
                max={1.48}
                step={0.01}
                value={proposedOverhead}
                onChange={(e) => setProposedOverhead(Number(e.target.value))}
                className="w-full accent-[#173B59] dark:accent-[#007AFF]"
              />
            </label>
          </div>
        </div>
      )}

      {/* TAB 4: Tornado Sensitivity & PERT Contingency */}
      {activeTab === 'sensitivity_tornado' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/50 dark:bg-[#0B1722] p-4 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#007AFF]" />
                <span>{t('نمودار تورنادو رتبه‌بندی نوسان بودجه', 'Tornado Sensitivity Ranking')}</span>
              </span>
              <span className="font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                {t('بودجه پایه:', 'Base:')} {tornadoRes.baseSum.toLocaleString()}
              </span>
            </div>

            <svg viewBox="0 0 460 170" className="w-full h-44 bg-white dark:bg-[#122333] rounded-lg border border-[#647783]/15 dark:border-[#243B4E]">
              <line x1="250" y1="15" x2="250" y2="155" stroke="#647783" strokeWidth={1.5} strokeOpacity={0.5} />
              {tornadoRes.rows.map((row, idx) => {
                const y = 26 + idx * 33;
                const leftW = (Math.abs(row.lowDelta) / tornadoRes.maxAbsDelta) * 125;
                const rightW = (Math.abs(row.highDelta) / tornadoRes.maxAbsDelta) * 125;
                return (
                  <g key={row.id}>
                    <text x="14" y={y + 13} fontSize="10" fontWeight="bold" fill="#647783">
                      {uiLang === 'fa' ? row.labelFa : row.labelEn}
                    </text>
                    <rect x={250 - leftW} y={y} width={leftW} height={18} rx="3" fill="#059669" fillOpacity={0.8} />
                    <rect x={250} y={y} width={rightW} height={18} rx="3" fill="#e11d48" fillOpacity={0.82} />
                    <text x={250 + rightW + 5} y={y + 13} fontSize="9.5" fontWeight="bold" fill="#173B59">
                      ±{row.totalSwing.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-lg bg-white dark:bg-[#122333] p-3 border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('انحراف معیار صحیح (RSS)', 'Portfolio SD (√Σσ²)')}</div>
                <div className="font-mono-tabular font-bold text-sm text-[#173B59] dark:text-white mt-0.5">
                  {tornadoRes.sdPortfolio.toFixed(0)}
                </div>
                <div className="text-[11px] text-rose-600 dark:text-rose-400">
                  {t('خطای جمع ساده:', 'Linear trap:')} {tornadoRes.sdLinearTrap.toFixed(0)}
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] p-3 border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[#647783] dark:text-[#94A8B6]">{t(`ذخیره ریسک ${confidenceLevel} (شیفت میانگین + Zσ)`, `${confidenceLevel} Contingency (Skew Shift + Zσ)`)}</div>
                <div className="font-mono-tabular font-bold text-sm text-[#0066D6] dark:text-[#64B5FF] mt-0.5">
                  +{tornadoRes.contingency.toFixed(0)} ({tornadoRes.contingencyPct.toFixed(1)}%)
                </div>
                <div className="text-[10px] font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                  Δμ={tornadoRes.meanShiftSum >= 0 ? '+' : ''}{tornadoRes.meanShiftSum.toFixed(0)} · Zσ=+{tornadoRes.spreadBuffer.toFixed(0)}
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] p-3 border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[#647783] dark:text-[#94A8B6]">{t(`بودجه هدف ${confidenceLevel} (E[C]+Zσ)`, `Authorized ${confidenceLevel} Budget`)}</div>
                <div className="font-mono-tabular font-bold text-sm text-emerald-700 dark:text-emerald-300 mt-0.5">
                  {tornadoRes.targetBudget.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/30 dark:bg-[#0B1722] p-4 space-y-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#173B59] dark:text-white">
                {t('سطح اطمینان بودجه (Z-Score)', 'Confidence Level')}
              </span>
              <div className="flex gap-1.5">
                {(['P80', 'P90'] as const).map((lvl) => (
                  <button
 key={lvl}
 type="button"
 onClick={() => setConfidenceLevel(lvl)}
 className={`px-3 py-1 rounded-md border font-mono-tabular font-bold cursor-pointer ${
 confidenceLevel === lvl
 ? 'bg-[#173B59] text-white border-[#173B59] dark:bg-[#1F4E75] dark:text-white dark:border-[#64B5FF]'
 : 'bg-white dark:bg-[#122333] border-[#647783]/25 text-[#173B59] dark:text-white'
 }`}
 >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span>{t('نوسان ریسک آرماتور و فولاد %', 'Rebar Swing %')}</span>
                <span className="font-mono-tabular font-bold">{rebarSwingPct}% (Base {rebarBase.toLocaleString()})</span>
              </div>
              <input type="range" min={5} max={45} step={1} value={rebarSwingPct} onChange={(e) => setRebarSwingPct(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span>{t('نوسان ریسک تأسیسات MEP و نما %', 'MEP/Envelope Swing %')}</span>
                <span className="font-mono-tabular font-bold">{mepSwingPct}% (Base {mepBase.toLocaleString()})</span>
              </div>
              <input type="range" min={5} max={40} step={1} value={mepSwingPct} onChange={(e) => setMepSwingPct(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span>{t('نوسان ریسک بتن و سیمان %', 'Concrete Swing %')}</span>
                <span className="font-mono-tabular font-bold">{concSwingPct}% (Base {concBase.toLocaleString()})</span>
              </div>
              <input type="range" min={5} max={35} step={1} value={concSwingPct} onChange={(e) => setConcSwingPct(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span>{t('نوسان ریسک دستمزد و راندمان %', 'Crew/Output Swing %')}</span>
                <span className="font-mono-tabular font-bold">{laborSwingPct}% (Base {laborBase.toLocaleString()})</span>
              </div>
              <input type="range" min={5} max={40} step={1} value={laborSwingPct} onChange={(e) => setLaborSwingPct(Number(e.target.value))} className="w-full accent-[#173B59] dark:accent-[#007AFF]" />
            </label>
          </div>
        </div>
      )}
    </section>
  );
};
