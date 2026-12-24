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
      <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.1" />
    </pattern>
    <pattern id={`${p}-conc`} width="10" height="10" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="3" r="0.8" fill="currentColor" fillOpacity="0.28" />
      <circle cx="7" cy="7" r="0.9" fill="currentColor" fillOpacity="0.24" />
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

const PinSupport: React.FC<{ p: string; cx: number; cy: number }> = ({ p, cx, cy }) => (
  <g>
    <polygon points={`${cx},${cy} ${cx - 8},${cy + 12} ${cx + 8},${cy + 12}`} fill="none" stroke="currentColor" strokeWidth="1.7" />
    <circle cx={cx} cy={cy} r={2.8} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.4" />
    <line x1={cx - 13} y1={cy + 12} x2={cx + 13} y2={cy + 12} stroke="currentColor" strokeWidth="1.5" />
    <rect x={cx - 13} y={cy + 12} width={26} height={6} fill={`url(#${p}-gnd)`} />
  </g>
);

const RollerSupport: React.FC<{ p: string; cx: number; cy: number }> = ({ p, cx, cy }) => (
  <g>
    <polygon points={`${cx},${cy} ${cx - 8},${cy + 9} ${cx + 8},${cy + 9}`} fill="none" stroke="currentColor" strokeWidth="1.7" />
    <circle cx={cx} cy={cy} r={2.8} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.4" />
    <circle cx={cx - 4.5} cy={cy + 12} r={2.2} fill="none" stroke="currentColor" strokeWidth="1.2" />
    <circle cx={cx + 4.5} cy={cy + 12} r={2.2} fill="none" stroke="currentColor" strokeWidth="1.2" />
    <line x1={cx - 13} y1={cy + 15} x2={cx + 13} y2={cy + 15} stroke="currentColor" strokeWidth="1.5" />
    <rect x={cx - 13} y={cy + 15} width={26} height={6} fill={`url(#${p}-gnd)`} />
  </g>
);

const FixedWallV: React.FC<{ p: string; x: number; y1: number; y2: number; side: 'left' | 'right' }> = ({ p, x, y1, y2, side }) => (
  <g>
    <line x1={x} y1={y1} x2={x} y2={y2} stroke="currentColor" strokeWidth="2.2" />
    <rect x={side === 'left' ? x - 9 : x} y={y1} width={9} height={y2 - y1} fill={`url(#${p}-gnd)`} />
  </g>
);

/** Q41 (p.10): 3D thermal bar AB + rigid arm OB + solid cylinder length 2L, radius R. */
const SolidsQ41CylinderBar: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 195" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'سازه سه‌بعدی شامل استوانه توپر، قطعه صلب OB و میله حرارتی AB' : '3D solid cylinder with rigid arm OB and heated bar AB'} direction="ltr">
    <CommonDefs p="s03_41" />
    {/* Solid cylinder */}
    <path d="M122,42 L248,90 A28,36 0 0,1 212,138 L86,90 Z" fill="#94A3B8" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.9" />
    <ellipse cx={230} cy={114} rx={26} ry={34} transform="rotate(24 230 114)" fill="#94A3B8" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.9" />
    {/* Wall hatching behind cylinder */}
    <path d="M74,98 Q78,52 128,36" fill="none" stroke="currentColor" strokeWidth="2" />
    <rect x={76} y={40} width={12} height={46} transform="rotate(22 82 63)" fill={`url(#s03_41-gnd)`} />
    {/* Rigid bar OB */}
    <rect x={110} y={108} width={120} height={8} fill={`url(#s03_41-hatch)`} stroke="currentColor" strokeWidth="1.6" />
    <circle cx={230} cy={112} r={3} fill="currentColor" />
    <text x={236} y={128} className="fill-current text-[12px] font-extrabold">O</text>
    {/* Radius R */}
    <line x1={230} y1={112} x2={252} y2={92} stroke={FORCE_RED} strokeWidth="1.5" markerEnd="url(#s03_41-arr-r)" />
    <text x={234} y={96} className="fill-[#DC2626] text-[12px] font-extrabold italic dark:fill-[#F87171]">R</text>
    {/* Length 2L */}
    <DimLine p="s03_41" x1={124} y1={32} x2={254} y2={82} label="2L" lx={198} ly={48} />
    {/* Vertical bar AB + pin A */}
    <line x1={110} y1={112} x2={110} y2={156} stroke={FORCE_BLUE} strokeWidth="2.8" />
    <circle cx={110} cy={112} r={3.5} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.6" />
    <PinSupport p="s03_41" cx={110} cy={156} />
    <text x={94} y={116} textAnchor="end" className="fill-current text-[12px] font-extrabold">B</text>
    <text x={92} y={160} textAnchor="end" className="fill-current text-[12px] font-extrabold">A</text>
    {/* Coordinate triad */}
    <g transform="translate(186,162)">
      <line x1={0} y1={0} x2={0} y2={-26} stroke="currentColor" strokeWidth="1.3" markerEnd="url(#s03_41-arr-d)" />
      <line x1={0} y1={0} x2={34} y2={0} stroke="currentColor" strokeWidth="1.3" markerEnd="url(#s03_41-arr-d)" />
      <line x1={0} y1={0} x2={-16} y2={16} stroke="currentColor" strokeWidth="1.3" markerEnd="url(#s03_41-arr-d)" />
      <text x={-10} y={-20} className="fill-current text-[10.5px] font-bold italic">z</text>
      <text x={40} y={4} className="fill-current text-[10.5px] font-bold italic">y</text>
      <text x={-26} y={22} className="fill-current text-[10.5px] font-bold italic">x</text>
    </g>
  </svg>
);

/** Q42 (p.10): Rectangular plate under biaxial stresses 100 MPa (tension) & 50 MPa (compression). */
const SolidsQ42BiaxialPlate: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 165" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'ورق مستطیلی تحت تنش‌های دومحوره ۵۰ مگاپاسکال فشاری و ۱۰۰ مگاپاسکال کششی' : 'Rectangular plate under biaxial stresses'} direction="ltr">
    <CommonDefs p="s03_42" />
    <rect x={96} y={54} width={188} height={58} fill={STEEL_GRAY} fillOpacity="0.16" stroke="currentColor" strokeWidth="2.1" />
    {/* Top & bottom tension 100 MPa */}
    {[110, 130, 150, 170, 190, 210, 230, 250, 270].map((x) => (
      <g key={x}>
        <line x1={x} y1={52} x2={x} y2={30} stroke={FORCE_RED} strokeWidth="1.5" markerEnd="url(#s03_42-arr-r)" />
        <line x1={x} y1={114} x2={x} y2={136} stroke={FORCE_RED} strokeWidth="1.5" markerEnd="url(#s03_42-arr-r)" />
      </g>
    ))}
    <text x={190} y={18} textAnchor="middle" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">100 MPa</text>
    <text x={190} y={154} textAnchor="middle" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">100 MPa</text>
    {/* Left & right compression 50 MPa */}
    {[64, 83, 102].map((y) => (
      <g key={y}>
        <line x1={68} y1={y} x2={93} y2={y} stroke={FORCE_BLUE} strokeWidth="1.6" markerEnd="url(#s03_42-arr-b)" />
        <line x1={312} y1={y} x2={287} y2={y} stroke={FORCE_BLUE} strokeWidth="1.6" markerEnd="url(#s03_42-arr-b)" />
      </g>
    ))}
    <text x={60} y={87} textAnchor="end" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">50 MPa</text>
    <text x={320} y={87} textAnchor="start" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">50 MPa</text>
  </svg>
);

/** Q43 (p.11): Simply supported beam with uniform load q, axial ql, triangular section b x b. */
const SolidsQ43TriangularBeam: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 420 140" className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیر دو سر ساده تحت بار گسترده q و محوری ql با مقطع مثلثی' : 'Simply supported beam with uniform and axial load and triangular section'} direction="ltr">
    <CommonDefs p="s03_43" />
    {/* Beam */}
    <rect x={48} y={62} width={172} height={10} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
    <PinSupport p="s03_43" cx={48} cy={72} />
    <RollerSupport p="s03_43" cx={220} cy={72} />
    {/* Uniform load q */}
    <line x1={48} y1={34} x2={220} y2={34} stroke={FORCE_RED} strokeWidth="1.7" />
    {[56, 82, 108, 134, 160, 186, 212].map((x) => (
      <line key={x} x1={x} y1={34} x2={x} y2={59} stroke={FORCE_RED} strokeWidth="1.4" markerEnd="url(#s03_43-arr-r)" />
    ))}
    <text x={36} y={38} textAnchor="end" className="fill-[#DC2626] text-[12px] font-extrabold italic dark:fill-[#F87171]">q</text>
    {/* Axial load ql */}
    <line x1={258} y1={67} x2={224} y2={67} stroke={FORCE_BLUE} strokeWidth="2.2" markerEnd="url(#s03_43-arr-b)" />
    <text x={266} y={71} className="fill-[#0066D6] text-[13px] font-extrabold italic dark:fill-[#64B5FF]">ql</text>
    <DimLine p="s03_43" x1={48} y1={108} x2={220} y2={108} label="l" lx={134} ly={122} />
    {/* Triangular cross-section */}
    <g transform="translate(324,38)">
      <polygon points="36,0 0,68 72,68" fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="2" />
      <DimLine p="s03_43" x1={-16} y1={0} x2={-16} y2={68} label="b" lx={-28} ly={34} />
      <DimLine p="s03_43" x1={0} y1={82} x2={72} y2={82} label="b" lx={36} ly={94} />
    </g>
  </svg>
);

/** Q44 (p.11): Built-up box section made from plates A and channels B. */
const SolidsQ44BuiltUpBox: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 190" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع مرکب متشکل از صفحات A و پروفیل‌های B' : 'Built-up box section from plates A and I-sections B'} direction="ltr">
    <CommonDefs p="s03_44" />
    {/* Top & bottom plates A */}
    <rect x={96} y={40} width={128} height={18} fill={STEEL_GRAY} fillOpacity="0.2" stroke="currentColor" strokeWidth="1.9" />
    <rect x={96} y={138} width={128} height={18} fill={STEEL_GRAY} fillOpacity="0.2" stroke="currentColor" strokeWidth="1.9" />
    <text x={160} y={53} textAnchor="middle" className="fill-current text-[12px] font-extrabold">A</text>
    <text x={160} y={151} textAnchor="middle" className="fill-current text-[12px] font-extrabold">A</text>
    {/* Side vertical webs B (box sides) */}
    <rect x={96} y={58} width={18} height={80} fill={FORCE_BLUE} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
    <rect x={206} y={58} width={18} height={80} fill={FORCE_BLUE} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
    <text x={105} y={102} textAnchor="middle" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">B</text>
    <text x={215} y={102} textAnchor="middle" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">B</text>
    {/* Dimensions b, 4b, b */}
    <DimLine p="s03_44" x1={96} y1={24} x2={114} y2={24} label="b" lx={105} ly={14} />
    <DimLine p="s03_44" x1={114} y1={24} x2={206} y2={24} label="4b" lx={160} ly={14} />
    <DimLine p="s03_44" x1={206} y1={24} x2={224} y2={24} label="b" lx={215} ly={14} />
    <DimLine p="s03_44" x1={74} y1={40} x2={74} y2={58} label="b" lx={58} ly={49} />
    <DimLine p="s03_44" x1={74} y1={58} x2={74} y2={138} label="4b" lx={58} ly={98} />
    <DimLine p="s03_44" x1={74} y1={138} x2={74} y2={156} label="b" lx={58} ly={147} />
  </svg>
);

/** Q45 (p.11): Concentric tube & solid rod with rigid end cap and axial load P. */
const SolidsQ45CompositeRod: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 155" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'لوله و میله هم‌مرکز با درپوش صلب تحت کشش محوری P' : 'Concentric tube and solid rod with rigid cap under pull P'} direction="ltr">
    <CommonDefs p="s03_45" />
    <FixedWallV p="s03_45" x={66} y1={24} y2={126} side="left" />
    {/* Outer tube */}
    <rect x={66} y={40} width={166} height={68} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.9" />
    {/* Inner solid rod */}
    <rect x={66} y={56} width={166} height={36} fill={FORCE_BLUE} fillOpacity="0.2" stroke={FORCE_BLUE} strokeWidth="1.6" />
    {/* Rigid end cap */}
    <rect x={232} y={36} width={16} height={76} fill={`url(#s03_45-hatch)`} stroke="currentColor" strokeWidth="2" />
    {/* Force P */}
    <line x1={248} y1={74} x2={316} y2={74} stroke={FORCE_RED} strokeWidth="2.5" markerEnd="url(#s03_45-arr-r)" />
    <text x={324} y={78} className="fill-[#DC2626] text-[14px] font-extrabold italic dark:fill-[#F87171]">P</text>
    {/* Labels */}
    <text x={148} y={30} textAnchor="middle" className="fill-current text-[12px] font-bold">{fa ? 'لوله' : 'Tube'}</text>
    <text x={148} y={78} textAnchor="middle" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">{fa ? 'میله' : 'Rod'}</text>
    <text x={240} y={24} textAnchor="middle" className="fill-current text-[11px] font-bold">{fa ? 'درپوش' : 'Cap'}</text>
    <DimLine p="s03_45" x1={66} y1={128} x2={232} y2={128} label="50 cm" lx={149} ly={142} />
  </svg>
);

/** Q46 (p.12): Circular reinforced concrete column section with 12 longitudinal bars. */
const SolidsQ46CircColumn: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 260 200" className="mx-auto h-auto w-full max-w-[260px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع دایره‌ای ستون بتنی به قطر ۶۰ سانتی‌متر با ۱۲ میلگرد ۲۰' : 'Circular RC column section with 12 longitudinal bars'} direction="ltr">
    <CommonDefs p="s03_46" />
    <circle cx={130} cy={100} r={74} fill={`url(#s03_46-conc)`} stroke="currentColor" strokeWidth="2.2" />
    <circle cx={130} cy={100} r={60} fill="none" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="4 3" />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i * Math.PI) / 6;
      return <circle key={i} cx={130 + 60 * Math.cos(a)} cy={100 + 60 * Math.sin(a)} r={4.2} fill={FORCE_BLUE} />;
    })}
    <DimLine p="s03_46" x1={56} y1={184} x2={204} y2={184} label="D = 60 cm (r = 25 cm)" lx={130} ly={194} />
  </svg>
);

/** Q47 (p.12): Asymmetric I/H-section with shear center at O. */
const SolidsQ47ShearCenter: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 205" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع نامتقارن I شکل با مرکز برش O' : 'Asymmetric H-section with shear center O'} direction="ltr">
    <CommonDefs p="s03_47" />
    {/* Left flange t1 */}
    <rect x={86} y={62} width={8} height={80} fill={STEEL_GRAY} fillOpacity="0.28" stroke="currentColor" strokeWidth="1.6" />
    {/* Web thickness 0.5 */}
    <rect x={94} y={99} width={118} height={6} fill={STEEL_GRAY} fillOpacity="0.28" stroke="currentColor" strokeWidth="1.4" />
    {/* Right flange t2 */}
    <rect x={212} y={28} width={10} height={148} fill={STEEL_GRAY} fillOpacity="0.28" stroke="currentColor" strokeWidth="1.6" />
    {/* Point O */}
    <circle cx={182} cy={102} r={3.5} fill={FORCE_RED} />
    <text x={182} y={89} textAnchor="middle" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">O</text>
    {/* Dims */}
    <DimLine p="s03_47" x1={62} y1={62} x2={62} y2={102} label="5" lx={48} ly={82} />
    <DimLine p="s03_47" x1={62} y1={102} x2={62} y2={142} label="5" lx={48} ly={122} />
    <DimLine p="s03_47" x1={242} y1={28} x2={242} y2={102} label="10" lx={260} ly={65} />
    <DimLine p="s03_47" x1={242} y1={102} x2={242} y2={176} label="10" lx={260} ly={139} />
    <DimLine p="s03_47" x1={90} y1={190} x2={182} y2={190} label="9" lx={136} ly={182} />
    <DimLine p="s03_47" x1={182} y1={190} x2={217} y2={190} label="3" lx={200} ly={182} />
    <text x={90} y={50} textAnchor="middle" className="fill-current text-[11px] font-bold">t₁</text>
    <text x={217} y={18} textAnchor="middle" className="fill-current text-[11px] font-bold">t₂</text>
    <text x={136} y={92} textAnchor="middle" className="fill-current text-[10.5px] font-bold">0.5</text>
  </svg>
);

/** Q48 (p.12): Rigid bar ABC supported by pin A, thermal rod BD, and threaded rod CE. */
const SolidsQ48NutMechanism: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 190" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'میله صلب ABC با تکیه‌گاه A و میله‌های BD و CE' : 'Rigid bar ABC with rods BD and CE'} direction="ltr">
    <CommonDefs p="s03_48" />
    {/* Rigid bar ABC */}
    <rect x={68} y={66} width={196} height={10} fill={`url(#s03_48-hatch)`} stroke="currentColor" strokeWidth="1.8" />
    <PinSupport p="s03_48" cx={76} cy={76} />
    {/* Rod BD (30 cm) */}
    <rect x={140} y={76} width={10} height={62} fill={FORCE_BLUE} fillOpacity="0.22" stroke={FORCE_BLUE} strokeWidth="1.6" />
    <line x1={124} y1={138} x2={166} y2={138} stroke="currentColor" strokeWidth="2" />
    <rect x={124} y={138} width={42} height={7} fill={`url(#s03_48-gnd)`} />
    {/* Rod CE (50 cm) */}
    <rect x={246} y={60} width={8} height={96} fill={FORCE_RED} fillOpacity="0.22" stroke={FORCE_RED} strokeWidth="1.6" />
    <line x1={228} y1={156} x2={272} y2={156} stroke="currentColor" strokeWidth="2" />
    <rect x={228} y={156} width={44} height={7} fill={`url(#s03_48-gnd)`} />
    {/* Nut at C */}
    <rect x={242} y={54} width={16} height={10} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.6" />
    {/* Labels */}
    <text x={68} y={56} className="fill-current text-[12px] font-extrabold">A</text>
    <text x={145} y={56} textAnchor="middle" className="fill-current text-[12px] font-extrabold">B</text>
    <text x={250} y={44} textAnchor="middle" className="fill-current text-[12px] font-extrabold">C</text>
    <text x={132} y={132} textAnchor="end" className="fill-current text-[12px] font-extrabold">D</text>
    <text x={262} y={148} className="fill-current text-[12px] font-extrabold">E</text>
    {/* Dims */}
    <DimLine p="s03_48" x1={76} y1={170} x2={145} y2={170} label="25 cm" lx={110} ly={182} />
    <DimLine p="s03_48" x1={145} y1={170} x2={250} y2={170} label="40 cm" lx={197} ly={182} />
    <DimLine p="s03_48" x1={176} y1={76} x2={176} y2={138} label="30 cm" lx={202} ly={107} />
    <DimLine p="s03_48" x1={296} y1={66} x2={296} y2={156} label="50 cm" lx={324} ly={111} />
  </svg>
);

/** Q49 (p.13): Fixed-fixed circular shaft with two opposite torques 600 N·m. */
const SolidsQ49FixedShaft: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 400 155" className="mx-auto h-auto w-full max-w-[400px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'میله توپر دایره‌ای بین دو دیوار صلب تحت دو گشتاور پیچشی ۶۰۰ نیوتن‌متر' : 'Fixed-fixed shaft under two 600 N·m torques'} direction="ltr">
    <CommonDefs p="s03_49" />
    <FixedWallV p="s03_49" x={58} y1={22} y2={116} side="left" />
    <FixedWallV p="s03_49" x={342} y1={22} y2={116} side="right" />
    <rect x={58} y={50} width={284} height={38} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="2" />
    {/* Two torque arrows */}
    <path d="M150,42 C138,42 138,96 150,96" fill="none" stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#s03_49-arr-r)" />
    <text x={150} y={32} textAnchor="middle" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">600 N·m</text>
    <path d="M250,42 C238,42 238,96 250,96" fill="none" stroke={FORCE_BLUE} strokeWidth="2.3" markerEnd="url(#s03_49-arr-b)" />
    <text x={250} y={32} textAnchor="middle" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">600 N·m</text>
    {/* Dims */}
    <DimLine p="s03_49" x1={58} y1={128} x2={150} y2={128} label="30 cm" lx={104} ly={142} />
    <DimLine p="s03_49" x1={150} y1={128} x2={250} y2={128} label="30 cm" lx={200} ly={142} />
    <DimLine p="s03_49" x1={250} y1={128} x2={342} y2={128} label="30 cm" lx={296} ly={142} />
  </svg>
);

/** Q50 (p.13): T-shaped thin-walled section with eccentric out-of-plane load at A. */
const SolidsQ50EccentricT: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 280 205" className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع T شکل جدار نازک تحت نیروی عمود بر صفحه در نقطه A' : 'Thin-walled T-section with eccentric load at A'} direction="ltr">
    <CommonDefs p="s03_50" />
    {/* Vertical stem AC */}
    <rect x={96} y={24} width={10} height={148} fill={STEEL_GRAY} fillOpacity="0.25" stroke="currentColor" strokeWidth="1.8" />
    {/* Horizontal leg BD */}
    <rect x={106} y={93} width={86} height={10} fill={STEEL_GRAY} fillOpacity="0.25" stroke="currentColor" strokeWidth="1.8" />
    {/* Load at A */}
    <circle cx={101} cy={28} r={5} fill="#FFFFFF" stroke={FORCE_RED} strokeWidth="2" />
    <circle cx={101} cy={28} r={2} fill={FORCE_RED} />
    <text x={82} y={32} textAnchor="end" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">A</text>
    <text x={82} y={102} textAnchor="end" className="fill-current text-[12px] font-extrabold">B</text>
    <text x={82} y={172} textAnchor="end" className="fill-current text-[12px] font-extrabold">C</text>
    <text x={200} y={102} className="fill-current text-[12px] font-extrabold">D</text>
    {/* Dims */}
    <DimLine p="s03_50" x1={58} y1={24} x2={58} y2={98} label="18" lx={42} ly={61} />
    <DimLine p="s03_50" x1={58} y1={98} x2={58} y2={172} label="18" lx={42} ly={135} />
    <DimLine p="s03_50" x1={101} y1={186} x2={192} y2={186} label="18" lx={146} ly={196} />
    <text x={101} y={14} textAnchor="middle" className="fill-current text-[11px] font-bold">1</text>
    <text x={182} y={84} className="fill-current text-[11px] font-bold">1</text>
  </svg>
);

/** Q51 (p.13): Compound bridge girder with moving excavator load 32 ton (5 m track). */
const SolidsQ51BridgeTruck: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 460 165" className="mx-auto h-auto w-full max-w-[460px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'پل تیر مرکب تحت بار متحرک بیل مکانیکی ۳۲ تنی' : 'Compound bridge girder with moving 32-ton excavator load'} direction="ltr">
    <CommonDefs p="s03_51" />
    {/* Deck */}
    <rect x={44} y={54} width={372} height={8} fill={STEEL_GRAY} fillOpacity="0.28" stroke="currentColor" strokeWidth="1.7" />
    {/* Supports */}
    <PinSupport p="s03_51" cx={64} cy={62} />
    <RollerSupport p="s03_51" cx={154} cy={62} />
    <RollerSupport p="s03_51" cx={306} cy={62} />
    <PinSupport p="s03_51" cx={396} cy={62} />
    {/* Central pier cap & columns */}
    <rect x={198} y={82} width={64} height={14} fill={`url(#s03_51-hatch)`} stroke="currentColor" strokeWidth="1.6" />
    <circle cx={230} cy={70} r={4} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke={FORCE_BLUE} strokeWidth="1.7" />
    <line x1={230} y1={62} x2={230} y2={82} stroke="currentColor" strokeWidth="1.8" />
    <line x1={206} y1={96} x2={206} y2={122} stroke="currentColor" strokeWidth="4" />
    <line x1={254} y1={96} x2={254} y2={122} stroke="currentColor" strokeWidth="4" />
    {/* Point A */}
    <circle cx={218} cy={89} r={3} fill={FORCE_RED} />
    <text x={228} y={92} className="fill-[#DC2626] text-[11px] font-extrabold dark:fill-[#F87171]">A</text>
    {/* Load indicator on deck */}
    <rect x={54} y={32} width={44} height={18} rx="4" fill={ACCENT_AMBER} fillOpacity="0.25" stroke={ACCENT_AMBER} strokeWidth="1.6" />
    <text x={76} y={45} textAnchor="middle" className="fill-[#B45309] text-[10.5px] font-extrabold dark:fill-[#FBBF24]">32 t</text>
    <line x1={104} y1={41} x2={132} y2={41} stroke={ACCENT_AMBER} strokeWidth="1.7" markerEnd="url(#s03_51-arr-d)" />
    {/* Span dims 8 x 5 m */}
    {[44, 90, 136, 182, 230, 278, 324, 370].map((x, idx) => (
      <DimLine key={idx} p="s03_51" x1={x} y1={134} x2={x + 46} y2={134} label="5" lx={x + 23} ly={148} />
    ))}
    <text x={230} y={114} textAnchor="middle" className="fill-current text-[10px] font-bold">2.5 m</text>
  </svg>
);

/** Q52 (p.14): Semicircular two-hinged arch under uniform vertical load w. */
const SolidsQ52SemiArch: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 175" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'قوس نیم‌دایره دوسرمفصل با شعاع R تحت بار گسترده یکنواخت w' : 'Semicircular arch under uniform load w'} direction="ltr">
    <CommonDefs p="s03_52" />
    {/* Semicircular arch */}
    <path d="M84,136 A86,86 0 0,1 256,136" fill="none" stroke="currentColor" strokeWidth="2.8" />
    <PinSupport p="s03_52" cx={84} cy={136} />
    <RollerSupport p="s03_52" cx={256} cy={136} />
    {/* Uniform load w */}
    <line x1={84} y1={24} x2={256} y2={24} stroke={FORCE_RED} strokeWidth="1.8" />
    {[88, 116, 144, 170, 196, 224, 252].map((x) => (
      <line key={x} x1={x} y1={24} x2={x} y2={44} stroke={FORCE_RED} strokeWidth="1.4" markerEnd="url(#s03_52-arr-r)" />
    ))}
    <text x={170} y={14} textAnchor="middle" className="fill-[#DC2626] text-[13px] font-extrabold italic dark:fill-[#F87171]">w</text>
    {/* Radius R */}
    <circle cx={170} cy={136} r={3} fill="currentColor" />
    <line x1={170} y1={136} x2={230} y2={76} stroke={FORCE_BLUE} strokeWidth="1.7" markerEnd="url(#s03_52-arr-b)" />
    <text x={208} y={114} className="fill-[#0066D6] text-[13px] font-extrabold italic dark:fill-[#64B5FF]">R</text>
    <text x={170} y={76} textAnchor="middle" className="fill-current text-[13px] font-extrabold italic">EI</text>
  </svg>
);

/** Q53 (p.14): Fixed-fixed beam with rotation θ at support a. */
const SolidsQ53SupportRotation: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 130" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیر دوسرگیردار ab با چرخش θ در تکیه‌گاه a' : 'Fixed-fixed beam with support rotation theta at a'} direction="ltr">
    <CommonDefs p="s03_53" />
    <FixedWallV p="s03_53" x={76} y1={24} y2={90} side="left" />
    <FixedWallV p="s03_53" x={264} y1={24} y2={90} side="right" />
    <line x1={76} y1={56} x2={264} y2={56} stroke="currentColor" strokeWidth="2.8" />
    {/* CCW rotation theta at a */}
    <path d="M56,42 A22,22 0 0,0 56,72" fill="none" stroke={FORCE_RED} strokeWidth="1.9" markerEnd="url(#s03_53-arr-r)" />
    <text x={42} y={60} textAnchor="end" className="fill-[#DC2626] text-[13px] font-extrabold italic dark:fill-[#F87171]">θ</text>
    <text x={84} y={74} className="fill-current text-[12px] font-extrabold">a</text>
    <text x={256} y={74} textAnchor="end" className="fill-current text-[12px] font-extrabold">b</text>
    <DimLine p="s03_53" x1={76} y1={104} x2={264} y2={104} label="l" lx={170} ly={118} />
  </svg>
);

/** Q54 (p.14): Fixed-hinge-roller beam A-B-C-D with load P at B and end moment M at D. */
const SolidsQ54HingedBeam: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 420 140" className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیر ABCD با مفصل داخلی در C، بار P در B و لنگر M در D' : 'Beam ABCD with internal hinge C, load P, and moment M'} direction="ltr">
    <CommonDefs p="s03_54" />
    <FixedWallV p="s03_54" x={58} y1={28} y2={102} side="left" />
    <rect x={58} y={60} width={300} height={8} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
    <RollerSupport p="s03_54" cx={358} cy={68} />
    {/* Hinge C */}
    <circle cx={258} cy={64} r={4.5} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke={FORCE_BLUE} strokeWidth="1.8" />
    {/* Load P at B */}
    <line x1={158} y1={20} x2={158} y2={58} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#s03_54-arr-r)" />
    <text x={168} y={32} className="fill-[#DC2626] text-[13px] font-extrabold italic dark:fill-[#F87171]">P</text>
    {/* Moment M at D */}
    <path d="M372,46 A20,20 0 0,1 378,76" fill="none" stroke={FORCE_BLUE} strokeWidth="2.1" markerEnd="url(#s03_54-arr-b)" />
    <text x={388} y={64} className="fill-[#0066D6] text-[13px] font-extrabold italic dark:fill-[#64B5FF]">M</text>
    {/* Labels */}
    <text x={68} y={82} className="fill-current text-[12px] font-extrabold">A</text>
    <text x={158} y={82} textAnchor="middle" className="fill-current text-[12px] font-extrabold">B</text>
    <text x={258} y={82} textAnchor="middle" className="fill-current text-[12px] font-extrabold">C</text>
    <text x={346} y={50} textAnchor="middle" className="fill-current text-[12px] font-extrabold">D</text>
    {/* Dims L, L, L */}
    <DimLine p="s03_54" x1={58} y1={112} x2={158} y2={112} label="L" lx={108} ly={126} />
    <DimLine p="s03_54" x1={158} y1={112} x2={258} y2={112} label="L" lx={208} ly={126} />
    <DimLine p="s03_54" x1={258} y1={112} x2={358} y2={112} label="L" lx={308} ly={126} />
  </svg>
);

/** Q55 (p.15): Equilateral triangular truss A-B-C-D-E-F. */
const SolidsQ55ThermalTruss: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 185" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'خرپای متساوی‌الاضلاع با گره‌های A تا F' : 'Equilateral triangular truss A-F'} direction="ltr">
    <CommonDefs p="s03_55" />
    {/* Outer triangle */}
    <polygon points="74,146 246,146 160,26" fill="none" stroke="currentColor" strokeWidth="2.2" />
    {/* Inner triangle B-D-F */}
    <polygon points="160,146 203,86 117,86" fill="none" stroke={FORCE_BLUE} strokeWidth="2" />
    <PinSupport p="s03_55" cx={74} cy={146} />
    <RollerSupport p="s03_55" cx={246} cy={146} />
    {/* Node labels */}
    <text x={58} y={142} textAnchor="end" className="fill-current text-[12px] font-extrabold">A</text>
    <text x={160} y={164} textAnchor="middle" className="fill-current text-[12px] font-extrabold">B</text>
    <text x={262} y={142} className="fill-current text-[12px] font-extrabold">C</text>
    <text x={214} y={86} className="fill-current text-[12px] font-extrabold">D</text>
    <text x={160} y={16} textAnchor="middle" className="fill-current text-[12px] font-extrabold">E</text>
    <text x={106} y={86} textAnchor="end" className="fill-current text-[12px] font-extrabold">F</text>
  </svg>
);

/** Q56 (p.15): Three-span beam A-B-C-D with stiffness I, 2I, I and hinge at C. */
const SolidsQ56ConjugateBeam: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 420 135" className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیر پیوسته ABCD با ممان اینرسی‌های I و 2I و مفصل داخلی' : 'Multi-span beam ABCD for conjugate beam analysis'} direction="ltr">
    <CommonDefs p="s03_56" />
    <rect x={48} y={56} width={324} height={9} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
    {/* Stiffer middle section 2I */}
    <rect x={156} y={54} width={108} height={13} fill={FORCE_BLUE} fillOpacity="0.16" stroke={FORCE_BLUE} strokeWidth="1.5" />
    <PinSupport p="s03_56" cx={48} cy={65} />
    <RollerSupport p="s03_56" cx={156} cy={65} />
    <RollerSupport p="s03_56" cx={372} cy={65} />
    {/* Uniform load on AB */}
    {[56, 76, 96, 116, 136, 152].map((x) => (
      <line key={x} x1={x} y1={28} x2={x} y2={53} stroke={FORCE_RED} strokeWidth="1.4" markerEnd="url(#s03_56-arr-r)" />
    ))}
    <line x1={52} y1={28} x2={156} y2={28} stroke={FORCE_RED} strokeWidth="1.6" />
    {/* Point load at C */}
    <line x1={264} y1={20} x2={264} y2={53} stroke={FORCE_RED} strokeWidth="2.1" markerEnd="url(#s03_56-arr-r)" />
    {/* Labels */}
    <text x={48} y={48} textAnchor="middle" className="fill-current text-[12px] font-extrabold">A</text>
    <text x={166} y={48} className="fill-current text-[12px] font-extrabold">B</text>
    <text x={264} y={84} textAnchor="middle" className="fill-current text-[12px] font-extrabold">C</text>
    <text x={372} y={48} textAnchor="middle" className="fill-current text-[12px] font-extrabold">D</text>
    <text x={102} y={86} textAnchor="middle" className="fill-current text-[11.5px] font-bold italic">I</text>
    <text x={210} y={86} textAnchor="middle" className="fill-[#0066D6] text-[11.5px] font-extrabold italic dark:fill-[#64B5FF]">2I</text>
    <text x={318} y={86} textAnchor="middle" className="fill-current text-[11.5px] font-bold italic">I</text>
  </svg>
);

/** Q57 (p.15): Antisymmetric stepped/inclined frame A-B-C-D-E with uniform load on BD. */
const SolidsQ57SymFrame: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 205" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'قاب مایل متقارن دورانی ABCDE تحت بار گسترده روی BD' : 'Point-symmetric inclined frame ABCDE'} direction="ltr">
    <CommonDefs p="s03_57" />
    {/* Frame polyline A-B-C-D-E */}
    <polyline points="72,148 136,88 228,88 292,28" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
    <PinSupport p="s03_57" cx={72} cy={148} />
    <PinSupport p="s03_57" cx={292} cy={28} />
    {/* Uniform load on BD */}
    <line x1={136} y1={58} x2={228} y2={58} stroke={FORCE_RED} strokeWidth="1.7" />
    {[140, 158, 176, 194, 212, 226].map((x) => (
      <line key={x} x1={x} y1={58} x2={x} y2={85} stroke={FORCE_RED} strokeWidth="1.4" markerEnd="url(#s03_57-arr-r)" />
    ))}
    {/* Center point C */}
    <circle cx={182} cy={88} r={3.5} fill={FORCE_BLUE} />
    {/* Labels */}
    <text x={58} y={146} textAnchor="end" className="fill-current text-[12px] font-extrabold">A</text>
    <text x={130} y={106} textAnchor="end" className="fill-current text-[12px] font-extrabold">B</text>
    <text x={182} y={106} textAnchor="middle" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">C</text>
    <text x={236} y={106} className="fill-current text-[12px] font-extrabold">D</text>
    <text x={306} y={32} className="fill-current text-[12px] font-extrabold">E</text>
    {/* Dims a, a, a, a and b, b */}
    <DimLine p="s03_57" x1={72} y1={178} x2={136} y2={178} label="a" lx={104} ly={191} />
    <DimLine p="s03_57" x1={136} y1={178} x2={182} y2={178} label="a" lx={159} ly={191} />
    <DimLine p="s03_57" x1={182} y1={178} x2={228} y2={178} label="a" lx={205} ly={191} />
    <DimLine p="s03_57" x1={228} y1={178} x2={292} y2={178} label="a" lx={260} ly={191} />
    <DimLine p="s03_57" x1={328} y1={28} x2={328} y2={88} label="b" lx={344} ly={58} />
    <DimLine p="s03_57" x1={328} y1={88} x2={328} y2={148} label="b" lx={344} ly={118} />
  </svg>
);

/** Q58 (p.16): Overhanging beam A-B-C with 6 kN/m on first 2 m and 18 kN at C. */
const SolidsQ58MomentArea: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 400 140" className="mx-auto h-auto w-full max-w-[400px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیر کنسول‌دار ABC با بار گسترده ۶ کیلونیوتن بر متر و بار متمرکز ۱۸ کیلونیوتن' : 'Overhanging beam ABC for moment-area theorem'} direction="ltr">
    <CommonDefs p="s03_58" />
    <rect x={54} y={56} width={286} height={8} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
    <PinSupport p="s03_58" cx={54} cy={64} />
    <RollerSupport p="s03_58" cx={218} cy={64} />
    {/* Uniform load 6 kN/m on 2 m */}
    <line x1={54} y1={28} x2={136} y2={28} stroke={FORCE_RED} strokeWidth="1.7" />
    {[60, 80, 100, 120, 136].map((x) => (
      <line key={x} x1={x} y1={28} x2={x} y2={53} stroke={FORCE_RED} strokeWidth="1.4" markerEnd="url(#s03_58-arr-r)" />
    ))}
    <text x={95} y={16} textAnchor="middle" className="fill-[#DC2626] text-[11.5px] font-extrabold dark:fill-[#F87171]">6 kN/m</text>
    {/* Tip load 18 kN at C */}
    <line x1={340} y1={22} x2={340} y2={53} stroke={FORCE_BLUE} strokeWidth="2.3" markerEnd="url(#s03_58-arr-b)" />
    <text x={340} y={12} textAnchor="middle" className="fill-[#0066D6] text-[11.5px] font-extrabold dark:fill-[#64B5FF]">18 kN</text>
    {/* Labels */}
    <text x={42} y={54} textAnchor="end" className="fill-current text-[12px] font-extrabold">A</text>
    <text x={218} y={48} textAnchor="middle" className="fill-current text-[12px] font-extrabold">B</text>
    <text x={352} y={64} className="fill-current text-[12px] font-extrabold">C</text>
    {/* Dims 2 m, 2 m, 3 m */}
    <DimLine p="s03_58" x1={54} y1={106} x2={136} y2={106} label="2 m" lx={95} ly={120} />
    <DimLine p="s03_58" x1={136} y1={106} x2={218} y2={106} label="2 m" lx={177} ly={120} />
    <DimLine p="s03_58" x1={218} y1={106} x2={340} y2={106} label="3 m" lx={279} ly={120} />
  </svg>
);

/** Q59 (p.16): Beam A-B-C supported by diagonal strut BD under tip load P. */
const SolidsQ59DiagonalStrut: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 185" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیر ABC با عضو مایل BD و بار متمرکز P در انتهای C' : 'Beam ABC with diagonal strut BD and load P at C'} direction="ltr">
    <CommonDefs p="s03_59" />
    {/* Horizontal beam AC */}
    <line x1={68} y1={128} x2={244} y2={128} stroke="currentColor" strokeWidth="3.2" />
    {/* Diagonal strut BD */}
    <line x1={156} y1={128} x2={244} y2={34} stroke={FORCE_BLUE} strokeWidth="3.2" />
    <PinSupport p="s03_59" cx={68} cy={128} />
    <FixedWallV p="s03_59" x={244} y1={16} y2={54} side="right" />
    {/* Load P at C */}
    <line x1={244} y1={128} x2={244} y2={166} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#s03_59-arr-r)" />
    <text x={256} y={156} className="fill-[#DC2626] text-[13px] font-extrabold italic dark:fill-[#F87171]">P</text>
    {/* Labels */}
    <text x={68} y={114} textAnchor="middle" className="fill-current text-[12px] font-extrabold">A</text>
    <text x={156} y={148} textAnchor="middle" className="fill-current text-[12px] font-extrabold">B</text>
    <text x={254} y={124} className="fill-current text-[12px] font-extrabold">C</text>
    <text x={232} y={26} textAnchor="end" className="fill-current text-[12px] font-extrabold">D</text>
    {/* Dims */}
    <DimLine p="s03_59" x1={68} y1={164} x2={156} y2={164} label="L" lx={112} ly={176} />
    <DimLine p="s03_59" x1={156} y1={164} x2={244} y2={164} label="L" lx={200} ly={176} />
    <DimLine p="s03_59" x1={292} y1={34} x2={292} y2={128} label="4/3 L" lx={318} ly={81} />
  </svg>
);

/** Q60 (p.16): Propped cantilever beam A-B-C with settlement Δ at A and load P at B. */
const SolidsQ60ProppedSettlement: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 135" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیر یک‌سرگیردار یک‌سرمفصل ABC با بار P در B و نشست تکیه‌گاه A' : 'Propped cantilever beam with settlement at A'} direction="ltr">
    <CommonDefs p="s03_60" />
    <FixedWallV p="s03_60" x={66} y1={22} y2={98} side="left" />
    <rect x={66} y={56} width={250} height={8} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
    <RollerSupport p="s03_60" cx={316} cy={64} />
    {/* Load P at B */}
    <line x1={232} y1={18} x2={232} y2={54} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#s03_60-arr-r)" />
    <text x={244} y={32} className="fill-[#DC2626] text-[13px] font-extrabold italic dark:fill-[#F87171]">P</text>
    {/* Labels */}
    <text x={78} y={80} className="fill-current text-[12px] font-extrabold">A</text>
    <text x={232} y={80} textAnchor="middle" className="fill-current text-[12px] font-extrabold">B</text>
    <text x={316} y={48} textAnchor="middle" className="fill-current text-[12px] font-extrabold">C</text>
    {/* Dims 2L, L */}
    <DimLine p="s03_60" x1={66} y1={108} x2={232} y2={108} label="2L" lx={149} ly={122} />
    <DimLine p="s03_60" x1={232} y1={108} x2={316} y2={108} label="L" lx={274} ly={122} />
  </svg>
);

export function renderSolids1403Diagram(
  diagramId: string | undefined,
  fa: boolean
): React.ReactNode | null {
  switch (diagramId) {
    case '1403_q41_cyl':
      return <SolidsQ41CylinderBar fa={fa} />;
    case '1403_q42_plate':
      return <SolidsQ42BiaxialPlate fa={fa} />;
    case '1403_q43_trib':
      return <SolidsQ43TriangularBeam fa={fa} />;
    case '1403_q44_box':
      return <SolidsQ44BuiltUpBox fa={fa} />;
    case '1403_q45_rod':
      return <SolidsQ45CompositeRod fa={fa} />;
    case '1403_q46_col':
      return <SolidsQ46CircColumn fa={fa} />;
    case '1403_q47_sc':
      return <SolidsQ47ShearCenter fa={fa} />;
    case '1403_q48_nut':
      return <SolidsQ48NutMechanism fa={fa} />;
    case '1403_q49_shaft':
      return <SolidsQ49FixedShaft fa={fa} />;
    case '1403_q50_ecc':
      return <SolidsQ50EccentricT fa={fa} />;
    case '1403_q51_bridge':
      return <SolidsQ51BridgeTruck fa={fa} />;
    case '1403_q52_arch':
      return <SolidsQ52SemiArch fa={fa} />;
    case '1403_q53_rot':
      return <SolidsQ53SupportRotation fa={fa} />;
    case '1403_q54_hinge':
      return <SolidsQ54HingedBeam fa={fa} />;
    case '1403_q55_truss':
      return <SolidsQ55ThermalTruss fa={fa} />;
    case '1403_q56_conj':
      return <SolidsQ56ConjugateBeam fa={fa} />;
    case '1403_q57_sym':
      return <SolidsQ57SymFrame fa={fa} />;
    case '1403_q58_ma':
      return <SolidsQ58MomentArea fa={fa} />;
    case '1403_q59_strut':
      return <SolidsQ59DiagonalStrut fa={fa} />;
    case '1403_q60_prop':
      return <SolidsQ60ProppedSettlement fa={fa} />;
    default:
      return null;
  }
}
