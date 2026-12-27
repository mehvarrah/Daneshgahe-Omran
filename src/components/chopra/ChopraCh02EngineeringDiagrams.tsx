import React, { memo, useMemo } from 'react';
import {
  computeCoulombStoppingSummary,
  computeSdofParams,
  sampleCoulombSeries,
  sampleViscousSeries,
} from '../../lib/chopra/chopra_ch02_physics';
import { CH02_DIAGRAM_SPECS, type Ch02DiagramSpec } from '../../data/faculties/fac07/chopra_ch02_textbook_data';
import { RichMathText, SvgSymText } from '../lesson/TextbookMath';

interface DiagramGraphicProps {
  id: Ch02DiagramSpec['id'];
  isFa: boolean;
}

function buildCoilPath(x1: number, y1: number, x2: number, y2: number, coils = 7, amp = 7): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const lead = Math.min(14, len * 0.15);
  const body = Math.max(4, len - 2 * lead);
  const pts: string[] = [`M ${x1.toFixed(1)} ${y1.toFixed(1)}`];
  const sx = x1 + ux * lead;
  const sy = y1 + uy * lead;
  pts.push(`L ${sx.toFixed(1)} ${sy.toFixed(1)}`);
  const steps = coils * 2;
  for (let i = 1; i <= steps; i++) {
    const frac = (i - 0.5) / steps;
    const side = i % 2 === 1 ? 1 : -1;
    const px = sx + ux * (frac * body) + nx * (side * amp);
    const py = sy + uy * (frac * body) + ny * (side * amp);
    pts.push(`L ${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  const ex = x2 - ux * lead;
  const ey = y2 - uy * lead;
  pts.push(`L ${ex.toFixed(1)} ${ey.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`);
  return pts.join(' ');
}

function polylineFromPoints(points: Array<[number, number]>): string {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

/**
 * Renders mathematically exact, crisp, dual-theme SVG engineering diagrams
 * for all 7 required plates of Chopra Chapter 2.
 */
export const ChopraCh02DiagramSvg: React.FC<DiagramGraphicProps> = memo(({ id, isFa }) => {
  const curves = useMemo(() => {
    if (id === 'three_regimes_plot') {
      const m = 1;
      const k = 4 * Math.PI * Math.PI; // Tn = 1.0 s
      const u0 = 1;
      const tMax = 3.0;
      const z010 = sampleViscousSeries(computeSdofParams(m, k, 2 * 0.1 * Math.sqrt(k * m)), u0, 0, tMax, 220);
      const z025 = sampleViscousSeries(computeSdofParams(m, k, 2 * 0.25 * Math.sqrt(k * m)), u0, 0, tMax, 220);
      const z100 = sampleViscousSeries(computeSdofParams(m, k, 2 * 1.0 * Math.sqrt(k * m)), u0, 0, tMax, 220);
      const z200 = sampleViscousSeries(computeSdofParams(m, k, 2 * 2.0 * Math.sqrt(k * m)), u0, 0, tMax, 220);
      return { kind: 'three_regimes_plot' as const, z010, z025, z100, z200, tMax };
    }
    if (id === 'energy_cycle') {
      const m = 1;
      const k = 4 * Math.PI * Math.PI; // Tn = 1.0 s
      const u0 = 1;
      const tMax = 2.0;
      const undamped = sampleViscousSeries(computeSdofParams(m, k, 0), u0, 0, tMax, 180);
      const damped = sampleViscousSeries(
        computeSdofParams(m, k, 2 * 0.08 * Math.sqrt(k * m)),
        u0,
        0,
        tMax,
        180
      );
      return { kind: 'energy_cycle' as const, undamped, damped, tMax, e0: 0.5 * k * u0 * u0 };
    }
    if (id === 'coulomb_vs_viscous_envelope') {
      const m = 10;
      const k = 10 * 4 * Math.PI * Math.PI; // Tn = 1.0 s
      const u0 = 0.1; // 100 mm
      const muF = 0.032; // uF = 0.032*10*9.81 / 394.784 = 0.00795 m (~8 mm)
      const tMax = 4.2;
      const coulomb = sampleCoulombSeries(m, k, muF, u0, tMax, 280);
      const summary = computeCoulombStoppingSummary(m, k, muF, u0);
      const viscous = sampleViscousSeries(
        computeSdofParams(m, k, 2 * 0.075 * Math.sqrt(k * m)),
        u0,
        0,
        tMax,
        280
      );
      return { kind: 'coulomb_vs_viscous_envelope' as const, coulomb, viscous, summary, u0, tMax };
    }
    return null;
  }, [id]);

  // 1. Building -> SDOF Idealization
  if (id === 'building_to_sdof') {
    return (
      <svg
        viewBox="0 0 720 260"
        className="w-full h-auto block text-slate-800 dark:text-slate-100"
        role="img"
        aria-label={isFa ? 'مدل تبدیل ساختمان واقعی به سیستم جرم فنر میراگر' : 'Building to SDOF mass-spring-damper idealization'}
      >
        {/* Left panel: Real One-Story Frame */}
        <rect x="18" y="18" width="290" height="224" rx="14" className="fill-slate-50 dark:fill-slate-900/70 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />
        <text x="163" y="42" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[12px] font-bold">
          {isFa ? 'سازه واقعی (قاب خمشی یک‌طبقه)' : 'Real One-Story Portal Frame'}
        </text>

        {/* Ground hatch */}
        <line x1="56" y1="212" x2="270" y2="212" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="2.5" />
        {[64, 84, 104, 124, 144, 164, 184, 204, 224, 244, 262].map((gx) => (
          <line key={gx} x1={gx} y1="212" x2={gx - 9} y2="224" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.3" />
        ))}

        {/* Undeformed dashed columns */}
        <line x1="95" y1="212" x2="95" y2="92" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="2" strokeDasharray="4 4" />
        <line x1="215" y1="212" x2="215" y2="92" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="2" strokeDasharray="4 4" />

        {/* Deformed S-curve columns */}
        <path d="M 95 212 C 95 160, 124 140, 124 92" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="4" />
        <path d="M 215 212 C 215 160, 244 140, 244 92" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="4" />

        {/* Rigid Roof Slab */}
        <rect x="114" y="74" width="140" height="22" rx="4" className="fill-[#173B59] dark:fill-sky-700 stroke-[#0F273B] dark:stroke-sky-300" strokeWidth="1.5" />
        <text x="184" y="89" textAnchor="middle" className="fill-white text-[11px] font-bold">
          {isFa ? 'دال بام صلب (جرم m)' : 'Rigid Roof (m)'}
        </text>

        {/* Lateral DOF arrow u(t) */}
        <line x1="95" y1="62" x2="124" y2="62" className="stroke-orange-600 dark:stroke-orange-400" strokeWidth="2" />
        <polygon points="124,62 117,58 117,66" className="fill-orange-600 dark:fill-orange-400" />
        <text x="110" y="55" textAnchor="middle" className="fill-orange-700 dark:fill-orange-300 text-[11px] font-bold font-mono">
          u(t)
        </text>
        <text x="163" y="164" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[11px] font-semibold">
          {isFa ? 'سختی خمشی ستون‌ها: k' : 'Column Flexural Stiffness k'}
        </text>

        {/* Center Equivalence Arrow */}
        <line x1="322" y1="130" x2="386" y2="130" className="stroke-[#007AFF]" strokeWidth="2.5" />
        <polygon points="392,130 381,124 381,136" className="fill-[#007AFF]" />
        <text x="355" y="118" textAnchor="middle" className="fill-[#007AFF] text-[11px] font-bold">
          {isFa ? 'مدل معادل' : 'Idealize'}
        </text>
        <text x="355" y="148" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
          SDOF
        </text>

        {/* Right panel: Mass-Spring-Damper Model */}
        <rect x="404" y="18" width="298" height="224" rx="14" className="fill-slate-50 dark:fill-slate-900/70 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />
        <text x="553" y="42" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[12px] font-bold">
          {isFa ? 'مدل مکانیکی جرم–فنر–میراگر (m–k–c)' : 'Mechanical Mass–Spring–Damper Model'}
        </text>

        {/* Fixed left wall */}
        <line x1="436" y1="80" x2="436" y2="196" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="3" />
        {[86, 102, 118, 134, 150, 166, 182].map((wy) => (
          <line key={wy} x1="436" y1={wy} x2="426" y2={wy + 10} className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.3" />
        ))}

        {/* Spring (top branch) */}
        <path d={buildCoilPath(436, 112, 566, 112, 7, 8)} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.4" strokeLinejoin="round" />
        <text x="501" y="96" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[11px] font-bold font-mono">
          k (N/m)
        </text>

        {/* Viscous Dashpot (bottom branch) */}
        <line x1="436" y1="164" x2="482" y2="164" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.4" />
        <path d="M 482 152 L 518 152 M 482 176 L 518 176 M 482 152 L 482 176" fill="none" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.2" />
        <line x1="504" y1="156" x2="504" y2="172" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="3" />
        <line x1="504" y1="164" x2="566" y2="164" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.4" />
        <text x="501" y="192" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold font-mono">
          c (N·s/m)
        </text>

        {/* Lumped Mass block */}
        <rect x="566" y="92" width="76" height="92" rx="8" className="fill-[#173B59] dark:fill-sky-700 stroke-[#0F273B] dark:stroke-sky-300" strokeWidth="1.8" />
        <text x="604" y="136" textAnchor="middle" className="fill-white text-[16px] font-bold font-mono">
          m
        </text>
        <text x="604" y="154" textAnchor="middle" className="fill-sky-100 text-[10px] font-mono">
          (kg)
        </text>

        {/* Rollers & floor */}
        <circle cx="582" cy="191" r="6" className="fill-slate-300 dark:fill-slate-600 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
        <circle cx="626" cy="191" r="6" className="fill-slate-300 dark:fill-slate-600 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
        <line x1="436" y1="198" x2="678" y2="198" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="2" />

        {/* Coordinate arrow u(t) */}
        <line x1="604" y1="74" x2="664" y2="74" className="stroke-orange-600 dark:stroke-orange-400" strokeWidth="2.2" />
        <polygon points="670,74 660,69 660,79" className="fill-orange-600 dark:fill-orange-400" />
        <text x="638" y="66" textAnchor="middle" className="fill-orange-700 dark:fill-orange-300 text-[11px] font-bold font-mono">
          u(t), p(t)=0
        </text>
      </svg>
    );
  }

  // 2. Free-Body Diagram of Forces
  if (id === 'fbd_forces') {
    return (
      <svg
        viewBox="0 0 720 230"
        className="w-full h-auto block"
        role="img"
        aria-label={isFa ? 'دیاگرام آزاد نیروهای وارد بر جرم در ارتعاش آزاد' : 'Free-body diagram of SDOF forces in free vibration'}
      >
        <rect x="16" y="12" width="688" height="206" rx="14" className="fill-slate-50 dark:fill-slate-900/70 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />

        {/* Motion direction indicator top */}
        <line x1="300" y1="42" x2="430" y2="42" className="stroke-orange-600 dark:stroke-orange-400" strokeWidth="2.2" />
        <polygon points="438,42 426,37 426,47" className="fill-orange-600 dark:fill-orange-400" />
        <text x="366" y="34" textAnchor="middle" className="fill-orange-700 dark:fill-orange-300 text-[11.5px] font-bold font-mono">
          +u, +u̇, +ü
        </text>

        {/* Central Isolated Mass */}
        <rect x="296" y="66" width="128" height="106" rx="10" className="fill-[#173B59] dark:fill-sky-700 stroke-[#0F273B] dark:stroke-sky-300" strokeWidth="2" />
        <text x="360" y="114" textAnchor="middle" className="fill-white text-[18px] font-bold font-mono">
          m
        </text>
        <text x="360" y="136" textAnchor="middle" className="fill-sky-100 text-[11px]">
          {isFa ? 'جرم جداشده (FBD)' : 'Isolated Mass'}
        </text>

        {/* Restoring spring force f_S = ku (leftward, top) */}
        <line x1="294" y1="92" x2="176" y2="92" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="3" />
        <polygon points="166,92 180,86 180,98" className="fill-sky-600 dark:fill-sky-400" />
        <text x="230" y="82" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[12px] font-bold font-mono">
          <SvgSymText text="f_S = k·u" />
        </text>
        <text x="108" y="96" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
          {isFa ? 'نیروی فنر' : 'Spring Force'}
        </text>

        {/* Viscous damping force f_D = c u_dot (leftward, bottom) */}
        <line x1="294" y1="146" x2="176" y2="146" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="3" />
        <polygon points="166,146 180,140 180,152" className="fill-emerald-600 dark:fill-emerald-400" />
        <text x="230" y="136" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[12px] font-bold font-mono">
          <SvgSymText text="f_D = c·u̇" />
        </text>
        <text x="108" y="150" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
          {isFa ? 'نیروی میراگر' : 'Damper Force'}
        </text>

        {/* d'Alembert inertial force f_I = m u_ddot (leftward dashed, or right side showing equilibrium) */}
        <line x1="426" y1="119" x2="546" y2="119" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="3" strokeDasharray="6 4" />
        <polygon points="424,119 438,113 438,125" className="fill-rose-600 dark:fill-rose-400" />
        <text x="488" y="108" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[12px] font-bold font-mono">
          <SvgSymText text="f_I = m·ü" />
        </text>
        <text x="614" y="123" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
          {isFa ? 'نیروی اینرسی دالامبر' : "d'Alembert Inertia"}
        </text>

        {/* Bottom equilibrium strip */}
        <text x="360" y="200" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[12.5px] font-bold font-mono">
          ∑F = 0  ⇒  m·ü + c·u̇ + k·u = 0   (p(t) = 0)
        </text>
      </svg>
    );
  }

  // 3. Static Equilibrium vs Dynamic Equilibrium & Initial Displacement
  if (id === 'equilibrium_initial') {
    return (
      <svg
        viewBox="0 0 720 265"
        className="w-full h-auto block"
        role="img"
        aria-label={isFa ? 'تعادل استاتیکی، تعادل دینامیکی و جابه‌جایی اولیه' : 'Static equilibrium vs dynamic equilibrium and initial displacement'}
      >
        <rect x="14" y="12" width="692" height="241" rx="14" className="fill-slate-50 dark:fill-slate-900/70 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />

        {/* Top support beam */}
        <line x1="60" y1="42" x2="660" y2="42" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="3" />
        {[72, 112, 152, 192, 232, 272, 312, 352, 392, 432, 472, 512, 552, 592, 632].map((hx) => (
          <line key={hx} x1={hx} y1="42" x2={hx + 8} y2="32" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.3" />
        ))}

        {/* Horizontal datum lines */}
        <line x1="90" y1="112" x2="640" y2="112" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="1.2" strokeDasharray="4 4" />
        <line x1="250" y1="154" x2="640" y2="154" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.6" strokeDasharray="6 4" />
        <line x1="480" y1="196" x2="640" y2="196" className="stroke-orange-600 dark:stroke-orange-400" strokeWidth="1.4" strokeDasharray="4 3" />

        {/* State 1: Unstretched spring */}
        <path d={buildCoilPath(140, 42, 140, 112, 6, 9)} fill="none" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="2.3" />
        <circle cx="140" cy="112" r="4" className="fill-slate-500 dark:fill-slate-300" />
        <text x="140" y="232" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold">
          {isFa ? '۱) طول آزاد فنر' : '1) Unstretched'}
        </text>
        <text x="140" y="132" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {isFa ? 'بدون جرم' : 'No Load'}
        </text>

        {/* State 2: Static Equilibrium */}
        <path d={buildCoilPath(355, 42, 355, 134, 7, 9)} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.4" />
        <rect x="325" y="134" width="60" height="40" rx="6" className="fill-[#173B59] dark:fill-sky-700 stroke-[#0F273B] dark:stroke-sky-300" strokeWidth="1.5" />
        <text x="355" y="159" textAnchor="middle" className="fill-white text-[13px] font-bold font-mono">
          m
        </text>
        {/* Delta_st dimension */}
        <line x1="274" y1="112" x2="274" y2="154" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.8" />
        <text x="242" y="137" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold font-mono">
          <SvgSymText text="Δ_st = mg/k" />
        </text>
        <text x="355" y="232" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold">
          {isFa ? '۲) تعادل استاتیکی (مبدأ u = 0)' : '2) Static Equilibrium (u = 0)'}
        </text>
        <text x="355" y="192" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[10.5px] font-mono">
          <SvgSymText text="k·Δ_st = mg" />
        </text>

        {/* State 3: Initial Dynamic Offset u(0) */}
        <path d={buildCoilPath(560, 42, 560, 176, 8, 9)} fill="none" className="stroke-orange-600 dark:stroke-orange-400" strokeWidth="2.5" />
        <rect x="530" y="176" width="60" height="40" rx="6" className="fill-orange-600 dark:fill-orange-500 stroke-orange-800 dark:stroke-orange-200" strokeWidth="1.5" />
        <text x="560" y="201" textAnchor="middle" className="fill-white text-[13px] font-bold font-mono">
          m
        </text>
        {/* u(0) dimension */}
        <line x1="496" y1="154" x2="496" y2="196" className="stroke-orange-600 dark:stroke-orange-400" strokeWidth="2" />
        <polygon points="496,196 492,188 500,188" className="fill-orange-600 dark:fill-orange-400" />
        <text x="472" y="179" textAnchor="middle" className="fill-orange-700 dark:fill-orange-300 text-[11.5px] font-bold font-mono">
          u(0)
        </text>
        <text x="560" y="232" textAnchor="middle" className="fill-orange-700 dark:fill-orange-300 text-[11px] font-bold">
          {isFa ? '۳) رهاسازی در t = 0 با u(0)' : '3) Release at t = 0 with u(0)'}
        </text>
      </svg>
    );
  }

  // 4. Three Damping Regimes Comparison Plot
  if (id === 'three_regimes_plot' && curves?.kind === 'three_regimes_plot') {
    const padL = 56;
    const padR = 26;
    const padT = 32;
    const padB = 42;
    const w = 720;
    const h = 270;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const yMin = -0.85;
    const yMax = 1.1;
    const xMap = (t: number) => padL + (t / curves.tMax) * plotW;
    const yMap = (u: number) => padT + ((yMax - u) / (yMax - yMin)) * plotH;

    const toPts = (arr: typeof curves.z010) =>
      polylineFromPoints(arr.map((p) => [xMap(p.t), yMap(p.u)]));
    const envPos = polylineFromPoints(curves.z010.map((p) => [xMap(p.t), yMap(p.envelope)]));
    const envNeg = polylineFromPoints(curves.z010.map((p) => [xMap(p.t), yMap(-p.envelope)]));

    return (
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-auto block"
        role="img"
        aria-label={isFa ? 'مقایسه پاسخ زمانی سه حالت میرایی' : 'Comparison of three viscous damping regimes'}
      >
        <rect x="0" y="0" width={w} height={h} rx="12" className="fill-slate-50 dark:fill-slate-900/70 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />

        {/* Grid lines */}
        {[-0.5, 0, 0.5, 1.0].map((v) => (
          <g key={v}>
            <line
              x1={padL}
              y1={yMap(v)}
              x2={w - padR}
              y2={yMap(v)}
              className={v === 0 ? 'stroke-slate-500 dark:stroke-slate-400' : 'stroke-slate-200 dark:stroke-slate-800'}
              strokeWidth={v === 0 ? 1.5 : 1}
            />
            <text x={padL - 8} y={yMap(v) + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
              {v.toFixed(1)}
            </text>
          </g>
        ))}
        {[0, 0.5, 1, 1.5, 2, 2.5, 3].map((t) => (
          <g key={t}>
            <line x1={xMap(t)} y1={padT} x2={xMap(t)} y2={h - padB} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />
            <text x={xMap(t)} y={h - padB + 16} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
              {t}Tₙ
            </text>
          </g>
        ))}

        {/* Envelopes for zeta = 0.10 */}
        <polyline points={envPos} fill="none" className="stroke-sky-400/70" strokeWidth="1.3" strokeDasharray="4 4" />
        <polyline points={envNeg} fill="none" className="stroke-sky-400/70" strokeWidth="1.3" strokeDasharray="4 4" />

        {/* 4 Curves */}
        <polyline points={toPts(curves.z010)} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.3" />
        <polyline points={toPts(curves.z025)} fill="none" className="stroke-indigo-500 dark:stroke-indigo-400" strokeWidth="2" strokeDasharray="7 3" />
        <polyline points={toPts(curves.z100)} fill="none" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.8" />
        <polyline points={toPts(curves.z200)} fill="none" className="stroke-orange-600 dark:stroke-orange-400" strokeWidth="2.6" />

        {/* Axis titles */}
        <text x={padL + 4} y="20" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold font-mono">
          u(t) / u(0)
        </text>
        <text x={w - padR} y={h - 8} textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">
          t / Tₙ
        </text>

        {/* Clean inline legend top right */}
        <g transform="translate(260, 14)">
          <line x1="0" y1="6" x2="18" y2="6" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.5" />
          <text x="22" y="10" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-mono">ζ=0.10</text>
          <line x1="80" y1="6" x2="98" y2="6" className="stroke-indigo-500" strokeWidth="2.2" strokeDasharray="5 2" />
          <text x="102" y="10" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-mono">ζ=0.25</text>
          <line x1="162" y1="6" x2="180" y2="6" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.8" />
          <text x="184" y="10" className="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-bold font-mono">ζ=1.0 (Critical)</text>
          <line x1="295" y1="6" x2="313" y2="6" className="stroke-orange-600 dark:stroke-orange-400" strokeWidth="2.6" />
          <text x="317" y="10" className="fill-orange-700 dark:fill-orange-300 text-[10px] font-bold font-mono">ζ=2.0 (Over)</text>
        </g>
      </svg>
    );
  }

  // 5. Kinematics u(t), v(t), a(t) + Phasor Diagram
  if (id === 'kinematics_phase') {
    const w = 720;
    const h = 290;
    const padL = 52;
    const plotW = 420;
    const xMap = (frac: number) => padL + frac * plotW; // 0..1 across 2*Tn
    const N = 160;
    const rowCenters = [58, 148, 236];
    const amp = 32;

    const uPts: Array<[number, number]> = [];
    const vPts: Array<[number, number]> = [];
    const aPts: Array<[number, number]> = [];
    for (let i = 0; i <= N; i++) {
      const f = i / N;
      const theta = f * 4 * Math.PI; // 2 cycles
      uPts.push([xMap(f), rowCenters[0] - amp * Math.cos(theta)]);
      vPts.push([xMap(f), rowCenters[1] - amp * -Math.sin(theta)]);
      aPts.push([xMap(f), rowCenters[2] - amp * -Math.cos(theta)]);
    }

    return (
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-auto block"
        role="img"
        aria-label={isFa ? 'نمودار هم‌زمان جابه‌جایی سرعت شتاب و اختلاف فاز' : 'Synchronized displacement, velocity, acceleration and phase diagram'}
      >
        <rect x="0" y="0" width={w} height={h} rx="12" className="fill-slate-50 dark:fill-slate-900/70 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />

        {/* Vertical quarter-period alignment guides */}
        {[0, 0.125, 0.25, 0.375, 0.5, 0.75, 1].map((frac, idx) => (
          <g key={idx}>
            <line x1={xMap(frac)} y1="18" x2={xMap(frac)} y2="268" className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" strokeDasharray="3 3" />
          </g>
        ))}

        {/* Row axes */}
        {rowCenters.map((cy, idx) => (
          <line key={idx} x1={padL} y1={cy} x2={padL + plotW} y2={cy} className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.2" />
        ))}

        {/* Curves */}
        <polyline points={polylineFromPoints(uPts)} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.4" />
        <polyline points={polylineFromPoints(vPts)} fill="none" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.4" />
        <polyline points={polylineFromPoints(aPts)} fill="none" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.4" />

        {/* Row labels */}
        <text x="12" y={rowCenters[0] - 8} className="fill-sky-700 dark:fill-sky-300 text-[11px] font-bold font-mono">u(t)</text>
        <text x="12" y={rowCenters[0] + 8} className="fill-slate-500 text-[9.5px] font-mono">0°</text>

        <text x="12" y={rowCenters[1] - 8} className="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold font-mono">u̇(t)</text>
        <text x="12" y={rowCenters[1] + 8} className="fill-emerald-600 dark:fill-emerald-400 text-[9.5px] font-mono">+90°</text>

        <text x="12" y={rowCenters[2] - 8} className="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold font-mono">ü(t)</text>
        <text x="12" y={rowCenters[2] + 8} className="fill-rose-600 dark:fill-rose-400 text-[9.5px] font-mono">+180°</text>

        {/* Bottom time ticks */}
        <text x={xMap(0)} y="282" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">0</text>
        <text x={xMap(0.125)} y="282" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">Tₙ/4</text>
        <text x={xMap(0.25)} y="282" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">Tₙ/2</text>
        <text x={xMap(0.5)} y="282" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">Tₙ</text>
        <text x={xMap(1)} y="282" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">2Tₙ</text>

        {/* Right Panel: Rotating Phasor Circle */}
        <g transform="translate(596, 148)">
          <circle cx="0" cy="0" r="72" className="fill-white dark:fill-slate-950/60 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.4" strokeDasharray="4 4" />
          <line x1="-84" y1="0" x2="84" y2="0" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
          <line x1="0" y1="-84" x2="0" y2="84" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />

          {/* Displacement vector u (0 deg -> right) */}
          <line x1="0" y1="0" x2="64" y2="0" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="3" />
          <polygon points="70,0 60,-5 60,5" className="fill-sky-600 dark:fill-sky-400" />
          <text x="58" y="18" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[11px] font-bold font-mono">u₀</text>

          {/* Velocity vector v (+90 deg CCW -> up) */}
          <line x1="0" y1="0" x2="0" y2="-64" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="3" />
          <polygon points="0,-70 -5,-60 5,-60" className="fill-emerald-600 dark:fill-emerald-400" />
          <text x="26" y="-58" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold font-mono">ωₙu₀</text>

          {/* Acceleration vector a (+180 deg -> left) */}
          <line x1="0" y1="0" x2="-64" y2="0" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="3" />
          <polygon points="-70,0 -60,-5 -60,5" className="fill-rose-600 dark:fill-rose-400" />
          <text x="-54" y="18" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold font-mono">ωₙ²u₀</text>

          {/* Right angle arc */}
          <path d="M 16 0 A 16 16 0 0 0 0 -16" fill="none" className="stroke-orange-600 dark:stroke-orange-400" strokeWidth="1.8" />
          <text x="22" y="-14" className="fill-orange-700 dark:fill-orange-300 text-[10px] font-mono">90°</text>

          <text x="0" y="96" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold">
            {isFa ? 'دیاگرام بردار فاز (Phasor)' : 'Phase Quadrature (Phasor)'}
          </text>
        </g>
      </svg>
    );
  }

  // 6. Energy Cycle Infographic (Undamped vs Damped)
  if (id === 'energy_cycle' && curves?.kind === 'energy_cycle') {
    const w = 720;
    const h = 250;
    const panelW = 310;
    const panelH = 156;
    const yTop = 52;

    const renderPanel = (
      x0: number,
      title: string,
      data: typeof curves.undamped,
      showDissipated: boolean
    ) => {
      const xMap = (t: number) => x0 + (t / curves.tMax) * panelW;
      const yMap = (e: number) => yTop + (1 - e / (curves.e0 * 1.1)) * panelH;
      const ekPts = polylineFromPoints(data.map((p) => [xMap(p.t), yMap(p.ek)]));
      const esPts = polylineFromPoints(data.map((p) => [xMap(p.t), yMap(p.es)]));
      const emPts = polylineFromPoints(data.map((p) => [xMap(p.t), yMap(p.em)]));
      const edPts = polylineFromPoints(data.map((p) => [xMap(p.t), yMap(p.ed)]));

      return (
        <g>
          <text x={x0 + panelW / 2} y="30" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11.5px] font-bold">
            {title}
          </text>
          <rect x={x0} y={yTop} width={panelW} height={panelH} rx="6" className="fill-white dark:fill-slate-950/60 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1" />
          {[0, 0.5, 1.0].map((frac) => (
            <line key={frac} x1={x0} y1={yMap(frac * curves.e0)} x2={x0 + panelW} y2={yMap(frac * curves.e0)} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />
          ))}
          <polyline points={esPts} fill="none" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.1" />
          <polyline points={ekPts} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.1" />
          <polyline points={emPts} fill="none" className="stroke-[#173B59] dark:stroke-slate-100" strokeWidth="2.6" />
          {showDissipated && (
            <polyline points={edPts} fill="none" className="stroke-orange-600 dark:stroke-orange-400" strokeWidth="2.2" strokeDasharray="5 3" />
          )}
          <text x={x0} y={yTop + panelH + 16} className="fill-slate-500 text-[9.5px] font-mono">0</text>
          <text x={x0 + panelW / 2} y={yTop + panelH + 16} textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">Tₙ</text>
          <text x={x0 + panelW} y={yTop + panelH + 16} textAnchor="end" className="fill-slate-500 text-[9.5px] font-mono">2Tₙ</text>
        </g>
      );
    };

    return (
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-auto block"
        role="img"
        aria-label={isFa ? 'نمودار جریان تبدیل و اتلاف انرژی' : 'Energy interchange and dissipation chart'}
      >
        <rect x="0" y="0" width={w} height={h} rx="12" className="fill-slate-50 dark:fill-slate-900/70 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />
        {renderPanel(34, isFa ? 'الف) سیستم نامیرا (پایستگی کامل Eₘ = E₀)' : 'A) Undamped (Exact Conservation Eₘ = E₀)', curves.undamped, false)}
        {renderPanel(384, isFa ? 'ب) سیستم میرا (ζ = 8% · اتلاف پله‌ای)' : 'B) Viscously Damped (ζ = 8% · Stepwise Loss)', curves.damped, true)}

        {/* Unified Legend */}
        <g transform="translate(110, 232)">
          <line x1="0" y1="0" x2="18" y2="0" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.5" />
          <text x="24" y="4" className="fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono"><SvgSymText text="E_S (Strain)" /></text>
          <line x1="126" y1="0" x2="144" y2="0" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.5" />
          <text x="150" y="4" className="fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono"><SvgSymText text="E_K (Kinetic)" /></text>
          <line x1="256" y1="0" x2="274" y2="0" className="stroke-[#173B59] dark:stroke-slate-100" strokeWidth="2.8" />
          <text x="280" y="4" className="fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono"><SvgSymText text="E_M = E_K + E_S" /></text>
          <line x1="406" y1="0" x2="424" y2="0" className="stroke-orange-600 dark:stroke-orange-400" strokeWidth="2.4" strokeDasharray="5 3" />
          <text x="430" y="4" className="fill-orange-700 dark:fill-orange-300 text-[10.5px] font-mono"><SvgSymText text="E_D (Heat)" /></text>
        </g>
      </svg>
    );
  }

  // 7. Coulomb vs Viscous Envelope Comparison
  if (id === 'coulomb_vs_viscous_envelope' && curves?.kind === 'coulomb_vs_viscous_envelope') {
    const w = 720;
    const h = 270;
    const padL = 56;
    const padR = 26;
    const padT = 36;
    const padB = 40;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const yLim = curves.u0 * 1.15;
    const xMap = (t: number) => padL + (t / curves.tMax) * plotW;
    const yMap = (u: number) => padT + ((yLim - u) / (2 * yLim)) * plotH;

    const cPts = polylineFromPoints(curves.coulomb.map((p) => [xMap(p.t), yMap(p.u)]));
    const vPts = polylineFromPoints(curves.viscous.map((p) => [xMap(p.t), yMap(p.u)]));
    const vEnvPos = polylineFromPoints(curves.viscous.map((p) => [xMap(p.t), yMap(p.envelope)]));
    const vEnvNeg = polylineFromPoints(curves.viscous.map((p) => [xMap(p.t), yMap(-p.envelope)]));
    const linEndT = Math.min(curves.tMax, (curves.u0 * curves.summary.Tn) / (4 * curves.summary.uF));

    const deadTop = yMap(curves.summary.uF);
    const deadBot = yMap(-curves.summary.uF);

    return (
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-auto block"
        role="img"
        aria-label={isFa ? 'مقایسه پوش دامنه میرایی کولنی و میرایی ویسکوز' : 'Coulomb linear envelope vs viscous exponential envelope'}
      >
        <rect x="0" y="0" width={w} height={h} rx="12" className="fill-slate-50 dark:fill-slate-900/70 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />

        {/* Shaded Dead-Stop Band ±u_F */}
        <rect
          x={padL}
          y={deadTop}
          width={plotW}
          height={Math.max(4, deadBot - deadTop)}
          className="fill-rose-500/12 dark:fill-rose-400/15"
        />
        <line x1={padL} y1={yMap(0)} x2={w - padR} y2={yMap(0)} className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.3" />
        <text x={w - padR - 6} y={deadTop - 4} textAnchor="end" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-bold font-mono">
          <SvgSymText text="±u_F" /> ({isFa ? 'ناحیه توقف' : 'Stick Zone'})
        </text>

        {/* Viscous exponential envelopes */}
        <polyline points={vEnvPos} fill="none" className="stroke-sky-500/70" strokeWidth="1.4" strokeDasharray="4 4" />
        <polyline points={vEnvNeg} fill="none" className="stroke-sky-500/70" strokeWidth="1.4" strokeDasharray="4 4" />

        {/* Coulomb straight-line linear envelopes */}
        <line x1={xMap(0)} y1={yMap(curves.u0)} x2={xMap(linEndT)} y2={yMap(0)} className="stroke-rose-500/80" strokeWidth="1.5" strokeDasharray="6 3" />
        <line x1={xMap(0)} y1={yMap(-curves.u0)} x2={xMap(linEndT)} y2={yMap(0)} className="stroke-rose-500/80" strokeWidth="1.5" strokeDasharray="6 3" />

        {/* Viscous curve (blue) & Coulomb curve (rose) */}
        <polyline points={vPts} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.1" />
        <polyline points={cPts} fill="none" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.6" />

        {/* Stop time marker */}
        <circle
          cx={xMap(curves.summary.stopTime)}
          cy={yMap(curves.summary.permanentOffset)}
          r="5"
          className="fill-rose-600 dark:fill-rose-400 stroke-white dark:stroke-slate-900"
          strokeWidth="1.8"
        />
        <text
          x={xMap(curves.summary.stopTime) + 8}
          y={yMap(curves.summary.permanentOffset) - 10}
          className="fill-rose-700 dark:fill-rose-300 text-[10px] font-bold font-mono"
        >
          <SvgSymText text={`t_stop = ${curves.summary.stopTime.toFixed(1)}Tₙ`} />
        </text>

        {/* Legend */}
        <g transform="translate(64, 18)">
          <line x1="0" y1="4" x2="20" y2="4" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.6" />
          <text x="26" y="8" className="fill-rose-700 dark:fill-rose-300 text-[10.5px] font-bold">
            <SvgSymText text={isFa ? 'میرایی کولنی (پوش خطی −4u_F/چرخه + توقف کامل)' : 'Coulomb (Linear −4u_F/cycle + Dead Stop)'} />
          </text>
          <line x1="355" y1="4" x2="375" y2="4" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.2" />
          <text x="381" y="8" className="fill-sky-700 dark:fill-sky-300 text-[10.5px] font-bold">
            {isFa ? 'میرایی ویسکوز (پوش نمایی مجانبی)' : 'Viscous (Exponential Asymptotic)'}
          </text>
        </g>

        {/* X axis ticks */}
        {[0, 1, 2, 3, 4].map((t) => (
          <text key={t} x={xMap(t)} y={h - 14} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
            {t}Tₙ
          </text>
        ))}
      </svg>
    );
  }

  return null;
});
ChopraCh02DiagramSvg.displayName = 'ChopraCh02DiagramSvg';

/**
 * Full Engineering Diagram Card with figure title, scientific explanation, component list, and learning goal.
 */
export const ChopraCh02DiagramCard: React.FC<{
  spec: Ch02DiagramSpec;
  isFa: boolean;
}> = memo(({ spec, isFa }) => (
  <figure className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E2E] p-4 sm:p-5 space-y-3.5">
    <div className="space-y-1">
      <div className="text-[11.5px] font-semibold text-sky-700 dark:text-sky-300">
        {spec.figureNum} · {isFa ? 'دیاگرام مهندسی دقیق' : 'Precision Engineering Plate'}
      </div>
      <figcaption className="text-sm sm:text-[15px] font-bold text-[#0F273B] dark:text-slate-100 leading-snug">
        <RichMathText text={isFa ? spec.titleFa : spec.titleEn} />
      </figcaption>
    </div>

    <div className="overflow-x-auto">
      <ChopraCh02DiagramSvg id={spec.id} isFa={isFa} />
    </div>

    <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
      <RichMathText text={isFa ? spec.explanationFa : spec.explanationEn} />
    </p>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
      <div className="space-y-1">
        <div className="font-bold text-slate-800 dark:text-slate-200">
          {isFa ? 'اجزای کلیدی نگاره' : 'Key Components'}
        </div>
        <ul className="list-disc ps-4 space-y-1 text-slate-600 dark:text-slate-300 leading-relaxed">
          {(isFa ? spec.componentsFa : spec.componentsEn).map((item, idx) => (
            <li key={idx}>
              <RichMathText text={item} />
            </li>
          ))}
        </ul>
      </div>
      <div className="space-y-1">
        <div className="font-bold text-slate-800 dark:text-slate-200">
          {isFa ? 'هدف آموزشی نگاره' : 'Learning Objective'}
        </div>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
          <RichMathText text={isFa ? spec.learningGoalFa : spec.learningGoalEn} />
        </p>
      </div>
    </div>
  </figure>
));
ChopraCh02DiagramCard.displayName = 'ChopraCh02DiagramCard';

/**
 * End-of-Chapter Visual Concept Map linking Mass, Stiffness, Frequency, Damping, Energy, and Earthquake Engineering.
 */
export const ChopraCh02ConceptMapSvg: React.FC<{ isFa: boolean }> = memo(({ isFa }) => (
  <svg
    viewBox="0 0 820 340"
    className="w-full h-auto block"
    role="img"
    aria-label={isFa ? 'نقشه مفهومی فصل دوم ارتعاش آزاد' : 'Chapter 2 Free Vibration Concept Map'}
  >
    <rect x="4" y="4" width="812" height="332" rx="16" className="fill-slate-50 dark:fill-slate-900/70 stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />

    {/* Connecting edges */}
    <g className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.8" fill="none">
      <path d="M 188 86 L 316 146" />
      <path d="M 188 250 L 316 190" />
      <path d="M 504 146 L 626 86" />
      <path d="M 504 170 L 626 170" />
      <path d="M 504 194 L 626 254" />
      <path d="M 410 210 L 410 264" />
    </g>

    {/* Left Top: Mass m */}
    <rect x="28" y="44" width="162" height="74" rx="12" className="fill-white dark:fill-slate-950 stroke-sky-500/60" strokeWidth="1.6" />
    <text x="109" y="72" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[13px] font-bold">
      {isFa ? 'جرم مؤثر (m)' : 'Effective Mass (m)'}
    </text>
    <text x="109" y="94" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10.5px] font-mono">
      {isFa ? 'اینرسی m·ü · افزایش Tₙ' : 'Inertia m·ü · Longer Tₙ'}
    </text>

    {/* Left Bottom: Stiffness k */}
    <rect x="28" y="216" width="162" height="74" rx="12" className="fill-white dark:fill-slate-950 stroke-emerald-500/60" strokeWidth="1.6" />
    <text x="109" y="244" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[13px] font-bold">
      {isFa ? 'سختی جانبی (k)' : 'Lateral Stiffness (k)'}
    </text>
    <text x="109" y="266" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10.5px] font-mono">
      {isFa ? 'بازگرداننده k·u · کاهش Tₙ' : 'Restoring k·u · Shorter Tₙ'}
    </text>

    {/* Center Hub: Natural Frequency & Period */}
    <rect x="316" y="118" width="188" height="92" rx="14" className="fill-[#173B59] dark:fill-sky-700 stroke-[#0F273B] dark:stroke-sky-300" strokeWidth="2" />
    <text x="410" y="148" textAnchor="middle" className="fill-white text-[13px] font-bold">
      {isFa ? 'شناسنامه ارتعاش آزاد' : 'Intrinsic Dynamic ID'}
    </text>
    <text x="410" y="172" textAnchor="middle" className="fill-sky-100 text-[12px] font-mono">
      ωₙ = √(k/m) · Tₙ = 2π/ωₙ
    </text>
    <text x="410" y="194" textAnchor="middle" className="fill-orange-200 text-[10.5px]">
      {isFa ? 'مستقل از دامنه اولیه' : 'Amplitude-Independent'}
    </text>

    {/* Bottom Center: Earthquake Engineering */}
    <rect x="276" y="264" width="268" height="54" rx="12" className="fill-orange-50 dark:fill-orange-950/40 stroke-orange-500/70" strokeWidth="1.6" />
    <text x="410" y="287" textAnchor="middle" className="fill-orange-800 dark:fill-orange-300 text-[12px] font-bold">
      {isFa ? 'پیوند با مهندسی زلزله و آزمایش سازه' : 'Earthquake Engineering & Pull-Back Tests'}
    </text>
    <text x="410" y="305" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px]">
      {isFa ? 'Tₙ و ζ تنها ورودی‌های سازه‌ای تحلیل لرزه‌ای خطی هستند' : 'Tₙ & ζ uniquely govern linear SDOF seismic response'}
    </text>

    {/* Right Top: Viscous Damping */}
    <rect x="626" y="36" width="168" height="78" rx="12" className="fill-white dark:fill-slate-950 stroke-indigo-500/60" strokeWidth="1.6" />
    <text x="710" y="62" textAnchor="middle" className="fill-indigo-700 dark:fill-indigo-300 text-[12px] font-bold">
      {isFa ? 'میرایی ویسکوز (ζ)' : 'Viscous Damping (ζ)'}
    </text>
    <text x="710" y="82" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
      ζ&lt;1 · ζ=1 · ζ&gt;1
    </text>
    <text x="710" y="100" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
      {isFa ? 'پوش نمایی · δ ≈ 2πζ' : 'Exponential · δ ≈ 2πζ'}
    </text>

    {/* Right Middle: Energy Balance */}
    <rect x="626" y="132" width="168" height="76" rx="12" className="fill-white dark:fill-slate-950 stroke-teal-500/60" strokeWidth="1.6" />
    <text x="710" y="158" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[12px] font-bold">
      {isFa ? 'موازنه انرژی' : 'Energy Balance'}
    </text>
    <text x="710" y="178" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
      <SvgSymText text="E_K + E_S + E_D = E₀" />
    </text>
    <text x="710" y="196" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
      {isFa ? 'نرخ اتلاف: −c·u̇²' : 'Loss rate: −c·u̇²'}
    </text>

    {/* Right Bottom: Coulomb Friction */}
    <rect x="626" y="224" width="168" height="78" rx="12" className="fill-white dark:fill-slate-950 stroke-rose-500/60" strokeWidth="1.6" />
    <text x="710" y="250" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[12px] font-bold">
      <SvgSymText text={isFa ? 'میرایی کولنی (μ_f)' : 'Coulomb Friction (μ_f)'} />
    </text>
    <text x="710" y="270" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
      <SvgSymText text="−4u_F/cycle · T = Tₙ" />
    </text>
    <text x="710" y="288" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
      <SvgSymText text={isFa ? 'توقف کامل در |u| ≤ u_F' : 'Dead stop in |u| ≤ u_F'} />
    </text>
  </svg>
));
ChopraCh02ConceptMapSvg.displayName = 'ChopraCh02ConceptMapSvg';

export { CH02_DIAGRAM_SPECS };
