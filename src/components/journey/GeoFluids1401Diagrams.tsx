import React from 'react';
import type { ArshadChoice } from '../../data/arshad/arshad_1264_exams';

interface DiagramProps {
  fa: boolean;
}

const WATER_BLUE = '#0284C7';
const FORCE_BLUE = '#0066D6';
const FORCE_RED = '#DC2626';
const SOIL_TAN = '#B45309';
const MERC_GRAY = '#475569';

const CommonDefs: React.FC<{ p: string }> = ({ p }) => (
  <defs>
    <pattern id={`${p}-soil`} width="9" height="9" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="3" r="0.8" fill="currentColor" fillOpacity="0.28" />
      <circle cx="6.5" cy="7" r="0.9" fill="currentColor" fillOpacity="0.24" />
    </pattern>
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
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke="currentColor"
      strokeOpacity="0.68"
      strokeWidth="1.15"
      markerStart={`url(#${p}-arr-d)`}
      markerEnd={`url(#${p}-arr-d)`}
    />
    <text
      x={lx ?? (x1 + x2) / 2}
      y={ly ?? (y1 + y2) / 2}
      textAnchor="middle"
      dominantBaseline="middle"
      className="fill-current text-[10.8px] font-bold"
    >
      {label}
    </text>
  </g>
);

const WaterTri: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <polygon points={`${x},${y} ${x - 5},${y - 7} ${x + 5},${y - 7}`} fill={WATER_BLUE} fillOpacity="0.28" stroke={WATER_BLUE} strokeWidth="1.1" />
    <line x1={x - 7} y1={y + 2} x2={x + 7} y2={y + 2} stroke={WATER_BLUE} strokeWidth="1.1" />
  </g>
);

/* ── GEOTECHNICAL (Q66–Q81) ──────────────────────────────────────────────── */

/** Q66 (p.16): Slope stability slip arc at point A (z = 4 m, α = 60°). */
const GeoQ66Slope: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 165" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'شیب خاکی و سطح لغزش دایره‌ای در نقطه A' : 'Soil slope with circular slip surface at point A'} direction="ltr">
    <CommonDefs p="g01_66" />
    {/* Slope geometry */}
    <path d="M25,130 L85,130 L132,38 L325,38 L325,135 L25,135 Z" fill={SOIL_TAN} fillOpacity="0.1" />
    <path d="M25,130 L85,130 L132,38 L325,38" fill="none" stroke="currentColor" strokeWidth="1.8" />
    {/* Slip circle */}
    <path d="M85,130 Q175,132 208,38" fill="none" stroke="currentColor" strokeWidth="1.6" />
    {/* Point A */}
    <circle cx={189} cy={78} r={3.8} fill={FORCE_RED} />
    <text x={175} y={76} fill={FORCE_RED} className="text-[12px] font-extrabold italic">A</text>
    {/* Tangent line & 60° angle */}
    <line x1={189} y1={78} x2={170} y2={110} stroke={FORCE_BLUE} strokeWidth="1.2" strokeDasharray="3,2" />
    <line x1={189} y1={78} x2={220} y2={78} stroke="currentColor" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="3,2" />
    <path d="M198,78 A10,10 0 0,1 184,86" fill="none" stroke={FORCE_BLUE} strokeWidth="1.2" />
    <text x={208} y={91} fill={FORCE_BLUE} className="text-[10.5px] font-bold">60°</text>
    {/* Depth 4 m */}
    <DimLine p="g01_66" x1={154} y1={38} x2={154} y2={78} label="4 m" lx={136} ly={58} />
    {/* Parameters */}
    <text x={238} y={62} className="fill-current text-[11px] font-bold">γ = 20 kN/m³</text>
    <text x={238} y={78} className="fill-current text-[11px] font-bold">c = 40√3 kPa</text>
    <text x={238} y={94} className="fill-current text-[11px] font-bold">φ = 30°</text>
  </svg>
);

/** Q67 (p.16): Dual standpipe permeameters (1) and (2) comparing effective stress at x-x. */
const GeoQ67Seepage: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 215" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'دو ستون خاک با جریان صعودی و نزولی در تراز x-x' : 'Two seepage soil columns comparing effective stress at x-x'} direction="ltr">
    <CommonDefs p="g01_67" />
    {/* Column 1 (left, x=88..130): upward seepage, high tailwater pipe */}
    <rect x={88} y={84} width={42} height={80} fill="url(#g01_67-soil)" stroke="currentColor" strokeWidth="1.5" />
    <rect x={88} y={68} width={42} height={16} fill={WATER_BLUE} fillOpacity="0.18" stroke="currentColor" strokeWidth="1.2" />
    <path d="M52,28 L52,180 L109,180 L109,164" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <WaterTri x={52} y={28} />
    <path d="M88,68 L28,68 L28,74" fill="none" stroke={WATER_BLUE} strokeWidth="1.4" />
    <WaterTri x={36} y={68} />
    <text x={109} y={120} textAnchor="middle" className="fill-current text-[10.5px] font-bold">{fa ? 'خاک' : 'Soil'}</text>
    <text x={109} y={198} textAnchor="middle" className="fill-current text-[11px] font-extrabold">(1)</text>
    {/* Column 2 (right, x=212..254): downward seepage */}
    <rect x={212} y={84} width={42} height={80} fill="url(#g01_67-soil)" stroke="currentColor" strokeWidth="1.5" />
    <rect x={212} y={68} width={42} height={16} fill={WATER_BLUE} fillOpacity="0.18" stroke="currentColor" strokeWidth="1.2" />
    <path d="M233,164 L233,180 L282,180 L282,68 L254,68" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M282,68 L282,28" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <WaterTri x={282} y={28} />
    <text x={233} y={120} textAnchor="middle" className="fill-current text-[10.5px] font-bold">{fa ? 'خاک' : 'Soil'}</text>
    <text x={233} y={198} textAnchor="middle" className="fill-current text-[11px] font-extrabold">(2)</text>
    {/* Reference x-x */}
    <line x1={68} y1={124} x2={274} y2={124} stroke={FORCE_RED} strokeWidth="1.2" strokeDasharray="4,3" />
    <text x={58} y={124} textAnchor="end" fill={FORCE_RED} className="text-[10px] font-bold">x</text>
    <text x={284} y={124} textAnchor="start" fill={FORCE_RED} className="text-[10px] font-bold">x</text>
    {/* Vertical dims in middle */}
    <DimLine p="g01_67" x1={171} y1={28} x2={171} y2={68} label="2 m" lx={152} ly={48} />
    <DimLine p="g01_67" x1={171} y1={68} x2={171} y2={84} label="1 m" lx={152} ly={76} />
    <DimLine p="g01_67" x1={171} y1={84} x2={171} y2={124} label="2 m" lx={152} ly={104} />
    <DimLine p="g01_67" x1={171} y1={124} x2={171} y2={164} label="2 m" lx={152} ly={144} />
  </svg>
);

/** Q68 (p.16): Two square footings (400 kN and 480 kN) with 2:1 stress point A. */
const GeoQ68Footing: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 155" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'دو پی مربعی به فاصله ۲ متر و نقطه A در عمق ۲ متر' : 'Two square footings separated by 2 m and point A at depth 2 m'} direction="ltr">
    <CommonDefs p="g01_68" />
    {/* Ground */}
    <line x1={24} y1={86} x2={336} y2={86} stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" />
    {/* Footing 1 (solid) */}
    <rect x={68} y={70} width={76} height={16} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.7" />
    <line x1={106} y1={28} x2={106} y2={66} stroke={FORCE_RED} strokeWidth="2.4" markerEnd="url(#g01_68-arr-r)" />
    <text x={106} y={18} textAnchor="middle" fill={FORCE_RED} className="text-[11.5px] font-extrabold">400 kN</text>
    <text x={44} y={78} textAnchor="middle" className="fill-current text-[10.5px] font-bold">{fa ? 'پی اول' : 'Ftg 1'}</text>
    {/* Footing 2 (dashed) */}
    <rect x={220} y={70} width={76} height={16} fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="4,3" />
    <line x1={258} y1={28} x2={258} y2={66} stroke={FORCE_BLUE} strokeWidth="2.4" markerEnd="url(#g01_68-arr-b)" />
    <text x={258} y={18} textAnchor="middle" fill={FORCE_BLUE} className="text-[11.5px] font-extrabold">480 kN</text>
    <text x={320} y={78} textAnchor="middle" className="fill-current text-[10.5px] font-bold">{fa ? 'پی دوم' : 'Ftg 2'}</text>
    {/* Gap dims 1m + 1m */}
    <DimLine p="g01_68" x1={144} y1={60} x2={182} y2={60} label="1 m" ly={48} />
    <DimLine p="g01_68" x1={182} y1={60} x2={220} y2={60} label="1 m" ly={48} />
    {/* Point A at depth 2m below midpoint */}
    <DimLine p="g01_68" x1={182} y1={86} x2={182} y2={132} label="2 m" lx={198} ly={109} />
    <circle cx={182} cy={135} r={3.8} fill={FORCE_RED} />
    <text x={166} y={138} fill={FORCE_RED} className="text-[12px] font-extrabold italic">A</text>
  </svg>
);

/** Q69 (p.16): Horizontal permeameter with pressure gauge 70 kPa, silty sand + sand. */
const GeoQ69Perm: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 175" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'آزمایش نفوذپذیری افقی با فشارسنج ۷۰ کیلوپاسکال' : 'Horizontal permeameter with 70 kPa pressure gauge'} direction="ltr">
    <CommonDefs p="g01_69" />
    {/* Inlet pipe & flow arrow */}
    <line x1={38} y1={104} x2={125} y2={104} stroke={WATER_BLUE} strokeWidth="3.5" />
    <line x1={42} y1={104} x2={98} y2={104} stroke={FORCE_BLUE} strokeWidth="1.6" markerEnd="url(#g01_69-arr-b)" />
    <text x={66} y={120} textAnchor="middle" fill={WATER_BLUE} className="text-[10px] font-bold">{fa ? 'جریان آب' : 'Flow'}</text>
    {/* Pressure gauge */}
    <line x1={96} y1={104} x2={96} y2={84} stroke="currentColor" strokeWidth="1.5" />
    <circle cx={96} cy={62} r={22} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.7" />
    <line x1={96} y1={62} x2={110} y2={52} stroke={FORCE_RED} strokeWidth="1.8" />
    <circle cx={96} cy={62} r={2.2} fill="currentColor" />
    <text x={96} y={24} textAnchor="middle" className="fill-current text-[11px] font-extrabold">70 kPa</text>
    {/* Soil box: silty sand (3m = 72px) + sand (1m = 24px) */}
    <rect x={125} y={66} width={72} height={68} fill="url(#g01_69-hatch)" stroke="currentColor" strokeWidth="1.7" />
    <rect x={197} y={66} width={24} height={68} fill="url(#g01_69-soil)" stroke="currentColor" strokeWidth="1.7" />
    <text x={161} y={54} textAnchor="middle" className="fill-current text-[10px] font-bold">{fa ? 'ماسه سیلتی' : 'Silty sand'}</text>
    <text x={218} y={54} textAnchor="middle" className="fill-current text-[10px] font-bold">{fa ? 'ماسه' : 'Sand'}</text>
    {/* Point A at 2m from left */}
    <circle cx={173} cy={104} r={3.6} fill={FORCE_RED} />
    <text x={160} y={100} fill={FORCE_RED} className="text-[11.5px] font-extrabold italic">A</text>
    {/* Right standpipe */}
    <path d="M221,104 L276,104 L276,68 L296,68 L296,42 L256,42 L256,68 L276,68" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <rect x={257} y={48} width={38} height={20} fill={WATER_BLUE} fillOpacity="0.2" />
    <WaterTri x={276} y={48} />
    <DimLine p="g01_69" x1={314} y1={48} x2={314} y2={104} label="1 m" lx={332} ly={76} />
    {/* Bottom dims */}
    <DimLine p="g01_69" x1={125} y1={148} x2={173} y2={148} label="2 m" ly={162} />
    <DimLine p="g01_69" x1={173} y1={148} x2={197} y2={148} label="1 m" ly={162} />
    <DimLine p="g01_69" x1={197} y1={148} x2={221} y2={148} label="1 m" ly={162} />
  </svg>
);

/** Q72 (p.17): Water table drop from level 1 to level 2 over low-permeability clay. */
const GeoQ72WT: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 185" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'افت سطح آب زیرزمینی از تراز ۱ به تراز ۲ روی لایه رس' : 'Water table drop from level 1 to level 2 over clay layer'} direction="ltr">
    <CommonDefs p="g01_72" />
    <line x1={70} y1={34} x2={275} y2={34} stroke="currentColor" strokeWidth="1.7" />
    <WaterTri x={135} y={32} />
    <text x={44} y={36} textAnchor="middle" className="fill-current text-[10.5px] font-bold">{fa ? 'تراز ۱' : 'Lvl 1'}</text>
    <text x={208} y={54} textAnchor="middle" className="fill-current text-[10.5px] font-bold">{fa ? 'شن و ماسه' : 'Sand & Gravel'}</text>
    <line x1={70} y1={72} x2={275} y2={72} stroke={WATER_BLUE} strokeWidth="1.4" strokeDasharray="5,3" />
    <WaterTri x={135} y={70} />
    <text x={44} y={74} textAnchor="middle" fill={WATER_BLUE} className="text-[10.5px] font-bold">{fa ? 'تراز ۲' : 'Lvl 2'}</text>
    {/* Drop arrow */}
    <line x1={62} y1={40} x2={62} y2={66} stroke={FORCE_BLUE} strokeWidth="1.5" markerEnd="url(#g01_72-arr-b)" />
    <text x={208} y={94} textAnchor="middle" className="fill-current text-[10.5px] font-bold">{fa ? 'شن و ماسه' : 'Sand & Gravel'}</text>
    {/* Clay layer */}
    <line x1={70} y1={112} x2={275} y2={112} stroke="currentColor" strokeWidth="1.5" />
    <rect x={70} y={112} width={205} height={42} fill={SOIL_TAN} fillOpacity="0.1" />
    <circle cx={112} cy={138} r={3.6} fill={FORCE_RED} />
    <text x={98} y={138} fill={FORCE_RED} className="text-[11.5px] font-extrabold italic">A</text>
    <text x={208} y={136} textAnchor="middle" className="fill-current text-[10.5px] font-bold">{fa ? 'رس با نفوذپذیری کم' : 'Low-perm clay'}</text>
    {/* Bedrock */}
    <line x1={70} y1={154} x2={275} y2={154} stroke="currentColor" strokeWidth="2.2" />
    <rect x={70} y={154} width={205} height={7} fill="url(#g01_72-gnd)" />
    <text x={172} y={175} textAnchor="middle" className="fill-current text-[10.5px] font-bold">{fa ? 'سنگ بستر' : 'Bedrock'}</text>
  </svg>
);

/** Q75 (p.18): Sheet pile flow net with head 1.8 m, downstream 0.7 m, soil 4.5 m, point P. */
const GeoQ75Flownet: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 190" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'شبکه جریان زیر سپر با نقطه P و ناحیه خروجی AB' : 'Sheet pile flow net with point P and exit zone AB'} direction="ltr">
    <CommonDefs p="g01_75" />
    {/* Upstream water */}
    <line x1={38} y1={34} x2={150} y2={34} stroke={WATER_BLUE} strokeWidth="2" />
    <rect x={38} y={34} width={112} height={36} fill={WATER_BLUE} fillOpacity="0.14" />
    {/* Downstream water */}
    <line x1={150} y1={56} x2={270} y2={56} stroke={WATER_BLUE} strokeWidth="1.6" />
    <rect x={150} y={56} width={120} height={14} fill={WATER_BLUE} fillOpacity="0.12" />
    {/* Ground & impervious base */}
    <line x1={38} y1={70} x2={270} y2={70} stroke="currentColor" strokeWidth="1.8" />
    <line x1={38} y1={164} x2={270} y2={164} stroke="currentColor" strokeWidth="2.2" />
    <rect x={38} y={164} width={232} height={8} fill="url(#g01_75-gnd)" />
    {/* Sheet pile */}
    <line x1={150} y1={28} x2={150} y2={116} stroke="currentColor" strokeWidth="4" />
    {/* Flow lines (3 curved lines) */}
    <path d="M118,70 Q118,128 150,128 Q182,128 182,70" fill="none" stroke={WATER_BLUE} strokeWidth="1.3" />
    <path d="M84,70 Q84,146 150,146 Q216,146 216,70" fill="none" stroke={WATER_BLUE} strokeWidth="1.3" />
    <path d="M52,70 Q52,160 150,160 Q248,160 248,70" fill="none" stroke={WATER_BLUE} strokeWidth="1.3" />
    {/* Equipotential lines (8 drops: 4 left, center vertical, 4 right) */}
    <line x1={150} y1={116} x2={150} y2={164} stroke={FORCE_RED} strokeWidth="1.2" strokeDasharray="3,2" />
    <path d="M150,116 Q128,112 104,116 Q82,118 65,126" fill="none" stroke={FORCE_RED} strokeWidth="1" strokeOpacity="0.7" />
    <path d="M150,116 Q172,112 196,116 Q218,118 235,126" fill="none" stroke={FORCE_RED} strokeWidth="1" strokeOpacity="0.7" />
    <path d="M150,116 Q126,95 94,95 Q68,95 54,102" fill="none" stroke={FORCE_RED} strokeWidth="1" strokeOpacity="0.7" />
    <path d="M150,116 Q174,95 206,95 Q232,95 246,102" fill="none" stroke={FORCE_RED} strokeWidth="1" strokeOpacity="0.7" />
    {/* Point P */}
    <circle cx={72} cy={136} r={3.6} fill={FORCE_RED} />
    <text x={58} y={136} fill={FORCE_RED} className="text-[11.5px] font-extrabold italic">P</text>
    {/* Points A, B */}
    <text x={160} y={66} className="fill-current text-[10px] font-bold">A</text>
    <text x={160} y={84} className="fill-current text-[10px] font-bold">B</text>
    {/* Dims */}
    <DimLine p="g01_75" x1={164} y1={34} x2={164} y2={56} label="1.8 m" lx={192} ly={44} />
    <DimLine p="g01_75" x1={284} y1={56} x2={284} y2={70} label="0.7 m" lx={314} ly={63} />
    <DimLine p="g01_75" x1={284} y1={70} x2={284} y2={164} label="4.5 m" lx={314} ly={117} />
    <DimLine p="g01_75" x1={30} y1={136} x2={30} y2={164} label="1.5 m" lx={16} ly={150} />
  </svg>
);

/** Inline option SVGs for Q81 (p.19): contact pressure & elastic settlement profiles. */
export const getGeoFluids1401OptionDiagram = (questionId: string, choice: ArshadChoice): React.ReactNode | null => {
  if (questionId !== 'q_1401_81') return null;
  const xs = [26, 38, 50, 62, 74, 86, 98];
  const arrowLens: Record<ArshadChoice, number[]> = {
    1: [16, 16, 16, 16, 16, 16, 16],
    2: [16, 16, 16, 16, 16, 16, 16],
    3: [8, 16, 22, 26, 22, 16, 8],
    4: [-6, -12, -18, -22, -18, -12, -6],
  };
  const curve: Record<ArshadChoice, string> = {
    1: 'M 22,42 Q 62,72 102,42',
    2: 'M 22,42 Q 38,68 62,48 Q 86,68 102,42',
    3: 'M 22,42 Q 62,72 102,42',
    4: 'M 22,42 Q 38,68 62,48 Q 86,68 102,42',
  };
  return (
    <svg viewBox="0 0 124 76" className="mt-1.5 h-16 w-auto text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={`Profile ${choice}`} direction="ltr">
      <line x1={12} y1={42} x2={112} y2={42} stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" strokeDasharray="3,2" />
      <path d={curve[choice]} fill="none" stroke={FORCE_BLUE} strokeWidth="2.1" />
      {xs.map((x, i) => {
        const len = arrowLens[choice][i];
        return len > 0 ? (
          <g key={i} stroke={FORCE_RED} strokeWidth="1.2">
            <line x1={x} y1={42 - len} x2={x} y2={40} />
            <polygon points={`${x},42 ${x - 2.3},37 ${x + 2.3},37`} fill={FORCE_RED} />
          </g>
        ) : (
          <g key={i} stroke={FORCE_RED} strokeWidth="1.2">
            <line x1={x} y1={42} x2={x} y2={42 + len + 2} />
            <polygon points={`${x},${42 + len} ${x - 2.3},${47 + len} ${x + 2.3},${47 + len}`} fill={FORCE_RED} />
          </g>
        );
      })}
    </svg>
  );
};

/* ── FLUID MECHANICS & HYDRAULICS (Q86–Q101) ─────────────────────────────── */

/** Q86 (p.20): Uniform viscous flow V over a sphere with points A, B, C. */
const FluidsQ86Sphere: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 135" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'جریان سیال لزج از روی کره با نقاط A و B و C' : 'Viscous flow past a sphere with points A, B, C'} direction="ltr">
    <CommonDefs p="f01_86" />
    <line x1={42} y1={68} x2={100} y2={68} stroke={WATER_BLUE} strokeWidth="2.3" markerEnd="url(#f01_86-arr-b)" />
    <text x={70} y={54} textAnchor="middle" fill={WATER_BLUE} className="text-[12px] font-extrabold italic">V</text>
    <circle cx={168} cy={68} r={42} fill={WATER_BLUE} fillOpacity="0.1" stroke="currentColor" strokeWidth="1.8" />
    <circle cx={126} cy={68} r={3.6} fill={FORCE_RED} />
    <text x={112} y={71} textAnchor="end" fill={FORCE_RED} className="text-[12px] font-extrabold italic">A</text>
    <circle cx={168} cy={26} r={3.6} fill={FORCE_BLUE} />
    <text x={168} y={13} textAnchor="middle" fill={FORCE_BLUE} className="text-[12px] font-extrabold italic">B</text>
    <circle cx={210} cy={68} r={3.6} fill={FORCE_RED} />
    <text x={224} y={71} textAnchor="start" fill={FORCE_RED} className="text-[12px] font-extrabold italic">C</text>
  </svg>
);

/** Q87 (p.20): Tank depth h with bottom orifice A and vertical pipe B of length L. */
const FluidsQ87Tank: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 155" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مخزن با روزنه A و لوله قائم B به طول L' : 'Tank with orifice A and vertical pipe B of length L'} direction="ltr">
    <CommonDefs p="f01_87" />
    <rect x={82} y={36} width={116} height={54} fill={WATER_BLUE} fillOpacity="0.16" />
    <path d="M82,22 L82,90 L108,90 M120,90 L152,90 L152,140 M164,140 L164,90 L198,90 L198,22" fill="none" stroke="currentColor" strokeWidth="1.9" />
    <line x1={82} y1={36} x2={198} y2={36} stroke={WATER_BLUE} strokeWidth="1.5" />
    <WaterTri x={166} y={35} />
    <text x={114} y={80} textAnchor="middle" className="fill-current text-[12px] font-extrabold italic">A</text>
    <text x={158} y={80} textAnchor="middle" className="fill-current text-[12px] font-extrabold italic">B</text>
    <DimLine p="f01_87" x1={226} y1={36} x2={226} y2={90} label="h" lx={242} ly={63} />
    <DimLine p="f01_87" x1={226} y1={90} x2={226} y2={140} label="L" lx={242} ly={115} />
  </svg>
);

/** Q89 (p.20): Orifice A jet entering tube B connected to tank at C via U-tube manometer. */
const FluidsQ89Pitot: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 190" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'روزنه A روبه‌روی لوله B متصل به مانومتر U شکل' : 'Orifice A facing tube B connected to U-tube manometer'} direction="ltr">
    <CommonDefs p="f01_89" />
    {/* Tank water */}
    <rect x={100} y={32} width={104} height={68} fill={WATER_BLUE} fillOpacity="0.14" />
    <path d="M100,18 L100,72 M100,82 L100,100 L204,100 L204,84 M204,70 L204,18" fill="none" stroke="currentColor" strokeWidth="1.9" />
    <line x1={100} y1={32} x2={204} y2={32} stroke={WATER_BLUE} strokeWidth="1.6" />
    {/* Jet & inlet B */}
    <line x1={204} y1={72} x2={236} y2={72} stroke={WATER_BLUE} strokeWidth="1.4" strokeDasharray="3,2" />
    <line x1={204} y1={82} x2={236} y2={82} stroke={WATER_BLUE} strokeWidth="1.4" strokeDasharray="3,2" />
    {/* U-tube connecting C (left) to B (right) */}
    <path d="M100,72 L76,72 L76,125 C76,178 262,178 262,125 L262,72 L236,72" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M100,82 L86,82 L86,125 C86,166 252,166 252,125 L252,82 L236,82" fill="none" stroke="currentColor" strokeWidth="1.6" />
    {/* Heavy fluid γ2 bottom */}
    <path d="M80,140 C86,174 252,174 258,125 L252,125 C246,164 90,164 86,140 Z" fill={MERC_GRAY} fillOpacity="0.38" />
    {/* Labels */}
    <text x={82} y={64} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold italic">C</text>
    <text x={212} y={96} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold italic">A</text>
    <text x={240} y={96} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold italic">B</text>
    <text x={152} y={54} textAnchor="middle" className="fill-current text-[11.5px] font-bold">h</text>
    <DimLine p="f01_89" x1={164} y1={32} x2={164} y2={76} label="" />
    <text x={152} y={118} textAnchor="middle" className="fill-current text-[11px] font-bold">γ₁</text>
    <text x={169} y={160} textAnchor="middle" className="fill-current text-[11px] font-bold">γ₂</text>
    <DimLine p="f01_89" x1={212} y1={125} x2={212} y2={140} label="R" lx={196} ly={133} />
    <text x={248} y={32} textAnchor="middle" fill={FORCE_RED} className="text-[11px] font-bold">K_L = 1</text>
    <line x1={232} y1={37} x2={208} y2={66} stroke={FORCE_RED} strokeWidth="1.2" markerEnd="url(#f01_89-arr-r)" />
  </svg>
);

/** Q90 (p.21): 3D vertical pipe discharging linearly varying horizontal jet. */
const FluidsQ90Jet: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 185" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'جریان خروجی با توزیع سرعت خطی از ۰ تا ۱۰ متر بر ثانیه' : 'Nozzle discharging horizontal jet with linear velocity 0 to 10 m/s'} direction="ltr">
    <CommonDefs p="f01_90" />
    {/* Vertical supply pipe */}
    <rect x={118} y={24} width={32} height={74} fill={WATER_BLUE} fillOpacity="0.14" stroke="currentColor" strokeWidth="1.5" />
    <line x1={134} y1={4} x2={134} y2={22} stroke={FORCE_BLUE} strokeWidth="2.1" markerEnd="url(#f01_90-arr-b)" />
    <text x={150} y={14} fill={FORCE_BLUE} className="text-[11.5px] font-extrabold italic">Q</text>
    {/* Nozzle box */}
    <polygon points="72,118 148,88 212,114 136,144" fill={WATER_BLUE} fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
    <polygon points="72,118 136,144 136,158 72,132" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <polygon points="136,144 212,114 212,128 136,158" fill={WATER_BLUE} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.6" />
    {/* Linear velocity profile arrows from 0 to 10 m/s */}
    <line x1={136} y1={152} x2={224} y2={122} stroke={FORCE_RED} strokeWidth="1.5" />
    <line x1={154} y1={144} x2={170} y2={148} stroke={FORCE_RED} strokeWidth="1.3" markerEnd="url(#f01_90-arr-r)" />
    <line x1={174} y1={136} x2={208} y2={144} stroke={FORCE_RED} strokeWidth="1.3" markerEnd="url(#f01_90-arr-r)" />
    <line x1={194} y1={128} x2={244} y2={140} stroke={FORCE_RED} strokeWidth="1.3" markerEnd="url(#f01_90-arr-r)" />
    <line x1={212} y1={120} x2={278} y2={136} stroke={FORCE_RED} strokeWidth="1.6" markerEnd="url(#f01_90-arr-r)" />
    <text x={118} y={168} textAnchor="middle" className="fill-current text-[10.5px] font-bold">0 m/s</text>
    <text x={294} y={134} textAnchor="start" fill={FORCE_RED} className="text-[11px] font-extrabold">10 m/s</text>
    {/* Dims */}
    <text x={175} y={114} textAnchor="middle" className="fill-current text-[10.5px] font-bold">0.2 m</text>
    <text x={252} y={96} textAnchor="start" className="fill-current text-[11px] font-bold">h = 0.01 m</text>
  </svg>
);

/** Q91 (p.21): Horizontal pipe with mercury manometer (10 cm water + 20 cm mercury). */
const FluidsQ91Pipe: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 175" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'لوله افقی حاوی آب با مانومتر جیوه' : 'Horizontal water pipe with mercury manometer'} direction="ltr">
    <CommonDefs p="f01_91" />
    <circle cx={112} cy={104} r={46} fill={WATER_BLUE} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" />
    <circle cx={112} cy={104} r={3} fill="currentColor" />
    <text x={112} y={118} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold italic">A</text>
    <text x={112} y={136} textAnchor="middle" fill={WATER_BLUE} className="text-[10.5px] font-bold">{fa ? 'آب' : 'Water'}</text>
    {/* Manometer tube */}
    <path d="M158,104 L182,104 L182,22" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M158,112 L192,112 L192,22" fill="none" stroke="currentColor" strokeWidth="1.6" />
    {/* Water segment (10 cm) */}
    <rect x={183} y={76} width={8} height={35} fill={WATER_BLUE} fillOpacity="0.28" />
    {/* Mercury segment (20 cm) */}
    <rect x={183} y={32} width={8} height={44} fill={MERC_GRAY} fillOpacity="0.65" />
    <text x={156} y={40} textAnchor="end" className="fill-current text-[10.5px] font-bold">{fa ? 'جیوه' : 'Hg'}</text>
    <line x1={160} y1={42} x2={180} y2={52} stroke="currentColor" strokeOpacity="0.7" strokeWidth="1" markerEnd="url(#f01_91-arr-k)" />
    <DimLine p="f01_91" x1={212} y1={32} x2={212} y2={76} label="20 cm" lx={242} ly={54} />
    <DimLine p="f01_91" x1={212} y1={76} x2={212} y2={108} label="10 cm" lx={242} ly={92} />
  </svg>
);

/** Q95 (p.22): Three water tanks on scales comparing weight readings. */
const FluidsQ95Scales: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 150" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'سه مخزن آب روی ترازو در حالت‌های ۱ و ۲ و ۳' : 'Three water tanks on scales comparing cases 1, 2, 3'} direction="ltr">
    <CommonDefs p="f01_95" />
    {[
      { x: 24, n: '(3)', mode: 'bottom' },
      { x: 136, n: '(2)', mode: 'suspended' },
      { x: 248, n: '(1)', mode: 'empty' },
    ].map(({ x, n, mode }) => (
      <g key={n}>
        <rect x={x + 8} y={32} width={72} height={60} fill={WATER_BLUE} fillOpacity="0.16" />
        <path d={`M${x + 8},18 L${x + 8},92 L${x + 80},92 L${x + 80},18`} fill="none" stroke="currentColor" strokeWidth="1.8" />
        <line x1={x + 8} y1={32} x2={x + 80} y2={32} stroke={WATER_BLUE} strokeWidth="1.4" />
        <WaterTri x={x + 68} y={31} />
        {mode === 'suspended' && (
          <>
            <line x1={x + 44} y1={8} x2={x + 44} y2={46} stroke="currentColor" strokeWidth="1.4" />
            <rect x={x + 30} y={46} width={28} height={26} fill={MERC_GRAY} fillOpacity="0.28" stroke="currentColor" strokeWidth="1.5" />
            <text x={x + 44} y={62} textAnchor="middle" className="fill-current text-[11px] font-extrabold">W</text>
          </>
        )}
        {mode === 'bottom' && (
          <>
            <rect x={x + 30} y={66} width={28} height={26} fill={MERC_GRAY} fillOpacity="0.28" stroke="currentColor" strokeWidth="1.5" />
            <text x={x + 44} y={82} textAnchor="middle" className="fill-current text-[11px] font-extrabold">W</text>
          </>
        )}
        {/* Scale */}
        <rect x={x + 18} y={96} width={52} height={5} fill="none" stroke="currentColor" strokeWidth="1.4" />
        <line x1={x + 44} y1={101} x2={x + 44} y2={108} stroke="currentColor" strokeWidth="1.4" />
        <rect x={x + 12} y={108} width={64} height={18} fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx={x + 44} cy={117} r={5.5} fill="none" stroke="currentColor" strokeWidth="1.2" />
        <text x={x + 44} y={142} textAnchor="middle" className="fill-current text-[12px] font-extrabold">{n}</text>
      </g>
    ))}
  </svg>
);

/** Q101 (p.23): Discharge-Slope diagram with Diagram I (y = 5 ft) and Diagram II (critical slope). */
const FluidsQ101QS: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 190" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'نمودار دبی-شیب با ناحیه‌های A و B و نقطه C' : 'Discharge-Slope diagram showing Diagram I, Diagram II, regions A, B and point C'} direction="ltr">
    <CommonDefs p="f01_101" />
    {/* Axes */}
    <line x1={52} y1={154} x2={315} y2={154} stroke="currentColor" strokeWidth="1.7" markerEnd="url(#f01_101-arr-k)" />
    <line x1={52} y1={154} x2={52} y2={20} stroke="currentColor" strokeWidth="1.7" markerEnd="url(#f01_101-arr-k)" />
    <text x={182} y={176} textAnchor="middle" className="fill-current text-[11px] font-bold">{fa ? 'شیب' : 'Slope'}</text>
    <text x={24} y={88} textAnchor="middle" className="fill-current text-[11px] font-bold">{fa ? 'دبی' : 'Q'}</text>
    {/* Shaded region A */}
    <path d="M52,154 Q112,92 178,76 Q178,132 198,154 Z" fill="url(#f01_101-hatch)" />
    {/* Diagram I curve */}
    <path d="M52,154 Q120,86 250,48" fill="none" stroke={FORCE_BLUE} strokeWidth="2.1" />
    <text x={260} y={48} fill={FORCE_BLUE} className="text-[11px] font-extrabold">Diagram I</text>
    <text x={142} y={82} transform="rotate(-22,142,82)" fill={FORCE_BLUE} className="text-[9px] font-bold">Limiting Q (y = 5 ft)</text>
    {/* Diagram II critical slope curve */}
    <path d="M174,26 Q176,120 206,154" fill="none" stroke={FORCE_RED} strokeWidth="2.1" />
    <text x={176} y={18} textAnchor="middle" fill={FORCE_RED} className="text-[11px] font-extrabold">Diagram II</text>
    {/* Labels A, B, C */}
    <rect x={110} y={122} width={18} height={18} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.2" />
    <text x={119} y={132} textAnchor="middle" dominantBaseline="middle" className="fill-current text-[10.5px] font-extrabold">A</text>
    <rect x={236} y={96} width={18} height={18} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.2" />
    <text x={245} y={106} textAnchor="middle" dominantBaseline="middle" className="fill-current text-[10.5px] font-extrabold">B</text>
    <circle cx={180} cy={118} r={3.6} fill={FORCE_RED} />
    <text x={196} y={118} fill={FORCE_RED} className="text-[11.5px] font-extrabold">C</text>
    {/* Inset channel */}
    <path d="M64,34 L64,58 L108,58 L108,34" fill="none" stroke="currentColor" strokeWidth="1.3" />
    <line x1={64} y1={42} x2={108} y2={42} stroke={WATER_BLUE} strokeWidth="1.2" />
    <text x={86} y={70} textAnchor="middle" className="fill-current text-[9.5px] font-bold">10&apos;</text>
    <text x={118} y={50} className="fill-current text-[9.5px] font-bold">y</text>
  </svg>
);

export const renderGeoFluids1401Diagram = (diagramId: string | undefined, fa: boolean): React.ReactNode | null => {
  switch (diagramId) {
    case '1401_q66_slope': return <GeoQ66Slope fa={fa} />;
    case '1401_q67_seepage': return <GeoQ67Seepage fa={fa} />;
    case '1401_q68_footing': return <GeoQ68Footing fa={fa} />;
    case '1401_q69_perm': return <GeoQ69Perm fa={fa} />;
    case '1401_q72_wt': return <GeoQ72WT fa={fa} />;
    case '1401_q75_flownet': return <GeoQ75Flownet fa={fa} />;
    case '1401_q86_sphere': return <FluidsQ86Sphere fa={fa} />;
    case '1401_q87_tank': return <FluidsQ87Tank fa={fa} />;
    case '1401_q89_pitot': return <FluidsQ89Pitot fa={fa} />;
    case '1401_q90_jet': return <FluidsQ90Jet fa={fa} />;
    case '1401_q91_pipe': return <FluidsQ91Pipe fa={fa} />;
    case '1401_q95_scales': return <FluidsQ95Scales fa={fa} />;
    case '1401_q101_qs': return <FluidsQ101QS fa={fa} />;
    default: return null;
  }
};
