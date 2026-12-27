import React from 'react';
import type { LessonDiagramType } from '../../data/university_lessons_types';

interface SpecialStructuresDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number | string>;
  lang?: 'fa' | 'en';
}

export const SpecialStructuresDiagram: React.FC<SpecialStructuresDiagramProps> = ({
  type,
  params = {},
  lang = 'fa',
}) => {
  const num = (k: string, fb: number) => {
    const v = Number(params[k]);
    return Number.isFinite(v) ? v : fb;
  };

  if (type === 'spec_bridge_hl93') {
    const L = num('L_span_m', 30);
    const S = num('S_girder_m', 2.6);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Bridge Girder HL-93 Live Load Diagram">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Deck girder span */}
        <rect x="40" y="128" width="340" height="12" rx="2" fill="#0d9488" />
        {/* Supports */}
        <polygon points="48,140 38,162 58,162" fill="#334155" />
        <polygon points="372,140 362,162 382,162" fill="#334155" />
        {/* Uniform lane load arrows */}
        {[65, 110, 155, 200, 245, 290, 335].map((x) => (
          <g key={x}>
            <line x1={x} y1="92" x2={x} y2="122" stroke="#0284c7" strokeWidth="1.5" />
            <polygon points={`${x},126 ${x - 3},119 ${x + 3},119`} fill="#0284c7" />
          </g>
        ))}
        {/* HL-93 3-Axle Design Truck */}
        <rect x="135" y="42" width="132" height="28" rx="4" fill="#dc2626" fillOpacity="0.18" stroke="#dc2626" strokeWidth="1.8" />
        {[150, 200, 250].map((x, idx) => (
          <g key={x}>
            <circle cx={x} cy="74" r="6" fill="#dc2626" />
            <text x={x} y="36" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">
              {idx === 0 ? '35 kN' : '145 kN'}
            </text>
          </g>
        ))}
        <text x="210" y="182" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-bold">
          Span L = {L} m · Girder Spacing S = {S} m · +33% IM
        </text>
        <text x="210" y="204" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'مدل بارگذاری پل HL-93 (کامیون طراحی سه‌محوره + بار خطی)' : 'AASHTO HL-93 Bridge Girder Live Load + Dynamic Impact Envelope'}
        </text>
      </svg>
    );
  }

  if (type === 'spec_tunnel_qsys') {
    const B = num('B_span_m', 10.5);
    const tMm = num('t_liner_mm', 250);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Tunnel Rock Mass Support & Liner Diagram">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Surrounding fractured rock mass */}
        <rect x="36" y="26" width="348" height="156" rx="10" fill="#007AFF" fillOpacity="0.1" stroke="#0066D6" strokeWidth="1.2" strokeDasharray="5 3" />
        {/* Tunnel arch opening + concrete liner */}
        <path d="M 140 165 L 140 105 A 70 65 0 0 1 280 105 L 280 165 Z" fill="#0d9488" fillOpacity="0.16" stroke="#0d9488" strokeWidth="6" />
        {/* Rock bolts radiating out */}
        {[155, 185, 210, 235, 265].map((bx, i) => {
          const ang = (-145 + i * 22.5) * (Math.PI / 180);
          const x0 = 210 + 70 * Math.cos(ang);
          const y0 = 105 + 65 * Math.sin(ang);
          const x1 = 210 + 108 * Math.cos(ang);
          const y1 = 105 + 92 * Math.sin(ang);
          return <line key={bx} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#0284c7" strokeWidth="2.2" />;
        })}
        {/* Roof rock pressure arrows */}
        {[185, 210, 235].map((x) => (
          <g key={x}>
            <line x1={x} y1="12" x2={x} y2="32" stroke="#dc2626" strokeWidth="1.8" />
            <polygon points={`${x},36 ${x - 3.5},28 ${x + 3.5},28`} fill="#dc2626" />
          </g>
        ))}
        <text x="210" y="132" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[9.5px] font-bold">
          Span B = {B} m · Liner t = {tMm} mm
        </text>
        <text x="210" y="204" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'مقطع تونل، راک‌بولت‌های شعاعی و آستر حلقوی (شاخص Q بارتون)' : 'Tunnel Excavation Profile, Radial Rock Bolts & Shotcrete Hoop Liner'}
        </text>
      </svg>
    );
  }

  if (type === 'spec_tall_wind') {
    const H = num('H_bldg_m', 160);
    const wWind = num('w_wind_kPa', 1.85);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Tall Building Lateral Wind Drift Diagram">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Ground line */}
        <line x1="60" y1="176" x2="360" y2="176" stroke="#334155" strokeWidth="3" />
        {/* Original vertical core outline */}
        <rect x="170" y="34" width="42" height="142" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
        {/* Swayed tall tower with outrigger band */}
        <path d="M 170 176 Q 178 100 198 34 L 240 34 Q 220 100 212 176 Z" fill="#0d9488" fillOpacity="0.22" stroke="#0d9488" strokeWidth="2.2" />
        <line x1="186" y1="88" x2="226" y2="88" stroke="#007AFF" strokeWidth="4" />
        {/* Lateral wind pressure arrows */}
        {[48, 78, 108, 138].map((y, idx) => (
          <g key={y}>
            <line x1={82 + idx * 8} y1={y} x2="165" y2={y} stroke="#0284c7" strokeWidth="2" />
            <polygon points={`170,${y} 162,${y - 3.5} 162,${y + 3.5}`} fill="#0284c7" />
          </g>
        ))}
        <text x="115" y="100" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-bold">
          w = {wWind} kPa
        </text>
        <text x="295" y="54" textAnchor="start" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-bold">
          H = {H} m (Δ_top)
        </text>
        <text x="295" y="92" textAnchor="start" className="fill-amber-700 dark:fill-amber-400 text-[9px] font-bold">
          Outrigger Belt Truss
        </text>
        <text x="210" y="204" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'تغییرمکان جانبی ساختمان بلند (خمش هسته + برش قاب) و کمربند خرپایی' : 'Tall Building Coupled Flexural-Shear Drift, Outrigger & P-Delta Stability'}
        </text>
      </svg>
    );
  }

  if (type === 'spec_offshore_wave') {
    const Hw = num('H_wave_m', 4.5);
    const d = num('d_water_m', 18);
    const Dp = num('D_pile_m', 1.4);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Offshore Monopile Airy Wave Morison Force">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Seabed */}
        <rect x="35" y="164" width="350" height="16" fill="#0066D6" fillOpacity="0.25" />
        <line x1="35" y1="164" x2="385" y2="164" stroke="#0066D6" strokeWidth="2.5" />
        {/* Sinusoidal wave surface */}
        <path d="M 35 74 Q 90 42 145 74 T 255 74 T 365 74" fill="none" stroke="#0284c7" strokeWidth="2.8" />
        <line x1="35" y1="74" x2="385" y2="74" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 3" />
        {/* Offshore monopile */}
        <rect x="196" y="34" width="24" height="142" fill="#0d9488" rx="2" />
        {/* Morison depth-varying force arrows */}
        {[66, 90, 115, 140].map((y, idx) => (
          <g key={y}>
            <line x1={120 + idx * 14} y1={y} x2="191" y2={y} stroke="#dc2626" strokeWidth="2" />
            <polygon points={`196,${y} 188,${y - 3.5} 188,${y + 3.5}`} fill="#dc2626" />
          </g>
        ))}
        <text x="234" y="54" textAnchor="start" className="fill-sky-700 dark:fill-sky-300 text-[9.5px] font-bold">
          H_wave = {Hw} m · d = {d} m
        </text>
        <text x="234" y="122" textAnchor="start" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">
          F_Morison (D={Dp} m)
        </text>
        <text x="210" y="204" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'پروفیل سرعت مداری موج خطی و نیروی پسار–لختی موریسون روی شمع دریایی' : 'Airy Wave Kinematics & Depth-Integrated Morison Pile Force'}
        </text>
      </svg>
    );
  }

  // spec_shell_cable_spatial
  const R = num('R_dome_m', 28);
  const f = num('sag_f_m', 7.5);
  return (
    <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Spatial Thin Dome & Parabolic Cable Diagram">
      <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
      {/* Left: Spherical thin dome + tension ring */}
      <path d="M 42 156 A 78 65 0 0 1 198 156" fill="#0d9488" fillOpacity="0.18" stroke="#0d9488" strokeWidth="3" />
      <line x1="40" y1="156" x2="200" y2="156" stroke="#007AFF" strokeWidth="3.5" />
      <text x="120" y="174" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[9px] font-bold">
        Dome R={R}m · Tension Ring
      </text>
      {/* Right: Parabolic suspended cable */}
      <line x1="232" y1="48" x2="232" y2="162" stroke="#334155" strokeWidth="3" />
      <line x1="382" y1="48" x2="382" y2="162" stroke="#334155" strokeWidth="3" />
      <path d="M 232 56 Q 307 148 382 56" fill="none" stroke="#0284c7" strokeWidth="2.8" />
      <line x1="232" y1="56" x2="382" y2="56" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 3" />
      <line x1="307" y1="56" x2="307" y2="102" stroke="#dc2626" strokeWidth="1.6" />
      <text x="315" y="84" textAnchor="start" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">
        sag f={f}m
      </text>
      <text x="307" y="174" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">
        H = wL² / 8f (Cable)
      </text>
      <text x="210" y="204" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
        {lang === 'fa' ? 'پوسته کروی جدارنازک با رینگ محیطی و تحلیل کابل سهموی معلق' : 'Spherical Membrane Dome with Ring Beam & Parabolic Cable Structure'}
      </text>
    </svg>
  );
};
