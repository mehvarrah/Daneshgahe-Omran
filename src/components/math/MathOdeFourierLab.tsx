import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AudioWaveform,
  ChevronDown,
  ChevronUp,
  Compass,
  FlaskConical,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import {
  FOURIER_WAVE_PRESETS,
  ODE_SLOPE_PRESETS,
  analyzeMassSpringDamper,
  computeFourierSynthesis,
  computeSlopeFieldAndSolution,
  evalMassSpringDamperAt,
  type FourierWaveId,
  type OdePresetId,
} from '../../lib/math/math_ode_fourier_engine';

export type MathOdeFourierLabTab = 'ode_slope_lab' | 'vibration_ode_lab' | 'fourier_lab';

interface MathOdeFourierLabProps {
  langMode: LangMode;
  defaultTab?: MathOdeFourierLabTab;
}

export const MathOdeFourierLab: React.FC<MathOdeFourierLabProps> = ({
  langMode,
  defaultTab = 'ode_slope_lab',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] = useState<MathOdeFourierLabTab>(defaultTab);
  const [showSteps, setShowSteps] = useState<boolean>(false);

  // ---------------- LAB 6 STATE: 1st-Order ODE & Slope Field ----------------
  const [odePresetId, setOdePresetId] = useState<OdePresetId>('bod_decay');
  const currentOdePreset = useMemo(
    () => ODE_SLOPE_PRESETS.find((p) => p.id === odePresetId) || ODE_SLOPE_PRESETS[0],
    [odePresetId]
  );
  const [odeY0, setOdeY0] = useState<number>(ODE_SLOPE_PRESETS[0].y0Default);
  const [odeP1, setOdeP1] = useState<number>(ODE_SLOPE_PRESETS[0].param1Default);
  const [odeP2, setOdeP2] = useState<number>(ODE_SLOPE_PRESETS[0].param2Default);

  const handleSelectOdePreset = (id: OdePresetId) => {
    const meta = ODE_SLOPE_PRESETS.find((p) => p.id === id) || ODE_SLOPE_PRESETS[0];
    setOdePresetId(id);
    setOdeY0(meta.y0Default);
    setOdeP1(meta.param1Default);
    setOdeP2(meta.param2Default);
  };

  const odeResult = useMemo(
    () => computeSlopeFieldAndSolution(odePresetId, odeY0, odeP1, odeP2),
    [odePresetId, odeY0, odeP1, odeP2]
  );

  // ---------------- LAB 7 STATE: Mass-Spring-Damper ODE ----------------
  const [massM, setMassM] = useState<number>(10); // tonnes
  const [stiffK, setStiffK] = useState<number>(400); // kN/m -> wn = sqrt(40) = 6.32 rad/s
  const [zeta, setZeta] = useState<number>(0.12);
  const [u0, setU0] = useState<number>(1.0);
  const [v0, setV0] = useState<number>(0.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [animTime, setAnimTime] = useState<number>(0);

  const vibResult = useMemo(
    () => analyzeMassSpringDamper(massM, stiffK, zeta, u0, v0, 6),
    [massM, stiffK, zeta, u0, v0]
  );

  useEffect(() => {
    if (!isPlaying || activeTab !== 'vibration_ode_lab') return undefined;
    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      setAnimTime((prev) => (prev + dt > 6 ? 0 : prev + dt));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, activeTab]);

  const liveOsc = useMemo(
    () => evalMassSpringDamperAt(massM, stiffK, zeta, u0, v0, animTime),
    [massM, stiffK, zeta, u0, v0, animTime]
  );

  // ---------------- LAB 8 STATE: Fourier Series & Spectrum ----------------
  const [waveId, setWaveId] = useState<FourierWaveId>('square_pulse');
  const [numHarmonics, setNumHarmonics] = useState<number>(7);
  const [waveAmp, setWaveAmp] = useState<number>(1.0);
  const [omega0, setOmega0] = useState<number>(2.0);

  const fourierResult = useMemo(
    () => computeFourierSynthesis(waveId, numHarmonics, waveAmp, omega0),
    [waveId, numHarmonics, waveAmp, omega0]
  );

  // ---------------- SVG HELPERS ----------------
  const regimeBadge = (r: typeof vibResult.regime) => {
    switch (r) {
      case 'undamped':
        return {
          fa: 'نامیرا (نوسان پایدار بدون افت)',
          en: 'Undamped (Purely Imaginary Roots)',
          cls: 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200',
        };
      case 'underdamped':
        return {
          fa: 'میرایی زیربحرانی (ریشه‌های مختلط مزدوج — سازه‌های عمرانی)',
          en: 'Underdamped (Complex Conjugate Roots — Civil Structures)',
          cls: 'bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200',
        };
      case 'critically_damped':
        return {
          fa: 'میرایی بحرانی (ریشه حقیقی مضاعف — سریع‌ترین بازگشت بدون نوسان)',
          en: 'Critically Damped (Repeated Real Root)',
          cls: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200',
        };
      case 'overdamped':
        return {
          fa: 'میرایی فوق‌بحرانی (دو ریشه حقیقی منفی متمایز — بازگشت کند)',
          en: 'Overdamped (Two Distinct Negative Real Roots)',
          cls: 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200',
        };
    }
  };

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="rounded-2xl border border-[#173B59]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-5 sm:p-6 space-y-5 shadow-xs"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
            <FlaskConical className="w-4 h-4 text-[#007AFF]" />
            <span>
              {t(
                'استودیوی تعاملی معادلات دیفرانسیل، ارتعاشات و تحلیل فوریه (آزمایشگاه‌های ۶ تا ۸)',
                'Interactive ODE, Vibration & Fourier Studio (Labs 6–8)'
              )}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t(
              'تمامی مقادیر پیش‌فرض و سناریوهای عددی این آزمایشگاه «داده آموزشی فرضی» برای درک مفهومی رفتار دینامیکی، میدان شیب و طیف فرکانسی هستند.',
              'All presets and numeric parameters are hypothetical educational data for exploring ODE dynamics, damping roots, and Fourier spectra.'
            )}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'ode_slope_lab', fa: 'آزمایشگاه ۶: میدان شیب ODE', en: 'Lab 6: ODE Slope Field', icon: Compass },
              { id: 'vibration_ode_lab', fa: 'آزمایشگاه ۷: جرم-فنر-میراگر', en: 'Lab 7: Vibration ODE', icon: Activity },
              { id: 'fourier_lab', fa: 'آزمایشگاه ۸: سری و طیف فوریه', en: 'Lab 8: Fourier & Spectrum', icon: AudioWaveform },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
 active
 ? 'bg-[#173B59] text-white'
 : 'text-slate-600 dark:text-slate-300 hover:text-[#173B59] dark:hover:text-white'
 }`}
 >
                <Icon className="w-3.5 h-3.5" />
                <span>{uiLang === 'fa' ? tab.fa : tab.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* LAB 6: 1ST-ORDER ODE SLOPE FIELDS & INITIAL CONDITIONS            */}
      {/* ================================================================= */}
      {activeTab === 'ode_slope_lab' && (
        <div className="space-y-4">
          {/* Preset Picker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {ODE_SLOPE_PRESETS.map((p) => (
              <button
 key={p.id}
 type="button"
 onClick={() => handleSelectOdePreset(p.id)}
 className={`text-start p-3 rounded-xl border text-xs transition-colors cursor-pointer ${
 odePresetId === p.id
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#007AFF]/65'
 }`}
 >
                <div className="font-bold leading-snug">
                  {uiLang === 'fa' ? p.titleFa : p.titleEn}
                </div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Controls & Metrics */}
            <div className="lg:col-span-5 space-y-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-4">
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5 text-center overflow-x-auto">
                <TextbookMath expr={currentOdePreset.odeLatex} displayMode size="sm" />
              </div>

              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{t(`مقدار اولیه y(0) (${currentOdePreset.unitY})`, `Initial value y(0) (${currentOdePreset.unitY})`)}</span>
                    <span className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{odeY0.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={currentOdePreset.y0Min}
                    max={currentOdePreset.y0Max}
                    step={currentOdePreset.y0Step}
                    value={odeY0}
                    onChange={(e) => setOdeY0(Number(e.target.value))}
                    className="w-full accent-[#173B59]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{uiLang === 'fa' ? currentOdePreset.param1LabelFa : currentOdePreset.param1LabelEn}</span>
                    <span className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{odeP1.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={currentOdePreset.param1Min}
                    max={currentOdePreset.param1Max}
                    step={currentOdePreset.param1Step}
                    value={odeP1}
                    onChange={(e) => setOdeP1(Number(e.target.value))}
                    className="w-full accent-[#173B59]"
                  />
                </label>

                {currentOdePreset.param2LabelFa && (
                  <label className="block space-y-1">
                    <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                      <span>{uiLang === 'fa' ? currentOdePreset.param2LabelFa : currentOdePreset.param2LabelEn}</span>
                      <span className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{odeP2.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={currentOdePreset.param2Min ?? 1}
                      max={currentOdePreset.param2Max ?? 10}
                      step={currentOdePreset.param2Step ?? 0.5}
                      value={odeP2}
                      onChange={(e) => setOdeP2(Number(e.target.value))}
                      className="w-full accent-[#173B59]"
                    />
                  </label>
                )}
              </div>

              {/* Key Output Readouts */}
              <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-500">{t('تعادل ماندگار (Steady)', 'Steady State')}</div>
                  <div className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                    {odeResult.steadyState !== null ? `${odeResult.steadyState.toFixed(2)} ${currentOdePreset.unitY}` : '—'}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-500">
                    {odePresetId === 'torricelli_drain'
                      ? t('زمان تخلیه کامل', 'Empty Time')
                      : t('زمان مشخصه / نیمه‌عمر', 'Char. Time / t½')}
                  </div>
                  <div className="font-mono-tabular font-bold text-teal-700 dark:text-teal-300">
                    {odeResult.characteristicTime !== null ? `${odeResult.characteristicTime.toFixed(2)} ${currentOdePreset.unitT}` : '—'}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-500">{t(`مقدار در t=${(odeResult.tMax / 2).toFixed(1)}`, `Value at t=${(odeResult.tMax / 2).toFixed(1)}`)}</div>
                  <div className="font-mono-tabular font-bold text-slate-800 dark:text-slate-100">
                    {odeResult.yAtMid.toFixed(2)} {currentOdePreset.unitY}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-500">{t(`مقدار پایانی t=${odeResult.tMax}`, `Final at t=${odeResult.tMax}`)}</div>
                  <div className="font-mono-tabular font-bold text-slate-800 dark:text-slate-100">
                    {odeResult.yAtEnd.toFixed(2)} {currentOdePreset.unitY}
                  </div>
                </div>
              </div>

              <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                <RichMathText text={uiLang === 'fa' ? currentOdePreset.civilNoteFa : currentOdePreset.civilNoteEn} />
              </p>
            </div>

            {/* Slope Field + Exact Trajectory SVG */}
            <div className="lg:col-span-7 rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3">
              {(() => {
                const W = 540;
                const H = 310;
                const padL = 46;
                const padR = 18;
                const padT = 18;
                const padB = 34;
                const plotW = W - padL - padR;
                const plotH = H - padT - padB;
                const yMin = currentOdePreset.yMinPlot;
                const yMax = currentOdePreset.yMaxPlot;
                const toX = (tVal: number) => padL + (tVal / odeResult.tMax) * plotW;
                const toY = (yVal: number) =>
                  padT + plotH - ((Math.max(yMin, Math.min(yMax, yVal)) - yMin) / (yMax - yMin)) * plotH;

                const toPath = (pts: { t: number; y: number }[]) =>
                  pts
                    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.t).toFixed(1)} ${toY(pt.y).toFixed(1)}`)
                    .join(' ');

                return (
                  <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="ODE Slope Field">
                    {/* Grid */}
                    {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                      const gx = padL + frac * plotW;
                      const gy = padT + (1 - frac) * plotH;
                      return (
                        <g key={frac}>
                          <line x1={gx} y1={padT} x2={gx} y2={padT + plotH} stroke="#CBD5E1" strokeOpacity="0.35" strokeDasharray="3 3" />
                          <line x1={padL} y1={gy} x2={padL + plotW} y2={gy} stroke="#CBD5E1" strokeOpacity="0.35" strokeDasharray="3 3" />
                          <text x={gx} y={H - 12} textAnchor="middle" fontSize="10" fill="#64748B">
                            {(frac * odeResult.tMax).toFixed(1)}
                          </text>
                          <text x={padL - 7} y={gy + 3} textAnchor="end" fontSize="10" fill="#64748B">
                            {(yMin + frac * (yMax - yMin)).toFixed(0)}
                          </text>
                        </g>
                      );
                    })}

                    {/* Axes */}
                    <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748B" strokeWidth="1.5" />
                    <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#64748B" strokeWidth="1.5" />

                    {/* Equilibrium dashed line */}
                    {odeResult.steadyState !== null && odeResult.steadyState >= yMin && odeResult.steadyState <= yMax && (
                      <line
                        x1={padL}
                        y1={toY(odeResult.steadyState)}
                        x2={padL + plotW}
                        y2={toY(odeResult.steadyState)}
                        stroke="#007AFF"
                        strokeWidth="1.5"
                        strokeDasharray="6 4"
                      />
                    )}

                    {/* Slope field vectors */}
                    {odeResult.slopeField.map((seg, idx) => {
                      const cx = toX(seg.t);
                      const cy = toY(seg.y);
                      // Convert dy/dt into pixel slope
                      const sx = plotW / odeResult.tMax;
                      const sy = plotH / (yMax - yMin);
                      const pxSlope = (seg.slope * sy) / sx;
                      const angle = Math.atan(pxSlope);
                      const halfLen = 8;
                      const dx = halfLen * Math.cos(angle);
                      const dy = -halfLen * Math.sin(angle);
                      return (
                        <line
                          key={idx}
                          x1={cx - dx}
                          y1={cy - dy}
                          x2={cx + dx}
                          y2={cy + dy}
                          stroke="#94A3B8"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                          strokeOpacity="0.7"
                        />
                      );
                    })}

                    {/* Alternative IVP comparison curves */}
                    <path d={toPath(odeResult.altCurveLow)} fill="none" stroke="#0EA5E9" strokeWidth="1.5" strokeDasharray="4 4" strokeOpacity="0.65" />
                    <path d={toPath(odeResult.altCurveHigh)} fill="none" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4 4" strokeOpacity="0.65" />

                    {/* Main exact trajectory */}
                    <path d={toPath(odeResult.mainCurve)} fill="none" stroke="#173B59" strokeWidth="3" className="dark:stroke-[#64B5FF]" />
                    <circle cx={toX(0)} cy={toY(odeY0)} r="5" fill="#007AFF" stroke="#173B59" strokeWidth="1.5" />

                    {/* Axis Titles */}
                    <text x={padL + plotW / 2} y={H - 1} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">
                      t ({currentOdePreset.unitT})
                    </text>
                    <text x={14} y={padT + plotH / 2} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569" transform={`rotate(-90 14 ${padT + plotH / 2})`}>
                      y ({currentOdePreset.unitY})
                    </text>
                  </svg>
                );
              })()}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 px-2 pt-1">
                <span>{t('منحنی پررنگ: جواب دقیق برای y(0) انتخابی · خط‌چین‌ها: شرایط اولیه جایگزین', 'Bold curve: exact IVP for selected y(0) · Dashed: alternate initial conditions')}</span>
                <span className="font-mono-tabular text-[#007AFF] font-semibold">
                  {t('خط‌چین طلایی: تراز تعادل', 'Gold dashed: equilibrium')}
                </span>
              </div>
            </div>
          </div>

          {/* Step-by-step Analytical Solution Toggle */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2">
            <button
 type="button"
 onClick={() => setShowSteps((s) => !s)}
 className="w-full flex items-center justify-between text-xs font-bold text-[#173B59] dark:text-[#64B5FF] cursor-pointer"
 >
              <span>{t('نمایش جواب تحلیلی بسته و سؤالات هدایتگر آزمایشگاه ۶', 'Show Closed-Form Analytical Solution & Guiding Questions (Lab 6)')}</span>
              {showSteps ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showSteps && (
              <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div className="rounded-lg bg-white dark:bg-[#122333] p-3 text-center overflow-x-auto">
                  <TextbookMath expr={currentOdePreset.solutionLatex} displayMode size="sm" />
                </div>
                <div className="space-y-1.5 text-slate-700 dark:text-slate-300">
                  <div className="font-bold flex items-center gap-1.5 text-[#173B59] dark:text-[#64B5FF]">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{t('سؤالات هدایتگر:', 'Guiding Questions:')}</span>
                  </div>
                  <p>
                    {t(
                      '۱. در سناریوی «مخزن با ورودی ثابت»، اگر y(0) را بالاتر از q/k بگذارید یا پایین‌تر، جهت شیب‌ها چه تغییری می‌کند؟ چرا همه منحنی‌ها به یک خط افقی می‌رسند؟',
                      '1. In Tank Inflow, compare y(0) above vs. below q/k. Why do all trajectories converge asymptotically to the same horizontal line?'
                    )}
                  </p>
                  <p>
                    {t(
                      '۲. چرا در مدل BOD (خطی) غلظت هرگز در زمان محدود صفر نمی‌شود، اما در قانون توریچلی (غیرخطی √h) مخزن در زمان دقیق 2√h₀/c کاملاً تخلیه می‌شود؟',
                      '2. Why does linear BOD decay never reach zero in finite time, whereas nonlinear Torricelli drainage empties completely at t = 2√h₀/c?'
                    )}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LAB 7: MASS-SPRING-DAMPER 2ND-ORDER ODE & CHARACTERISTIC ROOTS    */}
      {/* ================================================================= */}
      {activeTab === 'vibration_ode_lab' && (
        <div className="space-y-4">
          {/* Regime Banner & Animation Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${regimeBadge(vibResult.regime).cls}`}>
                {uiLang === 'fa' ? regimeBadge(vibResult.regime).fa : regimeBadge(vibResult.regime).en}
              </span>
              <span className="text-xs font-mono-tabular text-slate-600 dark:text-slate-300">
                ωₙ = {vibResult.omegaN.toFixed(2)} rad/s · Tₙ = {vibResult.periodNSec.toFixed(2)} s · c/c_cr = {zeta.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
 type="button"
 onClick={() => setIsPlaying((p) => !p)}
 className="min-h-[32px] px-3 py-1 rounded-lg text-xs font-bold bg-[#173B59] hover:bg-[#1F4E75] text-white inline-flex items-center gap-1 cursor-pointer"
 >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? t('توقف', 'Pause') : t('شروع انیمیشن', 'Play')}</span>
              </button>
              <button
 type="button"
 onClick={() => {
 setIsPlaying(false);
 setAnimTime(0);
 }}
 className="min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer"
 >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('بازنشانی', 'Reset')}</span>
              </button>
            </div>
          </div>

          {/* Sliders + Quick Damping Presets */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 space-y-3 rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-4 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { z: 0, fa: 'نامیرا (ζ=0)', en: 'Undamped' },
                  { z: 0.05, fa: 'سازه ۵٪', en: 'Civil 5%' },
                  { z: 0.25, fa: 'میراگر ۲۵٪', en: 'Damped 25%' },
                  { z: 1.0, fa: 'بحرانی (ζ=1)', en: 'Critical' },
                  { z: 1.6, fa: 'فوق‌بحرانی', en: 'Overdamped' },
                ].map((pr) => (
                  <button
 key={pr.z}
 type="button"
 onClick={() => setZeta(pr.z)}
 className={`px-2 py-1 rounded-md border text-[11px] font-semibold cursor-pointer ${
 Math.abs(zeta - pr.z) < 0.015
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                    {uiLang === 'fa' ? pr.fa : pr.en}
                  </button>
                ))}
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{t('جرم m (تن — فرضی)', 'Mass m (tonnes)')}</span>
                  <span className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{massM}</span>
                </div>
                <input type="range" min={2} max={40} step={1} value={massM} onChange={(e) => setMassM(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{t('سختی k (kN/m — فرضی)', 'Stiffness k (kN/m)')}</span>
                  <span className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{stiffK}</span>
                </div>
                <input type="range" min={100} max={1600} step={50} value={stiffK} onChange={(e) => setStiffK(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{t('نسبت میرایی ζ', 'Damping ratio ζ')}</span>
                  <span className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{zeta.toFixed(2)}</span>
                </div>
                <input type="range" min={0} max={2.0} step={0.02} value={zeta} onChange={(e) => setZeta(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span>u(0)</span>
                    <span className="font-mono-tabular">{u0.toFixed(1)}</span>
                  </div>
                  <input type="range" min={-1.5} max={1.5} step={0.1} value={u0} onChange={(e) => setU0(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>
                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span>v(0)</span>
                    <span className="font-mono-tabular">{v0.toFixed(1)}</span>
                  </div>
                  <input type="range" min={-6} max={6} step={0.5} value={v0} onChange={(e) => setV0(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>
              </div>

              {/* Characteristic Roots Readout */}
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5 space-y-1">
                <div className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {t('ریشه‌های معادله مشخصه m r² + c r + k = 0:', 'Characteristic roots m r² + c r + k = 0:')}
                </div>
                <div className="font-mono-tabular text-[11.5px] text-slate-800 dark:text-slate-100">
                  r₁ = {vibResult.root1.re.toFixed(2)} {vibResult.root1.im >= 0 ? '+' : '-'} {Math.abs(vibResult.root1.im).toFixed(2)}i
                </div>
                <div className="font-mono-tabular text-[11.5px] text-slate-800 dark:text-slate-100">
                  r₂ = {vibResult.root2.re.toFixed(2)} {vibResult.root2.im >= 0 ? '+' : '-'} {Math.abs(vibResult.root2.im).toFixed(2)}i
                </div>
              </div>
            </div>

            {/* Time History + Animated Oscillator + Complex Root Plane */}
            <div className="lg:col-span-8 space-y-3">
              {/* Time-History Response SVG */}
              <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3">
                {(() => {
                  const W = 560;
                  const H = 200;
                  const padL = 42;
                  const padR = 16;
                  const padT = 16;
                  const padB = 26;
                  const plotW = W - padL - padR;
                  const plotH = H - padT - padB;
                  const yLim = Math.max(1.2, vibResult.maxAbsU * 1.15);
                  const toX = (tv: number) => padL + (tv / 6) * plotW;
                  const toY = (uv: number) => padT + plotH / 2 - (uv / yLim) * (plotH / 2);

                  const pathU = vibResult.curve
                    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.t).toFixed(1)} ${toY(p.u).toFixed(1)}`)
                    .join(' ');
                  const hasEnv = vibResult.curve[0]?.envPos !== null;
                  const pathEnvPos = hasEnv
                    ? vibResult.curve
                        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.t).toFixed(1)} ${toY(p.envPos || 0).toFixed(1)}`)
                        .join(' ')
                    : '';
                  const pathEnvNeg = hasEnv
                    ? vibResult.curve
                        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.t).toFixed(1)} ${toY(p.envNeg || 0).toFixed(1)}`)
                        .join(' ')
                    : '';

                  return (
                    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Mass-Spring-Damper Response">
                      <line x1={padL} y1={padT + plotH / 2} x2={padL + plotW} y2={padT + plotH / 2} stroke="#94A3B8" strokeWidth="1" />
                      <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748B" strokeWidth="1.3" />
                      {hasEnv && (
                        <>
                          <path d={pathEnvPos} fill="none" stroke="#007AFF" strokeWidth="1.2" strokeDasharray="5 4" />
                          <path d={pathEnvNeg} fill="none" stroke="#007AFF" strokeWidth="1.2" strokeDasharray="5 4" />
                        </>
                      )}
                      <path d={pathU} fill="none" stroke="#173B59" strokeWidth="2.6" className="dark:stroke-[#38BDF8]" />
                      {/* Live animation marker */}
                      <line x1={toX(animTime)} y1={padT} x2={toX(animTime)} y2={padT + plotH} stroke="#E11D48" strokeWidth="1.2" strokeDasharray="3 3" />
                      <circle cx={toX(animTime)} cy={toY(liveOsc.u)} r="5" fill="#E11D48" />
                      <text x={padL + plotW - 6} y={padT + 12} textAnchor="end" fontSize="10" fill="#64748B">
                        u(t) · t = {animTime.toFixed(2)} s · u = {liveOsc.u.toFixed(3)}
                      </text>
                      {[0, 1, 2, 3, 4, 5, 6].map((sec) => (
                        <text key={sec} x={toX(sec)} y={H - 8} textAnchor="middle" fontSize="9.5" fill="#64748B">
                          {sec}s
                        </text>
                      ))}
                    </svg>
                  );
                })()}
              </div>

              {/* Bottom Twin Panels: Live Oscillator + Complex s-Plane & DAF */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Animated Mass-Spring-Damper Schematic */}
                <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF] mb-1">
                    {t('نوسانگر جرم-فنر-میراگر زنده', 'Live Mass-Spring-Damper')}
                  </div>
                  {(() => {
                    const dispPx = Math.max(-55, Math.min(55, (liveOsc.u / Math.max(1, vibResult.maxAbsU)) * 52));
                    const massX = 140 + dispPx;
                    const springPoints = (() => {
                      const xStart = 32;
                      const xEnd = massX - 24;
                      const coils = 7;
                      const step = (xEnd - xStart) / coils;
                      let d = `M ${xStart} 36`;
                      for (let i = 0; i < coils; i++) {
                        const x1 = xStart + (i + 0.25) * step;
                        const x2 = xStart + (i + 0.75) * step;
                        d += ` L ${x1.toFixed(1)} 26 L ${x2.toFixed(1)} 46`;
                      }
                      d += ` L ${xEnd.toFixed(1)} 36`;
                      return d;
                    })();
                    return (
                      <svg viewBox="0 0 260 95" className="w-full h-auto" role="img" aria-label="Oscillator animation">
                        {/* Wall */}
                        <rect x="18" y="14" width="14" height="68" fill="#64748B" rx="2" />
                        {/* Spring */}
                        <path d={springPoints} fill="none" stroke="#173B59" strokeWidth="2.2" className="dark:stroke-[#64B5FF]" />
                        {/* Damper */}
                        <line x1="32" y1="68" x2="88" y2="68" stroke="#0EA5E9" strokeWidth="2.2" />
                        <rect x="88" y="60" width="24" height="16" fill="none" stroke="#0EA5E9" strokeWidth="2" />
                        <line x1={massX - 24} y1="68" x2={Math.max(92, massX - 58)} y2="68" stroke="#0EA5E9" strokeWidth="2.2" />
                        <line x1={Math.max(92, massX - 58)} y1="62" x2={Math.max(92, massX - 58)} y2="74" stroke="#0EA5E9" strokeWidth="2.5" />
                        {/* Equilibrium reference line */}
                        <line x1="140" y1="10" x2="140" y2="88" stroke="#007AFF" strokeWidth="1.2" strokeDasharray="3 3" />
                        {/* Mass Block */}
                        <rect x={massX - 24} y="22" width="48" height="54" rx="6" fill="#173B59" stroke="#007AFF" strokeWidth="2" />
                        <text x={massX} y="53" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
                          m={massM}
                        </text>
                      </svg>
                    );
                  })()}
                </div>

                {/* Resonance DAF Curve R_d(beta) */}
                <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF] mb-1">
                    {t('ضریب بزرگ‌نمایی تشدید R_d(ω/ωₙ)', 'Resonance DAF R_d(ω/ωₙ)')}
                  </div>
                  {(() => {
                    const W = 250;
                    const H = 95;
                    const pL = 28;
                    const pR = 10;
                    const pT = 10;
                    const pB = 18;
                    const pw = W - pL - pR;
                    const ph = H - pT - pB;
                    const maxDafPlot = Math.min(10, Math.max(3, vibResult.peakDaf * 1.1));
                    const dPath = vibResult.dafCurve
                      .map((pt, i) => {
                        const x = pL + (pt.beta / 2.6) * pw;
                        const y = pT + ph - (Math.min(maxDafPlot, pt.daf) / maxDafPlot) * ph;
                        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                      })
                      .join(' ');
                    const resX = pL + (1 / 2.6) * pw;
                    return (
                      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Resonance curve">
                        <line x1={pL} y1={pT} x2={pL} y2={pT + ph} stroke="#64748B" strokeWidth="1.2" />
                        <line x1={pL} y1={pT + ph} x2={pL + pw} y2={pT + ph} stroke="#64748B" strokeWidth="1.2" />
                        <line x1={resX} y1={pT} x2={resX} y2={pT + ph} stroke="#E11D48" strokeWidth="1" strokeDasharray="3 3" />
                        <path d={dPath} fill="none" stroke="#0EA5E9" strokeWidth="2.2" />
                        <text x={resX} y={H - 4} textAnchor="middle" fontSize="9" fill="#E11D48" fontWeight="700">
                          β=1
                        </text>
                        <text x={pL + pw - 2} y={pT + 10} textAnchor="end" fontSize="9" fill="#64748B">
                          Peak R_d ≈ {vibResult.peakDaf.toFixed(2)}
                        </text>
                      </svg>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LAB 8: FOURIER SERIES WAVE SYNTHESIS & FREQUENCY SPECTRUM         */}
      {/* ================================================================= */}
      {activeTab === 'fourier_lab' && (
        <div className="space-y-4">
          {/* Waveform Preset Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {FOURIER_WAVE_PRESETS.map((w) => (
              <button
 key={w.id}
 type="button"
 onClick={() => setWaveId(w.id)}
 className={`text-start p-3 rounded-xl border text-xs transition-colors cursor-pointer ${
 waveId === w.id
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#007AFF]/65'
 }`}
 >
                <div className="font-bold leading-snug">
                  {uiLang === 'fa' ? w.titleFa : w.titleEn}
                </div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Controls & Energy Metrics */}
            <div className="lg:col-span-4 space-y-3 rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-4 text-xs">
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5 text-center overflow-x-auto">
                <TextbookMath expr={fourierResult.meta.seriesLatex} displayMode size="sm" />
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{t('تعداد هارمونیک‌ها N', 'Number of Harmonics N')}</span>
                  <span className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{numHarmonics}</span>
                </div>
                <input type="range" min={1} max={25} step={1} value={numHarmonics} onChange={(e) => setNumHarmonics(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{t('دامنه بار A (داده فرضی)', 'Amplitude A (Hypothetical)')}</span>
                  <span className="font-mono-tabular">{waveAmp.toFixed(1)}</span>
                </div>
                <input type="range" min={0.5} max={2.5} step={0.1} value={waveAmp} onChange={(e) => setWaveAmp(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{t('فرکانس پایه ω₀ (rad/s)', 'Fundamental freq ω₀ (rad/s)')}</span>
                  <span className="font-mono-tabular">{omega0.toFixed(1)}</span>
                </div>
                <input type="range" min={0.5} max={5.0} step={0.5} value={omega0} onChange={(e) => setOmega0(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </label>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-500">{t('انرژی بازسازی‌شده (پارسوال)', 'Energy Captured (Parseval)')}</div>
                  <div className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-300">
                    {fourierResult.energyCapturePct.toFixed(2)}%
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-500">{t('فراجهش گیبس', 'Gibbs Overshoot')}</div>
                  <div className="font-mono-tabular font-bold text-amber-700 dark:text-amber-300">
                    {fourierResult.meta.hasGibbs ? `${fourierResult.gibbsOvershootPct.toFixed(1)}%` : t('۰٪ (پیوسته)', '0% (Smooth)')}
                  </div>
                </div>
              </div>

              <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                <RichMathText text={uiLang === 'fa' ? fourierResult.meta.civilNoteFa : fourierResult.meta.civilNoteEn} />
              </p>
            </div>

            {/* Waveform Overlay + Amplitude Spectrum Bar Chart */}
            <div className="lg:col-span-8 space-y-3">
              {/* Time-domain Wave Reconstruction */}
              <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3">
                <div className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF] mb-1">
                  {t(`بازسازی موج با مجموع جزئی S_${numHarmonics}(t) در برابر موج هدف`, `Waveform Synthesis S_${numHarmonics}(t) vs. Exact Target`)}
                </div>
                {(() => {
                  const W = 540;
                  const H = 190;
                  const pL = 36;
                  const pR = 14;
                  const pT = 14;
                  const pB = 22;
                  const pw = W - pL - pR;
                  const ph = H - pT - pB;
                  const yLim = waveAmp * 1.45;
                  const toX = (xVal: number) => pL + ((xVal + Math.PI) / (2 * Math.PI)) * pw;
                  const toY = (yVal: number) => pT + ph / 2 - (yVal / yLim) * (ph / 2);

                  const exactPath = fourierResult.samples
                    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${toX(s.x).toFixed(1)} ${toY(s.exact).toFixed(1)}`)
                    .join(' ');
                  const approxPath = fourierResult.samples
                    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${toX(s.x).toFixed(1)} ${toY(s.approx).toFixed(1)}`)
                    .join(' ');

                  return (
                    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Fourier wave synthesis">
                      <line x1={pL} y1={pT + ph / 2} x2={pL + pw} y2={pT + ph / 2} stroke="#94A3B8" strokeWidth="1" />
                      <line x1={toX(0)} y1={pT} x2={toX(0)} y2={pT + ph} stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
                      <path d={exactPath} fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 4" />
                      <path d={approxPath} fill="none" stroke="#173B59" strokeWidth="2.6" className="dark:stroke-[#64B5FF]" />
                      <text x={toX(-Math.PI)} y={H - 6} textAnchor="middle" fontSize="9.5" fill="#64748B">-π</text>
                      <text x={toX(0)} y={H - 6} textAnchor="middle" fontSize="9.5" fill="#64748B">0</text>
                      <text x={toX(Math.PI)} y={H - 6} textAnchor="middle" fontSize="9.5" fill="#64748B">+π</text>
                    </svg>
                  );
                })()}
              </div>

              {/* Frequency Domain Amplitude Spectrum c_n */}
              <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3">
                <div className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF] mb-1">
                  {t('طیف فرکانسی دامنه هارمونیک‌ها cₙ = √(aₙ² + bₙ²)', 'Frequency-Domain Amplitude Spectrum cₙ = √(aₙ² + bₙ²)')}
                </div>
                {(() => {
                  const W = 540;
                  const H = 125;
                  const pL = 36;
                  const pR = 14;
                  const pT = 12;
                  const pB = 22;
                  const pw = W - pL - pR;
                  const ph = H - pT - pB;
                  const shown = fourierResult.harmonics.slice(0, Math.min(18, fourierResult.harmonics.length));
                  const maxAmp = Math.max(0.1, fourierResult.a0Half, ...shown.map((h) => h.amplitude));
                  const totalBars = shown.length + 1; // include DC (n=0)
                  const barW = Math.max(8, Math.min(22, pw / (totalBars * 1.45)));
                  const stepX = pw / totalBars;

                  return (
                    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Fourier amplitude spectrum">
                      <line x1={pL} y1={pT + ph} x2={pL + pw} y2={pT + ph} stroke="#64748B" strokeWidth="1.2" />
                      {/* DC Bar n=0 */}
                      {(() => {
                        const bh = (fourierResult.a0Half / maxAmp) * ph;
                        const bx = pL + stepX * 0.5 - barW / 2;
                        return (
                          <g>
                            <rect x={bx} y={pT + ph - bh} width={barW} height={bh} rx="2" fill="#007AFF" />
                            <text x={bx + barW / 2} y={H - 7} textAnchor="middle" fontSize="9" fill="#64748B">0</text>
                          </g>
                        );
                      })()}
                      {/* Harmonic Bars n=1.. */}
                      {shown.map((h, idx) => {
                        const bh = (h.amplitude / maxAmp) * ph;
                        const bx = pL + (idx + 1.5) * stepX - barW / 2;
                        return (
                          <g key={h.n}>
                            <rect
                              x={bx}
                              y={pT + ph - bh}
                              width={barW}
                              height={bh}
                              rx="2"
                              fill={h.amplitude > 1e-4 ? '#0EA5E9' : '#CBD5E1'}
                            />
                            <text x={bx + barW / 2} y={H - 7} textAnchor="middle" fontSize="9" fill="#64748B">
                              {h.n}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
