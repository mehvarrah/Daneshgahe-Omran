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

const PinSupport: React.FC<{ p: string; cx: number; cy: number }> = ({ p, cx, cy }) => (
  <g>
    <polygon points={`${cx},${cy} ${cx - 8},${cy + 12} ${cx + 8},${cy + 12}`} fill="none" stroke="currentColor" strokeWidth="1.7" />
    <circle cx={cx} cy={cy} r={2.8} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.4" />
    <line x1={cx - 13} y1={cy + 12} x2={cx + 13} y2={cy + 12} stroke="currentColor" strokeWidth="1.5" />
    <rect x={cx - 13} y={cy + 12} width={26} height={6} fill={`url(#${p}-gnd)`} />
  </g>
);

/** Q106 (p.24): 6-bolt eccentric gusset plate under vertical load P. */
const DesignQ106Bolts: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 190" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'اتصال شش‌پپیچ تحت بار خارج از محور P' : 'Six-bolt eccentric connection under vertical load P'} direction="ltr">
    <CommonDefs p="d01_106" />
    <polygon points="106,40 210,40 210,148 182,172 106,172" fill={STEEL_GRAY} fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
    {[
      [130, 68, '1'], [172, 68, '2'],
      [130, 108, '3'], [172, 108, '4'],
      [130, 148, '5'], [172, 148, '6'],
    ].map(([bx, by, n]) => (
      <g key={String(n)}>
        <circle cx={Number(bx)} cy={Number(by)} r={5.5} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.5" />
        <text x={Number(bx) + 9} y={Number(by) - 8} className="fill-current text-[10.5px] font-extrabold">{n}</text>
      </g>
    ))}
    {/* Centerlines */}
    <line x1={130} y1={24} x2={130} y2={166} stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3,2" />
    <line x1={172} y1={24} x2={172} y2={166} stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3,2" />
    <line x1={74} y1={68} x2={195} y2={68} stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3,2" />
    <line x1={74} y1={108} x2={195} y2={108} stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3,2" />
    <line x1={74} y1={148} x2={195} y2={148} stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3,2" />
    {/* Load P */}
    <line x1={210} y1={6} x2={210} y2={38} stroke={FORCE_RED} strokeWidth="2.4" markerEnd="url(#d01_106-arr-r)" />
    <text x={222} y={18} fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
    {/* Dims */}
    <DimLine p="d01_106" x1={130} y1={24} x2={172} y2={24} label="a" ly={14} />
    <DimLine p="d01_106" x1={172} y1={24} x2={210} y2={24} label="b" ly={14} />
    <DimLine p="d01_106" x1={76} y1={68} x2={76} y2={108} label="C" lx={62} ly={88} />
    <DimLine p="d01_106" x1={76} y1={108} x2={76} y2={148} label="C" lx={62} ly={128} />
  </svg>
);

/** Q107 (p.25): Two steel columns comparing slenderness factor (K·L/r). */
const DesignQ107Cols: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 205" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'دو ستون فولادی شماره ۱ و ۲ با شرایط تکیه‌گاهی متفاوت' : 'Two steel columns with different end restraints'} direction="ltr">
    <CommonDefs p="d01_107" />
    {/* Column 1: fixed bottom, fixed-guided top */}
    <line x1={96} y1={42} x2={96} y2={146} stroke="currentColor" strokeWidth="2.4" />
    <line x1={82} y1={42} x2={110} y2={42} stroke="currentColor" strokeWidth="2.2" />
    <circle cx={90} cy={38} r={2.5} fill="none" stroke="currentColor" strokeWidth="1.2" />
    <circle cx={102} cy={38} r={2.5} fill="none" stroke="currentColor" strokeWidth="1.2" />
    <rect x={80} y={29} width={32} height={6} fill="url(#d01_107-gnd)" />
    <line x1={82} y1={146} x2={110} y2={146} stroke="currentColor" strokeWidth="2.2" />
    <rect x={82} y={146} width={28} height={7} fill="url(#d01_107-gnd)" />
    <line x1={96} y1={8} x2={96} y2={28} stroke={FORCE_RED} strokeWidth="2" markerEnd="url(#d01_107-arr-r)" />
    <line x1={96} y1={174} x2={96} y2={154} stroke={FORCE_RED} strokeWidth="2" markerEnd="url(#d01_107-arr-r)" />
    <DimLine p="d01_107" x1={58} y1={42} x2={58} y2={146} label="L" lx={42} ly={94} />
    <text x={126} y={94} className="fill-current text-[11px] font-bold italic">I, A</text>
    <text x={96} y={192} textAnchor="middle" className="fill-current text-[11px] font-extrabold">{fa ? 'ستون (۱)' : 'Col (1)'}</text>
    {/* Column 2: fixed bottom, pinned top, 1.5L, 2I, 2A */}
    <line x1={232} y1={42} x2={232} y2={166} stroke="currentColor" strokeWidth="3.2" />
    <circle cx={232} cy={42} r={3.5} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.5" />
    <polygon points="232,42 224,33 240,33" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <rect x={218} y={27} width={28} height={6} fill="url(#d01_107-gnd)" />
    <line x1={218} y1={166} x2={246} y2={166} stroke="currentColor" strokeWidth="2.2" />
    <rect x={218} y={166} width={28} height={7} fill="url(#d01_107-gnd)" />
    <line x1={232} y1={8} x2={232} y2={26} stroke={FORCE_BLUE} strokeWidth="2" markerEnd="url(#d01_107-arr-b)" />
    <DimLine p="d01_107" x1={192} y1={42} x2={192} y2={166} label="1.5L" lx={170} ly={104} />
    <text x={264} y={94} className="fill-current text-[11px] font-bold italic">2I, 2A</text>
    <text x={232} y={192} textAnchor="middle" className="fill-current text-[11px] font-extrabold">{fa ? 'ستون (۲)' : 'Col (2)'}</text>
  </svg>
);

/** Q108 (p.25): Baseplate bearing on concrete pedestal (Case 1 centered, Case 2 corner). */
const DesignQ108Base: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 155" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'کف ستون در مرکز و گوشه پی بتنی' : 'Steel baseplate at center and corner of concrete pedestal'} direction="ltr">
    <CommonDefs p="d01_108" />
    {/* Case 2 (left) */}
    <text x={92} y={16} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">{fa ? 'حالت ۲' : 'Case 2'}</text>
    <rect x={42} y={26} width={100} height={100} fill="none" stroke="currentColor" strokeWidth="1.7" />
    <rect x={42} y={26} width={36} height={36} fill={FORCE_RED} fillOpacity="0.18" stroke={FORCE_RED} strokeWidth="1.6" />
    <text x={92} y={46} textAnchor="middle" className="fill-current text-[10px] font-bold">0.25 m</text>
    <text x={60} y={76} textAnchor="middle" className="fill-current text-[10px] font-bold">0.25 m</text>
    <text x={92} y={142} textAnchor="middle" className="fill-current text-[10.5px] font-bold">1 m</text>
    {/* Case 1 (right) */}
    <text x={256} y={16} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold">{fa ? 'حالت ۱' : 'Case 1'}</text>
    <rect x={206} y={26} width={100} height={100} fill="none" stroke="currentColor" strokeWidth="1.7" />
    <rect x={238} y={58} width={36} height={36} fill={FORCE_BLUE} fillOpacity="0.18" stroke={FORCE_BLUE} strokeWidth="1.6" />
    <text x={290} y={76} textAnchor="middle" className="fill-current text-[10px] font-bold">0.25</text>
    <text x={256} y={108} textAnchor="middle" className="fill-current text-[10px] font-bold">0.25 m</text>
    <text x={256} y={142} textAnchor="middle" className="fill-current text-[10.5px] font-bold">1 m</text>
    <text x={324} y={76} textAnchor="middle" className="fill-current text-[10.5px] font-bold">1 m</text>
  </svg>
);

/** Q109 (p.25): Steel plate girder web shear check (Vu = 100 ton). */
const DesignQ109PG: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 185" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع تیرورق تحت برش ۱۰۰ تن' : 'Steel plate girder section under 100 ton shear'} direction="ltr">
    <CommonDefs p="d01_109" />
    <line x1={160} y1={14} x2={160} y2={48} stroke={FORCE_RED} strokeWidth="2.4" markerEnd="url(#d01_109-arr-r)" />
    <text x={174} y={24} fill={FORCE_RED} className="text-[11.5px] font-extrabold">Vu = 100 ton</text>
    {/* I-section */}
    <rect x={108} y={52} width={104} height={14} fill="currentColor" fillOpacity="0.82" />
    <rect x={154} y={66} width={12} height={88} fill="currentColor" fillOpacity="0.82" />
    <rect x={108} y={154} width={104} height={14} fill="currentColor" fillOpacity="0.82" />
    <DimLine p="d01_109" x1={82} y1={52} x2={82} y2={168} label="600" lx={62} ly={110} />
    <text x={200} y={44} className="fill-current text-[10.5px] font-bold">20</text>
    <text x={182} y={110} className="fill-current text-[10.5px] font-bold">5</text>
    <text x={200} y={178} className="fill-current text-[10.5px] font-bold">20</text>
    <text x={256} y={110} textAnchor="middle" className="fill-current text-[10px] font-bold">mm (ST37)</text>
  </svg>
);

/** Q110 (p.26): 9 M22 bolted gusset plate PL 11 mm under eccentric load F. */
const DesignQ110Bolts9: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 165" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'اتصال ۹ پیچ M22 به ورق ۱۱ میلی‌متری' : '9 M22 bolt connection on 11 mm gusset plate'} direction="ltr">
    <CommonDefs p="d01_110" />
    {/* Column flange */}
    <rect x={44} y={24} width={132} height={118} fill={STEEL_GRAY} fillOpacity="0.08" stroke="currentColor" strokeWidth="1.5" />
    {/* Gusset plate */}
    <rect x={92} y={42} width={166} height={82} fill={STEEL_GRAY} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.7" />
    {/* 3x3 bolt grid */}
    {[116, 136, 156].map((bx) =>
      [64, 83, 102].map((by) => (
        <circle key={`${bx}-${by}`} cx={bx} cy={by} r={3.4} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.4" />
      )),
    )}
    <text x={136} y={54} textAnchor="middle" className="fill-current text-[11px] font-extrabold">9 M22</text>
    <line x1={258} y1={12} x2={258} y2={40} stroke={FORCE_RED} strokeWidth="2.4" markerEnd="url(#d01_110-arr-r)" />
    <text x={270} y={24} fill={FORCE_RED} className="text-[12px] font-extrabold italic">F</text>
    <text x={264} y={136} className="fill-current text-[10.8px] font-bold">PL 11 mm</text>
  </svg>
);

/** Q111 (p.26): Built-up plate girder under inclined load P at angle θ. */
const DesignQ111PG2: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 180" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیرورق تحت بار مایل P با زاویه تتا' : 'Plate girder under inclined load P at angle theta'} direction="ltr">
    <CommonDefs p="d01_111" />
    <rect x={108} y={32} width={104} height={10} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.6" />
    <rect x={155} y={42} width={10} height={96} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.6" />
    <rect x={108} y={138} width={104} height={10} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.6" />
    {/* Inclined load P */}
    <line x1={212} y1={52} x2={164} y2={90} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#d01_111-arr-r)" />
    <line x1={164} y1={90} x2={220} y2={90} stroke="currentColor" strokeOpacity="0.5" strokeDasharray="3,2" />
    <path d="M188,90 A24,24 0 0,0 182,76" fill="none" stroke={FORCE_BLUE} strokeWidth="1.3" />
    <text x={194} y={82} fill={FORCE_BLUE} className="text-[11px] font-bold italic">θ</text>
    <text x={220} y={56} fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
    {/* Plate labels */}
    <text x={264} y={38} textAnchor="middle" className="fill-current text-[10.5px] font-bold">PL 200×10 mm</text>
    <text x={68} y={92} textAnchor="middle" className="fill-current text-[10.5px] font-bold">PL 400×10 mm</text>
    <text x={264} y={144} textAnchor="middle" className="fill-current text-[10.5px] font-bold">PL 200×10 mm</text>
  </svg>
);

/** Q112 (p.26): Braced square frame ABCD with diagonal BD and angle cross-section. */
const DesignQ112Truss: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 155" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'قاب مهاربندی‌شده مربعی با عضو مورب نبشی' : 'Braced square frame with equal-leg angle diagonal'} direction="ltr">
    <CommonDefs p="d01_112" />
    {/* Angle section left */}
    <line x1={92} y1={96} x2={92} y2={48} stroke="currentColor" strokeWidth="1.1" markerEnd="url(#d01_112-arr-k)" />
    <line x1={92} y1={96} x2={44} y2={96} stroke="currentColor" strokeWidth="1.1" markerEnd="url(#d01_112-arr-k)" />
    <text x={82} y={48} className="fill-current text-[10.5px] font-bold italic">y</text>
    <text x={36} y={96} className="fill-current text-[10.5px] font-bold italic">x</text>
    <path d="M98,64 L106,64 L106,104 L68,104 L68,96 L98,96 Z" fill="currentColor" fillOpacity="0.72" />
    {/* Braced frame right */}
    <rect x={190} y={38} width={88} height={88} fill="none" stroke="currentColor" strokeWidth="1.9" />
    <line x1={190} y1={126} x2={278} y2={38} stroke={FORCE_BLUE} strokeWidth="2.4" />
    {[[190, 38], [278, 38], [190, 126], [278, 126]].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={3.5} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.4" />
    ))}
    <PinSupport p="d01_112" cx={190} cy={126} />
    <PinSupport p="d01_112" cx={278} cy={126} />
    <line x1={142} y1={38} x2={184} y2={38} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#d01_112-arr-r)" />
    <text x={156} y={26} fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
    <text x={182} y={28} className="fill-current text-[11px] font-extrabold italic">A</text>
    <text x={286} y={28} className="fill-current text-[11px] font-extrabold italic">B</text>
    <text x={294} y={126} className="fill-current text-[11px] font-extrabold italic">C</text>
    <text x={170} y={126} className="fill-current text-[11px] font-extrabold italic">D</text>
  </svg>
);

/** Q113 (p.26): Buckling frame for critical load Pcr of member (1). */
const DesignQ113Frame: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 175" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'قاب برای محاسبه بار بحرانی کمانش میله ۱' : 'Buckling frame for critical load Pcr of member 1'} direction="ltr">
    <CommonDefs p="d01_113" />
    <line x1={74} y1={52} x2={278} y2={52} stroke="currentColor" strokeWidth="2.6" />
    <line x1={176} y1={52} x2={176} y2={138} stroke={FORCE_BLUE} strokeWidth="2.8" />
    <line x1={176} y1={138} x2={278} y2={138} stroke="currentColor" strokeWidth="2.6" />
    <circle cx={176} cy={52} r={3.6} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.5" />
    <circle cx={176} cy={138} r={3.6} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.5" />
    <PinSupport p="d01_113" cx={74} cy={52} />
    <PinSupport p="d01_113" cx={278} cy={52} />
    {/* Fixed end D */}
    <line x1={278} y1={124} x2={278} y2={152} stroke="currentColor" strokeWidth="2.2" />
    <rect x={278} y={124} width={8} height={28} fill="url(#d01_113-gnd)" />
    {/* Load P */}
    <line x1={176} y1={14} x2={176} y2={48} stroke={FORCE_RED} strokeWidth="2.4" markerEnd="url(#d01_113-arr-r)" />
    <text x={188} y={24} fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
    {/* Labels */}
    <text x={125} y={40} textAnchor="middle" className="fill-current text-[10.5px] font-bold">EI, L</text>
    <text x={227} y={40} textAnchor="middle" className="fill-current text-[10.5px] font-bold">EI, L</text>
    <text x={208} y={96} textAnchor="middle" fill={FORCE_BLUE} className="text-[10.5px] font-bold">EI, L</text>
    <text x={227} y={154} textAnchor="middle" className="fill-current text-[10.5px] font-bold">EI, L</text>
    <circle cx={154} cy={96} r={8.5} fill="none" stroke={FORCE_BLUE} strokeWidth="1.4" />
    <text x={154} y={96} textAnchor="middle" dominantBaseline="middle" fill={FORCE_BLUE} className="text-[10px] font-extrabold">1</text>
    <text x={74} y={38} textAnchor="middle" className="fill-current text-[11px] font-extrabold italic">A</text>
    <text x={278} y={38} textAnchor="middle" className="fill-current text-[11px] font-extrabold italic">B</text>
    <text x={160} y={142} textAnchor="end" className="fill-current text-[11px] font-extrabold italic">C</text>
    <text x={264} y={152} textAnchor="end" className="fill-current text-[11px] font-extrabold italic">D</text>
  </svg>
);

/** Q114 (p.27): Thin-walled hollow circular cross-section (D, t). */
const DesignQ114Pipe: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 280 135" className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع دایره‌ای توخالی جدار نازک با قطر D و ضخامت t' : 'Thin-walled hollow circular section D, t'} direction="ltr">
    <CommonDefs p="d01_114" />
    <circle cx={142} cy={68} r={44} fill="none" stroke="currentColor" strokeWidth="2.1" />
    <circle cx={142} cy={68} r={37} fill="none" stroke="currentColor" strokeWidth="1.5" />
    <line x1={68} y1={24} x2={132} y2={24} stroke="currentColor" strokeOpacity="0.5" />
    <line x1={68} y1={112} x2={132} y2={112} stroke="currentColor" strokeOpacity="0.5" />
    <DimLine p="d01_114" x1={76} y1={24} x2={76} y2={112} label="D" lx={58} ly={68} />
    <line x1={212} y1={98} x2={182} y2={84} stroke={FORCE_RED} strokeWidth="1.3" markerEnd="url(#d01_114-arr-r)" />
    <text x={220} y={102} fill={FORCE_RED} className="text-[12px] font-extrabold italic">t</text>
  </svg>
);

/** Q115 (p.27): Built-up 4-angle battened column under 100t axial and 20t lateral loads. */
const DesignQ115Batten: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 165" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'ستون مرکب چهار نبشی با بست‌های (A) و (B)' : 'Built-up four-angle column with battens (A) and (B)'} direction="ltr">
    <CommonDefs p="d01_115" />
    {/* Elevation left */}
    <line x1={82} y1={42} x2={82} y2={140} stroke="currentColor" strokeWidth="2.8" />
    <line x1={68} y1={140} x2={96} y2={140} stroke="currentColor" strokeWidth="2.2" />
    <rect x={68} y={140} width={28} height={7} fill="url(#d01_115-gnd)" />
    <line x1={82} y1={12} x2={82} y2={40} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#d01_115-arr-r)" />
    <text x={110} y={20} fill={FORCE_RED} className="text-[10.8px] font-extrabold">100 ton</text>
    <line x1={38} y1={42} x2={78} y2={42} stroke={FORCE_BLUE} strokeWidth="2.2" markerEnd="url(#d01_115-arr-b)" />
    <text x={44} y={32} textAnchor="middle" fill={FORCE_BLUE} className="text-[10.8px] font-extrabold">20 ton</text>
    <text x={102} y={96} className="fill-current text-[10.5px] font-bold">3.5 m</text>
    {/* Cross-section right */}
    <rect x={198} y={40} width={88} height={88} fill="none" stroke="currentColor" strokeWidth="1.6" />
    {/* Corner L-angles */}
    <path d="M198,40 L214,40 L214,45 L203,45 L203,56 L198,56 Z" fill="currentColor" />
    <path d="M286,40 L270,40 L270,45 L281,45 L281,56 L286,56 Z" fill="currentColor" />
    <path d="M198,128 L214,128 L214,123 L203,123 L203,112 L198,112 Z" fill="currentColor" />
    <path d="M286,128 L270,128 L270,123 L281,123 L281,112 L286,112 Z" fill="currentColor" />
    {/* Battens A (top/bottom) and B (left/right) */}
    <rect x={228} y={32} width={28} height={8} fill={FORCE_BLUE} fillOpacity="0.6" stroke="currentColor" strokeWidth="1.1" />
    <rect x={228} y={128} width={28} height={8} fill={FORCE_BLUE} fillOpacity="0.6" stroke="currentColor" strokeWidth="1.1" />
    <rect x={190} y={70} width={8} height={28} fill={FORCE_RED} fillOpacity="0.6" stroke="currentColor" strokeWidth="1.1" />
    <rect x={286} y={70} width={8} height={28} fill={FORCE_RED} fillOpacity="0.6" stroke="currentColor" strokeWidth="1.1" />
    <text x={242} y={22} textAnchor="middle" fill={FORCE_BLUE} className="text-[11px] font-extrabold">(A)</text>
    <text x={242} y={150} textAnchor="middle" fill={FORCE_BLUE} className="text-[11px] font-extrabold">(A)</text>
    <text x={174} y={86} textAnchor="middle" fill={FORCE_RED} className="text-[11px] font-extrabold">(B)</text>
    <text x={312} y={86} textAnchor="middle" fill={FORCE_RED} className="text-[11px] font-extrabold">(B)</text>
    {/* Axes */}
    <line x1={242} y1={84} x2={214} y2={84} stroke="currentColor" strokeWidth="1" markerEnd="url(#d01_115-arr-k)" />
    <line x1={242} y1={84} x2={242} y2={112} stroke="currentColor" strokeWidth="1" markerEnd="url(#d01_115-arr-k)" />
    <text x={226} y={78} className="fill-current text-[10px] font-bold italic">x</text>
    <text x={250} y={102} className="fill-current text-[10px] font-bold italic">y</text>
  </svg>
);

/** Q116 (p.27): Factored shear diagram Vu (150 kN to -50 kN over 2 m + constant -50 kN over 2 m). */
const DesignQ116Shear: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 155" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'نمودار نیروی برشی ضریب‌دار تیر بتنی' : 'Factored shear diagram of RC beam'} direction="ltr">
    <CommonDefs p="d01_116" />
    {/* Baseline */}
    <line x1={48} y1={94} x2={308} y2={94} stroke="currentColor" strokeWidth="1.6" />
    {/* Positive triangle */}
    <polygon points="48,94 48,26 146,94" fill={FORCE_BLUE} fillOpacity="0.16" stroke={FORCE_BLUE} strokeWidth="1.8" />
    {/* Negative trapezoid */}
    <polygon points="146,94 178,116 308,116 308,94" fill={FORCE_RED} fillOpacity="0.16" stroke={FORCE_RED} strokeWidth="1.8" />
    <text x={68} y={78} fill={FORCE_BLUE} className="text-[11px] font-extrabold">(+)</text>
    <text x={242} y={108} fill={FORCE_RED} className="text-[11px] font-extrabold">(−)</text>
    <text x={32} y={28} textAnchor="middle" fill={FORCE_BLUE} className="text-[10.8px] font-extrabold">150 kN</text>
    <text x={334} y={108} textAnchor="middle" fill={FORCE_RED} className="text-[10.8px] font-extrabold">50 kN</text>
    <DimLine p="d01_116" x1={48} y1={134} x2={178} y2={134} label="2 m" ly={147} />
    <DimLine p="d01_116" x1={178} y1={134} x2={308} y2={134} label="2 m" ly={147} />
  </svg>
);

/** Q117 (p.27): 3D slab-column punching shear connection with Vu and Mu. */
const DesignQ117Punch: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 190" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'اتصال دال و ستون تحت برش پانچ و لنگر نامتعادل' : 'Slab-column punching shear connection under Vu and Mu'} direction="ltr">
    <CommonDefs p="d01_117" />
    {/* Slab */}
    <polygon points="56,112 184,78 274,104 146,138" fill={STEEL_GRAY} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.6" />
    <polygon points="56,112 146,138 146,162 56,136" fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.6" />
    <polygon points="146,138 274,104 274,128 146,162" fill={STEEL_GRAY} fillOpacity="0.28" stroke="currentColor" strokeWidth="1.6" />
    {/* Column */}
    <polygon points="122,42 156,33 184,42 150,51" fill={STEEL_GRAY} fillOpacity="0.24" stroke="currentColor" strokeWidth="1.5" />
    <polygon points="122,42 150,51 150,104 122,95" fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.5" />
    <polygon points="150,51 184,42 184,95 150,104" fill={STEEL_GRAY} fillOpacity="0.14" stroke="currentColor" strokeWidth="1.5" />
    {/* Load Vu & Moment Mu */}
    <line x1={154} y1={10} x2={154} y2={38} stroke={FORCE_RED} strokeWidth="2.4" markerEnd="url(#d01_117-arr-r)" />
    <text x={154} y={6} textAnchor="middle" fill={FORCE_RED} className="text-[11.5px] font-extrabold">Vu</text>
    <path d="M88,128 Q162,48 232,126" fill="none" stroke={FORCE_BLUE} strokeWidth="1.9" markerEnd="url(#d01_117-arr-b)" />
    <text x={246} y={136} fill={FORCE_BLUE} className="text-[11.5px] font-extrabold">Mu</text>
    {/* Dims */}
    <text x={172} y={24} className="fill-current text-[10.5px] font-bold">350</text>
    <text x={112} y={32} className="fill-current text-[10.5px] font-bold">400</text>
    <text x={274} y={78} className="fill-current text-[11px] font-bold">d = 1200</text>
    <text x={72} y={102} className="fill-current text-[10.5px] font-bold">50</text>
  </svg>
);

/** Q118 (p.28): RC rectangular beam section (200 mm × 560 mm, d = 500 mm). */
const DesignQ118RC1: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 185" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع تیر بتنی ۲۰۰ در ۵۶۰ میلی‌متر' : 'RC beam section 200 x 560 mm'} direction="ltr">
    <CommonDefs p="d01_118" />
    <rect x={92} y={34} width={76} height={132} fill={STEEL_GRAY} fillOpacity="0.1" stroke="currentColor" strokeWidth="1.8" />
    <rect x={114} y={142} width={32} height={10} fill="url(#d01_118-hatch)" stroke="currentColor" strokeWidth="1.3" />
    <text x={130} y={132} textAnchor="middle" fill={FORCE_BLUE} className="text-[11px] font-extrabold italic">As</text>
    <DimLine p="d01_118" x1={92} y1={22} x2={168} y2={22} label="200 mm" ly={12} />
    <DimLine p="d01_118" x1={68} y1={34} x2={68} y2={147} label="500 mm" lx={36} ly={90} />
    <DimLine p="d01_118" x1={188} y1={34} x2={188} y2={166} label="560 mm" lx={220} ly={100} />
    <text x={286} y={76} textAnchor="middle" className="fill-current text-[10.8px] font-bold">Es = 200 GPa</text>
    <text x={286} y={96} textAnchor="middle" className="fill-current text-[10.8px] font-bold">f&apos;c = 25 MPa</text>
    <text x={286} y={116} textAnchor="middle" className="fill-current text-[10.8px] font-bold">fy = 400 MPa</text>
  </svg>
);

/** Q119 (p.28): Strengthened RC beam with 150 mm high-strength topping. */
const DesignQ119RC2: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 190" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع بتنی تقویت‌شده با رویه ۱۵۰ میلی‌متری' : 'Strengthened RC section with 150 mm topping'} direction="ltr">
    <CommonDefs p="d01_119" />
    {/* Topping 150 mm */}
    <rect x={102} y={24} width={96} height={34} fill="url(#d01_119-hatch)" stroke="currentColor" strokeWidth="1.7" />
    {/* Original section 450+50 */}
    <rect x={102} y={58} width={96} height={98} fill={STEEL_GRAY} fillOpacity="0.1" stroke="currentColor" strokeWidth="1.7" />
    {[116, 134, 152, 170].map((cx) => (
      <circle key={cx} cx={cx} cy={142} r={4} fill="currentColor" />
    ))}
    <text x={150} y={128} textAnchor="middle" className="fill-current text-[10.5px] font-bold">As = 3000 mm²</text>
    {/* Dims */}
    <DimLine p="d01_119" x1={82} y1={24} x2={82} y2={58} label="150 mm" lx={48} ly={41} />
    <DimLine p="d01_119" x1={82} y1={58} x2={82} y2={142} label="450 mm" lx={48} ly={100} />
    <DimLine p="d01_119" x1={82} y1={142} x2={82} y2={156} label="50 mm" lx={48} ly={150} />
    <DimLine p="d01_119" x1={102} y1={172} x2={198} y2={172} label="400 mm" ly={184} />
    {/* Arrows to f'c */}
    <line x1={182} y1={41} x2={228} y2={41} stroke={FORCE_BLUE} strokeWidth="1.3" markerEnd="url(#d01_119-arr-b)" />
    <text x={236} y={44} fill={FORCE_BLUE} className="text-[11px] font-extrabold">f&apos;c = 30 MPa</text>
    <line x1={182} y1={94} x2={228} y2={94} stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.3" markerEnd="url(#d01_119-arr-k)" />
    <text x={236} y={97} className="fill-current text-[11px] font-extrabold">f&apos;c = 25 MPa</text>
  </svg>
);

/** Inline option SVGs for Q120 (p.28): corner torsional reinforcement layout in two-way slab. */
export const getDesign1401OptionDiagram = (questionId: string, choice: ArshadChoice): React.ReactNode | null => {
  if (questionId !== 'q_1401_120') return null;
  const renderBars = (kind: 'slash' | 'bslash' | 'h' | 'v', color: string) => {
    if (kind === 'slash') {
      return (
        <g stroke={color} strokeWidth="1.7">
          <line x1={48} y1={10} x2={60} y2={22} />
          <line x1={52} y1={8} x2={62} y2={18} />
          <line x1={45} y1={14} x2={56} y2={25} />
        </g>
      );
    }
    if (kind === 'bslash') {
      return (
        <g stroke={color} strokeWidth="1.7">
          <line x1={48} y1={22} x2={60} y2={10} />
          <line x1={52} y1={24} x2={62} y2={14} />
          <line x1={45} y1={18} x2={56} y2={7} />
        </g>
      );
    }
    if (kind === 'h') {
      return (
        <g stroke={color} strokeWidth="1.7">
          <line x1={44} y1={11} x2={62} y2={11} />
          <line x1={44} y1={16} x2={62} y2={16} />
          <line x1={44} y1={21} x2={62} y2={21} />
        </g>
      );
    }
    return (
      <g stroke={color} strokeWidth="1.7">
        <line x1={48} y1={9} x2={48} y2={25} />
        <line x1={53} y1={9} x2={53} y2={25} />
        <line x1={58} y1={9} x2={58} y2={25} />
      </g>
    );
  };
  const cfg: Record<ArshadChoice, ['slash' | 'bslash' | 'h' | 'v', 'slash' | 'bslash' | 'h' | 'v']> = {
    1: ['bslash', 'slash'],
    2: ['slash', 'bslash'],
    3: ['h', 'v'],
    4: ['v', 'h'],
  };
  const [topKind, botKind] = cfg[choice];
  return (
    <svg viewBox="0 0 154 44" className="mt-1.5 h-11 w-auto text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={`Slab corner option ${choice}`} direction="ltr">
      {/* Top bars box */}
      <rect x={4} y={4} width={66} height={36} fill="none" stroke="currentColor" strokeWidth="1.2" />
      {renderBars(topKind, FORCE_RED)}
      <text x={24} y={25} textAnchor="middle" className="fill-current text-[8.5px] font-bold">بالا</text>
      {/* Bottom bars box */}
      <rect x={84} y={4} width={66} height={36} fill="none" stroke="currentColor" strokeWidth="1.2" />
      <g transform="translate(80,0)">{renderBars(botKind, FORCE_BLUE)}</g>
      <text x={104} y={25} textAnchor="middle" className="fill-current text-[8.5px] font-bold">پایین</text>
    </svg>
  );
};

/** Q121 (p.29): RC column Pn-Mn interaction diagram with points A, B and balance (150, 600). */
const DesignQ121PM: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 190" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'نمودار اندرکنش Pn-Mn ستون بتنی با نقاط A و B' : 'RC column Pn-Mn interaction diagram'} direction="ltr">
    <CommonDefs p="d01_121" />
    <line x1={52} y1={164} x2={275} y2={164} stroke="currentColor" strokeWidth="1.7" markerEnd="url(#d01_121-arr-k)" />
    <line x1={52} y1={164} x2={52} y2={16} stroke="currentColor" strokeWidth="1.7" markerEnd="url(#d01_121-arr-k)" />
    <text x={52} y={10} textAnchor="middle" className="fill-current text-[10.5px] font-bold">Pn (kN)</text>
    <text x={288} y={168} className="fill-current text-[10.5px] font-bold">Mn (kN·m)</text>
    <text x={40} y={172} className="fill-current text-[10.5px] font-bold">O</text>
    {/* Interaction curve */}
    <path d="M52,32 L152,66 Q220,104 202,118 Q182,146 138,164" fill="none" stroke={FORCE_BLUE} strokeWidth="2.1" />
    {/* Rays from O to A and B */}
    <line x1={52} y1={164} x2={170} y2={76} stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.2" strokeDasharray="4,3" />
    <line x1={52} y1={164} x2={176} y2={146} stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.2" strokeDasharray="4,3" />
    <circle cx={170} cy={76} r={3.6} fill={FORCE_RED} />
    <text x={176} y={66} fill={FORCE_RED} className="text-[11.5px] font-extrabold">A</text>
    <circle cx={206} cy={112} r={3.6} fill={ACCENT_AMBER} />
    <text x={216} y={114} className="fill-current text-[10.5px] font-bold">(150, 600)</text>
    <circle cx={176} cy={146} r={3.6} fill={FORCE_RED} />
    <text x={182} y={156} fill={FORCE_RED} className="text-[11.5px] font-extrabold">B</text>
  </svg>
);

/** Q122 (p.29): Singly vs doubly reinforced RC beam sections. */
const DesignQ122RCComp: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 165" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقایسه مقطع بتنی یک‌طرفه و دوطرفه مسلح' : 'Singly vs doubly reinforced RC sections'} direction="ltr">
    <CommonDefs p="d01_122" />
    {[
      { x: 64, label: fa ? 'مقطع شماره ۱' : 'Section 1', comp: false },
      { x: 204, label: fa ? 'مقطع شماره ۲' : 'Section 2', comp: true },
    ].map(({ x, label, comp }) => (
      <g key={label}>
        <rect x={x} y={24} width={76} height={106} fill={STEEL_GRAY} fillOpacity="0.1" stroke="currentColor" strokeWidth="1.7" />
        <rect x={x + 20} y={114} width={36} height={6} fill="currentColor" />
        <text x={x + 38} y={108} textAnchor="middle" className="fill-current text-[10px] font-bold italic">As</text>
        {comp && (
          <>
            <rect x={x + 20} y={32} width={36} height={6} fill={FORCE_RED} />
            <text x={x + 38} y={50} textAnchor="middle" fill={FORCE_RED} className="text-[10px] font-bold italic">A&apos;s</text>
          </>
        )}
        <DimLine p="d01_122" x1={x - 16} y1={24} x2={x - 16} y2={130} label="h" lx={x - 28} ly={77} />
        <text x={x - 6} y={77} textAnchor="end" className="fill-current text-[9.5px] font-bold">d</text>
        <DimLine p="d01_122" x1={x} y1={140} x2={x + 76} y2={140} label="b" ly={150} />
        <text x={x + 38} y={162} textAnchor="middle" className="fill-current text-[10.5px] font-extrabold">{label}</text>
      </g>
    ))}
  </svg>
);

/** Q123 (p.29): L-shaped concrete edge beam section for torsional cracking & threshold. */
const DesignQ123LSec: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 280 185" className="mx-auto h-auto w-full max-w-[280px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع L شکل تیر کناری بتنی' : 'L-shaped concrete edge beam cross-section'} direction="ltr">
    <CommonDefs p="d01_123" />
    {/* L shape: total width 2a (110px), flange 1.5a (52px), web drop 2a (70px), web width 1.5a (52px) */}
    <path d="M90,34 L200,34 L200,156 L148,156 L148,86 L90,86 Z" fill="url(#d01_123-hatch)" stroke="currentColor" strokeWidth="1.9" />
    <DimLine p="d01_123" x1={90} y1={20} x2={200} y2={20} label="2a" ly={10} />
    <DimLine p="d01_123" x1={70} y1={34} x2={70} y2={86} label="1.5a" lx={46} ly={60} />
    <DimLine p="d01_123" x1={70} y1={86} x2={70} y2={156} label="2a" lx={46} ly={121} />
    <DimLine p="d01_123" x1={148} y1={170} x2={200} y2={170} label="1.5a" ly={180} />
  </svg>
);

/** Q124 (p.30): Exterior beam-column joint with 3Φ28 top hooked bars and column section. */
const DesignQ124Joint: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 190" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'اتصال تیر به ستون کناری با آرماتور ۳Φ۲۸' : 'Exterior beam-column joint with 3Φ28 hooked bars'} direction="ltr">
    <CommonDefs p="d01_124" />
    {/* Column elevation */}
    <rect x={44} y={28} width={68} height={150} fill={STEEL_GRAY} fillOpacity="0.1" stroke="currentColor" strokeWidth="1.7" />
    <DimLine p="d01_124" x1={44} y1={18} x2={112} y2={18} label="B = ?" ly={8} />
    {/* Beam */}
    <rect x={112} y={76} width={118} height={58} fill={STEEL_GRAY} fillOpacity="0.08" stroke="currentColor" strokeWidth="1.6" />
    {/* Top bar 3Φ28 with 90° hook */}
    <path d="M230,86 L62,86 L62,126" fill="none" stroke={FORCE_RED} strokeWidth="2.4" />
    <text x={242} y={84} fill={FORCE_RED} className="text-[10.8px] font-extrabold">3Φ28</text>
    {/* Bottom bar 2Φ16 */}
    <path d="M230,124 L62,124" fill="none" stroke={FORCE_BLUE} strokeWidth="2" />
    <text x={242} y={136} fill={FORCE_BLUE} className="text-[10.8px] font-extrabold">2Φ16</text>
    {/* Stirrups */}
    {[130, 152, 174, 196].map((sx) => (
      <line key={sx} x1={sx} y1={86} x2={sx} y2={124} stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.1" strokeDasharray="3,2" />
    ))}
    {/* Column cross section right */}
    <rect x={274} y={40} width={54} height={94} fill="none" stroke="currentColor" strokeWidth="1.7" />
    <rect x={280} y={46} width={42} height={82} fill="none" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" />
    {[284, 301, 318].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={50} r={2.6} fill="currentColor" />
        <circle cx={cx} cy={124} r={2.6} fill="currentColor" />
      </g>
    ))}
    <DimLine p="d01_124" x1={338} y1={40} x2={338} y2={134} label="450" lx={350} ly={87} />
    <DimLine p="d01_124" x1={274} y1={146} x2={328} y2={146} label="400 mm" ly={158} />
  </svg>
);

/** Q125 (p.30): 3D cranked cantilever beam D-C-B-A in x-y plane under load W on AB. */
const DesignQ125Torsion: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 165" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیر شکسته سه‌بعدی DCBA تحت بار گسترده W روی AB' : '3D cranked cantilever beam DCBA under uniform load W on AB'} direction="ltr">
    <CommonDefs p="d01_125" />
    {/* Axes */}
    <line x1={48} y1={108} x2={48} y2={48} stroke="currentColor" strokeWidth="1.2" markerEnd="url(#d01_125-arr-k)" />
    <line x1={48} y1={108} x2={98} y2={108} stroke="currentColor" strokeWidth="1.2" markerEnd="url(#d01_125-arr-k)" />
    <line x1={48} y1={108} x2={88} y2={68} stroke="currentColor" strokeWidth="1.2" markerEnd="url(#d01_125-arr-k)" />
    <text x={38} y={50} className="fill-current text-[10.5px] font-bold italic">z</text>
    <text x={98} y={120} className="fill-current text-[10.5px] font-bold italic">x</text>
    <text x={92} y={66} className="fill-current text-[10.5px] font-bold italic">y</text>
    {/* Fixed wall at D */}
    <line x1={62} y1={116} x2={62} y2={148} stroke="currentColor" strokeWidth="2.2" />
    <rect x={54} y={116} width={8} height={32} fill="url(#d01_125-gnd)" />
    {/* Beam D-C-B-A */}
    <polyline points="62,134 152,134 202,68 292,68" fill="none" stroke="currentColor" strokeWidth="3.2" />
    {/* Uniform load W on BA */}
    <line x1={202} y1={34} x2={292} y2={34} stroke={FORCE_BLUE} strokeWidth="1.6" />
    {[202, 224, 247, 270, 292].map((lx) => (
      <line key={lx} x1={lx} y1={34} x2={lx} y2={64} stroke={FORCE_BLUE} strokeWidth="1.5" markerEnd="url(#d01_125-arr-b)" />
    ))}
    <text x={247} y={24} textAnchor="middle" fill={FORCE_BLUE} className="text-[11.5px] font-extrabold italic">W</text>
    {/* Labels */}
    <text x={66} y={150} className="fill-current text-[11px] font-extrabold">D</text>
    <text x={158} y={148} className="fill-current text-[11px] font-extrabold">C</text>
    <text x={190} y={66} className="fill-current text-[11px] font-extrabold">B</text>
    <text x={302} y={70} className="fill-current text-[11px] font-extrabold">A</text>
    <text x={107} y={150} textAnchor="middle" className="fill-current text-[10.8px] font-bold">2L</text>
    <text x={188} y={108} className="fill-current text-[10.8px] font-bold">1.5L</text>
    <text x={247} y={84} textAnchor="middle" className="fill-current text-[10.8px] font-bold">L</text>
  </svg>
);

/** Q127 (p.31): Reverse circular curve (R = 200 m, P = 45 m, chord AB = 90 m). */
const DesignQ127Rev: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 205" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'قوس مرکب معکوس با شعاع R و فاصله عرضی P = 45 m' : 'Reverse circular curve with radius R and offset P = 45 m'} direction="ltr">
    <CommonDefs p="d01_127" />
    {/* Centers O1 (top-left) and O2 (bottom-right) */}
    <line x1={62} y1={24} x2={62} y2={126} stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.2" />
    <line x1={222} y1={66} x2={222} y2={176} stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.2" />
    <line x1={62} y1={24} x2={222} y2={176} stroke="currentColor" strokeOpacity="0.6" strokeDasharray="4,3" />
    {/* Reverse curve A -> inflection -> B */}
    <path d="M62,126 A102,102 0 0,0 142,100" fill="none" stroke={FORCE_BLUE} strokeWidth="2.4" />
    <path d="M142,100 A102,102 0 0,1 222,66" fill="none" stroke={FORCE_RED} strokeWidth="2.4" />
    {/* Chord AB */}
    <line x1={62} y1={126} x2={222} y2={66} stroke="currentColor" strokeWidth="1.3" />
    {/* Horizontal tangents */}
    <line x1={52} y1={126} x2={232} y2={126} stroke="currentColor" strokeOpacity="0.4" strokeDasharray="3,2" />
    <line x1={52} y1={66} x2={232} y2={66} stroke="currentColor" strokeOpacity="0.4" strokeDasharray="3,2" />
    {/* Labels */}
    <text x={54} y={18} className="fill-current text-[10.8px] font-extrabold">O₁</text>
    <text x={222} y={190} textAnchor="middle" className="fill-current text-[10.8px] font-extrabold">O₂</text>
    <text x={50} y={138} className="fill-current text-[11px] font-extrabold">A</text>
    <text x={230} y={62} className="fill-current text-[11px] font-extrabold">B</text>
    <text x={210} y={138} className="fill-current text-[10.5px] font-bold">K</text>
    <text x={48} y={84} className="fill-current text-[10.5px] font-bold">R</text>
    <text x={208} y={102} className="fill-current text-[10.5px] font-bold">R</text>
    <text x={72} y={48} className="fill-current text-[10px] font-bold">Δ</text>
    <text x={204} y={154} className="fill-current text-[10px] font-bold">Δ</text>
    <DimLine p="d01_127" x1={262} y1={66} x2={262} y2={126} label="P = 45 m" lx={300} ly={96} />
  </svg>
);

/** Q129 (p.31): Bruckner mass-haul diagram with numbered haul arrows ①, ②, ③. */
const DesignQ129Bruckner: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 155" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'منحنی بروکنر و جهت حمل خاک ۱، ۲ و ۳' : 'Bruckner mass-haul diagram with arrows 1, 2, 3'} direction="ltr">
    <CommonDefs p="d01_129" />
    {/* Axes */}
    <line x1={62} y1={24} x2={62} y2={132} stroke="currentColor" strokeWidth="1.4" />
    <line x1={62} y1={78} x2={332} y2={78} stroke="currentColor" strokeWidth="1.4" />
    <text x={32} y={44} textAnchor="middle" className="fill-current text-[10.5px] font-bold">{fa ? 'خاکریزی' : 'Fill'}</text>
    <text x={32} y={118} textAnchor="middle" className="fill-current text-[10.5px] font-bold">{fa ? 'خاکبرداری' : 'Cut'}</text>
    {/* Triangular mass-haul curve */}
    <polyline points="62,78 106,30 150,78 194,126 238,78 282,30 326,78" fill="none" stroke="currentColor" strokeWidth="2.1" />
    {/* Haul arrow 1: right-to-left */}
    <line x1={126} y1={56} x2={86} y2={56} stroke={FORCE_RED} strokeWidth="1.8" markerEnd="url(#d01_129-arr-r)" />
    <circle cx={106} cy={69} r={8.5} fill="none" stroke="currentColor" strokeWidth="1.2" />
    <text x={106} y={69} textAnchor="middle" dominantBaseline="middle" className="fill-current text-[10px] font-extrabold">1</text>
    {/* Haul arrow 2: right-to-left */}
    <line x1={214} y1={100} x2={174} y2={100} stroke={FORCE_BLUE} strokeWidth="1.8" markerEnd="url(#d01_129-arr-b)" />
    <circle cx={194} cy={88} r={8.5} fill="none" stroke="currentColor" strokeWidth="1.2" />
    <text x={194} y={88} textAnchor="middle" dominantBaseline="middle" className="fill-current text-[10px] font-extrabold">2</text>
    {/* Haul arrow 3: right-to-left */}
    <line x1={302} y1={56} x2={262} y2={56} stroke={FORCE_RED} strokeWidth="1.8" markerEnd="url(#d01_129-arr-r)" />
    <circle cx={282} cy={69} r={8.5} fill="none" stroke="currentColor" strokeWidth="1.2" />
    <text x={282} y={69} textAnchor="middle" dominantBaseline="middle" className="fill-current text-[10px] font-extrabold">3</text>
  </svg>
);

/** Q131 (p.32): Pavement Serviceability Index (PSI) vs time showing overlay jump at A. */
const DesignQ131PSI: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 185" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'نمودار نشانه خدمت کیفیت روسازی (PSI) برحسب زمان' : 'Pavement Serviceability Index (PSI) vs time'} direction="ltr">
    <CommonDefs p="d01_131" />
    {/* Grid */}
    {[34, 58, 82, 106, 130].map((y) => (
      <line key={y} x1={62} y1={y} x2={312} y2={y} stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
    ))}
    {[112, 162, 212, 262, 312].map((x) => (
      <line key={x} x1={x} y1={24} x2={x} y2={154} stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
    ))}
    {/* Axes */}
    <line x1={62} y1={24} x2={62} y2={154} stroke="currentColor" strokeWidth="1.7" />
    <line x1={62} y1={154} x2={312} y2={154} stroke="currentColor" strokeWidth="1.7" />
    {/* Labels */}
    {['5', '4', '3', '2', '1', '0'].map((n, i) => (
      <text key={n} x={50} y={34 + i * 24} textAnchor="end" dominantBaseline="middle" className="fill-current text-[10px] font-bold">{n}</text>
    ))}
    {['0', '5', '10', '15', '20', '25'].map((n, i) => (
      <text key={n} x={62 + i * 50} y={168} textAnchor="middle" className="fill-current text-[10px] font-bold">{n}</text>
    ))}
    <text x={187} y={182} textAnchor="middle" className="fill-current text-[10.8px] font-bold">{fa ? 'زمان (سال)' : 'Time (years)'}</text>
    <text x={20} y={90} textAnchor="middle" transform="rotate(-90,20,90)" className="fill-current text-[10.5px] font-bold">PSI</text>
    {/* Initial curve */}
    <path d="M62,38 Q138,44 187,108" fill="none" stroke={FORCE_BLUE} strokeWidth="2.2" />
    {/* Overlay jump at A */}
    <line x1={187} y1={108} x2={187} y2={58} stroke={FORCE_RED} strokeWidth="2.2" />
    {/* Post-overlay curve */}
    <path d="M187,58 Q265,54 302,118" fill="none" stroke={FORCE_BLUE} strokeWidth="2.2" strokeDasharray="5,2" />
    {/* Point labels */}
    <text x={76} y={48} className="fill-current text-[10.5px] font-extrabold">Pi</text>
    <text x={187} y={49} textAnchor="middle" className="fill-current text-[10.5px] font-extrabold">Pio</text>
    <text x={176} y={120} className="fill-current text-[10.5px] font-extrabold">Pt</text>
    <text x={198} y={96} fill={FORCE_RED} className="text-[11px] font-extrabold">A</text>
    <text x={294} y={126} className="fill-current text-[10.5px] font-extrabold">Pto</text>
  </svg>
);

export const renderDesign1401Diagram = (diagramId: string | undefined, fa: boolean): React.ReactNode | null => {
  switch (diagramId) {
    case '1401_q106_bolts': return <DesignQ106Bolts fa={fa} />;
    case '1401_q107_cols': return <DesignQ107Cols fa={fa} />;
    case '1401_q108_base': return <DesignQ108Base fa={fa} />;
    case '1401_q109_pg': return <DesignQ109PG fa={fa} />;
    case '1401_q110_bolts9': return <DesignQ110Bolts9 fa={fa} />;
    case '1401_q111_pg2': return <DesignQ111PG2 fa={fa} />;
    case '1401_q112_truss': return <DesignQ112Truss fa={fa} />;
    case '1401_q113_frame': return <DesignQ113Frame fa={fa} />;
    case '1401_q114_pipe': return <DesignQ114Pipe fa={fa} />;
    case '1401_q115_batten': return <DesignQ115Batten fa={fa} />;
    case '1401_q116_shear': return <DesignQ116Shear fa={fa} />;
    case '1401_q117_punch': return <DesignQ117Punch fa={fa} />;
    case '1401_q118_rc1': return <DesignQ118RC1 fa={fa} />;
    case '1401_q119_rc2': return <DesignQ119RC2 fa={fa} />;
    case '1401_q121_pm': return <DesignQ121PM fa={fa} />;
    case '1401_q122_rccomp': return <DesignQ122RCComp fa={fa} />;
    case '1401_q123_lsec': return <DesignQ123LSec fa={fa} />;
    case '1401_q124_joint': return <DesignQ124Joint fa={fa} />;
    case '1401_q125_torsion': return <DesignQ125Torsion fa={fa} />;
    case '1401_q127_rev': return <DesignQ127Rev fa={fa} />;
    case '1401_q129_bruckner': return <DesignQ129Bruckner fa={fa} />;
    case '1401_q131_psi': return <DesignQ131PSI fa={fa} />;
    default: return null;
  }
};
