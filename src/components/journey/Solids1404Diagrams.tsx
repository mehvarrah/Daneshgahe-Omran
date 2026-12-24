import React from 'react';

interface DiagramProps {
  fa: boolean;
}

const DIM_STROKE = 'currentColor';
const FORCE_BLUE = '#0066D6';
const FORCE_RED = '#DC2626';
const ACCENT_AMBER = '#D97706';

/** Shared hatch/marker defs prefixed per SVG id so simultaneous cards never collide. */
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
    <marker id={`${p}-arr-c`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5.5" markerHeight="5.5" orient="auto">
      <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" />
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
  rotate?: number;
}> = ({ p, x1, y1, x2, y2, label, lx, ly, rotate }) => {
  const mx = lx ?? (x1 + x2) / 2;
  const my = ly ?? (y1 + y2) / 2;
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={DIM_STROKE}
        strokeOpacity="0.65"
        strokeWidth="1.2"
        markerStart={`url(#${p}-arr-d)`}
        markerEnd={`url(#${p}-arr-d)`}
      />
      <text
        x={mx}
        y={my}
        textAnchor="middle"
        dominantBaseline="middle"
        transform={rotate ? `rotate(${rotate} ${mx} ${my})` : undefined}
        className="fill-current text-[12px] font-bold"
      >
        {label}
      </text>
    </g>
  );
};

const PinSupport: React.FC<{ p: string; cx: number; cy: number }> = ({ p, cx, cy }) => (
  <g>
    <polygon points={`${cx},${cy} ${cx - 10},${cy + 15} ${cx + 10},${cy + 15}`} fill="none" stroke="currentColor" strokeWidth="1.7" />
    <circle cx={cx} cy={cy} r="3" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.6" />
    <line x1={cx - 15} y1={cy + 15} x2={cx + 15} y2={cy + 15} stroke="currentColor" strokeWidth="1.5" />
    <rect x={cx - 15} y={cy + 15} width="30" height="6" fill={`url(#${p}-gnd)`} />
  </g>
);

const RollerSupport: React.FC<{ p: string; cx: number; cy: number }> = ({ p, cx, cy }) => (
  <g>
    <polygon points={`${cx},${cy} ${cx - 9},${cy + 11} ${cx + 9},${cy + 11}`} fill="none" stroke="currentColor" strokeWidth="1.7" />
    <circle cx={cx} cy={cy} r="3" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.6" />
    <circle cx={cx - 6} cy={cy + 14} r="2.7" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <circle cx={cx} cy={cy + 14} r="2.7" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <circle cx={cx + 6} cy={cy + 14} r="2.7" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <line x1={cx - 15} y1={cy + 17} x2={cx + 15} y2={cy + 17} stroke="currentColor" strokeWidth="1.5" />
    <rect x={cx - 15} y={cy + 17} width="30" height="6" fill={`url(#${p}-gnd)`} />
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
    <rect x={side === 'left' ? x - 9 : x} y={y1} width="9" height={y2 - y1} fill={`url(#${p}-gnd)`} />
  </g>
);

/** Q41 (p.9): Lipped channel thin-walled section with shear center O at distance e. */
const SolidsQ41ChannelShear: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 360 250"
    className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'مقطع ناودانی لبه‌دار و مرکز برش O در فاصله e' : 'Lipped channel section with shear center O at distance e'}
    direction="ltr"
  >
    <CommonDefs p="s41" />
    {/* Lipped channel outline (thickness visually amplified cleanly) */}
    <path
      d="M 100 42 L 196 42 L 196 121 L 188 121 L 188 50 L 108 50 L 108 198 L 188 198 L 188 129 L 196 129 L 196 206 L 100 206 Z"
      fill="#94A3B8"
      fillOpacity="0.22"
      stroke="currentColor"
      strokeWidth="1.9"
    />
    {/* Neutral axis dashed line */}
    <line x1="82" y1="125" x2="278" y2="125" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.3" strokeDasharray="6 4" />
    {/* Shear center line */}
    <line x1="258" y1="42" x2="258" y2="232" stroke={ACCENT_AMBER} strokeWidth="1.2" strokeDasharray="4 3" />
    <circle cx="258" cy="125" r="4.8" fill={ACCENT_AMBER} stroke="#FFFFFF" strokeWidth="1.5" />
    <text x="271" y="119" className="fill-[#B45309] text-[14px] font-extrabold italic dark:fill-[#FBBF24]">O</text>

    {/* Extension lines */}
    <line x1="104" y1="206" x2="104" y2="234" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
    <line x1="192" y1="206" x2="192" y2="234" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
    <line x1="196" y1="46" x2="225" y2="46" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
    <line x1="196" y1="202" x2="225" y2="202" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />

    {/* Dimensions */}
    <DimLine p="s41" x1={104} y1={226} x2={192} y2={226} label="a" ly={238} />
    <DimLine p="s41" x1={192} y1={226} x2={258} y2={226} label="e" ly={238} />
    <DimLine p="s41" x1={214} y1={46} x2={214} y2={125} label="a" lx={226} />
    <DimLine p="s41" x1={214} y1={125} x2={214} y2={202} label="a" lx={226} />
    <text x="72" y="125" textAnchor="middle" className="fill-current text-[12px] font-bold italic">t</text>
    <line x1="80" y1="125" x2="100" y2="125" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" />
  </svg>
);

/** Q42 (p.10): Skewed 60° parallelogram element with shear stress τ0 on horizontal edges. */
const SolidsQ42SkewElement: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 340 200"
    className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'المان متوازی‌الاضلاع با زاویه ۶۰ درجه تحت تنش برشی τ0' : 'Skewed 60-degree parallelogram stress element under τ0'}
    direction="ltr"
  >
    <CommonDefs p="s42" />
    {/* Parallelogram: bottom (100,150)->(218,150), angle 60° -> dx=52, dy=90 */}
    <polygon
      points="100,150 218,150 270,60 152,60"
      fill="#94A3B8"
      fillOpacity="0.14"
      stroke="currentColor"
      strokeWidth="2.2"
    />
    {/* 60° angle arc */}
    <path d="M 134 150 A 34 34 0 0 0 117 120.5" fill="none" stroke={ACCENT_AMBER} strokeWidth="1.6" />
    <text x="148" y="133" className="fill-[#B45309] text-[13px] font-extrabold dark:fill-[#FBBF24]">60°</text>

    {/* Shear arrows on all four faces */}
    <line x1="158" y1="48" x2="274" y2="48" stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s42-arr-r)" />
    <line x1="212" y1="163" x2="96" y2="163" stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s42-arr-r)" />
    <line x1="90" y1="142" x2="140" y2="55" stroke={FORCE_RED} strokeWidth="2.1" markerEnd="url(#s42-arr-r)" />
    <line x1="279" y1="68" x2="229" y2="155" stroke={FORCE_RED} strokeWidth="2.1" markerEnd="url(#s42-arr-r)" />

    <text x="288" y="53" className="fill-[#DC2626] text-[14px] font-extrabold italic dark:fill-[#F87171]">τ₀</text>
    <text x="74" y="168" className="fill-[#DC2626] text-[14px] font-extrabold italic dark:fill-[#F87171]">τ₀</text>
  </svg>
);

/** Q43 (p.10): 6a × 4a plate with 2a × 2a square cutout hung from three wires. */
const SolidsQ43HangingPlate: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 275"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'تابلوی ۶a در ۴a با حفره مربعی ۲a آویخته از سه سیم' : '6a by 4a plate with 2a square hole hung from three wires'}
    direction="ltr"
  >
    <CommonDefs p="s43" />
    {/* Ceiling lines */}
    <line x1="78" y1="30" x2="144" y2="30" stroke="currentColor" strokeWidth="2" />
    <rect x="78" y="23" width="66" height="7" fill="url(#s43-gnd)" />
    <line x1="126" y1="74" x2="188" y2="74" stroke="currentColor" strokeWidth="2" />
    <rect x="126" y="67" width="62" height="7" fill="url(#s43-gnd)" />
    <line x1="258" y1="30" x2="316" y2="30" stroke="currentColor" strokeWidth="2" />
    <rect x="258" y="23" width="58" height="7" fill="url(#s43-gnd)" />

    {/* Plate: 6a = 192px (a=32), 4a = 128px. Left x=92, right x=284, top y=118, bot y=246 */}
    <rect x="92" y="118" width="192" height="128" fill="#94A3B8" fillOpacity="0.16" stroke="currentColor" strokeWidth="2" />
    <rect x="92" y="118" width="192" height="128" fill="url(#s43-hatch)" />
    {/* Square cutout 2a × 2a = 64 × 64 at x=196 (3.25a from left) */}
    <rect x="196" y="150" width="64" height="64" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="2" />

    {/* Three hanging wires: at x=124 (a from left), x=156 (2a), x=284 (6a) */}
    <line x1="124" y1="30" x2="124" y2="118" stroke={FORCE_BLUE} strokeWidth="2" />
    <line x1="156" y1="74" x2="156" y2="118" stroke={FORCE_BLUE} strokeWidth="2" />
    <line x1="284" y1="30" x2="284" y2="118" stroke={FORCE_BLUE} strokeWidth="2" />
    <circle cx="124" cy="118" r="2.6" fill={FORCE_BLUE} />
    <circle cx="156" cy="118" r="2.6" fill={FORCE_BLUE} />
    <circle cx="284" cy="118" r="2.6" fill={FORCE_BLUE} />

    {/* Dashed level lines for L, L */}
    <line x1="156" y1="74" x2="338" y2="74" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="4 3" />
    <line x1="284" y1="30" x2="338" y2="30" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="4 3" />
    <line x1="284" y1="118" x2="338" y2="118" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="4 3" />

    {/* Wire length dims */}
    <DimLine p="s43" x1={330} y1={30} x2={330} y2={74} label="L" lx={344} />
    <DimLine p="s43" x1={330} y1={74} x2={330} y2={118} label="L" lx={344} />

    {/* Top horizontal spacing a | a | 4a */}
    <DimLine p="s43" x1={92} y1={100} x2={124} y2={100} label="a" ly={90} />
    <DimLine p="s43" x1={124} y1={100} x2={156} y2={100} label="a" ly={90} />
    <DimLine p="s43" x1={156} y1={100} x2={284} y2={100} label="4a" ly={90} />

    {/* Right height 4a */}
    <line x1="288" y1="246" x2="322" y2="246" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
    <DimLine p="s43" x1={312} y1={118} x2={312} y2={246} label="4a" lx={328} />

    {/* Cutout dims */}
    <text x="228" y="185" textAnchor="middle" className="fill-current text-[11px] font-bold">2a × 2a</text>

    {/* Bottom x dim */}
    <line x1="92" y1="246" x2="92" y2="266" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
    <line x1="196" y1="214" x2="196" y2="266" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3" />
    <DimLine p="s43" x1={92} y1={258} x2={196} y2={258} label="x" ly={270} />
  </svg>
);

/** Q44 (p.10): Pure bending simply supported beam + rectangular cross-section. */
const SolidsQ44PureBending: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 140"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'تیر دوسرمفصل تحت خمش خالص و مقطع مستطیلی' : 'Simply supported beam under pure bending with rectangular section'}
    direction="ltr"
  >
    <CommonDefs p="s44" />
    {/* Beam */}
    <rect x="64" y="42" width="212" height="30" fill="#94A3B8" fillOpacity="0.18" stroke="currentColor" strokeWidth="2" />
    <rect x="64" y="42" width="212" height="30" fill="url(#s44-hatch)" />
    <PinSupport p="s44" cx={72} cy={72} />
    <RollerSupport p="s44" cx={268} cy={72} />
    {/* End moments M */}
    <path d="M 52 80 A 26 26 0 0 1 52 34" fill="none" stroke={FORCE_RED} strokeWidth="2.1" markerEnd="url(#s44-arr-r)" />
    <path d="M 288 34 A 26 26 0 0 1 288 80" fill="none" stroke={FORCE_RED} strokeWidth="2.1" markerEnd="url(#s44-arr-r)" />
    <text x="34" y="61" className="fill-[#DC2626] text-[13px] font-extrabold italic dark:fill-[#F87171]">M</text>
    <text x="302" y="61" className="fill-[#DC2626] text-[13px] font-extrabold italic dark:fill-[#F87171]">M</text>

    {/* Cross-section */}
    <rect x="340" y="34" width="38" height="58" fill="#94A3B8" fillOpacity="0.2" stroke="currentColor" strokeWidth="2" />
    <rect x="340" y="34" width="38" height="58" fill="url(#s44-hatch)" />
    <text x="359" y="114" textAnchor="middle" className="fill-current text-[12px] font-bold">
      {fa ? 'مقطع تیر' : 'Section'}
    </text>
    <text x="359" y="25" textAnchor="middle" className="fill-current text-[11px] font-bold italic">b</text>
    <text x="390" y="66" textAnchor="middle" className="fill-current text-[11px] font-bold italic">h</text>
  </svg>
);

/** Q45 (p.10): 3D isometric crossing beams AC (length a, fixed at A) and BD (length 2a, pinned at B,D). */
const SolidsQ45CrossingBeams: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 250"
    className="mx-auto h-auto w-full max-w-[430px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'دو تیر متقاطع AC و BD تحت بار متمرکز F در نقطه C' : 'Crossing beams AC and BD loaded by F at intersection C'}
    direction="ltr"
  >
    <CommonDefs p="s45" />
    {/* Wall A (fixed vertical face in back-left) */}
    <polygon points="88,42 180,22 180,126 88,146" fill="#94A3B8" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.8" />
    <polygon points="88,42 180,22 180,126 88,146" fill="url(#s45-hatch)" />
    <text x="128" y="24" textAnchor="middle" className="fill-current text-[14px] font-extrabold">A</text>

    {/* Pin B (front-left) and Pin D (back-right) */}
    <polygon points="146,162 134,186 158,186" fill="#94A3B8" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.6" />
    <polygon points="334,94 322,118 346,118" fill="#94A3B8" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.6" />
    <text x="130" y="155" className="fill-current text-[14px] font-extrabold">B</text>
    <text x="336" y="83" className="fill-current text-[14px] font-extrabold">D</text>

    {/* Beam BD (lower beam, runs from B=(146,162) to D=(334,94)) */}
    <polygon points="136,154 324,86 344,93 156,161" fill="#E2E8F0" className="dark:fill-[#1D3B57]" stroke="currentColor" strokeWidth="1.7" />
    <polygon points="156,161 344,93 344,108 156,176" fill="#CBD5E1" className="dark:fill-[#152D44]" stroke="currentColor" strokeWidth="1.7" />

    {/* Cantilever beam AC (upper beam, sits on top of BD at C) */}
    <polygon points="136,78 242,118 228,125 122,85" fill="#F1F5F9" className="dark:fill-[#264D73]" stroke="currentColor" strokeWidth="1.8" />
    <polygon points="122,85 228,125 228,139 122,99" fill="#CBD5E1" className="dark:fill-[#1A3956]" stroke="currentColor" strokeWidth="1.8" />
    <polygon points="228,125 242,118 242,132 228,139" fill="#94A3B8" fillOpacity="0.4" stroke="currentColor" strokeWidth="1.6" />

    {/* Load F at C */}
    <line x1="234" y1="68" x2="234" y2="117" stroke={FORCE_RED} strokeWidth="2.8" markerEnd="url(#s45-arr-r)" />
    <text x="247" y="76" className="fill-[#DC2626] text-[15px] font-extrabold italic dark:fill-[#F87171]">F</text>
    <text x="244" y="160" className="fill-current text-[14px] font-extrabold">C</text>

    {/* Dimension guide lines along floor projection */}
    <line x1="90" y1="148" x2="206" y2="196" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" strokeDasharray="3 3" />
    <text x="108" y="186" className="fill-current text-[13px] font-bold italic">a</text>
    <text x="220" y="206" className="fill-current text-[13px] font-bold italic">a</text>
    <text x="308" y="156" className="fill-current text-[13px] font-bold italic">a</text>
    <line x1="176" y1="202" x2="364" y2="128" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.2" />
    <line x1="270" y1="165" x2="234" y2="144" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 3" />
  </svg>
);

/** Q46 (p.11): Rectangular plate 20 × 10 × 1 cm under uniaxial tension σx = 90 MPa. */
const SolidsQ46PlateTension: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 190"
    className="mx-auto h-auto w-full max-w-[430px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'ورق مستطیلی تحت کشش σx = 90 MPa' : 'Rectangular plate 20x10x1 cm under tension σx = 90 MPa'}
    direction="ltr"
  >
    <CommonDefs p="s46" />
    {/* Plate */}
    <rect x="135" y="54" width="160" height="80" fill="#94A3B8" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.1" />
    {/* Left & right tension arrows */}
    {[62, 78, 94, 110, 126].map((y) => (
      <g key={y}>
        <line x1="135" y1={y} x2="104" y2={y} stroke={FORCE_BLUE} strokeWidth="1.8" markerEnd="url(#s46-arr-b)" />
        <line x1="295" y1={y} x2="326" y2={y} stroke={FORCE_BLUE} strokeWidth="1.8" markerEnd="url(#s46-arr-b)" />
      </g>
    ))}
    <text x="52" y="98" textAnchor="middle" className="fill-[#0066D6] text-[12.5px] font-extrabold dark:fill-[#64B5FF]">σₓ = 90 MPa</text>
    <text x="378" y="98" textAnchor="middle" className="fill-[#0066D6] text-[12.5px] font-extrabold dark:fill-[#64B5FF]">σₓ = 90 MPa</text>

    {/* Dimensions */}
    <DimLine p="s46" x1={135} y1={36} x2={295} y2={36} label="20 cm" ly={24} />
    <DimLine p="s46" x1={152} y1={54} x2={152} y2={134} label="10 cm" lx={180} />
    <text x="215" y="158" textAnchor="middle" className="fill-current text-[13px] font-bold">t = 1 cm</text>

    {/* x-y axes */}
    <line x1="36" y1="162" x2="72" y2="162" stroke="currentColor" strokeWidth="1.6" markerEnd="url(#s46-arr-c)" />
    <line x1="36" y1="162" x2="36" y2="128" stroke="currentColor" strokeWidth="1.6" markerEnd="url(#s46-arr-c)" />
    <text x="80" y="166" className="fill-current text-[12px] font-bold italic">x</text>
    <text x="32" y="120" className="fill-current text-[12px] font-bold italic">y</text>
  </svg>
);

/** Q47 (p.11): Plane stress element σx = 20 MPa, σy = 40 MPa. */
const SolidsQ47StressElement: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 320 220"
    className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'المان تنش مسطح با تنش‌های ۲۰ و ۴۰ مگاپاسکال' : 'Plane stress element with 20 MPa and 40 MPa tension'}
    direction="ltr"
  >
    <CommonDefs p="s47" />
    <rect x="122" y="72" width="76" height="76" fill="#94A3B8" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.1" />
    {/* Vertical tension 40 MPa */}
    <line x1="160" y1="72" x2="160" y2="34" stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s47-arr-r)" />
    <line x1="160" y1="148" x2="160" y2="186" stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s47-arr-r)" />
    <text x="160" y="21" textAnchor="middle" className="fill-[#DC2626] text-[13px] font-extrabold dark:fill-[#F87171]">40 MPa</text>
    <text x="160" y="205" textAnchor="middle" className="fill-[#DC2626] text-[13px] font-extrabold dark:fill-[#F87171]">40 MPa</text>
    {/* Horizontal tension 20 MPa */}
    <line x1="122" y1="110" x2="84" y2="110" stroke={FORCE_BLUE} strokeWidth="2.2" markerEnd="url(#s47-arr-b)" />
    <line x1="198" y1="110" x2="236" y2="110" stroke={FORCE_BLUE} strokeWidth="2.2" markerEnd="url(#s47-arr-b)" />
    <text x="48" y="114" textAnchor="middle" className="fill-[#0066D6] text-[13px] font-extrabold dark:fill-[#64B5FF]">20 MPa</text>
    <text x="272" y="114" textAnchor="middle" className="fill-[#0066D6] text-[13px] font-extrabold dark:fill-[#64B5FF]">20 MPa</text>
  </svg>
);

/** Q48 (p.11): Stepped circular shaft fixed at A and B with rigid disk in between. */
const SolidsQ48SteppedShaft: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 220"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'دو میله پله‌ای متصل به دیسک صلب تحت پیچش T' : 'Stepped shaft connected by rigid disk fixed at A and B'}
    direction="ltr"
  >
    <CommonDefs p="s48" />
    {/* Wall A (left) */}
    <polygon points="48,70 100,48 100,150 48,172" fill="#94A3B8" fillOpacity="0.24" stroke="currentColor" strokeWidth="1.8" />
    <polygon points="48,70 100,48 100,150 48,172" fill="url(#s48-hatch)" />
    <text x="72" y="42" textAnchor="middle" className="fill-current text-[14px] font-extrabold">A</text>

    {/* Segment 1 (larger radius) */}
    <rect x="74" y="88" width="144" height="44" fill="#E2E8F0" className="dark:fill-[#1D3B57]" stroke="currentColor" strokeWidth="1.9" />
    <ellipse cx="74" cy="110" rx="10" ry="22" fill="#CBD5E1" className="dark:fill-[#152D44]" stroke="currentColor" strokeWidth="1.8" />
    <text x="146" y="79" textAnchor="middle" className="fill-current text-[13px] font-extrabold">1</text>

    {/* Rigid central disk */}
    <rect x="210" y="64" width="18" height="92" rx="4" fill="#94A3B8" fillOpacity="0.45" stroke="currentColor" strokeWidth="2" />
    <ellipse cx="228" cy="110" rx="11" ry="46" fill="#CBD5E1" className="dark:fill-[#264D73]" stroke="currentColor" strokeWidth="1.9" />
    <line x1="219" y1="62" x2="219" y2="34" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.1" />
    <text x="219" y="24" textAnchor="middle" className="fill-current text-[12px] font-bold">
      {fa ? 'دیسک صلب' : 'Rigid disk'}
    </text>

    {/* Segment 2 (smaller radius) */}
    <rect x="228" y="96" width="102" height="28" fill="#E2E8F0" className="dark:fill-[#1D3B57]" stroke="currentColor" strokeWidth="1.9" />
    <text x="278" y="86" textAnchor="middle" className="fill-current text-[13px] font-extrabold">2</text>

    {/* Torque arrow on disk */}
    <path d="M 206 146 A 20 34 0 0 1 206 74" fill="none" stroke={FORCE_RED} strokeWidth="2" markerEnd="url(#s48-arr-r)" />
    <text x="190" y="148" className="fill-[#DC2626] text-[13px] font-extrabold italic dark:fill-[#F87171]">T</text>

    {/* Wall B (right) */}
    <polygon points="328,82 372,62 372,158 328,178" fill="#94A3B8" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
    <polygon points="328,82 372,62 372,158 328,178" fill="url(#s48-hatch)" />
    <text x="350" y="54" textAnchor="middle" className="fill-current text-[14px] font-extrabold">B</text>

    {/* Length dimensions */}
    <DimLine p="s48" x1={74} y1={194} x2={218} y2={194} label="L₁ = 2L" ly={209} />
    <DimLine p="s48" x1={218} y1={194} x2={328} y2={194} label="L₂ = L" ly={209} />
  </svg>
);

/** Q49 (p.11): Two stacked simply supported beams (EI|αEI vs EI|EI) with midpoint moment M0. */
const SolidsQ49TwoBeams: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 225"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'دو تیر دوسرمفصل تحت لنگر M0 در وسط دهانه' : 'Two simply supported beams under midpoint moment M0'}
    direction="ltr"
  >
    <CommonDefs p="s49" />
    {/* Top beam */}
    <rect x="64" y="42" width="292" height="16" fill="#94A3B8" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.9" />
    <line x1="210" y1="42" x2="210" y2="58" stroke="currentColor" strokeWidth="1.5" />
    <PinSupport p="s49" cx={72} cy={58} />
    <RollerSupport p="s49" cx={348} cy={58} />
    <text x="140" y="32" textAnchor="middle" className="fill-current text-[13px] font-extrabold italic">EI</text>
    <text x="280" y="32" textAnchor="middle" className="fill-[#0066D6] text-[13px] font-extrabold italic dark:fill-[#64B5FF]">αEI</text>
    <path d="M 210 26 A 24 24 0 0 1 210 74" fill="none" stroke={FORCE_RED} strokeWidth="2.1" markerEnd="url(#s49-arr-r)" />
    <circle cx="210" cy="50" r="3" fill={FORCE_RED} />
    <text x="210" y="16" textAnchor="middle" className="fill-[#DC2626] text-[13px] font-extrabold italic dark:fill-[#F87171]">M₀</text>
    <DimLine p="s49" x1={72} y1={92} x2={210} y2={92} label="L" ly={104} />
    <DimLine p="s49" x1={210} y1={92} x2={348} y2={92} label="L" ly={104} />

    {/* Bottom beam */}
    <rect x="64" y="146" width="292" height="16" fill="#94A3B8" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.9" />
    <PinSupport p="s49" cx={72} cy={162} />
    <RollerSupport p="s49" cx={348} cy={162} />
    <text x="140" y="136" textAnchor="middle" className="fill-current text-[13px] font-extrabold italic">EI</text>
    <text x="280" y="136" textAnchor="middle" className="fill-current text-[13px] font-extrabold italic">EI</text>
    <path d="M 210 130 A 24 24 0 0 1 210 178" fill="none" stroke={FORCE_RED} strokeWidth="2.1" markerEnd="url(#s49-arr-r)" />
    <circle cx="210" cy="154" r="3" fill={FORCE_RED} />
    <text x="210" y="121" textAnchor="middle" className="fill-[#DC2626] text-[13px] font-extrabold italic dark:fill-[#F87171]">M₀</text>
    <DimLine p="s49" x1={72} y1={196} x2={210} y2={196} label="L" ly={209} />
    <DimLine p="s49" x1={210} y1={196} x2={348} y2={196} label="L" ly={209} />
  </svg>
);

/** Q50 (p.12): Cantilever ABC fixed at A, hanger rod BD fixed at D, load P at C. */
const SolidsQ50HangerCantilever: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 220"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'تیر طره‌ای ABC با میله آویز BD و بار P در انتهای C' : 'Cantilever ABC suspended by vertical rod BD with load P at C'}
    direction="ltr"
  >
    <CommonDefs p="s50" />
    {/* Ceiling D */}
    <line x1="158" y1="36" x2="226" y2="36" stroke="currentColor" strokeWidth="2.2" />
    <rect x="158" y="28" width="68" height="8" fill="url(#s50-gnd)" />
    <text x="208" y="54" className="fill-current text-[13px] font-extrabold">D</text>

    {/* Wall A */}
    <FixedWallV p="s50" x={66} y1={110} y2={176} side="left" />

    {/* Vertical rod BD */}
    <line x1="192" y1="36" x2="192" y2="144" stroke={FORCE_BLUE} strokeWidth="3" />
    <circle cx="192" cy="144" r="4" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.8" />

    {/* Beam ABC */}
    <rect x="66" y="140" width="248" height="10" fill="#94A3B8" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.8" />
    <text x="80" y="132" className="fill-current text-[13px] font-extrabold">A</text>
    <text x="206" y="132" className="fill-current text-[13px] font-extrabold">B</text>
    <text x="304" y="132" className="fill-current text-[13px] font-extrabold">C</text>

    {/* Load P */}
    <line x1="312" y1="145" x2="312" y2="190" stroke={FORCE_RED} strokeWidth="2.4" markerEnd="url(#s50-arr-r)" />
    <text x="326" y="182" className="fill-[#DC2626] text-[14px] font-extrabold italic dark:fill-[#F87171]">P</text>

    {/* Dimensions */}
    <DimLine p="s50" x1={66} y1={198} x2={192} y2={198} label="L" ly={211} />
    <DimLine p="s50" x1={192} y1={198} x2={312} y2={198} label="L" ly={211} />
    <DimLine p="s50" x1={342} y1={36} x2={342} y2={145} label="L" lx={356} />
    <line x1="228" y1="36" x2="350" y2="36" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
    <line x1="316" y1="145" x2="350" y2="145" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
  </svg>
);

/** Q51 (p.12): Compound hinged frame ABCDEFG and its triangular influence line. */
const SolidsQ51InfluenceLine: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 460 250"
    className="mx-auto h-auto w-full max-w-[460px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'سازه ABCDEFG و نمودار خط اثر داده‌شده' : 'Compound frame ABCDEFG and given influence line'}
    direction="ltr"
  >
    <CommonDefs p="s51" />
    {/* Pin A */}
    <PinSupport p="s51" cx={54} cy={46} />
    {/* Pin E */}
    <PinSupport p="s51" cx={406} cy={46} />
    {/* Beam AB */}
    <line x1="54" y1="46" x2="132" y2="46" stroke="currentColor" strokeWidth="2.8" />
    {/* Rigid T-member BCF hatched */}
    <path d="M 132 42 L 226 42 L 226 50 L 184 50 L 184 106 L 174 106 L 174 50 L 132 50 Z" fill="#94A3B8" fillOpacity="0.32" stroke="currentColor" strokeWidth="1.8" />
    <path d="M 132 42 L 226 42 L 226 50 L 184 50 L 184 106 L 174 106 L 174 50 L 132 50 Z" fill="url(#s51-hatch)" />
    <PinSupport p="s51" cx={179} cy={106} />
    {/* Beam CD with central vertical strut down to roller G */}
    <line x1="226" y1="46" x2="326" y2="46" stroke="currentColor" strokeWidth="2.8" />
    <path d="M 270 46 A 6 6 0 0 0 282 46" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <line x1="276" y1="52" x2="276" y2="106" stroke="currentColor" strokeWidth="2.4" />
    <RollerSupport p="s51" cx={276} cy={106} />
    {/* Beam DE */}
    <line x1="326" y1="46" x2="406" y2="46" stroke="currentColor" strokeWidth="2.8" />

    {/* Internal hinges B, C, D */}
    {[132, 226, 326].map((x) => (
      <circle key={x} cx={x} cy="46" r="4" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.9" />
    ))}

    {/* Joint labels */}
    <text x="54" y="30" textAnchor="middle" className="fill-current text-[13px] font-extrabold">A</text>
    <text x="132" y="30" textAnchor="middle" className="fill-current text-[13px] font-extrabold">B</text>
    <text x="226" y="30" textAnchor="middle" className="fill-current text-[13px] font-extrabold">C</text>
    <text x="326" y="30" textAnchor="middle" className="fill-current text-[13px] font-extrabold">D</text>
    <text x="406" y="30" textAnchor="middle" className="fill-current text-[13px] font-extrabold">E</text>
    <text x="197" y="102" className="fill-current text-[13px] font-extrabold">F</text>
    <text x="294" y="102" className="fill-current text-[13px] font-extrabold">G</text>

    {/* Vertical guide lines */}
    {[54, 132, 226, 326, 406].map((x) => (
      <line key={x} x1={x} y1="138" x2={x} y2="232" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="3 3" />
    ))}

    {/* Influence line baseline & zigzag polygon */}
    <line x1="54" y1="184" x2="406" y2="184" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.4" />
    <polygon
      points="54,184 132,226 179,184 226,144 326,226 406,184"
      fill={FORCE_BLUE}
      fillOpacity="0.1"
      stroke="none"
    />
    <polyline
      points="54,184 132,226 226,144 326,226 406,184"
      fill="none"
      stroke={FORCE_BLUE}
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <text x="226" y="136" textAnchor="middle" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">+</text>
    <text x="132" y="241" textAnchor="middle" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">−</text>
    <text x="326" y="241" textAnchor="middle" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">−</text>
  </svg>
);

/** Q52 (p.12): Symmetric cross frame with central rigid cross (صلب) and load P. */
const SolidsQ52RigidCrossFrame: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 310"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'سازه متقاطع متقارن با صلیب صلب مرکزی تحت بار P' : 'Symmetric cross frame with rigid central cross under load P'}
    direction="ltr"
  >
    <CommonDefs p="s52" />
    {/* Center (180, 148), arm rigid = 44 (L/2), flexible = 88 (L) */}
    {/* Fixed walls at 4 ends */}
    <line x1="154" y1="16" x2="206" y2="16" stroke="currentColor" strokeWidth="2.2" />
    <rect x="154" y="9" width="52" height="7" fill="url(#s52-gnd)" />
    <line x1="154" y1="280" x2="206" y2="280" stroke="currentColor" strokeWidth="2.2" />
    <rect x="154" y="280" width="52" height="7" fill="url(#s52-gnd)" />
    <FixedWallV p="s52" x={48} y1={122} y2={174} side="left" />
    <FixedWallV p="s52" x={312} y1={122} y2={174} side="right" />

    {/* Four flexible members (length L = 88) */}
    <line x1="180" y1="16" x2="180" y2="104" stroke="currentColor" strokeWidth="2.5" />
    <line x1="180" y1="192" x2="180" y2="280" stroke="currentColor" strokeWidth="2.5" />
    <line x1="48" y1="148" x2="136" y2="148" stroke="currentColor" strokeWidth="2.5" />
    <line x1="224" y1="148" x2="312" y2="148" stroke="currentColor" strokeWidth="2.5" />

    {/* Rigid central cross (صلب), arms L/2 = 44 */}
    <path
      d="M 174 104 L 186 104 L 186 142 L 224 142 L 224 154 L 186 154 L 186 192 L 174 192 L 174 154 L 136 154 L 136 142 L 174 142 Z"
      fill="#94A3B8"
      fillOpacity="0.32"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path
      d="M 174 104 L 186 104 L 186 142 L 224 142 L 224 154 L 186 154 L 186 192 L 174 192 L 174 154 L 136 154 L 136 142 L 174 142 Z"
      fill="url(#s52-hatch)"
    />
    <text x="148" y="182" textAnchor="end" className="fill-current text-[12px] font-bold">
      {fa ? 'صلب' : 'Rigid'}
    </text>

    {/* Load P at left tip of rigid cross */}
    <line x1="136" y1="90" x2="136" y2="139" stroke={FORCE_RED} strokeWidth="2.5" markerEnd="url(#s52-arr-r)" />
    <text x="122" y="102" className="fill-[#DC2626] text-[14px] font-extrabold italic dark:fill-[#F87171]">P</text>

    {/* Right vertical dimensions L, L/2, L/2, L */}
    <DimLine p="s52" x1={354} y1={16} x2={354} y2={104} label="L" lx={370} />
    <DimLine p="s52" x1={354} y1={104} x2={354} y2={148} label="L/2" lx={374} />
    <DimLine p="s52" x1={354} y1={148} x2={354} y2={192} label="L/2" lx={374} />
    <DimLine p="s52" x1={354} y1={192} x2={354} y2={280} label="L" lx={370} />

    {/* Bottom horizontal dimensions L, L/2, L/2, L */}
    <DimLine p="s52" x1={48} y1={296} x2={136} y2={296} label="L" ly={286} />
    <DimLine p="s52" x1={136} y1={296} x2={180} y2={296} label="L/2" ly={286} />
    <DimLine p="s52" x1={180} y1={296} x2={224} y2={296} label="L/2" ly={286} />
    <DimLine p="s52" x1={224} y1={296} x2={312} y2={296} label="L" ly={286} />
  </svg>
);

/** Q53 (p.13): Fixed-fixed beam ABC with central hinge + rotational spring Kθ under uniform load q. */
const SolidsQ53RotationalSpring: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 205"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'تیر دو سر گیردار با مفصل و فنر دورانی Kθ در وسط تحت بار گسترده q' : 'Fixed-fixed beam with central hinge and rotational spring Kθ under uniform load q'}
    direction="ltr"
  >
    <CommonDefs p="s53" />
    {/* Uniform load q */}
    <line x1="68" y1="36" x2="352" y2="36" stroke={FORCE_BLUE} strokeWidth="2" />
    {[76, 102, 128, 154, 180, 210, 240, 266, 292, 318, 344].map((x) => (
      <line key={x} x1={x} y1="36" x2={x} y2="92" stroke={FORCE_BLUE} strokeWidth="1.5" markerEnd="url(#s53-arr-b)" />
    ))}
    <text x="210" y="25" textAnchor="middle" className="fill-[#0066D6] text-[14px] font-extrabold italic dark:fill-[#64B5FF]">q</text>

    {/* Fixed walls */}
    <FixedWallV p="s53" x={68} y1={58} y2={156} side="left" />
    <FixedWallV p="s53" x={352} y1={58} y2={156} side="right" />

    {/* Beam AB & BC */}
    <rect x="68" y="96" width="284" height="10" fill="#94A3B8" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.8" />
    {/* Rotational spiral spring at B */}
    <path
      d="M 210 101 m -4 0 a 4 4 0 1 0 8 0 a 7 7 0 1 0 -14 0 a 11 11 0 1 0 22 0 a 15 15 0 1 0 -30 0"
      fill="none"
      stroke={FORCE_RED}
      strokeWidth="1.8"
    />
    <circle cx="210" cy="101" r="3.2" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.7" />
    <text x="210" y="136" textAnchor="middle" className="fill-[#DC2626] text-[13px] font-extrabold italic dark:fill-[#F87171]">Kθ</text>

    <text x="82" y="88" className="fill-current text-[13px] font-extrabold">A</text>
    <text x="210" y="81" textAnchor="middle" className="fill-current text-[13px] font-extrabold">B</text>
    <text x="336" y="88" className="fill-current text-[13px] font-extrabold">C</text>
    <text x="138" y="88" textAnchor="middle" className="fill-current text-[12px] font-bold italic">EI</text>
    <text x="282" y="88" textAnchor="middle" className="fill-current text-[12px] font-bold italic">EI</text>

    <DimLine p="s53" x1={68} y1={176} x2={210} y2={176} label="L" ly={190} />
    <DimLine p="s53" x1={210} y1={176} x2={352} y2={176} label="L" ly={190} />
  </svg>
);

/** Q54 (p.13): Beam ABC with vertical shear-release rollers at B on spring k = 4EI/L³ and moment M at A. */
const SolidsQ54ShearReleaseSpring: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 205"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'تیر ABC با مفصل برشی در B روی فنر قائم k = 4EI/L³ و لنگر M در A' : 'Beam ABC with vertical shear release at B over spring k = 4EI/L³ and moment M at A'}
    direction="ltr"
  >
    <CommonDefs p="s54" />
    {/* Pin supports A and C */}
    <PinSupport p="s54" cx={68} cy={78} />
    <PinSupport p="s54" cx={352} cy={78} />

    {/* Beam segments AB and BC */}
    <line x1="68" y1="78" x2="202" y2="78" stroke="currentColor" strokeWidth="3" />
    <line x1="218" y1="78" x2="352" y2="78" stroke="currentColor" strokeWidth="3" />

    {/* Vertical shear release double-roller box at B */}
    <rect x="202" y="54" width="16" height="48" fill="none" stroke="currentColor" strokeWidth="1.7" />
    <circle cx="210" cy="66" r="4.5" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.7" />
    <circle cx="210" cy="90" r="4.5" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.7" />

    {/* Vertical spring below B */}
    <polyline
      points="210,102 210,112 200,117 220,124 200,131 220,138 200,145 210,149 210,156"
      fill="none"
      stroke={FORCE_BLUE}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <line x1="192" y1="156" x2="228" y2="156" stroke="currentColor" strokeWidth="1.7" />
    <rect x="192" y="156" width="36" height="7" fill="url(#s54-gnd)" />
    <text x="234" y="135" className="fill-[#0066D6] text-[12.5px] font-extrabold italic dark:fill-[#64B5FF]">k = 4EI / L³</text>

    {/* Moment M at A */}
    <path d="M 46 68 A 24 24 0 0 1 88 60" fill="none" stroke={FORCE_RED} strokeWidth="2.1" markerEnd="url(#s54-arr-r)" />
    <text x="64" y="42" textAnchor="middle" className="fill-[#DC2626] text-[14px] font-extrabold italic dark:fill-[#F87171]">M</text>

    <text x="135" y="66" textAnchor="middle" className="fill-current text-[12.5px] font-bold italic">EI</text>
    <text x="285" y="66" textAnchor="middle" className="fill-current text-[12.5px] font-bold italic">EI</text>
    <text x="68" y="114" textAnchor="middle" className="fill-current text-[13px] font-extrabold">A</text>
    <text x="190" y="106" textAnchor="middle" className="fill-current text-[13px] font-extrabold">B</text>
    <text x="352" y="114" textAnchor="middle" className="fill-current text-[13px] font-extrabold">C</text>

    <DimLine p="s54" x1={68} y1={180} x2={210} y2={180} label="L" ly={193} />
    <DimLine p="s54" x1={210} y1={180} x2={352} y2={180} label="L" ly={193} />
  </svg>
);

/** Q55 (p.13): Non-prismatic continuous beam ABC (EI and 4/3 EI), fixed at A, rollers at B, C. */
const SolidsQ55NonPrismaticBeam: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 165"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'تیر پیوسته ABC با سختی EI در AB و ۴/۳ EI در BC' : 'Continuous beam ABC with EI on AB and 4/3 EI on BC'}
    direction="ltr"
  >
    <CommonDefs p="s55" />
    <FixedWallV p="s55" x={66} y1={42} y2={114} side="left" />
    {/* Span AB (thinner) */}
    <rect x="66" y="74" width="144" height="8" fill="#94A3B8" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
    {/* Span BC (thicker) */}
    <rect x="210" y="64" width="144" height="22" fill="#94A3B8" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.9" />
    <RollerSupport p="s55" cx={210} cy={86} />
    <RollerSupport p="s55" cx={350} cy={86} />

    <text x="50" y="78" textAnchor="end" className="fill-current text-[13px] font-extrabold">A</text>
    <text x="200" y="54" textAnchor="middle" className="fill-current text-[13px] font-extrabold">B</text>
    <text x="350" y="54" textAnchor="middle" className="fill-current text-[13px] font-extrabold">C</text>
    <text x="138" y="62" textAnchor="middle" className="fill-current text-[13px] font-extrabold italic">E, I</text>
    <text x="282" y="52" textAnchor="middle" className="fill-[#0066D6] text-[13px] font-extrabold italic dark:fill-[#64B5FF]">E, (4/3) I</text>

    <DimLine p="s55" x1={66} y1={138} x2={210} y2={138} label="L" ly={152} />
    <DimLine p="s55" x1={210} y1={138} x2={350} y2={138} label="L" ly={152} />
  </svg>
);

export function renderSolids1404Diagram(
  diagramId: string | undefined,
  fa: boolean,
): React.ReactNode | null {
  switch (diagramId) {
    case '1404_q41_channel':
      return <SolidsQ41ChannelShear fa={fa} />;
    case '1404_q42_skew':
      return <SolidsQ42SkewElement fa={fa} />;
    case '1404_q43_plate':
      return <SolidsQ43HangingPlate fa={fa} />;
    case '1404_q44_bending':
      return <SolidsQ44PureBending fa={fa} />;
    case '1404_q45_crossbeams':
      return <SolidsQ45CrossingBeams fa={fa} />;
    case '1404_q46_tension':
      return <SolidsQ46PlateTension fa={fa} />;
    case '1404_q47_element':
      return <SolidsQ47StressElement fa={fa} />;
    case '1404_q48_shaft':
      return <SolidsQ48SteppedShaft fa={fa} />;
    case '1404_q49_twobeams':
      return <SolidsQ49TwoBeams fa={fa} />;
    case '1404_q50_hanger':
      return <SolidsQ50HangerCantilever fa={fa} />;
    case '1404_q51_influence':
      return <SolidsQ51InfluenceLine fa={fa} />;
    case '1404_q52_crossframe':
      return <SolidsQ52RigidCrossFrame fa={fa} />;
    case '1404_q53_spring':
      return <SolidsQ53RotationalSpring fa={fa} />;
    case '1404_q54_shearrelease':
      return <SolidsQ54ShearReleaseSpring fa={fa} />;
    case '1404_q55_nonprismatic':
      return <SolidsQ55NonPrismaticBeam fa={fa} />;
    default:
      return null;
  }
}
