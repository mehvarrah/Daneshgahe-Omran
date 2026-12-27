import React, { useMemo, useState } from 'react';
import {
  DEFAULT_SHELL_CABLE_INPUT,
  DOME_HOOP_TRANSITION_DEG,
  SHELL_CABLE_PRESETS,
  compareDomeVsCableSameSpan,
  evaluateShellCableSpatial,
  type ShellCableInput,
} from '../../lib/special_structures/shell_cable_spatial';

type LangMode = 'fa' | 'bi' | 'en';
type LabTab = 'mechanics' | 'comparison';
type GuessChoice = 'same' | 'double' | 'quadruple' | null;

export interface ShellCableSpatialLabProps {
  lang?: LangMode;
  onOpenShellCableCalculator?: () => void;
}

export const ShellCableSpatialLab: React.FC<ShellCableSpatialLabProps> = ({
  lang = 'fa',
  onOpenShellCableCalculator,
}) => {
  const isEn = lang === 'en';
  const isBi = lang === 'bi';
  const t = (fa: string, en: string) => (isEn ? en : isBi ? `${fa} · ${en}` : fa);

  const [activeTab, setActiveTab] = useState<LabTab>('mechanics');
  const [input, setInput] = useState<ShellCableInput>({ ...DEFAULT_SHELL_CABLE_INPUT });
  const [activePresetId, setActivePresetId] = useState<string>('baseline');
  const [guess, setGuess] = useState<GuessChoice>(null);
  const [showWindPrestress, setShowWindPrestress] = useState<boolean>(false);
  const [compareSpanM, setCompareSpanM] = useState<number>(60);

  const analysis = useMemo(() => evaluateShellCableSpatial(input), [input]);
  const sameSpan = useMemo(
    () => compareDomeVsCableSameSpan(compareSpanM, 1 / 6, 4.5, 120, 28, 4.0),
    [compareSpanM]
  );

  const applyPreset = (presetId: string) => {
    const found = SHELL_CABLE_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setInput({ ...found.input });
    setActivePresetId(found.id);
  };

  const updateField = <K extends keyof ShellCableInput>(key: K, value: number) => {
    setActivePresetId('custom');
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  // --- Dome SVG geometry (viewBox 0 0 360 225) ---
  const domeSvg = useMemo(() => {
    const cx = 180;
    const baseY = 158;
    const phiRad = (input.phi_edge_deg * Math.PI) / 180;
    const sinPhi = Math.sin(phiRad);
    const cosPhi = Math.cos(phiRad);

    // Fit base width within 220px and rise within 98px
    const maxHalfW = 110;
    const maxRise = 96;
    const rScale = Math.min(
      maxHalfW / Math.max(0.25, sinPhi),
      maxRise / Math.max(0.15, 1 - cosPhi)
    );
    const arcR = Math.min(240, Math.max(62, rScale));
    const centerY = baseY + arcR * cosPhi;
    const halfW = arcR * sinPhi;
    const apexY = centerY - arcR;
    const leftX = cx - halfW;
    const rightX = cx + halfW;

    const ptOnArc = (degFromApex: number, side: -1 | 1) => {
      const rad = (degFromApex * Math.PI) / 180;
      return {
        x: cx + side * arcR * Math.sin(rad),
        y: centerY - arcR * Math.cos(rad),
      };
    };

    const buildArcPath = (degStart: number, degEnd: number, side: -1 | 1, steps = 20) => {
      const pts: string[] = [];
      for (let i = 0; i <= steps; i++) {
        const d = degStart + ((degEnd - degStart) * i) / steps;
        const p = ptOnArc(d, side);
        pts.push(`${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
      }
      return pts.join(' ');
    };

    const compEnd = Math.min(input.phi_edge_deg, DOME_HOOP_TRANSITION_DEG);
    const hasTension = input.phi_edge_deg > DOME_HOOP_TRANSITION_DEG;
    const edgeBandDeg = Math.min(input.phi_edge_deg * 0.35, Math.max(5, (analysis.edgeDecayLength_m / input.R_dome_m) * (180 / Math.PI) * 2.1));

    const compLeft = buildArcPath(0, compEnd, -1, 18);
    const compRight = buildArcPath(0, compEnd, 1, 18);
    const tensLeft = hasTension ? buildArcPath(DOME_HOOP_TRANSITION_DEG, input.phi_edge_deg, -1, 12) : '';
    const tensRight = hasTension ? buildArcPath(DOME_HOOP_TRANSITION_DEG, input.phi_edge_deg, 1, 12) : '';
    const edgeLeft = buildArcPath(Math.max(0, input.phi_edge_deg - edgeBandDeg), input.phi_edge_deg, -1, 8);
    const edgeRight = buildArcPath(Math.max(0, input.phi_edge_deg - edgeBandDeg), input.phi_edge_deg, 1, 8);

    const neutralLeft = ptOnArc(DOME_HOOP_TRANSITION_DEG, -1);
    const neutralRight = ptOnArc(DOME_HOOP_TRANSITION_DEG, 1);

    return {
      cx,
      baseY,
      apexY,
      leftX,
      rightX,
      compLeft,
      compRight,
      tensLeft,
      tensRight,
      edgeLeft,
      edgeRight,
      hasTension,
      neutralLeft,
      neutralRight,
    };
  }, [input.phi_edge_deg, input.R_dome_m, analysis.edgeDecayLength_m]);

  // --- Cable SVG geometry (viewBox 0 0 360 225) ---
  const cableSvg = useMemo(() => {
    const leftX = 68;
    const rightX = 292;
    const spanPx = rightX - leftX; // 224 px
    const topY = 58;
    const sagPx = Math.min(92, Math.max(20, (input.sag_f_m / input.L_cable_m) * spanPx * 1.45));
    const midX = (leftX + rightX) / 2;
    const lowY = topY + sagPx;
    const aCat = analysis.catenary.catenaryParam_a_m;

    const paraPts: string[] = [];
    const catPts: string[] = [];
    const windPts: string[] = [];
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const u = -1 + (2 * i) / steps; // -1..1
      const x = midX + u * (spanPx / 2);
      // Parabolic drop from supports: y_drop = f * (1 - u^2)
      const yPara = topY + sagPx * (1 - u * u);
      paraPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yPara.toFixed(1)}`);

      // Exact catenary normalized to same end anchors & midspan sag f
      const xPhys = u * (input.L_cable_m / 2);
      const yCatPhys = aCat * (Math.cosh(input.L_cable_m / (2 * aCat)) - Math.cosh(xPhys / aCat));
      const yCat = topY + sagPx * (yCatPhys / Math.max(1e-6, input.sag_f_m));
      catPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yCat.toFixed(1)}`);

      // Anti-clastic prestress stabilizing cable arching upward beneath main cable
      const archBaseY = topY + sagPx + 24;
      const archRise = Math.min(26, sagPx * 0.42 + 8);
      const yWind = archBaseY - archRise * (1 - u * u);
      windPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yWind.toFixed(1)}`);
    }

    const tieXs = [-0.6, -0.3, 0, 0.3, 0.6].map((u) => {
      const x = midX + u * (spanPx / 2);
      const y1 = topY + sagPx * (1 - u * u);
      const archBaseY = topY + sagPx + 24;
      const archRise = Math.min(26, sagPx * 0.42 + 8);
      const y2 = archBaseY - archRise * (1 - u * u);
      return { x, y1, y2 };
    });

    return {
      leftX,
      rightX,
      topY,
      midX,
      lowY,
      sagPx,
      paraPath: paraPts.join(' '),
      catPath: catPts.join(' '),
      windPath: windPts.join(' '),
      tieXs,
    };
  }, [input.L_cable_m, input.sag_f_m, analysis.catenary.catenaryParam_a_m]);

  const activePreset = SHELL_CABLE_PRESETS.find((p) => p.id === activePresetId);

  return (
    <section
      data-testid="shell-cable-spatial-lab"
      aria-label={t('آزمایشگاه تعاملی پوسته‌های نازک، گنبد کروی و کابل معلق', 'Interactive Thin Shell, Dome & Cable Lab')}
      className="my-6 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/90 shadow-sm overflow-hidden"
    >
      {/* Header + Segmented Tabs */}
      <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            {t('آزمایشگاه تعاملی سازه‌های فضایی · هم‌تراز ابزار ۲۸', 'Spatial Structures Interactive Lab · Tool #28 Parity')}
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">
            {t('گنبد کروی فشاری در برابر سقف کابلی کششی', 'Compressive Spherical Dome vs. Tensile Suspended Cable')}
          </h3>
        </div>

        <div
          role="tablist"
          aria-label={t('تب‌های آزمایشگاه پوسته و کابل', 'Shell and cable lab tabs')}
          className="flex sm:inline-flex max-w-full overflow-x-auto no-scrollbar rounded-xl bg-slate-200/80 dark:bg-slate-800 p-1 self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'mechanics'}
            onClick={() => setActiveTab('mechanics')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'mechanics'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t('پوسته و کابل', 'Dome & Cable')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'comparison'}
            onClick={() => setActiveTab('comparison')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'comparison'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t('مقایسه دهانهٔ ثابت و ابزار ۲۸', 'Same-Span & Tool #28')}
          </button>
        </div>
      </div>

      {activeTab === 'mechanics' ? (
        <div className="p-4 sm:p-6 space-y-5">
          {/* Guess-First Sag Halving Prompt */}
          <div className="rounded-xl border border-amber-300/80 dark:border-amber-700/70 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 sm:p-4">
            <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
              <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                <span className="font-extrabold text-amber-900 dark:text-amber-300">
                  {t('پیش‌بینی قبل از محاسبه:', 'Predict First:')}{' '}
                </span>
                {t(
                  'در کابل مبنا (L=80 m، w=18 kN/m، H=1920 kN)، اگر افتادگی f را دقیقاً نصف کنیم (7.5 → 3.75 m)، مؤلفهٔ افقی کشش کابل H چقدر می‌شود؟',
                  'For the baseline cable (L=80 m, w=18 kN/m, H=1920 kN), if you halve the sag f (7.5 → 3.75 m), what happens to horizontal cable tension H?'
                )}
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                {(
                  [
                    { id: 'same', labelFa: '۱۹۲۰ kN (بدون تغییر)', labelEn: '1920 kN (1×)' },
                    { id: 'double', labelFa: '۳۸۴۰ kN (دقیقاً ۲×)', labelEn: '3840 kN (2×)' },
                    { id: 'quadruple', labelFa: '۷۶۸۰ kN (۴×)', labelEn: '7680 kN (4×)' },
                  ] as const
                ).map((opt) => {
                  const selected = guess === opt.id;
                  const isCorrect = opt.id === 'double';
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGuess(opt.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                        selected
                          ? isCorrect
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : 'bg-rose-600 text-white border-rose-700'
                          : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-amber-300 dark:border-slate-600 hover:bg-amber-100/70 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span dir="ltr" className="inline-block">
                        {isEn ? opt.labelEn : opt.labelFa}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {guess !== null && (
              <div
                className={`mt-3 pt-2.5 border-t text-xs sm:text-sm leading-relaxed flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${
                  guess === 'double'
                    ? 'border-emerald-300/70 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200'
                    : 'border-rose-300/70 dark:border-rose-800 text-rose-950 dark:text-rose-200'
                }`}
              >
                <p>
                  {guess === 'double'
                    ? t(
                        'دقیقاً درست! طبق H = wL²/(8f)، نصف شدن f نیروی افقی H را دقیقاً ۲ برابر (1920.0 → 3840.0 kN) می‌کند؛ اما چون عکس‌العمل قائم V = wL/2 = 720.0 kN ثابت می‌ماند، کشش بیشینهٔ تکیه‌گاه T_max به 3906.9 kN (+90.5%) می‌رسد.',
                        'Spot on! From H = wL²/(8f), halving f exactly doubles H (1920.0 → 3840.0 kN). Because vertical support reaction V = wL/2 = 720.0 kN stays constant, peak tension T_max rises +90.5% to 3906.9 kN.'
                      )
                    : t(
                        'بازبینی کن: چون H = wL²/(8f) نسبت عکس خطی با f دارد (نه مجذور)، نصف کردن افتادگی f مؤلفه افقی H را دقیقاً ۲ برابر (1920.0 → 3840.0 kN) و T_max را +90.5% (3906.9 kN) افزایش می‌دهد.',
                        'Check the scaling: H = wL²/(8f) varies inversely with f (not f²), so halving sag f exactly doubles H (1920.0 → 3840.0 kN) and raises T_max by +90.5% to 3906.9 kN.'
                      )}
                </p>
                {activePresetId !== 'half_sag' && (
                  <button
                    type="button"
                    onClick={() => applyPreset('half_sag')}
                    className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 dark:bg-sky-500 text-white hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors"
                  >
                    {t('اعمال f = 3.75 m روی نمودار', 'Apply f = 3.75 m')}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 4 Presets Strip */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {SHELL_CABLE_PRESETS.map((preset) => {
                const isActive = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      isActive
                        ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-500 dark:border-sky-500 dark:text-slate-950'
                        : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {isEn ? preset.labelEn : preset.labelFa}
                  </button>
                );
              })}
            </div>
            {activePreset && (
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isEn ? activePreset.noteEn : activePreset.noteFa}
              </p>
            )}
          </div>

          {/* Dual SVG Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Left SVG: Spherical Shell Dome */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-950/60 p-3 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                  {t('پوستهٔ کروی فشاری و حلقهٔ کششی لبه', 'Spherical Compression Dome & Edge Tension Ring')}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                      analysis.hasHoopTensionZone
                        ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-200 border border-rose-300 dark:border-rose-700'
                        : 'bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-200 border border-sky-300 dark:border-sky-700'
                    }`}
                  >
                    {analysis.hasHoopTensionZone
                      ? t('ناحیه کشش حلقوی > ۵۱.۸°', 'Hoop Tension > 51.8°')
                      : t('تماماً فشاری (φ ≤ ۵۱.۸°)', 'All-Compression (φ ≤ 51.8°)')}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                      analysis.isBucklingAdequate
                        ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700'
                        : 'bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border border-amber-400 dark:border-amber-600'
                    }`}
                  >
                    <span dir="ltr" className="inline-block tabular-nums">
                      FS={analysis.fs_buckling.toFixed(1)}
                    </span>
                  </span>
                </div>
              </div>

              <div dir="ltr">
              <svg
                viewBox="0 0 360 225"
                role="img"
                aria-label={t('نمودار مقطع گنبد کروی با حلقه کششی و ناحیه خمش لبه', 'Spherical dome section showing tension ring and edge bending zone')}
                className="w-full h-auto rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
              >
                {/* Ground/ring baseline */}
                <line
                  x1="28"
                  y1={domeSvg.baseY + 8}
                  x2="332"
                  y2={domeSvg.baseY + 8}
                  className="stroke-slate-300 dark:stroke-slate-700"
                  strokeWidth="1.5"
                />
                {/* Centerline */}
                <line
                  x1={domeSvg.cx}
                  y1={Math.max(18, domeSvg.apexY - 14)}
                  x2={domeSvg.cx}
                  y2={domeSvg.baseY + 8}
                  className="stroke-slate-300 dark:stroke-slate-700"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />

                {/* Uniform gravity surface arrows above apex */}
                {[-36, 0, 36].map((dx) => (
                  <g key={dx}>
                    <line
                      x1={domeSvg.cx + dx}
                      y1={Math.max(14, domeSvg.apexY - 26)}
                      x2={domeSvg.cx + dx}
                      y2={Math.max(24, domeSvg.apexY - 8)}
                      className="stroke-slate-500 dark:stroke-slate-400"
                      strokeWidth="1.4"
                    />
                    <polygon
                      points={`${domeSvg.cx + dx},${Math.max(26, domeSvg.apexY - 6)} ${domeSvg.cx + dx - 3},${Math.max(20, domeSvg.apexY - 12)} ${domeSvg.cx + dx + 3},${Math.max(20, domeSvg.apexY - 12)}`}
                      className="fill-slate-500 dark:fill-slate-400"
                    />
                  </g>
                ))}
                <text
                  x={domeSvg.cx + 46}
                  y={Math.max(22, domeSvg.apexY - 14)}
                  fontSize="10"
                  fontWeight="700"
                  className="fill-slate-600 dark:fill-slate-300"
                >
                  q={input.q_surf_kPa.toFixed(1)} kPa
                </text>

                {/* Geckeler Edge-Bending Zone highlight sleeve */}
                <path
                  d={domeSvg.edgeLeft}
                  fill="none"
                  className="stroke-[#f59e0b]/60 dark:stroke-[#fbbf24]/55"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d={domeSvg.edgeRight}
                  fill="none"
                  className="stroke-[#f59e0b]/60 dark:stroke-[#fbbf24]/55"
                  strokeWidth="12"
                  strokeLinecap="round"
                />

                {/* Compression zone arc (0 to min(phi, 51.83)) */}
                <path
                  d={domeSvg.compLeft}
                  fill="none"
                  className="stroke-sky-600 dark:stroke-sky-400"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d={domeSvg.compRight}
                  fill="none"
                  className="stroke-sky-600 dark:stroke-sky-400"
                  strokeWidth="5"
                  strokeLinecap="round"
                />

                {/* Hoop tension zone arc (51.83 to phi) */}
                {domeSvg.hasTension && (
                  <>
                    <path
                      d={domeSvg.tensLeft}
                      fill="none"
                      className="stroke-rose-600 dark:stroke-rose-400"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                    />
                    <path
                      d={domeSvg.tensRight}
                      fill="none"
                      className="stroke-rose-600 dark:stroke-rose-400"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                    />
                    <line
                      x1={domeSvg.neutralLeft.x - 10}
                      y1={domeSvg.neutralLeft.y}
                      x2={domeSvg.neutralRight.x + 10}
                      y2={domeSvg.neutralRight.y}
                      className="stroke-rose-500 dark:stroke-rose-400"
                      strokeDasharray="4 3"
                      strokeWidth="1.2"
                    />
                    <text
                      x={domeSvg.cx}
                      y={domeSvg.neutralRight.y - 7}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      className="fill-[#be123c] dark:fill-[#fda4af]"
                    >
                      φ* = 51.83° (Nθ = 0)
                    </text>
                  </>
                )}

                {/* Perimeter Tension Ring Beam blocks */}
                <rect
                  x={domeSvg.leftX - 10}
                  y={domeSvg.baseY - 4}
                  width="16"
                  height="12"
                  rx="2"
                  className="fill-slate-800 dark:fill-slate-200"
                />
                <rect
                  x={domeSvg.rightX - 6}
                  y={domeSvg.baseY - 4}
                  width="16"
                  height="12"
                  rx="2"
                  className="fill-slate-800 dark:fill-slate-200"
                />

                {/* Outward ring thrust arrows */}
                <line
                  x1={domeSvg.leftX - 12}
                  y1={domeSvg.baseY + 2}
                  x2={Math.max(14, domeSvg.leftX - 34)}
                  y2={domeSvg.baseY + 2}
                  className="stroke-rose-600 dark:stroke-rose-400"
                  strokeWidth="2"
                />
                <polygon
                  points={`${Math.max(11, domeSvg.leftX - 37)},${domeSvg.baseY + 2} ${Math.max(18, domeSvg.leftX - 30)},${domeSvg.baseY - 2} ${Math.max(18, domeSvg.leftX - 30)},${domeSvg.baseY + 6}`}
                  className="fill-rose-600 dark:fill-rose-400"
                />
                <line
                  x1={domeSvg.rightX + 12}
                  y1={domeSvg.baseY + 2}
                  x2={Math.min(346, domeSvg.rightX + 34)}
                  y2={domeSvg.baseY + 2}
                  className="stroke-rose-600 dark:stroke-rose-400"
                  strokeWidth="2"
                />
                <polygon
                  points={`${Math.min(349, domeSvg.rightX + 37)},${domeSvg.baseY + 2} ${Math.min(342, domeSvg.rightX + 30)},${domeSvg.baseY - 2} ${Math.min(342, domeSvg.rightX + 30)},${domeSvg.baseY + 6}`}
                  className="fill-rose-600 dark:fill-rose-400"
                />

                {/* Bottom dimension + legend callouts (clear of arcs) */}
                <line
                  x1={domeSvg.leftX}
                  y1="184"
                  x2={domeSvg.rightX}
                  y2="184"
                  className="stroke-slate-500 dark:stroke-slate-400"
                  strokeWidth="1.2"
                />
                <text
                  x={domeSvg.cx}
                  y="198"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  className="fill-slate-800 dark:fill-slate-100"
                >
                  D = {analysis.domeBaseSpan_m.toFixed(1)} m · h = {analysis.domeRise_m.toFixed(1)} m · φ = {input.phi_edge_deg}°
                </text>
                <text
                  x="16"
                  y="216"
                  fontSize="9.5"
                  fontWeight="700"
                  className="fill-rose-700 dark:fill-rose-300"
                >
                  Tension Ring T = {analysis.T_ring_kN.toFixed(1)} kN
                </text>
                <text
                  x="344"
                  y="216"
                  textAnchor="end"
                  fontSize="9.5"
                  fontWeight="700"
                  className="fill-[#b45309] dark:fill-[#fbbf24]"
                >
                  Edge Band lb = {analysis.edgeDecayLength_m.toFixed(2)} m
                </text>
              </svg>
              </div>
            </div>

            {/* Right SVG: Suspended Cable + Catenary + Wind Prestress */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-950/60 p-3 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                  {t('کابل معلق کششی: سهمی (dx) در برابر زنجیره‌ای (ds)', 'Suspended Cable: Parabolic (dx) vs. Catenary (ds)')}
                </div>
                <button
                  type="button"
                  onClick={() => setShowWindPrestress((v) => !v)}
                  className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold border transition-colors ${
                    showWindPrestress
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {showWindPrestress
                    ? t('کابل ضدباد پیش‌تنیده: روشن', 'Anti-Clastic Wind Cable: ON')
                    : t('+ نمایش کابل ضدباد پیش‌تنیده', '+ Show Prestress Wind Cable')}
                </button>
              </div>

              <div dir="ltr">
              <svg
                viewBox="0 0 360 225"
                role="img"
                aria-label={t('نمودار کابل معلق سهمی و زنجیره‌ای همراه با مهارهای افقی', 'Suspended cable parabolic vs catenary elevation with tie-back anchorages')}
                className="w-full h-auto rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
              >
                {/* Ground line */}
                <line
                  x1="16"
                  y1="176"
                  x2="344"
                  y2="176"
                  className="stroke-slate-300 dark:stroke-slate-700"
                  strokeWidth="1.5"
                />

                {/* Tie-back anchorages (backstays) */}
                <line
                  x1={cableSvg.leftX}
                  y1={cableSvg.topY}
                  x2="24"
                  y2="176"
                  className="stroke-slate-500 dark:stroke-slate-400"
                  strokeWidth="2.2"
                />
                <rect x="16" y="170" width="16" height="8" rx="1.5" className="fill-slate-700 dark:fill-slate-300" />
                <line
                  x1={cableSvg.rightX}
                  y1={cableSvg.topY}
                  x2="336"
                  y2="176"
                  className="stroke-slate-500 dark:stroke-slate-400"
                  strokeWidth="2.2"
                />
                <rect x="328" y="170" width="16" height="8" rx="1.5" className="fill-slate-700 dark:fill-slate-300" />

                {/* Pylons / Towers */}
                <rect x={cableSvg.leftX - 5} y={cableSvg.topY - 6} width="10" height={182 - cableSvg.topY} rx="2" className="fill-slate-700 dark:fill-slate-300" />
                <rect x={cableSvg.rightX - 5} y={cableSvg.topY - 6} width="10" height={182 - cableSvg.topY} rx="2" className="fill-slate-700 dark:fill-slate-300" />

                {/* Horizontal span chord */}
                <line
                  x1={cableSvg.leftX}
                  y1={cableSvg.topY}
                  x2={cableSvg.rightX}
                  y2={cableSvg.topY}
                  className="stroke-slate-300 dark:stroke-slate-700"
                  strokeDasharray="4 4"
                  strokeWidth="1.2"
                />

                {/* Inward horizontal H arrows at pylon tops */}
                <line
                  x1={cableSvg.leftX - 6}
                  y1={cableSvg.topY - 14}
                  x2={cableSvg.leftX + 26}
                  y2={cableSvg.topY - 14}
                  className="stroke-indigo-600 dark:stroke-indigo-400"
                  strokeWidth="2"
                />
                <polygon
                  points={`${cableSvg.leftX + 29},${cableSvg.topY - 14} ${cableSvg.leftX + 22},${cableSvg.topY - 18} ${cableSvg.leftX + 22},${cableSvg.topY - 10}`}
                  className="fill-indigo-600 dark:fill-indigo-400"
                />
                <text
                  x={cableSvg.leftX + 34}
                  y={cableSvg.topY - 11}
                  fontSize="10"
                  fontWeight="700"
                  className="fill-indigo-700 dark:fill-indigo-300"
                >
                  H = {analysis.H_cable_kN.toFixed(0)} kN
                </text>

                <text
                  x={cableSvg.rightX - 4}
                  y={cableSvg.topY - 11}
                  textAnchor="end"
                  fontSize="10"
                  fontWeight="700"
                  className="fill-slate-700 dark:fill-slate-200"
                >
                  Tmax = {analysis.T_cable_max_kN.toFixed(0)} kN
                </text>

                {/* Anti-clastic prestress wind-uplift cable overlay */}
                {showWindPrestress && (
                  <g>
                    {cableSvg.tieXs.map((tie, idx) => (
                      <line
                        key={idx}
                        x1={tie.x}
                        y1={tie.y1}
                        x2={tie.x}
                        y2={tie.y2}
                        className="stroke-emerald-500/80 dark:stroke-emerald-400/80"
                        strokeWidth="1.3"
                        strokeDasharray="2 2"
                      />
                    ))}
                    <path
                      d={cableSvg.windPath}
                      fill="none"
                      className="stroke-emerald-600 dark:stroke-emerald-400"
                      strokeWidth="2.4"
                    />
                  </g>
                )}

                {/* Parabolic curve (solid) */}
                <path
                  d={cableSvg.paraPath}
                  fill="none"
                  className="stroke-[#2563eb] dark:stroke-[#60a5fa]"
                  strokeWidth="3.2"
                />

                {/* Exact catenary curve (dashed warm amber) */}
                <path
                  d={cableSvg.catPath}
                  fill="none"
                  className="stroke-[#d97706] dark:stroke-[#fbbf24]"
                  strokeWidth="2.4"
                  strokeDasharray="6 4"
                />

                {/* Sag dimension at midspan */}
                <line
                  x1={cableSvg.midX}
                  y1={cableSvg.topY + 2}
                  x2={cableSvg.midX}
                  y2={cableSvg.lowY - 2}
                  className="stroke-slate-600 dark:stroke-slate-300"
                  strokeWidth="1.2"
                />
                <text
                  x={cableSvg.midX + 6}
                  y={(cableSvg.topY + cableSvg.lowY) / 2 + 3}
                  fontSize="10"
                  fontWeight="700"
                  className="fill-slate-800 dark:fill-slate-100"
                >
                  f = {input.sag_f_m.toFixed(2)} m
                </text>

                {/* Bottom dimension + legend */}
                <text
                  x={cableSvg.midX}
                  y="195"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  className="fill-slate-800 dark:fill-slate-100"
                >
                  L = {input.L_cable_m.toFixed(0)} m · f/L = {analysis.sagToSpan.toFixed(3)} · Tie-Back Anchorages
                </text>
                <text
                  x="18"
                  y="214"
                  fontSize="9.5"
                  fontWeight="700"
                  className="fill-[#1d4ed8] dark:fill-[#60a5fa]"
                >
                  — Parabola (w·dx)
                </text>
                <text
                  x="342"
                  y="214"
                  textAnchor="end"
                  fontSize="9.5"
                  fontWeight="700"
                  className="fill-[#b45309] dark:fill-[#fbbf24]"
                >
                  -- Catenary (w·ds): {analysis.catenary.H_diffPct >= 0 ? '+' : ''}
                  {analysis.catenary.H_diffPct.toFixed(1)}% H
                </text>
              </svg>
              </div>
            </div>
          </div>

          {/* Interactive Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4">
            {/* Dome Sliders */}
            <div className="space-y-3">
              <div className="text-xs font-extrabold text-sky-800 dark:text-sky-300">
                {t('کنترل‌های گنبد کروی (Shell Dome)', 'Spherical Dome Controls')}
              </div>
              <label className="block text-xs">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  <span>{t('زاویهٔ نیم‌دهانه گنبد (φ)', 'Half-Opening Angle (φ)')}</span>
                  <span dir="ltr" className="font-mono font-bold tabular-nums">
                    {input.phi_edge_deg.toFixed(0)}°
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={75}
                  step={1}
                  value={input.phi_edge_deg}
                  onChange={(e) => updateField('phi_edge_deg', Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </label>

              <label className="block text-xs">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  <span>{t('ضخامت پوسته بتنی (t)', 'Shell Thickness (t)')}</span>
                  <span dir="ltr" className="font-mono font-bold tabular-nums">
                    {input.t_shell_mm.toFixed(0)} mm (R/t = {analysis.R_over_t.toFixed(0)})
                  </span>
                </div>
                <input
                  type="range"
                  min={35}
                  max={220}
                  step={5}
                  value={input.t_shell_mm}
                  onChange={(e) => updateField('t_shell_mm', Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </label>

              <label className="block text-xs">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  <span>{t('شعاع انحنای گنبد (R)', 'Sphere Radius (R)')}</span>
                  <span dir="ltr" className="font-mono font-bold tabular-nums">
                    {input.R_dome_m.toFixed(0)} m
                  </span>
                </div>
                <input
                  type="range"
                  min={16}
                  max={50}
                  step={1}
                  value={input.R_dome_m}
                  onChange={(e) => updateField('R_dome_m', Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </label>
            </div>

            {/* Cable Sliders */}
            <div className="space-y-3">
              <div className="text-xs font-extrabold text-indigo-800 dark:text-indigo-300">
                {t('کنترل‌های کابل معلق (Suspended Cable)', 'Suspended Cable Controls')}
              </div>
              <label className="block text-xs">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  <span>{t('افتادگی میانه کابل (f)', 'Midspan Cable Sag (f)')}</span>
                  <span dir="ltr" className="font-mono font-bold tabular-nums">
                    {input.sag_f_m.toFixed(2)} m (f/L = {analysis.sagToSpan.toFixed(3)})
                  </span>
                </div>
                <input
                  type="range"
                  min={3.0}
                  max={24.0}
                  step={0.25}
                  value={input.sag_f_m}
                  onChange={(e) => updateField('sag_f_m', Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </label>

              <label className="block text-xs">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  <span>{t('دهانه افقی کابل (L)', 'Cable Horizontal Span (L)')}</span>
                  <span dir="ltr" className="font-mono font-bold tabular-nums">
                    {input.L_cable_m.toFixed(0)} m
                  </span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={120}
                  step={5}
                  value={input.L_cable_m}
                  onChange={(e) => updateField('L_cable_m', Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </label>

              <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 px-3 py-2 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {t(
                  'نکتهٔ تجربی: f را روی 24.0 m بگذار (f/L = 0.30) تا اختلاف سهمی و زنجیره‌ای از ۱۰٪ عبور کند؛ سپس f را روی 3.75 m بیاور تا دو برابر شدن دقیق H را ببینی.',
                  'Try f = 24.0 m (f/L = 0.30) to watch parabolic vs. catenary diverge by >10%; then set f = 3.75 m to see H double exactly.'
                )}
              </div>
            </div>
          </div>

          {/* 3 KPI Readout Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Card 1: Dome Membrane */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-3.5 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-sky-700 dark:text-sky-400">
                {t('۱. نیروهای غشایی گنبد و حلقهٔ کششی', '1. Dome Membrane & Tension Ring')}
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">{t('نصف‌النهاری Nφ', 'Meridional Nφ')}</span>
                <span dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                  {analysis.N_phi_edge_kNm.toFixed(1)} kN/m
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">{t('حلقوی لبه Nθ', 'Edge Hoop Nθ')}</span>
                <span
                  dir="ltr"
                  className={`font-mono font-bold tabular-nums ${
                    analysis.N_theta_edge_kNm > 0
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-sky-700 dark:text-sky-300'
                  }`}
                >
                  {analysis.N_theta_edge_kNm >= 0 ? '+' : ''}
                  {analysis.N_theta_edge_kNm.toFixed(1)} kN/m
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">{t('کشش حلقه محیطی', 'Ring Tension T')}</span>
                <span dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                  {analysis.T_ring_kN.toFixed(1)} kN
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">{t('تنش فشاری غشایی', 'Membrane Stress')}</span>
                <span dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                  {analysis.sigma_phi_MPa.toFixed(2)} MPa
                </span>
              </div>
            </div>

            {/* Card 2: Shell Buckling & Edge Disturbance */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-3.5 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                {t('۲. کمانش پوسته (ضریب کاهش) و خمش لبه', '2. Knockdown Buckling & Edge Band')}
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">{t('بحرانی عملی (0.25)', 'Knockdown q_cr')}</span>
                <span dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                  {analysis.q_cr_knockdown_kPa.toFixed(1)} kPa
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">{t('تئوری زوئلی (ایده‌آل)', 'Ideal Zoelly q_cr')}</span>
                <span dir="ltr" className="font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  {analysis.q_cr_zoelly_kPa.toFixed(1)} kPa
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">{t('ضریب اطمینان کمانش', 'Buckling FS')}</span>
                <span
                  dir="ltr"
                  className={`font-mono font-bold tabular-nums ${
                    analysis.isBucklingAdequate
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {analysis.fs_buckling.toFixed(1)} {analysis.isBucklingAdequate ? '≥ 4.0' : '< 4.0!'}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">{t('طول میرایی خمش لبه', 'Edge Decay lb')}</span>
                <span dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                  {analysis.edgeDecayLength_m.toFixed(2)} m
                </span>
              </div>
            </div>

            {/* Card 3: Cable & Catenary */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-3.5 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-400">
                {t('۳. کشش کابل (سهمی در برابر زنجیره‌ای)', '3. Cable Forces (Parabola vs. Catenary)')}
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">{t('کشش افقی سهمی H', 'Parabolic H')}</span>
                <span dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                  {analysis.H_cable_kN.toFixed(1)} kN
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">{t('کشش بیشینه تکیه‌گاه', 'Support T_max')}</span>
                <span dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                  {analysis.T_cable_max_kN.toFixed(1)} kN
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">{t('تنش کابل و طول قوس', 'Stress & Arc L')}</span>
                <span dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                  {analysis.sigma_cable_MPa.toFixed(1)} MPa · {analysis.L_arc_series_m.toFixed(2)} m
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">{t('زنجیره‌ای دقیق H_cat', 'Exact Catenary H')}</span>
                <span
                  dir="ltr"
                  className={`font-mono font-bold tabular-nums ${
                    analysis.catenary.isShallowApproxClose
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {analysis.catenary.H_catenary_kN.toFixed(1)} kN ({analysis.catenary.H_diffPct >= 0 ? '+' : ''}
                  {analysis.catenary.H_diffPct.toFixed(1)}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Tab 2: Same-Span Head-to-Head Comparison & Tool #28 Bridge */
        <div className="p-4 sm:p-6 space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-950/50 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                  {t('مقایسهٔ رو‌در‌رو روی یک دهانهٔ ثابت یکسان (L)', 'Head-to-Head Comparison Over the EXACT Same Clear Span (L)')}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {t(
                    'خیز گنبد و افتادگی کابل هر دو برابر h = f = L/6، بار سطحی یکسان q = 4.5 kPa، نوار بارگیر کابل ۴ متر.',
                    'Matched geometry h = f = L/6, identical gravity load q = 4.5 kPa, 4.0 m cable tributary strip.'
                  )}
                </p>
              </div>
              <div dir="ltr" className="text-xs font-mono font-extrabold text-sky-700 dark:text-sky-300 tabular-nums shrink-0">
                L = {sameSpan.span_m} m · h = f = {sameSpan.riseOrSag_m.toFixed(1)} m
              </div>
            </div>

            <label className="block text-xs">
              <span className="sr-only">{t('دهانه مشترک پوشش بام', 'Shared roof clear span')}</span>
              <input
                type="range"
                min={40}
                max={100}
                step={5}
                value={compareSpanM}
                onChange={(e) => setCompareSpanM(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </label>
          </div>

          {/* 2-Column Structural Trade-off Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Compressive Dome Column */}
            <div className="rounded-xl border border-sky-200 dark:border-sky-800/80 bg-sky-50/40 dark:bg-sky-950/20 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-sky-900 dark:text-sky-200">
                  {t('گزینه A: گنبد پوستهٔ کروی فشاری', 'Option A: Compressive Spherical Dome')}
                </h4>
                <span dir="ltr" className="text-[11px] font-mono font-bold text-sky-700 dark:text-sky-300">
                  R={sameSpan.dome_R_m.toFixed(1)}m · φ={sameSpan.dome_phi_deg.toFixed(1)}°
                </span>
              </div>
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="shrink-0 text-slate-600 dark:text-slate-300">{t('جریان نیرو:', 'Force Flow:')}</dt>
                  <dd className="font-bold text-slate-900 dark:text-slate-100 text-end">
                    {t('فشار غشایی دوجهته', 'Biaxial Compression')}{' '}
                    <span dir="ltr" className="font-mono inline-block">
                      ({sameSpan.dome_N_phi_kNm.toFixed(1)} kN/m)
                    </span>
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="shrink-0 text-slate-600 dark:text-slate-300">{t('تکیه‌گاه پیرامونی:', 'Perimeter Support:')}</dt>
                  <dd className="font-bold text-rose-700 dark:text-rose-300 text-end">
                    {t('حلقهٔ کششی محیطی', 'Tension Ring Beam')}{' '}
                    <span dir="ltr" className="font-mono inline-block">
                      ({sameSpan.dome_T_ring_kN.toFixed(0)} kN)
                    </span>
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="shrink-0 text-slate-600 dark:text-slate-300">{t('حالت حدی حاکم:', 'Governing Limit:')}</dt>
                  <dd className="font-bold text-slate-900 dark:text-slate-100 text-end">
                    {t('کمانش حساس به نقص', 'Imperfection Buckling')}{' '}
                    <span dir="ltr" className="font-mono inline-block">
                      (FS={sameSpan.dome_fs_buck.toFixed(1)})
                    </span>
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="shrink-0 text-slate-600 dark:text-slate-300">{t('جزئیات لبه و باد:', 'Edge & Wind:')}</dt>
                  <dd className="text-slate-700 dark:text-slate-200 text-end">
                    {t('خمش موضعی لبه (lb) کنار حلقه؛ مقاوم ذاتی در برابر مکش باد', 'Localized edge bending (lb) at ring; inherently rigid vs. wind')}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Tensile Cable Column */}
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-indigo-900 dark:text-indigo-200">
                  {t('گزینه B: سقف کابلی / غشایی کششی', 'Option B: Tensile Cable / Membrane Roof')}
                </h4>
                <span dir="ltr" className="text-[11px] font-mono font-bold text-indigo-700 dark:text-indigo-300">
                  w={sameSpan.cable_w_kNm.toFixed(1)} kN/m
                </span>
              </div>
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="shrink-0 text-slate-600 dark:text-slate-300">{t('جریان نیرو:', 'Force Flow:')}</dt>
                  <dd className="font-bold text-slate-900 dark:text-slate-100 text-end">
                    {t('کشش محوری خالص بدون کمانش', 'Pure Axial Tension (No Buckling)')}{' '}
                    <span dir="ltr" className="font-mono inline-block">
                      (T={sameSpan.cable_T_max_kN.toFixed(0)} kN)
                    </span>
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="shrink-0 text-slate-600 dark:text-slate-300">{t('تکیه‌گاه پیرامونی:', 'Perimeter Support:')}</dt>
                  <dd className="font-bold text-indigo-700 dark:text-indigo-300 text-end">
                    {t('حلقهٔ فشاری یا مهارهای کششی', 'Compression Ring or Tie-Backs')}{' '}
                    <span dir="ltr" className="font-mono inline-block">
                      (H={sameSpan.cable_H_kN.toFixed(0)} kN)
                    </span>
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="shrink-0 text-slate-600 dark:text-slate-300">{t('حالت حدی حاکم:', 'Governing Limit:')}</dt>
                  <dd className="font-bold text-slate-900 dark:text-slate-100 text-end">
                    {t('گسیختگی کششی کابل و فلاتر باد', 'Cable Tension Strength & Wind Flutter')}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="shrink-0 text-slate-600 dark:text-slate-300">{t('پایداری مکش باد:', 'Wind-Uplift Stability:')}</dt>
                  <dd className="text-slate-700 dark:text-slate-200 text-end">
                    {t('نیازمند پیش‌تنیدگی و انحنای زین‌اسبی (Anti-clastic) یا کابل تثبیت‌کننده', 'Requires prestressing & anti-clastic curvature or tie-down cables')}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Direct Tool #28 Launch Strip */}
          {onOpenShellCableCalculator && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-900 dark:bg-slate-800 text-white p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="text-xs sm:text-sm leading-relaxed">
                <span className="font-extrabold text-sky-300">
                  {t('هم‌تراز کامل با ابزار ۲۸ (shell_cable_spatial): ', 'Exact Tool #28 Parity (shell_cable_spatial): ')}
                </span>
                {t(
                  'برای محاسبهٔ کامل با ۹ ورودی SI و خروجی جدولی قابل چاپ، مستقیماً وارد حالت «پوسته، گنبد و کابل» ابزار ۲۸ شو.',
                  'Open Tool #28 in Thin Shell & Cable mode for full 9-input SI computation and printable summary.'
                )}
              </div>
              <button
                type="button"
                onClick={onOpenShellCableCalculator}
                className="shrink-0 px-4 py-2 rounded-lg text-xs font-extrabold bg-sky-500 hover:bg-sky-400 text-slate-950 transition-colors"
              >
                {t('باز کردن ابزار ۲۸ (پوسته و کابل)', 'Open Tool #28 (Shell & Cable)')}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
