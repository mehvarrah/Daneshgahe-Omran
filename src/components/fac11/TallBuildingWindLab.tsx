import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calculator,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { CALCULATORS } from '../../data/calculators_catalog';
import {
  DEFAULT_TOWER_160M,
  evaluateTallBuildingWind,
  evaluateTallStiffnessSensitivity,
} from '../../lib/special_structures/tall_building_wind_engine';

interface TallBuildingWindLabProps {
  langMode: LangMode;
  onOpenTallCalculator?: () => void;
}

type TallLabTab = 'tower_wind' | 'stiffness_table';
type SystemOverlayMode = 'combined' | 'core_only' | 'frame_only' | 'outrigger_qualitative';
type DriftGuess = 'both_top' | 'core_top_frame_base' | 'both_base' | null;

export const TallBuildingWindLab: React.FC<TallBuildingWindLabProps> = ({
  langMode,
  onOpenTallCalculator,
}) => {
  const isEn = langMode === 'en';
  const [activeTab, setActiveTab] = useState<TallLabTab>('tower_wind');
  const [overlayMode, setOverlayMode] = useState<SystemOverlayMode>('combined');
  const [eiGNm2, setEiGNm2] = useState<number>(DEFAULT_TOWER_160M.EI_eff_GNm2);
  const [gaGN, setGaGN] = useState<number>(DEFAULT_TOWER_160M.GA_shear_GN);
  const [wWindKPa, setWWindKPa] = useState<number>(DEFAULT_TOWER_160M.w_wind_kPa);
  const [guess, setGuess] = useState<DriftGuess>(null);

  const specialCalc = useMemo(
    () => CALCULATORS.find((c) => c.id === 'special_structures_lab'),
    []
  );

  const current = useMemo(
    () =>
      evaluateTallBuildingWind({
        ...DEFAULT_TOWER_160M,
        EI_eff_GNm2: eiGNm2,
        GA_shear_GN: gaGN,
        w_wind_kPa: wWindKPa,
      }),
    [eiGNm2, gaGN, wWindKPa]
  );

  const sensitivityRows = useMemo(() => evaluateTallStiffnessSensitivity(DEFAULT_TOWER_160M), []);

  const fmt = (n: number, dec = 1) =>
    n.toLocaleString(isEn ? 'en-US' : 'fa-IR', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    });

  // Left SVG elevation geometry (x = 76..158 tower width, y = 232 base to y = 52 roof -> 180 px = 160 m)
  const baseY = 232;
  const topY = 52;
  const hPx = baseY - topY;
  const zToY = (zRatio: number) => baseY - zRatio * hPx;

  // Deflected shape polyline (scaled visually so 314 mm ≈ 54 px, capped cleanly at 88 px)
  const dispScale = Math.min(0.18, 86 / Math.max(100, current.deltaTop_mm));
  const getCurveDelta = (pt: (typeof current.profile)[number]) => {
    if (overlayMode === 'core_only') return pt.deltaFlex_mm;
    if (overlayMode === 'frame_only') return pt.deltaShear_mm;
    return pt.deltaTotal_mm;
  };
  const deflectedPath = current.profile
    .map((pt, idx) => {
      const dx = getCurveDelta(pt) * dispScale;
      const x = 158 + dx;
      const y = zToY(pt.zRatio);
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  // Qualitative outrigger schematic deflected curve (strictly illustrative, labeled qualitative)
  const outriggerQualPath = current.profile
    .map((pt, idx) => {
      const z = pt.zRatio;
      // Qualitative reverse-curvature kink near z = 0.65 (mechanical outrigger floor)
      const baseD = pt.deltaTotal_mm * dispScale;
      const kinkFactor = z < 0.65 ? 0.78 - 0.14 * (z / 0.65) : 0.64 + 0.04 * ((z - 0.65) / 0.35);
      const x = 158 + baseD * kinkFactor;
      const y = zToY(z);
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  // Right SVG inter-story drift ratio profile (x0 = 360, width = 220 px up to maxRatio)
  const maxPlotRatio = Math.max(0.0032, current.maxStoryDriftRatio * 1.18);
  const ratioToX = (r: number) => 360 + Math.min(220, (r / maxPlotRatio) * 215);

  const buildDriftPath = (getter: (pt: (typeof current.profile)[number]) => number) =>
    current.profile
      .slice(1)
      .map((pt, idx) => {
        const x = ratioToX(getter(pt));
        const y = zToY(pt.zRatio);
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');

  const totalDriftPath = buildDriftPath((p) => p.totalStoryDriftRatio);
  const flexDriftPath = buildDriftPath((p) => p.flexStoryDriftRatio);
  const shearDriftPath = buildDriftPath((p) => p.shearStoryDriftRatio);
  const peakPt = current.profile[current.maxStoryDriftLevel];
  const avgRoofX = ratioToX(current.roofDriftRatio);
  const h500X = ratioToX(1 / 500);

  const resetAll = () => {
    setEiGNm2(DEFAULT_TOWER_160M.EI_eff_GNm2);
    setGaGN(DEFAULT_TOWER_160M.GA_shear_GN);
    setWWindKPa(DEFAULT_TOWER_160M.w_wind_kPa);
    setOverlayMode('combined');
  };

  return (
    <section
      data-testid="tall-building-wind-lab"
      className="uni-panel p-4 sm:p-6 space-y-5"
      aria-label={
        isEn
          ? 'Interactive Tall Building Wind Drift, Story Drift & P-Delta Lab'
          : 'آزمایشگاه تعاملی رفتار برج بلند زیر باد، دریفت طبقه و پایداری P-Delta'
      }
    >
      {/* Header & Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b uni-divider pb-4">
        <div className="space-y-1">
          <div className="text-xs font-bold text-violet-700 dark:text-violet-300">
            {isEn
              ? 'CE-994 Interactive Studio · Core, Frame, Outrigger & P-Delta'
              : 'آزمایشگاه تعاملی CE-994 · برج ۴۰ طبقه (۱۶۰ متر) زیر باد یکنواخت'}
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#102B42] dark:text-white">
            {isEn
              ? 'Separate Roof Drift, Story Drift & P-Delta Stability Under Wind'
              : 'تفکیک جابه‌جایی بام، دریفت طبقه و شاخص پایداری P-Delta در برج بلند'}
          </h3>
        </div>

        <div className="inline-flex flex-wrap rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] p-1 gap-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('tower_wind')}
            className={`min-h-11 px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'tower_wind'
                ? 'bg-violet-600 text-white'
                : 'text-[#365672] dark:text-[#C4D6E5] hover:bg-white/70 dark:hover:bg-[#1E364D]'
            }`}
          >
            <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isEn ? 'Tower Under Wind' : 'برج زیر باد و دریفت'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('stiffness_table')}
            className={`min-h-11 px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'stiffness_table'
                ? 'bg-violet-600 text-white'
                : 'text-[#365672] dark:text-[#C4D6E5] hover:bg-white/70 dark:hover:bg-[#1E364D]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isEn
                ? `Stiffness Map (Tool #${specialCalc?.num ?? '28'})`
                : `حساسیت سختی (ابزار ${specialCalc?.num ?? '۲۸'})`}
            </span>
          </button>
        </div>
      </div>

      {activeTab === 'tower_wind' ? (
        <div className="space-y-4">
          {/* Guess-first prompt */}
          <div className="rounded-xl border border-[#0065CF]/20 bg-[#F2F8FF]/80 dark:bg-[#122436] p-3.5 space-y-2.5">
            <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-[#102B42] dark:text-white">
              <HelpCircle className="w-4 h-4 text-[#0065CF] dark:text-[#8DCAFF] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {isEn
                  ? 'Predict before testing: Under uniform wind, where does the largest inter-story drift ratio (Δ_i / h_s) occur in a pure cantilever core vs. a pure moment frame?'
                  : 'پیش از آزمایش حدس بزن: زیر بار باد یکنواخت، بیشترین دریفت نسبی طبقه (Δ_i / h_s) در «هستهٔ خمشی طره‌ای» در کدام تراز رخ می‌دهد و در «قاب برشی» در کدام تراز؟'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  {
                    id: 'both_top' as const,
                    fa: 'در هر دو سیستم، طبقهٔ آخر (بام) بیشترین دریفت را دارد',
                    en: 'Top story has the largest drift in both systems',
                  },
                  {
                    id: 'core_top_frame_base' as const,
                    fa: 'هستهٔ خمشی در بام (بالا)، قاب برشی در همکف (پایین)',
                    en: 'Cantilever core at the TOP, shear frame at the BASE',
                  },
                  {
                    id: 'both_base' as const,
                    fa: 'در هر دو سیستم، طبقهٔ اول به دلیل بیشترین برش پایه',
                    en: 'First story in both because base shear is largest',
                  },
                ]
              ).map((opt) => {
                const picked = guess === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGuess(opt.id)}
                    className={`min-h-11 rounded-xl border px-3 py-2 text-start text-xs font-semibold transition-colors cursor-pointer ${
                      picked
                        ? opt.id === 'core_top_frame_base'
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100'
                          : 'border-amber-500 bg-amber-50 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100'
                        : 'border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] text-[#2D4A63] dark:text-[#C8D9E8] hover:border-[#0065CF]/45'
                    }`}
                  >
                    {isEn ? opt.en : opt.fa}
                  </button>
                );
              })}
            </div>
            {guess && (
              <div className="rounded-lg bg-white/90 dark:bg-[#0B1722] border border-[#647783]/15 dark:border-[#243B4E] px-3 py-2 text-xs leading-relaxed text-[#2D4A63] dark:text-[#C8D9E8] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  {isEn
                    ? 'Exactly opposite! Cantilever core bending accumulates slope from bottom to top, so its peak inter-story drift is at the TOP story (4/3 × average). A shear frame racks proportionally to story shear, so its peak drift is at Story 1 (2 × average). Combining both shifts the peak to mid-upper stories (Story 24 here, h_s/449 — stricter than roof average H/510!).'
                    : 'دقیقاً برعکس هم عمل می‌کنند! در هستهٔ خمشی، شیب طره از پایین به بالا جمع می‌شود و بیشترین دریفت در طبقهٔ آخر است (۴/۳ میانگین). اما قاب برشی متناسب با برش طبقه تغییرشکل می‌دهد و بیشترین دریفتش در طبقهٔ همکف است (۲ برابر میانگین). ترکیب دو رفتار باعث می‌شود اوج دریفت به طبقات میانی–بالایی (طبقهٔ ۲۴ با نسبت h_s/449) منتقل شود که از میانگین بام (H/510) بحرانی‌تر است!'}
                </p>
              </div>
            )}
          </div>

          {/* System Mode Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'combined' as const, fa: 'ترکیب هسته + قاب (مدل عددی)', en: 'Combined Core + Frame' },
                  { id: 'core_only' as const, fa: 'فقط هستهٔ خمشی (EI)', en: 'Core Flexure Only' },
                  { id: 'frame_only' as const, fa: 'فقط قاب برشی (GA)', en: 'Frame Shear Only' },
                  { id: 'outrigger_qualitative' as const, fa: 'نقش کیفی بازوی مهاری (Outrigger)', en: 'Outrigger (Qualitative)' },
                ]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setOverlayMode(m.id)}
                  className={`min-h-11 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    overlayMode === m.id
                      ? 'border-violet-600 bg-violet-600 text-white'
                      : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] text-[#2D4A63] dark:text-[#C8D9E8] hover:border-violet-500/50'
                  }`}
                >
                  {isEn ? m.en : m.fa}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="min-h-11 rounded-xl border border-[#647783]/25 dark:border-[#243B4E] px-3 text-xs font-bold text-[#365672] dark:text-[#C4D6E5] hover:bg-[#F2F6FA] dark:hover:bg-[#16293B] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isEn ? 'Reset 160 m Baseline' : 'بازنشانی مبنای ۱۶۰ متر'}</span>
            </button>
          </div>

          {overlayMode === 'outrigger_qualitative' && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-50/80 dark:bg-amber-950/25 px-3.5 py-2.5 text-xs leading-relaxed text-[#3F2E14] dark:text-amber-100 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                {isEn
                  ? 'Qualitative diagram only: The dashed violet curve illustrates how outrigger + belt trusses at a mechanical floor engage perimeter columns in axial push-pull to create a reverse-bending kink. Exact % drift reduction depends on core-to-column stiffness ratio and truss depth — no fabricated % reduction is claimed here; explore numeric EI stiffening in Tab 2.'
                  : 'تذکر مرزی (نمایش کیفی): منحنی خط‌چین بنفش فقط مکانیزم فیزیکی کمربند خرپایی (Outrigger) را در قفل‌کردن هسته به ستون‌های محیطی و ایجاد نقطهٔ عطف خمشی نشان می‌دهد و هیچ درصد کاهش عددی ساختگی به آن نسبت داده نشده است؛ برای ارزیابی عددی افزایش سختی EI به تب دوم یا ابزار ۲۸ بروید.'}
              </p>
            </div>
          )}

          {/* Dual Responsive SVG: Tower Elevation & Deflected Shape (Left) + Story Drift Profile (Right) */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-2.5 sm:p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs px-1">
              <span className="font-semibold text-[#476177] dark:text-[#9CB2C2]">
                {isEn
                  ? 'Left: 40-Story Tower Elevation & Deflected Curve · Right: Inter-Story Drift Ratio (Δ_i / h_s)'
                  : 'چپ: نمای برج ۴۰ طبقه و منحنی تغییرمکان · راست: پروفیل دریفت نسبی طبقات (Δ_i / h_s)'}
              </span>
              <span dir="ltr" className="font-bold font-mono-tabular text-[#0065CF] dark:text-[#8DCAFF]">
                H = 160 m · Δ_top = {current.deltaTop_mm.toFixed(1)} mm (H/{Math.round(current.roofDriftInv)})
              </span>
            </div>

            <div dir="ltr" className="w-full">
              <svg
                viewBox="0 0 640 272"
                className="w-full h-auto"
                role="img"
                aria-label={
                  isEn
                    ? 'Tall building elevation under wind showing core, frame, optional outrigger truss, deflected curve, and inter-story drift ratio profile'
                    : 'نمای برج بلند تحت باد شامل هسته، قاب پیرامونی، بازوی مهاری، منحنی خیز و پروفیل دریفت طبقه'
                }
              >
                {/* Divider */}
                <line x1="304" y1="14" x2="304" y2="258" stroke="#94A3B8" strokeWidth="1" strokeDasharray="4 4" opacity="0.5" />

                {/* LEFT TITLE */}
                <text x="150" y="18" textAnchor="middle" className="fill-[#173B59] dark:fill-[#DDEAF5] text-[10.5px] font-bold">
                  {isEn ? 'Tower Under Uniform Wind (40 Stories)' : 'برج ۴۰ طبقه زیر باد یکنواخت'}
                </text>
                <text x="150" y="32" textAnchor="middle" className="fill-[#647783] dark:fill-[#9CB2C2] text-[8.5px] font-mono">
                  w = {current.wLine_MNm.toFixed(4)} MN/m · V_base = {current.Vbase_MN.toFixed(2)} MN
                </text>

                {/* Wind arrows on left */}
                {[68, 104, 140, 176, 212].map((wy) => (
                  <g key={wy}>
                    <line x1="22" y1={wy} x2="66" y2={wy} stroke="#0284C7" strokeWidth="1.8" />
                    <polygon points={`72,${wy} 65,${wy - 3.5} 65,${wy + 3.5}`} fill="#0284C7" />
                  </g>
                ))}
                <text x="44" y="54" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[8.5px] font-mono font-bold">
                  Wind
                </text>

                {/* Ground Base */}
                <line x1="52" y1={baseY} x2="274" y2={baseY} stroke="#475569" strokeWidth="2.5" />

                {/* Undeformed Tower Frame + Core */}
                <rect
                  x="76"
                  y={topY}
                  width="82"
                  height={hPx}
                  className="fill-[#E2E8F0]/55 dark:fill-[#1E293B]/70 stroke-[#64748B]"
                  strokeWidth="1.3"
                />
                {/* Central Shear Core */}
                <rect
                  x="106"
                  y={topY}
                  width="22"
                  height={hPx}
                  className="fill-[#0065CF]/25 dark:fill-[#64B5FF]/25 stroke-[#0065CF] dark:stroke-[#64B5FF]"
                  strokeWidth="1.4"
                />
                {/* Floor Slabs every 5 stories */}
                {[0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875].map((zr) => (
                  <line
                    key={zr}
                    x1="76"
                    y1={zToY(zr)}
                    x2="158"
                    y2={zToY(zr)}
                    stroke="#94A3B8"
                    strokeWidth="0.8"
                    opacity="0.7"
                  />
                ))}

                {/* Outrigger & Belt Truss Highlight at mechanical level z = 0.65 */}
                {overlayMode === 'outrigger_qualitative' && (
                  <g>
                    <rect
                      x="76"
                      y={zToY(0.68)}
                      width="82"
                      height="11"
                      className="fill-violet-600/35 stroke-violet-600 dark:stroke-violet-400"
                      strokeWidth="1.5"
                    />
                    <line x1="76" y1={zToY(0.68)} x2="106" y2={zToY(0.68) + 11} stroke="#7C3AED" strokeWidth="1.4" />
                    <line x1="106" y1={zToY(0.68)} x2="76" y2={zToY(0.68) + 11} stroke="#7C3AED" strokeWidth="1.4" />
                    <line x1="128" y1={zToY(0.68)} x2="158" y2={zToY(0.68) + 11} stroke="#7C3AED" strokeWidth="1.4" />
                    <line x1="158" y1={zToY(0.68)} x2="128" y2={zToY(0.68) + 11} stroke="#7C3AED" strokeWidth="1.4" />
                    <text x="117" y={zToY(0.68) - 4} textAnchor="middle" className="fill-violet-700 dark:fill-violet-300 text-[8px] font-bold font-mono">
                      Outrigger
                    </text>
                  </g>
                )}

                {/* Deflected Shape Curve */}
                <path
                  d={deflectedPath}
                  fill="none"
                  stroke={overlayMode === 'core_only' ? '#0065CF' : overlayMode === 'frame_only' ? '#D97706' : '#0F766E'}
                  strokeWidth="2.8"
                />
                {overlayMode === 'outrigger_qualitative' && (
                  <path
                    d={outriggerQualPath}
                    fill="none"
                    stroke="#7C3AED"
                    strokeWidth="2.4"
                    strokeDasharray="5 3"
                  />
                )}

                {/* Roof Drift Dimension Arrow */}
                {(() => {
                  const topDx = getCurveDelta(current.profile[current.profile.length - 1]) * dispScale;
                  const xEnd = 158 + topDx;
                  return (
                    <g>
                      <line x1="158" y1="44" x2={xEnd} y2="44" stroke="#DC2626" strokeWidth="1.5" />
                      <circle cx={xEnd} cy={topY} r="3.8" fill="#DC2626" />
                      <text
                        x={Math.min(272, xEnd + 4)}
                        y="46"
                        className="fill-rose-700 dark:fill-rose-300 text-[8.8px] font-mono font-bold"
                      >
                        Δ={getCurveDelta(current.profile[current.profile.length - 1]).toFixed(0)}mm
                      </text>
                    </g>
                  );
                })()}

                {/* Labels at Base */}
                <text x="117" y="248" textAnchor="middle" className="fill-[#0056B8] dark:fill-[#8DCAFF] text-[8.5px] font-mono font-bold">
                  Core (EI) + Frame (GA)
                </text>
                <text x="117" y="261" textAnchor="middle" className="fill-[#647783] dark:fill-[#9CB2C2] text-[8px] font-mono">
                  Flex {current.flexSharePct.toFixed(0)}% · Shear {current.shearSharePct.toFixed(0)}%
                </text>

                {/* RIGHT PANEL: Inter-Story Drift Ratio Profile */}
                <text x="472" y="18" textAnchor="middle" className="fill-[#173B59] dark:fill-[#DDEAF5] text-[10.5px] font-bold">
                  {isEn ? 'Inter-Story Drift Profile (Δ_i / h_s)' : 'پروفیل دریفت نسبی طبقه (Δ_i / h_s)'}
                </text>
                <text x="472" y="32" textAnchor="middle" className="fill-[#647783] dark:fill-[#9CB2C2] text-[8.5px] font-mono">
                  Peak Story #{current.maxStoryDriftLevel}: h_s/{Math.round(current.maxStoryDriftInv)} vs Roof H/{Math.round(current.roofDriftInv)}
                </text>

                {/* Axes */}
                <line x1="360" y1={topY} x2="360" y2={baseY} stroke="#475569" strokeWidth="1.5" />
                <line x1="360" y1={baseY} x2="592" y2={baseY} stroke="#475569" strokeWidth="1.5" />

                {/* H/500 vertical reference line */}
                {h500X <= 586 && (
                  <g>
                    <line x1={h500X} y1={topY} x2={h500X} y2={baseY} stroke="#DC2626" strokeWidth="1.2" strokeDasharray="4 3" />
                    <text x={h500X} y={topY - 4} textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[8px] font-mono font-bold">
                      1/500
                    </text>
                  </g>
                )}

                {/* Average Roof Drift vertical line */}
                <line x1={avgRoofX} y1={topY + 12} x2={avgRoofX} y2={baseY} stroke="#64748B" strokeWidth="1.1" strokeDasharray="2 3" />

                {/* Component Drift Curves (Flexural Blue, Shear Amber, Total Teal) */}
                <path d={flexDriftPath} fill="none" stroke="#0065CF" strokeWidth="1.7" strokeDasharray="4 3" opacity="0.85" />
                <path d={shearDriftPath} fill="none" stroke="#D97706" strokeWidth="1.7" strokeDasharray="4 3" opacity="0.85" />
                <path d={totalDriftPath} fill="none" stroke="#0F766E" strokeWidth="2.8" />

                {/* Peak Inter-Story Drift Dot + Halo Label */}
                {(() => {
                  const px = ratioToX(peakPt.totalStoryDriftRatio);
                  const py = zToY(peakPt.zRatio);
                  const labelRight = px < 500;
                  const bx = labelRight ? px + 8 : px - 86;
                  const by = Math.max(topY + 6, Math.min(baseY - 22, py - 8));
                  return (
                    <g>
                      <circle cx={px} cy={py} r="4.8" className="fill-teal-600 stroke-white dark:stroke-[#0B1722]" strokeWidth="1.5" />
                      <rect x={bx} y={by} width="78" height="16" rx="4" className="fill-white/95 dark:fill-[#0B1722]/95 stroke-teal-600/50" strokeWidth="1" />
                      <text x={bx + 39} y={by + 11} textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[8.2px] font-mono font-bold">
                        St.{current.maxStoryDriftLevel}: 1/{Math.round(current.maxStoryDriftInv)}
                      </text>
                    </g>
                  );
                })()}

                {/* Axis Ticks & Legend */}
                <text x="354" y={topY + 4} textAnchor="end" className="fill-[#476177] dark:fill-[#9CB2C2] text-[8px] font-mono">40F</text>
                <text x="354" y={(topY + baseY) / 2 + 3} textAnchor="end" className="fill-[#476177] dark:fill-[#9CB2C2] text-[8px] font-mono">20F</text>
                <text x="354" y={baseY} textAnchor="end" className="fill-[#476177] dark:fill-[#9CB2C2] text-[8px] font-mono">0F</text>

                <text x="476" y="248" textAnchor="middle" className="fill-[#476177] dark:fill-[#9CB2C2] text-[8.5px] font-mono">
                  Inter-Story Drift Ratio Δ_i / h_s →
                </text>
                <g className="text-[8px] font-mono">
                  <line x1="364" y1="261" x2="378" y2="261" stroke="#0065CF" strokeWidth="1.8" strokeDasharray="3 2" />
                  <text x="382" y="264" className="fill-[#0056B8] dark:fill-[#8DCAFF]">Core</text>
                  <line x1="422" y1="261" x2="436" y2="261" stroke="#D97706" strokeWidth="1.8" strokeDasharray="3 2" />
                  <text x="440" y="264" className="fill-amber-700 dark:fill-amber-300">Frame</text>
                  <line x1="488" y1="261" x2="502" y2="261" stroke="#0F766E" strokeWidth="2.6" />
                  <text x="506" y="264" className="fill-teal-700 dark:fill-teal-300 font-bold">Total</text>
                </g>
              </svg>
            </div>
          </div>

          {/* Live Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-3 space-y-1.5 block">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#102B42] dark:text-white">{isEn ? 'Flexural Stiffness EI' : 'سختی خمشی هسته EI'}</span>
                <span dir="ltr" className="font-mono-tabular text-[#0065CF] dark:text-[#8DCAFF]">
                  {eiGNm2.toLocaleString('en-US')} GN·m²
                </span>
              </div>
              <input
                type="range"
                min={9000}
                max={36000}
                step={500}
                value={eiGNm2}
                onChange={(e) => setEiGNm2(Number(e.target.value))}
                className="w-full accent-[#0065CF] cursor-pointer"
              />
            </label>

            <label className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-3 space-y-1.5 block">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#102B42] dark:text-white">{isEn ? 'Shear Stiffness GA' : 'سختی برشی قاب GA'}</span>
                <span dir="ltr" className="font-mono-tabular text-amber-700 dark:text-amber-300">
                  {gaGN.toFixed(1)} GN
                </span>
              </div>
              <input
                type="range"
                min={4.0}
                max={18.0}
                step={0.5}
                value={gaGN}
                onChange={(e) => setGaGN(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </label>

            <label className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-3 space-y-1.5 block">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#102B42] dark:text-white">{isEn ? 'Wind Pressure w' : 'فشار باد معادل w'}</span>
                <span dir="ltr" className="font-mono-tabular text-sky-700 dark:text-sky-300">
                  {wWindKPa.toFixed(2)} kPa
                </span>
              </div>
              <input
                type="range"
                min={1.0}
                max={3.0}
                step={0.05}
                value={wWindKPa}
                onChange={(e) => setWWindKPa(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
            </label>
          </div>

          {/* 3 Separated Engineering KPI Cards: Roof Drift vs Story Drift vs P-Delta */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div
              className={`rounded-xl border p-3.5 space-y-1 ${
                current.passesH500
                  ? 'border-emerald-500/35 bg-emerald-50/70 dark:bg-emerald-950/25'
                  : 'border-rose-500/40 bg-rose-50/75 dark:bg-rose-950/25'
              }`}
            >
              <div className="text-[11px] font-bold text-[#365672] dark:text-[#C4D6E5]">
                {isEn ? '1. Roof Displacement & Overall Drift' : '۱. جابه‌جایی بام و نسبت کل'}
              </div>
              <div className="text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
                {fmt(current.deltaTop_mm, 1)} mm · H / {Math.round(current.roofDriftInv)}
              </div>
              <div className="text-[11px] text-[#476177] dark:text-[#9CB2C2]">
                {isEn
                  ? `Flex ${(Math.round(current.deltaFlexTop_mm * 10) / 10).toFixed(1)} + Shear ${(Math.round(current.deltaShearTop_mm * 10) / 10).toFixed(1)} mm (${current.passesH500 ? 'Passes H/500' : 'Exceeds H/500'})`
                  : `خمشی ${fmt(Math.round(current.deltaFlexTop_mm * 10) / 10, 1)} + برشی ${fmt(Math.round(current.deltaShearTop_mm * 10) / 10, 1)} mm (${current.passesH500 ? 'مجاز H/500' : 'بیش از H/500'})`}
              </div>
            </div>

            <div className="rounded-xl border border-teal-500/35 bg-teal-50/70 dark:bg-teal-950/25 p-3.5 space-y-1">
              <div className="text-[11px] font-bold text-teal-800 dark:text-teal-300">
                {isEn ? '2. Peak Inter-Story Drift (Non-Uniform!)' : '۲. بیشینهٔ دریفت طبقه (محلی)'}
              </div>
              <div className="text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
                h_s / {Math.round(current.maxStoryDriftInv)} (St. {current.maxStoryDriftLevel})
              </div>
              <div className="text-[11px] text-[#476177] dark:text-[#9CB2C2]">
                {isEn
                  ? `${peakPt.totalStoryDrift_mm.toFixed(2)} mm over 4.0 m story — stricter than roof average!`
                  : `${fmt(peakPt.totalStoryDrift_mm, 2)} mm در ارتفاع ۴ متر — بحرانی‌تر از میانگین بام!`}
              </div>
            </div>

            <div
              className={`rounded-xl border p-3.5 space-y-1 ${
                current.exceedsTheta010
                  ? 'border-amber-500/45 bg-amber-50/75 dark:bg-amber-950/25'
                  : 'border-[#0065CF]/25 bg-[#F2F8FF]/80 dark:bg-[#122436]'
              }`}
            >
              <div className="text-[11px] font-bold text-[#0056B8] dark:text-[#8DCAFF]">
                {isEn ? '3. Global P-Delta Index (θ & B2)' : '۳. شاخص پایداری P-Delta (θ و B2)'}
              </div>
              <div className="text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
                θ = {current.thetaPdelta.toFixed(4)} · B₂ = {current.B2.toFixed(3)}
              </div>
              <div className="text-[11px] text-[#476177] dark:text-[#9CB2C2]">
                {isEn
                  ? 'Independent of wind w — driven by W_grav and stiffness.'
                  : 'مستقل از شدت باد — تابع وزن ثقلی و سختی سازه.'}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-[#365672] dark:text-[#C4D6E5] leading-relaxed">
            {isEn
              ? 'Each scenario below perturbs ONE parameter from the 160 m baseline tower and is cross-checked live against Tool #28 (tall_building_wind). Notice two non-obvious facts: (1) Changing wind pressure w changes Δ_top proportionally but leaves θ untouched; (2) Increasing height by +20% nearly doubles roof drift because bending scales as H⁴.'
              : 'هر ردیف جدول زیر با تغییر یک پارامتر نسبت به برج مبنای ۱۶۰ متری و با موتور زندهٔ ابزار ۲۸ (tall_building_wind) محاسبه شده است. به دو نکتهٔ کلیدی توجه کن: (۱) تغییر فشار باد w خیز بام را متناسب عوض می‌کند ولی θ را دقیقاً ثابت نگه می‌دارد؛ (۲) تنها +۲۰٪ افزایش ارتفاع، خیز بام را تقریباً ۲ برابر می‌کند (اثر توان چهارم H⁴).'}
          </p>

          <div className="table-scroll-box overflow-x-auto rounded-xl border border-[#647783]/20 dark:border-[#243B4E]">
            <table className="w-full min-w-[580px] text-xs text-start border-collapse">
              <thead>
                <tr className="bg-[#F2F6FA] dark:bg-[#16293B] text-[#173B59] dark:text-[#D9E7F2]">
                  <th className="py-2.5 px-3 font-bold text-start">{isEn ? 'Scenario' : 'سناریوی تغییر'}</th>
                  <th className="py-2.5 px-3 font-bold text-start">{isEn ? 'Change' : 'میزان تغییر'}</th>
                  <th className="py-2.5 px-3 font-bold text-start">{isEn ? 'Roof Δ_top' : 'خیز بام Δ_top'}</th>
                  <th className="py-2.5 px-3 font-bold text-start">{isEn ? 'Drift Ratio' : 'نسبت بام'}</th>
                  <th className="py-2.5 px-3 font-bold text-start">{isEn ? 'P-Delta θ (B2)' : 'پایداری θ (B2)'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#647783]/15 dark:divide-[#243B4E] bg-white dark:bg-[#0B1722]">
                {sensitivityRows.map((row, idx) => (
                  <tr key={`${row.key}-${idx}`}>
                    <td className="py-2.5 px-3 font-semibold text-[#102B42] dark:text-[#EFF7FF]">
                      {isEn ? row.labelEn : row.labelFa}
                    </td>
                    <td className="py-2.5 px-3 text-[#476177] dark:text-[#9CB2C2]">
                      {isEn ? row.changeLabelEn : row.changeLabelFa}
                    </td>
                    <td className="py-2.5 px-3 font-mono-tabular whitespace-nowrap" dir="ltr">
                      <span className="font-bold text-[#102B42] dark:text-white">{row.deltaTop_mm.toFixed(1)} mm</span>{' '}
                      <span className={row.deltaTopChangePct > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-300'}>
                        ({row.deltaTopChangePct > 0 ? '+' : ''}{row.deltaTopChangePct.toFixed(1)}%)
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono-tabular whitespace-nowrap" dir="ltr">
                      H / {Math.round(row.roofDriftInv)}
                    </td>
                    <td className="py-2.5 px-3 font-mono-tabular whitespace-nowrap" dir="ltr">
                      {row.thetaPdelta.toFixed(4)} ({row.B2.toFixed(3)})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Footer CTA to Tool #28 (tall_building_wind) */}
      {onOpenTallCalculator && (
        <div className="pt-2 border-t uni-divider flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#476177] dark:text-[#9CB2C2]">
            {isEn
              ? 'Adjust all 7 tower parameters (H, B, D, w, EI, GA, W) in the Special Structures Lab.'
              : 'برای تغییر هم‌زمان هر ۷ ورودی برج (H، B، D، w، EI، GA و W) وارد آزمایشگاه سازه‌های خاص شو.'}
          </span>
          <button
            type="button"
            onClick={onOpenTallCalculator}
            className="min-h-11 rounded-full bg-[#0065CF] hover:bg-[#0052A8] text-white px-4 text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isEn
                ? `Open tall_building_wind (Tool #${specialCalc?.num ?? '28'})`
                : `باز کردن tall_building_wind (ابزار ${specialCalc?.num ?? '۲۸'})`}
            </span>
          </button>
        </div>
      )}
    </section>
  );
};
