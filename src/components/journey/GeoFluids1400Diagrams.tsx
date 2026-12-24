import React from 'react';

interface DiagramProps {
  fa: boolean;
}

const WATER_BLUE = '#0284C7';
const FORCE_BLUE = '#0066D6';
const FORCE_RED = '#DC2626';
const SOIL_TAN = '#B45309';
const ACCENT_AMBER = '#D97706';
const STEEL_GRAY = '#64748B';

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

const WaterTri: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <polygon points={`${x},${y} ${x - 5},${y - 7} ${x + 5},${y - 7}`} fill={WATER_BLUE} fillOpacity="0.28" stroke={WATER_BLUE} strokeWidth="1.1" />
    <line x1={x - 7} y1={y + 2} x2={x + 7} y2={y + 2} stroke={WATER_BLUE} strokeWidth="1.1" />
  </g>
);

/* ── GEOTECHNICAL (Q71, Q73, Q80, Q83, Q84) ──────────────────────────────── */

/** Q71 (p.16): Seepage flow velocity refraction between K1 and K2 layers. */
const GeoQ71Refract: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 175" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'انکسار بردار سرعت جریان تراوش در مرز دو لایه خاک' : 'Refraction of seepage velocity across two soil layers'} direction="ltr">
    <CommonDefs p="g00_71" />
    <line x1={40} y1={94} x2={300} y2={94} stroke="currentColor" strokeWidth="1.9" />
    <rect x={40} y={94} width={260} height={6} fill="url(#g00_71-gnd)" />
    {/* V1 vector entering at 30 deg */}
    <line x1={96} y1={48} x2={176} y2={94} stroke={FORCE_BLUE} strokeWidth="2.3" markerEnd="url(#g00_71-arr-b)" />
    <line x1={96} y1={48} x2={176} y2={48} stroke="currentColor" strokeOpacity="0.45" strokeDasharray="3,2" />
    <line x1={176} y1={48} x2={176} y2={94} stroke="currentColor" strokeOpacity="0.45" strokeDasharray="3,2" />
    <path d="M148,94 A28,28 0 0,1 153,80" fill="none" stroke={FORCE_BLUE} strokeWidth="1.2" />
    <text x={140} y={84} fill={FORCE_BLUE} className="text-[10.5px] font-bold">30°</text>
    {/* V2 vector exiting steeper */}
    <line x1={176} y1={94} x2={216} y2={146} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#g00_71-arr-r)" />
    <line x1={176} y1={94} x2={176} y2={146} stroke="currentColor" strokeOpacity="0.45" strokeDasharray="3,2" />
    <line x1={176} y1={146} x2={216} y2={146} stroke="currentColor" strokeOpacity="0.45" strokeDasharray="3,2" />
    <text x={190} y={120} fill={FORCE_RED} className="text-[10.5px] font-bold">α = ?</text>
    <text x={142} y={32} textAnchor="middle" fill={FORCE_BLUE} className="text-[11px] font-bold">K₁ = 10⁻⁵ m/s · V₁ = 0.05 m/s</text>
    <text x={142} y={162} textAnchor="middle" fill={FORCE_RED} className="text-[11px] font-bold">K₂ = 2×10⁻⁶ m/s</text>
    <text x={228} y={148} fill={FORCE_RED} className="text-[11px] font-extrabold">V₂</text>
    <text x={82} y={76} className="fill-current text-[10px] font-bold">Vs₁</text>
    <text x={192} y={74} className="fill-current text-[10px] font-bold">Vn₁</text>
  </svg>
);

/** Q73 (p.17): Concrete gravity dam on permeable base (Δh, H, B). */
const GeoQ73Dam: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 155" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'سد بتنی روی بستر نفوذپذیر با اختلاف بار Δh' : 'Concrete dam on permeable soil with head difference Δh'} direction="ltr">
    <CommonDefs p="g00_73" />
    {/* Upstream water */}
    <rect x={44} y={36} width={76} height={68} fill={WATER_BLUE} fillOpacity="0.16" />
    <line x1={44} y1={36} x2={120} y2={36} stroke={WATER_BLUE} strokeWidth="1.6" />
    <WaterTri x={66} y={35} />
    {/* Downstream water */}
    <rect x={238} y={84} width={78} height={20} fill={WATER_BLUE} fillOpacity="0.14" />
    <line x1={238} y1={84} x2={316} y2={84} stroke={WATER_BLUE} strokeWidth="1.6" />
    <WaterTri x={294} y={83} />
    {/* Dam body */}
    <polygon points="120,30 164,30 238,84 238,118 120,118" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.8" />
    {/* Ground & impervious base */}
    <line x1={44} y1={104} x2={120} y2={104} stroke="currentColor" strokeWidth="1.4" />
    <line x1={238} y1={104} x2={316} y2={104} stroke="currentColor" strokeWidth="1.4" />
    <line x1={44} y1={126} x2={316} y2={126} stroke="currentColor" strokeWidth="2.2" />
    <rect x={44} y={126} width={272} height={8} fill="url(#g00_73-gnd)" />
    {/* Dims */}
    <DimLine p="g00_73" x1={256} y1={36} x2={256} y2={84} label="Δh" lx={274} ly={60} />
    <DimLine p="g00_73" x1={120} y1={140} x2={238} y2={140} label="B" ly={149} />
    <text x={106} y={118} textAnchor="end" className="fill-current text-[10.8px] font-bold">H</text>
  </svg>
);

/** Q80 (p.18): Strip footing (B = 1.7 m) on two-layer saturated clay. */
const GeoQ80Clay2: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 175" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'پی نواری روی دو لایه خاک رس اشباع' : 'Strip footing on two-layer saturated clay'} direction="ltr">
    <CommonDefs p="g00_80" />
    <rect x={118} y={32} width={28} height={24} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.6" />
    <rect x={78} y={56} width={108} height={14} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.6" />
    <line x1={132} y1={8} x2={132} y2={30} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#g00_80-arr-r)" />
    <text x={144} y={18} fill={FORCE_RED} className="text-[11.5px] font-extrabold italic">qu</text>
    {/* Ground & water table */}
    <line x1={48} y1={70} x2={316} y2={70} stroke="currentColor" strokeWidth="1.7" />
    <WaterTri x={212} y={69} />
    <text x={248} y={84} textAnchor="middle" fill={WATER_BLUE} className="text-[9.5px] font-bold">Groundwater table</text>
    {/* Layer I */}
    <rect x={48} y={70} width={268} height={46} fill={SOIL_TAN} fillOpacity="0.08" />
    <line x1={48} y1={116} x2={316} y2={116} stroke="currentColor" strokeWidth="1.4" />
    <text x={118} y={96} textAnchor="middle" className="fill-current text-[13px] font-extrabold">(I)</text>
    <text x={248} y={98} textAnchor="middle" className="fill-current text-[10.5px] font-bold">cu = 50 kPa · γsat = 19.0</text>
    {/* Layer II */}
    <rect x={48} y={116} width={268} height={46} fill={SOIL_TAN} fillOpacity="0.16" />
    <text x={118} y={142} textAnchor="middle" className="fill-current text-[13px] font-extrabold">(II)</text>
    <text x={248} y={142} textAnchor="middle" className="fill-current text-[10.5px] font-bold">cu = 75 kPa · γsat = 17.5</text>
    <DimLine p="g00_80" x1={70} y1={70} x2={70} y2={116} label="2 m" lx={54} ly={93} />
    <text x={156} y={48} className="fill-current text-[10.5px] font-bold">1.7 m</text>
  </svg>
);

/** Q83 (p.19): Gravity retaining wall with 70° back batter and 30° backfill slope. */
const GeoQ83Wall: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 175" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'دیوار حائل با پشت شیب‌دار ۷۰ درجه و زاویه خاکریز ۳۰ درجه' : 'Retaining wall with 70° back face and 30° backfill slope'} direction="ltr">
    <CommonDefs p="g00_83" />
    {/* Wall body */}
    <polygon points="82,138 82,152 178,152 178,138 158,138 134,42 114,42 98,138" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
    {/* Backfill slope 30° */}
    <line x1={134} y1={42} x2={264} y2={10} stroke={SOIL_TAN} strokeWidth="1.8" />
    <line x1={134} y1={42} x2={220} y2={42} stroke="currentColor" strokeOpacity="0.45" strokeDasharray="3,2" />
    <text x={208} y={34} fill={SOIL_TAN} className="text-[11px] font-bold">30°</text>
    {/* Back batter angle 70° */}
    <line x1={158} y1={138} x2={198} y2={138} stroke="currentColor" strokeOpacity="0.5" strokeDasharray="3,2" />
    <path d="M174,138 A16,16 0 0,0 155,123" fill="none" stroke={FORCE_BLUE} strokeWidth="1.3" />
    <text x={144} y={128} textAnchor="end" fill={FORCE_BLUE} className="text-[11px] font-bold">70°</text>
    {/* Resultant active force at α° */}
    <line x1={222} y1={84} x2={150} y2={98} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#g00_83-arr-r)" />
    <line x1={150} y1={98} x2={228} y2={98} stroke="currentColor" strokeOpacity="0.45" strokeDasharray="3,2" />
    <text x={212} y={93} fill={FORCE_RED} className="text-[11px] font-extrabold">α°</text>
  </svg>
);

/** Q84 (p.19): Retaining wall points 1, 2, 3 and Mohr circles a, b, c. */
const GeoQ84Mohr: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 175" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'نقاط ۱ و ۲ و ۳ پشت دیوار حائل و دوایر مور a و b و c' : 'Points 1, 2, 3 behind retaining wall and Mohr circles a, b, c'} direction="ltr">
    <CommonDefs p="g00_84" />
    {/* Wall & points left */}
    <rect x={42} y={24} width={16} height={116} fill="url(#g00_84-hatch)" stroke="currentColor" strokeWidth="1.6" />
    <line x1={58} y1={24} x2={166} y2={24} stroke="currentColor" strokeWidth="1.4" />
    <line x1={58} y1={140} x2={108} y2={24} stroke={FORCE_BLUE} strokeWidth="1.3" strokeDasharray="4,3" />
    <circle cx={78} cy={46} r={3.2} fill={FORCE_RED} />
    <text x={68} y={48} textAnchor="end" fill={FORCE_RED} className="text-[10.5px] font-extrabold">1</text>
    <circle cx={70} cy={88} r={3.2} fill={FORCE_RED} />
    <text x={64} y={88} textAnchor="end" fill={FORCE_RED} className="text-[10.5px] font-extrabold">2</text>
    <circle cx={124} cy={78} r={3.2} fill={FORCE_BLUE} />
    <text x={132} y={80} fill={FORCE_BLUE} className="text-[10.5px] font-extrabold">3</text>
    {/* Mohr circles right */}
    <line x1={194} y1={140} x2={342} y2={140} stroke="currentColor" strokeWidth="1.5" markerEnd="url(#g00_84-arr-k)" />
    <line x1={194} y1={140} x2={194} y2={20} stroke="currentColor" strokeWidth="1.5" markerEnd="url(#g00_84-arr-k)" />
    <text x={182} y={28} className="fill-current text-[11px] font-bold">τ</text>
    <text x={346} y={144} className="fill-current text-[11px] font-bold">σ&apos;</text>
    {/* Failure envelope */}
    <line x1={194} y1={140} x2={322} y2={58} stroke={ACCENT_AMBER} strokeWidth="1.6" />
    {/* Circle a (small, tangent) */}
    <path d="M206,140 A14,14 0 0,1 234,140" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <text x={206} y={126} className="fill-current text-[10.5px] font-extrabold">a</text>
    {/* Circle b (large, tangent) */}
    <path d="M226,140 A40,40 0 0,1 306,140" fill="none" stroke={FORCE_RED} strokeWidth="1.7" />
    <text x={274} y={96} fill={FORCE_RED} className="text-[10.5px] font-extrabold">b</text>
    {/* Circle c (medium, inside envelope) */}
    <path d="M276,140 A26,26 0 0,1 328,140" fill="none" stroke={FORCE_BLUE} strokeWidth="1.6" />
    <text x={304} y={110} fill={FORCE_BLUE} className="text-[10.5px] font-extrabold">c</text>
  </svg>
);

/* ── FLUID MECHANICS (Q90, Q91, Q92) ─────────────────────────────────────── */

/** Q90 (p.20): Cylinder blocking oil (SG = 0.8) above water. */
const FluidsQ90Cyl: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 165" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'استوانه مسدودکننده جریان نفت روی آب' : 'Cylinder retaining oil over water'} direction="ltr">
    <CommonDefs p="f00_90" />
    {/* Oil layer top-left */}
    <rect x={44} y={28} width={118} height={54} fill={ACCENT_AMBER} fillOpacity="0.16" />
    <text x={74} y={56} textAnchor="middle" fill={ACCENT_AMBER} className="text-[12px] font-extrabold">Oil</text>
    {/* Water layer bottom-left */}
    <rect x={44} y={82} width={118} height={54} fill={WATER_BLUE} fillOpacity="0.16" />
    <text x={74} y={98} textAnchor="middle" fill={WATER_BLUE} className="text-[10.5px] font-bold">Water</text>
    {/* Cylinder */}
    <circle cx={162} cy={82} r={54} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="2.1" />
    <line x1={162} y1={28} x2={162} y2={136} stroke="currentColor" strokeOpacity="0.4" strokeDasharray="3,2" />
    <line x1={108} y1={82} x2={216} y2={82} stroke="currentColor" strokeOpacity="0.4" strokeDasharray="3,2" />
    <line x1={162} y1={82} x2={200} y2={44} stroke={FORCE_BLUE} strokeWidth="1.5" markerEnd="url(#f00_90-arr-b)" />
    <text x={188} y={70} fill={FORCE_BLUE} className="text-[11px] font-extrabold">R</text>
    {/* Right wall */}
    <line x1={216} y1={82} x2={242} y2={82} stroke="currentColor" strokeWidth="2.1" />
    <line x1={216} y1={82} x2={216} y2={140} stroke="currentColor" strokeWidth="2.1" />
    <rect x={216} y={82} width={26} height={8} fill="url(#f00_90-gnd)" />
    {/* Point labels */}
    <text x={162} y={18} textAnchor="middle" className="fill-current text-[11px] font-extrabold">A</text>
    <text x={96} y={84} textAnchor="end" className="fill-current text-[11px] font-extrabold">B</text>
    <text x={162} y={152} textAnchor="middle" className="fill-current text-[11px] font-extrabold">C</text>
    <text x={228} y={76} className="fill-current text-[11px] font-extrabold">D</text>
  </svg>
);

/** Q91 (p.21): Open tank with floating cube (4×4×4 ft) and inclined wall AB (30°). */
const FluidsQ91Gate: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 165" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مخزن باز با مکعب شناور و سطح مورب AB به زاویه ۳۰ درجه' : 'Open tank with floating cube and inclined wall AB at 30°'} direction="ltr">
    <CommonDefs p="f00_91" />
    {/* Water polygon */}
    <polygon points="56,52 292,52 178,136 56,136" fill={WATER_BLUE} fillOpacity="0.16" />
    <path d="M56,36 L56,136 L178,136 L292,52" fill="none" stroke="currentColor" strokeWidth="1.9" />
    <line x1={56} y1={52} x2={292} y2={52} stroke={WATER_BLUE} strokeWidth="1.5" />
    <WaterTri x={242} y={51} />
    {/* Floating cube 4×4×4 */}
    <rect x={116} y={32} width={38} height={48} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.6" />
    <DimLine p="f00_91" x1={116} y1={20} x2={154} y2={20} label="4 ft" ly={10} />
    <text x={176} y={42} className="fill-current text-[10.5px] font-bold">{fa ? 'مکعب' : 'Cube'}</text>
    {/* Wall depth 10 ft */}
    <DimLine p="f00_91" x1={84} y1={52} x2={84} y2={136} label="10 ft" lx={68} ly={94} />
    {/* Angle 30° */}
    <line x1={178} y1={136} x2={292} y2={136} stroke="currentColor" strokeOpacity="0.45" strokeDasharray="3,2" />
    <path d="M236,136 A58,58 0 0,0 226,101" fill="none" stroke={FORCE_BLUE} strokeWidth="1.3" />
    <text x={248} y={120} fill={FORCE_BLUE} className="text-[11px] font-bold">30°</text>
    <text x={178} y={152} textAnchor="middle" className="fill-current text-[11px] font-extrabold">A</text>
    <text x={302} y={54} className="fill-current text-[11px] font-extrabold">B</text>
    <text x={312} y={96} className="fill-current text-[10.5px] font-bold">{fa ? 'عرض = 8 ft' : 'Width = 8 ft'}</text>
  </svg>
);

/** Q92 (p.21): 180° curved vane reversing fluid jet (V0, D0, ρ0) held by force F0. */
const FluidsQ92Vane: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 155" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مانع ۱۸۰ درجه برای تغییر جهت جریان سیال تحت نیروی F0' : '180-degree vane reversing fluid jet held by F0'} direction="ltr">
    <CommonDefs p="f00_92" />
    {/* Axes */}
    <line x1={42} y1={42} x2={42} y2={12} stroke="currentColor" strokeWidth="1.2" markerEnd="url(#f00_92-arr-k)" />
    <line x1={42} y1={42} x2={76} y2={42} stroke="currentColor" strokeWidth="1.2" markerEnd="url(#f00_92-arr-k)" />
    <text x={32} y={16} className="fill-current text-[10px] font-bold italic">y</text>
    <text x={82} y={44} className="fill-current text-[10px] font-bold italic">x</text>
    {/* Vane block */}
    <rect x={144} y={64} width={76} height={58} fill={STEEL_GRAY} fillOpacity="0.14" stroke="currentColor" strokeWidth="1.7" />
    {/* U-shaped jet channel */}
    <path d="M90,104 L164,104 A12,12 0 0,0 164,80 L90,80" fill="none" stroke={WATER_BLUE} strokeWidth="7" strokeOpacity="0.35" />
    <line x1={62} y1={104} x2={124} y2={104} stroke={FORCE_BLUE} strokeWidth="2.1" markerEnd="url(#f00_92-arr-b)" />
    <line x1={124} y1={80} x2={62} y2={80} stroke={FORCE_BLUE} strokeWidth="2.1" markerEnd="url(#f00_92-arr-b)" />
    <text x={86} y={128} textAnchor="middle" className="fill-current text-[10.8px] font-bold">ρ₀, V₀, D₀</text>
    {/* Force F0 */}
    <line x1={276} y1={94} x2={224} y2={94} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#f00_92-arr-r)" />
    <text x={286} y={96} fill={FORCE_RED} className="text-[12px] font-extrabold">F₀</text>
  </svg>
);

export const renderGeoFluids1400Diagram = (diagramId: string | undefined, fa: boolean): React.ReactNode | null => {
  switch (diagramId) {
    case '1400_q71_refract': return <GeoQ71Refract fa={fa} />;
    case '1400_q73_dam': return <GeoQ73Dam fa={fa} />;
    case '1400_q80_clay2': return <GeoQ80Clay2 fa={fa} />;
    case '1400_q83_wall': return <GeoQ83Wall fa={fa} />;
    case '1400_q84_mohr': return <GeoQ84Mohr fa={fa} />;
    case '1400_q90_cyl': return <FluidsQ90Cyl fa={fa} />;
    case '1400_q91_gate': return <FluidsQ91Gate fa={fa} />;
    case '1400_q92_vane': return <FluidsQ92Vane fa={fa} />;
    default: return null;
  }
};
