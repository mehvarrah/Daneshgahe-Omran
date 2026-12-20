import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  GitBranch,
  HelpCircle,
  Layers,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { CALCULATORS } from '../../data/calculators_catalog';
import {
  BRIDGE_GIRDER_INPUT_SPECS,
  BRIDGE_GIRDER_OUTPUT_META,
  DEFAULT_BRIDGE_DESIGN_30M,
  evaluateBridgeGirderDesign,
  evaluateBridgeGirderLabSensitivity,
  type BridgeGirderInputKey,
} from '../../lib/special_structures/bridge_girder_design';

interface BridgeGirderDesignLabProps {
  langMode: LangMode;
  onOpenSpecialStructuresLab?: () => void;
  onOpenFrame2D?: () => void;
}

type LabTab = 'hl93_chain' | 'sensitivity_map';
type ColocationGuess = 'exact_peak' | 'upper_bound' | 'underestimate';

export const BridgeGirderDesignLab: React.FC<BridgeGirderDesignLabProps> = ({
  langMode,
  onOpenSpecialStructuresLab,
  onOpenFrame2D,
}) => {
  const isEn = langMode === 'en';
  const isBi = langMode === 'bi';

  const specialCalc = useMemo(
    () => CALCULATORS.find((c) => c.id === 'special_structures_lab'),
    []
  );
  const frameCalc = useMemo(() => CALCULATORS.find((c) => c.id === 'frame_2d'), []);

  const [activeTab, setActiveTab] = useState<LabTab>('hl93_chain');
  const [guess, setGuess] = useState<ColocationGuess | null>(null);

  // Interactive parameters (defaults match 30 m worked example & Tool #28 bridge_girder)
  const [spanM, setSpanM] = useState<number>(DEFAULT_BRIDGE_DESIGN_30M.span_m);
  const [girderSpacingM, setGirderSpacingM] = useState<number>(
    DEFAULT_BRIDGE_DESIGN_30M.girderSpacing_m
  );
  const [wDC, setWDC] = useState<number>(DEFAULT_BRIDGE_DESIGN_30M.wDC_kNm);
  const [wDW, setWDW] = useState<number>(0);
  const [df, setDf] = useState<number>(DEFAULT_BRIDGE_DESIGN_30M.distributionFactor);
  const [impactPct, setImpactPct] = useState<number>(DEFAULT_BRIDGE_DESIGN_30M.impactPct);

  // Selected input in Tab 2 (Input -> Output Map)
  const [selectedInputKey, setSelectedInputKey] = useState<BridgeGirderInputKey>('L_span_m');

  const numFmt = useMemo(
    () =>
      new Intl.NumberFormat(isEn ? 'en-US' : 'fa-IR', {
        maximumFractionDigits: 1,
      }),
    [isEn]
  );

  const fmt = (v: number, digits = 1) => {
    const rounded = Math.abs(v) < 1e-9 ? 0 : Number(v.toFixed(digits));
    return numFmt.format(rounded);
  };

  const design = useMemo(
    () =>
      evaluateBridgeGirderDesign({
        span_m: spanM,
        girderSpacing_m: girderSpacingM,
        wDC_kNm: wDC,
        wDW_kNm: wDW,
        wLane_kNm: 9.3,
        heavyAxle_kN: 145,
        rearAxleSpacing_m: 4.3,
        impactPct,
        distributionFactor: df,
      }),
    [spanM, girderSpacingM, wDC, wDW, impactPct, df]
  );

  const selectedSpec = useMemo(
    () =>
      BRIDGE_GIRDER_INPUT_SPECS.find((s) => s.key === selectedInputKey) ??
      BRIDGE_GIRDER_INPUT_SPECS[0],
    [selectedInputKey]
  );

  const sensitivity = useMemo(
    () => evaluateBridgeGirderLabSensitivity(selectedInputKey, 1.2),
    [selectedInputKey]
  );

  const applyPreset = (preset: 'short10' | 'border12' | 'std30' | 'std30_dw') => {
    if (preset === 'short10') {
      setSpanM(10);
      setGirderSpacingM(2.4);
      setWDC(16);
      setWDW(0);
      setDf(0.68);
      setImpactPct(33);
    } else if (preset === 'border12') {
      setSpanM(11.5);
      setGirderSpacingM(2.5);
      setWDC(18);
      setWDW(0);
      setDf(0.7);
      setImpactPct(33);
    } else if (preset === 'std30') {
      setSpanM(30);
      setGirderSpacingM(2.6);
      setWDC(22);
      setWDW(0);
      setDf(0.72);
      setImpactPct(33);
    } else {
      setSpanM(30);
      setGirderSpacingM(2.6);
      setWDC(22);
      setWDW(4.0);
      setDf(0.72);
      setImpactPct(33);
    }
  };

  // Longitudinal SVG mapping (right panel: x from 300 to 620)
  const beamX0 = 300;
  const beamX1 = 620;
  const beamW = beamX1 - beamX0;
  const mapSpanX = (s: number) => beamX0 + (Math.max(0, Math.min(spanM, s)) / spanM) * beamW;
  const midX = mapSpanX(spanM / 2);
  const govPeak = design.governingVehicle === 'tandem' ? design.tandemPeak : design.truckPeak;
  const vehPeakX = mapSpanX(govPeak.criticalSection_m);
  const colocOptX = mapSpanX(design.exactColocatedGoverning.section_m);

  return (
    <section
      className="rounded-2xl border border-violet-500/25 dark:border-violet-400/25 bg-white/95 dark:bg-[#0F1E2D]/95 p-4 sm:p-5 space-y-4 shadow-sm"
      data-testid="bridge-girder-design-lab"
      aria-label={
        isEn
          ? 'Interactive Preliminary Bridge Girder Design Laboratory'
          : 'آزمایشگاه تعاملی طراحی مقدماتی شاه‌تیر پل (HL-93)'
      }
    >
      {/* Top Header & Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#647783]/15 dark:border-[#243B4E] pb-3">
        <div className="space-y-0.5">
          <div className="text-xs font-bold text-violet-700 dark:text-violet-300">
            {isEn
              ? 'CE-992 Interactive Studio · HL-93, Co-Location & Input Sensitivity'
              : 'آزمایشگاه تعاملی CE-992 · بارگذاری HL-93، هم‌مکانی و حساسیت ورودی‌ها'}
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#102B42] dark:text-[#EFF7FF]">
            {isEn
              ? 'From Multi-Girder Deck Layout to Strength I Moment'
              : 'از آرایش شاه‌تیرها تا لنگر طراحی Strength I'}
          </h3>
          {isBi && (
            <p dir="ltr" className="text-xs text-[#4A6170] dark:text-[#9CB2C2]">
              Interactive HL-93 truck vs. tandem check, exact co-location audit, and Tool #28 input-output map
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-[#F2F6FA] dark:bg-[#16293B] p-1 rounded-xl border border-[#173B59]/12 dark:border-[#243B4E]">
          <button
            type="button"
            onClick={() => setActiveTab('hl93_chain')}
            className={`min-h-11 px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'hl93_chain'
                ? 'bg-[#0065CF] text-white'
                : 'text-[#365672] dark:text-[#C4D6E5] hover:bg-white/70 dark:hover:bg-[#1E364D]'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isEn ? 'HL-93 Chain & Co-Location' : 'زنجیرهٔ HL-93 و هم‌مکانی'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sensitivity_map')}
            className={`min-h-11 px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'sensitivity_map'
                ? 'bg-violet-600 text-white'
                : 'text-[#365672] dark:text-[#C4D6E5] hover:bg-white/70 dark:hover:bg-[#1E364D]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isEn
                ? `Tool #${specialCalc?.num ?? '28'} Input→Output Map`
                : `نقشهٔ ورودی ← خروجی ابزار ${specialCalc?.num ?? '۲۸'}`}
            </span>
          </button>
        </div>
      </div>

      {activeTab === 'hl93_chain' ? (
        <div className="space-y-4">
          {/* Guess-First Micro-Check on Peak Co-Location */}
          <div className="rounded-xl border border-violet-500/20 dark:border-violet-400/20 bg-violet-50/60 dark:bg-violet-950/20 p-3.5 space-y-2.5">
            <div className="flex items-start gap-2 text-xs sm:text-sm text-[#173B59] dark:text-[#DDEAF5] leading-relaxed">
              <HelpCircle className="w-4 h-4 text-violet-600 dark:text-violet-300 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <strong className="text-[#102B42] dark:text-white">
                  {isEn ? 'Predict before checking: ' : 'پیش از مشاهدهٔ عدد حدس بزن: '}
                </strong>
                {isEn
                  ? 'On a 30 m simple span, dead load and lane load peak at midspan (s = 15.0 m), while the 3-axle truck peaks at s = 14.27 m. If we directly add those separate maximums together, what do we obtain?'
                  : 'در دهانهٔ سادهٔ ۳۰ متری، بار مرده و بار خطی در وسط دهانه (s = 15.0 m) بیشینه می‌شوند، اما کامیون ۳محوره در s = 14.27 m به بیشینه می‌رسد. اگر این بیشینه‌های جداگانه را مستقیم با هم جمع کنیم، چه عددی به دست می‌آید؟'}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  {
                    id: 'exact_peak' as const,
                    fa: 'دقیقاً بیشینهٔ واقعی ترکیب بار در تیر',
                    en: 'The exact true peak of the combined moment',
                  },
                  {
                    id: 'upper_bound' as const,
                    fa: 'یک کران بالای محافظه‌کارانه (کمی بزرگ‌تر از بیشینهٔ هم‌مکان)',
                    en: 'A conservative upper bound (slightly above exact co-located peak)',
                  },
                  {
                    id: 'underestimate' as const,
                    fa: 'کمتر از بیشینهٔ واقعی ترکیب بار (غیرایمن)',
                    en: 'Smaller than the true combined peak (unconservative)',
                  },
                ]
              ).map((opt) => {
                const picked = guess === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGuess(opt.id)}
                    className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-semibold text-start transition-colors cursor-pointer ${
                      picked
                        ? opt.id === 'upper_bound'
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100'
                          : 'border-amber-500 bg-amber-50 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100'
                        : 'border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] text-[#173B59] dark:text-[#D9E7F2] hover:border-violet-500'
                    }`}
                  >
                    {isEn ? opt.en : opt.fa}
                  </button>
                );
              })}
            </div>
            {guess && (
              <div className="flex items-start gap-2 rounded-lg bg-white/85 dark:bg-[#0B1722]/85 border border-[#647783]/18 dark:border-[#243B4E] p-2.5 text-xs text-[#2D4A63] dark:text-[#C8D9E8] leading-relaxed">
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    guess === 'upper_bound'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                  aria-hidden="true"
                />
                <p>
                  {isEn
                    ? `Adding separate peaks at different sections is ALWAYS an upper bound (max(A) + max(B) ≥ max(A + B)). For L = 30 m, the separate-peak envelope gives 7857.9 kN·m (matching Tool #${specialCalc?.num ?? '28'}), whereas the true co-located Strength I peak occurs at s* = 14.65 m with 7852.9 kN·m (+5.0 kN·m or +0.06% conservative margin). Never call an envelope sum an exact co-located peak without verifying section alignment!`
                    : `جمع بیشینه‌های جداگانه در مقاطع مختلف همواره یک «کران بالا» است (max(A) + max(B) ≥ max(A + B)). در دهانهٔ ۳۰ متری، جمع بیشینه‌های جداگانه 7857.9 kN·m می‌دهد (منطبق با ابزار ${specialCalc?.num ?? '۲۸'})، در حالی‌که بیشینهٔ دقیق هم‌مکان در مقطع s* = 14.65 m برابر 7852.9 kN·m است (+5.0 kN·m یا 0.06٪ محافظه‌کارانه). بنابراین هرگز جمع بیشینه‌های جداگانه را بدون کنترل هم‌مکانی، بیشینهٔ دقیق ترکیب معرفی نکن!`}
                </p>
              </div>
            )}
          </div>

          {/* Responsive Dual SVG: Cross-Section Distribution (Left) + Longitudinal HL-93 & Peak Alignment (Right) */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-2.5 sm:p-3 space-y-2 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs px-1">
              <span className="font-semibold text-[#476177] dark:text-[#9CB2C2]">
                {isEn
                  ? 'Left: Multi-Girder Cross-Section (S & DF) · Right: Longitudinal HL-93 Peak Sections'
                  : 'چپ: مقطع عرضی عرشه و سهم شاه‌تیر (S و DF) · راست: نمای طولی بارگذاری HL-93 و مقاطع بیشینه'}
              </span>
              <span className="font-bold font-mono-tabular text-violet-700 dark:text-violet-300" dir="ltr">
                {design.governingVehicle === 'tandem'
                  ? 'Governing: Tandem (110+110 kN @ 1.2m)'
                  : 'Governing: Truck (35/145/145 kN @ 4.3m)'}
              </span>
            </div>

            <div dir="ltr">
              <svg
                viewBox="0 0 660 258"
                className="w-full h-auto block select-none"
                role="img"
                aria-label={
                  isEn
                    ? `Bridge girder cross-section with spacing ${girderSpacingM} m and DF ${df}, plus longitudinal ${spanM} m span showing governing ${design.governingVehicle} load and co-located peak at ${design.exactColocatedGoverning.section_m.toFixed(2)} m.`
                    : `مقطع عرضی شاه‌تیرهای پل با فاصله ${girderSpacingM} متر و ضریب توزیع ${df} همراه با نمای طولی دهانه ${spanM} متری و مقایسه محل بیشینه بارها.`
                }
              >
                {/* Divider between cross-section & longitudinal view */}
                <line
                  x1="268"
                  y1="14"
                  x2="268"
                  y2="244"
                  stroke="#94A3B8"
                  strokeWidth="1.1"
                  strokeDasharray="4 4"
                  opacity="0.55"
                />

                {/* LEFT PANEL: Deck Cross-Section (4 Girders spaced at S) */}
                <text
                  x="134"
                  y="24"
                  textAnchor="middle"
                  className="fill-[#173B59] dark:fill-[#DDEAF5] text-[11px] font-bold"
                >
                  {isEn ? 'Transverse Deck & Girders' : 'مقطع عرضی عرشه و شاه‌تیرها'}
                </text>

                {/* Traffic lane wheel pair */}
                <rect
                  x="86"
                  y="42"
                  width="96"
                  height="20"
                  rx="4"
                  className="fill-violet-500/15 stroke-violet-600 dark:stroke-violet-400"
                  strokeWidth="1.4"
                />
                <text
                  x="134"
                  y="56"
                  textAnchor="middle"
                  className="fill-violet-700 dark:fill-violet-300 text-[9.5px] font-bold font-mono"
                >
                  1 Design Lane
                </text>
                <line x1="106" y1="62" x2="106" y2="82" stroke="#7C3AED" strokeWidth="2" />
                <polygon points="106,86 102,79 110,79" fill="#7C3AED" />
                <line x1="162" y1="62" x2="162" y2="82" stroke="#7C3AED" strokeWidth="2" />
                <polygon points="162,86 158,79 166,79" fill="#7C3AED" />

                {/* Wearing surface (DW) when > 0 */}
                {wDW > 0 && (
                  <rect
                    x="28"
                    y="88"
                    width="212"
                    height="6"
                    rx="1.5"
                    className="fill-amber-500/75 dark:fill-amber-400/75"
                  />
                )}
                {/* Concrete deck slab (DC) */}
                <rect
                  x="28"
                  y="94"
                  width="212"
                  height="16"
                  rx="2.5"
                  className="fill-[#CBD5E1] dark:fill-[#334155] stroke-[#173B59] dark:stroke-[#94A3B8]"
                  strokeWidth="1.4"
                />

                {/* 4 Parallel I-Girders (highlight interior girder #2 receiving DF) */}
                {[52, 107, 162, 217].map((gx, idx) => {
                  const isHighlighted = idx === 1;
                  return (
                    <g key={gx}>
                      <rect
                        x={gx - 11}
                        y="110"
                        width="22"
                        height="5"
                        className={
                          isHighlighted
                            ? 'fill-[#0065CF] dark:fill-[#64B5FF]'
                            : 'fill-[#64748B] dark:fill-[#64748B]'
                        }
                      />
                      <rect
                        x={gx - 3.5}
                        y="115"
                        width="7"
                        height="34"
                        className={
                          isHighlighted
                            ? 'fill-[#0065CF] dark:fill-[#64B5FF]'
                            : 'fill-[#64748B] dark:fill-[#64748B]'
                        }
                      />
                      <rect
                        x={gx - 11}
                        y="149"
                        width="22"
                        height="5"
                        className={
                          isHighlighted
                            ? 'fill-[#0065CF] dark:fill-[#64B5FF]'
                            : 'fill-[#64748B] dark:fill-[#64748B]'
                        }
                      />
                    </g>
                  );
                })}

                {/* Girder Spacing Dimension S */}
                <line x1="107" y1="168" x2="162" y2="168" stroke="#0065CF" strokeWidth="1.4" />
                <line x1="107" y1="163" x2="107" y2="173" stroke="#0065CF" strokeWidth="1.4" />
                <line x1="162" y1="163" x2="162" y2="173" stroke="#0065CF" strokeWidth="1.4" />
                <text
                  x="134.5"
                  y="184"
                  textAnchor="middle"
                  className="fill-[#0056B8] dark:fill-[#8DCAFF] text-[10.5px] font-bold font-mono"
                >
                  S = {girderSpacingM.toFixed(1)} m
                </text>

                {/* DF Share Badge */}
                <rect
                  x="16"
                  y="198"
                  width="236"
                  height="38"
                  rx="8"
                  className="fill-[#0065CF]/10 dark:fill-[#0065CF]/20 stroke-[#0065CF]/40"
                  strokeWidth="1.1"
                />
                <text
                  x="134"
                  y="214"
                  textAnchor="middle"
                  className="fill-[#0056B8] dark:fill-[#8DCAFF] text-[10px] font-bold font-mono"
                >
                  Interior Girder Share: DF = {df.toFixed(2)}
                </text>
                <text
                  x="134"
                  y="229"
                  textAnchor="middle"
                  className="fill-[#476177] dark:fill-[#B4CCDF] text-[9.5px] font-mono"
                >
                  w_DC = {wDC.toFixed(1)} · w_DW = {wDW.toFixed(1)} kN/m
                </text>

                {/* RIGHT PANEL: Longitudinal Span L, Governing Axles & Peak Section Alignment */}
                <text
                  x="460"
                  y="19"
                  textAnchor="middle"
                  className="fill-[#173B59] dark:fill-[#DDEAF5] text-[11px] font-bold"
                >
                  {isEn
                    ? `Longitudinal Span L = ${spanM} m (Peaks Are Not Co-Located!)`
                    : `نمای طولی دهانه L = ${spanM} m (محل بیشینه‌ها یکسان نیست!)`}
                </text>

                {/* Uniform lane load bar (9.3 kN/m, NO IM) */}
                <rect
                  x={beamX0}
                  y="98"
                  width={beamW}
                  height="16"
                  className="fill-sky-500/15 stroke-sky-600/50 dark:stroke-sky-400/50"
                  strokeWidth="1"
                />
                <text
                  x="460"
                  y="110"
                  textAnchor="middle"
                  className="fill-[#0369A1] dark:fill-[#7DD3FC] text-[9.5px] font-bold font-mono"
                >
                  w_lane = 9.3 kN/m (no IM) + w_DC = {wDC.toFixed(1)} kN/m
                </text>

                {/* Governing vehicle axles positioned at critical peak */}
                {govPeak.axlePositions_m.map((axPos, i) => {
                  const axX = mapSpanX(axPos);
                  const loadVal =
                    design.governingVehicle === 'tandem'
                      ? 110
                      : govPeak.activeAxles === 3 && i === 0
                      ? 35
                      : 145;
                  return (
                    <g key={`${axPos}-${i}`}>
                      <line x1={axX} y1="54" x2={axX} y2="88" stroke="#DC2626" strokeWidth="2.4" />
                      <polygon points={`${axX},95 ${axX - 4.5},86 ${axX + 4.5},86`} fill="#DC2626" />
                      <text
                        x={axX}
                        y="48"
                        textAnchor="middle"
                        className="fill-red-600 dark:fill-red-400 text-[9.5px] font-bold font-mono"
                      >
                        {loadVal}
                      </text>
                    </g>
                  );
                })}
                <text
                  x="460"
                  y="37"
                  textAnchor="middle"
                  className="fill-red-700 dark:fill-red-300 text-[9px] font-mono"
                >
                  {design.governingVehicle === 'tandem'
                    ? `Tandem axles (kN) × (1 + ${impactPct}% IM)`
                    : `Truck axles (kN) × (1 + ${impactPct}% IM)`}
                </text>

                {/* Simple Span Girder */}
                <rect
                  x={beamX0}
                  y="118"
                  width={beamW}
                  height="12"
                  rx="3"
                  className="fill-[#CBD5E1] dark:fill-[#334155] stroke-[#173B59] dark:stroke-[#94A3B8]"
                  strokeWidth="1.5"
                />
                {/* Supports A & B */}
                <polygon
                  points={`${beamX0},130 ${beamX0 - 9},145 ${beamX0 + 9},145`}
                  className="fill-[#0065CF]/25 stroke-[#0065CF] dark:stroke-[#64B5FF]"
                  strokeWidth="1.5"
                />
                <polygon
                  points={`${beamX1},130 ${beamX1 - 9},142 ${beamX1 + 9},142`}
                  className="fill-violet-500/25 stroke-violet-600 dark:stroke-violet-400"
                  strokeWidth="1.5"
                />
                <circle
                  cx={beamX1 - 4.5}
                  cy="145"
                  r="2.5"
                  className="fill-none stroke-violet-600 dark:stroke-violet-400"
                  strokeWidth="1.2"
                />
                <circle
                  cx={beamX1 + 4.5}
                  cy="145"
                  r="2.5"
                  className="fill-none stroke-violet-600 dark:stroke-violet-400"
                  strokeWidth="1.2"
                />

                {/* Vertical markers showing the 3 distinct critical sections */}
                {/* 1. Midspan s = L/2 (DC + Lane Peak) */}
                <line
                  x1={midX}
                  y1="130"
                  x2={midX}
                  y2="196"
                  stroke="#0284C7"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <circle cx={midX} cy="196" r="4" fill="#0284C7" />

                {/* 2. Vehicle Peak s_veh */}
                <line
                  x1={vehPeakX}
                  y1="130"
                  x2={vehPeakX}
                  y2="176"
                  stroke="#DC2626"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <circle cx={vehPeakX} cy="176" r="4" fill="#DC2626" />

                {/* 3. Exact Co-Located Optimum s* */}
                <line
                  x1={colocOptX}
                  y1="130"
                  x2={colocOptX}
                  y2="216"
                  stroke="#7C3AED"
                  strokeWidth="2"
                />
                <polygon
                  points={`${colocOptX},211 ${colocOptX + 5},216 ${colocOptX},221 ${colocOptX - 5},216`}
                  fill="#7C3AED"
                />

                {/* Clean Legend Box at Bottom of Right Panel (Zero Overlap!) */}
                <rect
                  x="296"
                  y="227"
                  width="334"
                  height="24"
                  rx="6"
                  className="fill-white/90 dark:fill-[#132536] stroke-[#647783]/20 dark:stroke-[#243B4E]"
                  strokeWidth="1"
                />
                <circle cx="308" cy="239" r="3.5" fill="#DC2626" />
                <text
                  x="315"
                  y="242.5"
                  className="fill-[#173B59] dark:fill-[#D9E7F2] text-[9.5px] font-mono font-bold"
                >
                  s_veh={govPeak.criticalSection_m.toFixed(2)}m
                </text>
                <polygon points="418,235 422,239 418,243 414,239" fill="#7C3AED" />
                <text
                  x="426"
                  y="242.5"
                  className="fill-violet-700 dark:fill-violet-300 text-[9.5px] font-mono font-bold"
                >
                  s*={design.exactColocatedGoverning.section_m.toFixed(2)}m
                </text>
                <circle cx="524" cy="239" r="3.5" fill="#0284C7" />
                <text
                  x="531"
                  y="242.5"
                  className="fill-[#0369A1] dark:fill-[#7DD3FC] text-[9.5px] font-mono font-bold"
                >
                  L/2={(spanM / 2).toFixed(1)}m
                </text>
              </svg>
            </div>
          </div>

          {/* Preset Scenarios + Parameter Sliders */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#476177] dark:text-[#9CB2C2]">
                {isEn ? 'Quick Scenarios:' : 'سناریوهای آماده:'}
              </span>
              {[
                { id: 'short10' as const, fa: 'L = 10 m (تاندم حاکم)', en: 'L = 10 m (Tandem governs)' },
                { id: 'border12' as const, fa: 'L = 11.5 m (مرز تاندم/کامیون)', en: 'L = 11.5 m (Near crossover)' },
                { id: 'std30' as const, fa: 'L = 30 m (مثال درس)', en: 'L = 30 m (Worked example)' },
                { id: 'std30_dw' as const, fa: 'L = 30 m + آسفالت (DW=4)', en: 'L = 30 m + Asphalt DW=4' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className="min-h-11 px-3 rounded-xl border border-[#173B59]/15 dark:border-[#243B4E] bg-[#F2F6FA] dark:bg-[#16293B] hover:bg-[#E3EDF7] dark:hover:bg-[#1E364D] text-xs font-bold text-[#173B59] dark:text-[#D9E7F2] transition-colors cursor-pointer"
                >
                  {isEn ? p.en : p.fa}
                </button>
              ))}
              <button
                type="button"
                onClick={() => applyPreset('std30')}
                aria-label={isEn ? 'Reset to 30 m example' : 'بازنشانی به مثال ۳۰ متری'}
                className="min-h-11 min-w-11 rounded-xl border border-[#647783]/25 dark:border-[#2B465E] bg-white dark:bg-[#0B1722] hover:bg-[#F2F6FA] dark:hover:bg-[#16293B] text-[#173B59] dark:text-[#E6EDF3] grid place-items-center transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <label className="block rounded-xl bg-[#F8FAFC] dark:bg-[#132536] border border-[#173B59]/10 dark:border-[#243B4E] p-2.5 space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-[#173B59] dark:text-[#D9E7F2]">
                  <span>{isEn ? 'Span L' : 'دهانه L'}</span>
                  <span className="font-mono-tabular font-bold text-[#0065CF] dark:text-[#8DCAFF]" dir="ltr">
                    {spanM} m
                  </span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={50}
                  step={0.5}
                  value={spanM}
                  onChange={(e) => setSpanM(Number(e.target.value))}
                  className="w-full accent-[#0065CF] h-2 cursor-pointer"
                />
              </label>

              <label className="block rounded-xl bg-[#F8FAFC] dark:bg-[#132536] border border-[#173B59]/10 dark:border-[#243B4E] p-2.5 space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-[#173B59] dark:text-[#D9E7F2]">
                  <span>{isEn ? 'Dead w_DC' : 'مرده w_DC'}</span>
                  <span className="font-mono-tabular font-bold text-[#0065CF] dark:text-[#8DCAFF]" dir="ltr">
                    {wDC} kN/m
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={45}
                  step={1}
                  value={wDC}
                  onChange={(e) => setWDC(Number(e.target.value))}
                  className="w-full accent-[#0065CF] h-2 cursor-pointer"
                />
              </label>

              <label className="block rounded-xl bg-[#F8FAFC] dark:bg-[#132536] border border-[#173B59]/10 dark:border-[#243B4E] p-2.5 space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-[#173B59] dark:text-[#D9E7F2]">
                  <span>{isEn ? 'Asphalt w_DW' : 'روکش w_DW'}</span>
                  <span className="font-mono-tabular font-bold text-amber-700 dark:text-amber-300" dir="ltr">
                    {wDW.toFixed(1)} kN/m
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={12}
                  step={0.5}
                  value={wDW}
                  onChange={(e) => setWDW(Number(e.target.value))}
                  className="w-full accent-amber-600 h-2 cursor-pointer"
                />
              </label>

              <label className="block rounded-xl bg-[#F8FAFC] dark:bg-[#132536] border border-[#173B59]/10 dark:border-[#243B4E] p-2.5 space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-[#173B59] dark:text-[#D9E7F2]">
                  <span>{isEn ? 'Distrib. DF' : 'توزیع DF'}</span>
                  <span className="font-mono-tabular font-bold text-violet-700 dark:text-violet-300" dir="ltr">
                    {df.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.35}
                  max={1.2}
                  step={0.01}
                  value={df}
                  onChange={(e) => setDf(Number(e.target.value))}
                  className="w-full accent-violet-600 h-2 cursor-pointer"
                />
              </label>

              <label className="block rounded-xl bg-[#F8FAFC] dark:bg-[#132536] border border-[#173B59]/10 dark:border-[#243B4E] p-2.5 space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-[#173B59] dark:text-[#D9E7F2]">
                  <span>{isEn ? 'Impact IM' : 'ضربه IM'}</span>
                  <span className="font-mono-tabular font-bold text-violet-700 dark:text-violet-300" dir="ltr">
                    {impactPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  step={1}
                  value={impactPct}
                  onChange={(e) => setImpactPct(Number(e.target.value))}
                  className="w-full accent-violet-600 h-2 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* 4 Live Comparison Readouts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="rounded-xl border border-red-500/25 bg-red-500/6 dark:bg-red-500/12 p-3 space-y-0.5">
              <div className="text-[11px] font-bold text-red-700 dark:text-red-300">
                {isEn ? 'Vehicle Check (Truck vs. Tandem)' : 'کنترل وسیله حاکم (کامیون / تاندم)'}
              </div>
              <div className="text-base font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
                {fmt(govPeak.moment_kNm)} kN·m
              </div>
              <div className="text-[11px] text-[#476177] dark:text-[#B4CCDF] font-mono-tabular" dir="ltr">
                Truck {fmt(design.truckPeak.moment_kNm)} · Tandem {fmt(design.tandemPeak.moment_kNm)}
              </div>
            </div>

            <div className="rounded-xl border border-[#0065CF]/25 bg-[#007AFF]/6 dark:bg-[#007AFF]/12 p-3 space-y-0.5">
              <div className="text-[11px] font-bold text-[#0056B8] dark:text-[#8DCAFF]">
                {isEn ? 'Girder Live + IM (Envelope)' : 'زنده + ضربه شاه‌تیر (پوش)'}
              </div>
              <div className="text-base font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
                {fmt(design.mLLIM_girder_envelope_governing_kNm)} kN·m
              </div>
              <div className="text-[11px] text-[#476177] dark:text-[#B4CCDF] font-mono-tabular" dir="ltr">
                M_lane = {fmt(design.mLane_mid_kNm)} (0% IM)
              </div>
            </div>

            <div className="rounded-xl border border-violet-600/30 bg-violet-600/8 dark:bg-violet-500/15 p-3 space-y-0.5">
              <div className="text-[11px] font-bold text-violet-800 dark:text-violet-200">
                {isEn ? 'Separate-Peak Upper Bound M_u' : 'کران بالای بیشینه‌های جداگانه M_u'}
              </div>
              <div className="text-base font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
                {fmt(design.mu_envelope_governing_kNm)} kN·m
              </div>
              <div className="text-[11px] text-[#476177] dark:text-[#B4CCDF] font-mono-tabular" dir="ltr">
                1.25DC + 1.50DW + 1.75LL
              </div>
            </div>

            <div className="rounded-xl border border-emerald-600/30 bg-emerald-500/8 dark:bg-emerald-500/15 p-3 space-y-0.5">
              <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                {isEn ? 'Exact Co-Located Peak M_u(s*)' : 'بیشینهٔ دقیق هم‌مکان M_u(s*)'}
              </div>
              <div className="text-base font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
                {fmt(design.exactColocatedGoverning.mu_governing_kNm)} kN·m
              </div>
              <div className="text-[11px] text-[#476177] dark:text-[#B4CCDF] font-mono-tabular" dir="ltr">
                @ s*={design.exactColocatedGoverning.section_m.toFixed(2)}m (−{fmt(design.envelopeExcessGoverning_kNm)} kN·m)
              </div>
            </div>
          </div>

          {/* Tandem Crossover + Deflection Service Limit Strip */}
          <div className="rounded-xl bg-[#F2F6FA] dark:bg-[#132536] border border-[#173B59]/12 dark:border-[#243B4E] px-3.5 py-2.5 text-xs text-[#365672] dark:text-[#C4D6E5] leading-relaxed space-y-1">
            <p>
              <strong className="text-[#102B42] dark:text-white">
                {isEn ? 'Service Live-Load Deflection Benchmarks: ' : 'ملاک‌های خیز بهره‌برداری بار زنده: '}
              </strong>
              <span dir="ltr" className="font-mono-tabular font-bold text-[#0056B8] dark:text-[#8DCAFF]">
                L/800 = {fmt(design.deflectionLimitVehicular_mm)} mm
              </span>
              {' · '}
              <span dir="ltr" className="font-mono-tabular font-bold text-violet-700 dark:text-violet-300">
                L/1000 = {fmt(design.deflectionLimitPedestrian_mm)} mm
              </span>
              {design.governingVehicle === 'tandem' && (
                <span className="text-amber-800 dark:text-amber-300 font-semibold">
                  {' · '}
                  {isEn
                    ? `Note: L < ${design.tandemCrossoverSpan_m.toFixed(1)} m, so the 110+110 kN Tandem exceeds the 3-axle Truck! Tool #${specialCalc?.num ?? '28'} (bridge_girder) evaluates the 3-axle Truck only.`
                    : `توجه: چون L < ${design.tandemCrossoverSpan_m.toFixed(1)} m است، تاندم (۱۱۰+۱۱۰ kN) بر کامیون ۳محوره حاکم می‌شود؛ در حالی‌که ابزار ${specialCalc?.num ?? '۲۸'} (bridge_girder) تنها کامیون ۳محوره را می‌سنجد.`}
                </span>
              )}
            </p>
          </div>
        </div>
      ) : (
        /* TAB 2: Interactive Input -> Output Sensitivity Map for Tool #28 (bridge_girder) */
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-[#365672] dark:text-[#C4D6E5] leading-relaxed">
            {isEn
              ? `Select any of the 7 inputs of Special Structures Lab (Tool #${specialCalc?.num ?? '28'}, bridge_girder mode) below to see live +20% perturbation results directly from the solver and verify which outputs actually respond:`
              : `هر یک از ۷ ورودی حالت bridge_girder در آزمایشگاه سازه‌های خاص (ابزار ${specialCalc?.num ?? '۲۸'}) را انتخاب کن تا اثر واقعی افزایش ۲۰٪ آن را مستقیماً از موتور محاسباتی ببینی و دقیق بدانی کدام خروجی‌ها تغییر می‌کنند:`}
          </p>

          {/* 7 Input Selector Buttons */}
          <div className="flex flex-wrap gap-2">
            {BRIDGE_GIRDER_INPUT_SPECS.map((spec) => {
              const active = spec.key === selectedInputKey;
              return (
                <button
                  key={spec.key}
                  type="button"
                  onClick={() => setSelectedInputKey(spec.key)}
                  className={`min-h-11 px-3.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'border-violet-600 bg-violet-600 text-white'
                      : 'border-[#173B59]/15 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#132536] text-[#173B59] dark:text-[#D9E7F2] hover:border-violet-500'
                  }`}
                >
                  <span dir="ltr" className="font-mono-tabular">
                    {spec.symbol}
                  </span>{' '}
                  · {isEn ? spec.labelEn : spec.labelFa}
                </button>
              );
            })}
          </div>

          {/* Selected Input Physical Mechanism & Caveat */}
          <div className="rounded-xl border border-[#0065CF]/25 bg-[#F2F8FF]/85 dark:bg-[#122436] p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-extrabold text-[#102B42] dark:text-white">
                <span dir="ltr" className="font-mono-tabular text-[#0065CF] dark:text-[#8DCAFF]">
                  {selectedSpec.symbol}
                </span>{' '}
                — {isEn ? selectedSpec.labelEn : selectedSpec.labelFa}
              </div>
              <span
                dir="ltr"
                className="text-xs font-mono-tabular font-bold px-2.5 py-1 rounded-lg bg-white dark:bg-[#0B1722] border border-[#173B59]/12 dark:border-[#243B4E] text-[#173B59] dark:text-[#D9E7F2]"
              >
                {sensitivity.baseInputVal} → {sensitivity.perturbedInputVal} {selectedSpec.unit} (+20%)
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#2D4A63] dark:text-[#C8D9E8] leading-relaxed">
              {isEn ? selectedSpec.mechanismEn : selectedSpec.mechanismFa}
            </p>
            {(selectedSpec.caveatFa || selectedSpec.caveatEn) && (
              <div className="flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-400/40 p-2.5 text-xs text-amber-950 dark:text-amber-100 leading-relaxed">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <p>{isEn ? selectedSpec.caveatEn : selectedSpec.caveatFa}</p>
              </div>
            )}
          </div>

          {/* Live 5-Output Response Table */}
          <div className="table-scroll-box rounded-xl border border-[#647783]/20 dark:border-[#243B4E]">
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="bg-[#F2F6FA] dark:bg-[#16293B] text-[#173B59] dark:text-[#D9E7F2]">
                  <th className="py-2.5 px-3 font-bold text-start">
                    {isEn ? 'Output (bridge_girder)' : 'خروجی حالت bridge_girder'}
                  </th>
                  <th className="py-2.5 px-3 font-bold text-start">
                    {isEn ? 'Baseline (30 m)' : 'مبنای ۳۰ متر'}
                  </th>
                  <th className="py-2.5 px-3 font-bold text-start">
                    {isEn ? 'After +20%' : 'پس از +۲۰٪'}
                  </th>
                  <th className="py-2.5 px-3 font-bold text-start">
                    {isEn ? 'Effect' : 'تغییر'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#647783]/15 dark:divide-[#243B4E]">
                {sensitivity.rows.map((row) => {
                  const meta = BRIDGE_GIRDER_OUTPUT_META[row.outputId];
                  return (
                    <tr
                      key={row.outputId}
                      className={
                        row.changed
                          ? 'bg-violet-50/50 dark:bg-violet-950/20'
                          : 'bg-white dark:bg-[#0B1722] opacity-75'
                      }
                    >
                      <td className="py-2.5 px-3 font-semibold text-[#102B42] dark:text-[#EFF7FF]">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span
                            dir="ltr"
                            className="inline-block px-1.5 py-0.5 rounded bg-[#0065CF]/10 dark:bg-[#0065CF]/20 font-mono-tabular text-[11px] text-[#0056B8] dark:text-[#8DCAFF]"
                          >
                            {meta.symbol}
                          </span>
                          <span>{isEn ? meta.labelEn : meta.labelFa}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono-tabular whitespace-nowrap text-[#365672] dark:text-[#C4D6E5]" dir="ltr">
                        {fmt(row.baseValue)} {meta.unit}
                      </td>
                      <td className="py-2.5 px-3 font-mono-tabular font-bold whitespace-nowrap text-[#102B42] dark:text-white" dir="ltr">
                        {fmt(row.perturbedValue)} {meta.unit}
                      </td>
                      <td className="py-2.5 px-3 font-mono-tabular font-bold whitespace-nowrap" dir="ltr">
                        {row.changed ? (
                          <span className="text-violet-700 dark:text-violet-300">
                            +{row.deltaPct.toFixed(1)}%
                          </span>
                        ) : (
                          <span className="text-[#647783] dark:text-[#8DA2B5]">
                            0.0% ({isEn ? 'unchanged' : 'ثابت'})
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Footer Action Bar: Preserving BOTH Special Structures Lab (#28) AND 2D Frame FEM Link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t border-[#647783]/15 dark:border-[#243B4E]">
        <p className="text-[11px] sm:text-xs text-[#476177] dark:text-[#9CB2C2] leading-relaxed">
          {isEn
            ? 'Educational preliminary model only (simple span, fixed 4.3 m axle spacing, manual DF). For continuous multi-span girders with negative pier moments, compare directly in 2D Frame FEM.'
            : 'مدل آموزشی طراحی مقدماتی (دهانه ساده، فاصلهٔ محور ثابت ۴.۳ متر، DF دستی). برای مقایسهٔ تیر ساده با تیر پیوستهٔ چنددهانه و لنگر منفی روی پایه، مدل را در تحلیلگر قاب دوبعدی (frame_2d) امتحان کن.'}
        </p>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenSpecialStructuresLab && (
            <button
              type="button"
              onClick={onOpenSpecialStructuresLab}
              className="min-h-11 rounded-full bg-[#0065CF] hover:bg-[#0054B5] text-white text-xs font-bold px-4 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isEn
                  ? `Open bridge_girder (Tool #${specialCalc?.num ?? '28'})`
                  : `باز کردن bridge_girder (ابزار ${specialCalc?.num ?? '۲۸'})`}
              </span>
            </button>
          )}
          {onOpenFrame2D && (
            <button
              type="button"
              onClick={onOpenFrame2D}
              className="min-h-11 rounded-full border border-violet-500/35 bg-white dark:bg-[#0B1722] hover:bg-violet-50 dark:hover:bg-violet-950/35 text-violet-700 dark:text-violet-300 text-xs font-bold px-4 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <GitBranch className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isEn
                  ? `Compare Continuous Span in Frame 2D (#${frameCalc?.num ?? '14'})`
                  : `مقایسهٔ تیر پیوسته در قاب دوبعدی (ابزار ${frameCalc?.num ?? '۱۴'})`}
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
