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
    <pattern id={`${p}-conc`} width="10" height="10" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="3" r="0.8" fill="currentColor" fillOpacity="0.28" />
      <circle cx="7" cy="7" r="0.9" fill="currentColor" fillOpacity="0.24" />
      <circle cx="8" cy="2" r="0.6" fill="currentColor" fillOpacity="0.2" />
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

const WaterTriangle: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <polygon points={`${x},${y} ${x - 6},${y - 8} ${x + 6},${y - 8}`} fill="none" stroke={WATER_BLUE} strokeWidth="1.3" />
    <line x1={x - 9} y1={y + 3} x2={x + 9} y2={y + 3} stroke={WATER_BLUE} strokeWidth="1.1" />
    <line x1={x - 5} y1={y + 6} x2={x + 5} y2={y + 6} stroke={WATER_BLUE} strokeWidth="1" />
  </g>
);

/* ─────────────────────────── GEOTECH 1402 (7 diagrams) ─────────────────────────── */

/** Q62 (p.14): Sieve analysis table for USCS classification. */
const GeotechQ62SieveTable: React.FC<DiagramProps> = ({ fa }) => {
  const rows = [
    ['4.75', '81'],
    ['1.18', '55'],
    ['0.425', '24'],
    ['0.15', '7'],
    ['0.075', '3'],
  ];
  return (
    <svg
      viewBox="0 0 360 190"
      className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]"
      role="img"
      aria-label={fa ? 'جدول نتایج آزمایش دانه‌بندی خاک' : 'Soil sieve analysis results table'}
      direction="ltr"
    >
      <rect x="20" y="14" width="320" height="162" rx="8" fill="#FFFFFF" className="dark:fill-[#0E2438]" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4" />
      <rect x="20" y="14" width="320" height="32" rx="8" fill="#E5F2FF" className="dark:fill-[#173B59]" />
      <rect x="20" y="34" width="320" height="12" fill="#E5F2FF" className="dark:fill-[#173B59]" />
      <line x1="20" y1="46" x2="340" y2="46" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.3" />
      <line x1="180" y1="14" x2="180" y2="176" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
      <text x="100" y="34" textAnchor="middle" className="fill-[#102B42] text-[12px] font-extrabold dark:fill-[#9ACFFF]">
        {fa ? 'درصد عبوری (%)' : 'Percent Passing (%)'}
      </text>
      <text x="260" y="34" textAnchor="middle" className="fill-[#102B42] text-[12px] font-extrabold dark:fill-[#9ACFFF]">
        {fa ? 'اندازه دانه (mm)' : 'Sieve Size (mm)'}
      </text>
      {rows.map(([size, pct], idx) => {
        const y = 46 + idx * 26;
        return (
          <g key={size}>
            {idx > 0 && <line x1="20" y1={y} x2="340" y2={y} stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" />}
            <text x="100" y={y + 17} textAnchor="middle" className="fill-current text-[13px] font-bold tabular-nums">
              {pct}
            </text>
            <text x="260" y={y + 17} textAnchor="middle" className="fill-current text-[13px] font-bold tabular-nums">
              {size}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/** Q65 (p.15): Earth dam flow net with toe drain and points A, B, C. */
const GeotechQ65FlowNet: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 460 225"
    className="mx-auto h-auto w-full max-w-[460px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'شبکه جریان تراوش در بدنه و پی سد خاکی با نقاط A و B و C' : 'Earth dam flow net with points A, B, and C'}
    direction="ltr"
  >
    <CommonDefs p="g02_65" />
    {/* Upstream water */}
    <rect x="18" y="34" width="128" height="72" fill={WATER_FILL} fillOpacity="0.2" />
    <line x1="18" y1="34" x2="176" y2="34" stroke={WATER_BLUE} strokeWidth="2" />
    <WaterTriangle x={56} y={34} />
    {/* Foundation soil */}
    <rect x="18" y="106" width="380" height="90" fill="#94A3B8" fillOpacity="0.16" />
    {/* Impervious bedrock */}
    <rect x="18" y="196" width="380" height="16" fill={`url(#g02_65-hatch)`} stroke="currentColor" strokeWidth="1.4" />
    <text x="208" y="208" textAnchor="middle" className="fill-current text-[10px] font-extrabold">
      {fa ? 'سنگ بستر نفوذناپذیر' : 'Impervious Bedrock'}
    </text>
    {/* Earth dam body */}
    <polygon points="88,106 184,26 238,26 340,106" fill={SOIL_TAN} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
    {/* Toe horizontal drain */}
    <rect x="292" y="100" width="48" height="10" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.5" />
    <text x="352" y="96" className="fill-current text-[11px] font-bold">{fa ? 'زهکش' : 'Drain'}</text>
    <line x1="349" y1="94" x2="318" y2="104" stroke="currentColor" strokeWidth="1.1" markerEnd="url(#g02_65-arr-d)" />
    {/* Phreatic line (top flow line) */}
    <path d="M174,34 Q248,66 292,104" fill="none" stroke={WATER_BLUE} strokeWidth="2" />
    {/* 3 internal flow lines */}
    <path d="M132,70 Q218,128 302,108" fill="none" stroke={WATER_BLUE} strokeWidth="1.3" strokeOpacity="0.85" />
    <path d="M98,106 Q198,160 314,110" fill="none" stroke={WATER_BLUE} strokeWidth="1.3" strokeOpacity="0.85" />
    <path d="M62,106 Q180,192 326,110" fill="none" stroke={WATER_BLUE} strokeWidth="1.3" strokeOpacity="0.85" />
    {/* Equipotential lines (dashed/solid orthogonal feel) */}
    <path d="M150,55 Q142,126 118,196" fill="none" stroke="currentColor" strokeOpacity="0.62" strokeWidth="1.2" />
    <path d="M174,44 Q168,120 156,196" fill="none" stroke="currentColor" strokeOpacity="0.62" strokeWidth="1.2" />
    <path d="M202,52 Q204,122 206,196" fill="none" stroke="currentColor" strokeOpacity="0.62" strokeWidth="1.2" />
    <path d="M232,64 Q242,122 252,196" fill="none" stroke="currentColor" strokeOpacity="0.62" strokeWidth="1.2" />
    <path d="M262,80 Q278,126 298,196" fill="none" stroke="currentColor" strokeOpacity="0.62" strokeWidth="1.2" />
    <path d="M286,96 Q306,128 340,196" fill="none" stroke="currentColor" strokeOpacity="0.62" strokeWidth="1.2" />
    {/* Elevation datum line for A, B, C */}
    <line x1="88" y1="84" x2="294" y2="84" stroke={FORCE_RED} strokeWidth="1" strokeDasharray="4 3" />
    {/* Points A, B, C */}
    {[
      { x: 146, label: 'A' },
      { x: 205, label: 'B' },
      { x: 266, label: 'C' },
    ].map((pt) => (
      <g key={pt.label}>
        <circle cx={pt.x} cy={84} r={3.6} fill={FORCE_RED} />
        <text x={pt.x} y={74} textAnchor="middle" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">
          {pt.label}
        </text>
      </g>
    ))}
    {/* Dimensions 10 m and 3 m */}
    <DimLine p="g02_65" x1={38} y1={34} x2={38} y2={106} label="10 m" lx={62} ly={66} />
    <DimLine p="g02_65" x1={116} y1={84} x2={116} y2={106} label="3 m" lx={96} ly={95} />
    {/* Labels */}
    <text x="234" y="47" className="fill-current text-[11px] font-extrabold">{fa ? 'بدنه سد خاکی' : 'Earth Dam'}</text>
    <text x="366" y="160" textAnchor="middle" className="fill-current text-[12px] font-extrabold">{fa ? 'پی' : 'Foundation'}</text>
  </svg>
);

/** Q66 (p.15): Capillary rise comparison (A, B vs A', B'). */
const GeotechQ66Capillarity: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 155"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'مقایسه تنش مؤثر در نقاط A و B قبل و بعد از موئینگی' : 'Effective stress comparison before and after capillarity'}
    direction="ltr"
  >
    <CommonDefs p="g02_66" />
    {/* Left state: Before capillarity */}
    <g transform="translate(18,16)">
      <text x="80" y="6" textAnchor="middle" className="fill-current text-[11px] font-bold">{fa ? 'قبل از موئینگی' : 'Before Capillarity'}</text>
      <line x1="0" y1="22" x2="160" y2="22" stroke="currentColor" strokeWidth="1.8" />
      <rect x="116" y="22" width="26" height="7" fill={`url(#g02_66-gnd)`} />
      <rect x="0" y="72" width="160" height="48" fill={WATER_FILL} fillOpacity="0.16" />
      <line x1="0" y1="72" x2="160" y2="72" stroke={WATER_BLUE} strokeWidth="1.6" />
      <WaterTriangle x={140} y={72} />
      <circle cx="80" cy="56" r={3} fill="currentColor" />
      <text x="90" y="59" className="fill-current text-[12px] font-extrabold">A</text>
      <circle cx="80" cy="72" r={3} fill="currentColor" />
      <text x="80" y="88" textAnchor="middle" className="fill-current text-[12px] font-extrabold">B</text>
      <line x1="0" y1="120" x2="160" y2="120" stroke="currentColor" strokeWidth="1.6" />
      <rect x="92" y="120" width="44" height="7" fill={`url(#g02_66-gnd)`} />
    </g>
    {/* Right state: After capillarity */}
    <g transform="translate(226,16)">
      <text x="85" y="6" textAnchor="middle" className="fill-current text-[11px] font-bold">{fa ? 'پس از موئینگی' : 'After Capillarity'}</text>
      <line x1="0" y1="22" x2="170" y2="22" stroke="currentColor" strokeWidth="1.8" />
      <rect x="122" y="22" width="26" height="7" fill={`url(#g02_66-gnd)`} />
      {/* Capillary zone fill */}
      <rect x="0" y="42" width="170" height="30" fill={WATER_FILL} fillOpacity="0.22" />
      <rect x="0" y="72" width="170" height="48" fill={WATER_FILL} fillOpacity="0.16" />
      {/* Zigzag capillary water rise indicators */}
      {[16, 36, 56, 118, 158].map((zx) => (
        <path
          key={zx}
          d={`M${zx},72 L${zx - 5},65 L${zx + 5},58 L${zx - 5},51 L${zx + 5},45 L${zx},42`}
          fill="none"
          stroke={WATER_BLUE}
          strokeWidth="1.2"
        />
      ))}
      <line x1="0" y1="72" x2="170" y2="72" stroke={WATER_BLUE} strokeWidth="1.6" />
      <WaterTriangle x={140} y={72} />
      <circle cx="84" cy="56" r={3} fill={FORCE_RED} />
      <text x="95" y="59" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">A&prime;</text>
      <circle cx="84" cy="72" r={3} fill={FORCE_RED} />
      <text x="84" y="89" textAnchor="middle" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">B&prime;</text>
      <line x1="0" y1="120" x2="170" y2="120" stroke="currentColor" strokeWidth="1.6" />
      <rect x="96" y="120" width="44" height="7" fill={`url(#g02_66-gnd)`} />
    </g>
  </svg>
);

/** Q67 (p.16): Four 10-story mat-foundation blocks D, C, B adjacent vs isolated A. */
const GeotechQ67MatBlocks: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 135"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'چهار بلوک ۱۰ طبقه D و C و B مجاور هم و بلوک منفرد A' : 'Adjacent building blocks D, C, B and isolated block A'}
    direction="ltr"
  >
    <CommonDefs p="g02_67" />
    {/* Ground line */}
    <line x1="20" y1="108" x2="400" y2="108" stroke="currentColor" strokeWidth="1.8" />
    {[
      { x: 42, lbl: 'D' },
      { x: 102, lbl: 'C' },
      { x: 162, lbl: 'B' },
      { x: 300, lbl: 'A' },
    ].map((b) => (
      <g key={b.lbl}>
        <rect x={b.x} y="24" width="54" height="76" fill="#94A3B8" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
        <rect x={b.x} y="100" width="54" height="8" fill={`url(#g02_67-hatch)`} stroke="currentColor" strokeWidth="1.5" />
        <text x={b.x + 27} y="66" textAnchor="middle" className="fill-current text-[16px] font-extrabold">
          {b.lbl}
        </text>
      </g>
    ))}
    <text x="129" y="126" textAnchor="middle" className="fill-current text-[11px] font-bold">
      {fa ? 'سه بلوک مجاور با درز انقطاع' : 'Adjacent blocks (with expansion joint)'}
    </text>
    <text x="327" y="126" textAnchor="middle" className="fill-current text-[11px] font-bold">
      {fa ? 'بلوک منفرد' : 'Isolated block'}
    </text>
  </svg>
);

/** Q75 (p.17): Under-reamed pile V.Section, H.Section plan, and soil parameters. */
const GeotechQ75BelledPile: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 460 230"
    className="mx-auto h-auto w-full max-w-[460px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'شمع با کف پهن، مقطع قائم، پلان افقی و پارامترهای خاک' : 'Under-reamed pile elevation, plan, and soil parameters'}
    direction="ltr"
  >
    <CommonDefs p="g02_75" />
    {/* Ground surface */}
    <line x1="20" y1="26" x2="188" y2="26" stroke="currentColor" strokeWidth="2" />
    <rect x="20" y="26" width="168" height="6" fill={`url(#g02_75-gnd)`} />
    {/* Pile V.Section */}
    <path
      d="M84,26 L124,26 L124,126 L160,152 L160,184 L48,184 L48,152 L84,126 Z"
      fill={`url(#g02_75-conc)`}
      stroke="currentColor"
      strokeWidth="2"
    />
    {/* Dimensions */}
    <DimLine p="g02_75" x1={36} y1={26} x2={36} y2={126} label="7.0 m" lx={18} ly={76} />
    <DimLine p="g02_75" x1={36} y1={126} x2={36} y2={152} label="1.2 m" lx={18} ly={139} />
    <DimLine p="g02_75" x1={36} y1={152} x2={36} y2={184} label="1.2 m" lx={18} ly={168} />
    <DimLine p="g02_75" x1={48} y1={196} x2={160} y2={196} label="3.6 m" lx={104} ly={209} />
    {/* Top shaft split dims */}
    <line x1="84" y1="126" x2="84" y2="152" stroke="currentColor" strokeDasharray="3 2" strokeOpacity="0.55" />
    <line x1="124" y1="126" x2="124" y2="152" stroke="currentColor" strokeDasharray="3 2" strokeOpacity="0.55" />
    <text x="66" y="145" textAnchor="middle" className="fill-current text-[10px] font-bold">1.2m</text>
    <text x="104" y="145" textAnchor="middle" className="fill-current text-[10px] font-bold">1.2m</text>
    <text x="142" y="145" textAnchor="middle" className="fill-current text-[10px] font-bold">1.2m</text>
    <text x="104" y="224" textAnchor="middle" className="fill-current text-[11px] font-extrabold">V. Section</text>
    {/* H.Section Plan */}
    <g transform="translate(242,106)">
      <circle cx="0" cy="0" r={46} fill={`url(#g02_75-conc)`} stroke="currentColor" strokeWidth="1.8" />
      <circle cx="0" cy="0" r={16} fill="#FFFFFF" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.5" />
      <line x1="-54" y1="0" x2="54" y2="0" stroke="currentColor" strokeOpacity="0.4" strokeDasharray="5 3" />
      <text x="0" y="64" textAnchor="middle" className="fill-current text-[11px] font-extrabold">H. Section</text>
    </g>
    {/* Parameters Card */}
    <rect x="310" y="34" width="136" height="148" rx="10" fill="#F8FAFC" className="dark:fill-[#13314B]" stroke="currentColor" strokeOpacity="0.25" />
    <text x="322" y="62" className="fill-current text-[12px] font-bold">Sᵤ = Cᵤ = 0.5 kg/cm²</text>
    <text x="322" y="92" className="fill-current text-[12px] font-bold">α = 1</text>
    <text x="322" y="122" className="fill-current text-[12px] font-bold">γₛₒᵢₗ = 1.8 t/m³</text>
    <text x="322" y="152" className="fill-current text-[12px] font-bold">γ꜀ₒₙ꜀ = 2.4 t/m³</text>
  </svg>
);

/** Q78 (p.17): Critical moment sections I, II, III, IV in an isolated spread footing. */
const GeotechQ78FootingSections: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 360 220"
    className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'مقاطع بحرانی لنگر در پی منفرد: I، II، III و IV' : 'Critical moment sections I, II, III, and IV in an isolated footing'}
    direction="ltr"
  >
    <CommonDefs p="g02_78" />
    {/* Elevation */}
    <rect x="74" y="68" width="184" height="44" fill="#94A3B8" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.9" />
    <rect x="150" y="14" width="32" height="54" fill="#94A3B8" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.9" />
    {/* Vertical line I at column right face */}
    <line x1="182" y1="12" x2="182" y2="200" stroke={FORCE_BLUE} strokeWidth="1.5" strokeDasharray="5 3" />
    {/* Plan */}
    <rect x="74" y="132" width="184" height="66" fill="#94A3B8" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.8" />
    <rect x="150" y="154" width="32" height="22" fill={`url(#g02_78-hatch)`} stroke="currentColor" strokeWidth="1.7" />
    {/* Critical dashed lines */}
    <line x1="196" y1="130" x2="196" y2="202" stroke={FORCE_RED} strokeWidth="1.4" strokeDasharray="5 3" />
    <line x1="66" y1="165" x2="262" y2="165" stroke={FORCE_RED} strokeWidth="1.4" strokeDasharray="5 3" />
    <line x1="66" y1="154" x2="262" y2="154" stroke={FORCE_BLUE} strokeWidth="1.4" strokeDasharray="5 3" />
    {/* Labels */}
    <text x="182" y="125" textAnchor="middle" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">I</text>
    <text x="200" y="125" textAnchor="start" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">III</text>
    <text x="58" y="155" textAnchor="end" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">IV</text>
    <text x="58" y="169" textAnchor="end" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">II</text>
    {/* Plan dimensions L and B */}
    <DimLine p="g02_78" x1={74} y1={210} x2={258} y2={210} label="L" lx={166} ly={206} />
    <DimLine p="g02_78" x1={274} y1={132} x2={274} y2={198} label="B" lx={288} ly={165} />
  </svg>
);

/** Q79 (p.18): Two-layer retaining wall with surcharge and water table. */
const GeotechQ79RetainingWall: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 470 230"
    className="mx-auto h-auto w-full max-w-[470px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'دیوار حائل با دو لایه خاک، سربار ۳ تن بر مترمربع و سطح آب زیرزمینی' : 'Two-layer retaining wall with surcharge and groundwater table'}
    direction="ltr"
  >
    <CommonDefs p="g02_79" />
    {/* Wall stem */}
    <rect x="64" y="48" width="16" height="162" fill={`url(#g02_79-hatch)`} stroke="currentColor" strokeWidth="1.9" />
    {/* Ground & layer surfaces */}
    <line x1="80" y1="48" x2="212" y2="48" stroke="currentColor" strokeWidth="1.8" />
    <rect x="80" y="129" width="132" height="81" fill={WATER_FILL} fillOpacity="0.16" />
    <line x1="80" y1="129" x2="212" y2="129" stroke={WATER_BLUE} strokeWidth="1.7" />
    <WaterTriangle x={196} y={129} />
    <line x1="28" y1="210" x2="212" y2="210" stroke="currentColor" strokeWidth="1.8" />
    {/* Surcharge 3 ton/m² */}
    {[94, 114, 134, 154, 174].map((x) => (
      <line key={x} x1={x} y1="22" x2={x} y2="46" stroke={FORCE_RED} strokeWidth="1.5" markerEnd="url(#g02_79-arr-r)" />
    ))}
    <line x1="88" y1="22" x2="180" y2="22" stroke={FORCE_RED} strokeWidth="1.7" />
    <text x="190" y="27" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">3 ton/m²</text>
    {/* Vertical dims */}
    <DimLine p="g02_79" x1={48} y1={48} x2={48} y2={129} label="5 m" lx={30} ly={88} />
    <DimLine p="g02_79" x1={48} y1={129} x2={48} y2={210} label="5 m" lx={30} ly={170} />
    {/* Point A */}
    <circle cx="84" cy="206" r={3.6} fill={FORCE_RED} />
    <text x="95" y="205" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">A</text>
    {/* Layer properties */}
    <text x="132" y="72" className="fill-current text-[11px] font-bold">φ = 25°</text>
    <text x="132" y="90" className="fill-current text-[11px] font-bold">c = 0.2 kg/cm²</text>
    <text x="132" y="108" className="fill-current text-[11px] font-bold">γ = 1.8 gr/cm³</text>
    <text x="132" y="152" className="fill-current text-[11px] font-bold">φ = 33°</text>
    <text x="132" y="170" className="fill-current text-[11px] font-bold">c = 0.08 kg/cm²</text>
    <text x="132" y="188" className="fill-current text-[11px] font-bold">γₛₐₜ = 2 gr/cm³</text>
    {/* Ka box */}
    <rect x="234" y="42" width="222" height="96" rx="10" fill="#F8FAFC" className="dark:fill-[#13314B]" stroke="currentColor" strokeOpacity="0.25" />
    <text x="345" y="68" textAnchor="middle" className="fill-current text-[12px] font-bold">Kₐ = tan²(45° − φ/2)</text>
    <text x="248" y="96" className="fill-current text-[11.5px] font-bold">φ = 25° ⇒ Kₐ = 0.41, √Kₐ = 0.64</text>
    <text x="248" y="120" className="fill-current text-[11.5px] font-bold">φ = 33° ⇒ Kₐ = 0.29, √Kₐ = 0.54</text>
  </svg>
);

/* ─────────────────────────── FLUIDS 1402 (11 main + 2x4 option SVGs) ─────────────────────────── */

/** Q81 (p.18): Pipe bend turning upward at angle θ with holding force Ry. */
const FluidsQ81PipeBend: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 185"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'زانویی لوله در مقطع A-A با زاویه θ و نیروی نگهداشت Ry' : 'Pipe bend turning at angle theta with holding force Ry'}
    direction="ltr"
  >
    <CommonDefs p="f02_81" />
    {/* Pipe outline */}
    <path d="M52,82 L130,82 Q178,82 238,50 L272,32" fill="none" stroke="currentColor" strokeWidth="2.1" />
    <path d="M52,130 L130,130 Q190,130 256,92 L292,72" fill="none" stroke="currentColor" strokeWidth="2.1" />
    {/* Light water fill */}
    <path d="M52,82 L130,82 Q178,82 238,50 L272,32 L292,72 L256,92 Q190,130 130,130 L52,130 Z" fill={WATER_FILL} fillOpacity="0.18" />
    {/* Inlet & outlet ellipses */}
    <ellipse cx="52" cy="106" rx="7" ry="24" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <ellipse cx="282" cy="52" rx="7" ry="22" transform="rotate(-28 282 52)" fill="none" stroke="currentColor" strokeWidth="1.6" />
    {/* Section A-A */}
    <line x1="130" y1="54" x2="130" y2="158" stroke="currentColor" strokeWidth="1.4" strokeDasharray="6 4" />
    <text x="130" y="46" textAnchor="middle" className="fill-current text-[12px] font-extrabold">A</text>
    <text x="130" y="172" textAnchor="middle" className="fill-current text-[12px] font-extrabold">A</text>
    {/* Force Ry */}
    <line x1="196" y1="158" x2="196" y2="122" stroke={FORCE_RED} strokeWidth="2.4" markerEnd="url(#f02_81-arr-r)" />
    <text x="206" y="148" className="fill-[#DC2626] text-[13px] font-extrabold dark:fill-[#F87171]">Rᵧ</text>
    {/* Angle theta from vertical at bend exit */}
    <line x1="204" y1="30" x2="204" y2="86" stroke="currentColor" strokeOpacity="0.6" strokeDasharray="4 3" />
    <path d="M204,50 A22,22 0 0,1 222,56" fill="none" stroke={FORCE_BLUE} strokeWidth="1.5" />
    <text x="219" y="45" className="fill-[#0066D6] text-[13px] font-extrabold italic dark:fill-[#64B5FF]">θ</text>
    {/* Section labels (1) and (2) */}
    <circle cx="52" cy="144" r="9" fill="none" stroke="currentColor" strokeWidth="1.2" />
    <text x="52" y="148" textAnchor="middle" className="fill-current text-[11px] font-bold">1</text>
    <circle cx="304" cy="68" r="9" fill="none" stroke="currentColor" strokeWidth="1.2" />
    <text x="304" y="72" textAnchor="middle" className="fill-current text-[11px] font-bold">2</text>
  </svg>
);

/** Q83 (p.19): Rotating horizontal water tube length 20 cm spinning at ω = 10 rad/s. */
const FluidsQ83RotatingTube: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 340 140"
    className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'لوله افقی پر از آب به طول ۲۰ سانتی‌متر در حال دوران حول محور قائم' : 'Horizontal rotating tube filled with water'}
    direction="ltr"
  >
    <CommonDefs p="f02_83" />
    {/* Vertical spin axis */}
    <line x1="88" y1="16" x2="88" y2="116" stroke="currentColor" strokeWidth="1.8" />
    {/* Rotation arrow */}
    <path d="M74,38 C64,46 112,46 102,38" fill="none" stroke={FORCE_BLUE} strokeWidth="1.6" markerEnd="url(#f02_83-arr-b)" />
    <text x="112" y="34" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">ω = 10 rad/s</text>
    {/* Water-filled horizontal tube */}
    <rect x="88" y="64" width="160" height="22" rx="4" fill={WATER_FILL} fillOpacity="0.26" stroke="currentColor" strokeWidth="1.9" />
    <DimLine p="f02_83" x1={88} y1={106} x2={248} y2={106} label="20 cm" lx={168} ly={122} />
  </svg>
);

/** Q84 (p.19): Open tank with opposing orifices D1 at depth h and D2 at depth h/2. */
const FluidsQ84TankOrifices: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 340 190"
    className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'مخزن باز با دو روزنه D1 در عمق h و D2 در عمق h/2' : 'Open tank with two opposing orifices D1 and D2'}
    direction="ltr"
  >
    <CommonDefs p="f02_84" />
    <rect x="96" y="30" width="128" height="140" fill={WATER_FILL} fillOpacity="0.18" />
    {/* Walls leaving orifice gaps */}
    <path d="M96,22 L96,154 M96,164 L96,170 L224,170 L224,104 M224,90 L224,22" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <line x1="96" y1="30" x2="224" y2="30" stroke={WATER_BLUE} strokeWidth="2" />
    <WaterTriangle x={160} y={30} />
    {/* Orifice D1 bottom-left */}
    <line x1="76" y1="154" x2="96" y2="154" stroke="currentColor" strokeWidth="2" />
    <line x1="76" y1="164" x2="96" y2="164" stroke="currentColor" strokeWidth="2" />
    <text x="64" y="163" textAnchor="end" className="fill-current text-[12px] font-extrabold">D₁</text>
    {/* Orifice D2 mid-right */}
    <line x1="224" y1="90" x2="244" y2="90" stroke="currentColor" strokeWidth="2" />
    <line x1="224" y1="104" x2="244" y2="104" stroke="currentColor" strokeWidth="2" />
    <text x="254" y="101" className="fill-current text-[12px] font-extrabold">D₂</text>
    {/* Depths */}
    <DimLine p="f02_84" x1={120} y1={30} x2={120} y2={159} label="h" lx={132} ly={96} />
    <DimLine p="f02_84" x1={186} y1={30} x2={186} y2={97} label="h/2" lx={204} ly={64} />
  </svg>
);

/** Q85 (p.19): Parallel pipe loop A-B with friction factors f and 4f. */
const FluidsQ85ParallelPipes: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 130"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'دو لوله موازی بین نقاط A و B با ضرایب اصطکاک f و 4f' : 'Parallel pipe loop between A and B with friction f and 4f'}
    direction="ltr"
  >
    <CommonDefs p="f02_85" />
    <line x1="34" y1="66" x2="102" y2="66" stroke={FORCE_BLUE} strokeWidth="2.4" markerEnd="url(#f02_85-arr-b)" />
    <text x="64" y="54" textAnchor="middle" className="fill-[#0066D6] text-[13px] font-extrabold dark:fill-[#64B5FF]">Q</text>
    {/* Branches */}
    <path d="M104,66 Q190,14 276,66" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <path d="M104,66 Q190,118 276,66" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <line x1="276" y1="66" x2="344" y2="66" stroke={FORCE_BLUE} strokeWidth="2.4" markerEnd="url(#f02_85-arr-b)" />
    {/* Nodes A & B */}
    <circle cx="104" cy="66" r={4} fill={FORCE_RED} />
    <text x="104" y="88" textAnchor="middle" className="fill-current text-[13px] font-extrabold">A</text>
    <circle cx="276" cy="66" r={4} fill={FORCE_RED} />
    <text x="276" y="88" textAnchor="middle" className="fill-current text-[13px] font-extrabold">B</text>
    {/* Labels f & 4f */}
    <text x="190" y="28" textAnchor="middle" className="fill-current text-[13px] font-extrabold italic">f</text>
    <text x="190" y="114" textAnchor="middle" className="fill-current text-[13px] font-extrabold">4f</text>
  </svg>
);

/** Q86 (p.19): Venturi tube with spring-loaded piston at throat. */
const FluidsQ86VenturiSpring: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 190"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'لوله ونتوری با پیستون و فنر متصل به گلوگاه' : 'Venturi tube with spring-loaded piston at throat'}
    direction="ltr"
  >
    <CommonDefs p="f02_86" />
    {/* Venturi walls */}
    <path d="M74,36 Q158,64 190,64 Q222,64 316,36" fill="none" stroke="currentColor" strokeWidth="2.3" />
    <path d="M74,108 Q158,82 174,82" fill="none" stroke="currentColor" strokeWidth="2.3" />
    <path d="M206,82 Q222,82 316,108" fill="none" stroke="currentColor" strokeWidth="2.3" />
    {/* Throat vertical shaft to piston */}
    <line x1="174" y1="82" x2="174" y2="112" stroke="currentColor" strokeWidth="2" />
    <line x1="206" y1="82" x2="206" y2="112" stroke="currentColor" strokeWidth="2" />
    {/* Piston */}
    <rect x="176" y="106" width="28" height="10" fill="#94A3B8" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.6" />
    {/* Spring K */}
    <path d="M190,116 L190,124 L182,128 L198,134 L182,140 L198,146 L182,152 L190,156 L190,164" fill="none" stroke={FORCE_RED} strokeWidth="1.9" />
    <line x1="170" y1="164" x2="210" y2="164" stroke="currentColor" strokeWidth="2" />
    <rect x="170" y="164" width="40" height="7" fill={`url(#f02_86-gnd)`} />
    {/* Flow arrows Q and U */}
    <line x1="24" y1="72" x2="64" y2="72" stroke={WATER_BLUE} strokeWidth="2.2" markerEnd="url(#f02_86-arr-w)" />
    <text x="42" y="60" textAnchor="middle" className="fill-[#0284C7] text-[13px] font-extrabold dark:fill-[#38BDF8]">Q</text>
    <line x1="326" y1="72" x2="366" y2="72" stroke={WATER_BLUE} strokeWidth="2.2" markerEnd="url(#f02_86-arr-w)" />
    <text x="348" y="60" textAnchor="middle" className="fill-[#0284C7] text-[13px] font-extrabold dark:fill-[#38BDF8]">U</text>
    {/* Labels */}
    <DimLine p="f02_86" x1={190} y1={64} x2={190} y2={82} label="Dₜ" lx={206} ly={73} />
    <DimLine p="f02_86" x1={316} y1={36} x2={316} y2={108} label="D" lx={302} ly={72} />
    <text x="348" y="102" className="fill-current text-[12px] font-extrabold">Pₐ</text>
    <text x="220" y="104" className="fill-current text-[12px] font-extrabold">Dₛ</text>
    <text x="210" y="144" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">K</text>
    <line x1="158" y1="110" x2="158" y2="132" stroke={FORCE_BLUE} strokeWidth="1.6" markerEnd="url(#f02_86-arr-b)" />
    <text x="145" y="125" className="fill-[#0066D6] text-[12px] font-extrabold italic dark:fill-[#64B5FF]">x</text>
  </svg>
);

/** Q87 (p.20): Oblique water jet Q0 hitting frictionless horizontal wall at angle θ. */
const FluidsQ87ObliqueJet: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 165"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'جت آب مایل با دبی Q0 و زاویه θ در برخورد با دیوار افقی بدون اصطکاک' : 'Oblique water jet Q0 hitting horizontal wall at angle theta'}
    direction="ltr"
  >
    <CommonDefs p="f02_87" />
    {/* Wall */}
    <line x1="30" y1="132" x2="350" y2="132" stroke="currentColor" strokeWidth="2.4" />
    <rect x="30" y="132" width="320" height="9" fill={`url(#f02_87-gnd)`} />
    {/* Incoming jet */}
    <path d="M84,22 L174,112 L192,132 L152,132 L70,40 Z" fill={WATER_FILL} fillOpacity="0.24" stroke={WATER_BLUE} strokeWidth="1.8" />
    <line x1="78" y1="30" x2="132" y2="84" stroke={WATER_BLUE} strokeWidth="2" markerEnd="url(#f02_87-arr-w)" />
    <text x="64" y="28" textAnchor="end" className="fill-[#0284C7] text-[13px] font-extrabold dark:fill-[#38BDF8]">Q₀</text>
    {/* Split jets */}
    <line x1="152" y1="122" x2="86" y2="122" stroke={WATER_BLUE} strokeWidth="2" markerEnd="url(#f02_87-arr-w)" />
    <text x="84" y="110" textAnchor="middle" className="fill-current text-[12px] font-bold">Q₁ = 0.15 Q₀</text>
    <line x1="202" y1="120" x2="298" y2="120" stroke={WATER_BLUE} strokeWidth="2.4" markerEnd="url(#f02_87-arr-w)" />
    <text x="312" y="124" className="fill-current text-[12px] font-bold">Q₂</text>
    {/* Vertical normal and angle theta */}
    <line x1="176" y1="42" x2="176" y2="132" stroke="currentColor" strokeOpacity="0.55" strokeDasharray="5 3" />
    <path d="M176,84 A32,32 0 0,0 148,88" fill="none" stroke={FORCE_RED} strokeWidth="1.6" />
    <text x="160" y="76" textAnchor="middle" className="fill-[#DC2626] text-[13px] font-extrabold italic dark:fill-[#F87171]">θ</text>
    {/* Coordinate axes */}
    <g transform="translate(274,64)">
      <line x1="0" y1="0" x2="0" y2="-30" stroke="currentColor" strokeWidth="1.5" markerEnd="url(#f02_87-arr-d)" />
      <line x1="0" y1="0" x2="32" y2="0" stroke="currentColor" strokeWidth="1.5" markerEnd="url(#f02_87-arr-d)" />
      <text x="-10" y="-22" className="fill-current text-[11px] font-bold italic">y</text>
      <text x="38" y="4" className="fill-current text-[11px] font-bold italic">x</text>
    </g>
  </svg>
);

/** Q88 (p.20): Submerged plate rotated 30° about its centroidal axis. */
const FluidsQ88TiltedPlate: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 320 190"
    className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'صفحه مستطیلی مستغرق با زاویه دوران ۳۰ درجه حول محور مرکزی' : 'Submerged rectangular plate rotated 30 degrees'}
    direction="ltr"
  >
    <CommonDefs p="f02_88" />
    <rect x="64" y="28" width="184" height="142" fill={WATER_FILL} fillOpacity="0.16" />
    <path d="M64,18 L64,170 L248,170 L248,18" fill="none" stroke="currentColor" strokeWidth="2.1" />
    <line x1="64" y1="28" x2="248" y2="28" stroke={WATER_BLUE} strokeWidth="2" />
    <WaterTriangle x={156} y={28} />
    {/* Vertical reference plate */}
    <line x1="156" y1="66" x2="156" y2="146" stroke="currentColor" strokeWidth="2.2" />
    {/* Tilted plate 30 deg */}
    <line x1="136" y1="71" x2="176" y2="141" stroke={FORCE_RED} strokeWidth="2.4" />
    <circle cx="156" cy="106" r={3.2} fill={FORCE_BLUE} />
    {/* Angle arc 30° */}
    <path d="M156,78 A28,28 0 0,0 142,82" fill="none" stroke={FORCE_BLUE} strokeWidth="1.5" />
    <text x="142" y="70" textAnchor="end" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">30°</text>
    {/* Depth label d */}
    <DimLine p="f02_88" x1={106} y1={66} x2={106} y2={146} label="d" lx={92} ly={106} />
  </svg>
);

/** Q89 (p.20): Flume connecting two large reservoirs with central pier B and boat W. */
const FluidsQ89FlumeBoat: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 155"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'فلوم افقی متصل به دو مخزن بزرگ با پایه B و قایق به وزن W' : 'Horizontal flume between two reservoirs with pier B and boat W'}
    direction="ltr"
  >
    <CommonDefs p="f02_89" />
    {/* Left & right reservoirs + flume water */}
    <path d="M30,44 L390,44 L390,136 L300,136 L300,82 L120,82 L120,136 L30,136 Z" fill={WATER_FILL} fillOpacity="0.2" />
    {/* Structure outline */}
    <path d="M30,30 L30,136 L120,136 L120,82 L300,82 L300,136 L390,136 L390,30" fill="none" stroke="currentColor" strokeWidth="2.1" />
    <line x1="30" y1="44" x2="390" y2="44" stroke={WATER_BLUE} strokeWidth="2" />
    <WaterTriangle x={68} y={44} />
    <WaterTriangle x={352} y={44} />
    {/* Central Pier B */}
    <rect x="200" y="82" width="20" height="54" fill={`url(#f02_89-hatch)`} stroke="currentColor" strokeWidth="1.8" />
    <line x1="120" y1="136" x2="300" y2="136" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" />
    {/* Boat W */}
    <polygon points="154,36 184,36 178,46 160,46" fill="#FFFFFF" className="dark:fill-[#0E2438]" stroke="currentColor" strokeWidth="1.8" />
    <polygon points="168,36 168,20 176,32" fill={FORCE_RED} fillOpacity="0.85" />
    <text x="150" y="29" textAnchor="end" className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">W</text>
    {/* Labels A, B, C */}
    <text x="110" y="96" textAnchor="end" className="fill-current text-[12px] font-extrabold">A</text>
    <text x="228" y="114" className="fill-current text-[12px] font-extrabold">B</text>
    <text x="310" y="96" className="fill-current text-[12px] font-extrabold">C</text>
  </svg>
);

/** Q90 (p.21): Sliding block M on oil film thickness h pulled by mass m. */
const FluidsQ90OilBlock: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 380 175"
    className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'جرم M در حال لغزش روی لایه روغن با ضخامت h متصل به قرقره و جرم m' : 'Block M sliding on oil film pulled over pulley by mass m'}
    direction="ltr"
  >
    <CommonDefs p="f02_90" />
    {/* Table surface */}
    <path d="M26,86 L250,86 L250,164" fill="none" stroke="currentColor" strokeWidth="2.2" />
    <rect x="239" y="86" width="11" height="78" fill={`url(#f02_90-gnd)`} />
    {/* Oil film layer */}
    <rect x="26" y="74" width="218" height="12" fill={SOIL_TAN} fillOpacity="0.22" stroke={SOIL_TAN} strokeWidth="1" />
    <text x="164" y="84" textAnchor="middle" className="fill-current text-[10px] font-extrabold">{fa ? 'روغن' : 'Oil'}</text>
    {/* Block M */}
    <rect x="106" y="42" width="44" height="32" fill="#94A3B8" fillOpacity="0.25" stroke="currentColor" strokeWidth="2" />
    <text x="128" y="62" textAnchor="middle" className="fill-current text-[14px] font-extrabold">M</text>
    {/* Velocity V arrow */}
    <line x1="154" y1="36" x2="196" y2="36" stroke={FORCE_BLUE} strokeWidth="2" markerEnd="url(#f02_90-arr-b)" />
    <text x="176" y="28" textAnchor="middle" className="fill-[#0066D6] text-[12px] font-extrabold dark:fill-[#64B5FF]">V</text>
    {/* String & pulley */}
    <line x1="150" y1="54" x2="264" y2="54" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="264" cy="70" r="16" fill="#FFFFFF" className="dark:fill-[#0E2438]" stroke="currentColor" strokeWidth="1.9" />
    <circle cx="264" cy="70" r="3" fill="currentColor" />
    <line x1="250" y1="86" x2="264" y2="70" stroke="currentColor" strokeWidth="1.7" />
    {/* Hanging mass m */}
    <line x1="280" y1="70" x2="280" y2="122" stroke="currentColor" strokeWidth="1.6" />
    <rect x="266" y="122" width="28" height="30" fill="#94A3B8" fillOpacity="0.25" stroke="currentColor" strokeWidth="2" />
    <text x="280" y="142" textAnchor="middle" className="fill-current text-[14px] font-extrabold">m</text>
    {/* Film thickness h */}
    <line x1="64" y1="58" x2="64" y2="72" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#f02_90-arr-d)" />
    <line x1="64" y1="102" x2="64" y2="88" stroke="currentColor" strokeWidth="1.2" markerEnd="url(#f02_90-arr-d)" />
    <text x="50" y="84" textAnchor="end" className="fill-current text-[12px] font-extrabold">h</text>
  </svg>
);

/** Q96 (p.22): Plan view open-channel contraction from b1 = 3.5 m to b2 = 2.5 m. */
const FluidsQ96ChannelContraction: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 400 165"
    className="mx-auto h-auto w-full max-w-[400px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'پلان تنگ‌شدگی کانال مستطیلی از عرض ۳.۵ متر به ۲.۵ متر' : 'Plan view of open-channel contraction from 3.5 m to 2.5 m'}
    direction="ltr"
  >
    <CommonDefs p="f02_96" />
    {/* Water flow region */}
    <polygon points="40,26 112,26 196,54 358,54 358,112 196,112 112,140 40,140" fill={WATER_FILL} fillOpacity="0.18" />
    {/* Banks */}
    <polyline points="40,26 112,26 196,54 358,54" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <polyline points="40,140 112,140 196,112 358,112" fill="none" stroke="currentColor" strokeWidth="2.4" />
    {/* Bank hatch strips */}
    <polygon points="40,18 112,18 196,46 358,46 358,54 196,54 112,26 40,26" fill={`url(#f02_96-gnd)`} />
    <polygon points="40,140 112,140 196,112 358,112 358,120 196,120 112,148 40,148" fill={`url(#f02_96-gnd)`} />
    {/* Section lines (1) and (2) */}
    <DimLine p="f02_96" x1={88} y1={26} x2={88} y2={140} label="b₁ = 3.5 m" lx={128} ly={83} />
    <DimLine p="f02_96" x1={224} y1={54} x2={224} y2={112} label="b₂ = 2.5 m" lx={266} ly={83} />
    <text x="88" y="16" textAnchor="middle" className="fill-current text-[11px] font-bold">(1)</text>
    <text x="88" y="158" textAnchor="middle" className="fill-current text-[11px] font-bold">(1)</text>
    <text x="224" y="42" textAnchor="middle" className="fill-current text-[11px] font-bold">(2)</text>
    <text x="224" y="132" textAnchor="middle" className="fill-current text-[11px] font-bold">(2)</text>
  </svg>
);

/** Q99 (p.23): Curved inclined aquarium tunnel with radius R, flow v, angle θ = 60°. */
const FluidsQ99AquariumTunnel: React.FC<DiagramProps> = ({ fa }) => (
  <svg
    viewBox="0 0 420 195"
    className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]"
    role="img"
    aria-label={fa ? 'آکواریوم منحنی مایل با شعاع انحنای R، سرعت جریان v و زاویه ۶۰ درجه' : 'Curved inclined aquarium tunnel with radius R, flow v, angle 60 degrees'}
    direction="ltr"
  >
    <CommonDefs p="f02_99" />
    {/* Outer & inner curved tunnel */}
    <path d="M98,64 Q188,214 294,40" fill="none" stroke="currentColor" strokeWidth="2.3" />
    <path d="M132,48 Q190,148 258,40" fill="none" stroke="currentColor" strokeWidth="2.3" />
    <path d="M98,64 Q188,214 294,40 L258,40 Q190,148 132,48 Z" fill={WATER_FILL} fillOpacity="0.22" />
    {/* Ground hatch around outer wall */}
    <path d="M90,70 Q188,224 304,46 L294,40 Q188,214 98,64 Z" fill={`url(#f02_99-gnd)`} />
    {/* Center O and radius R */}
    <circle cx="196" cy="54" r={2.8} fill={FORCE_RED} />
    <text x="196" y="45" textAnchor="middle" className="fill-current text-[11px] font-bold">O</text>
    <line x1="196" y1="54" x2="176" y2="112" stroke={FORCE_BLUE} strokeWidth="1.5" markerEnd="url(#f02_99-arr-b)" />
    <text x="176" y="88" textAnchor="end" className="fill-[#0066D6] text-[12px] font-extrabold italic dark:fill-[#64B5FF]">R</text>
    {/* Flow arrows v */}
    <line x1="108" y1="50" x2="132" y2="74" stroke={WATER_BLUE} strokeWidth="1.8" markerEnd="url(#f02_99-arr-w)" />
    <text x="100" y="46" className="fill-[#0284C7] text-[12px] font-extrabold italic dark:fill-[#38BDF8]">v</text>
    <line x1="258" y1="74" x2="278" y2="42" stroke={WATER_BLUE} strokeWidth="1.8" markerEnd="url(#f02_99-arr-w)" />
    <text x="284" y="44" className="fill-[#0284C7] text-[12px] font-extrabold italic dark:fill-[#38BDF8]">v</text>
    {/* Horizontal & angle theta = 60° */}
    <line x1="186" y1="158" x2="250" y2="158" stroke="currentColor" strokeOpacity="0.65" strokeDasharray="4 3" />
    <path d="M228,158 A26,26 0 0,0 220,136" fill="none" stroke={FORCE_RED} strokeWidth="1.5" />
    <text x="236" y="148" className="fill-[#DC2626] text-[12px] font-extrabold italic dark:fill-[#F87171]">θ</text>
    {/* d depth indicator */}
    <DimLine p="f02_99" x1={208} y1={106} x2={208} y2={134} label="d" lx={218} ly={120} />
    {/* Constants box */}
    <rect x="14" y="128" width="90" height="52" rx="8" fill="#F8FAFC" className="dark:fill-[#13314B]" stroke="currentColor" strokeOpacity="0.22" />
    <text x="59" y="149" textAnchor="middle" className="fill-current text-[11px] font-bold">g = 10 m/s²</text>
    <text x="59" y="169" textAnchor="middle" className="fill-current text-[11px] font-bold">e = 2.781</text>
    {/* Coordinate labels s, r */}
    <text x="150" y="96" className="fill-current text-[11px] font-bold italic">s</text>
    <text x="212" y="76" className="fill-current text-[11px] font-bold italic">r</text>
  </svg>
);

/* ─────────────────────────── OPTION MINI-SVGs (Q89 & Q94) ─────────────────────────── */

const Q89OptionSvg: React.FC<{ choice: ArshadChoice }> = ({ choice }) => (
  <svg viewBox="0 0 185 88" className="mx-auto mt-1 h-auto w-full max-w-[175px] text-[#102B42] dark:text-[#E6EDF3]" direction="ltr">
    {/* Axes */}
    <line x1="28" y1="70" x2="168" y2="70" stroke="currentColor" strokeWidth="1.5" />
    <line x1="28" y1="70" x2="28" y2="14" stroke="currentColor" strokeWidth="1.5" />
    <polygon points="168,70 162,67 162,73" fill="currentColor" />
    <polygon points="28,14 25,20 31,20" fill="currentColor" />
    <text x="10" y="20" className="fill-current text-[10px] font-extrabold">ΔP</text>
    <text x="14" y="42" className="fill-current text-[10px] font-extrabold">W</text>
    <line x1="25" y1="38" x2="31" y2="38" stroke="currentColor" strokeWidth="1.3" />
    <text x="38" y="83" textAnchor="middle" className="fill-current text-[10px] font-bold">A</text>
    <text x="95" y="83" textAnchor="middle" className="fill-current text-[10px] font-bold">B</text>
    <text x="152" y="83" textAnchor="middle" className="fill-current text-[10px] font-bold">C</text>
    {choice === 1 && <line x1="28" y1="70" x2="154" y2="70" stroke={FORCE_BLUE} strokeWidth="2.8" />}
    {choice === 2 && <line x1="28" y1="38" x2="154" y2="38" stroke={FORCE_BLUE} strokeWidth="2.8" />}
    {choice === 3 && <polyline points="28,70 95,52 154,70" fill="none" stroke={FORCE_BLUE} strokeWidth="2.8" />}
    {choice === 4 && <polyline points="28,70 95,38 154,70" fill="none" stroke={FORCE_BLUE} strokeWidth="2.8" />}
  </svg>
);

const Q94OptionSvg: React.FC<{ choice: ArshadChoice }> = ({ choice }) => (
  <svg viewBox="0 0 185 88" className="mx-auto mt-1 h-auto w-full max-w-[175px] text-[#102B42] dark:text-[#E6EDF3]" direction="ltr">
    {/* Axes y (vertical) vs τ (horizontal) */}
    <line x1="30" y1="74" x2="160" y2="74" stroke="currentColor" strokeWidth="1.5" />
    <line x1="30" y1="74" x2="30" y2="12" stroke="currentColor" strokeWidth="1.5" />
    <line x1="30" y1="22" x2="148" y2="22" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" strokeDasharray="4 3" />
    <polygon points="160,74 154,71 154,77" fill="currentColor" />
    <polygon points="30,12 27,18 33,18" fill="currentColor" />
    <text x="18" y="20" className="fill-current text-[10px] font-extrabold italic">y</text>
    <text x="166" y="77" className="fill-current text-[11px] font-extrabold italic">τ</text>
    <text x="86" y="17" textAnchor="middle" className="fill-current text-[10px] font-bold">a</text>
    {/* Shear stress curves */}
    {choice === 1 && <line x1="30" y1="22" x2="132" y2="74" stroke={FORCE_RED} strokeWidth="2.5" />}
    {choice === 2 && <path d="M30,22 Q112,24 112,48 Q112,72 30,74" fill="none" stroke={FORCE_RED} strokeWidth="2.5" />}
    {choice === 3 && <path d="M30,22 Q44,62 138,74" fill="none" stroke={FORCE_RED} strokeWidth="2.5" />}
    {choice === 4 && <path d="M30,74 C88,72 86,24 142,22" fill="none" stroke={FORCE_RED} strokeWidth="2.5" />}
  </svg>
);

export function renderGeoFluids1402Diagram(
  diagramId: string | undefined,
  fa: boolean
): React.ReactNode | null {
  switch (diagramId) {
    case '1402_q62_sieve':
      return <GeotechQ62SieveTable fa={fa} />;
    case '1402_q65_flownet':
      return <GeotechQ65FlowNet fa={fa} />;
    case '1402_q66_capillary':
      return <GeotechQ66Capillarity fa={fa} />;
    case '1402_q67_matblocks':
      return <GeotechQ67MatBlocks fa={fa} />;
    case '1402_q75_pile':
      return <GeotechQ75BelledPile fa={fa} />;
    case '1402_q78_footing':
      return <GeotechQ78FootingSections fa={fa} />;
    case '1402_q79_wall':
      return <GeotechQ79RetainingWall fa={fa} />;
    case '1402_q81_bend':
      return <FluidsQ81PipeBend fa={fa} />;
    case '1402_q83_rotube':
      return <FluidsQ83RotatingTube fa={fa} />;
    case '1402_q84_orifices':
      return <FluidsQ84TankOrifices fa={fa} />;
    case '1402_q85_parallel':
      return <FluidsQ85ParallelPipes fa={fa} />;
    case '1402_q86_venturi':
      return <FluidsQ86VenturiSpring fa={fa} />;
    case '1402_q87_jet':
      return <FluidsQ87ObliqueJet fa={fa} />;
    case '1402_q88_plate':
      return <FluidsQ88TiltedPlate fa={fa} />;
    case '1402_q89_flume':
      return <FluidsQ89FlumeBoat fa={fa} />;
    case '1402_q90_oilblock':
      return <FluidsQ90OilBlock fa={fa} />;
    case '1402_q96_channel':
      return <FluidsQ96ChannelContraction fa={fa} />;
    case '1402_q99_aquarium':
      return <FluidsQ99AquariumTunnel fa={fa} />;
    default:
      return null;
  }
}

export function getGeoFluids1402OptionDiagram(
  qId: string,
  choice: ArshadChoice
): React.ReactNode | null {
  if (qId === 'q_1402_89') return <Q89OptionSvg choice={choice} />;
  if (qId === 'q_1402_94') return <Q94OptionSvg choice={choice} />;
  return null;
}
