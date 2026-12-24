import React from 'react';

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
    <pattern id={`${p}-sand`} width="14" height="14" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="4" r="0.9" fill="#8C6D46" fillOpacity="0.4" />
      <circle cx="10" cy="10" r="0.8" fill="#8C6D46" fillOpacity="0.32" />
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

// ===================== GEOTECHNICS (Q56, Q66, Q69) =====================

/** Q56 (p.14): Vertical excavation cut (4 m deep) with triangular sliding wedge (3 m top width). */
const GeoQ56Wedge: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 220"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'گوه لغزش ۳ در ۴ متر در خاک رس اشباع' : '3 m by 4 m sliding soil wedge in saturated clay'}
    direction="ltr"
  >
    <CommonDefs p="g56" />
    {/* Retained soil & wedge */}
    <polygon points="116,54 206,54 116,174" fill="#D97706" fillOpacity="0.16" stroke="none" />
    <polygon points="116,174 206,54 328,54 328,174" fill="#94A3B8" fillOpacity="0.12" stroke="none" />
    {/* Ground outline */}
    <polyline points="42,174 116,174 116,54 328,54" fill="none" stroke="currentColor" strokeWidth="2.3" />
    <line x1="116" y1="174" x2="294" y2="174" stroke="currentColor" strokeWidth="2" />
    {/* Slip plane */}
    <line x1="116" y1="174" x2="206" y2="54" stroke={FORCE_RED} strokeWidth="2.5" />

    {/* Dimensions */}
    <DimLine p="g56" x1={116} y1={36} x2={206} y2={36} label="3 m" ly={24} />
    <DimLine p="g56" x1={94} y1={54} x2={94} y2={174} label="4 m" lx={74} />

    {/* Soil properties card */}
    <rect x="218" y="72" width="142" height="84" rx="8" fill="#FFFFFF" fillOpacity="0.82" className="dark:fill-[#0E2438]" stroke="currentColor" strokeOpacity="0.2" />
    <text x="230" y="96" className="fill-current text-[12.5px] font-bold">γ = 20 kN/m³</text>
    <text x="230" y="118" className="fill-current text-[12px] font-bold">φ = 30°   φᵤ = 0°</text>
    <text x="230" y="140" className="fill-current text-[12px] font-bold">c = 10   cᵤ = 20 kPa</text>
  </svg>
);

/** Q66 (p.15): Capillary rise zone in sand, water table at 4 m depth. */
const GeoQ66Capillary: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 190"
    className="mx-auto h-auto w-full max-w-[430px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'لایه ماسه با سطح آب در عمق ۴ متر و ناحیه موئینگی ۲ متر' : 'Sand stratum with water table at 4 m depth'}
    direction="ltr"
  >
    <CommonDefs p="g66" />
    {/* Sand layers */}
    <rect x="112" y="34" width="224" height="62" fill="#D9C3A3" fillOpacity="0.18" />
    <rect x="112" y="34" width="224" height="62" fill="url(#g66-sand)" />
    <rect x="112" y="96" width="224" height="66" fill="#0066D6" fillOpacity="0.1" />
    <rect x="112" y="96" width="224" height="66" fill="url(#g66-sand)" />

    {/* Top surface & hatching strips */}
    <line x1="112" y1="34" x2="336" y2="34" stroke="currentColor" strokeWidth="2.1" />
    <rect x="112" y="34" width="44" height="8" fill="url(#g66-gnd)" />
    <rect x="292" y="34" width="44" height="8" fill="url(#g66-gnd)" />

    {/* Water table line + symbol */}
    <line x1="112" y1="96" x2="336" y2="96" stroke={FORCE_BLUE} strokeWidth="2" />
    <polygon points="224,96 216,83 232,83" fill="#0066D6" fillOpacity="0.18" stroke={FORCE_BLUE} strokeWidth="1.6" />
    <line x1="212" y1="102" x2="236" y2="102" stroke={FORCE_BLUE} strokeWidth="1.4" />
    <line x1="218" y1="107" x2="230" y2="107" stroke={FORCE_BLUE} strokeWidth="1.2" />

    {/* Side frame lines */}
    <line x1="112" y1="34" x2="112" y2="162" stroke="currentColor" strokeWidth="1.6" />
    <line x1="336" y1="34" x2="336" y2="162" stroke="currentColor" strokeWidth="1.6" />

    {/* Depth dimension 4 m */}
    <DimLine p="g66" x1={168} y1={34} x2={168} y2={96} label="4 m" lx={150} />
    <text x="64" y="68" textAnchor="middle" className="fill-current text-[12px] font-bold">γ = 17 kN/m³</text>
    <text x="58" y="122" textAnchor="middle" className="fill-[#0066D6] text-[12px] font-bold dark:fill-[#64B5FF]">γsat = 20 kN/m³</text>
    <text x="58" y="144" textAnchor="middle" className="fill-[#0066D6] text-[12px] font-bold dark:fill-[#64B5FF]">γw = 10 kN/m³</text>
    <text x="296" y="72" textAnchor="middle" className="fill-current text-[12.5px] font-bold">
      {fa ? 'ماسه' : 'Sand'}
    </text>
  </svg>
);

/** Q69 (p.16): Strip footings A, B, C spaced 5B apart near slope crest and rising ground. */
const GeoQ69SlopeFootings: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 165"
    className="mx-auto h-auto w-full max-w-[430px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'سه پی نواری A، B و C نزدیک لبه شیروانی' : 'Three strip footings A, B, and C near a slope'}
    direction="ltr"
  >
    <CommonDefs p="g69" />
    {/* Soil terrain profile */}
    <polygon
      points="40,128 96,128 156,74 316,74 356,36 402,36 402,148 40,148"
      fill="#D9C3A3"
      fillOpacity="0.18"
      stroke="none"
    />
    <polyline points="40,128 96,128 156,74 316,74 356,36 402,36" fill="none" stroke="currentColor" strokeWidth="2.3" />
    <rect x="44" y="128" width="40" height="7" fill="url(#g69-gnd)" />
    <rect x="358" y="36" width="40" height="7" fill="url(#g69-gnd)" />

    {/* Footings A, B, C */}
    {[
      { label: 'A', x: 158 },
      { label: 'B', x: 222 },
      { label: 'C', x: 284 },
    ].map(({ label, x }) => (
      <g key={label}>
        <rect x={x} y="62" width="28" height="12" fill="#0066D6" fillOpacity="0.22" stroke={FORCE_BLUE} strokeWidth="1.9" />
        <text x={x + 14} y="49" textAnchor="middle" className="fill-[#0066D6] text-[14px] font-extrabold dark:fill-[#64B5FF]">
          {label}
        </text>
      </g>
    ))}
    <DimLine p="g69" x1={172} y1={96} x2={236} y2={96} label="5B" ly={108} />
    <DimLine p="g69" x1={236} y1={96} x2={298} y2={96} label="5B" ly={108} />
  </svg>
);

// ===================== FLUIDS & HYDRAULICS (Q71–Q74, Q79, Q82) =====================

/** Q71 (p.16): Tank of height H with orifice at height h shooting horizontal jet to distance d. */
const FluidQ71OrificeJet: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 205"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'بشکه با ارتفاع آب H و روزنه در ارتفاع h با برد افقی d' : 'Tank with water depth H and orifice at height h producing jet range d'}
    direction="ltr"
  >
    <CommonDefs p="f71" />
    {/* Water volume */}
    <rect x="78" y="42" width="96" height="114" fill="#0066D6" fillOpacity="0.16" />
    {/* Tank walls */}
    <polyline points="78,24 78,156 174,156 174,122" fill="none" stroke="currentColor" strokeWidth="3.2" />
    <line x1="174" y1="112" x2="174" y2="24" stroke="currentColor" strokeWidth="3.2" />
    <line x1="56" y1="156" x2="358" y2="156" stroke="currentColor" strokeWidth="2.2" />
    {/* Water surface */}
    <line x1="78" y1="42" x2="174" y2="42" stroke={FORCE_BLUE} strokeWidth="2" />
    {/* Parabolic jet */}
    <path d="M 174 117 Q 252 117 316 156" fill="none" stroke={FORCE_BLUE} strokeWidth="3" strokeDasharray="6 3" />
    <circle cx="316" cy="156" r="3.5" fill={FORCE_BLUE} />

    {/* Dimensions */}
    <DimLine p="f71" x1={106} y1={42} x2={106} y2={156} label="H" lx={92} />
    <DimLine p="f71" x1={196} y1={117} x2={196} y2={156} label="h = ?" lx={224} />
    <DimLine p="f71" x1={174} y1={176} x2={316} y2={176} label="d" ly={190} />
  </svg>
);

/** Q72 (p.17 — booklet figure swapped with Q73): Horizontal 90° reducing elbow from section 1 (+y) to section 2 (+x). */
const FluidQ72Elbow: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 215"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'زانویی افقی ۹۰ درجه از مقطع ۱ به مقطع ۲' : 'Horizontal 90-degree reducing elbow from section 1 to section 2'}
    direction="ltr"
  >
    <CommonDefs p="f72" />
    {/* Curved elbow body */}
    <path
      d="M 74 134 C 74 74 156 44 252 44 L 252 72 C 194 72 174 96 174 134 Z"
      fill="#0066D6"
      fillOpacity="0.14"
      stroke="currentColor"
      strokeWidth="2.1"
    />
    {/* Inlet ellipse 1 */}
    <ellipse cx="124" cy="134" rx="50" ry="12" fill="#E2E8F0" className="dark:fill-[#1D3B57]" stroke="currentColor" strokeWidth="1.9" />
    {/* Outlet ellipse 2 */}
    <ellipse cx="252" cy="58" rx="6" ry="14" fill="#E2E8F0" className="dark:fill-[#1D3B57]" stroke="currentColor" strokeWidth="1.9" />

    {/* Flow arrows */}
    <line x1="124" y1="184" x2="124" y2="149" stroke={FORCE_BLUE} strokeWidth="2.4" markerEnd="url(#f72-arr-b)" />
    <line x1="262" y1="58" x2="316" y2="58" stroke={FORCE_BLUE} strokeWidth="2.4" markerEnd="url(#f72-arr-b)" />

    {/* Section badges 1 and 2 */}
    <circle cx="88" cy="176" r="14" fill="#FFFFFF" className="dark:fill-[#0E2438]" stroke="currentColor" strokeWidth="1.6" />
    <text x="88" y="181" textAnchor="middle" className="fill-current text-[13px] font-extrabold">1</text>
    <circle cx="286" cy="96" r="14" fill="#FFFFFF" className="dark:fill-[#0E2438]" stroke="currentColor" strokeWidth="1.6" />
    <text x="286" y="101" textAnchor="middle" className="fill-current text-[13px] font-extrabold">2</text>

    {/* x-y axes */}
    <line x1="210" y1="168" x2="262" y2="168" stroke="currentColor" strokeWidth="1.6" markerEnd="url(#f72-arr-c)" />
    <line x1="210" y1="168" x2="210" y2="120" stroke="currentColor" strokeWidth="1.6" markerEnd="url(#f72-arr-c)" />
    <text x="271" y="172" className="fill-current text-[13px] font-bold italic">x</text>
    <text x="202" y="114" className="fill-current text-[13px] font-bold italic">y</text>
  </svg>
);

/** Q73 (p.17 — booklet figure swapped with Q72): Shear stress τ vs velocity gradient ∂u/∂y with OA (vertical) and OB (horizontal). */
const FluidQ73Rheology: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 340 205"
    className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'نمودار تنش برشی برحسب نرخ برش با خطوط OA و OB' : 'Shear stress vs shear rate diagram showing lines OA and OB'}
    direction="ltr"
  >
    <CommonDefs p="f73" />
    {/* Axes */}
    <line x1="78" y1="158" x2="280" y2="158" stroke="currentColor" strokeWidth="1.8" markerEnd="url(#f73-arr-c)" />
    <line x1="78" y1="158" x2="78" y2="26" stroke="currentColor" strokeWidth="1.8" markerEnd="url(#f73-arr-c)" />
    {/* Highlighted lines OA and OB */}
    <line x1="78" y1="158" x2="78" y2="52" stroke={FORCE_RED} strokeWidth="3.8" />
    <line x1="78" y1="158" x2="246" y2="158" stroke={FORCE_BLUE} strokeWidth="3.8" />
    <circle cx="78" cy="158" r="3.5" fill="currentColor" />

    <text x="64" y="171" className="fill-current text-[13px] font-bold">O</text>
    <text x="92" y="64" className="fill-[#DC2626] text-[14px] font-extrabold dark:fill-[#F87171]">A</text>
    <text x="234" y="146" className="fill-[#0066D6] text-[14px] font-extrabold dark:fill-[#64B5FF]">B</text>
    <text x="60" y="34" textAnchor="end" className="fill-current text-[15px] font-extrabold italic">τ</text>
    <text x="288" y="163" className="fill-current text-[13px] font-bold italic">∂u / ∂y</text>
  </svg>
);

/** Q74 (p.17): Stepped tank with fluids γ, 3γ, 2γ, trapped gas, and levels h, h, h, h. */
const FluidQ74SteppedTank: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 230"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'مخزن چندسیاله با سیالات γ، ۳γ، ۲γ و گاز محبوس' : 'Multi-fluid stepped tank with fluids γ, 3γ, 2γ and trapped gas'}
    direction="ltr"
  >
    <CommonDefs p="f74" />
    {/* Tank coordinates: top y=26, band height h=42 -> lines at 26, 68, 110, 152, 194 */}
    {/* Fluid γ (top-left open chamber, 2h) */}
    <rect x="112" y="26" width="70" height="84" fill="#38BDF8" fillOpacity="0.18" />
    {/* Fluid 3γ (bottom-left + riser up to y=68) */}
    <path d="M 112 110 L 182 110 L 182 68 L 204 68 L 236 194 L 112 194 Z" fill="#0284C7" fillOpacity="0.24" />
    {/* Gas chamber (closed right) */}
    <path d="M 182 26 L 278 26 L 278 152 L 226 152 L 204 68 L 182 68 Z" fill="#F59E0B" fillOpacity="0.1" />
    {/* Fluid 2γ (bottom-right h) */}
    <polygon points="226,152 278,152 278,194 236,194" fill="#0EA5E9" fillOpacity="0.3" />

    {/* Walls */}
    <polyline points="112,26 112,194 278,194 278,26 182,26 182,110 112,110" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <line x1="182" y1="68" x2="204" y2="68" stroke={FORCE_BLUE} strokeWidth="1.8" />
    <line x1="204" y1="68" x2="236" y2="194" stroke="currentColor" strokeWidth="2.4" />
    <line x1="226" y1="152" x2="278" y2="152" stroke={FORCE_BLUE} strokeWidth="1.8" />
    <line x1="112" y1="26" x2="182" y2="26" stroke={FORCE_BLUE} strokeWidth="1.8" />

    {/* Free surface triangles */}
    <polygon points="124,26 120,18 128,18" fill="none" stroke={FORCE_BLUE} strokeWidth="1.3" />
    <polygon points="193,68 189,60 197,60" fill="none" stroke={FORCE_BLUE} strokeWidth="1.3" />
    <polygon points="252,152 248,144 256,144" fill="none" stroke={FORCE_BLUE} strokeWidth="1.3" />

    {/* Labels */}
    <text x="147" y="72" textAnchor="middle" className="fill-current text-[14px] font-extrabold italic">γ</text>
    <text x="164" y="168" textAnchor="middle" className="fill-current text-[14px] font-extrabold italic">3γ</text>
    <text x="256" y="178" textAnchor="middle" className="fill-current text-[14px] font-extrabold italic">2γ</text>
    <text x="242" y="64" textAnchor="middle" className="fill-current text-[13px] font-bold">
      {fa ? 'گاز' : 'Gas'}
    </text>
    <circle cx="256" cy="194" r="3.5" fill={FORCE_RED} />
    <text x="256" y="213" textAnchor="middle" className="fill-[#DC2626] text-[13px] font-extrabold dark:fill-[#F87171]">A</text>

    {/* Four h dimensions */}
    {[
      [26, 68],
      [68, 110],
      [110, 152],
      [152, 194],
    ].map(([y1, y2], i) => (
      <g key={i}>
        <line x1="88" y1={y1} x2="108" y2={y1} stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 3" />
        <DimLine p="f74" x1={92} y1={y1} x2={92} y2={y2} label="h" lx={76} />
      </g>
    ))}
    <line x1="88" y1="194" x2="108" y2="194" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 3" />
  </svg>
);

/** Q79 (p.18): Curved gate (right triangle + semicircle of radius R) separating γ1 and γ2 = 0.8γ1. */
const FluidQ79CurvedGate: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 400 205"
    className="mx-auto h-auto w-full max-w-[400px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'دریچه مرکب شامل نیم‌مربع و نیم‌دایره به شعاع R بین دو سیال' : 'Composite triangular-semicircular gate of radius R separating γ1 and γ2'}
    direction="ltr"
  >
    <CommonDefs p="f79" />
    {/* Floor */}
    <line x1="78" y1="158" x2="294" y2="158" stroke="currentColor" strokeWidth="2.2" />
    <rect x="78" y="158" width="170" height="8" fill="url(#f79-gnd)" />

    {/* Fluid γ1 left */}
    <polygon points="84,48 164,48 164,158 84,158" fill="#0066D6" fillOpacity="0.14" />
    <line x1="84" y1="48" x2="180" y2="48" stroke={FORCE_BLUE} strokeWidth="2" />
    <polygon points="104,48 99,39 109,39" fill="none" stroke={FORCE_BLUE} strokeWidth="1.4" />

    {/* Fluid γ2 right (below A at y=103) */}
    <rect x="198" y="103" width="110" height="55" fill="#0EA5E9" fillOpacity="0.18" />
    <line x1="202" y1="103" x2="312" y2="103" stroke={FORCE_BLUE} strokeWidth="2" />
    <polygon points="286,103 281,94 291,94" fill="none" stroke={FORCE_BLUE} strokeWidth="1.4" />

    {/* Gate: center vertical stem up to pivot, triangle + semicircle arc through A */}
    <path
      d="M 180 158 L 180 120 L 146 86 A 38 38 0 0 1 200 46 A 38 38 0 0 1 208 98 L 180 120"
      fill="#94A3B8"
      fillOpacity="0.22"
      stroke="currentColor"
      strokeWidth="2.1"
    />
    <line x1="180" y1="48" x2="180" y2="158" stroke="currentColor" strokeWidth="2.2" />
    <line x1="180" y1="84" x2="206" y2="62" stroke={ACCENT_AMBER} strokeWidth="1.8" markerEnd="url(#f79-arr-d)" />
    <text x="184" y="69" className="fill-[#B45309] text-[12px] font-extrabold italic dark:fill-[#FBBF24]">R</text>

    {/* Point A */}
    <circle cx="212" cy="103" r="4" fill={FORCE_RED} stroke="#FFFFFF" strokeWidth="1.3" />
    <text x="220" y="92" className="fill-[#DC2626] text-[13px] font-extrabold dark:fill-[#F87171]">A</text>

    <text x="116" y="132" textAnchor="middle" className="fill-current text-[14px] font-extrabold italic">γ₁</text>
    <text x="252" y="136" textAnchor="middle" className="fill-current text-[13.5px] font-extrabold italic">γ₂ = 0.8 γ₁</text>
  </svg>
);

/** Q82 (p.19): Sluice gate in steep open channel (yc > yn). */
const FluidQ82SteepGate: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 165"
    className="mx-auto h-auto w-full max-w-[430px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'دریچه کشویی در کانال با شیب تند (yc > yn)' : 'Sluice gate in a steep open channel where yc > yn'}
    direction="ltr"
  >
    <CommonDefs p="f82" />
    {/* Water shading */}
    <rect x="46" y="54" width="218" height="72" fill="#0066D6" fillOpacity="0.1" />
    <rect x="264" y="106" width="120" height="20" fill="#0066D6" fillOpacity="0.14" />

    {/* Channel bed */}
    <line x1="46" y1="126" x2="384" y2="126" stroke="currentColor" strokeWidth="2.4" />
    <rect x="46" y="126" width="338" height="8" fill="url(#f82-gnd)" />

    {/* yc (higher) and yn (lower) dashed lines */}
    <line x1="46" y1="62" x2="384" y2="62" stroke={FORCE_RED} strokeWidth="1.5" strokeDasharray="6 4" />
    <line x1="46" y1="92" x2="384" y2="92" stroke={FORCE_BLUE} strokeWidth="1.5" strokeDasharray="4 4" />

    {/* Sluice gate */}
    <line x1="264" y1="24" x2="264" y2="108" stroke="currentColor" strokeWidth="4" />

    <DimLine p="f82" x1={122} y1={62} x2={122} y2={126} label="yc" lx={138} />
    <DimLine p="f82" x1={202} y1={92} x2={202} y2={126} label="yn" lx={218} />
  </svg>
);

// ===================== DESIGN: STEEL, CONCRETE, ROADS (Q86, Q88, Q96–Q101, Q104) =====================

/** Q86 (p.20): Two-story frame with I/L labels, roller on left overhang, fixed on right overhang. */
const DesignQ86TwoStoryFrame: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 230"
    className="mx-auto h-auto w-full max-w-[430px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'قاب دوطبقه با نسبت‌های I/L و تکیه‌گاه گیردار در سمت راست' : 'Two-story frame with I/L ratios and fixed support on right'}
    direction="ltr"
  >
    <CommonDefs p="d86" />
    {/* Upper story */}
    <polyline points="122,110 122,36 254,36 254,110" fill="none" stroke="currentColor" strokeWidth="2.4" />
    {/* Lower story beam with overhangs */}
    <line x1="56" y1="110" x2="346" y2="110" stroke="currentColor" strokeWidth="2.4" />
    {/* Lower columns */}
    <line x1="122" y1="110" x2="122" y2="196" stroke="currentColor" strokeWidth="2.4" />
    <line x1="254" y1="110" x2="254" y2="196" stroke="currentColor" strokeWidth="2.4" />

    {/* Left roller at x=56 */}
    <circle cx="56" cy="115" r="4" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.6" />
    <line x1="42" y1="120" x2="70" y2="120" stroke="currentColor" strokeWidth="1.6" />
    <rect x="42" y="120" width="28" height="6" fill="url(#d86-gnd)" />

    {/* Fixed wall at right end x=346 */}
    <line x1="346" y1="90" x2="346" y2="130" stroke={FORCE_BLUE} strokeWidth="2.6" />
    <rect x="346" y="90" width="10" height="40" fill="url(#d86-gnd)" />

    {/* Fixed base at B */}
    <line x1="104" y1="196" x2="140" y2="196" stroke="currentColor" strokeWidth="2.2" />
    <rect x="104" y="196" width="36" height="7" fill="url(#d86-gnd)" />

    {/* Pinned base at D */}
    <polygon points="254,196 244,210 264,210" fill="none" stroke="currentColor" strokeWidth="1.7" />
    <line x1="238" y1="210" x2="270" y2="210" stroke="currentColor" strokeWidth="1.6" />
    <rect x="238" y="210" width="32" height="6" fill="url(#d86-gnd)" />

    {/* Joint names */}
    <text x="111" y="102" textAnchor="end" className="fill-current text-[12.5px] font-extrabold">A</text>
    <text x="98" y="190" textAnchor="end" className="fill-current text-[12.5px] font-extrabold">B</text>
    <text x="246" y="102" textAnchor="end" className="fill-current text-[12.5px] font-extrabold">C</text>
    <text x="238" y="190" textAnchor="end" className="fill-current text-[12.5px] font-extrabold">D</text>

    {/* I/L labels */}
    <text x="188" y="26" textAnchor="middle" className="fill-current text-[12px] font-bold">1</text>
    <text x="132" y="75" className="fill-current text-[12px] font-bold">0.62</text>
    <text x="264" y="75" className="fill-current text-[12px] font-bold">0.68</text>
    <text x="86" y="100" textAnchor="middle" className="fill-current text-[12px] font-bold">1.75</text>
    <text x="188" y="128" textAnchor="middle" className="fill-current text-[12px] font-bold">1.54</text>
    <text x="300" y="100" textAnchor="middle" className="fill-current text-[12px] font-bold">1.67</text>
    <text x="132" y="158" className="fill-current text-[12px] font-bold">0.78</text>
    <text x="264" y="158" className="fill-current text-[12px] font-bold">0.82</text>
  </svg>
);

/** Q88 (p.21): Braced 4m × 3m steel frame under horizontal load T at top-left. */
const DesignQ88BracedFrame: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 220"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'قاب مهاربندی‌شده ۴ در ۳ متر تحت بار افقی T' : 'Braced 4m by 3m frame under horizontal force T'}
    direction="ltr"
  >
    <CommonDefs p="d88" />
    {/* Frame members */}
    <rect x="96" y="42" width="176" height="126" fill="none" stroke="currentColor" strokeWidth="2.4" />
    {/* Diagonal brace A to B */}
    <line x1="96" y1="168" x2="272" y2="42" stroke={FORCE_BLUE} strokeWidth="2.4" />
    {/* Pinned base plates */}
    <polygon points="96,168 86,182 106,182" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <line x1="74" y1="182" x2="118" y2="182" stroke="currentColor" strokeWidth="1.8" />
    <rect x="74" y="182" width="44" height="7" fill="url(#d88-gnd)" />
    <line x1="248" y1="168" x2="296" y2="168" stroke="currentColor" strokeWidth="2.4" />
    <rect x="248" y="168" width="48" height="8" fill="url(#d88-gnd)" />

    {/* Force T */}
    <line x1="42" y1="42" x2="90" y2="42" stroke={FORCE_RED} strokeWidth="2.6" markerEnd="url(#d88-arr-r)" />
    <text x="30" y="47" className="fill-[#DC2626] text-[15px] font-extrabold italic dark:fill-[#F87171]">T</text>

    {/* Labels */}
    <text x="80" y="164" className="fill-current text-[14px] font-extrabold">A</text>
    <text x="278" y="36" className="fill-current text-[14px] font-extrabold">B</text>
    <DimLine p="d88" x1={96} y1={204} x2={272} y2={204} label="4 m" ly={214} />
    <DimLine p="d88" x1={316} y1={42} x2={316} y2={168} label="3 m" lx={338} />
  </svg>
);

/** Q96 (p.22): Precast Double-T beam section with single layer of transverse top flange rebar. */
const DesignQ96DoubleT: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 460 215"
    className="mx-auto h-auto w-full max-w-[460px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'مقطع تیر دوقلو پیش‌ساخته با آرماتورهای عرضی بال فوقانی' : 'Precast double-T section showing top flange transverse reinforcement'}
    direction="ltr"
  >
    <CommonDefs p="d96" />
    {/* Double-T shape: 600 | 150 | 1500 | 150 | 600 = 3000 -> scale 0.11 = 330px starting at x=66 */}
    <path
      d="M 66 54 L 396 54 L 396 76 L 330 76 L 324 156 L 310 156 L 304 76 L 158 76 L 152 156 L 138 156 L 132 76 L 66 76 Z"
      fill="#94A3B8"
      fillOpacity="0.18"
      stroke="currentColor"
      strokeWidth="2.1"
    />
    {/* Single layer transverse hooked rebar inside top flange */}
    <path d="M 80 71 L 78 63 L 382 63 L 380 71" fill="none" stroke={FORCE_BLUE} strokeWidth="1.6" />
    {[106, 146, 188, 231, 274, 316, 356].map((cx) => (
      <circle key={cx} cx={cx} cy="67" r="3" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke={FORCE_BLUE} strokeWidth="1.5" />
    ))}
    {/* Question mark arrow */}
    <line x1="274" y1="62" x2="294" y2="26" stroke={FORCE_RED} strokeWidth="1.6" markerEnd="url(#d96-arr-r)" />
    <text x="304" y="25" className="fill-[#DC2626] text-[16px] font-extrabold dark:fill-[#F87171]">?</text>

    {/* Vertical dims */}
    <DimLine p="d96" x1={42} y1={54} x2={42} y2={76} label="80" lx={26} />
    <DimLine p="d96" x1={42} y1={76} x2={42} y2={156} label="700" lx={24} />
    <DimLine p="d96" x1={418} y1={54} x2={418} y2={76} label="80" lx={436} />

    {/* Bottom horizontal dims */}
    <DimLine p="d96" x1={66} y1={184} x2={132} y2={184} label="600" ly={198} />
    <DimLine p="d96" x1={132} y1={184} x2={158} y2={184} label="150" ly={171} />
    <DimLine p="d96" x1={158} y1={184} x2={304} y2={184} label="1500" ly={198} />
    <DimLine p="d96" x1={304} y1={184} x2={330} y2={184} label="150" ly={171} />
    <DimLine p="d96" x1={330} y1={184} x2={396} y2={184} label="600" ly={198} />
  </svg>
);

/** Q97 (p.22): Single-span U-shaped concrete railway bridge cross-section. */
const DesignQ97UBridge: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 430 220"
    className="mx-auto h-auto w-full max-w-[430px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'مقطع U شکل پل یک‌دهانه عبور قطار' : 'U-shaped single-span railway bridge cross-section'}
    direction="ltr"
  >
    <CommonDefs p="d97" />
    {/* U-section outer & inner path */}
    <path
      d="M 88 54 L 128 54 L 128 84 L 114 84 L 114 146 L 316 146 L 316 84 L 302 84 L 302 54 L 342 54 L 342 96 L 326 176 L 104 176 L 88 96 Z"
      fill="#94A3B8"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="2.1"
    />
    {/* Track slab */}
    <rect x="148" y="136" width="134" height="10" fill="currentColor" fillOpacity="0.82" />
    <text x="215" y="122" textAnchor="middle" className="fill-current text-[12px] font-bold">
      {fa ? 'محل عبور' : 'Clearway'}
    </text>

    {/* Top dims */}
    <DimLine p="d97" x1={88} y1={34} x2={128} y2={34} label="500" ly={21} />
    <DimLine p="d97" x1={128} y1={34} x2={302} y2={34} label="4000" ly={21} />
    <DimLine p="d97" x1={302} y1={34} x2={342} y2={34} label="500" ly={21} />

    {/* Side dims */}
    <DimLine p="d97" x1={58} y1={54} x2={58} y2={176} label="1800" lx={36} />
    <DimLine p="d97" x1={370} y1={54} x2={370} y2={88} label="450" lx={394} />
    <DimLine p="d97" x1={370} y1={146} x2={370} y2={176} label="450" lx={394} />
    <DimLine p="d97" x1={104} y1={196} x2={326} y2={196} label="4000" ly={209} />
    <text x="150" y="132" textAnchor="middle" className="fill-current text-[11px] font-bold">400</text>
  </svg>
);

/** Q98 (p.23): Two-story concrete frame with missing lower middle column + beam sections AC & DF. */
const DesignQ98MissingColumn: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 470 250"
    className="mx-auto h-auto w-full max-w-[470px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'قاب بتنی با ستون میانی حذف‌شده در طبقه پایین و مقاطع تیرهای AC و DF' : 'Concrete frame with missing lower column and sections AC and DF'}
    direction="ltr"
  >
    <CommonDefs p="d98" />
    {/* Frame elevation left */}
    <rect x="66" y="30" width="160" height="162" fill="none" stroke="currentColor" strokeWidth="5" />
    <line x1="66" y1="112" x2="226" y2="112" stroke="currentColor" strokeWidth="5" />
    <line x1="146" y1="30" x2="146" y2="112" stroke="currentColor" strokeWidth="5" />
    {/* Removed lower column dashed */}
    <line x1="146" y1="112" x2="146" y2="192" stroke={FORCE_RED} strokeWidth="2.2" strokeDasharray="6 4" />
    <circle cx="146" cy="94" r="4.5" fill={FORCE_RED} />
    <line x1="48" y1="192" x2="244" y2="192" stroke="currentColor" strokeWidth="2" />
    <rect x="48" y="192" width="196" height="7" fill="url(#d98-gnd)" />

    <text x="56" y="106" textAnchor="end" className="fill-current text-[12px] font-extrabold">A</text>
    <text x="156" y="128" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">B</text>
    <text x="234" y="106" className="fill-current text-[12px] font-extrabold">C</text>
    <text x="56" y="26" textAnchor="end" className="fill-current text-[12px] font-extrabold">D</text>
    <text x="146" y="21" textAnchor="middle" className="fill-current text-[12px] font-extrabold">E</text>
    <text x="234" y="26" className="fill-current text-[12px] font-extrabold">F</text>

    <DimLine p="d98" x1={36} y1={30} x2={36} y2={112} label="4000" lx={18} />
    <DimLine p="d98" x1={36} y1={112} x2={36} y2={192} label="4000" lx={18} />
    <DimLine p="d98" x1={66} y1={214} x2={146} y2={214} label="5000" ly={227} />
    <DimLine p="d98" x1={146} y1={214} x2={226} y2={214} label="5000" ly={227} />
    <text x="146" y="242" textAnchor="middle" className="fill-current text-[11.5px] font-bold">
      {fa ? 'نمای قاب بتنی' : 'Frame Elevation'}
    </text>

    {/* Section AC (top-right) */}
    <rect x="306" y="22" width="76" height="82" fill="#94A3B8" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.9" />
    <rect x="313" y="29" width="62" height="68" fill="none" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.2" />
    <circle cx="318" cy="34" r="2.8" fill={FORCE_BLUE} />
    <circle cx="370" cy="34" r="2.8" fill={FORCE_BLUE} />
    {[318, 335, 353, 370].map((cx) => (
      <circle key={cx} cx={cx} cy="92" r="4.2" fill={FORCE_RED} />
    ))}
    <text x="344" y="54" textAnchor="middle" className="fill-[#0066D6] text-[11px] font-extrabold dark:fill-[#64B5FF]">2Φ16</text>
    <text x="344" y="76" textAnchor="middle" className="fill-[#DC2626] text-[11px] font-extrabold dark:fill-[#F87171]">4Φ28</text>
    <text x="394" y="64" className="fill-current text-[11px] font-bold">600</text>
    <text x="344" y="118" textAnchor="middle" className="fill-current text-[11.5px] font-bold">
      {fa ? 'مقطع تیر AC (500×600)' : 'Section AC (500×600)'}
    </text>

    {/* Section DF (bottom-right) */}
    <rect x="306" y="138" width="76" height="82" fill="#94A3B8" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.9" />
    <rect x="313" y="145" width="62" height="68" fill="none" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.2" />
    {[318, 335, 353, 370].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy="150" r="4.2" fill={FORCE_RED} />
        <circle cx={cx} cy="208" r="4.2" fill={FORCE_RED} />
      </g>
    ))}
    <text x="344" y="170" textAnchor="middle" className="fill-[#DC2626] text-[11px] font-extrabold dark:fill-[#F87171]">4Φ28</text>
    <text x="344" y="192" textAnchor="middle" className="fill-[#DC2626] text-[11px] font-extrabold dark:fill-[#F87171]">4Φ28</text>
    <text x="394" y="180" className="fill-current text-[11px] font-bold">600</text>
    <text x="344" y="236" textAnchor="middle" className="fill-current text-[11.5px] font-bold">
      {fa ? 'مقطع تیر DF (500×600)' : 'Section DF (500×600)'}
    </text>
  </svg>
);

/** Q99 (p.23): Beam cross-section with 3Φ25 bars, Φ10@160 stirrups, 25 mm side cover, C bottom cover. */
const DesignQ99SpliceSection: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 340 215"
    className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'مقطع تیر با ۳Φ۲۵، خاموت Φ۱۰/۱۶۰ و پوشش C' : 'Beam section with 3Φ25 bars, Φ10@160 stirrups and cover C'}
    direction="ltr"
  >
    <CommonDefs p="d99" />
    {/* Outer beam open U-top */}
    <polyline points="86,44 86,162 246,162 246,44" fill="#94A3B8" fillOpacity="0.14" stroke="currentColor" strokeWidth="2.2" />
    {/* Stirrup */}
    <polyline points="110,48 110,138 222,138 222,48" fill="none" stroke={FORCE_BLUE} strokeWidth="2" />
    {/* 3Φ25 bars */}
    {[118, 166, 214].map((cx) => (
      <circle key={cx} cx={cx} cy="129" r="6" fill={FORCE_RED} />
    ))}

    <text x="166" y="82" textAnchor="middle" className="fill-[#0066D6] text-[13px] font-extrabold dark:fill-[#64B5FF]">Φ10 / 160</text>
    <text x="166" y="114" textAnchor="middle" className="fill-[#DC2626] text-[13px] font-extrabold dark:fill-[#F87171]">3Φ25</text>

    {/* Cover & spacing dims */}
    <DimLine p="d99" x1={86} y1={30} x2={110} y2={30} label="25" ly={18} />
    <DimLine p="d99" x1={222} y1={30} x2={246} y2={30} label="25" ly={18} />
    <DimLine p="d99" x1={118} y1={184} x2={166} y2={184} label="100" ly={198} />
    <DimLine p="d99" x1={166} y1={184} x2={214} y2={184} label="100" ly={198} />
    <DimLine p="d99" x1={264} y1={138} x2={264} y2={162} label="C" lx={280} />
    <line x1="224" y1="138" x2="270" y2="138" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 3" />
    <line x1="248" y1="162" x2="270" y2="162" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 3" />
  </svg>
);

/** Q100 (p.24): Nominal column interaction diagram Pn-Mn (P0=3200, Pb=1800, Mb=315, cap at Mn=140). */
const DesignQ100Interaction: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 235"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'منحنی اندرکنش اسمی Pn-Mn ستون مربع' : 'Nominal column Pn-Mn interaction diagram'}
    direction="ltr"
  >
    <CommonDefs p="d100" />
    {/* Axes: origin (80, 194) */}
    <line x1="58" y1="194" x2="316" y2="194" stroke="currentColor" strokeWidth="1.9" markerEnd="url(#d100-arr-c)" />
    <line x1="80" y1="216" x2="80" y2="26" stroke="currentColor" strokeWidth="1.9" markerEnd="url(#d100-arr-c)" />

    {/* Interaction polygon: (0,3200)->(80,50), (140,3200)->(156,50), (315,1800)->(251,113), (0,0)->(80,194) */}
    <polygon
      points="80,50 156,50 251,113 80,194"
      fill={FORCE_BLUE}
      fillOpacity="0.1"
      stroke={FORCE_BLUE}
      strokeWidth="2.6"
      strokeLinejoin="round"
    />

    {/* Dashed guides */}
    <line x1="156" y1="50" x2="156" y2="194" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="4 3" />
    <line x1="80" y1="113" x2="251" y2="113" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="4 3" />
    <line x1="251" y1="113" x2="251" y2="194" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="4 3" />

    <circle cx="251" cy="113" r="4" fill={FORCE_RED} />
    <text x="72" y="54" textAnchor="end" className="fill-current text-[12px] font-bold">3200</text>
    <text x="72" y="117" textAnchor="end" className="fill-current text-[12px] font-bold">1800</text>
    <text x="156" y="212" textAnchor="middle" className="fill-current text-[12px] font-bold">140</text>
    <text x="251" y="212" textAnchor="middle" className="fill-current text-[12px] font-bold">315</text>

    <text x="64" y="26" textAnchor="end" className="fill-current text-[13px] font-extrabold italic">Pn (kN)</text>
    <text x="324" y="198" className="fill-current text-[13px] font-extrabold italic">Mn (kN·m)</text>
  </svg>
);

/** Q101 (p.24): Four-pile cap plan and section under Pu = 3600 kN and Mu = 1800 kN·m. */
const DesignQ101PileCap: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 470 225"
    className="mx-auto h-auto w-full max-w-[470px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'پلان و مقطع سرشمع چهارشمعی تحت بار ۳۶۰۰ کیلونیوتن و لنگر ۱۸۰۰ کیلونیوتن‌متر' : 'Four-pile cap plan and section under 3600 kN and 1800 kN-m'}
    direction="ltr"
  >
    <CommonDefs p="d101" />
    {/* Plan (left): 120×120 box represents 6000×6000 (scale 0.02) */}
    <rect x="66" y="38" width="120" height="120" fill="#94A3B8" fillOpacity="0.1" stroke="currentColor" strokeWidth="2" />
    {/* 4 corner piles at offset 20 from edge (center-to-center = 80 -> 4000 mm) */}
    {[
      [86, 58],
      [166, 58],
      [86, 138],
      [166, 138],
    ].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r="10" fill="#FFFFFF" className="dark:fill-[#0E2438]" stroke="currentColor" strokeWidth="1.7" />
    ))}
    {/* Central hatched column 900×900 */}
    <rect x="115" y="87" width="22" height="22" fill="#94A3B8" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.7" />
    <rect x="115" y="87" width="22" height="22" fill="url(#d101-hatch)" />
    <text x="126" y="79" textAnchor="middle" className="fill-current text-[10.5px] font-bold">900</text>
    <text x="102" y="102" textAnchor="end" className="fill-current text-[10.5px] font-bold">900</text>

    {/* Plan dims */}
    <DimLine p="d101" x1={48} y1={38} x2={48} y2={58} label="1000" lx={24} />
    <DimLine p="d101" x1={48} y1={58} x2={48} y2={138} label="4000" lx={24} />
    <DimLine p="d101" x1={48} y1={138} x2={48} y2={158} label="1000" lx={24} />
    <DimLine p="d101" x1={66} y1={178} x2={86} y2={178} label="1000" ly={191} />
    <DimLine p="d101" x1={86} y1={178} x2={166} y2={178} label="4000" ly={191} />
    <DimLine p="d101" x1={166} y1={178} x2={186} y2={178} label="1000" ly={191} />
    <text x="126" y="213" textAnchor="middle" className="fill-current text-[11.5px] font-bold">
      {fa ? 'پلان سرشمع' : 'Pile Cap Plan'}
    </text>

    {/* Section (right) */}
    <rect x="336" y="34" width="26" height="58" fill="#94A3B8" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
    <rect x="276" y="92" width="146" height="32" fill="#94A3B8" fillOpacity="0.22" stroke="currentColor" strokeWidth="2" />
    <rect x="276" y="92" width="146" height="32" fill="url(#d101-hatch)" />
    {/* Piles in section */}
    <rect x="292" y="124" width="24" height="56" fill="#FFFFFF" className="dark:fill-[#0E2438]" stroke="currentColor" strokeWidth="1.8" />
    <rect x="382" y="124" width="24" height="56" fill="#FFFFFF" className="dark:fill-[#0E2438]" stroke="currentColor" strokeWidth="1.8" />

    {/* Loads */}
    <line x1="349" y1="10" x2="349" y2="33" stroke={FORCE_RED} strokeWidth="2.4" markerEnd="url(#d101-arr-r)" />
    <text x="360" y="22" className="fill-[#DC2626] text-[11.5px] font-extrabold dark:fill-[#F87171]">3600 kN</text>
    <path d="M 320 68 A 28 18 0 0 1 378 68" fill="none" stroke={FORCE_BLUE} strokeWidth="2" markerEnd="url(#d101-arr-b)" />
    <text x="384" y="72" className="fill-[#0066D6] text-[11px] font-extrabold dark:fill-[#64B5FF]">1800 kN·m</text>

    {/* Section dims */}
    <DimLine p="d101" x1={258} y1={92} x2={258} y2={124} label="1200" lx={236} />
    <DimLine p="d101" x1={304} y1={194} x2={394} y2={194} label="4000" ly={206} />
    <text x="304" y="154" textAnchor="middle" className="fill-current text-[10px] font-bold">1000</text>
    <text x="394" y="154" textAnchor="middle" className="fill-current text-[10px] font-bold">1000</text>
    <text x="349" y="218" textAnchor="middle" className="fill-current text-[11px] font-bold">
      {fa ? 'مقطع سرشمع' : 'Pile Cap Section'}
    </text>
  </svg>
);

/** Q104 (p.25): Bruckner mass-haul diagram from sta 2700 to 2880. */
const DesignQ104Bruckner: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 410 220"
    className="mx-auto h-auto w-full max-w-[410px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'منحنی بروکنر از کیلومتراژ ۲۷۰۰ تا ۲۸۸۰' : 'Bruckner mass-haul diagram from station 2700 to 2880'}
    direction="ltr"
  >
    <CommonDefs p="d104" />
    {/* Axes: origin at (104, 114) = sta 2700 */}
    <line x1="104" y1="114" x2="354" y2="114" stroke="currentColor" strokeWidth="1.8" markerEnd="url(#d104-arr-c)" />
    <line x1="104" y1="202" x2="104" y2="20" stroke="currentColor" strokeWidth="1.8" markerEnd="url(#d104-arr-c)" />

    {/* Fill positive triangle & negative triangle */}
    <polygon points="104,114 214,44 269,114" fill={FORCE_BLUE} fillOpacity="0.14" />
    <polygon points="269,114 302,174 302,114" fill={FORCE_RED} fillOpacity="0.14" />

    {/* Mass haul curve */}
    <polyline points="104,114 214,44 302,174" fill="none" stroke={FORCE_BLUE} strokeWidth="2.5" strokeLinejoin="round" />

    {/* Dashed guides */}
    <line x1="104" y1="44" x2="214" y2="44" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="4 3" />
    <line x1="214" y1="44" x2="214" y2="114" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="4 3" />
    <line x1="104" y1="174" x2="302" y2="174" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="4 3" />
    <line x1="302" y1="114" x2="302" y2="174" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="4 3" />

    <text x="92" y="28" textAnchor="end" className="fill-current text-[11.5px] font-bold">
      {fa ? 'خاکریزی' : 'Fill'}
    </text>
    <text x="92" y="196" textAnchor="end" className="fill-current text-[11.5px] font-bold">
      {fa ? 'خاکبرداری' : 'Cut'}
    </text>
    <text x="96" y="48" textAnchor="end" className="fill-current text-[11.5px] font-bold">100 m³</text>
    <text x="96" y="178" textAnchor="end" className="fill-current text-[11.5px] font-bold">−100 m³</text>
    <text x="122" y="130" textAnchor="middle" className="fill-current text-[11.5px] font-bold">2700</text>
    <text x="214" y="130" textAnchor="middle" className="fill-current text-[11.5px] font-bold">2800</text>
    <text x="302" y="130" textAnchor="middle" className="fill-current text-[11.5px] font-bold">2880</text>
  </svg>
);

export function renderGeoFluidsDesign1404Diagram(
  diagramId: string | undefined,
  fa: boolean,
): React.ReactNode | null {
  switch (diagramId) {
    case '1404_q56_wedge':
      return <GeoQ56Wedge fa={fa} />;
    case '1404_q66_capillary':
      return <GeoQ66Capillary fa={fa} />;
    case '1404_q69_slope':
      return <GeoQ69SlopeFootings fa={fa} />;
    case '1404_q71_orifice':
      return <FluidQ71OrificeJet fa={fa} />;
    case '1404_q72_elbow':
      return <FluidQ72Elbow fa={fa} />;
    case '1404_q73_rheology':
      return <FluidQ73Rheology fa={fa} />;
    case '1404_q74_tank':
      return <FluidQ74SteppedTank fa={fa} />;
    case '1404_q79_gate':
      return <FluidQ79CurvedGate fa={fa} />;
    case '1404_q82_sluice':
      return <FluidQ82SteepGate fa={fa} />;
    case '1404_q86_frame':
      return <DesignQ86TwoStoryFrame fa={fa} />;
    case '1404_q88_bracing':
      return <DesignQ88BracedFrame fa={fa} />;
    case '1404_q96_doublet':
      return <DesignQ96DoubleT fa={fa} />;
    case '1404_q97_ubridge':
      return <DesignQ97UBridge fa={fa} />;
    case '1404_q98_frame':
      return <DesignQ98MissingColumn fa={fa} />;
    case '1404_q99_splice':
      return <DesignQ99SpliceSection fa={fa} />;
    case '1404_q100_interaction':
      return <DesignQ100Interaction fa={fa} />;
    case '1404_q101_pilecap':
      return <DesignQ101PileCap fa={fa} />;
    case '1404_q104_bruckner':
      return <DesignQ104Bruckner fa={fa} />;
    default:
      return null;
  }
}
