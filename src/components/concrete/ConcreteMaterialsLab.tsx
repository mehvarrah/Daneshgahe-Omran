import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Beaker,
  CheckCircle2,
  Droplets,
  Flame,
  Info,
  Layers,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  analyzeAggregateGradation,
  analyzeAggregateSgMoisture,
  analyzeCementHydrationBogue,
  COARSE_57_C33_SIEVES,
  FINE_AGG_C33_SIEVES,
  type AggregateGradationKind,
  type AggregateMoistureState,
} from '../../lib/concrete/concrete_tech_labs';

export type ConcreteMaterialsLabTab = 'gradation' | 'sg_moisture' | 'bogue_hydration';

interface ConcreteMaterialsLabProps {
  langMode: LangMode;
  defaultTab?: ConcreteMaterialsLabTab;
}

const GRADATION_PRESETS: Record<
  string,
  {
    labelFa: string;
    labelEn: string;
    kind: AggregateGradationKind;
    retained: number[];
    pan: number;
  }
> = {
  sand_std: {
    labelFa: 'ماسه استاندارد (FM ≈ 2.68)',
    labelEn: 'Standard Sand (FM ≈ 2.68)',
    kind: 'fine_sand',
    retained: [0, 10, 55, 110, 130, 125, 55],
    pan: 15,
  },
  sand_fine: {
    labelFa: 'ماسه بیش‌ازحد ریز (خارج از حد)',
    labelEn: 'Overly Fine Sand (Out of Spec)',
    kind: 'fine_sand',
    retained: [0, 2, 18, 45, 95, 170, 125],
    pan: 45,
  },
  sand_coarse: {
    labelFa: 'ماسه خیلی درشت و خشن',
    labelEn: 'Harsh Coarse Sand',
    kind: 'fine_sand',
    retained: [5, 45, 115, 155, 115, 45, 15],
    pan: 5,
  },
  coarse_57: {
    labelFa: 'شن استاندارد #57 (۲۵–۴.۷۵ mm)',
    labelEn: 'Standard #57 Gravel (25–4.75 mm)',
    kind: 'coarse_57',
    retained: [0, 120, 980, 1450, 880, 1350, 160],
    pan: 60,
  },
};

const SG_PRESETS: Record<
  string,
  {
    labelFa: string;
    labelEn: string;
    A: number;
    B: number;
    C: number;
    batchAggSSD: number;
    fieldMoisture: number;
    designWater: number;
  }
> = {
  wet_sand: {
    labelFa: 'ماسه کارگاهی خیس (رطوبت ۵.۲٪)',
    labelEn: 'Wet Field Sand (5.2% moisture)',
    A: 493,
    B: 500,
    C: 311,
    batchAggSSD: 740,
    fieldMoisture: 5.2,
    designWater: 185,
  },
  air_dry_gravel: {
    labelFa: 'شن نیمه‌خشک هوایی (رطوبت ۰.۴٪)',
    labelEn: 'Air-Dry Gravel (0.4% moisture)',
    A: 2470,
    B: 2500,
    C: 1565,
    batchAggSSD: 1020,
    fieldMoisture: 0.4,
    designWater: 185,
  },
  ssd_ref: {
    labelFa: 'حالت مرجع SSD (اصلاح آب صفر)',
    labelEn: 'SSD Reference (Zero Water Adj.)',
    A: 493,
    B: 500,
    C: 311,
    batchAggSSD: 740,
    fieldMoisture: 1.42,
    designWater: 185,
  },
};

const BOGUE_PRESETS: Record<
  string,
  {
    labelFa: string;
    labelEn: string;
    CaO: number;
    SiO2: number;
    Al2O3: number;
    Fe2O3: number;
    SO3: number;
  }
> = {
  type1: {
    labelFa: 'تیپ ۱ (معمولی)',
    labelEn: 'Type I (General)',
    CaO: 64.2,
    SiO2: 20.8,
    Al2O3: 5.8,
    Fe2O3: 3.1,
    SO3: 2.6,
  },
  type2: {
    labelFa: 'تیپ ۲ (سولفاتی متوسط)',
    labelEn: 'Type II (Mod. Sulfate)',
    CaO: 63.4,
    SiO2: 21.4,
    Al2O3: 4.7,
    Fe2O3: 3.6,
    SO3: 2.4,
  },
  type3: {
    labelFa: 'تیپ ۳ (زودگیر)',
    labelEn: 'Type III (High Early)',
    CaO: 65.1,
    SiO2: 19.9,
    Al2O3: 5.5,
    Fe2O3: 2.8,
    SO3: 3.2,
  },
  type4: {
    labelFa: 'تیپ ۴ (کم‌حرارت)',
    labelEn: 'Type IV (Low Heat)',
    CaO: 62.0,
    SiO2: 23.2,
    Al2O3: 4.3,
    Fe2O3: 4.1,
    SO3: 2.1,
  },
  type5: {
    labelFa: 'تیپ ۵ (ضدسولفات)',
    labelEn: 'Type V (Sulfate Res.)',
    CaO: 63.6,
    SiO2: 21.8,
    Al2O3: 3.7,
    Fe2O3: 4.3,
    SO3: 2.2,
  },
};

export const ConcreteMaterialsLab: React.FC<ConcreteMaterialsLabProps> = ({
  langMode,
  defaultTab = 'gradation',
}) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<ConcreteMaterialsLabTab>(defaultTab);

  // --- Tab 1 State: Gradation ---
  const [gradKind, setGradKind] = useState<AggregateGradationKind>('fine_sand');
  const [retainedMasses, setRetainedMasses] = useState<number[]>(
    GRADATION_PRESETS.sand_std.retained
  );
  const [panMass, setPanMass] = useState<number>(GRADATION_PRESETS.sand_std.pan);

  // --- Tab 2 State: Specific Gravity & Moisture ---
  const [massOD, setMassOD] = useState<number>(SG_PRESETS.wet_sand.A);
  const [massSSD, setMassSSD] = useState<number>(SG_PRESETS.wet_sand.B);
  const [massSub, setMassSub] = useState<number>(SG_PRESETS.wet_sand.C);
  const [batchAggSSD, setBatchAggSSD] = useState<number>(SG_PRESETS.wet_sand.batchAggSSD);
  const [fieldMoisture, setFieldMoisture] = useState<number>(SG_PRESETS.wet_sand.fieldMoisture);
  const [designWater, setDesignWater] = useState<number>(SG_PRESETS.wet_sand.designWater);

  // --- Tab 3 State: Bogue Phases ---
  const [CaO, setCaO] = useState<number>(BOGUE_PRESETS.type2.CaO);
  const [SiO2, setSiO2] = useState<number>(BOGUE_PRESETS.type2.SiO2);
  const [Al2O3, setAl2O3] = useState<number>(BOGUE_PRESETS.type2.Al2O3);
  const [Fe2O3, setFe2O3] = useState<number>(BOGUE_PRESETS.type2.Fe2O3);
  const [SO3, setSO3] = useState<number>(BOGUE_PRESETS.type2.SO3);

  const gradSpec = gradKind === 'fine_sand' ? FINE_AGG_C33_SIEVES : COARSE_57_C33_SIEVES;

  const gradResult = useMemo(
    () => analyzeAggregateGradation(gradKind, retainedMasses, panMass),
    [gradKind, retainedMasses, panMass]
  );

  const sgResult = useMemo(
    () =>
      analyzeAggregateSgMoisture({
        massOD_g: massOD,
        massSSD_g: massSSD,
        massSubmerged_g: massSub,
        batchAggSSD_kgm3: batchAggSSD,
        fieldMoisturePct: fieldMoisture,
        designWater_kgm3: designWater,
      }),
    [massOD, massSSD, massSub, batchAggSSD, fieldMoisture, designWater]
  );

  const bogueResult = useMemo(
    () =>
      analyzeCementHydrationBogue({
        CaO_pct: CaO,
        SiO2_pct: SiO2,
        Al2O3_pct: Al2O3,
        Fe2O3_pct: Fe2O3,
        SO3_pct: SO3,
      }),
    [CaO, SiO2, Al2O3, Fe2O3, SO3]
  );

  const applyGradPreset = (key: keyof typeof GRADATION_PRESETS) => {
    const p = GRADATION_PRESETS[key];
    setGradKind(p.kind);
    setRetainedMasses([...p.retained]);
    setPanMass(p.pan);
  };

  const switchGradKind = (nextKind: AggregateGradationKind) => {
    if (nextKind === gradKind) return;
    if (nextKind === 'fine_sand') {
      applyGradPreset('sand_std');
    } else {
      applyGradPreset('coarse_57');
    }
  };

  const applySgPreset = (key: keyof typeof SG_PRESETS) => {
    const p = SG_PRESETS[key];
    setMassOD(p.A);
    setMassSSD(p.B);
    setMassSub(p.C);
    setBatchAggSSD(p.batchAggSSD);
    setFieldMoisture(p.fieldMoisture);
    setDesignWater(p.designWater);
  };

  const applyBoguePreset = (key: keyof typeof BOGUE_PRESETS) => {
    const p = BOGUE_PRESETS[key];
    setCaO(p.CaO);
    setSiO2(p.SiO2);
    setAl2O3(p.Al2O3);
    setFe2O3(p.Fe2O3);
    setSO3(p.SO3);
  };

  // --- SVG Helpers for Semi-Log Gradation Curve ---
  const gradChart = useMemo(() => {
    const W = 540;
    const H = 250;
    const padL = 44;
    const padR = 18;
    const padT = 18;
    const padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const minSize = gradKind === 'fine_sand' ? 0.12 : 2.0;
    const maxSize = gradKind === 'fine_sand' ? 12.0 : 45.0;
    const logMin = Math.log10(minSize);
    const logMax = Math.log10(maxSize);

    const xOf = (mm: number) =>
      padL + ((Math.log10(Math.max(minSize, mm)) - logMin) / (logMax - logMin)) * plotW;
    const yOf = (pct: number) => padT + ((100 - Math.max(0, Math.min(100, pct))) / 100) * plotH;

    // Sort smallest to largest for clean left-to-right semi-log plot
    const sortedRows = gradResult.ok ? [...gradResult.rows].sort((a, b) => a.sizeMm - b.sizeMm) : [];

    const upperPts = sortedRows.map((r) => `${xOf(r.sizeMm).toFixed(1)},${yOf(r.maxPassingPct).toFixed(1)}`);
    const lowerPts = [...sortedRows]
      .reverse()
      .map((r) => `${xOf(r.sizeMm).toFixed(1)},${yOf(r.minPassingPct).toFixed(1)}`);
    const envelopePolygon = sortedRows.length > 0 ? [...upperPts, ...lowerPts].join(' ') : '';
    const sampleLine = sortedRows
      .map((r) => `${xOf(r.sizeMm).toFixed(1)},${yOf(r.passingPct).toFixed(1)}`)
      .join(' ');

    return { W, H, padL, padR, padT, padB, plotW, plotH, xOf, yOf, sortedRows, envelopePolygon, sampleLine };
  }, [gradKind, gradResult]);

  const moistureStateMeta: Record<
    AggregateMoistureState,
    { labelFa: string; labelEn: string; descFa: string; descEn: string }
  > = {
    oven_dry: {
      labelFa: 'خشک آون (OD)',
      labelEn: 'Oven-Dry (OD)',
      descFa: 'تمام منافذ خالی هستند؛ سنگدانه بیشترین آب را از مخلوط جذب می‌کند.',
      descEn: 'All pores empty; aggregate absorbs maximum mixing water.',
    },
    air_dry: {
      labelFa: 'خشک هوایی (AD)',
      labelEn: 'Air-Dry (AD)',
      descFa: 'بخشی از منافذ داخلی پر و سطح خشک است؛ بخشی از آب اختلاط را جذب می‌کند.',
      descEn: 'Partially filled internal pores, dry surface; absorbs net water from batch.',
    },
    ssd: {
      labelFa: 'اشباع با سطح خشک (SSD)',
      labelEn: 'Saturated Surface-Dry (SSD)',
      descFa: 'مبنای طرح اختلاط: منافذ پر و سطح خشک؛ هیچ آبی از مخلوط کم یا اضافه نمی‌کند.',
      descEn: 'Mix-design baseline: pores full, dry surface; zero net water exchange.',
    },
    wet: {
      labelFa: 'مرطوب / خیس (Wet)',
      labelEn: 'Wet / Damp (Free Water)',
      descFa: 'منافذ پر + لایه آب آزاد روی سطح؛ این آب آزاد باید از آب میکسر کسر شود.',
      descEn: 'Full pores plus free surface film; free water must be deducted from mixer water.',
    },
  };

  const tabs: { id: ConcreteMaterialsLabTab; fa: string; en: string; icon: React.ReactNode }[] = [
    {
      id: 'gradation',
      fa: 'آزمایشگاه ۱ · دانه‌بندی و مدول نرمی',
      en: 'Lab 1 · Sieve Gradation & FM',
      icon: <Layers className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'sg_moisture',
      fa: 'آزمایشگاه ۲ · وزن مخصوص و رطوبت SSD',
      en: 'Lab 2 · Specific Gravity & SSD',
      icon: <Droplets className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'bogue_hydration',
      fa: 'شیمی کلینکر و فازهای بوگ (C₃S–C₄AF)',
      en: 'Clinker Chemistry & Bogue Phases',
      icon: <Flame className="w-3.5 h-3.5 shrink-0" />,
    },
  ];

  return (
    <section
      dir={isFa ? 'rtl' : 'ltr'}
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2C] overflow-hidden"
      aria-label={
        isFa ? 'آزمایشگاه مجازی مصالح و فناوری بتن (مسیر الف)' : 'Concrete Technology Materials Virtual Lab (Track A)'
      }
    >
      {/* Header & Segmented Tab Bar */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Beaker className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {isFa
                  ? 'آزمایشگاه تعاملی مصالح بتن و شیمی سیمان (مسیر الف · تکنولوژی بتن)'
                  : 'Interactive Concrete Materials & Cement Chemistry Lab (Track A)'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isFa
                  ? 'استانداردهای ASTM C33 / C136 · ASTM C127 / C128 · ASTM C150 · یکاهای SI'
                  : 'ASTM C33 / C136 · ASTM C127 / C128 · ASTM C150 · SI Units'}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            {isFa ? 'فاز ۳ · آزمایشگاه‌های ۱ و ۲' : 'Phase 3 · Virtual Labs 1 & 2'}
          </span>
        </div>

        <div role="tablist" className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
 key={tab.id}
 type="button"
 role="tab"
 aria-selected={active}
 onClick={() => setActiveTab(tab.id)}
 className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
 active
 ? 'bg-emerald-700 text-white'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-emerald-600'
 }`}
 >
                {tab.icon}
                <span>{isFa ? tab.fa : tab.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* TAB 1: LAB 1 — AGGREGATE GRADATION & FINENESS MODULUS             */}
      {/* ================================================================= */}
      {activeTab === 'gradation' && (
        <div className="p-5 space-y-5">
          {/* Mode & Presets Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#0B1722] p-1 rounded-lg">
              <button
 type="button"
 onClick={() => switchGradKind('fine_sand')}
 className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
 gradKind === 'fine_sand'
 ? 'bg-white dark:bg-[#122333] text-emerald-700 dark:text-emerald-400 shadow-xs'
 : 'text-slate-600 dark:text-slate-400'
 }`}
 >
                {isFa ? 'ماسه ریزدانه (ASTM C33)' : 'Fine Sand (ASTM C33)'}
              </button>
              <button
 type="button"
 onClick={() => switchGradKind('coarse_57')}
 className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
 gradKind === 'coarse_57'
 ? 'bg-white dark:bg-[#122333] text-emerald-700 dark:text-emerald-400 shadow-xs'
 : 'text-slate-600 dark:text-slate-400'
 }`}
 >
                {isFa ? 'شن درشت‌دانه #57' : 'Coarse Gravel #57'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(GRADATION_PRESETS) as (keyof typeof GRADATION_PRESETS)[]).map((k) => {
                const p = GRADATION_PRESETS[k];
                return (
                  <button
 key={k}
 type="button"
 onClick={() => applyGradPreset(k)}
 className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 hover:border-emerald-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
 >
                    {isFa ? p.labelFa : p.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Two-Zone Lab Grid: Inputs Left / Curve & Results Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Input Column */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {isFa ? 'جرم مانده روی هر الک (گرم)' : 'Mass Retained on Each Sieve (g)'}
                </h4>
                <button
 type="button"
 onClick={() =>
 applyGradPreset(gradKind === 'fine_sand' ? 'sand_std' : 'coarse_57')
 }
 className="text-[11px] text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
 >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
                </button>
              </div>

              <div className="space-y-2">
                {gradSpec.map((s, idx) => (
                  <div
                    key={s.label}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <label
                      htmlFor={`sieve-${idx}`}
                      dir="ltr"
                      className="font-mono text-slate-700 dark:text-slate-300 shrink-0"
                    >
                      {s.label}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id={`sieve-${idx}`}
                        type="number"
                        min={0}
                        step={1}
                        value={retainedMasses[idx] ?? 0}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setRetainedMasses((prev) =>
                            prev.map((item, i) => (i === idx ? (Number.isFinite(val) ? val : 0) : item))
                          );
                        }}
                        className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-900 dark:text-white font-mono tabular-nums text-xs text-left"
                        dir="ltr"
                      />
                      <span className="text-[11px] text-slate-500 font-mono">g</span>
                    </div>
                  </div>
                ))}

                <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
                  <label htmlFor="sieve-pan" className="font-semibold text-slate-700 dark:text-slate-300">
                    {isFa ? 'سینی زیرین (Pan)' : 'Bottom Pan'}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="sieve-pan"
                      type="number"
                      min={0}
                      step={1}
                      value={panMass}
                      onChange={(e) => setPanMass(Number(e.target.value) || 0)}
                      className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-900 dark:text-white font-mono tabular-nums text-xs text-left"
                      dir="ltr"
                    />
                    <span className="text-[11px] text-slate-500 font-mono">g</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Visualization & Metrics Column */}
            <div className="lg:col-span-7 space-y-4">
              {!gradResult.ok ? (
                <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-4 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{isFa ? gradResult.errorFa : gradResult.errorEn}</span>
                </div>
              ) : (
                <>
                  {/* KPI Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isFa ? 'جرم کل نمونه' : 'Total Mass'}
                      </div>
                      <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                        {gradResult.totalMass_g.toFixed(0)} g
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isFa ? 'مدول نرمی (FM)' : 'Fineness Modulus'}
                      </div>
                      <div className="text-base font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
                        {gradResult.finenessModulus !== null
                          ? gradResult.finenessModulus.toFixed(2)
                          : '—'}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isFa ? 'الک خارج از حد' : 'Out-of-Spec Sieves'}
                      </div>
                      <div
                        className={`text-base font-bold font-mono tabular-nums mt-0.5 ${
                          gradResult.outOfSpecCount === 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {gradResult.outOfSpecCount} / {gradResult.rows.length}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isFa ? 'وضعیت ASTM C33' : 'ASTM C33 Status'}
                      </div>
                      <div
                        className={`text-xs font-bold mt-1 flex items-center gap-1 ${
                          gradResult.overallStatus === 'pass'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : gradResult.overallStatus === 'warning'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {gradResult.overallStatus === 'pass' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>
                          {gradResult.overallStatus === 'pass'
                            ? isFa ? 'تأیید پیوسته' : 'In-Spec'
                            : gradResult.overallStatus === 'warning'
                            ? isFa ? 'هشدار کنترلی' : 'Advisory'
                            : isFa ? 'خارج از پوشش' : 'Out of Spec'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Live Semi-Log SVG Gradation Curve */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#09141E] p-3">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {isFa
                          ? 'منحنی نیمه‌لگاریتمی دانه‌بندی در برابر محدوده ASTM C33'
                          : 'Semi-Log Gradation Curve vs. ASTM C33 Envelope'}
                      </span>
                      <span className="font-mono">
                        {isFa ? 'سبز: محدوده استاندارد · خط: نمونه' : 'Shaded: ASTM C33 · Line: Sample'}
                      </span>
                    </div>
                    <svg
                      viewBox={`0 0 ${gradChart.W} ${gradChart.H}`}
                      className="w-full h-auto"
                      role="img"
                      aria-label={isFa ? 'منحنی دانه‌بندی سنگدانه' : 'Aggregate gradation curve'}
                    >
                      {/* Horizontal gridlines 0..100 */}
                      {[0, 20, 40, 60, 80, 100].map((pct) => {
                        const y = gradChart.yOf(pct);
                        return (
                          <g key={pct}>
                            <line
                              x1={gradChart.padL}
                              y1={y}
                              x2={gradChart.W - gradChart.padR}
                              y2={y}
                              stroke="currentColor"
                              className="text-slate-200 dark:text-slate-800"
                              strokeDasharray={pct === 0 || pct === 100 ? undefined : '3,3'}
                            />
                            <text
                              x={gradChart.padL - 6}
                              y={y + 3.5}
                              textAnchor="end"
                              className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono"
                            >
                              {pct}%
                            </text>
                          </g>
                        );
                      })}

                      {/* Vertical sieve gridlines */}
                      {gradChart.sortedRows.map((r) => {
                        const x = gradChart.xOf(r.sizeMm);
                        return (
                          <g key={r.label}>
                            <line
                              x1={x}
                              y1={gradChart.padT}
                              x2={x}
                              y2={gradChart.H - gradChart.padB}
                              stroke="currentColor"
                              className="text-slate-200/80 dark:text-slate-800/80"
                              strokeDasharray="2,3"
                            />
                            <text
                              x={x}
                              y={gradChart.H - gradChart.padB + 14}
                              textAnchor="middle"
                              className="fill-slate-500 dark:fill-slate-400 text-[8.5px] font-mono"
                            >
                              {r.sizeMm}
                            </text>
                          </g>
                        );
                      })}

                      {/* ASTM C33 Specification Envelope */}
                      {gradChart.envelopePolygon && (
                        <polygon
                          points={gradChart.envelopePolygon}
                          className="fill-emerald-500/15 stroke-emerald-600/60 dark:stroke-emerald-400/60"
                          strokeWidth={1.2}
                        />
                      )}

                      {/* Sample Passing Polyline */}
                      {gradChart.sampleLine && (
                        <polyline
                          fill="none"
                          points={gradChart.sampleLine}
                          className="stroke-sky-600 dark:stroke-sky-400"
                          strokeWidth={2.4}
                        />
                      )}

                      {/* Sample Data Points */}
                      {gradChart.sortedRows.map((r) => {
                        const cx = gradChart.xOf(r.sizeMm);
                        const cy = gradChart.yOf(r.passingPct);
                        return (
                          <circle
                            key={r.label}
                            cx={cx}
                            cy={cy}
                            r={4}
                            className={
                              r.inSpec
                                ? 'fill-emerald-600 stroke-white dark:stroke-slate-900'
                                : 'fill-rose-600 stroke-white dark:stroke-slate-900'
                            }
                            strokeWidth={1.5}
                          />
                        );
                      })}

                      {/* Axis Title */}
                      <text
                        x={gradChart.padL + gradChart.plotW / 2}
                        y={gradChart.H - 6}
                        textAnchor="middle"
                        className="fill-slate-600 dark:fill-slate-400 text-[9.5px] font-mono"
                      >
                        Sieve Aperture Size (mm — Log Scale)
                      </text>
                    </svg>
                  </div>

                  {/* Diagnosis & Warnings */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] px-4 py-3 text-xs space-y-1.5">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {isFa ? gradResult.diagnosisFa : gradResult.diagnosisEn}
                    </div>
                    {(isFa ? gradResult.warningsFa : gradResult.warningsEn).map((w, idx) => (
                      <div key={idx} className="text-amber-800 dark:text-amber-300 flex items-start gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Full Cumulative ASTM C136 Table */}
          {gradResult.ok && (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 dark:bg-[#0B1722] text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-3 py-2 text-start font-semibold">{isFa ? 'الک استاندارد' : 'Sieve'}</th>
                    <th className="px-3 py-2 text-end font-semibold">{isFa ? 'مانده (g)' : 'Ret. (g)'}</th>
                    <th className="px-3 py-2 text-end font-semibold">{isFa ? 'مانده جزئی ٪' : '% Ret.'}</th>
                    <th className="px-3 py-2 text-end font-semibold">{isFa ? 'مانده تجمعی ٪' : 'Cum. % Ret.'}</th>
                    <th className="px-3 py-2 text-end font-semibold">{isFa ? 'عبوری ٪' : '% Passing'}</th>
                    <th className="px-3 py-2 text-end font-semibold">{isFa ? 'حدود ASTM C33' : 'ASTM C33'}</th>
                    <th className="px-3 py-2 text-center font-semibold">{isFa ? 'کنترل' : 'Check'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800 font-mono tabular-nums">
                  {gradResult.rows.map((r) => (
                    <tr key={r.label} className="hover:bg-slate-50/70 dark:hover:bg-[#122333]/60">
                      <td className="px-3 py-2 text-start text-slate-800 dark:text-slate-200" dir="ltr">
                        {r.label}
                      </td>
                      <td className="px-3 py-2 text-end text-slate-700 dark:text-slate-300">
                        {r.retained_g.toFixed(1)}
                      </td>
                      <td className="px-3 py-2 text-end text-slate-600 dark:text-slate-400">
                        {r.retainedPct.toFixed(1)}%
                      </td>
                      <td className="px-3 py-2 text-end text-slate-700 dark:text-slate-300">
                        {r.cumRetainedPct.toFixed(1)}%
                      </td>
                      <td className="px-3 py-2 text-end font-semibold text-slate-900 dark:text-white">
                        {r.passingPct.toFixed(1)}%
                      </td>
                      <td className="px-3 py-2 text-end text-slate-500 dark:text-slate-400">
                        {r.minPassingPct}–{r.maxPassingPct}%
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span
                          className={`text-[11px] font-sans font-semibold ${
                            r.inSpec
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {r.inSpec ? (isFa ? 'تأیید' : 'OK') : isFa ? 'خارج از حد' : 'Out'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Transparency & Safety Footer */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1722] px-4 py-3 text-[11px] text-slate-600 dark:text-slate-400 space-y-1 leading-relaxed">
            <div>
              <strong className="text-slate-800 dark:text-slate-200">
                {isFa ? 'فرضیات و حدود: ' : 'Assumptions & Limits: '}
              </strong>
              {isFa
                ? 'نمونه خشک‌شده معرف طبق ASTM C136 (اتلاف الک‌کردن < ۰.۳٪)؛ مدول نرمی صرفاً از جمع مانده تجمعی ۶ الک استاندارد ماسه (#4 تا #100) تقسیم بر ۱۰۰ محاسبه می‌شود و جایگزین آزمایش شست‌وشوی الک ۲۰۰ (ASTM C117) نیست.'
                : 'Representative dry sample per ASTM C136 (<0.3% sieving loss). Fineness modulus sums cumulative % retained on #4 through #100 divided by 100 and does not replace ASTM C117 #200 wash testing.'}
            </div>
            <div className="text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isFa
                  ? 'ایمنی آزمایشگاه: هنگام کار با شیکر برقی و گردوغبار سیلیسی سنگ‌دانه از ماسک تنفسی (N95) و گوشی حفاظتی استفاده کنید.'
                  : 'Lab Safety (PPE): Wear dust mask (N95) against silica dust and hearing protection around mechanical sieve shakers.'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: LAB 2 — SPECIFIC GRAVITY, ABSORPTION & SSD ADJUSTMENT      */}
      {/* ================================================================= */}
      {activeTab === 'sg_moisture' && (
        <div className="p-5 space-y-5">
          {/* Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(Object.keys(SG_PRESETS) as (keyof typeof SG_PRESETS)[]).map((k) => {
              const p = SG_PRESETS[k];
              return (
                <button
 key={k}
 type="button"
 onClick={() => applySgPreset(k)}
 className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 hover:border-emerald-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
 >
                  {isFa ? p.labelFa : p.labelEn}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Inputs */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-3">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {isFa ? 'داده‌های آزمایشگاهی ASTM C127/C128 و بچینگ' : 'ASTM C127/C128 & Field Batch Inputs'}
              </h4>
              <div className="space-y-2.5 text-xs">
                {[
                  { id: 'sg-a', labelFa: 'جرم خشک آون (A) [g]', labelEn: 'Oven-Dry Mass (A) [g]', val: massOD, set: setMassOD, step: 1 },
                  { id: 'sg-b', labelFa: 'جرم اشباع سطح خشک (B) [g]', labelEn: 'SSD Mass in Air (B) [g]', val: massSSD, set: setMassSSD, step: 1 },
                  { id: 'sg-c', labelFa: 'جرم غوطه‌ور در آب (C) [g]', labelEn: 'Submerged Mass (C) [g]', val: massSub, set: setMassSub, step: 1 },
                  { id: 'sg-wssd', labelFa: 'وزن سنگدانه SSD در طرح [kg/m³]', labelEn: 'Design SSD Aggregate [kg/m³]', val: batchAggSSD, set: setBatchAggSSD, step: 10 },
                  { id: 'sg-wf', labelFa: 'رطوبت کل کارگاهی (بر مبنای OD) [%]', labelEn: 'Total Field Moisture (OD basis) [%]', val: fieldMoisture, set: setFieldMoisture, step: 0.1 },
                  { id: 'sg-ww', labelFa: 'آب مؤثر طرح اختلاط [kg/m³]', labelEn: 'Design Effective Water [kg/m³]', val: designWater, set: setDesignWater, step: 5 },
                ].map((f) => (
                  <div key={f.id} className="flex items-center justify-between gap-2">
                    <label htmlFor={f.id} className="text-slate-700 dark:text-slate-300">
                      {isFa ? f.labelFa : f.labelEn}
                    </label>
                    <input
                      id={f.id}
                      type="number"
                      step={f.step}
                      value={f.val}
                      onChange={(e) => f.set(Number(e.target.value))}
                      className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-900 dark:text-white font-mono tabular-nums text-xs text-left"
                      dir="ltr"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Outputs & 4-State Visual */}
            <div className="lg:col-span-7 space-y-4">
              {!sgResult.ok ? (
                <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-4 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{isFa ? sgResult.errorFa : sgResult.errorEn}</span>
                </div>
              ) : (
                <>
                  {/* Dynamic 4-State Moisture Strip */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#09141E] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {isFa ? 'وضعیت رطوبتی فعلی سنگ‌دانه کارگاهی' : 'Active Field Aggregate Moisture State'}
                      </span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                        {isFa
                          ? moistureStateMeta[sgResult.moistureState].labelFa
                          : moistureStateMeta[sgResult.moistureState].labelEn}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {(['oven_dry', 'air_dry', 'ssd', 'wet'] as AggregateMoistureState[]).map((st) => {
                        const isActive = sgResult.moistureState === st;
                        return (
                          <div
                            key={st}
                            className={`rounded-lg border p-2 text-center transition-colors ${
                              isActive
                                ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1722] text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            <svg viewBox="0 0 64 46" className="w-12 h-9 mx-auto mb-1" aria-hidden="true">
                              {st === 'wet' && (
                                <circle cx="32" cy="23" r="20" className="fill-sky-400/35 stroke-sky-500" strokeWidth="1.5" strokeDasharray="3,2" />
                              )}
                              <circle cx="32" cy="23" r="15" className="fill-slate-300 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.4" />
                              {/* Internal pores */}
                              <circle
                                cx="26"
                                cy="20"
                                r="3.2"
                                className={
                                  st === 'oven_dry'
                                    ? 'fill-white dark:fill-slate-900'
                                    : st === 'air_dry'
                                    ? 'fill-sky-400/50'
                                    : 'fill-sky-500'
                                }
                              />
                              <circle
                                cx="37"
                                cy="25"
                                r="3.2"
                                className={
                                  st === 'oven_dry' || st === 'air_dry'
                                    ? 'fill-white dark:fill-slate-900'
                                    : 'fill-sky-500'
                                }
                              />
                              <circle
                                cx="31"
                                cy="30"
                                r="2.5"
                                className={st === 'oven_dry' ? 'fill-white dark:fill-slate-900' : 'fill-sky-500'}
                              />
                            </svg>
                            <div className="text-[11px] font-bold font-mono">
                              {st === 'oven_dry' ? 'OD' : st === 'air_dry' ? 'AD' : st === 'ssd' ? 'SSD' : 'WET'}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {isFa
                        ? moistureStateMeta[sgResult.moistureState].descFa
                        : moistureStateMeta[sgResult.moistureState].descEn}
                    </p>
                  </div>

                  {/* Specific Gravity & Absorption Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                      <div className="text-[11px] text-slate-500">{isFa ? 'وزن مخصوص توده‌ای OD' : 'Bulk SG (OD)'}</div>
                      <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                        {sgResult.bulkSgOD.toFixed(3)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                      <div className="text-[11px] text-slate-500">{isFa ? 'وزن مخصوص SSD' : 'Bulk SG (SSD)'}</div>
                      <div className="text-base font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
                        {sgResult.bulkSgSSD.toFixed(3)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                      <div className="text-[11px] text-slate-500">{isFa ? 'وزن مخصوص ظاهری' : 'Apparent SG'}</div>
                      <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                        {sgResult.apparentSg.toFixed(3)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                      <div className="text-[11px] text-slate-500">{isFa ? 'ظرفیت جذب آب' : 'Absorption'}</div>
                      <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                        {sgResult.absorptionPct.toFixed(2)}%
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                      <div className="text-[11px] text-slate-500">{isFa ? 'رطوبت سطحی آزاد' : 'Free Moisture'}</div>
                      <div
                        className={`text-base font-bold font-mono tabular-nums mt-0.5 ${
                          sgResult.freeSurfaceMoisturePct > 0
                            ? 'text-sky-700 dark:text-sky-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {sgResult.freeSurfaceMoisturePct >= 0 ? '+' : ''}
                        {sgResult.freeSurfaceMoisturePct.toFixed(2)}%
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                      <div className="text-[11px] text-slate-500">{isFa ? 'جرم خشک اسکلت سنگی' : 'Dry Rock Skeleton'}</div>
                      <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                        {sgResult.batchAggOD_kgm3.toFixed(1)} kg/m³
                      </div>
                    </div>
                  </div>

                  {/* Exact Mass-Conserving Batch Correction Panel */}
                  <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 space-y-2">
                    <div className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                      {isFa
                        ? 'اصلاح دقیق جرم بچینگ (پایستگی دقیق جرم سنگ خشک)'
                        : 'Exact Field Batch Correction (Dry-Rock Mass Conservation)'}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono tabular-nums">
                      <div>
                        <div className="text-[11px] font-sans text-slate-600 dark:text-slate-400">
                          {isFa ? 'وزن توزین سنگدانه کارگاهی' : 'Weighed Field Aggregate'}
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {sgResult.batchAggField_kgm3.toFixed(1)} kg/m³
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] font-sans text-slate-600 dark:text-slate-400">
                          {isFa ? 'آب آزاد (+) یا جذب (−)' : 'Net Water Contribution'}
                        </div>
                        <div className="text-sm font-bold text-sky-700 dark:text-sky-400">
                          {sgResult.waterAdjustment_kgm3 >= 0 ? '+' : ''}
                          {sgResult.waterAdjustment_kgm3.toFixed(1)} kg/m³
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] font-sans text-slate-600 dark:text-slate-400">
                          {isFa ? 'آب نهایی قابل ورود به میکسر' : 'Adjusted Mixer Water'}
                        </div>
                        <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                          {sgResult.adjustedMixerWater_kgm3.toFixed(1)} kg/m³
                        </div>
                      </div>
                    </div>
                  </div>

                  {(isFa ? sgResult.warningsFa : sgResult.warningsEn).length > 0 && (
                    <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-3 space-y-1 text-xs text-amber-900 dark:text-amber-200">
                      {(isFa ? sgResult.warningsFa : sgResult.warningsEn).map((w, i) => (
                        <div key={i} className="flex items-start gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1722] px-4 py-3 text-[11px] text-slate-600 dark:text-slate-400 space-y-1 leading-relaxed">
            <div>
              <strong className="text-slate-800 dark:text-slate-200">
                {isFa ? 'فرضیات دقیق: ' : 'Exact Assumptions: '}
              </strong>
              {isFa
                ? 'فرمول‌های دقیق جرم خشک به کار رفته است: W_OD = W_SSD / (1 + w_abs) و W_Field = W_OD · (1 + w_field). چگالی آب ۱۰۰۰ kg/m³ فرض شده و حباب محبوس در توزین غوطه‌ور صفر است.'
                : 'Uses exact dry-skeleton conservation: W_OD = W_SSD / (1 + w_abs) and W_Field = W_OD · (1 + w_field), assuming water density 1000 kg/m³ and air-free submerged weighing.'}
            </div>
            <div className="text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isFa
                  ? 'ایمنی آزمایشگاه: هنگام خارج کردن سینی سنگدانه از آون ۱۱۰ درجه سانتی‌گراد حتماً از دستکش عایق حرارت استفاده کنید.'
                  : 'Lab Safety (PPE): Always wear heat-resistant gloves when handling trays from 110°C drying ovens.'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: PORTLAND CLINKER BOGUE PHASE ESTIMATOR (ASTM C150)         */}
      {/* ================================================================= */}
      {activeTab === 'bogue_hydration' && (
        <div className="p-5 space-y-5">
          {/* Cement Type Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(Object.keys(BOGUE_PRESETS) as (keyof typeof BOGUE_PRESETS)[]).map((k) => {
              const p = BOGUE_PRESETS[k];
              return (
                <button
 key={k}
 type="button"
 onClick={() => applyBoguePreset(k)}
 className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 hover:border-emerald-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
 >
                  {isFa ? p.labelFa : p.labelEn}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Oxide Inputs */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1722] p-4 space-y-3">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {isFa ? 'آنالیز اکسیدی سیمان پرتلند (درصد وزنی)' : 'Portland Cement Oxide Analysis (wt %)'}
              </h4>
              <div className="space-y-2.5 text-xs">
                {[
                  { id: 'ox-cao', sym: 'CaO', fa: 'اکسید کلسیم (آهک)', val: CaO, set: setCaO },
                  { id: 'ox-sio2', sym: 'SiO₂', fa: 'دی‌اکسید سیلیسیم (سیلیس)', val: SiO2, set: setSiO2 },
                  { id: 'ox-al2o3', sym: 'Al₂O₃', fa: 'اکسید آلومینیوم (آلومینا)', val: Al2O3, set: setAl2O3 },
                  { id: 'ox-fe2o3', sym: 'Fe₂O₃', fa: 'اکسید آهن', val: Fe2O3, set: setFe2O3 },
                  { id: 'ox-so3', sym: 'SO₃', fa: 'تری‌اکسید گوگرد (گچ)', val: SO3, set: setSO3 },
                ].map((ox) => (
                  <div key={ox.id} className="flex items-center justify-between gap-2">
                    <label htmlFor={ox.id} className="text-slate-700 dark:text-slate-300">
                      <span className="font-mono font-semibold text-slate-900 dark:text-white">{ox.sym}</span>
                      {isFa ? ` · ${ox.fa}` : ''}
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        id={ox.id}
                        type="number"
                        step={0.1}
                        min={0}
                        max={80}
                        value={ox.val}
                        onChange={(e) => ox.set(Number(e.target.value))}
                        className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-900 dark:text-white font-mono tabular-nums text-xs text-left"
                        dir="ltr"
                      />
                      <span className="text-[11px] font-mono text-slate-500">%</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400">
                <span>{isFa ? 'مجموع ۵ اکسید اصلی' : 'Sum of 5 Major Oxides'}</span>
                <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                  {(CaO + SiO2 + Al2O3 + Fe2O3 + SO3).toFixed(1)}%
                </span>
              </div>
            </div>

            {/* Bogue Phase Output & Stacked Bar */}
            <div className="lg:col-span-7 space-y-4">
              {!bogueResult.ok ? (
                <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-4 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{isFa ? bogueResult.errorFa : bogueResult.errorEn}</span>
                </div>
              ) : (
                <>
                  {/* Stacked Horizontal SVG Phase Composition Bar */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#09141E] p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {isFa ? 'ترکیب فازی بالقوه بوگ (ASTM C150)' : 'Bogue Potential Phase Composition (ASTM C150)'}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">
                        A/F = {bogueResult.aluminaIronRatio.toFixed(2)} (
                        {bogueResult.aluminaIronRatio >= 0.64 ? '≥ 0.64' : '< 0.64'})
                      </span>
                    </div>

                    {(() => {
                      const c3s = Math.max(0, bogueResult.C3S_pct);
                      const c2s = Math.max(0, bogueResult.C2S_pct);
                      const c3a = Math.max(0, bogueResult.C3A_pct);
                      const c4af = Math.max(0, bogueResult.C4AF_pct);
                      const total = Math.max(100, c3s + c2s + c3a + c4af);
                      const w1 = (c3s / total) * 500;
                      const w2 = (c2s / total) * 500;
                      const w3 = (c3a / total) * 500;
                      const w4 = (c4af / total) * 500;
                      return (
                        <svg viewBox="0 0 500 44" className="w-full h-11" role="img" aria-label="Bogue clinker phases">
                          <rect x={0} y={4} width={500} height={32} rx={6} className="fill-slate-100 dark:fill-slate-800" />
                          <rect x={0} y={4} width={w1} height={32} rx={0} fill="#059669" />
                          <rect x={w1} y={4} width={w2} height={32} fill="#0284c7" />
                          <rect x={w1 + w2} y={4} width={w3} height={32} fill="#007AFF" />
                          <rect x={w1 + w2 + w3} y={4} width={w4} height={32} fill="#64748b" />
                        </svg>
                      );
                    })()}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono tabular-nums">
                      <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900 p-2.5">
                        <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">C₃S (Alite)</div>
                        <div className="text-base font-bold text-slate-900 dark:text-white">{bogueResult.C3S_pct.toFixed(1)}%</div>
                        <div className="text-[10px] font-sans text-slate-600 dark:text-slate-400">
                          {isFa ? 'مقاومت زودرس' : 'Early strength'}
                        </div>
                      </div>
                      <div className="rounded-lg bg-sky-50 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-900 p-2.5">
                        <div className="text-[11px] font-bold text-sky-800 dark:text-sky-300">C₂S (Belite)</div>
                        <div className="text-base font-bold text-slate-900 dark:text-white">{bogueResult.C2S_pct.toFixed(1)}%</div>
                        <div className="text-[10px] font-sans text-slate-600 dark:text-slate-400">
                          {isFa ? 'مقاومت بلندمدت' : 'Late strength'}
                        </div>
                      </div>
                      <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900 p-2.5">
                        <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300">C₃A (Aluminate)</div>
                        <div className="text-base font-bold text-slate-900 dark:text-white">{bogueResult.C3A_pct.toFixed(1)}%</div>
                        <div className="text-[10px] font-sans text-slate-600 dark:text-slate-400">
                          {isFa ? 'گرما و سولفات' : 'Heat & sulfates'}
                        </div>
                      </div>
                      <div className="rounded-lg bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-2.5">
                        <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">C₄AF (Ferrite)</div>
                        <div className="text-base font-bold text-slate-900 dark:text-white">{bogueResult.C4AF_pct.toFixed(1)}%</div>
                        <div className="text-[10px] font-sans text-slate-600 dark:text-slate-400">
                          {isFa ? 'کمک‌ذوب و رنگ' : 'Flux & gray color'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Trait & Sulfate Assessment */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2 text-xs">
                    <div className="flex items-start gap-2">
                      <Info className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {isFa ? 'مشخصه مهندسی غالب: ' : 'Dominant Engineering Profile: '}
                        </span>
                        <span className="text-slate-700 dark:text-slate-300">
                          {isFa ? bogueResult.dominantTraitFa : bogueResult.dominantTraitEn}
                        </span>
                      </div>
                    </div>
                    <div className="text-slate-700 dark:text-slate-300">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {isFa ? 'ارزیابی حمله سولفاتی: ' : 'Sulfate Exposure Assessment: '}
                      </span>
                      {isFa ? bogueResult.sulfateRiskFa : bogueResult.sulfateRiskEn}
                    </div>
                    {(isFa ? bogueResult.warningsFa : bogueResult.warningsEn).map((w, idx) => (
                      <div key={idx} className="text-amber-800 dark:text-amber-300 flex items-start gap-1.5 pt-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1722] px-4 py-3 text-[11px] text-slate-600 dark:text-slate-400 space-y-1 leading-relaxed">
            <div>
              <strong className="text-slate-800 dark:text-slate-200">
                {isFa ? 'محدودیت علمی معادلات بوگ: ' : 'Scientific Limitation of Bogue Equations: '}
              </strong>
              {isFa
                ? 'معادلات بوگ ترکیب فازی بالقوه را با فرض تعادل کامل سردشدن کلینکر و نبود محلول‌های جامد پیچیده برآورد می‌کنند؛ برای اندازه‌گیری مستقیم فازهای واقعی از پراش اشعه ایکس (XRD / Rietveld) استفاده می‌شود.'
                : 'Bogue equations estimate potential phases assuming equilibrium cooling without minor-oxide solid solutions; direct quantitative measurement requires X-ray diffraction (XRD / Rietveld).'}
            </div>
            <div className="text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isFa
                  ? 'ایمنی: سیمان خشک و خمیر تازه به شدت قلیایی (pH ≈ 12.5–13.5) و سوزاننده پوست و چشم است؛ استفاده از دستکش نیتریل، ماسک و عینک الزامی است.'
                  : 'Safety (PPE): Dry cement and fresh paste are highly alkaline (pH ≈ 12.5–13.5) and can cause chemical burns; wear nitrile gloves, mask, and goggles.'}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
