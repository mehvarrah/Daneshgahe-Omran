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
      <line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.2" />
    </pattern>
    <pattern id={`${p}-gnd`} width="8" height="7" patternUnits="userSpaceOnUse">
      <line x1="0" y1="7" x2="6" y2="0" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1.1" />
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
    <text x={lx ?? (x1 + x2) / 2} y={ly ?? (y1 + y2) / 2} textAnchor="middle" dominantBaseline="middle" className="fill-current text-[11px] font-bold">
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

/** Q101 (p.26): Steel frame for effective length factor K of column FC. */
const DesignQ101KFactorFrame: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 190" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'قاب فولادی برای تعیین ضریب طول مؤثر K ستون FC' : 'Steel frame for effective length factor K of column FC'} direction="ltr">
    <CommonDefs p="d03_101" />
    <line x1={54} y1={58} x2={326} y2={58} stroke="currentColor" strokeWidth="2.8" />
    <line x1={144} y1={58} x2={144} y2={112} stroke="currentColor" strokeWidth="2.6" />
    <line x1={236} y1={58} x2={236} y2={166} stroke={FORCE_BLUE} strokeWidth="3.2" />
    <PinSupport p="d03_101" cx={54} cy={58} />
    <RollerSupport p="d03_101" cx={326} cy={58} />
    <line x1={126} y1={112} x2={162} y2={112} stroke="currentColor" strokeWidth="2.2" />
    <rect x={126} y={112} width={36} height={6} fill={`url(#d03_101-gnd)`} />
    <PinSupport p="d03_101" cx={236} cy={166} />
    {/* Load P at C */}
    <line x1={236} y1={20} x2={236} y2={54} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#d03_101-arr-r)" />
    <text x={248} y={34} className="fill-[#DC2626] text-[12px] font-extrabold italic dark:fill-[#F87171]">P</text>
    {/* Labels */}
    <text x={42} y={48} className="fill-current text-[11.5px] font-extrabold">A</text>
    <text x={144} y={48} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">B</text>
    <text x={224} y={48} textAnchor="end" className="fill-current text-[11.5px] font-extrabold">C</text>
    <text x={326} y={48} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">D</text>
    <text x={144} y={134} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">E</text>
    <text x={256} y={170} className="fill-current text-[11.5px] font-extrabold">F</text>
    <text x={98} y={48} textAnchor="middle" className="fill-current text-[10.5px] font-bold">4 m · I</text>
    <text x={190} y={48} textAnchor="middle" className="fill-current text-[10.5px] font-bold">4 m · 2I</text>
    <text x={282} y={48} textAnchor="middle" className="fill-current text-[10.5px] font-bold">4 m · 3I</text>
    <text x={132} y={88} textAnchor="end" className="fill-current text-[10.5px] font-bold">3 m · I</text>
    <text x={248} y={114} className="fill-[#0066D6] text-[11px] font-extrabold dark:fill-[#64B5FF]">6 m · 3I</text>
  </svg>
);

/** Q102 (p.26): Two-bolt eccentric bracket connection (bolt 1 dia = 2 × bolt 2 dia). */
const DesignQ102EccentricBolts: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 190" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'اتصال پیچی برون‌مرکز با دو پیچ ۱ و ۲ تحت بار قائم P' : 'Eccentric two-bolt bracket connection'} direction="ltr">
    <CommonDefs p="d03_102" />
    {/* Column */}
    <rect x={44} y={16} width={38} height={158} fill={STEEL_GRAY} fillOpacity="0.18" stroke="currentColor" strokeWidth="2" />
    {/* Gusset bracket */}
    <polygon points="82,48 192,48 192,76 116,154 82,154" fill="#94A3B8" fillOpacity="0.16" stroke="currentColor" strokeWidth="2" />
    {/* Bolt 1 (larger) & Bolt 2 */}
    <circle cx={108} cy={72} r={8} fill="currentColor" />
    <text x={122} y={76} className="fill-current text-[11px] font-extrabold">(1)</text>
    <circle cx={108} cy={132} r={4.5} fill="currentColor" />
    <text x={122} y={136} className="fill-current text-[11px] font-extrabold">(2)</text>
    {/* Load P */}
    <line x1={168} y1={16} x2={168} y2={46} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#d03_102-arr-r)" />
    <text x={180} y={30} className="fill-[#DC2626] text-[13px] font-extrabold italic dark:fill-[#F87171]">P</text>
    {/* Dims L & L */}
    <DimLine p="d03_102" x1={108} y1={60} x2={168} y2={60} label="L" lx={138} ly={52} />
    <DimLine p="d03_102" x1={92} y1={72} x2={92} y2={132} label="L" lx={86} ly={102} />
  </svg>
);

/** Q103 (p.26): Tension plate 30×40 cm with X-diagonal bolt pattern. */
const DesignQ103TensionPlate: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 190" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'ورق کششی ۳۰ در ۴۰ سانتی‌متر با سوراخ‌های ضربدری روی اقطار' : 'Tension plate with X-diagonal bolt holes'} direction="ltr">
    <CommonDefs p="d03_103" />
    <rect x={84} y={32} width={192} height={126} fill={STEEL_GRAY} fillOpacity="0.14" stroke="currentColor" strokeWidth="2.1" />
    {/* Center hole */}
    <circle cx={180} cy={95} r={5} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke={FORCE_BLUE} strokeWidth="1.8" />
    {/* X diagonals: 4 holes each quadrant */}
    {[-1, 1].map((sx) =>
      [-1, 1].map((sy) =>
        [1, 2, 3, 4].map((k) => (
          <circle
            key={`${sx}_${sy}_${k}`}
            cx={180 + sx * k * 19}
            cy={95 + sy * k * 12.5}
            r={4.8}
            fill="#FFFFFF"
            className="dark:fill-[#0B1F30]"
            stroke={FORCE_BLUE}
            strokeWidth="1.6"
          />
        ))
      )
    )}
    <line x1={82} y1={95} x2={34} y2={95} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#d03_103-arr-r)" />
    <text x={24} y={99} textAnchor="end" className="fill-[#DC2626] text-[13px] font-extrabold dark:fill-[#F87171]">P</text>
    <line x1={278} y1={95} x2={326} y2={95} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#d03_103-arr-r)" />
    <text x={336} y={99} className="fill-[#DC2626] text-[13px] font-extrabold dark:fill-[#F87171]">P</text>
    <DimLine p="d03_103" x1={68} y1={32} x2={68} y2={158} label="30 cm" lx={46} ly={95} />
    <DimLine p="d03_103" x1={84} y1={174} x2={276} y2={174} label="40 cm" lx={180} ly={184} />
  </svg>
);

/** Q104 (p.27): Plate girder span 5+6+5 m with uniform load ω and two point loads 4.4ω. */
const DesignQ104PlateGirder: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 420 140" className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیرورق دو سر ساده با دهانه ۵ و ۶ و ۵ متر تحت بار گسترده و دو بار متمرکز' : 'Plate girder span 5-6-5 m under uniform and point loads'} direction="ltr">
    <CommonDefs p="d03_104" />
    <rect x={48} y={62} width={324} height={9} fill={STEEL_GRAY} fillOpacity="0.24" stroke="currentColor" strokeWidth="1.9" />
    <PinSupport p="d03_104" cx={48} cy={71} />
    <RollerSupport p="d03_104" cx={372} cy={71} />
    {/* Uniform load ω */}
    <line x1={48} y1={36} x2={372} y2={36} stroke={FORCE_BLUE} strokeWidth="1.6" />
    {[60, 88, 116, 174, 210, 246, 304, 332, 360].map((x) => (
      <line key={x} x1={x} y1={36} x2={x} y2={59} stroke={FORCE_BLUE} strokeWidth="1.3" markerEnd="url(#d03_104-arr-b)" />
    ))}
    <text x={380} y={40} className="fill-[#0066D6] text-[12px] font-extrabold italic dark:fill-[#64B5FF]">ω</text>
    {/* Two point loads */}
    <line x1={149} y1={14} x2={149} y2={59} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#d03_104-arr-r)" />
    <text x={149} y={10} textAnchor="middle" className="fill-[#DC2626] text-[11px] font-extrabold dark:fill-[#F87171]">4.4ω</text>
    <line x1={271} y1={14} x2={271} y2={59} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#d03_104-arr-r)" />
    <text x={271} y={10} textAnchor="middle" className="fill-[#DC2626] text-[11px] font-extrabold dark:fill-[#F87171]">4.4ω</text>
    {/* Labels A, C, D, B */}
    <text x={36} y={64} textAnchor="end" className="fill-current text-[11.5px] font-extrabold">A</text>
    <text x={149} y={88} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">C</text>
    <text x={271} y={88} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">D</text>
    <text x={384} y={64} className="fill-current text-[11.5px] font-extrabold">B</text>
    {/* Dims */}
    <DimLine p="d03_104" x1={48} y1={110} x2={149} y2={110} label="5 m" lx={98} ly={124} />
    <DimLine p="d03_104" x1={149} y1={110} x2={271} y2={110} label="6 m" lx={210} ly={124} />
    <DimLine p="d03_104" x1={271} y1={110} x2={372} y2={110} label="5 m" lx={321} ly={124} />
  </svg>
);

/** Q105 (p.27): Combined bolt + fillet weld tension bracket connection. */
const DesignQ105BoltWeld: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 175" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'اتصال ترکیبی پیچ و جوش گوشه تحت نیروی کششی T' : 'Combined bolt and fillet weld connection'} direction="ltr">
    <CommonDefs p="d03_105" />
    <rect x={224} y={16} width={28} height={144} fill={STEEL_GRAY} fillOpacity="0.16" stroke="currentColor" strokeWidth="2" />
    <polygon points="88,68 224,48 224,132 146,120 88,92" fill="#94A3B8" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" />
    {/* Fillet welds top (20 cm), vertical (25 cm), bottom */}
    <rect x={156} y={40} width={68} height={8} fill={FORCE_RED} fillOpacity="0.82" />
    <text x={190} y={32} textAnchor="middle" className="fill-[#DC2626] text-[11.5px] font-extrabold dark:fill-[#F87171]">20 cm</text>
    <rect x={216} y={48} width={8} height={84} fill={FORCE_RED} fillOpacity="0.82" />
    <text x={236} y={92} className="fill-[#DC2626] text-[11.5px] font-extrabold dark:fill-[#F87171]">25 cm</text>
    {/* Single bolt at centroid */}
    <circle cx={196} cy={88} r={5.5} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke={FORCE_BLUE} strokeWidth="2" />
    {/* Force T */}
    <line x1={196} y1={88} x2={34} y2={76} stroke={FORCE_BLUE} strokeWidth="2.3" markerEnd="url(#d03_105-arr-b)" />
    <text x={24} y={78} textAnchor="end" className="fill-[#0066D6] text-[13px] font-extrabold dark:fill-[#64B5FF]">T</text>
  </svg>
);

/** Q106 (p.27): Built-up channel column with 60° diagonal lacing bars. */
const DesignQ106LacedColumn: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 400 175" className="mx-auto h-auto w-full max-w-[400px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'ستون مرکب ناودانی با بست‌های مورب ۶۰ درجه' : 'Built-up channel column with 60-degree lacing bars'} direction="ltr">
    <CommonDefs p="d03_106" />
    {/* Fig 1: Beam model */}
    <text x={32} y={46} className="fill-current text-[11px] font-extrabold">{fa ? 'شکل ۱' : 'Fig 1'}</text>
    <line x1={76} y1={46} x2={292} y2={46} stroke="currentColor" strokeWidth="2.8" />
    <line x1={76} y1={24} x2={76} y2={68} stroke="currentColor" strokeWidth="2.2" />
    <RollerSupport p="d03_106" cx={292} cy={46} />
    <line x1={154} y1={14} x2={154} y2={44} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#d03_106-arr-r)" />
    <text x={164} y={24} className="fill-[#DC2626] text-[11px] font-extrabold dark:fill-[#F87171]">6 ton</text>
    <line x1={338} y1={46} x2={302} y2={46} stroke={FORCE_BLUE} strokeWidth="2.1" markerEnd="url(#d03_106-arr-b)" />
    <text x={346} y={50} className="fill-[#0066D6] text-[11px] font-extrabold dark:fill-[#64B5FF]">250 t</text>
    <DimLine p="d03_106" x1={76} y1={76} x2={154} y2={76} label="2 m" lx={115} ly={88} />
    <DimLine p="d03_106" x1={154} y1={76} x2={292} y2={76} label="4 m" lx={223} ly={88} />
    {/* Fig 2: Lacing detail */}
    <text x={32} y={136} className="fill-current text-[11px] font-extrabold">{fa ? 'شکل ۲' : 'Fig 2'}</text>
    <rect x={82} y={110} width={224} height={12} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.7" />
    <rect x={82} y={148} width={224} height={12} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.7" />
    <line x1={116} y1={122} x2={152} y2={148} stroke={FORCE_RED} strokeWidth="5" />
    <line x1={184} y1={148} x2={220} y2={122} stroke={FORCE_RED} strokeWidth="5" />
    <text x={144} y={143} textAnchor="end" className="fill-current text-[10px] font-bold">60°</text>
    <text x={202} y={143} className="fill-current text-[10px] font-bold">60°</text>
  </svg>
);

/** Q107 (p.28): Tension flat bar with 3 staggered high-strength bolts. */
const DesignQ107StaggeredBar: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 155" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تسمه کششی با ۳ پیچ چپ‌وراست متصل به ورق' : 'Tension strap with 3 staggered bolts'} direction="ltr">
    <CommonDefs p="d03_107" />
    {/* Gusset plate */}
    <rect x={166} y={24} width={126} height={106} fill="#94A3B8" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" />
    <rect x={166} y={18} width={126} height={6} fill={`url(#d03_107-gnd)`} />
    <rect x={166} y={130} width={126} height={6} fill={`url(#d03_107-gnd)`} />
    {/* Strap */}
    <rect x={76} y={56} width={174} height={42} fill="#FFFFFF" fillOpacity="0.8" className="dark:fill-[#0E2438]" stroke="currentColor" strokeWidth="2" />
    <line x1={76} y1={77} x2={26} y2={77} stroke={FORCE_RED} strokeWidth="2.4" markerEnd="url(#d03_107-arr-r)" />
    <text x={22} y={96} className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">Tᵤ</text>
    {/* 3 bolts */}
    <circle cx={216} cy={67} r={4.5} fill="#FFFFFF" stroke={FORCE_BLUE} strokeWidth="1.8" />
    <circle cx={216} cy={87} r={4.5} fill="#FFFFFF" stroke={FORCE_BLUE} strokeWidth="1.8" />
    <circle cx={234} cy={77} r={4.5} fill="#FFFFFF" stroke={FORCE_BLUE} strokeWidth="1.8" />
    <text x={144} y={50} textAnchor="middle" className="fill-current text-[11px] font-bold">{fa ? 'تسمه' : 'Strap'}</text>
    <text x={274} y={120} textAnchor="end" className="fill-current text-[11px] font-bold">{fa ? 'ورق' : 'Plate'}</text>
  </svg>
);

/** Q110 (p.28): Simply supported plate girder MN with point load 15 ton (18 m | 6 m). */
const DesignQ110CbBeam: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 120" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیرورق MN با دهانه ۲۴ متر و بار متمرکز ۱۵ تن در فاصله ۶ متری از N' : 'Plate girder MN with 15-ton load for Cb factor'} direction="ltr">
    <CommonDefs p="d03_110" />
    <rect x={48} y={52} width={284} height={8} fill={STEEL_GRAY} fillOpacity="0.24" stroke="currentColor" strokeWidth="1.9" />
    <PinSupport p="d03_110" cx={48} cy={60} />
    <RollerSupport p="d03_110" cx={332} cy={60} />
    <line x1={261} y1={14} x2={261} y2={50} stroke={FORCE_RED} strokeWidth="2.3" markerEnd="url(#d03_110-arr-r)" />
    <text x={272} y={28} className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">15 ton</text>
    <text x={42} y={44} textAnchor="end" className="fill-current text-[12px] font-extrabold">M</text>
    <text x={338} y={44} className="fill-current text-[12px] font-extrabold">N</text>
    <DimLine p="d03_110" x1={48} y1={94} x2={261} y2={94} label="18 m" lx={154} ly={108} />
    <DimLine p="d03_110" x1={261} y1={94} x2={332} y2={94} label="6 m" lx={296} ly={108} />
  </svg>
);

/** Q111 (p.29): Deep T-beam cross section for skin reinforcement spacing. */
const DesignQ111SkinRebar: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 205" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع تیر T شکل با آرماتورهای جلدی گونه' : 'Deep T-beam section with skin reinforcement'} direction="ltr">
    <CommonDefs p="d03_111" />
    <path d="M90,26 L230,26 L230,56 L184,56 L184,174 L136,174 L136,56 L90,56 Z" fill={`url(#d03_111-conc)`} stroke="currentColor" strokeWidth="2.1" />
    <rect x={142} y={32} width={36} height={134} fill="none" stroke="currentColor" strokeWidth="1.2" rx="3" />
    {/* Top 2Φ28 */}
    <circle cx={147} cy={38} r={3.2} fill={FORCE_RED} />
    <circle cx={173} cy={38} r={3.2} fill={FORCE_RED} />
    <text x={160} y={16} textAnchor="middle" className="fill-current text-[11px] font-bold">2Φ28</text>
    {/* Skin bars */}
    {[80, 106, 132].map((cy) => (
      <g key={cy}>
        <circle cx={146} cy={cy} r={2.8} fill={ACCENT_AMBER} />
        <circle cx={174} cy={cy} r={2.8} fill={ACCENT_AMBER} />
      </g>
    ))}
    {/* Bottom 5Φ28 */}
    {[147, 160, 173].map((cx) => <circle key={cx} cx={cx} cy={162} r={3.2} fill={FORCE_BLUE} />)}
    <circle cx={147} cy={153} r={3.2} fill={FORCE_BLUE} />
    <circle cx={173} cy={153} r={3.2} fill={FORCE_BLUE} />
    {/* Dims */}
    <DimLine p="d03_111" x1={74} y1={26} x2={74} y2={56} label="200" lx={52} ly={41} />
    <DimLine p="d03_111" x1={74} y1={56} x2={74} y2={174} label="800" lx={52} ly={115} />
    <DimLine p="d03_111" x1={136} y1={188} x2={184} y2={188} label="250" lx={160} ly={198} />
    <text x={200} y={96} className="fill-current text-[11px] font-bold italic">s</text>
    <text x={200} y={122} className="fill-current text-[11px] font-bold italic">s</text>
    <text x={130} y={108} textAnchor="end" className="fill-current text-[10.5px] font-bold">Φ10@100</text>
    <text x={200} y={168} className="fill-current text-[10.5px] font-bold">5Φ28</text>
  </svg>
);

/** Q112 (p.29): Column nominal P-M interaction diagram. */
const DesignQ112PMDiagram: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 205" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'نمودار اندرکنش P-M اسمی ستون بتنی' : 'Nominal P-M interaction diagram for RC column'} direction="ltr">
    <CommonDefs p="d03_112" />
    {/* Axes */}
    <line x1={62} y1={174} x2={318} y2={174} stroke="currentColor" strokeWidth="1.8" markerEnd="url(#d03_112-arr-d)" />
    <line x1={62} y1={174} x2={62} y2={18} stroke="currentColor" strokeWidth="1.8" markerEnd="url(#d03_112-arr-d)" />
    <text x={44} y={24} textAnchor="end" className="fill-current text-[11px] font-extrabold">Pₙ (kN)</text>
    <text x={324} y={178} className="fill-current text-[11px] font-extrabold">Mₙ (kN·m)</text>
    {/* Interaction polyline */}
    <polyline points="62,36 108,36 198,128 168,150 132,174" fill="none" stroke={FORCE_BLUE} strokeWidth="2.8" strokeLinejoin="round" />
    {/* Key points */}
    <circle cx={108} cy={36} r={3.5} fill={FORCE_RED} />
    <text x={116} y={32} className="fill-current text-[10.5px] font-bold">(400, 8500)</text>
    <circle cx={198} cy={128} r={3.5} fill={FORCE_RED} />
    <text x={208} y={130} className="fill-current text-[10.5px] font-bold">(1100, 3000)</text>
    <line x1={62} y1={150} x2={168} y2={150} stroke="currentColor" strokeOpacity="0.45" strokeDasharray="4 3" />
    <circle cx={168} cy={150} r={3.5} fill={FORCE_RED} />
    <text x={178} y={154} className="fill-current text-[10.5px] font-bold">(900, 1500) → εₛ=0.005</text>
    <text x={56} y={154} textAnchor="end" className="fill-current text-[10px] font-bold">1500</text>
    <text x={132} y={190} textAnchor="middle" className="fill-current text-[10.5px] font-bold">(700, 0)</text>
  </svg>
);

/** Q113 (p.30): Precast beam-column joint detailing with bars A, B, C, D, E. */
const DesignQ113PrecastJoint: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 420 185" className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'جزئیات اتصال تیر پیش‌ساخته به ستون با آرماتورهای A تا E' : 'Precast beam-column joint rebar detailing'} direction="ltr">
    <CommonDefs p="d03_113" />
    {/* Column */}
    <rect x={168} y={24} width={64} height={140} fill={STEEL_GRAY} fillOpacity="0.1" stroke="currentColor" strokeWidth="1.9" />
    {/* Precast beams left & right */}
    <rect x={44} y={64} width={124} height={70} fill={`url(#d03_113-conc)`} stroke="currentColor" strokeWidth="1.9" />
    <rect x={232} y={64} width={144} height={70} fill={`url(#d03_113-conc)`} stroke="currentColor" strokeWidth="1.9" />
    {/* Top cast-in-place topping */}
    <rect x={44} y={56} width={332} height={16} fill="#94A3B8" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.3" strokeDasharray="4 2" />
    {/* Bars A, B, C */}
    <line x1={126} y1={50} x2={278} y2={50} stroke={FORCE_RED} strokeWidth="2.4" />
    <text x={286} y={54} className="fill-[#DC2626] text-[10.5px] font-extrabold dark:fill-[#F87171]">A (4Φ25)</text>
    <path d="M126,64 L276,64" fill="none" stroke={FORCE_BLUE} strokeWidth="2.2" />
    <text x={284} y={70} className="fill-[#0066D6] text-[10.5px] font-extrabold dark:fill-[#64B5FF]">B (2Φ25)</text>
    <line x1={68} y1={60} x2={220} y2={60} stroke={ACCENT_AMBER} strokeWidth="2" />
    <text x={58} y={52} textAnchor="end" className="fill-[#D97706] text-[10px] font-extrabold dark:fill-[#FBBF24]">C (2Φ25)</text>
    {/* Bottom bars D & E */}
    <path d="M62,126 L216,126" fill="none" stroke={FORCE_BLUE} strokeWidth="2.2" />
    <text x={82} y={148} className="fill-current text-[10.5px] font-bold">D (3Φ25)</text>
    <path d="M180,120 L356,120" fill="none" stroke={FORCE_RED} strokeWidth="2.2" />
    <text x={286} y={148} className="fill-current text-[10.5px] font-bold">E (3Φ25)</text>
    <text x={200} y={154} textAnchor="middle" className="fill-current text-[10px] font-bold">&gt; l_dh</text>
  </svg>
);

/** Q114 (p.30): Hollow square RC column 500x500 mm, wall thickness 150 mm, 16Φ22. */
const DesignQ114HollowCol: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 280 185" className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'ستون بتنی توخالی ۵۰۰ در ۵۰۰ میلی‌متر با ۱۶ میلگرد ۲۲' : 'Hollow square RC column 500x500 mm'} direction="ltr">
    <CommonDefs p="d03_114" />
    <rect x={84} y={32} width={116} height={116} fill={`url(#d03_114-conc)`} stroke="currentColor" strokeWidth="2.2" />
    <rect x={102} y={50} width={80} height={80} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.8" />
    {[96, 119, 142, 165, 188].map((pos) => (
      <g key={pos}>
        <circle cx={pos} cy={44} r={2.8} fill={FORCE_BLUE} />
        <circle cx={pos} cy={136} r={2.8} fill={FORCE_BLUE} />
      </g>
    ))}
    {[67, 90, 113].map((cy) => (
      <g key={cy}>
        <circle cx={96} cy={cy} r={2.8} fill={FORCE_BLUE} />
        <circle cx={188} cy={cy} r={2.8} fill={FORCE_BLUE} />
      </g>
    ))}
    <DimLine p="d03_114" x1={84} y1={16} x2={200} y2={16} label="500" lx={142} ly={8} />
    <DimLine p="d03_114" x1={64} y1={32} x2={64} y2={148} label="500" lx={42} ly={90} />
    <text x={142} y={168} textAnchor="middle" className="fill-current text-[11px] font-bold">16Φ22 · Φ12@100</text>
    <text x={218} y={92} className="fill-current text-[11px] font-bold">380</text>
  </svg>
);

/** Q117 (p.31): Circular spiral RC column 600 mm diameter under eccentric compression P. */
const DesignQ117SpiralCol: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 290 190" className="mx-auto h-auto w-full max-w-[290px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'ستون بتنی مارپیچی به قطر ۶۰۰ میلی‌متر تحت بار خارج از مرکز P' : 'Circular spiral RC column under eccentric load P'} direction="ltr">
    <CommonDefs p="d03_117" />
    <circle cx={136} cy={92} r={66} fill={`url(#d03_117-conc)`} stroke="currentColor" strokeWidth="2.1" />
    <circle cx={136} cy={92} r={54} fill="none" stroke="currentColor" strokeOpacity="0.45" strokeDasharray="4 3" />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i * Math.PI) / 6;
      return <circle key={i} cx={136 + 54 * Math.cos(a)} cy={92 + 54 * Math.sin(a)} r={3.6} fill={FORCE_BLUE} />;
    })}
    {/* Labels A, B, and P */}
    <text x={92} y={95} className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">A</text>
    <text x={106} y={70} className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">B</text>
    <circle cx={224} cy={92} r={6} fill="none" stroke={FORCE_RED} strokeWidth="2" />
    <line x1={220} y1={88} x2={228} y2={96} stroke={FORCE_RED} strokeWidth="1.8" />
    <line x1={228} y1={88} x2={220} y2={96} stroke={FORCE_RED} strokeWidth="1.8" />
    <text x={238} y={96} className="fill-[#DC2626] text-[13px] font-extrabold dark:fill-[#F87171]">P</text>
    <DimLine p="d03_117" x1={70} y1={174} x2={202} y2={174} label="600 mm" lx={136} ly={184} />
    <text x={106} y={18} textAnchor="middle" className="fill-current text-[10.5px] font-bold">100 mm</text>
  </svg>
);

/** Q118 (p.31): U-shaped RC structure under lateral triangular loads showing cracks 1 & 2. */
const DesignQ118UStructure: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 165" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'سازه U شکل بتن مسلح تحت بار جانبی با ترک‌های ۱ و ۲ و زوایای α و β' : 'U-shaped RC structure showing cracks 1 and 2 with angles alpha and beta'} direction="ltr">
    <CommonDefs p="d03_118" />
    <polygon points="88,24 114,24 114,116 226,116 226,24 252,24 252,142 88,142" fill={`url(#d03_118-conc)`} stroke="currentColor" strokeWidth="2.1" />
    {/* Triangular lateral loads */}
    {[42, 66, 90, 114, 134].map((y, i) => (
      <g key={y}>
        <line x1={82 - (i + 1) * 9} y1={y} x2={86} y2={y} stroke={FORCE_BLUE} strokeWidth="1.4" markerEnd="url(#d03_118-arr-b)" />
        <line x1={258 + (i + 1) * 9} y1={y} x2={254} y2={y} stroke={FORCE_BLUE} strokeWidth="1.4" markerEnd="url(#d03_118-arr-b)" />
      </g>
    ))}
    {/* Crack 1 (α) at base & Crack 2 (β) at right wall */}
    <line x1={146} y1={142} x2={164} y2={116} stroke={FORCE_RED} strokeWidth="2.4" />
    <text x={136} y={134} className="fill-[#DC2626] text-[11px] font-extrabold dark:fill-[#F87171]">(1)</text>
    <text x={170} y={138} className="fill-current text-[12px] font-extrabold italic">α</text>
    <line x1={226} y1={84} x2={252} y2={106} stroke={FORCE_RED} strokeWidth="2.4" />
    <text x={236} y={118} className="fill-[#DC2626] text-[11px] font-extrabold dark:fill-[#F87171]">(2)</text>
    <text x={236} y={76} className="fill-current text-[12px] font-extrabold italic">β</text>
  </svg>
);

/** Q119 (p.32): Edge column punching shear critical perimeter (a, b, c, c'). */
const DesignQ119EdgePunching: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 280 185" className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع بحرانی برش پانچ ستون کناری با ابعاد a و b و فاصله c و c prime' : 'Edge column punching critical perimeter'} direction="ltr">
    <CommonDefs p="d03_119" />
    {/* Slab free edge at right */}
    <line x1={96} y1={16} x2={96} y2={164} stroke="currentColor" strokeWidth="2.2" />
    {/* Column */}
    <rect x={96} y={64} width={44} height={54} fill={`url(#d03_119-hatch)`} stroke="currentColor" strokeWidth="1.9" />
    {/* Critical 3-sided perimeter */}
    <polyline points="96,42 178,42 178,140 96,140" fill="none" stroke={FORCE_BLUE} strokeWidth="2.3" strokeDasharray="6 3" />
    {/* Centroid line */}
    <line x1={144} y1={24} x2={144} y2={156} stroke={FORCE_RED} strokeWidth="1.4" strokeDasharray="4 3" />
    {/* Dims */}
    <DimLine p="d03_119" x1={96} y1={26} x2={178} y2={26} label="a" lx={137} ly={16} />
    <DimLine p="d03_119" x1={74} y1={42} x2={74} y2={140} label="b" lx={56} ly={91} />
    <DimLine p="d03_119" x1={96} y1={158} x2={144} y2={158} label="c'" lx={120} ly={172} />
    <DimLine p="d03_119" x1={144} y1={158} x2={178} y2={158} label="c" lx={161} ly={172} />
  </svg>
);

/** Q120 (p.32): Inclined stirrups (angle β) crossing diagonal shear crack (angle α). */
const DesignQ120InclinedStirrups: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 155" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'خاموت‌های مورب با زاویه β در تقاطع با ترک برشی با زاویه α' : 'Inclined stirrups crossing diagonal shear crack'} direction="ltr">
    <CommonDefs p="d03_120" />
    <line x1={48} y1={36} x2={312} y2={36} stroke="currentColor" strokeWidth="2.3" />
    <line x1={48} y1={126} x2={312} y2={126} stroke="currentColor" strokeWidth="2.3" />
    {/* Inclined stirrups at spacing s */}
    {[88, 128, 168, 208].map((x) => (
      <line key={x} x1={x} y1={36} x2={x + 48} y2={126} stroke={FORCE_BLUE} strokeWidth="2.1" />
    ))}
    {/* Diagonal zigzag crack */}
    <polyline points="200,126 218,108 232,96 250,76 266,58 286,36" fill="none" stroke={FORCE_RED} strokeWidth="2.3" strokeDasharray="5 2" />
    {/* Angles β and α */}
    <DimLine p="d03_120" x1={128} y1={22} x2={168} y2={22} label="s" lx={148} ly={12} />
    <text x={112} y={54} className="fill-[#0066D6] text-[12.5px] font-extrabold italic dark:fill-[#64B5FF]">β</text>
    <text x={256} y={52} className="fill-[#DC2626] text-[12.5px] font-extrabold italic dark:fill-[#F87171]">α</text>
    <text x={44} y={84} textAnchor="end" className="fill-current text-[10.5px] font-bold">{fa ? 'خاموت‌های مورب' : 'Inclined stirrups'}</text>
  </svg>
);

/** Q122 (p.32): Earthwork haul distance & volume comparison table (Line 1 vs Line 2). */
const DesignQ122HaulTable: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 430 148" className="mx-auto h-auto w-full max-w-[430px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'جدول مقایسه فاصله حمل و حجم خاک‌برداری در دو خط پخش ۱ و ۲' : 'Earthwork haul distance and volume table for Line 1 and Line 2'} direction="ltr">
    <rect x={16} y={14} width={398} height={120} rx="8" fill="#FFFFFF" className="dark:fill-[#0E2438]" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4" />
    {[44, 74, 104].map((y) => <line key={y} x1={16} y1={y} x2={414} y2={y} stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.1" />)}
    {[72, 128, 184, 240, 336].map((x) => <line key={x} x1={x} y1={14} x2={x} y2={134} stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.1" />)}
    {/* Row headers */}
    <text x={375} y={48} textAnchor="middle" className="fill-[#0066D6] text-[11px] font-extrabold dark:fill-[#64B5FF]">{fa ? 'خط پخش ۱' : 'Line 1'}</text>
    <text x={375} y={108} textAnchor="middle" className="fill-[#DC2626] text-[11px] font-extrabold dark:fill-[#F87171]">{fa ? 'خط پخش ۲' : 'Line 2'}</text>
    {[
      { y: 33, lbl: fa ? 'فاصله (m)' : 'Dist (m)', vals: ['40', '20', '10', '100'] },
      { y: 63, lbl: fa ? 'حجم (m³)' : 'Vol (m³)', vals: ['60', '40', '80', '20'] },
      { y: 93, lbl: fa ? 'فاصله (m)' : 'Dist (m)', vals: ['20', '40', '100', '10'] },
      { y: 123, lbl: fa ? 'حجم (m³)' : 'Vol (m³)', vals: ['60', '20', '40', '80'] },
    ].map((row) => (
      <g key={row.y}>
        <text x={288} y={row.y} textAnchor="middle" className="fill-current text-[11px] font-bold">{row.lbl}</text>
        {row.vals.map((v, i) => (
          <text key={i} x={44 + i * 56} y={row.y} textAnchor="middle" className="fill-current text-[12px] font-extrabold tabular-nums">{v}</text>
        ))}
      </g>
    ))}
  </svg>
);

/** Q130 (p.34): Two equivalent pavement layer structures (1) and (2) for finding D. */
const DesignQ130PavementSN: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 420 165" className="mx-auto h-auto w-full max-w-[420px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'دو سیستم روسازی هم‌ارز (۱) و (۲) برای یافتن ضخامت D' : 'Two equivalent flexible pavement systems (1) and (2)'} direction="ltr">
    <CommonDefs p="d03_130" />
    {/* Pavement 1 */}
    <g transform="translate(26,20)">
      <rect x={0} y={0} width={116} height={28} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.5" />
      <rect x={0} y={28} width={116} height={36} fill={FORCE_BLUE} fillOpacity="0.14" stroke="currentColor" strokeWidth="1.5" />
      <rect x={0} y={64} width={116} height={46} fill={ACCENT_AMBER} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" />
      <text x={58} y={18} textAnchor="middle" className="fill-current text-[11px] font-bold">a₁ = 0.42</text>
      <text x={58} y={50} textAnchor="middle" className="fill-current text-[11px] font-bold">a₂ = 0.12</text>
      <text x={58} y={92} textAnchor="middle" className="fill-current text-[11px] font-bold">a₃ = 0.10</text>
      <text x={128} y={18} className="fill-current text-[11px] font-bold">10 cm</text>
      <text x={128} y={50} className="fill-current text-[11px] font-bold">15 cm</text>
      <text x={128} y={92} className="fill-current text-[11px] font-bold">25 cm</text>
      <text x={58} y={130} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">{fa ? 'بستر · (۱)' : 'Subgrade · (1)'}</text>
    </g>
    {/* Pavement 2 */}
    <g transform="translate(228,20)">
      <rect x={0} y={0} width={116} height={28} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.5" />
      <rect x={0} y={28} width={116} height={36} fill={FORCE_BLUE} fillOpacity="0.14" stroke="currentColor" strokeWidth="1.5" />
      <rect x={0} y={64} width={116} height={46} fill={FORCE_RED} fillOpacity="0.12" stroke="currentColor" strokeWidth="1.5" />
      <text x={58} y={18} textAnchor="middle" className="fill-current text-[11px] font-bold">a₁ = 0.44</text>
      <text x={58} y={50} textAnchor="middle" className="fill-current text-[11px] font-bold">a₂ = 0.14</text>
      <text x={58} y={92} textAnchor="middle" className="fill-current text-[11px] font-bold">a₃ = 0.10</text>
      <text x={128} y={18} className="fill-current text-[11px] font-bold">10 cm</text>
      <text x={128} y={50} className="fill-current text-[11px] font-bold">15 cm</text>
      <text x={128} y={92} className="fill-[#DC2626] text-[12px] font-extrabold dark:fill-[#F87171]">D</text>
      <text x={58} y={130} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">{fa ? 'بستر · (۲)' : 'Subgrade · (2)'}</text>
    </g>
  </svg>
);

/* ─────────────────────────── Q115 OPTION MINI-SVGs (Stirrup layouts) ─────────────────────────── */

const Q115OptionSvg: React.FC<{ choice: ArshadChoice }> = ({ choice }) => (
  <svg viewBox="0 0 118 68" className="h-14 w-[96px] shrink-0 text-[#102B42] dark:text-[#E6EDF3]" direction="ltr">
    <rect x={12} y={8} width={50} height={52} fill="#94A3B8" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
    <rect x={18} y={14} width={38} height={40} fill="none" stroke={FORCE_BLUE} strokeWidth="1.5" rx="2" />
    {/* Corner bars */}
    {[22, 37, 52].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={18} r={2} fill="currentColor" />
        <circle cx={cx} cy={50} r={2} fill="currentColor" />
      </g>
    ))}
    {/* Inner vertical legs */}
    {choice === 2 && <rect x={28} y={14} width={18} height={40} fill="none" stroke={FORCE_RED} strokeWidth="1.3" />}
    {choice === 3 && <line x1={37} y1={14} x2={37} y2={54} stroke={FORCE_RED} strokeWidth="1.3" />}
    {choice === 4 && <rect x={30} y={14} width={14} height={40} fill="none" stroke={FORCE_RED} strokeWidth="1.3" />}
    <text x={68} y={37} className="fill-current text-[9.5px] font-extrabold">
      {choice === 1 ? 'Φ14@75' : choice === 2 ? 'Φ12@150' : 'Φ12@75'}
    </text>
  </svg>
);

export function renderDesign1403Diagram(
  diagramId: string | undefined,
  fa: boolean
): React.ReactNode | null {
  switch (diagramId) {
    case '1403_q101_frame':
      return <DesignQ101KFactorFrame fa={fa} />;
    case '1403_q102_bolts':
      return <DesignQ102EccentricBolts fa={fa} />;
    case '1403_q103_plate':
      return <DesignQ103TensionPlate fa={fa} />;
    case '1403_q104_girder':
      return <DesignQ104PlateGirder fa={fa} />;
    case '1403_q105_bw':
      return <DesignQ105BoltWeld fa={fa} />;
    case '1403_q106_laced':
      return <DesignQ106LacedColumn fa={fa} />;
    case '1403_q107_stag':
      return <DesignQ107StaggeredBar fa={fa} />;
    case '1403_q110_cb':
      return <DesignQ110CbBeam fa={fa} />;
    case '1403_q111_skin':
      return <DesignQ111SkinRebar fa={fa} />;
    case '1403_q112_pm':
      return <DesignQ112PMDiagram fa={fa} />;
    case '1403_q113_joint':
      return <DesignQ113PrecastJoint fa={fa} />;
    case '1403_q114_hcol':
      return <DesignQ114HollowCol fa={fa} />;
    case '1403_q117_spiral':
      return <DesignQ117SpiralCol fa={fa} />;
    case '1403_q118_u':
      return <DesignQ118UStructure fa={fa} />;
    case '1403_q119_punch':
      return <DesignQ119EdgePunching fa={fa} />;
    case '1403_q120_stirrup':
      return <DesignQ120InclinedStirrups fa={fa} />;
    case '1403_q122_haul':
      return <DesignQ122HaulTable fa={fa} />;
    case '1403_q130_pave':
      return <DesignQ130PavementSN fa={fa} />;
    default:
      return null;
  }
}

export function getDesign1403OptionDiagram(
  qId: string,
  choice: ArshadChoice
): React.ReactNode | null {
  if (qId === 'q_1403_115') return <Q115OptionSvg choice={choice} />;
  return null;
}
