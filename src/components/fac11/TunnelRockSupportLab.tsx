import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Compass,
  HelpCircle,
  Layers,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { CALCULATORS } from '../../data/calculators_catalog';
import {
  BARTON_Q_PARAM_SPECS,
  DEFAULT_TUNNEL_10_5M,
  TUNNEL_EXCAVATION_STAGES,
  evaluateSingleQParamSensitivity,
  evaluateTunnelRockSupport,
  type BartonQParamKey,
} from '../../lib/special_structures/tunnel_rock_support_engine';

interface TunnelRockSupportLabProps {
  langMode: LangMode;
  onOpenTunnelCalculator?: () => void;
}

type TunnelLabTab = 'natm_sequence' | 'q_sensitivity';
type TimingGuess = 'too_early' | 'controlled' | 'too_late' | null;

export const TunnelRockSupportLab: React.FC<TunnelRockSupportLabProps> = ({
  langMode,
  onOpenTunnelCalculator,
}) => {
  const isEn = langMode === 'en';
  const [activeTab, setActiveTab] = useState<TunnelLabTab>('natm_sequence');
  const [stageIdx, setStageIdx] = useState(2); // Default: Stage 3 (Primary Support)
  const [timingGuess, setTimingGuess] = useState<TimingGuess>(null);

  const [selectedParam, setSelectedParam] = useState<BartonQParamKey>('Jr');
  const [testValue, setTestValue] = useState<number>(1.0);

  const specialCalc = useMemo(
    () => CALCULATORS.find((c) => c.id === 'special_structures_lab'),
    []
  );

  const activeStage = TUNNEL_EXCAVATION_STAGES[stageIdx];
  const paramSpec = useMemo(
    () => BARTON_Q_PARAM_SPECS.find((p) => p.key === selectedParam) ?? BARTON_Q_PARAM_SPECS[2],
    [selectedParam]
  );

  const handleSelectParam = (key: BartonQParamKey) => {
    setSelectedParam(key);
    const spec = BARTON_Q_PARAM_SPECS.find((p) => p.key === key);
    if (spec) {
      // Pick the first preset different from default so student sees immediate change
      const alt = spec.presets.find((pr) => Math.abs(pr.value - spec.defaultValue) > 1e-6);
      setTestValue(alt ? alt.value : spec.defaultValue);
    }
  };

  const sensitivity = useMemo(
    () => evaluateSingleQParamSensitivity(selectedParam, testValue, DEFAULT_TUNNEL_10_5M),
    [selectedParam, testValue]
  );

  const testFull = useMemo(
    () => evaluateTunnelRockSupport({ ...DEFAULT_TUNNEL_10_5M, [selectedParam]: testValue }),
    [selectedParam, testValue]
  );

  const fmt = (n: number, dec = 1) =>
    n.toLocaleString(isEn ? 'en-US' : 'fa-IR', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    });

  // Conceptual GRC coordinate mapping inside Right Panel SVG (x: 345..610, y: 48..204)
  const grcX = (u: number) => 355 + u * 240;
  const grcY = (p: number) => 200 - p * 145;

  return (
    <section
      data-testid="tunnel-rock-support-lab"
      className="uni-panel p-4 sm:p-5 space-y-4 border-violet-500/25 dark:border-violet-400/25"
      aria-label={isEn ? 'Rock Tunnel NATM & Q-System Interactive Lab' : 'آزمایشگاه تعاملی تونل سنگی، NATM و شاخص Q بارتون'}
    >
      {/* Header & Mode Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b uni-divider pb-3">
        <div className="space-y-1">
          <div className="text-xs font-bold text-violet-700 dark:text-violet-300">
            {isEn
              ? 'CE-993 Interactive Studio · Excavation Sequence, NATM & Single-Parameter Q Check'
              : 'آزمایشگاه تعاملی CE-993 · توالی حفاری، برهم‌کنش سنگ–نگهداری و حساسیت شاخص Q'}
          </div>
          <h3 className="text-sm sm:text-base font-extrabold text-[#102B42] dark:text-white">
            {isEn
              ? 'From Rock Mass Arching to Empirical Q-System Support Limits'
              : 'از قوس‌زنی توده‌سنگ و توالی NATM تا مرزهای روش تجربی Q'}
          </h3>
        </div>

        <div className="flex sm:inline-flex max-w-full overflow-x-auto no-scrollbar rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] p-1 gap-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('natm_sequence')}
            className={`min-h-11 px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'natm_sequence'
                ? 'bg-violet-600 text-white'
                : 'text-[#365672] dark:text-[#C4D6E5] hover:bg-white/70 dark:hover:bg-[#1E364D]'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isEn ? 'Excavation & Monitoring' : 'توالی حفاری و پایش'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('q_sensitivity')}
            className={`min-h-11 px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'q_sensitivity'
                ? 'bg-violet-600 text-white'
                : 'text-[#365672] dark:text-[#C4D6E5] hover:bg-white/70 dark:hover:bg-[#1E364D]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isEn
                ? `Q-System Lab (Tool #${specialCalc?.num ?? '28'})`
                : `آزمایش تک‌پارامتر Q (ابزار ${specialCalc?.num ?? '۲۸'})`}
            </span>
          </button>
        </div>
      </div>

      {activeTab === 'natm_sequence' ? (
        <div className="space-y-4">
          {/* Guess-First Micro-Check on NATM Support Timing */}
          <div className="rounded-xl border border-violet-500/20 dark:border-violet-400/20 bg-violet-50/60 dark:bg-violet-950/20 p-3.5 space-y-2.5">
            <div className="flex items-start gap-2 text-xs sm:text-sm text-[#173B59] dark:text-[#DDEAF5] leading-relaxed">
              <HelpCircle className="w-4 h-4 text-violet-600 dark:text-violet-300 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <strong className="text-[#102B42] dark:text-white">
                  {isEn ? 'Predict before stepping through: ' : 'پیش از دیدن مراحل حدس بزن: '}
                </strong>
                {isEn
                  ? 'If we install an infinitely rigid concrete lining immediately at zero rock deformation (u_r = 0), does that minimize the load on the tunnel lining?'
                  : 'اگر بلافاصله پس از حفاری، یک آستر بتنی کاملاً صلب در تغییرشکل صفر (u_r = 0) نصب کنیم، آیا بار وارد بر آستر به کمترین مقدار می‌رسد؟'}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  {
                    id: 'too_early' as const,
                    fa: 'بله — جلوی هر حرکتی گرفته می‌شود و بار کم می‌شود',
                    en: 'Yes — blocking all motion minimizes liner load',
                  },
                  {
                    id: 'controlled' as const,
                    fa: 'خیر — همگرایی کنترل‌شده قوس سنگ را فعال و بار آستر را کم می‌کند',
                    en: 'No — controlled relaxation mobilizes rock arching & cuts liner load',
                  },
                  {
                    id: 'too_late' as const,
                    fa: 'بهتر است نگهداری را تا شروع ریزش کامل عقب بیندازیم',
                    en: 'Wait until full rock loosening starts before supporting',
                  },
                ]
              ).map((opt) => {
                const picked = timingGuess === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTimingGuess(opt.id)}
                    className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-semibold text-start transition-colors cursor-pointer ${
                      picked
                        ? opt.id === 'controlled'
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
            {timingGuess && (
              <div className="flex items-start gap-2 rounded-lg bg-white/85 dark:bg-[#0B1722]/85 border border-[#647783]/18 dark:border-[#243B4E] p-2.5 text-xs text-[#2D4A63] dark:text-[#C8D9E8] leading-relaxed">
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    timingGuess === 'controlled'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                  aria-hidden="true"
                />
                <p>
                  {isEn
                    ? 'A perfectly rigid lining installed at u_r = 0 must resist almost the full in-situ rock stress and crushes. Allowing controlled radial relaxation lets the rock mass arch around the tunnel, while installing primary support BEFORE excessive loosening prevents roof fallout.'
                    : 'آستر کاملاً صلب در تغییرشکل صفر ناچار است تقریباً تمام تنش برجای کوه را تحمل کند و خرد می‌شود! برعکس، تأخیر بیش‌ازحد نیز موجب سست‌شدگی و ریزش گوه‌های سقف می‌شود؛ هنر NATM نصب نگهداری در «بازهٔ بهینهٔ همگرایی کنترل‌شده» همراه با پایش مداوم است.'}
                </p>
              </div>
            )}
          </div>

          {/* 5-Stage Construction Stepper */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {TUNNEL_EXCAVATION_STAGES.map((st, idx) => {
              const active = idx === stageIdx;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStageIdx(idx)}
                  className={`min-h-11 rounded-xl border px-2.5 py-2 text-start text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'border-violet-600 bg-violet-600 text-white'
                      : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#122436] text-[#173B59] dark:text-[#D9E7F2] hover:border-violet-500'
                  }`}
                >
                  {isEn ? st.titleEn : st.titleFa}
                </button>
              );
            })}
          </div>

          {/* Dual SVG: Tunnel Cross-Section (Left) + Conceptual GRC/SCC Diagram (Right) */}
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-2.5 sm:p-3 space-y-2 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs px-1">
              <span className="font-semibold text-[#476177] dark:text-[#9CB2C2]">
                {isEn
                  ? 'Left: Excavation Profile, Support & Monitoring · Right: Conceptual Ground–Support Interaction'
                  : 'چپ: مقطع حفاری، نگهداری و ابزاردقیق · راست: نمودار کیفی برهم‌کنش زمین–نگهداری (GRC)'}
              </span>
              <span className="font-bold text-violet-700 dark:text-violet-300">
                {isEn ? `Stage ${activeStage.stepNum} of 5` : `مرحلهٔ ${activeStage.stepNum} از ۵`}
              </span>
            </div>

            <div dir="ltr" className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 640 252"
                className="w-full min-w-[540px] h-auto"
                role="img"
                aria-label={
                  isEn
                    ? 'Tunnel excavation cross-section and qualitative ground reaction curve'
                    : 'مقطع حفاری تونل سنگی و منحنی کیفی واکنش زمین و نگهداری'
                }
              >
                {/* Panel Divider */}
                <line
                  x1="312"
                  y1="14"
                  x2="312"
                  y2="238"
                  stroke="#94A3B8"
                  strokeWidth="1.1"
                  strokeDasharray="4 4"
                  opacity="0.5"
                />

                {/* LEFT PANEL: Rock Mass & Tunnel Cross-Section */}
                <rect
                  x="16"
                  y="28"
                  width="280"
                  height="200"
                  rx="10"
                  className="fill-[#E2E8F0]/75 dark:fill-[#162736] stroke-[#94A3B8]/50"
                  strokeWidth="1"
                />
                {/* Rock Jointing Texture Lines */}
                <g stroke="#64748B" strokeWidth="0.9" opacity="0.35">
                  <line x1="24" y1="54" x2="94" y2="34" />
                  <line x1="205" y1="36" x2="288" y2="68" />
                  <line x1="24" y1="115" x2="72" y2="145" />
                  <line x1="235" y1="120" x2="290" y2="152" />
                  <line x1="34" y1="192" x2="108" y2="222" />
                  <line x1="210" y1="215" x2="285" y2="195" />
                </g>

                <text
                  x="156"
                  y="19"
                  textAnchor="middle"
                  className="fill-[#173B59] dark:fill-[#DDEAF5] text-[11px] font-bold"
                >
                  {isEn ? 'Rock Tunnel Section (B = 10.5 m)' : 'مقطع تونل سنگی (B = 10.5 m)'}
                </text>

                {/* Natural Rock Arching Ring (active from stage >= 1) */}
                {stageIdx >= 1 && (
                  <path
                    d="M 68 188 A 88 86 0 1 1 244 188"
                    fill="none"
                    stroke="#D97706"
                    strokeWidth="10"
                    strokeDasharray="7 5"
                    opacity="0.45"
                  />
                )}

                {/* In-Situ Stress Arrows (stage === 0 or subtle afterwards) */}
                <g stroke="#475569" strokeWidth="1.5" opacity={stageIdx === 0 ? 0.9 : 0.35}>
                  <line x1="156" y1="34" x2="156" y2="54" />
                  <polygon points="156,58 152,51 160,51" fill="#475569" />
                  <line x1="30" y1="130" x2="54" y2="130" />
                  <polygon points="58,130 51,126 51,134" fill="#475569" />
                  <line x1="282" y1="130" x2="258" y2="130" />
                  <polygon points="254,130 261,126 261,134" fill="#475569" />
                </g>

                {/* Tunnel Cavity: Top Heading (stage >= 1) & Full Bench + Invert (stage >= 3) */}
                {stageIdx === 0 ? (
                  <path
                    d="M 94 182 L 94 134 A 62 62 0 0 1 218 134 L 218 182 Q 156 198 94 182 Z"
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                ) : stageIdx <= 2 ? (
                  <>
                    {/* Excavated Top Heading only */}
                    <path
                      d="M 94 138 A 62 62 0 0 1 218 138 Z"
                      className="fill-white dark:fill-[#0B1722] stroke-[#334155] dark:stroke-[#94A3B8]"
                      strokeWidth="1.6"
                    />
                    {/* Unexcavated Bench Outline */}
                    <path
                      d="M 94 138 L 94 182 Q 156 198 218 182 L 218 138"
                      fill="none"
                      stroke="#64748B"
                      strokeWidth="1.3"
                      strokeDasharray="4 3"
                    />
                    <text
                      x="156"
                      y="165"
                      textAnchor="middle"
                      className="fill-[#475569] dark:fill-[#94A3B8] text-[9.5px] font-mono font-bold"
                    >
                      Unexcavated Bench
                    </text>
                  </>
                ) : (
                  /* Full Horseshoe + Invert Excavated */
                  <path
                    d="M 94 182 L 94 134 A 62 62 0 0 1 218 134 L 218 182 Q 156 198 94 182 Z"
                    className="fill-white dark:fill-[#0B1722] stroke-[#334155] dark:stroke-[#94A3B8]"
                    strokeWidth="1.6"
                  />
                )}

                {/* Radial Rock Bolts + Primary Shotcrete (stage >= 2) */}
                {stageIdx >= 2 && (
                  <g>
                    {/* Shotcrete shell on crown */}
                    <path
                      d={
                        stageIdx >= 3
                          ? 'M 94 182 L 94 134 A 62 62 0 0 1 218 134 L 218 182 Q 156 198 94 182 Z'
                          : 'M 94 138 A 62 62 0 0 1 218 138'
                      }
                      fill="none"
                      stroke="#7C3AED"
                      strokeWidth="5"
                    />
                    {/* 7 Radial Rock Bolts */}
                    {[-72, -48, -24, 0, 24, 48, 72].map((deg) => {
                      const rad = ((deg - 90) * Math.PI) / 180;
                      const x1 = 156 + 62 * Math.cos(rad);
                      const y1 = 134 + 62 * Math.sin(rad);
                      const x2 = 156 + 88 * Math.cos(rad);
                      const y2 = 134 + 88 * Math.sin(rad);
                      return (
                        <g key={deg}>
                          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#DC2626" strokeWidth="2.1" />
                          <circle cx={x1} cy={y1} r="2.4" fill="#DC2626" />
                        </g>
                      );
                    })}
                  </g>
                )}

                {/* Final Concrete Lining + Waterproof Membrane + Monitoring Prisms (stage === 4) */}
                {stageIdx === 4 && (
                  <g>
                    <path
                      d="M 100 179 L 100 134 A 56 56 0 0 1 212 134 L 212 179 Q 156 192 100 179 Z"
                      fill="none"
                      stroke="#0065CF"
                      strokeWidth="4.5"
                    />
                    {/* Optical Convergence Prism Targets (5 points) */}
                    {[
                      [156, 82],
                      [110, 112],
                      [202, 112],
                      [104, 155],
                      [208, 155],
                    ].map(([px, py], i) => (
                      <g key={i}>
                        <circle cx={px} cy={py} r="4" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.2" />
                      </g>
                    ))}
                    <line x1="110" y1="112" x2="202" y2="112" stroke="#10B981" strokeWidth="1.2" strokeDasharray="3 3" />
                    <line x1="156" y1="82" x2="104" y2="155" stroke="#10B981" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="156" y1="82" x2="208" y2="155" stroke="#10B981" strokeWidth="1" strokeDasharray="3 3" />
                  </g>
                )}

                {/* Stage Caption inside Left Box */}
                <text
                  x="156"
                  y="218"
                  textAnchor="middle"
                  className="fill-[#173B59] dark:fill-[#B4CCDF] text-[9.5px] font-mono font-bold"
                >
                  {stageIdx === 0
                    ? 'σ_v, σ_h in equilibrium (u_r = 0)'
                    : stageIdx === 1
                    ? 'Top Heading + Natural Rock Arch'
                    : stageIdx === 2
                    ? 'Bolts + Shotcrete (Primary Support)'
                    : stageIdx === 3
                    ? 'Bench + Closed Invert Ring'
                    : 'Final Lining + Convergence Targets'}
                </text>

                {/* RIGHT PANEL: Conceptual Qualitative Ground Reaction Curve (GRC) */}
                <text
                  x="475"
                  y="19"
                  textAnchor="middle"
                  className="fill-[#173B59] dark:fill-[#DDEAF5] text-[11px] font-bold"
                >
                  {isEn
                    ? 'Qualitative Ground–Support Interaction (Conceptual)'
                    : 'برهم‌کنش کیفی زمین–نگهداری (نمودار مفهومی)'}
                </text>
                <text
                  x="475"
                  y="33"
                  textAnchor="middle"
                  className="fill-[#647783] dark:fill-[#9CB2C2] text-[9px] font-mono"
                >
                  Qualitative teaching curve — not site-specific FEM
                </text>

                {/* Axes */}
                <line x1="355" y1="200" x2="605" y2="200" stroke="#64748B" strokeWidth="1.4" />
                <line x1="355" y1="200" x2="355" y2="46" stroke="#64748B" strokeWidth="1.4" />
                <text x="480" y="218" textAnchor="middle" className="fill-[#476177] dark:fill-[#9CB2C2] text-[9.5px] font-mono">
                  Radial Convergence u_r (→)
                </text>
                <text
                  x="342"
                  y="124"
                  textAnchor="middle"
                  transform="rotate(-90 342 124)"
                  className="fill-[#476177] dark:fill-[#9CB2C2] text-[9.5px] font-mono"
                >
                  Support Pressure P_i
                </text>

                {/* Loosening danger zone on far right */}
                <rect
                  x={grcX(0.76)}
                  y="50"
                  width={grcX(1.0) - grcX(0.76)}
                  height="150"
                  className="fill-rose-500/10"
                />
                <text
                  x={grcX(0.88)}
                  y="68"
                  textAnchor="middle"
                  className="fill-rose-700 dark:fill-rose-300 text-[8.5px] font-bold font-mono"
                >
                  Loosening
                </text>

                {/* Ground Reaction Curve (GRC) — dropping then slightly rising under loosening */}
                <path
                  d={`M ${grcX(0.0)} ${grcY(0.95)} C ${grcX(0.18)} ${grcY(0.50)}, ${grcX(0.42)} ${grcY(0.22)}, ${grcX(0.68)} ${grcY(0.17)} Q ${grcX(0.84)} ${grcY(0.19)} ${grcX(0.96)} ${grcY(0.32)}`}
                  fill="none"
                  stroke="#0065CF"
                  strokeWidth="2.6"
                />
                <text
                  x={grcX(0.17)}
                  y={grcY(0.78)}
                  className="fill-[#0056B8] dark:fill-[#8DCAFF] text-[9px] font-bold font-mono"
                >
                  GRC
                </text>

                {/* Support Characteristic Curve (SCC) starting after controlled relaxation */}
                {stageIdx >= 2 && (
                  <>
                    <path
                      d={`M ${grcX(0.28)} ${grcY(0.0)} Q ${grcX(0.42)} ${grcY(0.20)} ${grcX(0.60)} ${grcY(0.44)}`}
                      fill="none"
                      stroke="#7C3AED"
                      strokeWidth="2.3"
                      strokeDasharray={stageIdx === 2 ? '5 3' : undefined}
                    />
                    <text
                      x={grcX(0.61)}
                      y={grcY(0.46)}
                      className="fill-violet-700 dark:fill-violet-300 text-[9px] font-bold font-mono"
                    >
                      SCC
                    </text>
                  </>
                )}

                {/* Active Stage Marker */}
                <circle
                  cx={grcX(activeStage.grcPointX)}
                  cy={grcY(activeStage.grcPointY)}
                  r="6.5"
                  className="fill-emerald-600 stroke-white dark:stroke-[#0B1722]"
                  strokeWidth="2"
                />
                {(() => {
                  const cx = grcX(activeStage.grcPointX);
                  const cy = grcY(activeStage.grcPointY);
                  const putBelow = activeStage.stepNum >= 3;
                  const bx = putBelow ? cx - 26 : cx + 10;
                  const by = putBelow ? Math.min(182, cy + 10) : Math.max(48, cy - 16);
                  return (
                    <g>
                      <rect
                        x={bx}
                        y={by}
                        width="52"
                        height="15"
                        rx="4"
                        className="fill-white/95 dark:fill-[#0B1722]/95 stroke-emerald-600/40"
                        strokeWidth="1"
                      />
                      <text
                        x={bx + 26}
                        y={by + 10.5}
                        textAnchor="middle"
                        className="fill-emerald-700 dark:fill-emerald-300 text-[9px] font-bold font-mono"
                      >
                        Stage {activeStage.stepNum}
                      </text>
                    </g>
                  );
                })()}
              </svg>
            </div>

            {/* Active Stage Engineering Explanation */}
            <div className="rounded-lg bg-white dark:bg-[#122436] border border-[#647783]/18 dark:border-[#243B4E] p-3 space-y-1.5 text-xs sm:text-sm">
              <div className="font-extrabold text-[#102B42] dark:text-white flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-violet-600 dark:text-violet-300 shrink-0" aria-hidden="true" />
                <span>{isEn ? activeStage.titleEn : activeStage.titleFa}</span>
              </div>
              <p className="text-[#2D4A63] dark:text-[#C8D9E8] leading-relaxed">
                {isEn ? activeStage.summaryEn : activeStage.summaryFa}
              </p>
              <p className="text-xs text-[#476177] dark:text-[#9CB2C2] leading-relaxed">
                {isEn ? activeStage.supportNoteEn : activeStage.supportNoteFa}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-[#365672] dark:text-[#C4D6E5] leading-relaxed">
            {isEn
              ? `Select ONE of Barton’s six Q-system parameters below and vary it around the 10.5 m tunnel baseline (RQD=72, Jn=9, Jr=2, Ja=2, Jw=0.66, SRF=2.5). Output values are evaluated live through Tool #${specialCalc?.num ?? '28'} (tunnel_rock_support).`
              : `یکی از ۶ پارامتر شاخص Q بارتون را انتخاب کن و آن را نسبت به مبنای تونل ۱۰.۵ متری (RQD=72، Jn=9، Jr=2، Ja=2، Jw=0.66، SRF=2.5) تغییر بده تا اثر دقیق آن را مستقیماً از موتور ابزار ${specialCalc?.num ?? '۲۸'} (حالت tunnel_rock_support) ببینی:`}
          </p>

          {/* 6 Barton Parameter Selector Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {BARTON_Q_PARAM_SPECS.map((spec) => {
              const active = spec.key === selectedParam;
              return (
                <button
                  key={spec.key}
                  type="button"
                  onClick={() => handleSelectParam(spec.key)}
                  className={`min-h-11 rounded-xl border px-2.5 py-2 text-start transition-colors cursor-pointer ${
                    active
                      ? 'border-violet-600 bg-violet-600 text-white'
                      : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#122436] text-[#173B59] dark:text-[#D9E7F2] hover:border-violet-500'
                  }`}
                >
                  <div className="text-xs font-extrabold font-mono-tabular" dir="ltr">
                    {spec.symbol}
                  </div>
                  <div className={`text-[10px] leading-tight mt-0.5 ${active ? 'text-violet-100' : 'text-[#476177] dark:text-[#9CB2C2]'}`}>
                    {isEn ? spec.labelEn : spec.labelFa}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Parameter Controls + Leverage Card */}
          <div className="rounded-xl border border-[#0065CF]/25 bg-[#F2F8FF]/85 dark:bg-[#122436] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-extrabold text-[#102B42] dark:text-white flex flex-wrap items-center gap-2">
                <span dir="ltr" className="px-2 py-0.5 rounded bg-violet-600/15 dark:bg-violet-400/20 text-violet-700 dark:text-violet-300 font-mono-tabular">
                  {paramSpec.symbol}
                </span>
                <span>{isEn ? paramSpec.labelEn : paramSpec.labelFa}</span>
              </div>
              <span dir="ltr" className="text-[11px] font-mono-tabular font-bold px-2.5 py-1 rounded-lg bg-white dark:bg-[#0B1722] border border-[#173B59]/15 dark:border-[#243B4E] text-[#173B59] dark:text-[#D9E7F2]">
                P_roof ∝ {paramSpec.pRoofExponent}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#2D4A63] dark:text-[#C8D9E8] leading-relaxed">
              {isEn ? paramSpec.roleEn : paramSpec.roleFa}
            </p>

            {/* Presets + Slider */}
            <div className="flex flex-wrap items-center gap-2">
              {paramSpec.presets.map((pr) => (
                <button
                  key={pr.value}
                  type="button"
                  onClick={() => setTestValue(pr.value)}
                  className={`min-h-10 px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    Math.abs(testValue - pr.value) < 1e-6
                      ? 'border-[#0065CF] bg-[#0065CF] text-white'
                      : 'border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] text-[#173B59] dark:text-[#D9E7F2]'
                  }`}
                >
                  {isEn ? pr.en : pr.fa}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setTestValue(paramSpec.defaultValue)}
                aria-label={isEn ? 'Reset parameter' : 'بازنشانی پارامتر'}
                className="min-h-10 min-w-10 rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] inline-flex items-center justify-center text-[#365672] dark:text-[#C4D6E5] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <label className="block space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#173B59] dark:text-[#DDEAF5]">
                  {isEn ? `Test value of ${paramSpec.symbol}` : `مقدار آزمایشی ${paramSpec.symbol}`}
                </span>
                <span dir="ltr" className="font-mono-tabular text-[#0056B8] dark:text-[#8DCAFF]">
                  {paramSpec.defaultValue} → {testValue} {paramSpec.unit !== '—' ? paramSpec.unit : ''}
                </span>
              </div>
              <input
                type="range"
                min={paramSpec.min}
                max={paramSpec.max}
                step={paramSpec.step}
                value={testValue}
                onChange={(e) => setTestValue(Number(e.target.value))}
                className="w-full accent-violet-600 cursor-pointer"
              />
            </label>
          </div>

          {/* 4 Live Comparison KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl border border-violet-500/25 bg-violet-50/70 dark:bg-violet-950/25 p-3 space-y-1">
              <div className="text-[11px] font-bold text-violet-800 dark:text-violet-300">
                {isEn ? 'Barton Q-Index' : 'شاخص کیفیت توده‌سنگ Q'}
              </div>
              <div className="text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
                {fmt(sensitivity.testQ, 2)}
              </div>
              <div className="text-[11px] text-[#476177] dark:text-[#9CB2C2]">
                {isEn
                  ? `${testFull.qClassEn} (base ${sensitivity.baseQ.toFixed(2)})`
                  : `${testFull.qClassFa} (مبنا ${fmt(sensitivity.baseQ, 2)})`}
              </div>
            </div>

            <div className="rounded-xl border border-[#0065CF]/25 bg-[#F2F8FF] dark:bg-[#122436] p-3 space-y-1">
              <div className="text-[11px] font-bold text-[#0056B8] dark:text-[#8DCAFF]">
                {isEn ? 'Estimated Roof Pressure P_roof' : 'فشار تخمینی سقف P_roof'}
              </div>
              <div className="text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
                {fmt(sensitivity.testPRoof_kPa, 1)} kPa
              </div>
              <div className="text-[11px] font-mono-tabular text-[#476177] dark:text-[#9CB2C2]" dir="ltr">
                {sensitivity.pRoofDeltaPct >= 0 ? '+' : ''}
                {sensitivity.pRoofDeltaPct.toFixed(1)}% vs {sensitivity.basePRoof_kPa.toFixed(1)} kPa
              </div>
            </div>

            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-3 space-y-1">
              <div className="text-[11px] font-bold text-[#365672] dark:text-[#B4CCDF]">
                {isEn ? 'Circular Hoop Thrust T_hoop' : 'نیروی حلقوی آستر T_hoop'}
              </div>
              <div className="text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
                {fmt(sensitivity.testTHoop_kNm, 1)} kN/m
              </div>
              <div className="text-[11px] text-[#476177] dark:text-[#9CB2C2]">
                {isEn ? `B = 10.5 m · σ = ${testFull.sigmaLiner_MPa.toFixed(2)} MPa` : `دهانه ۱۰.۵ m · تنش ${fmt(testFull.sigmaLiner_MPa, 2)} MPa`}
              </div>
            </div>

            <div
              className={`rounded-xl border p-3 space-y-1 ${
                sensitivity.testFS < 1.8
                  ? 'border-rose-500/40 bg-rose-50 dark:bg-rose-950/30'
                  : 'border-emerald-500/30 bg-emerald-50/75 dark:bg-emerald-950/25'
              }`}
            >
              <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                {isEn ? 'Axial Liner FS (Pure Hoop)' : 'ضریب اطمینان فشاری محوری آستر'}
              </div>
              <div className="text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
                FS = {fmt(sensitivity.testFS, 2)}
              </div>
              <div className="text-[11px] text-[#476177] dark:text-[#9CB2C2]">
                {isEn ? 'Axial check only — not wedge bending!' : 'فقط فشار خالص — بدون خمش گوه!'}
              </div>
            </div>
          </div>

          {/* Empirical Limitations Warning Box */}
          <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-400/40 p-3 text-xs text-amber-950 dark:text-amber-100 leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <div className="font-extrabold">
                {isEn
                  ? 'Empirical Scope Limits of Barton Q-System & Circular Ring Formula:'
                  : 'محدودیت‌های روش تجربی Q بارتون و رابطهٔ حلقوی آستر:'}
              </div>
              <p>
                {isEn
                  ? '1) Valid for jointed ROCK masses only — never extrapolate Q to soft soil or urban cut-and-cover excavations (see CE-998). 2) A high axial hoop FS (e.g., 15.9) assumes uniform radial loading and does NOT verify asymmetric rock-wedge bending, shear, squeezing creep, or waterproofing.'
                  : '۱) سیستم Q فقط برای توده‌سنگ‌های درزه‌دار تجربی است و هرگز نباید به خاک‌های آبرفتی یا گودبرداری شهری (درس CE-998) تعمیم داده شود. ۲) ضریب اطمینان فشاری بالا (مانند ۱۵.۹) تحت فرض بارگذاری متقارن است و به تنهایی ایمنی در برابر خمش نامتقارن گوه‌ها، برش یا فشارش زمان‌مند را تضمین نمی‌کند.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Footer CTA to Tool #28 (tunnel_rock_support) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t border-[#647783]/15 dark:border-[#243B4E]">
        <p className="text-[11px] sm:text-xs text-[#476177] dark:text-[#9CB2C2] leading-relaxed">
          {isEn
            ? 'Run full 10-input combinations (including B, ESR, liner thickness t, and f′c) in the canonical Special Structures Lab.'
            : 'برای تغییر همزمان تمام ۱۰ ورودی (شامل دهانه B، ضریب ESR، ضخامت شاتکریت و ردهٔ بتن) وارد آزمایشگاه سازه‌های خاص شو.'}
        </p>
        {onOpenTunnelCalculator && (
          <button
            type="button"
            onClick={onOpenTunnelCalculator}
            className="min-h-11 px-4 rounded-full bg-[#0065CF] hover:bg-[#0056B8] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isEn
                ? `Open tunnel_rock_support (Tool #${specialCalc?.num ?? '28'})`
                : `باز کردن tunnel_rock_support (ابزار ${specialCalc?.num ?? '۲۸'})`}
            </span>
          </button>
        )}
      </div>
    </section>
  );
};
