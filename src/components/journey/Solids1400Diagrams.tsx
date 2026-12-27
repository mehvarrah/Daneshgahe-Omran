import React from 'react';
import type { ArshadChoice } from '../../data/arshad/arshad_1264_exams';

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
      <line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeOpacity="0.34" strokeWidth="1.2" />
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

/** Q46 (p.9): Rectangular cross-section with outer quarters hatched around N.A. */
const SolidsQ46Rect: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 280 185" className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع مستطیلی با نواحی هاشورخورده بالا و پایین' : 'Rectangular section with hatched outer quarters'} direction="ltr">
    <CommonDefs p="s00_46" />
    <rect x={92} y={24} width={96} height={128} fill="none" stroke="currentColor" strokeWidth="1.8" />
    <rect x={92} y={24} width={96} height={32} fill="url(#s00_46-hatch)" stroke="currentColor" strokeWidth="1.4" />
    <rect x={92} y={120} width={96} height={32} fill="url(#s00_46-hatch)" stroke="currentColor" strokeWidth="1.4" />
    <line x1={58} y1={88} x2={220} y2={88} stroke={FORCE_BLUE} strokeWidth="1.4" strokeDasharray="5,3" />
    <text x={232} y={88} dominantBaseline="middle" fill={FORCE_BLUE} className="text-[11px] font-extrabold">N.A.</text>
    {[24, 56, 88, 120].map((y, i) => (
      <DimLine key={i} p="s00_46" x1={72} y1={y} x2={72} y2={y + 32} label="h/4" lx={48} ly={y + 16} />
    ))}
    <DimLine p="s00_46" x1={92} y1={168} x2={188} y2={168} label="b" ly={178} />
  </svg>
);

/** Inline option SVGs for Q47 (p.10): Rectangle, Triangle, Rhombus, Ellipse under shear V. */
export const getSolids1400OptionDiagram = (questionId: string, choice: ArshadChoice): React.ReactNode | null => {
  if (questionId !== 'q_1400_47') return null;
  const shapes: Record<ArshadChoice, React.ReactNode> = {
    1: <rect x={36} y={26} width={32} height={48} fill={STEEL_GRAY} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" />,
    2: <polygon points="52,26 24,74 80,74" fill={STEEL_GRAY} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" />,
    3: <polygon points="52,24 72,50 52,76 32,50" fill={STEEL_GRAY} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" />,
    4: <ellipse cx={52} cy={50} rx={26} ry={18} fill={STEEL_GRAY} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" />,
  };
  return (
    <svg viewBox="0 0 104 82" className="mt-1.5 h-16 w-auto text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={`Section ${choice}`} direction="ltr">
      <line x1={52} y1={4} x2={52} y2={22} stroke={FORCE_RED} strokeWidth="1.8" />
      <polygon points="52,24 48.5,18 55.5,18" fill={FORCE_RED} />
      <text x={60} y={14} fill={FORCE_RED} className="text-[10px] font-extrabold italic">V</text>
      {shapes[choice]}
      <line x1={20} y1={50} x2={84} y2={50} stroke={FORCE_BLUE} strokeWidth="1" strokeDasharray="3,2" />
    </svg>
  );
};

/** Q48 (p.10): Tapered cantilever beam (constant width b, variable depth t(z)). */
const SolidsQ48Cant: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 155" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیر کنسول با ارتفاع متغیر t(z)' : 'Tapered cantilever beam with variable depth t(z)'} direction="ltr">
    <CommonDefs p="s00_48" />
    <FixedWallV p="s00_48" x={274} y1={42} y2={114} side="right" />
    <path d="M74,64 L274,64 L274,98 Q180,92 74,70 Z" fill={STEEL_GRAY} fillOpacity="0.18" stroke="currentColor" strokeWidth="1.7" />
    <line x1={74} y1={66} x2={74} y2={108} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s00_48-arr-r)" />
    <text x={58} y={96} fill={FORCE_RED} className="text-[12px] font-extrabold italic">W</text>
    {/* Variable z */}
    <line x1={182} y1={34} x2={182} y2={108} stroke="currentColor" strokeOpacity="0.45" strokeDasharray="3,2" />
    <DimLine p="s00_48" x1={74} y1={38} x2={182} y2={38} label="z" ly={28} />
    <DimLine p="s00_48" x1={74} y1={132} x2={274} y2={132} label="L" ly={145} />
    <DimLine p="s00_48" x1={302} y1={64} x2={302} y2={98} label="t₀" lx={318} ly={81} />
    {/* Cross section inset */}
    <rect x={286} y={24} width={28} height={18} fill={STEEL_GRAY} fillOpacity="0.2" stroke="currentColor" strokeWidth="1.3" />
    <text x={300} y={14} textAnchor="middle" className="fill-current text-[10px] font-bold">b</text>
    <text x={256} y={35} textAnchor="end" className="fill-current text-[10px] font-bold">t = t(z)</text>
  </svg>
);

/** Q49 (p.10): Built-up wooden cantilever beam cross-section with nails ① and ②. */
const SolidsQ49Wood: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 175" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع تیر چوبی مرکب و محل میخ‌های ۱ و ۲' : 'Built-up wooden beam section with nails 1 and 2'} direction="ltr">
    <CommonDefs p="s00_49" />
    {/* Left side: beam elevation */}
    <FixedWallV p="s00_49" x={30} y1={42} y2={98} side="left" />
    <rect x={30} y={64} width={96} height={12} fill={STEEL_GRAY} fillOpacity="0.18" stroke="currentColor" strokeWidth="1.5" />
    <line x1={126} y1={28} x2={126} y2={62} stroke={FORCE_RED} strokeWidth="2.1" markerEnd="url(#s00_49-arr-r)" />
    <text x={136} y={40} fill={FORCE_RED} className="text-[11.5px] font-extrabold italic">P</text>
    <text x={78} y={118} textAnchor="middle" className="fill-current text-[10px] font-bold">{fa ? 'تیر و بارگذاری' : 'Beam & Load'}</text>
    {/* Right side: cross-section */}
    <rect x={178} y={48} width={104} height={14} fill={ACCENT_AMBER} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.6" />
    <rect x={178} y={62} width={14} height={70} fill="url(#s00_49-hatch)" stroke="currentColor" strokeWidth="1.5" />
    <rect x={223} y={62} width={14} height={70} fill="url(#s00_49-hatch)" stroke="currentColor" strokeWidth="1.5" />
    <rect x={268} y={62} width={14} height={70} fill="url(#s00_49-hatch)" stroke="currentColor" strokeWidth="1.5" />
    {/* Nail 1 (top into middle web) & Nail 2 (side into flange) */}
    <line x1={230} y1={34} x2={230} y2={66} stroke={FORCE_BLUE} strokeWidth="2.2" />
    <circle cx={230} cy={22} r={8.5} fill="none" stroke={FORCE_BLUE} strokeWidth="1.3" />
    <text x={230} y={22} textAnchor="middle" dominantBaseline="middle" fill={FORCE_BLUE} className="text-[10px] font-extrabold">1</text>
    <line x1={164} y1={55} x2={196} y2={55} stroke={FORCE_RED} strokeWidth="2.2" />
    <circle cx={152} cy={55} r={8.5} fill="none" stroke={FORCE_RED} strokeWidth="1.3" />
    <text x={152} y={55} textAnchor="middle" dominantBaseline="middle" fill={FORCE_RED} className="text-[10px] font-extrabold">2</text>
    <DimLine p="s00_49" x1={302} y1={48} x2={302} y2={62} label="2 cm" lx={330} ly={55} />
    <DimLine p="s00_49" x1={302} y1={62} x2={302} y2={132} label="10 cm" lx={330} ly={97} />
    <text x={230} y={148} textAnchor="middle" className="fill-current text-[9.5px] font-bold">2 | 7 | 2 | 7 | 2 cm</text>
    <text x={230} y={165} textAnchor="middle" className="fill-current text-[10px] font-bold">{fa ? 'مقطع تیر' : 'Cross-section'}</text>
  </svg>
);

/** Q50 (p.10): Solid circular bar AB under axial compression P and torque T. */
const SolidsQ50Cyl: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 130" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'میله AB تحت بار محوری فشاری P و پیچش T' : 'Bar AB under axial compression P and torque T'} direction="ltr">
    <CommonDefs p="s00_50" />
    <path d="M98,42 L222,42 A18,32 0 0,1 222,106 L98,106 Z" fill={STEEL_GRAY} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.7" />
    <ellipse cx={98} cy={74} rx={18} ry={32} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.7" />
    <line x1={34} y1={74} x2={88} y2={74} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s00_50-arr-r)" />
    <text x={24} y={76} textAnchor="end" fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
    <line x1={286} y1={74} x2={244} y2={74} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s00_50-arr-r)" />
    <text x={296} y={76} textAnchor="start" fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
    <path d="M84,38 C92,24 108,24 114,38" fill="none" stroke={FORCE_BLUE} strokeWidth="1.8" markerEnd="url(#s00_50-arr-b)" />
    <path d="M234,38 C226,24 210,24 204,38" fill="none" stroke={FORCE_BLUE} strokeWidth="1.8" markerEnd="url(#s00_50-arr-b)" />
    <text x={98} y={20} textAnchor="middle" fill={FORCE_BLUE} className="text-[11.5px] font-extrabold italic">T</text>
    <text x={222} y={20} textAnchor="middle" fill={FORCE_BLUE} className="text-[11.5px] font-extrabold italic">T</text>
    <text x={98} y={122} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">A</text>
    <text x={222} y={122} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">B</text>
  </svg>
);

/** Q53 (p.11): L-shaped rod A-B-C with 90° corner and end moments M. */
const SolidsQ53Angle: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 280 140" className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'سازه زاویه‌دار ABC تحت لنگرهای انتهایی M' : 'L-shaped bar ABC under end moments M'} direction="ltr">
    <CommonDefs p="s00_53" />
    <polyline points="72,48 140,108 208,48" fill="none" stroke="currentColor" strokeWidth="3.2" />
    <circle cx={140} cy={108} r={3.5} fill="currentColor" />
    <path d="M58,64 A18,18 0 0,1 86,38" fill="none" stroke={FORCE_RED} strokeWidth="1.8" markerEnd="url(#s00_53-arr-r)" />
    <path d="M222,64 A18,18 0 0,0 194,38" fill="none" stroke={FORCE_RED} strokeWidth="1.8" markerEnd="url(#s00_53-arr-r)" />
    <text x={82} y={32} fill={FORCE_RED} className="text-[11.5px] font-extrabold italic">M</text>
    <text x={190} y={32} fill={FORCE_RED} className="text-[11.5px] font-extrabold italic">M</text>
    <text x={56} y={76} className="fill-current text-[11.5px] font-extrabold">A</text>
    <text x={140} y={128} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">B</text>
    <text x={222} y={76} className="fill-current text-[11.5px] font-extrabold">C</text>
    <text x={94} y={88} className="fill-current text-[11px] font-bold italic">L</text>
    <text x={176} y={88} className="fill-current text-[11px] font-bold italic">L</text>
  </svg>
);

/** Q54 (p.12): 3D square column (2a×2a, height 4a) with rotating eccentric load P. */
const SolidsQ54Col: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 280 200" className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'ستون مربعی تحت بار P با خروج از مرکزیت چرخان a' : 'Square column under rotating eccentric load P'} direction="ltr">
    <CommonDefs p="s00_54" />
    <polygon points="88,68 148,38 212,38 152,68" fill={STEEL_GRAY} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.6" />
    <rect x={88} y={68} width={64} height={112} fill={STEEL_GRAY} fillOpacity="0.08" stroke="currentColor" strokeWidth="1.6" />
    <polygon points="152,68 212,38 212,150 152,180" fill={STEEL_GRAY} fillOpacity="0.2" stroke="currentColor" strokeWidth="1.6" />
    <line x1={88} y1={180} x2={152} y2={180} stroke="currentColor" strokeWidth="2.2" />
    <rect x={88} y={180} width={64} height={7} fill="url(#s00_54-gnd)" />
    {/* Load P rotating at radius a */}
    <circle cx={150} cy={53} r={2.8} fill="currentColor" />
    <line x1={150} y1={53} x2={176} y2={48} stroke={FORCE_BLUE} strokeWidth="1.6" />
    <line x1={176} y1={16} x2={176} y2={46} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s00_54-arr-r)" />
    <text x={186} y={24} fill={FORCE_RED} className="text-[11.5px] font-extrabold italic">P</text>
    <text x={162} y={44} fill={FORCE_BLUE} className="text-[10px] font-bold">a</text>
    <text x={170} y={60} className="fill-current text-[10px] font-bold italic">θ</text>
    {/* Point A mid height */}
    <circle cx={88} cy={124} r={3.5} fill={FORCE_RED} />
    <text x={72} y={126} textAnchor="end" fill={FORCE_RED} className="text-[11.5px] font-extrabold">A</text>
    <text x={120} y={84} textAnchor="middle" className="fill-current text-[10.5px] font-bold">2a</text>
    <text x={102} y={46} className="fill-current text-[10.5px] font-bold">2a</text>
    <text x={66} y={98} className="fill-current text-[10.5px] font-bold">2a</text>
    <text x={66} y={156} className="fill-current text-[10.5px] font-bold">2a</text>
  </svg>
);

/** Q55 (p.12): Composite section (10×12 outer with inner hatched circle D = 8). */
const SolidsQ55Comp: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 280 185" className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع مرکب مربع با هسته دایره‌ای هاشورخورده' : 'Composite section with hatched circular core'} direction="ltr">
    <CommonDefs p="s00_55" />
    <rect x={95} y={24} width={96} height={120} fill={STEEL_GRAY} fillOpacity="0.1" stroke="currentColor" strokeWidth="1.8" />
    <circle cx={143} cy={84} r={38} fill="url(#s00_55-hatch)" stroke="currentColor" strokeWidth="1.7" />
    <DimLine p="s00_55" x1={74} y1={24} x2={74} y2={46} label="2" lx={58} ly={35} />
    <DimLine p="s00_55" x1={74} y1={46} x2={74} y2={122} label="8" lx={58} ly={84} />
    <DimLine p="s00_55" x1={74} y1={122} x2={74} y2={144} label="2" lx={58} ly={133} />
    <DimLine p="s00_55" x1={95} y1={160} x2={105} y2={160} label="1" ly={172} />
    <DimLine p="s00_55" x1={105} y1={160} x2={181} y2={160} label="8" ly={172} />
    <DimLine p="s00_55" x1={181} y1={160} x2={191} y2={160} label="1" ly={172} />
  </svg>
);

/** Q56 (p.12): Frame A-B-C with roller A, fixed D, pin E, uniform load w on BC. */
const SolidsQ56Frame: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 190" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'قاب برای یافتن تعداد نقاط عطف منحنی الاستیک' : 'Frame for counting inflection points on elastic curve'} direction="ltr">
    <CommonDefs p="s00_56" />
    <line x1={68} y1={58} x2={252} y2={58} stroke="currentColor" strokeWidth="3.6" />
    <line x1={160} y1={58} x2={160} y2={142} stroke="currentColor" strokeWidth="3.6" />
    <line x1={252} y1={58} x2={252} y2={142} stroke="currentColor" strokeWidth="3.6" />
    <RollerSupport p="s00_56" cx={68} cy={58} />
    <line x1={146} y1={142} x2={174} y2={142} stroke="currentColor" strokeWidth="2.2" />
    <rect x={146} y={142} width={28} height={7} fill="url(#s00_56-gnd)" />
    <PinSupport p="s00_56" cx={252} cy={142} />
    {/* Load w on BC */}
    <line x1={160} y1={28} x2={252} y2={28} stroke={FORCE_BLUE} strokeWidth="1.5" />
    {[160, 178, 196, 215, 233, 252].map((lx) => (
      <line key={lx} x1={lx} y1={28} x2={lx} y2={54} stroke={FORCE_BLUE} strokeWidth="1.4" markerEnd="url(#s00_56-arr-b)" />
    ))}
    <text x={206} y={18} textAnchor="middle" fill={FORCE_BLUE} className="text-[11.5px] font-extrabold italic">w</text>
    <text x={58} y={48} className="fill-current text-[11px] font-extrabold">A</text>
    <text x={150} y={48} className="fill-current text-[11px] font-extrabold">B</text>
    <text x={262} y={50} className="fill-current text-[11px] font-extrabold">C</text>
    <text x={136} y={138} className="fill-current text-[11px] font-extrabold">D</text>
    <text x={268} y={138} className="fill-current text-[11px] font-extrabold">E</text>
    <DimLine p="s00_56" x1={290} y1={58} x2={290} y2={142} label="L" lx={306} ly={100} />
    <DimLine p="s00_56" x1={68} y1={170} x2={160} y2={170} label="L" ly={182} />
    <DimLine p="s00_56" x1={160} y1={170} x2={252} y2={170} label="L" ly={182} />
  </svg>
);

/** Q57 (p.13): Bridge deck girder AB (10×2 m) for influence lines. */
const SolidsQ57Bridge: React.FC<DiagramProps> = ({ fa }) => {
  const x0 = 40;
  const dx = 28; // 10 spans = 280px
  return (
    <svg viewBox="0 0 360 140" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'پل با ۱۰ دهانه ۲ متری و تیر AB' : 'Bridge girder AB with 10 spans of 2 m'} direction="ltr">
      <CommonDefs p="s00_57" />
      <rect x={x0 - 16} y={38} width={16} height={54} fill="url(#s00_57-hatch)" stroke="currentColor" strokeWidth="1.2" />
      <rect x={x0 + 10 * dx} y={38} width={16} height={54} fill="url(#s00_57-hatch)" stroke="currentColor" strokeWidth="1.2" />
      {/* Top deck */}
      <line x1={x0} y1={38} x2={x0 + 10 * dx} y2={38} stroke="currentColor" strokeWidth="3" />
      {[0, 2, 4, 6, 8, 10].map((i) => (
        <line key={i} x1={x0 + i * dx} y1={38} x2={x0 + i * dx} y2={58} stroke="currentColor" strokeWidth="1.5" />
      ))}
      {/* Main girder AB */}
      <rect x={x0 + 2 * dx} y={58} width={6 * dx} height={11} fill={FORCE_BLUE} fillOpacity="0.2" stroke="currentColor" strokeWidth="1.5" />
      <PinSupport p="s00_57" cx={x0 + 2 * dx} cy={69} />
      <RollerSupport p="s00_57" cx={x0 + 8 * dx} cy={69} />
      <text x={x0 + 2 * dx - 12} y={64} textAnchor="end" className="fill-current text-[11px] font-extrabold">A</text>
      <text x={x0 + 8 * dx + 12} y={64} textAnchor="start" className="fill-current text-[11px] font-extrabold">B</text>
      {/* Grid ticks */}
      <line x1={x0} y1={108} x2={x0 + 10 * dx} y2={108} stroke="currentColor" strokeWidth="1.1" />
      {Array.from({ length: 11 }).map((_, i) => (
        <line key={i} x1={x0 + i * dx} y1={103} x2={x0 + i * dx} y2={113} stroke="currentColor" strokeWidth="1" />
      ))}
      <text x={x0 + 5 * dx} y={128} textAnchor="middle" className="fill-current text-[11px] font-bold">10 × 2 m</text>
    </svg>
  );
};

/** Q58 (p.13): Square braced truss ABCD (4 m × 3 m), diagonal BD, load P at C. */
const SolidsQ58Truss: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 175" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'خرپای مستطیلی ABCD تحت بار P برای دوران BD' : 'Rectangular braced truss ABCD under load P'} direction="ltr">
    <CommonDefs p="s00_58" />
    <rect x={92} y={42} width={128} height={88} fill="none" stroke="currentColor" strokeWidth="2.8" />
    <line x1={92} y1={42} x2={220} y2={130} stroke={FORCE_BLUE} strokeWidth="2.8" />
    <PinSupport p="s00_58" cx={92} cy={130} />
    <PinSupport p="s00_58" cx={220} cy={130} />
    <line x1={220} y1={42} x2={270} y2={42} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s00_58-arr-r)" />
    <text x={282} y={44} fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
    <text x={80} y={126} textAnchor="end" className="fill-current text-[11px] font-extrabold">A</text>
    <text x={80} y={38} textAnchor="end" className="fill-current text-[11px] font-extrabold">B</text>
    <text x={228} y={34} className="fill-current text-[11px] font-extrabold">C</text>
    <text x={232} y={126} className="fill-current text-[11px] font-extrabold">D</text>
    <DimLine p="s00_58" x1={58} y1={42} x2={58} y2={130} label="3 m" lx={36} ly={86} />
    <DimLine p="s00_58" x1={92} y1={156} x2={220} y2={156} label="4 m" ly={168} />
  </svg>
);

/** Q59 (p.13): Trapezoidal roof truss ABCD (2+2+2 m, height 2 m), diagonal AC. */
const SolidsQ59Truss2: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 165" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'خرپای ABCD با تغییر دمای عضو AC' : 'Truss ABCD with thermal change in member AC'} direction="ltr">
    <CommonDefs p="s00_59" />
    <polygon points="62,114 134,54 206,54 278,114" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <line x1={62} y1={114} x2={206} y2={54} stroke={FORCE_RED} strokeWidth="2.6" />
    <PinSupport p="s00_59" cx={62} cy={114} />
    <PinSupport p="s00_59" cx={278} cy={114} />
    <text x={48} y={108} textAnchor="end" className="fill-current text-[11px] font-extrabold">A</text>
    <text x={134} y={40} textAnchor="middle" className="fill-current text-[11px] font-extrabold">B</text>
    <text x={206} y={40} textAnchor="middle" className="fill-current text-[11px] font-extrabold">C</text>
    <text x={292} y={108} className="fill-current text-[11px] font-extrabold">D</text>
    <DimLine p="s00_59" x1={62} y1={142} x2={134} y2={142} label="2 m" ly={155} />
    <DimLine p="s00_59" x1={134} y1={142} x2={206} y2={142} label="2 m" ly={155} />
    <DimLine p="s00_59" x1={206} y1={142} x2={278} y2={142} label="2 m" ly={155} />
    <DimLine p="s00_59" x1={314} y1={54} x2={314} y2={114} label="2 m" lx={336} ly={84} />
  </svg>
);

/** Q60 (p.13): Two-span continuous beam ABC (6 m + 6 m) under 10 kN/m. */
const SolidsQ60Beam: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 140" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیر پیوسته ABC با نشست تکیه‌گاه B' : 'Continuous beam ABC with support settlement at B'} direction="ltr">
    <CommonDefs p="s00_60" />
    <line x1={52} y1={32} x2={288} y2={32} stroke={FORCE_BLUE} strokeWidth="1.5" />
    {Array.from({ length: 13 }).map((_, i) => (
      <line key={i} x1={52 + i * 19.66} y1={32} x2={52 + i * 19.66} y2={66} stroke={FORCE_BLUE} strokeWidth="1.2" markerEnd="url(#s00_60-arr-b)" />
    ))}
    <text x={170} y={18} textAnchor="middle" fill={FORCE_BLUE} className="text-[11.5px] font-extrabold">10 kN/m</text>
    <rect x={52} y={70} width={236} height={10} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.7" />
    <PinSupport p="s00_60" cx={52} cy={80} />
    <RollerSupport p="s00_60" cx={170} cy={80} />
    <RollerSupport p="s00_60" cx={288} cy={80} />
    <text x={44} y={62} className="fill-current text-[11px] font-extrabold">A</text>
    <text x={170} y={62} textAnchor="middle" className="fill-current text-[11px] font-extrabold">B</text>
    <text x={294} y={62} className="fill-current text-[11px] font-extrabold">C</text>
    <DimLine p="s00_60" x1={52} y1={116} x2={170} y2={116} label="6 m" ly={129} />
    <DimLine p="s00_60" x1={170} y1={116} x2={288} y2={116} label="6 m" ly={129} />
  </svg>
);

/** Q61 (p.14): L-frame ABC with rotational spring K at joint B under uniform load w on BC. */
const SolidsQ61Spring: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 185" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'قاب L شکل با فنر پیچشی K در گره B' : 'L-frame with rotational spring K at B'} direction="ltr">
    <CommonDefs p="s00_61" />
    <line x1={108} y1={52} x2={212} y2={52} stroke="currentColor" strokeWidth="3.6" />
    <line x1={108} y1={52} x2={108} y2={148} stroke="currentColor" strokeWidth="3.6" />
    <line x1={94} y1={148} x2={122} y2={148} stroke="currentColor" strokeWidth="2.2" />
    <rect x={94} y={148} width={28} height={7} fill="url(#s00_61-gnd)" />
    <PinSupport p="s00_61" cx={212} cy={52} />
    {/* Rotational spring at B */}
    <circle cx={108} cy={52} r={12} fill="none" stroke={ACCENT_AMBER} strokeWidth="2" />
    <circle cx={108} cy={52} r={6} fill="none" stroke={ACCENT_AMBER} strokeWidth="1.6" />
    <text x={126} y={70} fill={ACCENT_AMBER} className="text-[11px] font-extrabold italic">K</text>
    {/* Load w */}
    <line x1={108} y1={24} x2={212} y2={24} stroke={FORCE_BLUE} strokeWidth="1.5" />
    {[108, 129, 150, 171, 191, 212].map((lx) => (
      <line key={lx} x1={lx} y1={24} x2={lx} y2={48} stroke={FORCE_BLUE} strokeWidth="1.4" markerEnd="url(#s00_61-arr-b)" />
    ))}
    <text x={160} y={14} textAnchor="middle" fill={FORCE_BLUE} className="text-[11.5px] font-extrabold italic">w</text>
    <text x={86} y={52} textAnchor="end" className="fill-current text-[11px] font-extrabold">B</text>
    <text x={224} y={48} className="fill-current text-[11px] font-extrabold">C</text>
    <text x={86} y={144} textAnchor="end" className="fill-current text-[11px] font-extrabold">A</text>
    <DimLine p="s00_61" x1={248} y1={52} x2={248} y2={148} label="L" lx={264} ly={100} />
    <DimLine p="s00_61" x1={108} y1={168} x2={212} y2={168} label="L" ly={179} />
  </svg>
);

/** Q62 (p.14): Fixed-roller-fixed two-span beam with loads P and Q. */
const SolidsQ62Beam2: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 140" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیر دو دهانه دو سر گیردار تحت بارهای P و Q' : 'Two-span fixed-end beam under loads P and Q'} direction="ltr">
    <CommonDefs p="s00_62" />
    <FixedWallV p="s00_62" x={48} y1={42} y2={92} side="left" />
    <FixedWallV p="s00_62" x={312} y1={42} y2={92} side="right" />
    <rect x={48} y={64} width={264} height={11} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.7" />
    <RollerSupport p="s00_62" cx={180} cy={75} />
    <line x1={114} y1={24} x2={114} y2={60} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s00_62-arr-r)" />
    <text x={126} y={32} fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
    <line x1={246} y1={24} x2={246} y2={60} stroke={FORCE_BLUE} strokeWidth="2.2" markerEnd="url(#s00_62-arr-b)" />
    <text x={258} y={32} fill={FORCE_BLUE} className="text-[12px] font-extrabold italic">Q</text>
    <text x={60} y={56} className="fill-current text-[11px] font-extrabold">A</text>
    <text x={180} y={56} textAnchor="middle" className="fill-current text-[11px] font-extrabold">B</text>
    <text x={300} y={56} textAnchor="end" className="fill-current text-[11px] font-extrabold">C</text>
    {[48, 114, 180, 246].map((x, i) => (
      <DimLine key={i} p="s00_62" x1={x} y1={114} x2={x + 66} y2={114} label="2 m" ly={128} />
    ))}
  </svg>
);

/** Q63 (p.14): Mixed frame with cable, hinge, pin, and two orthogonal springs. */
const SolidsQ63Frame2: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 190" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'سازه مرکب برای تعیین درجه نامعینی' : 'Mixed frame structure for degree of indeterminacy'} direction="ltr">
    <CommonDefs p="s00_63" />
    {/* Main frame */}
    <rect x={122} y={24} width={78} height={54} fill="none" stroke="currentColor" strokeWidth="2.2" />
    <line x1={122} y1={78} x2={122} y2={140} stroke="currentColor" strokeWidth="2.2" />
    <line x1={200} y1={78} x2={200} y2={140} stroke="currentColor" strokeWidth="2.2" />
    {/* Diagonal member */}
    <line x1={122} y1={140} x2={200} y2={78} stroke="currentColor" strokeWidth="1.9" />
    {/* Left inclined cable */}
    <line x1={122} y1={78} x2={60} y2={140} stroke={FORCE_BLUE} strokeWidth="2" />
    <line x1={46} y1={140} x2={74} y2={140} stroke="currentColor" strokeWidth="1.8" />
    <rect x={46} y={140} width={28} height={6} fill="url(#s00_63-gnd)" />
    {/* Pin at left column base */}
    <PinSupport p="s00_63" cx={122} cy={140} />
    {/* Hinge on right column */}
    <circle cx={200} cy={78} r={3.6} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.5" />
    {/* Vertical spring at bottom of right column */}
    <path d="M200,140 L200,148 L194,152 L206,158 L194,164 L206,170 L200,174 L200,180" fill="none" stroke={ACCENT_AMBER} strokeWidth="1.8" />
    <line x1={186} y1={180} x2={214} y2={180} stroke="currentColor" strokeWidth="1.8" />
    <rect x={186} y={180} width={28} height={6} fill="url(#s00_63-gnd)" />
    {/* Horizontal spring at bottom-right */}
    <path d="M200,140 L212,140 L216,134 L222,146 L228,134 L234,146 L238,140 L248,140" fill="none" stroke={ACCENT_AMBER} strokeWidth="1.8" />
    <FixedWallV p="s00_63" x={248} y1={126} y2={154} side="right" />
  </svg>
);

/** Q64 (p.14): L-shaped braced tower truss A-B-C-D-E-F-G. */
const SolidsQ64Truss3: React.FC<DiagramProps> = ({ fa }) => {
  const xD = 92; const xC = 148; const xB = 260;
  const yT = 36; const yM = 92; const yB = 204;
  return (
    <svg viewBox="0 0 340 232" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'خرپای برج‌شکل برای محاسبه حداکثر واکنش A' : 'Tower truss for maximum reaction at A'} direction="ltr">
      <CommonDefs p="s00_64" />
      {/* Upper small bay DEFC */}
      <rect x={xD} y={yT} width={xC - xD} height={yM - yT} fill="none" stroke="currentColor" strokeWidth="1.8" />
      <line x1={xD} y1={yT} x2={xC} y2={yM} stroke="currentColor" strokeWidth="1.5" />
      <line x1={xD} y1={yM} x2={xC} y2={yT} stroke="currentColor" strokeWidth="1.5" />
      {/* Large main bay CBAG */}
      <rect x={xC} y={yT} width={xB - xC} height={yB - yT} fill="none" stroke="currentColor" strokeWidth="1.8" />
      <line x1={xC} y1={yT} x2={xB} y2={yB} stroke="currentColor" strokeWidth="1.5" />
      <line x1={xC} y1={yB} x2={xB} y2={yT} stroke="currentColor" strokeWidth="1.5" />
      {/* Supports */}
      <PinSupport p="s00_64" cx={xD} cy={yM} />
      <RollerSupport p="s00_64" cx={xC} cy={yB} />
      <RollerSupport p="s00_64" cx={xB} cy={yB} />
      {/* Wall roller at B */}
      <circle cx={xB + 8} cy={yT - 4} r={2.2} fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx={xB + 8} cy={yT + 4} r={2.2} fill="none" stroke="currentColor" strokeWidth="1.2" />
      <FixedWallV p="s00_64" x={xB + 12} y1={yT - 12} y2={yT + 12} side="right" />
      {/* Labels */}
      <text x={xD} y={yT - 8} textAnchor="middle" className="fill-current text-[11px] font-extrabold">D</text>
      <text x={xC} y={yT - 8} textAnchor="middle" className="fill-current text-[11px] font-extrabold">C</text>
      <text x={xB} y={yT - 14} textAnchor="middle" className="fill-current text-[11px] font-extrabold">B</text>
      <text x={xD - 14} y={yM + 4} className="fill-current text-[11px] font-extrabold">E</text>
      <text x={xC - 12} y={yM + 10} className="fill-current text-[11px] font-extrabold">F</text>
      <text x={xC - 14} y={yB} className="fill-current text-[11px] font-extrabold">G</text>
      <text x={xB + 14} y={yB} className="fill-current text-[11px] font-extrabold">A</text>
      {/* Dims */}
      <DimLine p="s00_64" x1={xD} y1={14} x2={xC} y2={14} label="L" ly={6} />
      <DimLine p="s00_64" x1={xC} y1={14} x2={xB} y2={14} label="2L" ly={6} />
      <DimLine p="s00_64" x1={52} y1={yT} x2={52} y2={yM} label="L" lx={34} ly={(yT + yM) / 2} />
      <DimLine p="s00_64" x1={52} y1={yM} x2={52} y2={yB} label="2L" lx={34} ly={(yM + yB) / 2} />
    </svg>
  );
};

/** Q65 (p.15): L-frame ABC with hinge at B, guided roller C on spring K, loads P and w = P/L. */
const SolidsQ65Portal: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 205" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'قاب ABC با مفصل B و فنر K در تکیه‌گاه C' : 'Frame ABC with hinge B and spring K at support C'} direction="ltr">
    <CommonDefs p="s00_65" />
    <line x1={122} y1={52} x2={232} y2={52} stroke="currentColor" strokeWidth="3.2" />
    <line x1={122} y1={52} x2={122} y2={166} stroke="currentColor" strokeWidth="3.2" />
    <circle cx={122} cy={52} r={3.6} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.5" />
    {/* Fixed base A */}
    <line x1={104} y1={166} x2={140} y2={166} stroke="currentColor" strokeWidth="2.2" />
    <rect x={104} y={166} width={36} height={7} fill="url(#s00_65-gnd)" />
    {/* Guided roller C */}
    <circle cx={240} cy={46} r={2.8} fill="none" stroke="currentColor" strokeWidth="1.3" />
    <circle cx={240} cy={58} r={2.8} fill="none" stroke="currentColor" strokeWidth="1.3" />
    <FixedWallV p="s00_65" x={245} y1={34} y2={70} side="right" />
    {/* Spring K under C */}
    <path d="M232,52 L232,78 L225,83 L239,90 L225,97 L239,104 L225,111 L232,116 L232,134" fill="none" stroke={ACCENT_AMBER} strokeWidth="1.9" />
    <line x1={216} y1={134} x2={248} y2={134} stroke="currentColor" strokeWidth="1.8" />
    <rect x={216} y={134} width={32} height={7} fill="url(#s00_65-gnd)" />
    {/* Lateral load w = P/L on AB */}
    <line x1={88} y1={52} x2={88} y2={166} stroke={FORCE_BLUE} strokeWidth="1.5" />
    {Array.from({ length: 7 }).map((_, i) => (
      <line key={i} x1={88} y1={54 + i * 18} x2={118} y2={54 + i * 18} stroke={FORCE_BLUE} strokeWidth="1.4" markerEnd="url(#s00_65-arr-b)" />
    ))}
    <text x={44} y={108} textAnchor="middle" fill={FORCE_BLUE} className="text-[11px] font-extrabold">w = P/L</text>
    {/* Loads P down at B & C */}
    <line x1={122} y1={14} x2={122} y2={48} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s00_65-arr-r)" />
    <text x={134} y={24} fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
    <line x1={232} y1={14} x2={232} y2={48} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s00_65-arr-r)" />
    <text x={244} y={24} fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
    {/* Labels */}
    <text x={122} y={188} textAnchor="middle" className="fill-current text-[11px] font-extrabold">A</text>
    <text x={134} y={68} className="fill-current text-[11px] font-extrabold">B</text>
    <text x={262} y={56} className="fill-current text-[11px] font-extrabold">C</text>
    <text x={256} y={98} fill={ACCENT_AMBER} className="text-[11px] font-extrabold italic">K</text>
    <text x={177} y={44} textAnchor="middle" className="fill-current text-[10.8px] font-bold">L, EI</text>
    <text x={150} y={114} className="fill-current text-[10.8px] font-bold">L, EI</text>
  </svg>
);

export const renderSolids1400Diagram = (diagramId: string | undefined, fa: boolean): React.ReactNode | null => {
  switch (diagramId) {
    case '1400_q46_rect': return <SolidsQ46Rect fa={fa} />;
    case '1400_q48_cant': return <SolidsQ48Cant fa={fa} />;
    case '1400_q49_wood': return <SolidsQ49Wood fa={fa} />;
    case '1400_q50_cyl': return <SolidsQ50Cyl fa={fa} />;
    case '1400_q53_angle': return <SolidsQ53Angle fa={fa} />;
    case '1400_q54_col': return <SolidsQ54Col fa={fa} />;
    case '1400_q55_comp': return <SolidsQ55Comp fa={fa} />;
    case '1400_q56_frame': return <SolidsQ56Frame fa={fa} />;
    case '1400_q57_bridge': return <SolidsQ57Bridge fa={fa} />;
    case '1400_q58_truss': return <SolidsQ58Truss fa={fa} />;
    case '1400_q59_truss2': return <SolidsQ59Truss2 fa={fa} />;
    case '1400_q60_beam': return <SolidsQ60Beam fa={fa} />;
    case '1400_q61_spring': return <SolidsQ61Spring fa={fa} />;
    case '1400_q62_beam2': return <SolidsQ62Beam2 fa={fa} />;
    case '1400_q63_frame2': return <SolidsQ63Frame2 fa={fa} />;
    case '1400_q64_truss3': return <SolidsQ64Truss3 fa={fa} />;
    case '1400_q65_portal': return <SolidsQ65Portal fa={fa} />;
    default: return null;
  }
};
