import React from 'react';

interface DiagramProps {
  fa: boolean;
}

const FORCE_BLUE = '#0066D6';
const FORCE_RED = '#DC2626';
const STEEL_GRAY = '#64748B';
const ACCENT_AMBER = '#D97706';

const CommonDefs: React.FC<{ p: string }> = ({ p }) => (
  <defs>
    <pattern id={`${p}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.2" />
    </pattern>
    <pattern id={`${p}-gnd`} width="8" height="7" patternUnits="userSpaceOnUse">
      <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1.1" />
    </pattern>
    <pattern id={`${p}-conc`} width="10" height="10" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="3" r="0.8" fill="currentColor" fillOpacity="0.28" />
      <circle cx="7" cy="7" r="0.9" fill="currentColor" fillOpacity="0.24" />
      <circle cx="8" cy="2" r="0.6" fill="currentColor" fillOpacity="0.2" />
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
      strokeOpacity="0.68"
      strokeWidth="1.2"
      markerStart={`url(#${p}-arr-d)`}
      markerEnd={`url(#${p}-arr-d)`}
    />
    <text
      x={lx ?? (x1 + x2) / 2}
      y={ly ?? (y1 + y2) / 2}
      textAnchor="middle"
      dominantBaseline="middle"
      className="fill-current text-[11.5px] font-bold"
    >
      {label}
    </text>
  </g>
);

/** Q104 (p.24): Steel T-section bending about strong axis x-x. */
const DesignQ104TSection: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 280 150"
    className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'مقطع سپری فولادی تحت خمش حول محور قوی x-x' : 'Steel T-section bending about x-x axis'}
    direction="ltr"
  >
    {/* T-section */}
    <path d="M84,26 L196,26 L196,42 L148,42 L148,128 L132,128 L132,42 L84,42 Z" fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="2.1" />
    {/* x-x axis */}
    <line x1="56" y1="68" x2="224" y2="68" stroke={FORCE_BLUE} strokeWidth="1.6" strokeDasharray="7 4" />
    <text x="44" y="72" textAnchor="end" className="fill-[#0066D6] text-[13px] font-extrabold italic dark:fill-[#64B5FF]">x</text>
    <text x="234" y="72" className="fill-[#0066D6] text-[13px] font-extrabold italic dark:fill-[#64B5FF]">x</text>
  </svg>
);

/** Q105 (p.24): Concrete-filled hollow steel box section B x H, wall thickness t. */
const DesignQ105FilledBox: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 280 185"
    className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'مقطع فولادی قوطی پرشده با بتن به ابعاد B در H و ضخامت جداره t' : 'Concrete-filled steel box section B by H with wall thickness t'}
    direction="ltr"
  >
    <CommonDefs p="d02_105" />
    {/* Outer steel box */}
    <rect x="86" y="34" width="108" height="122" fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="2.2" />
    {/* Inner concrete core */}
    <rect x="98" y="46" width="84" height="98" fill={`url(#d02_105-hatch)`} stroke="currentColor" strokeWidth="1.7" />
    {/* Dimensions B, H, t */}
    <DimLine p="d02_105" x1={86} y1={20} x2={194} y2={20} label="B" lx={140} ly={10} />
    <DimLine p="d02_105" x1={68} y1={34} x2={68} y2={156} label="H" lx={54} ly={95} />
    <line x1="214" y1="92" x2="196" y2="92" stroke={FORCE_RED} strokeWidth="1.5" markerEnd="url(#d02_105-arr-r)" />
    <text x="220" y="96" className="fill-[#DC2626] text-[12px] font-extrabold italic dark:fill-[#F87171]">t</text>
    <line x1="140" y1="176" x2="140" y2="158" stroke={FORCE_RED} strokeWidth="1.5" markerEnd="url(#d02_105-arr-r)" />
    <text x="150" y="176" className="fill-[#DC2626] text-[12px] font-extrabold italic dark:fill-[#F87171]">t</text>
  </svg>
);

/** Q108 (p.25): Coped I-beam end with 2 vertical bolts for block shear check. */
const DesignQ108CopedBeam: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 175"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'انتهای بریده‌شده تیر I شکل با دو پیچ و کنترل برش قالبی' : 'Coped I-beam end connection with two vertical bolts'}
    direction="ltr"
  >
    <CommonDefs p="d02_108" />
    {/* Beam body */}
    <path d="M56,28 L178,28 L178,56 L292,56 L292,150 L56,150" fill={STEEL_GRAY} fillOpacity="0.12" stroke="currentColor" strokeWidth="2.1" />
    {/* Top flange line & bottom flange line */}
    <line x1="56" y1="40" x2="178" y2="40" stroke="currentColor" strokeWidth="1.5" />
    <line x1="56" y1="138" x2="292" y2="138" stroke="currentColor" strokeWidth="1.5" />
    {/* Break line left */}
    <polyline points="56,20 56,82 48,86 64,92 56,96 56,158" fill="none" stroke="currentColor" strokeWidth="1.4" />
    {/* Two bolts */}
    {[80, 118].map((cy) => (
      <g key={cy}>
        <circle cx="256" cy={cy} r={8} fill="#FFFFFF" className="dark:fill-[#0E2438]" stroke={FORCE_BLUE} strokeWidth="2" />
        <line x1="246" y1={cy} x2="266" y2={cy} stroke="currentColor" strokeOpacity="0.45" strokeDasharray="3 2" />
      </g>
    ))}
    <line x1="256" y1="68" x2="256" y2="132" stroke="currentColor" strokeOpacity="0.45" strokeDasharray="4 3" />
    {/* Dimensions */}
    <DimLine p="d02_108" x1={256} y1={44} x2={292} y2={44} label="40 mm" lx={274} ly={32} />
    <DimLine p="d02_108" x1={312} y1={56} x2={312} y2={80} label="30 mm" lx={342} ly={68} />
    <DimLine p="d02_108" x1={312} y1={80} x2={312} y2={118} label="50 mm" lx={342} ly={99} />
  </svg>
);

/** Q110 (p.25): Channel gusset welded connection with top weld 200 mm, bottom weld x, slot welds. */
const DesignQ110ChannelWeld: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 185"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'اتصال جوشی ناودانی با جوش گوشه بالایی ۲۰۰ میلی‌متر، پایینی x و دو جوش کام' : 'Channel gusset welded connection with fillet and slot welds'}
    direction="ltr"
  >
    <CommonDefs p="d02_110" />
    {/* Gusset plate */}
    <polygon points="46,18 286,58 286,142 46,174" fill="#94A3B8" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" strokeDasharray="5 3" />
    {/* Channel member */}
    <rect x="116" y="64" width="212" height="66" fill={STEEL_GRAY} fillOpacity="0.16" stroke="currentColor" strokeWidth="2.1" />
    {/* Top fillet weld 200 mm */}
    <rect x="116" y="57" width="84" height="7" fill={FORCE_RED} fillOpacity="0.82" />
    <text x="158" y="48" textAnchor="middle" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">200 mm</text>
    {/* Bottom fillet weld x */}
    <rect x="116" y="130" width="96" height="7" fill={FORCE_BLUE} fillOpacity="0.82" />
    <text x="164" y="150" textAnchor="middle" className="fill-[#0066D6] text-[13px] font-extrabold italic dark:fill-[#64B5FF]">x</text>
    {/* Two horizontal slot welds 10x20 mm */}
    <rect x="130" y="84" width="16" height="7" fill="currentColor" rx="1" />
    <rect x="164" y="84" width="16" height="7" fill="currentColor" rx="1" />
    {/* Break line right */}
    <polyline points="328,58 328,94 336,98 320,104 328,108 328,136" fill="none" stroke="currentColor" strokeWidth="1.5" />
    {/* Vertical dims 30 mm & 70 mm */}
    <DimLine p="d02_110" x1={100} y1={64} x2={100} y2={87} label="30 mm" lx={72} ly={76} />
    <DimLine p="d02_110" x1={100} y1={87} x2={100} y2={130} label="70 mm" lx={72} ly={108} />
  </svg>
);

/** Q112 (p.26): RC special shear wall with opening. */
const DesignQ112ShearWall: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 360 225"
    className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'دیوار برشی بتن مسلح ویژه با بازشدگی' : 'Special RC shear wall with opening'}
    direction="ltr"
  >
    <CommonDefs p="d02_112" />
    {/* Wall */}
    <rect x="114" y="20" width="130" height="168" fill={`url(#d02_112-conc)`} stroke="currentColor" strokeWidth="2.2" />
    {/* Opening */}
    <rect x="145" y="128" width="26" height="32" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke={FORCE_RED} strokeWidth="1.9" />
    <circle cx="158" cy="144" r={2.5} fill={FORCE_RED} />
    {/* Base ground */}
    <line x1="94" y1="188" x2="264" y2="188" stroke="currentColor" strokeWidth="2.2" />
    <rect x="94" y="188" width="170" height="7" fill={`url(#d02_112-gnd)`} />
    {/* Vertical dims */}
    <DimLine p="d02_112" x1={92} y1={20} x2={92} y2={128} label="15000" lx={64} ly={74} />
    <DimLine p="d02_112" x1={92} y1={128} x2={92} y2={160} label="2500" lx={64} ly={144} />
    <DimLine p="d02_112" x1={92} y1={160} x2={92} y2={188} label="2000" lx={64} ly={174} />
    {/* Horizontal dims */}
    <DimLine p="d02_112" x1={114} y1={176} x2={145} y2={176} label="1200" lx={129} ly={170} />
    <DimLine p="d02_112" x1={145} y1={176} x2={171} y2={176} label="1000" lx={158} ly={170} />
    <DimLine p="d02_112" x1={171} y1={176} x2={244} y2={176} label="2800" lx={208} ly={170} />
    <DimLine p="d02_112" x1={114} y1={208} x2={244} y2={208} label="5000 mm" lx={179} ly={220} />
    {/* Callout */}
    <line x1="256" y1="144" x2="174" y2="144" stroke={FORCE_RED} strokeWidth="1.4" markerEnd="url(#d02_112-arr-r)" />
    <text x="262" y="148" className="fill-[#DC2626] text-[11px] font-extrabold dark:fill-[#F87171]">
      {fa ? 'بازشدگی در دیوار' : 'Opening in wall'}
    </text>
  </svg>
);

/** Q114 (p.26): Flat slab column 400x400 with adjacent opening 300x700 at 700 mm clear distance. */
const DesignQ114SlabOpening: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 320 220"
    className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'ستون ۴۰۰ در ۴۰۰ میلی‌متر در فاصله ۷۰۰ میلی‌متری از بازشو ۳۰۰ در ۷۰۰ میلی‌متر' : 'Middle column 400x400 mm near slab opening 300x700 mm'}
    direction="ltr"
  >
    <CommonDefs p="d02_114" />
    {/* Opening */}
    <rect x="128" y="18" width="44" height="82" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="2" />
    <line x1="128" y1="18" x2="172" y2="100" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" />
    <line x1="172" y1="18" x2="128" y2="100" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" />
    <line x1="210" y1="59" x2="176" y2="59" stroke={FORCE_BLUE} strokeWidth="1.4" markerEnd="url(#d02_114-arr-b)" />
    <text x="216" y="63" className="fill-current text-[12px] font-extrabold">{fa ? 'بازشو' : 'Opening'}</text>
    {/* Clear gap 700 mm */}
    <DimLine p="d02_114" x1={106} y1={100} x2={106} y2={152} label="700 mm" lx={78} ly={126} />
    <DimLine p="d02_114" x1={106} y1={18} x2={106} y2={100} label="700 mm" lx={78} ly={59} />
    <DimLine p="d02_114" x1={128} y1={114} x2={172} y2={114} label="300 mm" lx={150} ly={126} />
    {/* Column 400x400 */}
    <rect x="128" y="152" width="44" height="44" fill={`url(#d02_114-hatch)`} stroke="currentColor" strokeWidth="2.1" />
    <DimLine p="d02_114" x1={106} y1={152} x2={106} y2={196} label="400 mm" lx={78} ly={174} />
    <DimLine p="d02_114" x1={128} y1={208} x2={172} y2={208} label="400 mm" lx={150} ly={216} />
    <line x1="210" y1="174" x2="176" y2="174" stroke={FORCE_BLUE} strokeWidth="1.4" markerEnd="url(#d02_114-arr-b)" />
    <text x="216" y="178" className="fill-current text-[12px] font-extrabold">{fa ? 'ستون' : 'Column'}</text>
  </svg>
);

/** Q115 (p.27): 3D beam segment under torsion T, axial P, shear V, crack angle θ. */
const DesignQ115TorsionInteraction: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 155"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'اندرکنش لنگر پیچشی T، نیروی محوری P و برش V روی مقطع بتن' : 'Interaction of torsion T, axial force P, and shear V'}
    direction="ltr"
  >
    <CommonDefs p="d02_115" />
    {/* 3D prism */}
    <polygon points="48,54 114,22 252,22 186,54" fill="#94A3B8" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" />
    <rect x="48" y="54" width="138" height="82" fill="#94A3B8" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.9" />
    <polygon points="186,54 252,22 252,104 186,136" fill="#94A3B8" fillOpacity="0.24" stroke="currentColor" strokeWidth="1.9" />
    {/* Diagonal torsion crack */}
    <path d="M98,136 Q130,98 186,56" fill="none" stroke={FORCE_RED} strokeWidth="1.9" strokeDasharray="4 2" />
    <path d="M116,136 A18,18 0 0,0 108,122" fill="none" stroke={FORCE_BLUE} strokeWidth="1.4" />
    <text x="122" y="130" className="fill-[#0066D6] text-[12px] font-extrabold italic dark:fill-[#64B5FF]">θ</text>
    {/* Shear V */}
    <line x1="216" y1="68" x2="216" y2="112" stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#d02_115-arr-r)" />
    <text x="234" y="128" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">V {fa ? '(برش)' : '(Shear)'}</text>
    {/* Axial P */}
    <line x1="278" y1="78" x2="224" y2="78" stroke={FORCE_BLUE} strokeWidth="2.2" markerEnd="url(#d02_115-arr-b)" />
    <text x="284" y="82" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">P {fa ? '(محوری)' : '(Axial)'}</text>
    {/* Torsion T curved arrow */}
    <path d="M236,36 C258,28 266,58 248,96" fill="none" stroke={ACCENT_AMBER} strokeWidth="2.1" markerEnd="url(#d02_115-arr-d)" />
    <text x="264" y="34" className="fill-[#D97706] text-[12px] font-extrabold dark:fill-[#FBBF24]">T {fa ? '(پیچش)' : '(Torsion)'}</text>
  </svg>
);

/** Q116 (p.27): Solid vs hollow rectangular concrete section 500 x 700 mm. */
const DesignQ116HollowSection: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 280 185"
    className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'مقطع مستطیلی توپر و توخالی به ابعاد ۵۰۰ در ۷۰۰ میلی‌متر' : 'Solid and hollow rectangular section 500x700 mm'}
    direction="ltr"
  >
    <CommonDefs p="d02_116" />
    {/* Outer 500x700 */}
    <rect x="94" y="36" width="96" height="132" fill={`url(#d02_116-conc)`} stroke="currentColor" strokeWidth="2.2" />
    {/* Inner dashed void */}
    <rect x="122" y="64" width="40" height="76" fill="#FFFFFF" fillOpacity="0.65" className="dark:fill-[#0B1F30]" stroke={FORCE_BLUE} strokeWidth="1.7" strokeDasharray="5 3" />
    {/* Dims */}
    <DimLine p="d02_116" x1={94} y1={20} x2={190} y2={20} label="500" lx={142} ly={10} />
    <DimLine p="d02_116" x1={72} y1={36} x2={72} y2={168} label="700" lx={52} ly={102} />
    <DimLine p="d02_116" x1={142} y1={36} x2={142} y2={64} label="150" lx={160} ly={50} />
    <DimLine p="d02_116" x1={142} y1={140} x2={142} y2={168} label="150" lx={160} ly={154} />
    <DimLine p="d02_116" x1={122} y1={102} x2={162} y2={102} label="200" lx={142} ly={92} />
  </svg>
);

/** Q117 (p.27): Cantilever beam elevation + cross-section with rebar cutoff a (2Φ16). */
const DesignQ117CutoffBeam: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 470 195"
    className="mx-auto h-auto w-full max-w-[470px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'نمای تیر طره‌ای و مقطع عرضی آن با قطع دو آرماتور a' : 'Cantilever beam elevation and section with rebar cutoff'}
    direction="ltr"
  >
    <CommonDefs p="d02_117" />
    {/* Elevation: column + cantilever */}
    <path d="M22,22 L22,162 M68,22 L68,66 L216,66 L216,126 L68,126 L68,162" fill="none" stroke="currentColor" strokeWidth="2.1" />
    {/* Tip load 60 kN */}
    <line x1="216" y1="30" x2="216" y2="64" stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#d02_117-arr-r)" />
    <text x="226" y="42" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">60 kN</text>
    {/* Top bars b (3Φ16) full length + hook */}
    <path d="M36,92 L36,75 L208,75 L208,82" fill="none" stroke={FORCE_BLUE} strokeWidth="2.4" />
    {/* Cut bars a (2Φ16) */}
    <line x1="68" y1="81" x2="144" y2="81" stroke={FORCE_RED} strokeWidth="2.4" />
    {/* Bottom bars (3Φ16) */}
    <path d="M36,104 L36,118 L208,118" fill="none" stroke={FORCE_BLUE} strokeWidth="2.1" />
    {/* Dims */}
    <DimLine p="d02_117" x1={68} y1={50} x2={216} y2={50} label="3000" lx={142} ly={38} />
    <DimLine p="d02_117" x1={68} y1={70} x2={144} y2={70} label="1500" lx={106} ly={62} />
    <text x="46" y="64" textAnchor="middle" className="fill-current text-[10px] font-bold">&gt; L_dh</text>
    <text x="150" y="61" className="fill-[#DC2626] text-[11px] font-extrabold dark:fill-[#F87171]">a (2Φ16)</text>
    <text x="180" y="100" className="fill-[#0066D6] text-[11px] font-extrabold dark:fill-[#64B5FF]">b (3Φ16)</text>
    <text x="116" y="142" textAnchor="middle" className="fill-current text-[11px] font-bold">3Φ16</text>
    <text x="130" y="176" textAnchor="middle" className="fill-current text-[12px] font-extrabold">{fa ? 'نمای تیر' : 'Elevation'}</text>
    {/* Cross section */}
    <g transform="translate(310,60)">
      <rect x="0" y="0" width="66" height="84" fill={`url(#d02_117-conc)`} stroke="currentColor" strokeWidth="2.1" />
      <rect x="8" y="8" width="50" height="68" fill="none" stroke="currentColor" strokeWidth="1.2" rx="3" />
      {/* Top 5Φ16 (3 b + 2 a) */}
      {[14, 24, 33, 42, 52].map((cx) => (
        <circle key={cx} cx={cx} cy={14} r={2.8} fill={FORCE_BLUE} />
      ))}
      <circle cx={24} cy={22} r={2.6} fill={FORCE_RED} />
      <circle cx={42} cy={22} r={2.6} fill={FORCE_RED} />
      <text x="33" y="34" textAnchor="middle" className="fill-current text-[9.5px] font-extrabold">a · 5Φ16</text>
      {/* Bottom 3Φ16 */}
      {[16, 33, 50].map((cx) => (
        <circle key={cx} cx={cx} cy={70} r={2.8} fill={FORCE_BLUE} />
      ))}
      <text x="33" y="61" textAnchor="middle" className="fill-current text-[9.5px] font-extrabold">3Φ16</text>
      {/* Section dims */}
      <DimLine p="d02_117" x1={0} y1={98} x2={66} y2={98} label="400" lx={33} ly={108} />
      <DimLine p="d02_117" x1={84} y1={0} x2={84} y2={84} label="500" lx={102} ly={42} />
      <text x="-10" y="54" textAnchor="end" className="fill-current text-[11px] font-bold">Φ10@200</text>
      <text x="86" y="10" className="fill-current text-[10px] font-bold">50</text>
      <text x="-12" y="76" textAnchor="end" className="fill-current text-[10px] font-bold">50</text>
      <text x="33" y="122" textAnchor="middle" className="fill-current text-[12px] font-extrabold">{fa ? 'مقطع تیر' : 'Section'}</text>
    </g>
  </svg>
);

/** Q118 (p.28): Doubly reinforced beam section 300 wide, d'=65, d=415. */
const DesignQ118BeamSection: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 280 185"
    className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'مقطع تیر بتن مسلح با عرض ۳۰۰ میلی‌متر، 3Φ20 در بالا و 3Φ16 در پایین' : 'Doubly reinforced concrete beam section'}
    direction="ltr"
  >
    <CommonDefs p="d02_118" />
    <rect x="94" y="24" width="84" height="122" fill={`url(#d02_118-conc)`} stroke="currentColor" strokeWidth="2.2" />
    {/* Top 3Φ20 */}
    {[110, 136, 162].map((cx) => (
      <circle key={cx} cx={cx} cy={40} r={4.2} fill={FORCE_RED} />
    ))}
    <text x="136" y="60" textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">3Φ20</text>
    {/* Bottom 3Φ16 */}
    {[110, 136, 162].map((cx) => (
      <circle key={cx} cx={cx} cy={130} r={3.6} fill={FORCE_BLUE} />
    ))}
    <text x="136" y="116" textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">3Φ16</text>
    {/* Dimensions */}
    <DimLine p="d02_118" x1={72} y1={24} x2={72} y2={130} label="415" lx={50} ly={77} />
    <DimLine p="d02_118" x1={72} y1={130} x2={72} y2={146} label="65" lx={50} ly={138} />
    <DimLine p="d02_118" x1={196} y1={24} x2={196} y2={40} label="65" lx={214} ly={32} />
    <DimLine p="d02_118" x1={94} y1={164} x2={178} y2={164} label="300" lx={136} ly={176} />
  </svg>
);

/** Q119 (p.28): Simply supported deep beam with opening (zones A and B) + section 400x1300. */
const DesignQ119BeamOpening: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 460 190"
    className="mx-auto h-auto w-full max-w-[460px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'تیر بتنی با بازشو و نواحی برشی A و B همراه با مقطع عرضی ۴۰۰ در ۱۳۰۰' : 'RC beam with opening showing shear zones A and B'}
    direction="ltr"
  >
    <CommonDefs p="d02_119" />
    {/* Uniform load q_u */}
    <line x1="48" y1="36" x2="296" y2="36" stroke={FORCE_RED} strokeWidth="1.7" />
    {[56, 86, 116, 146, 176, 206, 236, 266, 290].map((x) => (
      <line key={x} x1={x} y1="36" x2={x} y2="54" stroke={FORCE_RED} strokeWidth="1.3" markerEnd="url(#d02_119-arr-r)" />
    ))}
    <text x="172" y="26" textAnchor="middle" className="fill-[#DC2626] text-[12px] font-extrabold italic dark:fill-[#F87171]">qᵤ</text>
    {/* Beam elevation */}
    <rect x="48" y="56" width="248" height="74" fill={`url(#d02_119-conc)`} stroke="currentColor" strokeWidth="2" />
    {/* Opening */}
    <rect x="110" y="78" width="44" height="30" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke={FORCE_BLUE} strokeWidth="1.8" />
    <text x="132" y="71" textAnchor="middle" className="fill-current text-[11px] font-extrabold">B</text>
    <text x="132" y="121" textAnchor="middle" className="fill-current text-[11px] font-extrabold">A</text>
    {/* Supports */}
    <polygon points="62,130 56,142 68,142" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <polygon points="282,130 276,142 288,142" fill="none" stroke="currentColor" strokeWidth="1.6" />
    {/* Opening dims */}
    <DimLine p="d02_119" x1={110} y1={48} x2={154} y2={48} label="500" lx={132} ly={42} />
    <DimLine p="d02_119" x1={166} y1={56} x2={166} y2={78} label="400" lx={184} ly={67} />
    <DimLine p="d02_119" x1={166} y1={78} x2={166} y2={108} label="500" lx={184} ly={93} />
    <DimLine p="d02_119" x1={166} y1={108} x2={166} y2={130} label="400" lx={184} ly={119} />
    {/* Span ratio 0.25L | 0.75L */}
    <DimLine p="d02_119" x1={62} y1={156} x2={110} y2={156} label="0.25L" lx={86} ly={168} />
    <DimLine p="d02_119" x1={110} y1={156} x2={282} y2={156} label="0.75L" lx={196} ly={168} />
    {/* Section 400 x 1300 */}
    <g transform="translate(342,56)">
      <rect x="0" y="0" width="38" height="74" fill={`url(#d02_119-conc)`} stroke="currentColor" strokeWidth="2" />
      <DimLine p="d02_119" x1={0} y1={90} x2={38} y2={90} label="400" lx={19} ly={102} />
      <DimLine p="d02_119" x1={56} y1={0} x2={56} y2={74} label="1300" lx={78} ly={37} />
      <text x="19" y="-14" textAnchor="middle" className="fill-current text-[11px] font-extrabold">{fa ? 'مقطع تیر' : 'Section'}</text>
    </g>
  </svg>
);

/** Q120 (p.28): Isolated I/T-flanged concrete beam with 12Φ16@100mm bottom reinforcement. */
const DesignQ120FlangedBeam: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 360 225"
    className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'مقطع تیر بالدار مجزای بتنی با ۱۲ میلگرد ۱۶ در بال پایین' : 'Isolated flanged RC beam section'}
    direction="ltr"
  >
    <CommonDefs p="d02_120" />
    {/* I/T-shaped flanged concrete beam */}
    <path
      d="M84,38 L276,38 L276,62 L198,62 L198,148 L276,148 L276,184 L84,184 L84,148 L162,148 L162,62 L84,62 Z"
      fill={`url(#d02_120-conc)`}
      stroke="currentColor"
      strokeWidth="2.1"
    />
    {/* Dashed bottom chamfer step line (50 mm) */}
    <line x1="84" y1="158" x2="276" y2="158" stroke="currentColor" strokeOpacity="0.4" strokeDasharray="4 3" />
    {/* 12Φ16@100mm rebar layer */}
    {[98, 113, 128, 143, 158, 173, 188, 203, 218, 233, 248, 263].map((cx) => (
      <circle key={cx} cx={cx} cy={170} r={2.8} fill={FORCE_BLUE} />
    ))}
    {/* Dimensions */}
    <DimLine p="d02_120" x1={84} y1={22} x2={276} y2={22} label="1200" lx={180} ly={11} />
    <DimLine p="d02_120" x1={66} y1={38} x2={66} y2={62} label="150" lx={46} ly={50} />
    <DimLine p="d02_120" x1={66} y1={62} x2={66} y2={148} label="700" lx={46} ly={105} />
    <DimLine p="d02_120" x1={66} y1={148} x2={66} y2={184} label="130" lx={46} ly={166} />
    <DimLine p="d02_120" x1={162} y1={106} x2={198} y2={106} label="200" lx={180} ly={96} />
    <DimLine p="d02_120" x1={294} y1={170} x2={294} y2={184} label="65" lx={312} ly={177} />
    <DimLine p="d02_120" x1={84} y1={198} x2={276} y2={198} label="1200" lx={180} ly={210} />
    <text x="276" y="141" textAnchor="end" className="fill-current text-[10px] font-bold">50</text>
    {/* Rebar label */}
    <line x1="266" y1="173" x2="294" y2="202" stroke={FORCE_BLUE} strokeWidth="1.2" />
    <text x="298" y="214" className="fill-[#0066D6] text-[11px] font-extrabold dark:fill-[#64B5FF]">12Φ16@100mm</text>
  </svg>
);

/** Q129 (p.30): Boussinesq point load P on elastic half-space, stress σ_z at depth z. */
const DesignQ129Boussinesq: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 155"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'بار متمرکز P در سطح خاک الاستیک و تنش قائم σz در عمق z' : 'Boussinesq point load P and vertical stress sigma_z at depth z'}
    direction="ltr"
  >
    <CommonDefs p="d02_129" />
    {/* Ground surface */}
    <line x1="28" y1="54" x2="232" y2="54" stroke="currentColor" strokeWidth="2.1" />
    {/* Point load P */}
    <line x1="128" y1="14" x2="128" y2="52" stroke={FORCE_RED} strokeWidth="2.4" markerEnd="url(#d02_129-arr-r)" />
    <text x="142" y="34" className="fill-[#DC2626] text-[14px] font-extrabold italic dark:fill-[#F87171]">P</text>
    {/* Vertical line to depth z */}
    <line x1="128" y1="54" x2="128" y2="128" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 3" />
    <circle cx="128" cy="128" r={3.5} fill={FORCE_BLUE} />
    <text x="138" y="132" className="fill-[#0066D6] text-[14px] font-extrabold dark:fill-[#64B5FF]">σ_z</text>
    <DimLine p="d02_129" x1={88} y1={54} x2={88} y2={128} label={fa ? 'عمق z' : 'Depth z'} lx={56} ly={92} />
    {/* Soil modulus & Poisson labels */}
    <rect x="234" y="64" width="136" height="68" rx="9" fill="#F8FAFC" className="dark:fill-[#13314B]" stroke="currentColor" strokeOpacity="0.22" />
    <text x="302" y="88" textAnchor="middle" className="fill-current text-[11.5px] font-bold">
      {fa ? 'مدول الاستیک = E' : 'Modulus = E'}
    </text>
    <text x="302" y="114" textAnchor="middle" className="fill-current text-[11.5px] font-bold">
      {fa ? 'ضریب پواسون = ν' : 'Poisson ratio = ν'}
    </text>
  </svg>
);

export function renderDesign1402Diagram(
  diagramId: string | undefined,
  fa: boolean
): React.ReactNode | null {
  switch (diagramId) {
    case '1402_q104_tsec':
      return <DesignQ104TSection fa={fa} />;
    case '1402_q105_box':
      return <DesignQ105FilledBox fa={fa} />;
    case '1402_q108_coped':
      return <DesignQ108CopedBeam fa={fa} />;
    case '1402_q110_weld':
      return <DesignQ110ChannelWeld fa={fa} />;
    case '1402_q112_wall':
      return <DesignQ112ShearWall fa={fa} />;
    case '1402_q114_slab':
      return <DesignQ114SlabOpening fa={fa} />;
    case '1402_q115_torsion':
      return <DesignQ115TorsionInteraction fa={fa} />;
    case '1402_q116_hollow':
      return <DesignQ116HollowSection fa={fa} />;
    case '1402_q117_cutoff':
      return <DesignQ117CutoffBeam fa={fa} />;
    case '1402_q118_beam':
      return <DesignQ118BeamSection fa={fa} />;
    case '1402_q119_opening':
      return <DesignQ119BeamOpening fa={fa} />;
    case '1402_q120_flange':
      return <DesignQ120FlangedBeam fa={fa} />;
    case '1402_q129_boussinesq':
      return <DesignQ129Boussinesq fa={fa} />;
    default:
      return null;
  }
}
