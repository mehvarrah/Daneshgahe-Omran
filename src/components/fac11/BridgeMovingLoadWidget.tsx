import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Truck,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  BRIDGE_EXPERIMENT_CHECKPOINTS_M,
  DEFAULT_BRIDGE_EXPERIMENT,
  clampLoadPosition,
  parseLocalizedNumber,
  solveSimpleBridgeMovingLoad,
} from '../../lib/special_structures/bridge_moving_load';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';

type GuessChoice = 'yes_midspan' | 'no_near_left' | 'equal_always';

interface BridgeMovingLoadWidgetProps {
  langMode: LangMode;
  variant?: 'faculty_hook' | 'lesson_lab';
  onOpenSpecialCalc?: () => void;
  calcCatalogNum?: string;
}

const BEAM_X0 = 76;
const BEAM_X1 = 564;
const BEAM_W = BEAM_X1 - BEAM_X0;
const DECK_Y = 108;
const MOMENT_BASE_Y = 230;
const MOMENT_MAX_H = 76;

export const BridgeMovingLoadWidget: React.FC<BridgeMovingLoadWidgetProps> = ({
  langMode,
  variant = 'lesson_lab',
  onOpenSpecialCalc,
  calcCatalogNum,
}) => {
  const isEn = langMode === 'en';
  const isBi = langMode === 'bi';
  const sliderId = useId();
  const inputId = useId();

  const span_m = DEFAULT_BRIDGE_EXPERIMENT.span_m;
  const load_kN = DEFAULT_BRIDGE_EXPERIMENT.load_kN;

  const [guess, setGuess] = useState<GuessChoice | null>(null);
  const [experimentUnlocked, setExperimentUnlocked] = useState<boolean>(false);
  const [positionM, setPositionM] = useState<number>(DEFAULT_BRIDGE_EXPERIMENT.initialPosition_m);
  const [rawInput, setRawInput] = useState<string>(String(DEFAULT_BRIDGE_EXPERIMENT.initialPosition_m));
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  const numFmt = useMemo(
    () =>
      new Intl.NumberFormat(isEn ? 'en-US' : 'fa-IR', {
        maximumFractionDigits: 1,
      }),
    [isEn]
  );

  const fmt = useCallback(
    (v: number, digits = 1) => {
      const rounded = Math.abs(v) < 1e-9 ? 0 : Number(v.toFixed(digits));
      return numFmt.format(rounded);
    },
    [numFmt]
  );

  const state = useMemo(
    () =>
      solveSimpleBridgeMovingLoad({
        span_m,
        load_kN,
        position_m: clampLoadPosition(positionM, span_m),
      }),
    [span_m, load_kN, positionM]
  );

  const commitPosition = useCallback(
    (nextPos: number) => {
      const clamped = Math.round(clampLoadPosition(nextPos, span_m) * 10) / 10;
      setPositionM(clamped);
      setRawInput(String(clamped));
    },
    [span_m]
  );

  const handleSelectGuess = (choice: GuessChoice) => {
    setGuess(choice);
    setExperimentUnlocked(true);
    // Move to midspan right away if user guessed midspan so they immediately see R_A = 50 kN!
    if (choice === 'yes_midspan') {
      commitPosition(10);
    }
  };

  // Smooth optional animation sweep (never auto-started; respects prefersReducedMotion)
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastFrameRef.current = null;
      return;
    }

    if (prefersReducedMotion()) {
      // Discrete step fallback when reduced motion is preferred
      const timer = window.setInterval(() => {
        setPositionM((prev) => {
          const next = prev >= span_m ? 0 : Math.min(span_m, prev + 2.5);
          setRawInput(String(next));
          return next;
        });
      }, 900);
      return () => window.clearInterval(timer);
    }

    const speedMetersPerSec = 3.2;
    const step = (ts: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = ts;
      }
      const dt = Math.min(0.08, (ts - lastFrameRef.current) / 1000);
      lastFrameRef.current = ts;

      setPositionM((prev) => {
        const next = prev + speedMetersPerSec * dt;
        const wrapped = next > span_m ? 0 : next;
        const rounded = Math.round(wrapped * 10) / 10;
        setRawInput(String(rounded));
        return wrapped;
      });
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastFrameRef.current = null;
    };
  }, [isPlaying, span_m]);

  const mapClientXToPosition = useCallback(
    (clientX: number): number => {
      const svg = svgRef.current;
      if (!svg) return positionM;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0) return positionM;
      const svgX = ((clientX - rect.left) / rect.width) * 640;
      const ratio = (svgX - BEAM_X0) / BEAM_W;
      return clampLoadPosition(ratio * span_m, span_m);
    },
    [positionM, span_m]
  );

  const handlePointerDown = (e: React.PointerEvent<SVGRectElement>) => {
    if (!experimentUnlocked) {
      setExperimentUnlocked(true);
    }
    setIsPlaying(false);
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without pointer capture
    }
    commitPosition(mapClientXToPosition(e.clientX));
  };

  const handlePointerMove = (e: React.PointerEvent<SVGRectElement>) => {
    if (!isDragging) return;
    commitPosition(mapClientXToPosition(e.clientX));
  };

  const handlePointerUp = (e: React.PointerEvent<SVGRectElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
  };

  const handleNumericChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setRawInput(val);
    const parsed = parseLocalizedNumber(val);
    if (parsed !== null) {
      setIsPlaying(false);
      setExperimentUnlocked(true);
      setPositionM(clampLoadPosition(parsed, span_m));
    }
  };

  const handleNumericBlur = () => {
    const parsed = parseLocalizedNumber(rawInput);
    if (parsed === null) {
      setRawInput(String(Math.round(positionM * 10) / 10));
    } else {
      commitPosition(parsed);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    commitPosition(DEFAULT_BRIDGE_EXPERIMENT.initialPosition_m);
  };

  // SVG coordinates
  const loadX = BEAM_X0 + (state.position_m / span_m) * BEAM_W;
  const loadLabelX = Math.max(BEAM_X0 + 72, Math.min(BEAM_X1 - 72, loadX));
  const midX = BEAM_X0 + BEAM_W / 2;

  const raArrowLen = 14 + (state.reactionA_kN / load_kN) * 34;
  const rbArrowLen = 14 + (state.reactionB_kN / load_kN) * 34;

  const scaleMomentY = (m: number) =>
    MOMENT_BASE_Y + (m / state.globalPeakMoment_kNm) * MOMENT_MAX_H;

  const momentPolygonPoints = [
    `${BEAM_X0},${MOMENT_BASE_Y}`,
    ...state.momentDiagramPoints.map(
      (pt) => `${BEAM_X0 + (pt.s_m / span_m) * BEAM_W},${scaleMomentY(pt.moment_kNm)}`
    ),
    `${BEAM_X1},${MOMENT_BASE_Y}`,
  ].join(' ');

  const momentPolylinePoints = state.momentDiagramPoints
    .map((pt) => `${BEAM_X0 + (pt.s_m / span_m) * BEAM_W},${scaleMomentY(pt.moment_kNm)}`)
    .join(' ');

  // Envelope parabola M_env(s) = P * s * (L - s) / L
  const envelopePath = useMemo(() => {
    const pts: string[] = [];
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const s = (span_m * i) / steps;
      const mEnv = (load_kN * s * (span_m - s)) / span_m;
      const px = BEAM_X0 + (s / span_m) * BEAM_W;
      const py = MOMENT_BASE_Y + (mEnv / ((load_kN * span_m) / 4)) * MOMENT_MAX_H;
      pts.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [load_kN, span_m]);

  const mMaxY = scaleMomentY(state.maxMoment_kNm);
  const mMidY = scaleMomentY(state.midspanMoment_kNm);

  return (
    <div
      className="rounded-2xl border border-violet-500/25 dark:border-violet-400/25 bg-white/90 dark:bg-[#0F1E2D]/95 p-4 sm:p-5 space-y-4 shadow-sm"
      data-testid={`bridge-moving-load-${variant}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#647783]/15 dark:border-[#243B4E] pb-3">
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-violet-700 dark:text-violet-300">
            <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {variant === 'faculty_hook'
                ? isEn
                  ? 'First Engineering Intuition · Moving Load on a Bridge'
                  : 'پرسش آغازین دانشکده · بار متحرک روی پل'
                : isEn
                ? 'Interactive Experiment · Single Moving Load on a Simply Supported Span'
                : 'آزمایش تعاملی گام اول · حرکت یک بار متمرکز روی تیر ساده'}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#102B42] dark:text-[#EFF7FF] leading-snug">
            {isEn
              ? 'When the truck crosses the bridge, where is the left support pushed the hardest?'
              : 'فکر می‌کنی وقتی کامیون وسط پل است، بیشترین نیروی عمودی به تکیه‌گاه سمت چپ وارد می‌شود؟'}
          </h3>
          {isBi && (
            <p dir="ltr" className="text-xs text-[#4A6170] dark:text-[#9CB2C2]">
              Do you think the left support receives its maximum vertical force when the truck is at midspan?
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs font-mono-tabular text-[#365672] dark:text-[#B9D8F2] bg-[#F2F6FA] dark:bg-[#16293B] border border-[#173B59]/12 dark:border-[#243B4E] rounded-xl px-3 py-1.5 shrink-0">
          <span dir="ltr">L = {span_m} m · P = {load_kN} kN</span>
        </div>
      </div>

      {/* Step 1: Guess-Before-You-Move Prompt */}
      {!experimentUnlocked ? (
        <div className="rounded-xl border border-violet-500/20 dark:border-violet-400/20 bg-violet-50/60 dark:bg-violet-950/20 p-4 space-y-3">
          <div className="flex items-start gap-2 text-xs sm:text-sm text-[#173B59] dark:text-[#DDEAF5] leading-relaxed">
            <HelpCircle className="w-4 h-4 text-violet-600 dark:text-violet-300 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              {isEn
                ? 'Make a quick prediction before moving the truck across the 20 m span. Then test your guess directly on the diagram.'
                : 'پیش از آن‌که کامیون را روی دهانهٔ ۲۰ متری حرکت دهی، حدست را انتخاب کن و بلافاصله روی نمودار امتحانش کن.'}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {(
              [
                {
                  id: 'yes_midspan' as const,
                  fa: 'بله، در وسط پل بیشترین نیرو به تکیه‌گاه چپ می‌رسد',
                  en: 'Yes — midspan puts maximum force on the left support',
                },
                {
                  id: 'no_near_left' as const,
                  fa: 'نه، هرچه کامیون به تکیه‌گاه چپ نزدیک‌تر شود، سهم آن بیشتر است',
                  en: 'No — the closer the truck is to left support A, the larger R_A',
                },
                {
                  id: 'equal_always' as const,
                  fa: 'تغییری نمی‌کند؛ دو تکیه‌گاه همیشه بار را ۵۰-۵۰ تقسیم می‌کنند',
                  en: 'No change — both supports always split the load 50/50',
                },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectGuess(opt.id)}
                className="min-h-11 rounded-xl border border-[#173B59]/18 dark:border-[#2B465E] bg-white dark:bg-[#122436] hover:border-violet-500 dark:hover:border-violet-400 hover:bg-violet-50/70 dark:hover:bg-violet-950/30 px-3.5 py-2.5 text-start text-xs sm:text-sm font-semibold text-[#102B42] dark:text-[#EFF7FF] transition-colors cursor-pointer"
              >
                {isEn ? opt.en : opt.fa}
              </button>
            ))}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setExperimentUnlocked(true)}
              className="text-xs font-semibold text-[#0056B8] dark:text-[#8DCAFF] hover:underline min-h-10 px-2 cursor-pointer"
            >
              {isEn ? 'Already familiar — jump straight to the experiment' : 'قبلاً می‌دانم — مستقیم وارد آزمایش شو'}
            </button>
          </div>
        </div>
      ) : (
        guess && (
          <div
            className={`rounded-xl border p-3.5 text-xs sm:text-sm leading-relaxed space-y-1.5 ${
              guess === 'no_near_left'
                ? 'border-emerald-500/35 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-950 dark:text-emerald-100'
                : 'border-amber-500/35 bg-amber-50/80 dark:bg-amber-950/25 text-amber-950 dark:text-amber-100'
            }`}
            role="status"
          >
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {guess === 'no_near_left'
                  ? isEn
                    ? 'Exact physical intuition! Support reaction follows the lever arm.'
                    : 'حدس کاملاً درست بود! نیروی تکیه‌گاه تابع بازوی لنگر است.'
                  : isEn
                  ? 'Great test — look closely at what peaks at midspan versus what peaks at the support!'
                  : 'آزمون عالی بود — حالا روی نمودار ببین چه چیزی در وسط پل بیشینه می‌شود و چه چیزی روی تکیه‌گاه!'}
              </span>
            </div>
            <p>
              {isEn
                ? 'By taking moments about right support B, R_A = P(L − x)/L. At midspan (x = 10 m), both supports share the truck equally (R_A = R_B = 50 kN), while internal bending moment reaches its peak (M_max = 500 kN·m). Support reaction R_A peaks at 100 kN when the truck sits directly over A (x = 0), where bending moment is zero!'
                : 'با نوشتن تعادل لنگر حول تکیه‌گاه راست B، نیروی تکیه‌گاه چپ برابر R_A = P(L − x)/L است. در وسط پل (x = 10 m)، دو تکیه‌گاه بار را مساوی تقسیم می‌کنند (هر کدام ۵۰ kN)، اما «لنگر خمشی داخلی» بیشینه می‌شود (۵۰۰ kN·m). بیشترین نیروی عمودی تکیه‌گاه چپ (۱۰۰ kN) دقیقاً وقتی رخ می‌دهد که کامیون روی خود تکیه‌گاه A باشد (x = 0)؛ جایی که لنگر خمشی صفر است!'}
            </p>
          </div>
        )
      )}

      {/* Interactive 2D SVG Bridge + Synchronized Bending Moment Diagram */}
      <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-2.5 sm:p-3 space-y-1.5 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs px-1">
          <span className="font-semibold text-[#476177] dark:text-[#9CB2C2]">
            {isEn ? 'Bridge Elevation & Support Reactions' : 'نمای جانبی تیر ساده و نیروهای تکیه‌گاهی'}
          </span>
          <span className="font-bold text-violet-700 dark:text-violet-300">
            {isEn ? 'Drag truck along deck or use controls below' : 'کامیون را روی عرشه بکش یا از کنترل‌های پایین استفاده کن'}
          </span>
        </div>

        <div dir="ltr">
        <svg
          ref={svgRef}
          viewBox="0 0 640 342"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={
            isEn
              ? `Simply supported 20 m bridge carrying a 100 kN load at x = ${fmt(state.position_m)} m. Left reaction ${fmt(state.reactionA_kN)} kN, right reaction ${fmt(state.reactionB_kN)} kN, max moment ${fmt(state.maxMoment_kNm)} kN·m, midspan moment ${fmt(state.midspanMoment_kNm)} kN·m.`
              : `تیر سادهٔ پل به دهانهٔ ۲۰ متر با بار ۱۰۰ کیلونیوتن در موقعیت ${fmt(state.position_m)} متر؛ عکس‌العمل چپ ${fmt(state.reactionA_kN)} کیلونیوتن، عکس‌العمل راست ${fmt(state.reactionB_kN)} کیلونیوتن، لنگر بیشینه ${fmt(state.maxMoment_kNm)} و لنگر وسط دهانه ${fmt(state.midspanMoment_kNm)} کیلونیوتن‌متر.`
          }
        >
          {/* Midspan dashed guide from deck through moment diagram */}
          <line
            x1={midX}
            y1={DECK_Y - 12}
            x2={midX}
            y2={318}
            stroke="#64748B"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.55"
          />
          <text
            x={midX}
            y="334"
            textAnchor="middle"
            className="fill-[#476177] dark:fill-[#9CB2C2] text-[10.5px] font-semibold"
          >
            {isEn ? 'Fixed midspan cut (L/2 = 10 m)' : 'مقطع ثابت وسط دهانه (L/2 = 10 m)'}
          </text>

          {/* Load position vertical guide connecting truck to peak moment */}
          <line
            x1={loadX}
            y1={DECK_Y}
            x2={loadX}
            y2={mMaxY}
            stroke="#7C3AED"
            strokeWidth="1.3"
            strokeDasharray="3 3"
            opacity="0.65"
          />

          {/* Bridge Deck / Girder */}
          <rect
            x={BEAM_X0}
            y={DECK_Y - 8}
            width={BEAM_W}
            height="14"
            rx="4"
            className="fill-[#CBD5E1] dark:fill-[#334155] stroke-[#173B59] dark:stroke-[#94A3B8]"
            strokeWidth="1.6"
          />

          {/* Interior distance ruler ticks along beam (0m and 20m labeled beside supports A & B) */}
          {BRIDGE_EXPERIMENT_CHECKPOINTS_M.filter((cp) => cp > 0 && cp < span_m).map((cp) => {
            const tx = BEAM_X0 + (cp / span_m) * BEAM_W;
            return (
              <g key={cp}>
                <line
                  x1={tx}
                  y1={DECK_Y + 6}
                  x2={tx}
                  y2={DECK_Y + 12}
                  className="stroke-[#476177] dark:stroke-[#94A3B8]"
                  strokeWidth="1.2"
                />
                <text
                  x={tx}
                  y={DECK_Y + 24}
                  textAnchor="middle"
                  className="fill-[#476177] dark:fill-[#9CB2C2] text-[10px] font-mono"
                >
                  {cp}m
                </text>
              </g>
            );
          })}

          {/* Pin Support A (left) */}
          <polygon
            points={`${BEAM_X0},${DECK_Y + 6} ${BEAM_X0 - 11},${DECK_Y + 22} ${BEAM_X0 + 11},${DECK_Y + 22}`}
            className="fill-[#0065CF]/20 stroke-[#0065CF] dark:fill-[#64B5FF]/25 dark:stroke-[#64B5FF]"
            strokeWidth="1.6"
          />
          <line
            x1={BEAM_X0 - 15}
            y1={DECK_Y + 23}
            x2={BEAM_X0 + 15}
            y2={DECK_Y + 23}
            className="stroke-[#0065CF] dark:stroke-[#64B5FF]"
            strokeWidth="2"
          />
          <text
            x={BEAM_X0 - 20}
            y={DECK_Y + 15}
            textAnchor="end"
            className="fill-[#0056B8] dark:fill-[#8DCAFF] text-[10.5px] font-bold font-mono"
          >
            A (0m)
          </text>

          {/* Roller Support B (right) */}
          <polygon
            points={`${BEAM_X1},${DECK_Y + 6} ${BEAM_X1 - 11},${DECK_Y + 18} ${BEAM_X1 + 11},${DECK_Y + 18}`}
            className="fill-violet-500/20 stroke-violet-600 dark:fill-violet-400/25 dark:stroke-violet-300"
            strokeWidth="1.6"
          />
          <circle
            cx={BEAM_X1 - 6}
            cy={DECK_Y + 21.5}
            r="3"
            className="fill-none stroke-violet-600 dark:stroke-violet-300"
            strokeWidth="1.4"
          />
          <circle
            cx={BEAM_X1 + 6}
            cy={DECK_Y + 21.5}
            r="3"
            className="fill-none stroke-violet-600 dark:stroke-violet-300"
            strokeWidth="1.4"
          />
          <text
            x={BEAM_X1 + 20}
            y={DECK_Y + 15}
            textAnchor="start"
            className="fill-violet-700 dark:fill-violet-300 text-[10.5px] font-bold font-mono"
          >
            B ({span_m}m)
          </text>

          {/* Dynamic Upward Reaction Arrow R_A */}
          <g>
            <line
              x1={BEAM_X0}
              y1={DECK_Y + 28 + raArrowLen}
              x2={BEAM_X0}
              y2={DECK_Y + 29}
              stroke="#0065CF"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <polygon
              points={`${BEAM_X0},${DECK_Y + 25} ${BEAM_X0 - 5.5},${DECK_Y + 35} ${BEAM_X0 + 5.5},${DECK_Y + 35}`}
              fill="#0065CF"
            />
            <text
              x={BEAM_X0}
              y={DECK_Y + 42 + raArrowLen}
              textAnchor="middle"
              className="fill-[#0056B8] dark:fill-[#8DCAFF] text-[11px] font-bold font-mono"
            >
              R_A = {state.reactionA_kN.toFixed(1)} kN
            </text>
          </g>

          {/* Dynamic Upward Reaction Arrow R_B */}
          <g>
            <line
              x1={BEAM_X1}
              y1={DECK_Y + 28 + rbArrowLen}
              x2={BEAM_X1}
              y2={DECK_Y + 29}
              stroke="#7C3AED"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <polygon
              points={`${BEAM_X1},${DECK_Y + 25} ${BEAM_X1 - 5.5},${DECK_Y + 35} ${BEAM_X1 + 5.5},${DECK_Y + 35}`}
              fill="#7C3AED"
            />
            <text
              x={BEAM_X1}
              y={DECK_Y + 42 + rbArrowLen}
              textAnchor="middle"
              className="fill-violet-700 dark:fill-violet-300 text-[11px] font-bold font-mono"
            >
              R_B = {state.reactionB_kN.toFixed(1)} kN
            </text>
          </g>

          {/* Stylized Truck & Downward Load Arrow P at x */}
          <g transform={`translate(${loadX}, ${DECK_Y - 8})`}>
            {/* Truck body */}
            <rect
              x="-24"
              y="-30"
              width="34"
              height="20"
              rx="3"
              className="fill-violet-600 dark:fill-violet-500"
            />
            {/* Truck cab */}
            <path
              d="M10,-25 L21,-25 L25,-17 L25,-10 L10,-10 Z"
              className="fill-violet-800 dark:fill-violet-400"
            />
            {/* Cab window */}
            <polygon
              points="13,-22 19,-22 22,-17 13,-17"
              className="fill-white/85 dark:fill-[#0B1722]"
            />
            {/* Wheels */}
            <circle cx="-13" cy="-7" r="4.5" className="fill-[#1E293B] dark:fill-[#E2E8F0]" />
            <circle cx="15" cy="-7" r="4.5" className="fill-[#1E293B] dark:fill-[#E2E8F0]" />
            {/* Downward concentrated load arrow */}
            <line x1="0" y1="-54" x2="0" y2="-33" stroke="#DC2626" strokeWidth="2.8" />
            <polygon points="0,-29 -5,-38 5,-38" fill="#DC2626" />
          </g>
          <text
            x={loadLabelX}
            y={DECK_Y - 68}
            textAnchor="middle"
            className="fill-red-600 dark:fill-red-400 text-[11px] font-bold font-mono"
          >
            P = {load_kN} kN (x = {state.position_m.toFixed(1)} m)
          </text>

          {/* Interactive Pointer/Touch Hitbox over Bridge Deck */}
          <rect
            x={BEAM_X0 - 16}
            y={38}
            width={BEAM_W + 32}
            height={88}
            fill="transparent"
            className="cursor-ew-resize touch-none"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          />

          {/* Synchronized Bending Moment Diagram M(s) */}
          <text
            x={midX}
            y={MOMENT_BASE_Y - 12}
            textAnchor="middle"
            className="fill-[#476177] dark:fill-[#9CB2C2] text-[10.5px] font-semibold"
          >
            {isEn
              ? 'Bending Moment M(s) — drawn downward on tension face (kN·m)'
              : 'نمودار لنگر خمشی M(s) — رسم‌شده روی وجه کششی زیر تیر (kN·m)'}
          </text>

          {/* Parabolic envelope M_max(x) = P x (L-x) / L */}
          <path
            d={envelopePath}
            fill="none"
            stroke="#94A3B8"
            strokeWidth="1.3"
            strokeDasharray="4 4"
            opacity="0.7"
          />

          {/* Zero moment baseline */}
          <line
            x1={BEAM_X0}
            y1={MOMENT_BASE_Y}
            x2={BEAM_X1}
            y2={MOMENT_BASE_Y}
            className="stroke-[#64748B] dark:stroke-[#64748B]"
            strokeWidth="1.4"
          />

          {/* Filled Moment Diagram */}
          <polygon
            points={momentPolygonPoints}
            className="fill-violet-500/18 dark:fill-violet-400/20"
          />
          <polyline
            points={momentPolylinePoints}
            fill="none"
            stroke="#7C3AED"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* Fixed Midspan Section Marker M_mid (Diamond) */}
          <g>
            <polygon
              points={`${midX},${mMidY - 5.5} ${midX + 5.5},${mMidY} ${midX},${mMidY + 5.5} ${midX - 5.5},${mMidY}`}
              fill="#0284C7"
              stroke="#FFFFFF"
              strokeWidth="1.2"
            />
            <text
              x={state.position_m > span_m / 2 ? midX - 10 : midX + 10}
              y={Math.min(308, mMidY + 14)}
              textAnchor={state.position_m > span_m / 2 ? 'end' : 'start'}
              className="fill-[#0369A1] dark:fill-[#7DD3FC] text-[10.5px] font-bold font-mono"
            >
              M_mid = {state.midspanMoment_kNm.toFixed(1)}
            </text>
          </g>

          {/* Moving Peak Moment Marker M_max under load (Circle) */}
          <g>
            <circle
              cx={loadX}
              cy={mMaxY}
              r="5"
              fill="#7C3AED"
              stroke="#FFFFFF"
              strokeWidth="1.4"
            />
            {Math.abs(state.position_m - span_m / 2) > 0.6 && (
              <text
                x={loadX}
                y={Math.min(312, mMaxY + 16)}
                textAnchor="middle"
                className="fill-violet-700 dark:fill-violet-300 text-[10.5px] font-bold font-mono"
              >
                M_max = {state.maxMoment_kNm.toFixed(1)}
              </text>
            )}
          </g>
        </svg>
        </div>
      </div>

      {/* Interactive Controls: Slider + Numeric Input + Checkpoints + Play/Reset */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#173B59] dark:text-[#D9E7F2]">
              <label htmlFor={sliderId}>
                {isEn ? 'Load position from left support A (x)' : 'موقعیت کامیون از تکیه‌گاه چپ (x)'}
              </label>
              <span className="font-mono-tabular font-bold text-violet-700 dark:text-violet-300" dir="ltr">
                {state.position_m.toFixed(1)} / {span_m} m
              </span>
            </div>
            <input
              id={sliderId}
              type="range"
              min={0}
              max={span_m}
              step={0.5}
              value={state.position_m}
              aria-label={isEn ? 'Load position x in meters' : 'موقعیت بار x بر حسب متر'}
              aria-valuetext={`${state.position_m.toFixed(1)} m`}
              onChange={(e) => {
                setIsPlaying(false);
                setExperimentUnlocked(true);
                commitPosition(Number(e.target.value));
              }}
              className="w-full accent-violet-600 dark:accent-violet-400 h-2.5 rounded-lg cursor-pointer"
            />
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <label
              htmlFor={inputId}
              className="text-xs font-semibold text-[#476177] dark:text-[#B4CCDF] shrink-0"
            >
              {isEn ? 'x (m):' : 'عدد x (متر):'}
            </label>
            <input
              id={inputId}
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={rawInput}
              onChange={handleNumericChange}
              onBlur={handleNumericBlur}
              aria-label={isEn ? 'Numeric load position in meters' : 'ورود عددی موقعیت بار بر حسب متر'}
              className="w-full min-h-11 rounded-xl border border-[#647783]/30 dark:border-[#2B465E] bg-white dark:bg-[#0B1722] px-3 text-sm font-mono-tabular font-bold text-[#102B42] dark:text-[#EFF7FF] focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setExperimentUnlocked(true);
                setIsPlaying((p) => !p);
              }}
              className="flex-1 min-h-11 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs sm:text-sm font-bold px-3 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isEn ? 'Pause' : 'توقف'}</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isEn ? 'Drive' : 'حرکت'}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label={isEn ? 'Reset truck position' : 'بازنشانی موقعیت کامیون'}
              className="min-h-11 min-w-11 rounded-xl border border-[#647783]/25 dark:border-[#2B465E] bg-[#F4F6F8] dark:bg-[#16293B] hover:bg-[#E7EEF4] dark:hover:bg-[#1E364D] text-[#173B59] dark:text-[#E6EDF3] grid place-items-center transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Quick Checkpoints (0, 5, 10, 15, 20 m) */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#476177] dark:text-[#9CB2C2]">
            {isEn ? 'Checkpoints:' : 'نقاط آزمون سریع:'}
          </span>
          {BRIDGE_EXPERIMENT_CHECKPOINTS_M.map((cp) => {
            const active = Math.abs(state.position_m - cp) < 0.05;
            return (
              <button
                key={cp}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setExperimentUnlocked(true);
                  commitPosition(cp);
                }}
                className={`min-h-11 px-3 rounded-xl text-xs font-bold font-mono-tabular transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0065CF] text-white'
                    : 'bg-[#F2F6FA] dark:bg-[#16293B] text-[#173B59] dark:text-[#D9E7F2] hover:bg-[#E3EDF7] dark:hover:bg-[#1E364D] border border-[#173B59]/12 dark:border-[#243B4E]'
                }`}
              >
                <span dir="ltr">x = {cp} m</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Numeric Readouts: Reaction vs. Fixed Midspan Moment vs. Moving Peak Moment */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="rounded-xl border border-[#0065CF]/25 bg-[#007AFF]/6 dark:bg-[#007AFF]/12 p-3">
          <div className="text-[11px] font-semibold text-[#0056B8] dark:text-[#8DCAFF]">
            {isEn ? 'Left Support R_A' : 'تکیه‌گاه چپ (R_A)'}
          </div>
          <div className="mt-1 text-base sm:text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
            {fmt(state.reactionA_kN)} kN
          </div>
          <div className="text-[11px] text-[#476177] dark:text-[#B4CCDF] font-mono-tabular" dir="ltr">
            {fmt(state.reactionAPercent, 0)}% · P(L−x)/L
          </div>
        </div>

        <div className="rounded-xl border border-violet-500/25 bg-violet-500/6 dark:bg-violet-500/12 p-3">
          <div className="text-[11px] font-semibold text-violet-700 dark:text-violet-300">
            {isEn ? 'Right Support R_B' : 'تکیه‌گاه راست (R_B)'}
          </div>
          <div className="mt-1 text-base sm:text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
            {fmt(state.reactionB_kN)} kN
          </div>
          <div className="text-[11px] text-[#476177] dark:text-[#B4CCDF] font-mono-tabular" dir="ltr">
            {fmt(state.reactionBPercent, 0)}% · P·x/L
          </div>
        </div>

        <div className="rounded-xl border border-[#0284C7]/25 bg-sky-500/6 dark:bg-sky-500/12 p-3">
          <div className="text-[11px] font-semibold text-[#0369A1] dark:text-[#7DD3FC]">
            {isEn ? 'Fixed Midspan M_mid' : 'لنگر مقطع ثابت وسط (M_mid)'}
          </div>
          <div className="mt-1 text-base sm:text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
            {fmt(state.midspanMoment_kNm)} kN·m
          </div>
          <div className="text-[11px] text-[#476177] dark:text-[#B4CCDF]">
            {isEn ? 'At fixed section s = 10 m' : 'در مقطع ثابت s = 10 m'}
          </div>
        </div>

        <div className="rounded-xl border border-violet-600/30 bg-violet-600/8 dark:bg-violet-500/15 p-3">
          <div className="text-[11px] font-semibold text-violet-800 dark:text-violet-200">
            {isEn ? 'Peak Moment M_max' : 'بیشینه لنگر در تیر (M_max)'}
          </div>
          <div className="mt-1 text-base sm:text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
            {fmt(state.maxMoment_kNm)} kN·m
          </div>
          <div className="text-[11px] text-[#476177] dark:text-[#B4CCDF]" dir="ltr">
            {isEn ? `Under load (s = ${state.position_m.toFixed(1)} m)` : `زیر بار (s = ${state.position_m.toFixed(1)} m)`}
          </div>
        </div>
      </div>

      {/* Physical Equilibrium & Scope Boundary Note */}
      <div className="rounded-xl bg-[#F2F6FA] dark:bg-[#132536] border border-[#173B59]/12 dark:border-[#243B4E] px-3.5 py-2.5 text-xs text-[#365672] dark:text-[#C4D6E5] leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="space-y-1">
          <p>
            <strong className="text-[#102B42] dark:text-white">
              {isEn ? 'Equilibrium check: ' : 'کنترل تعادل: '}
            </strong>
            <span dir="ltr" className="font-mono-tabular">
              R_A + R_B = {fmt(state.reactionA_kN)} + {fmt(state.reactionB_kN)} = {fmt(state.reactionA_kN + state.reactionB_kN)} kN = P
            </span>
            {' · '}
            {isEn
              ? 'This step-1 idealized model (weightless simple beam, single point load) builds physical intuition and is NOT identical to AASHTO HL-93 multi-axle + lane code loading.'
              : 'این مدل سادهٔ گام اول (تیر بی‌وزن با یک بار متمرکز) برای ساخت شهود فیزیکی است و با بارگذاری آیین‌نامه‌ای چندمحوره (مانند AASHTO HL-93 + بار خطی) یکسان نیست.'}
          </p>
        </div>

        {onOpenSpecialCalc && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSpecialCalc}
              className="min-h-11 rounded-full border border-[#0065CF]/30 bg-white dark:bg-[#0F1E2D] hover:bg-[#EBF4FF] dark:hover:bg-[#193047] text-[#0056B8] dark:text-[#8DCAFF] text-xs font-bold px-3.5 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isEn
                  ? `Open Special Structures Lab${calcCatalogNum ? ` (#${calcCatalogNum})` : ''}`
                  : `ورود به آزمایشگاه سازه‌های خاص${calcCatalogNum ? ` (ابزار ${calcCatalogNum})` : ''}`}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
