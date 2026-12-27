import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FlaskConical,
  Gauge,
  Hammer,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  analyzeCompressionSpecimenC39,
  analyzeShrinkageCreepAndNdt,
  analyzeStressStrainCurve,
  type AstmC39FractureType,
  type ItzQualityId,
  type SpecimenGeometryId,
  type StressStrainModelId,
} from '../../lib/concrete/concrete_tech_labs';

export type ConcreteHardenedLabTab = 'compression_c39' | 'stress_strain' | 'creep_ndt';

interface ConcreteHardenedLabProps {
  langMode: LangMode;
  defaultTab?: ConcreteHardenedLabTab;
}

export const ConcreteHardenedLab: React.FC<ConcreteHardenedLabProps> = ({
  langMode,
  defaultTab = 'compression_c39',
}) => {
  const isFa = langMode !== 'en';
  const showBi = langMode === 'bi';
  const [activeTab, setActiveTab] = useState<ConcreteHardenedLabTab>(defaultTab);

  // ---- Tab 1 (Lab 5): Compression C39 / Cube vs Cylinder State ----
  const [specimenType, setSpecimenType] = useState<SpecimenGeometryId>('cyl_150x300');
  const [dimensionMm, setDimensionMm] = useState<number>(150);
  const [lengthMm, setLengthMm] = useState<number>(300);
  const [failureLoadKn, setFailureLoadKn] = useState<number>(565);
  const [fractureType, setFractureType] = useState<AstmC39FractureType>('type_1');
  const [specifiedFcC39, setSpecifiedFcC39] = useState<number>(30);

  // ---- Tab 2 (Lab 6): Nonlinear Stress-Strain Curve State ----
  const [ssFcMpa, setSsFcMpa] = useState<number>(35);
  const [ssUnitWeight, setSsUnitWeight] = useState<number>(2350);
  const [ssModel, setSsModel] = useState<StressStrainModelId>('popovics');
  const [ssConfRatio, setSsConfRatio] = useState<number>(0.10);
  const [ssItzQuality, setSsItzQuality] = useState<ItzQualityId>('standard');

  // ---- Tab 3 (CT-10 / CT-11): Shrinkage, Creep & NDT/Core Diagnostic State ----
  const [ndtFcMpa, setNdtFcMpa] = useState<number>(30);
  const [sustainedRatio, setSustainedRatio] = useState<number>(0.30);
  const [rhPct, setRhPct] = useState<number>(55);
  const [loadingAgeDays, setLoadingAgeDays] = useState<number>(28);
  const [durationDays, setDurationDays] = useState<number>(365);
  const [vsRatioMm, setVsRatioMm] = useState<number>(75);
  const [reboundR, setReboundR] = useState<number>(34);
  const [upvKmS, setUpvKmS] = useState<number>(4.15);
  const [core1, setCore1] = useState<number>(27.2);
  const [core2, setCore2] = useState<number>(26.4);
  const [core3, setCore3] = useState<number>(25.1);
  const [surfaceCarbonated, setSurfaceCarbonated] = useState<boolean>(false);

  const compRes = useMemo(
    () =>
      analyzeCompressionSpecimenC39({
        specimenType,
        dimension_mm: dimensionMm,
        length_mm: lengthMm,
        failureLoad_kN: failureLoadKn,
        fractureType,
        specifiedFc_MPa: specifiedFcC39,
      }),
    [specimenType, dimensionMm, lengthMm, failureLoadKn, fractureType, specifiedFcC39]
  );

  const ssRes = useMemo(
    () =>
      analyzeStressStrainCurve({
        fc_MPa: ssFcMpa,
        unitWeight_kg_m3: ssUnitWeight,
        model: ssModel,
        confinementRatio: ssConfRatio,
        itzQuality: ssItzQuality,
      }),
    [ssFcMpa, ssUnitWeight, ssModel, ssConfRatio, ssItzQuality]
  );

  const ndtRes = useMemo(
    () =>
      analyzeShrinkageCreepAndNdt({
        fc_MPa: ndtFcMpa,
        sustainedStressRatio: sustainedRatio,
        relativeHumidity_pct: rhPct,
        ageAtLoading_days: loadingAgeDays,
        duration_days: durationDays,
        volumeSurfaceRatio_mm: vsRatioMm,
        reboundNumber_R: reboundR,
        upv_km_s: upvKmS,
        coreStrengths_MPa: [core1, core2, core3],
        surfaceCarbonated,
      }),
    [
      ndtFcMpa,
      sustainedRatio,
      rhPct,
      loadingAgeDays,
      durationDays,
      vsRatioMm,
      reboundR,
      upvKmS,
      core1,
      core2,
      core3,
      surfaceCarbonated,
    ]
  );

  const applySpecimenPreset = (kind: SpecimenGeometryId) => {
    setSpecimenType(kind);
    if (kind === 'cyl_150x300') {
      setDimensionMm(150);
      setLengthMm(300);
      setFailureLoadKn(565);
      setFractureType('type_1');
    } else if (kind === 'cyl_100x200') {
      setDimensionMm(100);
      setLengthMm(200);
      setFailureLoadKn(256);
      setFractureType('type_2');
    } else if (kind === 'cube_150') {
      setDimensionMm(150);
      setLengthMm(150);
      setFailureLoadKn(890);
      setFractureType('type_1');
    } else if (kind === 'cube_100') {
      setDimensionMm(100);
      setLengthMm(100);
      setFailureLoadKn(410);
      setFractureType('type_1');
    } else {
      setDimensionMm(100);
      setLengthMm(140);
      setFailureLoadKn(228);
      setFractureType('type_3');
    }
  };

  // Build SVG polyline helper for Lab 6 Stress-Strain chart
  const ssSvg = useMemo(() => {
    if (!ssRes.ok || ssRes.curvePoints.length === 0) return null;
    const W = 460;
    const H = 240;
    const padL = 48;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxEps = ssRes.ultimateStrain;
    const maxSig = Math.max(ssRes.peakStress_MPa, ssFcMpa) * 1.12;

    const toX = (eps: number) => padL + (eps / maxEps) * plotW;
    const toY = (sig: number) => padT + plotH - (sig / maxSig) * plotH;

    const mainPath = ssRes.curvePoints
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.strain).toFixed(1)} ${toY(p.stress_MPa).toFixed(1)}`)
      .join(' ');
    const basePath = ssRes.unconfinedBaselinePoints
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.strain).toFixed(1)} ${toY(p.stress_MPa).toFixed(1)}`)
      .join(' ');

    // Secant Ec line up to 0.45 * peakStress (clipped to maxEps)
    const secSig = 0.45 * ssFcMpa;
    const secEps = Math.min(maxEps, secSig / ssRes.ecEffective_MPa);
    const peakX = toX(ssRes.peakStrain);
    const peakY = toY(ssRes.peakStress_MPa);

    return {
      W,
      H,
      padL,
      padT,
      plotW,
      plotH,
      maxEps,
      maxSig,
      mainPath,
      basePath,
      peakX,
      peakY,
      secX: toX(secEps),
      secY: toY(secSig),
      toX,
      toY,
    };
  }, [ssRes, ssFcMpa]);

  // Build SVG polyline helper for Tab 3 Time-Dependent Shrinkage & Creep chart (log-day x-axis)
  const timeSvg = useMemo(() => {
    if (!ndtRes.ok || ndtRes.timeSeries.length === 0) return null;
    const W = 440;
    const H = 200;
    const padL = 48;
    const padR = 18;
    const padT = 18;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxLog = Math.log10(3650);
    const maxStrain = Math.max(
      400,
      ...ndtRes.timeSeries.map((pt) => pt.totalStrain_microstrain)
    ) * 1.12;

    const toX = (day: number) => padL + (Math.log10(Math.max(1, day)) / maxLog) * plotW;
    const toY = (uEps: number) => padT + plotH - (uEps / maxStrain) * plotH;

    const totalPath = ndtRes.timeSeries
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.day).toFixed(1)} ${toY(p.totalStrain_microstrain).toFixed(1)}`)
      .join(' ');
    const shPath = ndtRes.timeSeries
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.day).toFixed(1)} ${toY(p.shrinkage_microstrain).toFixed(1)}`)
      .join(' ');
    const elY = toY(ndtRes.elasticStrain_microstrain);
    const curX = toX(durationDays);
    const curY = toY(ndtRes.totalStrain_microstrain);

    return {
      W,
      H,
      padL,
      padT,
      plotW,
      plotH,
      maxStrain,
      totalPath,
      shPath,
      elY,
      curX,
      curY,
      toX,
      toY,
    };
  }, [ndtRes, durationDays]);

  return (
    <section
      className="my-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
      aria-label={isFa ? 'آزمایشگاه مجازی بتن سخت‌شده و آزمایشگاه بتن' : 'Hardened Concrete & Testing Virtual Laboratory'}
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {isFa
                ? 'آزمایشگاه مجازی مسیر الف (فاز ۵) · آزمایشگاه ۵، آزمایشگاه ۶ و تحلیل خزش/NDT'
                : 'Track A Virtual Lab (Phase 5) · Lab 5, Lab 6 & Time-Dependent / NDT'}
            </p>
            <h3 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-slate-100">
              {isFa
                ? 'آزمایشگاه تعاملی بتن سخت‌شده، منحنی تنش–کرنش و ارزیابی مخرب/غیرمخرب'
                : 'Interactive Hardened Concrete, Stress–Strain & Lab Testing Workbench'}
            </h3>
            {showBi && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ASTM C39 Compression & Cube/Cylinder · Hognestad / Popovics / Mander σ–ε · ACI 209R Shrinkage/Creep & ASTM C42/C805/C597
              </p>
            )}
          </div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/75 dark:bg-slate-800/90">
            <button
 type="button"
 onClick={() => setActiveTab('compression_c39')}
 className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors flex items-center gap-1.5 ${
 activeTab === 'compression_c39'
 ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-sm'
 : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
              <Gauge className="w-3.5 h-3.5 shrink-0" />
              {isFa ? 'آزمایشگاه ۵: فشار C39' : 'Lab 5: C39 Press'}
            </button>
            <button
 type="button"
 onClick={() => setActiveTab('stress_strain')}
 className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors flex items-center gap-1.5 ${
 activeTab === 'stress_strain'
 ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm'
 : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
              <Activity className="w-3.5 h-3.5 shrink-0" />
              {isFa ? 'آزمایشگاه ۶: تنش–کرنش' : 'Lab 6: σ–ε Curve'}
            </button>
            <button
 type="button"
 onClick={() => setActiveTab('creep_ndt')}
 className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors flex items-center gap-1.5 ${
 activeTab === 'creep_ndt'
 ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-sm'
 : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
              <Hammer className="w-3.5 h-3.5 shrink-0" />
              {isFa ? 'خزش، جمع‌شدگی و NDT' : 'Creep, Shrinkage & NDT'}
            </button>
          </div>
        </div>
      </div>

      {/* ================= TAB 1: LAB 5 COMPRESSION (ASTM C39 / CUBE VS CYLINDER) ================= */}
      {activeTab === 'compression_c39' && (
        <div className="p-5 space-y-5">
          {/* Specimen Presets */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {isFa ? 'انتخاب سریع هندسه نمونه استاندارد:' : 'Quick specimen geometry presets:'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'cyl_150x300' as SpecimenGeometryId, fa: 'استوانه ۱۵۰×۳۰۰', en: 'Cyl 150×300' },
                { id: 'cyl_100x200' as SpecimenGeometryId, fa: 'استوانه ۱۰۰×۲۰۰', en: 'Cyl 100×200' },
                { id: 'cube_150' as SpecimenGeometryId, fa: 'مکعب ۱۵۰ mm', en: 'Cube 150 mm' },
                { id: 'cube_100' as SpecimenGeometryId, fa: 'مکعب ۱۰۰ mm', en: 'Cube 100 mm' },
                { id: 'core_custom' as SpecimenGeometryId, fa: 'مغزه C42 (L/D آزاد)', en: 'Core C42 (Custom L/D)' },
              ].map((p) => (
                <button
 key={p.id}
 type="button"
 onClick={() => applySpecimenPreset(p.id)}
 className={`px-2.5 py-1 text-xs font-medium rounded-md border whitespace-nowrap transition-colors ${
 specimenType === p.id
 ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200'
 : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
 }`}
 >
                  {isFa ? p.fa : p.en}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Controls */}
            <div className="lg:col-span-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {specimenType.startsWith('cube')
                      ? isFa ? 'ضلع مکعب b (mm)' : 'Cube Side b (mm)'
                      : isFa ? 'قطر نمونه D (mm)' : 'Diameter D (mm)'}
                  </label>
                  <input
                    type="number"
                    min={40}
                    max={400}
                    step={5}
                    disabled={specimenType !== 'core_custom'}
                    value={dimensionMm}
                    onChange={(e) => setDimensionMm(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {isFa ? 'ارتفاع / طول L (mm)' : 'Length / Height L (mm)'}
                  </label>
                  <input
                    type="number"
                    min={40}
                    max={600}
                    step={5}
                    disabled={specimenType !== 'core_custom'}
                    value={specimenType.startsWith('cube') ? dimensionMm : lengthMm}
                    onChange={(e) => setLengthMm(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label className="font-medium text-slate-700 dark:text-slate-300">
                    {isFa ? 'بار حداکثر شکست جک فشاری P (kN)' : 'Peak Compression Load P (kN)'}
                  </label>
                  <span className="font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                    {failureLoadKn} kN
                  </span>
                </div>
                <input
                  type="range"
                  min={80}
                  max={2500}
                  step={5}
                  value={failureLoadKn}
                  onChange={(e) => setFailureLoadKn(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="number"
                    min={10}
                    max={10000}
                    step={1}
                    value={failureLoadKn}
                    onChange={(e) => setFailureLoadKn(Number(e.target.value))}
                    className="w-28 px-2.5 py-1 text-xs font-mono tabular-nums rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {isFa ? 'مقدار دقیق (kN)' : 'Exact load (kN)'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {isFa ? "مقاومت مشخصه طرح f'c (MPa)" : "Specified f'c (MPa)"}
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={90}
                    step={5}
                    value={specifiedFcC39}
                    onChange={(e) => setSpecifiedFcC39(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {isFa ? 'الگوی شکست (ASTM C39)' : 'Fracture Type (ASTM C39)'}
                  </label>
                  <select
                    value={fractureType}
                    onChange={(e) => setFractureType(e.target.value as AstmC39FractureType)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  >
                    <option value="type_1">{isFa ? 'نوع ۱ — مخروطی متقارن (معتبر)' : 'Type 1 — Cones both ends'}</option>
                    <option value="type_2">{isFa ? 'نوع ۲ — یک مخروط + ترک قائم' : 'Type 2 — One cone + vertical'}</option>
                    <option value="type_3">{isFa ? 'نوع ۳ — ستونی قائم (HSC)' : 'Type 3 — Columnar vertical'}</option>
                    <option value="type_4">{isFa ? 'نوع ۴ — برشی مورب' : 'Type 4 — Diagonal shear'}</option>
                    <option value="type_5">{isFa ? 'نوع ۵ — خردشدگی لبه (هشدار کلاهک)' : 'Type 5 — Side edge (Cap issue)'}</option>
                    <option value="type_6">{isFa ? 'نوع ۶ — نوک‌تیز (خروج از مرکزیت)' : 'Type 6 — Pointed end (Eccentric)'}</option>
                  </select>
                </div>
              </div>

              {/* Fracture Evaluation Text */}
              {compRes.ok && (
                <div
                  className={`p-3 rounded-xl border text-xs leading-relaxed ${
                    compRes.fractureValid
                      ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                      : 'border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {compRes.fractureValid ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                    )}
                    <span>{isFa ? compRes.fractureNoteFa : compRes.fractureNoteEn}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Live Compression Press Visual + KPI Readouts */}
            <div className="lg:col-span-7 space-y-4">
              {!compRes.ok ? (
                <div className="p-4 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-sm text-rose-800 dark:text-rose-200">
                  {isFa ? compRes.errorFa : compRes.errorEn}
                </div>
              ) : (
                <>
                  {/* Live SVG Press & Specimen */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 p-3">
                    <svg
                      viewBox="0 0 420 164"
                      className="w-full h-auto"
                      role="img"
                      aria-label="Live Compression Specimen Visualizer"
                    >
                      {/* Top Hydraulic Ram */}
                      <rect x="78" y="8" width="24" height="16" fill="#475569" />
                      <rect x="46" y="24" width="88" height="10" rx="2" fill="#334155" />
                      {/* Downward Load Arrow */}
                      <text x="148" y="24" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-mono font-bold">
                        P = {failureLoadKn} kN ↓
                      </text>

                      {/* Dynamic Specimen Rectangle */}
                      {(() => {
                        const hPx = compRes.specimenShape === 'cube'
                          ? 68
                          : Math.max(46, Math.min(96, 48 * compRes.aspectRatioLD));
                        const wPx = compRes.specimenShape === 'cube' ? 68 : 48;
                        const x0 = 90 - wPx / 2;
                        const y0 = 34;
                        const yBot = y0 + hPx;
                        return (
                          <>
                            <rect
                              x={x0}
                              y={y0}
                              width={wPx}
                              height={hPx}
                              fill="#cbd5e1"
                              stroke="#334155"
                              strokeWidth="1.5"
                            />
                            {/* Platen friction cones */}
                            <polygon
                              points={`${x0},${y0} ${x0 + wPx},${y0} ${x0 + wPx / 2},${y0 + Math.min(hPx * 0.48, wPx * 0.65)}`}
                              fill={compRes.fractureValid ? '#10b981' : '#f43f5e'}
                              fillOpacity="0.35"
                            />
                            <polygon
                              points={`${x0},${yBot} ${x0 + wPx},${yBot} ${x0 + wPx / 2},${yBot - Math.min(hPx * 0.48, wPx * 0.65)}`}
                              fill={compRes.fractureValid ? '#10b981' : '#f43f5e'}
                              fillOpacity="0.35"
                            />
                            {/* Fracture Line */}
                            {fractureType === 'type_3' && (
                              <>
                                <line x1={x0 + wPx * 0.35} y1={y0} x2={x0 + wPx * 0.35} y2={yBot} stroke="#b91c1c" strokeWidth="1.4" strokeDasharray="3 2" />
                                <line x1={x0 + wPx * 0.65} y1={y0} x2={x0 + wPx * 0.65} y2={yBot} stroke="#b91c1c" strokeWidth="1.4" strokeDasharray="3 2" />
                              </>
                            )}
                            {fractureType === 'type_4' && (
                              <line x1={x0 + 4} y1={y0 + 6} x2={x0 + wPx - 4} y2={yBot - 6} stroke="#b91c1c" strokeWidth="1.8" />
                            )}
                            {(fractureType === 'type_5' || fractureType === 'type_6') && (
                              <path
                                d={`M ${x0 + wPx - 12} ${y0} L ${x0 + wPx} ${y0 + 24}`}
                                stroke="#dc2626"
                                strokeWidth="2.2"
                              />
                            )}
                            {/* Bottom Platen */}
                            <rect x="46" y={yBot} width="88" height="10" rx="2" fill="#334155" />
                            <text x="90" y={yBot + 24} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px] font-mono">
                              L/D = {compRes.aspectRatioLD.toFixed(2)} · k_LD = {compRes.ldCorrectionFactor.toFixed(3)}
                            </text>
                          </>
                        );
                      })()}

                      {/* Right Side Live Summary Bars */}
                      <text x="195" y="48" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-bold">
                        {isFa ? 'مقایسه مقاومت استوانه در برابر مکعب ۱۵۰mm' : 'Cylinder 150×300 vs. Cube 150 mm Comparison'}
                      </text>

                      {/* Cylinder Bar */}
                      <text x="195" y="74" className="fill-slate-600 dark:fill-slate-300 text-[8.8px]">
                        {isFa ? 'استوانه معادل (f\'c)' : 'Equiv. Cylinder'}
                      </text>
                      <rect x="195" y="80" width="195" height="14" rx="4" className="fill-slate-200 dark:fill-slate-800" />
                      <rect
                        x="195"
                        y="80"
                        width={Math.min(195, (compRes.equivCylinder150_MPa / Math.max(60, compRes.equivCube150_MPa * 1.15)) * 195)}
                        height="14"
                        rx="4"
                        fill="#059669"
                      />
                      <text x="396" y="91" textAnchor="end" className="fill-emerald-800 dark:fill-emerald-300 text-[9.5px] font-mono font-bold">
                        {compRes.equivCylinder150_MPa.toFixed(1)} MPa
                      </text>

                      {/* Cube Bar */}
                      <text x="195" y="114" className="fill-slate-600 dark:fill-slate-300 text-[8.8px]">
                        {isFa ? 'مکعب ۱۵۰ معادل (f_cu)' : 'Equiv. 150 Cube'}
                      </text>
                      <rect x="195" y="120" width="195" height="14" rx="4" className="fill-slate-200 dark:fill-slate-800" />
                      <rect
                        x="195"
                        y="120"
                        width={Math.min(195, (compRes.equivCube150_MPa / Math.max(60, compRes.equivCube150_MPa * 1.15)) * 195)}
                        height="14"
                        rx="4"
                        fill="#0284c7"
                      />
                      <text x="396" y="131" textAnchor="end" className="fill-sky-800 dark:fill-sky-300 text-[9.5px] font-mono font-bold">
                        {compRes.equivCube150_MPa.toFixed(1)} MPa
                      </text>

                      <text x="195" y="152" className="fill-slate-500 dark:fill-slate-400 text-[8.2px] font-mono">
                        {isFa
                          ? `نسبت تقریبی استوانه/مکعب در این رده ≈ ${compRes.approxCylToCubeRatio.toFixed(2)}`
                          : `Strength-dependent Cyl/Cube ratio ≈ ${compRes.approxCylToCubeRatio.toFixed(2)}`}
                      </text>
                    </svg>
                  </div>

                  {/* KPI Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isFa ? 'سطح مقطع A' : 'Cross-Section A'}
                      </p>
                      <p className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {compRes.area_mm2.toFixed(0)} <span className="text-[11px] font-normal">mm²</span>
                      </p>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isFa ? 'مقاومت تصحیح‌شده نمونه' : 'Corrected Stress'}
                      </p>
                      <p className="mt-1 text-base font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                        {compRes.correctedStrength_MPa.toFixed(2)} <span className="text-[11px] font-normal">MPa</span>
                      </p>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isFa ? 'تخمین کشش برزیلی / خمشی' : 'Est. f_ct / f_r (ACI)'}
                      </p>
                      <p className="mt-1 text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {compRes.estSplittingTensile_MPa.toFixed(2)} / {compRes.estFlexuralMor_MPa.toFixed(2)}{' '}
                        <span className="text-[10px] font-normal">MPa</span>
                      </p>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isFa ? "مقایسه با f'c طرح" : "vs. Specified f'c"}
                      </p>
                      <p
                        className={`mt-1 text-sm font-bold ${
                          compRes.meetsSpecifiedFc
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {compRes.meetsSpecifiedFc
                          ? isFa ? `≥ ${specifiedFcC39} MPa (بالاتر از مشخصه)` : `≥ ${specifiedFcC39} MPa (Meets)`
                          : isFa ? `< ${specifiedFcC39} MPa (کمتر از مشخصه)` : `< ${specifiedFcC39} MPa (Below)`}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Warnings */}
          {compRes.ok && compRes.warningsFa.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
              {(isFa ? compRes.warningsFa : compRes.warningsEn).map((w, idx) => (
                <p key={idx} className="flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <span>{w}</span>
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: LAB 6 NONLINEAR STRESS-STRAIN CURVE ================= */}
      {activeTab === 'stress_strain' && (
        <div className="p-5 space-y-5">
          {/* Model Selector & Presets */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'hognestad' as StressStrainModelId, fa: 'مدل هگنستاد (Hognestad)', en: 'Hognestad' },
                { id: 'popovics' as StressStrainModelId, fa: 'مدل پوپوویکس (Popovics/HSC)', en: 'Popovics / HSC' },
                { id: 'confined_mander' as StressStrainModelId, fa: 'بتن محصورشده (Mander)', en: 'Confined (Mander)' },
              ].map((m) => (
                <button
 key={m.id}
 type="button"
 onClick={() => setSsModel(m.id)}
 className={`px-2.5 py-1 text-xs font-semibold rounded-md border whitespace-nowrap transition-colors ${
 ssModel === m.id
 ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
 : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
 }`}
 >
                  {isFa ? m.fa : m.en}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
 type="button"
 onClick={() => {
 setSsFcMpa(28);
 setSsUnitWeight(2350);
 setSsModel('popovics');
 setSsItzQuality('standard');
 }}
 className="px-2 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
 >
                {isFa ? 'بتن معمولی C28' : 'Normal C28'}
              </button>
              <button
 type="button"
 onClick={() => {
 setSsFcMpa(75);
 setSsUnitWeight(2420);
 setSsModel('popovics');
 setSsItzQuality('dense_silica_fume');
 }}
 className="px-2 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
 >
                {isFa ? 'پرمقاومت ترد C75' : 'Brittle HSC C75'}
              </button>
              <button
 type="button"
 onClick={() => {
 setSsFcMpa(35);
 setSsUnitWeight(2350);
 setSsModel('confined_mander');
 setSsConfRatio(0.12);
 setSsItzQuality('standard');
 }}
 className="px-2 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
 >
                {isFa ? 'ستون محصورشده لرزه‌ای' : 'Seismic Confined Core'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Sliders */}
            <div className="lg:col-span-4 space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label className="font-medium text-slate-700 dark:text-slate-300">
                    {isFa ? "مقاومت فشاری محصورنشده f'c" : "Unconfined f'c"}
                  </label>
                  <span className="font-mono font-bold tabular-nums text-teal-700 dark:text-teal-300">
                    {ssFcMpa} MPa
                  </span>
                </div>
                <input
                  type="range"
                  min={18}
                  max={90}
                  step={1}
                  value={ssFcMpa}
                  onChange={(e) => setSsFcMpa(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <label className="font-medium text-slate-700 dark:text-slate-300">
                    {isFa ? 'چگالی بتن wc (kg/m³)' : 'Unit Weight w_c (kg/m³)'}
                  </label>
                  <span className="font-mono font-bold tabular-nums text-slate-800 dark:text-slate-200">
                    {ssUnitWeight} kg/m³
                  </span>
                </div>
                <input
                  type="range"
                  min={1600}
                  max={2500}
                  step={25}
                  value={ssUnitWeight}
                  onChange={(e) => setSsUnitWeight(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {isFa ? 'کیفیت ریزساختار و ناحیه انتقال (ITZ)' : 'Microstructure & ITZ Density'}
                </label>
                <select
                  value={ssItzQuality}
                  onChange={(e) => setSsItzQuality(e.target.value as ItzQualityId)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                >
                  <option value="poor_high_wcm">
                    {isFa ? 'ITZ متخلخل (w/cm بالا و آب‌انداختگی — افت سختی)' : 'Porous ITZ (High w/cm — Lower Ec)'}
                  </option>
                  <option value="standard">
                    {isFa ? 'ITZ استاندارد (بتن سازه‌ای معمولی)' : 'Standard ITZ (Normal Concrete)'}
                  </option>
                  <option value="dense_silica_fume">
                    {isFa ? 'ITZ متراکم (w/cm پایین + دوده سیلیسی)' : 'Dense ITZ (Low w/cm + Silica Fume)'}
                  </option>
                </select>
              </div>

              {ssModel === 'confined_mander' && (
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <label className="font-medium text-slate-700 dark:text-slate-300">
                      {isFa ? "نسبت فشار محصورکننده f'l / f'c" : "Confinement Ratio f'_l / f'_c"}
                    </label>
                    <span className="font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                      {(ssConfRatio * 100).toFixed(0)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.02}
                    max={0.22}
                    step={0.01}
                    value={ssConfRatio}
                    onChange={(e) => setSsConfRatio(Number(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                </div>
              )}

              {ssRes.ok && (
                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 space-y-1.5 text-xs">
                  <p className="font-semibold text-slate-800 dark:text-slate-100">
                    {isFa ? ssRes.brittlenessLabelFa : ssRes.brittlenessLabelEn}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    E_c (ACI w_c) = {ssRes.ecAciDensity_MPa.toFixed(0)} MPa · E_c (4700√f&apos;c) ={' '}
                    {ssRes.ecNormalWeight_MPa.toFixed(0)} MPa
                  </p>
                </div>
              )}
            </div>

            {/* Live SVG Stress-Strain Plot + KPIs */}
            <div className="lg:col-span-8 space-y-4">
              {ssRes.ok && ssSvg && (
                <>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/70 p-3">
                    <svg
                      viewBox={`0 0 ${ssSvg.W} ${ssSvg.H}`}
                      className="w-full h-auto"
                      role="img"
                      aria-label="Nonlinear Concrete Stress-Strain Plot"
                    >
                      {/* Horizontal grid */}
                      {[0.25, 0.5, 0.75, 1.0].map((frac) => {
                        const y = ssSvg.padT + ssSvg.plotH * (1 - frac);
                        const lbl = (ssSvg.maxSig * frac).toFixed(0);
                        return (
                          <g key={frac}>
                            <line
                              x1={ssSvg.padL}
                              y1={y}
                              x2={ssSvg.padL + ssSvg.plotW}
                              y2={y}
                              className="stroke-slate-200 dark:stroke-slate-800"
                              strokeWidth="1"
                            />
                            <text
                              x={ssSvg.padL - 6}
                              y={y + 3}
                              textAnchor="end"
                              className="fill-slate-500 dark:fill-slate-400 text-[8.5px] font-mono"
                            >
                              {lbl}
                            </text>
                          </g>
                        );
                      })}

                      {/* Axes */}
                      <line
                        x1={ssSvg.padL}
                        y1={ssSvg.padT}
                        x2={ssSvg.padL}
                        y2={ssSvg.padT + ssSvg.plotH}
                        stroke="#64748b"
                        strokeWidth="1.5"
                      />
                      <line
                        x1={ssSvg.padL}
                        y1={ssSvg.padT + ssSvg.plotH}
                        x2={ssSvg.padL + ssSvg.plotW}
                        y2={ssSvg.padT + ssSvg.plotH}
                        stroke="#64748b"
                        strokeWidth="1.5"
                      />

                      {/* Unconfined baseline curve (dashed) */}
                      <path
                        d={ssSvg.basePath}
                        fill="none"
                        stroke="#94a3b8"
                        strokeWidth="1.8"
                        strokeDasharray="5 3"
                      />

                      {/* Active constitutive curve */}
                      <path
                        d={ssSvg.mainPath}
                        fill="none"
                        stroke={ssModel === 'confined_mander' ? '#059669' : '#0d9488'}
                        strokeWidth="2.8"
                      />

                      {/* Secant Ec chord to 0.45 f'c */}
                      <line
                        x1={ssSvg.padL}
                        y1={ssSvg.padT + ssSvg.plotH}
                        x2={ssSvg.secX}
                        y2={ssSvg.secY}
                        stroke="#007AFF"
                        strokeWidth="1.5"
                        strokeDasharray="3 2"
                      />

                      {/* Peak Point marker */}
                      <circle cx={ssSvg.peakX} cy={ssSvg.peakY} r="4.5" fill="#0f766e" stroke="#ffffff" strokeWidth="1.4" />
                      <text
                        x={Math.min(ssSvg.W - 85, ssSvg.peakX + 8)}
                        y={Math.max(16, ssSvg.peakY - 6)}
                        className="fill-teal-800 dark:fill-teal-300 text-[9px] font-mono font-bold"
                      >
                        ({ssRes.peakStrain.toFixed(4)}, {ssRes.peakStress_MPa.toFixed(1)} MPa)
                      </text>

                      {/* Axis Labels & Legend */}
                      <text x={ssSvg.padL} y="13" className="fill-slate-700 dark:fill-slate-200 text-[9px] font-bold">
                        σ (MPa)
                      </text>
                      <text
                        x={ssSvg.padL + ssSvg.plotW}
                        y={ssSvg.H - 6}
                        textAnchor="end"
                        className="fill-slate-600 dark:fill-slate-300 text-[9px] font-mono"
                      >
                        ε_max = {ssRes.ultimateStrain.toFixed(3)}
                      </text>
                      <text
                        x={ssSvg.padL + 6}
                        y={ssSvg.H - 6}
                        className="fill-slate-500 dark:fill-slate-400 text-[8.5px]"
                      >
                        {isFa
                          ? 'خط ممتد: مدل انتخابی · خط‌چین خاکستری: محصورنشده مرجع · زرد: شیب سکانتی Ec'
                          : 'Solid: Active model · Dashed gray: Unconfined baseline · Amber: Secant Ec'}
                      </text>
                    </svg>
                  </div>

                  {/* KPI Row */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isFa ? 'اوج تنش مدل' : 'Peak Stress'}
                      </p>
                      <p className="mt-1 text-base font-bold font-mono tabular-nums text-teal-700 dark:text-teal-300">
                        {ssRes.peakStress_MPa.toFixed(1)} <span className="text-[11px] font-normal">MPa</span>
                      </p>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isFa ? 'کرنش اوج ε₀' : 'Peak Strain ε₀'}
                      </p>
                      <p className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {ssRes.peakStrain.toFixed(4)}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isFa ? 'مدول مؤثر Ec (با ITZ)' : 'Effective Ec (w/ ITZ)'}
                      </p>
                      <p className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {(ssRes.ecEffective_MPa / 1000).toFixed(2)} <span className="text-[11px] font-normal">GPa</span>
                      </p>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isFa ? 'انرژی شکست / شکل‌پذیری' : 'Toughness / Ductility'}
                      </p>
                      <p className="mt-1 text-sm font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                        {ssRes.toughness_kJ_m3.toFixed(0)} kJ/m³ · {ssRes.ductilityRatio}×
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* 4 ITZ Microcracking Stages Strip */}
          {ssRes.ok && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                {isFa
                  ? 'چهار مرحله ریزترک‌زایی در ناحیه انتقال (ITZ) و ماتریس روی منحنی تنش–کرنش:'
                  : 'Four Microcracking Stages Across ITZ & Paste Matrix Along the Stress–Strain Curve:'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {ssRes.microcrackingStages.map((st) => (
                  <div
                    key={st.stage}
                    className="p-2.5 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-teal-700 dark:text-teal-300 font-semibold">
                      <span>{st.rangePct}</span>
                    </div>
                    <p className="mt-0.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                      {isFa ? st.titleFa : st.titleEn}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                      {isFa ? st.descFa : st.descEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: SHRINKAGE, CREEP (ACI 209R) & NDT/CORE DIAGNOSTICS ================= */}
      {activeTab === 'creep_ndt' && (
        <div className="p-5 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Part A: ACI 209R Shrinkage & Creep */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                <Clock className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                {isFa
                  ? 'الف) تغییرشکل بلندمدت: جمع‌شدگی و خزش (مدل مفهومی ACI 209R)'
                  : 'A) Long-Term Deformation: Shrinkage & Creep (ACI 209R Conceptual)'}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {isFa ? "مقاومت f'c (MPa)" : "Strength f'c (MPa)"}: <strong className="font-mono">{ndtFcMpa}</strong>
                  </label>
                  <input
                    type="range"
                    min={20}
                    max={65}
                    step={5}
                    value={ndtFcMpa}
                    onChange={(e) => setNdtFcMpa(Number(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {isFa ? 'رطوبت نسبی RH (%)' : 'Relative Humidity (%)'}: <strong className="font-mono">{rhPct}%</strong>
                  </label>
                  <input
                    type="range"
                    min={30}
                    max={90}
                    step={5}
                    value={rhPct}
                    onChange={(e) => setRhPct(Number(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {isFa ? "نسبت تنش پایدار σ₀/f'c" : "Sustained σ₀/f'c"}:{' '}
                    <strong className="font-mono">{(sustainedRatio * 100).toFixed(0)}%</strong>
                  </label>
                  <input
                    type="range"
                    min={0.15}
                    max={0.5}
                    step={0.05}
                    value={sustainedRatio}
                    onChange={(e) => setSustainedRatio(Number(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {isFa ? 'سن بارگذاری t₀ (روز)' : 'Loading Age t₀ (d)'}: <strong className="font-mono">{loadingAgeDays}</strong>
                  </label>
                  <input
                    type="range"
                    min={7}
                    max={90}
                    step={7}
                    value={loadingAgeDays}
                    onChange={(e) => setLoadingAgeDays(Number(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {isFa ? 'مدت بارگذاری t (روز)' : 'Duration t (days)'}: <strong className="font-mono">{durationDays}</strong>
                  </label>
                  <input
                    type="range"
                    min={7}
                    max={3650}
                    step={30}
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {isFa ? 'نسبت حجم به سطح V/S (mm)' : 'Member V/S (mm)'}: <strong className="font-mono">{vsRatioMm}</strong>
                  </label>
                  <input
                    type="range"
                    min={35}
                    max={200}
                    step={5}
                    value={vsRatioMm}
                    onChange={(e) => setVsRatioMm(Number(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>
              </div>

              {ndtRes.ok && timeSvg && (
                <>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 p-2.5">
                    <svg
                      viewBox={`0 0 ${timeSvg.W} ${timeSvg.H}`}
                      className="w-full h-auto"
                      role="img"
                      aria-label="Time-Dependent Concrete Strain Growth"
                    >
                      <line x1={timeSvg.padL} y1={timeSvg.padT} x2={timeSvg.padL} y2={timeSvg.padT + timeSvg.plotH} stroke="#64748b" strokeWidth="1.4" />
                      <line x1={timeSvg.padL} y1={timeSvg.padT + timeSvg.plotH} x2={timeSvg.padL + timeSvg.plotW} y2={timeSvg.padT + timeSvg.plotH} stroke="#64748b" strokeWidth="1.4" />
                      {/* Elastic strain line */}
                      <line
                        x1={timeSvg.padL}
                        y1={timeSvg.elY}
                        x2={timeSvg.padL + timeSvg.plotW}
                        y2={timeSvg.elY}
                        stroke="#94a3b8"
                        strokeWidth="1.3"
                        strokeDasharray="4 3"
                      />
                      {/* Drying shrinkage curve */}
                      <path d={timeSvg.shPath} fill="none" stroke="#007AFF" strokeWidth="2" />
                      {/* Total strain curve (elastic + creep + shrinkage) */}
                      <path d={timeSvg.totalPath} fill="none" stroke="#0284c7" strokeWidth="2.5" />
                      {/* Current duration marker */}
                      <circle cx={timeSvg.curX} cy={timeSvg.curY} r="4.5" fill="#0369a1" stroke="#fff" strokeWidth="1.4" />
                      <text x={timeSvg.padL} y="12" className="fill-slate-700 dark:fill-slate-200 text-[8.5px] font-mono font-bold">
                        ε (µε = ×10⁻⁶)
                      </text>
                      <text x={timeSvg.padL + timeSvg.plotW} y={timeSvg.H - 6} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[8px] font-mono">
                        1d · 28d · 365d · 10yr (Log Time)
                      </text>
                    </svg>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isFa ? 'جمع‌شدگی ε_sh' : 'Shrinkage ε_sh'}
                      </p>
                      <p className="font-mono font-bold tabular-nums text-sm text-amber-700 dark:text-amber-300">
                        {ndtRes.dryingShrinkage_microstrain.toFixed(0)} µε
                      </p>
                    </div>
                    <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isFa ? 'ضریب خزش φ(t)' : 'Creep φ(t)'}
                      </p>
                      <p className="font-mono font-bold tabular-nums text-sm text-sky-700 dark:text-sky-300">
                        {ndtRes.creepCoefficient.toFixed(2)}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isFa ? 'کرنش کل (نسبت به آنی)' : 'Total Strain'}
                      </p>
                      <p className="font-mono font-bold tabular-nums text-sm text-slate-900 dark:text-slate-100">
                        {ndtRes.totalStrain_microstrain.toFixed(0)} µε ({ndtRes.longTermMultiplier.toFixed(1)}×)
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Part B: Core Acceptance (ASTM C42) & NDT Diagnostics (C805 / C597) */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                <FlaskConical className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                {isFa
                  ? 'ب) ارزیابی بتن درجا: مغزه‌گیری (C42) در برابر غیرمخرب (اشمیت و UPV)'
                  : 'B) In-Place Evaluation: Cores (C42) vs. NDT (Rebound & UPV)'}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {isFa ? 'عدد چکش اشمیت R (C805)' : 'Rebound Number R (C805)'}: <strong className="font-mono">{reboundR}</strong>
                  </label>
                  <input
                    type="range"
                    min={20}
                    max={52}
                    step={1}
                    value={reboundR}
                    onChange={(e) => setReboundR(Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {isFa ? 'سرعت پالس UPV (km/s)' : 'UPV Velocity (km/s)'}: <strong className="font-mono">{upvKmS.toFixed(2)}</strong>
                  </label>
                  <input
                    type="range"
                    min={2.4}
                    max={4.9}
                    step={0.05}
                    value={upvKmS}
                    onChange={(e) => setUpvKmS(Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={surfaceCarbonated}
                  onChange={(e) => setSurfaceCarbonated(e.target.checked)}
                  className="rounded border-slate-300 accent-amber-600"
                />
                <span>
                  {isFa
                    ? 'سطح بتن قدیمی و کربناته‌شده است (بررسی خطای بیش‌برآورد اشمیت)'
                    : 'Concrete surface is aged/carbonated (check Schmidt overestimation risk)'}
                </span>
              </label>

              {/* 3 Cores Input */}
              <div>
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {isFa
                    ? `مقاومت ۳ مغزه تصحیح‌شده ASTM C42 (در برابر f'c = ${ndtFcMpa} MPa):`
                    : `Three Corrected ASTM C42 Core Strengths (vs. f'c = ${ndtFcMpa} MPa):`}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: isFa ? 'مغزه ۱' : 'Core 1', val: core1, set: setCore1 },
                    { label: isFa ? 'مغزه ۲' : 'Core 2', val: core2, set: setCore2 },
                    { label: isFa ? 'مغزه ۳' : 'Core 3', val: core3, set: setCore3 },
                  ].map((c) => (
                    <div key={c.label}>
                      <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-0.5">{c.label} (MPa)</label>
                      <input
                        type="number"
                        min={5}
                        max={100}
                        step={0.5}
                        value={c.val}
                        onChange={(e) => c.set(Number(e.target.value))}
                        className="w-full px-2.5 py-1 text-xs font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {ndtRes.ok && (
                <div className="space-y-2.5 text-xs">
                  {/* UPV & Rebound Summary */}
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">
                        {isFa ? 'کیفیت کیفی پالس فراصوت (ASTM C597):' : 'UPV Qualitative Integrity (C597):'}
                      </span>
                      <span
                        className={`font-semibold ${
                          ndtRes.upvRisk === 'low'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : ndtRes.upvRisk === 'moderate'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {isFa ? ndtRes.upvQualityFa : ndtRes.upvQualityEn}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">
                        {isFa ? 'تخمین خام چکش اشمیت (بدون کالیبراسیون):' : 'Uncalibrated Rebound Trend:'}
                      </span>
                      <span className="font-mono font-bold tabular-nums text-slate-800 dark:text-slate-200">
                        ~{ndtRes.reboundUncalibratedTrend_MPa.toFixed(1)} MPa
                      </span>
                    </div>
                  </div>

                  {/* ACI 318 Core Acceptance Card */}
                  <div
                    className={`p-3 rounded-xl border ${
                      ndtRes.coresAdequateAci318
                        ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/30'
                        : 'border-rose-200 dark:border-rose-900/60 bg-rose-50/60 dark:bg-rose-950/30'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className={ndtRes.coresAdequateAci318 ? 'text-emerald-800 dark:text-emerald-200' : 'text-rose-800 dark:text-rose-200'}>
                        {ndtRes.coresAdequateAci318
                          ? isFa ? 'مغزه‌ها کفایت سازه‌ای ACI 318 را پاس کردند' : 'Cores Satisfy ACI 318 Structural Adequacy'
                          : isFa ? 'مغزه‌ها کفایت سازه‌ای ACI 318 را پاس نکردند' : 'Cores Fail ACI 318 Structural Adequacy'}
                      </span>
                      <span className="font-mono tabular-nums">
                        Mean {ndtRes.coreMean_MPa.toFixed(1)} · Min {ndtRes.coreMin_MPa.toFixed(1)} MPa
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                      {isFa
                        ? `آستانه میانگین ≥ 0.85 f'c = ${ndtRes.coreThreshold85_MPa.toFixed(1)} MPa (${ndtRes.corePassesAvg85 ? '✓' : '✗'}) · آستانه تک‌مغزه ≥ 0.75 f'c = ${ndtRes.coreThreshold75_MPa.toFixed(1)} MPa (${ndtRes.corePassesMin75 ? '✓' : '✗'})`
                        : `Mean ≥ 0.85 f'c = ${ndtRes.coreThreshold85_MPa.toFixed(1)} MPa (${ndtRes.corePassesAvg85 ? 'OK' : 'FAIL'}) · Min ≥ 0.75 f'c = ${ndtRes.coreThreshold75_MPa.toFixed(1)} MPa (${ndtRes.corePassesMin75 ? 'OK' : 'FAIL'})`}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {ndtRes.ok && ndtRes.warningsFa.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
              {(isFa ? ndtRes.warningsFa : ndtRes.warningsEn).map((w, idx) => (
                <p key={idx} className="flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <span>{w}</span>
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Mandatory Assumptions, Limitations & Laboratory Safety Footer */}
      <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 text-[11.5px] text-slate-600 dark:text-slate-400 space-y-1">
        <p className="flex items-start gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
          <span>
            <strong className="text-slate-800 dark:text-slate-200">
              {isFa ? 'ایمنی و حدود علمی آزمایشگاه:' : 'Lab Safety & Engineering Scope:'}
            </strong>{' '}
            {isFa
              ? 'در آزمایشگاه واقعی، بستن حفاظ ایمنی جک فشاری، استفاده از عینک محافظ و کنترل نرخ بارگذاری ASTM C39 الزامی است. مدل‌های تنش–کرنش، خزش و NDT در این شبیه‌ساز صرفاً آموزشی بوده و جایگزین آزمایش فیزیکی کالیبره‌شده یا تأییدیه مهندس ناظر/طراح نیستند.'
              : 'In real testing, closed press safety shields, safety eyewear, and ASTM C39 loading rates are mandatory. Constitutive stress–strain, creep, and NDT calculators here are educational models and never substitute for physical laboratory tests or licensed structural evaluation.'}
          </span>
        </p>
      </div>
    </section>
  );
};
