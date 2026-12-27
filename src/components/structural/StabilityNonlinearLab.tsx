import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, Play, RotateCcw } from 'lucide-react';
import {
  solveColumnBucklingStability,
  solveFrameSecondOrderPDelta,
  solvePlasticNonlinearPushover,
  type ColumnEndCondition,
  type PushoverSystemMode,
} from '../../lib/structural/stability_nonlinear_engine';

export type StabilityNonlinearTab = 'buckling_euler' | 'p_delta_frame' | 'nonlinear_pushover';

interface StabilityNonlinearLabProps {
  langMode: 'fa' | 'en' | 'bi';
  defaultTab?: StabilityNonlinearTab;
}

function normalizeNumInput(raw: string): number {
  const map: Record<string, string> = {
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '٫': '.', '،': '.', '−': '-',
  };
  const norm = raw.replace(/[۰-۹٠-٩٫،−]/g, (c) => map[c] ?? c).trim();
  return Number(norm);
}

export const StabilityNonlinearLab: React.FC<StabilityNonlinearLabProps> = ({
  langMode,
  defaultTab = 'buckling_euler',
}) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<StabilityNonlinearTab>(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  // Tab 1: Lab #13 Column Euler Buckling & Imperfection Path
  const [endCond, setEndCond] = useState<ColumnEndCondition>('pinned_pinned');
  const [colL, setColL] = useState<number>(6);
  const [colE, setColE] = useState<number>(200);
  const [colI, setColI] = useState<number>(3890); // IPE 240 strong / HEB weak proxy
  const [colA, setColA] = useState<number>(39.1);
  const [colFy, setColFy] = useState<number>(240);
  const [colP, setColP] = useState<number>(1200);
  const [colE0, setColE0] = useState<number>(8);
  const [studentPcrInput, setStudentPcrInput] = useState<string>('');

  // Tab 2: Lab #14 2D Portal Frame Second-Order P-Delta
  const [frameH, setFrameH] = useState<number>(4.5);
  const [frameL, setFrameL] = useState<number>(6.0);
  const [frameIc, setFrameIc] = useState<number>(3890);
  const [frameIb, setFrameIb] = useState<number>(8360);
  const [framePCol, setFramePCol] = useState<number>(950);
  const [frameVLat, setFrameVLat] = useState<number>(45);
  const [frameBaseFixed, setFrameBaseFixed] = useState<boolean>(true);

  // Tab 3: Lab #20 Event-to-Event Plastic Hinge Pushover + Newton-Raphson
  const [pushMode, setPushMode] = useState<PushoverSystemMode>('portal_frame');
  const [pushH, setPushH] = useState<number>(4.0);
  const [pushL, setPushL] = useState<number>(6.0);
  const [mpCol, setMpCol] = useState<number>(150);
  const [mpBeam, setMpBeam] = useState<number>(115);
  const [hardAlpha, setHardAlpha] = useState<number>(0.02);
  const [pushPCol, setPushPCol] = useState<number>(0);
  const [inspectHingeIdx, setInspectHingeIdx] = useState<number>(4);

  const buckRes = useMemo(
    () =>
      solveColumnBucklingStability({
        endCondition: endCond,
        length_m: colL,
        E_GPa: colE,
        I_cm4: colI,
        A_cm2: colA,
        fy_MPa: colFy,
        appliedAxial_kN: colP,
        imperfection_mm: colE0,
      }),
    [endCond, colL, colE, colI, colA, colFy, colP, colE0]
  );

  const pDeltaRes = useMemo(
    () =>
      solveFrameSecondOrderPDelta({
        height_m: frameH,
        span_m: frameL,
        E_GPa: 200,
        Ic_cm4: frameIc,
        Ib_cm4: frameIb,
        Ac_cm2: 45,
        pColumn_kN: framePCol,
        vLateral_kN: frameVLat,
        baseFixed: frameBaseFixed,
      }),
    [frameH, frameL, frameIc, frameIb, framePCol, frameVLat, frameBaseFixed]
  );

  const pushRes = useMemo(
    () =>
      solvePlasticNonlinearPushover({
        systemMode: pushMode,
        spanOrHeight_m: pushH,
        bayWidth_m: pushL,
        E_GPa: 200,
        Ic_cm4: 5700,
        Ib_cm4: 8360,
        mpCol_kNm: mpCol,
        mpBeam_kNm: mpBeam,
        hardeningRatioAlpha: hardAlpha,
        gravityPCol_kN: pushPCol,
      }),
    [pushMode, pushH, pushL, mpCol, mpBeam, hardAlpha, pushPCol]
  );

  const visibleHingesCount = Math.min(pushRes.hingeSequence.length, Math.max(0, inspectHingeIdx));

  const checkQuizBuckling = useMemo(() => {
    if (!studentPcrInput.trim()) return null;
    const val = normalizeNumInput(studentPcrInput);
    if (!Number.isFinite(val)) return 'bad_format';
    const expected = buckRes.pEuler_kN;
    return Math.abs(val - expected) <= Math.max(8, 0.03 * expected) ? 'correct' : 'wrong';
  }, [studentPcrInput, buckRes.pEuler_kN]);

  const endConditionItems: { id: ColumnEndCondition; fa: string; en: string; kText: string }[] = [
    { id: 'pinned_pinned', fa: 'دوسر مفصلی (K=1.0)', en: 'Pinned–Pinned (K=1.0)', kText: 'K = 1.00' },
    { id: 'fixed_pinned', fa: 'گیردار–مفصلی (K=0.7)', en: 'Fixed–Pinned (K≈0.70)', kText: 'K = 0.70' },
    { id: 'fixed_fixed', fa: 'دوسر گیردار (K=0.5)', en: 'Fixed–Fixed (K=0.50)', kText: 'K = 0.50' },
    { id: 'fixed_free', fa: 'طره آزاد (K=2.0)', en: 'Fixed–Free Flagpole (K=2.0)', kText: 'K = 2.00' },
    { id: 'fixed_guided', fa: 'گیردار–لغزشی (K=1.0)', en: 'Fixed–Guided Sway (K=1.0)', kText: 'K = 1.00' },
  ];

  // SVG builders for Tab 1: Equilibrium Path & Mode Shape
  const maxChartDelta = Math.max(20, ...buckRes.equilibriumPath.map((p) => p.deltaImperfect_mm));
  const maxChartP = Math.max(100, buckRes.pEuler_kN * 1.15);
  const pathPointsStr = buckRes.equilibriumPath
    .map((pt) => {
      const x = 44 + (Math.min(maxChartDelta, pt.deltaImperfect_mm) / maxChartDelta) * 195;
      const y = 185 - (pt.P_kN / maxChartP) * 145;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const yEulerLine = 185 - (buckRes.pEuler_kN / maxChartP) * 145;
  const yCurrentP = 185 - (Math.min(maxChartP, colP) / maxChartP) * 145;
  const xCurrentD = 44 + (Math.min(maxChartDelta, buckRes.amplifiedDeflection_mm) / maxChartDelta) * 195;

  // Pushover chart coordinate mapping
  const maxPushD = Math.max(10, ...pushRes.capacityCurve.map((p) => p.disp_mm));
  const maxPushV = Math.max(50, ...pushRes.capacityCurve.map((p) => p.baseShearNonlinear_kN * 1.15), pushRes.collapseForce_kN * 1.35);
  const pushNlPts = pushRes.capacityCurve
    .map((p) => `${(46 + (p.disp_mm / maxPushD) * 245).toFixed(1)},${(182 - (p.baseShearNonlinear_kN / maxPushV) * 142).toFixed(1)}`)
    .join(' ');
  const pushLinEnd = pushRes.capacityCurve[pushRes.capacityCurve.length - 1];
  const linSlopeCapV = Math.min(maxPushV, pushLinEnd.baseShearLinear_kN);
  const linSlopeCapD = pushLinEnd.baseShearLinear_kN > 1e-6
    ? (linSlopeCapV / pushLinEnd.baseShearLinear_kN) * pushLinEnd.disp_mm
    : pushLinEnd.disp_mm;

  return (
    <div className="bg-slate-50 dark:bg-[#0D181D] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 space-y-5">
      {/* Header + 3-Tab Switcher (Labs #13, #14, #20) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <span className="text-xs font-mono-tabular font-semibold text-sky-700 dark:text-sky-400">
            {isFa ? 'آزمایشگاه‌های مجازی ۱۳، ۱۴ و ۲۰ (فاز ۹ ـ پایداری و غیرخطی)' : 'Virtual Labs #13, #14 & #20 (Phase 9 — Stability & Nonlinear)'}
          </span>
          <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {isFa
              ? 'کمانش اویلری و طول مؤثر (K)، تحلیل مرتبه دوم P-Δ و بارافزون مفصل پلاستیک (Pushover)'
              : 'Euler Buckling & Effective Length (K), 2nd-Order P-Δ Frames & Nonlinear Plastic Pushover'}
          </h4>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist">
          {(
            [
              { id: 'buckling_euler', fa: '۱۳. کمانش ستون و نقص اولیه', en: 'Lab 13. Euler & Imperfection' },
              { id: 'p_delta_frame', fa: '۱۴. اثر مرتبه دوم P-Δ قاب', en: 'Lab 14. Frame P-Δ Amplification' },
              { id: 'nonlinear_pushover', fa: '۲۰. مفصل پلاستیک و پوش‌اور', en: 'Lab 20. Plastic Hinges & Pushover' },
            ] as const
          ).map((tb) => (
            <button
 key={tb.id}
 type="button"
 role="tab"
 aria-selected={activeTab === tb.id}
 onClick={() => setActiveTab(tb.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border cursor-pointer ${
 activeTab === tb.id
 ? 'bg-sky-700 text-white border-sky-700 shadow-xs'
 : 'bg-white dark:bg-[#132229] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-sky-400'
 }`}
 >
              {isFa ? tb.fa : tb.en}
            </button>
          ))}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: LAB #13 — EULER BUCKLING, EFFECTIVE LENGTH K & IMPERFECTION   */}
      {/* ===================================================================== */}
      {activeTab === 'buckling_euler' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Controls */}
            <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {isFa ? 'شرایط تکیه‌گاهی دو سر ستون و مشخصات مقطع' : 'Column End Restraints & Section Properties'}
                </span>
                <button
 type="button"
 onClick={() => {
 setEndCond('pinned_pinned');
 setColL(6);
 setColE(200);
 setColI(3890);
 setColA(39.1);
 setColFy(240);
 setColP(1200);
 setColE0(8);
 }}
 className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 hover:text-sky-700 cursor-pointer"
 >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {endConditionItems.map((item) => (
                  <button
 key={item.id}
 type="button"
 onClick={() => setEndCond(item.id)}
 className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border text-start cursor-pointer transition-colors ${
 endCond === item.id
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-slate-50 dark:bg-[#0B1722] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-teal-500'
 }`}
 >
                    {isFa ? item.fa : item.en}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <div className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                    <span>{isFa ? 'طول ستون L (m)' : 'Column Length L (m)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">{colL.toFixed(1)} m</span>
                  </div>
                  <input type="range" min={2} max={14} step={0.5} value={colL} onChange={(e) => setColL(Number(e.target.value))} className="w-full accent-sky-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                    <span>{isFa ? 'ممان اینرسی I (cm⁴)' : 'Moment of Inertia I (cm⁴)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">{colI}</span>
                  </div>
                  <input type="range" min={400} max={20000} step={100} value={colI} onChange={(e) => setColI(Number(e.target.value))} className="w-full accent-sky-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                    <span>{isFa ? 'نقص اولیه e₀ (mm)' : 'Imperfection e₀ (mm)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-amber-600">{colE0} mm</span>
                  </div>
                  <input type="range" min={0} max={25} step={1} value={colE0} onChange={(e) => setColE0(Number(e.target.value))} className="w-full accent-amber-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                    <span>{isFa ? 'نیروی محوری P (kN)' : 'Applied Load P (kN)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-rose-600">{colP} kN</span>
                  </div>
                  <input type="range" min={100} max={Math.max(3000, Math.round(buckRes.pEuler_kN * 1.1))} step={50} value={colP} onChange={(e) => setColP(Number(e.target.value))} className="w-full accent-rose-600" />
                </label>
              </div>

              {/* Quick Interactive Check */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3 space-y-2 text-xs">
                <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>
                    {isFa
                      ? 'خودآزمایی: با K و L فعلی، بار بحرانی اویلر P_cr (برحسب kN) چند است؟'
                      : 'Self-Check: Enter Euler critical load P_cr (kN) for current K and L:'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={studentPcrInput}
                    onChange={(e) => setStudentPcrInput(e.target.value)}
                    placeholder={isFa ? 'مثلاً 2133' : 'e.g. 2133'}
                    className="flex-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] text-xs font-mono-tabular"
                    dir="ltr"
                  />
                  {checkQuizBuckling === 'correct' && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-4 h-4" />
                      {isFa ? 'دقیق!' : 'Exact!'}
                    </span>
                  )}
                  {checkQuizBuckling === 'wrong' && (
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-semibold">
                      <AlertTriangle className="w-4 h-4" />
                      {isFa ? `راهنما: π²EI/(KL)²` : `Check π²EI/(KL)²`}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Dual SVG: Mode Shape + Load-Deflection Bifurcation vs Imperfection */}
            <div className="lg:col-span-7 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
              <svg viewBox="0 0 540 215" className="w-full h-auto">
                {/* Left pane: Mode Shape */}
                <text x="12" y="16" fontSize="10" fontWeight="700" fill="#0f766e">
                  {isFa ? `شکل مود اول کمانش (KL = ${buckRes.effectiveLength_m.toFixed(2)} m)` : `1st Buckling Mode (KL = ${buckRes.effectiveLength_m.toFixed(2)} m)`}
                </text>
                <line x1="95" y1="32" x2="95" y2="188" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 3" />
                <polyline
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="3"
                  points={buckRes.modeShapePoints
                    .map((pt) => `${(95 + pt.wNorm * 42).toFixed(1)},${(188 - pt.xNorm * 156).toFixed(1)}`)
                    .join(' ')}
                />
                {/* Supports */}
                {endCond.startsWith('fixed') ? (
                  <rect x="78" y="188" width="34" height="7" fill="#334155" />
                ) : (
                  <polygon points="95,188 87,199 103,199" fill="#0f766e" />
                )}
                {endCond === 'fixed_fixed' || endCond === 'fixed_guided' ? (
                  <rect x="78" y="25" width="34" height="6" fill="#475569" />
                ) : endCond !== 'fixed_free' ? (
                  <circle cx="95" cy="30" r="4" fill="#0284c7" />
                ) : null}
                <text x="12" y="206" fontSize="8.8" fill="#475569">
                  K_theo = {buckRes.kTheoretical.toFixed(2)} · λ = {buckRes.slendernessRatio.toFixed(1)}
                </text>

                {/* Divider */}
                <line x1="205" y1="15" x2="205" y2="205" stroke="#e2e8f0" strokeWidth="1" />

                {/* Right pane: Equilibrium Path P vs Lateral Deflection delta */}
                <text x="220" y="16" fontSize="10" fontWeight="700" fill="#0369a1">
                  {isFa ? 'مسیر تعادل (دوشاخه ایده‌آل در برابر نقص اولیه e₀)' : 'Equilibrium Path (Ideal Bifurcation vs. Imperfect e₀)'}
                </text>
                {/* Axes shifted by +180 in X: x0 = 224 */}
                <g transform="translate(180,0)">
                  <line x1="44" y1="185" x2="250" y2="185" stroke="#475569" strokeWidth="1.4" />
                  <line x1="44" y1="185" x2="44" y2="30" stroke="#475569" strokeWidth="1.4" />

                  {/* Ideal Euler Bifurcation horizontal plateau */}
                  <line x1="44" y1={yEulerLine} x2="245" y2={yEulerLine} stroke="#e11d48" strokeWidth="1.8" strokeDasharray="5 3" />
                  <text x="168" y={Math.max(38, yEulerLine - 5)} fontSize="8.5" fontWeight="700" fill="#be123c">
                    P_cr = {buckRes.pEuler_kN.toFixed(0)} kN
                  </text>

                  {/* Imperfect hyperbolic asymptote */}
                  <polyline fill="none" stroke="#0284c7" strokeWidth="2.5" points={pathPointsStr} />

                  {/* Current operating point */}
                  <circle cx={xCurrentD} cy={yCurrentP} r="4.5" fill={buckRes.isBuckledOrYielded ? '#e11d48' : '#0f766e'} />
                  <text x="120" y="201" fontSize="8.5" fill="#475569">
                    {isFa ? 'خیز جانبی δ (mm)' : 'Lateral Deflection δ (mm)'}
                  </text>
                  <text x="6" y="112" fontSize="8.5" fill="#475569" transform="rotate(-90 12 112)">
                    P (kN)
                  </text>
                </g>
              </svg>

              {/* Numerical readout grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2.5">
                  <div className="text-[11px] text-slate-500">{isFa ? 'بار بحرانی اویلر P_cr' : 'Euler P_cr (Exact)'}</div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-slate-900 dark:text-white mt-0.5">
                    {buckRes.pEuler_kN.toFixed(1)} kN
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2.5">
                  <div className="text-[11px] text-slate-500">{isFa ? 'کمانش ماتریسی [Ke-PKg]' : 'FEM [Ke-PKg] Eigen'}</div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400 mt-0.5">
                    {buckRes.pMatrixEigen_kN.toFixed(1)} kN ({buckRes.matrixVsExactDiffPct.toFixed(2)}%)
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2.5">
                  <div className="text-[11px] text-slate-500">{isFa ? 'خیز مرتبه دوم δ' : '2nd-Order Deflection δ'}</div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-amber-700 dark:text-amber-400 mt-0.5">
                    {buckRes.amplifiedDeflection_mm.toFixed(1)} mm (×{buckRes.amplificationFactor.toFixed(2)})
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2.5">
                  <div className="text-[11px] text-slate-500">{isFa ? 'ناحیه حاکم' : 'Governing Regime'}</div>
                  <div className={`font-bold mt-0.5 ${buckRes.isElasticEulerGoverned ? 'text-teal-700 dark:text-teal-400' : 'text-rose-700 dark:text-rose-400'}`}>
                    {buckRes.isElasticEulerGoverned
                      ? isFa ? 'کمانش الاستیک (λ ≥ Cc)' : 'Elastic Euler'
                      : isFa ? 'ناحیه غیرالاستیک / تسلیم' : 'Inelastic / Yield Limit'}
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isFa
                  ? 'محدودیت علمی: در کمانش غیرخطی یا ستون‌های تنک واقعی، تسلیم موضعی (σ_cr > f_y)، تنش پسماند و ضرایب کاهش آیین‌نامه‌ای بار نهایی را از P_cr کاهش می‌دهند.'
                  : 'Scientific scope: Linear Euler buckling neglects residual stresses and inelastic tangent-modulus stiffness reduction when λ < Cc.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: LAB #14 — SECOND-ORDER FRAME P-DELTA VS 1ST-ORDER (solveFrame2D) */}
      {/* ===================================================================== */}
      {activeTab === 'p_delta_frame' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {isFa ? 'پارامترهای قاب خمشی و بار ثقلی هم‌زمان' : 'Portal Frame Geometry & Simultaneous Gravity/Lateral Loads'}
              </span>
              <button
 type="button"
 onClick={() => setFrameBaseFixed((p) => !p)}
 className="px-2.5 py-1 rounded-md text-xs font-semibold border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/30 text-sky-800 dark:text-sky-300 cursor-pointer"
 >
                {frameBaseFixed ? (isFa ? 'پایه: گیردار' : 'Base: Fixed') : isFa ? 'پایه: مفصلی' : 'Base: Pinned'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <div className="flex justify-between font-medium">
                  <span>{isFa ? 'ارتفاع قاب H (m)' : 'Height H (m)'}</span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">{frameH.toFixed(1)} m</span>
                </div>
                <input type="range" min={3} max={9} step={0.5} value={frameH} onChange={(e) => setFrameH(Number(e.target.value))} className="w-full accent-sky-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between font-medium">
                  <span>{isFa ? 'ممان اینرسی ستون Ic' : 'Column Ic (cm⁴)'}</span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">{frameIc}</span>
                </div>
                <input type="range" min={1200} max={15000} step={200} value={frameIc} onChange={(e) => setFrameIc(Number(e.target.value))} className="w-full accent-sky-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between font-medium">
                  <span>{isFa ? 'بار ثقلی هر ستون P (kN)' : 'Gravity P per Column (kN)'}</span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-rose-600">{framePCol} kN</span>
                </div>
                <input type="range" min={0} max={2800} step={50} value={framePCol} onChange={(e) => setFramePCol(Number(e.target.value))} className="w-full accent-rose-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between font-medium">
                  <span>{isFa ? 'بار جانبی V (kN)' : 'Lateral Load V (kN)'}</span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">{frameVLat} kN</span>
                </div>
                <input type="range" min={10} max={120} step={5} value={frameVLat} onChange={(e) => setFrameVLat(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-300">{isFa ? 'شاخص پایداری θ = ΣP·Δ₁ / (V·H):' : 'Stability Index θ = ΣP·Δ₁ / (V·H):'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-slate-900 dark:text-white">{pDeltaRes.stabilityIndexTheta.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-300">{isFa ? 'ضریب بزرگ‌نمایی دقیق (Δ₂/Δ₁):' : 'Exact FEM Ratio B₂ = Δ₂/Δ₁:'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-rose-600">×{pDeltaRes.b2ExactRatio.toFixed(3)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-300">{isFa ? 'تخمین تحلیلی 1/(1−θ):' : 'Analytical Approx 1/(1−θ):'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">×{pDeltaRes.b2ApproxFormula.toFixed(3)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-300">{isFa ? 'ضریب بار بحرانی قاب (λ_cr):' : 'Global Sway Buckling Factor λ_cr:'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">{pDeltaRes.criticalLoadFactorLambda.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Right SVG + Comparison KPIs */}
          <div className="lg:col-span-7 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            {!pDeltaRes.okSecondOrder && (
              <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-2.5 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{isFa ? pDeltaRes.errorFa : pDeltaRes.errorEn}</span>
              </div>
            )}

            <svg viewBox="0 0 460 205" className="w-full h-auto">
              <text x="12" y="16" fontSize="10" fontWeight="700" fill="#0f766e">
                {isFa ? 'مقایسه مستقیم تغییرمکان مرتبه اول (نقطه‌چین) و مرتبه دوم P-Δ (پیوسته قرمز)' : '1st-Order Sway (Dashed) vs. Exact P-Δ 2nd-Order Sway (Solid Red) via solveFrame2D'}
              </text>

              {/* Base line */}
              <line x1="65" y1="175" x2="365" y2="175" stroke="#475569" strokeWidth="2.5" />
              {/* Undeformed frame */}
              <path d="M 110 175 L 110 55 L 290 55 L 290 175" fill="none" stroke="#cbd5e1" strokeWidth="2" />

              {(() => {
                const scalePx = 50 / Math.max(10, pDeltaRes.delta2_mm);
                const s1 = Math.min(45, pDeltaRes.delta1_mm * scalePx);
                const s2 = Math.min(82, pDeltaRes.delta2_mm * scalePx);
                return (
                  <>
                    {/* 1st-Order sway */}
                    <path d={`M 110 175 L ${110 + s1} 55 L ${290 + s1} 55 L 290 175`} fill="none" stroke="#0284c7" strokeWidth="2.2" strokeDasharray="5 3" />
                    {/* 2nd-Order sway */}
                    <path d={`M 110 175 Q ${110 + s2 * 0.45} 112 ${110 + s2} 55 L ${290 + s2} 55 Q ${290 + s2 * 0.45} 112 290 175`} fill="none" stroke="#e11d48" strokeWidth="2.8" />
                    <text x={115 + s2} y="46" fontSize="9" fontWeight="700" fill="#e11d48">
                      Δ₂ = {pDeltaRes.delta2_mm.toFixed(1)} mm (+{pDeltaRes.driftAmplificationPct.toFixed(1)}%)
                    </text>
                    <text x={115 + s1} y="72" fontSize="8.5" fontWeight="700" fill="#0284c7">
                      Δ₁ = {pDeltaRes.delta1_mm.toFixed(1)} mm
                    </text>
                  </>
                );
              })()}

              {/* Lateral and Gravity arrows */}
              <line x1="68" y1="55" x2="104" y2="55" stroke="#0f766e" strokeWidth="2.5" />
              <text x="35" y="58" fontSize="9.5" fontWeight="700" fill="#0f766e">V={frameVLat}</text>
              <line x1="110" y1="24" x2="110" y2="49" stroke="#be123c" strokeWidth="2.2" />
              <line x1="290" y1="24" x2="290" y2="49" stroke="#be123c" strokeWidth="2.2" />
              <text x="115" y="34" fontSize="8.8" fontWeight="700" fill="#be123c">P={framePCol} kN</text>
              <text x="295" y="34" fontSize="8.8" fontWeight="700" fill="#be123c">P={framePCol} kN</text>
              <text x="12" y="196" fontSize="8.5" fill="#475569">
                {isFa ? `تکرار همگرایی P-Δ ماتریس سختی هندسی: ${pDeltaRes.pDeltaIterations} گام` : `Geometric-stiffness solveFrame2D iterations: ${pDeltaRes.pDeltaIterations}`}
              </text>
            </svg>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2.5">
                <div className="text-[11px] text-slate-500">{isFa ? 'دریفت مرتبه اول Δ₁' : '1st-Order Drift Δ₁'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">{pDeltaRes.delta1_mm.toFixed(2)} mm</div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2.5">
                <div className="text-[11px] text-slate-500">{isFa ? 'دریفت مرتبه دوم Δ₂' : '2nd-Order Drift Δ₂'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-rose-600">{pDeltaRes.delta2_mm.toFixed(2)} mm</div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2.5">
                <div className="text-[11px] text-slate-500">{isFa ? 'لنگر ستون مرتبه اول' : '1st-Order M_col'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-slate-800 dark:text-slate-200">{pDeltaRes.colMoment1st_kNm.toFixed(1)} kN·m</div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2.5">
                <div className="text-[11px] text-slate-500">{isFa ? 'لنگر ستون مرتبه دوم' : '2nd-Order M_col'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-rose-600">
                  {pDeltaRes.colMoment2nd_kNm.toFixed(1)} kN·m (+{pDeltaRes.momentAmplificationPct.toFixed(1)}%)
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: LAB #20 — EVENT-TO-EVENT PLASTIC HINGE & PUSHOVER CURVE        */}
      {/* ===================================================================== */}
      {activeTab === 'nonlinear_pushover' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Controls */}
            <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3.5">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'portal_frame', fa: 'قاب خمشی (تشکیل ۴ مفصل)', en: 'Portal Frame (Up to 4 Hinges)' },
                    { id: 'propped_cantilever', fa: 'تیر یک‌سرگیردار (۲ مفصل)', en: 'Propped Cantilever (2 Hinges)' },
                  ] as const
                ).map((m) => (
                  <button
 key={m.id}
 type="button"
 onClick={() => {
 setPushMode(m.id);
 setInspectHingeIdx(4);
 }}
 className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
 pushMode === m.id
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-slate-50 dark:bg-[#0B1722] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
 }`}
 >
                    {isFa ? m.fa : m.en}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span>{isFa ? 'لنگر پلاستیک تیر Mp_b' : 'Beam Mp (kN·m)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">{mpBeam} kN·m</span>
                  </div>
                  <input type="range" min={50} max={260} step={5} value={mpBeam} onChange={(e) => setMpBeam(Number(e.target.value))} className="w-full accent-sky-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span>{isFa ? 'لنگر پلاستیک ستون Mp_c' : 'Column Mp (kN·m)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">{mpCol} kN·m</span>
                  </div>
                  <input type="range" min={50} max={260} step={5} value={mpCol} onChange={(e) => setMpCol(Number(e.target.value))} disabled={pushMode === 'propped_cantilever'} className="w-full accent-sky-600 disabled:opacity-40" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span>{isFa ? 'سخت‌شوندگی پس‌ازتسلیم α' : 'Post-Yield Hardening α'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">{(hardAlpha * 100).toFixed(0)}%</span>
                  </div>
                  <input type="range" min={0} max={0.1} step={0.01} value={hardAlpha} onChange={(e) => setHardAlpha(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span>{isFa ? 'بار ثقلی P-Δ در ستون' : 'Gravity P-Δ on Col (kN)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-rose-600">{pushPCol} kN</span>
                  </div>
                  <input type="range" min={0} max={900} step={150} value={pushPCol} onChange={(e) => setPushPCol(Number(e.target.value))} disabled={pushMode === 'propped_cantilever'} className="w-full accent-rose-600 disabled:opacity-40" />
                </label>
              </div>

              {/* Hinge-step slider */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3 space-y-2 text-xs">
                <div className="flex justify-between font-semibold text-slate-800 dark:text-slate-200">
                  <span>{isFa ? 'توالی تشکیل مفصل پلاستیک (گام به گام):' : 'Step-by-Step Plastic Hinge Playback:'}</span>
                  <span dir="ltr" className="font-mono-tabular text-sky-700 dark:text-sky-400">
                    {visibleHingesCount} / {pushRes.hingeSequence.length}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={Math.max(1, pushRes.hingeSequence.length)}
                  step={1}
                  value={visibleHingesCount}
                  onChange={(e) => setInspectHingeIdx(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
                <div className="space-y-1 max-h-28 overflow-y-auto">
                  {pushRes.hingeSequence.slice(0, visibleHingesCount).map((h) => (
                    <div key={h.stepNum} className="flex items-center justify-between text-[11px] border-b border-slate-200/70 dark:border-slate-800 pb-1">
                      <span className="font-semibold text-rose-700 dark:text-rose-400">
                        #{h.stepNum}: {isFa ? h.locationFa : h.locationEn}
                      </span>
                      <span dir="ltr" className="font-mono-tabular text-slate-700 dark:text-slate-300">
                        V={h.baseShear_kN.toFixed(1)} kN · δ={h.displacement_mm.toFixed(1)} mm
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Structural Hinge Map + Capacity Pushover Curve */}
            <div className="lg:col-span-7 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
              <svg viewBox="0 0 560 215" className="w-full h-auto">
                {/* Left mini structural diagram showing active plastic hinges */}
                <text x="12" y="16" fontSize="10" fontWeight="700" fill="#0f766e">
                  {isFa ? 'نقشه مفاصل پلاستیک (●)' : 'Plastic Hinge Map (●)'}
                </text>
                {pushMode === 'portal_frame' ? (
                  <>
                    <line x1="25" y1="175" x2="185" y2="175" stroke="#475569" strokeWidth="2.5" />
                    <path d="M 48 175 L 58 55 L 166 55 L 156 175" fill="none" stroke="#334155" strokeWidth="3" />
                    <line x1="22" y1="55" x2="54" y2="55" stroke="#0284c7" strokeWidth="2.2" />
                    <text x="18" y="47" fontSize="8.5" fontWeight="700" fill="#0284c7">V →</text>
                    {pushRes.hingeSequence.slice(0, visibleHingesCount).map((h) => {
                      const cx = h.xNorm === 0 ? (h.yNorm === 1 ? 48 : 58) : h.xNorm < 0.5 ? 64 : h.xNorm > 0.96 ? (h.yNorm === 1 ? 156 : 166) : 160;
                      const cy = h.yNorm === 1 ? 172 : 55;
                      return (
                        <g key={h.stepNum}>
                          <circle cx={cx} cy={cy} r="7" fill="#e11d48" />
                          <text x={cx} y={cy + 3} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#fff">
                            {h.stepNum}
                          </text>
                        </g>
                      );
                    })}
                  </>
                ) : (
                  <>
                    <line x1="25" y1="115" x2="180" y2="115" stroke="#334155" strokeWidth="3.5" />
                    <rect x="20" y="95" width="7" height="40" fill="#334155" />
                    <polygon points="180,115 174,125 186,125" fill="#0284c7" />
                    <line x1="103" y1="80" x2="103" y2="110" stroke="#0284c7" strokeWidth="2.4" />
                    <text x="108" y="88" fontSize="8.8" fontWeight="700" fill="#0284c7">P</text>
                    {pushRes.hingeSequence.slice(0, visibleHingesCount).map((h) => {
                      const cx = 27 + h.xNorm * 153;
                      return (
                        <g key={h.stepNum}>
                          <circle cx={cx} cy={115} r="7" fill="#e11d48" />
                          <text x={cx} y={118} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#fff">
                            {h.stepNum}
                          </text>
                        </g>
                      );
                    })}
                  </>
                )}

                {/* Right chart: Linear vs Nonlinear Capacity Curve */}
                <g transform="translate(205,0)">
                  <text x="12" y="16" fontSize="10" fontWeight="700" fill="#0369a1">
                    {isFa ? 'منحنی پوش‌اور (پاسخ خطی در برابر الاستوپلاستیک)' : 'Pushover Curve: Linear Elastic vs. Elastoplastic Capacity'}
                  </text>
                  <line x1="46" y1="182" x2="315" y2="182" stroke="#475569" strokeWidth="1.4" />
                  <line x1="46" y1="182" x2="46" y2="30" stroke="#475569" strokeWidth="1.4" />

                  {/* Pure linear elastic line */}
                  <line
                    x1="46"
                    y1="182"
                    x2={(46 + (linSlopeCapD / maxPushD) * 245).toFixed(1)}
                    y2={(182 - (linSlopeCapV / maxPushV) * 142).toFixed(1)}
                    stroke="#94a3b8"
                    strokeWidth="2"
                    strokeDasharray="5 3"
                  />
                  {/* Nonlinear capacity curve */}
                  <polyline fill="none" stroke="#0f766e" strokeWidth="3" points={pushNlPts} />
                  {pushRes.capacityCurve.map((pt) => {
                    const cx = 46 + (pt.disp_mm / maxPushD) * 245;
                    const cy = 182 - (pt.baseShearNonlinear_kN / maxPushV) * 142;
                    return <circle key={pt.stepLabel} cx={cx} cy={cy} r="3.8" fill="#e11d48" />;
                  })}
                  <text x="155" y="199" fontSize="8.5" fill="#475569">
                    {isFa ? 'تغییرمکان سقف / دهانه δ (mm)' : 'Roof / Midspan Displacement δ (mm)'}
                  </text>
                  <text x="10" y="112" fontSize="8.5" fill="#475569" transform="rotate(-90 12 112)">
                    V_base / P (kN)
                  </text>
                </g>
              </svg>

              {/* Capacity Summary Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2.5">
                  <div className="text-[11px] text-slate-500">{isFa ? 'بار اولین مفصل V_y' : 'First Yield V_y'}</div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-slate-900 dark:text-white">{pushRes.firstYieldForce_kN.toFixed(1)} kN</div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2.5">
                  <div className="text-[11px] text-slate-500">{isFa ? 'بار مکانیسم / ظرفیت V_u' : 'Mechanism Capacity V_u'}</div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">{pushRes.collapseForce_kN.toFixed(1)} kN</div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2.5">
                  <div className="text-[11px] text-slate-500">{isFa ? 'اضافه‌مقاومت Ω = V_u/V_y' : 'Overstrength Ω = V_u/V_y'}</div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">×{pushRes.overstrengthOmega.toFixed(2)}</div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2.5">
                  <div className="text-[11px] text-slate-500">{isFa ? 'شکل‌پذیری (μ = δ_u/δ_y)' : 'Ductility Ratio μ'}</div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-amber-700 dark:text-amber-400">{pushRes.ductilityMu.toFixed(2)}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Newton-Raphson Equilibrium Convergence Table */}
          <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                <Play className="w-3.5 h-3.5 text-sky-600" />
                {isFa
                  ? 'جدول حل تکراری نیوتن–رافسون (Newton–Raphson): همگرایی باقیمانده r = F_ext − R(u)'
                  : 'Newton–Raphson Iterative Solver Trace: Residual Norm r = F_ext − R(u) Convergence'}
              </span>
              <span className="text-[11px] text-slate-500">
                {isFa ? 'رابطه غیرخطی آموزشی R(u) = K₀·u / (1 + β|u|)' : 'Educational softening spring R(u) = K₀·u / (1 + β|u|)'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse" dir="ltr">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-1.5 px-2 text-left">Iter</th>
                    <th className="py-1.5 px-2 text-left">u (mm)</th>
                    <th className="py-1.5 px-2 text-left">K_T (kN/mm)</th>
                    <th className="py-1.5 px-2 text-left">R(u) (kN)</th>
                    <th className="py-1.5 px-2 text-left">Residual r (kN)</th>
                    <th className="py-1.5 px-2 text-left">Error (%)</th>
                  </tr>
                </thead>
                <tbody className="font-mono-tabular">
                  {pushRes.newtonTrace.map((row) => (
                    <tr key={row.iter} className="border-b border-slate-100 dark:border-slate-800/60">
                      <td className="py-1 px-2 font-semibold">{row.iter}</td>
                      <td className="py-1 px-2">{row.u_mm.toFixed(3)}</td>
                      <td className="py-1 px-2 text-sky-700 dark:text-sky-400">{row.tangentKt_kNmm.toFixed(3)}</td>
                      <td className="py-1 px-2">{row.resistance_kN.toFixed(3)}</td>
                      <td className="py-1 px-2 text-rose-600">{row.residual_kN.toFixed(4)}</td>
                      <td className="py-1 px-2 font-semibold text-emerald-700 dark:text-emerald-400">{row.relErrorPct.toFixed(4)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
