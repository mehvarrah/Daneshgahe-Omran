import React from 'react';
import type { SyntheticDiagramSpec } from '../../lib/journey/arshad_synthetic_bank/types';
import { DiagramZoom } from './DiagramZoom';

interface SyntheticDiagramFigureProps {
  spec: SyntheticDiagramSpec;
  fa: boolean;
}

const STROKE_MAIN = 'currentColor';
const ACCENT = '#0066D6';
const ACCENT_SOFT = 'rgba(0, 102, 214, 0.14)';
const WATER = '#0EA5E9';
const WATER_SOFT = 'rgba(14, 165, 233, 0.16)';
const LOAD = '#DC2626';
const SOIL = '#B45309';
const SOIL_SOFT = 'rgba(180, 83, 9, 0.13)';
const STEEL = '#0F766E';
const STEEL_SOFT = 'rgba(15, 118, 110, 0.15)';
const MUTED = '#64748B';

function ArrowHeadDefs({ idPrefix }: { idPrefix: string }) {
  return (
    <defs>
      <marker id={`${idPrefix}-red`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={LOAD} />
      </marker>
      <marker id={`${idPrefix}-blue`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={ACCENT} />
      </marker>
      <marker id={`${idPrefix}-water`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={WATER} />
      </marker>
      <marker id={`${idPrefix}-ink`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={MUTED} />
      </marker>
      <pattern id={`${idPrefix}-hatch`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke={MUTED} strokeWidth="1" opacity="0.45" />
      </pattern>
      <pattern id={`${idPrefix}-soil`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
        <line x1="0" y1="0" x2="0" y2="10" stroke={SOIL} strokeWidth="1" opacity="0.3" />
      </pattern>
    </defs>
  );
}

function PinSupport({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <polygon points={`${x},${y} ${x - 10},${y + 16} ${x + 10},${y + 16}`} fill="none" stroke={STROKE_MAIN} strokeWidth="2" />
      <line x1={x - 15} y1={y + 16} x2={x + 15} y2={y + 16} stroke={STROKE_MAIN} strokeWidth="2" />
    </g>
  );
}

function RollerSupport({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <polygon points={`${x},${y} ${x - 9},${y + 12} ${x + 9},${y + 12}`} fill="none" stroke={STROKE_MAIN} strokeWidth="2" />
      <circle cx={x - 5} cy={y + 15.5} r="2.8" fill="none" stroke={STROKE_MAIN} strokeWidth="1.6" />
      <circle cx={x + 5} cy={y + 15.5} r="2.8" fill="none" stroke={STROKE_MAIN} strokeWidth="1.6" />
      <line x1={x - 15} y1={y + 19} x2={x + 15} y2={y + 19} stroke={STROKE_MAIN} strokeWidth="2" />
    </g>
  );
}

function FixedWall({ x, y1, y2, side = 'left', idPrefix }: { x: number; y1: number; y2: number; side?: 'left' | 'right'; idPrefix: string }) {
  const rx = side === 'left' ? x - 12 : x;
  return (
    <g>
      <rect x={rx} y={y1} width="12" height={y2 - y1} fill={`url(#${idPrefix}-hatch)`} />
      <line x1={x} y1={y1} x2={x} y2={y2} stroke={STROKE_MAIN} strokeWidth="2.5" />
    </g>
  );
}

function renderDiagramBody(spec: SyntheticDiagramSpec, idPrefix: string): React.ReactNode {
  const v = spec.variant ?? '';
  const mRed = `url(#${idPrefix}-red)`;
  const mBlue = `url(#${idPrefix}-blue)`;
  const mWater = `url(#${idPrefix}-water)`;
  const mInk = `url(#${idPrefix}-ink)`;

  switch (spec.kind) {
    case 'beam_simple':
      return (
        <g>
          {/* Beam bar */}
          <rect x="64" y="106" width="292" height="10" rx="2" fill={ACCENT_SOFT} stroke={STROKE_MAIN} strokeWidth="2" />
          <PinSupport x={72} y={116} />
          <RollerSupport x={348} y={116} />
          {/* Distributed load w */}
          <line x1="72" y1="70" x2="348" y2="70" stroke={LOAD} strokeWidth="1.6" />
          {[72, 118, 164, 210, 256, 302, 348].map((x) => (
            <line key={x} x1={x} y1="70" x2={x} y2="103" stroke={LOAD} strokeWidth="1.4" markerEnd={mRed} />
          ))}
          {v === 'combined' && (
            <>
              <line x1="210" y1="30" x2="210" y2="103" stroke={LOAD} strokeWidth="2.6" markerEnd={mRed} />
              <text x="220" y="45" fontSize="13" fontWeight="700" fill={LOAD}>P</text>
            </>
          )}
          {v === 'influence' && (
            <>
              <polyline points="72,158 210,130 348,158" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="2" strokeDasharray="5 3" />
              <text x="210" y="126" textAnchor="middle" fontSize="11" fontWeight="700" fill={ACCENT}>IL(M) = ab / L</text>
            </>
          )}
          {v === 'deflection' && (
            <path d="M 72 111 Q 210 156 348 111" fill="none" stroke={ACCENT} strokeWidth="2" strokeDasharray="5 3" />
          )}
          <text x="355" y="75" fontSize="12" fontWeight="700" fill={LOAD}>w</text>
          {/* Span dimension */}
          <line x1="72" y1="176" x2="348" y2="176" stroke={MUTED} strokeWidth="1.2" markerStart={mInk} markerEnd={mInk} />
          <text x="210" y="171" textAnchor="middle" fontSize="12" fontWeight="700" fill={STROKE_MAIN}>L</text>
        </g>
      );

    case 'beam_propped_fixed':
      return (
        <g>
          <FixedWall x={72} y1={72} y2={144} side="left" idPrefix={idPrefix} />
          <rect x="72" y="104" width="276" height="10" fill={ACCENT_SOFT} stroke={STROKE_MAIN} strokeWidth="2" />
          {v === 'cantilever' ? (
            <>
              <line x1="348" y1="54" x2="348" y2="101" stroke={LOAD} strokeWidth="2.8" markerEnd={mRed} />
              <text x="358" y="70" fontSize="13" fontWeight="700" fill={LOAD}>P</text>
              <path d="M 72 109 Q 225 112 348 144" fill="none" stroke={ACCENT} strokeWidth="2" strokeDasharray="5 3" />
              <line x1="348" y1="115" x2="348" y2="142" stroke={ACCENT} strokeWidth="1.5" markerEnd={mBlue} />
              <text x="358" y="136" fontSize="12" fontWeight="700" fill={ACCENT}>δ</text>
            </>
          ) : (
            <>
              {v === 'propped' ? (
                <RollerSupport x={348} y={114} />
              ) : v === 'continuous' ? (
                <>
                  <PinSupport x={210} y={114} />
                  <RollerSupport x={348} y={114} />
                  <text x="210" y="96" textAnchor="middle" fontSize="11" fontWeight="700" fill={ACCENT}>B (Joint)</text>
                </>
              ) : (
                <FixedWall x={348} y1={72} y2={144} side="right" idPrefix={idPrefix} />
              )}
              <line x1="72" y1="68" x2="348" y2="68" stroke={LOAD} strokeWidth="1.6" />
              {[92, 138, 184, 230, 276, 322].map((x) => (
                <line key={x} x1={x} y1="68" x2={x} y2="101" stroke={LOAD} strokeWidth="1.4" markerEnd={mRed} />
              ))}
              {v === 'plastic' && (
                <>
                  <circle cx="72" cy="109" r="5" fill={LOAD} />
                  <circle cx="210" cy="109" r="5" fill={LOAD} />
                  <circle cx="348" cy="109" r="5" fill={LOAD} />
                  <text x="210" y="142" textAnchor="middle" fontSize="11" fontWeight="700" fill={LOAD}>Mp (Plastic Hinges)</text>
                </>
              )}
            </>
          )}
          <line x1="72" y1="176" x2="348" y2="176" stroke={MUTED} strokeWidth="1.2" markerStart={mInk} markerEnd={mInk} />
          <text x="210" y="171" textAnchor="middle" fontSize="12" fontWeight="700" fill={STROKE_MAIN}>L , EI</text>
        </g>
      );

    case 'axial_rod':
      return (
        <g>
          <FixedWall x={78} y1={62} y2={142} side="left" idPrefix={idPrefix} />
          {v === 'thermal' && <FixedWall x={342} y1={62} y2={142} side="right" idPrefix={idPrefix} />}
          <rect x="78" y="88" width={v === 'thermal' ? 264 : 210} height="28" fill={ACCENT_SOFT} stroke={STROKE_MAIN} strokeWidth="2" />
          {v !== 'thermal' ? (
            <>
              <line x1="288" y1="102" x2="364" y2="102" stroke={LOAD} strokeWidth="2.8" markerEnd={mRed} />
              <text x="330" y="92" fontSize="13" fontWeight="700" fill={LOAD}>P</text>
              <line x1="288" y1="78" x2="310" y2="78" stroke={ACCENT} strokeWidth="1.5" strokeDasharray="3 2" markerEnd={mBlue} />
              <text x="299" y="70" textAnchor="middle" fontSize="11" fontWeight="700" fill={ACCENT}>ΔL</text>
            </>
          ) : (
            <text x="210" y="107" textAnchor="middle" fontSize="13" fontWeight="700" fill={LOAD}>+ΔT (E, α)</text>
          )}
          <text x="180" y="107" textAnchor="middle" fontSize="12" fontWeight="700" fill={STROKE_MAIN}>
            {v === 'thermal' ? '' : 'E, A'}
          </text>
          <line x1="78" y1="166" x2={v === 'thermal' ? 342 : 288} y2="166" stroke={MUTED} strokeWidth="1.2" markerStart={mInk} markerEnd={mInk} />
          <text x="195" y="161" textAnchor="middle" fontSize="12" fontWeight="700" fill={STROKE_MAIN}>L</text>
        </g>
      );

    case 'section_rect':
      return (
        <g>
          {/* Cross section */}
          <rect x="82" y="42" width="90" height="122" fill={ACCENT_SOFT} stroke={STROKE_MAIN} strokeWidth="2.2" />
          <line x1="68" y1="103" x2="188" y2="103" stroke={ACCENT} strokeWidth="1.4" strokeDasharray="6 3" />
          <text x="64" y="107" textAnchor="end" fontSize="11" fontWeight="700" fill={ACCENT}>N.A.</text>
          {v === 'kern' ? (
            <>
              <polygon points="127,82 142,103 127,124 112,103" fill={LOAD} fillOpacity="0.22" stroke={LOAD} strokeWidth="2" />
              <text x="258" y="96" fontSize="12" fontWeight="700" fill={LOAD}>Kern: e ≤ h/6</text>
              <text x="258" y="116" fontSize="11" fill={MUTED}>e_b ≤ b/6</text>
            </>
          ) : v === 'shear' ? (
            <>
              <line x1="230" y1="42" x2="230" y2="164" stroke={STROKE_MAIN} strokeWidth="1.8" />
              <path d="M 230 42 Q 335 103 230 164" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="2.2" />
              <line x1="230" y1="103" x2="280" y2="103" stroke={LOAD} strokeWidth="2" markerEnd={mRed} />
              <text x="292" y="107" fontSize="12" fontWeight="700" fill={LOAD}>τ_max = 1.5 V/A</text>
            </>
          ) : (
            <>
              <line x1="255" y1="42" x2="255" y2="164" stroke={STROKE_MAIN} strokeWidth="1.8" />
              <polygon points="255,42 325,42 255,103" fill={LOAD} fillOpacity="0.18" stroke={LOAD} strokeWidth="1.8" />
              <polygon points="255,164 198,164 255,103" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.8" />
              <text x="332" y="47" fontSize="11" fontWeight="700" fill={LOAD}>σ_c</text>
              <text x="192" y="168" textAnchor="end" fontSize="11" fontWeight="700" fill={ACCENT}>σ_t</text>
            </>
          )}
          <text x="127" y="182" textAnchor="middle" fontSize="12" fontWeight="700" fill={STROKE_MAIN}>b</text>
          <text x="184" y="80" fontSize="12" fontWeight="700" fill={STROKE_MAIN}>h</text>
        </g>
      );

    case 'torsion_tube':
      return (
        <g>
          {v === 'box' ? (
            <>
              <rect x="130" y="44" width="160" height="110" rx="10" fill="none" stroke={STROKE_MAIN} strokeWidth="7" />
              <rect x="130" y="44" width="160" height="110" rx="10" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.5" strokeDasharray="5 3" />
              <text x="210" y="102" textAnchor="middle" fontSize="13" fontWeight="700" fill={ACCENT}>A_m , t</text>
              <text x="210" y="176" textAnchor="middle" fontSize="11" fontWeight="700" fill={LOAD}>q = T / (2 A_m)</text>
            </>
          ) : (
            <>
              <ellipse cx="110" cy="100" rx="22" ry="44" fill={ACCENT_SOFT} stroke={STROKE_MAIN} strokeWidth="2" />
              <line x1="110" y1="56" x2="310" y2="56" stroke={STROKE_MAIN} strokeWidth="2" />
              <line x1="110" y1="144" x2="310" y2="144" stroke={STROKE_MAIN} strokeWidth="2" />
              <ellipse cx="310" cy="100" rx="22" ry="44" fill="none" stroke={STROKE_MAIN} strokeWidth="2" />
              {v === 'vessel' ? (
                <>
                  <line x1="210" y1="100" x2="210" y2="62" stroke={LOAD} strokeWidth="2" markerEnd={mRed} />
                  <line x1="210" y1="100" x2="210" y2="138" stroke={LOAD} strokeWidth="2" markerEnd={mRed} />
                  <text x="224" y="104" fontSize="12" fontWeight="700" fill={LOAD}>p (σ_h = 2σ_a)</text>
                </>
              ) : (
                <>
                  <path d="M 326 68 A 28 38 0 0 1 326 132" fill="none" stroke={LOAD} strokeWidth="2.4" markerEnd={mRed} />
                  <text x="352" y="104" fontSize="13" fontWeight="700" fill={LOAD}>T</text>
                  <text x="210" y="104" textAnchor="middle" fontSize="12" fontWeight="700" fill={STROKE_MAIN}>d , L , G</text>
                </>
              )}
            </>
          )}
        </g>
      );

    case 'mohr_element':
      return (
        <g>
          {/* Plane stress block */}
          <rect x="78" y="66" width="68" height="68" fill={ACCENT_SOFT} stroke={STROKE_MAIN} strokeWidth="2" />
          <line x1="146" y1="100" x2="178" y2="100" stroke={LOAD} strokeWidth="2" markerEnd={mRed} />
          <line x1="78" y1="100" x2="46" y2="100" stroke={LOAD} strokeWidth="2" markerEnd={mRed} />
          <line x1="112" y1="66" x2="112" y2="34" stroke={ACCENT} strokeWidth="2" markerEnd={mBlue} />
          <line x1="112" y1="134" x2="112" y2="166" stroke={ACCENT} strokeWidth="2" markerEnd={mBlue} />
          {/* Shear arrows */}
          <line x1="152" y1="126" x2="152" y2="74" stroke={STEEL} strokeWidth="1.8" markerEnd={mBlue} />
          <text x="168" y="92" fontSize="11" fontWeight="700" fill={LOAD}>σx</text>
          <text x="120" y="42" fontSize="11" fontWeight="700" fill={ACCENT}>σy</text>
          <text x="157" y="72" fontSize="11" fontWeight="700" fill={STEEL}>τxy</text>
          {/* Mohr circle */}
          <line x1="210" y1="100" x2="386" y2="100" stroke={MUTED} strokeWidth="1.4" markerEnd={mInk} />
          <line x1="234" y1="166" x2="234" y2="34" stroke={MUTED} strokeWidth="1.4" markerEnd={mInk} />
          <circle cx="305" cy="100" r="46" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="2" />
          <circle cx="305" cy="100" r="3" fill={STROKE_MAIN} />
          <circle cx="351" cy="100" r="3.5" fill={LOAD} />
          <text x="356" y="92" fontSize="11" fontWeight="700" fill={LOAD}>σ1</text>
          <text x="305" y="160" textAnchor="middle" fontSize="11" fontWeight="700" fill={ACCENT}>C , R</text>
        </g>
      );

    case 'euler_column':
      return (
        <g>
          {/* Column straight & buckled dashed */}
          <line x1="145" y1="36" x2="145" y2="164" stroke={STROKE_MAIN} strokeWidth="4" />
          <path d="M 145 36 Q 188 100 145 164" fill="none" stroke={ACCENT} strokeWidth="2.2" strokeDasharray="5 3" />
          <PinSupport x={145} y={164} />
          <line x1="145" y1="8" x2="145" y2="33" stroke={LOAD} strokeWidth="2.6" markerEnd={mRed} />
          <text x="157" y="24" fontSize="13" fontWeight="700" fill={LOAD}>P_cr</text>
          <line x1="104" y1="36" x2="104" y2="164" stroke={MUTED} strokeWidth="1.2" markerStart={mInk} markerEnd={mInk} />
          <text x="94" y="104" textAnchor="end" fontSize="12" fontWeight="700" fill={STROKE_MAIN}>KL</text>
          {/* Buckling curve sketch */}
          <line x1="230" y1="158" x2="380" y2="158" stroke={MUTED} strokeWidth="1.4" markerEnd={mInk} />
          <line x1="230" y1="158" x2="230" y2="42" stroke={MUTED} strokeWidth="1.4" markerEnd={mInk} />
          <path d="M 234 62 Q 290 66 318 106 T 374 146" fill="none" stroke={ACCENT} strokeWidth="2.4" />
          <text x="355" y="174" fontSize="11" fontWeight="700" fill={STROKE_MAIN}>KL/r</text>
          <text x="238" y="48" fontSize="11" fontWeight="700" fill={ACCENT}>F_cr</text>
        </g>
      );

    case 'truss_panel':
      return (
        <g>
          {/* 3-bay Pratt truss */}
          <polyline points="62,148 160,148 258,148 356,148" fill="none" stroke={STROKE_MAIN} strokeWidth="2.4" />
          <polyline points="62,148 160,64 258,64 356,148" fill="none" stroke={STROKE_MAIN} strokeWidth="2.4" />
          <line x1="160" y1="64" x2="160" y2="148" stroke={STROKE_MAIN} strokeWidth="2" />
          <line x1="258" y1="64" x2="258" y2="148" stroke={STROKE_MAIN} strokeWidth="2" />
          <line x1="160" y1="64" x2="258" y2="148" stroke={ACCENT} strokeWidth="2.8" />
          <PinSupport x={62} y={148} />
          <RollerSupport x={356} y={148} />
          <line x1="160" y1="24" x2="160" y2="60" stroke={LOAD} strokeWidth="2.4" markerEnd={mRed} />
          <text x="172" y="40" fontSize="12" fontWeight="700" fill={LOAD}>P</text>
          {v === 'section' && (
            <>
              <line x1="216" y1="42" x2="196" y2="166" stroke={LOAD} strokeWidth="2" strokeDasharray="6 4" />
              <text x="224" y="54" fontSize="11" fontWeight="700" fill={LOAD}>Sec. a–a</text>
            </>
          )}
          {v === 'virtual' && (
            <text x="270" y="108" fontSize="11" fontWeight="700" fill={ACCENT}>Σ N·n·L / EA</text>
          )}
        </g>
      );

    case 'frame_portal':
      return (
        <g>
          {/* 2-story or portal frame */}
          <polyline points="116,158 116,54 304,54 304,158" fill="none" stroke={STROKE_MAIN} strokeWidth="3.5" />
          <line x1="116" y1="106" x2="304" y2="106" stroke={STROKE_MAIN} strokeWidth="2.6" />
          <FixedWall x={116} y1={158} y2={170} side="left" idPrefix={idPrefix} />
          <FixedWall x={304} y1={158} y2={170} side="right" idPrefix={idPrefix} />
          <line x1="94" y1="158" x2="326" y2="158" stroke={STROKE_MAIN} strokeWidth="2" />
          {v === 'seismic' ? (
            <>
              <line x1="56" y1="54" x2="112" y2="54" stroke={LOAD} strokeWidth="2.6" markerEnd={mRed} />
              <line x1="68" y1="106" x2="112" y2="106" stroke={LOAD} strokeWidth="2.2" markerEnd={mRed} />
              <text x="58" y="44" fontSize="11" fontWeight="700" fill={LOAD}>F2</text>
              <text x="68" y="96" fontSize="11" fontWeight="700" fill={LOAD}>F1</text>
              <text x="210" y="178" textAnchor="middle" fontSize="12" fontWeight="700" fill={ACCENT}>V = (A·B·I / Ru) W</text>
            </>
          ) : (
            <>
              <circle cx="210" cy="54" r="5" fill="#fff" stroke={ACCENT} strokeWidth="2.2" />
              <text x="210" y="40" textAnchor="middle" fontSize="11" fontWeight="700" fill={ACCENT}>Internal Hinge (c)</text>
              <text x="210" y="178" textAnchor="middle" fontSize="11" fontWeight="700" fill={MUTED}>DSI = 3m + r − 3j − c</text>
            </>
          )}
        </g>
      );

    case 'three_hinged_arch':
      return (
        <g>
          <path d="M 68 150 Q 210 18 352 150" fill="none" stroke={STROKE_MAIN} strokeWidth="3.2" />
          <PinSupport x={68} y={150} />
          <PinSupport x={352} y={150} />
          <circle cx="210" cy="84" r="5.5" fill="#fff" stroke={ACCENT} strokeWidth="2.4" />
          <line x1="68" y1="48" x2="352" y2="48" stroke={LOAD} strokeWidth="1.5" />
          {[88, 136, 184, 236, 284, 332].map((x) => (
            <line key={x} x1={x} y1="48" x2={x} y2="74" stroke={LOAD} strokeWidth="1.3" markerEnd={mRed} />
          ))}
          <line x1="210" y1="84" x2="210" y2="150" stroke={MUTED} strokeWidth="1.2" strokeDasharray="4 3" />
          <text x="218" y="122" fontSize="12" fontWeight="700" fill={ACCENT}>h</text>
          <text x="210" y="178" textAnchor="middle" fontSize="12" fontWeight="700" fill={STROKE_MAIN}>L (H = wL² / 8h)</text>
        </g>
      );

    case 'soil_phase_box':
      return (
        <g>
          <rect x="135" y="34" width="150" height="36" fill="none" stroke={STROKE_MAIN} strokeWidth="2" strokeDasharray="4 2" />
          <rect x="135" y="70" width="150" height="44" fill={WATER_SOFT} stroke={WATER} strokeWidth="2" />
          <rect x="135" y="114" width="150" height="58" fill={SOIL_SOFT} stroke={SOIL} strokeWidth="2" />
          <text x="210" y="56" textAnchor="middle" fontSize="12" fontWeight="700" fill={MUTED}>Air (Va)</text>
          <text x="210" y="96" textAnchor="middle" fontSize="12" fontWeight="700" fill={WATER}>Water (Vw, Ww)</text>
          <text x="210" y="147" textAnchor="middle" fontSize="12" fontWeight="700" fill={SOIL}>Solids (Vs, Ws)</text>
          <text x="122" y="76" textAnchor="end" fontSize="11" fontWeight="700" fill={ACCENT}>Vv = e·Vs</text>
          <text x="298" y="106" fontSize="11" fontWeight="700" fill={STROKE_MAIN}>S·e = w·Gs</text>
        </g>
      );

    case 'soil_profile':
      return (
        <g>
          {/* Layer 1 */}
          <rect x="64" y="42" width="292" height="54" fill={SOIL_SOFT} stroke={SOIL} strokeWidth="1.6" />
          {/* Layer 2 (saturated) */}
          <rect x="64" y="96" width="292" height="68" fill={WATER_SOFT} stroke={WATER} strokeWidth="1.6" />
          {/* Water table triangle */}
          <polygon points="326,96 318,84 334,84" fill={WATER} />
          <line x1="64" y1="96" x2="356" y2="96" stroke={WATER} strokeWidth="2" strokeDasharray="6 3" />
          <text x="308" y="90" textAnchor="end" fontSize="11" fontWeight="700" fill={WATER}>GWT</text>
          <text x="210" y="73" textAnchor="middle" fontSize="12" fontWeight="700" fill={SOIL}>Layer 1 (H1, γ)</text>
          <text x="210" y="135" textAnchor="middle" fontSize="12" fontWeight="700" fill={ACCENT}>Layer 2 (H2, γ_sat)</text>
          {v === 'seepage' && (
            <>
              <line x1="100" y1="154" x2="100" y2="106" stroke={WATER} strokeWidth="2.4" markerEnd={mWater} />
              <text x="112" y="128" fontSize="11" fontWeight="700" fill={WATER}>i (Seepage)</text>
            </>
          )}
          <circle cx="210" cy="164" r="4" fill={LOAD} />
          <text x="210" y="182" textAnchor="middle" fontSize="11" fontWeight="700" fill={LOAD}>Point A: σ′ = σ − u</text>
        </g>
      );

    case 'flownet_dam':
      return (
        <g>
          {/* Concrete dam body */}
          <polygon points="150,36 220,36 266,112 150,112" fill={ACCENT_SOFT} stroke={STROKE_MAIN} strokeWidth="2.2" />
          {/* Upstream water */}
          <rect x="48" y="54" width="102" height="58" fill={WATER_SOFT} />
          <line x1="48" y1="54" x2="150" y2="54" stroke={WATER} strokeWidth="2" />
          {/* Soil foundation */}
          <rect x="48" y="112" width="324" height="64" fill={`url(#${idPrefix}-soil)`} stroke={SOIL} strokeWidth="1.6" />
          {/* Flow lines */}
          <path d="M 96 112 C 128 148, 260 148, 304 112" fill="none" stroke={WATER} strokeWidth="1.8" markerEnd={mWater} />
          <path d="M 72 112 C 115 168, 285 168, 336 112" fill="none" stroke={WATER} strokeWidth="1.8" markerEnd={mWater} />
          {/* Equipotential lines */}
          <path d="M 164 112 Q 160 146 150 176" fill="none" stroke={ACCENT} strokeWidth="1.2" strokeDasharray="4 3" />
          <path d="M 210 112 Q 210 146 210 176" fill="none" stroke={ACCENT} strokeWidth="1.2" strokeDasharray="4 3" />
          <path d="M 254 112 Q 258 146 268 176" fill="none" stroke={ACCENT} strokeWidth="1.2" strokeDasharray="4 3" />
          <text x="98" y="88" textAnchor="middle" fontSize="12" fontWeight="700" fill={WATER}>ΔH</text>
          <text x="200" y="90" textAnchor="middle" fontSize="11" fontWeight="700" fill={STROKE_MAIN}>Dam</text>
          <text x="322" y="168" fontSize="11" fontWeight="700" fill={ACCENT}>Nf / Nd</text>
        </g>
      );

    case 'retaining_wall':
      return (
        <g>
          {/* Backfill */}
          <rect x="190" y="48" width="166" height="108" fill={`url(#${idPrefix}-soil)`} stroke={SOIL} strokeWidth="1.5" />
          {/* Retaining wall stem & base */}
          <polygon points="150,48 190,48 190,156 220,156 220,170 118,170 118,156 150,156" fill={ACCENT_SOFT} stroke={STROKE_MAIN} strokeWidth="2.2" />
          {/* Active earth pressure triangle */}
          <polygon points="190,48 256,156 190,156" fill={LOAD} fillOpacity="0.16" stroke={LOAD} strokeWidth="1.8" />
          <line x1="252" y1="120" x2="195" y2="120" stroke={LOAD} strokeWidth="2.4" markerEnd={mRed} />
          <text x="262" y="124" fontSize="12" fontWeight="700" fill={LOAD}>Pa</text>
          {v === 'surcharge' && (
            <>
              <line x1="192" y1="30" x2="352" y2="30" stroke={ACCENT} strokeWidth="1.6" />
              {[204, 240, 276, 312, 344].map((x) => (
                <line key={x} x1={x} y1="30" x2={x} y2="46" stroke={ACCENT} strokeWidth="1.4" markerEnd={mBlue} />
              ))}
              <text x="272" y="24" textAnchor="middle" fontSize="11" fontWeight="700" fill={ACCENT}>q (Surcharge)</text>
            </>
          )}
          <line x1="100" y1="48" x2="100" y2="156" stroke={MUTED} strokeWidth="1.2" markerStart={mInk} markerEnd={mInk} />
          <text x="92" y="106" textAnchor="end" fontSize="12" fontWeight="700" fill={STROKE_MAIN}>H</text>
        </g>
      );

    case 'footing_bearing':
      return (
        <g>
          {/* Ground line */}
          <line x1="48" y1="74" x2="372" y2="74" stroke={SOIL} strokeWidth="1.8" />
          {/* Column + footing */}
          <rect x="192" y="34" width="36" height="62" fill={ACCENT_SOFT} stroke={STROKE_MAIN} strokeWidth="2" />
          <rect x="148" y="96" width="124" height="22" fill={ACCENT_SOFT} stroke={STROKE_MAIN} strokeWidth="2.2" />
          <line x1="210" y1="8" x2="210" y2="32" stroke={LOAD} strokeWidth="2.6" markerEnd={mRed} />
          <text x="222" y="24" fontSize="12" fontWeight="700" fill={LOAD}>Q</text>
          {v === 'spread21' ? (
            <>
              <line x1="148" y1="118" x2="96" y2="174" stroke={ACCENT} strokeWidth="1.8" strokeDasharray="5 3" />
              <line x1="272" y1="118" x2="324" y2="174" stroke={ACCENT} strokeWidth="1.8" strokeDasharray="5 3" />
              <text x="210" y="162" textAnchor="middle" fontSize="11" fontWeight="700" fill={ACCENT}>2:1 Stress Spread (B + z)</text>
            </>
          ) : v === 'punching' ? (
            <>
              <line x1="172" y1="96" x2="172" y2="118" stroke={LOAD} strokeWidth="2" strokeDasharray="4 2" />
              <line x1="248" y1="96" x2="248" y2="118" stroke={LOAD} strokeWidth="2" strokeDasharray="4 2" />
              <text x="210" y="150" textAnchor="middle" fontSize="11" fontWeight="700" fill={LOAD}>Punching perimeter b0 at d/2</text>
            </>
          ) : (
            <>
              <path d="M 148 118 Q 210 176 272 118" fill={SOIL_SOFT} stroke={SOIL} strokeWidth="1.8" strokeDasharray="5 3" />
              <text x="210" y="168" textAnchor="middle" fontSize="11" fontWeight="700" fill={SOIL}>B , Df (Failure Wedge)</text>
            </>
          )}
          <text x="134" y="92" textAnchor="end" fontSize="11" fontWeight="700" fill={MUTED}>Df</text>
        </g>
      );

    case 'slope_infinite':
      return (
        <g>
          <line x1="56" y1="158" x2="364" y2="54" stroke={SOIL} strokeWidth="2.4" />
          <line x1="56" y1="178" x2="364" y2="74" stroke={LOAD} strokeWidth="1.8" strokeDasharray="6 3" />
          <line x1="56" y1="158" x2="176" y2="158" stroke={MUTED} strokeWidth="1.3" />
          <path d="M 122 158 A 66 66 0 0 0 116 138" fill="none" stroke={ACCENT} strokeWidth="1.8" />
          <text x="134" y="150" fontSize="12" fontWeight="700" fill={ACCENT}>β</text>
          {/* Slice element */}
          <polygon points="196,110 242,95 242,115 196,130" fill={ACCENT_SOFT} stroke={STROKE_MAIN} strokeWidth="1.8" />
          <line x1="219" y1="112" x2="219" y2="152" stroke={LOAD} strokeWidth="2" markerEnd={mRed} />
          <text x="228" y="148" fontSize="11" fontWeight="700" fill={LOAD}>W</text>
        </g>
      );

    case 'pile_foundation':
      return (
        <g>
          <line x1="48" y1="54" x2="372" y2="54" stroke={SOIL} strokeWidth="1.8" />
          <rect x="108" y="34" width="204" height="22" fill={ACCENT_SOFT} stroke={STROKE_MAIN} strokeWidth="2.2" />
          {v === 'group' ? (
            [138, 210, 282].map((cx) => (
              <rect key={cx} x={cx - 10} y="56" width="20" height="106" fill={STEEL_SOFT} stroke={STEEL} strokeWidth="2" />
            ))
          ) : (
            <rect x="196" y="56" width="28" height="106" fill={STEEL_SOFT} stroke={STEEL} strokeWidth="2.2" />
          )}
          <line x1="210" y1="8" x2="210" y2="32" stroke={LOAD} strokeWidth="2.6" markerEnd={mRed} />
          <text x="222" y="24" fontSize="12" fontWeight="700" fill={LOAD}>Qu</text>
          <text x="210" y="180" textAnchor="middle" fontSize="11" fontWeight="700" fill={STEEL}>
            {v === 'group' ? 'Pile Group (s, D, η)' : 'Qs (Shaft) + Qp (Tip)'}
          </text>
        </g>
      );

    case 'mohr_coulomb_env':
      return (
        <g>
          <line x1="66" y1="158" x2="366" y2="158" stroke={STROKE_MAIN} strokeWidth="1.8" markerEnd={mInk} />
          <line x1="88" y1="168" x2="88" y2="28" stroke={STROKE_MAIN} strokeWidth="1.8" markerEnd={mInk} />
          {/* Failure envelope */}
          <line x1="88" y1="126" x2="348" y2="42" stroke={LOAD} strokeWidth="2.4" />
          {/* Mohr circle tangent */}
          <circle cx="222" cy="158" r="58" fill="none" stroke={ACCENT} strokeWidth="2" clipPath="inset(0 0 50% 0)" />
          <path d="M 164 158 A 58 58 0 0 1 280 158" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="2.2" />
          <text x="78" y="128" textAnchor="end" fontSize="12" fontWeight="700" fill={LOAD}>c′</text>
          <text x="164" y="174" textAnchor="middle" fontSize="11" fontWeight="700" fill={ACCENT}>σ3</text>
          <text x="280" y="174" textAnchor="middle" fontSize="11" fontWeight="700" fill={ACCENT}>σ1</text>
          <text x="242" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill={LOAD}>τ = c′ + σ′ tan φ′</text>
        </g>
      );

    case 'manometer_u':
      return (
        <g>
          {/* Left pipe bulb */}
          <circle cx="96" cy="68" r="22" fill={WATER_SOFT} stroke={STROKE_MAIN} strokeWidth="2" />
          <text x="96" y="72" textAnchor="middle" fontSize="12" fontWeight="700" fill={ACCENT}>P_A</text>
          {/* U-tube path */}
          <path d="M 118 68 L 164 68 L 164 154 A 46 46 0 0 0 256 154 L 256 42" fill="none" stroke={STROKE_MAIN} strokeWidth="14" strokeLinecap="round" />
          <path d="M 118 68 L 164 68 L 164 154 A 46 46 0 0 0 256 154 L 256 42" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="10" strokeLinecap="round" />
          {/* Heavy manometer fluid */}
          <path d="M 164 128 L 164 154 A 46 46 0 0 0 256 154 L 256 82" fill="none" stroke={SOIL} strokeWidth="10" />
          <line x1="176" y1="128" x2="296" y2="128" stroke={MUTED} strokeWidth="1" strokeDasharray="4 3" />
          <line x1="268" y1="82" x2="296" y2="82" stroke={MUTED} strokeWidth="1" strokeDasharray="4 3" />
          <line x1="286" y1="82" x2="286" y2="128" stroke={LOAD} strokeWidth="1.6" markerStart={mRed} markerEnd={mRed} />
          <text x="296" y="109" fontSize="12" fontWeight="700" fill={LOAD}>h (SG)</text>
        </g>
      );

    case 'hydrostatic_gate':
      return (
        <g>
          <rect x="64" y="48" width="212" height="114" fill={WATER_SOFT} />
          <line x1="64" y1="48" x2="276" y2="48" stroke={WATER} strokeWidth="2.2" />
          {v === 'curved' ? (
            <path d="M 276 86 A 76 76 0 0 1 200 162" fill="none" stroke={STROKE_MAIN} strokeWidth="3.5" />
          ) : v === 'buoyancy' ? (
            <>
              <rect x="148" y="34" width="64" height="54" fill={SOIL_SOFT} stroke={STROKE_MAIN} strokeWidth="2.2" />
              <circle cx="180" cy="54" r="3.5" fill={LOAD} />
              <circle cx="180" cy="70" r="3.5" fill={ACCENT} />
              <text x="220" y="58" fontSize="11" fontWeight="700" fill={LOAD}>G</text>
              <text x="220" y="74" fontSize="11" fontWeight="700" fill={ACCENT}>B</text>
            </>
          ) : v === 'accel' ? (
            <>
              <rect x="108" y="44" width="204" height="118" fill="none" stroke={STROKE_MAIN} strokeWidth="2.4" />
              <polygon points="108,68 312,110 312,162 108,162" fill={WATER_SOFT} stroke={WATER} strokeWidth="2" />
              <line x1="250" y1="30" x2="312" y2="30" stroke={LOAD} strokeWidth="2.4" markerEnd={mRed} />
              <text x="280" y="23" textAnchor="middle" fontSize="11" fontWeight="700" fill={LOAD}>a_x</text>
            </>
          ) : (
            <>
              <line x1="276" y1="74" x2="220" y2="162" stroke={STROKE_MAIN} strokeWidth="4" />
              <circle cx="248" cy="118" r="3.5" fill={ACCENT} />
              <circle cx="240" cy="130" r="3.5" fill={LOAD} />
              <text x="292" y="114" fontSize="11" fontWeight="700" fill={ACCENT}>C (yc)</text>
              <text x="292" y="134" fontSize="11" fontWeight="700" fill={LOAD}>P (yp)</text>
            </>
          )}
        </g>
      );

    case 'venturi_pipe':
      return (
        <g>
          {v === 'parallel' ? (
            <>
              <path d="M 60 100 L 122 100 M 122 100 L 156 58 L 264 58 L 298 100 L 360 100" fill="none" stroke={STROKE_MAIN} strokeWidth="3" />
              <path d="M 122 100 L 156 142 L 264 142 L 298 100" fill="none" stroke={ACCENT} strokeWidth="3" />
              <text x="210" y="50" textAnchor="middle" fontSize="11" fontWeight="700" fill={STROKE_MAIN}>Pipe 1 (Q1)</text>
              <text x="210" y="160" textAnchor="middle" fontSize="11" fontWeight="700" fill={ACCENT}>Pipe 2 (Q2)</text>
              <text x="210" y="104" textAnchor="middle" fontSize="11" fontWeight="700" fill={LOAD}>hf1 = hf2</text>
            </>
          ) : (
            <>
              {/* Converging-diverging Venturi / pipe */}
              <path d="M 58 64 L 136 64 L 184 82 L 236 82 L 284 64 L 362 64" fill="none" stroke={STROKE_MAIN} strokeWidth="2.4" />
              <path d="M 58 136 L 136 136 L 184 118 L 236 118 L 284 136 L 362 136" fill="none" stroke={STROKE_MAIN} strokeWidth="2.4" />
              <path d="M 58 65 L 136 65 L 184 83 L 236 83 L 284 65 L 362 65 L 362 135 L 284 135 L 236 117 L 184 117 L 136 135 L 58 135 Z" fill={WATER_SOFT} />
              <line x1="72" y1="100" x2="128" y2="100" stroke={WATER} strokeWidth="2.4" markerEnd={mWater} />
              <line x1="184" y1="100" x2="234" y2="100" stroke={LOAD} strokeWidth="2.4" markerEnd={mRed} />
              <text x="100" y="156" textAnchor="middle" fontSize="11" fontWeight="700" fill={STROKE_MAIN}>D1, V1, P1</text>
              <text x="210" y="156" textAnchor="middle" fontSize="11" fontWeight="700" fill={LOAD}>D2, V2, P2</text>
            </>
          )}
        </g>
      );

    case 'jet_vane':
      return (
        <g>
          {v === 'jet' ? (
            <>
              <line x1="68" y1="112" x2="196" y2="112" stroke={WATER} strokeWidth="8" strokeLinecap="round" />
              <path d="M 196 128 C 244 128, 268 92, 294 46" fill="none" stroke={STROKE_MAIN} strokeWidth="4" />
              <line x1="252" y1="90" x2="288" y2="46" stroke={WATER} strokeWidth="2.6" markerEnd={mWater} />
              <text x="128" y="96" textAnchor="middle" fontSize="12" fontWeight="700" fill={WATER}>Q , V</text>
              <text x="314" y="64" fontSize="12" fontWeight="700" fill={LOAD}>θ</text>
            </>
          ) : (
            <>
              <line x1="66" y1="146" x2="354" y2="146" stroke={STROKE_MAIN} strokeWidth="3" />
              <path d="M 66 146 Q 178 72 354 64" fill={WATER_SOFT} stroke={WATER} strokeWidth="2.2" strokeDasharray="5 3" />
              <line x1="164" y1="146" x2="164" y2="96" stroke={LOAD} strokeWidth="1.6" markerEnd={mRed} />
              <text x="176" y="122" fontSize="12" fontWeight="700" fill={LOAD}>δ(x) / y</text>
              <text x="292" y="54" fontSize="11" fontWeight="700" fill={WATER}>U∞</text>
            </>
          )}
        </g>
      );

    case 'hydraulic_jump':
      return (
        <g>
          {/* Channel bed */}
          <line x1="48" y1="154" x2="372" y2="154" stroke={STROKE_MAIN} strokeWidth="2.8" />
          {/* Supercritical to subcritical jump */}
          <path d="M 52 126 L 170 126 C 194 126, 206 72, 240 72 L 368 72 L 368 154 L 52 154 Z" fill={WATER_SOFT} />
          <path d="M 52 126 L 170 126 C 194 126, 206 72, 240 72 L 368 72" fill="none" stroke={WATER} strokeWidth="2.4" />
          {/* EGL dashed */}
          <polyline points="52,58 176,58 232,66 368,66" fill="none" stroke={LOAD} strokeWidth="1.5" strokeDasharray="5 3" />
          <text x="108" y="144" textAnchor="middle" fontSize="12" fontWeight="700" fill={ACCENT}>y1, Fr1</text>
          <text x="304" y="118" textAnchor="middle" fontSize="12" fontWeight="700" fill={ACCENT}>y2</text>
          <text x="210" y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill={LOAD}>ΔE = (y2 − y1)³ / (4 y1 y2)</text>
        </g>
      );

    case 'open_channel':
      return (
        <g>
          {v === 'energy' ? (
            <>
              <line x1="88" y1="158" x2="348" y2="158" stroke={STROKE_MAIN} strokeWidth="1.8" markerEnd={mInk} />
              <line x1="88" y1="158" x2="88" y2="34" stroke={STROKE_MAIN} strokeWidth="1.8" markerEnd={mInk} />
              <line x1="88" y1="158" x2="212" y2="34" stroke={MUTED} strokeWidth="1.2" strokeDasharray="4 3" />
              <path d="M 270 46 Q 134 114 274 148" fill="none" stroke={ACCENT} strokeWidth="2.6" />
              <circle cx="192" cy="108" r="4" fill={LOAD} />
              <text x="180" y="102" textAnchor="end" fontSize="11" fontWeight="700" fill={LOAD}>(E_min, yc)</text>
              <text x="342" y="174" fontSize="11" fontWeight="700" fill={STROKE_MAIN}>E</text>
              <text x="76" y="42" fontSize="11" fontWeight="700" fill={STROKE_MAIN}>y</text>
            </>
          ) : (
            <>
              <polygon points="104,54 142,148 278,148 316,54" fill={WATER_SOFT} />
              <polyline points="92,42 142,148 278,148 328,42" fill="none" stroke={STROKE_MAIN} strokeWidth="3" />
              <line x1="104" y1="54" x2="316" y2="54" stroke={WATER} strokeWidth="2" />
              <line x1="210" y1="54" x2="210" y2="148" stroke={LOAD} strokeWidth="1.5" markerStart={mRed} markerEnd={mRed} />
              <text x="220" y="106" fontSize="12" fontWeight="700" fill={LOAD}>y</text>
              <text x="210" y="168" textAnchor="middle" fontSize="12" fontWeight="700" fill={STROKE_MAIN}>b (R = A / P)</text>
            </>
          )}
        </g>
      );

    case 'rc_section':
      return (
        <g>
          {v === 'tbeam' ? (
            <>
              <polygon points="74,40 346,40 346,72 246,72 246,162 174,162 174,72 74,72" fill={ACCENT_SOFT} stroke={STROKE_MAIN} strokeWidth="2.2" />
              {[188, 210, 232].map((cx) => (
                <circle key={cx} cx={cx} cy="146" r="4.5" fill={LOAD} />
              ))}
              <text x="210" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill={ACCENT}>b_e</text>
              <text x="210" y="180" textAnchor="middle" fontSize="12" fontWeight="700" fill={STROKE_MAIN}>b_w , As</text>
            </>
          ) : (
            <>
              {/* RC Beam/Column section */}
              <rect x="88" y="38" width="96" height="128" fill={ACCENT_SOFT} stroke={STROKE_MAIN} strokeWidth="2.2" />
              {/* Stirrup */}
              <rect x="98" y="48" width="76" height="108" rx="4" fill="none" stroke={STEEL} strokeWidth="1.6" />
              {/* Tension rebars */}
              {[110, 136, 162].map((cx) => (
                <circle key={cx} cx={cx} cy="146" r="4.8" fill={LOAD} />
              ))}
              {(v === 'doubly' || v === 'column') &&
                [110, 162].map((cx) => <circle key={`top-${cx}`} cx={cx} cy="58" r="4.2" fill={ACCENT} />)}
              {/* Whitney stress block */}
              <rect x="234" y="38" width="72" height="44" fill={LOAD} fillOpacity="0.18" stroke={LOAD} strokeWidth="2" />
              <line x1="234" y1="38" x2="234" y2="166" stroke={STROKE_MAIN} strokeWidth="1.6" />
              <line x1="234" y1="146" x2="314" y2="146" stroke={ACCENT} strokeWidth="2.4" markerEnd={mBlue} />
              <text x="312" y="64" fontSize="11" fontWeight="700" fill={LOAD}>0.85 f′c (a)</text>
              <text x="320" y="150" fontSize="11" fontWeight="700" fill={ACCENT}>T = As·fy</text>
              <text x="136" y="182" textAnchor="middle" fontSize="12" fontWeight="700" fill={STROKE_MAIN}>b , d</text>
            </>
          )}
        </g>
      );

    case 'steel_connection':
      return (
        <g>
          {v === 'isection' ? (
            <>
              <polygon points="148,40 272,40 272,56 218,56 218,144 272,144 272,160 148,160 148,144 202,144 202,56 148,56" fill={STEEL_SOFT} stroke={STEEL} strokeWidth="2.2" />
              <text x="292" y="104" fontSize="12" fontWeight="700" fill={STROKE_MAIN}>d , tw</text>
              <text x="210" y="180" textAnchor="middle" fontSize="11" fontWeight="700" fill={STEEL}>Aw = d · tw</text>
            </>
          ) : v === 'weld' ? (
            <>
              <rect x="86" y="54" width="166" height="92" fill={STEEL_SOFT} stroke={STROKE_MAIN} strokeWidth="2" />
              <rect x="148" y="72" width="174" height="56" fill={ACCENT_SOFT} stroke={STROKE_MAIN} strokeWidth="2" />
              <line x1="148" y1="72" x2="252" y2="72" stroke={LOAD} strokeWidth="5" />
              <line x1="148" y1="128" x2="252" y2="128" stroke={LOAD} strokeWidth="5" />
              <line x1="322" y1="100" x2="370" y2="100" stroke={LOAD} strokeWidth="2.4" markerEnd={mRed} />
              <text x="200" y="62" textAnchor="middle" fontSize="11" fontWeight="700" fill={LOAD}>Fillet Weld (w, L)</text>
            </>
          ) : (
            <>
              <rect x="82" y="56" width="234" height="88" fill={STEEL_SOFT} stroke={STROKE_MAIN} strokeWidth="2" />
              {[136, 198, 260].map((cx, i) => (
                <g key={cx}>
                  <circle cx={cx} cy={v === 'stagger' && i === 1 ? 82 : 78} r="7" fill="#fff" stroke={ACCENT} strokeWidth="2.2" />
                  <circle cx={cx} cy={v === 'stagger' && i === 1 ? 124 : 122} r="7" fill="#fff" stroke={ACCENT} strokeWidth="2.2" />
                </g>
              ))}
              {v === 'stagger' && (
                <polyline points="198,56 198,82 136,122 136,144" fill="none" stroke={LOAD} strokeWidth="2" strokeDasharray="4 3" />
              )}
              <line x1="316" y1="100" x2="368" y2="100" stroke={LOAD} strokeWidth="2.6" markerEnd={mRed} />
              <text x="348" y="88" fontSize="12" fontWeight="700" fill={LOAD}>P</text>
              <text x="200" y="166" textAnchor="middle" fontSize="11" fontWeight="700" fill={STEEL}>
                {v === 'stagger' ? 'An = (b − Σd + Σ s²/4g)·t' : 'Bolt Group (Rn)'}
              </text>
            </>
          )}
        </g>
      );

    case 'highway_curve':
      return (
        <g>
          {v === 'pavement' ? (
            <>
              <rect x="78" y="42" width="264" height="28" fill="#334155" fillOpacity="0.24" stroke={STROKE_MAIN} strokeWidth="2" />
              <rect x="78" y="70" width="264" height="36" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.8" />
              <rect x="78" y="106" width="264" height="44" fill={SOIL_SOFT} stroke={SOIL} strokeWidth="1.8" />
              <text x="210" y="60" textAnchor="middle" fontSize="11" fontWeight="700" fill={STROKE_MAIN}>Surface (D1, a1)</text>
              <text x="210" y="92" textAnchor="middle" fontSize="11" fontWeight="700" fill={ACCENT}>Base (D2, a2, m2)</text>
              <text x="210" y="132" textAnchor="middle" fontSize="11" fontWeight="700" fill={SOIL}>Subbase (D3, a3, m3)</text>
              <text x="210" y="172" textAnchor="middle" fontSize="11" fontWeight="700" fill={LOAD}>SN = a1D1 + a2D2m2 + a3D3m3</text>
            </>
          ) : v === 'crest' || v === 'turning' ? (
            <>
              <line x1="62" y1="146" x2="210" y2="54" stroke={MUTED} strokeWidth="1.5" strokeDasharray="5 3" />
              <line x1="210" y1="54" x2="358" y2="146" stroke={MUTED} strokeWidth="1.5" strokeDasharray="5 3" />
              <path d="M 86 131 Q 210 56 334 131" fill="none" stroke={ACCENT} strokeWidth="3" />
              <circle cx="86" cy="131" r="4" fill={STROKE_MAIN} />
              <circle cx="334" cy="131" r="4" fill={STROKE_MAIN} />
              <circle cx="210" cy="94" r="4.5" fill={LOAD} />
              <text x="86" y="152" textAnchor="middle" fontSize="11" fontWeight="700" fill={STROKE_MAIN}>PVC (+g1)</text>
              <text x="334" y="152" textAnchor="middle" fontSize="11" fontWeight="700" fill={STROKE_MAIN}>PVT (−g2)</text>
              <text x="210" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill={LOAD}>PVI / L</text>
            </>
          ) : (
            <>
              {/* Horizontal curve */}
              <path d="M 74 148 A 145 145 0 0 1 346 148" fill="none" stroke={ACCENT} strokeWidth="4" />
              <line x1="210" y1="168" x2="112" y2="96" stroke={MUTED} strokeWidth="1.5" strokeDasharray="4 3" />
              <line x1="210" y1="168" x2="308" y2="96" stroke={MUTED} strokeWidth="1.5" strokeDasharray="4 3" />
              <circle cx="210" cy="168" r="3.5" fill={STROKE_MAIN} />
              <text x="148" y="138" fontSize="12" fontWeight="700" fill={LOAD}>R</text>
              <text x="210" y="64" textAnchor="middle" fontSize="12" fontWeight="700" fill={ACCENT}>V , e , f_s</text>
            </>
          )}
        </g>
      );

    case 'math_geometry':
      return (
        <g>
          <line x1="72" y1="104" x2="348" y2="104" stroke={MUTED} strokeWidth="1.4" markerEnd={mInk} />
          <line x1="210" y1="172" x2="210" y2="30" stroke={MUTED} strokeWidth="1.4" markerEnd={mInk} />
          {v === 'fourier' ? (
            <>
              <polyline points="84,138 148,138" stroke={ACCENT} strokeWidth="2.8" fill="none" />
              <polyline points="148,70 272,70" stroke={ACCENT} strokeWidth="2.8" fill="none" />
              <polyline points="272,138 336,138" stroke={ACCENT} strokeWidth="2.8" fill="none" />
              <circle cx="148" cy="104" r="4.5" fill={LOAD} />
              <text x="210" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill={LOAD}>½[f(x₀⁺) + f(x₀⁻)]</text>
            </>
          ) : v === 'grad' ? (
            <>
              <circle cx="210" cy="104" r="24" fill="none" stroke={ACCENT} strokeWidth="1.3" opacity="0.6" />
              <circle cx="210" cy="104" r="46" fill="none" stroke={ACCENT} strokeWidth="1.3" opacity="0.45" />
              <line x1="210" y1="104" x2="294" y2="54" stroke={LOAD} strokeWidth="2.6" markerEnd={mRed} />
              <line x1="210" y1="104" x2="288" y2="96" stroke={STEEL} strokeWidth="2.2" markerEnd={mBlue} />
              <text x="302" y="52" fontSize="12" fontWeight="700" fill={LOAD}>∇f</text>
              <text x="296" y="96" fontSize="12" fontWeight="700" fill={STEEL}>û</text>
            </>
          ) : (
            <>
              <circle cx="210" cy="104" r="56" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="2.4" />
              <path d="M 266 104 A 56 56 0 0 0 249 64" fill="none" stroke={LOAD} strokeWidth="2.6" markerEnd={mRed} />
              <line x1="210" y1="104" x2="249" y2="64" stroke={STROKE_MAIN} strokeWidth="1.6" strokeDasharray="4 2" />
              <text x="236" y="80" fontSize="12" fontWeight="700" fill={STROKE_MAIN}>R</text>
              <text x="278" y="64" fontSize="11" fontWeight="700" fill={LOAD}>
                {v === 'green' ? '∮ C (+CCW)' : v === 'flux' ? '∬ F·n dS' : 'dA = r dr dθ'}
              </text>
            </>
          )}
        </g>
      );

    default:
      return null;
  }
}

/**
 * Renders a crisp, theme-adapted CAD engineering vector SVG diagram for synthetic Arshad
 * questions, displaying live extracted parameter callouts and full DiagramZoom support.
 */
export const SyntheticDiagramFigure: React.FC<SyntheticDiagramFigureProps> = ({ spec, fa }) => {
  const idPrefix = `syn-diag-${spec.kind}-${spec.variant ?? 'std'}`;

  return (
    <figure
      data-testid="synthetic-diagram-figure"
      className="mb-4 overflow-hidden rounded-2xl border border-[#D5E3EE] bg-white p-3 dark:border-[#244766] dark:bg-[#0B1F30] sm:p-4"
    >
      <DiagramZoom fa={fa}>
        <div className="mx-auto w-full max-w-[460px] text-[#102B42] dark:text-[#E6EDF3]">
          <svg
            viewBox="0 0 420 192"
            role="img"
            aria-label={fa ? spec.captionFa : spec.captionEn}
            className="h-auto w-full select-none"
          >
            <ArrowHeadDefs idPrefix={idPrefix} />
            {renderDiagramBody(spec, idPrefix)}
          </svg>
        </div>
      </DiagramZoom>

      {spec.callouts.length > 0 && (
        <div
          dir="ltr"
          className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 border-t border-[#EEF4F7] pt-2.5 dark:border-[#1E3952]"
        >
          {spec.callouts.map((c, idx) => (
            <span
              key={idx}
              className="rounded-lg border border-[#D5E3EE] bg-[#F8FAFC] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#173B59] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#CFE1EF]"
            >
              {c}
            </span>
          ))}
        </div>
      )}

      <figcaption className="mt-2 text-center text-[11px] font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
        {fa ? spec.captionFa : spec.captionEn}
      </figcaption>
    </figure>
  );
};
