import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import {
  computeCentroidInertiaState,
  computeDifferentialEquationsState,
  computeShearTorsionState,
  type CentroidInertiaStagePreset,
  type DifferentialEquationsStagePreset,
  type ShaftSectionType,
  type ShearTorsionStagePreset,
} from '../../lib/presentation/auto_presentation';

interface SliderControlProps {
  id: string;
  label: string;
  value: number;
  valueDisplay: string;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}

const UserSliderControl: React.FC<SliderControlProps> = ({
  id,
  label,
  value,
  valueDisplay,
  min,
  max,
  step,
  disabled = false,
  onChange,
}) => (
  <div className="space-y-1 min-w-0 max-w-full box-border">
    <div className="flex items-center justify-between gap-2 text-xs">
      <label
        htmlFor={id}
        className="font-semibold text-slate-700 dark:text-slate-200 leading-snug"
      >
        {label}
      </label>
      <bdi
        dir="ltr"
        className="font-mono font-bold text-[#0066D6] dark:text-sky-400 tabular-nums shrink-0"
      >
        {valueDisplay}
      </bdi>
    </div>
    <input
      id={id}
      data-control-id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(Number(e.target.value))}
      aria-label={label}
      className="w-full h-3 accent-[#0066D6] cursor-pointer touch-none disabled:opacity-40 disabled:cursor-not-allowed"
    />
  </div>
);

function buildSvgPolyline(
  points: ReadonlyArray<{ t: number; y: number }>,
  tMax: number,
  yMin: number,
  yMax: number,
  x0: number,
  width: number,
  y0: number,
  height: number
): string {
  return points
    .map((p) => {
      const px = x0 + (p.t / Math.max(1e-6, tMax)) * width;
      const py = y0 + height - ((p.y - yMin) / Math.max(1e-6, yMax - yMin)) * height;
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(' ');
}

// ============================================================================
// 1. DIFFERENTIAL EQUATIONS (f12_e1)
// ============================================================================

export const DifferentialEquationsStageWidget: React.FC<{
  preset: DifferentialEquationsStagePreset;
  isFa: boolean;
  onUserInteract: () => void;
}> = ({ preset, isFa, onUserInteract }) => {
  const [sepLambda, setSepLambda] = useState(preset.sepLambda);
  const [massTon, setMassTon] = useState(preset.massTon);
  const [stiffnessKNm, setStiffnessKNm] = useState(preset.stiffnessKNm);
  const [dampingZeta, setDampingZeta] = useState(preset.dampingZeta);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);

  const state = useMemo(
    () => computeDifferentialEquationsState(sepLambda, massTon, stiffnessKNm, dampingZeta, 10),
    [sepLambda, massTon, stiffnessKNm, dampingZeta]
  );

  // Stage 3: Separable Exponential Decay (sepLambda)
  if (preset.highlightMode === 'separable') {
    const path = buildSvgPolyline(state.sepDecayCurve, 15, 0, 10.5, 42, 310, 16, 130);
    const yAt5 = 10 * Math.exp(-state.sepLambda * 5);
    return (
      <div
        data-testid="sim-f12_e1-separable"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3 min-w-0 max-w-full box-border"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white">
            {isFa ? 'شبیه‌ساز افت نمایی تفکیک‌پذیر: y(t) = 10·e^(−λt)' : 'Separable Exponential Decay: y(t) = 10·e^(−λt)'}
          </div>
          <button
            type="button"
            onClick={() => {
              onUserInteract();
              setSepLambda(0.2);
            }}
            className="min-h-[44px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
          </button>
        </div>

        <UserSliderControl
          id="sepLambda"
          label={isFa ? 'نرخ افت ( λ )' : 'Decay rate (λ)'}
          value={sepLambda}
          valueDisplay={`${sepLambda.toFixed(2)} 1/s`}
          min={0.05}
          max={0.6}
          step={0.01}
          onChange={(v) => {
            onUserInteract();
            setSepLambda(v);
          }}
        />

        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#111D22] p-2">
          <svg
            viewBox="0 0 370 175"
            className="w-full h-auto max-h-52"
            role="img"
            aria-label={isFa ? 'نمودار افت نمایی y(t)' : 'Exponential decay curve y(t)'}
          >
            <line x1="42" y1="146" x2="352" y2="146" stroke="currentColor" className="text-slate-400" strokeWidth="1.2" />
            <line x1="42" y1="16" x2="42" y2="146" stroke="currentColor" className="text-slate-400" strokeWidth="1.2" />
            <polyline fill="none" stroke="#0066D6" strokeWidth="2.8" points={path} />
            <circle cx="42" cy={146 - (10 / 10.5) * 130} r="4.5" fill="#0066D6" />
            <text x="12" y="24" fontSize="10" fill="currentColor" className="text-slate-500">10</text>
            <text x="16" y="149" fontSize="10" fill="currentColor" className="text-slate-500">0</text>
            <text x="322" y="164" fontSize="10" fill="currentColor" className="text-slate-500">t = 15s</text>
            <text x="165" y="164" fontSize="10" fill="currentColor" className="text-slate-500">
              {`t½ = ${state.sepHalfLifeSec.toFixed(2)} s`}
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'مقدار اولیه' : 'Initial y(0)'}</div>
            <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-[#173B59] dark:text-white">10.00</bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'نیمه‌عمر t½' : 'Half-life t½'}</div>
            <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-[#0066D6] dark:text-sky-400">
              {state.sepHalfLifeSec.toFixed(2)} s
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'مقدار در t=5s' : 'y(5 s)'}</div>
            <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-emerald-700 dark:text-emerald-400">
              {yAt5.toFixed(2)}
            </bdi>
          </div>
        </div>
      </div>
    );
  }

  // Stage 6 (SDOF Simulator) & Stage 7 (Numerical Frame Example)
  if (preset.highlightMode === 'sdof_sim' || preset.highlightMode === 'frame_example') {
    const respPath = buildSvgPolyline(state.responseCurve, 6, -11, 11, 44, 316, 16, 144);
    const envPath = buildSvgPolyline(state.envelopeUpper, 6, -11, 11, 44, 316, 16, 144);
    const midY = 16 + 72;
    const regimeLabelFa =
      state.regime === 'undamped'
        ? 'نامیرا (ζ = 0)'
        : state.regime === 'underdamped'
          ? 'زیرمیرا (نوسان میرا)'
          : state.regime === 'critical'
            ? 'میرایی بحرانی (ζ = 1)'
            : 'فرامیرا (بدون نوسان)';
    const regimeLabelEn =
      state.regime === 'undamped'
        ? 'Undamped (ζ = 0)'
        : state.regime === 'underdamped'
          ? 'Underdamped'
          : state.regime === 'critical'
            ? 'Critically Damped'
            : 'Overdamped';

    return (
      <div
        data-testid="sim-f12_e1-sdof"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3 min-w-0 max-w-full box-border"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white">
            {isFa ? 'شبیه‌ساز زندهٔ سیستم یک درجه آزادی (SDOF)' : 'Live SDOF Free-Vibration Simulator'}
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-sky-100 dark:bg-sky-950/60 text-[#0066D6] dark:text-sky-300 text-xs font-bold">
            {isFa ? regimeLabelFa : regimeLabelEn}
          </span>
        </div>

        {/* Quick damping regime buttons */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { labelFa: 'زیرمیرا (ζ=0.05)', labelEn: 'Underdamped (0.05)', z: 0.05 },
            { labelFa: 'بحرانی (ζ=1.00)', labelEn: 'Critical (1.00)', z: 1.0 },
            { labelFa: 'فرامیرا (ζ=1.50)', labelEn: 'Overdamped (1.50)', z: 1.5 },
          ].map((b) => (
            <button
              key={b.z}
              type="button"
              onClick={() => {
                onUserInteract();
                setDampingZeta(b.z);
              }}
              className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                Math.abs(dampingZeta - b.z) < 0.015
                  ? 'bg-[#0066D6] text-white border-[#0066D6]'
                  : 'bg-white dark:bg-[#111D22] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-300'
              }`}
            >
              {isFa ? b.labelFa : b.labelEn}
            </button>
          ))}
        </div>

        {/* Exact manifest sliders: simM, simK, simZeta */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <UserSliderControl
            id="simM"
            label={isFa ? 'جرم m' : 'Mass m'}
            value={massTon}
            valueDisplay={`${massTon} t`}
            min={5}
            max={60}
            step={1}
            onChange={(v) => {
              onUserInteract();
              setMassTon(v);
            }}
          />
          <UserSliderControl
            id="simK"
            label={isFa ? 'سختی جانبی k' : 'Stiffness k'}
            value={stiffnessKNm}
            valueDisplay={`${stiffnessKNm} kN/m`}
            min={200}
            max={2000}
            step={20}
            onChange={(v) => {
              onUserInteract();
              setStiffnessKNm(v);
            }}
          />
          <UserSliderControl
            id="simZeta"
            label={isFa ? 'نسبت میرایی ζ' : 'Damping ζ'}
            value={dampingZeta}
            valueDisplay={dampingZeta.toFixed(2)}
            min={0}
            max={1.8}
            step={0.01}
            onChange={(v) => {
              onUserInteract();
              setDampingZeta(v);
            }}
          />
        </div>

        {/* Response Curve SVG */}
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#111D22] p-2">
          <svg
            viewBox="0 0 380 185"
            className="w-full h-auto max-h-56"
            role="img"
            aria-label={isFa ? 'منحنی پاسخ زمانی سیستم یک درجه آزادی' : 'SDOF time-history displacement curve'}
          >
            <line x1="44" y1={midY} x2="360" y2={midY} stroke="currentColor" className="text-slate-300 dark:text-slate-600" strokeDasharray="4 4" />
            <line x1="44" y1="16" x2="44" y2="160" stroke="currentColor" className="text-slate-400" strokeWidth="1.2" />
            <polyline fill="none" stroke="#94A3B8" strokeWidth="1.3" strokeDasharray="4 3" points={envPath} />
            <polyline fill="none" stroke="#0066D6" strokeWidth="2.6" points={respPath} />
            <text x="6" y="25" fontSize="9.5" fill="currentColor" className="text-slate-500">+10 cm</text>
            <text x="20" y={midY + 3} fontSize="9.5" fill="currentColor" className="text-slate-500">0</text>
            <text x="8" y="158" fontSize="9.5" fill="currentColor" className="text-slate-500">−10 cm</text>
            <text x="328" y="176" fontSize="9.5" fill="currentColor" className="text-slate-500">t = 6 s</text>
          </svg>
        </div>

        {/* Synchronous Numeric Readouts */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'فرکانس طبیعی ωₙ' : 'Natural ωₙ'}</div>
            <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-[#0066D6] dark:text-sky-400">
              {state.omegaN.toFixed(2)} rad/s
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'دورهٔ تناوب Tₙ' : 'Period Tₙ'}</div>
            <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-[#173B59] dark:text-white">
              {state.periodTn.toFixed(2)} s
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'دامنه بعد از ۱ سیکل' : 'After 1 Cycle'}</div>
            <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-emerald-700 dark:text-emerald-400">
              {state.afterOneCycleCm.toFixed(2)} cm
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'کاهش دامنه' : 'Decay Drop'}</div>
            <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-amber-700 dark:text-amber-300">
              {state.cycleDropPct.toFixed(1)}%
            </bdi>
          </div>
        </div>
      </div>
    );
  }

  // Stage 9: Final Quiz
  if (preset.highlightMode === 'quiz') {
    const options = [
      { fa: 'دورهٔ تناوب نصف می‌شود (Tₙ / 2)', en: 'Natural period halves (Tₙ / 2)', correct: true },
      { fa: 'دورهٔ تناوب ۲ برابر می‌شود (2Tₙ)', en: 'Natural period doubles (2Tₙ)', correct: false },
      { fa: 'دورهٔ تناوب به یک‌چهارم می‌رسد (Tₙ / 4)', en: 'Natural period drops to 1/4', correct: false },
      { fa: 'تغییری نمی‌کند', en: 'No change', correct: false },
    ];
    return (
      <div
        data-testid="sim-f12_e1-quiz"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3"
      >
        <div className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white">
          {isFa
            ? 'آزمونک سریع: اگر سختی جانبی k چهار برابر شود و جرم m ثابت بماند، دورهٔ تناوب Tₙ چه تغییری می‌کند؟'
            : 'Quick Challenge: If lateral stiffness k quadruples at constant mass m, how does period Tₙ change?'}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {options.map((opt, idx) => {
            const selected = quizChoice === idx;
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  onUserInteract();
                  setQuizChoice(idx);
                }}
                className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs font-bold text-start transition-colors cursor-pointer ${
                  selected
                    ? opt.correct
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white dark:bg-[#111D22] text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
              >
                {isFa ? opt.fa : opt.en}
              </button>
            );
          })}
        </div>
        {quizChoice !== null && (
          <div
            className={`rounded-xl border p-3 text-xs leading-relaxed flex items-start gap-2 ${
              options[quizChoice].correct
                ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                : 'border-rose-300 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
            }`}
          >
            {options[quizChoice].correct ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>
              {isFa
                ? 'دقیقاً! چون Tₙ = 2π√(m/k)، چهار برابر شدن k زیر رادیکال باعث می‌شود مخرج ۲ برابر و دورهٔ تناوب دقیقاً نصف شود.'
                : 'Because Tₙ = 2π√(m/k), quadrupling k multiplies the denominator by √4 = 2, halving Tₙ.'}
            </span>
          </div>
        )}
      </div>
    );
  }

  return null;
};

// ============================================================================
// 2. CENTROID & MOMENT OF INERTIA (f1_centroid)
// ============================================================================

export const CentroidInertiaStageWidget: React.FC<{
  preset: CentroidInertiaStagePreset;
  isFa: boolean;
  onUserInteract: () => void;
}> = ({ preset, isFa, onUserInteract }) => {
  const [bfMm, setBfMm] = useState(preset.bfMm);
  const [tfMm, setTfMm] = useState(preset.tfMm);
  const [twMm, setTwMm] = useState(preset.twMm);
  const [hwMm, setHwMm] = useState(preset.hwMm);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);

  const st = useMemo(
    () => computeCentroidInertiaState(bfMm, tfMm, twMm, hwMm, preset.momentKNm),
    [bfMm, tfMm, twMm, hwMm, preset.momentKNm]
  );

  // Stage 1: Flat Plate vs I-Beam Hook
  if (preset.highlightMode === 'ibeam_hook') {
    return (
      <div
        data-testid="sim-f1_centroid-hook"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3"
      >
        <div className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white">
          {isFa ? 'مقایسهٔ دو مقطع هم‌مساحت و هم‌وزن (A = 4000 mm²)' : 'Equal-Area Comparison (A = 4000 mm²)'}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-3 text-center space-y-2">
            <svg viewBox="0 0 180 76" className="w-full h-16 mx-auto" role="img" aria-label="Flat steel plate">
              <rect x="20" y="30" width="140" height="16" rx="2" fill="#64748B" />
              <line x1="10" y1="38" x2="170" y2="38" stroke="#0066D6" strokeDasharray="4 3" strokeWidth="1.5" />
            </svg>
            <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
              {isFa ? 'ورق تخت افقی (200×20 mm)' : 'Flat Plate (200×20 mm)'}
            </div>
            <bdi dir="ltr" className="block font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
              I ≈ 0.133 × 10⁶ mm⁴ (1×)
            </bdi>
          </div>
          <div className="rounded-xl border border-sky-300 dark:border-sky-700 bg-sky-50/60 dark:bg-sky-950/30 p-3 text-center space-y-2">
            <svg viewBox="0 0 180 76" className="w-full h-16 mx-auto" role="img" aria-label="I-beam section">
              <rect x="45" y="6" width="90" height="12" rx="1.5" fill="#0066D6" />
              <rect x="84" y="18" width="12" height="40" fill="#0066D6" />
              <rect x="45" y="58" width="90" height="12" rx="1.5" fill="#0066D6" />
              <line x1="25" y1="38" x2="155" y2="38" stroke="#D97706" strokeDasharray="4 3" strokeWidth="1.5" />
            </svg>
            <div className="text-xs font-bold text-[#173B59] dark:text-sky-200">
              {isFa ? 'تیرآهن I-شکل هم‌مساحت' : 'Equal-Area I-Beam'}
            </div>
            <bdi dir="ltr" className="block font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
              I &gt; 32.0 × 10⁶ mm⁴ (&gt;240×!)
            </bdi>
          </div>
        </div>
      </div>
    );
  }

  // Stage 3, 6, 7: Interactive T-Section Designer & Worked Benchmark
  if (
    preset.highlightMode === 't_section_example' ||
    preset.highlightMode === 'section_sim' ||
    preset.highlightMode === 'bending_stress_example'
  ) {
    const scale = 0.65;
    const drawBf = st.bfMm * scale;
    const drawTf = st.tfMm * scale;
    const drawTw = st.twMm * scale;
    const drawHw = st.hwMm * scale;
    const totalDrawH = drawTf + drawHw;
    const cx = 130;
    const bottomY = 185;
    const topY = bottomY - totalDrawH;
    const naY = bottomY - st.yBarMm * scale;

    return (
      <div
        data-testid="sim-f1_centroid-tsection"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3 min-w-0 max-w-full box-border"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white">
            {isFa ? 'شبیه‌ساز زندهٔ مقطع تی‌شکل (مرکز سطح، Iₓ و مدول مقطع)' : 'Live T-Section Designer (Centroid, Iₓ & S)'}
          </div>
          <button
            type="button"
            onClick={() => {
              onUserInteract();
              setBfMm(160);
              setTfMm(20);
              setTwMm(20);
              setHwMm(120);
            }}
            className="min-h-[44px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isFa ? 'ابعاد پیش‌فرض مثال' : 'Default T-Section'}</span>
          </button>
        </div>

        {/* Exact manifest sliders: slBf, slTf, slTw, slHw */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <UserSliderControl
            id="slBf"
            label={isFa ? 'عرض بال ( b_f )' : 'Flange width (b_f)'}
            value={bfMm}
            valueDisplay={`${bfMm} mm`}
            min={60}
            max={240}
            step={2}
            onChange={(v) => {
              onUserInteract();
              setBfMm(v);
            }}
          />
          <UserSliderControl
            id="slTf"
            label={isFa ? 'ضخامت بال ( t_f )' : 'Flange thickness (t_f)'}
            value={tfMm}
            valueDisplay={`${tfMm} mm`}
            min={10}
            max={40}
            step={1}
            onChange={(v) => {
              onUserInteract();
              setTfMm(v);
            }}
          />
          <UserSliderControl
            id="slTw"
            label={isFa ? 'ضخامت جان ( t_w )' : 'Web thickness (t_w)'}
            value={twMm}
            valueDisplay={`${twMm} mm`}
            min={10}
            max={40}
            step={1}
            onChange={(v) => {
              onUserInteract();
              setTwMm(v);
            }}
          />
          <UserSliderControl
            id="slHw"
            label={isFa ? 'ارتفاع جان ( h_w )' : 'Web height (h_w)'}
            value={hwMm}
            valueDisplay={`${hwMm} mm`}
            min={60}
            max={200}
            step={2}
            onChange={(v) => {
              onUserInteract();
              setHwMm(v);
            }}
          />
        </div>

        {/* Scaled T-Section SVG */}
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#111D22] p-2">
          <svg
            viewBox="0 0 340 205"
            className="w-full h-auto max-h-56"
            role="img"
            aria-label={isFa ? 'نمودار مقطع تی‌شکل و محور خنثی' : 'T-section cross-section with neutral axis'}
          >
            {/* Datum line at bottom */}
            <line x1="25" y1={bottomY} x2="240" y2={bottomY} stroke="#94A3B8" strokeWidth="1" />
            {/* Flange */}
            <rect
              x={cx - drawBf / 2}
              y={topY}
              width={drawBf}
              height={drawTf}
              fill="#0066D6"
              fillOpacity="0.22"
              stroke="#0066D6"
              strokeWidth="2"
            />
            {/* Web */}
            <rect
              x={cx - drawTw / 2}
              y={topY + drawTf}
              width={drawTw}
              height={drawHw}
              fill="#0EA5E9"
              fillOpacity="0.22"
              stroke="#0066D6"
              strokeWidth="2"
            />
            {/* Neutral Axis */}
            <line x1="25" y1={naY} x2="325" y2={naY} stroke="#DC2626" strokeDasharray="5 3" strokeWidth="1.8" />
            <circle cx={cx} cy={naY} r="4.5" fill="#DC2626" />
            <text x="246" y={naY - 5} fontSize="10.5" fontWeight="700" fill="#DC2626">
              {`NA: ȳ = ${st.yBarMm.toFixed(1)} mm`}
            </text>
            <text x="246" y={topY + 11} fontSize="10" fill="currentColor" className="text-slate-600 dark:text-slate-300">
              {`c_top = ${st.cTopMm.toFixed(1)} mm`}
            </text>
            <text x="246" y={bottomY - 4} fontSize="10" fill="currentColor" className="text-slate-600 dark:text-slate-300">
              {`c_bot = ${st.cBotMm.toFixed(1)} mm`}
            </text>
          </svg>
        </div>

        {/* Live Readout Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center">
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'مساحت کل A' : 'Area A'}</div>
            <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-[#173B59] dark:text-white">
              {st.totalAreaMm2.toFixed(0)} mm²
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'مرکز سطح ȳ' : 'Centroid ȳ'}</div>
            <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-rose-600 dark:text-rose-400">
              {st.yBarMm.toFixed(1)} mm
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'ممان اینرسی Iₓ' : 'Inertia Iₓ'}</div>
            <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-[#0066D6] dark:text-sky-400">
              {(st.ixMm4 / 1e6).toFixed(2)}×10⁶ mm⁴
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'شعاع ژیراسیون rₓ' : 'Radius rₓ'}</div>
            <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-slate-800 dark:text-slate-100">
              {st.rxMm.toFixed(1)} mm
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isFa ? 'مدول پایین S_bot (تنش @15 kN·m)' : 'S_bot (σ_bot @15 kN·m)'}
            </div>
            <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-amber-700 dark:text-amber-300">
              {(st.sBotMm3 / 1e3).toFixed(1)}k · {st.sigmaBotMPa.toFixed(1)} MPa
            </bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isFa ? 'مدول بالا S_top (تنش @15 kN·m)' : 'S_top (σ_top @15 kN·m)'}
            </div>
            <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-emerald-700 dark:text-emerald-400">
              {(st.sTopMm3 / 1e3).toFixed(1)}k · {st.sigmaTopMPa.toFixed(1)} MPa
            </bdi>
          </div>
        </div>
      </div>
    );
  }

  // Stage 9: Quiz
  if (preset.highlightMode === 'quiz') {
    const options = [
      { fa: '۲ برابر', en: '2×', correct: false },
      { fa: '۴ برابر', en: '4×', correct: false },
      { fa: '۸ برابر (2³)', en: '8× (2³)', correct: true },
      { fa: '۱۶ برابر', en: '16×', correct: false },
    ];
    return (
      <div
        data-testid="sim-f1_centroid-quiz"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3"
      >
        <div className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white">
          {isFa
            ? 'آزمونک: اگر ارتفاع تیر مستطیلی با عرض ثابت دو برابر شود، ممان اینرسی آن چند برابر می‌شود؟'
            : 'Quiz: If a rectangular beam’s height doubles at constant width, by what factor does I multiply?'}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {options.map((opt, idx) => {
            const selected = quizChoice === idx;
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  onUserInteract();
                  setQuizChoice(idx);
                }}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  selected
                    ? opt.correct
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white dark:bg-[#111D22] text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isFa ? opt.fa : opt.en}
              </button>
            );
          })}
        </div>
        {quizChoice !== null && (
          <div
            className={`rounded-xl border p-3 text-xs leading-relaxed flex items-start gap-2 ${
              options[quizChoice].correct
                ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                : 'border-rose-300 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
            }`}
          >
            {options[quizChoice].correct ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>
              {isFa
                ? 'در رابطهٔ I = bh³/12، ارتفاع با توان ۳ وارد می‌شود؛ بنابراین دو برابر شدن ارتفاع ممان اینرسی را ۲³ = ۸ برابر می‌کند.'
                : 'In I = bh³/12, height is cubed, so doubling h increases I by 2³ = 8×.'}
            </span>
          </div>
        )}
      </div>
    );
  }

  return null;
};

// ============================================================================
// 3. SHEAR STRESS & TORSION (f1_torsion / ch06)
// ============================================================================

export const ShearTorsionStageWidget: React.FC<{
  preset: ShearTorsionStagePreset;
  isFa: boolean;
  onUserInteract: () => void;
}> = ({ preset, isFa, onUserInteract }) => {
  const [spacingMm, setSpacingMm] = useState(preset.spacingMm);
  const [shearVKN, setShearVKN] = useState(preset.shearVKN);
  const [beamBMm, setBeamBMm] = useState(preset.beamBMm);
  const [beamHMm, setBeamHMm] = useState(preset.beamHMm);
  const [torqueKNm, setTorqueKNm] = useState(preset.torqueKNm);
  const [shaftDoMm, setShaftDoMm] = useState(preset.shaftDoMm);
  const [shaftDiMm, setShaftDiMm] = useState(preset.shaftDiMm);
  const [shaftLM, setShaftLM] = useState(preset.shaftLM);
  const [modulusGGPa, setModulusGGPa] = useState(preset.modulusGGPa);
  const [shaftType, setShaftType] = useState<ShaftSectionType>(preset.shaftType);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);

  const st = useMemo(
    () =>
      computeShearTorsionState({
        spacingMm,
        shearVKN,
        beamBMm,
        beamHMm,
        torqueKNm,
        shaftDoMm,
        shaftDiMm,
        shaftLM,
        modulusGGPa,
        shaftType,
      }),
    [spacingMm, shearVKN, beamBMm, beamHMm, torqueKNm, shaftDoMm, shaftDiMm, shaftLM, modulusGGPa, shaftType]
  );

  // Stage 4: Shear Flow Nail Spacing (s4Spacing)
  if (preset.highlightMode === 'shear_flow') {
    const nailCount = Math.max(3, Math.min(12, Math.floor(1000 / st.spacingMm) + 1));
    return (
      <div
        data-testid="sim-f1_torsion-shearflow"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3"
      >
        <UserSliderControl
          id="s4Spacing"
          label={isFa ? 'آزمایش سریع: فاصله میخ‌ها ( s ) برای q = 20 kN/m' : 'Fastener spacing (s) for q = 20 kN/m'}
          value={spacingMm}
          valueDisplay={`${spacingMm} mm`}
          min={50}
          max={400}
          step={10}
          onChange={(v) => {
            onUserInteract();
            setSpacingMm(v);
          }}
        />
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#111D22] p-2">
          <svg viewBox="0 0 340 80" className="w-full h-auto max-h-24" role="img" aria-label="Composite beam nails">
            <rect x="20" y="16" width="300" height="20" rx="2" fill="#0066D6" fillOpacity="0.2" stroke="#0066D6" strokeWidth="1.5" />
            <rect x="20" y="36" width="300" height="24" rx="2" fill="#0EA5E9" fillOpacity="0.2" stroke="#0284C7" strokeWidth="1.5" />
            {Array.from({ length: nailCount }).map((_, i) => {
              const x = 35 + (i / Math.max(1, nailCount - 1)) * 270;
              return <line key={i} x1={x} y1="12" x2={x} y2="48" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />;
            })}
          </svg>
        </div>
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'شار برشی q' : 'Shear flow q'}</div>
            <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-[#173B59] dark:text-white">20.0 kN/m</bdi>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'نیروی هر میخ F = q·s' : 'Nail force F = q·s'}</div>
            <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-[#0066D6] dark:text-sky-400">
              {st.nailForceKN.toFixed(2)} kN
            </bdi>
          </div>
        </div>
      </div>
    );
  }

  // Stage 6 & 7: Dual Live Simulator (Rectangular Beam Shear + Circular Shaft Torsion)
  if (preset.highlightMode === 'dual_sim' || preset.highlightMode === 'worked_examples') {
    const outerR = Math.max(18, Math.min(52, st.shaftDoMm * 0.42));
    const innerR = shaftType === 'hollow' ? Math.max(5, (st.effectiveDiMm / st.shaftDoMm) * outerR) : 0;

    return (
      <div
        data-testid="sim-f1_torsion-dual"
        className="space-y-3 min-w-0 max-w-full box-border"
      >
        {/* Part A: Rectangular Beam Shear */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 space-y-3">
          <div className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white">
            {isFa ? 'الف) شبیه‌ساز برش تیر مستطیلی (سهمی τ = VQ/It)' : 'A) Rectangular Beam Shear (Parabolic τ = VQ/It)'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <UserSliderControl
              id="bV"
              label={isFa ? 'نیروی برشی ( V )' : 'Shear force (V)'}
              value={shearVKN}
              valueDisplay={`${shearVKN} kN`}
              min={5}
              max={120}
              step={1}
              onChange={(v) => {
                onUserInteract();
                setShearVKN(v);
              }}
            />
            <UserSliderControl
              id="bB"
              label={isFa ? 'عرض مقطع ( b )' : 'Width (b)'}
              value={beamBMm}
              valueDisplay={`${beamBMm} mm`}
              min={50}
              max={300}
              step={5}
              onChange={(v) => {
                onUserInteract();
                setBeamBMm(v);
              }}
            />
            <UserSliderControl
              id="bH"
              label={isFa ? 'ارتفاع مقطع ( h )' : 'Height (h)'}
              value={beamHMm}
              valueDisplay={`${beamHMm} mm`}
              min={100}
              max={500}
              step={10}
              onChange={(v) => {
                onUserInteract();
                setBeamHMm(v);
              }}
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 items-center">
            <svg viewBox="0 0 180 100" className="w-full h-24 col-span-2 sm:col-span-1 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 p-1" role="img" aria-label="Parabolic beam shear profile">
              <rect x="20" y="14" width="44" height="72" fill="#0066D6" fillOpacity="0.16" stroke="#0066D6" strokeWidth="1.8" />
              <line x1="12" y1="50" x2="170" y2="50" stroke="#94A3B8" strokeDasharray="3 3" />
              <path d="M 88 14 Q 162 50 88 86 Z" fill="#0EA5E9" fillOpacity="0.28" stroke="#0066D6" strokeWidth="2" />
              <text x="96" y="47" fontSize="9.5" fontWeight="700" fill="#0066D6">τ_max</text>
            </svg>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2.5 text-center">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'تنش میانگین τ_avg' : 'Average τ_avg'}</div>
              <bdi dir="ltr" className="text-sm font-mono font-bold text-[#173B59] dark:text-white">
                {st.tauAvgMPa.toFixed(2)} MPa
              </bdi>
            </div>
            <div className="rounded-lg border border-sky-300 dark:border-sky-700 bg-sky-50/70 dark:bg-sky-950/30 p-2.5 text-center">
              <div className="text-[11px] text-slate-600 dark:text-slate-300">{isFa ? 'تنش بیشینه τ_max = 1.5 τ_avg' : 'Peak τ_max = 1.5 τ_avg'}</div>
              <bdi dir="ltr" className="text-sm font-mono font-bold text-[#0066D6] dark:text-sky-400">
                {st.tauMaxMPa.toFixed(2)} MPa
              </bdi>
            </div>
          </div>
        </div>

        {/* Part B: Circular Shaft Torsion */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white">
              {isFa ? 'ب) شبیه‌ساز پیچش شفت دایره‌ای (τ = Tr/J و φ = TL/GJ)' : 'B) Circular Shaft Torsion (τ = Tr/J & φ = TL/GJ)'}
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-0.5">
              {(['solid', 'hollow'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={shaftType === t}
                  onClick={() => {
                    onUserInteract();
                    setShaftType(t);
                  }}
                  className={`min-h-[40px] px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    shaftType === t
                      ? 'bg-[#0066D6] text-white'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {t === 'solid' ? (isFa ? 'توپر' : 'Solid') : isFa ? 'توخالی' : 'Hollow'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <UserSliderControl
              id="sT"
              label={isFa ? 'گشتاور پیچشی ( T )' : 'Torque (T)'}
              value={torqueKNm}
              valueDisplay={`${torqueKNm.toFixed(1)} kN·m`}
              min={0.2}
              max={6}
              step={0.1}
              onChange={(v) => {
                onUserInteract();
                setTorqueKNm(v);
              }}
            />
            <UserSliderControl
              id="sDo"
              label={isFa ? 'قطر بیرونی ( dₒ )' : 'Outer diameter (dₒ)'}
              value={shaftDoMm}
              valueDisplay={`${shaftDoMm} mm`}
              min={20}
              max={120}
              step={2}
              onChange={(v) => {
                onUserInteract();
                setShaftDoMm(v);
              }}
            />
            <UserSliderControl
              id="sDi"
              label={isFa ? 'قطر داخلی ( dᵢ ) — فقط توخالی' : 'Inner diameter (dᵢ) — hollow only'}
              value={shaftDiMm}
              valueDisplay={shaftType === 'hollow' ? `${st.effectiveDiMm} mm` : isFa ? 'توپر (0)' : 'Solid (0)'}
              min={10}
              max={90}
              step={2}
              disabled={shaftType !== 'hollow'}
              onChange={(v) => {
                onUserInteract();
                setShaftDiMm(v);
              }}
            />
            <UserSliderControl
              id="sL"
              label={isFa ? 'طول شفت ( L )' : 'Shaft length (L)'}
              value={shaftLM}
              valueDisplay={`${shaftLM.toFixed(1)} m`}
              min={0.4}
              max={3}
              step={0.1}
              onChange={(v) => {
                onUserInteract();
                setShaftLM(v);
              }}
            />
            <UserSliderControl
              id="sG"
              label={isFa ? 'مدول برشی جنس ( G )' : 'Shear modulus (G)'}
              value={modulusGGPa}
              valueDisplay={`${modulusGGPa} GPa`}
              min={20}
              max={100}
              step={1}
              onChange={(v) => {
                onUserInteract();
                setModulusGGPa(v);
              }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-center text-center">
            <svg viewBox="0 0 130 120" className="w-full h-24 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 p-1" role="img" aria-label="Circular shaft cross-section">
              <circle cx="65" cy="60" r={outerR} fill="#0066D6" fillOpacity="0.24" stroke="#0066D6" strokeWidth="2.2" />
              {innerR > 0 && (
                <circle cx="65" cy="60" r={innerR} fill="#FFFFFF" className="dark:fill-[#111D22]" stroke="#0284C7" strokeWidth="1.6" />
              )}
              <circle cx="65" cy="60" r="2.5" fill="#DC2626" />
            </svg>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'ممان قطبی J' : 'Polar J'}</div>
              <bdi dir="ltr" className="text-xs font-mono font-bold text-[#173B59] dark:text-white">
                {(st.polarJM4 * 1e7).toFixed(3)}×10⁻⁷ m⁴
              </bdi>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'بیشینه تنش τ_max' : 'Peak τ_max'}</div>
              <bdi dir="ltr" className="text-xs sm:text-sm font-mono font-bold text-[#0066D6] dark:text-sky-400">
                {st.torsionTauMaxMPa.toFixed(2)} MPa
              </bdi>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] p-2">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{isFa ? 'زاویه پیچش φ' : 'Twist φ'}</div>
              <bdi dir="ltr" className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                {st.twistRad.toFixed(4)} rad ({st.twistDeg.toFixed(2)}°)
              </bdi>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Stage 9: Quiz
  if (preset.highlightMode === 'quiz') {
    const options = [
      { fa: 'نصف می‌شود (1/2)', en: 'Halves (1/2)', correct: false },
      { fa: 'یک‌چهارم می‌شود (1/4)', en: 'One-fourth (1/4)', correct: false },
      { fa: 'یک‌هشتم می‌شود (1/8)', en: 'One-eighth (1/8)', correct: true },
      { fa: 'یک‌شانزدهم می‌شود (1/16)', en: 'One-sixteenth (1/16)', correct: false },
    ];
    return (
      <div
        data-testid="sim-f1_torsion-quiz"
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3"
      >
        <div className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white">
          {isFa
            ? 'چالش پایانی: اگر قطر شفت توپر دو برابر شود و گشتاور ثابت بماند، بیشترین تنش برشی چند برابر می‌شود؟'
            : 'Final Challenge: If solid shaft diameter doubles at constant torque T, how does τ_max change?'}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {options.map((opt, idx) => {
            const selected = quizChoice === idx;
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  onUserInteract();
                  setQuizChoice(idx);
                }}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  selected
                    ? opt.correct
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white dark:bg-[#111D22] text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isFa ? opt.fa : opt.en}
              </button>
            );
          })}
        </div>
        {quizChoice !== null && (
          <div
            className={`rounded-xl border p-3 text-xs leading-relaxed flex items-start gap-2 ${
              options[quizChoice].correct
                ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                : 'border-rose-300 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
            }`}
          >
            {options[quizChoice].correct ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>
              {isFa
                ? 'درست است! چون τ_max = 16T/(πd³)، دو برابر شدن قطر باعث می‌شود تنش بیشینه به ۱/۸ کاهش یابد (در حالی که زاویه پیچش φ به ۱/۱۶ می‌رسد).'
                : 'Correct! Since τ_max = 16T/(πd³), doubling d cuts τ_max to 1/8 (while twist angle φ drops to 1/16).'}
            </span>
          </div>
        )}
      </div>
    );
  }

  return null;
};
