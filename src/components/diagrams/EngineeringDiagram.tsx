import React, { memo, useId } from 'react';
import { DiagramType } from '../../data/module_specs';
import type { LangMode } from '../../contracts/app';
import { SvgSymText } from '../lesson/TextbookMath';
import { resolveSubVariant, type DiagramSubVariant } from '../../lib/reader/diagram_subvariant';

export { resolveSubVariant, type DiagramSubVariant };

interface EngineeringDiagramProps {
  diagram: DiagramType;
  modKey?: string;
  params?: Record<string, number>;
  animPhase?: number; // 0..1 continuous loop
  mode?: 'thumb' | 'stage' | 'hero';
  langMode?: LangMode;
  nestedBox?: { x: number; y: number; width: number; height: number };
}

const DEFAULT_PARAMS: Record<string, number> = {
  P: 55,
  b: 60,
  t: 12,
  d: 18,
  A: 500,
  theta: 30,
  dx: 0.9,
  h: 220,
  delta: 2.0,
  L: 3.0,
  sigma: 140,
  E: 200,
  nu: 0.3,
  sigmaY: 250,
  FS: 1.8,
  dT: 55,
  T: 800,
  c: 25,
  T1: 300,
  ratio: 2.5,
  d2: 50,
  a: 2,
  M: 25,
  V: 60,
  Q: 300,
  I: 80,
  Fn: 8,
  EI: 10,
  w: 16,
  sx: 80,
  sy: -20,
  txy: 40,
  ex: 400,
  ey: -100,
  gxy: 300,
  p: 2.2,
  r: 400,
  Ix: 60,
  Iy: 20,
  Ixy: 15,
  bf: 120,
  tf: 20,
  hw: 120,
};

export const EngineeringDiagram: React.FC<EngineeringDiagramProps> = memo(({
  diagram,
  modKey,
  params = {},
  animPhase = 0.55,
  mode = 'stage',
  langMode = 'bi',
  nestedBox,
}) => {
  const uid = useId().replace(/:/g, '');
  const p = { ...DEFAULT_PARAMS, ...params };
  const isThumb = mode === 'thumb';
  const showLabels = !isThumb;
  const phase = Math.max(0, Math.min(1, animPhase));
  const wave = 0.5 + 0.5 * Math.sin(phase * Math.PI * 2);
  const v = resolveSubVariant(diagram, modKey);

  const arrowTeal = `arr-teal-${uid}`;
  const arrowAmber = `arr-amber-${uid}`;
  const arrowRose = `arr-rose-${uid}`;
  const hatchId = `hatch-${uid}`;
  const gridId = `grid-${uid}`;

  const renderContent = () => {
    switch (v) {
      case 'direct_shear': {
        const shift = phase * 18;
        return (
          <g>
            <rect x={100 + shift} y="61" width="180" height="46" rx="5" className="fill-sky-600/30 stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
            <rect x={100 - shift} y="113" width="180" height="46" rx="5" className="fill-teal-600/30 stroke-teal-600 dark:stroke-teal-400" strokeWidth="2" />
            <path d="M56 110H324" strokeDasharray="5 3" className="stroke-rose-500" strokeWidth="2" />
            <path d={`M${280+shift} 86H348`} className="stroke-amber-600 dark:stroke-amber-400" markerEnd={`url(#${arrowAmber})`} strokeWidth="3" />
            <path d={`M${100-shift} 135H32`} className="stroke-amber-600 dark:stroke-amber-400" markerEnd={`url(#${arrowAmber})`} strokeWidth="3" />
            {showLabels && <text x="190" y="188" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[14px] font-bold">V = {p.P} kN · A = {p.b * p.t} mm²</text>}
          </g>
        );
      }
      case 'pin_single':
      case 'pin_double': {
        const isDouble = v === 'pin_double';
        const dScale = Math.max(10, Math.min(24, (p.d || 16) * 0.9));
        const pull = phase * 10;
        const shearForce = (p.P || 45) / (isDouble ? 2 : 1);
        return (
          <g>
            <rect x="34" y="62" width="14" height="96" fill={`url(#${hatchId})`} className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.5" />
            <line x1="48" y1="54" x2="48" y2="166" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="2.5" />
            {isDouble ? (
              <>
                <path d="M 48,74 L 160,74 A 10,10 0 0 1 170,84 L 170,92 L 48,92 Z" className="fill-slate-300/80 dark:fill-slate-700/80 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
                <path d="M 48,128 L 170,128 L 170,136 A 10,10 0 0 1 160,146 L 48,146 Z" className="fill-slate-300/80 dark:fill-slate-700/80 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
              </>
            ) : (
              <rect x="48" y="82" width="122" height="28" rx="4" className="fill-slate-300/80 dark:fill-slate-700/80 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
            )}
            <g transform={`translate(${pull}, 0)`}>
              <rect
                x="118"
                y={isDouble ? 93 : 111}
                width="168"
                height={isDouble ? 34 : 28}
                rx="4"
                className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400"
                strokeWidth="2"
              />
              <circle cx="148" cy={110} r={dScale * 0.52} className="fill-amber-400/90 dark:fill-amber-500/85 stroke-amber-700 dark:stroke-amber-200" strokeWidth="2" />
              <line x1="286" y1={isDouble ? 110 : 125} x2="346" y2={isDouble ? 110 : 125} className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrowAmber})`} />
              {showLabels && (
                <text x="320" y={isDouble ? 96 : 112} textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[12px] font-bold">
                  P = {p.P} kN
                </text>
              )}
            </g>
            <line x1="148" y1="68" x2="148" y2="152" strokeDasharray="4 3" className="stroke-rose-500" strokeWidth="1.8" />
            {showLabels && (
              <>
                <text x="200" y="34" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold">
                  {isDouble
                    ? langMode === 'en'
                      ? `Double Shear (2 Planes): V = ${shearForce.toFixed(1)} kN each`
                      : `برش مضاعف (۲ صفحه): V = ${shearForce.toFixed(1)} kN`
                    : langMode === 'en'
                    ? `Single Shear Pin (d = ${p.d} mm, t = ${p.t} mm)`
                    : `اتصال تک‌برشی (d = ${p.d} mm, t = ${p.t} mm)`}
                </text>
                <text x="148" y="176" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText text={`τ_pin = ${((p.P * 1000) / ((isDouble ? 2 : 1) * ((Math.PI * p.d * p.d) / 4))).toFixed(1)} MPa`} />
                </text>
              </>
            )}
          </g>
        );
      }

      case 'shear_key_gear': {
        const rot = (phase - 0.5) * 14;
        return (
          <g>
            {/* Outer Gear Hub */}
            <g transform={`translate(190, 108) rotate(${rot})`}>
              <circle r="64" className="fill-slate-200/70 dark:fill-slate-800/80 stroke-slate-600 dark:stroke-slate-300" strokeWidth="2.5" strokeDasharray="10 6" />
              <circle r="38" className="fill-teal-600/15 dark:fill-teal-400/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              {/* Rectangular Key in Keyway */}
              <rect x="-10" y="-44" width="20" height="16" rx="2" className="fill-amber-400/90 dark:fill-amber-500 stroke-amber-800 dark:stroke-amber-100" strokeWidth="2" />
              {/* Shear cut plane through middle of key */}
              <line x1="-24" y1="-36" x2="24" y2="-36" strokeDasharray="4 2" className="stroke-rose-500" strokeWidth="2.2" />
              {/* Torque arc */}
              <path d="M 46,-28 A 54,54 0 0 1 46,28" fill="none" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.6" markerEnd={`url(#${arrowAmber})`} />
            </g>
            <circle cx="190" cy="108" r="24" className="fill-slate-400/40 stroke-slate-700 dark:stroke-slate-200" strokeWidth="2" />
            {showLabels && (
              <>
                <text x="190" y="26" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
                  {langMode === 'en' ? 'Shaft, Rectangular Key & Gear Hub Shear' : 'برش مستقیم خار مستطیلی بین شفت و توپی چرخ‌دنده'}
                </text>
                <text x="190" y="198" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText text={`F_key = T / r  ·  τ_key = F / (b · L) = ${((p.P * 1000) / Math.max(40, p.b * p.t)).toFixed(1)} MPa`} />
                </text>
              </>
            )}
          </g>
        );
      }

      case 'two_bar_truss':
      case 'beam_strut_fs': {
        const pull = wave * 7;
        return (
          <g>
            <rect x="44" y="42" width="14" height="142" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
            {/* Angled Top Tie Rod (Tension) */}
            <line x1="58" y1="62" x2="274" y2={132 + pull} className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="5.5" strokeLinecap="round" />
            {/* Horizontal Strut/Beam (Compression) */}
            <line x1="58" y1="142" x2="274" y2={132 + pull} className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="8" strokeLinecap="round" />
            <circle cx="58" cy="62" r="5" className="fill-slate-800 dark:fill-white" />
            <circle cx="58" cy="142" r="5" className="fill-slate-800 dark:fill-white" />
            <circle cx="274" cy={132 + pull} r="7" className="fill-amber-500 stroke-white dark:stroke-slate-900" strokeWidth="2" />
            {/* Downward Load P */}
            <line x1="274" y1={139 + pull} x2="274" y2={182 + pull} className="stroke-rose-500" strokeWidth="3" markerEnd={`url(#${arrowRose})`} />
            {showLabels && (
              <>
                <text x="165" y="76" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-bold">
                  {langMode === 'en' ? 'Tension Tie AB' : 'میله کششی AB'}
                </text>
                <text x="165" y="160" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-bold">
                  {langMode === 'en' ? 'Compression Strut BC' : 'عضو فشاری BC'}
                </text>
                <text x="318" y={170 + pull} className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-bold">
                  P = {p.P} kN
                </text>
              </>
            )}
          </g>
        );
      }

      case 'bolted_flange': {
        return (
          <g>
            <circle cx="190" cy="108" r="64" className="fill-slate-200/70 dark:fill-slate-800/70 stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
            <circle cx="190" cy="108" r="24" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            {[0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = ((deg + phase * 24) * Math.PI) / 180;
              return (
                <circle
                  key={deg}
                  cx={190 + 44 * Math.cos(rad)}
                  cy={108 + 44 * Math.sin(rad)}
                  r="6.5"
                  className="fill-amber-500 stroke-amber-800 dark:stroke-amber-200"
                  strokeWidth="1.5"
                />
              );
            })}
            <path d="M 262,76 A 76,76 0 0 1 262,140" fill="none" className="stroke-rose-500" strokeWidth="2.5" markerEnd={`url(#${arrowRose})`} />
            {showLabels && (
              <text x="190" y="198" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-semibold">
                <SvgSymText text={`P = ${p.P} kN · 6 Bolts · τ = V / (n·A_b)`} />
              </text>
            )}
          </g>
        );
      }

      case 'bolted_splice': {
        const pull = wave * 7;
        return (
          <g>
            {/* Left main plate */}
            <rect x="44" y="88" width="142" height="44" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            {/* Right main plate */}
            <rect x={192 + pull} y="88" width="142" height="44" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            {/* Top & bottom splice cover plates */}
            <rect x="112" y="70" width="156" height="16" rx="2" className="fill-slate-300/85 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
            <rect x="112" y="134" width="156" height="16" rx="2" className="fill-slate-300/85 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
            {/* 4 Bolt Shanks */}
            {[134, 166, 214 + pull * 0.5, 246 + pull * 0.5].map((bx, i) => (
              <rect key={i} x={bx - 4} y="66" width="8" height="88" rx="2" className="fill-amber-500/90 stroke-amber-800 dark:stroke-amber-100" strokeWidth="1.3" />
            ))}
            <line x1={334 + pull} y1="110" x2={368 + pull} y2="110" className="stroke-rose-500" strokeWidth="3" markerEnd={`url(#${arrowRose})`} />
            {showLabels && (
              <text x="190" y="186" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-semibold">
                <SvgSymText text={`Double-Shear Splice Plate · P = ${p.P} kN · FS = ${p.FS}`} />
              </text>
            )}
          </g>
        );
      }

      case 'punch_shear': {
        const drop = phase * 18;
        const dW = Math.max(36, Math.min(82, (p.d || 20) * 2.4));
        const tH = Math.max(16, Math.min(34, (p.t || 8) * 2.4));
        const cx = 190;
        const cy = 122;
        return (
          <g>
            <rect x="64" y={cy + tH} width="84" height="36" className="fill-slate-300 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.6" />
            <rect x={cx + dW / 2 + 6} y={cy + tH} width="84" height="36" className="fill-slate-300 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.6" />
            <rect x="64" y={cy} width={cx - dW / 2 - 64} height={tH} className="fill-teal-600/25 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
            <rect x={cx + dW / 2} y={cy} width={252 - dW / 2} height={tH} className="fill-teal-600/25 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
            <rect x={cx - dW / 2} y={cy + drop * 0.45} width={dW} height={tH} className="fill-amber-500/30 stroke-rose-500" strokeWidth="1.6" strokeDasharray="3 2" />
            <g transform={`translate(0, ${drop})`}>
              <rect x={cx - dW / 2} y="48" width={dW} height={cy - 48} className="fill-slate-700 dark:fill-slate-300 stroke-slate-900 dark:stroke-white" strokeWidth="1.6" />
              <line x1={cx} y1="16" x2={cx} y2="44" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3.5" markerEnd={`url(#${arrowAmber})`} />
              {showLabels && (
                <text x={cx + 12} y="32" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[12px] font-bold">
                  P = {p.P} kN
                </text>
              )}
            </g>
            {showLabels && (
              <text x="190" y="198" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                <SvgSymText text={`A_v = π·d·t = ${(Math.PI * p.d * p.t).toFixed(0)} mm²  ·  τ = ${((p.P * 1000) / (Math.PI * p.d * p.t)).toFixed(1)} MPa`} />
              </text>
            )}
          </g>
        );
      }

      case 'inclined_plane': {
        const thetaDeg = p.theta || 30;
        const rad = (thetaDeg * Math.PI) / 180;
        const s0 = (p.P * 1000) / (p.A || 500);
        const sTheta = s0 * Math.cos(rad) ** 2;
        const tTheta = s0 * Math.sin(rad) * Math.cos(rad);
        const cx = 190;
        const cy = 112;
        const dx = Math.tan(rad) * 34;
        return (
          <g>
            <polygon points={`62,78 ${cx + dx},78 ${cx - dx},146 62,146`} className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            <polygon
              points={`${cx + dx + 6},78 318,78 318,146 ${cx - dx + 6},146`}
              transform={`translate(${phase * 6}, 0)`}
              className="fill-slate-300/50 dark:fill-slate-700/50 stroke-slate-500 dark:stroke-slate-400"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
            <line x1={cx + dx} y1="78" x2={cx - dx} y2="146" className="stroke-rose-500" strokeWidth="2.6" />
            <line x1="62" y1="112" x2="22" y2="112" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrowAmber})`} />
            <line x1="322" y1="112" x2="362" y2="112" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrowAmber})`} />
            <line x1={cx} y1={cy} x2={cx + 34 * Math.cos(rad)} y2={cy - 34 * Math.sin(rad)} className="stroke-teal-600 dark:stroke-teal-300" strokeWidth="2.4" markerEnd={`url(#${arrowTeal})`} />
            <line x1={cx} y1={cy} x2={cx + 26 * Math.sin(rad)} y2={cy + 26 * Math.cos(rad)} className="stroke-rose-500" strokeWidth="2.4" markerEnd={`url(#${arrowRose})`} />
            {showLabels && (
              <>
                <text x="190" y="34" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[12px] font-bold">
                  <SvgSymText text={`θ = ${thetaDeg}° · σ_θ = ${sTheta.toFixed(1)} MPa · |τ_θ| = ${tTheta.toFixed(1)} MPa`} />
                </text>
                <text x="42" y="98" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                  P = {p.P} kN
                </text>
              </>
            )}
          </g>
        );
      }

      case 'shear_strain_plate': {
        const skew = 14 + phase * 18;
        return (
          <g>
            <rect x="110" y="56" width="160" height="106" fill="none" strokeDasharray="5 3" className="stroke-slate-400" strokeWidth="1.5" />
            <polygon points={`${110 + skew},56 ${270 + skew},56 270,162 110,162`} className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
            <line x1="90" y1="162" x2="290" y2="162" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="3" />
            <line x1="110" y1="42" x2={110 + skew} y2="42" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.5" markerEnd={`url(#${arrowAmber})`} />
            {showLabels && (
              <>
                <text x="190" y="30" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                  Δx = {p.dx} mm  ·  γ = {((p.dx / p.h) * 1000).toFixed(2)} mrad
                </text>
                <text x="95" y="114" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[11px]">
                  h = {p.h}
                </text>
              </>
            )}
          </g>
        );
      }

      case 'rotating_mechanism': {
        const rot = (phase - 0.5) * 14;
        return (
          <g>
            {/* Fixed Pin Pivot O at left */}
            <circle cx="90" cy="148" r="7" className="fill-slate-700 dark:fill-slate-200" />
            {/* Original Horizontal Arm Dashed */}
            <line x1="90" y1="148" x2="290" y2="148" strokeDasharray="4 3" className="stroke-slate-400" strokeWidth="3" />
            {/* Original Diagonal Wire */}
            <line x1="90" y1="54" x2="230" y2="148" strokeDasharray="4 3" className="stroke-slate-400" strokeWidth="2" />
            {/* Rotated Arm */}
            <line x1="90" y1="148" x2="288" y2={148 + rot * 2.2} className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="6" strokeLinecap="round" />
            {/* Stretched Cable */}
            <line x1="90" y1="54" x2="230" y2={148 + rot * 1.5} className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="3.5" />
            <circle cx="90" cy="54" r="5" className="fill-amber-500" />
            <circle cx="230" cy={148 + rot * 1.5} r="5" className="fill-rose-500" />
            {showLabels && (
              <text x="190" y="196" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                <SvgSymText text={`ε_cable = (L′ - L) / L · δ = ${p.delta} mm`} />
              </text>
            )}
          </g>
        );
      }

      case 'tension_test':
      case 'hooke_poisson': {
        const prog = phase;
        const pts = '64,166 112,72 130,80 184,56 252,44 300,66';
        const curX = 64 + prog * 210;
        const curY = prog < 0.25 ? 166 - (prog / 0.25) * 94 : prog < 0.7 ? 72 - ((prog - 0.25) / 0.45) * 28 : 44 + ((prog - 0.7) / 0.3) * 22;
        return (
          <g>
            <line x1="64" y1="166" x2="328" y2="166" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="2" />
            <line x1="64" y1="166" x2="64" y2="30" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="2" />
            <polygon points="64,166 112,72 112,166" className="fill-teal-500/15" />
            <polyline points={pts} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={curX} cy={curY} r="5.5" className="fill-amber-500 stroke-white dark:stroke-slate-900" strokeWidth="2" />
            {showLabels && (
              <>
                <text x="58" y="34" textAnchor="end" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-bold">
                  σ
                </text>
                <text x="330" y="182" textAnchor="end" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-bold">
                  ε
                </text>
                <text x="200" y="196" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                  E = {p.E} GPa · ν = {p.nu} · G = {(p.E / (2 * (1 + p.nu))).toFixed(1)} GPa
                </text>
              </>
            )}
          </g>
        );
      }

      case 'thermal_axial': {
        const expand = phase * 22;
        return (
          <g>
            <rect x="44" y="64" width="14" height="90" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
            <rect x="318" y="64" width="14" height="90" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
            <rect
              x="58"
              y="88"
              width={236 + expand}
              height="42"
              rx="3"
              fill={phase > 0.5 ? 'rgba(217, 119, 6, 0.28)' : 'rgba(13, 148, 136, 0.25)'}
              className="stroke-amber-600 dark:stroke-amber-400"
              strokeWidth="2.2"
            />
            {showLabels && (
              <>
                <text x="188" y="62" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[12px] font-bold">
                  <SvgSymText text={`ΔT = +${p.dT} °C  ·  δ_T = ${(12e-6 * p.dT * p.L * 1000).toFixed(2)} mm`} />
                </text>
                <text x="188" y="156" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText text={`|σ_constrained| = ${(p.E * 1000 * 12e-6 * p.dT).toFixed(1)} MPa`} />
                </text>
              </>
            )}
          </g>
        );
      }

      case 'rod_and_post':
      case 'coaxial_axial': {
        const isCoax = v === 'coaxial_axial';
        const comp = wave * 8;
        return (
          <g>
            {/* Base plate */}
            <rect x="86" y="166" width="208" height="14" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
            {isCoax ? (
              <>
                {/* Outer Brass Sleeve */}
                <rect x="120" y={68 + comp} width="26" height={98 - comp} className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
                <rect x="234" y={68 + comp} width="26" height={98 - comp} className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
                {/* Inner Steel Core */}
                <rect x="164" y={68 + comp} width="52" height={98 - comp} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
                {/* Rigid Top Cap */}
                <rect x="108" y={54 + comp} width="164" height="14" rx="2" className="fill-slate-600 dark:fill-slate-300" />
                <line x1="190" y1="20" x2="190" y2={50 + comp} className="stroke-rose-500" strokeWidth="3.2" markerEnd={`url(#${arrowRose})`} />
              </>
            ) : (
              <>
                {/* Post & Rod in Series */}
                <rect x="145" y={108 + comp * 0.5} width="90" height={58 - comp * 0.5} className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
                <rect x="172" y={52 + comp} width="36" height={56 - comp * 0.5} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
                <line x1="190" y1="18" x2="190" y2={48 + comp} className="stroke-rose-500" strokeWidth="3.2" markerEnd={`url(#${arrowRose})`} />
              </>
            )}
            {showLabels && (
              <text x="190" y="202" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                {isCoax ? `Coaxial Tube + Core · δ_1 = δ_2 · P = ${p.P} kN` : `Rod & Post in Series · δ = δ_rod + δ_post`}
              </text>
            )}
          </g>
        );
      }

      case 'rigid_bar_rods':
      case 'rigid_bar_opposing':
      case 'right_angle_bar': {
        const tilt = (phase - 0.2) * 14;
        if (v === 'right_angle_bar') {
          return (
            <g>
              <circle cx="96" cy="144" r="7" className="fill-slate-700 dark:fill-slate-200" />
              {/* L-shaped Rigid Bellcrank */}
              <path d={`M 96,144 L 96,62 M 96,144 L 274,${144 + tilt}`} fill="none" className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="6" strokeLinecap="round" />
              {/* Horizontal Rod top */}
              <line x1="96" y1="62" x2="210" y2="62" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="4" />
              {/* Vertical Rod right */}
              <line x1="220" y1="74" x2="220" y2={144 + tilt * 0.68} className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="4" />
              <line x1="274" y1={144 + tilt} x2="274" y2={182 + tilt} className="stroke-rose-500" strokeWidth="3" markerEnd={`url(#${arrowRose})`} />
              {showLabels && (
                <text x="190" y="204" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText text={`Bellcrank Rigid Rotation · P = ${p.P} kN`} />
                </text>
              )}
            </g>
          );
        }
        const isOpp = v === 'rigid_bar_opposing';
        return (
          <g>
            {/* Dashed undeformed horizontal rigid bar */}
            <line x1="74" y1="118" x2="310" y2="118" strokeDasharray="4 3" className="stroke-slate-400" strokeWidth="2" />
            {/* Pin A */}
            <circle cx="74" cy="118" r="6" className="fill-slate-800 dark:fill-white" />
            {/* Hanging Rod B (tension) */}
            <line x1="168" y1="42" x2="168" y2={118 + tilt * 0.45} className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="4.5" />
            {/* Second Rod C (same side or opposing bottom) */}
            {isOpp ? (
              <line x1="242" y1={118 + tilt * 0.78} x2="242" y2="178" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="4.5" />
            ) : (
              <line x1="242" y1="42" x2="242" y2={118 + tilt * 0.78} className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="4.5" />
            )}
            {/* Rotated Rigid Bar */}
            <line x1="74" y1="118" x2="310" y2={118 + tilt} className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="6" strokeLinecap="round" />
            <line x1="306" y1={118 + tilt} x2="306" y2={166 + tilt} className="stroke-rose-500" strokeWidth="3" markerEnd={`url(#${arrowRose})`} />
            {showLabels && (
              <text x="190" y="202" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                <SvgSymText text={`Similar Triangles: δ_B / a = δ_C / b · P = ${p.P} kN`} />
              </text>
            )}
          </g>
        );
      }

      case 'pipe_torsion':
      case 'coaxial_torsion':
      case 'compound_torsion':
      case 'torsion_solid': {
        const isPipe = v === 'pipe_torsion';
        const isCoax = v === 'coaxial_torsion';
        const isComp = v === 'compound_torsion';
        return (
          <g>
            <rect x="44" y="58" width="14" height="104" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
            {isComp ? (
              <>
                <rect x="58" y="76" width="106" height="68" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
                <rect x="164" y="88" width="114" height="44" className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
                <path d="M 164,66 A 20,44 0 0 1 164,154" fill="none" className="stroke-rose-500" strokeWidth="2.2" markerEnd={`url(#${arrowRose})`} />
                <path d="M 278,76 A 18,34 0 0 1 278,144" fill="none" className="stroke-amber-600" strokeWidth="2.4" markerEnd={`url(#${arrowAmber})`} />
              </>
            ) : isCoax ? (
              <>
                <rect x="58" y="76" width="212" height="68" className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
                <rect x="58" y="92" width="212" height="36" className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
                <circle cx="270" cy="110" r="34" className="fill-amber-500/15 stroke-amber-600" strokeWidth="2" />
                <circle cx="270" cy="110" r="18" className="fill-teal-600/25 stroke-teal-700" strokeWidth="2" />
                <line x1="60" y1="110" x2="270" y2={110 - phase * 16} strokeDasharray="4 3" className="stroke-rose-500" strokeWidth="2.2" />
              </>
            ) : (
              <>
                <rect x="58" y="82" width="198" height="56" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
                {isPipe && <rect x="58" y="95" width="198" height="30" fill="none" strokeDasharray="4 3" className="stroke-slate-500" strokeWidth="1.5" />}
                <line x1="58" y1="110" x2="256" y2={110 - phase * 18} className="stroke-amber-500" strokeWidth="2.5" strokeDasharray="5 3" />
                <circle cx="294" cy="110" r="30" className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.2" />
                {isPipe && <circle cx="294" cy="110" r="16" className="fill-slate-50 dark:fill-[#0C161A] stroke-slate-500" strokeWidth="1.8" />}
                <path d="M 332,78 A 34,34 0 0 1 332,142" fill="none" className="stroke-rose-500" strokeWidth="2.5" markerEnd={`url(#${arrowRose})`} />
              </>
            )}
            {showLabels && (
              <text x="190" y="196" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                <SvgSymText
                  text={
                    isPipe
                      ? `Hollow Pipe Shaft · τ_max = Tc/J = ${((2 * p.T * 1000) / (Math.PI * p.c ** 3)).toFixed(1)} MPa`
                      : isCoax
                      ? `Coaxial Shaft: T = T₁+T₂ , φ₁ = φ₂`
                      : isComp
                      ? `Compound Shaft: φ_total = Σ(T_i·L_i / G·J_i)`
                      : `T = ${p.T} N·m · τ_max = ${((2 * p.T * 1000) / (Math.PI * p.c ** 3)).toFixed(1)} MPa`
                  }
                />
              </text>
            )}
          </g>
        );
      }

      case 'power_shaft': {
        const rot = phase * 360;
        return (
          <g>
            {/* Motor Housing */}
            <rect x="44" y="76" width="76" height="68" rx="6" className="fill-slate-300/80 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
            <line x1="56" y1="92" x2="108" y2="92" className="stroke-slate-500" strokeWidth="2" />
            <line x1="56" y1="110" x2="108" y2="110" className="stroke-slate-500" strokeWidth="2" />
            <line x1="56" y1="128" x2="108" y2="128" className="stroke-slate-500" strokeWidth="2" />
            {/* Drive Shaft */}
            <rect x="120" y="96" width="146" height="28" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            {/* Rotating Pulley / Rotor */}
            <g transform={`translate(288, 110) rotate(${rot})`}>
              <circle r="38" className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.5" />
              <line x1="-30" y1="0" x2="30" y2="0" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.4" />
              <line x1="0" y1="-30" x2="0" y2="30" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.4" />
            </g>
            <path d="M 190,72 A 28,28 0 0 1 218,100" fill="none" className="stroke-rose-500" strokeWidth="2.5" markerEnd={`url(#${arrowRose})`} />
            {showLabels && (
              <text x="190" y="196" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                <SvgSymText text={`Power P = T·ω = 2π·f·T · T = ${p.T} N·m`} />
              </text>
            )}
          </g>
        );
      }

      case 'gear_train_2':
      case 'gear_train_3': {
        const isThree = v === 'gear_train_3';
        const rot = phase * 360;
        return (
          <g>
            <g transform={`translate(${isThree ? 94 : 132}, 108) rotate(${rot})`}>
              <circle r="30" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.5" strokeDasharray="8 5" />
              <circle r="9" className="fill-slate-700 dark:fill-slate-300" />
              <line x1="-22" y1="0" x2="22" y2="0" className="stroke-teal-700 dark:stroke-teal-300" strokeWidth="2" />
            </g>
            <g transform={`translate(${isThree ? 174 : 226}, 108) rotate(${-rot / (p.ratio || 2)})`}>
              <circle r={isThree ? 44 : 56} className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.5" strokeDasharray="10 6" />
              <circle r="12" className="fill-slate-700 dark:fill-slate-300" />
              <line x1={isThree ? -36 : -44} y1="0" x2={isThree ? 36 : 44} y2="0" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
            </g>
            {isThree && (
              <g transform={`translate(274, 108) rotate(${rot / 2.6})`}>
                <circle r="52" className="fill-rose-500/15 stroke-rose-500" strokeWidth="2.5" strokeDasharray="10 6" />
                <circle r="13" className="fill-slate-700 dark:fill-slate-300" />
                <line x1="-42" y1="0" x2="42" y2="0" className="stroke-rose-500" strokeWidth="2" />
              </g>
            )}
            {showLabels && (
              <text x="190" y="198" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-semibold">
                T₁ = {p.T1} N·m · Ratio = {p.ratio} ⇒ T_out = {(p.T1 * p.ratio).toFixed(0)} N·m
              </text>
            )}
          </g>
        );
      }

      case 'beam_diagrams':
      case 'simple_deflection':
      case 'cantilever_deflection':
      case 'overhang_deflection':
      case 'indeterminate_beam': {
        const L = p.L || 6;
        const a = Math.min(p.a || 2, L - 0.5);
        const xLoad = 56 + (a / L) * 268;
        const sag = 8 + phase * 22;

        if (v === 'cantilever_deflection') {
          return (
            <g>
              <rect x="44" y="42" width="14" height="72" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
              <line x1="58" y1="78" x2="318" y2="78" strokeDasharray="5 3" className="stroke-slate-400" strokeWidth="2.5" />
              <path d={`M 58,78 Q 186,78 318,${78 + sag * 1.9}`} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="3.5" strokeLinecap="round" />
              {[0, 1, 2, 3].map((i) => (
                <line key={i} x1={108 + i * 66} y1="34" x2={108 + i * 66} y2="70" className="stroke-amber-600" strokeWidth="2.2" markerEnd={`url(#${arrowAmber})`} />
              ))}
              {showLabels && (
                <text x="190" y="182" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText text={`Cantilever: v(0)=0, v′(0)=0 · δ_tip = PL³ / (3EI)`} />
                </text>
              )}
            </g>
          );
        }

        if (v === 'overhang_deflection') {
          return (
            <g>
              <line x1="56" y1="78" x2="332" y2="78" strokeDasharray="5 3" className="stroke-slate-400" strokeWidth="2" />
              <polygon points="56,80 46,96 66,96" className="fill-teal-700/80 dark:fill-teal-400/80" />
              <circle cx="242" cy="87" r="6.5" className="fill-teal-700/80 dark:fill-teal-400/80" />
              <path d={`M 56,78 Q 148,${78 + sag * 1.5} 242,78 T 332,${78 - sag * 0.6}`} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="148" y1="28" x2="148" y2="70" className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrowAmber})`} />
              {showLabels && (
                <text x="190" y="182" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-semibold">
                  Overhanging Beam Deflection · L = {L} m
                </text>
              )}
            </g>
          );
        }

        const isDefl = v === 'simple_deflection' || v === 'indeterminate_beam';
        return (
          <g>
            <line x1="56" y1="68" x2="324" y2="68" className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="4" strokeLinecap="round" />
            {v === 'indeterminate_beam' ? (
              <rect x="44" y="42" width="12" height="54" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
            ) : (
              <polygon points="56,70 46,88 66,88" className="fill-teal-700/80 dark:fill-teal-400/80" />
            )}
            <circle cx="324" cy="78" r="7" className="fill-teal-700/80 dark:fill-teal-400/80" />
            <line x1={xLoad} y1="22" x2={xLoad} y2="60" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrowAmber})`} />
            {isDefl ? (
              <>
                <path d={`M 56,68 Q 190,${68 + sag * 2.2} 324,68`} fill="none" className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="2.8" />
                <line x1="190" y1="68" x2="190" y2={68 + sag * 1.1} strokeDasharray="3 2" className="stroke-rose-500" strokeWidth="2" />
                {showLabels && (
                  <text x="190" y="168" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                    <SvgSymText
                      text={
                        v === 'indeterminate_beam'
                          ? `R_B = ${(0.375 * (p.w || 16) * L).toFixed(1)} kN · M_A = ${(((p.w || 16) * L * L) / 8).toFixed(1)} kN·m`
                          : `δ_max = ${(((p.P * 1e3 * L ** 3) / (48 * p.EI * 1e6)) * 1000).toFixed(2)} mm`
                      }
                    />
                  </text>
                )}
              </>
            ) : (
              <>
                <line x1="56" y1="122" x2="324" y2="122" className="stroke-slate-400" strokeWidth="1" />
                <polygon points={`56,122 56,102 ${xLoad},102 ${xLoad},122`} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.5" />
                <polygon points={`${xLoad},122 ${xLoad},142 324,142 324,122`} className="fill-rose-500/25 stroke-rose-500" strokeWidth="1.5" />
                <polygon points={`56,184 ${xLoad},148 324,184`} className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.8" />
                {showLabels && (
                  <text x="190" y="206" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                    <SvgSymText text={`M_max = ${(((p.P * (L - a)) / L) * a).toFixed(1)} kN·m · L = ${L} m`} />
                  </text>
                )}
              </>
            )}
          </g>
        );
      }

      case 'centroid_u':
      case 'beam_flexure_w':
      case 'beam_flexure_rect':
      case 'centroid_t': {
        const stressShift = (phase - 0.5) * 14;
        const naY = v === 'centroid_u' ? 124 : v === 'beam_flexure_w' || v === 'beam_flexure_rect' ? 107 : 94;
        return (
          <g>
            {v === 'centroid_u' ? (
              <path d="M 76,54 L 100,54 L 100,136 L 160,136 L 160,54 L 184,54 L 184,160 L 76,160 Z" className="fill-teal-600/25 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            ) : v === 'beam_flexure_w' ? (
              <polygon
                points="78,50 182,50 182,70 140,70 140,144 182,144 182,164 78,164 78,144 120,144 120,70 78,70"
                className="fill-teal-600/25 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400"
                strokeWidth="2"
              />
            ) : v === 'beam_flexure_rect' ? (
              <rect x="94" y="50" width="72" height="114" className="fill-teal-600/25 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            ) : (
              <polygon points="76,50 184,50 184,74 142,74 142,164 118,164 118,74 76,74" className="fill-teal-600/25 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            )}
            <line x1="60" y1={naY} x2="322" y2={naY} strokeDasharray="5 3" className="stroke-amber-500" strokeWidth="1.8" />
            <line x1="258" y1="50" x2="258" y2="164" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.6" />
            <polygon points={`258,50 ${222 - stressShift},50 258,${naY} ${304 + stressShift},164 258,164`} className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
            {showLabels && (
              <>
                <text x="208" y={naY - 6} className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">
                  N.A. (ȳ)
                </text>
                <text x="190" y="196" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText text={v === 'centroid_u' ? 'U-Channel Section · ȳ & I_x' : v === 'beam_flexure_w' ? `Wide-Flange W-Shape · M = ${p.M} kN·m` : `M = ${p.M} kN·m · σ = -M·y / I`} />
                </text>
              </>
            )}
          </g>
        );
      }

      case 'composite_beam': {
        const stretch = 14 + wave * 20;
        return (
          <g>
            {/* Wood / Aluminum Core */}
            <rect x="86" y="54" width="66" height="84" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            {/* Steel / CFRP Bottom Reinforcing Plate + Transformed Width Extension */}
            <rect x={86 - stretch} y="138" width={66 + stretch * 2} height="22" strokeDasharray="4 2" className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.8" />
            <rect x="86" y="138" width="66" height="22" className="fill-amber-500/35 stroke-amber-700 dark:stroke-amber-300" strokeWidth="2" />
            <line x1="56" y1="114" x2="320" y2="114" strokeDasharray="5 3" className="stroke-slate-400" strokeWidth="1.6" />
            {/* Stepped discontinuous stress profile */}
            <line x1="258" y1="54" x2="258" y2="160" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
            <polygon points="258,54 220,54 258,114 274,138 258,138" className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
            <polygon points="258,138 294,138 308,160 258,160" className="fill-amber-500/35 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
            {showLabels && (
              <text x="190" y="196" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                <SvgSymText text={`Transformed Width: b_tr = n · b₂  ·  σ₂ = n · (-My/I_tr)`} />
              </text>
            )}
          </g>
        );
      }

      case 'c_clamp':
      case 'corbel_bracket':
      case 'tree_bending':
      case 'jib_crane': {
        const pull = wave * 5;
        if (v === 'jib_crane') {
          return (
            <g>
              <rect x="52" y="38" width="22" height="148" className="fill-slate-300 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
              <rect x="74" y="64" width="224" height="18" className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              <line x1="74" y1="128" x2="188" y2="82" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="5" />
              <line x1="266" y1="82" x2="266" y2={132 + pull} className="stroke-rose-500" strokeWidth="3" markerEnd={`url(#${arrowRose})`} />
              {showLabels && (
                <text x="190" y="200" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText text={`Jib Crane Boom: σ = P/A ± M·c/I · P = ${p.P} kN`} />
                </text>
              )}
            </g>
          );
        }
        if (v === 'corbel_bracket') {
          return (
            <g>
              <rect x="94" y="36" width="58" height="148" className="fill-slate-300/80 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
              <polygon points="152,72 238,72 238,108 152,138" className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              <line x1="212" y1="36" x2="212" y2={68 + pull} className="stroke-rose-500" strokeWidth="3" markerEnd={`url(#${arrowRose})`} />
              {showLabels && (
                <text x="190" y="202" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText text={`Eccentric Column Corbel: σ = -P/A ± M·c/I`} />
                </text>
              )}
            </g>
          );
        }
        if (v === 'tree_bending') {
          return (
            <g>
              <line x1="40" y1="168" x2="340" y2="168" className="stroke-slate-500" strokeWidth="2" />
              <path d={`M 164,168 L 166,76 Q 178,44 190,76 L 194,168 Z`} className="fill-amber-600/25 stroke-amber-700 dark:stroke-amber-400" strokeWidth="2" />
              <circle cx="180" cy="64" r="34" className="fill-emerald-500/20 stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" />
              <line x1="86" y1="64" x2={138 + pull} y2="64" className="stroke-sky-500" strokeWidth="3" markerEnd={`url(#${arrowTeal})`} />
              {showLabels && (
                <text x="190" y="198" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText text={`Gravity (-P/A) + Wind Bending (±Mc/I)`} />
                </text>
              )}
            </g>
          );
        }
        return (
          <g>
            {/* C-Clamp Body */}
            <path d="M 100,48 L 236,48 L 236,78 L 138,78 L 138,142 L 236,142 L 236,172 L 100,172 Z" className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
            {/* Clamping Screw & Force Arrows */}
            <line x1="214" y1="78" x2="214" y2={106 + pull} className="stroke-amber-600" strokeWidth="5" />
            <line x1="214" y1="108" x2="214" y2="82" className="stroke-rose-500" strokeWidth="2.5" markerEnd={`url(#${arrowRose})`} />
            <line x1="214" y1="112" x2="214" y2="138" className="stroke-rose-500" strokeWidth="2.5" markerEnd={`url(#${arrowRose})`} />
            <line x1="86" y1="110" x2="152" y2="110" strokeDasharray="4 3" className="stroke-amber-500" strokeWidth="2" />
            {showLabels && (
              <text x="190" y="198" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-bold">
                <SvgSymText text={`C-Clamp Throat: σ = P/A ± M·c/I · P = ${p.P} kN`} />
              </text>
            )}
          </g>
        );
      }

      case 'box_beam_nails':
      case 'u_beam_nails':
      case 'back_channels':
      case 'transverse_shear_tee':
      case 'transverse_shear_rect': {
        if (v === 'box_beam_nails' || v === 'u_beam_nails' || v === 'back_channels') {
          const slide = wave * 8;
          return (
            <g>
              {/* Top Plank */}
              <rect x={82 - slide} y="56" width="108" height="20" className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
              {/* Left & Right Webs */}
              <rect x="92" y="76" width="20" height="74" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              <rect x="160" y="76" width="20" height="74" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              {v === 'box_beam_nails' && <rect x="82" y="150" width="108" height="20" className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />}
              {/* Nails crossing top shear plane */}
              <line x1="102" y1="48" x2="102" y2="90" className="stroke-rose-500" strokeWidth="3" />
              <line x1="170" y1="48" x2="170" y2="90" className="stroke-rose-500" strokeWidth="3" />
              {/* Pitch Callout on Right */}
              <line x1="230" y1="88" x2="338" y2="88" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="4" />
              {[244, 272, 300, 328].map((nx, idx) => (
                <circle key={idx} cx={nx} cy="88" r="3.5" className="fill-rose-500" />
              ))}
              {showLabels && (
                <text x="190" y="198" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText text={`q = VQ/I = ${((p.V * 1000 * p.Q * 1e3) / (p.I * 1e6)).toFixed(1)} N/mm · s = n·F / q`} />
                </text>
              )}
            </g>
          );
        }
        const isTee = v === 'transverse_shear_tee';
        return (
          <g>
            {isTee ? (
              <polygon points="74,54 176,54 176,76 138,76 138,164 112,164 112,76 74,76" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            ) : (
              <rect x="86" y="54" width="84" height="110" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            )}
            <line x1="70" y1="104" x2="186" y2="104" strokeDasharray="4 3" className="stroke-slate-400" strokeWidth="1.5" />
            <line x1="230" y1="54" x2="230" y2="164" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.6" />
            {isTee ? (
              <path d="M 230,54 L 246,76 L 230,76 L 292,76 Q 318,104 230,164 Z" className="fill-rose-500/25 stroke-rose-500" strokeWidth="2.2" />
            ) : (
              <path d={`M 230,54 Q ${295 + phase * 24},109 230,164 Z`} className="fill-rose-500/25 stroke-rose-500" strokeWidth="2.2" />
            )}
            {showLabels && (
              <text x="190" y="196" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-semibold">
                <SvgSymText text={isTee ? 'T-Beam Web Jump · τ = VQ / (I·t)' : `τ_max = 1.5(V/A) = ${((1.5 * p.V * 1000) / (p.b * p.h)).toFixed(2)} MPa`} />
              </text>
            )}
          </g>
        );
      }

      case 'stress_element': {
        const ang = (phase - 0.5) * 40;
        return (
          <g>
            <g transform={`translate(190, 108) rotate(${ang})`}>
              <rect x="-38" y="-38" width="76" height="76" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.4" />
              <line x1="38" y1="0" x2="76" y2="0" className="stroke-amber-600" strokeWidth="2.8" markerEnd={`url(#${arrowAmber})`} />
              <line x1="-38" y1="0" x2="-76" y2="0" className="stroke-amber-600" strokeWidth="2.8" markerEnd={`url(#${arrowAmber})`} />
              <line x1="0" y1="-38" x2="0" y2="-72" className="stroke-teal-600" strokeWidth="2.5" markerEnd={`url(#${arrowTeal})`} />
              <line x1="0" y1="38" x2="0" y2="72" className="stroke-teal-600" strokeWidth="2.5" markerEnd={`url(#${arrowTeal})`} />
              <line x1="46" y1="24" x2="46" y2="-24" className="stroke-rose-500" strokeWidth="2.4" markerEnd={`url(#${arrowRose})`} />
              <line x1="-24" y1="-46" x2="24" y2="-46" className="stroke-rose-500" strokeWidth="2.4" markerEnd={`url(#${arrowRose})`} />
            </g>
            {showLabels && (
              <text x="190" y="204" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-semibold">
                <SvgSymText text={`σ_x = ${p.sx} · σ_y = ${p.sy} · τ_xy = ${p.txy} MPa`} />
              </text>
            )}
          </g>
        );
      }

      case 'strain_rosette_arms': {
        const str = wave * 12;
        return (
          <g>
            <rect x="94" y="48" width="192" height="122" rx="8" className="fill-slate-200/50 dark:fill-slate-800/60 stroke-slate-500" strokeWidth="1.6" />
            {/* 0 deg Arm a */}
            <line x1="150" y1="138" x2={236 + str} y2="138" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="5" strokeLinecap="round" />
            {/* 45 deg Arm b */}
            <line x1="150" y1="138" x2={208 + str * 0.7} y2={80 - str * 0.7} className="stroke-amber-500" strokeWidth="5" strokeLinecap="round" />
            {/* 90 deg Arm c */}
            <line x1="150" y1="138" x2="150" y2={62 - str * 0.5} className="stroke-rose-500" strokeWidth="5" strokeLinecap="round" />
            <circle cx="150" cy="138" r="5" className="fill-slate-800 dark:fill-white" />
            {showLabels && (
              <>
                <text x="248" y="142" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-bold">
                  ε_a (0°)
                </text>
                <text x="220" y="76" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                  ε_b (45°)
                </text>
                <text x="150" y="42" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-bold">
                  ε_c (90°)
                </text>
                <text x="190" y="198" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText text={`3-Gage Strain Rosette · γ_xy = 2ε_b - (ε_a+ε_c)`} />
                </text>
              </>
            )}
          </g>
        );
      }

      case 'mohr_circle':
      case 'strain_mohr':
      case 'inertia_mohr': {
        const angle = phase * Math.PI * 2;
        const cx = 205;
        const cy = 108;
        const r = 56;
        const px = cx + r * Math.cos(angle);
        const py = cy + r * Math.sin(angle);
        const px2 = cx - r * Math.cos(angle);
        const py2 = cy - r * Math.sin(angle);
        const C = v === 'inertia_mohr' ? (p.Ix + p.Iy) / 2 : v === 'strain_mohr' ? (p.ex + p.ey) / 2 : (p.sx + p.sy) / 2;
        const R =
          v === 'inertia_mohr'
            ? Math.sqrt(((p.Ix - p.Iy) / 2) ** 2 + p.Ixy ** 2)
            : v === 'strain_mohr'
            ? Math.sqrt(((p.ex - p.ey) / 2) ** 2 + (p.gxy / 2) ** 2)
            : Math.sqrt(((p.sx - p.sy) / 2) ** 2 + p.txy ** 2);

        return (
          <g>
            <line x1="90" y1={cy} x2="320" y2={cy} className="stroke-slate-400" strokeWidth="1.5" />
            <line x1="160" y1="30" x2="160" y2="186" className="stroke-slate-400" strokeWidth="1.5" />
            <circle cx={cx} cy={cy} r={r} className="fill-teal-600/10 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.4" />
            <line x1={px} y1={py} x2={px2} y2={py2} className="stroke-amber-500" strokeWidth="2" />
            <circle cx={px} cy={py} r="5" className="fill-amber-500" />
            <circle cx={px2} cy={py2} r="5" className="fill-rose-500" />
            <circle cx={cx} cy={cy} r="3.5" className="fill-teal-700 dark:fill-teal-300" />
            <g transform={`translate(56, 62) rotate(${(angle * 90) / Math.PI})`}>
              <rect x="-18" y="-18" width="36" height="36" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            </g>
            {showLabels && (
              <text x="190" y="204" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                {v === 'inertia_mohr' ? `Inertia Mohr: I₁=${(C + R).toFixed(1)}, I₂=${(C - R).toFixed(1)}` : v === 'strain_mohr' ? `Strain Mohr: ε₁=${(C + R).toFixed(0)}, γ_max=${(2 * R).toFixed(0)} με` : `C = ${C.toFixed(1)} · R = ${R.toFixed(1)} · σ₁ = ${(C + R).toFixed(1)}`}
              </text>
            )}
          </g>
        );
      }

      case 'spherical_vessel': {
        const pulse = 1 + wave * 0.04;
        return (
          <g transform={`translate(190, 108) scale(${pulse}) translate(-190, -108)`}>
            <circle cx="190" cy="108" r="58" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.5" />
            <ellipse cx="190" cy="108" rx="58" ry="18" fill="none" strokeDasharray="5 3" className="stroke-amber-500" strokeWidth="2.4" />
            <line x1="190" y1="108" x2="190" y2="66" className="stroke-rose-500" strokeWidth="2" markerEnd={`url(#${arrowRose})`} />
            <line x1="190" y1="108" x2="232" y2="108" className="stroke-rose-500" strokeWidth="2" markerEnd={`url(#${arrowRose})`} />
            {showLabels && (
              <text x="190" y="196" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                <SvgSymText text={`Spherical Tank · σ = p·r/(2t) = ${((p.p * p.r) / (2 * (p.t || 12))).toFixed(1)} MPa`} />
              </text>
            )}
          </g>
        );
      }

      case 'helical_weld':
      case 'tank_strain_gage':
      case 'cylindrical_vessel': {
        const pulse = 1 + wave * 0.035;
        const hoop = (p.p * p.r) / (p.t || 12);
        const axial = hoop / 2;
        return (
          <g transform={`translate(190, 108) scale(${pulse}) translate(-190, -108)`}>
            <rect x="78" y="64" width="224" height="88" rx="44" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.5" />
            {v === 'helical_weld' ? (
              <>
                <line x1="154" y1="64" x2="218" y2="152" className="stroke-rose-500" strokeWidth="3.5" strokeDasharray="6 3" />
                <line x1="186" y1="108" x2="218" y2="85" className="stroke-amber-600" strokeWidth="2.2" markerEnd={`url(#${arrowAmber})`} />
              </>
            ) : v === 'tank_strain_gage' ? (
              <>
                <rect x="172" y="92" width="36" height="32" rx="4" className="fill-amber-500/35 stroke-amber-600" strokeWidth="2" />
                <line x1="176" y1="100" x2="204" y2="100" className="stroke-rose-500" strokeWidth="2" />
                <line x1="176" y1="108" x2="204" y2="108" className="stroke-rose-500" strokeWidth="2" />
                <line x1="176" y1="116" x2="204" y2="116" className="stroke-rose-500" strokeWidth="2" />
              </>
            ) : (
              <ellipse cx="190" cy="108" rx="18" ry="44" fill="none" className="stroke-amber-500" strokeWidth="2.4" strokeDasharray="5 3" />
            )}
            <line x1="190" y1="108" x2="190" y2="74" className="stroke-rose-500" strokeWidth="2" markerEnd={`url(#${arrowRose})`} />
            <line x1="190" y1="108" x2="190" y2="142" className="stroke-rose-500" strokeWidth="2" markerEnd={`url(#${arrowRose})`} />
            {showLabels && (
              <text x="190" y="190" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                <SvgSymText
                  text={
                    v === 'helical_weld'
                      ? `Helical Weld Seam · σ_n , τ_t from Mohr Circle`
                      : v === 'tank_strain_gage'
                      ? `Strain Gage Pressure · ε_hoop = (σ_h - ν·σ_a)/E`
                      : `p = ${p.p} MPa · σ_hoop = ${hoop.toFixed(1)} · σ_axial = ${axial.toFixed(1)} MPa`
                  }
                />
              </text>
            )}
          </g>
        );
      }

      case 'combined_t_beam':
      case 'combined_rect_tube':
      case 'combined_w_beam':
      case 'combined_periscope':
      case 'combined_cyl_shaft': {
        if (v === 'combined_periscope') {
          return (
            <g>
              <rect x="48" y="138" width="90" height="14" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
              <path d="M 93,138 L 93,64 L 244,64" fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="93" cy="116" r="5" className="fill-rose-500 stroke-white" strokeWidth="1.5" />
              <line x1="244" y1="24" x2="244" y2="56" className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrowAmber})`} />
              <line x1="252" y1="64" x2="296" y2="64" className="stroke-rose-500" strokeWidth="3" markerEnd={`url(#${arrowRose})`} />
              {showLabels && (
                <text x="190" y="196" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-semibold">
                  Bent Arm Combined P + M + T at Base K
                </text>
              )}
            </g>
          );
        }
        return (
          <g>
            <rect x="44" y="64" width="14" height="92" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
            {v === 'combined_t_beam' ? (
              <path d="M 58,82 L 268,82 L 268,94 L 58,94 Z M 58,94 L 268,94 L 268,132 L 58,132 Z" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            ) : v === 'combined_rect_tube' ? (
              <>
                <rect x="58" y="82" width="210" height="54" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
                <rect x="58" y="92" width="210" height="34" fill="none" strokeDasharray="4 3" className="stroke-slate-500" strokeWidth="1.4" />
              </>
            ) : (
              <rect x="58" y="88" width="210" height="44" rx={v === 'combined_w_beam' ? 2 : 18} className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            )}
            <circle cx="96" cy="88" r="5" className="fill-rose-500 stroke-white" strokeWidth="1.5" />
            <line x1="270" y1="110" x2="330" y2="110" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.8" markerEnd={`url(#${arrowAmber})`} />
            <line x1="268" y1="42" x2="268" y2="82" className="stroke-rose-500" strokeWidth="2.8" markerEnd={`url(#${arrowRose})`} />
            <path d="M 294,82 A 26,26 0 0 1 294,138" fill="none" className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="2.4" markerEnd={`url(#${arrowTeal})`} />
            {showLabels && (
              <text x="190" y="190" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-semibold">
                P = {p.P} kN · M = {p.M} kN·m · T = {p.T} N·m
              </text>
            )}
          </g>
        );
      }

      case 'three_bar_truss':
      case 'strain_truss': {
        const deltaPx = phase * 14;
        return (
          <g>
            <line x1="70" y1="54" x2="310" y2="54" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="3" />
            <line x1="90" y1="54" x2="190" y2={140 + deltaPx * 0.4} className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="5" />
            <line x1="190" y1="54" x2="190" y2={140 + deltaPx * 0.4} className="stroke-teal-600 dark:stroke-teal-300" strokeWidth="5" />
            <line x1="290" y1="54" x2="190" y2={140 + deltaPx * 0.4} className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="5" />
            <circle cx="190" cy={140 + deltaPx * 0.4} r="7" className="fill-amber-500 stroke-white dark:stroke-slate-900" strokeWidth="2" />
            <line x1="190" y1={147 + deltaPx * 0.4} x2="190" y2={182 + deltaPx * 0.4} className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrowAmber})`} />
            {showLabels && (
              <text x="248" y="176" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                P = {p.P} kN
              </text>
            )}
          </g>
        );
      }

      case 'misfit_bar': {
        const gap = Math.max(0, 18 - phase * 18);
        return (
          <g>
            <rect x="44" y="64" width="14" height="92" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
            <rect x="318" y="64" width="14" height="92" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
            <rect x="58" y="88" width="130" height="44" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            <rect x={188 + gap} y="94" width={130 - gap} height="32" className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
            {showLabels && (
              <text x="190" y="186" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-semibold">
                <SvgSymText text={`Misfit Assembly Gap δ_1 + δ_2 = Δ_gap`} />
              </text>
            )}
          </g>
        );
      }

      case 'strain_bars':
      case 'compound_axial':
      case 'axial_basic':
      default: {
        const deltaPx = phase * 16;
        const isStepped = v === 'compound_axial';
        return (
          <g>
            <rect x="44" y="64" width="14" height="92" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
            {isStepped ? (
              <>
                <rect x="58" y="84" width="122" height="52" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
                <rect x="180" y="92" width={104 + deltaPx} height="36" className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
              </>
            ) : (
              <>
                <rect x="58" y="90" width="224" height="40" fill="none" strokeDasharray="4 3" className="stroke-slate-400" strokeWidth="1.4" />
                <rect x="58" y="90" width={224 + deltaPx} height="40" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              </>
            )}
            <line x1={284 + deltaPx} y1="110" x2={342 + deltaPx} y2="110" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrowAmber})`} />
            {showLabels && (
              <>
                <text x="200" y="54" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[12px] font-bold">
                  P = {p.P} kN · L = {p.L} m · A = {p.A} mm²
                </text>
                <text x="200" y="180" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText text={`σ = ${((p.P * 1000) / (p.A || 500)).toFixed(1)} MPa · δ = ${((p.P * 1000 * p.L * 1000) / ((p.A || 500) * 200000)).toFixed(2)} mm`} />
                </text>
              </>
            )}
          </g>
        );
      }
    }
  };

  return (
    <svg
      x={nestedBox?.x}
      y={nestedBox?.y}
      width={nestedBox?.width}
      height={nestedBox?.height}
      viewBox="0 0 380 220"
      className={nestedBox ? 'select-none' : 'w-full h-full select-none'}
      role="img"
      aria-label={`Mechanics engineering diagram: ${v}`}
    >
      <defs>
        <pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
        </pattern>
        <pattern id={hatchId} width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
        </pattern>
        <marker id={arrowTeal} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-teal-600 dark:fill-teal-400" />
        </marker>
        <marker id={arrowAmber} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-amber-600 dark:fill-amber-400" />
        </marker>
        <marker id={arrowRose} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-rose-500" />
        </marker>
      </defs>

      <rect width="380" height="220" className="me-paper fill-slate-50 dark:fill-[#0C161A]" />
      <rect width="380" height="220" fill={`url(#${gridId})`} className="text-slate-700 dark:text-slate-300" />

      {renderContent()}
    </svg>
  );
});
EngineeringDiagram.displayName = 'EngineeringDiagram';
