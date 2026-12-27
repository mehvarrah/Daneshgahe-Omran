import React from 'react';
import type { ArshadChoice } from '../../data/arshad/arshad_1264_exams';

interface DiagramProps {
  fa: boolean;
}

const FORCE_BLUE = '#0066D6';
const FORCE_RED = '#DC2626';
const ACCENT_AMBER = '#D97706';

const CommonDefs: React.FC<{ p: string }> = ({ p }) => (
  <defs>
    <pattern id={`${p}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.2" />
    </pattern>
    <pattern id={`${p}-gnd`} width="8" height="7" patternUnits="userSpaceOnUse">
      <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.1" />
    </pattern>
    <marker id={`${p}-arr-b`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1,1 L7,4 L1,7 Z" fill={FORCE_BLUE} />
    </marker>
    <marker id={`${p}-arr-r`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1,1 L7,4 L1,7 Z" fill={FORCE_RED} />
    </marker>
    <marker id={`${p}-arr-d`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.72" />
    </marker>
  </defs>
);

const DimLine: React.FC<{
  p: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  lx?: number;
  ly?: number;
}> = ({ p, x1, y1, x2, y2, label, lx, ly }) => (
  <g>
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke="currentColor"
      strokeOpacity="0.65"
      strokeWidth="1.2"
      markerStart={`url(#${p}-arr-d)`}
      markerEnd={`url(#${p}-arr-d)`}
    />
    <text
      x={lx ?? (x1 + x2) / 2}
      y={ly ?? (y1 + y2) / 2}
      textAnchor="middle"
      dominantBaseline="middle"
      className="fill-current text-[12px] font-bold"
    >
      {label}
    </text>
  </g>
);

const PinSupport: React.FC<{ p: string; cx: number; cy: number }> = ({ p, cx, cy }) => (
  <g>
    <polygon points={`${cx},${cy} ${cx - 9},${cy + 13} ${cx + 9},${cy + 13}`} fill="none" stroke="currentColor" strokeWidth="1.7" />
    <circle cx={cx} cy={cy} r={3} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.5" />
    <line x1={cx - 14} y1={cy + 13} x2={cx + 14} y2={cy + 13} stroke="currentColor" strokeWidth="1.5" />
    <rect x={cx - 14} y={cy + 13} width={28} height={6} fill={`url(#${p}-gnd)`} />
  </g>
);

const RollerSupport: React.FC<{ p: string; cx: number; cy: number }> = ({ p, cx, cy }) => (
  <g>
    <polygon points={`${cx},${cy} ${cx - 8},${cy + 10} ${cx + 8},${cy + 10}`} fill="none" stroke="currentColor" strokeWidth="1.7" />
    <circle cx={cx} cy={cy} r={3} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.5" />
    <circle cx={cx - 5} cy={cy + 13} r={2.5} fill="none" stroke="currentColor" strokeWidth="1.3" />
    <circle cx={cx} cy={cy + 13} r={2.5} fill="none" stroke="currentColor" strokeWidth="1.3" />
    <circle cx={cx + 5} cy={cy + 13} r={2.5} fill="none" stroke="currentColor" strokeWidth="1.3" />
    <line x1={cx - 14} y1={cy + 16} x2={cx + 14} y2={cy + 16} stroke="currentColor" strokeWidth="1.5" />
    <rect x={cx - 14} y={cy + 16} width={28} height={6} fill={`url(#${p}-gnd)`} />
  </g>
);

const FixedWallV: React.FC<{ p: string; x: number; y1: number; y2: number; side: 'left' | 'right' }> = ({
  p,
  x,
  y1,
  y2,
  side,
}) => (
  <g>
    <line x1={x} y1={y1} x2={x} y2={y2} stroke="currentColor" strokeWidth="2.2" />
    <rect x={side === 'left' ? x - 9 : x} y={y1} width={9} height={y2 - y1} fill={`url(#${p}-gnd)`} />
  </g>
);

/** Q43 (p.9): Steel rebar embedded in concrete block with pull force P and bond length L. */
const SolidsQ43BondBar: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 200"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'آرماتور فولادی مدفون در بتن با طول مهاری L تحت کشش P' : 'Rebar embedded in concrete block with bond length L under pull force P'}
    direction="ltr"
  >
    <CommonDefs p="s02_43" />
    {/* Isometric concrete block */}
    <polygon points="108,76 202,38 290,72 196,110" fill="#94A3B8" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.9" />
    <polygon points="108,76 196,110 196,174 108,140" fill="#94A3B8" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.9" />
    <polygon points="196,110 290,72 290,136 196,174" fill="#94A3B8" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.9" />
    {/* Embedded dashed rebar segment */}
    <line x1="154" y1="126" x2="254" y2="90" stroke={FORCE_BLUE} strokeWidth="6" strokeDasharray="5 4" strokeOpacity="0.55" />
    {/* Exposed rebar protruding left */}
    <line x1="78" y1="154" x2="154" y2="126" stroke={FORCE_BLUE} strokeWidth="7" strokeLinecap="round" />
    {/* Exposed pull force P */}
    <line x1="78" y1="154" x2="36" y2="169" stroke={FORCE_RED} strokeWidth="2.5" markerEnd="url(#s02_43-arr-r)" />
    <text x="26" y="160" className="fill-[#DC2626] text-[14px] font-extrabold italic dark:fill-[#F87171]">P</text>
    {/* Bond length L */}
    <DimLine p="s02_43" x1={164} y1={144} x2={266} y2={108} label="L" lx={228} ly={140} />
  </svg>
);

/** Q44 (p.9): Lipped channel (left, e2) vs plain channel (right, e1). */
const SolidsQ44Channels: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 190"
    className="mx-auto h-auto w-full max-w-[430px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'مقایسه مرکز برش ناودانی لبه‌دار (e2) و ساده (e1)' : 'Comparison of shear center distance e2 (lipped channel) vs e1 (plain channel)'}
    direction="ltr"
  >
    <CommonDefs p="s02_44" />
    {/* Left: lipped channel */}
    <path d="M 102 30 L 164 30 L 164 62 L 156 62 L 156 38 L 110 38 L 110 132 L 156 132 L 156 108 L 164 108 L 164 140 L 102 140 Z" fill="#94A3B8" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.8" />
    <line x1="36" y1="85" x2="174" y2="85" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="5 3" />
    <circle cx="48" cy="85" r="4" fill={FORCE_RED} />
    <text x="48" y="72" textAnchor="middle" className="fill-[#DC2626] text-[11px] font-extrabold dark:fill-[#F87171]">s.c.</text>
    <line x1="48" y1="85" x2="48" y2="168" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3" />
    <line x1="106" y1="140" x2="106" y2="168" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3" />
    <DimLine p="s02_44" x1={48} y1={162} x2={106} y2={162} label="e₂" ly={175} />

    {/* Right: plain channel */}
    <path d="M 306 30 L 368 30 L 368 38 L 314 38 L 314 132 L 368 132 L 368 140 L 306 140 Z" fill="#94A3B8" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.8" />
    <line x1="244" y1="85" x2="378" y2="85" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="5 3" />
    <circle cx="264" cy="85" r="4" fill={FORCE_BLUE} />
    <text x="264" y="72" textAnchor="middle" className="fill-[#0066D6] text-[11px] font-extrabold dark:fill-[#64B5FF]">s.c.</text>
    <line x1="264" y1="85" x2="264" y2="168" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3" />
    <line x1="310" y1="140" x2="310" y2="168" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3" />
    <DimLine p="s02_44" x1={264} y1={162} x2={310} y2={162} label="e₁" ly={175} />
  </svg>
);

/** Q45 (p.10): Thin circular ring of radius R and thickness t pulled by opposing forces P. */
const SolidsQ45CircularRing: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 205"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'حلقه مدور به شعاع R و ضخامت t تحت نیروی کششی P' : 'Thin circular ring of radius R and thickness t under tensile forces P'}
    direction="ltr"
  >
    <CommonDefs p="s02_45" />
    <circle cx="190" cy="108" r="64" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <circle cx="190" cy="108" r="56" fill="none" stroke="currentColor" strokeWidth="1.8" />
    {/* Crosshair axes */}
    <line x1="126" y1="108" x2="254" y2="108" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.2" />
    <line x1="190" y1="44" x2="190" y2="172" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.2" />
    {/* Radius R arrow */}
    <line x1="190" y1="108" x2="160" y2="62" stroke={FORCE_BLUE} strokeWidth="1.8" markerEnd="url(#s02_45-arr-b)" />
    <text x="184" y="84" className="fill-[#0066D6] text-[13px] font-extrabold italic dark:fill-[#64B5FF]">R</text>
    {/* Thickness t callout */}
    <line x1="158" y1="22" x2="167" y2="48" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.3" markerEnd="url(#s02_45-arr-d)" />
    <text x="180" y="28" className="fill-current text-[13px] font-bold italic">t</text>
    {/* Forces P */}
    <line x1="126" y1="108" x2="68" y2="108" stroke={FORCE_RED} strokeWidth="2.6" markerEnd="url(#s02_45-arr-r)" />
    <line x1="254" y1="108" x2="312" y2="108" stroke={FORCE_RED} strokeWidth="2.6" markerEnd="url(#s02_45-arr-r)" />
    <text x="52" y="113" textAnchor="middle" className="fill-[#DC2626] text-[14px] font-extrabold italic dark:fill-[#F87171]">P</text>
    <text x="328" y="113" textAnchor="middle" className="fill-[#DC2626] text-[14px] font-extrabold italic dark:fill-[#F87171]">P</text>
    <text x="272" y="128" className="fill-current text-[14px] font-extrabold">A</text>
  </svg>
);

/** Q46 (p.10): Two-bar truss (horizontal length L, inclined 60°) on roller under horizontal force F. */
const SolidsQ46TwoBarTruss: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 215"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'خرپای دومیل‌ه‌ای با زاویه ۶۰ درجه روی غلتک تحت نیروی F' : 'Two-bar truss with 60-degree inclined bar on roller under horizontal force F'}
    direction="ltr"
  >
    <CommonDefs p="s02_46" />
    {/* Inclined bar from (88, 36) to (254, 152) and horizontal bar from (88, 152) to (254, 152) */}
    <line x1="88" y1="36" x2="254" y2="152" stroke="currentColor" strokeWidth="3" />
    <line x1="88" y1="152" x2="254" y2="152" stroke="currentColor" strokeWidth="3" />
    <PinSupport p="s02_46" cx={88} cy={36} />
    <PinSupport p="s02_46" cx={88} cy={152} />
    <RollerSupport p="s02_46" cx={254} cy={152} />
    {/* Angle arc 60° */}
    <path d="M 218 152 A 36 36 0 0 1 225 131" fill="none" stroke={ACCENT_AMBER} strokeWidth="1.6" />
    <text x="196" y="138" className="fill-[#B45309] text-[12px] font-extrabold dark:fill-[#FBBF24]">60°</text>
    {/* Force F */}
    <line x1="258" y1="152" x2="316" y2="152" stroke={FORCE_RED} strokeWidth="2.6" markerEnd="url(#s02_46-arr-r)" />
    <text x="330" y="157" className="fill-[#DC2626] text-[14px] font-extrabold italic dark:fill-[#F87171]">F</text>
    <DimLine p="s02_46" x1={88} y1={188} x2={254} y2={188} label="L" ly={201} />
  </svg>
);

/** Q47 (p.10): Rigid L-bar BEC pinned at E with bars AB (a), BE (3a), EC (a), CD (a). */
const SolidsQ47RigidLBar: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 215"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'سازه با عضو صلب L شکل BEC و سه میله AB، BC و CD تحت افزایش دما' : 'Rigid L-bar BEC pinned at E with thermal bars AB, BC, and CD'}
    direction="ltr"
  >
    <CommonDefs p="s02_47" />
    {/* Rigid thick L-bar BEC (B=(112,38), E=(184,148), C=(256,102)) */}
    <polyline points="112,38 184,148 256,102" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    {/* Pin at E */}
    <PinSupport p="s02_47" cx={184} cy={148} />
    {/* Thermal bars AB, BC, CD */}
    <line x1="56" y1="90" x2="112" y2="38" stroke={FORCE_BLUE} strokeWidth="2.8" />
    <line x1="112" y1="38" x2="256" y2="102" stroke={FORCE_BLUE} strokeWidth="2.8" />
    <line x1="256" y1="102" x2="318" y2="148" stroke={FORCE_BLUE} strokeWidth="2.8" />
    <circle cx="56" cy="90" r="3.5" fill="currentColor" />
    <circle cx="112" cy="38" r="3.5" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="256" cy="102" r="3.5" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="318" cy="148" r="3.5" fill="currentColor" />

    <text x="42" y="96" className="fill-current text-[13px] font-extrabold">A</text>
    <text x="112" y="25" textAnchor="middle" className="fill-current text-[13px] font-extrabold">B</text>
    <text x="264" y="88" className="fill-current text-[13px] font-extrabold">C</text>
    <text x="330" y="152" className="fill-current text-[13px] font-extrabold">D</text>
    <text x="164" y="160" className="fill-current text-[13px] font-extrabold">E</text>

    <text x="72" y="54" className="fill-[#0066D6] text-[12px] font-bold italic dark:fill-[#64B5FF]">a</text>
    <text x="132" y="114" className="fill-current text-[12px] font-bold italic">3a</text>
    <text x="228" y="138" className="fill-current text-[12px] font-bold italic">a</text>
    <text x="296" y="116" className="fill-[#0066D6] text-[12px] font-bold italic dark:fill-[#64B5FF]">a</text>
  </svg>
);

/** Q48 (p.10): Symmetric equilateral 2D truss with 3 radial 250 kN outward loads (members 1 and 2). */
const SolidsQ48TriTruss: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 255"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'خرپای مثلثی متقارن تحت سه نیروی ۲۵۰ کیلونیوتنی' : 'Symmetric triangular truss under three 250 kN radial forces'}
    direction="ltr"
  >
    <CommonDefs p="s02_48" />
    {/* Outer triangle: Top (190,46), BL (96,208), BR (284,208), Center (190,154) */}
    <polygon points="190,46 96,208 284,208" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <line x1="190" y1="46" x2="190" y2="154" stroke="currentColor" strokeWidth="2" />
    <line x1="96" y1="208" x2="190" y2="154" stroke="currentColor" strokeWidth="2" />
    <line x1="284" y1="208" x2="190" y2="154" stroke="currentColor" strokeWidth="2" />
    {/* Highlighted member (1) and (2) */}
    <line x1="190" y1="46" x2="284" y2="208" stroke={FORCE_BLUE} strokeWidth="3.2" />
    <line x1="190" y1="154" x2="284" y2="208" stroke={ACCENT_AMBER} strokeWidth="3.2" />

    {/* 3 outward 250 kN loads */}
    <line x1="190" y1="46" x2="190" y2="12" stroke={FORCE_RED} strokeWidth="2.4" markerEnd="url(#s02_48-arr-r)" />
    <line x1="96" y1="208" x2="64" y2="226" stroke={FORCE_RED} strokeWidth="2.4" markerEnd="url(#s02_48-arr-r)" />
    <line x1="284" y1="208" x2="316" y2="226" stroke={FORCE_RED} strokeWidth="2.4" markerEnd="url(#s02_48-arr-r)" />

    <text x="206" y="24" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">250</text>
    <text x="48" y="218" textAnchor="middle" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">250</text>
    <text x="330" y="218" textAnchor="middle" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">250</text>

    <text x="250" y="128" className="fill-[#0066D6] text-[13px] font-extrabold dark:fill-[#64B5FF]">(1)</text>
    <text x="220" y="188" className="fill-[#B45309] text-[13px] font-extrabold dark:fill-[#FBBF24]">(2)</text>
    <text x="176" y="88" className="fill-current text-[10px] font-bold">30°</text>
    <text x="195" y="88" className="fill-current text-[10px] font-bold">30°</text>
  </svg>
);

/** Q50 (p.11): Circular compound bar (1) length 2L area A under radial stress σ0, (2) length L area 2A fixed at ends. */
const SolidsQ50RadialStressBar: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 190"
    className="mx-auto h-auto w-full max-w-[430px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'سازه مدور دوپله‌ای تحت تنش شعاعی σ0' : 'Circular compound bar under uniform radial stress σ0'}
    direction="ltr"
  >
    <CommonDefs p="s02_50" />
    <FixedWallV p="s02_50" x={64} y1={34} y2={146} side="left" />
    <FixedWallV p="s02_50" x={366} y1={34} y2={146} side="right" />
    {/* Segment 1 (smaller area A, length 2L) */}
    <rect x="64" y="66" width="184" height="48" fill="#94A3B8" fillOpacity="0.18" stroke="currentColor" strokeWidth="2" />
    {/* Segment 2 (larger area 2A, length L) */}
    <rect x="248" y="48" width="118" height="84" fill="#94A3B8" fillOpacity="0.28" stroke="currentColor" strokeWidth="2" />
    {/* Radial arrows on segment 1 */}
    {[84, 108, 132, 156, 180, 204, 228].map((x) => (
      <g key={x}>
        <line x1={x} y1="42" x2={x} y2="63" stroke={FORCE_BLUE} strokeWidth="1.5" markerEnd="url(#s02_50-arr-b)" />
        <line x1={x} y1="138" x2={x} y2="117" stroke={FORCE_BLUE} strokeWidth="1.5" markerEnd="url(#s02_50-arr-b)" />
      </g>
    ))}
    <text x="156" y="94" textAnchor="middle" className="fill-current text-[13px] font-extrabold">(1)</text>
    <text x="307" y="94" textAnchor="middle" className="fill-current text-[13px] font-extrabold">(2)</text>
    <text x="156" y="31" textAnchor="middle" className="fill-[#0066D6] text-[12.5px] font-extrabold italic dark:fill-[#64B5FF]">σ₀</text>
    <DimLine p="s02_50" x1={64} y1={164} x2={248} y2={164} label="2L" ly={178} />
    <DimLine p="s02_50" x1={248} y1={164} x2={366} y2={164} label="L" ly={178} />
  </svg>
);

/** Q51 (p.11): Indeterminate 3×2 braced grid truss with 2 pins and 2 rollers. */
const SolidsQ51GridTruss: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 230"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'خرپای نامعین شبکه‌ای ۳ در ۲ با چهار تکیه‌گاه' : 'Indeterminate 3x2 cross-braced truss with four supports'}
    direction="ltr"
  >
    <CommonDefs p="s02_51" />
    {/* Nodes: cols x = 80, 154, 228, 302; rows y = 44, 112, 180 */}
    {/* Horizontal & vertical grid bars */}
    {[44, 112, 180].map((y) => (
      <line key={y} x1="80" y1={y} x2="302" y2={y} stroke="currentColor" strokeWidth="2.1" />
    ))}
    {[80, 154, 228, 302].map((x) => (
      <line key={x} x1={x} y1="44" x2={x} y2="180" stroke="currentColor" strokeWidth="2.1" />
    ))}
    {/* X-bracing in panels: top row left & right, bottom row left & middle & right */}
    {[
      [80, 44, 154, 112], [228, 44, 302, 112],
      [80, 112, 154, 180], [154, 112, 228, 180], [228, 112, 302, 180],
    ].map(([x1, y1, x2, y2], i) => (
      <g key={i}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={FORCE_BLUE} strokeWidth="1.6" />
        <line x1={x2} y1={y1} x2={x1} y2={y2} stroke={FORCE_BLUE} strokeWidth="1.6" />
      </g>
    ))}
    {/* Supports */}
    <PinSupport p="s02_51" cx={80} cy={180} />
    <RollerSupport p="s02_51" cx={154} cy={180} />
    <RollerSupport p="s02_51" cx={228} cy={180} />
    <PinSupport p="s02_51" cx={302} cy={180} />
  </svg>
);

/** Q52 (p.11): Fixed L-frame ABC (lengths L, EI) under uniform horizontal load w on BC. */
const SolidsQ52LFrame: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 360 215"
    className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'قاب L شکل ABC با تکیه‌گاه گیردار در A و C تحت بار افقی w' : 'Fixed L-frame ABC under horizontal uniform load w on column BC'}
    direction="ltr"
  >
    <CommonDefs p="s02_52" />
    <FixedWallV p="s02_52" x={88} y1={32} y2={88} side="left" />
    <line x1="194" y1="176" x2="246" y2="176" stroke="currentColor" strokeWidth="2.2" />
    <rect x="194" y="176" width="52" height="7" fill="url(#s02_52-gnd)" />
    <polyline points="88,60 220,60 220,176" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="miter" />
    {/* Uniform horizontal load w pointing left */}
    {[68, 86, 104, 122, 140, 158, 172].map((y) => (
      <line key={y} x1="274" y1={y} x2="225" y2={y} stroke={FORCE_BLUE} strokeWidth="1.6" markerEnd="url(#s02_52-arr-b)" />
    ))}
    <line x1="274" y1="68" x2="274" y2="172" stroke={FORCE_BLUE} strokeWidth="1.6" />
    <text x="292" y="122" className="fill-[#0066D6] text-[14px] font-extrabold italic dark:fill-[#64B5FF]">w</text>
    <text x="104" y="48" className="fill-current text-[13px] font-extrabold">A</text>
    <text x="220" y="46" textAnchor="middle" className="fill-current text-[13px] font-extrabold">B</text>
    <text x="200" y="168" textAnchor="end" className="fill-current text-[13px] font-extrabold">C</text>
  </svg>
);

/** Q53 (p.12): Portal frame ABCD (columns I height L, beam 2I span 2L) with load P at midspan. */
const SolidsQ53PortalFrame: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 220"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'قاب ABCD با تیر وسط ۲I و بار متمرکز P در وسط دهانه' : 'Portal frame ABCD with beam 2I and midpoint load P'}
    direction="ltr"
  >
    <CommonDefs p="s02_53" />
    <polyline points="92,166 92,66 284,66 284,166" fill="none" stroke="currentColor" strokeWidth="2.8" />
    <line x1="92" y1="66" x2="284" y2="66" stroke="currentColor" strokeWidth="4.6" />
    <PinSupport p="s02_53" cx={92} cy={166} />
    <RollerSupport p="s02_53" cx={284} cy={166} />
    {/* Load P */}
    <line x1="188" y1="18" x2="188" y2="61" stroke={FORCE_RED} strokeWidth="2.6" markerEnd="url(#s02_53-arr-r)" />
    <text x="202" y="28" className="fill-[#DC2626] text-[14px] font-extrabold italic dark:fill-[#F87171]">P</text>
    <text x="188" y="85" textAnchor="middle" className="fill-[#0066D6] text-[12.5px] font-extrabold italic dark:fill-[#64B5FF]">2I</text>
    <text x="108" y="122" className="fill-current text-[12.5px] font-bold italic">I</text>
    <text x="268" y="122" textAnchor="end" className="fill-current text-[12.5px] font-bold italic">I</text>
    <text x="76" y="64" className="fill-current text-[12.5px] font-extrabold">B</text>
    <text x="296" y="64" className="fill-current text-[12.5px] font-extrabold">C</text>
    <text x="74" y="160" className="fill-current text-[12.5px] font-extrabold">A</text>
    <text x="298" y="160" className="fill-current text-[12.5px] font-extrabold">D</text>
    <DimLine p="s02_53" x1={52} y1={66} x2={52} y2={166} label="L" lx={36} />
    <DimLine p="s02_53" x1={92} y1={202} x2={188} y2={202} label="L" ly={213} />
    <DimLine p="s02_53" x1={188} y1={202} x2={284} y2={202} label="L" ly={213} />
  </svg>
);

/** Q54 (p.12): Fixed-fixed beam under thermal gradient (top heated, bottom cooled). */
const SolidsQ54ThermalBeam: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 400 135"
    className="mx-auto h-auto w-full max-w-[400px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'تیر دوسرگیردار تحت افزایش دمای سطح بالا و کاهش دمای سطح پایین' : 'Fixed-fixed beam under thermal gradient'}
    direction="ltr"
  >
    <CommonDefs p="s02_54" />
    <FixedWallV p="s02_54" x={76} y1={22} y2={112} side="left" />
    <FixedWallV p="s02_54" x={324} y1={22} y2={112} side="right" />
    <rect x="76" y="54" width="248" height="24" fill="#94A3B8" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.1" />
    <text x="200" y="38" textAnchor="middle" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">+ΔT</text>
    <text x="200" y="98" textAnchor="middle" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">−ΔT</text>
  </svg>
);

/** Q55 (p.12): Equilateral Warren truss ABCDEGF with settling pins F and G. */
const SolidsQ55WarrenTruss: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 440 190"
    className="mx-auto h-auto w-full max-w-[440px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'خرپای ABCDEGF با نشست Δ0 در تکیه‌گاه‌های G و F' : 'Equilateral truss ABCDEGF with support settlements Δ0 at G and F'}
    direction="ltr"
  >
    <CommonDefs p="s02_55" />
    {/* Bottom nodes: A=(54,142), G=(136,142), F=(218,142)... wait 3 bottom segments: A(54), G(164), F(274), E(384) */}
    {/* Top nodes: B(109,47), C(219,47), D(329,47) */}
    <polyline points="54,142 109,47 219,47 329,47 384,142 54,142" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <polyline points="109,47 164,142 219,47 274,142 329,47" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <line x1="54" y1="142" x2="109" y2="47" stroke={FORCE_BLUE} strokeWidth="3.2" />
    <PinSupport p="s02_55" cx={54} cy={142} />
    <PinSupport p="s02_55" cx={164} cy={142} />
    <PinSupport p="s02_55" cx={274} cy={142} />
    <PinSupport p="s02_55" cx={384} cy={142} />
    <text x="38" y="138" className="fill-current text-[13px] font-extrabold">A</text>
    <text x="109" y="34" textAnchor="middle" className="fill-current text-[13px] font-extrabold">B</text>
    <text x="219" y="34" textAnchor="middle" className="fill-current text-[13px] font-extrabold">C</text>
    <text x="329" y="34" textAnchor="middle" className="fill-current text-[13px] font-extrabold">D</text>
    <text x="398" y="138" className="fill-current text-[13px] font-extrabold">E</text>
    <text x="164" y="128" textAnchor="middle" className="fill-[#DC2626] text-[12.5px] font-extrabold dark:fill-[#F87171]">G</text>
    <text x="274" y="128" textAnchor="middle" className="fill-[#DC2626] text-[12.5px] font-extrabold dark:fill-[#F87171]">F</text>
  </svg>
);

/** Q56 (p.13): Cantilever rectangular beam under uniform load. */
const SolidsQ56ShearDeflection: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 155"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'تیر طره‌ای تحت بار گسترده یکنواخت' : 'Cantilever rectangular beam under uniform distributed load'}
    direction="ltr"
  >
    <CommonDefs p="s02_56" />
    <FixedWallV p="s02_56" x={82} y1={24} y2={132} side="left" />
    <rect x="82" y="72" width="236" height="24" fill="#94A3B8" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.1" />
    {[94, 120, 146, 172, 198, 224, 250, 276, 302].map((x) => (
      <line key={x} x1={x} y1="30" x2={x} y2="69" stroke={FORCE_BLUE} strokeWidth="1.6" markerEnd="url(#s02_56-arr-b)" />
    ))}
    <line x1="82" y1="30" x2="318" y2="30" stroke={FORCE_BLUE} strokeWidth="1.8" />
    <text x="200" y="18" textAnchor="middle" className="fill-[#0066D6] text-[12.5px] font-bold dark:fill-[#64B5FF]">L = 15 h , ν = 0.25</text>
  </svg>
);

/** Q57 (p.13): Rigid bar AB on roller + spiral spring K2, beam BC (L,EI), vertical spring K1, lower beam DE (L,EI). */
const SolidsQ57SpringFrame: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 410 215"
    className="mx-auto h-auto w-full max-w-[410px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'سازه مرکب با قطعه صلب AB و فنرهای دورانی و قائم' : 'Compound system with rigid bar AB, rotational spring K2, and vertical spring K1'}
    direction="ltr"
  >
    <CommonDefs p="s02_57" />
    {/* Rigid bar AB */}
    <rect x="64" y="64" width="118" height="10" fill="#94A3B8" fillOpacity="0.32" stroke="currentColor" strokeWidth="1.9" />
    {/* Roller at A + spiral spring K2 */}
    <RollerSupport p="s02_57" cx={64} cy={74} />
    <path d="M 64 69 m -4 0 a 4 4 0 1 0 8 0 a 7 7 0 1 0 -14 0 a 10 10 0 1 0 20 0" fill="none" stroke={FORCE_RED} strokeWidth="1.6" />
    <text x="64" y="42" textAnchor="middle" className="fill-[#DC2626] text-[11.5px] font-extrabold dark:fill-[#F87171]">K₂ = EI/L</text>
    {/* Beam BC */}
    <line x1="182" y1="69" x2="310" y2="69" stroke="currentColor" strokeWidth="2.8" />
    <FixedWallV p="s02_57" x={310} y1={38} y2={100} side="right" />
    {/* Vertical spring K1 connecting B to D */}
    <polyline points="182,74 182,92 173,97 191,105 173,113 191,121 173,129 182,134 182,162" fill="none" stroke={FORCE_BLUE} strokeWidth="2" strokeLinejoin="round" />
    <text x="202" y="118" className="fill-[#0066D6] text-[11.5px] font-extrabold dark:fill-[#64B5FF]">K₁ = 2EI/L³</text>
    {/* Lower beam DE */}
    <line x1="182" y1="162" x2="310" y2="162" stroke="currentColor" strokeWidth="2.8" />
    <FixedWallV p="s02_57" x={310} y1={132} y2={192} side="right" />
    {/* Load P at B */}
    <line x1="182" y1="22" x2="182" y2="62" stroke={FORCE_RED} strokeWidth="2.5" markerEnd="url(#s02_57-arr-r)" />
    <text x="196" y="34" className="fill-[#DC2626] text-[14px] font-extrabold italic dark:fill-[#F87171]">P</text>
    <text x="42" y="72" className="fill-current text-[12.5px] font-extrabold">A</text>
    <text x="168" y="58" className="fill-current text-[12.5px] font-extrabold">B</text>
    <text x="328" y="72" className="fill-current text-[12.5px] font-extrabold">C</text>
    <text x="168" y="168" className="fill-current text-[12.5px] font-extrabold">D</text>
    <text x="328" y="166" className="fill-current text-[12.5px] font-extrabold">E</text>
    <text x="122" y="88" textAnchor="middle" className="fill-current text-[11.5px] font-bold">L</text>
    <text x="246" y="84" textAnchor="middle" className="fill-current text-[11.5px] font-bold">L, EI</text>
    <text x="246" y="178" textAnchor="middle" className="fill-current text-[11.5px] font-bold">L, EI</text>
  </svg>
);

/** Q58 (p.13): Gable frame with tie cable AB and apex moment M0. */
const SolidsQ58GableTieFrame: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 360 250"
    className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'قاب شیروانی با کابل کششی AB و لنگر M0 در رأس' : 'Gable frame with horizontal tie cable AB and apex moment M0'}
    direction="ltr"
  >
    <CommonDefs p="s02_58" />
    {/* Frame columns + gable */}
    <polyline points="118,200 118,92 186,44 254,92 254,200" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" />
    {/* Tie cable AB */}
    <line x1="118" y1="92" x2="254" y2="92" stroke={FORCE_BLUE} strokeWidth="2.2" />
    <PinSupport p="s02_58" cx={118} cy={200} />
    <PinSupport p="s02_58" cx={254} cy={200} />
    {/* Moment M0 at apex */}
    <path d="M 164 40 A 26 26 0 0 1 208 40" fill="none" stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s02_58-arr-r)" />
    <text x="186" y="19" textAnchor="middle" className="fill-[#DC2626] text-[13.5px] font-extrabold italic dark:fill-[#F87171]">M₀</text>
    <text x="104" y="96" textAnchor="end" className="fill-current text-[13px] font-extrabold">A</text>
    <text x="268" y="96" className="fill-current text-[13px] font-extrabold">B</text>
    <DimLine p="s02_58" x1={58} y1={44} x2={58} y2={92} label="L" lx={42} />
    <DimLine p="s02_58" x1={58} y1={92} x2={58} y2={200} label="3L" lx={40} />
    <DimLine p="s02_58" x1={118} y1={230} x2={186} y2={230} label="L" ly={242} />
    <DimLine p="s02_58" x1={186} y1={230} x2={254} y2={230} label="L" ly={242} />
  </svg>
);

/** Q59 (p.14): Compound beam ABCDEFGH with rotational springs at A & E, vertical spring at C, hinge at D. */
const SolidsQ59CompoundBeam: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 470 165"
    className="mx-auto h-auto w-full max-w-[470px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'تیر مرکب ABCDEFGH برای خط اثر عکس‌العمل F' : 'Compound beam ABCDEFGH for influence line of reaction F'}
    direction="ltr"
  >
    <CommonDefs p="s02_59" />
    {/* Total span 2+2+1+1+3+1+2 = 12m -> scale 32px/m starting at x=42 */}
    {/* A=42, B=106, C=170, D=202, E=234, F=330, G=362, H=426 */}
    <line x1="42" y1="68" x2="426" y2="68" stroke="currentColor" strokeWidth="2.8" />
    <PinSupport p="s02_59" cx={42} cy={68} />
    {/* Spiral spring at A */}
    <path d="M 42 68 m -3 0 a 3 3 0 1 0 6 0 a 6 6 0 1 0 -12 0 a 9 9 0 1 0 18 0" fill="none" stroke={FORCE_RED} strokeWidth="1.4" />
    {/* Hinge B */}
    <circle cx="106" cy="68" r="3.6" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.6" />
    {/* Vertical spring at C */}
    <polyline points="170,68 170,84 162,89 178,96 162,103 178,110 170,115 170,126" fill="none" stroke={FORCE_BLUE} strokeWidth="1.8" />
    <line x1="154" y1="126" x2="186" y2="126" stroke="currentColor" strokeWidth="1.5" />
    <rect x="154" y="126" width="32" height="6" fill="url(#s02_59-gnd)" />
    {/* Shear hinge D */}
    <rect x="197" y="54" width="10" height="28" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.4" />
    {/* Pin E + spiral spring */}
    <PinSupport p="s02_59" cx={234} cy={68} />
    <path d="M 234 68 m -3 0 a 3 3 0 1 0 6 0 a 6 6 0 1 0 -12 0 a 9 9 0 1 0 18 0" fill="none" stroke={FORCE_RED} strokeWidth="1.4" />
    {/* Pin F (target) */}
    <PinSupport p="s02_59" cx={330} cy={68} />
    {/* Hinge G */}
    <circle cx="362" cy="68" r="3.6" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.6" />
    {/* Roller H */}
    <RollerSupport p="s02_59" cx={426} cy={68} />

    {/* Labels */}
    {[['A', 42], ['B', 106], ['C', 170], ['D', 202], ['E', 234], ['F', 330], ['G', 362], ['H', 426]].map(([l, x]) => (
      <text key={l as string} x={x as number} y={40} textAnchor="middle" className={`text-[11.5px] font-extrabold ${l === 'F' ? 'fill-[#DC2626] dark:fill-[#F87171]' : 'fill-current'}`}>
        {l}
      </text>
    ))}
    {/* Span labels */}
    <text x="74" y="58" textAnchor="middle" className="fill-current text-[10.5px] font-bold">2m</text>
    <text x="138" y="58" textAnchor="middle" className="fill-current text-[10.5px] font-bold">2m</text>
    <text x="186" y="58" textAnchor="middle" className="fill-current text-[10px] font-bold">1m</text>
    <text x="218" y="58" textAnchor="middle" className="fill-current text-[10px] font-bold">1m</text>
    <text x="282" y="58" textAnchor="middle" className="fill-current text-[10.5px] font-bold">3m</text>
    <text x="346" y="58" textAnchor="middle" className="fill-current text-[10px] font-bold">1m</text>
    <text x="394" y="58" textAnchor="middle" className="fill-current text-[10.5px] font-bold">2m</text>
  </svg>
);

/** Q60 (p.14): Vertical bar AB (2R) + quarter-circle BC (radius R) with downward load P at C. */
const SolidsQ60QuarterArc: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 320 230"
    className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'عضو قائم AB و ربع‌دایره BC به شعاع R تحت بار P در نقطه C' : 'Vertical member AB with quarter-circle arc BC under vertical load P'}
    direction="ltr"
  >
    <CommonDefs p="s02_60" />
    {/* Fixed base A */}
    <line x1="94" y1="204" x2="142" y2="204" stroke="currentColor" strokeWidth="2.2" />
    <rect x="94" y="204" width="48" height="7" fill="url(#s02_60-gnd)" />
    {/* Vertical member AB (length 2R = 112) and quarter arc BC (radius R = 56) */}
    <path d="M 118 204 L 118 92 A 56 56 0 0 1 174 36" fill="none" stroke="currentColor" strokeWidth="3" />
    {/* Dashed radius reference */}
    <line x1="118" y1="92" x2="174" y2="92" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="4 3" />
    <line x1="174" y1="92" x2="174" y2="36" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="4 3" />
    <line x1="174" y1="92" x2="136" y2="54" stroke={FORCE_BLUE} strokeWidth="1.6" markerEnd="url(#s02_60-arr-b)" />
    <text x="150" y="64" className="fill-[#0066D6] text-[12px] font-extrabold italic dark:fill-[#64B5FF]">R</text>
    {/* Load P at C */}
    <line x1="174" y1="36" x2="174" y2="82" stroke={FORCE_RED} strokeWidth="2.5" markerEnd="url(#s02_60-arr-r)" />
    <text x="190" y="64" className="fill-[#DC2626] text-[14px] font-extrabold italic dark:fill-[#F87171]">P</text>
    <text x="102" y="200" textAnchor="end" className="fill-current text-[13px] font-extrabold">A</text>
    <text x="102" y="96" textAnchor="end" className="fill-current text-[13px] font-extrabold">B</text>
    <text x="174" y="24" textAnchor="middle" className="fill-current text-[13px] font-extrabold">C</text>
    <text x="102" y="152" textAnchor="end" className="fill-current text-[12px] font-bold italic">EI</text>
    <text x="128" y="42" className="fill-current text-[12px] font-bold italic">EI</text>
  </svg>
);

export function renderSolids1402Diagram(
  diagramId: string | undefined,
  fa: boolean,
): React.ReactNode | null {
  switch (diagramId) {
    case '1402_q43_bond':
      return <SolidsQ43BondBar fa={fa} />;
    case '1402_q44_channels':
      return <SolidsQ44Channels fa={fa} />;
    case '1402_q45_ring':
      return <SolidsQ45CircularRing fa={fa} />;
    case '1402_q46_truss':
      return <SolidsQ46TwoBarTruss fa={fa} />;
    case '1402_q47_lbar':
      return <SolidsQ47RigidLBar fa={fa} />;
    case '1402_q48_tritruss':
      return <SolidsQ48TriTruss fa={fa} />;
    case '1402_q50_radial':
      return <SolidsQ50RadialStressBar fa={fa} />;
    case '1402_q51_grid':
      return <SolidsQ51GridTruss fa={fa} />;
    case '1402_q52_lframe':
      return <SolidsQ52LFrame fa={fa} />;
    case '1402_q53_portal':
      return <SolidsQ53PortalFrame fa={fa} />;
    case '1402_q54_thermal':
      return <SolidsQ54ThermalBeam fa={fa} />;
    case '1402_q55_warren':
      return <SolidsQ55WarrenTruss fa={fa} />;
    case '1402_q56_shear':
      return <SolidsQ56ShearDeflection fa={fa} />;
    case '1402_q57_springframe':
      return <SolidsQ57SpringFrame fa={fa} />;
    case '1402_q58_gable':
      return <SolidsQ58GableTieFrame fa={fa} />;
    case '1402_q59_compound':
      return <SolidsQ59CompoundBeam fa={fa} />;
    case '1402_q60_arc':
      return <SolidsQ60QuarterArc fa={fa} />;
    default:
      return null;
  }
}

/** Inline mini-diagrams for Q54 options (deflection curve + bending moment diagram pair). */
export function getSolids1402OptionDiagram(
  qId: string,
  choice: ArshadChoice,
): React.ReactNode | null {
  if (qId !== 'q_1402_54') return null;
  return (
    <svg viewBox="0 0 132 34" className="h-8 w-[124px] shrink-0 text-[#102B42] dark:text-[#E6EDF3]" direction="ltr">
      {/* Left: Deflected shape */}
      {choice === 1 || choice === 2 ? (
        <line x1="6" y1="18" x2="54" y2="18" stroke="currentColor" strokeWidth="2.2" />
      ) : choice === 3 ? (
        <path d="M 6 18 Q 18 27 30 18 Q 42 9 54 18" fill="none" stroke="currentColor" strokeWidth="2.2" />
      ) : (
        <path d="M 6 18 Q 18 9 30 18 Q 42 27 54 18" fill="none" stroke="currentColor" strokeWidth="2.2" />
      )}
      {/* Right: Bending moment diagram */}
      <line x1="68" y1="18" x2="124" y2="18" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" />
      <line x1="68" y1="5" x2="68" y2="31" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" />
      {choice === 1 && <rect x="68" y="8" width="52" height="10" fill={FORCE_BLUE} fillOpacity="0.28" stroke={FORCE_BLUE} strokeWidth="1.5" />}
      {choice === 2 && <rect x="68" y="18" width="52" height="10" fill={FORCE_RED} fillOpacity="0.28" stroke={FORCE_RED} strokeWidth="1.5" />}
      {choice === 3 && <polygon points="68,26 94,8 120,26 120,18 68,18" fill={FORCE_BLUE} fillOpacity="0.22" stroke={FORCE_BLUE} strokeWidth="1.4" />}
      {choice === 4 && <polygon points="68,10 94,28 120,10 120,18 68,18" fill={FORCE_RED} fillOpacity="0.22" stroke={FORCE_RED} strokeWidth="1.4" />}
    </svg>
  );
}
