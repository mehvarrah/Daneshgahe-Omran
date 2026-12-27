import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Grid,
  Layers,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { UniversityTabBar } from '../ui/UniversityUiPrimitives';
import { UniversityGlassButton } from '../university-glass';
import {
  analyzeNumericalConditioning,
  inspectElementStiffnessTransform,
  solveMatrixAssemblyLab,
  type MatrixAssemblyPreset,
  type MatrixElementKind,
} from '../../lib/structural/matrix_stiffness_engine';

export type MatrixLabTab =
  | 'element_transform'
  | 'global_assembly_solve'
  | 'conditioning_ill_diag';

interface MatrixStiffnessLabProps {
  langMode: LangMode;
  defaultTab?: MatrixLabTab;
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

function formatMatrixCell(val: number): string {
  if (!Number.isFinite(val)) return '0';
  const abs = Math.abs(val);
  if (abs < 1e-7) return '0';
  if (abs >= 1e6) return `${(val / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${(val / 1e3).toFixed(1)}k`;
  if (abs >= 10) return val.toFixed(1);
  return val.toFixed(2);
}

function formatSmallCoeff(val: number): string {
  if (!Number.isFinite(val)) return '0.000';
  if (Math.abs(val) < 1e-6) return '0.000';
  return val.toFixed(3);
}

export const MatrixStiffnessLab: React.FC<MatrixStiffnessLabProps> = ({
  langMode,
  defaultTab = 'element_transform',
}) => {
  const uid = useId().replace(/:/g, '');
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [activeTab, setActiveTab] = useState<MatrixLabTab>(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  // ---------------- Tab 1: Element Stiffness & Transformation ----------------
  const [elKind, setElKind] = useState<MatrixElementKind>('truss_2d');
  const [elL, setElL] = useState<number>(5.0);
  const [elAngle, setElAngle] = useState<number>(36.87);
  const [elE, setElE] = useState<number>(200);
  const [elA, setElA] = useState<number>(20);
  const [elI, setElI] = useState<number>(6000);

  // ---------------- Tab 2: Global Assembly & Solver ----------------
  const [asPreset, setAsPreset] = useState<MatrixAssemblyPreset>('truss_2bar_spring');
  const [asRatio2, setAsRatio2] = useState<number>(1.0);
  const [asAng2, setAsAng2] = useState<number>(36.87);
  const [asPx, setAsPx] = useState<number>(40);
  const [asPy, setAsPy] = useState<number>(-60);
  const [asKs, setAsKs] = useState<number>(0);
  const [asW, setAsW] = useState<number>(12);
  const [highlightMember, setHighlightMember] = useState<'none' | 'm1' | 'm2'>('m2');
  const [asQuizInput, setAsQuizInput] = useState<string>('');
  const [asQuizChecked, setAsQuizChecked] = useState<boolean>(false);
  const [asQuizRevealed, setAsQuizRevealed] = useState<boolean>(false);

  // ---------------- Tab 3: Conditioning & Ill-Conditioned Systems ----------------
  const [condLogC, setCondLogC] = useState<number>(4.0);
  const [condAng, setCondAng] = useState<number>(36.87);

  const elRes = useMemo(
    () => inspectElementStiffnessTransform(elKind, elL, elAngle, elE, elA, elI),
    [elKind, elL, elAngle, elE, elA, elI]
  );

  const asRes = useMemo(
    () => solveMatrixAssemblyLab(asPreset, asRatio2, asAng2, asPx, asPy, asKs, asW),
    [asPreset, asRatio2, asAng2, asPx, asPy, asKs, asW]
  );

  const condRes = useMemo(
    () => analyzeNumericalConditioning(condLogC, condAng),
    [condLogC, condAng]
  );

  const resetAll = () => {
    setElKind('truss_2d');
    setElL(5.0);
    setElAngle(36.87);
    setElE(200);
    setElA(20);
    setElI(6000);

    setAsPreset('truss_2bar_spring');
    setAsRatio2(1.0);
    setAsAng2(36.87);
    setAsPx(40);
    setAsPy(-60);
    setAsKs(0);
    setAsW(12);
    setHighlightMember('m2');
    setAsQuizInput('');
    setAsQuizChecked(false);
    setAsQuizRevealed(false);

    setCondLogC(4.0);
    setCondAng(36.87);
  };

  // ---------------- Tab 1 SVG Geometry ----------------
  const elSvg = useMemo(() => {
    const cx = 110;
    const cy = 128;
    const Lpx = 135;
    const rad = (elAngle * Math.PI) / 180;
    const ex = cx + Lpx * Math.cos(rad);
    const ey = cy - Lpx * Math.sin(rad);
    // local x' & y' unit indicators
    const ux = cx + 52 * Math.cos(rad);
    const uy = cy - 52 * Math.sin(rad);
    const vx = cx - 42 * Math.sin(rad);
    const vy = cy - 42 * Math.cos(rad);
    return { cx, cy, ex, ey, ux, uy, vx, vy };
  }, [elAngle]);

  // ---------------- Tab 2 Target Student Check ----------------
  const asTargetDispMm = useMemo(() => {
    if (!asRes.valid || asRes.displacementsGlobal.length === 0) return 0;
    const targetIdx = asPreset === 'truss_2bar_spring' ? 5 : 4;
    return Math.abs((asRes.displacementsGlobal[targetIdx] ?? 0) * 1000);
  }, [asRes, asPreset]);

  const asQuizNum = normalizeDigits(asQuizInput);
  const asQuizOk =
    asQuizChecked &&
    Number.isFinite(asQuizNum) &&
    Math.abs(asQuizNum - asTargetDispMm) <= Math.max(0.05, 0.04 * Math.abs(asTargetDispMm));

  // ---------------- Tab 3 Conditioning SVG ----------------
  const condSvg = useMemo(() => {
    const pts = condRes.sweep;
    const x0 = 46;
    const w = 365;
    const y0 = 188;
    const h = 148;
    const mapX = (lc: number) => x0 + (lc / 12) * w;
    const mapY = (d: number) => y0 - (Math.min(16, Math.max(0, d)) / 16) * h;
    const path = `M ${pts.map((p) => `${mapX(p.logContrast).toFixed(1)},${mapY(p.digitsLost).toFixed(1)}`).join(' L ')}`;
    return { path, mapX, mapY, x0, w, y0, h };
  }, [condRes]);

  const arrSky = `msSky_${uid}`;
  const arrTeal = `msTeal_${uid}`;
  const arrRose = `msRose_${uid}`;

  return (
    <section
      id="matrix-stiffness-lab"
      className="uni-panel p-4 sm:p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b uni-divider pb-4">
        <div className="space-y-1.5 min-w-0">
          <div className="uni-kicker flex flex-wrap items-center gap-x-2">
            <span className="uni-kicker-code" dir="ltr">DSM · [K]</span>
            <span aria-hidden="true" className="opacity-50">·</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#173B59] dark:text-[#64B5FF]">
              <Cpu className="w-3.5 h-3.5 text-[#007AFF]" />
              <span>{t('آزمایشگاه ماتریس سختی، تبدیل مختصات و مونتاژ [K]', 'Direct Stiffness Matrix & Global [K] Assembly Lab')}</span>
            </span>
          </div>
          <h2 className="uni-h2">
            {t('بازرس گام‌به‌گام [k′] ← [T]ᵀ[k′][T] ← مونتاژ [K] و راستی‌آزمایی عددی', 'Step-by-Step [k′] → [T]ᵀ[k′][T] → Global [K] Inspector & Conditioning Lab')}
          </h2>
        </div>

        <UniversityGlassButton
 size="sm"
 material="clear"
 tint={0.35}
 onClick={resetAll}
 >
          <RotateCcw className="w-3.5 h-3.5 text-[#173B59] dark:text-[#64B5FF]" />
          <span>{uiLang === 'fa' ? 'بازنشانی مقادیر' : 'Reset'}</span>
        </UniversityGlassButton>
      </div>

      {/* 3 Sub-Labs */}
      <UniversityTabBar
        tabs={[
          {
            id: 'element_transform' as const,
            label: uiLang === 'fa' ? '۱. ماتریس سختی المان [k′] و تبدیل [T]ᵀ[k′][T]' : '1. Element Stiffness [k′] & Transform [T]ᵀ[k′][T]',
          },
          {
            id: 'global_assembly_solve' as const,
            label: uiLang === 'fa' ? '۲. مونتاژ [K]، فنر (+k_s)، تفکیک [K_ff] و بازیابی نیروها' : '2. Global [K] Assembly, Spring (+k_s), [K_ff] & Recovery',
          },
          {
            id: 'conditioning_ill_diag' as const,
            label: uiLang === 'fa' ? '۳. تجزیه چولسکی LDLᵀ و تشخیص بدشرطی κ([K])' : '3. Cholesky LDLᵀ Pivots & Ill-Conditioning κ([K])',
          },
        ]}
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel={uiLang === 'fa' ? 'بخش‌های آزمایشگاه ماتریس سختی' : 'Matrix stiffness lab tabs'}
        isRtl={langMode !== 'en'}
        idPrefix="matrix-lab-tab"
      />

      {/* ===================================================================== */}
      {/* TAB 1: ELEMENT STIFFNESS [k'] & COORDINATE TRANSFORMATION [T]         */}
      {/* ===================================================================== */}
      {activeTab === 'element_transform' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Controls */}
            <div className="xl:col-span-5 uni-inset p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-teal-600" />
                  <span>{t('نوع المان و هندسه مایل', 'Element Type & Inclined Geometry')}</span>
                </div>
                <button
 type="button"
 onClick={() => {
 setElL(5);
 setElAngle(36.87);
 setElE(200);
 setElA(20);
 setElI(6000);
 }}
 className="text-[11px] font-bold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
 >
                  {uiLang === 'fa' ? 'مثلث ۳–۴–۵ (θ=36.87°)' : '3-4-5 Angle Preset'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
 type="button"
 onClick={() => setElKind('truss_2d')}
 className={`px-2.5 py-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
 elKind === 'truss_2d'
 ? 'bg-sky-600 text-white border-sky-600'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                  {uiLang === 'fa' ? 'المان خرپا 2D (۴×۴)' : '2D Truss Bar (4×4)'}
                </button>
                <button
 type="button"
 onClick={() => setElKind('frame_2d')}
 className={`px-2.5 py-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
 elKind === 'frame_2d'
 ? 'bg-sky-600 text-white border-sky-600'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                  {uiLang === 'fa' ? 'المان قاب 2D (۶×۶)' : '2D Frame Element (6×6)'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'طول عضو L (m)' : 'Length L (m)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold">{elL.toFixed(1)}</span>
                  </div>
                  <input type="range" min={1} max={10} step={0.5} value={elL} onChange={(e) => setElL(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'زاویه θ (deg)' : 'Angle θ (deg)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">{elAngle.toFixed(1)}°</span>
                  </div>
                  <input type="range" min={-90} max={90} step={1} value={elAngle} onChange={(e) => setElAngle(Number(e.target.value))} className="w-full accent-rose-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'مدول E (GPa)' : 'Modulus E (GPa)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold">{elE}</span>
                  </div>
                  <input type="range" min={50} max={300} step={10} value={elE} onChange={(e) => setElE(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'سطح مقطع A (cm²)' : 'Area A (cm²)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold">{elA}</span>
                  </div>
                  <input type="range" min={5} max={100} step={5} value={elA} onChange={(e) => setElA(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                {elKind === 'frame_2d' && (
                  <label className="space-y-1 sm:col-span-2">
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'ممان اینرسی I (cm⁴)' : 'Inertia I (cm⁴)'}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-300">{elI}</span>
                    </div>
                    <input type="range" min={1000} max={24000} step={500} value={elI} onChange={(e) => setElI(Number(e.target.value))} className="w-full accent-sky-600" />
                  </label>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {[0, 36.87, 45, 90, -53.13].map((ang) => (
                  <button
 key={ang}
 type="button"
 onClick={() => setElAngle(ang)}
 dir="ltr"
 className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-[11px] font-mono-tabular font-semibold hover:border-teal-500 cursor-pointer"
 >
                    θ={ang}°
                  </button>
                ))}
              </div>
            </div>

            {/* Visual Orientation & Key Invariants */}
            <div className="xl:col-span-7 space-y-3.5">
              <svg
                viewBox="0 0 460 220"
                className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
              >
                <defs>
                  <marker id={arrSky} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0284c7" />
                  </marker>
                  <marker id={arrTeal} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0f766e" />
                  </marker>
                  <marker id={arrRose} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
                  </marker>
                </defs>

                <text x="16" y="20" fontSize="10.2" fontWeight="700" fill="#0f766e">
                  {uiLang === 'fa' ? 'راستای محلی عضو (x′, y′) در برابر محورهای کلی سازه (X, Y)' : 'Element Local Axes (x′, y′) vs. Global Frame (X, Y)'}
                </text>

                {/* Global axes at start node */}
                <line x1={elSvg.cx - 25} y1={elSvg.cy} x2={elSvg.cx + 150} y2={elSvg.cy} stroke="#94a3b8" strokeDasharray="4 3" />
                <line x1={elSvg.cx} y1={elSvg.cy + 40} x2={elSvg.cx} y2={elSvg.cy - 95} stroke="#94a3b8" strokeDasharray="4 3" />
                <text x={elSvg.cx + 154} y={elSvg.cy + 4} fontSize="9.5" fontWeight="700" fill="#64748b">X</text>
                <text x={elSvg.cx + 5} y={elSvg.cy - 90} fontSize="9.5" fontWeight="700" fill="#64748b">Y</text>

                {/* Member Bar */}
                <line x1={elSvg.cx} y1={elSvg.cy} x2={elSvg.ex} y2={elSvg.ey} stroke="#0f766e" strokeWidth="5" strokeLinecap="round" />

                {/* Local vectors */}
                <line x1={elSvg.cx} y1={elSvg.cy} x2={elSvg.ux} y2={elSvg.uy} stroke="#0284c7" strokeWidth="2.2" markerEnd={`url(#${arrSky})`} />
                <line x1={elSvg.cx} y1={elSvg.cy} x2={elSvg.vx} y2={elSvg.vy} stroke="#e11d48" strokeWidth="2.2" markerEnd={`url(#${arrRose})`} />
                <text x={elSvg.ux + 4} y={elSvg.uy} fontSize="9.5" fontWeight="700" fill="#0284c7">x′ (u′)</text>
                <text x={elSvg.vx - 16} y={elSvg.vy - 4} fontSize="9.5" fontWeight="700" fill="#e11d48">y′ (v′)</text>

                <circle cx={elSvg.cx} cy={elSvg.cy} r="5.5" fill="#1e293b" />
                <circle cx={elSvg.ex} cy={elSvg.ey} r="5.5" fill="#1e293b" />

                {/* Direction Cosines Box */}
                <rect x="290" y="34" width="156" height="106" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
                <text x="300" y="54" fontSize="9.5" fontWeight="700" fill="#0f766e">cos θ = {elRes.cosTheta.toFixed(4)}</text>
                <text x="300" y="72" fontSize="9.5" fontWeight="700" fill="#e11d48">sin θ = {elRes.sinTheta.toFixed(4)}</text>
                <text x="300" y="92" fontSize="9.2" fill="#334155">EA/L = {Math.round(elRes.eaOverL_kNm).toLocaleString('en-US')} kN/m</text>
                <text x="300" y="110" fontSize="9.2" fill="#334155">EI = {Math.round(elRes.ei_kNm2).toLocaleString('en-US')} kN·m²</text>
                <text x="300" y="128" fontSize="8.5" fontWeight="700" fill="#0369a1">c²={ (elRes.cosTheta ** 2).toFixed(3) } · s²={ (elRes.sinTheta ** 2).toFixed(3) }</text>
              </svg>

              {/* Invariant & Verification Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 p-3">
                  <div className="text-[11px] text-teal-800 dark:text-teal-300 font-semibold">EA / L</div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-sm text-teal-900 dark:text-white">
                    {Math.round(elRes.eaOverL_kNm).toLocaleString('en-US')} kN/m
                  </div>
                </div>
                <div className="rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/60 dark:bg-sky-950/20 p-3">
                  <div className="text-[11px] text-sky-800 dark:text-sky-300 font-semibold">
                    {uiLang === 'fa' ? 'تضاد دوران θ' : 'Angle θ'}
                  </div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-sm text-sky-900 dark:text-white">
                    {elRes.angleDeg.toFixed(2)}°
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20 p-3">
                  <div className="text-[11px] text-emerald-800 dark:text-emerald-300 font-semibold">
                    {uiLang === 'fa' ? 'باقیمانده تقارن |K−Kᵀ|' : 'Symmetry |k−kᵀ|'}
                  </div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-xs text-emerald-900 dark:text-white mt-0.5">
                    {elRes.symmetryResidual.toExponential(1)}
                  </div>
                </div>
                <div className="rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50/60 dark:bg-violet-950/20 p-3">
                  <div className="text-[11px] text-violet-800 dark:text-violet-300 font-semibold">
                    {uiLang === 'fa' ? 'تعادل سطرهای صلب' : 'Rigid Row-Sum'}
                  </div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-xs text-violet-900 dark:text-white mt-0.5">
                    {elRes.translationalRowSumResidual.toExponential(1)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Live Numeric Matrices: [k'], [T], [k] = [T]^T [k'] [T] */}
          {elRes.valid && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-[11px]">
              {/* [k'] */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B1722] p-3 space-y-2 overflow-x-auto">
                <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                  <span>{uiLang === 'fa' ? '۱) ماتریس سختی محلی [k′]' : '1) Local Matrix [k′]'}</span>
                  <span dir="ltr" className="font-mono-tabular text-slate-500">kN, m</span>
                </div>
                <table dir="ltr" className="w-full font-mono-tabular border-collapse text-center">
                  <thead>
                    <tr className="text-slate-500 border-b border-slate-200 dark:border-slate-700">
                      <th className="p-1" />
                      {elRes.dofLabelsLocal.map((lbl, idx) => (
                        <th key={idx} className="p-1 font-semibold">{lbl}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {elRes.kLocal.map((row, r) => (
                      <tr key={r} className="border-b border-slate-100 dark:border-slate-800/50">
                        <td className="p-1 font-semibold text-slate-500">{elRes.dofLabelsLocal[r]}</td>
                        {row.map((val, c) => (
                          <td
                            key={c}
                            className={`p-1 ${
                              val > 1e-6
                                ? 'bg-teal-50/80 dark:bg-teal-950/30 text-teal-800 dark:text-teal-300 font-bold'
                                : val < -1e-6
                                ? 'bg-rose-50/80 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 font-bold'
                                : 'text-slate-400'
                            }`}
                          >
                            {formatMatrixCell(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* [T] */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B1722] p-3 space-y-2 overflow-x-auto">
                <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                  <span>{uiLang === 'fa' ? '۲) ماتریس تبدیل مختصات [T]' : '2) Transformation [T]'}</span>
                  <span dir="ltr" className="font-mono-tabular text-sky-700 dark:text-sky-300">{'{d′} = [T]{d}'}</span>
                </div>
                <table dir="ltr" className="w-full font-mono-tabular border-collapse text-center">
                  <thead>
                    <tr className="text-slate-500 border-b border-slate-200 dark:border-slate-700">
                      <th className="p-1" />
                      {elRes.dofLabelsGlobal.map((lbl, idx) => (
                        <th key={idx} className="p-1 font-semibold">{lbl}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {elRes.T.map((row, r) => (
                      <tr key={r} className="border-b border-slate-100 dark:border-slate-800/50">
                        <td className="p-1 font-semibold text-slate-500">{elRes.dofLabelsLocal[r]}</td>
                        {row.map((val, c) => (
                          <td
                            key={c}
                            className={`p-1 ${
                              Math.abs(val) > 1e-6
                                ? val > 0
                                  ? 'bg-sky-50/80 dark:bg-sky-950/30 text-sky-800 dark:text-sky-300 font-bold'
                                  : 'bg-amber-50/80 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 font-bold'
                                : 'text-slate-400'
                            }`}
                          >
                            {formatSmallCoeff(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* [kGlobal] */}
              <div className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/30 dark:bg-[#0B1722] p-3 space-y-2 overflow-x-auto">
                <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                  <span>{uiLang === 'fa' ? '۳) ماتریس کلی [k] = [T]ᵀ[k′][T]' : '3) Global [k] = [T]ᵀ[k′][T]'}</span>
                  <span dir="ltr" className="font-mono-tabular text-emerald-700 dark:text-emerald-300">k = kᵀ</span>
                </div>
                <table dir="ltr" className="w-full font-mono-tabular border-collapse text-center">
                  <thead>
                    <tr className="text-slate-500 border-b border-slate-200 dark:border-slate-700">
                      <th className="p-1" />
                      {elRes.dofLabelsGlobal.map((lbl, idx) => (
                        <th key={idx} className="p-1 font-semibold">{lbl}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {elRes.kGlobal.map((row, r) => (
                      <tr key={r} className="border-b border-slate-100 dark:border-slate-800/50">
                        <td className="p-1 font-semibold text-slate-500">{elRes.dofLabelsGlobal[r]}</td>
                        {row.map((val, c) => (
                          <td
                            key={c}
                            className={`p-1 ${
                              val > 1e-6
                                ? 'bg-teal-50/90 dark:bg-teal-950/35 text-teal-800 dark:text-teal-300 font-bold'
                                : val < -1e-6
                                ? 'bg-rose-50/90 dark:bg-rose-950/35 text-rose-700 dark:text-rose-300 font-bold'
                                : 'text-slate-400'
                            }`}
                          >
                            {formatMatrixCell(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: GLOBAL [K] SCATTER-ADD ASSEMBLY, SPRINGS, [K_ff] & PARITY CHECK */}
      {/* ===================================================================== */}
      {activeTab === 'global_assembly_solve' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Controls */}
            <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3.5">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Grid className="w-3.5 h-3.5 text-teal-600" />
                <span>{t('مدل سازه، بارگذاری و سختی فنر تکیه‌گاهی', 'Structural Model, Nodal/UDL Loads & Elastic Spring (+k_s)')}</span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
 type="button"
 onClick={() => {
 setAsPreset('truss_2bar_spring');
 setAsPx(40);
 setAsPy(-60);
 }}
 className={`px-2.5 py-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
 asPreset === 'truss_2bar_spring'
 ? 'bg-sky-600 text-white border-sky-600'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                  {uiLang === 'fa' ? 'خرپای ۲ میله + فنر (۶×۶)' : '2-Bar Truss + Spring (6×6)'}
                </button>
                <button
 type="button"
 onClick={() => {
 setAsPreset('frame_beam_portal');
 setAsPx(0);
 setAsPy(-20);
 }}
 className={`px-2.5 py-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
 asPreset === 'frame_beam_portal'
 ? 'bg-sky-600 text-white border-sky-600'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                  {uiLang === 'fa' ? 'تیر پیوسته ۲ دهانه + UDL (۹×۹)' : '2-Span Beam + UDL (9×9)'}
                </button>
              </div>

              {/* Member scatter-add highlighter */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  {uiLang === 'fa' ? 'هایلایت نگاشت عضو در ماتریس [K] کل:' : 'Highlight Member Scatter-Add Footprint in Global [K]:'}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'm1' as const, fa: 'عضو ۱ (M1/E1)', en: 'Member 1' },
                    { id: 'm2' as const, fa: 'عضو ۲ (M2/E2)', en: 'Member 2' },
                    { id: 'none' as const, fa: 'کل سیستم [K]', en: 'All Combined' },
                  ].map((opt) => (
                    <button
 key={opt.id}
 type="button"
 onClick={() => setHighlightMember(opt.id)}
 className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
 highlightMember === opt.id
 ? 'bg-violet-700 text-white border-violet-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                      {uiLang === 'fa' ? opt.fa : opt.en}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span>{uiLang === 'fa' ? 'نسبت سختی عضو ۲ (k₂/k₁)' : 'Member 2 Stiffness Ratio'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold">{asRatio2.toFixed(2)}</span>
                  </div>
                  <input type="range" min={0.25} max={4} step={0.25} value={asRatio2} onChange={(e) => setAsRatio2(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                {asPreset === 'truss_2bar_spring' ? (
                  <label className="space-y-1">
                    <div className="flex justify-between">
                      <span>{uiLang === 'fa' ? 'زاویه عضو مایل ۲ (°)' : 'Inclined Angle θ₂ (°)'}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold">{asAng2.toFixed(1)}°</span>
                    </div>
                    <input type="range" min={15} max={75} step={1} value={asAng2} onChange={(e) => setAsAng2(Number(e.target.value))} className="w-full accent-teal-600" />
                  </label>
                ) : (
                  <label className="space-y-1">
                    <div className="flex justify-between">
                      <span>{uiLang === 'fa' ? 'بار گسترده دهانه ۱ w (kN/m)' : 'Span 1 UDL w (kN/m)'}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">{asW}</span>
                    </div>
                    <input type="range" min={0} max={40} step={2} value={asW} onChange={(e) => setAsW(Number(e.target.value))} className="w-full accent-rose-600" />
                  </label>
                )}

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span>{uiLang === 'fa' ? 'بار افقی گره Px (kN)' : 'Nodal Load Px (kN)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">{asPx}</span>
                  </div>
                  <input type="range" min={-100} max={100} step={10} value={asPx} onChange={(e) => setAsPx(Number(e.target.value))} className="w-full accent-rose-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span>{uiLang === 'fa' ? 'بار قائم گره Py (kN)' : 'Nodal Load Py (kN)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">{asPy}</span>
                  </div>
                  <input type="range" min={-150} max={50} step={10} value={asPy} onChange={(e) => setAsPy(Number(e.target.value))} className="w-full accent-rose-600" />
                </label>

                <label className="space-y-1 sm:col-span-2">
                  <div className="flex justify-between">
                    <span>{uiLang === 'fa' ? 'سختی فنر قائم گره آزاد k_s (kN/m)' : 'Elastic Support Spring k_s (kN/m)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-amber-700 dark:text-amber-300">
                      {asKs.toLocaleString('en-US')}
                    </span>
                  </div>
                  <input type="range" min={0} max={50000} step={2500} value={asKs} onChange={(e) => setAsKs(Number(e.target.value))} className="w-full accent-amber-600" />
                </label>
              </div>
            </div>

            {/* Right: Structural Schematic + Audits */}
            <div className="xl:col-span-7 space-y-3.5">
              {!asRes.valid ? (
                <div className="rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/40 p-4 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{uiLang === 'fa' ? asRes.errorFa : asRes.errorEn}</span>
                </div>
              ) : (
                <>
                  {/* Schematic SVG */}
                  <svg viewBox="0 0 460 190" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
                    {asPreset === 'truss_2bar_spring' ? (
                      <>
                        <text x="16" y="18" fontSize="10" fontWeight="700" fill="#0f766e">
                          {uiLang === 'fa' ? 'مدل خرپای ۲ عضوی: عضو ۱ (A–C) + عضو ۲ (B–C) + فنر k_s در گره C' : '2-Bar Truss Assembly: Member 1 (A–C) + Member 2 (B–C) + Spring k_s at C'}
                        </text>
                        <line x1="85" y1="145" x2="310" y2="145" stroke={highlightMember === 'm1' ? '#0f766e' : '#334155'} strokeWidth={highlightMember === 'm1' ? '4.5' : '3'} />
                        <line x1="85" y1="45" x2="310" y2="145" stroke={highlightMember === 'm2' ? '#7c3aed' : '#0284c7'} strokeWidth={highlightMember === 'm2' ? '4.5' : '3'} />
                        <circle cx="85" cy="145" r="5" fill="#1e293b" />
                        <circle cx="85" cy="45" r="5" fill="#1e293b" />
                        <circle cx="310" cy="145" r="5.5" fill="#e11d48" />
                        <text x="64" y="150" fontSize="9.5" fontWeight="700" fill="#475569">A (Pin)</text>
                        <text x="64" y="48" fontSize="9.5" fontWeight="700" fill="#475569">B (Pin)</text>
                        <text x="322" y="142" fontSize="9.5" fontWeight="700" fill="#e11d48">C (Free DOF 5,6)</text>
                        {asKs > 0 && (
                          <text x="310" y="176" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#007AFF">
                            Spring +k_s = {asKs} kN/m
                          </text>
                        )}
                      </>
                    ) : (
                      <>
                        <text x="16" y="18" fontSize="10" fontWeight="700" fill="#0f766e">
                          {uiLang === 'fa' ? 'تیر پیوسته ۲ دهانه: المان ۱–۲ (با UDL w) + المان ۲–۳ + فنر k_s در گره ۲' : '2-Span Beam: Element 1–2 (UDL w) + Element 2–3 + Spring k_s at Node 2'}
                        </text>
                        <rect x="64" y="80" width="8" height="44" fill="#334155" />
                        <line x1="72" y1="102" x2="250" y2="102" stroke={highlightMember === 'm1' ? '#0f766e' : '#334155'} strokeWidth={highlightMember === 'm1' ? '5' : '3.5'} />
                        <line x1="250" y1="102" x2="395" y2="102" stroke={highlightMember === 'm2' ? '#7c3aed' : '#0284c7'} strokeWidth={highlightMember === 'm2' ? '5' : '3.5'} />
                        <polygon points="395,102 387,120 403,120" fill="#1e293b" />
                        <circle cx="250" cy="102" r="5" fill="#e11d48" />
                        <text x="58" y="72" fontSize="9.5" fontWeight="700" fill="#475569">1 (Fixed)</text>
                        <text x="225" y="72" fontSize="9.5" fontWeight="700" fill="#e11d48">2 (Free u₂x,u₂y,θ₂)</text>
                        <text x="380" y="72" fontSize="9.5" fontWeight="700" fill="#475569">3 (Pin, θ₃)</text>
                        {asW > 0 && (
                          <text x="160" y="90" textAnchor="middle" fontSize="9" fontWeight="700" fill="#be123c">w = {asW} kN/m</text>
                        )}
                        {asKs > 0 && (
                          <text x="250" y="138" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#007AFF">
                            Spring +k_s = {asKs} kN/m (K₅₅)
                          </text>
                        )}
                      </>
                    )}
                  </svg>

                  {/* Parity & Audit Metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/30 p-3">
                      <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{uiLang === 'fa' ? 'همخوانی solveFrame2D' : 'solveFrame2D Parity'}</span>
                      </div>
                      <div dir="ltr" className="font-mono-tabular font-bold text-xs text-emerald-900 dark:text-white mt-1">
                        Δmax = {asRes.frame2dMaxDispDiff_mm.toExponential(2)} mm
                      </div>
                    </div>

                    <div className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 p-3">
                      <div className="text-[11px] font-semibold text-teal-800 dark:text-teal-300">
                        {uiLang === 'fa' ? 'باقیمانده تعادل کل' : 'Equilibrium Residual'}
                      </div>
                      <div dir="ltr" className="font-mono-tabular font-bold text-xs text-teal-900 dark:text-white mt-1">
                        max = {Math.max(Math.abs(asRes.eqResidualFx_kN), Math.abs(asRes.eqResidualFy_kN), Math.abs(asRes.eqResidualMz_kNm)).toExponential(1)}
                      </div>
                    </div>

                    <div className="rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/60 dark:bg-sky-950/20 p-3">
                      <div className="text-[11px] font-semibold text-sky-800 dark:text-sky-300">
                        {uiLang === 'fa' ? 'تراز انرژی |U − We|' : 'Energy |U − We|'}
                      </div>
                      <div dir="ltr" className="font-mono-tabular font-bold text-xs text-sky-900 dark:text-white mt-1">
                        {asRes.energyAuditDiff_kJ.toExponential(1)} kJ
                      </div>
                    </div>

                    <div className="rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50/60 dark:bg-violet-950/20 p-3">
                      <div className="text-[11px] font-semibold text-violet-800 dark:text-violet-300">
                        {uiLang === 'fa' ? 'عدد شرطی κ([K_ff])' : 'Cond. Number κ([K_ff])'}
                      </div>
                      <div dir="ltr" className="font-mono-tabular font-bold text-xs text-violet-900 dark:text-white mt-1">
                        {asRes.conditionNumberEst.toFixed(1)}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Interactive Global [K] Matrix + Free/Restrained Partition + Student Check */}
          {asRes.valid && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B1722] p-4 space-y-2.5 overflow-x-auto">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {uiLang === 'fa'
                      ? `ماتریس سختی مونتاژشده کل [K] (${asRes.globalK.length}×${asRes.globalK.length}) — پس‌زمینه رنگی نشان‌دهنده محل جمع عضو(ها) و فنر +k_s`
                      : `Assembled Global Stiffness [K] (${asRes.globalK.length}×${asRes.globalK.length}) — Color & Badges Track Scatter-Add + Spring (+k_s)`}
                  </span>
                  <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                    <span className="px-2 py-0.5 rounded bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-200">M1/E1</span>
                    <span className="px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-900/50 text-sky-800 dark:text-sky-200">M2/E2</span>
                    <span className="px-2 py-0.5 rounded bg-violet-100 dark:bg-violet-900/50 text-violet-800 dark:text-violet-200">M1 + M2 Shared</span>
                    <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200">+k_s Spring</span>
                  </div>
                </div>

                <table dir="ltr" className="w-full text-[11px] font-mono-tabular border-collapse text-center">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                      <th className="p-1.5 text-left">DOF</th>
                      {asRes.dofLabels.map((lbl, idx) => (
                        <th key={idx} className="p-1.5 font-bold">
                          {lbl}
                          <span className={`ms-1 text-[9px] px-1 rounded ${asRes.isRestrained[idx] ? 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300' : 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300'}`}>
                            {asRes.isRestrained[idx] ? 'R' : 'F'}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {asRes.globalK.map((row, r) => {
                      const inM1R = asRes.members[0]?.dofIndicesGlobal.includes(r);
                      const inM2R = asRes.members[1]?.dofIndicesGlobal.includes(r);
                      return (
                        <tr key={r} className="border-b border-slate-100 dark:border-slate-800/60">
                          <td className="p-1.5 font-bold text-left text-slate-700 dark:text-slate-200">
                            {asRes.dofLabels[r]}
                          </td>
                          {row.map((val, c) => {
                            const inM1 = inM1R && asRes.members[0]?.dofIndicesGlobal.includes(c);
                            const inM2 = inM2R && asRes.members[1]?.dofIndicesGlobal.includes(c);
                            const isSpring = r === c && (asRes.springContribDiag[r] ?? 0) > 0;
                            let cellBg = 'bg-white dark:bg-[#122333] text-slate-500';
                            if (highlightMember === 'm1' && inM1) {
                              cellBg = 'bg-teal-100 dark:bg-teal-950/60 text-teal-900 dark:text-teal-200 font-bold';
                            } else if (highlightMember === 'm2' && inM2) {
                              cellBg = 'bg-sky-100 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200 font-bold';
                            } else if (highlightMember === 'none') {
                              if (inM1 && inM2) cellBg = 'bg-violet-100 dark:bg-violet-950/50 text-violet-900 dark:text-violet-200 font-bold';
                              else if (inM1) cellBg = 'bg-teal-50 dark:bg-teal-950/35 text-teal-900 dark:text-teal-200';
                              else if (inM2) cellBg = 'bg-sky-50 dark:bg-sky-950/35 text-sky-900 dark:text-sky-200';
                            }
                            if (isSpring) cellBg += ' ring-2 ring-inset ring-amber-500';
                            return (
                              <td key={c} className={`p-1.5 border border-slate-100 dark:border-slate-800 ${cellBg}`}>
                                {formatMatrixCell(val)}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Nodal Displacements, Support Reactions & Recovered Member End Forces */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2">
                  <div className="font-bold text-slate-900 dark:text-white">
                    {uiLang === 'fa' ? 'تغییرمکان گره‌های آزاد {d_f}' : 'Solved Free Displacements {d_f}'}
                  </div>
                  <div dir="ltr" className="space-y-1 font-mono-tabular">
                    {asRes.freeDofIndices.map((idx) => {
                      const lbl = asRes.dofLabels[idx];
                      const isRot = lbl.includes('θ');
                      const val = (asRes.displacementsGlobal[idx] ?? 0) * 1000;
                      return (
                        <div key={idx} className="flex justify-between border-b border-slate-200/70 dark:border-slate-800 py-1">
                          <span className="font-bold text-slate-700 dark:text-slate-300">{lbl}</span>
                          <span className="font-bold text-teal-800 dark:text-teal-300">
                            {val.toFixed(3)} {isRot ? 'mrad' : 'mm'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2">
                  <div className="font-bold text-slate-900 dark:text-white">
                    {uiLang === 'fa' ? 'واکنش‌های تکیه‌گاهی {R}' : 'Support Reactions {R}'}
                  </div>
                  <div dir="ltr" className="space-y-1 font-mono-tabular">
                    {asRes.restrainedDofIndices.map((idx) => {
                      const lbl = asRes.dofLabels[idx];
                      const isMom = lbl.includes('θ');
                      const val = asRes.reactionsGlobal[idx] ?? 0;
                      return (
                        <div key={idx} className="flex justify-between border-b border-slate-200/70 dark:border-slate-800 py-1">
                          <span className="font-bold text-slate-700 dark:text-slate-300">{lbl}</span>
                          <span className="font-bold text-sky-800 dark:text-sky-300">
                            {val.toFixed(2)} {isMom ? 'kN·m' : 'kN'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2">
                  <div className="font-bold text-slate-900 dark:text-white">
                    {uiLang === 'fa' ? 'نیروهای داخلی اعضا {q′}' : 'Recovered Member Forces {q′}'}
                  </div>
                  <div className="space-y-1.5 text-[11px]">
                    {asRes.members.map((m) => (
                      <div key={m.id} className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2 space-y-1">
                        <div className="font-bold text-teal-800 dark:text-teal-300">
                          {uiLang === 'fa' ? m.labelFa : m.labelEn}
                        </div>
                        <div dir="ltr" className="font-mono-tabular text-slate-700 dark:text-slate-200">
                          {asPreset === 'truss_2bar_spring' ? (
                            <span>
                              N = {m.axialForce_kN >= 0 ? '+' : ''}{m.axialForce_kN.toFixed(2)} kN ({m.axialForce_kN >= 0 ? 'Tension +T' : 'Compression −C'})
                            </span>
                          ) : (
                            <span>
                              V₁={m.localEndForces[1]?.toFixed(1)}, M₁={m.localEndForces[2]?.toFixed(1)}, V₂={m.localEndForces[4]?.toFixed(1)}, M₂={m.localEndForces[5]?.toFixed(1)}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Student Self-Check */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2 text-xs">
                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-sky-600" />
                  <span>
                    {t(
                      `تمرین محاسبه: با حل [K_ff]{d_f}={F_f} و لحاظ فنر k_s=${asKs}، بزرگی تغییرمکان قائم گره آزاد (${asPreset === 'truss_2bar_spring' ? '|uCy|' : '|u2y|'}) بر حسب mm چند است؟`,
                      `Self-Check: Solve [K_ff]{d_f}={F_f} (with k_s=${asKs}) and enter |${asPreset === 'truss_2bar_spring' ? 'uCy' : 'u2y'}| in mm:`
                    )}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={asQuizInput}
                    onChange={(e) => {
                      setAsQuizInput(e.target.value);
                      setAsQuizChecked(false);
                    }}
                    placeholder="e.g. 1.75"
                    className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-3 py-1.5 font-mono-tabular text-xs"
                  />
                  <button
 type="button"
 onClick={() => setAsQuizChecked(true)}
 className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold cursor-pointer"
 >
                    {uiLang === 'fa' ? 'بررسی پاسخ' : 'Check'}
                  </button>
                  <button
 type="button"
 onClick={() => setAsQuizRevealed((v) => !v)}
 className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold cursor-pointer"
 >
                    {uiLang === 'fa' ? 'نمایش دقیق' : 'Reveal'}
                  </button>
                </div>
                {asQuizChecked && (
                  <div className={`font-semibold flex items-center gap-1.5 ${asQuizOk ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                    {asQuizOk ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                    <span>
                      {asQuizOk
                        ? t('دقیق است! با حل مستقیم دستگاه کاهش‌یافته [K_ff] همخوانی کامل دارد.', 'Exact match with partitioned [K_ff]{d_f} = {F_f} solution!')
                        : t('عدد واردشده فاصله دارد؛ سهم فنر +k_s روی قطر اصلی و علامت {F_ext} − {F_FEM} را دوباره بررسی کنید.', 'Mismatch detected; recheck +k_s diagonal entry and {F_ext} - {F_FEM} signs.')}
                    </span>
                  </div>
                )}
                {asQuizRevealed && (
                  <div dir="ltr" className="font-mono-tabular font-bold text-teal-800 dark:text-teal-300">
                    Exact |Δ| = {asTargetDispMm.toFixed(3)} mm
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: CHOLESKY LDL^T & NUMERICAL ILL-CONDITIONING DIAGNOSTICS        */}
      {/* ===================================================================== */}
      {activeTab === 'conditioning_ill_diag' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Controls */}
            <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-4">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-violet-600" />
                <span>{t('تحلیل بدشرطی سختی شدید (k_stiff / k_soft) و مکانیسم خرپا', 'Stiffness Contrast κ([K]) & Near-Mechanism Diagnostics')}</span>
              </div>

              <label className="block space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">
                    {uiLang === 'fa' ? 'توان نسبت سختی log₁₀(k_stiff / k_soft)' : 'Stiffness Contrast log₁₀(k_stiff / k_soft)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-violet-700 dark:text-violet-300">
                    10^{condLogC.toFixed(1)}
                  </span>
                </div>
                <input type="range" min={0} max={12} step={0.5} value={condLogC} onChange={(e) => setCondLogC(Number(e.target.value))} className="w-full accent-violet-600" />
              </label>

              <label className="block space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">
                    {uiLang === 'fa' ? 'زاویه گره ۲ میله خرپا برای تست هم‌خطی (°)' : '2-Bar Truss Collinearity Angle (°)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">
                    {condAng.toFixed(1)}°
                  </span>
                </div>
                <input type="range" min={0.2} max={60} step={0.2} value={condAng} onChange={(e) => setCondAng(Number(e.target.value))} className="w-full accent-rose-600" />
              </label>

              <div className="flex flex-wrap gap-2">
                <button
 type="button"
 onClick={() => {
 setCondLogC(2);
 setCondAng(36.87);
 }}
 className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 cursor-pointer"
 >
                  {uiLang === 'fa' ? 'حالت سالم (θ=36.9°, 10²)' : 'Healthy System'}
                </button>
                <button
 type="button"
 onClick={() => {
 setCondLogC(9.5);
 setCondAng(0.6);
 }}
 className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 cursor-pointer"
 >
                  {uiLang === 'fa' ? 'تست بدشرطی و شبه‌مکانیسم' : 'Ill-Conditioned / Near-Mechanism'}
                </button>
              </div>

              {/* LDL^T Pivots */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-3.5 space-y-2 text-xs">
                <div className="font-bold text-slate-900 dark:text-white">
                  {uiLang === 'fa' ? 'تجزیه چولسکی LDLᵀ روی سیستم ۲×۲ سری (k₁=100 kN/m):' : 'Cholesky LDLᵀ Factorization on 2×2 Coupled System:'}
                </div>
                <div dir="ltr" className="font-mono-tabular space-y-1 text-slate-700 dark:text-slate-300">
                  <div>D₁ = {condRes.ldltD1.toExponential(3)} kN/m</div>
                  <div>D₂ = {condRes.ldltD2.toExponential(3)} kN/m</div>
                  <div className="text-violet-800 dark:text-violet-300 font-bold">
                    κ([K]) = {condRes.kappaSpring.toExponential(2)} · Digits Lost ≈ {condRes.digitsLostSpring.toFixed(1)}
                  </div>
                </div>
              </div>
            </div>

            {/* Conditioning Curve SVG + Mechanism Warning */}
            <div className="xl:col-span-7 space-y-3.5">
              <svg viewBox="0 0 460 225" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
                <text x="16" y="18" fontSize="10.2" fontWeight="700" fill="#7c3aed">
                  {uiLang === 'fa' ? 'افت ارقام معنی‌دار عددی بر اثر افزایش نسبت سختی log₁₀(k_stiff/k_soft)' : 'Significant Digit Loss (log₁₀ κ) vs. Stiffness Contrast Ratio'}
                </text>

                <line x1={condSvg.x0} y1={condSvg.y0} x2={condSvg.x0 + condSvg.w} y2={condSvg.y0} stroke="#475569" strokeWidth="1.5" />
                <line x1={condSvg.x0} y1={condSvg.y0} x2={condSvg.x0} y2={condSvg.y0 - condSvg.h} stroke="#475569" strokeWidth="1.5" />

                {/* Danger line at 8 digits lost */}
                <line x1={condSvg.x0} y1={condSvg.mapY(8)} x2={condSvg.x0 + condSvg.w} y2={condSvg.mapY(8)} stroke="#e11d48" strokeDasharray="4 3" />
                <text x={condSvg.x0 + 8} y={condSvg.mapY(8) - 5} fontSize="8.8" fontWeight="700" fill="#e11d48">
                  {uiLang === 'fa' ? 'هشدار دقت عددی (افت ≥ ۸ رقم اعشار)' : 'Ill-Conditioning Warning (≥ 8 Digits Lost)'}
                </text>

                <path d={condSvg.path} fill="none" stroke="#7c3aed" strokeWidth="2.6" />
                <circle
                  cx={condSvg.mapX(condRes.logContrast)}
                  cy={condSvg.mapY(condRes.digitsLostSpring)}
                  r="5.5"
                  fill="#0f766e"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />

                <text x={condSvg.x0 + condSvg.w / 2} y="212" textAnchor="middle" fontSize="9.2" fill="#475569">
                  log₁₀(k_stiff / k_soft)
                </text>
                <text x="14" y="120" fontSize="9" fontWeight="700" fill="#6d28d9" transform="rotate(-90 14 120)" textAnchor="middle">
                  Digits Lost (max 16)
                </text>
              </svg>

              {/* Mechanism Alert */}
              <div
                className={`rounded-xl border p-3.5 text-xs flex items-start gap-2.5 ${
                  condRes.isNearMechanism
                    ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200'
                    : 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-900 dark:text-emerald-200'
                }`}
              >
                {condRes.isNearMechanism ? (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                )}
                <div className="space-y-1">
                  <div className="font-bold">
                    {condRes.isNearMechanism
                      ? t(`هشدار شبه‌مکانیسم خرپا! زاویه ${condRes.trussAngleDeg.toFixed(1)}° به خط راست میل کرده است`, `Near-Mechanism Alert! Truss angle ${condRes.trussAngleDeg.toFixed(1)}° approaches collinearity`)
                      : t(`پایداری هندسی مناسب در زاویه ${condRes.trussAngleDeg.toFixed(1)}°`, `Stable Geometry at Truss Angle ${condRes.trussAngleDeg.toFixed(1)}°`)}
                  </div>
                  <div dir="ltr" className="font-mono-tabular">
                    det_factor = {condRes.trussDeterminantFactor.toExponential(2)} · κ_truss = {condRes.trussKappa.toExponential(2)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
