import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Layers,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { RichMathText } from '../lesson/TextbookMath';
import {
  solveForceMethodBeam,
  solveHardyCross3Span,
  solveSlopeDeflectionPortalFrame,
  type ForceMethodPresetMode,
  type OuterSupportType,
} from '../../lib/structural/indeterminate_structures_engine';

export type IndeterminateLabTab =
  | 'force_method'
  | 'slope_deflection_sway'
  | 'hardy_cross_table';

interface IndeterminateStructuresLabProps {
  langMode: LangMode;
  defaultTab?: IndeterminateLabTab;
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

export const IndeterminateStructuresLab: React.FC<IndeterminateStructuresLabProps> = ({
  langMode,
  defaultTab = 'force_method',
}) => {
  const uid = useId().replace(/:/g, '');
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [activeTab, setActiveTab] = useState<IndeterminateLabTab>(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  // ---------------- Tab 1: Force Method (Ds = 1 & Ds = 2) ----------------
  const [fmMode, setFmMode] = useState<ForceMethodPresetMode>('propped_udl');
  const [fmSpan, setFmSpan] = useState<number>(6);
  const [fmW, setFmW] = useState<number>(12);
  const [fmP, setFmP] = useState<number>(0);
  const [fmEI, setFmEI] = useState<number>(30000);
  const [fmSettleB, setFmSettleB] = useState<number>(0);
  const [fmThermOrSettleC, setFmThermOrSettleC] = useState<number>(0);

  // Student Force Method compatibility check
  const [fmQuizX1, setFmQuizX1] = useState<string>('');
  const [fmQuizChecked, setFmQuizChecked] = useState<boolean>(false);
  const [fmQuizRevealed, setFmQuizRevealed] = useState<boolean>(false);

  // ---------------- Tab 2: Slope-Deflection Sway Frame ----------------
  const [pfL, setPfL] = useState<number>(6);
  const [pfH, setPfH] = useState<number>(4);
  const [pfRatioIbIc, setPfRatioIbIc] = useState<number>(1.5);
  const [pfFh, setPfFh] = useState<number>(36);
  const [pfW, setPfW] = useState<number>(18);
  const [pfSettleD, setPfSettleD] = useState<number>(0);
  const [selectedPfSeg, setSelectedPfSeg] = useState<'left_col' | 'girder' | 'right_col'>('left_col');

  // ---------------- Tab 3: Hardy Cross 3-Span Table ----------------
  const [hcL1, setHcL1] = useState<number>(6);
  const [hcL2, setHcL2] = useState<number>(5);
  const [hcL3, setHcL3] = useState<number>(6);
  const [hcI1, setHcI1] = useState<number>(1.5);
  const [hcI2, setHcI2] = useState<number>(1.0);
  const [hcI3, setHcI3] = useState<number>(1.0);
  const [hcW1, setHcW1] = useState<number>(20);
  const [hcP2, setHcP2] = useState<number>(48);
  const [hcW3, setHcW3] = useState<number>(12);
  const [hcSupA, setHcSupA] = useState<OuterSupportType>('fixed');
  const [hcSupD, setHcSupD] = useState<OuterSupportType>('pinned');
  const [hcCycles, setHcCycles] = useState<number>(4);

  // Student Cycle-1 balance check at joint B
  const [hcInDistBA, setHcInDistBA] = useState<string>('');
  const [hcInDistBC, setHcInDistBC] = useState<string>('');
  const [hcChecked, setHcChecked] = useState<boolean>(false);
  const [hcRevealed, setHcRevealed] = useState<boolean>(false);

  const fmRes = useMemo(
    () => solveForceMethodBeam(fmMode, fmSpan, fmW, fmP, fmEI, fmSettleB, fmThermOrSettleC),
    [fmMode, fmSpan, fmW, fmP, fmEI, fmSettleB, fmThermOrSettleC]
  );

  const pfRes = useMemo(
    () => solveSlopeDeflectionPortalFrame(pfL, pfH, pfRatioIbIc, pfFh, pfW, pfSettleD, 25000),
    [pfL, pfH, pfRatioIbIc, pfFh, pfW, pfSettleD]
  );

  const activePfSegment =
    pfRes.segments.find((s) => s.id === selectedPfSeg) ?? pfRes.segments[0];

  const hcRes = useMemo(
    () =>
      solveHardyCross3Span(
        hcL1,
        hcL2,
        hcL3,
        hcI1,
        hcI2,
        hcI3,
        hcW1,
        hcP2,
        hcW3,
        hcSupA,
        hcSupD,
        hcCycles
      ),
    [hcL1, hcL2, hcL3, hcI1, hcI2, hcI3, hcW1, hcP2, hcW3, hcSupA, hcSupD, hcCycles]
  );

  const resetAll = () => {
    setFmMode('propped_udl');
    setFmSpan(6);
    setFmW(12);
    setFmP(0);
    setFmEI(30000);
    setFmSettleB(0);
    setFmThermOrSettleC(0);
    setFmQuizX1('');
    setFmQuizChecked(false);
    setFmQuizRevealed(false);

    setPfL(6);
    setPfH(4);
    setPfRatioIbIc(1.5);
    setPfFh(36);
    setPfW(18);
    setPfSettleD(0);
    setSelectedPfSeg('left_col');

    setHcL1(6);
    setHcL2(5);
    setHcL3(6);
    setHcI1(1.5);
    setHcI2(1.0);
    setHcI3(1.0);
    setHcW1(20);
    setHcP2(48);
    setHcW3(12);
    setHcSupA('fixed');
    setHcSupD('pinned');
    setHcCycles(4);
    setHcInDistBA('');
    setHcInDistBC('');
    setHcChecked(false);
    setHcRevealed(false);
  };

  // ---------------- Helper SVG Polyline for Force Method BMD ----------------
  const fmSvgPaths = useMemo(() => {
    if (!fmRes.valid || fmRes.points.length === 0) {
      return { finalPath: '', primaryPath: '', maxAbs: 1 };
    }
    const maxAbs = Math.max(
      1,
      ...fmRes.points.map((p) => Math.max(Math.abs(p.mFinal_kNm), Math.abs(p.mPrimary_kNm)))
    );
    const x0 = 46;
    const width = 448;
    const baseY = 172;
    const scaleY = 44 / maxAbs;
    const toPt = (x: number, m: number) =>
      `${(x0 + (x / fmRes.totalLength_m) * width).toFixed(1)},${(baseY + m * scaleY).toFixed(1)}`;
    const primaryPath = `M ${fmRes.points.map((p) => toPt(p.x_m, p.mPrimary_kNm)).join(' L ')}`;
    const finalPath = `M ${x0},${baseY} L ${fmRes.points
      .map((p) => toPt(p.x_m, p.mFinal_kNm))
      .join(' L ')} L ${x0 + width},${baseY} Z`;
    return { finalPath, primaryPath, maxAbs };
  }, [fmRes]);

  const fmQuizParsed = normalizeDigits(fmQuizX1);
  const fmQuizCorrect =
    fmQuizChecked &&
    Number.isFinite(fmQuizParsed) &&
    Math.abs(fmQuizParsed - fmRes.redundantX1_kN) <= 0.6;

  const hcCycle1 = hcRes.cycles[0];
  const hcDistBAParsed = normalizeDigits(hcInDistBA);
  const hcDistBCParsed = normalizeDigits(hcInDistBC);
  const hcBothCorrect =
    hcChecked &&
    hcCycle1 &&
    Number.isFinite(hcDistBAParsed) &&
    Number.isFinite(hcDistBCParsed) &&
    Math.abs(hcDistBAParsed - hcCycle1.distBA) <= 0.5 &&
    Math.abs(hcDistBCParsed - hcCycle1.distBC) <= 0.5;

  const arrBlue = `indBlue_${uid}`;
  const arrRed = `indRed_${uid}`;
  const arrTeal = `indTeal_${uid}`;

  return (
    <section
      id="indeterminate-structures-lab"
      className="bg-white dark:bg-[#122333] border border-sky-200 dark:border-sky-900/60 rounded-2xl p-5 sm:p-6 space-y-5 shadow-sm"
    >
      {/* Header + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-700 dark:text-sky-400">
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>
              {t(
                'آزمایشگاه تعاملی سازه‌های نامعین و روش‌های کلاسیک (فاز ۵ · آزمایشگاه‌های ۷، ۹ و ۱۱)',
                'Indeterminate Structures & Classical Methods Lab (Phase 5 · Labs 7, 9, 11)'
              )}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            {t(
              'روش نیرو (سازگاری و دما/نشست)، شیب–افت با جابه‌جایی جانبی، و جدول هاردی کراس',
              'Force Method (Compatibility, Settlement & Thermal), Sway Slope-Deflection & Hardy Cross Table'
            )}
          </h2>
        </div>

        <button
 type="button"
 onClick={resetAll}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
 >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{uiLang === 'fa' ? 'بازنشانی' : 'Reset'}</span>
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            {
              id: 'force_method',
              fa: '۱. روش نیرو ($D_s=1,2$ + نشست و دما)',
              en: '1. Force Method (Ds=1,2 + Δ & ΔT)',
            },
            {
              id: 'slope_deflection_sway',
              fa: '۲. قاب نامعین و شیب–افت با سوی ($I_b/I_c$)',
              en: '2. Sway Frame & Slope-Deflection (Ib/Ic)',
            },
            {
              id: 'hardy_cross_table',
              fa: '۳. جدول تعاملی هاردی کراس و مقایسه',
              en: '3. Interactive Hardy Cross Table & Audit',
            },
          ] as const
        ).map((tab) => (
          <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
 activeTab === tab.id
 ? 'bg-sky-700 border-sky-700 text-white shadow-sm'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-400'
 }`}
 >
            <RichMathText text={uiLang === 'fa' ? tab.fa : tab.en} />
          </button>
        ))}
      </div>

      {/* =====================================================================
          TAB 1: FORCE METHOD (Ds = 1 & Ds = 2)
      ====================================================================== */}
      {activeTab === 'force_method' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-3.5 bg-slate-50/70 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="grid grid-cols-2 gap-2">
              <button
 type="button"
 onClick={() => {
 setFmMode('propped_udl');
 setFmSpan(6);
 setFmW(12);
 setFmP(0);
 setFmSettleB(0);
 setFmThermOrSettleC(0);
 }}
 className={`px-2.5 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
 fmMode === 'propped_udl'
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                {uiLang === 'fa' ? 'تیر گیردار-غلتک (Ds=1)' : 'Propped Cantilever (Ds=1)'}
              </button>
              <button
 type="button"
 onClick={() => {
 setFmMode('two_span_2redundant');
 setFmSpan(5);
 setFmW(10);
 setFmP(0);
 setFmSettleB(0);
 setFmThermOrSettleC(0);
 }}
 className={`px-2.5 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
 fmMode === 'two_span_2redundant'
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                {uiLang === 'fa' ? 'تیر ۳ دهانه (Ds=2)' : '3-Span Beam (Ds=2)'}
              </button>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5">
              <button
 type="button"
 onClick={() => {
 setFmMode('propped_udl');
 setFmSpan(6);
 setFmW(12);
 setFmP(0);
 setFmEI(30000);
 setFmSettleB(0);
 setFmThermOrSettleC(0);
 }}
 className="px-2 py-1 rounded-md text-[11px] font-bold bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
 >
                {uiLang === 'fa' ? 'مثال مرجع w=12' : 'Benchmark w=12'}
              </button>
              <button
 type="button"
 onClick={() => {
 setFmMode('propped_udl');
 setFmSpan(6);
 setFmW(12);
 setFmP(0);
 setFmEI(30000);
 setFmSettleB(15);
 setFmThermOrSettleC(0);
 }}
 className="px-2 py-1 rounded-md text-[11px] font-bold bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 cursor-pointer"
 >
                {uiLang === 'fa' ? 'نشست ΔB=15mm' : 'Settlement ΔB=15mm'}
              </button>
              <button
 type="button"
 onClick={() => {
 setFmMode('propped_udl');
 setFmSpan(6);
 setFmW(0);
 setFmP(0);
 setFmEI(30000);
 setFmSettleB(0);
 setFmThermOrSettleC(40);
 }}
 className="px-2 py-1 rounded-md text-[11px] font-bold bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 cursor-pointer"
 >
                {uiLang === 'fa' ? 'گرادیان دمایی +40°C' : 'Thermal ΔT=+40°C'}
              </button>
            </div>

            {/* Sliders */}
            <div className="space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {fmMode === 'propped_udl'
                      ? uiLang === 'fa' ? 'طول دهانه L (m)' : 'Span L (m)'
                      : uiLang === 'fa' ? 'طول هر دهانه s (m)' : 'Each Span s (m)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                    {fmSpan.toFixed(1)} m
                  </span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={10}
                  step={0.5}
                  value={fmSpan}
                  onChange={(e) => setFmSpan(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {uiLang === 'fa' ? 'بار گسترده یکنواخت w (kN/m)' : 'Uniform Load w (kN/m)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-amber-700 dark:text-amber-400">
                    {fmW.toFixed(0)} kN/m
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={30}
                  step={2}
                  value={fmW}
                  onChange={(e) => setFmW(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {uiLang === 'fa' ? 'بار متمرکز وسط دهانه P (kN)' : 'Midspan Point Load P (kN)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">
                    {fmP.toFixed(0)} kN
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={80}
                  step={4}
                  value={fmP}
                  onChange={(e) => setFmP(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {uiLang === 'fa' ? 'نشست تکیه‌گاه B (mm رو به پایین)' : 'Support B Settlement ΔB (mm ↓)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-violet-700 dark:text-violet-400">
                    {fmSettleB.toFixed(0)} mm
                  </span>
                </div>
                <input
                  type="range"
                  min={-15}
                  max={30}
                  step={1}
                  value={fmSettleB}
                  onChange={(e) => setFmSettleB(Number(e.target.value))}
                  className="w-full accent-violet-600"
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {fmMode === 'propped_udl'
                      ? uiLang === 'fa' ? 'اختلاف دمای تار پایین و بالا ΔT (°C)' : 'Thermal Gradient ΔT_bot-top (°C)'
                      : uiLang === 'fa' ? 'نشست تکیه‌گاه C (mm رو به پایین)' : 'Support C Settlement ΔC (mm ↓)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">
                    {fmThermOrSettleC.toFixed(0)} {fmMode === 'propped_udl' ? '°C' : 'mm'}
                  </span>
                </div>
                <input
                  type="range"
                  min={fmMode === 'propped_udl' ? -30 : -15}
                  max={fmMode === 'propped_udl' ? 60 : 30}
                  step={2}
                  value={fmThermOrSettleC}
                  onChange={(e) => setFmThermOrSettleC(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {uiLang === 'fa' ? 'سختی خمشی EI (MN·m²)' : 'Flexural Rigidity EI (MN·m²)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-slate-700 dark:text-slate-200">
                    {(fmEI / 1000).toFixed(0)} MN·m²
                  </span>
                </div>
                <input
                  type="range"
                  min={10000}
                  max={80000}
                  step={5000}
                  value={fmEI}
                  onChange={(e) => setFmEI(Number(e.target.value))}
                  className="w-full accent-slate-600"
                />
              </div>
            </div>
          </div>

          {/* Live SVG + Matrices + Interactive Quiz */}
          <div className="lg:col-span-7 space-y-4">
            <svg
              viewBox="0 0 540 245"
              className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
            >
              <defs>
                <marker id={arrRed} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
                </marker>
                <marker id={arrTeal} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0f766e" />
                </marker>
              </defs>

              <text x="16" y="20" fontSize="10.5" fontWeight="700" fill="#0f766e">
                {fmMode === 'propped_udl'
                  ? uiLang === 'fa'
                    ? 'سازه پایه طره + مقایسه لنگر آزاد (خط‌چین) با لنگر نهایی نامعین (پر)'
                    : 'Propped Cantilever: Primary Cantilever Moment (Dashed) vs. Indeterminate BMD (Filled)'
                  : uiLang === 'fa'
                    ? 'تیر پیوسته ۳ دهانه (Ds=2): حذف دو تکیه‌گاه B,C و برهم‌نهی [F]{X} + {Δ0} = {Δs}'
                    : '3-Span Beam (Ds=2): Primary Moment (Dashed) vs. Final 3-Span Indeterminate BMD (Filled)'}
              </text>

              {/* Top Schematic Beam */}
              <line x1="46" y1="68" x2="494" y2="68" stroke="#334155" strokeWidth="3.5" />
              {fmMode === 'propped_udl' ? (
                <>
                  <rect x="38" y="48" width="8" height="40" fill="#334155" />
                  <circle cx="494" cy="75" r="5.5" fill="#0284c7" />
                  <line x1="494" y1="98" x2="494" y2="81" stroke="#0f766e" strokeWidth="2.2" markerEnd={`url(#${arrTeal})`} />
                  <text x="488" y="110" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f766e">
                    {`X₁=RB=${fmRes.redundantX1_kN.toFixed(1)}kN`}
                  </text>
                </>
              ) : (
                <>
                  <polygon points="46,68 39,80 53,80" fill="#0f766e" />
                  <circle cx="195" cy="75" r="5.5" fill="#007AFF" />
                  <circle cx="345" cy="75" r="5.5" fill="#007AFF" />
                  <circle cx="494" cy="75" r="5.5" fill="#0284c7" />
                  <text x="195" y="96" textAnchor="middle" fontSize="9" fontWeight="700" fill="#007AFF">
                    {`X₁=${fmRes.redundantX1_kN.toFixed(1)}`}
                  </text>
                  <text x="345" y="96" textAnchor="middle" fontSize="9" fontWeight="700" fill="#007AFF">
                    {`X₂=${(fmRes.redundantX2_kN ?? 0).toFixed(1)}`}
                  </text>
                </>
              )}
              {fmW > 0 && (
                <rect x="46" y="54" width="448" height="12" fill="#F2F8FF" fillOpacity="0.65" stroke="#007AFF" strokeWidth="1" />
              )}
              {fmP > 0 && (
                <>
                  <line x1="270" y1="36" x2="270" y2="63" stroke="#e11d48" strokeWidth="2.2" markerEnd={`url(#${arrRed})`} />
                  <text x="276" y="46" fontSize="9" fontWeight="700" fill="#e11d48">P={fmP}</text>
                </>
              )}

              {/* Bottom: Overlaid BMD */}
              <line x1="46" y1="172" x2="494" y2="172" stroke="#94a3b8" strokeWidth="1.2" />
              <path d={fmSvgPaths.finalPath} fill="#bae6fd" fillOpacity="0.7" stroke="#0284c7" strokeWidth="2" />
              <path d={fmSvgPaths.primaryPath} fill="none" stroke="#e11d48" strokeWidth="1.6" strokeDasharray="5 3" />
              <text x="12" y="175" fontSize="9.5" fontWeight="700" fill="#0284c7">M(x)</text>
              <text x="16" y="234" fontSize="9" fontWeight="600" fill="#475569">
                {`M_max = +${fmRes.maxMoment_kNm.toFixed(2)} | M_min = ${fmRes.minMoment_kNm.toFixed(2)} kN·m | Compat Residual = ${fmRes.compatResidual_mm.toExponential(1)} mm`}
              </text>
            </svg>

            {/* Matrix / Equation Readout Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-1.5">
                <div className="font-bold text-teal-800 dark:text-teal-300">
                  {t('ضرایب انعطاف‌پذیری و تغییرشکل پایه', 'Primary Displacements & Flexibility Matrix')}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {fmMode === 'propped_udl' ? (
                    <RichMathText
                      text={`$\\Delta_{10} = ${fmRes.delta10_mm.toFixed(2)}\\;\\text{mm},\\quad f_{11} = ${fmRes.f11_mmPerKN.toFixed(4)}\\;\\text{mm/kN},\\quad \\Delta_{1s} = ${fmRes.delta1s_mm.toFixed(1)}\\;\\text{mm}$`}
                    />
                  ) : (
                    <RichMathText
                      text={`$f_{11}=f_{22}=${fmRes.f11_mmPerKN.toFixed(4)},\\; f_{12}=f_{21}=${(fmRes.f12_mmPerKN ?? 0).toFixed(4)}\\;\\text{mm/kN}$ (تقارن ماکسول–بتی)`}
                    />
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-1.5">
                <div className="font-bold text-sky-800 dark:text-sky-300">
                  {t('واکنش‌ها و کنترل تعادل', 'Solved Reactions & Equilibrium Check')}
                </div>
                <p dir="ltr" className="font-mono-tabular text-slate-800 dark:text-slate-200 font-semibold">
                  {fmMode === 'propped_udl'
                    ? `RA=${fmRes.rAy_kN.toFixed(2)} kN | RB=${fmRes.redundantX1_kN.toFixed(2)} kN | MA(CCW)=${fmRes.mA_CCW_kNm.toFixed(2)} kN·m`
                    : `RA=${fmRes.rAy_kN.toFixed(2)} | RB=${fmRes.redundantX1_kN.toFixed(2)} | RC=${(fmRes.redundantX2_kN ?? 0).toFixed(2)} | RD=${(fmRes.rDy_kN ?? 0).toFixed(2)} kN`}
                </p>
                {fmMode === 'propped_udl' && (Math.abs(fmSettleB) > 0.1 || Math.abs(fmThermOrSettleC) > 0.1) && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-300">
                    {t(
                      `سهم نشست در RB: ${fmRes.settlementShareRB_kN.toFixed(2)} kN | سهم دما: ${fmRes.thermalShareRB_kN.toFixed(2)} kN`,
                      `Settlement share: ${fmRes.settlementShareRB_kN.toFixed(2)} kN | Thermal share: ${fmRes.thermalShareRB_kN.toFixed(2)} kN`
                    )}
                  </p>
                )}
              </div>
            </div>

            {/* Interactive Compatibility Quiz */}
            <div className="rounded-xl border border-teal-200 dark:border-teal-900/50 bg-teal-50/50 dark:bg-teal-950/20 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-900 dark:text-teal-200">
                  <Target className="w-4 h-4 shrink-0" />
                  <span>
                    {uiLang === 'fa'
                      ? 'تمرین تعاملی سازگاری: مقدار مجهول اضافی X₁ = R_B (kN) را خودتان حساب کنید'
                      : 'Interactive Compatibility Check: Compute Redundant X₁ = R_B (kN)'}
                  </span>
                </div>
                <button
 type="button"
 onClick={() => setFmQuizRevealed((v) => !v)}
 className="text-[11px] font-bold text-sky-700 dark:text-sky-400 underline cursor-pointer"
 >
                  {fmQuizRevealed
                    ? uiLang === 'fa' ? 'پنهان کردن پاسخ' : 'Hide Answer'
                    : uiLang === 'fa' ? 'نمایش حل عددی' : 'Reveal Solution'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={fmQuizX1}
                  onChange={(e) => {
                    setFmQuizX1(e.target.value);
                    setFmQuizChecked(false);
                  }}
                  placeholder={uiLang === 'fa' ? 'مثلاً 27.0' : 'e.g. 27.0'}
                  className="w-36 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1722] text-xs font-mono-tabular text-slate-900 dark:text-white"
                />
                <button
 type="button"
 onClick={() => setFmQuizChecked(true)}
 className="px-3.5 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-bold cursor-pointer hover:bg-teal-800"
 >
                  {uiLang === 'fa' ? 'بررسی پاسخ' : 'Check X₁'}
                </button>
              </div>

              {fmQuizChecked && (
                <div
                  className={`flex items-start gap-2 text-xs font-semibold rounded-lg p-2.5 ${
                    fmQuizCorrect
                      ? 'bg-emerald-100/80 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                      : 'bg-rose-100/80 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  {fmQuizCorrect ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>
                    {fmQuizCorrect
                      ? uiLang === 'fa'
                        ? `آفرین! X₁ = ${fmRes.redundantX1_kN.toFixed(2)} kN دقیقاً معادله سازگاری تغییرشکل را برقرار کرد.`
                        : `Correct! X₁ = ${fmRes.redundantX1_kN.toFixed(2)} kN satisfies displacement compatibility.`
                      : uiLang === 'fa'
                        ? `دقت کنید: از رابطه X₁ = (Δ₁s - Δ₁₀) / f₁₁ با حفظ علامت نشست (رو به پایین منفی در دستگاه بالا+) استفاده کنید.`
                        : `Hint: Solve X₁ = (Δ₁s - Δ₁₀) / f₁₁ keeping upward displacements (+) and downward settlements (-).`}
                  </span>
                </div>
              )}

              {fmQuizRevealed && (
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  <RichMathText
                    text={
                      fmMode === 'propped_udl'
                        ? `$X_1 = \\frac{\\Delta_{1s} - \\Delta_{10}}{f_{11}} = \\frac{(${fmRes.delta1s_mm.toFixed(2)}) - (${fmRes.delta10_mm.toFixed(2)})}{${fmRes.f11_mmPerKN.toFixed(4)}} = ${fmRes.redundantX1_kN.toFixed(2)}\\;\\text{kN}$`
                        : `حل دستگاه متقارن $[F]\\{X\\}=\\{\\Delta_s - \\Delta_0\\}$ می‌دهد: $X_1 = R_B = ${fmRes.redundantX1_kN.toFixed(2)}\\;\\text{kN}$ و $X_2 = R_C = ${(fmRes.redundantX2_kN ?? 0).toFixed(2)}\\;\\text{kN}$.`
                    }
                  />
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: SLOPE-DEFLECTION PORTAL FRAME WITH SWAY & Ib/Ic RATIO (Labs 7 & 11)
      ====================================================================== */}
      {activeTab === 'slope_deflection_sway' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Controls */}
          <div className="lg:col-span-4 space-y-3 bg-slate-50/70 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-xs">
            <div className="font-bold text-teal-800 dark:text-teal-300">
              {t('تنظیمات قاب نامعین ۳درجه‌آزادی (ABCD)', '3-DOF Indeterminate Sway Frame Controls')}
            </div>

            <div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {uiLang === 'fa' ? 'نسبت سختی تیر به ستون (Ib / Ic)' : 'Beam-to-Column Stiffness Ratio (Ib / Ic)'}
                </span>
                <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                  {pfRatioIbIc.toFixed(2)}×
                </span>
              </div>
              <input
                type="range"
                min={0.25}
                max={4.0}
                step={0.25}
                value={pfRatioIbIc}
                onChange={(e) => setPfRatioIbIc(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </div>

            <div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {uiLang === 'fa' ? 'بار جانبی باد/زلزله در B (Fh)' : 'Lateral Load at Knee B (Fh)'}
                </span>
                <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">
                  {pfFh.toFixed(0)} kN
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={4}
                value={pfFh}
                onChange={(e) => setPfFh(Number(e.target.value))}
                className="w-full accent-rose-600"
              />
            </div>

            <div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {uiLang === 'fa' ? 'بار گسترده شاه‌تیر w (kN/m)' : 'Girder UDL w (kN/m)'}
                </span>
                <span dir="ltr" className="font-mono-tabular font-bold text-amber-700 dark:text-amber-400">
                  {pfW.toFixed(0)} kN/m
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                step={2}
                value={pfW}
                onChange={(e) => setPfW(Number(e.target.value))}
                className="w-full accent-amber-600"
              />
            </div>

            <div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {uiLang === 'fa' ? 'نشست پایه راست D (mm ↓)' : 'Right Base D Settlement (mm ↓)'}
                </span>
                <span dir="ltr" className="font-mono-tabular font-bold text-violet-700 dark:text-violet-400">
                  {pfSettleD.toFixed(0)} mm
                </span>
              </div>
              <input
                type="range"
                min={-15}
                max={30}
                step={1}
                value={pfSettleD}
                onChange={(e) => setPfSettleD(Number(e.target.value))}
                className="w-full accent-violet-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">L (m)</span>
                  <span dir="ltr" className="font-mono-tabular font-bold">{pfL.toFixed(1)}</span>
                </div>
                <input type="range" min={4} max={10} step={0.5} value={pfL} onChange={(e) => setPfL(Number(e.target.value))} className="w-full accent-sky-600" />
              </div>
              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">h (m)</span>
                  <span dir="ltr" className="font-mono-tabular font-bold">{pfH.toFixed(1)}</span>
                </div>
                <input type="range" min={3} max={7} step={0.5} value={pfH} onChange={(e) => setPfH(Number(e.target.value))} className="w-full accent-sky-600" />
              </div>
            </div>

            {/* Segment Selector Cards */}
            <div className="space-y-1.5 pt-1">
              {pfRes.segments.map((seg) => (
                <button
 key={seg.id}
 type="button"
 onClick={() => setSelectedPfSeg(seg.id)}
 className={`w-full text-start px-3 py-2 rounded-xl border font-bold cursor-pointer flex items-center justify-between ${
 selectedPfSeg === seg.id
 ? 'bg-sky-700 border-sky-700 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                  <span>{uiLang === 'fa' ? seg.labelFa : seg.labelEn}</span>
                  <span dir="ltr" className="font-mono-tabular">
                    |M|max={seg.maxAbsMoment_kNm.toFixed(1)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive SVG + Inspector */}
          <div className="lg:col-span-8 space-y-3.5">
            {(() => {
              const swayPx = Math.max(-28, Math.min(36, pfRes.swayDelta_mm * 1.4));
              const settlePx = Math.max(-14, Math.min(20, pfSettleD * 0.6));
              return (
                <svg
                  viewBox="0 0 540 245"
                  className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
                >
                  <defs>
                    <marker id={arrBlue} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                      <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0284c7" />
                    </marker>
                  </defs>
                  <text x="16" y="20" fontSize="10.5" fontWeight="700" fill="#0f766e">
                    {uiLang === 'fa'
                      ? 'قاب نامعین ABCD (کلیلک روی اعضا) — خط‌چین: مدل اولیه | پیوسته: تغییرشکل سوی + نشست'
                      : 'Indeterminate Frame ABCD (Click Members) — Dashed: Undeformed | Solid: Deformed Sway Shape'}
                  </text>

                  {/* Undeformed frame */}
                  <polyline
                    points="135,190 135,70 405,70 405,190"
                    fill="none"
                    stroke="#cbd5e1"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />

                  {/* Deformed clickable segments */}
                  <path
                    d={`M 135 190 C 135 140 ${135 + swayPx * 0.65} 115 ${135 + swayPx} 70`}
                    fill="none"
                    stroke={selectedPfSeg === 'left_col' ? '#007AFF' : '#0f766e'}
                    strokeWidth={selectedPfSeg === 'left_col' ? 5 : 3.5}
                    onClick={() => setSelectedPfSeg('left_col')}
                    style={{ cursor: 'pointer' }}
                  />
                  <path
                    d={`M ${135 + swayPx} 70 Q ${270 + swayPx} ${70 + (pfW > 0 ? 18 : 0) + settlePx * 0.5} ${405 + swayPx} ${70 + settlePx}`}
                    fill="none"
                    stroke={selectedPfSeg === 'girder' ? '#007AFF' : '#0284c7'}
                    strokeWidth={selectedPfSeg === 'girder' ? 5 : 3.8}
                    onClick={() => setSelectedPfSeg('girder')}
                    style={{ cursor: 'pointer' }}
                  />
                  <path
                    d={`M 405 ${190 + settlePx} C 405 ${140 + settlePx} ${405 + swayPx * 0.65} ${115 + settlePx} ${405 + swayPx} ${70 + settlePx}`}
                    fill="none"
                    stroke={selectedPfSeg === 'right_col' ? '#007AFF' : '#0f766e'}
                    strokeWidth={selectedPfSeg === 'right_col' ? 5 : 3.5}
                    onClick={() => setSelectedPfSeg('right_col')}
                    style={{ cursor: 'pointer' }}
                  />

                  {/* Fixed supports */}
                  <rect x="119" y="190" width="32" height="7" fill="#334155" />
                  <rect x="389" y={190 + settlePx} width="32" height="7" fill="#334155" />

                  {/* Lateral arrow Fh */}
                  {pfFh !== 0 && (
                    <>
                      <line x1="65" y1="70" x2="128" y2="70" stroke="#e11d48" strokeWidth="2.4" markerEnd={`url(#${arrBlue})`} />
                      <text x="64" y="61" fontSize="9.5" fontWeight="700" fill="#e11d48">Fh={pfFh}kN</text>
                    </>
                  )}

                  {/* Node labels & Moment annotations */}
                  <text x="115" y="182" fontSize="8.8" fontWeight="700" fill="#334155">M_AB={pfRes.mAB_kNm.toFixed(1)}</text>
                  <text x={140 + swayPx} y="56" fontSize="8.8" fontWeight="700" fill="#0284c7">B: M_BA={pfRes.mBA_kNm.toFixed(1)}</text>
                  <text x={355 + swayPx} y={56 + settlePx} fontSize="8.8" fontWeight="700" fill="#0284c7">C: M_CD={pfRes.mCD_kNm.toFixed(1)}</text>
                  <text x="412" y={182 + settlePx} fontSize="8.8" fontWeight="700" fill="#334155">M_DC={pfRes.mDC_kNm.toFixed(1)}</text>

                  <text x="270" y="232" textAnchor="middle" fontSize="9" fontWeight="600" fill="#475569">
                    {`Δ = ${pfRes.swayDelta_mm.toFixed(2)} mm | θB = ${pfRes.thetaB_mrad.toFixed(3)} mrad | θC = ${pfRes.thetaC_mrad.toFixed(3)} mrad | Residual = ${pfRes.maxJointResidual_kNm.toExponential(1)}`}
                  </text>
                </svg>
              );
            })()}

            <div className="rounded-xl border border-sky-200 dark:border-sky-900/60 bg-slate-50/80 dark:bg-[#0B1722] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                  <Compass className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                  <span>{uiLang === 'fa' ? activePfSegment.labelFa : activePfSegment.labelEn}</span>
                </div>
                <span dir="ltr" className="font-mono-tabular text-teal-700 dark:text-teal-400">
                  M_i={activePfSegment.mStart_CCW_kNm.toFixed(2)} | M_j={activePfSegment.mEnd_CCW_kNm.toFixed(2)} kN·m (CCW+)
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText text={uiLang === 'fa' ? activePfSegment.noteFa : activePfSegment.noteEn} />
              </p>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 3: HARDY CROSS 3-SPAN INTERACTIVE TABLE + EXACT COMPARISON
      ====================================================================== */}
      {activeTab === 'hardy_cross_table' && (
        <div className="space-y-4">
          {/* Controls bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50/70 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-xs">
            <div className="space-y-2">
              <div className="font-bold text-slate-800 dark:text-slate-200">
                {uiLang === 'fa' ? 'تکیه‌گاه‌های بیرونی (A و D)' : 'Outer Supports (A & D)'}
              </div>
              <div className="flex gap-1.5">
                {(['fixed', 'pinned'] as const).map((st) => (
                  <button
 key={st}
 type="button"
 onClick={() => setHcSupA(st)}
 className={`flex-1 py-1.5 rounded-lg border font-bold cursor-pointer ${
 hcSupA === st
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700'
 }`}
 >
                    A: {st === 'fixed' ? (uiLang === 'fa' ? 'گیردار' : 'Fixed') : uiLang === 'fa' ? 'مفصلی' : 'Pinned'}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                {(['fixed', 'pinned'] as const).map((st) => (
                  <button
 key={st}
 type="button"
 onClick={() => setHcSupD(st)}
 className={`flex-1 py-1.5 rounded-lg border font-bold cursor-pointer ${
 hcSupD === st
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700'
 }`}
 >
                    D: {st === 'fixed' ? (uiLang === 'fa' ? 'گیردار' : 'Fixed') : uiLang === 'fa' ? 'مفصلی (۳/۴)' : 'Pinned (3/4)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div>
                <div className="flex justify-between">
                  <span className="font-semibold">I₁ / I₂ / I₃</span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">
                    {hcI1.toFixed(1)} : {hcI2.toFixed(1)} : {hcI3.toFixed(1)}
                  </span>
                </div>
                <input type="range" min={0.5} max={3} step={0.25} value={hcI1} onChange={(e) => setHcI1(Number(e.target.value))} className="w-full accent-sky-600" />
                <input type="range" min={0.5} max={3} step={0.25} value={hcI2} onChange={(e) => setHcI2(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
            </div>

            <div className="space-y-2">
              <div>
                <div className="flex justify-between">
                  <span className="font-semibold">w₁ (kN/m)</span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-amber-700">{hcW1} kN/m</span>
                </div>
                <input type="range" min={0} max={40} step={2} value={hcW1} onChange={(e) => setHcW1(Number(e.target.value))} className="w-full accent-amber-600" />
              </div>
              <div>
                <div className="flex justify-between">
                  <span className="font-semibold">P₂ (kN) | w₃ (kN/m)</span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-rose-700">{hcP2} | {hcW3}</span>
                </div>
                <input type="range" min={0} max={90} step={4} value={hcP2} onChange={(e) => setHcP2(Number(e.target.value))} className="w-full accent-rose-600" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {uiLang === 'fa' ? `تعداد چرخه‌ها: ${hcCycles}` : `Cycles: ${hcCycles}`}
                </span>
                <button
 type="button"
 onClick={() => setHcCycles((c) => (c >= 8 ? 1 : c + 1))}
 className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-700 text-white font-bold cursor-pointer hover:bg-sky-800"
 >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{uiLang === 'fa' ? 'چرخه بعدی' : 'Next Cycle'}</span>
                </button>
              </div>
              <input type="range" min={1} max={8} step={1} value={hcCycles} onChange={(e) => setHcCycles(Number(e.target.value))} className="w-full accent-sky-600" />
              <div className="text-[11px] text-slate-600 dark:text-slate-400">
                <RichMathText
                  text={`حداکثر اختلاف با حل دقیق شیب–افت: $${hcRes.maxDiffFromExact_kNm.toFixed(3)}\\;\\text{kN}\\cdot\\text{m}$`}
                />
              </div>
            </div>
          </div>

          {/* Hardy Cross Cycle Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-center border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-[#0B1722] text-slate-800 dark:text-slate-200 font-bold border-b border-slate-200 dark:border-slate-800">
                  <th className="p-2.5 text-start">{uiLang === 'fa' ? 'مرحله / گره' : 'Step / End'}</th>
                  <th className="p-2.5">AB</th>
                  <th className="p-2.5">BA</th>
                  <th className="p-2.5">BC</th>
                  <th className="p-2.5">CB</th>
                  <th className="p-2.5">CD</th>
                  <th className="p-2.5">DC</th>
                  <th className="p-2.5">{uiLang === 'fa' ? 'نامتعادلی' : 'Residual'}</th>
                </tr>
              </thead>
              <tbody dir="ltr" className="font-mono-tabular divide-y divide-slate-100 dark:divide-slate-800">
                <tr className="bg-sky-50/60 dark:bg-sky-950/20 font-bold text-sky-900 dark:text-sky-200">
                  <td className="p-2 text-start font-sans">{uiLang === 'fa' ? 'ضریب توزیع (DF)' : 'Dist. Factor (DF)'}</td>
                  <td className="p-2">{hcSupA === 'fixed' ? '0.000' : '1.000'}</td>
                  <td className="p-2">{hcRes.dfBA.toFixed(3)}</td>
                  <td className="p-2">{hcRes.dfBC.toFixed(3)}</td>
                  <td className="p-2">{hcRes.dfCB.toFixed(3)}</td>
                  <td className="p-2">{hcRes.dfCD.toFixed(3)}</td>
                  <td className="p-2">{hcSupD === 'fixed' ? '0.000' : '1.000'}</td>
                  <td className="p-2">—</td>
                </tr>
                <tr className="bg-amber-50/50 dark:bg-amber-950/15 font-semibold">
                  <td className="p-2 text-start font-sans">{uiLang === 'fa' ? 'لنگر گیرداری (FEM)' : 'Initial FEM'}</td>
                  <td className="p-2">{hcRes.femInitial.AB.toFixed(2)}</td>
                  <td className="p-2">{hcRes.femInitial.BA.toFixed(2)}</td>
                  <td className="p-2">{hcRes.femInitial.BC.toFixed(2)}</td>
                  <td className="p-2">{hcRes.femInitial.CB.toFixed(2)}</td>
                  <td className="p-2">{hcRes.femInitial.CD.toFixed(2)}</td>
                  <td className="p-2">{hcRes.femInitial.DC.toFixed(2)}</td>
                  <td className="p-2 text-rose-700 dark:text-rose-400">
                    {Math.max(
                      Math.abs(hcRes.femInitial.BA + hcRes.femInitial.BC),
                      Math.abs(hcRes.femInitial.CB + hcRes.femInitial.CD)
                    ).toFixed(2)}
                  </td>
                </tr>
                {hcRes.cycles.map((row) => (
                  <React.Fragment key={row.cycle}>
                    <tr>
                      <td className="p-2 text-start font-sans font-semibold text-teal-800 dark:text-teal-300">
                        {uiLang === 'fa' ? `بالانس چرخه ${row.cycle}` : `Cycle ${row.cycle} Bal.`}
                      </td>
                      <td className="p-2 text-slate-400">0.00</td>
                      <td className="p-2">{row.distBA.toFixed(2)}</td>
                      <td className="p-2">{row.distBC.toFixed(2)}</td>
                      <td className="p-2">{row.distCB.toFixed(2)}</td>
                      <td className="p-2">{row.distCD.toFixed(2)}</td>
                      <td className="p-2 text-slate-400">0.00</td>
                      <td className="p-2 text-slate-400">↓ CO</td>
                    </tr>
                    <tr className="bg-slate-50/60 dark:bg-[#0B1722]/60 text-violet-700 dark:text-violet-300">
                      <td className="p-2 text-start font-sans">
                        {uiLang === 'fa' ? `انتقال COF = 0.5 (${row.cycle})` : `Carry-Over (${row.cycle})`}
                      </td>
                      <td className="p-2">{row.coAB.toFixed(2)}</td>
                      <td className="p-2 text-slate-400">0.00</td>
                      <td className="p-2">{row.coCB.toFixed(2)}</td>
                      <td className="p-2">{row.coBC.toFixed(2)}</td>
                      <td className="p-2 text-slate-400">0.00</td>
                      <td className="p-2">{row.coDC.toFixed(2)}</td>
                      <td className="p-2 font-bold">{row.unbalancedMaxAfter_kNm.toFixed(2)}</td>
                    </tr>
                  </React.Fragment>
                ))}
                <tr className="bg-emerald-50 dark:bg-emerald-950/30 font-extrabold text-emerald-900 dark:text-emerald-200 border-t-2 border-emerald-300 dark:border-emerald-800">
                  <td className="p-2.5 text-start font-sans">{uiLang === 'fa' ? 'جمع هاردی کراس' : 'Hardy Cross Sum'}</td>
                  <td className="p-2.5">{hcRes.hcMoments.AB.toFixed(2)}</td>
                  <td className="p-2.5">{hcRes.hcMoments.BA.toFixed(2)}</td>
                  <td className="p-2.5">{hcRes.hcMoments.BC.toFixed(2)}</td>
                  <td className="p-2.5">{hcRes.hcMoments.CB.toFixed(2)}</td>
                  <td className="p-2.5">{hcRes.hcMoments.CD.toFixed(2)}</td>
                  <td className="p-2.5">{hcRes.hcMoments.DC.toFixed(2)}</td>
                  <td className="p-2.5">{hcRes.unbalancedFinal_kNm.toFixed(3)}</td>
                </tr>
                <tr className="bg-slate-100/80 dark:bg-slate-900/60 font-bold text-slate-800 dark:text-slate-200">
                  <td className="p-2.5 text-start font-sans flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    <span>{uiLang === 'fa' ? 'حل دقیق شیب–افت' : 'Exact Slope-Defl.'}</span>
                  </td>
                  <td className="p-2.5">{hcRes.exactSlopeDeflMoments.AB.toFixed(2)}</td>
                  <td className="p-2.5">{hcRes.exactSlopeDeflMoments.BA.toFixed(2)}</td>
                  <td className="p-2.5">{hcRes.exactSlopeDeflMoments.BC.toFixed(2)}</td>
                  <td className="p-2.5">{hcRes.exactSlopeDeflMoments.CB.toFixed(2)}</td>
                  <td className="p-2.5">{hcRes.exactSlopeDeflMoments.CD.toFixed(2)}</td>
                  <td className="p-2.5">{hcRes.exactSlopeDeflMoments.DC.toFixed(2)}</td>
                  <td className="p-2.5 text-emerald-700 dark:text-emerald-400">0.000</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Interactive Student Cycle-1 Balance Check */}
          <div className="rounded-xl border border-sky-200 dark:border-sky-900/50 bg-sky-50/40 dark:bg-sky-950/20 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-sky-900 dark:text-sky-200">
              <div className="flex items-center gap-2">
                <ArrowRight className="w-4 h-4 shrink-0" />
                <span>
                  {uiLang === 'fa'
                    ? 'آزمون تعاملی جدول توزیع: لنگرهای بالانس چرخه ۱ در گره B (Dist_BA و Dist_BC) را وارد کنید'
                    : 'Interactive Table Check: Enter Cycle-1 Balancing Moments at Joint B (Dist_BA & Dist_BC)'}
                </span>
              </div>
              <button
 type="button"
 onClick={() => setHcRevealed((v) => !v)}
 className="text-[11px] font-bold text-teal-700 dark:text-teal-400 underline cursor-pointer"
 >
                {hcRevealed
                  ? uiLang === 'fa' ? 'پنهان کردن پاسخ' : 'Hide Answer'
                  : uiLang === 'fa' ? 'نمایش فرمول چرخه ۱' : 'Reveal Cycle-1 Step'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                <span>Dist_BA:</span>
                <input
                  type="text"
                  dir="ltr"
                  value={hcInDistBA}
                  onChange={(e) => {
                    setHcInDistBA(e.target.value);
                    setHcChecked(false);
                  }}
                  placeholder="kN·m"
                  className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1722] font-mono-tabular text-slate-900 dark:text-white"
                />
              </label>
              <label className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                <span>Dist_BC:</span>
                <input
                  type="text"
                  dir="ltr"
                  value={hcInDistBC}
                  onChange={(e) => {
                    setHcInDistBC(e.target.value);
                    setHcChecked(false);
                  }}
                  placeholder="kN·m"
                  className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1722] font-mono-tabular text-slate-900 dark:text-white"
                />
              </label>
              <button
 type="button"
 onClick={() => setHcChecked(true)}
 className="px-3.5 py-1.5 rounded-lg bg-sky-700 text-white font-bold cursor-pointer hover:bg-sky-800"
 >
                {uiLang === 'fa' ? 'بررسی چرخه ۱' : 'Verify Cycle 1'}
              </button>
            </div>

            {hcChecked && hcCycle1 && (
              <div
                className={`flex items-start gap-2 text-xs font-semibold rounded-lg p-2.5 ${
                  hcBothCorrect
                    ? 'bg-emerald-100/80 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : 'bg-rose-100/80 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                }`}
              >
                {hcBothCorrect ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>
                  {hcBothCorrect
                    ? uiLang === 'fa'
                      ? `کاملاً درست! چون لنگر نامتعادل اولیه گره B برابر ${(hcRes.femInitial.BA + hcRes.femInitial.BC).toFixed(2)} است، بالانس برابر قرینه آن تقسیم در DFها می‌شود.`
                      : `Correct! Initial unbalanced moment is balanced by -DF · (FEM_BA + FEM_BC).`
                    : uiLang === 'fa'
                      ? `راهنمایی: ابتدا جمع جبری گره B یعنی (${hcRes.femInitial.BA.toFixed(2)}) + (${hcRes.femInitial.BC.toFixed(2)}) را بیابید، سپس در منفی DF هر عضو ضرب کنید.`
                      : `Hint: Compute unbalance (FEM_BA + FEM_BC) and multiply by -DF_BA and -DF_BC.`}
                </span>
              </div>
            )}

            {hcRevealed && hcCycle1 && (
              <p className="text-xs text-slate-700 dark:text-slate-300">
                <RichMathText
                  text={`$\\Delta M_B = ${hcRes.femInitial.BA.toFixed(2)} + ${hcRes.femInitial.BC.toFixed(2)} = ${(hcRes.femInitial.BA + hcRes.femInitial.BC).toFixed(2)} \\implies \\text{Dist}_{BA} = ${hcCycle1.distBA.toFixed(2)},\\; \\text{Dist}_{BC} = ${hcCycle1.distBC.toFixed(2)}\\;\\text{kN}\\cdot\\text{m}$`}
                />
              </p>
            )}
          </div>
        </div>
      )}

      <p className="text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2.5">
        {t(
          'تذکر علمی: محاسبات بر پایه رفتار خطی–کشسان و فرض تغییرشکل‌های کوچک است و برای طراحی آیین‌نامه‌ای واقعی و ترکیب بارهای لرزه‌ای کافی نیست.',
          'Note: Based on linear-elastic small-deformation classical theory; code-compliant member sizing requires full load combinations and licensed review.'
        )}
      </p>
    </section>
  );
};
