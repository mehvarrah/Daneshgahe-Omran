import React from 'react';
import type { ArshadChoice } from '../../data/arshad/arshad_1264_exams';

interface DiagramProps {
  fa: boolean;
}

const WATER_BLUE = '#0284C7';
const WATER_FILL = '#38BDF8';
const FORCE_BLUE = '#0066D6';
const FORCE_RED = '#DC2626';
const SOIL_TAN = '#B45309';

const CommonDefs: React.FC<{ p: string }> = ({ p }) => (
  <defs>
    <pattern id={`${p}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.2" />
    </pattern>
    <pattern id={`${p}-gnd`} width="8" height="7" patternUnits="userSpaceOnUse">
      <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1.1" />
    </pattern>
    <marker id={`${p}-arr-b`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1,1 L7,4 L1,7 Z" fill={FORCE_BLUE} />
    </marker>
    <marker id={`${p}-arr-w`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1,1 L7,4 L1,7 Z" fill={WATER_BLUE} />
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
    <text x={lx ?? (x1 + x2) / 2} y={ly ?? (y1 + y2) / 2} textAnchor="middle" dominantBaseline="middle" className="fill-current text-[11.5px] font-bold">
      {label}
    </text>
  </g>
);

const WaterTriangle: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <polygon points={`${x},${y} ${x - 6},${y - 8} ${x + 6},${y - 8}`} fill="none" stroke={WATER_BLUE} strokeWidth="1.3" />
    <line x1={x - 9} y1={y + 3} x2={x + 9} y2={y + 3} stroke={WATER_BLUE} strokeWidth="1.1" />
  </g>
);

/* ─────────────────────────── GEOTECH 1403 (12 main + Q62 options) ─────────────────────────── */

/** Q63 (p.17): Sheet pile cofferdam flow net with points A and B (2 m apart vertically). */
const GeoQ63SheetPileFlow: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 205" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'شبکه جریان اطراف سپر کوبیده شده در بستر دریا با نقاط A و B' : 'Sheet pile flow net with vertical points A and B'} direction="ltr">
    <CommonDefs p="g03_63" />
    {/* Water left (high) & right (low) */}
    <rect x={28} y={38} width={154} height={46} fill={WATER_FILL} fillOpacity="0.22" />
    <line x1={28} y1={38} x2={182} y2={38} stroke={WATER_BLUE} strokeWidth="2" />
    <WaterTriangle x={86} y={38} />
    <rect x={188} y={68} width={154} height={16} fill={WATER_FILL} fillOpacity="0.22" />
    <line x1={188} y1={68} x2={342} y2={68} stroke={WATER_BLUE} strokeWidth="2" />
    <WaterTriangle x={286} y={68} />
    {/* Soil */}
    <rect x={28} y={84} width={314} height={96} fill={SOIL_TAN} fillOpacity="0.1" />
    <rect x={28} y={180} width={314} height={14} fill={`url(#g03_63-hatch)`} stroke="currentColor" strokeWidth="1.4" />
    {/* Sheet pile */}
    <rect x={182} y={24} width={6} height={112} fill="currentColor" />
    <text x={198} y={30} className="fill-current text-[11px] font-bold">Sheet pile</text>
    {/* Flow curves */}
    <path d="M142,84 Q146,144 185,146 Q224,144 228,84" fill="none" stroke={WATER_BLUE} strokeWidth="1.4" />
    <path d="M98,84 Q102,164 185,166 Q268,164 272,84" fill="none" stroke={WATER_BLUE} strokeWidth="1.4" />
    {/* Equipotential lines */}
    <line x1={154} y1={134} x2={96} y2={178} stroke="currentColor" strokeOpacity="0.45" strokeDasharray="4 3" />
    <line x1={185} y1={136} x2={185} y2={180} stroke="currentColor" strokeOpacity="0.45" strokeDasharray="4 3" />
    <line x1={216} y1={134} x2={274} y2={178} stroke="currentColor" strokeOpacity="0.45" strokeDasharray="4 3" />
    {/* Points A & B */}
    <circle cx={158} cy={104} r={3.5} fill={FORCE_RED} />
    <text x={146} y={108} textAnchor="end" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">A</text>
    <circle cx={158} cy={132} r={3.5} fill={FORCE_RED} />
    <text x={146} y={136} textAnchor="end" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">B</text>
    <DimLine p="g03_63" x1={168} y1={104} x2={168} y2={132} label="2 m" lx={124} ly={118} />
  </svg>
);

/** Q64 (p.18): Upward seepage permeameter tube with section x-x. */
const GeoQ64Permeameter: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 205" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'آزمایش نفوذپذیری با جریان رو به بالا و مقطع x-x' : 'Upward seepage permeameter test tube'} direction="ltr">
    <CommonDefs p="g03_64" />
    {/* Main column */}
    <rect x={118} y={66} width={44} height={106} fill={WATER_FILL} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" />
    {/* Soil sample */}
    <rect x={118} y={96} width={44} height={70} fill={SOIL_TAN} fillOpacity="0.24" stroke="currentColor" strokeWidth="1.5" />
    <text x={140} y={128} textAnchor="middle" className="fill-current text-[11px] font-extrabold">{fa ? 'خاک' : 'Soil'}</text>
    {/* Connecting supply tube from right reservoir */}
    <path d="M140,172 L140,188 L194,188 L194,28" fill="none" stroke={WATER_BLUE} strokeWidth="2.5" />
    <rect x={182} y={18} width={24} height={14} fill={WATER_FILL} fillOpacity="0.3" stroke="currentColor" strokeWidth="1.4" />
    {/* Section x-x */}
    <line x1={96} y1={134} x2={182} y2={134} stroke={FORCE_RED} strokeWidth="1.5" strokeDasharray="5 3" />
    <text x={86} y={138} textAnchor="end" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">x</text>
    <text x={190} y={138} className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">x</text>
    {/* Dimensions */}
    <DimLine p="g03_64" x1={86} y1={24} x2={86} y2={66} label="2 m" lx={64} ly={45} />
    <DimLine p="g03_64" x1={86} y1={66} x2={86} y2={96} label="1 m" lx={64} ly={81} />
    <DimLine p="g03_64" x1={86} y1={96} x2={86} y2={134} label="2 m" lx={64} ly={115} />
    <DimLine p="g03_64" x1={86} y1={134} x2={86} y2={166} label="2 m" lx={64} ly={150} />
  </svg>
);

/** Q65 (p.18): Capillary zone thickness 2 m with midpoint A at 1 m above WT. */
const GeoQ65CapillaryZone: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 125" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'ناحیه موئینگی به ضخامت ۲ متر و نقطه A در میانه آن' : 'Capillary zone thickness 2 m with midpoint A'} direction="ltr">
    <CommonDefs p="g03_65" />
    <line x1={68} y1={26} x2={300} y2={26} stroke="currentColor" strokeWidth="1.9" />
    <rect x={68} y={38} width={232} height={58} fill={WATER_FILL} fillOpacity="0.2" stroke={WATER_BLUE} strokeWidth="1.4" strokeDasharray="5 3" />
    <line x1={68} y1={96} x2={300} y2={96} stroke={WATER_BLUE} strokeWidth="1.9" />
    <WaterTriangle x={274} y={96} />
    {/* Midpoint A */}
    <circle cx={182} cy={67} r={3.5} fill={FORCE_RED} />
    <text x={196} y={71} className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">A</text>
    <DimLine p="g03_65" x1={154} y1={67} x2={154} y2={96} label="1 m" lx={130} ly={82} />
    <DimLine p="g03_65" x1={322} y1={38} x2={322} y2={96} label="2 m" lx={344} ly={67} />
    <text x={46} y={71} textAnchor="end" className="fill-current text-[11px] font-bold">{fa ? 'ناحیه موئینگی' : 'Capillary'}</text>
  </svg>
);

/** Q66 (p.18): Two adjacent buildings 1 (existing) and 2 (planned) with points A, B, C. */
const GeoQ66AdjacentBldgs: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 165" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'ساختمان ۱ موجود و ساختمان ۲ مجاور با نقاط A و B و C در عمق' : 'Adjacent buildings 1 and 2 with subsurface points A, B, C'} direction="ltr">
    <CommonDefs p="g03_66" />
    <line x1={34} y1={108} x2={308} y2={108} stroke="currentColor" strokeWidth="2" />
    {/* Building 1 */}
    <rect x={86} y={28} width={68} height={72} fill="#94A3B8" fillOpacity="0.2" stroke="currentColor" strokeWidth="2" />
    <rect x={86} y={100} width={68} height={8} fill={`url(#g03_66-hatch)`} stroke="currentColor" strokeWidth="1.5" />
    <circle cx={120} cy={18} r={10} fill="#FFFFFF" className="dark:fill-[#0E2438]" stroke="currentColor" strokeWidth="1.5" />
    <text x={120} y={22} textAnchor="middle" className="fill-current text-[11px] font-extrabold">1</text>
    {/* Building 2 (dashed) */}
    <rect x={156} y={28} width={68} height={72} fill={FORCE_BLUE} fillOpacity="0.08" stroke={FORCE_BLUE} strokeWidth="1.8" strokeDasharray="5 3" />
    <rect x={156} y={100} width={68} height={8} fill={`url(#g03_66-hatch)`} stroke={FORCE_BLUE} strokeWidth="1.5" />
    <circle cx={190} cy={18} r={10} fill="#FFFFFF" className="dark:fill-[#0E2438]" stroke={FORCE_BLUE} strokeWidth="1.5" />
    <text x={190} y={22} textAnchor="middle" className="fill-[#0066D6] text-[11px] font-extrabold dark:fill-[#64B5FF]">2</text>
    {/* Subsurface points A, B, C */}
    <circle cx={120} cy={136} r={3.2} fill={FORCE_RED} />
    <text x={108} y={140} textAnchor="end" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">A</text>
    <circle cx={155} cy={136} r={3.2} fill={FORCE_RED} />
    <text x={155} y={154} textAnchor="middle" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">B</text>
    <circle cx={224} cy={136} r={3.2} fill={FORCE_RED} />
    <text x={236} y={140} className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">C</text>
  </svg>
);

/** Q67 (p.19): Layered soil profile: 4 m clay, WT, 1 m sand, 2 m clay. */
const GeoQ67ClaySettlement: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 185" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'پروفیل خاک لایه‌ای: ۴ متر رس، ۱ متر ماسه، ۲ متر رس' : 'Layered soil profile for consolidation settlement'} direction="ltr">
    <CommonDefs p="g03_67" />
    {/* 4 m clay */}
    <rect x={84} y={22} width={220} height={74} fill={SOIL_TAN} fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" />
    <text x={100} y={48} className="fill-current text-[11px] font-bold">Cᵥ = 0.2π×10⁻⁵ m²/s</text>
    <text x={100} y={68} className="fill-current text-[11px] font-bold">k = π×10⁻⁶ cm/s</text>
    <text x={286} y={62} textAnchor="end" className="fill-current text-[12px] font-extrabold">{fa ? 'رس' : 'Clay'}</text>
    {/* WT */}
    <WaterTriangle x={112} y={96} />
    {/* 1 m sand */}
    <rect x={84} y={96} width={220} height={24} fill="#F59E0B" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.5" />
    <text x={286} y={112} textAnchor="end" className="fill-current text-[11.5px] font-extrabold">{fa ? 'ماسه' : 'Sand'}</text>
    {/* 2 m clay */}
    <rect x={84} y={120} width={220} height={46} fill={SOIL_TAN} fillOpacity="0.18" stroke="currentColor" strokeWidth="1.6" />
    <text x={100} y={140} className="fill-current text-[10.5px] font-bold">Cᵥ = 0.2π×10⁻⁵ m²/s</text>
    <text x={100} y={156} className="fill-current text-[10.5px] font-bold">k = π×10⁻⁶ cm/s</text>
    <text x={286} y={147} textAnchor="end" className="fill-current text-[12px] font-extrabold">{fa ? 'رس' : 'Clay'}</text>
    {/* Bottom hatch */}
    <rect x={84} y={166} width={220} height={8} fill={`url(#g03_67-hatch)`} />
    {/* Dims */}
    <DimLine p="g03_67" x1={58} y1={22} x2={58} y2={96} label="4 m" lx={36} ly={59} />
    <DimLine p="g03_67" x1={58} y1={96} x2={58} y2={120} label="1 m" lx={36} ly={108} />
    <DimLine p="g03_67" x1={58} y1={120} x2={58} y2={166} label="2 m" lx={36} ly={143} />
  </svg>
);

/** Q68 (p.19): Excess pore pressure isochrones at T=1 day and T=100 days. */
const GeoQ68Isochrones: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 430 165" className="mx-auto h-auto w-full max-w-[430px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'نمودار تغییرات فشار آب حفره‌ای در روز ۱ و روز ۱۰۰' : 'Excess pore water pressure isochrones at T=1 day and T=100 day'} direction="ltr">
    <CommonDefs p="g03_68" />
    {/* Clay layer with uniform load */}
    <line x1={26} y1={38} x2={126} y2={38} stroke={FORCE_BLUE} strokeWidth="1.6" />
    {[34, 54, 74, 94, 114].map((x) => (
      <line key={x} x1={x} y1={38} x2={x} y2={58} stroke={FORCE_BLUE} strokeWidth="1.4" markerEnd="url(#g03_68-arr-b)" />
    ))}
    <rect x={26} y={60} width={100} height={70} fill={SOIL_TAN} fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" />
    <text x={76} y={98} textAnchor="middle" className="fill-current text-[11px] font-bold">{fa ? 'لایه رس' : 'Clay'}</text>
    <text x={76} y={146} textAnchor="middle" className="fill-current text-[10.5px] font-bold">{fa ? 'خاک ماسه' : 'Sand'}</text>
    {/* T = 1 day */}
    <g transform="translate(178,60)">
      <polygon points="48,0 0,20 0,50 48,70" fill={WATER_FILL} fillOpacity="0.25" stroke={WATER_BLUE} strokeWidth="1.8" />
      <line x1={48} y1={0} x2={48} y2={70} stroke="currentColor" strokeWidth="1.6" />
      <text x={24} y={38} textAnchor="middle" className="fill-current text-[10px] font-extrabold">100 kPa</text>
      <text x={66} y={12} className="fill-current text-[9.5px] font-bold">2 m</text>
      <text x={66} y={38} className="fill-current text-[9.5px] font-bold">3 m</text>
      <text x={66} y={64} className="fill-current text-[9.5px] font-bold">2 m</text>
      <text x={24} y={88} textAnchor="middle" className="fill-current text-[11px] font-extrabold">T = 1 day</text>
    </g>
    {/* T = 100 day */}
    <g transform="translate(310,60)">
      <polygon points="48,0 20,30 20,40 48,70" fill={FORCE_RED} fillOpacity="0.22" stroke={FORCE_RED} strokeWidth="1.8" />
      <line x1={48} y1={0} x2={48} y2={70} stroke="currentColor" strokeWidth="1.6" />
      <text x={34} y={38} textAnchor="middle" className="fill-current text-[10px] font-extrabold">50 kPa</text>
      <text x={66} y={16} className="fill-current text-[9.5px] font-bold">3 m</text>
      <text x={66} y={38} className="fill-current text-[9.5px] font-bold">1 m</text>
      <text x={66} y={60} className="fill-current text-[9.5px] font-bold">3 m</text>
      <text x={24} y={88} textAnchor="middle" className="fill-current text-[11px] font-extrabold">T = 100 day</text>
    </g>
  </svg>
);

/** Q69 (p.19): Soil element under total stresses σ1 = 600 kPa and σ3. */
const GeoQ69TriaxialElement: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 280 170" className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'المان خاک تحت تنش کل قائم ۶۰۰ کیلوپاسکال و جانبی σ3' : 'Soil element under principal total stresses'} direction="ltr">
    <CommonDefs p="g03_69" />
    <rect x={100} y={54} width={72} height={64} fill={SOIL_TAN} fillOpacity="0.14" stroke="currentColor" strokeWidth="2" />
    <line x1={136} y1={16} x2={136} y2={51} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#g03_69-arr-r)" />
    <line x1={136} y1={154} x2={136} y2={121} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#g03_69-arr-r)" />
    <text x={148} y={36} className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">σ₁ = 600 kPa</text>
    <line x1={58} y1={86} x2={97} y2={86} stroke={FORCE_BLUE} strokeWidth="2.2" markerEnd="url(#g03_69-arr-b)" />
    <line x1={214} y1={86} x2={175} y2={86} stroke={FORCE_BLUE} strokeWidth="2.2" markerEnd="url(#g03_69-arr-b)" />
    <text x={222} y={90} className="fill-[#0066D6] text-[13px] font-extrabold dark:fill-[#64B5FF]">σ₃</text>
  </svg>
);

/** Q70 (p.20): Cohesive clay slope with slip planes AB and CD. */
const GeoQ70ClaySlope: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 165" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'شیروانی خاک رسی با دو سطح لغزش AB و CD' : 'Cohesive clay slope with slip planes AB and CD'} direction="ltr">
    <CommonDefs p="g03_70" />
    {/* Slope geometry */}
    <polyline points="26,136 122,136 122,36 284,36" fill="none" stroke="currentColor" strokeWidth="2.3" />
    {/* Slip planes AB and CD */}
    <line x1={122} y1={136} x2={228} y2={36} stroke={FORCE_RED} strokeWidth="2" strokeDasharray="5 3" />
    <line x1={122} y1={86} x2={175} y2={36} stroke={FORCE_BLUE} strokeWidth="2" strokeDasharray="5 3" />
    {/* Labels */}
    <text x={118} y={150} textAnchor="end" className="fill-current text-[12px] font-extrabold">A</text>
    <text x={228} y={26} textAnchor="middle" className="fill-current text-[12px] font-extrabold">B</text>
    <text x={112} y={88} textAnchor="end" className="fill-current text-[12px] font-extrabold">C</text>
    <text x={175} y={26} textAnchor="middle" className="fill-current text-[12px] font-extrabold">D</text>
    {/* Dims */}
    <DimLine p="g03_70" x1={84} y1={36} x2={84} y2={86} label="4 m" lx={62} ly={61} />
    <DimLine p="g03_70" x1={84} y1={86} x2={84} y2={136} label="4 m" lx={62} ly={111} />
    <DimLine p="g03_70" x1={122} y1={16} x2={175} y2={16} label="3 m" lx={148} ly={8} />
    <DimLine p="g03_70" x1={175} y1={16} x2={228} y2={16} label="3 m" lx={201} ly={8} />
    {/* Properties */}
    <text x={260} y={82} className="fill-current text-[11.5px] font-bold">Cᵤ = 20 kPa</text>
    <text x={260} y={104} className="fill-current text-[11.5px] font-bold">γ = 20 kN/m³</text>
  </svg>
);

/** Q71 (p.20): Retaining wall moving left showing active (1,2,3) and passive (4,5,6) planes. */
const GeoQ71FailurePlanes: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 165" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'سطوح گسیختگی ۱ تا ۶ پشت و جلوی دیوار حائل متحرک' : 'Active and passive failure planes behind and ahead of retaining wall'} direction="ltr">
    <CommonDefs p="g03_71" />
    {/* Wall */}
    <rect x={160} y={24} width={16} height={116} fill={`url(#g03_71-hatch)`} stroke="currentColor" strokeWidth="2" />
    <line x1={176} y1={24} x2={342} y2={24} stroke="currentColor" strokeWidth="1.9" />
    <line x1={38} y1={116} x2={160} y2={116} stroke="currentColor" strokeWidth="1.9" />
    {/* Movement arrow left */}
    <line x1={154} y1={78} x2={98} y2={78} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#g03_71-arr-r)" />
    <text x={94} y={66} className="fill-[#DC2626] text-[10.5px] font-extrabold dark:fill-[#F87171]">{fa ? 'جهت حرکت' : 'Wall motion'}</text>
    {/* Active planes 1, 2, 3 */}
    <line x1={176} y1={140} x2={326} y2={24} stroke={FORCE_BLUE} strokeWidth="1.5" strokeDasharray="4 3" />
    <line x1={176} y1={140} x2={278} y2={24} stroke={FORCE_BLUE} strokeWidth="1.8" />
    <line x1={176} y1={140} x2={228} y2={24} stroke={FORCE_BLUE} strokeWidth="1.5" strokeDasharray="4 3" />
    <text x={326} y={16} textAnchor="middle" className="fill-current text-[11px] font-extrabold">1</text>
    <text x={278} y={16} textAnchor="middle" className="fill-current text-[11px] font-extrabold">2</text>
    <text x={228} y={16} textAnchor="middle" className="fill-current text-[11px] font-extrabold">3</text>
    {/* Passive planes 4, 5, 6 */}
    <line x1={160} y1={140} x2={130} y2={116} stroke={FORCE_RED} strokeWidth="1.5" strokeDasharray="4 3" />
    <line x1={160} y1={140} x2={100} y2={116} stroke={FORCE_RED} strokeWidth="1.8" />
    <line x1={160} y1={140} x2={68} y2={116} stroke={FORCE_RED} strokeWidth="1.5" strokeDasharray="4 3" />
    <text x={130} y={108} textAnchor="middle" className="fill-current text-[11px] font-extrabold">4</text>
    <text x={100} y={108} textAnchor="middle" className="fill-current text-[11px] font-extrabold">5</text>
    <text x={68} y={108} textAnchor="middle" className="fill-current text-[11px] font-extrabold">6</text>
  </svg>
);

/** Q76 (p.21): Rigid strip footings (A) width B under 2q and (B) width 2B under q. */
const GeoQ76StripFootings: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 135" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'دو پی نواری صلب A با عرض B و بار 2q و پی B با عرض 2B و بار q' : 'Two rigid strip footings A and B comparing settlement'} direction="ltr">
    <CommonDefs p="g03_76" />
    <line x1={28} y1={72} x2={352} y2={72} stroke="currentColor" strokeWidth="1.8" />
    {/* Footing A */}
    <rect x={76} y={60} width={44} height={12} fill={`url(#g03_76-hatch)`} stroke="currentColor" strokeWidth="1.8" />
    {[82, 98, 114].map((x) => (
      <line key={x} x1={x} y1={28} x2={x} y2={58} stroke={FORCE_RED} strokeWidth="1.7" markerEnd="url(#g03_76-arr-r)" />
    ))}
    <line x1={78} y1={28} x2={118} y2={28} stroke={FORCE_RED} strokeWidth="1.8" />
    <text x={66} y={32} textAnchor="end" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">2q</text>
    <text x={98} y={90} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">(A)</text>
    <DimLine p="g03_76" x1={76} y1={108} x2={120} y2={108} label="B" lx={98} ly={122} />
    {/* Footing B */}
    <rect x={212} y={60} width={88} height={12} fill={`url(#g03_76-hatch)`} stroke="currentColor" strokeWidth="1.8" />
    {[220, 238, 256, 274, 292].map((x) => (
      <line key={x} x1={x} y1={40} x2={x} y2={58} stroke={FORCE_BLUE} strokeWidth="1.6" markerEnd="url(#g03_76-arr-b)" />
    ))}
    <line x1={216} y1={40} x2={296} y2={40} stroke={FORCE_BLUE} strokeWidth="1.8" />
    <text x={306} y={44} className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">q</text>
    <text x={256} y={90} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">(B)</text>
    <DimLine p="g03_76" x1={212} y1={108} x2={300} y2={108} label="2B" lx={256} ly={122} />
  </svg>
);

/** Q77 (p.21): Retaining wall with water table at 2 m depth and point A at 5 m depth. */
const GeoQ77WallStressA: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 190" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'دیوار حائل با سطح آب در عمق ۲ متر و نقطه A در عمق ۵ متر' : 'Retaining wall with water table at 2 m and point A at 5 m'} direction="ltr">
    <CommonDefs p="g03_77" />
    <rect x={166} y={24} width={16} height={144} fill={`url(#g03_77-hatch)`} stroke="currentColor" strokeWidth="1.9" />
    <line x1={182} y1={24} x2={322} y2={24} stroke="currentColor" strokeWidth="1.9" />
    <rect x={182} y={64} width={140} height={104} fill={WATER_FILL} fillOpacity="0.16" />
    <line x1={182} y1={64} x2={322} y2={64} stroke={WATER_BLUE} strokeWidth="1.7" />
    <WaterTriangle x={286} y={64} />
    <line x1={120} y1={168} x2={322} y2={168} stroke="currentColor" strokeWidth="1.9" />
    {/* Point A */}
    <rect x={198} y={118} width={12} height={12} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke={FORCE_RED} strokeWidth="1.8" />
    <text x={222} y={128} className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">A</text>
    {/* Dims */}
    <DimLine p="g03_77" x1={146} y1={24} x2={146} y2={64} label="2 m" lx={124} ly={44} />
    <DimLine p="g03_77" x1={146} y1={64} x2={146} y2={124} label="3 m" lx={124} ly={94} />
    <DimLine p="g03_77" x1={146} y1={124} x2={146} y2={168} label="2 m" lx={124} ly={146} />
    {/* Soil props */}
    <text x={22} y={56} className="fill-current text-[11.5px] font-bold">γ = 16 kN/m³</text>
    <text x={22} y={92} className="fill-current text-[11.5px] font-bold">γₛₐₜ = 18 kN/m³</text>
    <text x={22} y={128} className="fill-current text-[11.5px] font-bold">γ_w = 10 kN/m³</text>
  </svg>
);

/** Q78 (p.21): Driven concrete pile in sand (3 m above ground, 5 m embedded). */
const GeoQ78DrivenPile: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 430 185" className="mx-auto h-auto w-full max-w-[430px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'شمع بتنی کوبیده‌شده در خاک ماسه‌ای با طول مدفون ۵ متر' : 'Driven concrete pile embedded 5 m in sand'} direction="ltr">
    <CommonDefs p="g03_78" />
    <line x1={28} y1={84} x2={198} y2={84} stroke="currentColor" strokeWidth="2" />
    <rect x={28} y={84} width={170} height={8} fill={`url(#g03_78-gnd)`} />
    <rect x={100} y={44} width={22} height={114} fill={`url(#g03_78-hatch)`} stroke="currentColor" strokeWidth="2" />
    <line x1={111} y1={14} x2={111} y2={42} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#g03_78-arr-r)" />
    <text x={122} y={28} className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">Pᵤ = ?</text>
    <text x={54} y={118} className="fill-current text-[12px] font-bold">Sand</text>
    <DimLine p="g03_78" x1={144} y1={44} x2={144} y2={84} label="3 m" lx={168} ly={64} />
    <DimLine p="g03_78" x1={144} y1={84} x2={144} y2={158} label="5 m" lx={168} ly={121} />
    {/* Parameters */}
    <rect x={212} y={26} width={206} height={134} rx="9" fill="#F8FAFC" className="dark:fill-[#13314B]" stroke="currentColor" strokeOpacity="0.22" />
    <text x={226} y={50} className="fill-current text-[11px] font-bold">Pile: D = 0.5 m, γ = 2500 kg/m³</text>
    <text x={226} y={76} className="fill-current text-[11px] font-bold">Sand: c = 0, φ = 45°</text>
    <text x={226} y={100} className="fill-current text-[11px] font-bold">δ = (2/3)φ = 30°</text>
    <text x={226} y={124} className="fill-current text-[11px] font-bold">γ = 1600 kg/m³</text>
    <text x={226} y={148} className="fill-current text-[11px] font-bold">σₕ = kσᵥ = 1.2 σᵥ</text>
  </svg>
);

/* ─────────────────────────── FLUIDS 1403 (7 main diagrams) ─────────────────────────── */

/** Q84 (p.23): Stepped L-shaped gate holding liquid γ with hinge at bottom right. */
const FluidsQ84SteppedGate: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 190" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'دریچه پله‌ای شکل با لولا و نیروی نگهدارنده F' : 'Stepped hinged gate holding liquid gamma'} direction="ltr">
    <CommonDefs p="f03_84" />
    {/* Liquid */}
    <path d="M36,36 L146,36 L146,96 L216,96 L216,158 L36,158 Z" fill={WATER_FILL} fillOpacity="0.2" />
    <line x1={36} y1={36} x2={146} y2={36} stroke={WATER_BLUE} strokeWidth="2" />
    <WaterTriangle x={84} y={36} />
    <text x={82} y={102} textAnchor="middle" className="fill-[#0284C7] text-[14px] font-extrabold dark:fill-[#38BDF8]">γ</text>
    {/* Walls & gate */}
    <polyline points="146,24 146,96 216,96 216,158" fill="none" stroke="currentColor" strokeWidth="2.8" />
    <line x1={36} y1={158} x2={252} y2={158} stroke="currentColor" strokeWidth="2.2" />
    <rect x={36} y={158} width={216} height={7} fill={`url(#f03_84-gnd)`} />
    {/* Force F */}
    <line x1={158} y1={56} x2={158} y2={92} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#f03_84-arr-r)" />
    <text x={168} y={76} className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">F</text>
    {/* Hinge */}
    <circle cx={216} cy={148} r={4} fill="#FFFFFF" stroke={FORCE_BLUE} strokeWidth="1.8" />
    <text x={200} y={146} textAnchor="end" className="fill-current text-[10.5px] font-bold">{fa ? 'لولا' : 'Hinge'}</text>
    {/* Dims a, a, a */}
    <DimLine p="f03_84" x1={134} y1={36} x2={134} y2={96} label="a" lx={120} ly={66} />
    <DimLine p="f03_84" x1={146} y1={84} x2={216} y2={84} label="a" lx={181} ly={74} />
    <DimLine p="f03_84" x1={230} y1={96} x2={230} y2={158} label="a" lx={244} ly={127} />
  </svg>
);

/** Q89 (p.24): Vertical submerged diamond square plate side a with corner at water surface. */
const FluidsQ89DiamondPlate: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 300 175" className="mx-auto h-auto w-full max-w-[300px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'صفحه مربعی به ضلع a به صورت قائم با یک رأس روی سطح آب' : 'Submerged diamond square plate side a'} direction="ltr">
    <CommonDefs p="f03_89" />
    <rect x={44} y={32} width={212} height={124} fill={WATER_FILL} fillOpacity="0.16" />
    <line x1={44} y1={32} x2={256} y2={32} stroke={WATER_BLUE} strokeWidth="2.1" />
    <WaterTriangle x={68} y={32} />
    <polygon points="150,32 204,86 150,140 96,86" fill={FORCE_BLUE} fillOpacity="0.16" stroke="currentColor" strokeWidth="2.2" />
    <line x1={68} y1={86} x2={232} y2={86} stroke="currentColor" strokeOpacity="0.5" strokeDasharray="5 3" />
    <text x={186} y={54} className="fill-current text-[13px] font-extrabold italic">a</text>
  </svg>
);

/** Q90 (p.24): Suction tank with head h = 3 m discharging jet onto spring-backed plate. */
const FluidsQ90JetSpring: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 175" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مخزن تحت فشار مکش با ارتفاع h و جت خروجی در برخورد با صفحه فنردار' : 'Suction tank jet hitting spring-backed flat plate'} direction="ltr">
    <CommonDefs p="f03_90" />
    {/* Tank */}
    <rect x={44} y={30} width={116} height={116} fill="none" stroke="currentColor" strokeWidth="2.2" />
    <rect x={44} y={62} width={116} height={84} fill={WATER_FILL} fillOpacity="0.2" />
    <text x={102} y={49} textAnchor="middle" className="fill-current text-[11px] font-bold">{fa ? 'فشار مکش' : 'Suction'}</text>
    {/* Nozzle & jet */}
    <path d="M160,118 L204,118 L204,132 L160,132" fill={WATER_FILL} fillOpacity="0.25" stroke="currentColor" strokeWidth="1.9" />
    <path d="M204,118 Q230,118 236,86 L236,162 Q230,132 204,132" fill={WATER_FILL} fillOpacity="0.25" stroke={WATER_BLUE} strokeWidth="1.5" />
    {/* Flat plate & spring k=600 */}
    <rect x={238} y={88} width={10} height={74} fill={`url(#f03_90-hatch)`} stroke="currentColor" strokeWidth="1.8" />
    <path d="M248,125 L258,125 L264,116 L272,134 L280,116 L288,134 L296,116 L302,125 L312,125" fill="none" stroke={FORCE_RED} strokeWidth="1.9" />
    <line x1={312} y1={104} x2={312} y2={146} stroke="currentColor" strokeWidth="2" />
    <text x={280} y={160} textAnchor="middle" className="fill-[#DC2626] text-[11.5px] font-extrabold dark:fill-[#F87171]">k = 600 N/m</text>
    <DimLine p="f03_90" x1={124} y1={62} x2={124} y2={125} label="h" lx={110} ly={94} />
  </svg>
);

/** Q91 (p.24): Ideal siphon from tank with points A, B, C. */
const FluidsQ91Siphon: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 185" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'سیفون ایده‌آل از مخزن با نقاط فشار A و B و C' : 'Ideal siphon with points A, B, and C'} direction="ltr">
    <CommonDefs p="f03_91" />
    {/* Tank */}
    <rect x={54} y={66} width={108} height={96} fill={WATER_FILL} fillOpacity="0.2" />
    <polyline points="54,48 54,162 162,162 162,48" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <line x1={54} y1={66} x2={162} y2={66} stroke={WATER_BLUE} strokeWidth="2" />
    <WaterTriangle x={92} y={66} />
    {/* Siphon pipe */}
    <path d="M126,118 L126,44 Q126,16 154,16 Q182,16 182,44 L182,166" fill="none" stroke={WATER_BLUE} strokeWidth="9" strokeOpacity="0.35" />
    <path d="M121,118 L121,44 Q121,11 154,11 Q187,11 187,44 L187,166" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M131,118 L131,44 Q131,21 154,21 Q177,21 177,44 L177,166" fill="none" stroke="currentColor" strokeWidth="1.5" />
    {/* Points A, B, C */}
    <circle cx={126} cy={46} r={3.5} fill={FORCE_RED} />
    <text x={110} y={48} textAnchor="end" className="fill-current text-[11.5px] font-extrabold">Pₐ</text>
    <circle cx={182} cy={66} r={3.5} fill={FORCE_RED} />
    <text x={198} y={70} className="fill-current text-[11.5px] font-extrabold">P_B</text>
    <circle cx={182} cy={156} r={3.5} fill={FORCE_RED} />
    <text x={198} y={160} className="fill-current text-[11.5px] font-extrabold">P_C</text>
  </svg>
);

/** Q93 (p.25): Steep-slope rectangular channel intake from reservoir (head H = 3 m). */
const FluidsQ93SteepIntake: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 145" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'آبگیری کانال مستطیلی با شیب تند S از دریاچه با ارتفاع کل H' : 'Steep-slope channel intake from reservoir'} direction="ltr">
    <CommonDefs p="f03_93" />
    <path d="M36,42 Q122,44 176,66 Q244,96 322,122" fill="none" stroke={WATER_BLUE} strokeWidth="2.2" />
    <path d="M36,120 Q116,120 156,76 L322,130" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <DimLine p="f03_93" x1={58} y1={42} x2={58} y2={76} label="H" lx={44} ly={59} />
    <text x={242} y={118} className="fill-current text-[13px] font-extrabold italic">S</text>
  </svg>
);

/** Q94 (p.25): Rectangular channel depth 1.5 m, wall height 2 m, pipe diameter P crossing bed. */
const FluidsQ94PipeCrossing: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 400 150" className="mx-auto h-auto w-full max-w-[400px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'کانال مستطیلی با عمق آب ۱.۵ متر و دیواره ۲ متر با عبور لوله P از کف' : 'Rectangular channel with pipe crossing the bed'} direction="ltr">
    <CommonDefs p="f03_94" />
    {/* Longitudinal profile */}
    <rect x={36} y={66} width={196} height={54} fill={WATER_FILL} fillOpacity="0.18" />
    <line x1={36} y1={66} x2={232} y2={66} stroke={WATER_BLUE} strokeWidth="2" />
    <line x1={36} y1={120} x2={232} y2={120} stroke="currentColor" strokeWidth="2.4" />
    <circle cx={182} cy={106} r={14} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke={FORCE_RED} strokeWidth="2" />
    <text x={182} y={54} textAnchor="middle" className="fill-[#DC2626] text-[11px] font-extrabold dark:fill-[#F87171]">P = ?</text>
    <DimLine p="f03_94" x1={96} y1={66} x2={96} y2={120} label="1.5 m" lx={124} ly={93} />
    <line x1={46} y1={92} x2={78} y2={92} stroke={WATER_BLUE} strokeWidth="1.8" markerEnd="url(#f03_94-arr-w)" />
    {/* Cross section */}
    <g transform="translate(278,48)">
      <rect x={0} y={18} width={64} height={54} fill={WATER_FILL} fillOpacity="0.18" />
      <polyline points="0,0 0,72 64,72 64,0" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <line x1={0} y1={18} x2={64} y2={18} stroke={WATER_BLUE} strokeWidth="1.8" />
      <DimLine p="f03_94" x1={-16} y1={0} x2={-16} y2={72} label="2 m" lx={-34} ly={36} />
      <DimLine p="f03_94" x1={80} y1={18} x2={80} y2={72} label="1.5 m" lx={102} ly={45} />
    </g>
  </svg>
);

/** Q97 (p.25): Specific energy curve Y vs E with labeled points A, B, C, D, E, F. */
const FluidsQ97SpecificEnergy: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 220" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'نمودار انرژی مخصوص Y بر حسب E با نقاط A تا F' : 'Specific energy curve Y vs E with points A through F'} direction="ltr">
    <CommonDefs p="f03_97" />
    {/* Axes */}
    <line x1={48} y1={186} x2={342} y2={186} stroke="currentColor" strokeWidth="1.8" markerEnd="url(#f03_97-arr-d)" />
    <line x1={48} y1={186} x2={48} y2={22} stroke="currentColor" strokeWidth="1.8" markerEnd="url(#f03_97-arr-d)" />
    <text x={32} y={26} className="fill-current text-[12px] font-extrabold italic">Y</text>
    <text x={348} y={190} className="fill-current text-[12px] font-extrabold italic">E</text>
    {/* Subtle grid */}
    {[1,2,3,4,5,6,7,8,9,10].map((v) => (
      <g key={v}>
        <line x1={48} y1={186 - v * 15} x2={330} y2={186 - v * 15} stroke="currentColor" strokeOpacity="0.1" />
        <line x1={48 + v * 26} y1={36} x2={48 + v * 26} y2={186} stroke="currentColor" strokeOpacity="0.1" />
      </g>
    ))}
    {/* 45° asymptote Y = E */}
    <line x1={48} y1={186} x2={256} y2={36} stroke="currentColor" strokeOpacity="0.45" strokeDasharray="5 3" />
    {/* Two specific energy curves */}
    <path d="M236,42 Q128,128 112,150 Q106,162 288,176" fill="none" stroke={WATER_BLUE} strokeWidth="2.3" />
    <path d="M276,42 Q188,118 182,138 Q182,156 322,168" fill="none" stroke={FORCE_RED} strokeWidth="2.1" strokeDasharray="5 3" />
    {/* Labeled points A..F */}
    {[
      { x: 212, y: 66, lbl: 'A' },
      { x: 230, y: 78, lbl: 'B' },
      { x: 230, y: 100, lbl: 'C' },
      { x: 162, y: 170, lbl: 'D' },
      { x: 244, y: 174, lbl: 'E' },
      { x: 266, y: 78, lbl: 'F' },
    ].map((pt) => (
      <g key={pt.lbl}>
        <circle cx={pt.x} cy={pt.y} r={3.5} fill={FORCE_RED} />
        <text x={pt.x + 6} y={pt.y - 5} className="fill-current text-[11px] font-extrabold">{pt.lbl}</text>
      </g>
    ))}
    <text x={192} y={18} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">Specific Energy Curve</text>
  </svg>
);

/* ─────────────────────────── Q62 OPTION MINI-SVGs (D_r vs e) ─────────────────────────── */

const Q62OptionSvg: React.FC<{ choice: ArshadChoice }> = ({ choice }) => (
  <svg viewBox="0 0 140 78" className="mx-auto mt-1 h-auto w-full max-w-[130px] text-[#102B42] dark:text-[#E6EDF3]" direction="ltr">
    <line x1={24} y1={62} x2={122} y2={62} stroke="currentColor" strokeWidth="1.5" />
    <line x1={24} y1={62} x2={24} y2={12} stroke="currentColor" strokeWidth="1.5" />
    <text x={10} y={18} className="fill-current text-[10px] font-extrabold">Dᵣ</text>
    <text x={128} y={65} className="fill-current text-[10px] font-extrabold italic">e</text>
    {choice === 1 && <line x1={32} y1={52} x2={106} y2={20} stroke={FORCE_BLUE} strokeWidth="2.4" />}
    {choice === 2 && <line x1={32} y1={20} x2={106} y2={56} stroke={FORCE_BLUE} strokeWidth="2.4" />}
    {choice === 3 && <path d="M32,16 Q42,50 112,58" fill="none" stroke={FORCE_BLUE} strokeWidth="2.4" />}
    {choice === 4 && <path d="M32,58 Q96,52 110,16" fill="none" stroke={FORCE_BLUE} strokeWidth="2.4" />}
  </svg>
);

export function renderGeoFluids1403Diagram(
  diagramId: string | undefined,
  fa: boolean
): React.ReactNode | null {
  switch (diagramId) {
    case '1403_q63_sheet':
      return <GeoQ63SheetPileFlow fa={fa} />;
    case '1403_q64_perm':
      return <GeoQ64Permeameter fa={fa} />;
    case '1403_q65_cap':
      return <GeoQ65CapillaryZone fa={fa} />;
    case '1403_q66_bldg':
      return <GeoQ66AdjacentBldgs fa={fa} />;
    case '1403_q67_clay':
      return <GeoQ67ClaySettlement fa={fa} />;
    case '1403_q68_iso':
      return <GeoQ68Isochrones fa={fa} />;
    case '1403_q69_triax':
      return <GeoQ69TriaxialElement fa={fa} />;
    case '1403_q70_slope':
      return <GeoQ70ClaySlope fa={fa} />;
    case '1403_q71_wall':
      return <GeoQ71FailurePlanes fa={fa} />;
    case '1403_q76_foot':
      return <GeoQ76StripFootings fa={fa} />;
    case '1403_q77_stress':
      return <GeoQ77WallStressA fa={fa} />;
    case '1403_q78_pile':
      return <GeoQ78DrivenPile fa={fa} />;
    case '1403_q84_gate':
      return <FluidsQ84SteppedGate fa={fa} />;
    case '1403_q89_diamond':
      return <FluidsQ89DiamondPlate fa={fa} />;
    case '1403_q90_jet':
      return <FluidsQ90JetSpring fa={fa} />;
    case '1403_q91_siphon':
      return <FluidsQ91Siphon fa={fa} />;
    case '1403_q93_steep':
      return <FluidsQ93SteepIntake fa={fa} />;
    case '1403_q94_pipe':
      return <FluidsQ94PipeCrossing fa={fa} />;
    case '1403_q97_energy':
      return <FluidsQ97SpecificEnergy fa={fa} />;
    default:
      return null;
  }
}

export function getGeoFluids1403OptionDiagram(
  qId: string,
  choice: ArshadChoice
): React.ReactNode | null {
  if (qId === 'q_1403_62') return <Q62OptionSvg choice={choice} />;
  return null;
}
