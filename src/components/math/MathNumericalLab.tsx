import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Cpu,
  FlaskConical,
  Gauge,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import {
  ODE_NUMERIC_PRESETS,
  analyzeStiffnessConditioning,
  computeFiniteDiffErrorCurve,
  solveOdeComparison,
  type OdeNumericPresetId,
} from '../../lib/math/math_numerical_engine';

export type MathNumericalLabTab = 'ode_numeric_lab' | 'numeric_error_lab';

interface MathNumericalLabProps {
  langMode: LangMode;
  defaultTab?: MathNumericalLabTab;
}

function fmtSci(v: number): string {
  if (!Number.isFinite(v)) return '∞';
  const a = Math.abs(v);
  if (a === 0) return '0';
  if (a >= 1e-2 && a < 1e4) return v.toFixed(4);
  return v.toExponential(2);
}

export const MathNumericalLab: React.FC<MathNumericalLabProps> = ({
  langMode,
  defaultTab = 'ode_numeric_lab',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] = useState<MathNumericalLabTab>(defaultTab);
  const [showSteps, setShowSteps] = useState<boolean>(false);

  // ---------------- LAB 9 STATE: Numerical ODE (Euler vs Heun vs RK4) ----------------
  const [presetId, setPresetId] = useState<OdeNumericPresetId>('bod_decay');
  const currentPreset = useMemo(
    () => ODE_NUMERIC_PRESETS.find((p) => p.id === presetId) || ODE_NUMERIC_PRESETS[0],
    [presetId]
  );
  const [odeY0, setOdeY0] = useState<number>(ODE_NUMERIC_PRESETS[0].y0Default);
  const [odeK, setOdeK] = useState<number>(ODE_NUMERIC_PRESETS[0].kDefault);
  const [stepH, setStepH] = useState<number>(ODE_NUMERIC_PRESETS[0].hDefault);
  const [showHeun, setShowHeun] = useState<boolean>(true);
  const [showAbsErrorPlot, setShowAbsErrorPlot] = useState<boolean>(false);

  const handleSelectPreset = (id: OdeNumericPresetId) => {
    const meta = ODE_NUMERIC_PRESETS.find((p) => p.id === id) || ODE_NUMERIC_PRESETS[0];
    setPresetId(id);
    setOdeY0(meta.y0Default);
    setOdeK(meta.kDefault);
    setStepH(meta.hDefault);
  };

  const odeComp = useMemo(
    () => solveOdeComparison(presetId, odeY0, odeK, stepH),
    [presetId, odeY0, odeK, stepH]
  );

  // ---------------- LAB 10 STATE: Truncation/Round-off & Ill-Conditioning ----------------
  const [log10H, setLog10H] = useState<number>(-4.5);
  const [sigDigits, setSigDigits] = useState<number>(8);
  const [log10Ratio, setLog10Ratio] = useState<number>(4);
  const [perturbPct, setPerturbPct] = useState<number>(0.01); // 0.01% = 1e-4

  const fdAnalysis = useMemo(
    () => computeFiniteDiffErrorCurve(log10H, sigDigits, 1.0),
    [log10H, sigDigits]
  );

  const condAnalysis = useMemo(
    () => analyzeStiffnessConditioning(log10Ratio, perturbPct / 100),
    [log10Ratio, perturbPct]
  );

  // ---------------- LAB 9 SVG GEOMETRY ----------------
  const odeChart = useMemo(() => {
    const W = 560;
    const H = 260;
    const padL = 52;
    const padR = 18;
    const padT = 20;
    const padB = 34;
    const tMax = odeComp.preset.tEnd;

    const allY = showAbsErrorPlot
      ? [
          0,
          ...odeComp.points.map((p) => p.errEuler),
          ...(showHeun ? odeComp.points.map((p) => p.errHeun) : []),
          ...odeComp.points.map((p) => p.errRk4),
        ]
      : [
          ...odeComp.exactCurve.map((p) => p.y),
          ...odeComp.points.map((p) => p.rk4),
          ...(showHeun ? odeComp.points.map((p) => p.heun) : []),
          ...odeComp.points.map((p) => Math.max(-250, Math.min(250, p.euler))),
        ];

    let yMin = Math.min(...allY);
    let yMax = Math.max(...allY);
    if (Math.abs(yMax - yMin) < 1e-6) {
      yMin -= 1;
      yMax += 1;
    }
    const margin = (yMax - yMin) * 0.1;
    if (!showAbsErrorPlot) yMin -= margin;
    else yMin = 0;
    yMax += margin;

    const sx = (tVal: number) => padL + (tVal / tMax) * (W - padL - padR);
    const sy = (yVal: number) =>
      H - padB - ((yVal - yMin) / (yMax - yMin)) * (H - padT - padB);

    const toPath = (pts: { x: number; y: number }[]) =>
      pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

    return {
      W,
      H,
      padL,
      padR,
      padT,
      padB,
      yMin,
      yMax,
      tMax,
      sx,
      sy,
      exactPath: toPath(odeComp.exactCurve.map((p) => ({ x: sx(p.t), y: sy(p.y) }))),
      eulerPath: toPath(
        odeComp.points.map((p) => ({
          x: sx(p.t),
          y: sy(showAbsErrorPlot ? p.errEuler : Math.max(yMin, Math.min(yMax, p.euler))),
        }))
      ),
      heunPath: toPath(
        odeComp.points.map((p) => ({
          x: sx(p.t),
          y: sy(showAbsErrorPlot ? p.errHeun : Math.max(yMin, Math.min(yMax, p.heun))),
        }))
      ),
      rk4Path: toPath(
        odeComp.points.map((p) => ({
          x: sx(p.t),
          y: sy(showAbsErrorPlot ? p.errRk4 : Math.max(yMin, Math.min(yMax, p.rk4))),
        }))
      ),
    };
  }, [odeComp, showHeun, showAbsErrorPlot]);

  // ---------------- LAB 10 LOG-LOG V-CURVE SVG GEOMETRY ----------------
  const vCurveChart = useMemo(() => {
    const W = 560;
    const H = 250;
    const padL = 56;
    const padR = 20;
    const padT = 20;
    const padB = 36;
    const minLogH = -14;
    const maxLogH = -1;
    const minLogE = -14;
    const maxLogE = 2;

    const sx = (lh: number) => padL + ((lh - minLogH) / (maxLogH - minLogH)) * (W - padL - padR);
    const sy = (err: number) => {
      const le = Math.max(minLogE, Math.min(maxLogE, Math.log10(Math.max(1e-16, err))));
      return H - padB - ((le - minLogE) / (maxLogE - minLogE)) * (H - padT - padB);
    };

    const toPath = (pts: { x: number; y: number }[]) =>
      pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

    return {
      W,
      H,
      padL,
      padR,
      padT,
      padB,
      sx,
      sy,
      fwdPath: toPath(fdAnalysis.curve.map((p) => ({ x: sx(p.log10H), y: sy(p.forwardErr) }))),
      cenPath: toPath(fdAnalysis.curve.map((p) => ({ x: sx(p.log10H), y: sy(p.centralErr) }))),
      roundoffGuidePath: toPath(
        fdAnalysis.curve.map((p) => ({ x: sx(p.log10H), y: sy(p.roundoffTheory) }))
      ),
      optCentralX: sx(Math.max(minLogH, Math.min(maxLogH, Math.log10(fdAnalysis.optimalHCentral)))),
      selectedX: sx(log10H),
      selectedCentralY: sy(fdAnalysis.selectedCentralErr),
      selectedForwardY: sy(fdAnalysis.selectedForwardErr),
    };
  }, [fdAnalysis, log10H]);

  const resetActiveTab = () => {
    if (activeTab === 'ode_numeric_lab') {
      handleSelectPreset('bod_decay');
      setShowHeun(true);
      setShowAbsErrorPlot(false);
    } else {
      setLog10H(-4.5);
      setSigDigits(8);
      setLog10Ratio(4);
      setPerturbPct(0.01);
    }
  };

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] rounded-2xl p-4 sm:p-6 space-y-5 shadow-xs"
    >
      {/* Top Header & Lab Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
            <FlaskConical className="w-4 h-4 text-[#007AFF]" />
            <span>
              {t(
                'آزمایشگاه‌های مجازی ۹ و ۱۰ · محاسبات عددی و تحلیل خطا (مسیرهای G و J)',
                'Virtual Labs 9 & 10 · Numerical Methods & Error Analysis (Tracks G & J)'
              )}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t(
              'همه پارامترها و سناریوها «داده آموزشی فرضی» برای مقایسه پایداری، همگرایی و عدد شرطی هستند.',
              'All presets use hypothetical educational data to inspect convergence, stability, and conditioning.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
            <button
 type="button"
 onClick={() => setActiveTab('ode_numeric_lab')}
 className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
 activeTab === 'ode_numeric_lab'
 ? 'bg-[#173B59] text-white shadow-xs'
 : 'text-slate-700 dark:text-slate-300 hover:text-[#173B59]'
 }`}
 >
              <Activity className="w-3.5 h-3.5" />
              <span>{t('۹. حل عددی ODE (اویلر و RK4)', '9. Numerical ODE (Euler vs. RK4)')}</span>
            </button>
            <button
 type="button"
 onClick={() => setActiveTab('numeric_error_lab')}
 className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
 activeTab === 'numeric_error_lab'
 ? 'bg-[#173B59] text-white shadow-xs'
 : 'text-slate-700 dark:text-slate-300 hover:text-[#173B59]'
 }`}
 >
              <Gauge className="w-3.5 h-3.5" />
              <span>{t('۱۰. خطای برش، گردکردن و بدشرطی', '10. Truncation, Round-off & Conditioning')}</span>
            </button>
          </div>

          <button
 type="button"
 onClick={resetActiveTab}
 className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0"
 >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('بازنشانی', 'Reset')}</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* LAB 9: EULER vs HEUN vs RK4 ODE COMPARISON                        */}
      {/* ================================================================= */}
      {activeTab === 'ode_numeric_lab' && (
        <div className="space-y-5">
          {/* Preset Selector */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {ODE_NUMERIC_PRESETS.map((p) => {
              const selected = p.id === presetId;
              return (
                <button
 key={p.id}
 type="button"
 onClick={() => handleSelectPreset(p.id)}
 className={`text-start rounded-xl border p-3 transition-colors cursor-pointer space-y-1 ${
 selected
 ? 'border-[#173B59] dark:border-[#64B5FF] bg-[#173B59]/[0.05] dark:bg-[#1F4E75]/25'
 : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] hover:border-slate-300'
 }`}
 >
                  <div className="text-xs font-bold text-[#173B59] dark:text-white">
                    {uiLang === 'fa' ? p.titleFa : p.titleEn}
                  </div>
                  <div dir="ltr" className="text-[11px] text-slate-600 dark:text-slate-300 overflow-x-auto">
                    <TextbookMath expr={p.equationLatex} size="sm" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Two-Zone Split: Interactive Stage + Control Deck */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Stage (7 cols) */}
            <div className="lg:col-span-7 space-y-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#173B59] dark:text-white">
                    {showAbsErrorPlot
                      ? t('نمودار خطای مطلق |y_num − y_exact|', 'Absolute Error |y_num − y_exact|')
                      : t('مقایسه جواب دقیق، اویلر (O(h))، هون (O(h²)) و رانگ-کوتا (O(h⁴))', 'Exact vs. Euler O(h), Heun O(h²) & RK4 O(h⁴)')}
                  </span>
                  <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                    {!showAbsErrorPlot && (
                      <span className="inline-flex items-center gap-1">
                        <span className="w-3 h-0.5 bg-slate-900 dark:bg-white inline-block" />
                        {t('دقیق', 'Exact')}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-0.5 bg-rose-600 inline-block" />
                      {t('اویلر', 'Euler')}
                    </span>
                    {showHeun && (
                      <span className="inline-flex items-center gap-1">
                        <span className="w-3 h-0.5 bg-amber-600 inline-block" />
                        {t('هون (RK2)', 'Heun')}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-0.5 bg-teal-600 inline-block" />
                      RK4
                    </span>
                  </div>
                </div>

                <svg
                  viewBox={`0 0 ${odeChart.W} ${odeChart.H}`}
                  className="w-full h-auto select-none"
                  role="img"
                  aria-label="Numerical ODE comparison chart"
                >
                  {/* Grid lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                    const y = odeChart.padT + frac * (odeChart.H - odeChart.padT - odeChart.padB);
                    const val = odeChart.yMax - frac * (odeChart.yMax - odeChart.yMin);
                    return (
                      <g key={frac}>
                        <line
                          x1={odeChart.padL}
                          y1={y}
                          x2={odeChart.W - odeChart.padR}
                          y2={y}
                          stroke="#94A3B8"
                          strokeOpacity="0.25"
                          strokeDasharray="3 3"
                        />
                        <text
                          x={odeChart.padL - 6}
                          y={y + 3}
                          textAnchor="end"
                          className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono"
                        >
                          {val.toFixed(1)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Axes */}
                  <line
                    x1={odeChart.padL}
                    y1={odeChart.H - odeChart.padB}
                    x2={odeChart.W - odeChart.padR}
                    y2={odeChart.H - odeChart.padB}
                    stroke="#64748B"
                    strokeWidth="1.2"
                  />
                  <line
                    x1={odeChart.padL}
                    y1={odeChart.padT}
                    x2={odeChart.padL}
                    y2={odeChart.H - odeChart.padB}
                    stroke="#64748B"
                    strokeWidth="1.2"
                  />

                  {/* Curves */}
                  {!showAbsErrorPlot && (
                    <path
                      d={odeChart.exactPath}
                      fill="none"
                      stroke="currentColor"
                      className="text-slate-900 dark:text-slate-100"
                      strokeWidth="2.4"
                    />
                  )}
                  <path
                    d={odeChart.eulerPath}
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth="2"
                    strokeDasharray="5 3"
                  />
                  {showHeun && (
                    <path d={odeChart.heunPath} fill="none" stroke="#007AFF" strokeWidth="1.8" />
                  )}
                  <path d={odeChart.rk4Path} fill="none" stroke="#0D9488" strokeWidth="2.2" />

                  {/* Sample Markers (when step count <= 30) */}
                  {odeComp.points.length <= 30 &&
                    odeComp.points.map((pt, i) => (
                      <g key={i}>
                        <circle
                          cx={odeChart.sx(pt.t)}
                          cy={odeChart.sy(
                            showAbsErrorPlot
                              ? pt.errEuler
                              : Math.max(odeChart.yMin, Math.min(odeChart.yMax, pt.euler))
                          )}
                          r="2.8"
                          fill="#DC2626"
                        />
                        <circle
                          cx={odeChart.sx(pt.t)}
                          cy={odeChart.sy(
                            showAbsErrorPlot
                              ? pt.errRk4
                              : Math.max(odeChart.yMin, Math.min(odeChart.yMax, pt.rk4))
                          )}
                          r="2.5"
                          fill="#0D9488"
                        />
                      </g>
                    ))}

                  {/* X Axis Labels */}
                  {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                    const tVal = frac * odeChart.tMax;
                    return (
                      <text
                        key={frac}
                        x={odeChart.sx(tVal)}
                        y={odeChart.H - 12}
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono"
                      >
                        {tVal.toFixed(1)}
                      </text>
                    );
                  })}
                  <text
                    x={(odeChart.padL + odeChart.W - odeChart.padR) / 2}
                    y={odeChart.H - 2}
                    textAnchor="middle"
                    className="fill-slate-600 dark:fill-slate-300 text-[10px]"
                  >
                    {t(`زمان t (${currentPreset.tUnitFa})`, `Time t (${currentPreset.tUnitEn})`)}
                  </text>
                </svg>

                {/* Dual-coded Stability Diagnostic Banner */}
                <div
                  className={`rounded-lg border px-3 py-2 text-xs flex items-start gap-2 ${
                    odeComp.isEulerUnstable
                      ? 'bg-rose-50 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                      : odeComp.isEulerOscillatory
                        ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                        : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <div className="font-bold">
                      {odeComp.isEulerUnstable
                        ? t(
                            `هشدار واگرایی اویلر: |1 − kh| = ${odeComp.eulerStabilityFactor.toFixed(2)} > 1 (گام h از آستانه پایداری 2/k عبور کرد)`,
                            `Euler Instability Warning: |1 − kh| = ${odeComp.eulerStabilityFactor.toFixed(2)} > 1 (h exceeded 2/k)`
                          )
                        : odeComp.isEulerOscillatory
                          ? t(
                              `نوسان غیرفیزیکی اویلر: 1 − kh < 0 (پاسخ اویلر علامت عوض می‌کند؛ کاهش h لازم است)`,
                              `Euler Non-Physical Oscillation: 1 − kh < 0 (reduce h below 1/k)`
                            )
                          : t(
                              `پایدار: |1 − kh| = ${odeComp.eulerStabilityFactor.toFixed(2)} ≤ 1 · گام بحرانی اویلر h_crit = ${(2 / odeComp.k).toFixed(2)}`,
                              `Stable: |1 − kh| = ${odeComp.eulerStabilityFactor.toFixed(2)} ≤ 1 · Critical Euler step h_crit = ${(2 / odeComp.k).toFixed(2)}`
                            )}
                    </div>
                    <p className="text-[11px] opacity-90">
                      {uiLang === 'fa' ? currentPreset.civilContextFa : currentPreset.civilContextEn}
                    </p>
                  </div>
                </div>
              </div>

              {/* Step-Halving Convergence Table */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-[#0B1722] border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                      <th className="py-2 px-3 text-start font-semibold">{t('گام زمانی h', 'Step Size h')}</th>
                      <th className="py-2 px-3 text-start font-semibold">{t('خطای نهایی اویلر O(h)', 'Euler Error O(h)')}</th>
                      <th className="py-2 px-3 text-start font-semibold">{t('خطای نهایی هون O(h²)', 'Heun Error O(h²)')}</th>
                      <th className="py-2 px-3 text-start font-semibold">{t('خطای نهایی RK4 O(h⁴)', 'RK4 Error O(h⁴)')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono-tabular">
                    {odeComp.convergenceTable.map((row, idx) => (
                      <tr key={idx} className="text-slate-700 dark:text-slate-200">
                        <td className="py-1.5 px-3">{row.h.toFixed(3)}</td>
                        <td className="py-1.5 px-3 text-rose-700 dark:text-rose-300">{fmtSci(row.errEuler)}</td>
                        <td className="py-1.5 px-3 text-amber-700 dark:text-amber-300">{fmtSci(row.errHeun)}</td>
                        <td className="py-1.5 px-3 text-teal-700 dark:text-teal-300 font-semibold">{fmtSci(row.errRk4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Control Deck (5 cols) */}
            <div className="lg:col-span-5 space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4">
              <h3 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white">
                {t('کنترل‌های گام زمانی و پارامترهای ODE', 'Time-Step & ODE Parameter Controls')}
              </h3>

              <div className="space-y-3">
                <label className="block space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {t('اندازه گام زمانی h', 'Step Size h')}
                    </span>
                    <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                      {odeComp.h.toFixed(2)} {uiLang === 'fa' ? currentPreset.tUnitFa : currentPreset.tUnitEn} ({odeComp.stepsCount} {t('گام', 'steps')})
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={2.4}
                    step={0.05}
                    value={stepH}
                    onChange={(e) => setStepH(Number(e.target.value))}
                    className="w-full accent-[#173B59]"
                  />
                </label>

                <label className="block space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {t('نرخ واکنش/افت k', 'Decay / Relaxation Rate k')}
                    </span>
                    <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                      {odeK.toFixed(1)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={currentPreset.kMin}
                    max={currentPreset.kMax}
                    step={currentPreset.kStep}
                    value={odeK}
                    onChange={(e) => setOdeK(Number(e.target.value))}
                    className="w-full accent-[#173B59]"
                  />
                </label>

                <label className="block space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {t('مقدار اولیه y(0)', 'Initial Value y(0)')}
                    </span>
                    <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                      {odeY0.toFixed(1)} {uiLang === 'fa' ? currentPreset.yUnitFa : currentPreset.yUnitEn}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={presetId === 'bod_decay' ? 20 : presetId === 'stiff_cooling' ? 30 : 0.5}
                    max={presetId === 'bod_decay' ? 150 : presetId === 'stiff_cooling' ? 80 : 12}
                    step={presetId === 'tank_relaxation' ? 0.5 : 5}
                    value={odeY0}
                    onChange={(e) => setOdeY0(Number(e.target.value))}
                    className="w-full accent-[#173B59]"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-3 pt-1 text-xs">
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={showHeun}
                    onChange={(e) => setShowHeun(e.target.checked)}
                    className="accent-[#173B59]"
                  />
                  <span>{t('نمایش منحنی هون (RK2)', 'Show Heun (RK2)')}</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={showAbsErrorPlot}
                    onChange={(e) => setShowAbsErrorPlot(e.target.checked)}
                    className="accent-[#173B59]"
                  />
                  <span>{t('نمایش نمودار خطای مطلق', 'Plot Absolute Error')}</span>
                </label>
              </div>

              {/* Error KPIs */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('بیشینه خطای اویلر', 'Max Euler Err')}</div>
                  <div className="text-xs sm:text-sm font-bold font-mono-tabular text-rose-700 dark:text-rose-300">
                    {fmtSci(odeComp.maxErrEuler)}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('بیشینه خطای هون', 'Max Heun Err')}</div>
                  <div className="text-xs sm:text-sm font-bold font-mono-tabular text-amber-700 dark:text-amber-300">
                    {fmtSci(odeComp.maxErrHeun)}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('بیشینه خطای RK4', 'Max RK4 Err')}</div>
                  <div className="text-xs sm:text-sm font-bold font-mono-tabular text-teal-700 dark:text-teal-300">
                    {fmtSci(odeComp.maxErrRk4)}
                  </div>
                </div>
              </div>

              {/* Guiding Question */}
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1">
                <div className="font-bold text-[#173B59] dark:text-[#64B5FF] inline-flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{t('پرسش هدایتگر آزمایش', 'Guided Experiment Prompt')}</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t(
                    'در معادله BOD با k=1.5، گام h را از 0.5 به 1.5 برسانید تا حاصل‌ضرب kh > 2 شود. مشاهده کنید چرا اویلر صریح واگرا می‌شود در حالی که RK4 هنوز دقیق می‌ماند؛ سپس در جدول نصف‌کردن گام ببینید با نصف شدن h خطای RK4 حدود ۱۶ برابر کم می‌شود.',
                    'Set k=1.5 in BOD decay and raise h to 1.5 (kh > 2). Observe Euler exploding while RK4 remains accurate, and verify in the table that halving h cuts RK4 error by ~16×.'
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LAB 10: TRUNCATION vs ROUND-OFF ERROR & STIFFNESS CONDITIONING    */}
      {/* ================================================================= */}
      {activeTab === 'numeric_error_lab' && (
        <div className="space-y-6">
          {/* PART A: Truncation vs Round-off V-Curve */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#173B59] dark:text-white">
                  {t('بخش الف: نمودار لگاریتمی تقابل خطای برش و خطای گردکردن (منحنی V)', 'Part A: Log-Log Truncation vs. Round-off Tradeoff (V-Curve)')}
                </span>
                <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-0.5 bg-amber-600 inline-block" />
                    {t('پیشرو O(h)', 'Forward O(h)')}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-0.5 bg-teal-600 inline-block" />
                    {t('مرکزی O(h²)', 'Central O(h²)')}
                  </span>
                </div>
              </div>

              <svg
                viewBox={`0 0 ${vCurveChart.W} ${vCurveChart.H}`}
                className="w-full h-auto select-none"
                role="img"
                aria-label="Log-log truncation versus round-off error curve"
              >
                {/* Horizontal log10 error ticks */}
                {[-12, -9, -6, -3, 0].map((exp) => {
                  const y = vCurveChart.sy(Math.pow(10, exp));
                  return (
                    <g key={exp}>
                      <line
                        x1={vCurveChart.padL}
                        y1={y}
                        x2={vCurveChart.W - vCurveChart.padR}
                        y2={y}
                        stroke="#94A3B8"
                        strokeOpacity="0.25"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={vCurveChart.padL - 6}
                        y={y + 3}
                        textAnchor="end"
                        className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono"
                      >
                        10^{exp}
                      </text>
                    </g>
                  );
                })}

                {/* Axes */}
                <line
                  x1={vCurveChart.padL}
                  y1={vCurveChart.H - vCurveChart.padB}
                  x2={vCurveChart.W - vCurveChart.padR}
                  y2={vCurveChart.H - vCurveChart.padB}
                  stroke="#64748B"
                  strokeWidth="1.2"
                />
                <line
                  x1={vCurveChart.padL}
                  y1={vCurveChart.padT}
                  x2={vCurveChart.padL}
                  y2={vCurveChart.H - vCurveChart.padB}
                  stroke="#64748B"
                  strokeWidth="1.2"
                />

                {/* Round-off asymptote guide */}
                <path
                  d={vCurveChart.roundoffGuidePath}
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                  opacity="0.7"
                />

                {/* Optimal h* vertical reference */}
                <line
                  x1={vCurveChart.optCentralX}
                  y1={vCurveChart.padT}
                  x2={vCurveChart.optCentralX}
                  y2={vCurveChart.H - vCurveChart.padB}
                  stroke="#0D9488"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />

                {/* Forward & Central Error Curves */}
                <path d={vCurveChart.fwdPath} fill="none" stroke="#007AFF" strokeWidth="2" />
                <path d={vCurveChart.cenPath} fill="none" stroke="#0D9488" strokeWidth="2.4" />

                {/* Selected h cursor */}
                <line
                  x1={vCurveChart.selectedX}
                  y1={vCurveChart.padT}
                  x2={vCurveChart.selectedX}
                  y2={vCurveChart.H - vCurveChart.padB}
                  stroke="#173B59"
                  strokeWidth="1.5"
                />
                <circle cx={vCurveChart.selectedX} cy={vCurveChart.selectedForwardY} r="4" fill="#007AFF" />
                <circle cx={vCurveChart.selectedX} cy={vCurveChart.selectedCentralY} r="4.5" fill="#0D9488" />

                {/* X ticks */}
                {[-14, -11, -8, -5, -2].map((lh) => (
                  <text
                    key={lh}
                    x={vCurveChart.sx(lh)}
                    y={vCurveChart.H - 14}
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono"
                  >
                    10^{lh}
                  </text>
                ))}
                <text
                  x={(vCurveChart.padL + vCurveChart.W - vCurveChart.padR) / 2}
                  y={vCurveChart.H - 2}
                  textAnchor="middle"
                  className="fill-slate-600 dark:fill-slate-300 text-[10px]"
                >
                  {t('اندازه گام مشتق‌گیری h (مقیاس لگاریتمی)', 'Differentiation Step h (Log Scale)')}
                </text>
              </svg>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3.5">
              <h3 className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white">
                {t('تنظیمات گام مشتق‌گیری و دقت اعشاری', 'Step Size & Floating-Point Precision Controls')}
              </h3>

              <label className="block space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {t('توان لگاریتمی گام log₁₀(h)', 'Step Exponent log₁₀(h)')}
                  </span>
                  <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                    h = 10^({log10H.toFixed(1)})
                  </span>
                </div>
                <input
                  type="range"
                  min={-14}
                  max={-1}
                  step={0.5}
                  value={log10H}
                  onChange={(e) => setLog10H(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {t('ارقام معنی‌دار شبیه‌سازی‌شده', 'Simulated Significant Digits')}
                  </span>
                  <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                    {sigDigits >= 16 ? t('۱۶ رقم (Double)', '16 digits (Double)') : `${sigDigits} ${t('رقم', 'digits')}`}
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={16}
                  step={1}
                  value={sigDigits}
                  onChange={(e) => setSigDigits(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </label>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-500">{t('خطای تفاضل پیشرو', 'Forward Error')}</div>
                  <div className="font-mono-tabular font-bold text-amber-700 dark:text-amber-300">
                    {fmtSci(fdAnalysis.selectedForwardErr)}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-500">{t('خطای تفاضل مرکزی', 'Central Error')}</div>
                  <div className="font-mono-tabular font-bold text-teal-700 dark:text-teal-300">
                    {fmtSci(fdAnalysis.selectedCentralErr)}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-500">{t('گام بهینه مرکزی h*', 'Optimal Central h*')}</div>
                  <div className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                    {fmtSci(fdAnalysis.optimalHCentral)}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-500">{t('ناحیه غالب خطا', 'Dominant Regime')}</div>
                  <div className="font-bold text-slate-800 dark:text-slate-100">
                    {fdAnalysis.dominantRegime === 'truncation'
                      ? t('خطای برش (h بزرگ)', 'Truncation (large h)')
                      : fdAnalysis.dominantRegime === 'roundoff'
                        ? t('حذف فاجعه‌بار / گردکردن', 'Round-off Cancellation')
                        : t('ناحیه بهینه (تعادل)', 'Optimal Tradeoff Zone')}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* PART B: Structural Stiffness Matrix Ill-Conditioning (k1/k2) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#173B59] dark:text-white">
                <Cpu className="w-4 h-4 text-[#007AFF]" />
                <span>
                  {t(
                    'بخش ب: بدشرطی ماتریس سختی سازه (دو فنر متوالی با نسبت سختی k₁/k₂)',
                    'Part B: Structural Stiffness Matrix Ill-Conditioning (2-Spring Ratio k₁/k₂)'
                  )}
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded border ${
                  condAnalysis.severity === 'ill_conditioned'
                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border-rose-200 dark:border-rose-800'
                    : condAnalysis.severity === 'moderate'
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-800'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
                }`}
              >
                {condAnalysis.severity === 'ill_conditioned'
                  ? t('بدشرط شدید (هشدار نرم‌افزار)', 'Severely Ill-Conditioned')
                  : condAnalysis.severity === 'moderate'
                    ? t('حساسیت متوسط', 'Moderately Conditioned')
                    : t('خوش‌شرط (پایدار)', 'Well-Conditioned')}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {t('نسبت سختی k₁/k₂ (عضو صلب به عضو نرم)', 'Stiffness Ratio k₁/k₂ (Rigid vs. Soft)')}
                  </span>
                  <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                    10^{log10Ratio} ({condAnalysis.ratio.toLocaleString()}×)
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={6}
                  step={0.5}
                  value={log10Ratio}
                  onChange={(e) => setLog10Ratio(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {t('اختلال کوچک بار ورودی δF/F (%)', 'Tiny Load Perturbation δF/F (%)')}
                  </span>
                  <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                    {perturbPct.toFixed(3)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.001}
                  max={0.1}
                  step={0.001}
                  value={perturbPct}
                  onChange={(e) => setPerturbPct(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-3">
                <div className="text-[11px] text-slate-500">{t('عدد شرطی κ₂(K)', 'Condition Number κ₂(K)')}</div>
                <div className="text-sm font-bold font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">
                  {fmtSci(condAnalysis.conditionNumber)}
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-3">
                <div className="text-[11px] text-slate-500">{t('ارقام دقت ازدست‌رفته', 'Digits of Accuracy Lost')}</div>
                <div className="text-sm font-bold font-mono-tabular text-rose-700 dark:text-rose-300">
                  ≈ {condAnalysis.digitsLost.toFixed(1)} {t('رقم', 'digits')}
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-3">
                <div className="text-[11px] text-slate-500">{t('خطای نسبی جابه‌جایی ||δu||/||u||', 'Relative Disp. Error')}</div>
                <div className="text-sm font-bold font-mono-tabular text-amber-700 dark:text-amber-300">
                  {(condAnalysis.relDispError * 100).toFixed(2)}%
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-3">
                <div className="text-[11px] text-slate-500">{t('ضریب بزرگنمایی خطا', 'Error Amplification')}</div>
                <div className="text-sm font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {condAnalysis.amplificationFactor.toFixed(1)}×
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expandable Step-by-Step Mathematical Basis */}
      <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
        <button
 type="button"
 onClick={() => setShowSteps((s) => !s)}
 className="inline-flex items-center gap-1.5 text-xs font-bold text-[#173B59] dark:text-[#64B5FF] cursor-pointer hover:underline"
 >
          {showSteps ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <span>
            {t(
              'مشاهده مبانی ریاضی و فرمول‌های محاسباتی آزمایشگاه',
              'Show Underlying Numerical Formulas & Error Bounds'
            )}
          </span>
        </button>

        {showSteps && (
          <div className="mt-3 rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-xs text-slate-700 dark:text-slate-300">
            {activeTab === 'ode_numeric_lab' ? (
              <>
                <p>
                  <RichMathText
                    text={t(
                      'در روش اویلر صریح خطای کل از مرتبه $O(h)$ است و برای $y\'=-ky$ شرط پایداری مطلق $|1 - kh| \\le 1$ (یعنی $h \\le 2/k$) می‌باشد. در مقابل، روش کلاسیک رانگ-کوتا مرتبه ۴ ($\\text{RK4}$) چهار شیب میانی را میانگین‌گیری وزنی می‌کند و خطای کل از مرتبه $O(h^4)$ دارد:',
                      'Explicit Euler has global error $O(h)$ with stability condition $|1 - kh| \\le 1$ ($h \\le 2/k$). Classical RK4 combines four stage slopes for $O(h^4)$ global accuracy:'
                    )}
                  />
                </p>
                <div dir="ltr" className="overflow-x-auto py-1 flex justify-center">
                  <TextbookMath
                    expr="y_{n+1} = y_n + \frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4), \qquad |1 - k h| \le 1"
                    displayMode
                    size="sm"
                  />
                </div>
              </>
            ) : (
              <>
                <p>
                  <RichMathText
                    text={t(
                      'کل خطای تفاضل مرکزی برابر مجموع خطای برش تیلور ($\\propto h^2$) و خطای گردکردن/حذف فاجعه‌بار ($\\propto \\varepsilon_{\\text{mach}}/h$) است؛ در نقطه تعادل $h^*_{\\text{central}} \\sim \\varepsilon_{\\text{mach}}^{1/3}$ کمترین خطا رخ می‌دهد. برای دستگاه خطی $Ku=F$ نیز کران بزرگنمایی خطا توسط عدد شرطی تعیین می‌شود:',
                      'Total central-difference error sums Taylor truncation ($\\propto h^2$) and round-off cancellation ($\\propto \\varepsilon_{\\text{mach}}/h$), minimizing at $h^* \\sim \\varepsilon_{\\text{mach}}^{1/3}$. For $Ku=F$, error amplification is bounded by $\\kappa(K)$:'
                    )}
                  />
                </p>
                <div dir="ltr" className="overflow-x-auto py-1 flex justify-center">
                  <TextbookMath
                    expr="E_{\text{tot}}(h) \approx \frac{|f'''|}{6}h^2 + \frac{2\varepsilon_{\text{mach}}|f|}{h}, \qquad \frac{\|\delta \mathbf{u}\|}{\|\mathbf{u}\|} \le \kappa(\mathbf{K})\,\frac{\|\delta \mathbf{F}\|}{\|\mathbf{F}\|}"
                    displayMode
                    size="sm"
                  />
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
