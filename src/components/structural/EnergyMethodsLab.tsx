import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  CheckCircle2,
  Compass,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Target,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { RichMathText } from '../lesson/TextbookMath';
import { UniversityGlassButton } from '../university-glass';
import {
  solvePotentialEnergySpringSystem,
  solveTrussEnergyLab,
  solveUnitLoadBeamFrame,
  type EnergyBeamMode,
  type EnergyTargetDof,
  type TrussEnergyMode,
  type TrussVirtualTarget,
} from '../../lib/structural/energy_methods_engine';

export type EnergyLabTab =
  | 'unit_load_beam_frame'
  | 'truss_unit_load_least_work'
  | 'potential_energy_spring_beam';

interface EnergyMethodsLabProps {
  langMode: LangMode;
  defaultTab?: EnergyLabTab;
}

function normalizeDigits(raw: string): number {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  let out = raw.trim().replace(/،/g, ',').replace(/٫/g, '.').replace(/−/g, '-');
  for (let i = 0; i < 10; i++) {
    out = out.replace(new RegExp(persian[i], 'g'), String(i));
    out = out.replace(new RegExp(arabic[i], 'g'), String(i));
  }
  return Number(out);
}

export const EnergyMethodsLab: React.FC<EnergyMethodsLabProps> = ({
  langMode,
  defaultTab = 'unit_load_beam_frame',
}) => {
  const uid = useId().replace(/:/g, '');
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [activeTab, setActiveTab] = useState<EnergyLabTab>(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  // ---------------- Tab 1: Unit-Load Beam & Frame ----------------
  const [bmMode, setBmMode] = useState<EnergyBeamMode>('cantilever_udl_point');
  const [bmDof, setBmDof] = useState<EnergyTargetDof>('deflection');
  const [bmL, setBmL] = useState<number>(4);
  const [bmH, setBmH] = useState<number>(3);
  const [bmW, setBmW] = useState<number>(6);
  const [bmP, setBmP] = useState<number>(20);
  const [bmFh, setBmFh] = useState<number>(15);
  const [bmA, setBmA] = useState<number>(2.5);
  const [bmXC, setBmXC] = useState<number>(3.0);
  const [bmEI, setBmEI] = useState<number>(16000);
  const [bmEA, setBmEA] = useState<number>(200000);
  const [bmIncludeAxial, setBmIncludeAxial] = useState<boolean>(true);

  const [bmQuizInput, setBmQuizInput] = useState<string>('');
  const [bmQuizChecked, setBmQuizChecked] = useState<boolean>(false);
  const [bmQuizRevealed, setBmQuizRevealed] = useState<boolean>(false);

  // ---------------- Tab 2: Truss Unit-Load & Indeterminate Least Work ----------------
  const [trMode, setTrMode] = useState<TrussEnergyMode>('det_truss_4node');
  const [trTarget, setTrTarget] = useState<TrussVirtualTarget>('vertical_D');
  const [trA, setTrA] = useState<number>(3);
  const [trH, setTrH] = useState<number>(4);
  const [trP, setTrP] = useState<number>(60);
  const [trFh, setTrFh] = useState<number>(0);
  const [trEA, setTrEA] = useState<number>(200000);
  const [trRatioA, setTrRatioA] = useState<number>(1.0);

  const [trQuizInput, setTrQuizInput] = useState<string>('');
  const [trQuizChecked, setTrQuizChecked] = useState<boolean>(false);
  const [trQuizRevealed, setTrQuizRevealed] = useState<boolean>(false);

  // ---------------- Tab 3: Minimum Potential Energy Π(v) ----------------
  const [peK, setPeK] = useState<number>(8000);
  const [peP, setPeP] = useState<number>(80);
  const [peV, setPeV] = useState<number>(16);

  const bmRes = useMemo(
    () =>
      solveUnitLoadBeamFrame(
        bmMode,
        bmDof,
        bmL,
        bmH,
        bmW,
        bmP,
        bmFh,
        bmA,
        bmXC,
        bmEI,
        bmEA,
        bmIncludeAxial
      ),
    [bmMode, bmDof, bmL, bmH, bmW, bmP, bmFh, bmA, bmXC, bmEI, bmEA, bmIncludeAxial]
  );

  const trRes = useMemo(
    () => solveTrussEnergyLab(trMode, trTarget, trA, trH, trP, trFh, trEA, trRatioA),
    [trMode, trTarget, trA, trH, trP, trFh, trEA, trRatioA]
  );

  const peRes = useMemo(
    () => solvePotentialEnergySpringSystem(peK, peP, peV),
    [peK, peP, peV]
  );

  const resetAll = () => {
    setBmMode('cantilever_udl_point');
    setBmDof('deflection');
    setBmL(4);
    setBmH(3);
    setBmW(6);
    setBmP(20);
    setBmFh(15);
    setBmA(2.5);
    setBmXC(3.0);
    setBmEI(16000);
    setBmEA(200000);
    setBmIncludeAxial(true);
    setBmQuizInput('');
    setBmQuizChecked(false);
    setBmQuizRevealed(false);

    setTrMode('det_truss_4node');
    setTrTarget('vertical_D');
    setTrA(3);
    setTrH(4);
    setTrP(60);
    setTrFh(0);
    setTrEA(200000);
    setTrRatioA(1.0);
    setTrQuizInput('');
    setTrQuizChecked(false);
    setTrQuizRevealed(false);

    setPeK(8000);
    setPeP(80);
    setPeV(16);
  };

  // ---------------- Computed SVG Polylines for Tab 1 ----------------
  const bmSvgPaths = useMemo(() => {
    if (!bmRes.valid || bmRes.samples.length === 0) {
      return { realArea: '', virtArea: '', prodArea: '', maxReal: 1, maxVirt: 1 };
    }
    const maxReal = Math.max(1, ...bmRes.samples.map((s) => Math.abs(s.mReal_kNm)));
    const maxVirt = Math.max(0.25, ...bmRes.samples.map((s) => Math.abs(s.mVirtual_kNm)));
    const maxProd = Math.max(1, ...bmRes.samples.map((s) => Math.abs(s.productMm_kN2m2)));

    const totalS = Math.max(1e-6, bmRes.samples[bmRes.samples.length - 1].s_m);
    const x0 = 42;
    const width = 446;

    const toReal = (s: number, m: number) =>
      `${(x0 + (s / totalS) * width).toFixed(1)},${(74 - (m / maxReal) * 32).toFixed(1)}`;
    const toVirt = (s: number, mv: number) =>
      `${(x0 + (s / totalS) * width).toFixed(1)},${(156 - (mv / maxVirt) * 30).toFixed(1)}`;
    const toProd = (s: number, p: number) =>
      `${(x0 + (s / totalS) * width).toFixed(1)},${(236 - (p / maxProd) * 28).toFixed(1)}`;

    const realArea = `M ${x0},74 L ${bmRes.samples.map((s) => toReal(s.s_m, s.mReal_kNm)).join(' L ')} L ${x0 + width},74 Z`;
    const virtArea = `M ${x0},156 L ${bmRes.samples.map((s) => toVirt(s.s_m, s.mVirtual_kNm)).join(' L ')} L ${x0 + width},156 Z`;
    const prodArea = `M ${x0},236 L ${bmRes.samples.map((s) => toProd(s.s_m, s.productMm_kN2m2)).join(' L ')} L ${x0 + width},236 Z`;

    return { realArea, virtArea, prodArea, maxReal, maxVirt };
  }, [bmRes]);

  // ---------------- Computed SVG Polylines for Tab 3 (Potential Energy) ----------------
  const peSvgData = useMemo(() => {
    const pts = peRes.curve;
    if (!pts.length) {
      return {
        piPath: '',
        uPath: '',
        omPath: '',
        mapX: () => 220,
        mapY: () => 120,
      };
    }
    const vMin = pts[0].v_mm;
    const vMax = pts[pts.length - 1].v_mm;
    const yVals = pts.flatMap((p) => [p.totalPi_kJ, p.strainU_kJ, p.loadPotentialOmega_kJ]);
    const yMin = Math.min(-0.1, ...yVals);
    const yMax = Math.max(0.1, ...yVals);
    const padX = 52;
    const plotW = 420;
    const padTop = 26;
    const plotH = 190;

    const mapX = (vm: number) => padX + ((vm - vMin) / Math.max(1e-6, vMax - vMin)) * plotW;
    const mapY = (kj: number) =>
      padTop + ((yMax - kj) / Math.max(1e-6, yMax - yMin)) * plotH;

    const piPath = `M ${pts.map((p) => `${mapX(p.v_mm).toFixed(1)},${mapY(p.totalPi_kJ).toFixed(1)}`).join(' L ')}`;
    const uPath = `M ${pts.map((p) => `${mapX(p.v_mm).toFixed(1)},${mapY(p.strainU_kJ).toFixed(1)}`).join(' L ')}`;
    const omPath = `M ${pts.map((p) => `${mapX(p.v_mm).toFixed(1)},${mapY(p.loadPotentialOmega_kJ).toFixed(1)}`).join(' L ')}`;

    return { piPath, uPath, omPath, mapX, mapY };
  }, [peRes]);

  const bmExpectedDisplay = bmRes.totalDisp * 1000; // mm or mrad
  const bmQuizNum = normalizeDigits(bmQuizInput);
  const bmQuizOk =
    bmQuizChecked &&
    Number.isFinite(bmQuizNum) &&
    Math.abs(bmQuizNum - bmExpectedDisplay) <= Math.max(0.25, 0.03 * Math.abs(bmExpectedDisplay));

  const trExpectedAnswer =
    trMode === 'indet_3bar_least_work' && trRes.redundantForceX1_kN !== null
      ? trRes.redundantForceX1_kN
      : trRes.targetDisp_mm;
  const trQuizNum = normalizeDigits(trQuizInput);
  const trQuizOk =
    trQuizChecked &&
    Number.isFinite(trQuizNum) &&
    Math.abs(trQuizNum - trExpectedAnswer) <= Math.max(0.15, 0.03 * Math.abs(trExpectedAnswer));

  const arrRed = `emRed_${uid}`;
  const arrSky = `emSky_${uid}`;
  const arrTeal = `emTeal_${uid}`;

  return (
    <section
      id="energy-methods-lab"
      className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5"
    >
      {/* Header & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 px-2.5 py-0.5 rounded-md">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('آزمایشگاه مجازی ۸ ـ کار مجازی، بار واحد، کاستیلیانو و کمینه انرژی پتانسیل', 'Virtual Lab #8: Unit-Load, Castigliano & Potential Energy')}</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {t('شبیه‌ساز تحلیلی سیستم واقعی در برابر بار واحد مجازی و کمینه‌سازی انرژی', 'Real-vs-Virtual Load Analyzer, Least Work & Total Potential Energy')}
          </h2>
        </div>

        <button
 type="button"
 onClick={resetAll}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
 >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{uiLang === 'fa' ? 'بازنشانی مقادیر' : 'Reset'}</span>
        </button>
      </div>

      {/* 3 Sub-Labs */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            id: 'unit_load_beam_frame' as const,
            fa: '۱. بار واحد تیر و قاب + کاستیلیانو و ماکسول–بتی',
            en: '1. Beam/Frame Unit Load, Castigliano & Maxwell–Betti',
          },
          {
            id: 'truss_unit_load_least_work' as const,
            fa: '۲. خرپای معین (ΣnNL/EA) و نامعین کمترین کار (∂U/∂X₁=0)',
            en: '2. Truss Unit Load & Indeterminate Least Work',
          },
          {
            id: 'potential_energy_spring_beam' as const,
            fa: '۳. کمینه انرژی پتانسیل کل Π(v) = U + Ω',
            en: '3. Minimum Total Potential Energy Π(v)',
          },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
 active
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-slate-50 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-teal-400'
 }`}
 >
              {uiLang === 'fa' ? tab.fa : tab.en}
            </button>
          );
        })}
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: UNIT-LOAD VIRTUAL WORK ON BEAMS & L-FRAME + MAXWELL-BETTI      */}
      {/* ===================================================================== */}
      {activeTab === 'unit_load_beam_frame' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Controls Column */}
            <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-teal-600" />
                  <span>{t('نوع سازه و درجه آزادی هدف', 'Structure Type & Target DOF')}</span>
                </div>
                <button
 type="button"
 onClick={() => {
 setBmMode('cantilever_udl_point');
 setBmDof('deflection');
 setBmL(4);
 setBmW(6);
 setBmP(20);
 setBmEI(16000);
 }}
 className="text-[11px] font-bold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
 >
                  {uiLang === 'fa' ? 'سناریوی مثال ۱ (طره ۴m)' : 'Load Example 1 Preset'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                {[
                  { id: 'cantilever_udl_point' as const, fa: 'طره (w + P)', en: 'Cantilever' },
                  { id: 'simple_beam_asym' as const, fa: 'تیر ساده (ماکسول)', en: 'Simple (Maxwell)' },
                  { id: 'l_frame_cantilever' as const, fa: 'قاب L (خمش+محوری)', en: 'L-Frame (M+N)' },
                ].map((m) => (
                  <button
 key={m.id}
 type="button"
 onClick={() => setBmMode(m.id)}
 className={`px-2.5 py-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
 bmMode === m.id
 ? 'bg-sky-600 text-white border-sky-600'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                    {uiLang === 'fa' ? m.fa : m.en}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
 type="button"
 onClick={() => setBmDof('deflection')}
 className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
 bmDof === 'deflection'
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                  {uiLang === 'fa' ? 'خیز عمودی Δ (Pv = 1 kN)' : 'Vertical Deflection Δ (Pv=1)'}
                </button>
                <button
 type="button"
 onClick={() => setBmDof('rotation')}
 className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
 bmDof === 'rotation'
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                  {uiLang === 'fa' ? 'دوران θ (Mv = 1 kN·m)' : 'Slope Rotation θ (Mv=1)'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'طول دهانه L (m)' : 'Span L (m)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-slate-900 dark:text-white">{bmL.toFixed(1)}</span>
                  </div>
                  <input type="range" min={2} max={12} step={0.5} value={bmL} onChange={(e) => setBmL(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                {bmMode === 'l_frame_cantilever' && (
                  <label className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'ارتفاع ستون H (m)' : 'Column H (m)'}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-slate-900 dark:text-white">{bmH.toFixed(1)}</span>
                    </div>
                    <input type="range" min={2} max={8} step={0.5} value={bmH} onChange={(e) => setBmH(Number(e.target.value))} className="w-full accent-teal-600" />
                  </label>
                )}

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'بار گسترده w (kN/m)' : 'UDL w (kN/m)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">{bmW}</span>
                  </div>
                  <input type="range" min={0} max={40} step={2} value={bmW} onChange={(e) => setBmW(Number(e.target.value))} className="w-full accent-rose-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'بار متمرکز P (kN)' : 'Point Load P (kN)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">{bmP}</span>
                  </div>
                  <input type="range" min={0} max={100} step={5} value={bmP} onChange={(e) => setBmP(Number(e.target.value))} className="w-full accent-rose-600" />
                </label>

                {bmMode === 'l_frame_cantilever' && (
                  <label className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'بار جانبی گوشه Fh (kN)' : 'Lateral Load Fh (kN)'}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-amber-700 dark:text-amber-400">{bmFh}</span>
                    </div>
                    <input type="range" min={0} max={60} step={5} value={bmFh} onChange={(e) => setBmFh(Number(e.target.value))} className="w-full accent-amber-600" />
                  </label>
                )}

                {bmMode === 'simple_beam_asym' && (
                  <>
                    <label className="space-y-1">
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'موقعیت بار P: a (m)' : 'Load Pos a (m)'}</span>
                        <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">{Math.min(0.9 * bmL, Math.max(0.1 * bmL, bmA)).toFixed(1)}</span>
                      </div>
                      <input type="range" min={0.5} max={Math.max(1, bmL - 0.5)} step={0.5} value={bmA} onChange={(e) => setBmA(Number(e.target.value))} className="w-full accent-rose-600" />
                    </label>
                    <label className="space-y-1">
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'محل بار واحد xC (m)' : 'Unit Load xC (m)'}</span>
                        <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">{Math.min(0.9 * bmL, Math.max(0.1 * bmL, bmXC)).toFixed(1)}</span>
                      </div>
                      <input type="range" min={0.5} max={Math.max(1, bmL - 0.5)} step={0.5} value={bmXC} onChange={(e) => setBmXC(Number(e.target.value))} className="w-full accent-sky-600" />
                    </label>
                  </>
                )}

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'سختی خمشی EI (kN·m²)' : 'Flexural EI (kN·m²)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-300">{bmEI}</span>
                  </div>
                  <input type="range" min={4000} max={80000} step={2000} value={bmEI} onChange={(e) => setBmEI(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                {bmMode === 'l_frame_cantilever' && (
                  <label className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'سختی محوری EA (kN)' : 'Axial EA (kN)'}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-slate-900 dark:text-white">{bmEA}</span>
                    </div>
                    <input type="range" min={50000} max={1000000} step={50000} value={bmEA} onChange={(e) => setBmEA(Number(e.target.value))} className="w-full accent-teal-600" />
                  </label>
                )}
              </div>

              {bmMode === 'l_frame_cantilever' && (
                <label className="flex items-center gap-2 pt-1 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bmIncludeAxial}
                    onChange={(e) => setBmIncludeAxial(e.target.checked)}
                    className="accent-teal-600"
                  />
                  <span>
                    {uiLang === 'fa'
                      ? 'لحاظ کردن سهم انرژی کرنشی محوری ستون (∫ nNL/EA) برای مقایسه با خمش'
                      : 'Include column axial energy term (∫ nNL/EA) vs. flexure'}
                  </span>
                </label>
              )}
            </div>

            {/* Visual & Numerical Output Column */}
            <div className="xl:col-span-7 space-y-3.5">
              {!bmRes.valid ? (
                <div className="rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/40 p-4 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{uiLang === 'fa' ? bmRes.errorFa : bmRes.errorEn}</span>
                </div>
              ) : (
                <>
                  <svg
                    viewBox="0 0 520 265"
                    className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
                  >
                    <defs>
                      <marker id={arrRed} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                        <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
                      </marker>
                      <marker id={arrSky} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                        <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0284c7" />
                      </marker>
                      <marker id={arrTeal} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                        <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0f766e" />
                      </marker>
                    </defs>

                    <text x="16" y="18" fontSize="10.2" fontWeight="700" fill="#e11d48">
                      {uiLang === 'fa'
                        ? '۱) نمودار لنگر واقعی M(s) — تحت w و P'
                        : '1) Real Moment Diagram M(s) under w & P'}
                    </text>
                    <text x="498" y="18" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#64748b">
                      |M|max = {bmSvgPaths.maxReal.toFixed(1)} kN·m
                    </text>
                    <line x1="42" y1="74" x2="488" y2="74" stroke="#334155" strokeWidth="2.2" />
                    <path d={bmSvgPaths.realArea} fill="#fecdd3" fillOpacity="0.65" stroke="#e11d48" strokeWidth="1.8" />

                    <text x="16" y="114" fontSize="10.2" fontWeight="700" fill="#0284c7">
                      {uiLang === 'fa'
                        ? `۲) نمودار لنگر مجازی m(s) — بار واحد ${bmDof === 'deflection' ? 'Pv = 1 kN' : 'Mv = 1 kN·m'}`
                        : `2) Virtual Moment m(s) — Unit ${bmDof === 'deflection' ? 'Pv = 1 kN' : 'Mv = 1 kN·m'}`}
                    </text>
                    <text x="498" y="114" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#64748b">
                      |m|max = {bmSvgPaths.maxVirt.toFixed(2)}
                    </text>
                    <line x1="42" y1="156" x2="488" y2="156" stroke="#334155" strokeWidth="2.2" />
                    <path d={bmSvgPaths.virtArea} fill="#bae6fd" fillOpacity="0.65" stroke="#0284c7" strokeWidth="1.8" />

                    <text x="16" y="198" fontSize="10.2" fontWeight="700" fill="#0f766e">
                      {uiLang === 'fa'
                        ? '۳) حاصل‌ضرب انتگرال‌گیری m(s) · M(s)'
                        : '3) Integrand Product m(s) · M(s)'}
                    </text>
                    <line x1="42" y1="236" x2="488" y2="236" stroke="#334155" strokeWidth="1.8" />
                    <path d={bmSvgPaths.prodArea} fill="#99f6e4" fillOpacity="0.65" stroke="#0f766e" strokeWidth="1.8" />
                    <text x="42" y="258" fontSize="9.2" fontWeight="700" fill="#0f766e">
                      {bmMode === 'l_frame_cantilever'
                        ? `s ∈ [0, H+L = ${(bmRes.heightH_m + bmRes.spanL_m).toFixed(1)} m]`
                        : `x ∈ [0, L = ${bmRes.spanL_m.toFixed(1)} m]`}
                    </text>
                  </svg>

                  {/* Metrics Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 p-3">
                      <div className="text-[11px] text-teal-800 dark:text-teal-300 font-semibold">
                        {bmDof === 'deflection'
                          ? uiLang === 'fa' ? 'خیز کل محاسبه‌شده' : 'Total Deflection'
                          : uiLang === 'fa' ? 'دوران کل مقطع' : 'Total Slope Rotation'}
                      </div>
                      <div dir="ltr" className="text-base font-bold font-mono-tabular text-teal-900 dark:text-white mt-0.5">
                        {(bmRes.totalDisp * 1000).toFixed(2)} {bmDof === 'deflection' ? 'mm' : 'mrad'}
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
                        {uiLang === 'fa' ? 'انرژی کرنشی کل U' : 'Strain Energy U'}
                      </div>
                      <div dir="ltr" className="text-base font-bold font-mono-tabular text-slate-900 dark:text-white mt-0.5">
                        {bmRes.totalStrainEnergyU_kJ.toFixed(4)} kJ
                      </div>
                    </div>

                    <div className="rounded-xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/60 dark:bg-sky-950/20 p-3">
                      <div className="text-[11px] text-sky-800 dark:text-sky-300 font-semibold">
                        {uiLang === 'fa' ? 'کنترل کاستیلیانو ∂U/∂P' : 'Castigliano Check'}
                      </div>
                      <div dir="ltr" className="text-base font-bold font-mono-tabular text-sky-900 dark:text-white mt-0.5">
                        {(bmRes.castiglianoCheckDisp * 1000).toFixed(2)} {bmDof === 'deflection' ? 'mm' : 'mrad'}
                      </div>
                    </div>

                    {bmMode === 'simple_beam_asym' &&
                    bmRes.maxwellDeltaCA_mmPerKN !== null &&
                    bmRes.maxwellDeltaAC_mmPerKN !== null ? (
                      <div className="rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50/60 dark:bg-violet-950/20 p-3">
                        <div className="text-[11px] text-violet-800 dark:text-violet-300 font-semibold">
                          {uiLang === 'fa' ? 'ماکسول–بتی δ_Ca = δ_aC' : 'Maxwell δ_Ca = δ_aC'}
                        </div>
                        <div dir="ltr" className="text-xs font-bold font-mono-tabular text-violet-900 dark:text-white mt-1">
                          {bmRes.maxwellDeltaCA_mmPerKN.toFixed(4)} = {bmRes.maxwellDeltaAC_mmPerKN.toFixed(4)} mm/kN
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/20 p-3">
                        <div className="text-[11px] text-amber-800 dark:text-amber-300 font-semibold">
                          {uiLang === 'fa' ? 'سهم تغییرطول محوری' : 'Axial Energy Share'}
                        </div>
                        <div dir="ltr" className="text-base font-bold font-mono-tabular text-amber-900 dark:text-white mt-0.5">
                          {bmRes.axialSharePercent.toFixed(3)}%
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Interactive Student Check */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2.5 text-xs">
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-sky-600" />
                      <span>
                        {t(
                          `تمرین محاسبه: با مقادیر فعلی بالا، مقدار ${bmDof === 'deflection' ? 'خیز هدف (mm)' : 'دوران هدف (mrad)'} را محاسبه و وارد کنید:`,
                          `Verify Yourself: Compute target ${bmDof === 'deflection' ? 'deflection (mm)' : 'rotation (mrad)'} for current parameters:`
                        )}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        dir="ltr"
                        value={bmQuizInput}
                        onChange={(e) => {
                          setBmQuizInput(e.target.value);
                          setBmQuizChecked(false);
                        }}
                        placeholder={bmDof === 'deflection' ? 'e.g. 38.67' : 'e.g. 14.00'}
                        className="w-36 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-3 py-1.5 font-mono-tabular text-xs"
                      />
                      <UniversityGlassButton
 size="sm"
 material="tinted"
 cssOnly
 onClick={() => setBmQuizChecked(true)}
 className="bg-[#173B59] text-white font-bold dark:bg-[#1F4E75]"
 >
                        {uiLang === 'fa' ? 'بررسی پاسخ' : 'Check'}
                      </UniversityGlassButton>
                      <UniversityGlassButton
 size="sm"
 material="clear"
 tint={0.35}
 cssOnly
 onClick={() => setBmQuizRevealed((v) => !v)}
 className="text-slate-700 dark:text-slate-200"
 >
                        {uiLang === 'fa' ? 'نمایش مقدار دقیق' : 'Reveal Exact'}
                      </UniversityGlassButton>
                    </div>
                    {bmQuizChecked && (
                      <div className={`font-semibold flex items-center gap-1.5 ${bmQuizOk ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                        {bmQuizOk ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                        <span>
                          {bmQuizOk
                            ? t('آفرین! انتگرال کار مجازی و تبدیل واحد EI را کاملاً دقیق محاسبه کردید.', 'Correct! Both the ∫(mM/EI)dx integration and kN·m → mm unit conversion match.')
                            : t('مقدار واردشده فاصله دارد؛ توان L (L³ برای P و L⁴ برای w) و تبدیل m به mm (ضرب در ۱۰۰۰) را بررسی کنید.', 'Mismatch detected; double-check L powers (L³/3 vs L⁴/8) and ×1000 unit factor to mm/mrad.')}
                        </span>
                      </div>
                    )}
                    {bmQuizRevealed && (
                      <div dir="ltr" className="font-mono-tabular text-teal-800 dark:text-teal-300 font-bold">
                        Exact = {bmExpectedDisplay.toFixed(3)} {bmDof === 'deflection' ? 'mm' : 'mrad'}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: TRUSS UNIT-LOAD (Σ nNL/EA) & INDETERMINATE LEAST WORK (Ds = 1) */}
      {/* ===================================================================== */}
      {activeTab === 'truss_unit_load_least_work' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3.5">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-teal-600" />
                <span>{t('مدل خرپا و پارامترهای سختی محوری EA', 'Truss Mode & Axial Stiffness Parameters')}</span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
 type="button"
 onClick={() => {
 setTrMode('det_truss_4node');
 setTrP(60);
 }}
 className={`px-2.5 py-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
 trMode === 'det_truss_4node'
 ? 'bg-sky-600 text-white border-sky-600'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                  {uiLang === 'fa' ? 'خرپای معین ۵ عضوی (Ds=0)' : 'Determinate 5-Bar Truss'}
                </button>
                <button
 type="button"
 onClick={() => {
 setTrMode('indet_3bar_least_work');
 setTrP(90);
 }}
 className={`px-2.5 py-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
 trMode === 'indet_3bar_least_work'
 ? 'bg-sky-600 text-white border-sky-600'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                  {uiLang === 'fa' ? 'خرپای نامعین کمترین کار (Ds=1)' : 'Indet 3-Bar Least Work (Ds=1)'}
                </button>
              </div>

              {trMode === 'det_truss_4node' && (
                <div className="grid grid-cols-2 gap-1.5">
                  <button
 type="button"
 onClick={() => setTrTarget('vertical_D')}
 className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
 trTarget === 'vertical_D'
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                    {uiLang === 'fa' ? 'هدف: خیز قائم D (Δ_Dy)' : 'Target: Vertical Δ_Dy'}
                  </button>
                  <button
 type="button"
 onClick={() => setTrTarget('horizontal_C')}
 className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
 trTarget === 'horizontal_C'
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                    {uiLang === 'fa' ? 'هدف: لغزش غلتک C (Δ_Cx)' : 'Target: Roller Δ_Cx'}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span>{uiLang === 'fa' ? 'نیم‌دهانه a (m)' : 'Half-span a (m)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold">{trA.toFixed(1)}</span>
                  </div>
                  <input type="range" min={2} max={6} step={0.5} value={trA} onChange={(e) => setTrA(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span>{uiLang === 'fa' ? 'ارتفاع H (m)' : 'Height H (m)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold">{trH.toFixed(1)}</span>
                  </div>
                  <input type="range" min={2} max={6} step={0.5} value={trH} onChange={(e) => setTrH(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span>{uiLang === 'fa' ? 'بار قائم گره D: P (kN)' : 'Vertical Load P (kN)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">{trP}</span>
                  </div>
                  <input type="range" min={10} max={180} step={10} value={trP} onChange={(e) => setTrP(Number(e.target.value))} className="w-full accent-rose-600" />
                </label>

                {trMode === 'det_truss_4node' ? (
                  <label className="space-y-1">
                    <div className="flex justify-between">
                      <span>{uiLang === 'fa' ? 'بار باد تاج B: Fh (kN)' : 'Apex Wind Fh (kN)'}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-amber-700 dark:text-amber-400">{trFh}</span>
                    </div>
                    <input type="range" min={0} max={60} step={5} value={trFh} onChange={(e) => setTrFh(Number(e.target.value))} className="w-full accent-amber-600" />
                  </label>
                ) : (
                  <label className="space-y-1">
                    <div className="flex justify-between">
                      <span>{uiLang === 'fa' ? 'نسبت سطح عضو وسط A_BD/A' : 'Center Bar Ratio A_BD/A'}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-violet-700 dark:text-violet-300">{trRatioA.toFixed(2)}</span>
                    </div>
                    <input type="range" min={0.5} max={3.0} step={0.25} value={trRatioA} onChange={(e) => setTrRatioA(Number(e.target.value))} className="w-full accent-violet-600" />
                  </label>
                )}

                <label className="space-y-1 sm:col-span-2">
                  <div className="flex justify-between">
                    <span>{uiLang === 'fa' ? 'سختی محوری پایه EA (kN)' : 'Base Axial Stiffness EA (kN)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-300">{trEA.toLocaleString('en-US')}</span>
                  </div>
                  <input type="range" min={100000} max={600000} step={50000} value={trEA} onChange={(e) => setTrEA(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>
              </div>

              {/* Student Check */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-3.5 space-y-2 text-xs">
                <div className="font-bold text-slate-900 dark:text-white">
                  {trMode === 'det_truss_4node'
                    ? t('تمرین: مجموع Σ(n·N·L/EA) برای گره هدف بر حسب mm چند است؟', 'Check: Compute target displacement Σ(n·N·L/EA) in mm:')
                    : t('تمرین: نیروی کششی عضو اضافی میانی N_BD از کمترین کار (kN) چند است؟', 'Check: Compute redundant bar force N_BD (kN) via Least Work:')}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={trQuizInput}
                    onChange={(e) => {
                      setTrQuizInput(e.target.value);
                      setTrQuizChecked(false);
                    }}
                    placeholder={trMode === 'det_truss_4node' ? 'e.g. 2.625' : 'e.g. 44.47'}
                    className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] px-2.5 py-1.5 font-mono-tabular text-xs"
                  />
                  <UniversityGlassButton
 size="sm"
 material="tinted"
 cssOnly
 onClick={() => setTrQuizChecked(true)}
 className="bg-[#173B59] text-white font-bold dark:bg-[#1F4E75]"
 >
                    {uiLang === 'fa' ? 'بررسی' : 'Check'}
                  </UniversityGlassButton>
                  <UniversityGlassButton
 size="sm"
 material="clear"
 tint={0.35}
 cssOnly
 onClick={() => setTrQuizRevealed((v) => !v)}
 className="text-slate-700 dark:text-slate-200"
 >
                    {uiLang === 'fa' ? 'جواب' : 'Answer'}
                  </UniversityGlassButton>
                </div>
                {trQuizChecked && (
                  <div className={`font-semibold ${trQuizOk ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                    {trQuizOk
                      ? t('دقیق است! با جدول مجموع انرژی و کمترین کار همخوانی کامل دارد.', 'Exact match with the member summation table!')
                      : t('عدد را بازبینی کنید (دقت کنید که دو عضو مایل با طول d = √(a²+H²) در مجموع لحاظ شوند).', 'Recheck member lengths d = √(a²+H²) and summation over all bars.')}
                  </div>
                )}
                {trQuizRevealed && (
                  <div dir="ltr" className="font-mono-tabular font-bold text-teal-800 dark:text-teal-300">
                    Exact = {trExpectedAnswer.toFixed(3)} {trMode === 'det_truss_4node' ? 'mm' : 'kN'}
                  </div>
                )}
              </div>
            </div>

            {/* Truss SVG + Table */}
            <div className="xl:col-span-7 space-y-3.5">
              {trRes.valid && (
                <>
                  <svg
                    viewBox="0 0 460 190"
                    className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
                  >
                    <defs>
                      <marker id={`trRed_${uid}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                        <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
                      </marker>
                      <marker id={`trSky_${uid}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                        <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0284c7" />
                      </marker>
                    </defs>

                    {trMode === 'det_truss_4node' ? (
                      <>
                        {/* A(80,145), D(230,145), C(380,145), B(230,45) */}
                        <line x1="80" y1="145" x2="230" y2="145" stroke="#0f766e" strokeWidth="3.5" />
                        <line x1="230" y1="145" x2="380" y2="145" stroke="#0f766e" strokeWidth="3.5" />
                        <line x1="230" y1="45" x2="230" y2="145" stroke="#0284c7" strokeWidth="3.5" />
                        <line x1="80" y1="145" x2="230" y2="45" stroke="#e11d48" strokeWidth="3.5" />
                        <line x1="230" y1="45" x2="380" y2="145" stroke="#e11d48" strokeWidth="3.5" />

                        {/* Supports */}
                        <polygon points="80,145 70,162 90,162" fill="#334155" />
                        <circle cx="380" cy="153" r="7" fill="#334155" />

                        {/* Loads */}
                        <line x1="230" y1="145" x2="230" y2="180" stroke="#e11d48" strokeWidth="2.4" markerEnd={`url(#trRed_${uid})`} />
                        <text x="238" y="176" fontSize="10" fontWeight="700" fill="#e11d48">P = {trP} kN</text>
                        {trFh > 0 && (
                          <>
                            <line x1="185" y1="45" x2="222" y2="45" stroke="#007AFF" strokeWidth="2.2" markerEnd={`url(#trRed_${uid})`} />
                            <text x="148" y="39" fontSize="9.5" fontWeight="700" fill="#007AFF">Fh={trFh}</text>
                          </>
                        )}
                        {/* Node Labels */}
                        <text x="64" y="142" fontSize="10" fontWeight="700" fill="#334155">A</text>
                        <text x="237" y="42" fontSize="10" fontWeight="700" fill="#334155">B</text>
                        <text x="388" y="142" fontSize="10" fontWeight="700" fill="#334155">C</text>
                        <text x="215" y="160" fontSize="10" fontWeight="700" fill="#334155">D</text>

                        <text x="135" y="88" fontSize="9.5" fontWeight="700" fill="#e11d48">-C ({trRes.members[3]?.nReal_kN.toFixed(1)})</text>
                        <text x="292" y="88" fontSize="9.5" fontWeight="700" fill="#e11d48">-C ({trRes.members[4]?.nReal_kN.toFixed(1)})</text>
                        <text x="236" y="102" fontSize="9.5" fontWeight="700" fill="#0f766e">+T ({trRes.members[2]?.nReal_kN.toFixed(1)})</text>
                        <text x="128" y="138" fontSize="9.5" fontWeight="700" fill="#0f766e">+T ({trRes.members[0]?.nReal_kN.toFixed(1)})</text>
                        <text x="282" y="138" fontSize="9.5" fontWeight="700" fill="#0f766e">+T ({trRes.members[1]?.nReal_kN.toFixed(1)})</text>
                      </>
                    ) : (
                      <>
                        {/* Indeterminate 3-Bar Fan: Pins A(90,34), B(230,34), C(370,34) -> D(230,136) */}
                        <rect x="65" y="24" width="330" height="10" fill="#334155" />
                        <line x1="90" y1="34" x2="230" y2="136" stroke="#0f766e" strokeWidth="3.5" />
                        <line x1="230" y1="34" x2="230" y2="136" stroke="#7c3aed" strokeWidth="4" />
                        <line x1="370" y1="34" x2="230" y2="136" stroke="#0f766e" strokeWidth="3.5" />
                        <circle cx="230" cy="136" r="5" fill="#e11d48" />
                        <line x1="230" y1="138" x2="230" y2="176" stroke="#e11d48" strokeWidth="2.5" markerEnd={`url(#trRed_${uid})`} />
                        <text x="240" y="172" fontSize="10.2" fontWeight="700" fill="#e11d48">P = {trP} kN</text>
                        <text x="76" y="20" fontSize="10" fontWeight="700" fill="#334155">A</text>
                        <text x="224" y="20" fontSize="10" fontWeight="700" fill="#7c3aed">B (X₁)</text>
                        <text x="366" y="20" fontSize="10" fontWeight="700" fill="#334155">C</text>
                        <text x="212" y="144" fontSize="10" fontWeight="700" fill="#334155">D</text>
                        <text x="120" y="102" fontSize="9.5" fontWeight="700" fill="#0f766e">+T {trRes.members[0]?.nReal_kN.toFixed(2)} kN</text>
                        <text x="240" y="88" fontSize="9.8" fontWeight="700" fill="#7c3aed">X₁ = +T {(trRes.redundantForceX1_kN ?? 0).toFixed(2)} kN</text>
                        <text x="295" y="102" fontSize="9.5" fontWeight="700" fill="#0f766e">+T {trRes.members[2]?.nReal_kN.toFixed(2)} kN</text>
                      </>
                    )}
                  </svg>

                  {/* Member Contribution Table */}
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-[11px] sm:text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-[#0B1722] border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                          <th className="py-2 px-2.5 text-start">{uiLang === 'fa' ? 'عضو' : 'Member'}</th>
                          <th className="py-2 px-2 text-end">L (m)</th>
                          <th className="py-2 px-2 text-end">N_real (kN)</th>
                          <th className="py-2 px-2 text-end">n_virt</th>
                          <th className="py-2 px-2 text-end">nNL/EA (mm)</th>
                          <th className="py-2 px-2.5 text-end">U_k (kJ)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {trRes.members.map((m) => (
                          <tr key={m.id} className="border-b border-slate-100 dark:border-slate-800/70">
                            <td className="py-1.5 px-2.5 font-semibold text-slate-800 dark:text-slate-200">
                              {uiLang === 'fa' ? m.labelFa : m.labelEn}
                            </td>
                            <td dir="ltr" className="py-1.5 px-2 text-end font-mono-tabular">{m.length_m.toFixed(2)}</td>
                            <td dir="ltr" className={`py-1.5 px-2 text-end font-mono-tabular font-bold ${m.nReal_kN >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                              {m.nReal_kN >= 0 ? `+${m.nReal_kN.toFixed(2)} (T)` : `${m.nReal_kN.toFixed(2)} (C)`}
                            </td>
                            <td dir="ltr" className="py-1.5 px-2 text-end font-mono-tabular text-sky-700 dark:text-sky-400">
                              {m.nVirtual.toFixed(3)}
                            </td>
                            <td dir="ltr" className="py-1.5 px-2 text-end font-mono-tabular font-bold text-slate-900 dark:text-white">
                              {m.contrib_mm.toFixed(4)}
                            </td>
                            <td dir="ltr" className="py-1.5 px-2.5 text-end font-mono-tabular text-slate-600 dark:text-slate-300">
                              {m.strainEnergy_kJ.toFixed(5)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 p-3">
                      <div className="text-[11px] font-semibold text-teal-800 dark:text-teal-300">
                        {uiLang === 'fa' ? 'تغییرمکان گره هدف' : 'Target Nodal Disp'}
                      </div>
                      <div dir="ltr" className="text-base font-bold font-mono-tabular text-teal-900 dark:text-white">
                        {trRes.targetDisp_mm.toFixed(3)} mm
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {uiLang === 'fa' ? 'تعادل کار و انرژی (U − We)' : 'Energy Audit (U − We)'}
                      </div>
                      <div dir="ltr" className="text-sm font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400 mt-0.5">
                        {trRes.totalStrainEnergyU_kJ.toFixed(5)} kJ (Δ = {trRes.energyBalanceResidual_kJ.toExponential(1)})
                      </div>
                    </div>
                    <div className="rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50/60 dark:bg-violet-950/20 p-3">
                      <div className="text-[11px] font-semibold text-violet-800 dark:text-violet-300">
                        {trMode === 'indet_3bar_least_work'
                          ? uiLang === 'fa' ? 'نیروی اضافی X₁ = N_BD (کمترین کار)' : 'Redundant X₁ = N_BD'
                          : uiLang === 'fa' ? 'باقیمانده تعادل قائم ΣFy' : 'Equilibrium Residual ΣFy'}
                      </div>
                      <div dir="ltr" className="text-base font-bold font-mono-tabular text-violet-900 dark:text-white">
                        {trMode === 'indet_3bar_least_work' && trRes.redundantForceX1_kN !== null
                          ? `${trRes.redundantForceX1_kN.toFixed(3)} kN`
                          : `${trRes.sumFyResidual_kN.toExponential(1)} kN`}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: MINIMUM TOTAL POTENTIAL ENERGY Π(v) = U(v) + Ω(v) WORKBENCH    */}
      {/* ===================================================================== */}
      {activeTab === 'potential_energy_spring_beam' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3.5 text-xs">
            <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-violet-600" />
              <span>{t('اصل کمینه انرژی پتانسیل کل (Π = U + Ω)', 'Minimum Total Potential Energy (Π = U + Ω)')}</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              <RichMathText
                text={
                  uiLang === 'fa'
                    ? 'لغزنده «تغییرمکان آزمایشی $v_{\\text{trial}}$» را جابه‌جا کنید و ببینید چرا تنها در نقطه تعادل $v_{\\text{eq}} = P/K$، شیب نمودار صفر ($d\\Pi/dv = 0$) و انرژی پتانسیل کل کمینه است.'
                    : 'Sweep trial displacement $v_{\\text{trial}}$ to observe why static equilibrium occurs uniquely at the minimum of $\\Pi(v) = \\frac{1}{2}Kv^2 - Pv$ where $d\\Pi/dv = 0$.'
                }
              />
            </p>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span>{uiLang === 'fa' ? 'سختی معادل سیستم K (kN/m)' : 'System Stiffness K (kN/m)'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-300">{peK}</span>
              </div>
              <input type="range" min={2000} max={24000} step={1000} value={peK} onChange={(e) => setPeK(Number(e.target.value))} className="w-full accent-teal-600" />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span>{uiLang === 'fa' ? 'بار اعمال‌شده P (kN)' : 'Applied Load P (kN)'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">{peP}</span>
              </div>
              <input type="range" min={20} max={200} step={10} value={peP} onChange={(e) => setPeP(Number(e.target.value))} className="w-full accent-rose-600" />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span>{uiLang === 'fa' ? 'تغییرمکان آزمایشی v_trial (mm)' : 'Trial Displacement v_trial (mm)'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-violet-700 dark:text-violet-300">{peRes.vTrial_mm.toFixed(2)} mm</span>
              </div>
              <input type="range" min={0} max={35} step={0.5} value={peV} onChange={(e) => setPeV(Number(e.target.value))} className="w-full accent-violet-600" />
            </label>

            <button
 type="button"
 onClick={() => setPeV(Number(peRes.vEquilibrium_mm.toFixed(2)))}
 className="w-full py-2 rounded-lg bg-violet-700 hover:bg-violet-800 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
 >
              <ArrowDown className="w-3.5 h-3.5" />
              <span>{t('پرش دقیق به نقطه تعادل (δΠ/δv = 0)', 'Snap to Stationary Equilibrium (δΠ = 0)')}</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-2.5">
                <div className="text-[10.5px] text-slate-500">{uiLang === 'fa' ? 'تغییرمکان تعادل v_eq' : 'Equilibrium v_eq'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">{peRes.vEquilibrium_mm.toFixed(2)} mm</div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-2.5">
                <div className="text-[10.5px] text-slate-500">{uiLang === 'fa' ? 'نیروی نامتوازن dΠ/dv' : 'Out-of-Balance dΠ/dv'}</div>
                <div dir="ltr" className={`font-mono-tabular font-bold ${Math.abs(peRes.outOfBalanceAtTrial_kN) < 0.5 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                  {peRes.outOfBalanceAtTrial_kN.toFixed(2)} kN
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-2.5">
                <div className="text-[10.5px] text-slate-500">{uiLang === 'fa' ? 'پتانسیل آزمایشی Π(v)' : 'Trial Potential Π(v)'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-violet-700 dark:text-violet-300">{peRes.piAtTrial_kJ.toFixed(4)} kJ</div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-2.5">
                <div className="text-[10.5px] text-slate-500">{uiLang === 'fa' ? 'کمینه انرژی Π_min' : 'Minimum Π_min'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-teal-800 dark:text-teal-300">{peRes.piMin_kJ.toFixed(4)} kJ</div>
              </div>
            </div>
          </div>

          <div className="xl:col-span-7">
            <svg viewBox="0 0 500 245" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
              {/* Zero line */}
              <line x1="52" y1={peSvgData.mapY(0)} x2="472" y2={peSvgData.mapY(0)} stroke="#94a3b8" strokeDasharray="3 3" />
              <line x1={peSvgData.mapX(0)} y1="22" x2={peSvgData.mapX(0)} y2="220" stroke="#475569" strokeWidth="1.2" />

              {/* Curves */}
              <path d={peSvgData.uPath} fill="none" stroke="#0f766e" strokeWidth="1.8" strokeDasharray="5 3" />
              <path d={peSvgData.omPath} fill="none" stroke="#007AFF" strokeWidth="1.8" strokeDasharray="5 3" />
              <path d={peSvgData.piPath} fill="none" stroke="#7c3aed" strokeWidth="2.8" />

              {/* Equilibrium Minimum */}
              <circle
                cx={peSvgData.mapX(peRes.vEquilibrium_mm)}
                cy={peSvgData.mapY(peRes.piMin_kJ)}
                r="5.5"
                fill="#10b981"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <text
                x={peSvgData.mapX(peRes.vEquilibrium_mm)}
                y={peSvgData.mapY(peRes.piMin_kJ) + 16}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                fill="#047857"
              >
                veq = {peRes.vEquilibrium_mm.toFixed(1)}mm (Πmin)
              </text>

              {/* Trial Marker */}
              <circle
                cx={peSvgData.mapX(peRes.vTrial_mm)}
                cy={peSvgData.mapY(peRes.piAtTrial_kJ)}
                r="6"
                fill="#e11d48"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <text
                x={Math.min(430, Math.max(75, peSvgData.mapX(peRes.vTrial_mm)))}
                y={Math.max(36, peSvgData.mapY(peRes.piAtTrial_kJ) - 10)}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                fill="#be123c"
              >
                v_trial = {peRes.vTrial_mm.toFixed(1)}mm
              </text>

              {/* Legend */}
              <text x="64" y="18" fontSize="9.5" fontWeight="700" fill="#7c3aed">― Π(v) = U + Ω</text>
              <text x="176" y="18" fontSize="9.5" fontWeight="700" fill="#0f766e">-- U(v) = ½Kv²</text>
              <text x="288" y="18" fontSize="9.5" fontWeight="700" fill="#007AFF">-- Ω(v) = -Pv</text>
              <text x="52" y="236" fontSize="9.2" fontWeight="600" fill="#475569">
                {uiLang === 'fa'
                  ? 'در تمام مقادیر دیگر، Π(v_trial) ≥ Π_min و نیروی نامتوازن Kv - P ≠ 0 وجود دارد.'
                  : 'For all admissible variations, Π(v_trial) ≥ Π_min and equilibrium holds uniquely at the trough.'}
              </text>
            </svg>
          </div>
        </div>
      )}
    </section>
  );
};
