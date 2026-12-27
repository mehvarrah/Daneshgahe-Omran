import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  GitBranch,
  Layers,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  ADVANCED_ANALYSIS_METHODS,
  computeFemMeshConvergence,
  computePlasticMechanismPushover,
  computeSecondOrderImperfection,
  type AdvancedAnalysisMethodSpec,
} from '../../lib/steel/steel_advanced_analysis_engine';

export type SteelAdvancedLabTab =
  | 'pdelta_imperfection'
  | 'plastic_pushover'
  | 'connection_fem'
  | 'analysis_hierarchy';

interface SteelAdvancedAnalysisLabProps {
  langMode: LangMode;
  defaultTab?: SteelAdvancedLabTab;
}

export const SteelAdvancedAnalysisLab: React.FC<SteelAdvancedAnalysisLabProps> = ({
  langMode,
  defaultTab = 'pdelta_imperfection',
}) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<SteelAdvancedLabTab>(defaultTab);

  // ── Tab 1: Lab #19 — Second-Order P-Δ, Imperfection & Direct Analysis ──
  const [columnHeightM, setColumnHeightM] = useState<number>(4.5);
  const [axialLoadKn, setAxialLoadKn] = useState<number>(1250);
  const [lateralLoadKn, setLateralLoadKn] = useState<number>(55);
  const [eiKnm2, setEiKnm2] = useState<number>(28000);
  const [pyKn, setPyKn] = useState<number>(2800);
  const [mpKnm, setMpKnm] = useState<number>(440);
  const [imperfectionDenom, setImperfectionDenom] = useState<number>(500); // L / 500
  const [useDirectAnalysis, setUseDirectAnalysis] = useState<boolean>(true);

  const pDeltaRes = useMemo(
    () =>
      computeSecondOrderImperfection({
        columnHeightM,
        axialLoadKn,
        lateralLoadKn,
        eiKnm2,
        pyKn,
        mpKnm,
        imperfectionRatio: 1 / imperfectionDenom,
        useDirectAnalysisStiffness: useDirectAnalysis,
      }),
    [columnHeightM, axialLoadKn, lateralLoadKn, eiKnm2, pyKn, mpKnm, imperfectionDenom, useDirectAnalysis],
  );

  // ── Tab 2: Plastic Hinge Mechanisms & Pushover Curve ──
  const [spanLM, setSpanLM] = useState<number>(8.0);
  const [heightHM, setHeightHM] = useState<number>(4.0);
  const [beamMpKnm, setBeamMpKnm] = useState<number>(300);
  const [columnMpKnm, setColumnMpKnm] = useState<number>(420);
  const [gravityLoadWKn, setGravityLoadWKn] = useState<number>(220);
  const [lateralLoadHKn, setLateralLoadHKn] = useState<number>(130);
  const [elasticK0KnMm, setElasticK0KnMm] = useState<number>(16);
  const [pDeltaWeightKn, setPDeltaWeightKn] = useState<number>(2200);

  const plasticRes = useMemo(
    () =>
      computePlasticMechanismPushover({
        spanLM,
        heightHM,
        beamMpKnm,
        columnMpKnm,
        gravityPointLoadWKn: gravityLoadWKn,
        lateralLoadHKn,
        elasticStiffnessKnMm: elasticK0KnMm,
        totalGravityPDeltaKn: pDeltaWeightKn,
        postYieldHardeningRatio: 0.03,
      }),
    [spanLM, heightHM, beamMpKnm, columnMpKnm, gravityLoadWKn, lateralLoadHKn, elasticK0KnMm, pDeltaWeightKn],
  );

  // ── Tab 3: Connection FEM Mesh Convergence & Singularity Auditor ──
  const [meshSizeMm, setMeshSizeMm] = useState<number>(8);
  const [plateThicknessMm, setPlateThicknessMm] = useState<number>(16);
  const [appliedMomentKnm, setAppliedMomentKnm] = useState<number>(260);
  const [fyMpa, setFyMpa] = useState<number>(240);
  const [notchRadiusMm, setNotchRadiusMm] = useState<number>(0);
  const [useCbfemPlastic, setUseCbfemPlastic] = useState<boolean>(true);

  const femRes = useMemo(
    () =>
      computeFemMeshConvergence({
        meshSizeMm,
        plateThicknessMm,
        appliedMomentKnm,
        fyMpa,
        reentrantNotchRadiusMm: notchRadiusMm,
        useElastoplasticCbfem: useCbfemPlastic,
      }),
    [meshSizeMm, plateThicknessMm, appliedMomentKnm, fyMpa, notchRadiusMm, useCbfemPlastic],
  );

  // ── Tab 4: Advanced Analysis Hierarchy Selector ──
  const [selectedMethod, setSelectedMethod] = useState<AdvancedAnalysisMethodSpec['code']>('GMNIA');
  const activeMethodObj =
    ADVANCED_ANALYSIS_METHODS.find((m) => m.code === selectedMethod) ?? ADVANCED_ANALYSIS_METHODS[4];

  const resetActiveTab = () => {
    if (activeTab === 'pdelta_imperfection') {
      setColumnHeightM(4.5);
      setAxialLoadKn(1250);
      setLateralLoadKn(55);
      setEiKnm2(28000);
      setPyKn(2800);
      setMpKnm(440);
      setImperfectionDenom(500);
      setUseDirectAnalysis(true);
    } else if (activeTab === 'plastic_pushover') {
      setSpanLM(8.0);
      setHeightHM(4.0);
      setBeamMpKnm(300);
      setColumnMpKnm(420);
      setGravityLoadWKn(220);
      setLateralLoadHKn(130);
      setElasticK0KnMm(16);
      setPDeltaWeightKn(2200);
    } else if (activeTab === 'connection_fem') {
      setMeshSizeMm(8);
      setPlateThicknessMm(16);
      setAppliedMomentKnm(260);
      setFyMpa(240);
      setNotchRadiusMm(0);
      setUseCbfemPlastic(true);
    } else {
      setSelectedMethod('GMNIA');
    }
  };

  // Helpers for Tab 1 SVG plot (Load Factor λ vs Drift Δ)
  const maxPlotDrift = Math.max(
    60,
    ...pDeltaRes.curves.map((c) => Math.min(280, Math.max(c.linearDriftMm, c.secondOrderElasticDriftMm))),
  );
  const maxPlotLambda = Math.max(1.6, pDeltaRes.curves[pDeltaRes.curves.length - 1]?.loadFactor ?? 2.5);
  const mapX1 = (driftMm: number) => 46 + (Math.min(maxPlotDrift, driftMm) / maxPlotDrift) * 290;
  const mapY1 = (lam: number) => 176 - (Math.min(maxPlotLambda, lam) / maxPlotLambda) * 144;

  const linearPath = pDeltaRes.curves
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapX1(pt.linearDriftMm).toFixed(1)} ${mapY1(pt.loadFactor).toFixed(1)}`)
    .join(' ');
  const gnaPath = pDeltaRes.curves
    .map(
      (pt, i) =>
        `${i === 0 ? 'M' : 'L'} ${mapX1(pt.secondOrderElasticDriftMm).toFixed(1)} ${mapY1(pt.loadFactor).toFixed(1)}`,
    )
    .join(' ');
  const gmniPoints = pDeltaRes.curves.filter((pt) => pt.gmniActive);
  const gmniPath = gmniPoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapX1(pt.gmniDriftMm).toFixed(1)} ${mapY1(pt.loadFactor).toFixed(1)}`)
    .join(' ');

  // Helpers for Tab 2 SVG Pushover plot
  const maxPushDrift = Math.max(40, plasticRes.targetCpDriftMm);
  const maxPushShear = Math.max(
    100,
    ...plasticRes.pushoverCurve.map((p) => Math.max(p.baseShearNoPDeltaKn, p.baseShearWithPDeltaKn)),
  ) * 1.12;
  const mapX2 = (d: number) => 48 + (d / maxPushDrift) * 288;
  const mapY2 = (v: number) => 176 - (v / maxPushShear) * 142;

  const pushNoPDeltaPath = plasticRes.pushoverCurve
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${mapX2(p.driftMm).toFixed(1)} ${mapY2(p.baseShearNoPDeltaKn).toFixed(1)}`)
    .join(' ');
  const pushWithPDeltaPath = plasticRes.pushoverCurve
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${mapX2(p.driftMm).toFixed(1)} ${mapY2(p.baseShearWithPDeltaKn).toFixed(1)}`)
    .join(' ');

  // Helpers for Tab 3 SVG Mesh Convergence plot
  const maxElStress = Math.max(
    fyMpa * 2.2,
    ...femRes.refinementSeries.map((s) => s.elasticPeakStressMpa),
  );
  const mapX3 = (idx: number) => 48 + (idx / Math.max(1, femRes.refinementSeries.length - 1)) * 284;
  const mapY3Stress = (s: number) => 172 - (Math.min(maxElStress, s) / maxElStress) * 138;
  const mapY3Strain = (ep: number) => 172 - (Math.min(10, ep) / 10) * 138;

  const tabs: Array<{ id: SteelAdvancedLabTab; labelFa: string; labelEn: string; icon: React.ReactNode }> = [
    {
      id: 'pdelta_imperfection',
      labelFa: 'مرتبه دوم P–Δ و نقص اولیه (آزمایش ۱۹)',
      labelEn: 'P–Δ, Imperfection & Direct Analysis (Lab #19)',
      icon: <Activity className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'plastic_pushover',
      labelFa: 'مفصل پلاستیک و بارافزون (Pushover)',
      labelEn: 'Plastic Mechanisms & Pushover Curve',
      icon: <GitBranch className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'connection_fem',
      labelFa: 'همگرایی مش FEM و تکینگی تنش اتصال',
      labelEn: 'Connection FEM Convergence & Singularity',
      icon: <Cpu className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'analysis_hierarchy',
      labelFa: 'سلسله‌مراتب تحلیل (LA تا GMNIA)',
      labelEn: 'Analysis Hierarchy (LA → GMNIA)',
      icon: <Layers className="w-3.5 h-3.5 shrink-0" />,
    },
  ];

  return (
    <section
      className="bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/30 rounded-2xl p-5 space-y-5"
      aria-label={isFa ? 'آزمایشگاه مجازی تحلیل پیشرفته و غیرخطی فولاد' : 'Advanced Steel Nonlinear & FEM Analysis Lab'}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#647783]/25 pb-3">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-[#E8F1F8]">
            {isFa
              ? 'آزمایشگاه مجازی شماره ۱۹ — تحلیل مرتبه دوم (P–Δ)، پلاستیک، بارافزون و FEM اتصال (ST-17)'
              : 'Virtual Lab #19 — Second-Order P–Δ, Plastic Pushover & Connection FEM Auditor (ST-17)'}
          </h3>
          <p className="text-xs text-[#647783] dark:text-slate-400 mt-0.5">
            {isFa
              ? 'AISC 360-22 Ch. C · EN 1993-1-1 §5.2 · EN 1993-1-5 Annex C (5% εpl) · ASCE 41 Pushover'
              : 'AISC 360-22 Ch. C · EN 1993-1-1 §5.2 · EN 1993-1-5 Annex C (5% εpl) · ASCE 41 Pushover'}
          </p>
        </div>
        <button
 type="button"
 onClick={resetActiveTab}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#647783]/35 bg-white dark:bg-[#122333] text-[#173B59] dark:text-slate-200 hover:bg-[#173B59] hover:text-white transition-colors whitespace-nowrap shrink-0"
 >
          <RotateCcw className="w-3.5 h-3.5" />
          {isFa ? 'بازنشانی' : 'Reset'}
        </button>
      </div>

      {/* Interactive Tab Bar */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-white dark:bg-[#122333] border border-[#647783]/25" role="tablist">
        {tabs.map((tb) => {
          const active = activeTab === tb.id;
          return (
            <button
 key={tb.id}
 type="button"
 role="tab"
 aria-selected={active}
 onClick={() => setActiveTab(tb.id)}
 className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
 active
 ? 'bg-[#173B59] text-white'
 : 'text-[#647783] dark:text-slate-300 hover:text-[#173B59] dark:hover:text-white'
 }`}
 >
              {tb.icon}
              <span>{isFa ? tb.labelFa : tb.labelEn}</span>
            </button>
          );
        })}
      </div>

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* TAB 1: SECOND-ORDER P-DELTA, IMPERFECTION & DIRECT ANALYSIS (LAB #19)  */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'pdelta_imperfection' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Controls */}
          <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
 type="button"
 onClick={() => {
 setColumnHeightM(4.0);
 setAxialLoadKn(750);
 setLateralLoadKn(45);
 setEiKnm2(34000);
 setImperfectionDenom(500);
 setUseDirectAnalysis(true);
 }}
 className="px-2.5 py-1 text-[11px] font-semibold rounded-md border border-[#647783]/35 text-[#173B59] dark:text-slate-200 hover:border-[#007AFF]/65 whitespace-nowrap"
 >
                {isFa ? 'قاب صلب (B2 ≈ 1.19)' : 'Stiff Frame (B2 ≈ 1.19)'}
              </button>
              <button
 type="button"
 onClick={() => {
 setColumnHeightM(5.0);
 setAxialLoadKn(1550);
 setLateralLoadKn(65);
 setEiKnm2(24000);
 setImperfectionDenom(300);
 setUseDirectAnalysis(true);
 }}
 className="px-2.5 py-1 text-[11px] font-semibold rounded-md border border-[#647783]/35 text-[#173B59] dark:text-slate-200 hover:border-[#007AFF]/65 whitespace-nowrap"
 >
                {isFa ? 'قاب لاغر بحرانی (B2 > 1.5)' : 'Slender Sway (B2 > 1.5)'}
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                  <span>{isFa ? 'ارتفاع ستون / طبقه (L)' : 'Story / Column Height (L)'}</span>
                  <span className="font-mono tabular-nums">{columnHeightM.toFixed(1)} m</span>
                </div>
                <input
                  type="range"
                  min={2.5}
                  max={7.0}
                  step={0.1}
                  value={columnHeightM}
                  onChange={(e) => setColumnHeightM(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                  <span>{isFa ? 'بار ثقلی محوری ضریب‌دار (P_r)' : 'Factored Axial Gravity Load (P_r)'}</span>
                  <span className="font-mono tabular-nums">{axialLoadKn} kN</span>
                </div>
                <input
                  type="range"
                  min={200}
                  max={2400}
                  step={50}
                  value={axialLoadKn}
                  onChange={(e) => setAxialLoadKn(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                  <span>{isFa ? 'بار جانبی ضریب‌دار (H)' : 'Factored Lateral Load (H)'}</span>
                  <span className="font-mono tabular-nums">{lateralLoadKn} kN</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={140}
                  step={5}
                  value={lateralLoadKn}
                  onChange={(e) => setLateralLoadKn(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                  <span>{isFa ? 'سختی خمشی اسمی ستون (EI)' : 'Nominal Flexural Rigidity (EI)'}</span>
                  <span className="font-mono tabular-nums">{eiKnm2.toLocaleString()} kN·m²</span>
                </div>
                <input
                  type="range"
                  min={12000}
                  max={60000}
                  step={1000}
                  value={eiKnm2}
                  onChange={(e) => setEiKnm2(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                  <span>{isFa ? 'نقص اولیه شاقولی (Δ0 = L / n)' : 'Initial Out-of-Plumbness (Δ0 = L/n)'}</span>
                  <span className="font-mono tabular-nums">
                    L/{imperfectionDenom} ({pDeltaRes.initialImperfectionMm.toFixed(1)} mm)
                  </span>
                </div>
                <input
                  type="range"
                  min={250}
                  max={1000}
                  step={50}
                  value={imperfectionDenom}
                  onChange={(e) => setImperfectionDenom(Number(e.target.value))}
                  className="w-full accent-[#007AFF]"
                />
              </label>

              <label className="flex items-center justify-between gap-2 pt-2 border-t border-[#647783]/20 cursor-pointer">
                <span className="font-semibold text-[#173B59] dark:text-slate-200">
                  {isFa
                    ? 'کاهش سختی روش تحلیل مستقیم AISC (0.80·τb·EI + بار فرضی)'
                    : 'AISC Ch. C Direct Analysis Stiffness (0.80·τb·EI + Notional)'}
                </span>
                <input
                  type="checkbox"
                  checked={useDirectAnalysis}
                  onChange={(e) => setUseDirectAnalysis(e.target.checked)}
                  className="w-4 h-4 accent-[#173B59]"
                />
              </label>
            </div>
          </div>

          {/* Live Stage & Metrics */}
          <div className="lg:col-span-7 space-y-4">
            {/* Dual-Coded Status Banner */}
            <div
              className={`rounded-xl border p-3.5 flex items-start gap-2.5 text-xs ${
                pDeltaRes.isElasticUnstable || !pDeltaRes.pass
                  ? 'bg-rose-50 dark:bg-rose-950/35 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                  : pDeltaRes.requiresDirectAnalysisWarning
                    ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-200'
                    : 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              }`}
            >
              {pDeltaRes.isElasticUnstable || !pDeltaRes.pass ? (
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              ) : pDeltaRes.requiresDirectAnalysisWarning ? (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <div className="font-bold">
                  {pDeltaRes.isElasticUnstable
                    ? isFa
                      ? 'ناپایداری کمانشی الاستیک (P_r ≥ P_e,eff) — FAIL'
                      : 'ELASTIC BUCKLING INSTABILITY (P_r ≥ P_e,eff) — FAIL'
                    : !pDeltaRes.pass
                      ? isFa
                        ? `عبور از ظرفیت اندرکنش مرتبه دوم (DCR = ${pDeltaRes.interactionIndex.toFixed(2)} > 1.0) — FAIL`
                        : `SECOND-ORDER INTERACTION EXCEEDED (DCR = ${pDeltaRes.interactionIndex.toFixed(2)} > 1.0) — FAIL`
                      : pDeltaRes.requiresDirectAnalysisWarning
                        ? isFa
                          ? `ایمن اما حساس به مرتبه دوم (B2 = ${pDeltaRes.b2Amplification.toFixed(2)} · α_cr = ${pDeltaRes.eigenvalueLambdaCr.toFixed(2)}) — تحلیل مستقیم اجباری`
                          : `PASS WITH HIGH P–Δ SENSITIVITY (B2 = ${pDeltaRes.b2Amplification.toFixed(2)} · α_cr = ${pDeltaRes.eigenvalueLambdaCr.toFixed(2)})`
                        : isFa
                          ? `پایدار و ایمن در تحلیل مرتبه دوم (DCR = ${pDeltaRes.interactionIndex.toFixed(2)} ≤ 1.0) — PASS`
                          : `STABLE SECOND-ORDER RESPONSE (DCR = ${pDeltaRes.interactionIndex.toFixed(2)} ≤ 1.0) — PASS`}
                </div>
                <p className="opacity-90">
                  {isFa
                    ? `ضریب کمانش ویژه‌مقداری LBA (λ_cr = ${pDeltaRes.eigenvalueLambdaCr.toFixed(2)}) نسبت به ظرفیت واقعی GMNIA (λ = ${pDeltaRes.gmniPeakLoadFactor.toFixed(2)}) حدود ${Math.max(0, pDeltaRes.overpredictionEigenVsGmniPct).toFixed(0)}٪ برآورد بیش‌ازحد دارد!`
                    : `Linear buckling LBA (λ_cr = ${pDeltaRes.eigenvalueLambdaCr.toFixed(2)}) overestimates true GMNIA peak (λ = ${pDeltaRes.gmniPeakLoadFactor.toFixed(2)}) by ${Math.max(0, pDeltaRes.overpredictionEigenVsGmniPct).toFixed(0)}%.`}
                </p>
              </div>
            </div>

            {/* Live 4-Curve SVG Chart */}
            <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-xl p-3">
              <svg viewBox="0 0 360 205" className="w-full h-auto" role="img" aria-label="LA vs LBA vs GNA vs GMNIA Load-Drift Plot">
                <rect x="0" y="0" width="360" height="205" rx="8" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
                {/* Gridlines */}
                {[0.25, 0.5, 0.75, 1].map((frac) => {
                  const yG = 176 - frac * 144;
                  return (
                    <g key={frac}>
                      <line x1="46" y1={yG} x2="336" y2={yG} stroke="#647783" strokeOpacity="0.18" strokeDasharray="3 3" />
                      <text x="41" y={yG + 3} textAnchor="end" className="fill-[#647783] dark:fill-slate-400 text-[8px] font-mono">
                        {(frac * maxPlotLambda).toFixed(1)}
                      </text>
                    </g>
                  );
                })}
                {/* Axes */}
                <line x1="46" y1="176" x2="336" y2="176" stroke="#647783" strokeWidth="1.5" />
                <line x1="46" y1="26" x2="46" y2="176" stroke="#647783" strokeWidth="1.5" />
                {/* Design Load Line λ = 1.0 */}
                <line x1="46" y1={mapY1(1.0)} x2="336" y2={mapY1(1.0)} stroke="#059669" strokeWidth="1.1" strokeDasharray="2 2" />
                <text x="334" y={mapY1(1.0) - 3} textAnchor="end" className="fill-emerald-700 dark:fill-emerald-400 text-[7.5px] font-bold">
                  Design Load (λ = 1.0)
                </text>
                {/* Eigenvalue LBA Cutoff */}
                {pDeltaRes.eigenvalueLambdaCr <= maxPlotLambda && (
                  <g>
                    <line
                      x1="46"
                      y1={mapY1(pDeltaRes.eigenvalueLambdaCr)}
                      x2="336"
                      y2={mapY1(pDeltaRes.eigenvalueLambdaCr)}
                      stroke="#647783"
                      strokeWidth="1.3"
                      strokeDasharray="5 3"
                    />
                    <text
                      x="334"
                      y={mapY1(pDeltaRes.eigenvalueLambdaCr) - 3}
                      textAnchor="end"
                      className="fill-[#647783] dark:fill-slate-300 text-[7.5px] font-bold"
                    >
                      LBA λcr = {pDeltaRes.eigenvalueLambdaCr.toFixed(2)}
                    </text>
                  </g>
                )}
                {/* Curves */}
                <path d={linearPath} fill="none" stroke="#647783" strokeWidth="1.5" strokeDasharray="3 2" />
                <path d={gnaPath} fill="none" stroke="#173B59" strokeWidth="2.1" />
                {gmniPath && <path d={gmniPath} fill="none" stroke="#007AFF" strokeWidth="2.7" />}
                {/* GMNIA Peak Dot */}
                {gmniPoints.length > 0 && (
                  <circle
                    cx={mapX1(gmniPoints[gmniPoints.length - 1].gmniDriftMm)}
                    cy={mapY1(gmniPoints[gmniPoints.length - 1].loadFactor)}
                    r="4.2"
                    fill="#007AFF"
                    stroke="#173B59"
                    strokeWidth="1.2"
                  />
                )}
                {/* Legend & Axis Labels */}
                <text x="191" y="196" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-300 text-[8px] font-semibold">
                  {isFa
                    ? `جابه‌جایی جانبی Δ (mm) — سقف نمودار ${maxPlotDrift.toFixed(0)} mm`
                    : `Lateral Drift Δ (mm) — Axis Max ${maxPlotDrift.toFixed(0)} mm`}
                </text>
                <text x="15" y="102" textAnchor="middle" transform="rotate(-90 15 102)" className="fill-[#173B59] dark:fill-slate-300 text-[8px] font-semibold">
                  Load Factor λ
                </text>
                <g transform="translate(54, 14)" className="text-[7.5px] font-semibold">
                  <line x1="0" y1="0" x2="14" y2="0" stroke="#647783" strokeWidth="1.5" strokeDasharray="3 2" />
                  <text x="18" y="3" className="fill-[#647783] dark:fill-slate-300">LA (1st)</text>
                  <line x1="62" y1="0" x2="76" y2="0" stroke="#173B59" strokeWidth="2.1" />
                  <text x="80" y="3" className="fill-[#173B59] dark:fill-[#93C0E0]">GNA (P–Δ)</text>
                  <line x1="142" y1="0" x2="156" y2="0" stroke="#007AFF" strokeWidth="2.6" />
                  <text x="160" y="3" className="fill-[#0066D6] dark:fill-[#64B5FF]">GMNIA (Peak λ={pDeltaRes.gmniPeakLoadFactor.toFixed(2)})</text>
                </g>
              </svg>
            </div>

            {/* 4 Key Tabular Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-lg p-3">
                <div className="text-[11px] text-[#647783] dark:text-slate-400">{isFa ? 'ضریب بزرگ‌نمایی B2' : 'Amplification B2'}</div>
                <div className="text-base font-bold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                  {pDeltaRes.isElasticUnstable ? '∞' : pDeltaRes.b2Amplification.toFixed(2)}
                </div>
                <div className="text-[10px] text-[#647783] dark:text-slate-400 font-mono tabular-nums">
                  θ = {pDeltaRes.stabilityIndexTheta.toFixed(2)} · τb = {pDeltaRes.tauB.toFixed(2)}
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-lg p-3">
                <div className="text-[11px] text-[#647783] dark:text-slate-400">{isFa ? 'لنگر M1 ← M2' : 'Moment M1 → M2'}</div>
                <div className="text-base font-bold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                  {pDeltaRes.secondOrderBaseMomentKnm.toFixed(1)} kN·m
                </div>
                <div className="text-[10px] text-[#0066D6] dark:text-[#64B5FF] font-mono tabular-nums">
                  M1 = {pDeltaRes.firstOrderBaseMomentKnm.toFixed(0)} (×{pDeltaRes.momentAmplificationRatio.toFixed(2)})
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-lg p-3">
                <div className="text-[11px] text-[#647783] dark:text-slate-400">{isFa ? 'خیز Δ1 ← Δ2' : 'Drift Δ1 → Δ2'}</div>
                <div className="text-base font-bold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                  {pDeltaRes.secondOrderDriftMm.toFixed(1)} mm
                </div>
                <div className="text-[10px] text-[#647783] dark:text-slate-400 font-mono tabular-nums">
                  Δ1 = {pDeltaRes.firstOrderDriftMm.toFixed(1)} mm
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-lg p-3">
                <div className="text-[11px] text-[#647783] dark:text-slate-400">{isFa ? 'اندرکنش H1-1' : 'H1-1 DCR'}</div>
                <div className="text-base font-bold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                  {pDeltaRes.interactionIndex.toFixed(2)}
                </div>
                <div className="text-[10px] text-[#647783] dark:text-slate-400 font-mono tabular-nums">
                  0.80τb = {pDeltaRes.stiffnessReductionFactor.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* TAB 2: PLASTIC HINGE COLLAPSE MECHANISMS & PUSHOVER CURVE              */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'plastic_pushover' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-xl p-4 space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                <span>{isFa ? 'دهانه قاب پورتال (L)' : 'Portal Span (L)'}</span>
                <span className="font-mono tabular-nums">{spanLM.toFixed(1)} m</span>
              </div>
              <input type="range" min={5} max={12} step={0.5} value={spanLM} onChange={(e) => setSpanLM(Number(e.target.value))} className="w-full accent-[#173B59]" />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                <span>{isFa ? 'ارتفاع طبقه (h)' : 'Story Height (h)'}</span>
                <span className="font-mono tabular-nums">{heightHM.toFixed(1)} m</span>
              </div>
              <input type="range" min={3} max={6} step={0.2} value={heightHM} onChange={(e) => setHeightHM(Number(e.target.value))} className="w-full accent-[#173B59]" />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                <span>{isFa ? 'لنگر پلاستیک تیر (M_pb)' : 'Beam Plastic Moment (M_pb)'}</span>
                <span className="font-mono tabular-nums">{beamMpKnm} kN·m</span>
              </div>
              <input type="range" min={140} max={600} step={20} value={beamMpKnm} onChange={(e) => setBeamMpKnm(Number(e.target.value))} className="w-full accent-[#173B59]" />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                <span>{isFa ? 'لنگر پلاستیک ستون (M_pc)' : 'Column Plastic Moment (M_pc)'}</span>
                <span className="font-mono tabular-nums">{columnMpKnm} kN·m</span>
              </div>
              <input type="range" min={160} max={700} step={20} value={columnMpKnm} onChange={(e) => setColumnMpKnm(Number(e.target.value))} className="w-full accent-[#173B59]" />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                <span>{isFa ? 'بار ثقلی وسط دهانه (W) / جانبی (H)' : 'Midspan W / Lateral H'}</span>
                <span className="font-mono tabular-nums">W={gravityLoadWKn} · H={lateralLoadHKn} kN</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="range" min={80} max={480} step={20} value={gravityLoadWKn} onChange={(e) => setGravityLoadWKn(Number(e.target.value))} className="w-full accent-[#173B59]" aria-label="Gravity Load W" />
                <input type="range" min={50} max={300} step={10} value={lateralLoadHKn} onChange={(e) => setLateralLoadHKn(Number(e.target.value))} className="w-full accent-[#007AFF]" aria-label="Lateral Load H" />
              </div>
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                <span>{isFa ? 'وزن ثقلی P–Δ در تحلیل بارافزون (P_g)' : 'Pushover Gravity P–Δ Weight (P_g)'}</span>
                <span className="font-mono tabular-nums">{pDeltaWeightKn} kN</span>
              </div>
              <input type="range" min={0} max={5000} step={200} value={pDeltaWeightKn} onChange={(e) => setPDeltaWeightKn(Number(e.target.value))} className="w-full accent-[#007AFF]" />
            </label>

            {/* 3 Collapse Mechanism Cards */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#647783]/20 text-center">
              {(
                [
                  { id: 'BEAM', labelFa: 'مکانیزم تیر', labelEn: 'Beam', val: plasticRes.lambdaBeam },
                  { id: 'SWAY', labelFa: 'مکانیزم جانبی', labelEn: 'Sway', val: plasticRes.lambdaSway },
                  { id: 'COMBINED', labelFa: 'مکانیزم ترکیبی', labelEn: 'Combined', val: plasticRes.lambdaCombined },
                ] as const
              ).map((m) => {
                const isGov = plasticRes.governingMechanism === m.id;
                return (
                  <div
                    key={m.id}
                    className={`rounded-lg border p-2 ${
                      isGov
                        ? 'bg-[#173B59] text-white border-[#173B59]'
                        : 'bg-[#F4F6F8] dark:bg-[#0B1722] border-[#647783]/25 text-[#173B59] dark:text-slate-200'
                    }`}
                  >
                    <div className="text-[10px] opacity-85">{isFa ? m.labelFa : m.labelEn}</div>
                    <div className="text-sm font-bold font-mono tabular-nums mt-0.5">λ = {m.val.toFixed(2)}</div>
                    {isGov && <div className="text-[9px] text-[#64B5FF] font-bold">{isFa ? 'حاکم (کمترین λ)' : 'Governing'}</div>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {/* Negative Post-Yield Slope Warning */}
            <div
              className={`rounded-xl border p-3.5 flex items-start gap-2.5 text-xs ${
                plasticRes.hasNegativePostYieldSlope
                  ? 'bg-rose-50 dark:bg-rose-950/35 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                  : 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              }`}
            >
              {plasticRes.hasNegativePostYieldSlope ? (
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-bold">
                  {plasticRes.hasNegativePostYieldSlope
                    ? isFa
                      ? `هشدار شیب منفی پس از تسلیم (K_post = ${plasticRes.postYieldSlopeKnMm.toFixed(2)} kN/mm < 0) — ریسک ناپایداری دینامیکی P–Δ`
                      : `NEGATIVE POST-YIELD SLOPE (K_post = ${plasticRes.postYieldSlopeKnMm.toFixed(2)} kN/mm) — P–Δ COLLAPSE RISK`
                    : isFa
                      ? `شیب پس از تسلیم مثبت و پایدار (K_post = +${plasticRes.postYieldSlopeKnMm.toFixed(2)} kN/mm) — PASS`
                      : `POSITIVE POST-YIELD HARDENING SLOPE (+${plasticRes.postYieldSlopeKnMm.toFixed(2)} kN/mm) — PASS`}
                </div>
                <p className="opacity-90 mt-0.5">
                  {isFa
                    ? `مکانیزم فروریزش حاکم: ${plasticRes.governingMechanism === 'COMBINED' ? 'ترکیبی (تیر + جانبی)' : plasticRes.governingMechanism === 'SWAY' ? 'جانبی (Sway)' : 'تیر (Beam)'} با ضریب λ_c = ${plasticRes.governingLambda.toFixed(2)} و شکل‌پذیری μ = ${plasticRes.ductilityCapacityMu.toFixed(1)}.`
                    : `Governing mechanism: ${plasticRes.governingMechanism} (λ_c = ${plasticRes.governingLambda.toFixed(2)}), base shear V_y = ${plasticRes.plasticBaseShearVyKn.toFixed(0)} kN, ductility μ = ${plasticRes.ductilityCapacityMu.toFixed(1)}.`}
                </p>
              </div>
            </div>

            {/* Live Pushover SVG Chart */}
            <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-xl p-3">
              <svg viewBox="0 0 360 205" className="w-full h-auto" role="img" aria-label="Static Pushover Curve With and Without P-Delta">
                <rect x="0" y="0" width="360" height="205" rx="8" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
                {/* Axes */}
                <line x1="48" y1="176" x2="336" y2="176" stroke="#647783" strokeWidth="1.5" />
                <line x1="48" y1="28" x2="48" y2="176" stroke="#647783" strokeWidth="1.5" />

                {/* ASCE 41 Performance Levels IO (0.7%), LS (2.5%), CP (4.0%) */}
                {[
                  { label: 'IO 0.7%', d: 0.007 * heightHM * 1000 },
                  { label: 'LS 2.5%', d: 0.025 * heightHM * 1000 },
                  { label: 'CP 4.0%', d: 0.04 * heightHM * 1000 },
                ].map((lvl) => {
                  const xP = mapX2(lvl.d);
                  return (
                    <g key={lvl.label}>
                      <line x1={xP} y1="34" x2={xP} y2="176" stroke="#647783" strokeOpacity="0.28" strokeDasharray="3 3" />
                      <text x={xP} y="30" textAnchor="middle" className="fill-[#647783] dark:fill-slate-400 text-[7.5px] font-bold">
                        {lvl.label}
                      </text>
                    </g>
                  );
                })}

                {/* Pushover Curves */}
                <path d={pushNoPDeltaPath} fill="none" stroke="#173B59" strokeWidth="2" strokeDasharray="4 3" />
                <path d={pushWithPDeltaPath} fill="none" stroke="#007AFF" strokeWidth="2.8" />

                {/* Yield Point Marker */}
                <circle cx={mapX2(plasticRes.yieldDriftMm)} cy={mapY2(plasticRes.plasticBaseShearVyKn)} r="4" fill="#173B59" />

                <text x="192" y="196" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-300 text-[8px] font-semibold">
                  {isFa
                    ? `جابه‌جایی بام Δ_roof (mm) — تا دریفت ۴٪ (${plasticRes.targetCpDriftMm.toFixed(0)} mm)`
                    : `Roof Displacement Δ_roof (mm) — Up to 4% Drift (${plasticRes.targetCpDriftMm.toFixed(0)} mm)`}
                </text>
                <text x="16" y="102" textAnchor="middle" transform="rotate(-90 16 102)" className="fill-[#173B59] dark:fill-slate-300 text-[8px] font-semibold">
                  Base Shear V_b (kN)
                </text>

                <g transform="translate(56, 16)" className="text-[7.5px] font-semibold">
                  <line x1="0" y1="0" x2="14" y2="0" stroke="#173B59" strokeWidth="2" strokeDasharray="4 3" />
                  <text x="18" y="3" className="fill-[#173B59] dark:fill-[#93C0E0]">MNA (No P–Δ)</text>
                  <line x1="106" y1="0" x2="120" y2="0" stroke="#007AFF" strokeWidth="2.8" />
                  <text x="124" y="3" className="fill-[#0066D6] dark:fill-[#64B5FF]">GMNIA (With P–Δ)</text>
                </g>
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-lg p-3">
                <div className="text-[11px] text-[#647783] dark:text-slate-400">{isFa ? 'برش پایه پلاستیک V_y' : 'Plastic Base Shear V_y'}</div>
                <div className="text-base font-bold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                  {plasticRes.plasticBaseShearVyKn.toFixed(0)} kN
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-lg p-3">
                <div className="text-[11px] text-[#647783] dark:text-slate-400">{isFa ? 'برش در آستانه CP (4%)' : 'Shear at CP (4%)'}</div>
                <div className="text-base font-bold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                  {plasticRes.baseShearAtCpKn.toFixed(0)} kN
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-lg p-3">
                <div className="text-[11px] text-[#647783] dark:text-slate-400">{isFa ? 'ضریب پایداری θ_0' : 'Stability Index θ_0'}</div>
                <div className="text-base font-bold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                  {plasticRes.pDeltaStabilityTheta0.toFixed(3)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* TAB 3: CONNECTION FEM MESH CONVERGENCE & STRESS SINGULARITY AUDITOR    */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'connection_fem' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-xl p-4 space-y-3.5 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                <span>{isFa ? 'اندازه المان مش FEM (h)' : 'FEM Element Size (h)'}</span>
                <span className="font-mono tabular-nums">
                  {meshSizeMm} mm (h/t = {femRes.meshToThicknessRatio.toFixed(2)})
                </span>
              </div>
              <input type="range" min={3} max={32} step={1} value={meshSizeMm} onChange={(e) => setMeshSizeMm(Number(e.target.value))} className="w-full accent-[#173B59]" />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                <span>{isFa ? 'ضخامت ورق انتهایی (t)' : 'End-Plate Thickness (t)'}</span>
                <span className="font-mono tabular-nums">{plateThicknessMm} mm</span>
              </div>
              <input type="range" min={10} max={30} step={2} value={plateThicknessMm} onChange={(e) => setPlateThicknessMm(Number(e.target.value))} className="w-full accent-[#173B59]" />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                <span>{isFa ? 'لنگر خمشی اتصال (M)' : 'Applied Connection Moment (M)'}</span>
                <span className="font-mono tabular-nums">{appliedMomentKnm} kN·m</span>
              </div>
              <input type="range" min={100} max={500} step={20} value={appliedMomentKnm} onChange={(e) => setAppliedMomentKnm(Number(e.target.value))} className="w-full accent-[#173B59]" />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-semibold text-[#173B59] dark:text-slate-200">
                <span>{isFa ? 'شعاع پنجه جوش گوشه (r_n = 0 ⇒ گوشه تیز ۹۰°)' : 'Weld Toe Radius (r_n = 0 ⇒ Sharp 90°)'}</span>
                <span className="font-mono tabular-nums">{notchRadiusMm.toFixed(1)} mm</span>
              </div>
              <input type="range" min={0} max={8} step={0.5} value={notchRadiusMm} onChange={(e) => setNotchRadiusMm(Number(e.target.value))} className="w-full accent-[#007AFF]" />
            </label>

            <label className="flex items-center justify-between gap-2 pt-2 border-t border-[#647783]/20 cursor-pointer">
              <span className="font-semibold text-[#173B59] dark:text-slate-200">
                {isFa ? 'تحلیل الاستوپلاستیک CBFEM (ملاک ۵٪ کرنش پلاستیک EN 1993-1-5)' : 'Elastoplastic CBFEM (EN 1993-1-5 5% εpl Limit)'}
              </span>
              <input
                type="checkbox"
                checked={useCbfemPlastic}
                onChange={(e) => setUseCbfemPlastic(e.target.checked)}
                className="w-4 h-4 accent-[#173B59]"
              />
            </label>

            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#647783] dark:text-slate-300">{isFa ? 'فولاد ورق:' : 'Plate Steel:'}</span>
              <div className="flex gap-1.5">
                {[240, 345].map((grade) => (
                  <button
 key={grade}
 type="button"
 onClick={() => setFyMpa(grade)}
 className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold ${
 fyMpa === grade
 ? 'bg-[#173B59] text-white'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#647783] dark:text-slate-300 border border-[#647783]/30'
 }`}
 >
                    Fy = {grade} MPa
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div
              className={`rounded-xl border p-3.5 flex items-start gap-2.5 text-xs ${
                femRes.hasArtificialSingularity || !femRes.pass
                  ? 'bg-rose-50 dark:bg-rose-950/35 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                  : 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              }`}
            >
              {femRes.hasArtificialSingularity || !femRes.pass ? (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-bold">
                  {femRes.hasArtificialSingularity
                    ? isFa
                      ? 'هشدار تکینگی تنش مصنوعی (Stress Singularity): در گوشه تیز r=0 تنش الاستیک با ریزکردن مش به بی‌نهایت میل می‌کند!'
                      : 'ARTIFICIAL STRESS SINGULARITY: Elastic peak stress diverges unboundedly as mesh h → 0 at r = 0!'
                    : femRes.pass
                      ? isFa
                        ? `مدل همگرا و ایمن — کرنش پلاستیک معادل ${femRes.equivalentPlasticStrainPct.toFixed(2)}٪ ≤ ۵.۰٪ (خطای خیز ${femRes.displacementErrorPct.toFixed(1)}٪) — PASS`
                        : `CONVERGED & PASS — Equivalent plastic strain ${femRes.equivalentPlasticStrainPct.toFixed(2)}% ≤ 5.0% (disp. error ${femRes.displacementErrorPct.toFixed(1)}%)`
                      : isFa
                        ? `عدم قبولی: مش درشت (${femRes.meshQualityRating}) یا کرنش پلاستیک ${femRes.equivalentPlasticStrainPct.toFixed(2)}٪ > ۵.۰٪ — FAIL`
                        : `FAIL: Coarse mesh (${femRes.meshQualityRating}) or plastic strain ${femRes.equivalentPlasticStrainPct.toFixed(2)}% > 5.0%`}
                </div>
              </div>
            </div>

            {/* Dual-Behavior Convergence SVG */}
            <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-xl p-3">
              <svg viewBox="0 0 360 200" className="w-full h-auto" role="img" aria-label="FEM Mesh Convergence vs Stress Singularity Chart">
                <rect x="0" y="0" width="360" height="200" rx="8" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
                <line x1="48" y1="172" x2="336" y2="172" stroke="#647783" strokeWidth="1.5" />
                <line x1="48" y1="26" x2="48" y2="172" stroke="#647783" strokeWidth="1.5" />

                {/* 5% Plastic Strain Limit Line */}
                <line x1="48" y1={mapY3Strain(5.0)} x2="336" y2={mapY3Strain(5.0)} stroke="#007AFF" strokeWidth="1.3" strokeDasharray="4 3" />
                <text x="334" y={mapY3Strain(5.0) - 3} textAnchor="end" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[7.5px] font-bold">
                  EN 1993-1-5 Limit: εpl = 5.0%
                </text>

                {/* Diverging / Converging Elastic Stress Series */}
                <polyline
                  points={femRes.refinementSeries
                    .map((s, idx) => `${mapX3(idx).toFixed(1)},${mapY3Stress(s.elasticPeakStressMpa).toFixed(1)}`)
                    .join(' ')}
                  fill="none"
                  stroke="#B91C1C"
                  strokeWidth="2.1"
                  strokeDasharray="4 2"
                />

                {/* Converging Plastic Strain Series */}
                <polyline
                  points={femRes.refinementSeries
                    .map((s, idx) => `${mapX3(idx).toFixed(1)},${mapY3Strain(s.plasticStrainPct).toFixed(1)}`)
                    .join(' ')}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.5"
                />

                {femRes.refinementSeries.map((s, idx) => (
                  <g key={s.meshSizeMm}>
                    <circle cx={mapX3(idx)} cy={mapY3Stress(s.elasticPeakStressMpa)} r="3" fill="#B91C1C" />
                    <circle cx={mapX3(idx)} cy={mapY3Strain(s.plasticStrainPct)} r="3.2" fill="#059669" />
                    <text x={mapX3(idx)} y="185" textAnchor="middle" className="fill-[#647783] dark:fill-slate-400 text-[7.5px] font-mono">
                      {s.meshSizeMm}mm
                    </text>
                  </g>
                ))}

                <g transform="translate(56, 15)" className="text-[7.5px] font-semibold">
                  <line x1="0" y1="0" x2="14" y2="0" stroke="#B91C1C" strokeWidth="2.1" strokeDasharray="4 2" />
                  <text x="18" y="3" className="fill-rose-700 dark:fill-rose-400">
                    Elastic Peak σ ({femRes.elasticPeakStressMpa.toFixed(0)} MPa)
                  </text>
                  <line x1="158" y1="0" x2="172" y2="0" stroke="#059669" strokeWidth="2.5" />
                  <text x="176" y="3" className="fill-emerald-700 dark:fill-emerald-400">
                    CBFEM εpl ({femRes.equivalentPlasticStrainPct.toFixed(2)}%)
                  </text>
                </g>
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-lg p-3">
                <div className="text-[11px] text-[#647783] dark:text-slate-400">{isFa ? 'کیفیت مش (h/t)' : 'Mesh Quality (h/t)'}</div>
                <div className="text-sm font-bold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                  {femRes.meshToThicknessRatio.toFixed(2)} · {femRes.displacementErrorPct.toFixed(1)}% err
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-lg p-3">
                <div className="text-[11px] text-[#647783] dark:text-slate-400">{isFa ? 'تنش اوج الاستیک' : 'Elastic Peak Stress'}</div>
                <div className="text-sm font-bold font-mono tabular-nums text-rose-700 dark:text-rose-400 mt-0.5">
                  {femRes.elasticPeakStressMpa.toFixed(0)} MPa
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-lg p-3">
                <div className="text-[11px] text-[#647783] dark:text-slate-400">{isFa ? 'کرنش پلاستیک CBFEM' : 'CBFEM Plastic Strain'}</div>
                <div className="text-sm font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
                  {femRes.equivalentPlasticStrainPct.toFixed(2)}% / 5.0%
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* TAB 4: ADVANCED ANALYSIS HIERARCHY (LA → LBA → GNA → MNA → GMNIA)      */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'analysis_hierarchy' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {ADVANCED_ANALYSIS_METHODS.map((m) => {
              const active = m.code === selectedMethod;
              return (
                <button
 key={m.code}
 type="button"
 onClick={() => setSelectedMethod(m.code)}
 className={`p-3 rounded-xl border text-start transition-colors ${
 active
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-white dark:bg-[#122333] text-[#173B59] dark:text-slate-200 border-[#647783]/30 hover:border-[#007AFF]/65'
 }`}
 >
                  <div className="font-mono font-bold text-sm">{m.code}</div>
                  <div className={`text-[11px] mt-1 leading-snug ${active ? 'text-slate-200' : 'text-[#647783] dark:text-slate-400'}`}>
                    {isFa ? m.nameFa.split('(')[0].trim() : m.nameEn.split('(')[0].trim()}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 rounded-xl p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#647783]/20 pb-2.5">
              <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                {activeMethodObj.code} — {isFa ? activeMethodObj.nameFa : activeMethodObj.nameEn}
              </h4>
              <span className="font-mono text-[11px] font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                {activeMethodObj.imperfectionsIncluded
                  ? isFa
                    ? 'شامل نقص اولیه هندسی (Imperfections Included)'
                    : 'Includes Geometric Imperfections'
                  : isFa
                    ? 'فاقد نقص اولیه (Ideal Geometry)'
                    : 'Idealized Perfect Geometry'}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
                <div className="font-bold text-[#173B59] dark:text-[#93C0E0] mb-1">{isFa ? 'فرضیات هندسه و مصالح' : 'Geometry & Material Basis'}</div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeMethodObj.geometryModeFa} · {activeMethodObj.materialModeFa}
                </p>
              </div>
              <div className="rounded-lg bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
                <div className="font-bold text-[#173B59] dark:text-[#93C0E0] mb-1">{isFa ? 'کاربرد اصلی مهندسی' : 'Primary Engineering Role'}</div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{activeMethodObj.primaryUseFa}</p>
              </div>
            </div>
            <div className="rounded-lg border border-amber-300 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-amber-950 dark:text-amber-200">
              <strong>{isFa ? 'هشدار مهندسی کلیدی: ' : 'Critical Engineering Warning: '}</strong>
              {activeMethodObj.keyWarningFa}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
