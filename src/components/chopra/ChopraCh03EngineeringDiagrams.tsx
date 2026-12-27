import React, { memo, useMemo } from 'react';
import {
  CH03_DIAGRAM_SPECS,
  type Ch03DiagramId,
} from '../../data/faculties/fac07/chopra_ch03_textbook_core';
import {
  computeHalfPowerBandwidth,
  computeHarmonicMetrics,
  computePeriodicSDOFResponse,
  simulateHarmonicTimeHistory,
} from '../../lib/chopra/chopra_ch03_textbook_physics';
import { RichMathText } from '../lesson/TextbookMath';

function springPolyline(x1: number, y: number, x2: number, coils = 6, amp = 7): string {
  const lead = 8;
  const body = x2 - x1 - 2 * lead;
  const pts: string[] = [`${x1},${y}`, `${x1 + lead},${y}`];
  for (let i = 0; i < coils; i++) {
    const px = x1 + lead + ((i + 0.5) / coils) * body;
    const py = y + (i % 2 === 0 ? -amp : amp);
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  pts.push(`${x2 - lead},${y}`, `${x2},${y}`);
  return pts.join(' ');
}

const DiagramSvgRenderer: React.FC<{ id: Ch03DiagramId }> = memo(({ id }) => {
  const curves = useMemo(() => {
    const rGrid: number[] = [];
    for (let i = 0; i <= 140; i++) rGrid.push((i / 140) * 3.0);

    const buildPath = (fn: (r: number) => number, x0: number, w: number, yBottom: number, h: number, yMax: number, rMax = 3.0) => {
      const segs: string[] = [];
      let penDown = false;
      for (const r of rGrid) {
        if (r > rMax) break;
        const val = fn(r);
        if (!Number.isFinite(val) || val > yMax * 1.08) {
          penDown = false;
          continue;
        }
        const x = x0 + (r / rMax) * w;
        const y = yBottom - (Math.min(yMax, Math.max(0, val)) / yMax) * h;
        segs.push(`${penDown ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`);
        penDown = true;
      }
      return segs.join(' ');
    };
    return { buildPath };
  }, []);

  switch (id) {
    case 'msd_harmonic_model': {
      const wavePts: string[] = [];
      for (let i = 0; i <= 90; i++) {
        const u = i / 90;
        const x = 250 + u * 230;
        const y = 108 - 44 * Math.sin(u * 4 * Math.PI);
        wavePts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return (
        <svg viewBox="0 0 510 210" className="w-full h-auto" role="img" aria-label="SDOF harmonic excitation diagram">
          <rect x="6" y="6" width="498" height="198" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1" />
          {/* Left: MSD rig */}
          <text x="115" y="24" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
            (a) SDOF Oscillator
          </text>
          <rect x="24" y="54" width="12" height="104" className="fill-slate-300 dark:fill-slate-600" />
          <line x1="36" y1="54" x2="36" y2="158" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
          <polyline points={springPolyline(36, 84, 118, 6, 8)} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
          <text x="76" y="70" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-mono font-bold">k</text>
          {/* Damper */}
          <line x1="36" y1="132" x2="72" y2="132" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" />
          <path d="M 72 122 L 94 122 L 94 142 L 72 142" fill="none" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" />
          <line x1="82" y1="125" x2="82" y2="139" className="stroke-emerald-700 dark:stroke-emerald-300" strokeWidth="2.2" />
          <line x1="82" y1="132" x2="118" y2="132" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" />
          <text x="76" y="155" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-mono font-bold">c</text>
          {/* Mass */}
          <rect x="118" y="68" width="56" height="78" rx="8" className="fill-sky-600/15 dark:fill-sky-400/20 stroke-sky-700 dark:stroke-sky-300" strokeWidth="2" />
          <text x="146" y="111" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-mono font-bold">m</text>
          <circle cx="131" cy="152" r="5" className="fill-slate-400 dark:fill-slate-500" />
          <circle cx="161" cy="152" r="5" className="fill-slate-400 dark:fill-slate-500" />
          <line x1="36" y1="158" x2="215" y2="158" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.5" />
          {/* External Force arrow */}
          <line x1="176" y1="106" x2="218" y2="106" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.5" />
          <polygon points="222,106 213,101 213,111" className="fill-rose-600 dark:fill-rose-400" />
          <text x="198" y="96" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[9.5px] font-mono font-bold">p(t)</text>
          <line x1="146" y1="48" x2="172" y2="48" className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="1.6" />
          <polygon points="176,48 169,44 169,52" className="fill-slate-700 dark:fill-slate-200" />
          <text x="160" y="42" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-mono">u(t)</text>

          {/* Right: Harmonic force vs time */}
          <text x="366" y="24" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
            (b) Harmonic Force p(t) = F₀ sin(ωt)
          </text>
          <line x1="250" y1="44" x2="250" y2="174" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.2" />
          <line x1="244" y1="108" x2="488" y2="108" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.2" />
          <polyline points={wavePts.join(' ')} fill="none" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.2" />
          {/* Amplitude F0 */}
          <line x1="278.75" y1="108" x2="278.75" y2="64" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x="288" y="84" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-mono font-bold">F₀</text>
          {/* Period Tf */}
          <line x1="250" y1="162" x2="365" y2="162" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.6" />
          <line x1="365" y1="108" x2="365" y2="168" className="stroke-emerald-600/60" strokeDasharray="3 2" />
          <text x="307" y="176" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[9.5px] font-mono font-bold">
            T_f = 2π / ω
          </text>
          <text x="484" y="121" textAnchor="end" className="fill-slate-500 text-[9px] font-mono">t (s)</text>
        </svg>
      );
    }

    case 'input_output_phase': {
      const sim = simulateHarmonicTimeHistory({ omegaN: 6, r: 0.72, zeta: 0.08, duration: 4.5, steps: 140 });
      const x0 = 42;
      const w = 440;
      const midY = 112;
      const scaleY = 26;
      const toPts = (fn: (s: typeof sim[number]) => number) =>
        sim
          .map((s, idx) => `${(x0 + (idx / (sim.length - 1)) * w).toFixed(1)},${(midY - fn(s) * scaleY).toFixed(1)}`)
          .join(' ');
      return (
        <svg viewBox="0 0 510 215" className="w-full h-auto" role="img" aria-label="Transient steady-state and phase lag chart">
          <rect x="6" y="6" width="498" height="203" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          <line x1={x0} y1="28" x2={x0} y2="190" className="stroke-slate-400" strokeWidth="1.2" />
          <line x1={x0} y1={midY} x2={x0 + w} y2={midY} className="stroke-slate-400" strokeWidth="1.2" />
          <rect x={x0} y="30" width="175" height="158" className="fill-amber-400/10" />
          <text x={x0 + 88} y="43" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-bold">Transient Zone (u_c + u_p)</text>
          <text x={x0 + 310} y="43" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-bold">Steady-State Zone (lag φ/ω)</text>
          <polyline points={toPts((s) => s.forceNorm * 1.1)} fill="none" className="stroke-rose-500/80" strokeWidth="1.5" strokeDasharray="4 3" />
          <polyline points={toPts((s) => s.uTransient)} fill="none" className="stroke-amber-500" strokeWidth="1.5" strokeDasharray="2 2" />
          <polyline points={toPts((s) => s.uTotal)} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.3" />
          <text x="52" y="202" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-mono">― Total u(t)/u_st</text>
          <text x="180" y="202" className="fill-amber-700 dark:fill-amber-300 text-[9px] font-mono">··· Transient u_c(t)</text>
          <text x="320" y="202" className="fill-rose-600 dark:fill-rose-400 text-[9px] font-mono">--- Input sin(ωt)</text>
        </svg>
      );
    }

    case 'undamped_resonance': {
      const sSub = simulateHarmonicTimeHistory({ omegaN: 6, r: 0.5, zeta: 0, duration: 4.0, steps: 90 });
      const sRes = simulateHarmonicTimeHistory({ omegaN: 6, r: 1.0, zeta: 0, duration: 4.0, steps: 110 });
      const sSup = simulateHarmonicTimeHistory({ omegaN: 6, r: 2.0, zeta: 0, duration: 4.0, steps: 90 });
      const panel = (
        sim: typeof sSub,
        ox: number,
        title: string,
        yScale: number,
        colorCls: string,
        drawEnv = false
      ) => {
        const pw = 148;
        const mid = 114;
        const pts = sim
          .map((s, i) => `${(ox + (i / (sim.length - 1)) * pw).toFixed(1)},${(mid - s.uTotal * yScale).toFixed(1)}`)
          .join(' ');
        return (
          <g key={title}>
            <rect x={ox - 4} y="24" width={pw + 8} height="168" rx="8" className="fill-white/80 dark:fill-slate-950/60 stroke-slate-200 dark:stroke-slate-700" />
            <text x={ox + pw / 2} y="39" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[9.5px] font-bold">{title}</text>
            <line x1={ox} y1={mid} x2={ox + pw} y2={mid} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
            {drawEnv && (
              <>
                <line x1={ox} y1={mid} x2={ox + pw} y2={mid - 12 * yScale} className="stroke-rose-500/70" strokeDasharray="4 3" strokeWidth="1.2" />
                <line x1={ox} y1={mid} x2={ox + pw} y2={mid + 12 * yScale} className="stroke-rose-500/70" strokeDasharray="4 3" strokeWidth="1.2" />
              </>
            )}
            <polyline points={pts} fill="none" className={colorCls} strokeWidth="1.8" />
          </g>
        );
      };
      return (
        <svg viewBox="0 0 510 205" className="w-full h-auto" role="img" aria-label="Undamped harmonic regimes">
          <rect x="4" y="4" width="502" height="197" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          {panel(sSub, 16, 'r = 0.5 (In-Phase, φ=0°)', 18, 'stroke-sky-600 dark:stroke-sky-400')}
          {panel(sRes, 181, 'r = 1.0 (Linear Growth)', 4.5, 'stroke-rose-600 dark:stroke-rose-400', true)}
          {panel(sSup, 346, 'r = 2.0 (Out-of-Phase, 180°)', 32, 'stroke-emerald-600 dark:stroke-emerald-400')}
        </svg>
      );
    }

    case 'dmf_curves': {
      const zetas = [
        { z: 0, cls: 'stroke-slate-400 dark:stroke-slate-500', dash: '4 3', lbl: 'ζ=0' },
        { z: 0.05, cls: 'stroke-rose-600 dark:stroke-rose-400', dash: '', lbl: 'ζ=0.05' },
        { z: 0.1, cls: 'stroke-amber-600 dark:stroke-amber-400', dash: '', lbl: 'ζ=0.10' },
        { z: 0.2, cls: 'stroke-sky-600 dark:stroke-sky-400', dash: '', lbl: 'ζ=0.20' },
        { z: 0.4, cls: 'stroke-emerald-600 dark:stroke-emerald-400', dash: '', lbl: 'ζ=0.40' },
        { z: 0.707, cls: 'stroke-indigo-600 dark:stroke-indigo-400', dash: '', lbl: 'ζ=0.707' },
      ];
      const x0 = 46;
      const w = 425;
      const yB = 186;
      const h = 152;
      const yMax = 5.5;
      return (
        <svg viewBox="0 0 510 220" className="w-full h-auto" role="img" aria-label="Dynamic Magnification Factor Rd curves">
          <rect x="4" y="4" width="502" height="212" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          {[0, 1, 2, 3, 4, 5].map((yv) => {
            const y = yB - (yv / yMax) * h;
            return (
              <g key={yv}>
                <line x1={x0} y1={y} x2={x0 + w} y2={y} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />
                <text x={x0 - 8} y={y + 3} textAnchor="end" className="fill-slate-500 text-[9px] font-mono">{yv}</text>
              </g>
            );
          })}
          {[0, 0.5, 1, 1.5, 2, 2.5, 3].map((rv) => {
            const x = x0 + (rv / 3) * w;
            return (
              <g key={rv}>
                <line x1={x} y1={yB - h} x2={x} y2={yB} className={rv === 1 ? 'stroke-rose-400/70' : 'stroke-slate-200 dark:stroke-slate-800'} strokeDasharray={rv === 1 ? '4 3' : ''} />
                <text x={x} y={yB + 14} textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">{rv}</text>
              </g>
            );
          })}
          {zetas.map((item) => (
            <path
              key={item.z}
              d={curves.buildPath((r) => computeHarmonicMetrics(r, item.z).Rd, x0, w, yB, h, yMax, 3)}
              fill="none"
              className={item.cls}
              strokeWidth={item.z === 0.05 || item.z === 0.2 ? 2.2 : 1.7}
              strokeDasharray={item.dash}
            />
          ))}
          <text x={x0 + w / 2} y="212" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">Frequency Ratio r = ω / ω_n</text>
          <text x="15" y="112" textAnchor="middle" transform="rotate(-90 15 112)" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">R_d = U / u_st</text>
          {/* Legend */}
          <text x="335" y="42" className="fill-rose-600 dark:fill-rose-400 text-[9px] font-mono font-bold">ζ=0.05 (peak 10.0)</text>
          <text x="335" y="56" className="fill-amber-600 dark:fill-amber-400 text-[9px] font-mono font-bold">ζ=0.10 (peak 5.03)</text>
          <text x="335" y="70" className="fill-sky-600 dark:fill-sky-400 text-[9px] font-mono font-bold">ζ=0.20 (peak 2.55)</text>
          <text x="335" y="84" className="fill-emerald-600 dark:fill-emerald-400 text-[9px] font-mono font-bold">ζ=0.40</text>
          <text x="335" y="98" className="fill-indigo-600 dark:fill-indigo-400 text-[9px] font-mono font-bold">ζ=0.707 (no peak)</text>
        </svg>
      );
    }

    case 'phase_angle_curves': {
      const zetas = [
        { z: 0.02, cls: 'stroke-rose-600 dark:stroke-rose-400', lbl: 'ζ=0.02' },
        { z: 0.1, cls: 'stroke-amber-600 dark:stroke-amber-400', lbl: 'ζ=0.10' },
        { z: 0.25, cls: 'stroke-sky-600 dark:stroke-sky-400', lbl: 'ζ=0.25' },
        { z: 0.707, cls: 'stroke-emerald-600 dark:stroke-emerald-400', lbl: 'ζ=0.707 (linear)' },
      ];
      const x0 = 48;
      const w = 425;
      const yB = 186;
      const h = 152;
      return (
        <svg viewBox="0 0 510 220" className="w-full h-auto" role="img" aria-label="Four-quadrant phase angle curves">
          <rect x="4" y="4" width="502" height="212" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          {[0, 45, 90, 135, 180].map((deg) => {
            const y = yB - (deg / 180) * h;
            return (
              <g key={deg}>
                <line x1={x0} y1={y} x2={x0 + w} y2={y} className={deg === 90 ? 'stroke-rose-400/70' : 'stroke-slate-200 dark:stroke-slate-800'} strokeDasharray={deg === 90 ? '4 3' : ''} />
                <text x={x0 - 6} y={y + 3} textAnchor="end" className="fill-slate-500 text-[9px] font-mono">{deg}°</text>
              </g>
            );
          })}
          {[0, 0.5, 1, 1.5, 2, 2.5, 3].map((rv) => {
            const x = x0 + (rv / 3) * w;
            return (
              <g key={rv}>
                <line x1={x} y1={yB - h} x2={x} y2={yB} className={rv === 1 ? 'stroke-rose-400/70' : 'stroke-slate-200 dark:stroke-slate-800'} strokeDasharray={rv === 1 ? '4 3' : ''} />
                <text x={x} y={yB + 14} textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">{rv}</text>
              </g>
            );
          })}
          {zetas.map((item) => (
            <path
              key={item.z}
              d={curves.buildPath((r) => computeHarmonicMetrics(r, item.z).phaseDeg, x0, w, yB, h, 180, 3)}
              fill="none"
              className={item.cls}
              strokeWidth="2"
            />
          ))}
          <circle cx={x0 + (1 / 3) * w} cy={yB - 0.5 * h} r="4.5" className="fill-rose-600 stroke-white" strokeWidth="1.5" />
          <text x={x0 + (1 / 3) * w + 10} y={yB - 0.5 * h + 14} className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-mono font-bold">
            Pivot (r=1, φ=90°)
          </text>
          <text x={x0 + w / 2} y="212" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">Frequency Ratio r = ω / ω_n</text>
          <text x="14" y="112" textAnchor="middle" transform="rotate(-90 14 112)" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">Phase Lag φ (deg)</text>
        </svg>
      );
    }

    case 'frf_tripartite': {
      const x0 = 52;
      const w = 420;
      const yB = 186;
      const h = 152;
      const logMinR = Math.log10(0.2);
      const logMaxR = Math.log10(5.0);
      const logMinY = Math.log10(0.05);
      const logMaxY = Math.log10(15);
      const plotLog = (fn: (r: number) => number) => {
        const pts: string[] = [];
        for (let i = 0; i <= 120; i++) {
          const lr = logMinR + (i / 120) * (logMaxR - logMinR);
          const r = Math.pow(10, lr);
          const v = Math.max(0.05, Math.min(15, fn(r)));
          const x = x0 + ((lr - logMinR) / (logMaxR - logMinR)) * w;
          const y = yB - ((Math.log10(v) - logMinY) / (logMaxY - logMinY)) * h;
          pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
        }
        return pts.join(' ');
      };
      const xR1 = x0 + ((0 - logMinR) / (logMaxR - logMinR)) * w;
      return (
        <svg viewBox="0 0 510 220" className="w-full h-auto" role="img" aria-label="Logarithmic Rd Rv Ra response factors">
          <rect x="4" y="4" width="502" height="212" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          {[0.1, 1, 10].map((yv) => {
            const y = yB - ((Math.log10(yv) - logMinY) / (logMaxY - logMinY)) * h;
            return (
              <g key={yv}>
                <line x1={x0} y1={y} x2={x0 + w} y2={y} className="stroke-slate-200 dark:stroke-slate-800" />
                <text x={x0 - 6} y={y + 3} textAnchor="end" className="fill-slate-500 text-[9px] font-mono">{yv}</text>
              </g>
            );
          })}
          {[0.2, 0.5, 1, 2, 5].map((rv) => {
            const x = x0 + ((Math.log10(rv) - logMinR) / (logMaxR - logMinR)) * w;
            return (
              <g key={rv}>
                <line x1={x} y1={yB - h} x2={x} y2={yB} className={rv === 1 ? 'stroke-rose-400/70' : 'stroke-slate-200 dark:stroke-slate-800'} strokeDasharray={rv === 1 ? '4 3' : ''} />
                <text x={x} y={yB + 14} textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">{rv}</text>
              </g>
            );
          })}
          <path d={plotLog((r) => computeHarmonicMetrics(r, 0.1).Rd)} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.2" />
          <path d={plotLog((r) => computeHarmonicMetrics(r, 0.1).Rv)} fill="none" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.2" />
          <path d={plotLog((r) => computeHarmonicMetrics(r, 0.1).Ra)} fill="none" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.2" />
          <text x={xR1} y="24" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-bold">Log-Log Comparison (ζ = 0.10)</text>
          <text x="64" y="64" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-mono font-bold">― R_d (Disp)</text>
          <text x="64" y="78" className="fill-emerald-700 dark:fill-emerald-300 text-[9.5px] font-mono font-bold">― R_v = r·R_d (Vel)</text>
          <text x="64" y="92" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-mono font-bold">― R_a = r²·R_d (Acc)</text>
          <text x={x0 + w / 2} y="212" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">log(r = ω / ω_n)</text>
        </svg>
      );
    }

    case 'vibration_generator': {
      const x0 = 266;
      const w = 220;
      const yB = 180;
      const h = 136;
      const yMax = 5.0;
      return (
        <svg viewBox="0 0 510 212" className="w-full h-auto" role="img" aria-label="Eccentric mass vibration generator">
          <rect x="4" y="4" width="502" height="204" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          {/* Left: Counter-rotating rotors */}
          <text x="122" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">(a) Counter-Rotating Shaker</text>
          <rect x="34" y="54" width="176" height="92" rx="10" className="fill-sky-600/10 stroke-sky-700 dark:stroke-sky-400" strokeWidth="1.8" />
          {/* Rotor 1 */}
          <circle cx="84" cy="100" r="28" fill="none" className="stroke-slate-500" strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="84" y1="100" x2="104" y2="80" className="stroke-rose-600" strokeWidth="2.2" />
          <circle cx="104" cy="80" r="6" className="fill-rose-600" />
          <text x="84" y="140" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono">+ω</text>
          {/* Rotor 2 */}
          <circle cx="160" cy="100" r="28" fill="none" className="stroke-slate-500" strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="160" y1="100" x2="180" y2="120" className="stroke-rose-600" strokeWidth="2.2" />
          <circle cx="180" cy="120" r="6" className="fill-rose-600" />
          <text x="160" y="140" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono">-ω</text>
          <text x="122" y="168" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-mono font-bold">
            F₀ = m_e · e · ω² (horizontal)
          </text>
          <text x="122" y="184" textAnchor="middle" className="fill-slate-500 text-[8.5px]">Vertical components cancel identically</text>

          {/* Right: r^2 Rd response */}
          <text x={x0 + w / 2} y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">(b) mU / (m_e e) = r² R_d</text>
          <line x1={x0} y1={yB} x2={x0 + w} y2={yB} className="stroke-slate-400" />
          <line x1={x0} y1={yB - h} x2={x0} y2={yB} className="stroke-slate-400" />
          {/* Asymptote y = 1 */}
          <line x1={x0} y1={yB - (1 / yMax) * h} x2={x0 + w} y2={yB - (1 / yMax) * h} className="stroke-emerald-500" strokeDasharray="4 3" />
          <text x={x0 + w - 4} y={yB - (1 / yMax) * h - 4} textAnchor="end" className="fill-emerald-700 dark:fill-emerald-300 text-[8.5px] font-mono">Asymptote → 1.0</text>
          <path d={curves.buildPath((r) => computeHarmonicMetrics(r, 0.1).Ra, x0, w, yB, h, yMax, 3)} fill="none" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.1" />
          <path d={curves.buildPath((r) => computeHarmonicMetrics(r, 0.25).Ra, x0, w, yB, h, yMax, 3)} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
          <text x={x0 + w / 2} y="198" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">r = ω / ω_n (0 → 3)</text>
        </svg>
      );
    }

    case 'half_power_bandwidth': {
      const hp = computeHalfPowerBandwidth(1, 0.08);
      const x0 = 48;
      const w = 424;
      const yB = 186;
      const h = 148;
      const yMax = 7.0;
      const rMin = 0.5;
      const rMax = 1.5;
      const toX = (r: number) => x0 + ((r - rMin) / (rMax - rMin)) * w;
      const toY = (v: number) => yB - (Math.min(yMax, v) / yMax) * h;
      const buildZoom = (z: number) => {
        const pts: string[] = [];
        for (let i = 0; i <= 100; i++) {
          const r = rMin + (i / 100) * (rMax - rMin);
          pts.push(`${i === 0 ? 'M' : 'L'} ${toX(r).toFixed(1)} ${toY(computeHarmonicMetrics(r, z).Rd).toFixed(1)}`);
        }
        return pts.join(' ');
      };
      const yHP = toY(hp.RdHalfPower);
      const xA = toX(hp.rA);
      const xB = toX(hp.rB);
      return (
        <svg viewBox="0 0 510 220" className="w-full h-auto" role="img" aria-label="Half-power bandwidth identification">
          <rect x="4" y="4" width="502" height="212" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          <line x1={x0} y1={yB} x2={x0 + w} y2={yB} className="stroke-slate-400" />
          <line x1={x0} y1={yB - h} x2={x0} y2={yB} className="stroke-slate-400" />
          {/* Shaded bandwidth */}
          <rect x={xA} y={yHP} width={xB - xA} height={yB - yHP} className="fill-sky-500/15" />
          <path d={buildZoom(0.08)} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.4" />
          <path d={buildZoom(0.15)} fill="none" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.5" strokeDasharray="4 3" />
          {/* Half-power line */}
          <line x1={x0} y1={yHP} x2={x0 + w} y2={yHP} className="stroke-rose-500" strokeDasharray="4 3" strokeWidth="1.4" />
          <circle cx={xA} cy={yHP} r="4" className="fill-rose-600" />
          <circle cx={xB} cy={yHP} r="4" className="fill-rose-600" />
          <line x1={xA} y1={yHP} x2={xA} y2={yB} className="stroke-rose-500/70" strokeDasharray="2 2" />
          <line x1={xB} y1={yHP} x2={xB} y2={yB} className="stroke-rose-500/70" strokeDasharray="2 2" />
          <text x={xA - 4} y={yB + 14} textAnchor="end" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-mono font-bold">ω_a</text>
          <text x={xB + 4} y={yB + 14} textAnchor="start" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-mono font-bold">ω_b</text>
          <text x={toX(1)} y={yB + 14} textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-mono font-bold">ω_n</text>
          <text x={x0 + 6} y={yHP - 5} className="fill-rose-600 dark:fill-rose-400 text-[9px] font-mono font-bold">0.707 U_max (Half-Power)</text>
          <text x={(xA + xB) / 2} y={yHP + 26} textAnchor="middle" className="fill-sky-800 dark:fill-sky-200 text-[9.5px] font-mono font-bold">Δω ≈ 2ζω_n</text>
          <text x={x0 + w - 8} y="44" textAnchor="end" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-mono">― ζ = 8% (sharp)</text>
          <text x={x0 + w - 8} y="58" textAnchor="end" className="fill-slate-500 text-[9px] font-mono">--- ζ = 15% (broad)</text>
        </svg>
      );
    }

    case 'force_transmissibility': {
      const x0 = 48;
      const w = 424;
      const yB = 186;
      const h = 152;
      const yMax = 4.0;
      const xSqrt2 = x0 + (Math.SQRT2 / 3.0) * w;
      const y1 = yB - (1 / yMax) * h;
      const zetas = [
        { z: 0.05, cls: 'stroke-rose-600 dark:stroke-rose-400' },
        { z: 0.15, cls: 'stroke-amber-600 dark:stroke-amber-400' },
        { z: 0.35, cls: 'stroke-sky-600 dark:stroke-sky-400' },
        { z: 0.7, cls: 'stroke-emerald-600 dark:stroke-emerald-400' },
      ];
      return (
        <svg viewBox="0 0 510 220" className="w-full h-auto" role="img" aria-label="Force transmissibility curves">
          <rect x="4" y="4" width="502" height="212" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          <rect x={xSqrt2} y={yB - h} width={x0 + w - xSqrt2} height={h} className="fill-emerald-500/10" />
          <line x1={x0} y1={y1} x2={x0 + w} y2={y1} className="stroke-slate-400" strokeDasharray="4 3" />
          <line x1={xSqrt2} y1={yB - h} x2={xSqrt2} y2={yB} className="stroke-emerald-600/70" strokeDasharray="4 3" />
          <line x1={x0} y1={yB} x2={x0 + w} y2={yB} className="stroke-slate-400" />
          <line x1={x0} y1={yB - h} x2={x0} y2={yB} className="stroke-slate-400" />
          {zetas.map((it) => (
            <path
              key={it.z}
              d={curves.buildPath((r) => computeHarmonicMetrics(r, it.z).transmissibilityF, x0, w, yB, h, yMax, 3)}
              fill="none"
              className={it.cls}
              strokeWidth="2"
            />
          ))}
          <circle cx={xSqrt2} cy={y1} r="4.5" className="fill-emerald-600 stroke-white" strokeWidth="1.5" />
          <text x={xSqrt2 + 8} y={y1 - 8} className="fill-emerald-800 dark:fill-emerald-300 text-[9.5px] font-mono font-bold">
            Crossover (r = √2, T_F = 1)
          </text>
          <text x={xSqrt2 + 100} y="46" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-bold">
            Isolation Zone (T_F &lt; 1) — Lower ζ is Better!
          </text>
          <text x={x0 + 68} y="46" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-bold">
            Amplification
          </text>
          <text x={x0 - 8} y={y1 + 3} textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[9px] font-mono">1.0</text>
          <text x={x0 + w / 2} y="212" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">Frequency Ratio r = ω / ω_n</text>
          <text x="15" y="112" textAnchor="middle" transform="rotate(-90 15 112)" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">T_F = F_T0 / F_0</text>
        </svg>
      );
    }

    case 'vibration_isolation_dual': {
      return (
        <svg viewBox="0 0 510 205" className="w-full h-auto" role="img" aria-label="Direct rigid mount vs isolated mount">
          <rect x="4" y="4" width="502" height="197" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          {/* Left: Rigid mount */}
          <text x="130" y="24" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10.5px] font-bold">
            (a) Direct Rigid Mount (r ≪ 1)
          </text>
          <rect x="84" y="54" width="92" height="54" rx="8" className="fill-slate-200 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" />
          <text x="130" y="84" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[10px] font-mono font-bold">Machine F₀ sin(ωt)</text>
          <rect x="64" y="108" width="132" height="18" className="fill-slate-400/70 dark:fill-slate-600" />
          <line x1="130" y1="126" x2="130" y2="168" className="stroke-rose-600" strokeWidth="4" />
          <polygon points="130,174 123,162 137,162" className="fill-rose-600" />
          <text x="130" y="190" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">
            F_T0 ≈ 1.00 F₀ (100% transmitted)
          </text>

          {/* Right: Isolated mount */}
          <text x="380" y="24" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[10.5px] font-bold">
            (b) Isolated Mount (r = 3.0, ζ = 0.08)
          </text>
          <rect x="334" y="44" width="92" height="46" rx="8" className="fill-sky-600/15 stroke-sky-700 dark:stroke-sky-300" strokeWidth="1.8" />
          <text x="380" y="70" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[10px] font-mono font-bold">Machine F₀ sin(ωt)</text>
          {/* Springs & damper */}
          <path d="M 354 90 L 348 97 L 360 104 L 348 111 L 360 118 L 354 125" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
          <path d="M 406 90 L 400 97 L 412 104 L 400 111 L 412 118 L 406 125" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
          <line x1="380" y1="90" x2="380" y2="108" className="stroke-emerald-600" strokeWidth="2" />
          <rect x="373" y="106" width="14" height="12" fill="none" className="stroke-emerald-600" strokeWidth="1.6" />
          <line x1="380" y1="118" x2="380" y2="125" className="stroke-emerald-600" strokeWidth="2" />
          <rect x="314" y="125" width="132" height="16" className="fill-slate-400/70 dark:fill-slate-600" />
          <line x1="380" y1="141" x2="380" y2="156" className="stroke-emerald-600" strokeWidth="2.5" />
          <polygon points="380,162 375,153 385,153" className="fill-emerald-600" />
          <text x="380" y="190" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-mono font-bold">
            F_T0 = 0.138 F₀ (86.2% isolated!)
          </text>
        </svg>
      );
    }

    case 'base_excitation_system': {
      const x0 = 248;
      const w = 236;
      const yB = 180;
      const h = 136;
      const yMax = 3.5;
      return (
        <svg viewBox="0 0 510 212" className="w-full h-auto" role="img" aria-label="Base excitation absolute vs relative transmissibility">
          <rect x="4" y="4" width="502" height="204" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          {/* Left: moving base building */}
          <text x="116" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">(a) Base Motion u_g(t)</text>
          <rect x="64" y="54" width="106" height="20" rx="4" className="fill-sky-600/20 stroke-sky-700 dark:stroke-sky-300" strokeWidth="1.8" />
          <text x="117" y="67" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[9.5px] font-mono font-bold">m (uᵗ = u + u_g)</text>
          <path d="M 78 74 C 78 106, 56 122, 56 150" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.4" />
          <path d="M 156 74 C 156 106, 134 122, 134 150" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.4" />
          <rect x="34" y="150" width="124" height="14" rx="3" className="fill-amber-500/30 stroke-amber-600" strokeWidth="1.6" />
          <text x="96" y="182" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-mono font-bold">Base u_g(t) →</text>
          <text x="190" y="114" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-mono font-bold">u (rel)</text>

          {/* Right: T_abs vs T_rel */}
          <text x={x0 + w / 2} y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">(b) T_abs vs. T_rel (ζ = 0.15)</text>
          <line x1={x0} y1={yB} x2={x0 + w} y2={yB} className="stroke-slate-400" />
          <line x1={x0} y1={yB - h} x2={x0} y2={yB} className="stroke-slate-400" />
          <line x1={x0} y1={yB - (1 / yMax) * h} x2={x0 + w} y2={yB - (1 / yMax) * h} className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="3 3" />
          <path d={curves.buildPath((r) => computeHarmonicMetrics(r, 0.15).transmissibilityF, x0, w, yB, h, yMax, 3)} fill="none" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.2" />
          <path d={curves.buildPath((r) => computeHarmonicMetrics(r, 0.15).transmissibilityRel, x0, w, yB, h, yMax, 3)} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.2" strokeDasharray="5 3" />
          <text x={x0 + w - 6} y="54" textAnchor="end" className="fill-emerald-700 dark:fill-emerald-300 text-[9px] font-mono font-bold">― T_abs = T_acc → 0</text>
          <text x={x0 + w - 6} y="68" textAnchor="end" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-mono font-bold">--- T_rel = r²R_d → 1</text>
          <text x={x0 + w / 2} y="198" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">r = ω / ω_n</text>
        </svg>
      );
    }

    case 'accelerometer_schematic': {
      const x0 = 248;
      const w = 236;
      const yB = 180;
      const h = 136;
      const yMax = 1.6;
      return (
        <svg viewBox="0 0 510 212" className="w-full h-auto" role="img" aria-label="Accelerometer cutaway and flat band">
          <rect x="4" y="4" width="502" height="204" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          {/* Left: Accelerometer cutaway */}
          <text x="118" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">(a) Accelerometer (Stiff, high f_n)</text>
          <rect x="46" y="42" width="144" height="122" rx="10" fill="none" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="2.2" />
          <rect x="86" y="64" width="64" height="34" rx="6" className="fill-sky-600/20 stroke-sky-700 dark:stroke-sky-300" strokeWidth="1.8" />
          <text x="118" y="84" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[9.5px] font-mono font-bold">Light m</text>
          {/* Stiff thick spring */}
          <path d="M 102 98 L 95 108 L 109 118 L 95 128 L 109 138 L 102 148 L 102 164" fill="none" className="stroke-sky-700 dark:stroke-sky-400" strokeWidth="2.8" />
          {/* Damper */}
          <line x1="134" y1="98" x2="134" y2="128" className="stroke-emerald-600" strokeWidth="2" />
          <rect x="127" y="124" width="14" height="18" fill="none" className="stroke-emerald-600" strokeWidth="1.8" />
          <line x1="134" y1="142" x2="134" y2="164" className="stroke-emerald-600" strokeWidth="2" />
          <text x="118" y="182" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-mono font-bold">
            −ω_n² u(t) ≈ ü_g(t) (r ≪ 1)
          </text>

          {/* Right: Flat Rd band */}
          <text x={x0 + w / 2} y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">(b) Flat R_d Band (ζ = 0.70)</text>
          <rect x={x0} y={yB - h} width={(0.6 / 1.5) * w} height={h} className="fill-emerald-500/12" />
          <line x1={x0} y1={yB} x2={x0 + w} y2={yB} className="stroke-slate-400" />
          <line x1={x0} y1={yB - h} x2={x0} y2={yB} className="stroke-slate-400" />
          <line x1={x0} y1={yB - (1 / yMax) * h} x2={x0 + w} y2={yB - (1 / yMax) * h} className="stroke-slate-400" strokeDasharray="3 3" />
          <path d={curves.buildPath((r) => computeHarmonicMetrics(r, 0.7).Rd, x0, w, yB, h, yMax, 1.5)} fill="none" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.4" />
          <path d={curves.buildPath((r) => computeHarmonicMetrics(r, 0.3).Rd, x0, w, yB, h, yMax, 1.5)} fill="none" className="stroke-rose-500/80" strokeWidth="1.6" strokeDasharray="4 3" />
          <text x={x0 + 46} y="56" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[8.5px] font-bold">Flat r ≤ 0.6</text>
          <text x={x0 + w - 4} y="56" textAnchor="end" className="fill-rose-600 text-[8.5px] font-mono">--- ζ=0.30 (distorted)</text>
          <text x={x0 + w / 2} y="198" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">r = ω / ω_n (0 → 1.5)</text>
        </svg>
      );
    }

    case 'seismometer_schematic': {
      const x0 = 248;
      const w = 236;
      const yB = 180;
      const h = 136;
      const yMax = 2.0;
      return (
        <svg viewBox="0 0 510 212" className="w-full h-auto" role="img" aria-label="Seismometer schematic and band comparison">
          <rect x="4" y="4" width="502" height="204" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          {/* Left: Seismometer */}
          <text x="118" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">(a) Seismometer (Soft, low f_n)</text>
          <rect x="46" y="42" width="144" height="122" rx="10" fill="none" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="2.2" />
          <rect x="74" y="96" width="88" height="44" rx="8" className="fill-amber-500/20 stroke-amber-700 dark:stroke-amber-400" strokeWidth="2" />
          <text x="118" y="122" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[9.5px] font-mono font-bold">Heavy m (uᵗ ≈ 0)</text>
          {/* Soft thin spring from top */}
          <path d="M 102 42 L 96 52 L 108 62 L 96 72 L 108 82 L 102 96" fill="none" className="stroke-amber-600" strokeWidth="1.5" />
          <line x1="136" y1="42" x2="136" y2="70" className="stroke-emerald-600" strokeWidth="1.6" />
          <rect x="130" y="68" width="12" height="14" fill="none" className="stroke-emerald-600" strokeWidth="1.4" />
          <line x1="136" y1="82" x2="136" y2="96" className="stroke-emerald-600" strokeWidth="1.6" />
          <text x="118" y="182" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[9px] font-mono font-bold">
            −u(t) ≈ u_g(t) (r ≫ 1)
          </text>

          {/* Right: r^2 Rd Seismometer band */}
          <text x={x0 + w / 2} y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">(b) Seismometer Band r² R_d</text>
          <rect x={x0 + (2.0 / 4.0) * w} y={yB - h} width={(2.0 / 4.0) * w} height={h} className="fill-amber-500/12" />
          <line x1={x0} y1={yB} x2={x0 + w} y2={yB} className="stroke-slate-400" />
          <line x1={x0} y1={yB - h} x2={x0} y2={yB} className="stroke-slate-400" />
          <line x1={x0} y1={yB - (1 / yMax) * h} x2={x0 + w} y2={yB - (1 / yMax) * h} className="stroke-slate-400" strokeDasharray="3 3" />
          <path d={curves.buildPath((r) => computeHarmonicMetrics(r, 0.65).Ra, x0, w, yB, h, yMax, 4.0)} fill="none" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.4" />
          <path d={curves.buildPath((r) => computeHarmonicMetrics(r, 0.25).Ra, x0, w, yB, h, yMax, 4.0)} fill="none" className="stroke-sky-500/80" strokeWidth="1.6" strokeDasharray="4 3" />
          <text x={x0 + w - 8} y="56" textAnchor="end" className="fill-amber-700 dark:fill-amber-300 text-[8.5px] font-bold">Seismometer (r ≥ 2.5)</text>
          <text x={x0 + w / 2} y="198" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">r = ω / ω_n (0 → 4.0)</text>
        </svg>
      );
    }

    case 'viscous_energy_loop': {
      // Tilted ellipse f_S + f_D vs u
      const ellPts: string[] = [];
      const cx = 132;
      const cy = 112;
      for (let i = 0; i <= 80; i++) {
        const th = (i / 80) * 2 * Math.PI;
        const u = Math.sin(th);
        const fTot = u + 0.42 * Math.cos(th);
        ellPts.push(`${(cx + u * 78).toFixed(1)},${(cy - fTot * 52).toFixed(1)}`);
      }
      // Power wave P_d = cos^2(th)
      const pPts: string[] = [];
      for (let i = 0; i <= 80; i++) {
        const th = (i / 80) * 2 * Math.PI;
        const px = 266 + (i / 80) * 218;
        const py = 166 - Math.pow(Math.cos(th), 2) * 102;
        pPts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
      }
      return (
        <svg viewBox="0 0 510 212" className="w-full h-auto" role="img" aria-label="Viscous hysteresis ellipse and instantaneous damping power">
          <rect x="4" y="4" width="502" height="204" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          <text x={cx} y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">(a) Hysteresis Ellipse (f_S + f_D vs. u)</text>
          <line x1="34" y1={cy} x2="230" y2={cy} className="stroke-slate-300 dark:stroke-slate-700" />
          <line x1={cx} y1="36" x2={cx} y2="188" className="stroke-slate-300 dark:stroke-slate-700" />
          <line x1={cx - 78} y1={cy + 52} x2={cx + 78} y2={cy - 52} className="stroke-slate-400" strokeDasharray="4 3" />
          <polygon points={ellPts.join(' ')} className="fill-sky-500/15 stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.2" />
          <text x={cx} y={cy + 4} textAnchor="middle" className="fill-sky-800 dark:fill-sky-200 text-[9px] font-mono font-bold">Area = π c ω U²</text>
          <text x="218" y={cy - 48} textAnchor="end" className="fill-slate-500 text-[8.5px] font-mono">Slope k</text>

          <text x="375" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">(b) Power P_d(t) = c u̇² ≥ 0</text>
          <line x1="266" y1="166" x2="486" y2="166" className="stroke-slate-400" />
          <line x1="266" y1="54" x2="266" y2="166" className="stroke-slate-400" />
          <polygon points={`266,166 ${pPts.join(' ')} 484,166`} className="fill-emerald-500/20" />
          <polyline points={pPts.join(' ')} fill="none" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.2" />
          <text x="375" y="186" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">One Full Cycle (0 → T_f)</text>
        </svg>
      );
    }

    case 'viscous_vs_coulomb': {
      const ellPts: string[] = [];
      for (let i = 0; i <= 72; i++) {
        const th = (i / 72) * 2 * Math.PI;
        ellPts.push(`${(376 + Math.sin(th) * 76).toFixed(1)},${(114 - (Math.sin(th) * 34 + Math.cos(th) * 30)).toFixed(1)}`);
      }
      return (
        <svg viewBox="0 0 510 212" className="w-full h-auto" role="img" aria-label="Viscous vs Coulomb friction comparison">
          <rect x="4" y="4" width="502" height="204" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          {/* Left: Force vs velocity */}
          <text x="128" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">(a) Damping Force vs. Velocity u̇</text>
          <line x1="34" y1="114" x2="222" y2="114" className="stroke-slate-400" />
          <line x1="128" y1="42" x2="128" y2="184" className="stroke-slate-400" />
          <line x1="56" y1="170" x2="200" y2="58" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.2" />
          <polyline points="56,144 128,144 128,84 200,84" fill="none" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.2" />
          <text x="196" y="54" textAnchor="end" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-mono font-bold">Viscous c·u̇</text>
          <text x="200" y="78" textAnchor="end" className="fill-rose-700 dark:fill-rose-300 text-[9px] font-mono font-bold">Coulomb ±μN</text>

          {/* Right: Loop comparison */}
          <text x="376" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">(b) Hysteresis Loop Geometry</text>
          <line x1="274" y1="114" x2="478" y2="114" className="stroke-slate-300 dark:stroke-slate-700" />
          <line x1="376" y1="42" x2="376" y2="184" className="stroke-slate-300 dark:stroke-slate-700" />
          <polygon points={ellPts.join(' ')} className="fill-sky-500/12 stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
          {/* Coulomb tilted parallelogram */}
          <polygon points="300,122 452,54 452,106 300,174" className="fill-rose-500/12 stroke-rose-600 dark:stroke-rose-400" strokeWidth="2" strokeDasharray="4 2" />
          <text x="376" y="196" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px] font-mono">
            Viscous: πcωU² (∝U²) vs. Coulomb: 4μNU (∝U)
          </text>
        </svg>
      );
    }

    case 'fourier_square_wave': {
      const res1 = computePeriodicSDOFResponse({ kind: 'square', P0: 1, k: 1, zeta: 0.05, r1: 0.3, maxHarmonic: 1, samples: 120, cycles: 1.5 });
      const res3 = computePeriodicSDOFResponse({ kind: 'square', P0: 1, k: 1, zeta: 0.05, r1: 0.3, maxHarmonic: 3, samples: 120, cycles: 1.5 });
      const res9 = computePeriodicSDOFResponse({ kind: 'square', P0: 1, k: 1, zeta: 0.05, r1: 0.3, maxHarmonic: 9, samples: 120, cycles: 1.5 });
      const toPts = (wf: typeof res1.waveform, key: 'forceExact' | 'forceApprox') =>
        wf.map((p, i) => `${(34 + (i / (wf.length - 1)) * 276).toFixed(1)},${(112 - p[key] * 54).toFixed(1)}`).join(' ');
      const bars = [1, 3, 5, 7, 9];
      return (
        <svg viewBox="0 0 510 212" className="w-full h-auto" role="img" aria-label="Fourier series square wave and spectrum">
          <rect x="4" y="4" width="502" height="204" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          <text x="172" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">(a) Partial Sums N = 1, 3, 9 (Gibbs ~9%)</text>
          <line x1="34" y1="112" x2="310" y2="112" className="stroke-slate-300 dark:stroke-slate-700" />
          <polyline points={toPts(res1.waveform, 'forceExact')} fill="none" className="stroke-slate-400" strokeWidth="1.4" strokeDasharray="3 3" />
          <polyline points={toPts(res1.waveform, 'forceApprox')} fill="none" className="stroke-amber-500/85" strokeWidth="1.5" />
          <polyline points={toPts(res3.waveform, 'forceApprox')} fill="none" className="stroke-emerald-600/85" strokeWidth="1.6" />
          <polyline points={toPts(res9.waveform, 'forceApprox')} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.1" />
          <text x="38" y="196" className="fill-amber-600 text-[8.5px] font-mono">― N=1</text>
          <text x="90" y="196" className="fill-emerald-600 text-[8.5px] font-mono">― N=3</text>
          <text x="142" y="196" className="fill-sky-600 dark:fill-sky-400 text-[8.5px] font-mono font-bold">― N=9 (Gibbs ears)</text>

          {/* Right: Discrete Fourier Spectrum */}
          <text x="412" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">(b) Spectrum |b_n| ∝ 1/n</text>
          <line x1="336" y1="170" x2="492" y2="170" className="stroke-slate-400" />
          {bars.map((n, idx) => {
            const amp = 4 / (n * Math.PI);
            const bh = amp * 92;
            const bx = 350 + idx * 28;
            return (
              <g key={n}>
                <rect x={bx} y={170 - bh} width="16" height={bh} rx="3" className="fill-sky-600/80 dark:fill-sky-400/80" />
                <text x={bx + 8} y="184" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono">n={n}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'harmonic_superposition': {
      const sim = computePeriodicSDOFResponse({
        kind: 'square',
        P0: 1,
        k: 1,
        zeta: 0.05,
        r1: 1 / 3,
        maxHarmonic: 7,
        samples: 140,
        cycles: 1.5,
      });
      const x0 = 42;
      const w = 442;
      const trace = (fn: (p: typeof sim.waveform[number]) => number, midY: number, scale: number) =>
        sim.waveform.map((p, i) => `${(x0 + (i / (sim.waveform.length - 1)) * w).toFixed(1)},${(midY - fn(p) * scale).toFixed(1)}`).join(' ');
      return (
        <svg viewBox="0 0 510 220" className="w-full h-auto" role="img" aria-label="Harmonic superposition showing 3rd harmonic resonance">
          <rect x="4" y="4" width="502" height="212" rx="12" className="fill-slate-50/90 dark:fill-slate-900/80 stroke-slate-200 dark:stroke-slate-700" />
          <text x="255" y="22" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">
            Square-Wave Superposition at r₁ = 1/3 (ζ = 0.05) → 3rd Harmonic Hits r₃ = 1.0 Resonance!
          </text>
          <line x1={x0} y1="68" x2={x0 + w} y2="68" className="stroke-slate-200 dark:stroke-slate-800" />
          <line x1={x0} y1="150" x2={x0 + w} y2="150" className="stroke-slate-300 dark:stroke-slate-700" />
          <polyline points={trace((p) => p.forceExact, 68, 22)} fill="none" className="stroke-slate-400" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x="48" y="44" className="fill-slate-500 text-[8.5px] font-mono">Input Square Wave p(t)</text>

          <polyline points={trace((p) => p.uByHarmonic[0] ?? 0, 150, 9)} fill="none" className="stroke-amber-500" strokeWidth="1.5" />
          <polyline points={trace((p) => p.uByHarmonic[2] ?? 0, 150, 9)} fill="none" className="stroke-rose-500" strokeWidth="1.7" strokeDasharray="3 2" />
          <polyline points={trace((p) => p.uTotal, 150, 9)} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.3" />
          <text x="48" y="206" className="fill-amber-600 text-[8.5px] font-mono">― u₁ (r₁=0.33)</text>
          <text x="165" y="206" className="fill-rose-600 text-[8.5px] font-mono">--- u₃ (r₃=1.00 resonant!)</text>
          <text x="335" y="206" className="fill-sky-700 dark:fill-sky-300 text-[8.5px] font-mono font-bold">― Total u(t) = Σ u_n</text>
        </svg>
      );
    }
  }
});
DiagramSvgRenderer.displayName = 'DiagramSvgRenderer';

export const ChopraCh03DiagramCard: React.FC<{ id: Ch03DiagramId; isFa: boolean }> = memo(({ id, isFa }) => {
  const spec = CH03_DIAGRAM_SPECS.find((d) => d.id === id);
  if (!spec) return null;

  return (
    <figure className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/75 p-4 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold text-sky-700 dark:text-sky-300">{spec.figNum}</span>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
            <RichMathText text={isFa ? spec.titleFa : spec.titleEn} />
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            <RichMathText text={isFa ? spec.titleEn : spec.titleFa} />
          </p>
        </div>
      </div>

      <DiagramSvgRenderer id={id} />

      <div className="text-[11.5px] text-slate-600 dark:text-slate-400 leading-relaxed">
        <span className="font-bold text-slate-800 dark:text-slate-200">
          {isFa ? 'اجزای کلیدی: ' : 'Key Elements: '}
        </span>
        <RichMathText text={(isFa ? spec.componentsFa : spec.componentsEn).join(' · ')} />
      </div>

      <figcaption className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-1">
        <p>
          <RichMathText text={isFa ? spec.captionFa : spec.captionEn} />
        </p>
        <p className="text-[11.5px] text-emerald-800 dark:text-emerald-300">
          <strong>{isFa ? 'هدف آموزشی: ' : 'Educational Goal: '}</strong>
          <RichMathText text={isFa ? spec.educationalGoalFa : spec.educationalGoalEn} />
        </p>
      </figcaption>
    </figure>
  );
});
ChopraCh03DiagramCard.displayName = 'ChopraCh03DiagramCard';

export const ChopraCh03ConceptMapSvg: React.FC<{ isFa: boolean }> = memo(({ isFa }) => (
  <div className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/95 dark:bg-slate-900/75 p-4 space-y-2">
    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
      {isFa ? 'نقشه مفهومی یکپارچه فصل سوم چوپرا (از تک‌فرکانس تا سری فوریه و جداسازی)' : 'Integrated Concept Map of Chopra Chapter 3'}
    </h4>
    <svg viewBox="0 0 760 270" className="w-full h-auto" role="img" aria-label="Chapter 3 concept map">
      <rect x="4" y="4" width="752" height="262" rx="14" className="fill-slate-50/90 dark:fill-slate-950/75 stroke-slate-200 dark:stroke-slate-800" />
      {/* Connectors */}
      <g className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.6" fill="none">
        <path d="M 380 58 L 130 98" />
        <path d="M 380 58 L 380 98" />
        <path d="M 380 58 L 630 98" />
        <path d="M 130 148 L 130 186" />
        <path d="M 380 148 L 295 186" />
        <path d="M 380 148 L 465 186" />
        <path d="M 630 148 L 630 186" />
      </g>
      {/* Root */}
      <rect x="240" y="16" width="280" height="42" rx="10" className="fill-sky-600 stroke-sky-700" />
      <text x="380" y="34" textAnchor="middle" className="fill-white text-[11px] font-bold">
        Harmonic &amp; Periodic SDOF Dynamics (§3.1–3.13)
      </text>
      <text x="380" y="49" textAnchor="middle" className="fill-sky-100 text-[9.5px] font-mono">
        mü + cu̇ + ku = F₀ sin(ωt)  |  r = ω / ω_n
      </text>

      {/* Level 1 */}
      <rect x="26" y="98" width="208" height="50" rx="10" className="fill-rose-50 dark:fill-rose-950/40 stroke-rose-400" strokeWidth="1.5" />
      <text x="130" y="118" textAnchor="middle" className="fill-rose-800 dark:fill-rose-200 text-[10.5px] font-bold">1. Resonance, DMF &amp; Phase</text>
      <text x="130" y="135" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px] font-mono">R_d, R_v, R_a · atan2 · Half-Power</text>

      <rect x="276" y="98" width="208" height="50" rx="10" className="fill-emerald-50 dark:fill-emerald-950/40 stroke-emerald-400" strokeWidth="1.5" />
      <text x="380" y="118" textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-200 text-[10.5px] font-bold">2. Isolation, Base &amp; Sensors</text>
      <text x="380" y="135" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px] font-mono">T_F (r&gt;√2) · T_abs/T_rel · Acc/Seism</text>

      <rect x="526" y="98" width="208" height="50" rx="10" className="fill-amber-50 dark:fill-amber-950/40 stroke-amber-400" strokeWidth="1.5" />
      <text x="630" y="118" textAnchor="middle" className="fill-amber-800 dark:fill-amber-200 text-[10.5px] font-bold">3. Energy, Friction &amp; Fourier</text>
      <text x="630" y="135" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px] font-mono">πcωU² · ζ_eq · η · Coulomb · Σ Fourier</text>

      {/* Level 2 */}
      <rect x="26" y="186" width="208" height="56" rx="10" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" />
      <text x="130" y="206" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[9.5px] font-bold">Vibration Generators (§3.3–3.4)</text>
      <text x="130" y="222" textAnchor="middle" className="fill-slate-500 text-[8.5px] font-mono">F₀ = m_e e ω² → System ID</text>
      <text x="130" y="235" textAnchor="middle" className="fill-slate-500 text-[8.5px] font-mono">ζ ≈ (ω_b − ω_a)/(2ω_n)</text>

      <rect x="248" y="186" width="128" height="56" rx="10" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" />
      <text x="312" y="206" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[9.5px] font-bold">Base Isolation (§3.6)</text>
      <text x="312" y="222" textAnchor="middle" className="fill-slate-500 text-[8.5px] font-mono">Cut üᵗ (T_acc ≪ 1)</text>
      <text x="312" y="235" textAnchor="middle" className="fill-slate-500 text-[8.5px] font-mono">Provide moat u ≈ u_g</text>

      <rect x="388" y="186" width="128" height="56" rx="10" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" />
      <text x="452" y="206" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[9.5px] font-bold">Transducers (§3.7)</text>
      <text x="452" y="222" textAnchor="middle" className="fill-slate-500 text-[8.5px] font-mono">Accel: r≪1, ζ≈0.7</text>
      <text x="452" y="235" textAnchor="middle" className="fill-slate-500 text-[8.5px] font-mono">Seism: r≫1, ζ≈0.65</text>

      <rect x="526" y="186" width="208" height="56" rx="10" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" />
      <text x="630" y="206" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[9.5px] font-bold">Periodic Superposition (§3.12–13)</text>
      <text x="630" y="222" textAnchor="middle" className="fill-slate-500 text-[8.5px] font-mono">Check higher harmonics r_n = n·r₁</text>
      <text x="630" y="235" textAnchor="middle" className="fill-slate-500 text-[8.5px] font-mono">Bridge to Fourier Transform &amp; Ch. 6</text>
    </svg>
  </div>
));
ChopraCh03ConceptMapSvg.displayName = 'ChopraCh03ConceptMapSvg';
