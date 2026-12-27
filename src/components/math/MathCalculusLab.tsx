import React, { useEffect, useMemo, useState } from 'react';
import {
  Eye,
  EyeOff,
  FlaskConical,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { TextbookMath, RichMathText } from '../lesson/TextbookMath';
import {
  DERIVATIVE_PRESETS,
  INTEGRAL_PRESETS,
  MULTIVAR_PRESETS,
  computeDerivativeAnalysis,
  computeIntegralAnalysis,
  computeMultivarAnalysis,
  type DerivativePresetId,
  type IntegralMethodId,
  type IntegralPresetId,
  type MultivarPresetId,
} from '../../lib/math/math_calculus_engine';

export type MathCalculusLabTab = 'deriv_lab' | 'integral_lab' | 'multivar_lab';

interface MathCalculusLabProps {
  langMode: LangMode;
  defaultTab?: MathCalculusLabTab;
}

export const MathCalculusLab: React.FC<MathCalculusLabProps> = ({
  langMode,
  defaultTab = 'deriv_lab',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) =>
    langMode === 'fa' ? fa : langMode === 'en' ? en : `${fa} · ${en}`;

  const [tab, setTab] = useState<MathCalculusLabTab>(defaultTab);
  const [showSteps, setShowSteps] = useState<boolean>(true);
  const [playing, setPlaying] = useState<boolean>(false);

  // Lab 1: Derivative
  const [derivPreset, setDerivPreset] = useState<DerivativePresetId>('beam_moment');
  const [x0, setX0] = useState<number>(2.5);
  const [dx, setDx] = useState<number>(2.5);

  // Lab 2: Integral
  const [intPreset, setIntPreset] = useState<IntegralPresetId>('hydrostatic_dam');
  const [intMethod, setIntMethod] = useState<IntegralMethodId>('midpoint');
  const [intN, setIntN] = useState<number>(6);
  const [intB, setIntB] = useState<number>(6);

  // Lab 3: Multivariable
  const [mvPreset, setMvPreset] = useState<MultivarPresetId>('seepage_head');
  const [mvX, setMvX] = useState<number>(1.5);
  const [mvY, setMvY] = useState<number>(1.2);
  const [mvTheta, setMvTheta] = useState<number>(30);

  useEffect(() => {
    setTab(defaultTab);
    setPlaying(false);
  }, [defaultTab]);

  // Smooth deterministic animation loop for Play/Pause
  useEffect(() => {
    if (!playing) return undefined;
    const id = window.setInterval(() => {
      if (tab === 'deriv_lab') {
        setDx((prev) => (prev <= 0.08 ? 3.0 : Number((prev * 0.88).toFixed(3))));
      } else if (tab === 'integral_lab') {
        setIntN((prev) => (prev >= 32 ? 2 : prev + 2));
      } else {
        setMvTheta((prev) => (prev + 12) % 360);
      }
    }, 260);
    return () => window.clearInterval(id);
  }, [playing, tab]);

  const activeDerivPreset = useMemo(
    () => DERIVATIVE_PRESETS.find((p) => p.id === derivPreset) || DERIVATIVE_PRESETS[0],
    [derivPreset]
  );
  const derivRes = useMemo(
    () => computeDerivativeAnalysis(derivPreset, x0, dx),
    [derivPreset, x0, dx]
  );

  const activeIntPreset = useMemo(
    () => INTEGRAL_PRESETS.find((p) => p.id === intPreset) || INTEGRAL_PRESETS[0],
    [intPreset]
  );
  const intRes = useMemo(
    () => computeIntegralAnalysis(intPreset, intMethod, activeIntPreset.defaultBounds[0], intB, intN),
    [intPreset, intMethod, activeIntPreset.defaultBounds, intB, intN]
  );

  const activeMvPreset = useMemo(
    () => MULTIVAR_PRESETS.find((p) => p.id === mvPreset) || MULTIVAR_PRESETS[0],
    [mvPreset]
  );
  const mvRes = useMemo(
    () => computeMultivarAnalysis(mvPreset, mvX, mvY, mvTheta),
    [mvPreset, mvX, mvY, mvTheta]
  );

  const handleReset = () => {
    setPlaying(false);
    if (tab === 'deriv_lab') {
      setX0(activeDerivPreset.defaultX0);
      setDx(2.5);
    } else if (tab === 'integral_lab') {
      setIntN(6);
      setIntB(activeIntPreset.defaultBounds[1]);
      setIntMethod('midpoint');
    } else {
      setMvX(1.5);
      setMvY(1.2);
      setMvTheta(30);
    }
  };

  // SVG scaling helpers for Lab 1
  const derivSvg = useMemo(() => {
    const W = 540;
    const H = 250;
    const padL = 52;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const [xMin, xMax] = activeDerivPreset.domain;
    const ys = derivRes.curvePoints.map((p) => p.y);
    const rawYMin = Math.min(...ys, 0);
    const rawYMax = Math.max(...ys, 1);
    const spanY = Math.max(1e-3, rawYMax - rawYMin);
    const yMin = rawYMin - spanY * 0.1;
    const yMax = rawYMax + spanY * 0.12;

    const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
    const sy = (y: number) => H - padB - ((y - yMin) / (yMax - yMin)) * (H - padT - padB);

    const pathD = derivRes.curvePoints
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`)
      .join(' ');

    const txA = Math.max(xMin, derivRes.x0 - (xMax - xMin) * 0.25);
    const txB = Math.min(xMax, derivRes.x0 + (xMax - xMin) * 0.25);
    const tyA = derivRes.y0 + derivRes.exactSlope * (txA - derivRes.x0);
    const tyB = derivRes.y0 + derivRes.exactSlope * (txB - derivRes.x0);

    return { W, H, padL, padR, padT, padB, xMin, xMax, yMin, yMax, sx, sy, pathD, txA, txB, tyA, tyB };
  }, [activeDerivPreset.domain, derivRes]);

  // SVG scaling helpers for Lab 2
  const intSvg = useMemo(() => {
    const W = 540;
    const H = 250;
    const padL = 52;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const [xMin, xMax] = activeIntPreset.domain;
    const ys = intRes.curvePoints.map((p) => p.y);
    const yMin = Math.min(0, ...ys);
    const yMax = Math.max(1, ...ys) * 1.12;
    const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
    const sy = (y: number) => H - padB - ((y - yMin) / (yMax - yMin)) * (H - padT - padB);
    const pathD = intRes.curvePoints
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`)
      .join(' ');
    return { W, H, padL, padR, padT, padB, xMin, xMax, yMin, yMax, sx, sy, pathD };
  }, [activeIntPreset.domain, intRes]);

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="rounded-2xl border border-[#173B59]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 sm:p-6 space-y-5 shadow-xs"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
            <FlaskConical className="w-4 h-4 text-[#007AFF]" />
            <span>
              {t('آزمایشگاه مجازی تعاملی حسابان و ریاضیات مهندسی عمران', 'Interactive Calculus & Civil Math Virtual Lab')}
            </span>
          </div>
          <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
            {t(
              'محاسبات زنده در مرورگر با داده‌های آموزشی فرضی · تغییر اسلایدرها اثر ریاضی و فیزیکی را بلافاصله نشان می‌دهد.',
              'Live in-browser computations using hypothetical educational data — adjust sliders to inspect math and civil effects.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
 type="button"
 onClick={() => setPlaying((p) => !p)}
 className="min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-bold bg-[#173B59] hover:bg-[#1F4E75] text-white inline-flex items-center gap-1.5 cursor-pointer"
 >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing ? t('توقف', 'Pause') : t('انیمیشن', 'Animate')}</span>
          </button>
          <button
 type="button"
 onClick={handleReset}
 className="min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
 >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('بازنشانی', 'Reset')}</span>
          </button>
          <button
 type="button"
 onClick={() => setShowSteps((s) => !s)}
 className="min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
 >
            {showSteps ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showSteps ? t('پنهان مراحل', 'Hide Steps') : t('نمایش مراحل', 'Show Steps')}</span>
          </button>
        </div>
      </div>

      {/* Lab Selector Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
        {(
          [
            { id: 'deriv_lab', fa: 'آزمایشگاه ۱ · مشتق و مماس', en: 'Lab 1 · Derivative & Tangent' },
            { id: 'integral_lab', fa: 'آزمایشگاه ۲ · انتگرال و جمع ریمان', en: 'Lab 2 · Integral & Riemann' },
            { id: 'multivar_lab', fa: 'آزمایشگاه ۳ · گرادیان و خطوط تراز', en: 'Lab 3 · Gradient & Contours' },
          ] as const
        ).map((item) => (
          <button
 key={item.id}
 type="button"
 onClick={() => {
 setTab(item.id);
 setPlaying(false);
 }}
 className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
 tab === item.id
 ? 'bg-[#173B59] text-white shadow-xs'
 : 'text-slate-600 dark:text-slate-300 hover:text-[#173B59] dark:hover:text-white'
 }`}
 >
            {uiLang === 'fa' ? item.fa : item.en}
          </button>
        ))}
      </div>

      {/* ================================================================= */}
      {/* LAB 1: DERIVATIVE                                                 */}
      {/* ================================================================= */}
      {tab === 'deriv_lab' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                {t('انتخاب تابع کاربردی عمران:', 'Select Civil Function:')}
              </label>
              <select
                value={derivPreset}
                onChange={(e) => {
                  const next = e.target.value as DerivativePresetId;
                  setDerivPreset(next);
                  const found = DERIVATIVE_PRESETS.find((p) => p.id === next);
                  if (found) setX0(found.defaultX0);
                }}
                className="w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-[#0B1722] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              >
                {DERIVATIVE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {uiLang === 'fa' ? p.titleFa : p.titleEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-center">
              <TextbookMath expr={activeDerivPreset.latex} displayMode size="sm" />
              <TextbookMath expr={activeDerivPreset.derivLatex} displayMode={false} size="xs" />
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <span>{t('نقطه بررسی x₀', 'Point x₀')}</span>
                  <span className="font-mono-tabular" dir="ltr">
                    {x0.toFixed(2)} {activeDerivPreset.xUnit}
                  </span>
                </div>
                <input
                  type="range"
                  min={activeDerivPreset.domain[0]}
                  max={activeDerivPreset.domain[1]}
                  step={0.1}
                  value={x0}
                  onChange={(e) => setX0(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <span>{t('فاصله خط قاطع Δx', 'Secant Step Δx')}</span>
                  <span className="font-mono-tabular" dir="ltr">
                    {dx.toFixed(3)} {activeDerivPreset.xUnit}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.02}
                  max={3.5}
                  step={0.02}
                  value={dx}
                  onChange={(e) => setDx(Number(e.target.value))}
                  className="w-full accent-[#007AFF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-teal-50 dark:bg-teal-950/35 border border-teal-200 dark:border-teal-800 p-2.5">
                <div className="text-[10.5px] text-teal-800 dark:text-teal-300 font-semibold">
                  {t('شیب مماس دقیق', 'Exact Slope')}
                </div>
                <div className="text-sm font-extrabold font-mono-tabular text-teal-900 dark:text-white" dir="ltr">
                  {derivRes.exactSlope.toFixed(2)}
                </div>
                <div className="text-[10px] text-teal-700 dark:text-teal-400">{activeDerivPreset.slopeUnit}</div>
              </div>
              <div className="rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800 p-2.5">
                <div className="text-[10.5px] text-amber-800 dark:text-amber-300 font-semibold">
                  {t('شیب قاطع', 'Secant Slope')}
                </div>
                <div className="text-sm font-extrabold font-mono-tabular text-amber-900 dark:text-white" dir="ltr">
                  {derivRes.secantSlope.toFixed(2)}
                </div>
                <div className="text-[10px] text-amber-700 dark:text-amber-400">{activeDerivPreset.slopeUnit}</div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-2.5">
                <div className="text-[10.5px] text-slate-600 dark:text-slate-300 font-semibold">
                  {t('خطای تقریب', 'Abs Error')}
                </div>
                <div className="text-sm font-extrabold font-mono-tabular text-slate-900 dark:text-white" dir="ltr">
                  {derivRes.absError.toFixed(3)}
                </div>
                <div className="text-[10px] text-slate-500">{activeDerivPreset.slopeUnit}</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3">
              <svg viewBox={`0 0 ${derivSvg.W} ${derivSvg.H}`} className="w-full h-auto">
                <line x1={derivSvg.padL} y1={derivSvg.sy(0)} x2={derivSvg.W - derivSvg.padR} y2={derivSvg.sy(0)} stroke="#94A3B8" strokeWidth="1.2" />
                <line x1={derivSvg.padL} y1={derivSvg.padT} x2={derivSvg.padL} y2={derivSvg.H - derivSvg.padB} stroke="#94A3B8" strokeWidth="1.2" />
                {/* Function curve */}
                <path d={derivSvg.pathD} fill="none" stroke="#173B59" strokeWidth="2.8" />
                {/* Tangent line */}
                <line
                  x1={derivSvg.sx(derivSvg.txA)}
                  y1={derivSvg.sy(derivSvg.tyA)}
                  x2={derivSvg.sx(derivSvg.txB)}
                  y2={derivSvg.sy(derivSvg.tyB)}
                  stroke="#0F766E"
                  strokeWidth="2.4"
                />
                {/* Secant line */}
                <line
                  x1={derivSvg.sx(derivRes.x0)}
                  y1={derivSvg.sy(derivRes.y0)}
                  x2={derivSvg.sx(Math.min(derivSvg.xMax, derivRes.x1))}
                  y2={derivSvg.sy(
                    derivRes.y0 +
                      derivRes.secantSlope * (Math.min(derivSvg.xMax, derivRes.x1) - derivRes.x0)
                  )}
                  stroke="#007AFF"
                  strokeWidth="2.2"
                  strokeDasharray="6 4"
                />
                <circle cx={derivSvg.sx(derivRes.x0)} cy={derivSvg.sy(derivRes.y0)} r="5" fill="#0F766E" />
                {derivRes.x1 <= derivSvg.xMax && (
                  <circle cx={derivSvg.sx(derivRes.x1)} cy={derivSvg.sy(derivRes.y1)} r="4.5" fill="#007AFF" />
                )}
                <text x={derivSvg.W / 2} y={derivSvg.H - 8} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
                  {activeDerivPreset.xLabelFa}
                </text>
                <text x="16" y={derivSvg.H / 2} transform={`rotate(-90 16 ${derivSvg.H / 2})`} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10.5px]">
                  {activeDerivPreset.yLabelFa}
                </text>
              </svg>
              <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] pt-1 text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5"><span className="w-3 h-0.5 bg-[#173B59] inline-block" />{t('منحنی تابع', 'Function')}</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-3 h-0.5 bg-[#0F766E] inline-block" />{t('خط مماس دقیق', 'Exact Tangent')}</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-3 h-0.5 bg-[#007AFF] inline-block border-b border-dashed" />{t('خط قاطع Δx', 'Secant Δx')}</span>
              </div>
            </div>

            {showSteps && (
              <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                <div className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {t('محاسبه گام‌به‌گام و تفسیر عمران:', 'Step-by-Step & Civil Interpretation:')}
                </div>
                <p dir="ltr" className="font-mono-tabular text-[11.5px]">
                  m_sec = [f({derivRes.x1.toFixed(2)}) − f({derivRes.x0.toFixed(2)})] / {derivRes.dx.toFixed(3)} = ({derivRes.y1.toFixed(2)} − {derivRes.y0.toFixed(2)}) / {derivRes.dx.toFixed(3)} = {derivRes.secantSlope.toFixed(3)} {activeDerivPreset.slopeUnit}
                </p>
                <p>{uiLang === 'fa' ? activeDerivPreset.civilMeaningFa : activeDerivPreset.civilMeaningEn}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LAB 2: INTEGRAL / RIEMANN / TRAPEZOID / SIMPSON                   */}
      {/* ================================================================= */}
      {tab === 'integral_lab' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                {t('انتخاب مسئله تجمعی عمران:', 'Select Civil Integration Problem:')}
              </label>
              <select
                value={intPreset}
                onChange={(e) => {
                  const next = e.target.value as IntegralPresetId;
                  setIntPreset(next);
                  const found = INTEGRAL_PRESETS.find((p) => p.id === next);
                  if (found) setIntB(found.defaultBounds[1]);
                }}
                className="w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-[#0B1722] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              >
                {INTEGRAL_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {uiLang === 'fa' ? p.titleFa : p.titleEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3 text-center">
              <TextbookMath expr={activeIntPreset.latex} displayMode size="sm" />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'left', fa: 'ریمان چپ', en: 'Left' },
                  { id: 'right', fa: 'ریمان راست', en: 'Right' },
                  { id: 'midpoint', fa: 'نقطه میانی', en: 'Midpoint' },
                  { id: 'trapezoid', fa: 'ذوزنقه‌ای', en: 'Trapezoid' },
                  { id: 'simpson', fa: 'سیمپسون ۱/۳', en: 'Simpson 1/3' },
                ] as const
              ).map((m) => (
                <button
 key={m.id}
 type="button"
 onClick={() => setIntMethod(m.id)}
 className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
 intMethod === m.id
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-slate-50 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                  {uiLang === 'fa' ? m.fa : m.en}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <span>{t('تعداد زیربازه‌ها (n)', 'Subintervals (n)')}</span>
                  <span className="font-mono-tabular">{intRes.n} (h = {intRes.h.toFixed(3)})</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={32}
                  step={2}
                  value={intN}
                  onChange={(e) => setIntN(Number(e.target.value))}
                  className="w-full accent-[#173B59]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <span>{t('حد بالای انتگرال (b)', 'Upper Limit (b)')}</span>
                  <span className="font-mono-tabular" dir="ltr">
                    {intB.toFixed(1)} {activeIntPreset.xUnit}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={activeIntPreset.domain[1]}
                  step={0.5}
                  value={intB}
                  onChange={(e) => setIntB(Number(e.target.value))}
                  className="w-full accent-[#007AFF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-teal-50 dark:bg-teal-950/35 border border-teal-200 dark:border-teal-800 p-2.5">
                <div className="text-[10.5px] text-teal-800 dark:text-teal-300 font-semibold">{t('انتگرال دقیق', 'Exact')}</div>
                <div className="text-sm font-extrabold font-mono-tabular text-teal-900 dark:text-white" dir="ltr">
                  {intRes.exactArea.toFixed(2)}
                </div>
                <div className="text-[10px] text-teal-700 dark:text-teal-400">{activeIntPreset.areaUnit}</div>
              </div>
              <div className="rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800 p-2.5">
                <div className="text-[10.5px] text-amber-800 dark:text-amber-300 font-semibold">{t('مقدار تقریبی', 'Approx')}</div>
                <div className="text-sm font-extrabold font-mono-tabular text-amber-900 dark:text-white" dir="ltr">
                  {intRes.approxArea.toFixed(2)}
                </div>
                <div className="text-[10px] text-amber-700 dark:text-amber-400">{activeIntPreset.areaUnit}</div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-2.5">
                <div className="text-[10.5px] text-slate-600 dark:text-slate-300 font-semibold">{t('خطای نسبی', 'Rel Error')}</div>
                <div className="text-sm font-extrabold font-mono-tabular text-slate-900 dark:text-white" dir="ltr">
                  {intRes.relErrorPct.toFixed(2)}%
                </div>
                <div className="text-[10px] text-slate-500">n = {intRes.n}</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3">
              <svg viewBox={`0 0 ${intSvg.W} ${intSvg.H}`} className="w-full h-auto">
                <line x1={intSvg.padL} y1={intSvg.sy(0)} x2={intSvg.W - intSvg.padR} y2={intSvg.sy(0)} stroke="#94A3B8" strokeWidth="1.2" />
                <line x1={intSvg.padL} y1={intSvg.padT} x2={intSvg.padL} y2={intSvg.H - intSvg.padB} stroke="#94A3B8" strokeWidth="1.2" />
                {intRes.slices.map((sl, idx) => {
                  const x0 = intSvg.sx(sl.x0);
                  const x1 = intSvg.sx(sl.x1);
                  const yBase = intSvg.sy(0);
                  if (intMethod === 'trapezoid' || intMethod === 'simpson') {
                    return (
                      <polygon
                        key={idx}
                        points={`${x0},${yBase} ${x0},${intSvg.sy(sl.yLeft)} ${x1},${intSvg.sy(sl.yRight)} ${x1},${yBase}`}
                        fill="#0F766E"
                        fillOpacity="0.22"
                        stroke="#0F766E"
                        strokeWidth="1"
                      />
                    );
                  }
                  const hVal =
                    intMethod === 'left' ? sl.yLeft : intMethod === 'right' ? sl.yRight : sl.yMid;
                  const yTop = intSvg.sy(hVal);
                  return (
                    <rect
                      key={idx}
                      x={x0}
                      y={Math.min(yTop, yBase)}
                      width={Math.max(1, x1 - x0)}
                      height={Math.abs(yBase - yTop)}
                      fill="#0F766E"
                      fillOpacity="0.22"
                      stroke="#0F766E"
                      strokeWidth="1"
                    />
                  );
                })}
                <path d={intSvg.pathD} fill="none" stroke="#173B59" strokeWidth="2.8" />
                <text x={intSvg.W / 2} y={intSvg.H - 8} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
                  {activeIntPreset.xLabelFa}
                </text>
                <text x="16" y={intSvg.H / 2} transform={`rotate(-90 16 ${intSvg.H / 2})`} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10.5px]">
                  {activeIntPreset.yLabelFa}
                </text>
              </svg>
            </div>

            {showSteps && (
              <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                <div className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {t('مقایسه همزمان تمام روش‌ها در n جاری:', 'Simultaneous Method Comparison:')}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 font-mono-tabular text-[11px]" dir="ltr">
                  <span>Left: {intRes.allMethods.left.toFixed(2)}</span>
                  <span>Right: {intRes.allMethods.right.toFixed(2)}</span>
                  <span>Mid: {intRes.allMethods.midpoint.toFixed(2)}</span>
                  <span>Trap: {intRes.allMethods.trapezoid.toFixed(2)}</span>
                  <span className="font-bold text-teal-700 dark:text-teal-300">Simp: {intRes.allMethods.simpson.toFixed(2)}</span>
                </div>
                <p>{uiLang === 'fa' ? activeIntPreset.civilMeaningFa : activeIntPreset.civilMeaningEn}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LAB 3: MULTIVARIABLE GRADIENT & LEVEL CONTOURS                    */}
      {/* ================================================================= */}
      {tab === 'multivar_lab' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                {t('انتخاب میدان چندمتغیره عمران:', 'Select Civil Scalar Field:')}
              </label>
              <select
                value={mvPreset}
                onChange={(e) => setMvPreset(e.target.value as MultivarPresetId)}
                className="w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-[#0B1722] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              >
                {MULTIVAR_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {uiLang === 'fa' ? p.titleFa : p.titleEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3 text-center space-y-1.5">
              <TextbookMath expr={activeMvPreset.latex} displayMode size="sm" />
              <TextbookMath expr={activeMvPreset.gradLatex} displayMode={false} size="xs" />
            </div>

            <div className="space-y-2.5">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>x</span>
                  <span className="font-mono-tabular" dir="ltr">{mvX.toFixed(1)} m</span>
                </div>
                <input type="range" min={-3.5} max={3.5} step={0.1} value={mvX} onChange={(e) => setMvX(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>y</span>
                  <span className="font-mono-tabular" dir="ltr">{mvY.toFixed(1)} m</span>
                </div>
                <input type="range" min={-3.5} max={3.5} step={0.1} value={mvY} onChange={(e) => setMvY(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{t('زاویه جهت حرکت θ (مشتق جهت‌دار)', 'Direction Angle θ')}</span>
                  <span className="font-mono-tabular" dir="ltr">{mvTheta}°</span>
                </div>
                <input type="range" min={0} max={360} step={5} value={mvTheta} onChange={(e) => setMvTheta(Number(e.target.value))} className="w-full accent-[#007AFF]" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-teal-50 dark:bg-teal-950/35 border border-teal-200 dark:border-teal-800 p-2.5">
                <div className="text-[10.5px] font-semibold text-teal-800 dark:text-teal-300">f(x,y)</div>
                <div className="text-sm font-extrabold font-mono-tabular" dir="ltr">{mvRes.value.toFixed(2)}</div>
                <div className="text-[10px] text-teal-700 dark:text-teal-400">{activeMvPreset.unit}</div>
              </div>
              <div className="rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800 p-2.5">
                <div className="text-[10.5px] font-semibold text-amber-800 dark:text-amber-300">|∇f|</div>
                <div className="text-sm font-extrabold font-mono-tabular" dir="ltr">{mvRes.gradMag.toFixed(2)}</div>
                <div className="text-[10px] text-amber-700 dark:text-amber-400">{activeMvPreset.unit}/m</div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5">
                <div className="text-[10.5px] font-semibold text-slate-600 dark:text-slate-300">D_u f</div>
                <div className="text-sm font-extrabold font-mono-tabular" dir="ltr">{mvRes.directionalDeriv.toFixed(2)}</div>
                <div className="text-[10px] text-slate-500">{activeMvPreset.unit}/m</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3">
              <svg viewBox="0 0 360 260" className="w-full max-w-[380px] mx-auto h-auto">
                {/* Heatmap contour cells */}
                {mvRes.grid.map((cell, idx) => {
                  const norm =
                    mvRes.maxVal > mvRes.minVal
                      ? (cell.val - mvRes.minVal) / (mvRes.maxVal - mvRes.minVal)
                      : 0.5;
                  const cx = 40 + ((cell.x + 4) / 8) * 280;
                  const cy = 225 - ((cell.y + 4) / 8) * 195;
                  return (
                    <rect
                      key={idx}
                      x={cx - 7}
                      y={cy - 5}
                      width="14"
                      height="10"
                      fill={`hsl(${195 - norm * 45}, 62%, ${22 + norm * 52}%)`}
                      fillOpacity="0.65"
                    />
                  );
                })}
                {/* Axes */}
                <line x1="40" y1="127.5" x2="320" y2="127.5" stroke="#1E293B" strokeOpacity="0.35" strokeDasharray="3 3" />
                <line x1="180" y1="30" x2="180" y2="225" stroke="#1E293B" strokeOpacity="0.35" strokeDasharray="3 3" />
                {/* Point (x, y) + Gradient vector + Unit Direction u */}
                {(() => {
                  const px = 40 + ((mvX + 4) / 8) * 280;
                  const py = 225 - ((mvY + 4) / 8) * 195;
                  const scale = 18;
                  const gx = px + mvRes.fx * scale;
                  const gy = py - mvRes.fy * scale;
                  const uxEnd = px + mvRes.ux * 42;
                  const uyEnd = py - mvRes.uy * 42;
                  return (
                    <>
                      <line x1={px} y1={py} x2={gx} y2={gy} stroke="#0F766E" strokeWidth="3.2" />
                      <line x1={px} y1={py} x2={uxEnd} y2={uyEnd} stroke="#007AFF" strokeWidth="2.4" strokeDasharray="4 3" />
                      <circle cx={px} cy={py} r="5.5" fill="#173B59" stroke="#FFFFFF" strokeWidth="1.5" />
                    </>
                  );
                })()}
                <text x="180" y="248" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10.5px]">
                  x ∈ [-4, 4] m · y ∈ [-4, 4] m
                </text>
              </svg>
              <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] pt-1 text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5"><span className="w-3 h-1 bg-[#0F766E] inline-block" />{t('بردار گرادیان ∇f', 'Gradient ∇f')}</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-3 h-1 bg-[#007AFF] inline-block" />{t('بردار یکه جهت u(θ)', 'Unit Direction u(θ)')}</span>
              </div>
            </div>

            {showSteps && (
              <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
                <div className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {t('محاسبه گرادیان و مشتق جهت‌دار:', 'Gradient & Directional Derivative:')}
                </div>
                <p dir="ltr" className="font-mono-tabular text-[11.5px]">
                  ∇f = ({mvRes.fx.toFixed(2)}, {mvRes.fy.toFixed(2)}) · u = ({mvRes.ux.toFixed(2)}, {mvRes.uy.toFixed(2)}) ⇒ D_u f = {mvRes.directionalDeriv.toFixed(3)}
                </p>
                <p>{uiLang === 'fa' ? activeMvPreset.civilMeaningFa : activeMvPreset.civilMeaningEn}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Guiding Inquiry Question */}
      <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/60 p-3.5 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
        <HelpCircle className="w-4 h-4 text-[#007AFF] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold">{t('پرسش راهنما برای تعمیق یادگیری:', 'Guiding Discovery Question:')}</div>
          <p className="leading-relaxed">
            <RichMathText
              text={
                tab === 'deriv_lab'
                  ? t(
                      'در مدل تیر ساده، اسلایدر $x_0$ را روی $5\\,\\text{m}$ بگذارید و دکمه «انیمیشن» را بزنید. چرا شیب خط مماس دقیقاً صفر می‌شود و این نقطه در طراحی تیر چه اهمیتی دارد؟',
                      'Set $x_0 = 5\\,\\text{m}$ on the beam moment curve and observe the tangent slope. Why does it vanish, and what does that mean for beam design?'
                    )
                  : tab === 'integral_lab'
                  ? t(
                      'در منحنی نیرو-تغییرمکان درجه سوم، خطای نسبی روش ذوزنقه‌ای و روش سیمپسون ۱/۳ را برای $n=2$ مقایسه کنید. چرا سیمپسون حتی با $n=2$ خطای صفر می‌دهد؟',
                      'On the cubic force-displacement curve, compare Trapezoid vs. Simpson 1/3 at $n=2$. Why is Simpson exact even at $n=2$?'
                    )
                  : t(
                      'زاویه $\\theta$ را طوری تنظیم کنید که $D_{\\mathbf{u}} f$ به بیشترین مقدار مثبت، بیشترین مقدار منفی و صفر برسد. رابطه این سه جهت با خطوط هم‌پتانسیل چیست؟',
                      'Sweep $\\theta$ until $D_{\\mathbf{u}} f$ reaches its maximum, minimum, and zero. How do these three directions relate to the level contours?'
                    )
              }
            />
          </p>
        </div>
      </div>
    </section>
  );
};
