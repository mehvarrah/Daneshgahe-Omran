import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calculator,
  CheckCircle2,
  Compass,
  Layers,
  Ruler,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  computeFac10DashboardSnapshot,
  toggleFac10WorkshopDone,
} from '../../lib/construction/fac10_progress';
import {
  solveBbsSchedule,
  solveConcreteAndFormworkQto,
  solveMasonryQtoWithThreshold,
  type RebarHookType,
} from '../../lib/construction/fac10_engineering_solvers';

export type ConstructionTakeoffTab =
  | 'blueprint_grid'
  | 'concrete_bbs_qto'
  | 'steel_arch_deductions'
  | 'infra_mep_qto';

interface ConstructionTakeoffLabProps {
  langMode: LangMode;
  defaultTab?: ConstructionTakeoffTab;
  onOpenCalculatorMode?: () => void;
  embeddedInWorkshop?: boolean;
}

interface DiscrepancyCase {
  id: string;
  itemCode: string;
  titleFa: string;
  titleEn: string;
  submittedLineFa: string;
  submittedLineEn: string;
  hasError: boolean;
  diagnosisFa: string;
  diagnosisEn: string;
  correctionFa: string;
  correctionEn: string;
}

const DISCREPANCY_CASES: DiscrepancyCase[] = [
  {
    id: 'disc_beam_depth',
    itemCode: 'QTO-01',
    titleFa: 'عمق بتن و قالب جان تیر زیر دال سقف',
    titleEn: 'Beam Concrete & Side Formwork Depth Beneath Slab',
    submittedLineFa:
      'تیر B1 با ابعاد کل مقطع 35×50 cm و دال سقف همجوار به ضخامت 15 cm: حجم بتن تیر تمام ارتفاع 0.50 m در کل طول محور آکس تا آکس حساب شده است.',
    submittedLineEn:
      'Beam B1 (35×50 cm overall) supporting a 15 cm slab: concrete billed using full 0.50 m depth across center-to-center axis length without deducting slab or column overlaps.',
    hasError: true,
    diagnosisFa:
      'مغایرت دوباره‌شماری گره (Double-Counting): حجم تلاقی سقف با فوقانی تیر و همچنین محل اتصال تیر به داخل ستون‌ها دو بار محاسبه شده است.',
    diagnosisEn:
      'Overlap double-counting error: the top 15 cm slab zone and column core intersections are billed twice.',
    correctionFa:
      'باید ارتفاع خالص ساقه زیر دال (50 − 15 = 35 cm) برای ساق تیر و طول آزاد بین برِ ستون‌ها (Clear Span) ملاک ریزمتره باشد.',
    correctionEn:
      'Bill clear span between column faces and deduct slab thickness from hanging beam web depth (50 − 15 = 35 cm).',
  },
  {
    id: 'disc_earthwork_bcm',
    itemCode: 'QTO-02',
    titleFa: 'تطبیق حجم گودبرداری با ظرفیت حمل کمپرسی',
    titleEn: 'Matching Cut Volume to Dump Truck Capacity',
    submittedLineFa:
      'حجم درجا از نقشه (BCM) = 480 m³ است. پیمانکار با فرض تورم 25٪ خاک، عدد 480 m³ را مستقیماً بر ظرفیت 16 m³ کامیون تقسیم کرده و دقیقاً 30 سرویس کامیون برآورد کرده است.',
    submittedLineEn:
      'In-situ pit volume (BCM) = 480 m³ with 25% soil swell. Contractor divided 480 m³ directly by 16 m³ truck bed to claim 30 truck trips.',
    hasError: true,
    diagnosisFa:
      'خطای تبدیل حالت خاک (BCM vs LCM): خاک داخل لگن کامیون متورم (سست) است و حجم 480 × 1.25 = 600 m³ (LCM) را اشغال می‌کند.',
    diagnosisEn:
      'Volume-state mismatch error: excavated soil swells to 480 × 1.25 = 600 LCM inside dump trucks.',
    correctionFa:
      'تعداد صحیح سرویس کامیون برابر 600 / 16 = 37.5 (عملاً 38 سرویس) است؛ یعنی ۲۵٪ کم‌برآورد رخ داده بود.',
    correctionEn:
      'Actual haul trips equal 600 / 16 = 37.5 (38 trips) — contractor underestimated fleet trips by 25%.',
  },
  {
    id: 'disc_rebar_lap',
    itemCode: 'QTO-03',
    titleFa: 'وزن شاخه آرماتور Φ16 با طول برش 6.0 m',
    titleEn: 'Unit Mass Verification for Φ16 Straight Segment',
    submittedLineFa:
      'برای ۵۰ عدد میلگرد صاف Φ16 به طول 6.0 m، وزن واحد 1.578 kg/m و وزن کل برابر 50 × 6.0 × 1.578 = 473.4 kg درج شده است.',
    submittedLineEn:
      'For 50 straight Φ16 bars at 6.0 m cut length, unit weight 16²/162.2 = 1.578 kg/m yields 50 × 6.0 × 1.578 = 473.4 kg.',
    hasError: false,
    diagnosisFa:
      'مورد سالم و دقیق: فرمول d²/162.2 = 256/162.2 = 1.578 kg/m و ضرب تعداد × طول برش × وزن واحد بدون خطاست.',
    diagnosisEn:
      'Audited and accurate: d²/162.2 = 1.578 kg/m multiplied by count × cut length yields 473.4 kg cleanly.',
    correctionFa:
      'نیاز به اصلاح عددی ندارد؛ تنها در مرحله جمع کل BBS بررسی شود که قلاب‌ها و وصله همپوشانی (Lap Splice) در طول برش نقشه لحاظ شده باشند.',
    correctionEn:
      'Calculation verified clean; simply confirm cut length already includes design hook/lap allowances.',
  },
];

export const ConstructionTakeoffLab: React.FC<ConstructionTakeoffLabProps> = ({
  langMode,
  defaultTab = 'blueprint_grid',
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

  const [activeTab, setActiveTab] = useState<ConstructionTakeoffTab>(defaultTab);

  // Tab 1: Coordinated Blueprint Layer & Unit Verifier
  const [layerStruct, setLayerStruct] = useState(true);
  const [layerArch, setLayerArch] = useState(true);
  const [layerMep, setLayerMep] = useState(true);
  const [selectedClashPoint, setSelectedClashPoint] = useState<'beam_sleeve' | 'window_lintel' | 'footing_pad'>('beam_sleeve');
  const [unitMeters, setUnitMeters] = useState(4.2);

  // Tab 2: Workshop 1 Concrete, Formwork, Earthwork & Rebar BBS
  const [colCount, setColCount] = useState(12);
  const [colSideCm, setColSideCm] = useState(45);
  const [clearHeightM, setClearHeightM] = useState(3.2);
  const [beamTotalLenM, setBeamTotalLenM] = useState(96);
  const [beamWidthCm, setBeamWidthCm] = useState(35);
  const [beamTotalDepthCm, setBeamTotalDepthCm] = useState(50);
  const [slabAreaM2, setSlabAreaM2] = useState(192);
  const [slabThickCm, setSlabThickCm] = useState(15);
  const [concreteWastePct, setConcreteWastePct] = useState(4);
  const [deductJointOverlaps, setDeductJointOverlaps] = useState(true);
  const [soilBankM3, setSoilBankM3] = useState(320);
  const [soilSwellPct, setSoilSwellPct] = useState(25);
  const [soilShrinkPct, setSoilShrinkPct] = useState(12);

  // BBS Quick Line Check (including Φ8/Φ10 Ch.07 light stirrup band + ACI 318/Code 9 standard hooks)
  const [bbsDiaMm, setBbsDiaMm] = useState<8 | 10 | 12 | 16 | 20 | 25>(16);
  const [bbsBarCount, setBbsBarCount] = useState(85);
  const [bbsCutLenM, setBbsCutLenM] = useState(6.4);
  const [bbsLapAddM, setBbsLapAddM] = useState(0.65);
  const [bbsHookType, setBbsHookType] = useState<RebarHookType>('90_deg');
  const [bbsHookEnds, setBbsHookEnds] = useState<0 | 1 | 2>(2);

  // Discrepancy audit interactive answers
  const [auditedCases, setAuditedCases] = useState<Record<string, 'flagged_error' | 'marked_ok'>>({});
  const [wsDone, setWsDone] = useState(() =>
    computeFac10DashboardSnapshot().completedWorkshopIds.includes('ws_01_qto')
  );

  // Tab 3: Steel Plate/Profile & Architectural Masonry Deductions
  const [plateWmm, setPlateWmm] = useState(420);
  const [plateHmm, setPlateHmm] = useState(320);
  const [plateThickMm, setPlateThickMm] = useState(20);
  const [plateCount, setPlateCount] = useState(16);
  const [plateCutScrapPct, setPlateCutScrapPct] = useState(8);

  const [wallLenM, setWallLenM] = useState(24);
  const [wallHeightM, setWallHeightM] = useState(3.0);
  const [openingCount, setOpeningCount] = useState(3);
  const [openingW_M, setOpeningW_M] = useState(1.8);
  const [openingH_M, setOpeningH_M] = useState(1.5);
  const [deductOpenings, setDeductOpenings] = useState(true);
  const [smallOpeningThresholdM2, setSmallOpeningThresholdM2] = useState(0.5);
  const [masonryWastePct, setMasonryWastePct] = useState(5);

  // Tab 4: Infrastructure & MEP Technical Office QTO
  const [roadLenM, setRoadLenM] = useState(250);
  const [roadWidthM, setRoadWidthM] = useState(11.0);
  const [asphaltThickCm, setAsphaltThickCm] = useState(6.0);
  const [asphaltDensityTonM3, setAsphaltDensityTonM3] = useState(2.35);

  const [ductPerimeterM, setDuctPerimeterM] = useState(2.2);
  const [ductRunM, setDuctRunM] = useState(48);
  const [ductSheetKgM2, setDuctSheetKgM2] = useState(7.85);
  const [ductWastagePct, setDuctWastagePct] = useState(12);

  // Concrete & Formwork Computations (via pure verified engineering solver)
  const concreteCalc = useMemo(() => {
    const qto = solveConcreteAndFormworkQto({
      colCount,
      colWidthCm: colSideCm,
      colHeightM: clearHeightM,
      beamTotalLenM,
      beamWidthCm,
      beamTotalDepthCm,
      slabAreaM2,
      slabThickCm,
      concreteWastePct,
      deductJointOverlaps,
    });

    const grossQto = solveConcreteAndFormworkQto({
      colCount,
      colWidthCm: colSideCm,
      colHeightM: clearHeightM,
      beamTotalLenM,
      beamWidthCm,
      beamTotalDepthCm,
      slabAreaM2,
      slabThickCm,
      concreteWastePct,
      deductJointOverlaps: false,
    });

    const overlapDiffM3 = Math.max(0, grossQto.totalConcreteM3 - qto.totalConcreteM3);

    // Earthwork conversions
    const lcmM3 = soilBankM3 * (1 + soilSwellPct / 100);
    const ccmM3 = soilBankM3 * Math.max(0.5, 1 - soilShrinkPct / 100);

    // BBS math with ACI 318 / Code 9 seismic hooks & Iranian Ch. 07 diameter band split
    const bbs = solveBbsSchedule([
      {
        id: 'main_line',
        labelFa: 'قلم آرماتور',
        labelEn: 'Rebar Line',
        diaMm: bbsDiaMm,
        count: bbsBarCount,
        netLengthM: bbsCutLenM,
        hookType: bbsHookType,
        hookEnds: bbsHookEnds,
        extraLapM: bbsLapAddM,
      },
    ]);
    const row = bbs.rows[0];
    const steelIntensityKgM3 = qto.totalConcreteM3 > 0 ? bbs.totalWeightKg / qto.totalConcreteM3 : 0;

    return {
      colVol: qto.colVolM3,
      beamVol: qto.beamVolM3,
      slabVol: qto.slabVolM3,
      netTotalM3: qto.totalConcreteM3,
      grossOverlapVolM3: grossQto.totalConcreteM3,
      overlapDiffM3,
      orderTotalM3: qto.orderConcreteM3,
      totalFormworkM2: qto.totalFormM2,
      overlapDeductedM2: qto.overlapDeductedM2,
      isHiddenOrFlatBeam: qto.isHiddenOrFlatBeam,
      lcmM3,
      ccmM3,
      unitMassKgM: row.kgPerM,
      hookAllowanceEachM: row.hookAllowanceEachM,
      effectiveCutM: row.cutLengthM,
      bbsTotalKg: bbs.totalWeightKg,
      needsStockSplice: row.needsStockSplice,
      chapter07Tier: row.chapter07Tier,
      steelIntensityKgM3,
    };
  }, [
    colCount,
    colSideCm,
    clearHeightM,
    beamTotalLenM,
    beamWidthCm,
    beamTotalDepthCm,
    slabAreaM2,
    slabThickCm,
    concreteWastePct,
    deductJointOverlaps,
    soilBankM3,
    soilSwellPct,
    soilShrinkPct,
    bbsDiaMm,
    bbsBarCount,
    bbsCutLenM,
    bbsLapAddM,
    bbsHookType,
    bbsHookEnds,
  ]);

  const steelArchCalc = useMemo(() => {
    const grossPlateAreaM2 = (plateWmm / 1000) * (plateHmm / 1000);
    const singlePlateKg = grossPlateAreaM2 * (plateThickMm / 1000) * 7850;
    const totalPlateNetKg = singlePlateKg * plateCount;
    const totalPlateGrossKg = totalPlateNetKg * (1 + plateCutScrapPct / 100);

    const masonry = solveMasonryQtoWithThreshold({
      wallLenM,
      wallHeightM,
      openingCount: deductOpenings ? openingCount : 0,
      openingWidthM: openingW_M,
      openingHeightM: openingH_M,
      smallOpeningThresholdM2,
    });
    const orderWallM2 = masonry.netWallAreaM2 * (1 + masonryWastePct / 100);

    return {
      singlePlateKg,
      totalPlateNetKg,
      totalPlateGrossKg,
      grossWallM2: masonry.grossAreaM2,
      singleOpeningAreaM2: masonry.singleOpeningAreaM2,
      openingsM2: masonry.deductedOpeningsAreaM2,
      smallOpeningExempt: deductOpenings && masonry.smallOpeningExempt,
      netWallM2: masonry.netWallAreaM2,
      orderWallM2,
    };
  }, [
    plateWmm,
    plateHmm,
    plateThickMm,
    plateCount,
    plateCutScrapPct,
    wallLenM,
    wallHeightM,
    openingCount,
    openingW_M,
    openingH_M,
    deductOpenings,
    smallOpeningThresholdM2,
    masonryWastePct,
  ]);

  const infraMepCalc = useMemo(() => {
    const roadAreaM2 = roadLenM * roadWidthM;
    const asphaltVolM3 = roadAreaM2 * (asphaltThickCm / 100);
    const asphaltTons = asphaltVolM3 * asphaltDensityTonM3;

    const ductNetAreaM2 = ductPerimeterM * ductRunM;
    const ductNetKg = ductNetAreaM2 * ductSheetKgM2;
    const ductOrderKg = ductNetKg * (1 + ductWastagePct / 100);

    return {
      roadAreaM2,
      asphaltVolM3,
      asphaltTons,
      ductNetAreaM2,
      ductNetKg,
      ductOrderKg,
    };
  }, [
    roadLenM,
    roadWidthM,
    asphaltThickCm,
    asphaltDensityTonM3,
    ductPerimeterM,
    ductRunM,
    ductSheetKgM2,
    ductWastagePct,
  ]);

  const TABS: { id: ConstructionTakeoffTab; labelFa: string; labelEn: string }[] = [
    {
      id: 'blueprint_grid',
      labelFa: '۱. نقشه‌خوانی هماهنگ و واحدها',
      labelEn: '1. Blueprints & Units',
    },
    {
      id: 'concrete_bbs_qto',
      labelFa: '۲. کارگاه ۱: بتن، قالب، خاک و BBS',
      labelEn: '2. Workshop 1: Concrete & BBS',
    },
    {
      id: 'steel_arch_deductions',
      labelFa: '۳. فولاد، نازک‌کاری و کسورات',
      labelEn: '3. Steel & Opening Deductions',
    },
    {
      id: 'infra_mep_qto',
      labelFa: '۴. راه، ترانشه و تأسیسات MEP',
      labelEn: '4. Civil Infra & MEP QTO',
    },
  ];

  const handleToggleWorkshopDone = () => {
    toggleFac10WorkshopDone('ws_01_qto');
    setWsDone(computeFac10DashboardSnapshot().completedWorkshopIds.includes('ws_01_qto'));
  };

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] rounded-2xl p-5 sm:p-6 space-y-6"
    >
      {/* Clean Header without pill clutter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#647783]/15 dark:border-[#243B4E]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
            <span className="font-semibold text-[#0066D6] dark:text-[#64B5FF]">
              {embeddedInWorkshop
                ? t('کارگاه عملی ۱ · متره کامل ساختمان', 'Workshop 1 · Full Building Quantity Take-Off')
                : t('آزمایشگاه تعاملی مسیر B · متره و نقشه‌خوانی', 'Interactive Track B Lab · Blueprints & QTO')}
            </span>
            <span aria-hidden="true">·</span>
            <span>CM-201 — CM-204</span>
            <span aria-hidden="true">·</span>
            <span>{t('داده‌های آموزشی فرضی', 'Hypothetical Training Data')}</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#173B59] dark:text-white">
            {t(
              'میز کار مهندس دفتر فنی: نقشه‌خوانی، کنترل همپوشانی گره، لیست‌وفر آرماتور و کشف مغایرت',
              'Technical Office QTO Workbench: Blueprint Layers, Joint Overlap Audit, BBS & Discrepancy Lab'
            )}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenCalculatorMode && (
            <button
 type="button"
 onClick={onOpenCalculatorMode}
 className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#173B59]/25 dark:border-[#64B5FF]/40 text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:border-[#007AFF]/65 cursor-pointer whitespace-nowrap"
 >
              <Calculator className="w-3.5 h-3.5 shrink-0" />
              <span>{t('آزمایشگاه متره بتن و میلگرد', 'Open Take-Off Lab')}</span>
            </button>
          )}
          <button
 type="button"
 onClick={handleToggleWorkshopDone}
 className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
 wsDone
 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
 : 'border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-white'
 }`}
 >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>
              {wsDone
                ? t('کارگاه ۱ تکمیل و ثبت شد', 'Workshop 1 Recorded Done')
                : t('ثبت انجام کارگاه ۱', 'Record Workshop 1 Practiced')}
            </span>
          </button>
        </div>
      </div>

      {/* Segmented Interactive Tab Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F4F6F8] dark:bg-[#0B1722] rounded-xl border border-[#647783]/15 dark:border-[#243B4E]">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 isActive
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white shadow-xs'
 : 'text-[#4A6170] dark:text-[#94A8B6] hover:text-[#173B59] dark:hover:text-white'
 }`}
 >
              {uiLang === 'fa' ? tab.labelFa : tab.labelEn}
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* TAB 1: COORDINATED BLUEPRINT GRID & UNIT CONVERSIONS (CM-201)     */}
      {/* ================================================================= */}
      {activeTab === 'blueprint_grid' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Interactive Blueprint Stage */}
          <div className="lg:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 flex flex-col justify-between space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-[#007AFF]" />
                <span>{t('پلان هماهنگ آموزشی: آکس‌های A-C × ۱-۲', 'Educational Coordinated Grid Plan: Axes A–C × 1–2')}</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
 type="button"
 onClick={() => setLayerStruct((v) => !v)}
 className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer ${
 layerStruct
 ? 'border-sky-600/40 bg-sky-500/10 text-sky-800 dark:text-sky-300'
 : 'border-[#647783]/25 text-[#647783]'
 }`}
 >
                  {t('لایه سازه (S)', 'Structural (S)')}
                </button>
                <button
 type="button"
 onClick={() => setLayerArch((v) => !v)}
 className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer ${
 layerArch
 ? 'border-[#007AFF]/45 bg-[#007AFF]/12 hover:bg-[#007AFF]/18 text-amber-800 dark:text-amber-300'
 : 'border-[#647783]/25 text-[#647783]'
 }`}
 >
                  {t('لایه معماری (A)', 'Arch (A)')}
                </button>
                <button
 type="button"
 onClick={() => setLayerMep((v) => !v)}
 className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer ${
 layerMep
 ? 'border-emerald-600/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
 : 'border-[#647783]/25 text-[#647783]'
 }`}
 >
                  {t('تأسیسات (MEP)', 'MEP Layer')}
                </button>
              </div>
            </div>

            <svg
              viewBox="0 0 560 280"
              className="w-full h-auto rounded-lg bg-white dark:bg-[#0F1E2E] border border-[#647783]/15 dark:border-[#243B4E]"
              role="img"
              aria-label={t('نقشه هماهنگ سازه و معماری و تاسیسات', 'Coordinated structural architectural MEP plan')}
            >
              {/* Grid lines A, B, C and 1, 2 */}
              {[90, 280, 470].map((x, idx) => (
                <g key={`vx-${idx}`}>
                  <line x1={x} y1={34} x2={x} y2={252} stroke="#94A3B8" strokeDasharray="4 4" strokeWidth={1} />
                  <circle cx={x} cy={22} r={11} fill="none" stroke="#173B59" strokeWidth={1.3} />
                  <text x={x} y={26} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#475569">
                    {['A', 'B', 'C'][idx]}
                  </text>
                </g>
              ))}
              {[75, 220].map((y, idx) => (
                <g key={`hy-${idx}`}>
                  <line x1={55} y1={y} x2={520} y2={y} stroke="#94A3B8" strokeDasharray="4 4" strokeWidth={1} />
                  <circle cx={34} cy={y} r={11} fill="none" stroke="#173B59" strokeWidth={1.3} />
                  <text x={34} y={y + 4} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#475569">
                    {idx + 1}
                  </text>
                </g>
              ))}

              {/* Architectural Masonry Walls + Window Opening W1 */}
              {layerArch && (
                <g opacity={0.9}>
                  <rect x={90} y={71} width={380} height={8} fill="#007AFF" fillOpacity={0.28} stroke="#007AFF" strokeWidth={1} />
                  <rect x={90} y={216} width={110} height={8} fill="#007AFF" fillOpacity={0.28} stroke="#007AFF" strokeWidth={1} />
                  {/* Window W1 */}
                  <rect
                    x={200}
                    y={214}
                    width={70}
                    height={12}
                    fill="#E0F2FE"
                    stroke="#0284C7"
                    strokeWidth={1.5}
                    className="cursor-pointer"
                    onClick={() => setSelectedClashPoint('window_lintel')}
                  />
                  <text x={235} y={244} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#0369A1">
                    W1 (1.80×1.50 m)
                  </text>
                  <rect x={270} y={216} width={200} height={8} fill="#007AFF" fillOpacity={0.28} stroke="#007AFF" strokeWidth={1} />
                </g>
              )}

              {/* Structural Columns C1, Footings F1, and Beams B1/B2 */}
              {layerStruct && (
                <g>
                  {/* Beams */}
                  <rect x={90} y={67} width={380} height={16} fill="#0284C7" fillOpacity={0.14} stroke="#0284C7" strokeWidth={1.2} />
                  <rect x={82} y={75} width={16} height={145} fill="#0284C7" fillOpacity={0.14} stroke="#0284C7" strokeWidth={1.2} />
                  <rect x={272} y={75} width={16} height={145} fill="#0284C7" fillOpacity={0.14} stroke="#0284C7" strokeWidth={1.2} />
                  <rect x={462} y={75} width={16} height={145} fill="#0284C7" fillOpacity={0.14} stroke="#0284C7" strokeWidth={1.2} />
                  <text x={185} y={61} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#0369A1">
                    B1 (35×50 cm)
                  </text>

                  {/* Isolated Footings + Columns */}
                  {[90, 280, 470].map((cx) =>
                    [75, 220].map((cy) => (
                      <g key={`col-${cx}-${cy}`}>
                        <rect
                          x={cx - 18}
                          y={cy - 18}
                          width={36}
                          height={36}
                          fill="none"
                          stroke="#64748B"
                          strokeDasharray="2 2"
                          strokeWidth={1}
                          className="cursor-pointer"
                          onClick={() => setSelectedClashPoint('footing_pad')}
                        />
                        <rect
                          x={cx - 8}
                          y={cy - 8}
                          width={16}
                          height={16}
                          fill="#173B59"
                          stroke="#0F172A"
                          strokeWidth={1}
                        />
                      </g>
                    ))
                  )}
                </g>
              )}

              {/* MEP Sleeve & Riser Shaft */}
              {layerMep && (
                <g
                  className="cursor-pointer"
                  onClick={() => setSelectedClashPoint('beam_sleeve')}
                >
                  <line x1={330} y1={52} x2={330} y2={200} stroke="#059669" strokeWidth={3} />
                  <circle cx={330} cy={75} r={10} fill="#DC2626" fillOpacity={0.18} stroke="#DC2626" strokeWidth={1.8} />
                  <text x={388} y={55} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#DC2626">
                    ▲ MEP Sleeve Clash
                  </text>
                  <rect x={316} y={135} width={28} height={22} fill="#10B981" fillOpacity={0.22} stroke="#059669" strokeWidth={1.3} />
                  <text x={330} y={171} textAnchor="middle" fontSize={9.5} fill="#047857">
                    Riser 60×40 cm
                  </text>
                </g>
              )}
            </svg>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
              <span>{t('کلیک روی نقاط خطای پلان برای ممیزی هماهنگی:', 'Click plan hotspots to inspect coordination rules:')}</span>
              <button
 type="button"
 onClick={() => setSelectedClashPoint('beam_sleeve')}
 className={`px-2 py-0.5 rounded border text-[11px] cursor-pointer ${
 selectedClashPoint === 'beam_sleeve'
 ? 'border-[#173B59] bg-[#173B59] hover:bg-[#1F4E75] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'border-[#647783]/25'
 }`}
 >
                {t('تداخل غلاف MEP در تیر', 'Beam MEP Sleeve')}
              </button>
              <button
 type="button"
 onClick={() => setSelectedClashPoint('window_lintel')}
 className={`px-2 py-0.5 rounded border text-[11px] cursor-pointer ${
 selectedClashPoint === 'window_lintel'
 ? 'border-[#173B59] bg-[#173B59] hover:bg-[#1F4E75] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'border-[#647783]/25'
 }`}
 >
                {t('بازشو W1 و نعل‌درگاه', 'Window W1 & Lintel')}
              </button>
              <button
 type="button"
 onClick={() => setSelectedClashPoint('footing_pad')}
 className={`px-2 py-0.5 rounded border text-[11px] cursor-pointer ${
 selectedClashPoint === 'footing_pad'
 ? 'border-[#173B59] bg-[#173B59] hover:bg-[#1F4E75] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'border-[#647783]/25'
 }`}
 >
                {t('همپوشانی پی و ستون', 'Footing–Column Datum')}
              </button>
            </div>
          </div>

          {/* Right Deck: Diagnostic Explanation & Dimensional Hygiene */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-2.5">
              <div className="text-xs font-bold text-[#0066D6] dark:text-[#64B5FF] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {selectedClashPoint === 'beam_sleeve' &&
                    t('نکته هماهنگی سازه–تأسیسات (MEP Penetration)', 'Structural–MEP Sleeve Clash Check')}
                  {selectedClashPoint === 'window_lintel' &&
                    t('هماهنگی معماری و متره دیوارچینی (کسورات بازشو)', 'Architectural Wall & Opening Deduction Rule')}
                  {selectedClashPoint === 'footing_pad' &&
                    t('تراز کف پی، بتن مگر و ارتفاع شروع ستون', 'Footing Top Datum & Column Clear Height')}
                </span>
              </div>
              <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                {selectedClashPoint === 'beam_sleeve' &&
                  t(
                    'عبور لوله فاضلاب یا داکت از وسط تیر بتنی B1 پیش از بتن‌ریزی نیازمند صدور RFI به طراح سازه، کنترل برش تیر و نصب غلاف فولادی است؛ سوراخ‌کاری پس از اجرا (Coring) باعث تضعیف میلگرد و هزینه مضاعف می‌شود.',
                    'Passing piping through Beam B1 requires a pre-pour RFI to the structural designer for shear verification and sleeve placement; post-pour coring damages tension/shear bars.'
                  )}
                {selectedClashPoint === 'window_lintel' &&
                  t(
                    'در متره دیوارچینی، ابعاد بازشو (W1 = 1.80×1.50 m) طبق نقشه معماری بررسی می‌شود تا مشخص شود آیا سطح بازشو کسر می‌گردد و نعل‌درگاه بتنی/فولادی بالای آن به‌طور جداگانه متره شده یا خیر.',
                    'Architectural schedules govern opening W1 (1.80×1.50 m): apply contractual deduction thresholds and verify separate take-off of lintel beams above the opening.'
                  )}
                {selectedClashPoint === 'footing_pad' &&
                  t(
                    'ستون طبقه همکف در متره دقیق از «تراز روی پی (TOF)» تا «تراز زیر دال/تیر» محاسبه می‌شود؛ همچنین زیر پی به عمق حدود ۱۰ سانتی‌متر بتن مگر و خاک‌برداری فراتر از لبه پی برای فضای کار قالب‌بندی لحاظ می‌گردد.',
                    'Ground columns measure strictly from Top-of-Footing (TOF) to soffit of slab/beam; pit excavation extends beyond footing edges for formwork working clearance and 10 cm blinding concrete.'
                  )}
              </p>
            </div>

            {/* Dimensional & SI Unit Hygiene Sandbox */}
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                  <Ruler className="w-4 h-4 text-[#007AFF]" />
                  <span>{t('تحلیل ابعادی و تبدیل واحد سریع دفتر فنی', 'Technical Office Dimensional Unit Checker')}</span>
                </span>
              </div>
              <div>
                <label className="flex justify-between text-xs text-[#4A6170] dark:text-[#94A8B6] mb-1">
                  <span>{t('بُعد مبنای نقشه (متر)', 'Drawing Reference Span (m)')}</span>
                  <span className="font-mono-tabular font-bold text-[#173B59] dark:text-white">
                    {unitMeters.toFixed(2)} m
                  </span>
                </label>
                <input
                  type="range"
                  min={0.5}
                  max={12}
                  step={0.1}
                  value={unitMeters}
                  onChange={(e) => setUnitMeters(Number(e.target.value))}
                  className="w-full accent-[#173B59] dark:accent-[#007AFF]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center font-mono-tabular">
                <div className="p-2 rounded-lg bg-[#F4F6F8] dark:bg-[#122333]">
                  <div className="text-[11px] text-[#647783]">{t('سانتی‌متر', 'cm')}</div>
                  <div className="text-sm font-bold text-[#173B59] dark:text-white">
                    {(unitMeters * 100).toFixed(0)} cm
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-[#F4F6F8] dark:bg-[#122333]">
                  <div className="text-[11px] text-[#647783]">{t('میلی‌متر', 'mm')}</div>
                  <div className="text-sm font-bold text-[#173B59] dark:text-white">
                    {(unitMeters * 1000).toFixed(0)} mm
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-[#F4F6F8] dark:bg-[#122333]">
                  <div className="text-[11px] text-[#647783]">{t('مکعب فرضی', 'm³ cube')}</div>
                  <div className="text-sm font-bold text-[#173B59] dark:text-white">
                    {Math.pow(unitMeters, 3).toFixed(1)} m³
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: WORKSHOP 1 — CONCRETE, FORMWORK, EARTHWORK & REBAR BBS     */}
      {/* ================================================================= */}
      {activeTab === 'concrete_bbs_qto' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Input Parameters */}
            <div className="lg:col-span-5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#007AFF]" />
                  <span>{t('ابعاد طبقه آموزشی و پارامترهای خاک', 'Educational Story Geometry & Soil Inputs')}</span>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="text-[#4A6170] dark:text-[#94A8B6]">{t('تعداد ستون (عدد)', 'Columns (count)')}</span>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={colCount}
                    onChange={(e) => setColCount(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#4A6170] dark:text-[#94A8B6]">{t('بُعد ستون مربعی (cm)', 'Col Side (cm)')}</span>
                  <input
                    type="number"
                    min={25}
                    max={120}
                    value={colSideCm}
                    onChange={(e) => setColSideCm(Math.max(20, Number(e.target.value) || 20))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#4A6170] dark:text-[#94A8B6]">{t('ارتفاع آزاد ستون (m)', 'Clear Height (m)')}</span>
                  <input
                    type="number"
                    min={2}
                    max={8}
                    step={0.1}
                    value={clearHeightM}
                    onChange={(e) => setClearHeightM(Math.max(1.5, Number(e.target.value) || 1.5))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#4A6170] dark:text-[#94A8B6]">{t('طول آزاد تیرها (m)', 'Beams Clear Len (m)')}</span>
                  <input
                    type="number"
                    min={10}
                    max={400}
                    value={beamTotalLenM}
                    onChange={(e) => setBeamTotalLenM(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#4A6170] dark:text-[#94A8B6]">{t('عرض × ارتفاع کل تیر (cm)', 'Beam W×H (cm)')}</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="number"
                      min={20}
                      max={90}
                      value={beamWidthCm}
                      onChange={(e) => setBeamWidthCm(Math.max(15, Number(e.target.value) || 15))}
                      className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                      aria-label="Beam Width cm"
                    />
                    <input
                      type="number"
                      min={25}
                      max={120}
                      value={beamTotalDepthCm}
                      onChange={(e) => setBeamTotalDepthCm(Math.max(20, Number(e.target.value) || 20))}
                      className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                      aria-label="Beam Total Depth cm"
                    />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="text-[#4A6170] dark:text-[#94A8B6]">{t('مساحت × ضخامت دال (m², cm)', 'Slab Area & Thick')}</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="number"
                      min={20}
                      max={1500}
                      value={slabAreaM2}
                      onChange={(e) => setSlabAreaM2(Math.max(10, Number(e.target.value) || 10))}
                      className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                      aria-label="Slab Area m2"
                    />
                    <input
                      type="number"
                      min={10}
                      max={40}
                      value={slabThickCm}
                      onChange={(e) => setSlabThickCm(Math.max(8, Number(e.target.value) || 8))}
                      className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                      aria-label="Slab Thickness cm"
                    />
                  </div>
                </label>
              </div>

              <div className="pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] space-y-2">
                <label className="flex items-center justify-between gap-2 text-xs cursor-pointer">
                  <span className="font-semibold text-[#173B59] dark:text-white">
                    {t('کسر اشتراک دال از عمق تیر و گره‌ها (قاعده صحیح)', 'Deduct Beam–Slab Intersection (Correct QTO Rule)')}
                  </span>
                  <input
                    type="checkbox"
                    checked={deductJointOverlaps}
                    onChange={(e) => setDeductJointOverlaps(e.target.checked)}
                    className="w-4 h-4 accent-[#173B59] dark:accent-[#007AFF]"
                  />
                </label>
                <div>
                  <label className="flex justify-between text-xs text-[#4A6170] dark:text-[#94A8B6]">
                    <span>{t('ضریب پرت سفارش بتن آماده (%)', 'Ready-Mix Concrete Waste Margin (%)')}</span>
                    <span className="font-mono-tabular font-bold">{concreteWastePct}%</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.5}
                    value={concreteWastePct}
                    onChange={(e) => setConcreteWastePct(Number(e.target.value))}
                    className="w-full accent-[#173B59] dark:accent-[#007AFF]"
                  />
                </div>
              </div>

              {/* Earthwork BCM / LCM / CCM block */}
              <div className="pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] space-y-2 text-xs">
                <div className="font-bold text-[#173B59] dark:text-white">
                  {t('تبدیل حجم عملیات خاکی (BCM ↔ LCM ↔ CCM)', 'Earthwork State Conversion (BCM / LCM / CCM)')}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <label className="space-y-1">
                    <span className="text-[#647783]">{t('درجا BCM', 'Bank m³')}</span>
                    <input
                      type="number"
                      min={10}
                      max={5000}
                      value={soilBankM3}
                      onChange={(e) => setSoilBankM3(Math.max(10, Number(e.target.value) || 10))}
                      className="w-full px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#647783]">{t('تورم %', 'Swell %')}</span>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={soilSwellPct}
                      onChange={(e) => setSoilSwellPct(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#647783]">{t('انقباض %', 'Shrink %')}</span>
                    <input
                      type="number"
                      min={0}
                      max={35}
                      value={soilShrinkPct}
                      onChange={(e) => setSoilShrinkPct(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono-tabular pt-1">
                  <div className="p-2 rounded bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E]">
                    <div className="text-[11px] text-[#647783]">{t('سست (برای حمل)', 'Loose (LCM)')}</div>
                    <div className="font-bold text-[#173B59] dark:text-[#64B5FF]">{concreteCalc.lcmM3.toFixed(1)} LCM</div>
                  </div>
                  <div className="p-2 rounded bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E]">
                    <div className="text-[11px] text-[#647783]">{t('کوبیده‌شده (خاکریز)', 'Compacted (CCM)')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white">{concreteCalc.ccmM3.toFixed(1)} CCM</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Output BoQ Summary Table & BBS Calculator */}
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-[#173B59] dark:text-white">
                    {t('برگه خلاصه متره (BoQ Summary) و خطای همپوشانی', 'Bill of Quantities Summary & Overlap Error Check')}
                  </h4>
                  <span
                    className={`text-[11px] font-semibold ${
                      deductJointOverlaps
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {deductJointOverlaps
                      ? t('● کسر اشتراک گره رعایت شده است', '● Net Overlap Deduction Active')
                      : t(`▲ خطای دوباره‌شماری: +${concreteCalc.overlapDiffM3.toFixed(2)} m³`, `▲ Overlap Overbilling: +${concreteCalc.overlapDiffM3.toFixed(2)} m³`)}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-start border-collapse font-mono-tabular">
                    <thead>
                      <tr className="border-b border-[#647783]/20 dark:border-[#243B4E] text-[#647783] dark:text-[#94A8B6]">
                        <th className="py-2 pe-3 font-sans">{t('شرح قلم کاری', 'Work Item')}</th>
                        <th className="py-2 px-3">{t('واحد', 'Unit')}</th>
                        <th className="py-2 ps-3 text-end">{t('مقدار', 'Quantity')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#647783]/10 dark:divide-[#243B4E]/60">
                      <tr>
                        <td className="py-2 pe-3 font-sans text-[#173B59] dark:text-white">{t('بتن ستون‌ها (خالص)', 'Columns Concrete (Net)')}</td>
                        <td className="py-2 px-3 text-[#647783]">m³</td>
                        <td className="py-2 ps-3 text-end font-semibold">{concreteCalc.colVol.toFixed(2)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 pe-3 font-sans text-[#173B59] dark:text-white">{t('بتن ساقه تیرها', 'Beams Web Concrete')}</td>
                        <td className="py-2 px-3 text-[#647783]">m³</td>
                        <td className="py-2 ps-3 text-end font-semibold">{concreteCalc.beamVol.toFixed(2)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 pe-3 font-sans text-[#173B59] dark:text-white">{t('بتن دال سقف', 'Slab Concrete')}</td>
                        <td className="py-2 px-3 text-[#647783]">m³</td>
                        <td className="py-2 ps-3 text-end font-semibold">{concreteCalc.slabVol.toFixed(2)}</td>
                      </tr>
                      <tr className="bg-[#F4F6F8]/80 dark:bg-[#122333]">
                        <td className="py-2 pe-3 font-sans font-bold text-[#173B59] dark:text-white">{t('جمع بتن خالص نقشه‌ای (Net)', 'Total Net Blueprint Concrete')}</td>
                        <td className="py-2 px-3 text-[#647783]">m³</td>
                        <td className="py-2 ps-3 text-end font-bold text-[#173B59] dark:text-[#64B5FF]">{concreteCalc.netTotalM3.toFixed(2)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 pe-3 font-sans text-[#4A6170] dark:text-[#B9C8D3]">{t(`سفارش کارخانه با ${concreteWastePct}% پرت`, `Batching Order (+${concreteWastePct}% waste)`)}</td>
                        <td className="py-2 px-3 text-[#647783]">m³</td>
                        <td className="py-2 ps-3 text-end font-bold">{concreteCalc.orderTotalM3.toFixed(2)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 pe-3 font-sans text-[#173B59] dark:text-white">
                          {t(
                            `جمع سطح تماس قالب‌بندی (کسر دقیق همپوشانی: ${concreteCalc.overlapDeductedM2.toFixed(1)} m²)`,
                            `Total Contact Formwork (Exact Overlap Deducted: ${concreteCalc.overlapDeductedM2.toFixed(1)} m²)`
                          )}
                        </td>
                        <td className="py-2 px-3 text-[#647783]">m²</td>
                        <td className="py-2 ps-3 text-end font-bold">{concreteCalc.totalFormworkM2.toFixed(1)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Bar Bending Schedule (BBS) Sandbox with ACI 318 / Code 9 Hooks & Ch.07 Split */}
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#173B59] dark:text-white">
                    {t('لیست‌وفر آرماتور (BBS) با قلاب مبحث ۹ و تفکیک فصل ۰۷', 'Rebar BBS with ACI 318 / Code 9 Hooks & Ch. 07 Split')}
                  </span>
                  <span className="text-xs font-mono-tabular text-[#0066D6] dark:text-[#64B5FF] font-semibold">
                    w = {concreteCalc.unitMassKgM.toFixed(3)} kg/m ·{' '}
                    {concreteCalc.chapter07Tier === 'light_le10'
                      ? t('فصل ۰۷ سایز سبک (≤10mm)', 'Ch. 07 Light (≤10mm)')
                      : t('فصل ۰۷ سایز سنگین (≥12mm)', 'Ch. 07 Heavy (≥12mm)')}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  <label className="space-y-1">
                    <span className="text-[#647783]">{t('قطر میلگرد (mm)', 'Bar Dia (mm)')}</span>
                    <select
                      value={bbsDiaMm}
                      onChange={(e) => setBbsDiaMm(Number(e.target.value) as 8 | 10 | 12 | 16 | 20 | 25)}
                      className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] font-mono-tabular"
                    >
                      <option value={8}>Φ8 (خاموت ≤10)</option>
                      <option value={10}>Φ10 (خاموت ≤10)</option>
                      <option value={12}>Φ12 (اصلی ≥12)</option>
                      <option value={16}>Φ16 (اصلی ≥12)</option>
                      <option value={20}>Φ20 (اصلی ≥12)</option>
                      <option value={25}>Φ25 (اصلی ≥12)</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#647783]">{t('تعداد شاخه/قطعه', 'Bar Count')}</span>
                    <input
                      type="number"
                      min={1}
                      max={1000}
                      value={bbsBarCount}
                      onChange={(e) => setBbsBarCount(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#647783]">{t('طول خالص (m)', 'Base Cut (m)')}</span>
                    <input
                      type="number"
                      min={0.3}
                      max={15}
                      step={0.1}
                      value={bbsCutLenM}
                      onChange={(e) => setBbsCutLenM(Math.max(0.3, Number(e.target.value) || 0.3))}
                      className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#647783]">{t('نوع قلاب استاندارد (مبحث ۹)', 'Standard Hook (ACI 318)')}</span>
                    <select
                      value={bbsHookType}
                      onChange={(e) => setBbsHookType(e.target.value as RebarHookType)}
                      className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333]"
                    >
                      <option value="none">{t('بدون قلاب (0)', 'None (0)')}</option>
                      <option value="90_deg">{t('قلاب ۹۰° (12 d_b)', '90° Hook (12 d_b)')}</option>
                      <option value="135_seismic">{t('قلاب لرزه‌ای ۱۳۵° (max 6d, 75mm)', '135° Seismic (max 6d, 75mm)')}</option>
                      <option value="180_deg">{t('قلاب ۱۸۰° (max 4d, 65mm)', '180° Hook (max 4d, 65mm)')}</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#647783]">{t('تعداد سر قلاب', 'Hook Ends')}</span>
                    <select
                      value={bbsHookEnds}
                      onChange={(e) => setBbsHookEnds(Number(e.target.value) as 0 | 1 | 2)}
                      className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] font-mono-tabular"
                    >
                      <option value={0}>0</option>
                      <option value={1}>1</option>
                      <option value={2}>2</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#647783]">{t('اضافه وصله (m)', 'Extra Lap (m)')}</span>
                    <input
                      type="number"
                      min={0}
                      max={3}
                      step={0.05}
                      value={bbsLapAddM}
                      onChange={(e) => setBbsLapAddM(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#122333] font-mono-tabular"
                    />
                  </label>
                </div>

                {concreteCalc.needsStockSplice && (
                  <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-300/60 dark:border-amber-800/50 rounded-lg px-2.5 py-1.5">
                    {t(
                      '▲ طول برش بیش از ۱۲ متر (شاخه استاندارد کارخانه) است؛ الزاماً طول وصله پوششی/کوپلر باید در ریزمتره و نقشه کارگاهی لحاظ شود.',
                      '▲ Cut length exceeds 12.0 m standard stock bar; mandatory lap splice or mechanical coupler must be detailed.'
                    )}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 font-mono-tabular text-center pt-1">
                  <div className="p-2.5 rounded-lg bg-[#F4F6F8] dark:bg-[#122333]">
                    <div className="text-[11px] text-[#647783]">
                      {t(`طول برش (+قلاب ${(concreteCalc.hookAllowanceEachM * bbsHookEnds).toFixed(2)}m)`, `Cut Len (+Hooks ${(concreteCalc.hookAllowanceEachM * bbsHookEnds).toFixed(2)}m)`)}
                    </div>
                    <div className="text-sm font-bold text-[#173B59] dark:text-white">
                      {concreteCalc.effectiveCutM.toFixed(2)} m
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#F4F6F8] dark:bg-[#122333]">
                    <div className="text-[11px] text-[#647783]">{t('وزن کل قلم', 'Total Steel')}</div>
                    <div className="text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                      {(concreteCalc.bbsTotalKg / 1000).toFixed(2)} ton
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#F4F6F8] dark:bg-[#122333]">
                    <div className="text-[11px] text-[#647783]">{t('نسبت به بتن', 'Intensity')}</div>
                    <div className="text-sm font-bold text-[#173B59] dark:text-white">
                      {concreteCalc.steelIntensityKgM3.toFixed(0)} kg/m³
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Discrepancy Discovery Challenge inside Workshop 1 */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-[#007AFF]" />
                <span>{t('چالش کنترل مستقل و کشف مغایرت در ریزمتره پیمانکار (کارگاه ۱)', 'Workshop 1 Independent Audit: Spot Discrepancies in Submitted QTO Lines')}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {DISCREPANCY_CASES.map((dc) => {
                const choice = auditedCases[dc.id];
                const isCorrect =
                  (choice === 'flagged_error' && dc.hasError) ||
                  (choice === 'marked_ok' && !dc.hasError);
                return (
                  <div
                    key={dc.id}
                    className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-[#647783] font-mono-tabular">
                        <span>{dc.itemCode}</span>
                        {choice && (
                          <span className={isCorrect ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-rose-700 dark:text-rose-400 font-semibold'}>
                            {isCorrect ? t('● ممیزی درست', '● Correct Audit') : t('▲ نیاز به بازبینی', '▲ Re-check Rule')}
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-bold text-[#173B59] dark:text-white">
                        {uiLang === 'fa' ? dc.titleFa : dc.titleEn}
                      </div>
                      <p className="text-[11.5px] text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                        {uiLang === 'fa' ? dc.submittedLineFa : dc.submittedLineEn}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <button
 type="button"
 onClick={() =>
 setAuditedCases((prev) => ({ ...prev, [dc.id]: 'flagged_error' }))
 }
 className={`flex-1 py-1.5 px-2 rounded-lg border text-[11px] font-semibold cursor-pointer ${
 choice === 'flagged_error'
 ? 'border-[#173B59] bg-[#173B59] hover:bg-[#1F4E75] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'border-[#647783]/25 text-[#4A6170] dark:text-[#94A8B6]'
 }`}
 >
                          {t('مغایرت دارد', 'Has Error')}
                        </button>
                        <button
 type="button"
 onClick={() =>
 setAuditedCases((prev) => ({ ...prev, [dc.id]: 'marked_ok' }))
 }
 className={`flex-1 py-1.5 px-2 rounded-lg border text-[11px] font-semibold cursor-pointer ${
 choice === 'marked_ok'
 ? 'border-[#173B59] bg-[#173B59] hover:bg-[#1F4E75] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'border-[#647783]/25 text-[#4A6170] dark:text-[#94A8B6]'
 }`}
 >
                          {t('سالم است', 'Verified OK')}
                        </button>
                      </div>
                      {choice && (
                        <div className="text-[11px] p-2.5 rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-[#B9C8D3] space-y-1 leading-relaxed">
                          <div className="font-semibold">
                            {uiLang === 'fa' ? dc.diagnosisFa : dc.diagnosisEn}
                          </div>
                          <div>{uiLang === 'fa' ? dc.correctionFa : dc.correctionEn}</div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: STEEL PLATES, ARCH MASONRY OPENING DEDUCTIONS (CM-203)     */}
      {/* ================================================================= */}
      {activeTab === 'steel_arch_deductions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Steel Plate & Fabrication Waste */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 space-y-3.5">
            <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
              <Wrench className="w-4 h-4 text-[#007AFF]" />
              <span>{t('متره ورق اتصالات اسکلت فلزی (چگالی 7850 kg/m³ و پرت برش)', 'Steel Connection Plates (7850 kg/m³ & Fabrication Scrap)')}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-[#647783]">{t('عرض ورق محاطی (mm)', 'Plate Width (mm)')}</span>
                <input
                  type="number"
                  min={50}
                  max={2000}
                  value={plateWmm}
                  onChange={(e) => setPlateWmm(Math.max(50, Number(e.target.value) || 50))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">{t('طول ورق محاطی (mm)', 'Plate Length (mm)')}</span>
                <input
                  type="number"
                  min={50}
                  max={2000}
                  value={plateHmm}
                  onChange={(e) => setPlateHmm(Math.max(50, Number(e.target.value) || 50))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">{t('ضخامت ورق (mm)', 'Thickness (mm)')}</span>
                <input
                  type="number"
                  min={4}
                  max={80}
                  value={plateThickMm}
                  onChange={(e) => setPlateThickMm(Math.max(4, Number(e.target.value) || 4))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">{t('تعداد ورق + پرت برش %', 'Count & Scrap %')}</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={plateCount}
                    onChange={(e) => setPlateCount(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                  />
                  <input
                    type="number"
                    min={0}
                    max={25}
                    value={plateCutScrapPct}
                    onChange={(e) => setPlateCutScrapPct(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                  />
                </div>
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2 font-mono-tabular text-center pt-2">
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[11px] text-[#647783]">{t('تک‌ورق', 'Per Plate')}</div>
                <div className="text-sm font-bold text-[#173B59] dark:text-white">
                  {steelArchCalc.singlePlateKg.toFixed(1)} kg
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[11px] text-[#647783]">{t('وزن خالص کل', 'Net Mass')}</div>
                <div className="text-sm font-bold text-[#173B59] dark:text-white">
                  {steelArchCalc.totalPlateNetKg.toFixed(0)} kg
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[11px] text-[#647783]">{t('با پرت خرید', 'Order Mass')}</div>
                <div className="text-sm font-bold text-[#0066D6] dark:text-[#64B5FF]">
                  {steelArchCalc.totalPlateGrossKg.toFixed(0)} kg
                </div>
              </div>
            </div>
          </div>

          {/* Architectural Masonry & Opening Deductions */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 space-y-3.5">
            <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-[#007AFF]" />
              <span>{t('متره دیوارچینی/نازک‌کاری، کسورات بازشوها و پرت کارگاهی', 'Masonry / Finishes Take-Off, Opening Deductions & Waste')}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-[#647783]">{t('طول کل دیوار (m)', 'Wall Length (m)')}</span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={wallLenM}
                  onChange={(e) => setWallLenM(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">{t('ارتفاع خالص زیر تیر (m)', 'Clear Height (m)')}</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  step={0.1}
                  value={wallHeightM}
                  onChange={(e) => setWallHeightM(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">{t('تعداد بازشو + پرت (%)', 'Openings & Waste %')}</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={openingCount}
                    onChange={(e) => setOpeningCount(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                  />
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={masonryWastePct}
                    onChange={(e) => setMasonryWastePct(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                  />
                </div>
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">{t('عرض × ارتفاع بازشو (m)', 'Opening W × H (m)')}</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="number"
                    min={0.3}
                    max={8}
                    step={0.1}
                    value={openingW_M}
                    onChange={(e) => setOpeningW_M(Math.max(0.2, Number(e.target.value) || 0.2))}
                    className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                  />
                  <input
                    type="number"
                    min={0.3}
                    max={5}
                    step={0.1}
                    value={openingH_M}
                    onChange={(e) => setOpeningH_M(Math.max(0.2, Number(e.target.value) || 0.2))}
                    className="w-full px-2 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                  />
                </div>
              </label>
            </div>

            <div className="space-y-2">
              <label className="flex items-center justify-between gap-2 text-xs cursor-pointer">
                <span className="font-semibold text-[#173B59] dark:text-white">
                  {t('اعمال کسورات بازشوها در ریزمتره', 'Apply Opening Deductions in BoQ')}
                </span>
                <input
                  type="checkbox"
                  checked={deductOpenings}
                  onChange={(e) => setDeductOpenings(e.target.checked)}
                  className="w-4 h-4 accent-[#173B59] dark:accent-[#007AFF]"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#4A6170] dark:text-[#94A8B6]">
                  {t('حد آستانه عدم کسر بازشوی کوچک (مقدمه فهرست‌بها، m²)', 'Small-Opening Exemption Threshold (m²)')}
                </span>
                <input
                  type="number"
                  min={0}
                  max={2}
                  step={0.1}
                  value={smallOpeningThresholdM2}
                  onChange={(e) => setSmallOpeningThresholdM2(Math.max(0, Number(e.target.value) || 0))}
                  className="w-20 px-2 py-1 rounded border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-end"
                />
              </label>

              {steelArchCalc.smallOpeningExempt && (
                <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-300/60 dark:border-amber-800/50 rounded-lg px-2.5 py-1.5">
                  {t(
                    `سطح هر بازشو (${steelArchCalc.singleOpeningAreaM2.toFixed(2)} m²) ≤ آستانه ${smallOpeningThresholdM2.toFixed(2)} m² است؛ مطابق مقدمه فهرست‌بها کسر نمی‌شود.`,
                    `Each opening (${steelArchCalc.singleOpeningAreaM2.toFixed(2)} m²) ≤ ${smallOpeningThresholdM2.toFixed(2)} m² threshold; exempt from BoQ deduction per preamble.`
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 font-mono-tabular text-center">
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[11px] text-[#647783]">{t('کسر بازشو', 'Deduction')}</div>
                <div className="text-sm font-bold text-rose-700 dark:text-rose-400">
                  −{steelArchCalc.openingsM2.toFixed(1)} m²
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[11px] text-[#647783]">{t('سطح خالص', 'Net Area')}</div>
                <div className="text-sm font-bold text-[#173B59] dark:text-white">
                  {steelArchCalc.netWallM2.toFixed(1)} m²
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[11px] text-[#647783]">{t('سفارش مصالح', 'Order Area')}</div>
                <div className="text-sm font-bold text-[#0066D6] dark:text-[#64B5FF]">
                  {steelArchCalc.orderWallM2.toFixed(1)} m²
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: HIGHWAY ASPHALT & MEP DUCTWORK TECHNICAL OFFICE QTO        */}
      {/* ================================================================= */}
      {activeTab === 'infra_mep_qto' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Highway Asphalt Paving */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 space-y-3.5">
            <div className="text-xs font-bold text-[#173B59] dark:text-white">
              {t('متره روسازی راه: تبدیل سطح آسفالت به تناژ (مفروضات آموزشی)', 'Highway Asphalt QTO: Area & Thickness to Tonnage (Training Inputs)')}
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-[#647783]">{t('طول قطعه مسیر (m)', 'Road Segment (m)')}</span>
                <input
                  type="number"
                  min={10}
                  max={5000}
                  value={roadLenM}
                  onChange={(e) => setRoadLenM(Math.max(10, Number(e.target.value) || 10))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">{t('عرض رویه آسفالتی (m)', 'Paved Width (m)')}</span>
                <input
                  type="number"
                  min={3}
                  max={30}
                  step={0.5}
                  value={roadWidthM}
                  onChange={(e) => setRoadWidthM(Math.max(2, Number(e.target.value) || 2))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">{t('ضخامت کوبیده (cm)', 'Compacted Thick (cm)')}</span>
                <input
                  type="number"
                  min={3}
                  max={20}
                  step={0.5}
                  value={asphaltThickCm}
                  onChange={(e) => setAsphaltThickCm(Math.max(2, Number(e.target.value) || 2))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">{t('جرم مخصوص فرضی (ton/m³)', 'Assumed Density (t/m³)')}</span>
                <input
                  type="number"
                  min={2.0}
                  max={2.6}
                  step={0.05}
                  value={asphaltDensityTonM3}
                  onChange={(e) => setAsphaltDensityTonM3(Math.max(1.8, Number(e.target.value) || 2.35))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2 font-mono-tabular text-center pt-1">
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[11px] text-[#647783]">{t('مساحت رویه', 'Area')}</div>
                <div className="text-sm font-bold">{infraMepCalc.roadAreaM2.toFixed(0)} m²</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[11px] text-[#647783]">{t('حجم متراکم', 'Comp. Vol')}</div>
                <div className="text-sm font-bold">{infraMepCalc.asphaltVolM3.toFixed(1)} m³</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[11px] text-[#647783]">{t('تناژ آسفالت', 'Asphalt Ton')}</div>
                <div className="text-sm font-bold text-[#0066D6] dark:text-[#64B5FF]">{infraMepCalc.asphaltTons.toFixed(1)} ton</div>
              </div>
            </div>
          </div>

          {/* Technical-Office MEP Ductwork QTO */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 space-y-3.5">
            <div className="text-xs font-bold text-[#173B59] dark:text-white">
              {t('متره کانال هوای گالوانیزه دفتر فنی (تبدیل m² به kg و پرت فلنج/درز)', 'MEP Sheet-Metal Duct QTO (m² to kg with Seam/Flange Waste)')}
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-[#647783]">{t('محیط مقطع کانال 2(W+H) (m)', 'Perimeter 2(W+H) (m)')}</span>
                <input
                  type="number"
                  min={0.4}
                  max={6}
                  step={0.1}
                  value={ductPerimeterM}
                  onChange={(e) => setDuctPerimeterM(Math.max(0.4, Number(e.target.value) || 0.4))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">{t('طول مسیر کانال (m)', 'Duct Run (m)')}</span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={ductRunM}
                  onChange={(e) => setDuctRunM(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">{t('جرم سطحی ورق (kg/m²)', 'Sheet Mass (kg/m²)')}</span>
                <input
                  type="number"
                  min={3}
                  max={16}
                  step={0.05}
                  value={ductSheetKgM2}
                  onChange={(e) => setDuctSheetKgM2(Math.max(2, Number(e.target.value) || 7.85))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#647783]">{t('پرت درز/اتصال (%)', 'Seam/Flange Waste (%)')}</span>
                <input
                  type="number"
                  min={0}
                  max={25}
                  value={ductWastagePct}
                  onChange={(e) => setDuctWastagePct(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular"
                />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2 font-mono-tabular text-center pt-1">
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[11px] text-[#647783]">{t('مساحت ورق خالص', 'Net Sheet')}</div>
                <div className="text-sm font-bold">{infraMepCalc.ductNetAreaM2.toFixed(1)} m²</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[11px] text-[#647783]">{t('وزن خالص', 'Net Weight')}</div>
                <div className="text-sm font-bold">{infraMepCalc.ductNetKg.toFixed(0)} kg</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#122333] border border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-[11px] text-[#647783]">{t('وزن با پرت', 'Order Weight')}</div>
                <div className="text-sm font-bold text-[#0066D6] dark:text-[#64B5FF]">{infraMepCalc.ductOrderKg.toFixed(0)} kg</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
