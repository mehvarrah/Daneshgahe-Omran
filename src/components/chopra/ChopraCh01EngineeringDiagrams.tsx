import React from 'react';
import {
  CH01_DIAGRAM_SPECS,
  type Ch01DiagramId,
} from '../../data/faculties/fac07/chopra_ch01_textbook_core';
import { RichMathText } from '../lesson/TextbookMath';

interface DiagramCardProps {
  id: Ch01DiagramId;
  isFa: boolean;
  compact?: boolean;
}

const SVG_FONT = 'ui-sans-serif, system-ui, -apple-system, sans-serif';
const SVG_MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

function renderSpringPath(x1: number, x2: number, y: number, coils = 6, amp = 8): string {
  const lead = 12;
  const bodyLen = x2 - x1 - 2 * lead;
  const step = bodyLen / (coils * 2);
  let d = `M ${x1} ${y} L ${x1 + lead} ${y}`;
  for (let i = 0; i < coils * 2; i++) {
    const px = x1 + lead + (i + 0.5) * step;
    const py = y + (i % 2 === 0 ? -amp : amp);
    d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  d += ` L ${x2 - lead} ${y} L ${x2} ${y}`;
  return d;
}

function renderDiagramSvg(id: Ch01DiagramId): React.ReactNode {
  switch (id) {
    case 'real_vs_ideal':
      return (
        <svg viewBox="0 0 760 270" className="w-full h-auto" role="img" aria-label="Real one-story frame idealized into an SDOF model">
          <defs>
            <marker id="ch1d-arr-blue" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#0284c7" />
            </marker>
            <marker id="ch1d-arr-slate" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#64748b" />
            </marker>
            <pattern id="ch1d-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#94a3b8" strokeWidth="1.5" />
            </pattern>
          </defs>

          {/* Panel A: Real One-Story Frame */}
          <rect x="16" y="14" width="290" height="242" rx="12" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
          <text x="161" y="36" textAnchor="middle" fontFamily={SVG_FONT} fontSize="12" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
            (a) Physical One-Story Frame
          </text>
          {/* Ground & footings */}
          <rect x="44" y="216" width="234" height="16" fill="url(#ch1d-hatch)" stroke="#64748b" strokeWidth="1.2" />
          {/* Columns */}
          <rect x="86" y="102" width="14" height="114" fill="#cbd5e1" stroke="#334155" strokeWidth="1.6" className="dark:fill-slate-700 dark:stroke-slate-300" />
          <rect x="222" y="102" width="14" height="114" fill="#cbd5e1" stroke="#334155" strokeWidth="1.6" className="dark:fill-slate-700 dark:stroke-slate-300" />
          {/* Heavy roof slab + equipment */}
          <rect x="64" y="76" width="194" height="26" rx="3" fill="#0284c7" fillOpacity="0.18" stroke="#0284c7" strokeWidth="2" />
          <rect x="116" y="56" width="90" height="20" rx="3" fill="#0284c7" fillOpacity="0.28" stroke="#0284c7" strokeWidth="1.4" />
          <text x="161" y="93" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11" fontWeight="700" fill="#0369a1" className="dark:fill-sky-300">
            Roof Slab + Dead Load (W)
          </text>
          {/* Height dimension */}
          <line x1="260" y1="102" x2="260" y2="216" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 3" />
          <text x="271" y="164" fontFamily={SVG_MONO} fontSize="11" fill="#475569" className="dark:fill-slate-300">h</text>
          <text x="155" y="156" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10.5" fill="#475569" className="dark:fill-slate-300">
            EI_c, h (2 columns)
          </text>
          {/* Lateral force */}
          <line x1="26" y1="89" x2="58" y2="89" stroke="#dc2626" strokeWidth="2.4" markerEnd="url(#ch1d-arr-blue)" />
          <text x="42" y="78" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11" fontWeight="700" fill="#0284c7">p(t)</text>

          {/* Transition Arrow */}
          <line x1="316" y1="135" x2="366" y2="135" stroke="#0284c7" strokeWidth="2.6" markerEnd="url(#ch1d-arr-blue)" />
          <text x="341" y="122" textAnchor="middle" fontFamily={SVG_FONT} fontSize="10.5" fontWeight="700" fill="#0284c7">
            SDOF
          </text>
          <text x="341" y="152" textAnchor="middle" fontFamily={SVG_FONT} fontSize="9.5" fill="#64748b" className="dark:fill-slate-400">
            m = W/g
          </text>

          {/* Panel B: Idealized SDOF Frame + Mechanical Equivalent */}
          <rect x="378" y="14" width="366" height="242" rx="12" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
          <text x="561" y="36" textAnchor="middle" fontFamily={SVG_FONT} fontSize="12" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
            (b) Idealized SDOF System (m, k, c)
          </text>

          {/* Fixed wall on left */}
          <rect x="404" y="88" width="16" height="106" fill="url(#ch1d-hatch)" stroke="#64748b" strokeWidth="1.4" />
          {/* Spring (top) */}
          <path d={renderSpringPath(420, 540, 114, 6, 9)} fill="none" stroke="#059669" strokeWidth="2.2" />
          <text x="480" y="96" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11.5" fontWeight="700" fill="#059669">
            k = 24EI_c / h³
          </text>
          {/* Damper (bottom) */}
          <line x1="420" y1="166" x2="466" y2="166" stroke="#d97706" strokeWidth="2.2" />
          <polyline points="466,154 504,154 504,178 466,178" fill="none" stroke="#d97706" strokeWidth="2.2" />
          <line x1="484" y1="158" x2="484" y2="174" stroke="#d97706" strokeWidth="3.2" />
          <line x1="484" y1="166" x2="540" y2="166" stroke="#d97706" strokeWidth="2.2" />
          <text x="480" y="196" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11.5" fontWeight="700" fill="#d97706">
            c (Viscous Damping)
          </text>

          {/* Lumped Mass Block */}
          <rect x="540" y="96" width="84" height="86" rx="8" fill="#0284c7" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2.4" />
          <text x="582" y="136" textAnchor="middle" fontFamily={SVG_MONO} fontSize="16" fontWeight="800" fill="#0369a1" className="dark:fill-sky-300">
            m
          </text>
          <text x="582" y="154" textAnchor="middle" fontFamily={SVG_FONT} fontSize="10" fill="#475569" className="dark:fill-slate-300">
            Lumped Mass
          </text>
          {/* Frictionless rollers */}
          <circle cx="558" cy="190" r="6" fill="none" stroke="#64748b" strokeWidth="1.6" />
          <circle cx="606" cy="190" r="6" fill="none" stroke="#64748b" strokeWidth="1.6" />
          <line x1="528" y1="197" x2="650" y2="197" stroke="#64748b" strokeWidth="1.6" />

          {/* Coordinate u(t) & Force p(t) */}
          <line x1="582" y1="74" x2="640" y2="74" stroke="#0284c7" strokeWidth="2.2" markerEnd="url(#ch1d-arr-blue)" />
          <line x1="582" y1="68" x2="582" y2="94" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 3" />
          <text x="612" y="66" textAnchor="middle" fontFamily={SVG_MONO} fontSize="12" fontWeight="700" fill="#0284c7">
            u(t) →
          </text>

          <line x1="628" y1="139" x2="704" y2="139" stroke="#0284c7" strokeWidth="2.6" markerEnd="url(#ch1d-arr-blue)" />
          <text x="670" y="128" textAnchor="middle" fontFamily={SVG_MONO} fontSize="12" fontWeight="700" fill="#0284c7">
            p(t)
          </text>
          <text x="561" y="236" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11" fill="#475569" className="dark:fill-slate-300">
            1 Independent Coordinate: u(t)  |  Massless Columns
          </text>
        </svg>
      );

    case 'sdof_vs_mdof':
      return (
        <svg viewBox="0 0 760 270" className="w-full h-auto" role="img" aria-label="Comparison of SDOF, 3-DOF MDOF, and Continuous systems">
          <defs>
            <marker id="ch1d-s2-arr" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
              <path d="M0,0 L7,3.5 L0,7 Z" fill="#0284c7" />
            </marker>
          </defs>

          {/* Column 1: SDOF */}
          <rect x="14" y="14" width="224" height="242" rx="12" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
          <text x="126" y="36" textAnchor="middle" fontFamily={SVG_FONT} fontSize="12" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
            SDOF (N = 1)
          </text>
          <line x1="50" y1="218" x2="202" y2="218" stroke="#64748b" strokeWidth="2.2" />
          {/* Deformed frame */}
          <path d="M 80 218 C 80 175, 102 155, 102 118" fill="none" stroke="#059669" strokeWidth="2.4" />
          <path d="M 164 218 C 164 175, 186 155, 186 118" fill="none" stroke="#059669" strokeWidth="2.4" />
          <rect x="94" y="102" width="100" height="16" rx="3" fill="#0284c7" fillOpacity="0.22" stroke="#0284c7" strokeWidth="2" />
          <line x1="80" y1="110" x2="100" y2="110" stroke="#0284c7" strokeWidth="2" markerEnd="url(#ch1d-s2-arr)" />
          <text x="64" y="106" fontFamily={SVG_MONO} fontSize="11.5" fontWeight="700" fill="#0284c7">u₁(t)</text>
          <text x="144" y="114" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10.5" fontWeight="700" fill="#0369a1" className="dark:fill-sky-300">m₁</text>
          <text x="126" y="242" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10.5" fill="#475569" className="dark:fill-slate-300">
            1 Scalar ODE
          </text>

          {/* Column 2: 3-DOF MDOF */}
          <rect x="262" y="14" width="236" height="242" rx="12" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
          <text x="380" y="36" textAnchor="middle" fontFamily={SVG_FONT} fontSize="12" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
            MDOF Frame (N = 3)
          </text>
          <line x1="302" y1="218" x2="458" y2="218" stroke="#64748b" strokeWidth="2.2" />
          {/* 3-story columns shifted progressively */}
          <polyline points="334,218 344,172 356,126 368,80" fill="none" stroke="#d97706" strokeWidth="2.2" />
          <polyline points="414,218 424,172 436,126 448,80" fill="none" stroke="#d97706" strokeWidth="2.2" />
          {[
            { x: 340, y: 164, m: 'm₁', u: 'u₁(t)' },
            { x: 352, y: 118, m: 'm₂', u: 'u₂(t)' },
            { x: 364, y: 72, m: 'm₃', u: 'u₃(t)' },
          ].map((fl, idx) => (
            <g key={idx}>
              <rect x={fl.x} y={fl.y} width="90" height="12" rx="2" fill="#d97706" fillOpacity="0.2" stroke="#d97706" strokeWidth="1.8" />
              <text x={fl.x + 45} y={fl.y + 9.5} textAnchor="middle" fontFamily={SVG_MONO} fontSize="9.5" fontWeight="700" fill="#b45309" className="dark:fill-amber-300">
                {fl.m}
              </text>
              <line x1={fl.x - 24} y1={fl.y + 6} x2={fl.x - 4} y2={fl.y + 6} stroke="#0284c7" strokeWidth="1.8" markerEnd="url(#ch1d-s2-arr)" />
              <text x={fl.x - 44} y={fl.y + 9} fontFamily={SVG_MONO} fontSize="10" fontWeight="700" fill="#0284c7">{fl.u}</text>
            </g>
          ))}
          <text x="380" y="242" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10.5" fill="#475569" className="dark:fill-slate-300">
            M ü + C u̇ + K u = p(t)
          </text>

          {/* Column 3: Continuous Infinite-DOF */}
          <rect x="522" y="14" width="224" height="242" rx="12" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
          <text x="634" y="36" textAnchor="middle" fontFamily={SVG_FONT} fontSize="12" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
            Continuous (N = ∞)
          </text>
          <line x1="560" y1="218" x2="708" y2="218" stroke="#64748b" strokeWidth="2.2" />
          {/* Undeformed vertical chimney */}
          <line x1="620" y1="218" x2="620" y2="66" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" />
          {/* Curved continuous cantilever */}
          <path d="M 620 218 Q 624 142, 668 68" fill="none" stroke="#4f46e5" strokeWidth="5" strokeLinecap="round" />
          <line x1="620" y1="126" x2="641" y2="126" stroke="#4f46e5" strokeWidth="1.8" markerEnd="url(#ch1d-s2-arr)" />
          <text x="652" y="130" fontFamily={SVG_MONO} fontSize="10.5" fontWeight="700" fill="#4f46e5" className="dark:fill-indigo-300">
            u(x, t)
          </text>
          <text x="588" y="156" fontFamily={SVG_MONO} fontSize="10" fill="#64748b" className="dark:fill-slate-400">m̄(x)</text>
          <text x="634" y="242" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10.5" fill="#475569" className="dark:fill-slate-300">
            4th-Order PDE
          </text>
        </svg>
      );

    case 'msd_complete':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label="Complete Mass-Spring-Damper mechanical model">
          <defs>
            <marker id="ch1d-s3-arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#0284c7" />
            </marker>
            <pattern id="ch1d-s3-h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#94a3b8" strokeWidth="1.4" />
            </pattern>
          </defs>
          {/* Fixed reference wall */}
          <rect x="64" y="54" width="22" height="148" fill="url(#ch1d-s3-h)" stroke="#64748b" strokeWidth="1.6" />
          {/* Spring element */}
          <path d={renderSpringPath(86, 310, 96, 8, 12)} fill="none" stroke="#059669" strokeWidth="2.6" />
          <text x="198" y="70" textAnchor="middle" fontFamily={SVG_MONO} fontSize="12" fontWeight="700" fill="#059669">
            Linear Spring: f_S = k · u
          </text>
          {/* Viscous Dashpot */}
          <line x1="86" y1="162" x2="168" y2="162" stroke="#d97706" strokeWidth="2.6" />
          <polyline points="168,144 232,144 232,180 168,180" fill="none" stroke="#d97706" strokeWidth="2.6" />
          <line x1="198" y1="150" x2="198" y2="174" stroke="#d97706" strokeWidth="4" />
          <line x1="198" y1="162" x2="310" y2="162" stroke="#d97706" strokeWidth="2.6" />
          <text x="198" y="198" textAnchor="middle" fontFamily={SVG_MONO} fontSize="12" fontWeight="700" fill="#d97706">
            Viscous Damper: f_D = c · u̇
          </text>

          {/* Rigid Mass */}
          <rect x="310" y="68" width="136" height="118" rx="10" fill="#0284c7" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2.8" />
          <text x="378" y="118" textAnchor="middle" fontFamily={SVG_MONO} fontSize="22" fontWeight="800" fill="#0369a1" className="dark:fill-sky-300">
            m
          </text>
          <text x="378" y="142" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11" fill="#475569" className="dark:fill-slate-300">
            f_I = m · ü
          </text>
          <text x="378" y="160" textAnchor="middle" fontFamily={SVG_FONT} fontSize="10" fill="#64748b" className="dark:fill-slate-400">
            Rigid Mass [kg]
          </text>

          {/* Rollers & Track */}
          <circle cx="340" cy="196" r="8" fill="none" stroke="#64748b" strokeWidth="1.8" />
          <circle cx="416" cy="196" r="8" fill="none" stroke="#64748b" strokeWidth="1.8" />
          <line x1="274" y1="206" x2="540" y2="206" stroke="#64748b" strokeWidth="2" />

          {/* Equilibrium datum & u(t) */}
          <line x1="378" y1="28" x2="378" y2="66" stroke="#64748b" strokeWidth="1.4" strokeDasharray="4 3" />
          <line x1="378" y1="42" x2="466" y2="42" stroke="#0284c7" strokeWidth="2.4" markerEnd="url(#ch1d-s3-arr)" />
          <text x="424" y="32" textAnchor="middle" fontFamily={SVG_MONO} fontSize="12.5" fontWeight="700" fill="#0284c7">
            +u(t), u̇(t), ü(t)
          </text>

          {/* External force actuator */}
          <line x1="452" y1="127" x2="564" y2="127" stroke="#dc2626" strokeWidth="3" markerEnd="url(#ch1d-s3-arr)" />
          <text x="514" y="114" textAnchor="middle" fontFamily={SVG_MONO} fontSize="13" fontWeight="700" fill="#dc2626">
            p(t) [N]
          </text>

          {/* Summary callout box */}
          <rect x="580" y="64" width="160" height="122" rx="10" fill="none" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 3" />
          <text x="660" y="88" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
            Energy Roles
          </text>
          <text x="592" y="112" fontFamily={SVG_MONO} fontSize="10.5" fill="#0284c7">• m → E_K = ½mu̇²</text>
          <text x="592" y="136" fontFamily={SVG_MONO} fontSize="10.5" fill="#059669">• k → E_S = ½ku²</text>
          <text x="592" y="160" fontFamily={SVG_MONO} fontSize="10.5" fill="#d97706">• c → P_D = cu̇²</text>
        </svg>
      );

    case 'force_disp_suite':
      return (
        <svg viewBox="0 0 760 265" className="w-full h-auto" role="img" aria-label="Force-displacement relations: Linear Elastic, Bilinear, Hardening/Softening, Boundary Conditions">
          {[
            { x: 16, title: '(a) Linear Elastic', sub: 'f_S = k · u' },
            { x: 200, title: '(b) Elastoplastic', sub: 'Yield at (u_y, f_y)' },
            { x: 384, title: '(c) Hardening / Soft.', sub: 'Tangent k_t(u)' },
            { x: 568, title: '(d) Support Effect', sub: '12EI/h³ vs 3EI/h³' },
          ].map((p, idx) => (
            <g key={idx}>
              <rect x={p.x} y="14" width="174" height="236" rx="10" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
              <text x={p.x + 87} y="34" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
                {p.title}
              </text>
              {/* Axes */}
              <line x1={p.x + 28} y1="204" x2={p.x + 158} y2="204" stroke="#64748b" strokeWidth="1.4" />
              <line x1={p.x + 28} y1="204" x2={p.x + 28} y2="56" stroke="#64748b" strokeWidth="1.4" />
              <text x={p.x + 154} y="219" textAnchor="end" fontFamily={SVG_MONO} fontSize="10" fill="#64748b">u</text>
              <text x={p.x + 22} y="64" textAnchor="end" fontFamily={SVG_MONO} fontSize="10" fill="#64748b">f_S</text>
              <text x={p.x + 87} y="238" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10" fill="#475569" className="dark:fill-slate-300">
                {p.sub}
              </text>
            </g>
          ))}
          {/* (a) Linear Elastic */}
          <line x1="44" y1="204" x2="156" y2="78" stroke="#059669" strokeWidth="2.8" />
          <polyline points="92,150 124,150 124,114" fill="none" stroke="#0284c7" strokeWidth="1.4" strokeDasharray="3 2" />
          <text x="134" y="138" fontFamily={SVG_MONO} fontSize="10.5" fontWeight="700" fill="#059669">k</text>

          {/* (b) Bilinear Elastoplastic */}
          <polyline points="228,204 282,110 348,110" fill="none" stroke="#dc2626" strokeWidth="2.8" />
          <line x1="282" y1="110" x2="282" y2="204" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="228" y1="110" x2="282" y2="110" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
          <circle cx="282" cy="110" r="3.8" fill="#dc2626" />
          <text x="282" y="218" textAnchor="middle" fontFamily={SVG_MONO} fontSize="9.5" fill="#dc2626">u_y</text>
          <text x="242" y="104" fontFamily={SVG_MONO} fontSize="9.5" fill="#dc2626">f_y</text>

          {/* (c) Hardening vs Softening */}
          <path d="M 412 204 Q 456 176, 514 68" fill="none" stroke="#0284c7" strokeWidth="2.4" />
          <path d="M 412 204 Q 440 118, 526 106" fill="none" stroke="#d97706" strokeWidth="2.4" />
          <text x="488" y="76" fontFamily={SVG_FONT} fontSize="9.5" fontWeight="700" fill="#0284c7">Hardening</text>
          <text x="486" y="122" fontFamily={SVG_FONT} fontSize="9.5" fontWeight="700" fill="#d97706">Softening</text>

          {/* (d) Fixed-Fixed (4x) vs Pinned-Fixed (1x) */}
          <line x1="596" y1="204" x2="646" y2="70" stroke="#059669" strokeWidth="2.8" />
          <line x1="596" y1="204" x2="722" y2="170" stroke="#d97706" strokeWidth="2.6" />
          <text x="652" y="84" fontFamily={SVG_MONO} fontSize="9.5" fontWeight="700" fill="#059669">Fixed (4k₀)</text>
          <text x="668" y="162" fontFamily={SVG_MONO} fontSize="9.5" fontWeight="700" fill="#d97706">Pinned (k₀)</text>
        </svg>
      );

    case 'damping_velocity':
      return (
        <svg viewBox="0 0 760 255" className="w-full h-auto" role="img" aria-label="Viscous damping force vs velocity and 90-degree phase shift with spring force">
          {/* Left: f_D vs velocity */}
          <rect x="16" y="14" width="320" height="226" rx="12" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
          <text x="176" y="36" textAnchor="middle" fontFamily={SVG_FONT} fontSize="12" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
            (a) Linear Viscous Damping Law
          </text>
          <line x1="56" y1="138" x2="300" y2="138" stroke="#64748b" strokeWidth="1.5" />
          <line x1="176" y1="54" x2="176" y2="218" stroke="#64748b" strokeWidth="1.5" />
          <line x1="86" y1="204" x2="266" y2="72" stroke="#d97706" strokeWidth="3" />
          <text x="294" y="153" textAnchor="end" fontFamily={SVG_MONO} fontSize="11" fill="#64748b">u̇ [m/s]</text>
          <text x="184" y="64" fontFamily={SVG_MONO} fontSize="11" fill="#64748b">f_D [N]</text>
          <text x="242" y="96" fontFamily={SVG_MONO} fontSize="11.5" fontWeight="700" fill="#d97706">Slope = c</text>
          <text x="176" y="232" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10.5" fill="#475569" className="dark:fill-slate-300">
            f_D = c·u̇  (Zero when u̇ = 0)
          </text>

          {/* Right: 90 deg phase separation */}
          <rect x="356" y="14" width="388" height="226" rx="12" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
          <text x="550" y="36" textAnchor="middle" fontFamily={SVG_FONT} fontSize="12" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
            (b) 90° Phase Separation: Spring f_S vs. Damper f_D
          </text>
          <line x1="392" y1="136" x2="718" y2="136" stroke="#94a3b8" strokeWidth="1.3" strokeDasharray="3 3" />
          <line x1="392" y1="60" x2="392" y2="212" stroke="#64748b" strokeWidth="1.5" />
          {/* Cosine wave: f_S */}
          <path
            d="M 392 78 C 430 78, 444 194, 482 194 C 520 194, 534 78, 572 78 C 610 78, 624 194, 662 194 C 686 194, 700 156, 714 136"
            fill="none"
            stroke="#059669"
            strokeWidth="2.6"
          />
          {/* Negative sine wave: f_D */}
          <path
            d="M 392 136 C 414 176, 424 182, 437 182 C 460 182, 482 90, 527 90 C 572 90, 594 182, 617 182 C 648 182, 678 90, 707 90"
            fill="none"
            stroke="#d97706"
            strokeWidth="2.6"
            strokeDasharray="6 3"
          />
          <text x="412" y="70" fontFamily={SVG_MONO} fontSize="10.5" fontWeight="700" fill="#059669">f_S = ku (Peak at u_max)</text>
          <text x="546" y="78" fontFamily={SVG_MONO} fontSize="10.5" fontWeight="700" fill="#d97706">f_D = cu̇ (Peak at u = 0)</text>
          <text x="550" y="232" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10.5" fill="#475569" className="dark:fill-slate-300">
            Energy Dissipated per Cycle: E_D = ∮ f_D du &gt; 0
          </text>
        </svg>
      );

    case 'fbd_external_forces':
      return (
        <svg viewBox="0 0 760 255" className="w-full h-auto" role="img" aria-label="Free-body diagram of SDOF mass under external force p(t)">
          <defs>
            <marker id="ch1d-f-red" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#dc2626" />
            </marker>
            <marker id="ch1d-f-green" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#059669" />
            </marker>
            <marker id="ch1d-f-amber" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#d97706" />
            </marker>
            <marker id="ch1d-f-indigo" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#4f46e5" />
            </marker>
          </defs>

          {/* Positive sign convention */}
          <line x1="304" y1="36" x2="454" y2="36" stroke="#0284c7" strokeWidth="2.2" markerEnd="url(#ch1d-f-indigo)" />
          <text x="379" y="26" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11.5" fontWeight="700" fill="#0284c7">
            Positive Direction: +u, +u̇, +ü →
          </text>

          {/* Isolated Mass Block */}
          <rect x="304" y="64" width="152" height="128" rx="12" fill="#0284c7" fillOpacity="0.14" stroke="#0284c7" strokeWidth="2.8" />
          <text x="380" y="122" textAnchor="middle" fontFamily={SVG_MONO} fontSize="24" fontWeight="800" fill="#0369a1" className="dark:fill-sky-300">
            m
          </text>
          <text x="380" y="146" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11" fill="#475569" className="dark:fill-slate-300">
            Isolated FBD
          </text>

          {/* Leftward resisting forces */}
          <line x1="300" y1="90" x2="156" y2="90" stroke="#059669" strokeWidth="3" markerEnd="url(#ch1d-f-green)" />
          <text x="224" y="80" textAnchor="middle" fontFamily={SVG_MONO} fontSize="12" fontWeight="700" fill="#059669">
            f_S = k · u(t)
          </text>

          <line x1="300" y1="130" x2="156" y2="130" stroke="#d97706" strokeWidth="3" markerEnd="url(#ch1d-f-amber)" />
          <text x="224" y="120" textAnchor="middle" fontFamily={SVG_MONO} fontSize="12" fontWeight="700" fill="#d97706">
            f_D = c · u̇(t)
          </text>

          <line x1="300" y1="170" x2="156" y2="170" stroke="#4f46e5" strokeWidth="3" strokeDasharray="6 3" markerEnd="url(#ch1d-f-indigo)" />
          <text x="224" y="160" textAnchor="middle" fontFamily={SVG_MONO} fontSize="12" fontWeight="700" fill="#4f46e5" className="dark:fill-indigo-300">
            f_I = m · ü(t) (d’Alembert)
          </text>

          {/* Rightward external applied force */}
          <line x1="462" y1="128" x2="626" y2="128" stroke="#dc2626" strokeWidth="3.4" markerEnd="url(#ch1d-f-red)" />
          <text x="546" y="114" textAnchor="middle" fontFamily={SVG_MONO} fontSize="13.5" fontWeight="800" fill="#dc2626">
            p(t)
          </text>
          <text x="546" y="148" textAnchor="middle" fontFamily={SVG_FONT} fontSize="10.5" fill="#64748b" className="dark:fill-slate-400">
            External Dynamic Force
          </text>

          {/* Governing Equation Banner */}
          <rect x="130" y="210" width="500" height="34" rx="8" fill="#0f172a" fillOpacity="0.05" stroke="#94a3b8" strokeWidth="1.2" className="dark:fill-slate-800/70" />
          <text x="380" y="232" textAnchor="middle" fontFamily={SVG_MONO} fontSize="13" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
            ΣF_x = 0  ⇒  f_I + f_D + f_S = p(t)  ⇒  m ü + c u̇ + k u = p(t)
          </text>
        </svg>
      );

    case 'load_vs_response':
      return (
        <svg viewBox="0 0 760 260" className="w-full h-auto" role="img" aria-label="Dynamic step load p(t) vs amplified oscillatory response u(t)">
          {/* Top Channel: Step Load p(t) */}
          <rect x="24" y="14" width="712" height="96" rx="10" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
          <text x="42" y="34" fontFamily={SVG_FONT} fontSize="11.5" fontWeight="700" fill="#dc2626">
            Input: Sudden Step Load p(t) = p₀ (t &gt; 0)
          </text>
          <line x1="66" y1="92" x2="704" y2="92" stroke="#64748b" strokeWidth="1.4" />
          <line x1="66" y1="44" x2="66" y2="96" stroke="#64748b" strokeWidth="1.4" />
          <polyline points="66,92 104,92 104,54 694,54" fill="none" stroke="#dc2626" strokeWidth="2.8" />
          <text x="56" y="58" textAnchor="end" fontFamily={SVG_MONO} fontSize="10.5" fill="#dc2626">p₀</text>
          <text x="104" y="104" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10" fill="#64748b">t = 0</text>

          {/* Bottom Channel: Dynamic Response u(t) vs Static u_st */}
          <rect x="24" y="122" width="712" height="126" rx="10" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
          <text x="42" y="142" fontFamily={SVG_FONT} fontSize="11.5" fontWeight="700" fill="#0284c7">
            Output: Dynamic Response u(t) = (p₀/k)(1 − cos ω_n t)  [Peak = 2 · u_st!]
          </text>
          <line x1="66" y1="226" x2="704" y2="226" stroke="#64748b" strokeWidth="1.4" />
          <line x1="66" y1="148" x2="66" y2="232" stroke="#64748b" strokeWidth="1.4" />
          {/* Static baseline u_st */}
          <line x1="66" y1="190" x2="698" y2="190" stroke="#059669" strokeWidth="1.8" strokeDasharray="6 4" />
          <text x="698" y="184" textAnchor="end" fontFamily={SVG_MONO} fontSize="10.5" fontWeight="700" fill="#059669">
            Static u_st = p₀ / k
          </text>
          {/* Peak 2*u_st reference */}
          <line x1="104" y1="154" x2="698" y2="154" stroke="#dc2626" strokeWidth="1.1" strokeDasharray="3 3" />
          <text x="60" y="158" textAnchor="end" fontFamily={SVG_MONO} fontSize="10" fontWeight="700" fill="#dc2626">2 u_st</text>
          {/* Undamped dynamic response (1 - cos) */}
          <path
            d="M 104 226 C 142 226, 158 154, 196 154 C 234 154, 250 226, 288 226 C 326 226, 342 154, 380 154 C 418 154, 434 226, 472 226 C 510 226, 526 154, 564 154 C 602 154, 618 226, 656 226"
            fill="none"
            stroke="#0284c7"
            strokeWidth="2.8"
          />
          <circle cx="196" cy="154" r="4.5" fill="#dc2626" />
          <text x="196" y="148" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10" fontWeight="700" fill="#dc2626">
            DAF = 2.0 at t = T_n / 2
          </text>
        </svg>
      );

    case 'base_excitation_coords':
      return (
        <svg viewBox="0 0 760 270" className="w-full h-auto" role="img" aria-label="Earthquake base excitation coordinate system: u_g, u, and u^t = u_g + u">
          <defs>
            <marker id="ch1d-eq-arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#0284c7" />
            </marker>
            <marker id="ch1d-eq-red" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#dc2626" />
            </marker>
            <marker id="ch1d-eq-green" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#059669" />
            </marker>
            <pattern id="ch1d-eq-h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#94a3b8" strokeWidth="1.4" />
            </pattern>
          </defs>

          {/* Left panel: Actual Shaking Base */}
          <rect x="14" y="14" width="388" height="242" rx="12" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
          <text x="208" y="34" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11.5" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
            (a) Actual Earthquake Base Excitation
          </text>

          {/* Fixed inertial reference line */}
          <line x1="92" y1="48" x2="92" y2="240" stroke="#64748b" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="86" y="56" textAnchor="end" fontFamily={SVG_FONT} fontSize="9.5" fill="#64748b">Inertial</text>
          <text x="86" y="68" textAnchor="end" fontFamily={SVG_FONT} fontSize="9.5" fill="#64748b">Datum</text>

          {/* Moved ground slab (shifted right by u_g = 68px) */}
          <rect x="130" y="212" width="218" height="18" fill="url(#ch1d-eq-h)" stroke="#d97706" strokeWidth="1.8" />
          {/* Ghost vertical line from moved ground */}
          <line x1="160" y1="74" x2="160" y2="212" stroke="#d97706" strokeWidth="1.3" strokeDasharray="3 3" />

          {/* Bent columns from base (160, 290) to roof (218, 348) */}
          <path d="M 160 212 C 160 165, 218 152, 218 112" fill="none" stroke="#059669" strokeWidth="2.8" />
          <path d="M 290 212 C 290 165, 348 152, 348 112" fill="none" stroke="#059669" strokeWidth="2.8" />
          <rect x="208" y="92" width="150" height="22" rx="4" fill="#0284c7" fillOpacity="0.2" stroke="#0284c7" strokeWidth="2.2" />
          <text x="283" y="107" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11.5" fontWeight="700" fill="#0369a1" className="dark:fill-sky-300">
            Roof Mass m
          </text>

          {/* Dimension brackets: u_g, u, u^t */}
          {/* u_g at bottom */}
          <line x1="92" y1="224" x2="154" y2="224" stroke="#d97706" strokeWidth="2.2" markerEnd="url(#ch1d-eq-arr)" />
          <text x="124" y="246" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11" fontWeight="700" fill="#d97706">u_g(t)</text>

          {/* u relative */}
          <line x1="160" y1="80" x2="212" y2="80" stroke="#059669" strokeWidth="2.2" markerEnd="url(#ch1d-eq-green)" />
          <text x="188" y="73" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11" fontWeight="700" fill="#059669">u(t)</text>

          {/* u^t total */}
          <line x1="92" y1="58" x2="212" y2="58" stroke="#0284c7" strokeWidth="2.4" markerEnd="url(#ch1d-eq-arr)" />
          <text x="155" y="51" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11.5" fontWeight="700" fill="#0284c7">
            uᵗ(t) = u_g(t) + u(t)
          </text>

          {/* Equivalence sign */}
          <text x="424" y="142" textAnchor="middle" fontFamily={SVG_MONO} fontSize="22" fontWeight="800" fill="#0284c7">≡</text>

          {/* Right panel: Equivalent Fixed-Base Problem */}
          <rect x="446" y="14" width="300" height="242" rx="12" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
          <text x="596" y="34" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11.5" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
            (b) Equivalent Fixed-Base Force
          </text>
          <rect x="500" y="212" width="192" height="16" fill="url(#ch1d-eq-h)" stroke="#64748b" strokeWidth="1.4" />
          <path d="M 530 212 C 530 165, 566 152, 566 112" fill="none" stroke="#059669" strokeWidth="2.6" />
          <path d="M 642 212 C 642 165, 678 152, 678 112" fill="none" stroke="#059669" strokeWidth="2.6" />
          <rect x="556" y="92" width="132" height="22" rx="4" fill="#0284c7" fillOpacity="0.2" stroke="#0284c7" strokeWidth="2.2" />
          <text x="622" y="107" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11" fontWeight="700" fill="#0369a1" className="dark:fill-sky-300">m</text>

          {/* Effective earthquake force arrow */}
          <line x1="464" y1="103" x2="548" y2="103" stroke="#dc2626" strokeWidth="3" markerEnd="url(#ch1d-eq-red)" />
          <text x="506" y="84" textAnchor="middle" fontFamily={SVG_MONO} fontSize="11.5" fontWeight="700" fill="#dc2626">
            p_eff(t)
          </text>
          <text x="506" y="122" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10.5" fontWeight="700" fill="#dc2626">
            = −m ü_g(t)
          </text>
          <text x="596" y="246" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10.5" fill="#475569" className="dark:fill-slate-300">
            m ü + c u̇ + k u = −m ü_g(t)
          </text>
        </svg>
      );

    case 'static_dynamic_combo':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label="Superposition of Static and Dynamic response vs Nonlinear Yielding breakdown">
          {[
            { x: 14, w: 204, title: '(1) Static u_st', color: '#059669' },
            { x: 248, w: 214, title: '(2) Dynamic u_dyn(t)', color: '#0284c7' },
            { x: 492, w: 254, title: '(3) Combined Total u_tot(t)', color: '#4f46e5' },
          ].map((b, i) => (
            <g key={i}>
              <rect x={b.x} y="14" width={b.w} height="222" rx="10" fill="none" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
              <text x={b.x + b.w / 2} y="36" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11.5" fontWeight="700" fill={b.color}>
                {b.title}
              </text>
              <line x1={b.x + 20} y1="146" x2={b.x + b.w - 16} y2="146" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
            </g>
          ))}
          <text x="233" y="132" textAnchor="middle" fontFamily={SVG_MONO} fontSize="20" fontWeight="800" fill="#64748b">+</text>
          <text x="477" y="132" textAnchor="middle" fontFamily={SVG_MONO} fontSize="20" fontWeight="800" fill="#64748b">=</text>

          {/* Static horizontal line */}
          <line x1="34" y1="112" x2="198" y2="112" stroke="#059669" strokeWidth="3" />
          <text x="116" y="102" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10.5" fill="#059669">u_st = P_st / k</text>

          {/* Dynamic sine */}
          <path d="M 268 146 C 288 86, 308 86, 328 146 C 348 206, 368 206, 388 146 C 408 86, 428 86, 444 146" fill="none" stroke="#0284c7" strokeWidth="2.8" />

          {/* Total linear + yield cutoff */}
          <line x1="512" y1="84" x2="730" y2="84" stroke="#dc2626" strokeWidth="1.5" strokeDasharray="5 3" />
          <text x="728" y="76" textAnchor="end" fontFamily={SVG_MONO} fontSize="10" fontWeight="700" fill="#dc2626">Yield Limit u_y</text>
          {/* Linear sum */}
          <path d="M 512 112 C 534 52, 556 52, 578 112 C 600 172, 622 172, 644 112 C 666 52, 688 52, 712 112" fill="none" stroke="#4f46e5" strokeWidth="2.4" strokeDasharray="5 3" />
          {/* Nonlinear yielded drift */}
          <path d="M 512 112 C 526 76, 560 76, 578 102 C 600 154, 622 154, 644 98 C 662 72, 692 72, 712 96" fill="none" stroke="#dc2626" strokeWidth="2.8" />
          <text x="619" y="218" textAnchor="middle" fontFamily={SVG_MONO} fontSize="9.8" fill="#475569" className="dark:fill-slate-300">
            Valid ONLY if |u_tot| ≤ u_y
          </text>
        </svg>
      );

    case 'problem_flowchart':
      return (
        <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label="7-Stage Engineering Dynamic Analysis Flowchart">
          <defs>
            <marker id="ch1d-fl-arr" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
              <path d="M0,0 L7,3.5 L0,7 Z" fill="#0284c7" />
            </marker>
          </defs>
          {[
            { n: '1', t: 'Real Structure', s: 'W, E, I, h', x: 16, y: 26, c: '#0284c7' },
            { n: '2', t: 'Idealization', s: 'SDOF Model', x: 204, y: 26, c: '#0284c7' },
            { n: '3', t: 'Parameters', s: 'm, k, c', x: 392, y: 26, c: '#059669' },
            { n: '4', t: 'Eq. of Motion', s: 'mü+cu̇+ku=p', x: 580, y: 26, c: '#4f46e5' },
            { n: '5', t: 'Initial Cond.', s: 'u(0), u̇(0)', x: 580, y: 128, c: '#d97706' },
            { n: '6', t: 'Solve u(t)', s: 'Peak u_max', x: 300, y: 128, c: '#0284c7' },
            { n: '7', t: 'Design Forces', s: 'f_S=ku, V_b, M', x: 16, y: 128, c: '#dc2626' },
          ].map((node, idx) => (
            <g key={idx}>
              <rect
                x={node.x}
                y={node.y}
                width={node.n === '6' ? 244 : node.n === '7' ? 248 : 164}
                height="66"
                rx="10"
                fill={node.c}
                fillOpacity="0.1"
                stroke={node.c}
                strokeWidth="1.8"
              />
              <text x={node.x + 14} y={node.y + 24} fontFamily={SVG_MONO} fontSize="11" fontWeight="800" fill={node.c}>
                {node.n}. {node.t}
              </text>
              <text x={node.x + 14} y={node.y + 48} fontFamily={SVG_MONO} fontSize="11" fill="#334155" className="dark:fill-slate-200">
                {node.s}
              </text>
            </g>
          ))}
          {/* Flow arrows */}
          <line x1="180" y1="59" x2="198" y2="59" stroke="#0284c7" strokeWidth="2.2" markerEnd="url(#ch1d-fl-arr)" />
          <line x1="368" y1="59" x2="386" y2="59" stroke="#0284c7" strokeWidth="2.2" markerEnd="url(#ch1d-fl-arr)" />
          <line x1="556" y1="59" x2="574" y2="59" stroke="#0284c7" strokeWidth="2.2" markerEnd="url(#ch1d-fl-arr)" />
          <line x1="662" y1="92" x2="662" y2="122" stroke="#0284c7" strokeWidth="2.2" markerEnd="url(#ch1d-fl-arr)" />
          <line x1="580" y1="161" x2="550" y2="161" stroke="#0284c7" strokeWidth="2.2" markerEnd="url(#ch1d-fl-arr)" />
          <line x1="300" y1="161" x2="270" y2="161" stroke="#0284c7" strokeWidth="2.2" markerEnd="url(#ch1d-fl-arr)" />
        </svg>
      );
  }
}

export const ChopraCh01DiagramCard: React.FC<DiagramCardProps> = ({ id, isFa, compact = false }) => {
  const spec = CH01_DIAGRAM_SPECS.find((item) => item.id === id);
  if (!spec) return null;

  return (
    <figure className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/90 dark:bg-slate-900/75 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200/75 dark:border-slate-700/65 flex flex-wrap items-baseline justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-bold tracking-wide text-sky-700 dark:text-sky-300">
            {isFa ? spec.figureNumberFa : spec.figureNumberEn}
          </div>
          <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 leading-snug">
            <RichMathText text={isFa ? spec.titleFa : spec.titleEn} />
          </h4>
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400">
          <RichMathText text={isFa ? spec.titleEn : spec.titleFa} />
        </div>
      </div>

      <div className="p-3 sm:p-4 bg-slate-50/70 dark:bg-slate-950/60" dir="ltr">
        {renderDiagramSvg(id)}
      </div>

      <figcaption className="px-4 py-3 space-y-2 border-t border-slate-200/70 dark:border-slate-700/65">
        <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
          <RichMathText text={isFa ? spec.captionFa : spec.captionEn} />
        </p>
        {!compact && (
          <div className="pt-1.5 border-t border-slate-200/60 dark:border-slate-800 space-y-1">
            <div className="text-[11px] text-slate-600 dark:text-slate-400">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {isFa ? 'هدف آموزشی: ' : 'Educational Goal: '}
              </span>
              <RichMathText text={isFa ? spec.objectiveFa : spec.objectiveEn} />
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {isFa ? 'اجزای کلیدی: ' : 'Key Components: '}
              </span>
              <RichMathText text={(isFa ? spec.componentsFa : spec.componentsEn).join(' · ')} />
            </div>
          </div>
        )}
      </figcaption>
    </figure>
  );
};

export const ChopraCh01ConceptMapSvg: React.FC<{ isFa: boolean }> = ({ isFa }) => (
  <div className="rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white/90 dark:bg-slate-900/75 p-4">
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
      <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
        {isFa ? 'نقشه مفهومی جامع فصل اول (Chapter 1 Concept Map)' : 'Chapter 1 Comprehensive Visual Concept Map'}
      </h4>
      <span className="text-[11px] text-slate-500 dark:text-slate-400">
        Sec. 1.1 – 1.11 + Appendix 1
      </span>
    </div>
    <div dir="ltr" className="bg-slate-50/70 dark:bg-slate-950/60 rounded-xl p-2 sm:p-3">
      <svg viewBox="0 0 780 310" className="w-full h-auto" role="img" aria-label="Chapter 1 Structural Dynamics Concept Map">
        <defs>
          <marker id="ch1cm-arr" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#64748b" />
          </marker>
        </defs>

        {/* Central Hub */}
        <rect x="276" y="114" width="228" height="74" rx="14" fill="#0284c7" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2.4" />
        <text x="390" y="144" textAnchor="middle" fontFamily={SVG_FONT} fontSize="13" fontWeight="800" fill="#0369a1" className="dark:fill-sky-300">
          Equation of Motion (SDOF)
        </text>
        <text x="390" y="168" textAnchor="middle" fontFamily={SVG_MONO} fontSize="12" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
          m ü + c u̇ + f_S(u) = p(t)
        </text>

        {/* Top Left: Idealization */}
        <rect x="18" y="18" width="208" height="68" rx="10" fill="#059669" fillOpacity="0.1" stroke="#059669" strokeWidth="1.8" />
        <text x="122" y="42" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11.5" fontWeight="700" fill="#059669">
          1.1–1.2 Idealization &amp; DOF
        </text>
        <text x="122" y="64" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10" fill="#334155" className="dark:fill-slate-300">
          Lumped Mass · Single u(t)
        </text>
        <line x1="226" y1="68" x2="274" y2="124" stroke="#64748b" strokeWidth="1.6" markerEnd="url(#ch1cm-arr)" />

        {/* Bottom Left: Physical Parameters */}
        <rect x="18" y="218" width="208" height="74" rx="10" fill="#d97706" fillOpacity="0.1" stroke="#d97706" strokeWidth="1.8" />
        <text x="122" y="242" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11.5" fontWeight="700" fill="#d97706">
          1.3–1.4 &amp; App. 1: m, k, c
        </text>
        <text x="122" y="262" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10" fill="#334155" className="dark:fill-slate-300">
          12EI/h³ · 3EI/h³ · Flexible ρ
        </text>
        <text x="122" y="278" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10" fill="#334155" className="dark:fill-slate-300">
          Linear vs. Inelastic · Damping
        </text>
        <line x1="226" y1="234" x2="274" y2="178" stroke="#64748b" strokeWidth="1.6" markerEnd="url(#ch1cm-arr)" />

        {/* Top Right: Earthquake Excitation */}
        <rect x="554" y="18" width="208" height="74" rx="10" fill="#dc2626" fillOpacity="0.1" stroke="#dc2626" strokeWidth="1.8" />
        <text x="658" y="42" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11.5" fontWeight="700" fill="#dc2626">
          1.7 Base Excitation (EQ)
        </text>
        <text x="658" y="62" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10" fill="#334155" className="dark:fill-slate-300">
          uᵗ = u_g + u · p_eff = −mü_g
        </text>
        <text x="658" y="78" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10" fill="#334155" className="dark:fill-slate-300">
          Relative Drift Drives Stress
        </text>
        <line x1="554" y1="68" x2="506" y2="124" stroke="#64748b" strokeWidth="1.6" markerEnd="url(#ch1cm-arr)" />

        {/* Bottom Right: Solution Methods & Member Forces */}
        <rect x="554" y="218" width="208" height="74" rx="10" fill="#4f46e5" fillOpacity="0.1" stroke="#4f46e5" strokeWidth="1.8" />
        <text x="658" y="242" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11.5" fontWeight="700" fill="#4f46e5" className="dark:fill-indigo-300">
          1.8–1.10 Solvers &amp; Forces
        </text>
        <text x="658" y="262" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10" fill="#334155" className="dark:fill-slate-300">
          Classical · Duhamel · FFT · Num
        </text>
        <text x="658" y="278" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10" fill="#334155" className="dark:fill-slate-300">
          f_S = k·u_max → V_b, M_b
        </text>
        <line x1="506" y1="178" x2="552" y2="234" stroke="#64748b" strokeWidth="1.6" markerEnd="url(#ch1cm-arr)" />

        {/* Bottom Center: Superposition & Part I Roadmap */}
        <rect x="276" y="232" width="228" height="60" rx="10" fill="#0f172a" fillOpacity="0.06" stroke="#64748b" strokeWidth="1.4" className="dark:fill-slate-800/70" />
        <text x="390" y="254" textAnchor="middle" fontFamily={SVG_FONT} fontSize="11" fontWeight="700" fill="#0f172a" className="dark:fill-slate-100">
          1.9 Superposition &amp; 1.11 Part I
        </text>
        <text x="390" y="274" textAnchor="middle" fontFamily={SVG_MONO} fontSize="10" fill="#475569" className="dark:fill-slate-300">
          Ch. 2–8 Free → Harmonic → Spectra
        </text>
        <line x1="390" y1="188" x2="390" y2="228" stroke="#64748b" strokeWidth="1.6" markerEnd="url(#ch1cm-arr)" />
      </svg>
    </div>
  </div>
);
