import React, { useMemo, useState } from 'react';
import {
  DEFAULT_OFFSHORE_INPUT,
  OFFSHORE_PRESETS,
  buildDepthProfile,
  buildPhaseSweep,
  evaluateOffshoreWaveMorison,
  evaluatePhaseState,
  type OffshoreMorisonInput,
} from '../../lib/special_structures/offshore_wave_morison';

interface OffshoreWaveMorisonLabProps {
  lang: 'fa' | 'en' | 'bi';
  onOpenOffshoreCalculator?: () => void;
}

export const OffshoreWaveMorisonLab: React.FC<OffshoreWaveMorisonLabProps> = ({
  lang,
  onOpenOffshoreCalculator,
}) => {
  const isFa = lang === 'fa';
  const isBi = lang === 'bi';
  const t = (fa: string, en: string) => (isFa ? fa : isBi ? `${fa} / ${en}` : en);

  const [activeTab, setActiveTab] = useState<'phase' | 'sensitivity'>('phase');
  const [input, setInput] = useState<OffshoreMorisonInput>({ ...DEFAULT_OFFSHORE_INPUT });
  const [phaseDeg, setPhaseDeg] = useState<number>(90);
  const [guess, setGuess] = useState<'naive' | 'phased' | null>(null);

  const analysis = useMemo(() => evaluateOffshoreWaveMorison(input), [input]);
  const instant = useMemo(() => evaluatePhaseState(analysis, phaseDeg), [analysis, phaseDeg]);
  const sweep = useMemo(() => buildPhaseSweep(analysis, 5), [analysis]);
  const depthProfile = useMemo(() => buildDepthProfile(analysis, phaseDeg, 7), [analysis, phaseDeg]);

  const presetRows = useMemo(
    () => OFFSHORE_PRESETS.map((p) => ({ preset: p, result: evaluateOffshoreWaveMorison(p.input) })),
    []
  );

  // SVG 1: Monopile + Wave Surface + Depth Force Profile (360 x 240)
  const w1 = 360;
  const h1 = 240;
  const swlY = 66;
  const seabedY = 204;
  const pileX = 165;
  const depthPx = seabedY - swlY;
  const maxEtaPx = 22;
  const etaScale = maxEtaPx / Math.max(2.5, input.H_m / 2);

  const wavePath = useMemo(() => {
    const pts: string[] = [];
    for (let x = 24; x <= w1 - 20; x += 6) {
      const dxNorm = (x - pileX) / 145; // ±1 wavelength span
      const theta = (phaseDeg * Math.PI) / 180 + dxNorm * 2 * Math.PI;
      const eta = (input.H_m / 2) * Math.cos(theta);
      const y = swlY - eta * etaScale;
      pts.push(`${x === 24 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [phaseDeg, input.H_m, etaScale]);

  const maxSurfIntensity = Math.max(1, analysis.fD_surf_kNm, analysis.fI_surf_kNm);
  const forceScalePx = 78 / maxSurfIntensity;

  // SVG 2: Phase Waveform F_D(θ), F_I(θ), F_tot(θ) over 0..360 deg (380 x 240)
  const w2 = 380;
  const h2 = 240;
  const plotL = 46;
  const plotR = 358;
  const plotT = 30;
  const plotB = 196;
  const plotMidY = (plotT + plotB) / 2;
  const maxPlotForce = Math.max(10, analysis.naivePeakSum_kN * 1.12);
  const xOfDeg = (deg: number) => plotL + (deg / 360) * (plotR - plotL);
  const yOfForce = (f: number) => plotMidY - (f / maxPlotForce) * ((plotB - plotT) / 2);

  const polyOf = (getter: (p: (typeof sweep)[number]) => number) =>
    sweep.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xOfDeg(p.phaseDeg).toFixed(1)} ${yOfForce(getter(p)).toFixed(1)}`).join(' ');

  const depthRegimeLabel =
    analysis.depthRegime === 'deep'
      ? t('آب عمیق', 'Deep Water')
      : analysis.depthRegime === 'shallow'
        ? t('آب کم‌عمق', 'Shallow Water')
        : t('عمق میانی', 'Intermediate Depth');

  const kcRegimeLabel =
    analysis.forceRegime === 'inertia_dominated'
      ? t('لختی‌محور', 'Inertia-Dominated')
      : analysis.forceRegime === 'mixed_drag_inertia'
        ? t('ترکیبی لختی–پسار', 'Mixed Inertia + Drag')
        : t('پسارمحور', 'Drag-Dominated');

  return (
    <section
      data-testid="offshore-wave-morison-lab"
      className="my-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 text-slate-900 dark:text-slate-100"
    >
      {/* Header & Segmented Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="min-w-0">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('آزمایشگاه تعاملی دریایی · موج خطی اری و موریسون · CE-996', 'Interactive Offshore Studio · Airy Wave & Morison · CE-996')}
          </p>
          <h4 className="text-base sm:text-lg font-bold mt-0.5 text-slate-900 dark:text-slate-50">
            {t('اختلاف فاز ۹۰ درجه پسار–لختی و مرزهای اعتبار موریسون', '90° Drag–Inertia Phase Shift & Morison Validity Bounds')}
          </h4>
        </div>

        <div
          role="tablist"
          aria-label={t('تب‌های آزمایشگاه دریایی', 'Offshore lab views')}
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 self-start sm:self-auto shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'phase'}
            onClick={() => setActiveTab('phase')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'phase'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t('فاز موج و موریسون', 'Phase & Morison')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'sensitivity'}
            onClick={() => setActiveTab('sensitivity')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'sensitivity'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t('مقایسه رژیم‌ها و ابزار ۲۸', 'Regimes & Tool #28')}
          </button>
        </div>
      </div>

      {activeTab === 'phase' ? (
        <div className="pt-4 space-y-4">
          {/* Guess-First Conceptual Check */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                <strong className="font-semibold text-slate-900 dark:text-white">
                  {t('پیش‌بینی پیش از آزمایش: ', 'Predict first: ')}
                </strong>
                {t(
                  'در شمع تک‌پایه مبنا (H=4.5 m, D=1.4 m) بیشینهٔ نیروی پسار 27.8 kN و بیشینهٔ نیروی لختی 56.0 kN است. بیشینهٔ نیروی کل موج روی شمع چقدر است؟',
                  'For the baseline monopile (H=4.5 m, D=1.4 m), peak drag is 27.8 kN and peak inertia is 56.0 kN. What is the true peak total wave force?'
                )}
              </p>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setGuess('naive')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                    guess === 'naive'
                      ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {t('جمع ساده: 83.9 kN', 'Direct sum: 83.9 kN')}
                </button>
                <button
                  type="button"
                  onClick={() => setGuess('phased')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                    guess === 'phased'
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {t('قلهٔ هم‌فاز: 56.0 kN', 'Phased peak: 56.0 kN')}
                </button>
              </div>
            </div>
            {guess && (
              <p className="mt-2.5 pt-2.5 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {guess === 'phased'
                  ? t(
                      'درست است: بیشینهٔ سرعت (پَسار) زیر تاج موج در θ=0° رخ می‌دهد، در حالی که بیشینهٔ شتاب (لختی) در گذر صفر در θ=90° است. چون 56.0 kN ≥ 2×27.8 kN است، بیشینهٔ کل دقیقاً در θ=90° برابر 56.0 kN می‌شود و جمع ساده (~83.9 kN) نزدیک +49.6% برآورد اضافی دارد.',
                      'Correct: peak velocity (drag) hits under the crest at θ=0°, while peak acceleration (inertia) hits at zero-crossing θ=90°. Because 56.0 kN ≥ 2×27.8 kN, the true maximum sits at θ=90° (56.0 kN); naive addition (~83.9 kN) overestimates by +49.6%.'
                    )
                  : t(
                      'تلهٔ رایج: سرعت افقی و شتاب افقی ۹۰ درجه اختلاف فاز دارند و هرگز همزمان بیشینه نمی‌شوند. وقتی پسار در تاج موج بیشینه است لختی صفر است؛ بنابراین بیشینهٔ واقعی 56.0 kN است و جمع ساده (~83.9 kN) خطای +49.6% ایجاد می‌کند. اکنون اسلایدر فاز θ را حرکت دهید.',
                      'Classic pitfall: horizontal velocity and acceleration are 90° out of phase and never peak simultaneously. At the crest inertia is zero, so the real peak is 56.0 kN — naive addition (~83.9 kN) overestimates by +49.6%. Drag the phase slider θ below to see it live.'
                    )}
              </p>
            )}
          </div>

          {/* Preset Scenarios */}
          <div className="flex flex-wrap items-center gap-2">
            {OFFSHORE_PRESETS.map((p) => {
              const isSelected =
                Math.abs(input.H_m - p.input.H_m) < 0.05 &&
                Math.abs(input.T_s - p.input.T_s) < 0.05 &&
                Math.abs(input.d_m - p.input.d_m) < 0.1 &&
                Math.abs(input.D_m - p.input.D_m) < 0.1;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setInput({ ...p.input });
                    const next = evaluateOffshoreWaveMorison(p.input);
                    setPhaseDeg(Math.round(next.peakPhaseDeg));
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    isSelected
                      ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600 dark:border-sky-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {t(p.labelFa, p.labelEn)}
                </button>
              );
            })}
          </div>

          {/* Dual Interactive SVG Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Left SVG: Wave & Depth Force Vectors on Monopile */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-3">
              <div className="flex items-center justify-between gap-2 mb-2 text-xs text-slate-600 dark:text-slate-300">
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  {t('مقطع عمقی شمع و موج در فاز θ', 'Monopile Depth Profile at Phase θ')}
                </span>
                <span dir="ltr" className="font-mono tabular-nums whitespace-nowrap">
                  θ = {phaseDeg}° · η = {instant.eta_m >= 0 ? '+' : ''}
                  {instant.eta_m.toFixed(2)} m
                </span>
              </div>
              <div dir="ltr" className="w-full overflow-hidden">
                <svg
                  viewBox={`0 0 ${w1} ${h1}`}
                  className="w-full h-auto block"
                  role="img"
                  aria-label="Monopile submerged wave and Morison depth force profile"
                >
                  {/* Water fill */}
                  <rect x="20" y={swlY} width={w1 - 40} height={depthPx} fill="#0284c7" fillOpacity="0.10" />
                  {/* Seabed */}
                  <rect x="20" y={seabedY} width={w1 - 40} height="22" fill="#94a3b8" fillOpacity="0.28" />
                  <line x1="20" y1={seabedY} x2={w1 - 20} y2={seabedY} stroke="#64748b" strokeWidth="2" />
                  {/* SWL dashed line */}
                  <line x1="20" y1={swlY} x2={w1 - 20} y2={swlY} stroke="#0ea5e9" strokeWidth="1" strokeDasharray="4 4" />
                  <text x="24" y={swlY - 5} fontSize="10" fill="#0284c7" fontFamily="monospace">
                    SWL (z=0)
                  </text>
                  <text x="24" y={seabedY + 14} fontSize="10" fill="#64748b" fontFamily="monospace">
                    Seabed (z=-{input.d_m.toFixed(0)}m)
                  </text>

                  {/* Wave free surface */}
                  <path d={wavePath} fill="none" stroke="#0284c7" strokeWidth="2.4" />

                  {/* Orbital ellipses on left side of pile */}
                  {[0.14, 0.45, 0.78].map((frac, idx) => {
                    const cy = swlY + frac * depthPx;
                    const rx = 18 * (1 - 0.5 * frac);
                    const ry = Math.max(4, 15 * (1 - 0.72 * frac));
                    const rad = (phaseDeg * Math.PI) / 180;
                    const px = 78 + rx * Math.cos(rad);
                    const py = cy - ry * Math.sin(rad);
                    return (
                      <g key={idx}>
                        <ellipse cx="78" cy={cy} rx={rx} ry={ry} fill="none" stroke="#64748b" strokeWidth="1" strokeDasharray="2 2" opacity="0.65" />
                        <circle cx={px} cy={py} r="3" fill="#0284c7" />
                      </g>
                    );
                  })}

                  {/* Monopile cylinder */}
                  <rect
                    x={pileX - 11}
                    y="22"
                    width="22"
                    height={seabedY - 22 + 12}
                    rx="2"
                    fill="#334155"
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                  <text x={pileX} y="16" textAnchor="middle" fontSize="10" className="fill-slate-600 dark:fill-slate-300" fontFamily="monospace">
                    D={input.D_m.toFixed(1)}m
                  </text>

                  {/* Depth force arrows: Drag (amber) & Inertia (sky) */}
                  {depthProfile.map((pt, i) => {
                    const y = swlY + (pt.depthBelowSwl_m / input.d_m) * depthPx;
                    const dxD = Math.max(-78, Math.min(78, pt.fD_kNm * forceScalePx));
                    const dxI = Math.max(-78, Math.min(78, pt.fI_kNm * forceScalePx));
                    return (
                      <g key={i}>
                        {Math.abs(dxD) > 2 && (
                          <line
                            x1={pileX + (dxD > 0 ? 12 : -12)}
                            y1={y - 2}
                            x2={pileX + (dxD > 0 ? 12 : -12) + dxD}
                            y2={y - 2}
                            stroke="#d97706"
                            strokeWidth="2.2"
                          />
                        )}
                        {Math.abs(dxI) > 2 && (
                          <line
                            x1={pileX + (dxI > 0 ? 12 : -12)}
                            y1={y + 2}
                            x2={pileX + (dxI > 0 ? 12 : -12) + dxI}
                            y2={y + 2}
                            stroke="#0284c7"
                            strokeWidth="2.2"
                          />
                        )}
                      </g>
                    );
                  })}

                  {/* Legend at top-right */}
                  <g fontSize="10" fontFamily="monospace">
                    <line x1="242" y1="18" x2="258" y2="18" stroke="#d97706" strokeWidth="2.5" />
                    <text x="263" y="21" fill="#b45309">
                      f_D (drag)
                    </text>
                    <line x1="242" y1="32" x2="258" y2="32" stroke="#0284c7" strokeWidth="2.5" />
                    <text x="263" y="35" fill="#0369a1">
                      f_I (inertia)
                    </text>
                  </g>
                </svg>
              </div>
            </div>

            {/* Right SVG: Phase Waveform F_D(θ), F_I(θ), F_tot(θ) */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-3">
              <div className="flex items-center justify-between gap-2 mb-2 text-xs text-slate-600 dark:text-slate-300">
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  {t('چیدمان فازی نیروهای کل در یک دوره موج', 'Depth-Integrated Morison Force Cycle (0°–360°)')}
                </span>
                <span dir="ltr" className="font-mono tabular-nums whitespace-nowrap">
                  F_tot(θ) = {instant.F_total_kN.toFixed(1)} kN
                </span>
              </div>
              <div dir="ltr" className="w-full overflow-hidden">
                <svg
                  viewBox={`0 0 ${w2} ${h2}`}
                  className="w-full h-auto block"
                  role="img"
                  aria-label="Morison drag, inertia, and total force over one 360-degree wave cycle"
                >
                  {/* Axes */}
                  <line x1={plotL} y1={plotMidY} x2={plotR} y2={plotMidY} stroke="#94a3b8" strokeWidth="1" />
                  <line x1={plotL} y1={plotT} x2={plotL} y2={plotB} stroke="#94a3b8" strokeWidth="1" />

                  {/* Degree ticks */}
                  {[0, 90, 180, 270, 360].map((deg) => (
                    <g key={deg}>
                      <line
                        x1={xOfDeg(deg)}
                        y1={plotT}
                        x2={xOfDeg(deg)}
                        y2={plotB}
                        stroke="#cbd5e1"
                        strokeOpacity="0.45"
                        strokeDasharray="2 3"
                      />
                      <text x={xOfDeg(deg)} y={plotB + 14} textAnchor="middle" fontSize="10" fill="#64748b" fontFamily="monospace">
                        {deg}°
                      </text>
                    </g>
                  ))}

                  {/* Naive sum erroneous ceiling line */}
                  <line
                    x1={plotL}
                    y1={yOfForce(analysis.naivePeakSum_kN)}
                    x2={plotR}
                    y2={yOfForce(analysis.naivePeakSum_kN)}
                    stroke="#dc2626"
                    strokeWidth="1.2"
                    strokeDasharray="5 4"
                  />
                  <text
                    x={plotR - 2}
                    y={yOfForce(analysis.naivePeakSum_kN) - 5}
                    textAnchor="end"
                    fontSize="9.5"
                    fill="#dc2626"
                    fontFamily="monospace"
                  >
                    Wrong Sum F_D+F_I = {analysis.naivePeakSum_kN.toFixed(1)} kN
                  </text>

                  {/* Curves */}
                  <path d={polyOf((p) => p.F_D_kN)} fill="none" stroke="#d97706" strokeWidth="1.8" strokeDasharray="4 3" />
                  <path d={polyOf((p) => p.F_I_kN)} fill="none" stroke="#0284c7" strokeWidth="1.8" strokeDasharray="4 3" />
                  <path d={polyOf((p) => p.F_total_kN)} fill="none" stroke="#059669" strokeWidth="2.6" />

                  {/* True peak dot */}
                  <circle
                    cx={xOfDeg(analysis.peakPhaseDeg)}
                    cy={yOfForce(analysis.F_total_max_kN)}
                    r="4.5"
                    fill="#059669"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={Math.min(plotR - 110, xOfDeg(analysis.peakPhaseDeg) + 8)}
                    y={Math.max(plotT + 14, yOfForce(analysis.F_total_max_kN) - 9)}
                    fontSize="9.5"
                    fontWeight="600"
                    fill="#059669"
                    fontFamily="monospace"
                  >
                    Peak {analysis.F_total_max_kN.toFixed(1)}kN @{analysis.peakPhaseDeg.toFixed(0)}°
                  </text>

                  {/* Current phase vertical cursor */}
                  <line
                    x1={xOfDeg(phaseDeg)}
                    y1={plotT}
                    x2={xOfDeg(phaseDeg)}
                    y2={plotB}
                    className="stroke-slate-600 dark:stroke-slate-300"
                    strokeWidth="1.4"
                  />
                  <circle cx={xOfDeg(phaseDeg)} cy={yOfForce(instant.F_total_kN)} r="4" className="fill-slate-900 dark:fill-white" />

                  {/* Legend at bottom */}
                  <g fontSize="9.5" fontFamily="monospace">
                    <text x={plotL} y={h2 - 6} fill="#b45309">
                      -- F_D(θ)
                    </text>
                    <text x={plotL + 75} y={h2 - 6} fill="#0369a1">
                      -- F_I(θ)
                    </text>
                    <text x={plotL + 150} y={h2 - 6} fill="#059669" fontWeight="600">
                      — F_tot(θ)
                    </text>
                  </g>
                </svg>
              </div>
            </div>
          </div>

          {/* Sliders & Quick Phase Jumps */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="offshore-phase-slider" className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                {t('زاویه فاز موج θ (تاج = ۰° · گذر صفر = ۹۰°)', 'Wave Phase Angle θ (Crest = 0° · Zero-Cross = 90°)')}:{' '}
                <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">{phaseDeg}°</span>
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPhaseDeg(0)}
                  className="px-2.5 py-1 text-xs rounded-md border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {t('۰° تاج (بیشینه پسار)', '0° Crest (Max Drag)')}
                </button>
                <button
                  type="button"
                  onClick={() => setPhaseDeg(Math.round(analysis.peakPhaseDeg))}
                  className="px-2.5 py-1 text-xs rounded-md border border-emerald-600/50 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-950/70 transition-colors"
                >
                  {t(`θ* قله کل (${analysis.peakPhaseDeg.toFixed(0)}°)`, `θ* Peak (${analysis.peakPhaseDeg.toFixed(0)}°)`)}
                </button>
                <button
                  type="button"
                  onClick={() => setPhaseDeg(90)}
                  className="px-2.5 py-1 text-xs rounded-md border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {t('۹۰° گذر صفر (بیشینه لختی)', '90° Zero-Cross (Max Inertia)')}
                </button>
              </div>
            </div>
            <input
              id="offshore-phase-slider"
              type="range"
              min={0}
              max={360}
              step={5}
              value={phaseDeg}
              onChange={(e) => setPhaseDeg(Number(e.target.value))}
              className="w-full accent-sky-600"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="offshore-h-slider" className="text-slate-600 dark:text-slate-300">
                    {t('ارتفاع موج H', 'Wave Height H')}
                  </label>
                  <span dir="ltr" className="font-mono tabular-nums font-semibold">{input.H_m.toFixed(1)} m</span>
                </div>
                <input
                  id="offshore-h-slider"
                  type="range"
                  min={1.5}
                  max={10.0}
                  step={0.5}
                  value={input.H_m}
                  onChange={(e) => setInput((prev) => ({ ...prev, H_m: Number(e.target.value) }))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="offshore-t-slider" className="text-slate-600 dark:text-slate-300">
                    {t('دوره تناوب T', 'Period T')}
                  </label>
                  <span dir="ltr" className="font-mono tabular-nums font-semibold">{input.T_s.toFixed(1)} s</span>
                </div>
                <input
                  id="offshore-t-slider"
                  type="range"
                  min={5.0}
                  max={14.0}
                  step={0.5}
                  value={input.T_s}
                  onChange={(e) => setInput((prev) => ({ ...prev, T_s: Number(e.target.value) }))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="offshore-d-slider" className="text-slate-600 dark:text-slate-300">
                    {t('عمق آب d', 'Water Depth d')}
                  </label>
                  <span dir="ltr" className="font-mono tabular-nums font-semibold">{input.d_m.toFixed(1)} m</span>
                </div>
                <input
                  id="offshore-d-slider"
                  type="range"
                  min={6.0}
                  max={30.0}
                  step={1.0}
                  value={input.d_m}
                  onChange={(e) => setInput((prev) => ({ ...prev, d_m: Number(e.target.value) }))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="offshore-diam-slider" className="text-slate-600 dark:text-slate-300">
                    {t('قطر شمع D', 'Pile Diameter D')}
                  </label>
                  <span dir="ltr" className="font-mono tabular-nums font-semibold">{input.D_m.toFixed(1)} m</span>
                </div>
                <input
                  id="offshore-diam-slider"
                  type="range"
                  min={0.6}
                  max={18.0}
                  step={0.2}
                  value={input.D_m}
                  onChange={(e) => setInput((prev) => ({ ...prev, D_m: Number(e.target.value) }))}
                  className="w-full accent-sky-600"
                />
              </div>
            </div>
          </div>

          {/* 3 Tabular KPI & Validity Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('قلهٔ هم‌فاز واقعی (F_total,max)', 'True Phased Peak Force')}
              </p>
              <p dir="ltr" className="text-xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1 text-start">
                {analysis.F_total_max_kN.toFixed(1)} kN
              </p>
              <p dir="ltr" className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-mono tabular-nums text-start">
                θ* = {analysis.peakPhaseDeg.toFixed(1)}° · F_D = {analysis.F_D_max_kN.toFixed(1)} · F_I = {analysis.F_I_max_kN.toFixed(1)} kN
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('جمع ساده اشتباه (F_D,max + F_I,max)', 'Wrong Direct Peak Sum')}
              </p>
              <p dir="ltr" className="text-xl font-bold font-mono tabular-nums text-rose-700 dark:text-rose-400 mt-1 text-start">
                {analysis.naivePeakSum_kN.toFixed(1)} kN
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {t(
                  `خطای بیش‌برآورد ناشی از نادیده‌گرفتن اختلاف فاز ۹۰ درجه: +${analysis.naiveOverestimatePct.toFixed(1)}%`,
                  `Overestimation from ignoring 90° phase shift: +${analysis.naiveOverestimatePct.toFixed(1)}%`
                )}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('مرزهای اعتبار مدل (اری و موریسون)', 'Model Validity Boundaries')}
              </p>
              <div className="mt-1.5 space-y-1 text-xs">
                <p className={analysis.isSlenderMorison ? 'text-emerald-700 dark:text-emerald-400 font-medium' : 'text-rose-700 dark:text-rose-400 font-semibold'}>
                  {analysis.isSlenderMorison
                    ? t(`معتبر (موریسون لاغر): D/L = ${analysis.DOverL.toFixed(3)} < 0.20`, `VALID (Slender Morison): D/L = ${analysis.DOverL.toFixed(3)} < 0.20`)
                    : t(`خارج از دامنه (پراش موج): D/L = ${analysis.DOverL.toFixed(3)} ≥ 0.20`, `OUT OF SCOPE (Diffraction): D/L = ${analysis.DOverL.toFixed(3)} ≥ 0.20`)}
                </p>
                <p className={analysis.isNonBreaking ? 'text-emerald-700 dark:text-emerald-400 font-medium' : 'text-rose-700 dark:text-rose-400 font-semibold'}>
                  {analysis.isNonBreaking
                    ? t(`غیرشکسته (اری): H = ${input.H_m.toFixed(1)} < 0.78d (${analysis.HBreak_m.toFixed(1)} m)`, `NON-BREAKING (Airy): H = ${input.H_m.toFixed(1)} < 0.78d (${analysis.HBreak_m.toFixed(1)} m)`)
                    : t(`شکست موج عمق کم: H ≥ 0.78d (${analysis.HBreak_m.toFixed(1)} m)`, `BREAKING LIMIT EXCEEDED: H ≥ 0.78d (${analysis.HBreak_m.toFixed(1)} m)`)}
                </p>
                <p className="text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                  L = {analysis.L_m.toFixed(2)} m ({depthRegimeLabel}) · KC = {analysis.KC.toFixed(1)} ({kcRegimeLabel})
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="pt-4 space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t(
              'مقایسهٔ چهار سناریوی مهندسی نشان می‌دهد چگونه تغییر ارتفاع موج (وابستگی درجه‌دوم پسار به H² در برابر وابستگی خطی لختی به H)، افزایش قطر سازه (ورود به رژیم پراش موج) و کاهش عمق آب (شکست موج) رفتار و مرز اعتبار معادلهٔ موریسون را دگرگون می‌کنند.',
              'Comparing four engineering regimes shows how wave height (quadratic drag H² vs. linear inertia H), large structural diameter (diffraction boundary D/L ≥ 0.20), and shallow depth (breaking H ≥ 0.78d) govern Morison validity and peak phase.'
            )}
          </p>

          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2 px-3 font-semibold text-start">{t('سناریو', 'Scenario')}</th>
                  <th className="py-2 px-2.5 font-semibold text-end">L (m)</th>
                  <th className="py-2 px-2.5 font-semibold text-end">F_D (kN)</th>
                  <th className="py-2 px-2.5 font-semibold text-end">F_I (kN)</th>
                  <th className="py-2 px-2.5 font-semibold text-end">θ*</th>
                  <th className="py-2 px-2.5 font-semibold text-end">F_max (kN)</th>
                  <th className="py-2 px-2.5 font-semibold text-end">D/L</th>
                  <th className="py-2 px-3 font-semibold text-start">{t('وضعیت مدل', 'Model Status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums">
                {presetRows.map(({ preset, result }) => (
                  <tr key={preset.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2 px-3 font-sans font-medium text-slate-900 dark:text-slate-100">
                      {t(preset.labelFa, preset.labelEn)}
                    </td>
                    <td className="py-2 px-2.5 text-end">{result.L_m.toFixed(2)}</td>
                    <td className="py-2 px-2.5 text-end">{result.F_D_max_kN.toFixed(1)}</td>
                    <td className="py-2 px-2.5 text-end">{result.F_I_max_kN.toFixed(1)}</td>
                    <td className="py-2 px-2.5 text-end">{result.peakPhaseDeg.toFixed(1)}°</td>
                    <td className="py-2 px-2.5 text-end font-semibold text-emerald-700 dark:text-emerald-400">
                      {result.F_total_max_kN.toFixed(1)}
                    </td>
                    <td className="py-2 px-2.5 text-end">{result.DOverL.toFixed(3)}</td>
                    <td className="py-2 px-3 font-sans">
                      {!result.isSlenderMorison
                        ? t('پراش موج (خارج از موریسون)', 'Diffraction (Non-Morison)')
                        : !result.isNonBreaking
                          ? t('شکست موج (خارج از اری خطی)', 'Breaking (Non-Airy)')
                          : t('معتبر (اری + موریسون)', 'Valid (Airy + Morison)')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {onOpenOffshoreCalculator && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5">
              <p className="text-xs text-slate-700 dark:text-slate-300">
                {t(
                  'برای محاسبهٔ دقیق پارامتریک با تمام ۷ ورودی (H, T, d, D, C_D, C_M, ρ) و گام‌های فرمولی، ماشین‌حساب رسمی ابزار ۲۸ (حالت موج و موریسون) را باز کنید.',
                  'Open Tool #28 (Special Structures Lab — Offshore Wave & Morison mode) to run full 7-parameter SI calculations with step-by-step formulas.'
                )}
              </p>
              <button
                type="button"
                onClick={onOpenOffshoreCalculator}
                className="px-4 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                {t('باز کردن ابزار ۲۸ (موج و موریسون)', 'Open Tool #28 (Offshore Morison)')}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default OffshoreWaveMorisonLab;
