import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  HelpCircle,
  Layers,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  CRANE_LOAD_PATH_NODES,
  DEFAULT_CRANE_GIRDER,
  evaluateCraneAtPosition,
  evaluateCraneRunwayEnvelope,
  type CraneLoadPathNode,
} from '../../lib/special_structures/crane_runway_girder';

interface CraneRunwayGirderLabProps {
  langMode: LangMode;
  onOpenFrame2D?: () => void;
}

type CraneTab = 'moving_wheels' | 'load_path';
type BarreGuess = 'symmetric' | 'barre_offset' | 'support' | null;

export const CraneRunwayGirderLab: React.FC<CraneRunwayGirderLabProps> = ({
  langMode,
  onOpenFrame2D,
}) => {
  const isEn = langMode === 'en';
  const [activeTab, setActiveTab] = useState<CraneTab>('moving_wheels');
  const [x1M, setX1M] = useState<number>(5.2); // Start at Barré critical moment position
  const [wheelLoadKN, setWheelLoadKN] = useState<number>(DEFAULT_CRANE_GIRDER.wheelLoadStatic_kN);
  const [ix1e9, setIx1e9] = useState<number>(DEFAULT_CRANE_GIRDER.Ix_1e9mm4);
  const [guess, setGuess] = useState<BarreGuess>(null);
  const [activeNodeId, setActiveNodeId] = useState<CraneLoadPathNode['id']>('girder');

  const input = useMemo(
    () => ({
      ...DEFAULT_CRANE_GIRDER,
      wheelLoadStatic_kN: wheelLoadKN,
      Ix_1e9mm4: ix1e9,
    }),
    [wheelLoadKN, ix1e9]
  );

  const pos = useMemo(() => evaluateCraneAtPosition(input, x1M), [input, x1M]);
  const env = useMemo(() => evaluateCraneRunwayEnvelope(input), [input]);
  const activeNode = useMemo(
    () => CRANE_LOAD_PATH_NODES.find((n) => n.id === activeNodeId) ?? CRANE_LOAD_PATH_NODES[2],
    [activeNodeId]
  );

  const fmt = (n: number, dec = 1) =>
    n.toLocaleString(isEn ? 'en-US' : 'fa-IR', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    });

  // Left SVG elevation geometry (x = 34..374 -> 340 px = L = 12 m)
  const xToPx = (xm: number) => 34 + (xm / input.span_m) * 340;
  const maxEnvM = Math.max(100, env.Mmax_static_kNm);
  const mToY = (mkNm: number) => 226 - (mkNm / maxEnvM) * 76;

  const momentPath = pos.momentCurve
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xToPx(pt.x_m).toFixed(1)} ${mToY(pt.M_kNm).toFixed(1)}`)
    .join(' ');
  const momentArea = `${momentPath} L 374 226 L 34 226 Z`;

  const w1Px = xToPx(pos.x1_m);
  const w2Px = xToPx(pos.x2_m);
  const isAtShear = Math.abs(pos.x1_m - 0) < 0.08;
  const isAtSym = Math.abs(pos.x1_m - (input.span_m - input.wheelbase_m) / 2) < 0.08;
  const isAtBarre = Math.abs(pos.x1_m - env.x1CritMoment_m) < 0.08;

  const resetAll = () => {
    setX1M(5.2);
    setWheelLoadKN(DEFAULT_CRANE_GIRDER.wheelLoadStatic_kN);
    setIx1e9(DEFAULT_CRANE_GIRDER.Ix_1e9mm4);
  };

  return (
    <section
      data-testid="crane-runway-girder-lab"
      className="uni-panel p-4 sm:p-6 space-y-5"
      aria-label={
        isEn
          ? 'Interactive Overhead Crane Runway Girder & Industrial Load-Path Studio'
          : 'آزمایشگاه تعاملی تیر حمال جرثقیل سقفی و مسیر انتقال بار در سوله صنعتی'
      }
    >
      {/* Header + Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b uni-divider pb-4">
        <div className="space-y-1">
          <div className="text-xs font-bold text-violet-700 dark:text-violet-300">
            {isEn
              ? 'CE-995 Interactive Studio · Overhead Crane Runway Girder (L = 12 m, a = 3.2 m)'
              : 'آزمایشگاه تعاملی CE-995 · تیر حمال جرثقیل سقفی (L = 12 m، فاصلهٔ چرخ‌ها a = 3.2 m)'}
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#102B42] dark:text-white">
            {isEn
              ? 'Find Critical Wheel Positions & Separate Impact, Fatigue & Serviceability'
              : 'یافتن وضعیت بحرانی چرخ‌ها و تفکیک ضربه، خستگی چرخه‌ای و خیز بهره‌برداری'}
          </h3>
        </div>

        <div className="inline-flex flex-wrap rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] p-1 gap-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('moving_wheels')}
            className={`min-h-11 px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'moving_wheels'
                ? 'bg-violet-600 text-white'
                : 'text-[#365672] dark:text-[#C4D6E5] hover:bg-white/70 dark:hover:bg-[#1E364D]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isEn ? 'Moving Wheels & Checks' : 'حرکت چرخ‌ها و کنترل‌ها'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('load_path')}
            className={`min-h-11 px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'load_path'
                ? 'bg-violet-600 text-white'
                : 'text-[#365672] dark:text-[#C4D6E5] hover:bg-white/70 dark:hover:bg-[#1E364D]'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isEn ? 'Industrial Load Path (6 Steps)' : 'مسیر بار در سوله (۶ گام)'}</span>
          </button>
        </div>
      </div>

      {activeTab === 'moving_wheels' ? (
        <div className="space-y-4">
          {/* Guess-First Prompt */}
          <div className="rounded-xl border border-[#0065CF]/20 bg-[#F2F8FF]/80 dark:bg-[#122436] p-3.5 space-y-2.5">
            <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-[#102B42] dark:text-white">
              <HelpCircle className="w-4 h-4 text-[#0065CF] dark:text-[#8DCAFF] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {isEn
                  ? 'Predict before moving the crane: Does placing the two wheels symmetrically around midspan (x₁ = 4.4 m, x₂ = 7.6 m) produce the absolute maximum bending moment?'
                  : 'پیش از حرکت دادن جرثقیل حدس بزن: آیا قرار دادن دو چرخ به‌صورت دقیقاً قرینه در دو طرف وسط دهانه (x₁ = 4.4 m و x₂ = 7.6 m) بیشترین لنگر خمشی ممکن را در تیر می‌سازد؟'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  {
                    id: 'symmetric' as const,
                    fa: 'بله — تقارن کامل همیشه بیشترین لنگر را می‌دهد',
                    en: 'Yes — symmetric placement always maximizes moment',
                  },
                  {
                    id: 'barre_offset' as const,
                    fa: 'خیر — جابه‌جایی به x₁* = L/2 − a/4 = 5.2 m لنگر بیشتری می‌سازد',
                    en: 'No — Barré offset x₁* = L/2 − a/4 = 5.2 m gives higher M',
                  },
                  {
                    id: 'support' as const,
                    fa: 'بیشترین لنگر زمانی است که چرخ اول روی تکیه‌گاه باشد',
                    en: 'Moment peaks when Wheel 1 sits directly at the support',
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
                        ? opt.id === 'barre_offset'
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
                    ? `Three different checks have three different critical positions! (1) Support shear peaks at x₁ = 0.0 m (V_stat = ${env.Vmax_static_kN.toFixed(1)} kN); (2) Midspan deflection peaks at symmetric x₁ = 4.4 m (δ = ${env.deltaServiceMax_mm.toFixed(2)} mm); (3) Bending moment peaks at Barré’s offset x₁* = 5.2 m (M_stat = ${env.Mmax_static_kNm.toFixed(1)} kN·m vs. symmetric ${env.M_symmetricMidspan_static_kNm.toFixed(1)} kN·m).`
                    : `هر معیار طراحی، مکان بحرانی خودش را دارد! (۱) برش تکیه‌گاهی در x₁ = 0.0 m بیشینه است (${fmt(env.Vmax_static_kN, 1)} kN)؛ (۲) خیز وسط دهانه در حالت قرینهٔ x₁ = 4.4 m بیشینه است (${fmt(env.deltaServiceMax_mm, 2)} mm)؛ (۳) اما لنگر خمشی در موقعیت قضیهٔ باره x₁* = 5.2 m به بیشترین مقدار می‌رسد (${fmt(env.Mmax_static_kNm, 1)} در برابر ${fmt(env.M_symmetricMidspan_static_kNm, 1)} kN·m حالت قرینه)!`}
                </p>
              </div>
            )}
          </div>

          {/* Critical Position Quick Jump Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setX1M(0)}
                className={`min-h-11 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  isAtShear
                    ? 'border-rose-600 bg-rose-600 text-white'
                    : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] text-[#2D4A63] dark:text-[#C8D9E8]'
                }`}
              >
                {isEn ? 'Max Shear (x₁ = 0.0 m)' : 'برش بحرانی (x₁ = 0.0 m)'}
              </button>
              <button
                type="button"
                onClick={() => setX1M(Number(((input.span_m - input.wheelbase_m) / 2).toFixed(2)))}
                className={`min-h-11 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  isAtSym
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] text-[#2D4A63] dark:text-[#C8D9E8]'
                }`}
              >
                {isEn ? 'Symmetric / Max δ (x₁ = 4.4 m)' : 'قرینه / بیشترین خیز (x₁ = 4.4 m)'}
              </button>
              <button
                type="button"
                onClick={() => setX1M(Number(env.x1CritMoment_m.toFixed(2)))}
                className={`min-h-11 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  isAtBarre
                    ? 'border-violet-600 bg-violet-600 text-white'
                    : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] text-[#2D4A63] dark:text-[#C8D9E8]'
                }`}
              >
                {isEn ? 'Barré Max Moment (x₁* = 5.2 m)' : 'لنگر بیشینهٔ باره (x₁* = 5.2 m)'}
              </button>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="min-h-11 rounded-xl border border-[#647783]/25 dark:border-[#243B4E] px-3 text-xs font-bold text-[#365672] dark:text-[#C4D6E5] hover:bg-[#F2F6FA] dark:hover:bg-[#16293B] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isEn ? 'Reset' : 'بازنشانی'}</span>
            </button>
          </div>

          {/* Dual Responsive SVG: Elevation + Live M(x) (Left) + Biaxial Top-Channel Section (Right) */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-2.5 sm:p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs px-1">
              <span className="font-semibold text-[#476177] dark:text-[#9CB2C2]">
                {isEn
                  ? 'Left: Moving 2-Wheel Bridge & Live Static M(x) · Right: Girder + Top Channel Cap (M_x + M_y)'
                  : 'چپ: حرکت دو چرخ جرثقیل و نمودار لنگر استاتیکی M(x) · راست: مقطع تیر حمال و ناودانی بال بالایی'}
              </span>
              <span dir="ltr" className="font-bold font-mono-tabular text-violet-700 dark:text-violet-300">
                x₁ = {pos.x1_m.toFixed(2)} m · x₂ = {pos.x2_m.toFixed(2)} m · M = {pos.M_peakAtPos_static_kNm.toFixed(1)} kN·m
              </span>
            </div>

            <div dir="ltr" className="w-full">
              <svg
                viewBox="0 0 640 266"
                className="w-full h-auto"
                role="img"
                aria-label={
                  isEn
                    ? 'Crane runway girder elevation with two moving bridge wheels, live bending moment diagram, and girder cross-section with top channel cap'
                    : 'نمای جانبی تیر حمال جرثقیل با دو چرخ متحرک، نمودار لنگر خمشی و مقطع عرضی با ناودانی بال بالایی'
                }
              >
                <line x1="414" y1="14" x2="414" y2="252" stroke="#94A3B8" strokeWidth="1" strokeDasharray="4 4" opacity="0.5" />

                {/* LEFT TITLE */}
                <text x="204" y="16" textAnchor="middle" className="fill-[#173B59] dark:fill-[#DDEAF5] text-[10.5px] font-bold">
                  {isEn ? 'Crane Runway Span & Bending Moment' : 'دهانهٔ تیر حمال و نمودار لنگر خمشی'}
                </text>
                <text x="204" y="29" textAnchor="middle" className="fill-[#647783] dark:fill-[#9CB2C2] text-[8.2px] font-mono">
                  L = 12.0 m · Wheelbase a = 3.2 m
                </text>

                {/* Crane Bridge Beam + 2 Wheels */}
                <rect
                  x={w1Px - 10}
                  y="36"
                  width={w2Px - w1Px + 20}
                  height="16"
                  rx="3"
                  className="fill-amber-400/85 stroke-amber-800 dark:stroke-amber-300"
                  strokeWidth="1.5"
                />
                <text
                  x={(w1Px + w2Px) / 2}
                  y="47"
                  textAnchor="middle"
                  className="fill-[#2D1F0B] text-[8px] font-mono font-bold"
                >
                  End Truck (a=3.2m)
                </text>

                {/* Wheel 1 & Wheel 2 + downward arrows */}
                {[w1Px, w2Px].map((wx, idx) => (
                  <g key={idx}>
                    <circle cx={wx} cy="59" r="6" className="fill-[#334155] dark:fill-[#CBD5E1] stroke-[#0F172A]" strokeWidth="1.3" />
                    <line x1={wx} y1="66" x2={wx} y2="85" stroke="#DC2626" strokeWidth="2.1" />
                    <polygon points={`${wx},91 ${wx - 4},84 ${wx + 4},84`} fill="#DC2626" />
                  </g>
                ))}
                <text x={(w1Px + w2Px) / 2} y="78" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[8.5px] font-mono font-bold">
                  P_w = {wheelLoadKN} kN (×2)
                </text>

                {/* Crane Rail + Runway Girder */}
                <rect x="34" y="92" width="340" height="4" className="fill-[#64748B]" />
                <rect x="34" y="96" width="340" height="12" className="fill-[#0065CF]/80 dark:fill-[#64B5FF]/80" />

                {/* Midspan Reference Tick */}
                <line x1={xToPx(input.span_m / 2)} y1="90" x2={xToPx(input.span_m / 2)} y2="232" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />

                {/* Pin & Roller Supports + Live Reactions */}
                <polygon points="34,108 26,120 42,120" className="fill-[#334155] dark:fill-[#94A3B8]" />
                <polygon points="374,108 366,120 382,120" className="fill-[#334155] dark:fill-[#94A3B8]" />
                <text x="34" y="133" textAnchor="middle" className="fill-[#0056B8] dark:fill-[#8DCAFF] text-[8.5px] font-mono font-bold">
                  R_A={pos.RA_static_kN.toFixed(0)}kN
                </text>
                <text x="374" y="133" textAnchor="middle" className="fill-[#0056B8] dark:fill-[#8DCAFF] text-[8.5px] font-mono font-bold">
                  R_B={pos.RB_static_kN.toFixed(0)}kN
                </text>

                {/* Live Static Bending Moment Diagram (y = 148..226) */}
                <line x1="34" y1="226" x2="374" y2="226" stroke="#475569" strokeWidth="1.4" />
                <path d={momentArea} className="fill-violet-500/20" />
                <path d={momentPath} fill="none" stroke="#7C3AED" strokeWidth="2.4" />

                {/* Peak Moment Dot */}
                {(() => {
                  const peakX = pos.M_underWheel1_kNm >= pos.M_underWheel2_kNm ? w1Px : w2Px;
                  const peakY = mToY(pos.M_peakAtPos_static_kNm);
                  return (
                    <g>
                      <circle cx={peakX} cy={peakY} r="4.5" fill="#7C3AED" stroke="#FFF" strokeWidth="1.4" />
                      <text
                        x={Math.min(325, Math.max(82, peakX))}
                        y={Math.max(146, peakY - 7)}
                        textAnchor="middle"
                        className="fill-violet-800 dark:fill-violet-300 text-[8.8px] font-mono font-bold"
                      >
                        M_stat = {pos.M_peakAtPos_static_kNm.toFixed(1)} kN·m
                      </text>
                    </g>
                  );
                })()}

                <text x="204" y="244" textAnchor="middle" className="fill-[#476177] dark:fill-[#9CB2C2] text-[8.5px] font-mono">
                  Static M(x) · Midspan δ_stat = {pos.deltaMid_static_mm.toFixed(2)} mm
                </text>
                <text x="204" y="257" textAnchor="middle" className="fill-[#647783] dark:fill-[#9CB2C2] text-[8px] font-mono">
                  With +25% Impact: M_imp = {(pos.M_peakAtPos_static_kNm * 1.25).toFixed(1)} kN·m
                </text>

                {/* RIGHT PANEL: Crane Girder Cross-Section with Top Channel Cap */}
                <text x="528" y="16" textAnchor="middle" className="fill-[#173B59] dark:fill-[#DDEAF5] text-[10.5px] font-bold">
                  {isEn ? 'Section: Top Channel + Biaxial Load' : 'مقطع تیر حمال + ناودانی بال بالایی'}
                </text>

                {/* Vertical Impact Arrow P_imp */}
                <text x="528" y="36" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[8px] font-mono font-bold">
                  1.25 P_w
                </text>
                <line x1="528" y1="40" x2="528" y2="60" stroke="#DC2626" strokeWidth="2.4" />
                <polygon points="528,66 523.5,58 532.5,58" fill="#DC2626" />

                {/* Lateral Trolley Surge Arrow F_lat at Rail Head */}
                <line x1="452" y1="76" x2="508" y2="76" stroke="#0284C7" strokeWidth="2.2" />
                <polygon points="514,76 506,72 506,80" fill="#0284C7" />
                <text x="478" y="70" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[8px] font-mono font-bold">
                  F_lat (20%)
                </text>

                {/* Crane Rail */}
                <rect x="521" y="69" width="14" height="14" rx="1.5" className="fill-[#475569] dark:fill-[#CBD5E1]" />

                {/* Auxiliary Horizontal Channel Cap on Top Flange (boosts I_y!) */}
                <path
                  d="M 484 88 L 572 88 L 572 104 L 564 104 L 564 96 L 492 96 L 492 104 L 484 104 Z"
                  className="fill-sky-600/80 dark:fill-sky-400/80 stroke-[#0F172A] dark:stroke-white"
                  strokeWidth="1"
                />
                {/* Main I-Girder Top Flange, Web & Bottom Tension Flange */}
                <rect x="498" y="96" width="60" height="9" className="fill-[#1E3A5F] dark:fill-[#64B5FF]" />
                <rect x="523" y="105" width="10" height="88" className="fill-[#1E3A5F] dark:fill-[#64B5FF]" />
                <rect x="498" y="193" width="60" height="10" className="fill-rose-600/85 dark:fill-rose-400/85" />

                {/* Callouts */}
                <text x="580" y="98" className="fill-sky-700 dark:fill-sky-300 text-[7.8px] font-mono font-bold">
                  Channel
                </text>
                <text x="580" y="108" className="fill-sky-700 dark:fill-sky-300 text-[7.5px] font-mono">
                  (boosts I_y)
                </text>
                <text x="528" y="220" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[8px] font-mono font-bold">
                  Bottom Tension Flange
                </text>
                <text x="528" y="233" textAnchor="middle" className="fill-[#476177] dark:fill-[#9CB2C2] text-[7.8px] font-mono">
                  Cyclic Fatigue Δσ = {env.fatigueStressRangeBot_MPa.toFixed(1)} MPa
                </text>
                <text x="528" y="247" textAnchor="middle" className="fill-[#647783] dark:fill-[#9CB2C2] text-[7.8px] font-mono">
                  Continuous welds only!
                </text>
              </svg>
            </div>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-3 space-y-1.5 block">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#102B42] dark:text-white">{isEn ? 'Left Wheel Position x₁' : 'موقعیت چرخ چپ x₁'}</span>
                <span dir="ltr" className="font-mono-tabular text-violet-700 dark:text-violet-300">
                  {pos.x1_m.toFixed(2)} m
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={Number((input.span_m - input.wheelbase_m).toFixed(2))}
                step={0.1}
                value={pos.x1_m}
                onChange={(e) => setX1M(Number(e.target.value))}
                className="w-full accent-violet-600 cursor-pointer"
              />
            </label>

            <label className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-3 space-y-1.5 block">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#102B42] dark:text-white">{isEn ? 'Static Wheel Load P_w' : 'بار استاتیکی هر چرخ P_w'}</span>
                <span dir="ltr" className="font-mono-tabular text-rose-700 dark:text-rose-300">
                  {wheelLoadKN} kN
                </span>
              </div>
              <input
                type="range"
                min={80}
                max={260}
                step={10}
                value={wheelLoadKN}
                onChange={(e) => setWheelLoadKN(Number(e.target.value))}
                className="w-full accent-rose-600 cursor-pointer"
              />
            </label>

            <label className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-3 space-y-1.5 block">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#102B42] dark:text-white">{isEn ? 'Girder Inertia I_x' : 'ممان اینرسی تیر I_x'}</span>
                <span dir="ltr" className="font-mono-tabular text-[#0065CF] dark:text-[#8DCAFF]">
                  {ix1e9.toFixed(2)}×10⁹ mm⁴
                </span>
              </div>
              <input
                type="range"
                min={1.6}
                max={4.5}
                step={0.05}
                value={ix1e9}
                onChange={(e) => setIx1e9(Number(e.target.value))}
                className="w-full accent-[#0065CF] cursor-pointer"
              />
            </label>
          </div>

          {/* 3 Contrasted Design Criteria Cards: Strength+Impact vs Cyclic Fatigue vs Serviceability Deflection */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl border border-rose-500/35 bg-rose-50/70 dark:bg-rose-950/25 p-3.5 space-y-1">
              <div className="text-[11px] font-bold text-rose-800 dark:text-rose-300">
                {isEn ? '1. Strength + Impact (+25%) + Surge' : '۱. مقاومت + ضربه (+۲۵٪) + جانبی'}
              </div>
              <div className="text-base sm:text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
                M_imp = {fmt(env.Mmax_withImpact_kNm, 1)} kN·m
              </div>
              <div className="text-[11px] text-[#476177] dark:text-[#9CB2C2]">
                {isEn
                  ? `V_imp = ${env.Vmax_withImpact_kN.toFixed(1)} kN · M_y = ${env.My_topFlange_kNm.toFixed(1)} kN·m · Top biaxial ${env.topFlangeBiaxialServiceImp_MPa.toFixed(0)} MPa`
                  : `تنش دومحورهٔ بال بالا: ${fmt(env.topFlangeBiaxialServiceImp_MPa, 0)} MPa · برش با ضربه: ${fmt(env.Vmax_withImpact_kN, 1)} kN · لنگر عرضی: ${fmt(env.My_topFlange_kNm, 1)} kN·m`}
              </div>
            </div>

            <div className="rounded-xl border border-amber-500/35 bg-amber-50/75 dark:bg-amber-950/25 p-3.5 space-y-1">
              <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                {isEn ? '2. Cyclic Fatigue Range (Unfactored!)' : '۲. دامنهٔ تنش خستگی (بدون ضریب بار)'}
              </div>
              <div className="text-base sm:text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
                Δσ = {fmt(env.fatigueStressRangeBot_MPa, 1)} MPa
              </div>
              <div className="text-[11px] text-[#476177] dark:text-[#9CB2C2]">
                {isEn
                  ? 'Uses unfactored static M_stat / S_x,bot — governed by weld detail & cycle count N, not F_y.'
                  : 'بر مبنای لنگر استاتیکی بدون ضربه و بدون ضریب بار — تابع جزئیات جوش و تعداد چرخه‌ها (نه تنش تسلیم).'}
              </div>
            </div>

            <div
              className={`rounded-xl border p-3.5 space-y-1 ${
                env.passesL600
                  ? 'border-emerald-500/35 bg-emerald-50/70 dark:bg-emerald-950/25'
                  : 'border-rose-500/40 bg-rose-50/75 dark:bg-rose-950/25'
              }`}
            >
              <div className="text-[11px] font-bold text-[#365672] dark:text-[#C4D6E5]">
                {isEn ? '3. Service Deflection (Static, NO Impact)' : '۳. خیز بهره‌برداری (استاتیکی، بدون ضربه)'}
              </div>
              <div className="text-base sm:text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
                δ = {fmt(env.deltaServiceMax_mm, 2)} mm (L/{Math.round(env.serviceDeflectionInv)})
              </div>
              <div className="text-[11px] text-[#476177] dark:text-[#9CB2C2]">
                {isEn
                  ? `${env.passesL600 ? 'Passes L/600' : 'Fails L/600'} · ${env.passesL800 ? 'Passes L/800' : 'Exceeds L/800 (heavy mill)'}`
                  : `${env.passesL600 ? 'مجاز برای L/600' : 'نامناسب برای L/600'} · ${env.passesL800 ? 'مجاز برای L/800' : 'بیش از L/800 (کارگاه سنگین)'}`}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* 6-Step Interactive Load Path Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {CRANE_LOAD_PATH_NODES.map((node) => {
              const active = node.id === activeNodeId;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveNodeId(node.id)}
                  className={`min-h-11 rounded-xl border px-2.5 py-2 text-start text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'border-violet-600 bg-violet-600 text-white'
                      : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] text-[#2D4A63] dark:text-[#C8D9E8] hover:border-violet-500/50'
                  }`}
                >
                  <span dir="ltr" className="font-mono-tabular opacity-80 me-1">
                    {node.stepNum}.
                  </span>
                  <span>{isEn ? node.titleEn.split(' (')[0] : node.titleFa.split(' (')[0]}</span>
                </button>
              );
            })}
          </div>

          {/* Industrial Portal Frame Cross-Section Load-Path SVG */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-3 space-y-3">
            <div dir="ltr" className="w-full">
              <svg
                viewBox="0 0 640 232"
                className="w-full h-auto"
                role="img"
                aria-label={
                  isEn
                    ? 'Industrial portal frame cross-section tracing overhead crane load path from wheel to rail, runway girder, corbel, column, and foundation'
                    : 'مقطع عرضی سوله صنعتی با نمایش مسیر انتقال بار جرثقیل از چرخ به ریل، تیر حمال، نشیمن کنسولی، ستون و پی'
                }
              >
                {/* Portal Frame Tapered Rafters & Columns */}
                <polygon
                  points="96,86 320,34 544,86 544,98 320,48 96,98"
                  className="fill-[#CBD5E1] dark:fill-[#334155] stroke-[#475569] dark:stroke-[#94A3B8]"
                  strokeWidth="1.4"
                />
                {/* Left & Right Columns */}
                <rect
                  x="84"
                  y="86"
                  width="18"
                  height="112"
                  onClick={() => setActiveNodeId('column')}
                  className={`cursor-pointer ${
                    activeNodeId === 'column'
                      ? 'fill-violet-600 stroke-violet-900'
                      : 'fill-[#64748B] dark:fill-[#94A3B8]'
                  }`}
                />
                <rect x="538" y="86" width="18" height="112" className="fill-[#64748B] dark:fill-[#94A3B8]" />

                {/* Left & Right Foundations */}
                <rect
                  x="58"
                  y="198"
                  width="70"
                  height="20"
                  rx="2"
                  onClick={() => setActiveNodeId('foundation')}
                  className={`cursor-pointer ${
                    activeNodeId === 'foundation'
                      ? 'fill-violet-600 stroke-violet-900'
                      : 'fill-[#94A3B8] dark:fill-[#475569]'
                  }`}
                />
                <rect x="512" y="198" width="70" height="20" rx="2" className="fill-[#94A3B8] dark:fill-[#475569]" />

                {/* Left & Right Corbels (Brackets) */}
                <polygon
                  points="102,130 132,130 102,150"
                  onClick={() => setActiveNodeId('corbel')}
                  className={`cursor-pointer ${
                    activeNodeId === 'corbel'
                      ? 'fill-violet-600 stroke-violet-900'
                      : 'fill-[#475569] dark:fill-[#CBD5E1]'
                  }`}
                />
                <polygon points="538,130 508,130 538,150" className="fill-[#475569] dark:fill-[#CBD5E1]" />

                {/* Left & Right Crane Runway Girders (cross-section boxes on corbels) */}
                <rect
                  x="110"
                  y="112"
                  width="18"
                  height="18"
                  onClick={() => setActiveNodeId('girder')}
                  className={`cursor-pointer ${
                    activeNodeId === 'girder'
                      ? 'fill-violet-600 stroke-white'
                      : 'fill-[#0065CF] dark:fill-[#64B5FF]'
                  }`}
                  strokeWidth="1.2"
                />
                <rect x="512" y="112" width="18" height="18" className="fill-[#0065CF] dark:fill-[#64B5FF]" />

                {/* Crane Rail */}
                <rect
                  x="115"
                  y="105"
                  width="8"
                  height="7"
                  onClick={() => setActiveNodeId('rail')}
                  className={`cursor-pointer ${
                    activeNodeId === 'rail' ? 'fill-rose-600' : 'fill-[#0F172A] dark:fill-white'
                  }`}
                />
                <rect x="517" y="105" width="8" height="7" className="fill-[#0F172A] dark:fill-white" />

                {/* Overhead Crane Bridge Beam & Trolley + Hook */}
                <rect x="112" y="88" width="416" height="12" rx="2" className="fill-amber-400 stroke-amber-800" strokeWidth="1.3" />
                <circle
                  cx="119"
                  cy="102"
                  r="4.5"
                  onClick={() => setActiveNodeId('wheel')}
                  className={`cursor-pointer ${activeNodeId === 'wheel' ? 'fill-rose-600 stroke-white' : 'fill-[#1E293B]'}`}
                  strokeWidth="1.2"
                />
                <circle cx="521" cy="102" r="4.5" className="fill-[#1E293B]" />

                {/* Trolley left-of-center to maximize left wheel load while staying clear of left labels */}
                <rect x="281" y="79" width="38" height="11" rx="2" className="fill-rose-600" />
                <line x1="300" y1="90" x2="300" y2="146" stroke="#475569" strokeWidth="1.8" />
                <rect x="281" y="146" width="38" height="24" rx="2" className="fill-amber-500/85 stroke-amber-900" strokeWidth="1.3" />
                <text x="300" y="161" textAnchor="middle" className="fill-[#2D1F0B] text-[8.5px] font-mono font-bold">
                  Load
                </text>

                {/* Numbered Path Badges cleanly aligned with zero overlap */}
                <line x1="115" y1="102" x2="72" y2="102" stroke="#94A3B8" strokeWidth="1" strokeDasharray="2 2" />
                {[
                  { id: 'wheel' as const, x: 16, y: 105, label: '1. Wheel' },
                  { id: 'rail' as const, x: 138, y: 111, label: '2. Rail' },
                  { id: 'girder' as const, x: 138, y: 126, label: '3. Runway Girder' },
                  { id: 'corbel' as const, x: 138, y: 145, label: '4. Corbel' },
                  { id: 'column' as const, x: 114, y: 174, label: '5. Column' },
                  { id: 'foundation' as const, x: 138, y: 212, label: '6. Foundation' },
                ].map((b) => (
                  <text
                    key={b.id}
                    x={b.x}
                    y={b.y}
                    onClick={() => setActiveNodeId(b.id)}
                    className={`cursor-pointer text-[8.8px] font-mono font-bold ${
                      activeNodeId === b.id
                        ? 'fill-violet-700 dark:fill-violet-300'
                        : 'fill-[#476177] dark:fill-[#9CB2C2]'
                    }`}
                  >
                    {b.label}
                  </text>
                ))}

                {/* Right-side Span Label (clean open area well clear of hoist & right girder) */}
                <text x="412" y="132" textAnchor="middle" className="fill-[#476177] dark:fill-[#9CB2C2] text-[8.4px] font-mono font-semibold">
                  Clear Bay · Tapered Portal
                </text>
                <text x="412" y="147" textAnchor="middle" className="fill-[#647783] dark:fill-[#9CB2C2] text-[7.8px] font-mono">
                  Trolley left maximizes left P_w
                </text>
              </svg>
            </div>

            {/* Active Node Explanation */}
            <div className="rounded-lg bg-white dark:bg-[#122436] border border-[#647783]/18 dark:border-[#243B4E] p-3.5 space-y-1.5 text-xs sm:text-sm">
              <div className="font-extrabold text-[#102B42] dark:text-white flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-violet-600 dark:text-violet-300 shrink-0" aria-hidden="true" />
                <span>
                  {activeNode.stepNum}. {isEn ? activeNode.titleEn : activeNode.titleFa}
                </span>
              </div>
              <p className="font-semibold text-[#0056B8] dark:text-[#8DCAFF] text-xs">
                {isEn ? activeNode.forcesEn : activeNode.forcesFa}
              </p>
              <p className="text-[#2D4A63] dark:text-[#C8D9E8] leading-relaxed text-xs sm:text-sm">
                {isEn ? activeNode.detailEn : activeNode.detailFa}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Optional Frame 2D CTA for Portal Frame Modeling (NEVER links to irrelevant cable/dome tool!) */}
      {onOpenFrame2D && (
        <div className="pt-2 border-t uni-divider flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#476177] dark:text-[#9CB2C2]">
            {isEn
              ? 'Want to model the full industrial portal frame and eccentric corbel moments? Open Frame 2D Analyzer.'
              : 'برای مدل‌سازی کل قاب سوله و بررسی لنگرهای برون‌محوری کنسول روی ستون‌ها، تحلیلگر قاب دوبعدی را باز کن.'}
          </span>
          <button
            type="button"
            onClick={onOpenFrame2D}
            className="min-h-11 rounded-full border border-[#0065CF]/35 bg-[#F2F8FF] dark:bg-[#122436] hover:bg-[#E1F0FF] dark:hover:bg-[#19324A] text-[#0056B8] dark:text-[#8DCAFF] px-4 text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>{isEn ? 'Open 2D Frame Analyzer (frame_2d)' : 'باز کردن تحلیلگر قاب دوبعدی (frame_2d)'}</span>
          </button>
        </div>
      )}
    </section>
  );
};
