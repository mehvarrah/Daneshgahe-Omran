import React from 'react';
import type {
  ChopraStudioState,
  ContinuousAndSsiResult,
  ControlComparisonResult,
  EarthquakeSpectraResult,
  InelasticSdofResult,
  MdofModalResult,
  MdofRhaRsaResult,
  PulseNumericalResult,
  PushoverResult,
  SdofFreeHarmonicResult,
} from '../../lib/chopra/chopra_dynamics_engine';

interface ChopraViewportProps {
  uiLang: 'fa' | 'en';
  state: ChopraStudioState;
  timeIdx: number;
  animPhase: number; // continuous 0..2*pi phase for modal/continuous harmonic animation
  selectedStoryIdx: number; // 0-indexed story selected by user
  onSelectStory: (idx: number) => void;
  pushoverStepIdx: number;
  sdofModeView: 'free' | 'harmonic';
  sdof: SdofFreeHarmonicResult;
  pulse: PulseNumericalResult;
  eq: EarthquakeSpectraResult;
  inel: InelasticSdofResult;
  modal: MdofModalResult;
  rha: MdofRhaRsaResult;
  pushover: PushoverResult;
  control: ControlComparisonResult;
  ssi: ContinuousAndSsiResult;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function springPath(x1: number, y1: number, x2: number, y2: number, coils = 7, amp = 7): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const lead = Math.min(12, len * 0.16);
  const body = Math.max(4, len - 2 * lead);
  const pts: string[] = [`M ${x1.toFixed(1)} ${y1.toFixed(1)}`];
  pts.push(`L ${(x1 + ux * lead).toFixed(1)} ${(y1 + uy * lead).toFixed(1)}`);
  for (let i = 0; i < coils; i++) {
    const f1 = (i + 0.25) / coils;
    const f2 = (i + 0.75) / coils;
    const p1x = x1 + ux * (lead + f1 * body) + nx * amp;
    const p1y = y1 + uy * (lead + f1 * body) + ny * amp;
    const p2x = x1 + ux * (lead + f2 * body) - nx * amp;
    const p2y = y1 + uy * (lead + f2 * body) - ny * amp;
    pts.push(`L ${p1x.toFixed(1)} ${p1y.toFixed(1)} L ${p2x.toFixed(1)} ${p2y.toFixed(1)}`);
  }
  pts.push(`L ${(x2 - ux * lead).toFixed(1)} ${(y2 - uy * lead).toFixed(1)}`);
  pts.push(`L ${x2.toFixed(1)} ${y2.toFixed(1)}`);
  return pts.join(' ');
}

export const ChopraDynamicsSvgViewport: React.FC<ChopraViewportProps> = ({
  uiLang,
  state,
  timeIdx,
  animPhase,
  selectedStoryIdx,
  onSelectStory,
  pushoverStepIdx,
  sdofModeView,
  sdof,
  pulse,
  eq,
  inel,
  modal,
  rha,
  pushover,
  control,
  ssi,
}) => {
  const wb = state.workbench;

  // =========================================================================
  // A. SDOF WORKBENCHES (Ch. 1–7): Portal Frame + Mass-Spring-Damper Live Rig
  // =========================================================================
  if (
    wb === 'sdof_free_harmonic' ||
    wb === 'sdof_pulse_num' ||
    wb === 'eq_spectra' ||
    wb === 'inelastic_sdof'
  ) {
    let curU_mm = 0;
    let curT_s = 0;
    let curForceLabel = '';
    let forceArrowNorm = 0;
    let groundShiftPx = 0;
    let isYieldingNow = false;
    let maxU = 1;
    let hudMetrics: { lbl: string; val: string }[] = [];

    if (wb === 'sdof_free_harmonic') {
      const idx = clamp(timeIdx, 0, sdof.t.length - 1);
      curT_s = sdof.t[idx];
      const series = sdofModeView === 'free' ? sdof.uFree_mm : sdof.uHarmTotal_mm;
      curU_mm = series[idx];
      maxU = Math.max(10, ...series.map(Math.abs));
      if (sdofModeView === 'harmonic') {
        const pMax = Math.max(1, ...sdof.pHarm_kN.map(Math.abs));
        forceArrowNorm = sdof.pHarm_kN[idx] / pMax;
        curForceLabel =
          state.harmonicType === 'base_accel'
            ? `ü_g(t)`
            : `p(t) = ${sdof.pHarm_kN[idx].toFixed(1)} kN`;
        if (state.harmonicType === 'base_accel') {
          groundShiftPx = forceArrowNorm * 14;
        }
      }
      hudMetrics = [
        { lbl: 't', val: `${curT_s.toFixed(2)} s` },
        { lbl: 'u(t)', val: `${curU_mm.toFixed(1)} mm` },
        { lbl: 'Tₙ', val: `${sdof.Tn.toFixed(3)} s` },
        { lbl: sdofModeView === 'free' ? 'ζ' : 'R_d', val: sdofModeView === 'free' ? `${(state.sdofZeta * 100).toFixed(1)}%` : sdof.Rd.toFixed(2) },
      ];
    } else if (wb === 'sdof_pulse_num') {
      const idx = clamp(timeIdx, 0, pulse.tRef.length - 1);
      curT_s = pulse.tRef[idx];
      curU_mm = pulse.uRef_mm[idx];
      maxU = Math.max(5, ...pulse.uRef_mm.map(Math.abs));
      const pVal = pulse.pRef_kN[idx];
      forceArrowNorm = state.pulseP0_kN !== 0 ? pVal / Math.abs(state.pulseP0_kN) : 0;
      curForceLabel = `p(t) = ${pVal.toFixed(1)} kN`;
      hudMetrics = [
        { lbl: 't', val: `${curT_s.toFixed(2)} s` },
        { lbl: 'u(t)', val: `${curU_mm.toFixed(1)} mm` },
        { lbl: 't_d / Tₙ', val: pulse.tdOverTn.toFixed(2) },
        { lbl: 'R_d', val: pulse.RdRef.toFixed(2) },
      ];
    } else if (wb === 'eq_spectra') {
      const idx = clamp(timeIdx, 0, eq.record.t.length - 1);
      curT_s = eq.record.t[idx];
      curU_mm = eq.activeHistory.u_mm[idx];
      maxU = Math.max(10, eq.activeSd_mm);
      const agNorm = eq.record.ag_g[idx] / Math.max(0.05, eq.record.pga_g);
      groundShiftPx = agNorm * 16;
      forceArrowNorm = -agNorm;
      curForceLabel = `ü_g = ${eq.record.ag_g[idx].toFixed(2)} g`;
      hudMetrics = [
        { lbl: 't', val: `${curT_s.toFixed(2)} s` },
        { lbl: 'u(t)', val: `${curU_mm.toFixed(1)} mm` },
        { lbl: 'S_a(Tₙ)', val: `${eq.activeSa_g.toFixed(2)} g` },
        { lbl: 'S_d(Tₙ)', val: `${eq.activeSd_mm.toFixed(1)} mm` },
      ];
    } else {
      const idx = clamp(timeIdx, 0, inel.t.length - 1);
      curT_s = inel.t[idx];
      curU_mm = inel.uInelastic_mm[idx];
      maxU = Math.max(10, inel.umInelastic_mm, inel.uoElastic_mm);
      const agNorm = eq.record.ag_g[Math.min(idx, eq.record.ag_g.length - 1)] / Math.max(0.05, eq.record.pga_g);
      groundShiftPx = agNorm * 14;
      isYieldingNow = Math.abs(inel.fsOverW[idx]) >= inel.fyOverW * 0.96;
      hudMetrics = [
        { lbl: 't', val: `${curT_s.toFixed(2)} s` },
        { lbl: 'u(t)', val: `${curU_mm.toFixed(1)} mm` },
        { lbl: 'f_s / W', val: `${inel.fsOverW[idx].toFixed(2)}` },
        { lbl: 'μ = u_m/u_y', val: inel.ductilityMu.toFixed(2) },
      ];
    }

    const dispPx = clamp((curU_mm / maxU) * 62, -68, 68);
    const gx = 320 + groundShiftPx;
    const baseY = 232;
    const roofY = 104;
    const colSpan = 136;
    const colLx = gx - colSpan / 2;
    const colRx = gx + colSpan / 2;
    const topLx = colLx + dispPx;
    const topRx = colRx + dispPx;

    // Cubic S-curve column bending path (fixed-fixed shear building)
    const colPath = (bx: number, tx: number) =>
      `M ${bx} ${baseY} C ${bx} ${baseY - 46}, ${tx} ${roofY + 46}, ${tx} ${roofY}`;

    return (
      <div className="relative rounded-xl border border-slate-200 dark:border-[#243B4E] bg-slate-50/90 dark:bg-[#091521] overflow-hidden">
        {/* Top Live Telemetry Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 dark:border-[#243B4E] bg-white/80 dark:bg-[#0E1E2E]/90">
          <span className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
            {wb === 'inelastic_sdof'
              ? uiLang === 'fa'
                ? 'شبیه‌ساز زنده قاب غیرالاستیک SDOF و مفاصل پلاستیک'
                : 'Live Inelastic SDOF Frame & Plastic Hinges'
              : uiLang === 'fa'
              ? 'شبیه‌ساز فیزیکی زنده سیستم یک‌درجه آزادی (SDOF)'
              : 'Live SDOF Structural Dynamics Rig'}
          </span>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums" dir="ltr">
            {hudMetrics.map((m) => (
              <span key={m.lbl} className="text-slate-600 dark:text-slate-300">
                <span className="text-slate-400 dark:text-slate-500">{m.lbl}: </span>
                <strong className="text-[#173B59] dark:text-white">{m.val}</strong>
              </span>
            ))}
          </div>
        </div>

        <svg viewBox="0 0 640 285" className="w-full h-[250px] sm:h-[275px] block select-none">
          <defs>
            <pattern id="chopraGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="currentColor"
                className="text-slate-300/45 dark:text-slate-700/35"
                strokeWidth="0.7"
              />
            </pattern>
          </defs>
          <rect width="640" height="285" fill="url(#chopraGrid)" />

          {/* Undeformed Reference Axis */}
          <line
            x1={gx}
            y1={56}
            x2={gx}
            y2={baseY}
            stroke="#94a3b8"
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* Ghost undeformed frame */}
          <path
            d={`M ${colLx} ${baseY} L ${colLx} ${roofY} L ${colRx} ${roofY} L ${colRx} ${baseY}`}
            fill="none"
            stroke="#94a3b8"
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeDasharray="5 4"
          />

          {/* Shake Table / Ground Slab */}
          <g>
            <rect
              x={gx - 155}
              y={baseY}
              width={310}
              height={16}
              rx={3}
              className="fill-slate-700 dark:fill-slate-600"
            />
            {/* Ground Rollers for Shake Table */}
            {(wb === 'eq_spectra' || wb === 'inelastic_sdof' || state.harmonicType === 'base_accel') && (
              <>
                <circle cx={gx - 105} cy={baseY + 22} r={5.5} className="fill-[#007AFF]" />
                <circle cx={gx} cy={baseY + 22} r={5.5} className="fill-[#007AFF]" />
                <circle cx={gx + 105} cy={baseY + 22} r={5.5} className="fill-[#007AFF]" />
                <line x1={80} y1={baseY + 28} x2={560} y2={baseY + 28} className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="2" />
              </>
            )}
            {/* Ground hatch */}
            {Array.from({ length: 14 }).map((_, i) => (
              <line
                key={i}
                x1={gx - 142 + i * 22}
                y1={baseY + 16}
                x2={gx - 150 + i * 22}
                y2={baseY + 24}
                stroke="#64748b"
                strokeWidth="1"
                strokeOpacity={wb === 'sdof_free_harmonic' && state.harmonicType !== 'base_accel' ? 0.7 : 0.25}
              />
            ))}
          </g>

          {/* Left & Right Flexible Columns */}
          <path
            d={colPath(colLx, topLx)}
            fill="none"
            stroke={isYieldingNow ? '#e11d48' : '#1F4E75'}
            className={isYieldingNow ? '' : 'dark:stroke-sky-400'}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d={colPath(colRx, topRx)}
            fill="none"
            stroke={isYieldingNow ? '#e11d48' : '#1F4E75'}
            className={isYieldingNow ? '' : 'dark:stroke-sky-400'}
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* Inelastic Plastic Hinges (Ch. 7) */}
          {wb === 'inelastic_sdof' && (
            <g>
              {[
                [colLx, baseY - 6],
                [colRx, baseY - 6],
                [topLx, roofY + 8],
                [topRx, roofY + 8],
              ].map(([hx, hy], i) => (
                <circle
                  key={i}
                  cx={hx}
                  cy={hy}
                  r={isYieldingNow ? 9 : 5.5}
                  fill={isYieldingNow ? '#f43f5e' : '#007AFF'}
                  fillOpacity={isYieldingNow ? 0.85 : 0.45}
                  stroke="#fff"
                  strokeWidth="1.5"
                />
              ))}
            </g>
          )}

          {/* Equivalent Spring & Viscous Dashpot Visualized on Side */}
          <g>
            {/* Fixed wall on left for schematic spring+damper */}
            <line x1={gx - 150} y1={roofY - 12} x2={gx - 150} y2={roofY + 34} stroke="#64748b" strokeWidth="3" />
            <path
              d={springPath(gx - 150, roofY, topLx - 4, roofY, 7, 6)}
              fill="none"
              stroke="#0d9488"
              strokeWidth="2.2"
            />
            {/* Viscous Dashpot below spring */}
            <line x1={gx - 150} y1={roofY + 24} x2={gx - 110} y2={roofY + 24} stroke="#64748b" strokeWidth="2" />
            <rect x={gx - 112} y={roofY + 17} width={22} height={14} fill="none" stroke="#64748b" strokeWidth="2" />
            <line x1={topLx - 4} y1={roofY + 24} x2={gx - 101 + dispPx * 0.25} y2={roofY + 24} stroke="#007AFF" strokeWidth="2.4" />
            <line
              x1={gx - 101 + dispPx * 0.25}
              y1={roofY + 19}
              x2={gx - 101 + dispPx * 0.25}
              y2={roofY + 29}
              stroke="#007AFF"
              strokeWidth="3"
            />
            <text x={gx - 146} y={roofY - 16} fontSize="10" className="fill-teal-700 dark:fill-teal-400 font-mono">
              k, c
            </text>
          </g>

          {/* Lumped Mass Roof Slab */}
          <g>
            <rect
              x={topLx - 10}
              y={roofY - 18}
              width={colSpan + 20}
              height={26}
              rx={5}
              className="fill-[#173B59] dark:fill-[#1F4E75] stroke-[#007AFF]"
              strokeWidth="2"
            />
            <text
              x={(topLx + topRx) / 2}
              y={roofY - 1}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              className="fill-white font-mono"
            >
              {wb === 'eq_spectra' || wb === 'inelastic_sdof'
                ? `Tₙ = ${state.eqTn_s.toFixed(2)} s · ζ = ${(state.eqZeta * 100).toFixed(0)}%`
                : `m = ${state.sdofMass_ton.toFixed(0)} t`}
            </text>
          </g>

          {/* Displacement Dimension Arrow u(t) */}
          {Math.abs(dispPx) > 3 && (
            <g>
              <line
                x1={gx}
                y1={roofY - 36}
                x2={gx + dispPx}
                y2={roofY - 36}
                stroke="#007AFF"
                strokeWidth="2.4"
              />
              <polygon
                points={
                  dispPx > 0
                    ? `${gx + dispPx},${roofY - 36} ${gx + dispPx - 7},${roofY - 40} ${gx + dispPx - 7},${roofY - 32}`
                    : `${gx + dispPx},${roofY - 36} ${gx + dispPx + 7},${roofY - 40} ${gx + dispPx + 7},${roofY - 32}`
                }
                fill="#007AFF"
              />
              <text
                x={gx + dispPx / 2}
                y={roofY - 43}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                className="fill-[#0066D6] dark:fill-[#64B5FF] font-mono"
              >
                u = {curU_mm.toFixed(1)} mm
              </text>
            </g>
          )}

          {/* External Force / Seismic Inertia Arrow */}
          {Math.abs(forceArrowNorm) > 0.04 && (
            <g>
              {(() => {
                const len = clamp(Math.abs(forceArrowNorm) * 65, 14, 72);
                const dir = forceArrowNorm >= 0 ? 1 : -1;
                const xStart = topRx + 14;
                const xEnd = xStart + dir * len;
                return (
                  <>
                    <line x1={xStart} y1={roofY - 5} x2={xEnd} y2={roofY - 5} stroke="#e11d48" strokeWidth="3" />
                    <polygon
                      points={
                        dir > 0
                          ? `${xEnd},${roofY - 5} ${xEnd - 8},${roofY - 10} ${xEnd - 8},${roofY}`
                          : `${xEnd},${roofY - 5} ${xEnd + 8},${roofY - 10} ${xEnd + 8},${roofY}`
                      }
                      fill="#e11d48"
                    />
                    <text
                      x={xStart + 36}
                      y={roofY - 16}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="700"
                      className="fill-rose-600 dark:fill-rose-400 font-mono"
                    >
                      {curForceLabel}
                    </text>
                  </>
                );
              })()}
            </g>
          )}

          {/* Yielding Status Badge inside SVG */}
          {wb === 'inelastic_sdof' && (
            <text
              x={320}
              y={274}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              className={isYieldingNow ? 'fill-rose-600 dark:fill-rose-400' : 'fill-emerald-700 dark:fill-emerald-400'}
            >
              {isYieldingNow
                ? uiLang === 'fa'
                  ? '● مفصل پلاستیک فعال (جاری‌شدن غیرالاستیک)'
                  : '● PLASTIC YIELDING ACTIVE'
                : uiLang === 'fa'
                ? `حالت ارتجاعی / باربرداری | u_y = ${inel.uy_mm.toFixed(1)} mm`
                : `ELASTIC / UNLOADING | u_y = ${inel.uy_mm.toFixed(1)} mm`}
            </text>
          )}
        </svg>
      </div>
    );
  }

  // =========================================================================
  // B. SEISMIC CONTROL A/B/C 3-TWIN SHAKE TABLE (Ch. 20)
  // =========================================================================
  if (wb === 'pushover_control_ssi' && state.advancedSubLab === 'control_ab') {
    const idx = clamp(timeIdx, 0, control.t.length - 1);
    const maxRef = Math.max(
      15,
      control.fixed.roofDisp_mm,
      control.isolated.roofDisp_mm,
      control.tmd.roofDisp_mm
    );
    const nStories = state.stories.length;
    const baseY = 238;
    const topMargin = 54;
    const storyH = Math.min(34, (baseY - topMargin) / Math.max(1, nStories));

    const twins = [
      {
        cx: 118,
        title: uiLang === 'fa' ? '۱. پایه ثابت (مرجع)' : '1. Fixed-Base',
        dispMm: control.fixed.roofHistory_mm[idx] || 0,
        shear: control.fixed.baseShear_kN,
        drift: control.fixed.maxDriftPct,
        color: '#dc2626',
        kind: 'fixed' as const,
      },
      {
        cx: 320,
        title: uiLang === 'fa' ? '۲. جداسازی پایه (LRB)' : '2. Base-Isolated',
        dispMm: control.isolated.roofHistory_mm[idx] || 0,
        shear: control.isolated.baseShear_kN,
        drift: control.isolated.maxDriftPct,
        color: '#0d9488',
        kind: 'iso' as const,
      },
      {
        cx: 522,
        title: uiLang === 'fa' ? '۳. میراگر بام (TMD)' : '3. Roof TMD',
        dispMm: control.tmd.roofHistory_mm[idx] || 0,
        shear: control.tmd.baseShear_kN,
        drift: control.tmd.maxDriftPct,
        color: '#2563eb',
        kind: 'tmd' as const,
      },
    ];

    return (
      <div className="relative rounded-xl border border-slate-200 dark:border-[#243B4E] bg-slate-50/90 dark:bg-[#091521] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 dark:border-[#243B4E] bg-white/80 dark:bg-[#0E1E2E]/90">
          <span className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
            {uiLang === 'fa'
              ? 'میز لرزه همزمان سه‌گانه: مقایسه پایه‌ثابت، جداساز پایه و TMD (فصل ۲۰ چوپرا)'
              : 'Simultaneous 3-Twin Shake Table: Fixed vs. Base-Isolated vs. Roof TMD (Ch. 20)'}
          </span>
          <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300" dir="ltr">
            t = {(control.t[idx] || 0).toFixed(2)} s · {uiLang === 'fa' ? rha.record.nameFa : rha.record.nameEn}
          </span>
        </div>

        <svg viewBox="0 0 640 295" className="w-full h-[265px] sm:h-[290px] block select-none">
          <rect width="640" height="295" fill="url(#chopraGrid)" />
          <line x1="20" y1={baseY + 8} x2="620" y2={baseY + 8} stroke="#64748b" strokeWidth="2.5" />

          {twins.map((tw) => {
            const roofPx = clamp((tw.dispMm / maxRef) * 34, -38, 38);
            const isoBasePx = tw.kind === 'iso' ? roofPx * 0.85 : 0;
            const superPx = tw.kind === 'iso' ? roofPx * 0.15 : roofPx;
            const halfW = 34;

            return (
              <g key={tw.kind}>
                {/* Title */}
                <text
                  x={tw.cx}
                  y={22}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="700"
                  fill={tw.color}
                >
                  {tw.title}
                </text>

                {/* Base Isolator LRB pads */}
                {tw.kind === 'iso' && (
                  <g>
                    <line
                      x1={tw.cx - halfW}
                      y1={baseY + 6}
                      x2={tw.cx - halfW + isoBasePx}
                      y2={baseY - 8}
                      stroke="#0d9488"
                      strokeWidth="7"
                      strokeLinecap="round"
                    />
                    <line
                      x1={tw.cx + halfW}
                      y1={baseY + 6}
                      x2={tw.cx + halfW + isoBasePx}
                      y2={baseY - 8}
                      stroke="#0d9488"
                      strokeWidth="7"
                      strokeLinecap="round"
                    />
                    <rect
                      x={tw.cx - halfW - 6 + isoBasePx}
                      y={baseY - 14}
                      width={halfW * 2 + 12}
                      height={7}
                      rx={2}
                      fill="#0f766e"
                    />
                  </g>
                )}

                {/* Stories */}
                {Array.from({ length: nStories }).map((_, sIdx) => {
                  const yBot = (tw.kind === 'iso' ? baseY - 14 : baseY + 6) - sIdx * storyH;
                  const yTop = yBot - storyH;
                  const fBot = Math.sin((sIdx / nStories) * (Math.PI / 2));
                  const fTop = Math.sin(((sIdx + 1) / nStories) * (Math.PI / 2));
                  const xBot = tw.cx + isoBasePx + superPx * fBot;
                  const xTop = tw.cx + isoBasePx + superPx * fTop;
                  return (
                    <g key={sIdx}>
                      <line x1={xBot - halfW} y1={yBot} x2={xTop - halfW} y2={yTop} stroke={tw.color} strokeWidth="2.6" />
                      <line x1={xBot + halfW} y1={yBot} x2={xTop + halfW} y2={yTop} stroke={tw.color} strokeWidth="2.6" />
                      <rect
                        x={xTop - halfW - 3}
                        y={yTop - 3}
                        width={halfW * 2 + 6}
                        height={6}
                        rx={1.5}
                        fill={tw.color}
                      />
                    </g>
                  );
                })}

                {/* Roof TMD Block (oscillating out of phase) */}
                {tw.kind === 'tmd' && (
                  <g>
                    {(() => {
                      const yRoof = baseY + 6 - nStories * storyH;
                      const xRoof = tw.cx + superPx;
                      const xTmd = xRoof - superPx * 1.45;
                      return (
                        <>
                          <path d={springPath(xRoof - 22, yRoof - 12, xTmd - 10, yRoof - 12, 4, 4)} fill="none" stroke="#007AFF" strokeWidth="1.8" />
                          <rect x={xTmd - 12} y={yRoof - 22} width={24} height={15} rx={3} fill="#007AFF" stroke="#173B59" strokeWidth="1.5" />
                          <text x={xTmd} y={yRoof - 11.5} textAnchor="middle" fontSize="8" fontWeight="700" fill="#0f273b">
                            TMD
                          </text>
                        </>
                      );
                    })()}
                  </g>
                )}

                {/* Bottom Metrics */}
                <text x={tw.cx} y={baseY + 26} textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-800 dark:fill-slate-100 font-mono">
                  V_b = {tw.shear.toFixed(0)} kN
                </text>
                <text x={tw.cx} y={baseY + 42} textAnchor="middle" fontSize="10" className="fill-slate-500 dark:fill-slate-400 font-mono">
                  Drift = {tw.drift.toFixed(2)}%
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  // =========================================================================
  // C. CONTINUOUS BEAM & SOIL-STRUCTURE INTERACTION (Ch. 8, 17, 23)
  // =========================================================================
  if (wb === 'pushover_control_ssi' && state.advancedSubLab === 'continuous_ssi') {
    const modeIdx = clamp(state.selectedModeIndex, 0, 2);
    const activeCont = ssi.continuousModes[modeIdx] || ssi.continuousModes[0];
    const osc = Math.sin(animPhase);
    const baseY = 235;
    const beamTopY = 54;
    const beamH = baseY - beamTopY;

    // Continuous beam deflected coordinates
    const ptsExact = activeCont.shape
      .map((v, i) => {
        const y = baseY - (i / (activeCont.shape.length - 1)) * beamH;
        const x = 165 + v * osc * 48;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
    const ptsRayleigh = ssi.chosenShapeSamples
      .map((v, i) => {
        const y = baseY - (i / (ssi.chosenShapeSamples.length - 1)) * beamH;
        const x = 165 + v * osc * 48;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    // SSI Rocking & Swaying Schematic on Right
    const rockDeg = clamp((ssi.periodLengtheningRatio - 1) * 18, 2, 16) * osc;
    const swayPx = clamp((ssi.periodLengtheningRatio - 1) * 28, 3, 22) * osc;
    const ssiCx = 468;

    return (
      <div className="relative rounded-xl border border-slate-200 dark:border-[#243B4E] bg-slate-50/90 dark:bg-[#091521] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 dark:border-[#243B4E] bg-white/80 dark:bg-[#0E1E2E]/90">
          <span className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
            {uiLang === 'fa'
              ? 'تیر پیوسته اویلر-برنولی و اندرکنش خاک-سازه (فصول ۸، ۱۷ و ۲۳ چوپرا)'
              : 'Continuous Beam Modes (Ch. 8, 17) & Soil-Structure Interaction (Ch. 23)'}
          </span>
          <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300" dir="ltr">
            β_{activeCont.mode}L = {activeCont.betaL.toFixed(3)} · T̃/T = {ssi.periodLengtheningRatio.toFixed(3)}
          </span>
        </div>

        <svg viewBox="0 0 640 285" className="w-full h-[255px] sm:h-[275px] block select-none">
          <rect width="640" height="285" fill="url(#chopraGrid)" />
          <line x1={320} y1={16} x2={320} y2={272} stroke="#94a3b8" strokeOpacity="0.4" strokeDasharray="4 4" />

          {/* Left Panel: Continuous Cantilever + Rayleigh Overlay */}
          <text x={165} y={24} textAnchor="middle" fontSize="11.5" fontWeight="700" className="fill-[#173B59] dark:fill-sky-300">
            {uiLang === 'fa' ? `مود ${activeCont.mode} پیوسته vs رایلی ψ(x)` : `Exact Mode ${activeCont.mode} vs Rayleigh ψ(x)`}
          </text>
          <rect x={115} y={baseY} width={100} height={12} rx={2} className="fill-slate-700 dark:fill-slate-600" />
          <line x1={165} y1={baseY} x2={165} y2={beamTopY} stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1.2" />
          <polyline points={ptsRayleigh} fill="none" stroke="#007AFF" strokeWidth="2.4" strokeDasharray="5 3" />
          <polyline points={ptsExact} fill="none" stroke="#0d9488" strokeWidth="4" strokeLinecap="round" />
          <text x={165} y={268} textAnchor="middle" fontSize="10" className="fill-slate-600 dark:fill-slate-300 font-mono">
            ω_Rayleigh err: +{Math.abs(ssi.rayleighErrorPct).toFixed(2)}% (Upper Bound)
          </text>

          {/* Right Panel: SSI Foundation Rocking + Soil Springs */}
          <text x={ssiCx} y={24} textAnchor="middle" fontSize="11.5" fontWeight="700" className="fill-[#173B59] dark:fill-amber-300">
            {uiLang === 'fa' ? 'مدل گهواره‌ای و انتقالی خاک-سازه (SSI)' : 'Veletsos Flexible-Base SSI Rocking'}
          </text>
          {/* Soft soil half-space */}
          <rect x={355} y={baseY + 2} width={226} height={36} rx={6} fill="#0066D6" fillOpacity="0.16" stroke="#007AFF" strokeOpacity="0.4" />
          {/* Soil springs k_x and k_theta */}
          <path d={springPath(370, baseY - 2, ssiCx - 48 + swayPx, baseY - 2, 5, 4)} fill="none" stroke="#007AFF" strokeWidth="1.8" />
          <path d={springPath(ssiCx - 35, baseY + 24, ssiCx - 35 + swayPx, baseY + 4, 4, 4)} fill="none" stroke="#007AFF" strokeWidth="1.8" />
          <path d={springPath(ssiCx + 35, baseY + 24, ssiCx + 35 + swayPx, baseY + 4, 4, 4)} fill="none" stroke="#007AFF" strokeWidth="1.8" />

          {/* Rocking Foundation + Superstructure */}
          <g transform={`translate(${ssiCx + swayPx}, ${baseY}) rotate(${rockDeg})`}>
            <rect x={-50} y={-8} width={100} height={12} rx={2} className="fill-slate-700 dark:fill-slate-500" />
            <line x1={-28} y1={-8} x2={-28} y2={-130} stroke="#1F4E75" className="dark:stroke-sky-400" strokeWidth="4" />
            <line x1={28} y1={-8} x2={28} y2={-130} stroke="#1F4E75" className="dark:stroke-sky-400" strokeWidth="4" />
            <rect x={-36} y={-144} width={72} height={22} rx={4} className="fill-[#173B59] dark:fill-[#1F4E75] stroke-[#007AFF]" strokeWidth="2" />
            <text x={0} y={-129} textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff" className="font-mono">
              T̃={ssi.tFlexible_s.toFixed(2)}s
            </text>
          </g>
          <text x={ssiCx} y={276} textAnchor="middle" fontSize="10" className="fill-slate-600 dark:fill-slate-300 font-mono">
            Vs={state.ssiVs_ms} m/s · k_x={(ssi.kx_kNm / 1e6).toFixed(2)} GN/m · ζ̃={(ssi.effectiveSystemZeta * 100).toFixed(1)}%
          </text>
        </svg>
      </div>
    );
  }

  // =========================================================================
  // D. MDOF BUILDING ELEVATION STAGE (mdof_modal, mdof_rha_rsa, pushover)
  // =========================================================================
  const nStories = state.stories.length;
  const activeMode = modal.modes[clamp(state.selectedModeIndex, 0, modal.modes.length - 1)] || modal.modes[0];
  const baseY = 266;
  const topY = 42;
  const availH = baseY - topY - (modal.hasBaseIsolator ? 22 : 0) - (modal.hasRoofTmd ? 26 : 0);
  const storyH = Math.min(44, availH / Math.max(1, nStories));
  const cx = 240;
  const halfW = 68;

  // Determine lateral displacement px per DOF
  const dofDispsPx: number[] = new Array(modal.nDof).fill(0);
  let headerBadge = '';
  let yieldedStoriesSet = new Set<number>();

  if (wb === 'mdof_modal') {
    const osc = Math.sin(animPhase);
    const maxPhi = Math.max(1e-6, ...activeMode.phiRoofNorm.map(Math.abs));
    for (let j = 0; j < modal.nDof; j++) {
      dofDispsPx[j] = (activeMode.phiRoofNorm[j] / maxPhi) * 58 * osc;
    }
    headerBadge = `Mode ${activeMode.mode}: T = ${activeMode.period_s.toFixed(3)} s · M* = ${activeMode.effMassPct.toFixed(1)}%`;
  } else if (wb === 'mdof_rha_rsa') {
    const idx = clamp(timeIdx, 0, rha.t.length - 1);
    const maxU = Math.max(8, ...rha.envelope.map((e) => e.rhaDisp_mm));
    for (let j = 0; j < modal.nDof; j++) {
      dofDispsPx[j] = clamp(((rha.uDof_mm[j]?.[idx] ?? 0) / maxU) * 62, -72, 72);
    }
    headerBadge = `t = ${rha.t[idx].toFixed(2)} s · V_b(t) = ${(rha.baseShearHistory_kN[idx] ?? 0).toFixed(0)} kN`;
  } else {
    // Pushover mode
    const pIdx = clamp(pushoverStepIdx, 0, pushover.curve.length - 1);
    const pPt = pushover.curve[pIdx];
    yieldedStoriesSet = new Set(pPt.yieldedStories);
    const maxRoof = Math.max(20, pushover.curve[pushover.curve.length - 1].uRoof_mm);
    const frac = pPt.uRoof_mm / maxRoof;
    const structStart = modal.hasBaseIsolator ? 1 : 0;
    for (let s = 0; s < nStories; s++) {
      const f = Math.sin(((s + 1) / nStories) * (Math.PI / 2));
      dofDispsPx[structStart + s] = frac * 66 * f;
    }
    headerBadge = `Pushover: u_roof = ${pPt.uRoof_mm.toFixed(1)} mm · V_b = ${pPt.baseShear_kN.toFixed(0)} kN`;
  }

  const structStart = modal.hasBaseIsolator ? 1 : 0;
  const isoDispPx = modal.hasBaseIsolator ? dofDispsPx[0] : 0;
  const structBaseY = modal.hasBaseIsolator ? baseY - 18 : baseY;

  return (
    <div className="relative rounded-xl border border-slate-200 dark:border-[#243B4E] bg-slate-50/90 dark:bg-[#091521] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 dark:border-[#243B4E] bg-white/80 dark:bg-[#0E1E2E]/90">
        <span className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
          {wb === 'mdof_modal'
            ? uiLang === 'fa'
              ? 'نمای تعاملی ساختمان و انیمیشن شکل مود (برای ویرایش روی هر طبقه کلیک کنید)'
              : 'Interactive Building & Mode-Shape Stage (Click Any Floor to Edit)'
            : wb === 'mdof_rha_rsa'
            ? uiLang === 'fa'
              ? 'نوسان زنده تاریخچه زمانی زلزله (RHA) و نقشه حرارتی دریفت طبقات'
              : 'Live Earthquake Time-History Building Sway & Story Drift Heatmap'
            : uiLang === 'fa'
            ? 'تحلیل پوش‌آور غیرخطی و توالی تشکیل مفاصل پلاستیک (فصل ۱۹ چوپرا)'
            : 'Nonlinear Modal Pushover & Plastic Hinge Sequence (Ch. 19)'}
        </span>
        <span className="font-mono text-[11px] font-semibold text-[#173B59] dark:text-slate-200 tabular-nums" dir="ltr">
          {headerBadge}
        </span>
      </div>

      <svg viewBox="0 0 640 302" className="w-full h-[275px] sm:h-[305px] block select-none">
        <rect width="640" height="302" fill="url(#chopraGrid)" />

        {/* Ground foundation line */}
        <rect x={cx - halfW - 36} y={baseY} width={halfW * 2 + 72} height={14} rx={3} className="fill-slate-700 dark:fill-slate-600" />
        <line x1={cx} y1={24} x2={cx} y2={baseY} stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1" />

        {/* Base Isolation Pads if enabled */}
        {modal.hasBaseIsolator && (
          <g>
            <line x1={cx - halfW} y1={baseY} x2={cx - halfW + isoDispPx} y2={structBaseY + 6} stroke="#0d9488" strokeWidth="9" strokeLinecap="round" />
            <line x1={cx + halfW} y1={baseY} x2={cx + halfW + isoDispPx} y2={structBaseY + 6} stroke="#0d9488" strokeWidth="9" strokeLinecap="round" />
            <rect
              x={cx - halfW - 10 + isoDispPx}
              y={structBaseY}
              width={halfW * 2 + 20}
              height={8}
              rx={2}
              fill="#0f766e"
            />
            <text x={cx - halfW - 18} y={baseY - 4} textAnchor="end" fontSize="9.5" fontWeight="700" className="fill-teal-700 dark:fill-teal-400 font-mono">
              LRB
            </text>
          </g>
        )}

        {/* Stories (Bottom = Story 1, Top = Story N) */}
        {state.stories.map((st, sIdx) => {
          const dofIdx = structStart + sIdx;
          const yBot = structBaseY - sIdx * storyH;
          const yTop = yBot - storyH;
          const xBot = cx + (sIdx === 0 ? isoDispPx : dofDispsPx[dofIdx - 1]);
          const xTop = cx + dofDispsPx[dofIdx];
          const isSelected = selectedStoryIdx === sIdx;
          const isYielded = yieldedStoriesSet.has(sIdx + 1);
          const envRow = rha.envelope[dofIdx];
          const driftPct = envRow?.rhaDriftPct ?? 0;

          let colColor = '#1F4E75';
          if (wb === 'mdof_rha_rsa') {
            colColor = driftPct > 2.0 ? '#e11d48' : driftPct > 1.0 ? '#007AFF' : '#0d9488';
          } else if (isYielded) {
            colColor = '#e11d48';
          } else if (isSelected) {
            colColor = '#007AFF';
          }

          const colCurve = (bx: number, tx: number) =>
            `M ${bx} ${yBot} C ${bx} ${yBot - storyH * 0.35}, ${tx} ${yTop + storyH * 0.35}, ${tx} ${yTop}`;

          return (
            <g
              key={st.id}
              onClick={() => onSelectStory(sIdx)}
              className="cursor-pointer"
            >
              {/* Clickable Story Hit Area */}
              <rect
                x={Math.min(xBot, xTop) - halfW - 6}
                y={yTop}
                width={halfW * 2 + Math.abs(xTop - xBot) + 12}
                height={storyH}
                fill={isSelected ? '#007AFF' : 'transparent'}
                fillOpacity={isSelected ? 0.12 : 0}
              />

              {/* Columns */}
              <path d={colCurve(xBot - halfW, xTop - halfW)} fill="none" stroke={colColor} strokeWidth={isSelected ? 5 : 3.8} strokeLinecap="round" />
              <path d={colCurve(xBot + halfW, xTop + halfW)} fill="none" stroke={colColor} strokeWidth={isSelected ? 5 : 3.8} strokeLinecap="round" />

              {/* Plastic Hinges in Pushover */}
              {isYielded && (
                <>
                  <circle cx={xBot - halfW} cy={yBot - 3} r={5.5} fill="#f43f5e" stroke="#fff" strokeWidth="1.2" />
                  <circle cx={xBot + halfW} cy={yBot - 3} r={5.5} fill="#f43f5e" stroke="#fff" strokeWidth="1.2" />
                  <circle cx={xTop - halfW} cy={yTop + 4} r={5.5} fill="#f43f5e" stroke="#fff" strokeWidth="1.2" />
                  <circle cx={xTop + halfW} cy={yTop + 4} r={5.5} fill="#f43f5e" stroke="#fff" strokeWidth="1.2" />
                </>
              )}

              {/* Floor Slab */}
              <rect
                x={xTop - halfW - 6}
                y={yTop - 5}
                width={halfW * 2 + 12}
                height={10}
                rx={2.5}
                className={isSelected ? 'fill-[#007AFF]' : 'fill-[#173B59] dark:fill-[#1F4E75]'}
                stroke={isSelected ? '#fff' : '#007AFF'}
                strokeWidth={isSelected ? 1.5 : 0.8}
              />

              {/* Floor Label & Mass/Stiffness Tag */}
              <text
                x={xTop}
                y={yTop + 2.5}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="700"
                fill="#ffffff"
                className="font-mono pointer-events-none"
              >
                F{sIdx + 1} · {st.mass_ton}t
              </text>
              <text
                x={cx - halfW - 18}
                y={(yBot + yTop) / 2 + 3}
                textAnchor="end"
                fontSize="9.5"
                className="fill-slate-500 dark:fill-slate-400 font-mono"
              >
                k={Math.round(st.stiffness_kNm / 1000)}k
              </text>
            </g>
          );
        })}

        {/* Roof TMD if enabled */}
        {modal.hasRoofTmd && (
          <g>
            {(() => {
              const tmdIdx = modal.nDof - 1;
              const roofY = structBaseY - nStories * storyH;
              const roofX = cx + dofDispsPx[tmdIdx - 1];
              const tmdX = cx + dofDispsPx[tmdIdx];
              return (
                <>
                  <path d={springPath(roofX - 42, roofY - 14, tmdX - 14, roofY - 14, 5, 4)} fill="none" stroke="#007AFF" strokeWidth="2" />
                  <rect x={tmdX - 18} y={roofY - 24} width={36} height={18} rx={3} fill="#007AFF" stroke="#173B59" strokeWidth="1.5" />
                  <text x={tmdX} y={roofY - 12} textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f273b" className="font-mono">
                    TMD
                  </text>
                </>
              );
            })()}
          </g>
        )}

        {/* RIGHT SIDE PANEL: Mode-Shape Profile OR Drift / Shear Bar Profile */}
        <g>
          <rect
            x={425}
            y={20}
            width={198}
            height={264}
            rx={10}
            className="fill-white/85 dark:fill-[#0E1E2E]/85 stroke-slate-200 dark:stroke-[#243B4E]"
          />
          <text x={524} y={38} textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-[#173B59] dark:fill-[#64B5FF]">
            {wb === 'mdof_modal'
              ? uiLang === 'fa'
                ? `پروفیل شکل مود φ_${activeMode.mode}`
                : `Mode Shape Profile φ_${activeMode.mode}`
              : wb === 'mdof_rha_rsa'
              ? uiLang === 'fa'
                ? 'پروفیل دریفت طبقات (%)'
                : 'Story Drift Ratio Profile (%)'
              : uiLang === 'fa'
              ? 'وضعیت تسلیم طبقات'
              : 'Story Yielding Status'}
          </text>

          {/* Zero Axis inside Right Panel */}
          {wb === 'mdof_modal' ? (
            <>
              <line x1={524} y1={48} x2={524} y2={baseY} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />
              {(() => {
                const maxPhi = Math.max(1e-6, ...activeMode.phiRoofNorm.map(Math.abs));
                const pts: string[] = [`524,${baseY}`];
                const dots: { x: number; y: number; val: number }[] = [];
                for (let j = 0; j < modal.nDof; j++) {
                  const y =
                    modal.hasBaseIsolator && j === 0
                      ? structBaseY + 4
                      : modal.hasRoofTmd && j === modal.nDof - 1
                      ? structBaseY - nStories * storyH - 14
                      : structBaseY - (j - structStart + 1) * storyH;
                  const x = 524 + (activeMode.phiRoofNorm[j] / maxPhi) * 66;
                  pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
                  dots.push({ x, y, val: activeMode.phiRoofNorm[j] });
                }
                return (
                  <>
                    <polyline points={pts.join(' ')} fill="none" stroke="#0d9488" strokeWidth="2.8" />
                    {dots.map((d, idx) => (
                      <g key={idx}>
                        <circle cx={d.x} cy={d.y} r={4} fill="#007AFF" stroke="#173B59" strokeWidth="1.2" />
                        <text
                          x={d.x + (d.val >= 0 ? 7 : -7)}
                          y={d.y + 3}
                          textAnchor={d.val >= 0 ? 'start' : 'end'}
                          fontSize="8.5"
                          className="fill-slate-600 dark:fill-slate-300 font-mono"
                        >
                          {d.val.toFixed(2)}
                        </text>
                      </g>
                    ))}
                  </>
                );
              })()}
            </>
          ) : (
            <>
              {/* Story Drift horizontal bars */}
              {state.stories.map((st, sIdx) => {
                const dofIdx = structStart + sIdx;
                const yMid = structBaseY - (sIdx + 0.5) * storyH;
                const val =
                  wb === 'mdof_rha_rsa'
                    ? rha.envelope[dofIdx]?.rhaDriftPct ?? 0
                    : pushover.finalStoryDriftsPct[sIdx] ?? 0;
                const maxBar = Math.max(2.5, rha.maxDriftRatioPct * 1.15);
                const wBar = clamp((val / maxBar) * 112, 3, 118);
                const barColor =
                  wb === 'pushover_control_ssi'
                    ? yieldedStoriesSet.has(sIdx + 1)
                      ? '#e11d48'
                      : '#0d9488'
                    : val > 2.0
                    ? '#e11d48'
                    : val > 1.0
                    ? '#007AFF'
                    : '#0d9488';
                return (
                  <g key={st.id}>
                    <text x={450} y={yMid + 3} textAnchor="end" fontSize="9" className="fill-slate-500 dark:fill-slate-400 font-mono">
                      F{sIdx + 1}
                    </text>
                    <rect x={456} y={yMid - 6} width={wBar} height={12} rx={2} fill={barColor} />
                    <text x={460 + wBar} y={yMid + 3} fontSize="9" fontWeight="700" className="fill-slate-700 dark:fill-slate-200 font-mono">
                      {val.toFixed(2)}%
                    </text>
                  </g>
                );
              })}
              {/* 2% Code Drift Reference Line */}
              {wb === 'mdof_rha_rsa' && (
                <>
                  {(() => {
                    const maxBar = Math.max(2.5, rha.maxDriftRatioPct * 1.15);
                    const x2 = 456 + (2.0 / maxBar) * 112;
                    return (
                      <g>
                        <line x1={x2} y1={50} x2={x2} y2={baseY} stroke="#e11d48" strokeDasharray="3 3" strokeWidth="1.2" />
                        <text x={x2} y={276} textAnchor="middle" fontSize="8.5" className="fill-rose-600 dark:fill-rose-400 font-mono">
                          2.0% Limit
                        </text>
                      </g>
                    );
                  })()}
                </>
              )}
            </>
          )}
        </g>
      </svg>
    </div>
  );
};
