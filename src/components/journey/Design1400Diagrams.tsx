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
    <pattern id={`${p}-conc`} width="10" height="10" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="3" r="0.9" fill="currentColor" fillOpacity="0.3" />
      <circle cx="7" cy="7" r="1.0" fill="currentColor" fillOpacity="0.25" />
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
    <marker id={`${p}-arr-k`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.85" />
    </marker>
    <marker id={`${p}-arr-d`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.7" />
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
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeOpacity="0.68" strokeWidth="1.15" markerStart={`url(#${p}-arr-d)`} markerEnd={`url(#${p}-arr-d)`} />
    <text x={lx ?? (x1 + x2) / 2} y={ly ?? (y1 + y2) / 2} textAnchor="middle" dominantBaseline="middle" className="fill-current text-[10.8px] font-bold">
      {label}
    </text>
  </g>
);

const PinSupport: React.FC<{ p: string; cx: number; cy: number }> = ({ p, cx, cy }) => (
  <g>
    <polygon points={`${cx},${cy} ${cx - 8},${cy + 12} ${cx + 8},${cy + 12}`} fill="none" stroke="currentColor" strokeWidth="1.7" />
    <circle cx={cx} cy={cy} r={2.8} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.4" />
    <line x1={cx - 13} y1={cy + 12} x2={cx + 13} y2={cy + 12} stroke="currentColor" strokeWidth="1.5" />
    <rect x={cx - 13} y={cy + 12} width={26} height={6} fill={`url(#${p}-gnd)`} />
  </g>
);

/** Q106 (p.23): Concrete-encased composite steel box column cross-section. */
const DesignQ106Comp: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 260 150" className="mx-auto h-auto w-full max-w-[260px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع مختلط فولادی پرشده با بتن' : 'Concrete-filled composite steel box section'} direction="ltr">
    <CommonDefs p="d00_106" />
    <rect x={80} y={24} width={100} height={100} fill="url(#d00_106-conc)" stroke="currentColor" strokeWidth="3.5" />
    <rect x={88} y={32} width={84} height={84} fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
    {[[94, 38], [166, 38], [94, 110], [166, 110]].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={3} fill="currentColor" />
    ))}
    <text x={130} y={140} textAnchor="middle" className="fill-current text-[10.5px] font-bold">{fa ? 'مقطع مختلط (فولاد + بتن + آرماتور)' : 'Composite (Steel + Concrete + Rebar)'}</text>
  </svg>
);

/** Q109 (p.24): Steel column braced perpendicular to plane at A and B. */
const DesignQ109Col: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 205" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'ستون با مهار خارج از صفحه در نقاط A و B' : 'Steel column braced out-of-plane at A and B'} direction="ltr">
    <CommonDefs p="d00_109" />
    {/* Elevation */}
    <line x1={134} y1={32} x2={134} y2={138} stroke="currentColor" strokeWidth="2.6" />
    <PinSupport p="d00_109" cx={134} cy={138} />
    {/* Top guided pin */}
    <circle cx={134} cy={32} r={3.5} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.5" />
    <line x1={120} y1={32} x2={120} y2={44} stroke="currentColor" strokeWidth="1.5" />
    <rect x={112} y={24} width={8} height={22} fill="url(#d00_109-gnd)" />
    {/* Bracing ticks at A & B */}
    <line x1={126} y1={52} x2={142} y2={52} stroke={FORCE_BLUE} strokeWidth="1.8" />
    <text x={154} y={55} fill={FORCE_BLUE} className="text-[11px] font-extrabold">A</text>
    <line x1={126} y1={118} x2={142} y2={118} stroke={FORCE_BLUE} strokeWidth="1.8" />
    <text x={154} y={121} fill={FORCE_BLUE} className="text-[11px] font-extrabold">B</text>
    <line x1={134} y1={8} x2={134} y2={26} stroke={FORCE_RED} strokeWidth="2" markerEnd="url(#d00_109-arr-r)" />
    <DimLine p="d00_109" x1={88} y1={32} x2={88} y2={52} label="L/6" lx={66} ly={42} />
    <DimLine p="d00_109" x1={88} y1={52} x2={88} y2={118} label="2L/3" lx={64} ly={85} />
    <DimLine p="d00_109" x1={88} y1={118} x2={88} y2={138} label="L/6" lx={66} ly={128} />
    {/* Cross section bottom */}
    <rect x={102} y={168} width={64} height={26} fill="none" stroke="currentColor" strokeWidth="2.4" />
    <line x1={134} y1={181} x2={174} y2={181} stroke="currentColor" strokeWidth="1.1" markerEnd="url(#d00_109-arr-k)" />
    <line x1={134} y1={181} x2={134} y2={155} stroke="currentColor" strokeWidth="1.1" markerEnd="url(#d00_109-arr-k)" />
    <text x={180} y={183} className="fill-current text-[10px] font-bold italic">x</text>
    <text x={142} y={158} className="fill-current text-[10px] font-bold italic">y</text>
  </svg>
);

/** Q110 (p.24): Buckling frame A-B-C-D (AB rigid, BC & BD elastic). */
const DesignQ110Frame: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 300 185" className="mx-auto h-auto w-full max-w-[300px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'سازه ABCD برای محاسبه بار بحرانی Pcr' : 'Frame ABCD for critical buckling load Pcr'} direction="ltr">
    <CommonDefs p="d00_110" />
    <rect x={110} y={40} width={8} height={66} fill="currentColor" />
    <line x1={114} y1={106} x2={114} y2={162} stroke="currentColor" strokeWidth="2.4" />
    <line x1={114} y1={106} x2={184} y2={106} stroke="currentColor" strokeWidth="2.4" />
    <line x1={100} y1={162} x2={128} y2={162} stroke="currentColor" strokeWidth="2.2" />
    <rect x={100} y={162} width={28} height={7} fill="url(#d00_110-gnd)" />
    <PinSupport p="d00_110" cx={184} cy={106} />
    <line x1={114} y1={10} x2={114} y2={38} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#d00_110-arr-r)" />
    <text x={94} y={24} fill={FORCE_RED} className="text-[11.5px] font-extrabold">Pcr</text>
    <text x={96} y={46} textAnchor="end" className="fill-current text-[11px] font-extrabold">A</text>
    <text x={96} y={110} textAnchor="end" className="fill-current text-[11px] font-extrabold">B</text>
    <text x={96} y={160} textAnchor="end" className="fill-current text-[11px] font-extrabold">C</text>
    <text x={198} y={102} className="fill-current text-[11px] font-extrabold">D</text>
    <text x={132} y={74} className="fill-current text-[10.8px] font-bold">L ({fa ? 'صلب' : 'Rigid'})</text>
    <text x={82} y={136} textAnchor="end" className="fill-current text-[10.5px] font-bold">L, EI</text>
    <text x={149} y={124} textAnchor="middle" className="fill-current text-[10.5px] font-bold">L, EI</text>
  </svg>
);

/** Q111 (p.25): Double fillet weld connection under eccentric load P. */
const DesignQ111Weld: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 160" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'اتصال جوشی تحت بار خارج از محور P' : 'Fillet-welded connection under eccentric load P'} direction="ltr">
    <CommonDefs p="d00_111" />
    <rect x={44} y={32} width={86} height={110} fill="none" stroke="currentColor" strokeWidth="1.5" />
    <rect x={108} y={58} width={154} height={58} fill={STEEL_GRAY} fillOpacity="0.14" stroke="currentColor" strokeWidth="1.7" />
    {/* Top & bottom fillet welds */}
    <rect x={108} y={52} width={66} height={6} fill={FORCE_BLUE} fillOpacity="0.45" stroke={FORCE_BLUE} strokeWidth="1.1" />
    <rect x={108} y={116} width={66} height={6} fill={FORCE_BLUE} fillOpacity="0.45" stroke={FORCE_BLUE} strokeWidth="1.1" />
    {/* Load P */}
    <line x1={262} y1={24} x2={262} y2={56} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#d00_111-arr-r)" />
    <text x={274} y={38} fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
    {/* Dims */}
    <DimLine p="d00_111" x1={108} y1={16} x2={174} y2={16} label="a" ly={6} />
    <DimLine p="d00_111" x1={174} y1={16} x2={262} y2={16} label="1.5a" ly={6} />
    <DimLine p="d00_111" x1={88} y1={58} x2={88} y2={116} label="a" lx={72} ly={87} />
  </svg>
);

/** Q112 (p.25): Staggered bolted tension plate comparing failure lines (1) and (2). */
const DesignQ112Net: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 185" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'ورق کششی پیچ‌دار با مسیرهای گسیختگی ۱ و ۲' : 'Bolted tension plate comparing rupture lines 1 and 2'} direction="ltr">
    <CommonDefs p="d00_112" />
    <rect x={92} y={24} width={142} height={96} fill={STEEL_GRAY} fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
    {/* Staggered bolts */}
    {[[148, 48], [130, 72], [148, 72], [166, 72], [148, 96]].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={3.5} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.4" />
    ))}
    <line x1={234} y1={72} x2={288} y2={72} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#d00_112-arr-r)" />
    <text x={296} y={74} fill={FORCE_RED} className="text-[11.5px] font-extrabold">Tu</text>
    {/* Spacing labels */}
    <DimLine p="d00_112" x1={70} y1={24} x2={70} y2={48} label="g" lx={56} ly={36} />
    <DimLine p="d00_112" x1={70} y1={48} x2={70} y2={72} label="g" lx={56} ly={60} />
    <DimLine p="d00_112" x1={70} y1={72} x2={70} y2={96} label="g" lx={56} ly={84} />
    <DimLine p="d00_112" x1={70} y1={96} x2={70} y2={120} label="g" lx={56} ly={108} />
    <text x={148} y={132} textAnchor="middle" className="fill-current text-[9.5px] font-bold">g/2 | g/2</text>
    {/* Failure path sketches */}
    <polyline points="118,144 118,176" fill="none" stroke={FORCE_BLUE} strokeWidth="1.6" />
    <circle cx={118} cy={150} r={2.2} fill={FORCE_BLUE} />
    <circle cx={118} cy={160} r={2.2} fill={FORCE_BLUE} />
    <circle cx={118} cy={170} r={2.2} fill={FORCE_BLUE} />
    <text x={118} y={140} textAnchor="middle" fill={FORCE_BLUE} className="text-[9px] font-bold">{fa ? 'مقطع (۱)' : 'Path (1)'}</text>
    <polyline points="208,144 208,150 198,160 208,170 208,176" fill="none" stroke={FORCE_RED} strokeWidth="1.6" />
    <circle cx={208} cy={150} r={2.2} fill={FORCE_RED} />
    <circle cx={198} cy={160} r={2.2} fill={FORCE_RED} />
    <circle cx={208} cy={170} r={2.2} fill={FORCE_RED} />
    <text x={208} y={140} textAnchor="middle" fill={FORCE_RED} className="text-[9px] font-bold">{fa ? 'مقطع (۲)' : 'Path (2)'}</text>
  </svg>
);

/** Q113 (p.25): Single equal-leg angle showing geometric (x, y) and principal (w, z) axes. */
const DesignQ113Angle: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 135" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'نبشی تک با محورهای هندسی x,y و محورهای اصلی w,z' : 'Single angle with geometric axes x,y and principal axes w,z'} direction="ltr">
    <CommonDefs p="d00_113" />
    {/* Left: x, y */}
    <path d="M68,26 L78,26 L78,94 L126,94 L126,104 L68,104 Z" fill="url(#d00_113-hatch)" stroke="currentColor" strokeWidth="1.6" />
    <line x1={48} y1={78} x2={132} y2={78} stroke={FORCE_BLUE} strokeWidth="1.3" strokeDasharray="4,2" />
    <line x1={90} y1={18} x2={90} y2={116} stroke={FORCE_BLUE} strokeWidth="1.3" strokeDasharray="4,2" />
    <text x={136} y={80} fill={FORCE_BLUE} className="text-[11px] font-extrabold italic">x</text>
    <text x={90} y={12} textAnchor="middle" fill={FORCE_BLUE} className="text-[11px] font-extrabold italic">y</text>
    {/* Right: w, z */}
    <path d="M204,32 L268,32 L268,42 L214,42 L214,98 L204,98 Z" fill="url(#d00_113-hatch)" stroke="currentColor" strokeWidth="1.6" />
    <line x1={192} y1={24} x2={266} y2={98} stroke={FORCE_RED} strokeWidth="1.3" strokeDasharray="4,2" />
    <line x1={196} y1={84} x2={262} y2={18} stroke={FORCE_RED} strokeWidth="1.3" strokeDasharray="4,2" />
    <text x={268} y={106} fill={FORCE_RED} className="text-[11px] font-extrabold italic">w</text>
    <text x={266} y={16} fill={FORCE_RED} className="text-[11px] font-extrabold italic">z</text>
  </svg>
);

/** Q114 (p.26): Pinned-base steel portal frame abcd (3 m × 3 m) under lateral loads P. */
const DesignQ114Frame2: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 185" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'قاب فولادی abcd تحت بارهای جانبی P' : 'Steel portal frame abcd under lateral loads P'} direction="ltr">
    <CommonDefs p="d00_114" />
    <line x1={108} y1={42} x2={212} y2={42} stroke="currentColor" strokeWidth="3" />
    <line x1={108} y1={42} x2={108} y2={142} stroke="currentColor" strokeWidth="3" />
    <line x1={212} y1={42} x2={212} y2={142} stroke="currentColor" strokeWidth="3" />
    <PinSupport p="d00_114" cx={108} cy={142} />
    <PinSupport p="d00_114" cx={212} cy={142} />
    <line x1={58} y1={42} x2={104} y2={42} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#d00_114-arr-r)" />
    <text x={74} y={32} fill={FORCE_RED} className="text-[11.5px] font-extrabold italic">P</text>
    <line x1={212} y1={42} x2={258} y2={42} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#d00_114-arr-r)" />
    <text x={242} y={32} fill={FORCE_RED} className="text-[11.5px] font-extrabold italic">P</text>
    <text x={94} y={138} className="fill-current text-[11px] font-extrabold">a</text>
    <text x={118} y={56} className="fill-current text-[11px] font-extrabold">b</text>
    <text x={198} y={138} className="fill-current text-[11px] font-extrabold">c</text>
    <text x={198} y={56} className="fill-current text-[11px] font-extrabold">d</text>
    <DimLine p="d00_114" x1={68} y1={42} x2={68} y2={142} label="3 m" lx={46} ly={92} />
    <DimLine p="d00_114" x1={108} y1={168} x2={212} y2={168} label="3 m" ly={180} />
  </svg>
);

/** Q117 (p.26): RC beam section with parabolic compression stress block. */
const DesignQ117RC: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 165" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع بتنی تک‌آرمه با توزیع تنش فشاری سهمی' : 'RC beam section with parabolic compression stress block'} direction="ltr">
    <CommonDefs p="d00_117" />
    {/* Cross section */}
    <rect x={64} y={34} width={76} height={106} fill={STEEL_GRAY} fillOpacity="0.1" stroke="currentColor" strokeWidth="1.7" />
    {[78, 94, 110, 126].map((cx) => (
      <circle key={cx} cx={cx} cy={126} r={3.5} fill="currentColor" />
    ))}
    <text x={102} y={114} textAnchor="middle" className="fill-current text-[10.5px] font-bold">As</text>
    <DimLine p="d00_117" x1={64} y1={20} x2={140} y2={20} label="b = 450 mm" ly={10} />
    <DimLine p="d00_117" x1={42} y1={34} x2={42} y2={126} label="d = 540 mm" lx={16} ly={80} />
    {/* Stress block */}
    <line x1={208} y1={34} x2={208} y2={136} stroke="currentColor" strokeWidth="1.5" />
    <path d="M208,82 Q216,38 248,34 L208,34" fill={FORCE_BLUE} fillOpacity="0.16" stroke={FORCE_BLUE} strokeWidth="1.8" />
    <line x1={246} y1={52} x2={288} y2={52} stroke={FORCE_BLUE} strokeWidth="2" markerEnd="url(#d00_117-arr-b)" />
    <text x={294} y={54} fill={FORCE_BLUE} className="text-[11px] font-extrabold">C = (2/3)fc·bx</text>
    <line x1={208} y1={126} x2={278} y2={126} stroke={FORCE_RED} strokeWidth="2" markerEnd="url(#d00_117-arr-r)" />
    <text x={284} y={128} fill={FORCE_RED} className="text-[11px] font-extrabold">T = As·fy</text>
    <DimLine p="d00_117" x1={186} y1={34} x2={186} y2={82} label="x" lx={174} ly={58} />
    <text x={256} y={24} className="fill-current text-[10px] font-bold">fc</text>
  </svg>
);

/** Q118 (p.27): Critical shear section comparison (الف) direct compression support, (ب) hanger support. */
const DesignQ118Crit: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 155" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقایسه محل مقطع بحرانی برش در حالات الف و ب' : 'Comparison of critical shear section cases (a) and (b)'} direction="ltr">
    <CommonDefs p="d00_118" />
    {/* Case (a): beam resting on support */}
    <text x={96} y={20} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">{fa ? '(الف)' : '(a)'}</text>
    <rect x={44} y={84} width={28} height={54} fill={STEEL_GRAY} fillOpacity="0.18" stroke="currentColor" strokeWidth="1.5" />
    <rect x={44} y={52} width={118} height={28} fill={STEEL_GRAY} fillOpacity="0.1" stroke="currentColor" strokeWidth="1.6" />
    {[78, 96, 114, 132, 150].map((lx) => (
      <line key={lx} x1={lx} y1={52} x2={lx} y2={76} stroke={FORCE_BLUE} strokeWidth="1.4" markerEnd="url(#d00_118-arr-b)" />
    ))}
    {/* Case (b): beam hung from vertical tie/column */}
    <text x={264} y={20} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">{fa ? '(ب)' : '(b)'}</text>
    <polygon points="212,28 212,132 238,132 238,108 318,108 318,86 238,86 238,54" fill={STEEL_GRAY} fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
    <line x1={222} y1={72} x2={222} y2={26} stroke={FORCE_RED} strokeWidth="2.1" markerEnd="url(#d00_118-arr-r)" />
    {[248, 266, 284, 302].map((lx) => (
      <line key={lx} x1={lx} y1={66} x2={lx} y2={84} stroke={FORCE_BLUE} strokeWidth="1.4" markerEnd="url(#d00_118-arr-b)" />
    ))}
  </svg>
);

/** Q121 (p.27): Cantilever RC retaining wall with height h and steel As. */
const DesignQ121Wall: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 280 155" className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'دیوار حائل بتنی طره‌ای با ارتفاع h و آرماتور As' : 'Cantilever RC retaining wall with height h and As'} direction="ltr">
    <CommonDefs p="d00_121" />
    <polygon points="78,124 202,124 202,138 78,138" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <rect x={128} y={32} width={16} height={92} fill="none" stroke="currentColor" strokeWidth="1.8" />
    <line x1={132} y1={36} x2={132} y2={132} stroke={FORCE_RED} strokeWidth="2" />
    <line x1={128} y1={32} x2={68} y2={32} stroke={ACCENT_AMBER} strokeWidth="1.6" />
    <text x={96} y={78} textAnchor="middle" fill={ACCENT_AMBER} className="text-[11px] font-bold">γ = 15 kN/m³</text>
    <DimLine p="d00_121" x1={52} y1={32} x2={52} y2={124} label="h" lx={36} ly={78} />
    <line x1={164} y1={48} x2={136} y2={58} stroke={FORCE_RED} strokeWidth="1.2" markerEnd="url(#d00_121-arr-r)" />
    <text x={172} y={50} fill={FORCE_RED} className="text-[11px] font-extrabold">As</text>
  </svg>
);

/** Q122 (p.28): 6 m × 6 m square footing with column shifted from center (1) to edge (2). */
const DesignQ122Punch: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 280 165" className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'پی منفرد ۶ در ۶ متر با جابه‌جایی ستون از حالت ۱ به ۲' : '6 x 6 m footing with column shifting from center (1) to edge (2)'} direction="ltr">
    <CommonDefs p="d00_122" />
    <rect x={82} y={24} width={108} height={108} fill="none" stroke="currentColor" strokeWidth="1.8" />
    {/* Case 2 edge */}
    <rect x={82} y={66} width={22} height={22} fill="none" stroke={FORCE_RED} strokeWidth="1.6" strokeDasharray="3,2" />
    <text x={93} y={56} textAnchor="middle" fill={FORCE_RED} className="text-[9.5px] font-bold">{fa ? 'حالت (۲)' : 'Case 2'}</text>
    {/* Case 1 center */}
    <rect x={125} y={66} width={22} height={22} fill={FORCE_BLUE} fillOpacity="0.18" stroke={FORCE_BLUE} strokeWidth="1.6" />
    <text x={136} y={56} textAnchor="middle" fill={FORCE_BLUE} className="text-[9.5px] font-bold">{fa ? 'حالت (۱)' : 'Case 1'}</text>
    <line x1={123} y1={77} x2={108} y2={77} stroke="currentColor" strokeWidth="1.3" markerEnd="url(#d00_122-arr-k)" />
    <text x={136} y={102} textAnchor="middle" className="fill-current text-[9.5px] font-bold">0.5 m</text>
    <text x={162} y={78} className="fill-current text-[9.5px] font-bold">0.5 m</text>
    <DimLine p="d00_122" x1={212} y1={24} x2={212} y2={132} label="6 m" lx={234} ly={78} />
    <DimLine p="d00_122" x1={82} y1={146} x2={190} y2={146} label="6 m" ly={158} />
  </svg>
);

/** Q123 (p.28): Circular spiral-reinforced column cross-section (900 mm / 600 mm). */
const DesignQ123Spiral: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 280 165" className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'ستون دایره‌ای با دورپیچ و قطر هسته ۶۰۰ میلی‌متر' : 'Circular spiral column with 600 mm core'} direction="ltr">
    <CommonDefs p="d00_123" />
    <circle cx={140} cy={66} r={52} fill="none" stroke="currentColor" strokeWidth="1.9" />
    <circle cx={140} cy={66} r={34} fill="none" stroke={FORCE_BLUE} strokeWidth="1.6" strokeDasharray="5,2" />
    {Array.from({ length: 8 }).map((_, i) => {
      const ang = (i * Math.PI) / 4;
      return <circle key={i} cx={140 + 27 * Math.cos(ang)} cy={66 + 27 * Math.sin(ang)} r={3.2} fill="currentColor" />;
    })}
    <DimLine p="d00_123" x1={106} y1={128} x2={174} y2={128} label="600 mm" ly={138} />
    <DimLine p="d00_123" x1={88} y1={148} x2={192} y2={148} label="900 mm" ly={158} />
  </svg>
);

/** Q125 (p.28): Bilinear P-M interaction diagram + circular column cross-section. */
const DesignQ125PM: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 165" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'نمودار اندرکنش دوخطی P-M و مقطع دایره‌ای تحت خروج از مرکزیت دومحوره' : 'Bilinear P-M diagram and circular column under biaxial eccentricity'} direction="ltr">
    <CommonDefs p="d00_125" />
    {/* P-M diagram left */}
    <line x1={62} y1={138} x2={178} y2={138} stroke="currentColor" strokeWidth="1.6" markerEnd="url(#d00_125-arr-k)" />
    <line x1={62} y1={138} x2={62} y2={20} stroke="currentColor" strokeWidth="1.6" markerEnd="url(#d00_125-arr-k)" />
    <polyline points="62,36 144,96 62,138" fill={FORCE_BLUE} fillOpacity="0.1" stroke={FORCE_BLUE} strokeWidth="2.1" />
    <line x1={62} y1={96} x2={144} y2={96} stroke="currentColor" strokeOpacity="0.5" strokeDasharray="3,2" />
    <line x1={144} y1={96} x2={144} y2={138} stroke="currentColor" strokeOpacity="0.5" strokeDasharray="3,2" />
    <text x={52} y={38} textAnchor="end" className="fill-current text-[10.5px] font-bold">ΔPb</text>
    <text x={52} y={98} textAnchor="end" className="fill-current text-[10.5px] font-bold">Pb</text>
    <text x={144} y={152} textAnchor="middle" className="fill-current text-[10.5px] font-bold">Mb</text>
    <text x={56} y={14} className="fill-current text-[10.5px] font-extrabold">P</text>
    <text x={186} y={142} className="fill-current text-[10.5px] font-extrabold">M</text>
    {/* Circular column right */}
    <circle cx={268} cy={78} r={42} fill="none" stroke="currentColor" strokeWidth="1.7" />
    <line x1={216} y1={78} x2={322} y2={78} stroke="currentColor" strokeWidth="1.2" markerEnd="url(#d00_125-arr-k)" />
    <line x1={268} y1={128} x2={268} y2={24} stroke="currentColor" strokeWidth="1.2" markerEnd="url(#d00_125-arr-k)" />
    <text x={328} y={80} className="fill-current text-[10.5px] font-bold italic">x</text>
    <text x={256} y={24} className="fill-current text-[10.5px] font-bold italic">y</text>
    {Array.from({ length: 6 }).map((_, i) => {
      const a = (i * Math.PI) / 3 + Math.PI / 6;
      return <circle key={i} cx={268 + 30 * Math.cos(a)} cy={78 + 30 * Math.sin(a)} r={3.2} fill="currentColor" />;
    })}
    <circle cx={286} cy={62} r={3.6} fill={FORCE_RED} />
  </svg>
);

/** Q127 (p.29): Bruckner mass-haul diagram (1500 fill, 1000 cut, 2000 fill). */
const DesignQ127Bruckner: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 165" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'منحنی بروکنر برای حجم عملیات خاکی و فاصله حمل متوسط' : 'Bruckner mass-haul diagram for earthwork volume and average haul'} direction="ltr">
    <CommonDefs p="d00_127" />
    <line x1={52} y1={16} x2={52} y2={146} stroke="currentColor" strokeWidth="1.5" markerStart="url(#d00_127-arr-k)" />
    <line x1={52} y1={88} x2={332} y2={88} stroke="currentColor" strokeWidth="1.5" />
    <polyline points="52,88 92,38 148,38 202,126 248,88 292,30 292,88" fill="none" stroke={FORCE_BLUE} strokeWidth="2.1" />
    <text x={32} y={32} textAnchor="middle" className="fill-current text-[9.5px] font-bold">{fa ? 'خاکریزی' : 'Fill'}</text>
    <text x={32} y={136} textAnchor="middle" className="fill-current text-[9.5px] font-bold">{fa ? 'خاکبرداری' : 'Cut'}</text>
    <text x={92} y={28} textAnchor="middle" className="fill-current text-[9.5px] font-bold">1500</text>
    <text x={148} y={28} textAnchor="middle" className="fill-current text-[9.5px] font-bold">1500</text>
    <text x={202} y={140} textAnchor="middle" className="fill-current text-[9.5px] font-bold">−1000</text>
    <text x={292} y={20} textAnchor="middle" className="fill-current text-[9.5px] font-bold">2000</text>
    <text x={92} y={102} textAnchor="middle" className="fill-current text-[9px] font-bold">+100</text>
    <text x={148} y={102} textAnchor="middle" className="fill-current text-[9px] font-bold">+300</text>
    <text x={202} y={79} textAnchor="middle" className="fill-current text-[9px] font-bold">+500</text>
    <text x={292} y={102} textAnchor="middle" className="fill-current text-[9px] font-bold">+800</text>
  </svg>
);

/** Q129 (p.29): Bruckner mass-haul diagram A-B-C-D-E (minimum average haul distance). */
const DesignQ129Bruckner2: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 155" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'منحنی بروکنر ABCDE برای حداقل فاصله حمل متوسط' : 'Bruckner mass-haul diagram ABCDE'} direction="ltr">
    <CommonDefs p="d00_129" />
    <line x1={52} y1={14} x2={52} y2={140} stroke="currentColor" strokeWidth="1.5" markerStart="url(#d00_129-arr-k)" />
    <line x1={52} y1={72} x2={312} y2={72} stroke="currentColor" strokeWidth="1.5" />
    <polyline points="52,72 132,124 212,72 252,44 292,44 292,72" fill="none" stroke={FORCE_BLUE} strokeWidth="2.1" />
    <line x1={52} y1={44} x2={252} y2={44} stroke="currentColor" strokeOpacity="0.4" strokeDasharray="3,2" />
    <line x1={52} y1={124} x2={132} y2={124} stroke="currentColor" strokeOpacity="0.4" strokeDasharray="3,2" />
    <text x={32} y={44} textAnchor="middle" className="fill-current text-[9.5px] font-bold">500</text>
    <text x={32} y={124} textAnchor="middle" className="fill-current text-[9.5px] font-bold">1000</text>
    <text x={132} y={64} textAnchor="middle" className="fill-current text-[9.5px] font-bold">600</text>
    <text x={212} y={84} textAnchor="middle" className="fill-current text-[9.5px] font-bold">1200</text>
    <text x={292} y={84} textAnchor="middle" className="fill-current text-[9.5px] font-bold">1500</text>
    <text x={60} y={64} className="fill-current text-[10px] font-extrabold">A</text>
    <text x={122} y={84} className="fill-current text-[10px] font-extrabold">B</text>
    <text x={202} y={64} className="fill-current text-[10px] font-extrabold">C</text>
    <text x={242} y={64} className="fill-current text-[10px] font-extrabold">D</text>
    <text x={282} y={64} className="fill-current text-[10px] font-extrabold">E</text>
  </svg>
);

/** Q134 (p.30): Crisp vector table of monthly mean temperatures for Frost Index calculation. */
const DesignQ134Frost: React.FC<DiagramProps> = ({ fa }) => {
  const cols = fa
    ? ['اسفند', 'بهمن', 'دی', 'آذر', 'آبان', 'مهر']
    : ['Esf', 'Bah', 'Dey', 'Azar', 'Aban', 'Mehr'];
  const vals = ['0', '−2', '−7', '−3', '−1.33', '+2'];
  return (
    <svg viewBox="0 0 380 82" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'جدول دمای متوسط ماهانه شش ماه دوم سال' : 'Monthly mean temperatures for the second half of the year'} direction="ltr">
      <rect x={8} y={10} width={364} height={62} rx={6} fill={STEEL_GRAY} fillOpacity="0.06" stroke="currentColor" strokeWidth="1.4" />
      <line x1={8} y1={41} x2={372} y2={41} stroke="currentColor" strokeWidth="1.2" />
      <line x1={116} y1={10} x2={116} y2={72} stroke="currentColor" strokeWidth="1.2" />
      <text x={62} y={26} textAnchor="middle" dominantBaseline="middle" className="fill-current text-[10px] font-extrabold">{fa ? 'شش ماه دوم سال' : 'Month'}</text>
      <text x={62} y={56} textAnchor="middle" dominantBaseline="middle" className="fill-current text-[10px] font-extrabold">{fa ? 'دمای متوسط (°C)' : 'Mean T (°C)'}</text>
      {cols.map((m, i) => {
        const x0 = 116 + i * 42.66;
        return (
          <g key={m}>
            {i > 0 && <line x1={x0} y1={10} x2={x0} y2={72} stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />}
            <text x={x0 + 21.3} y={26} textAnchor="middle" dominantBaseline="middle" className="fill-current text-[10px] font-bold">{m}</text>
            <text x={x0 + 21.3} y={56} textAnchor="middle" dominantBaseline="middle" fill={vals[i].startsWith('−') ? FORCE_BLUE : FORCE_RED} className="text-[10.5px] font-extrabold">{vals[i]}</text>
          </g>
        );
      })}
    </svg>
  );
};

export const renderDesign1400Diagram = (diagramId: string | undefined, fa: boolean): React.ReactNode | null => {
  switch (diagramId) {
    case '1400_q106_comp': return <DesignQ106Comp fa={fa} />;
    case '1400_q109_col': return <DesignQ109Col fa={fa} />;
    case '1400_q110_frame': return <DesignQ110Frame fa={fa} />;
    case '1400_q111_weld': return <DesignQ111Weld fa={fa} />;
    case '1400_q112_net': return <DesignQ112Net fa={fa} />;
    case '1400_q113_angle': return <DesignQ113Angle fa={fa} />;
    case '1400_q114_frame2': return <DesignQ114Frame2 fa={fa} />;
    case '1400_q117_rc': return <DesignQ117RC fa={fa} />;
    case '1400_q118_crit': return <DesignQ118Crit fa={fa} />;
    case '1400_q121_wall': return <DesignQ121Wall fa={fa} />;
    case '1400_q122_punch': return <DesignQ122Punch fa={fa} />;
    case '1400_q123_spiral': return <DesignQ123Spiral fa={fa} />;
    case '1400_q125_pm': return <DesignQ125PM fa={fa} />;
    case '1400_q127_bruckner': return <DesignQ127Bruckner fa={fa} />;
    case '1400_q129_bruckner2': return <DesignQ129Bruckner2 fa={fa} />;
    case '1400_q134_frost': return <DesignQ134Frost fa={fa} />;
    default: return null;
  }
};
