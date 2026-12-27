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
    <pattern id={`${p}-vhatch`} width="5" height="5" patternUnits="userSpaceOnUse">
      <line x1="2.5" y1="0" x2="2.5" y2="5" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.1" />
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
      <path d="M1,1 L7,4 L1,7 Z" fill="currentColor" fillOpacity="0.88" />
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
      className="fill-current text-[11px] font-bold"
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

const DoubleArrowH: React.FC<{ x1: number; y: number; x2: number; color?: string }> = ({ x1, y, x2, color = FORCE_BLUE }) => {
  const dir = x2 > x1 ? 1 : -1;
  return (
    <g stroke={color} fill={color} strokeWidth="1.8">
      <line x1={x1} y1={y} x2={x2} y2={y} />
      <polygon points={`${x2},${y} ${x2 - dir * 7},${y - 3.5} ${x2 - dir * 7},${y + 3.5}`} />
      <polygon points={`${x2 - dir * 6},${y} ${x2 - dir * 13},${y - 3.5} ${x2 - dir * 13},${y + 3.5}`} />
    </g>
  );
};

/** Q46 (p.10): Prismatic bar subjected to equal and opposite end torques. */
const SolidsQ46Torsion: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 110" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'میله تحت لنگر پیچشی برابر و مختلف‌الجهت' : 'Bar under equal and opposite torques'} direction="ltr">
    <CommonDefs p="s01_46" />
    <rect x={95} y={48} width={170} height={14} fill={STEEL_GRAY} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
    <DoubleArrowH x1={95} y={55} x2={28} color={FORCE_BLUE} />
    <DoubleArrowH x1={265} y={55} x2={332} color={FORCE_RED} />
    {/* Curved torque arrows */}
    <path d="M98,28 C110,28 112,82 98,82" fill="none" stroke={FORCE_BLUE} strokeWidth="1.7" markerEnd="url(#s01_46-arr-b)" />
    <path d="M262,82 C250,82 248,28 262,28" fill="none" stroke={FORCE_RED} strokeWidth="1.7" markerEnd="url(#s01_46-arr-r)" />
    <text x={55} y={40} textAnchor="middle" fill={FORCE_BLUE} className="text-[12px] font-extrabold italic">T</text>
    <text x={305} y={40} textAnchor="middle" fill={FORCE_RED} className="text-[12px] font-extrabold italic">T</text>
  </svg>
);

/** Q49 (p.11): Fixed-fixed homogeneous bar under uniform temperature rise ΔT. */
const SolidsQ49Bar: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 155" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'میله دو سر گیردار تحت افزایش دمای یکنواخت' : 'Fixed-fixed bar under uniform temperature rise'} direction="ltr">
    <CommonDefs p="s01_49" />
    <FixedWallV p="s01_49" x={50} y1={42} y2={106} side="left" />
    <FixedWallV p="s01_49" x={270} y1={42} y2={106} side="right" />
    <rect x={50} y={64} width={220} height={24} fill={STEEL_GRAY} fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
    {/* Point C at L/8 from left */}
    <circle cx={77.5} cy={76} r={3.5} fill={FORCE_BLUE} />
    <text x={77.5} y={99} textAnchor="middle" className="fill-current text-[12px] font-extrabold">C</text>
    {/* Point B at L/4 from right */}
    <circle cx={215} cy={76} r={3.5} fill={FORCE_RED} />
    <text x={215} y={99} textAnchor="middle" className="fill-current text-[12px] font-extrabold">B</text>
    {/* Top dimension L/8 */}
    <line x1={50} y1={34} x2={77.5} y2={34} stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.15" markerStart="url(#s01_49-arr-d)" markerEnd="url(#s01_49-arr-d)" />
    <line x1={77.5} y1={30} x2={77.5} y2={62} stroke="currentColor" strokeOpacity="0.4" strokeDasharray="3,2" />
    <text x={63.75} y={22} textAnchor="middle" className="fill-current text-[11px] font-bold">L/8</text>
    {/* Bottom dims 3L/4 and L/4 */}
    <line x1={215} y1={108} x2={215} y2={132} stroke="currentColor" strokeOpacity="0.4" strokeDasharray="3,2" />
    <DimLine p="s01_49" x1={50} y1={124} x2={215} y2={124} label="3L/4" ly={140} />
    <DimLine p="s01_49" x1={215} y1={124} x2={270} y2={124} label="L/4" ly={140} />
    <text x={312} y={76} textAnchor="middle" className="fill-current text-[12px] font-extrabold">α, E, A</text>
  </svg>
);

/** Q50 (p.11): Built-up wooden I-beam cross-section. */
const SolidsQ50IBeam: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 190" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقطع تیر چوبی I شکل ساخته‌شده با میخ' : 'Built-up wooden I-beam section'} direction="ltr">
    <CommonDefs p="s01_50" />
    {/* Top flange 12×2 */}
    <rect x={95} y={38} width={120} height={18} fill={ACCENT_AMBER} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.7" />
    {/* Web 2×12 */}
    <rect x={145} y={56} width={20} height={96} fill="url(#s01_50-hatch)" stroke="currentColor" strokeWidth="1.7" />
    {/* Bottom flange 12×2 */}
    <rect x={95} y={152} width={120} height={18} fill={ACCENT_AMBER} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.7" />
    {/* Dimensions */}
    <DimLine p="s01_50" x1={95} y1={22} x2={215} y2={22} label="12 cm" ly={12} />
    <line x1={95} y1={18} x2={95} y2={36} stroke="currentColor" strokeOpacity="0.4" />
    <line x1={215} y1={18} x2={215} y2={36} stroke="currentColor" strokeOpacity="0.4" />
    {/* Flange thickness 2 cm */}
    <line x1={218} y1={38} x2={245} y2={38} stroke="currentColor" strokeOpacity="0.4" />
    <line x1={218} y1={56} x2={245} y2={56} stroke="currentColor" strokeOpacity="0.4" />
    <DimLine p="s01_50" x1={238} y1={38} x2={238} y2={56} label="2 cm" lx={268} ly={47} />
    {/* Clear web 12 cm */}
    <line x1={218} y1={152} x2={245} y2={152} stroke="currentColor" strokeOpacity="0.4" />
    <DimLine p="s01_50" x1={238} y1={56} x2={238} y2={152} label="12 cm" lx={271} ly={104} />
    {/* Bottom flange thickness */}
    <line x1={218} y1={170} x2={245} y2={170} stroke="currentColor" strokeOpacity="0.4" />
    <DimLine p="s01_50" x1={238} y1={152} x2={238} y2={170} label="2 cm" lx={268} ly={161} />
    {/* Web width 2 cm */}
    <line x1={120} y1={104} x2={143} y2={104} stroke="currentColor" strokeWidth="1.1" markerEnd="url(#s01_50-arr-k)" />
    <line x1={190} y1={104} x2={167} y2={104} stroke="currentColor" strokeWidth="1.1" markerEnd="url(#s01_50-arr-k)" />
    <text x={94} y={104} textAnchor="end" dominantBaseline="middle" className="fill-current text-[11px] font-bold">2 cm</text>
  </svg>
);

/** Q51 (p.11): Propped cantilever with roller left O, fixed right wall with vertical guided load P. */
const SolidsQ51Beam: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 155" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیر با تکیه‌گاه غلطکی چپ و گیردار لغزشی راست' : 'Beam with roller left and vertically guided fixed right'} direction="ltr">
    <CommonDefs p="s01_51" />
    {/* Axes */}
    <line x1={70} y1={85} x2={70} y2={35} stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.1" markerEnd="url(#s01_51-arr-k)" />
    <line x1={70} y1={85} x2={322} y2={85} stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.1" markerEnd="url(#s01_51-arr-k)" />
    <text x={60} y={40} className="fill-current text-[11px] font-bold italic">y</text>
    <text x={330} y={88} className="fill-current text-[11px] font-bold italic">x</text>
    <text x={54} y={88} className="fill-current text-[11px] font-bold italic">O</text>
    {/* Beam */}
    <rect x={70} y={80} width={210} height={10} fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
    <RollerSupport p="s01_51" cx={70} cy={90} />
    {/* Vertically guided fixed right end */}
    <line x1={280} y1={58} x2={280} y2={112} stroke="currentColor" strokeWidth="2.2" />
    <circle cx={285} cy={70} r={3} fill="none" stroke="currentColor" strokeWidth="1.3" />
    <circle cx={285} cy={85} r={3} fill="none" stroke="currentColor" strokeWidth="1.3" />
    <circle cx={285} cy={100} r={3} fill="none" stroke="currentColor" strokeWidth="1.3" />
    <FixedWallV p="s01_51" x={290} y1={55} y2={115} side="right" />
    {/* Load P down */}
    <line x1={270} y1={24} x2={270} y2={76} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s01_51-arr-r)" />
    <text x={270} y={16} textAnchor="middle" fill={FORCE_RED} className="text-[12.5px] font-extrabold italic">P</text>
    <DimLine p="s01_51" x1={70} y1={134} x2={280} y2={134} label="ℓ" ly={146} />
  </svg>
);

/** Q52 (p.12): 3D isometric composite square column with left half 2E hatched. */
const SolidsQ52Comp: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 320 205" className="mx-auto h-auto w-full max-w-[320px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'ستون مرکب مربعی تحت بار محوری P' : 'Composite square column under axial load P'} direction="ltr">
    <CommonDefs p="s01_52" />
    {/* Base plate */}
    <polygon points="85,155 160,122 245,148 170,185" fill={STEEL_GRAY} fillOpacity="0.14" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
    {/* Column left half (2E hatched) */}
    <polygon points="120,70 156,54 156,144 120,160" fill="url(#s01_52-hatch)" stroke="currentColor" strokeWidth="1.6" />
    {/* Column right half (E) */}
    <polygon points="156,54 192,65 192,155 156,144" fill={STEEL_GRAY} fillOpacity="0.12" stroke="currentColor" strokeWidth="1.6" />
    {/* Top face left (2E hatched) */}
    <polygon points="120,70 156,54 186,63 150,79" fill="url(#s01_52-hatch)" stroke="currentColor" strokeWidth="1.4" />
    {/* Top face right (E) */}
    <polygon points="150,79 186,63 222,74 186,90" fill={STEEL_GRAY} fillOpacity="0.18" stroke="currentColor" strokeWidth="1.4" />
    {/* Front face split line */}
    <polygon points="120,70 150,79 150,169 120,160" fill="url(#s01_52-hatch)" stroke="currentColor" strokeWidth="1.5" />
    <polygon points="150,79 186,90 186,180 150,169" fill={STEEL_GRAY} fillOpacity="0.1" stroke="currentColor" strokeWidth="1.5" />
    {/* Right side face */}
    <polygon points="186,90 222,74 222,164 186,180" fill={STEEL_GRAY} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.5" />
    {/* Axes */}
    <line x1={171} y1={72} x2={171} y2={20} stroke="currentColor" strokeWidth="1.2" markerEnd="url(#s01_52-arr-k)" />
    <text x={178} y={24} className="fill-current text-[11px] font-bold italic">z</text>
    <line x1={150} y1={79} x2={98} y2={104} stroke="currentColor" strokeWidth="1.2" markerEnd="url(#s01_52-arr-k)" />
    <text x={90} y={110} className="fill-current text-[11px] font-bold italic">x</text>
    <line x1={186} y1={90} x2={240} y2={108} stroke="currentColor" strokeWidth="1.2" markerEnd="url(#s01_52-arr-k)" />
    <text x={247} y={112} className="fill-current text-[11px] font-bold italic">y</text>
    {/* Load P */}
    <line x1={171} y1={35} x2={171} y2={69} stroke={FORCE_RED} strokeWidth="2.4" markerEnd="url(#s01_52-arr-r)" />
    <text x={182} y={48} fill={FORCE_RED} className="text-[12.5px] font-extrabold italic">P</text>
    {/* Labels */}
    <text x={125} y={56} textAnchor="middle" className="fill-current text-[10.5px] font-bold">b</text>
    <text x={184} y={54} textAnchor="middle" className="fill-current text-[10.5px] font-bold">b/2</text>
    <text x={215} y={64} textAnchor="middle" className="fill-current text-[10.5px] font-bold">b/2</text>
    <text x={264} y={145} textAnchor="middle" fill={FORCE_BLUE} className="text-[10.5px] font-bold">2E | E</text>
  </svg>
);

/** Inline option SVGs for Q52 (p.12): neutral axis locus in composite square cross-section. */
export const getSolids1401OptionDiagram = (questionId: string, choice: ArshadChoice): React.ReactNode | null => {
  if (questionId !== 'q_1401_52') return null;
  const linePath: Record<ArshadChoice, string> = {
    1: 'M 40,20 L 28,44 L 22,74',
    2: 'M 58,20 L 38,28 L 18,52',
    3: 'M 44,20 L 18,54',
    4: 'M 64,26 L 34,30 L 18,62',
  };
  const label = `Option ${choice} neutral axis`;
  return (
    <svg viewBox="0 0 110 92" className="mt-1.5 h-20 w-auto text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={label} direction="ltr">
      <defs>
        <pattern id={`s01_52_o${choice}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
        </pattern>
      </defs>
      {/* Square split: left half hatched (2E), right half shaded (E) */}
      <rect x={18} y={18} width={27} height={54} fill={`url(#s01_52_o${choice})`} stroke="currentColor" strokeWidth="1.2" />
      <rect x={45} y={18} width={27} height={54} fill={STEEL_GRAY} fillOpacity="0.16" stroke="currentColor" strokeWidth="1.2" />
      {/* Axes centered */}
      <line x1={45} y1={18} x2={45} y2={82} stroke="currentColor" strokeOpacity="0.65" strokeWidth="1" />
      <line x1={18} y1={45} x2={92} y2={45} stroke="currentColor" strokeOpacity="0.65" strokeWidth="1" />
      <text x={97} y={48} className="fill-current text-[10px] font-bold italic">y</text>
      <text x={45} y={90} textAnchor="middle" className="fill-current text-[10px] font-bold italic">x</text>
      {/* Neutral axis line */}
      <path d={linePath[choice]} fill="none" stroke={FORCE_RED} strokeWidth="2.2" />
    </svg>
  );
};

/** Q53 (p.12): Thin-walled circular tube with end moments 4M, 3M and mid-span torque T. */
const SolidsQ53Tube: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 175" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'لوله جدار نازک تحت لنگرهای خمشی و پیچشی' : 'Thin-walled circular tube under bending and torsion'} direction="ltr">
    <CommonDefs p="s01_53" />
    <FixedWallV p="s01_53" x={286} y1={32} y2={138} side="right" />
    {/* Tube body */}
    <path d="M98,48 L286,48 L286,120 L98,120 Z" fill={STEEL_GRAY} fillOpacity="0.18" stroke="currentColor" strokeWidth="1.7" />
    {/* Left hollow face */}
    <ellipse cx={98} cy={84} rx={24} ry={36} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.8" />
    <ellipse cx={98} cy={84} rx={16} ry={25} fill="none" stroke="currentColor" strokeWidth="1.5" />
    {/* Double arrows 4M up & 3M right-down */}
    <line x1={98} y1={84} x2={98} y2={20} stroke={FORCE_BLUE} strokeWidth="1.8" markerEnd="url(#s01_53-arr-b)" />
    <polygon points="98,27 94,34 102,34" fill={FORCE_BLUE} />
    <text x={115} y={24} fill={FORCE_BLUE} className="text-[11.5px] font-extrabold italic">4M</text>
    <line x1={98} y1={84} x2={148} y2={106} stroke={FORCE_RED} strokeWidth="1.8" markerEnd="url(#s01_53-arr-r)" />
    <polygon points="141,103 133,103 136,96" fill={FORCE_RED} />
    <text x={156} y={110} fill={FORCE_RED} className="text-[11.5px] font-extrabold italic">3M</text>
    {/* Mid-span torque T pointing left */}
    <DoubleArrowH x1={212} y={84} x2={182} color={ACCENT_AMBER} />
    <text x={198} y={71} textAnchor="middle" fill={ACCENT_AMBER} className="text-[12px] font-extrabold italic">T</text>
    {/* Mid-span tick */}
    <line x1={192} y1={120} x2={192} y2={152} stroke="currentColor" strokeOpacity="0.4" strokeDasharray="3,2" />
    <line x1={98} y1={122} x2={98} y2={152} stroke="currentColor" strokeOpacity="0.4" strokeDasharray="3,2" />
    <DimLine p="s01_53" x1={98} y1={144} x2={192} y2={144} label="L/2" ly={160} />
    <DimLine p="s01_53" x1={192} y1={144} x2={286} y2={144} label="L/2" ly={160} />
    <text x={52} y={86} textAnchor="middle" className="fill-current text-[11px] font-bold">R, t</text>
  </svg>
);

/** Q54 (p.13): Three identical rectangular bars joined side-by-side. */
const SolidsQ54Bars: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 115" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'سه میله هم‌اندازه متصل به هم تحت افزایش دما' : 'Three bonded bars under temperature change'} direction="ltr">
    <CommonDefs p="s01_54" />
    <rect x={48} y={24} width={250} height={22} fill={STEEL_GRAY} fillOpacity="0.1" stroke="currentColor" strokeWidth="1.6" />
    <rect x={48} y={46} width={250} height={22} fill={FORCE_BLUE} fillOpacity="0.22" stroke="currentColor" strokeWidth="1.6" />
    <rect x={48} y={68} width={250} height={22} fill={STEEL_GRAY} fillOpacity="0.1" stroke="currentColor" strokeWidth="1.6" />
    <text x={324} y={35} textAnchor="middle" dominantBaseline="middle" className="fill-current text-[11px] font-bold">α₂, E₂</text>
    <text x={324} y={57} textAnchor="middle" dominantBaseline="middle" fill={FORCE_BLUE} className="text-[11px] font-extrabold">α₁, E₁</text>
    <text x={324} y={79} textAnchor="middle" dominantBaseline="middle" className="fill-current text-[11px] font-bold">α₂, E₂</text>
  </svg>
);

/** Q55 (p.13): Composite shaft (1) and hollow tube (2) connected by rigid plate with torque T. */
const SolidsQ55Torsion2: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 190" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'میله و لوله تحت لنگر پیچشی مشترک' : 'Shaft and tube under common torque T'} direction="ltr">
    <CommonDefs p="s01_55" />
    <FixedWallV p="s01_55" x={282} y1={24} y2={166} side="right" />
    {/* Rigid plate left */}
    <rect x={92} y={24} width={16} height={142} fill={STEEL_GRAY} fillOpacity="0.35" stroke="currentColor" strokeWidth="1.8" />
    {/* Outer tube (2) top & bottom walls */}
    <rect x={108} y={28} width={174} height={12} fill="url(#s01_55-hatch)" stroke="currentColor" strokeWidth="1.5" />
    <rect x={108} y={150} width={174} height={12} fill="url(#s01_55-hatch)" stroke="currentColor" strokeWidth="1.5" />
    {/* Inner solid shaft (1) */}
    <rect x={108} y={66} width={174} height={58} fill="url(#s01_55-vhatch)" stroke="currentColor" strokeWidth="1.6" />
    {/* Labels */}
    <circle cx={195} cy={18} r={8.5} fill="none" stroke="currentColor" strokeWidth="1.2" />
    <text x={195} y={18} textAnchor="middle" dominantBaseline="middle" className="fill-current text-[10px] font-bold">2</text>
    <circle cx={195} cy={54} r={8.5} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.2" />
    <text x={195} y={54} textAnchor="middle" dominantBaseline="middle" className="fill-current text-[10px] font-bold">1</text>
    {/* Torque T */}
    <DoubleArrowH x1={92} y={95} x2={34} color={FORCE_BLUE} />
    <text x={60} y={80} textAnchor="middle" fill={FORCE_BLUE} className="text-[12.5px] font-extrabold italic">T</text>
    {/* Right side radial dims */}
    <text x={320} y={34} textAnchor="middle" className="fill-current text-[10.5px] font-bold">5 cm</text>
    <text x={320} y={53} textAnchor="middle" className="fill-current text-[10.5px] font-bold">25 cm</text>
    <text x={320} y={95} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold italic">d</text>
    <text x={320} y={138} textAnchor="middle" className="fill-current text-[10.5px] font-bold">25 cm</text>
    <text x={320} y={156} textAnchor="middle" className="fill-current text-[10.5px] font-bold">5 cm</text>
    <line x1={296} y1={28} x2={296} y2={162} stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" />
  </svg>
);

/** Q56 (p.13): Irregular truss for stability and indeterminacy check. */
const SolidsQ56Truss: React.FC<DiagramProps> = ({ fa }) => {
  const j: Record<string, [number, number]> = {
    A: [65, 165],
    B: [65, 105],
    C: [125, 105],
    D: [125, 145],
    E: [185, 115],
    F: [235, 115],
    G: [285, 115],
    H: [285, 65],
    I: [235, 85],
  };
  const members: Array<[string, string]> = [
    ['A', 'B'], ['A', 'D'], ['B', 'C'], ['B', 'D'], ['C', 'D'],
    ['D', 'E'], ['E', 'F'], ['F', 'G'], ['G', 'H'], ['H', 'I'],
    ['I', 'F'], ['I', 'E'], ['C', 'E'], ['D', 'I'], ['I', 'G'],
  ];
  return (
    <svg viewBox="0 0 360 205" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'خرپا برای بررسی پایداری و درجه نامعینی' : 'Truss for stability and indeterminacy'} direction="ltr">
      <CommonDefs p="s01_56" />
      {members.map(([a, b], idx) => (
        <line key={idx} x1={j[a][0]} y1={j[a][1]} x2={j[b][0]} y2={j[b][1]} stroke="currentColor" strokeWidth="1.75" />
      ))}
      {Object.values(j).map(([x, y], idx) => (
        <circle key={idx} cx={x} cy={y} r={3.2} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.4" />
      ))}
      {/* Pin bottom-left at A */}
      <PinSupport p="s01_56" cx={65} cy={165} />
      {/* Ceiling roller at H */}
      <polygon points="285,65 277,55 293,55" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx={280} cy={51} r={2.2} fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx={290} cy={51} r={2.2} fill="none" stroke="currentColor" strokeWidth="1.2" />
      <line x1={270} y1={48} x2={300} y2={48} stroke="currentColor" strokeWidth="1.5" />
      <rect x={270} y={42} width={30} height={6} fill="url(#s01_56-gnd)" />
      {/* Load Q up at C */}
      <line x1={125} y1={101} x2={125} y2={62} stroke={FORCE_BLUE} strokeWidth="2.1" markerEnd="url(#s01_56-arr-b)" />
      <text x={140} y={76} fill={FORCE_BLUE} className="text-[12px] font-extrabold italic">Q</text>
      {/* Load P down at G */}
      <line x1={285} y1={119} x2={285} y2={162} stroke={FORCE_RED} strokeWidth="2.1" markerEnd="url(#s01_56-arr-r)" />
      <text x={270} y={154} fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
    </svg>
  );
};

/** Q57 (p.13): Two cantilevers with swapped rigid & EI halves. */
const SolidsQ57Cant: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 380 140" className="mx-auto h-auto w-full max-w-[380px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'مقایسه دو تیر طره‌ای با بخش صلب و EI' : 'Two cantilevers comparing rigid and EI segments'} direction="ltr">
    <CommonDefs p="s01_57" />
    {/* Beam 1 */}
    <text x={105} y={24} textAnchor="middle" className="fill-current text-[12px] font-extrabold">{fa ? 'تیر ۱' : 'Beam 1'}</text>
    <FixedWallV p="s01_57" x={35} y1={42} y2={88} side="left" />
    <rect x={35} y={60} width={66} height={10} fill={STEEL_GRAY} fillOpacity="0.45" stroke="currentColor" strokeWidth="1.6" />
    <line x1={101} y1={65} x2={167} y2={65} stroke="currentColor" strokeWidth="2.2" />
    <line x1={167} y1={32} x2={167} y2={62} stroke={FORCE_RED} strokeWidth="2.1" markerEnd="url(#s01_57-arr-r)" />
    <text x={178} y={44} fill={FORCE_RED} className="text-[11.5px] font-extrabold italic">P</text>
    <text x={68} y={50} textAnchor="middle" className="fill-current text-[10.5px] font-bold">{fa ? 'صلب' : 'Rigid'}</text>
    <text x={134} y={50} textAnchor="middle" className="fill-current text-[10.5px] font-bold italic">EI</text>
    <text x={101} y={82} textAnchor="middle" className="fill-current text-[10.5px] font-bold">B</text>
    <text x={167} y={82} textAnchor="middle" className="fill-current text-[10.5px] font-bold">A</text>
    <DimLine p="s01_57" x1={35} y1={110} x2={101} y2={110} label="L" ly={124} />
    <DimLine p="s01_57" x1={101} y1={110} x2={167} y2={110} label="L" ly={124} />
    {/* Beam 2 */}
    <text x={285} y={24} textAnchor="middle" className="fill-current text-[12px] font-extrabold">{fa ? 'تیر ۲' : 'Beam 2'}</text>
    <FixedWallV p="s01_57" x={215} y1={42} y2={88} side="left" />
    <line x1={215} y1={65} x2={281} y2={65} stroke="currentColor" strokeWidth="2.2" />
    <rect x={281} y={60} width={66} height={10} fill={STEEL_GRAY} fillOpacity="0.45" stroke="currentColor" strokeWidth="1.6" />
    <line x1={347} y1={32} x2={347} y2={62} stroke={FORCE_RED} strokeWidth="2.1" markerEnd="url(#s01_57-arr-r)" />
    <text x={358} y={44} fill={FORCE_RED} className="text-[11.5px] font-extrabold italic">P</text>
    <text x={248} y={50} textAnchor="middle" className="fill-current text-[10.5px] font-bold italic">EI</text>
    <text x={314} y={50} textAnchor="middle" className="fill-current text-[10.5px] font-bold">{fa ? 'صلب' : 'Rigid'}</text>
    <text x={281} y={82} textAnchor="middle" className="fill-current text-[10.5px] font-bold">B</text>
    <text x={347} y={82} textAnchor="middle" className="fill-current text-[10.5px] font-bold">A</text>
    <DimLine p="s01_57" x1={215} y1={110} x2={281} y2={110} label="L" ly={124} />
    <DimLine p="s01_57" x1={281} y1={110} x2={347} y2={110} label="L" ly={124} />
  </svg>
);

/** Q58 (p.14): Fixed-fixed beam with hinged rigid middle segment. */
const SolidsQ58Beam: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 135" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیر دو سر گیردار با قطعه صلب مفصلی میانی' : 'Fixed-fixed beam with hinged rigid middle segment'} direction="ltr">
    <CommonDefs p="s01_58" />
    <FixedWallV p="s01_58" x={44} y1={36} y2={88} side="left" />
    <FixedWallV p="s01_58" x={314} y1={36} y2={88} side="right" />
    {/* Segments: 2L (90), L (45), 2L (90), L (45) => total 270 */}
    <line x1={44} y1={62} x2={134} y2={62} stroke="currentColor" strokeWidth="2.4" />
    <rect x={134} y={56} width={135} height={12} fill="url(#s01_58-hatch)" stroke="currentColor" strokeWidth="1.6" />
    <line x1={269} y1={62} x2={314} y2={62} stroke="currentColor" strokeWidth="2.4" />
    {/* Hinges */}
    <circle cx={134} cy={62} r={3.6} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.6" />
    <circle cx={269} cy={62} r={3.6} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.6" />
    {/* Load P at 134+45=179 */}
    <line x1={179} y1={22} x2={179} y2={54} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s01_58-arr-r)" />
    <text x={191} y={32} fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
    {/* Labels */}
    <text x={89} y={84} textAnchor="middle" className="fill-current text-[11px] font-bold italic">EI</text>
    <text x={201} y={84} textAnchor="middle" className="fill-current text-[11px] font-bold">{fa ? 'صلب' : 'Rigid'}</text>
    <text x={291} y={84} textAnchor="middle" className="fill-current text-[11px] font-bold italic">EI</text>
    {/* Dimensions */}
    <DimLine p="s01_58" x1={44} y1={106} x2={134} y2={106} label="2L" ly={120} />
    <DimLine p="s01_58" x1={134} y1={106} x2={179} y2={106} label="L" ly={120} />
    <DimLine p="s01_58" x1={179} y1={106} x2={269} y2={106} label="2L" ly={120} />
    <DimLine p="s01_58" x1={269} y1={106} x2={314} y2={106} label="L" ly={120} />
  </svg>
);

/** Q59 (p.14): Multi-span bridge beam for influence line of bending moment at A. */
const SolidsQ59Bridge: React.FC<DiagramProps> = ({ fa }) => {
  const x0 = 40;
  const dx = 46; // 6 spans of 4m = 276px
  return (
    <svg viewBox="0 0 360 155" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'پل با شش دهانه ۴ متری برای خط تأثیر لنگر در A' : 'Six-span bridge beam for moment influence line at A'} direction="ltr">
      <CommonDefs p="s01_59" />
      {/* Abutments */}
      <rect x={x0 - 16} y={48} width={16} height={58} fill="url(#s01_59-hatch)" stroke="currentColor" strokeWidth="1.2" />
      <rect x={x0 + 6 * dx} y={48} width={16} height={58} fill="url(#s01_59-hatch)" stroke="currentColor" strokeWidth="1.2" />
      {/* Top deck (with hinge at x0+2*dx) */}
      <rect x={x0} y={48} width={2 * dx} height={8} fill={STEEL_GRAY} fillOpacity="0.24" stroke="currentColor" strokeWidth="1.4" />
      <rect x={x0 + 2 * dx} y={48} width={4 * dx} height={8} fill={STEEL_GRAY} fillOpacity="0.24" stroke="currentColor" strokeWidth="1.4" />
      <circle cx={x0 + 2 * dx} cy={52} r={3} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.3" />
      {/* Lower girder spanning from x0+dx to x0+5*dx */}
      <rect x={x0 + dx} y={66} width={4 * dx} height={11} fill={FORCE_BLUE} fillOpacity="0.2" stroke="currentColor" strokeWidth="1.5" />
      {/* Bearings at x0+dx, x0+3*dx, x0+5*dx */}
      {[x0 + dx, x0 + 3 * dx, x0 + 5 * dx].map((bx, i) => (
        <polygon key={i} points={`${bx},56 ${bx - 4},66 ${bx + 4},66`} fill="none" stroke="currentColor" strokeWidth="1.3" />
      ))}
      {/* Main piers under lower girder at x0+dx and x0+3*dx */}
      <rect x={x0 + dx - 14} y={77} width={28} height={12} fill="url(#s01_59-gnd)" stroke="currentColor" strokeWidth="1.2" />
      <rect x={x0 + 3 * dx - 14} y={77} width={28} height={12} fill="url(#s01_59-gnd)" stroke="currentColor" strokeWidth="1.2" />
      {/* Point A at x0+2*dx on lower girder */}
      <circle cx={x0 + 2 * dx} cy={71.5} r={3.5} fill={FORCE_RED} />
      <text x={x0 + 2 * dx} y={92} textAnchor="middle" fill={FORCE_RED} className="text-[12px] font-extrabold italic">A</text>
      {/* Span dividers */}
      {Array.from({ length: 7 }).map((_, i) => (
        <line key={i} x1={x0 + i * dx} y1={108} x2={x0 + i * dx} y2={132} stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
      ))}
      <line x1={x0} y1={124} x2={x0 + 6 * dx} y2={124} stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.1" />
      {Array.from({ length: 6 }).map((_, i) => (
        <text key={i} x={x0 + (i + 0.5) * dx} y={139} textAnchor="middle" className="fill-current text-[10.5px] font-bold">4 m</text>
      ))}
    </svg>
  );
};

/** Q60 (p.14): Symmetric complex truss with members ① and ②. */
const SolidsQ60Truss2: React.FC<DiagramProps> = ({ fa }) => {
  const j: Record<string, [number, number]> = {
    BL: [80, 148], BR: [280, 148],
    ML: [80, 82], MR: [280, 82],
    TC: [180, 50],
    TL: [142, 50], TR: [218, 50],
    X1: [142, 102], X2: [180, 120], X3: [218, 102], X4: [180, 74],
  };
  const m: Array<[string, string]> = [
    ['BL', 'X1'], ['BL', 'X2'], ['BR', 'X2'], ['BR', 'X3'],
    ['BL', 'ML'], ['BR', 'MR'],
    ['ML', 'TL'], ['ML', 'X1'], ['MR', 'TR'], ['MR', 'X3'],
    ['TL', 'TR'], ['TL', 'X4'], ['TR', 'X4'],
    ['X1', 'X4'], ['X3', 'X4'], ['X1', 'X2'], ['X3', 'X2'],
  ];
  return (
    <svg viewBox="0 0 360 198" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'خرپا برای محاسبه نسبت نیروی عضو ۱ به ۲' : 'Truss for ratio of member 1 to member 2 force'} direction="ltr">
      <CommonDefs p="s01_60" />
      {m.map(([a, b], i) => (
        <line
          key={i}
          x1={j[a][0]}
          y1={j[a][1]}
          x2={j[b][0]}
          y2={j[b][1]}
          stroke={i === 5 || i === 10 ? FORCE_BLUE : 'currentColor'}
          strokeWidth={i === 5 || i === 10 ? '2.4' : '1.5'}
        />
      ))}
      {Object.entries(j).map(([k, [x, y]]) =>
        k === 'TC' ? null : (
          <circle key={k} cx={x} cy={y} r={3} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke="currentColor" strokeWidth="1.3" />
        ),
      )}
      <PinSupport p="s01_60" cx={80} cy={148} />
      <RollerSupport p="s01_60" cx={280} cy={148} />
      {/* Left vertical roller at ML */}
      <circle cx={72} cy={77} r={2.2} fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx={72} cy={87} r={2.2} fill="none" stroke="currentColor" strokeWidth="1.2" />
      <FixedWallV p="s01_60" x={68} y1={66} y2={98} side="left" />
      {/* Loads */}
      <line x1={142} y1={50} x2={100} y2={50} stroke={FORCE_RED} strokeWidth="2.1" markerEnd="url(#s01_60-arr-r)" />
      <text x={115} y={38} fill={FORCE_RED} className="text-[11.5px] font-extrabold italic">2P</text>
      <line x1={142} y1={68} x2={142} y2={96} stroke={FORCE_RED} strokeWidth="1.8" markerEnd="url(#s01_60-arr-r)" />
      <text x={132} y={84} fill={FORCE_RED} className="text-[10.5px] font-extrabold italic">P</text>
      <line x1={180} y1={124} x2={180} y2={150} stroke={FORCE_RED} strokeWidth="1.8" markerEnd="url(#s01_60-arr-r)" />
      <text x={169} y={142} fill={FORCE_RED} className="text-[10.5px] font-extrabold italic">P</text>
      {/* Circled member labels */}
      <circle cx={180} cy={34} r={8.5} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke={FORCE_BLUE} strokeWidth="1.4" />
      <text x={180} y={34} textAnchor="middle" dominantBaseline="middle" fill={FORCE_BLUE} className="text-[10px] font-extrabold">1</text>
      <circle cx={296} cy={115} r={8.5} fill="#FFFFFF" className="dark:fill-[#0B1F30]" stroke={FORCE_BLUE} strokeWidth="1.4" />
      <text x={296} y={115} textAnchor="middle" dominantBaseline="middle" fill={FORCE_BLUE} className="text-[10px] font-extrabold">2</text>
      {/* Dims */}
      <DimLine p="s01_60" x1={80} y1={178} x2={142} y2={178} label="L" ly={191} />
      <DimLine p="s01_60" x1={142} y1={178} x2={180} y2={178} label="L/2" ly={191} />
      <DimLine p="s01_60" x1={180} y1={178} x2={218} y2={178} label="L/2" ly={191} />
      <DimLine p="s01_60" x1={218} y1={178} x2={280} y2={178} label="L" ly={191} />
      <DimLine p="s01_60" x1={40} y1={50} x2={40} y2={82} label="L/2" lx={22} ly={66} />
      <DimLine p="s01_60" x1={40} y1={82} x2={40} y2={148} label="L" lx={22} ly={115} />
    </svg>
  );
};

/** Q61 (p.14): 3-bay truss A-B-C-D / H-G-F-E with loads P at G and F. */
const SolidsQ61Truss3: React.FC<DiagramProps> = ({ fa }) => {
  const x = [70, 138, 206, 274];
  const yt = 68;
  const yb = 136;
  const lines: Array<[number, number, number, number]> = [
    [x[0], yb, x[3], yb], [x[0], yt, x[3], yt],
    [x[0], yb, x[0], yt], [x[1], yb, x[1], yt], [x[2], yb, x[2], yt], [x[3], yb, x[3], yt],
    [x[0], yt, x[1], yb], [x[1], yt, x[2], yb], [x[2], yt, x[3], yb],
  ];
  return (
    <svg viewBox="0 0 360 185" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'خرپای سه‌دهانه برای محاسبه نزدیک‌شدن گره‌های B و F' : 'Three-bay truss for relative displacement of joints B and F'} direction="ltr">
      <CommonDefs p="s01_61" />
      {lines.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i >= 6 ? STEEL_GRAY : 'currentColor'} strokeWidth="3.2" />
      ))}
      <PinSupport p="s01_61" cx={x[0]} cy={yb} />
      <RollerSupport p="s01_61" cx={x[3]} cy={yb} />
      {/* Loads P at G and F */}
      <line x1={x[1]} y1={24} x2={x[1]} y2={62} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s01_61-arr-r)" />
      <line x1={x[2]} y1={24} x2={x[2]} y2={62} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s01_61-arr-r)" />
      <text x={x[1]} y={16} textAnchor="middle" fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
      <text x={x[2]} y={16} textAnchor="middle" fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
      {/* Labels */}
      {['A', 'B', 'C', 'D'].map((n, i) => (
        <text key={n} x={x[i] + (i === 0 ? -16 : i === 3 ? 16 : 0)} y={i === 0 || i === 3 ? yb - 4 : yb + 18} textAnchor="middle" className="fill-current text-[12px] font-extrabold italic">{n}</text>
      ))}
      {['H', 'G', 'F', 'E'].map((n, i) => (
        <text key={n} x={x[i] + (i === 0 ? -16 : i === 3 ? 16 : 12)} y={yt - 9} textAnchor="middle" className="fill-current text-[12px] font-extrabold italic">{n}</text>
      ))}
      {/* Dims */}
      <DimLine p="s01_61" x1={x[0]} y1={164} x2={x[1]} y2={164} label="ℓ" ly={176} />
      <DimLine p="s01_61" x1={x[1]} y1={164} x2={x[2]} y2={164} label="ℓ" ly={176} />
      <DimLine p="s01_61" x1={x[2]} y1={164} x2={x[3]} y2={164} label="ℓ" ly={176} />
      <DimLine p="s01_61" x1={308} y1={yt} x2={308} y2={yb} label="ℓ" lx={324} ly={(yt + yb) / 2} />
    </svg>
  );
};

/** Q62 (p.15): Rigid bar + rotational & translational springs + elastic cantilever EI. */
const SolidsQ62Spring: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 175" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیر مرکب با فنر پیچشی و انتقالی و لنگر M' : 'Beam with rotational and translational springs under moment M'} direction="ltr">
    <CommonDefs p="s01_62" />
    <PinSupport p="s01_62" cx={112} cy={52} />
    {/* Rotational spring coil */}
    <path d="M100,48 A14,14 0 1,1 124,48" fill="none" stroke={ACCENT_AMBER} strokeWidth="1.9" />
    <text x={54} y={56} textAnchor="middle" fill={ACCENT_AMBER} className="text-[11px] font-bold">kθ = EI/L</text>
    {/* Rigid bar L */}
    <line x1={112} y1={52} x2={198} y2={52} stroke="currentColor" strokeWidth="4.2" />
    <text x={155} y={32} textAnchor="middle" className="fill-current text-[11px] font-bold">{fa ? 'صلب' : 'Rigid'}</text>
    {/* Elastic bar L */}
    <line x1={198} y1={52} x2={284} y2={52} stroke="currentColor" strokeWidth="2.1" />
    <text x={241} y={70} textAnchor="middle" className="fill-current text-[11px] font-bold italic">EI</text>
    {/* Moment M clockwise at right end */}
    <path d="M276,32 A19,19 0 0,1 280,72" fill="none" stroke={FORCE_RED} strokeWidth="2" markerEnd="url(#s01_62-arr-r)" />
    <text x={312} y={54} textAnchor="middle" fill={FORCE_RED} className="text-[12.5px] font-extrabold italic">M</text>
    {/* Translational spring at 198 */}
    <path d="M198,52 L198,70 L191,75 L205,83 L191,91 L205,99 L191,107 L198,112 L198,124" fill="none" stroke={FORCE_BLUE} strokeWidth="1.8" />
    <line x1={184} y1={124} x2={212} y2={124} stroke="currentColor" strokeWidth="1.8" />
    <rect x={184} y={124} width={28} height={7} fill="url(#s01_62-gnd)" />
    <text x={236} y={96} textAnchor="middle" fill={FORCE_BLUE} className="text-[11px] font-bold">kt = 3EI/L³</text>
    {/* Dims */}
    <DimLine p="s01_62" x1={112} y1={148} x2={198} y2={148} label="L" ly={162} />
    <DimLine p="s01_62" x1={198} y1={148} x2={284} y2={148} label="L" ly={162} />
  </svg>
);

/** Q63 (p.15): Two-bay frame with pin bases A, E, roller D, loads P and Q. */
const SolidsQ63Frame: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 190" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'قاب دو دهانه تحت بارهای P و Q' : 'Two-bay frame under loads P and Q'} direction="ltr">
    <CommonDefs p="s01_63" />
    {/* Columns & beam */}
    <line x1={88} y1={62} x2={292} y2={62} stroke="currentColor" strokeWidth="3.2" />
    <line x1={88} y1={62} x2={88} y2={136} stroke="currentColor" strokeWidth="3.2" />
    <line x1={190} y1={62} x2={190} y2={136} stroke="currentColor" strokeWidth="3.2" />
    <PinSupport p="s01_63" cx={88} cy={136} />
    <PinSupport p="s01_63" cx={190} cy={136} />
    <RollerSupport p="s01_63" cx={292} cy={136} />
    {/* Extend D support? No, roller sits right at D on beam level! Fix D! */}
    <rect x={274} y={62} width={36} height={95} fill="#FFFFFF" className="dark:fill-[#0B1F30]" />
    <line x1={270} y1={62} x2={292} y2={62} stroke="currentColor" strokeWidth="3.2" />
    <RollerSupport p="s01_63" cx={292} cy={62} />
    {/* Loads P & Q */}
    <line x1={139} y1={24} x2={139} y2={58} stroke={FORCE_RED} strokeWidth="2.2" markerEnd="url(#s01_63-arr-r)" />
    <text x={152} y={32} fill={FORCE_RED} className="text-[12px] font-extrabold italic">P</text>
    <line x1={241} y1={24} x2={241} y2={58} stroke={FORCE_BLUE} strokeWidth="2.2" markerEnd="url(#s01_63-arr-b)" />
    <text x={254} y={32} fill={FORCE_BLUE} className="text-[12px] font-extrabold italic">Q</text>
    {/* Joint labels */}
    <text x={72} y={136} className="fill-current text-[11.5px] font-extrabold italic">A</text>
    <text x={72} y={56} className="fill-current text-[11.5px] font-extrabold italic">B</text>
    <text x={190} y={50} textAnchor="middle" className="fill-current text-[11.5px] font-extrabold italic">C</text>
    <text x={305} y={56} className="fill-current text-[11.5px] font-extrabold italic">D</text>
    <text x={208} y={136} className="fill-current text-[11.5px] font-extrabold italic">E</text>
    {/* Dims */}
    <DimLine p="s01_63" x1={44} y1={62} x2={44} y2={136} label="ℓ" lx={28} ly={99} />
    <DimLine p="s01_63" x1={88} y1={164} x2={139} y2={164} label="ℓ/2" ly={178} />
    <DimLine p="s01_63" x1={139} y1={164} x2={190} y2={164} label="ℓ/2" ly={178} />
    <DimLine p="s01_63" x1={190} y1={164} x2={241} y2={164} label="ℓ/2" ly={178} />
    <DimLine p="s01_63" x1={241} y1={164} x2={292} y2={164} label="ℓ/2" ly={178} />
  </svg>
);

/** Q64 (p.15): Beam AB under uniform load w resting on two springs above a fixed-fixed beam. */
const SolidsQ64Frame2: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 360 175" className="mx-auto h-auto w-full max-w-[360px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'تیر AB روی دو فنر بر فراز تیر دو سر گیردار' : 'Beam AB on two springs over fixed-fixed beam'} direction="ltr">
    <CommonDefs p="s01_64" />
    {/* Uniform load w */}
    <line x1={105} y1={24} x2={255} y2={24} stroke={FORCE_BLUE} strokeWidth="1.6" />
    {Array.from({ length: 11 }).map((_, i) => (
      <line key={i} x1={105 + i * 15} y1={24} x2={105 + i * 15} y2={48} stroke={FORCE_BLUE} strokeWidth="1.4" markerEnd="url(#s01_64-arr-b)" />
    ))}
    <text x={180} y={14} textAnchor="middle" fill={FORCE_BLUE} className="text-[12px] font-extrabold italic">w</text>
    {/* Top beam AB */}
    <line x1={105} y1={52} x2={255} y2={52} stroke="currentColor" strokeWidth="2.8" />
    <text x={92} y={55} textAnchor="end" className="fill-current text-[11.5px] font-extrabold italic">A</text>
    <text x={268} y={55} textAnchor="start" className="fill-current text-[11.5px] font-extrabold italic">B</text>
    {/* Springs */}
    {[105, 255].map((sx, idx) => (
      <g key={idx}>
        <path d={`M${sx},52 L${sx},66 L${sx - 6},71 L${sx + 6},78 L${sx - 6},85 L${sx + 6},92 L${sx - 6},99 L${sx},104 L${sx},118`} fill="none" stroke={ACCENT_AMBER} strokeWidth="1.8" />
        <text x={sx + (idx === 0 ? -16 : 16)} y={86} textAnchor="middle" fill={ACCENT_AMBER} className="text-[11px] font-extrabold italic">k</text>
      </g>
    ))}
    {/* Bottom fixed-fixed beam */}
    <FixedWallV p="s01_64" x={45} y1={96} y2={140} side="left" />
    <FixedWallV p="s01_64" x={315} y1={96} y2={140} side="right" />
    <line x1={45} y1={118} x2={315} y2={118} stroke="currentColor" strokeWidth="2.6" />
    {/* Dims */}
    <DimLine p="s01_64" x1={45} y1={148} x2={105} y2={148} label="L/2" ly={162} />
    <DimLine p="s01_64" x1={105} y1={148} x2={255} y2={148} label="L" ly={162} />
    <DimLine p="s01_64" x1={255} y1={148} x2={315} y2={148} label="L/2" ly={162} />
  </svg>
);

/** Q65 (p.15): Two-hinged portal frame with rigid horizontal beam under thermal gradient. */
const SolidsQ65Portal: React.FC<DiagramProps> = ({ fa }) => (
  <svg viewBox="0 0 340 190" className="mx-auto h-auto w-full max-w-[340px] text-[#102B42] dark:text-[#E6EDF3]" role="img" aria-label={fa ? 'قاب پورتال دو مفصلی با تیر افقی صلب تحت گرادیان دما' : 'Two-hinged portal frame with rigid beam under thermal gradient'} direction="ltr">
    <CommonDefs p="s01_65" />
    <rect x={84} y={32} width={186} height={11} fill={STEEL_GRAY} fillOpacity="0.28" stroke="currentColor" strokeWidth="1.8" />
    <line x1={86} y1={43} x2={86} y2={140} stroke="currentColor" strokeWidth="2.6" />
    <line x1={268} y1={43} x2={268} y2={140} stroke="currentColor" strokeWidth="2.6" />
    <PinSupport p="s01_65" cx={86} cy={140} />
    <PinSupport p="s01_65" cx={268} cy={140} />
    <text x={68} y={136} textAnchor="end" className="fill-current text-[12px] font-extrabold italic">A</text>
    {/* Thermal labels */}
    <text x={177} y={76} textAnchor="middle" fill={FORCE_RED} className="text-[11px] font-bold">{fa ? 'داخل: +T' : 'Inside: +T'}</text>
    <text x={177} y={20} textAnchor="middle" fill={FORCE_BLUE} className="text-[11px] font-bold">{fa ? 'خارج: −T' : 'Outside: −T'}</text>
    <DimLine p="s01_65" x1={46} y1={37} x2={46} y2={140} label="L" lx={30} ly={88} />
    <DimLine p="s01_65" x1={86} y1={168} x2={268} y2={168} label="2L" ly={181} />
  </svg>
);

export const renderSolids1401Diagram = (diagramId: string | undefined, fa: boolean): React.ReactNode | null => {
  switch (diagramId) {
    case '1401_q46_torsion': return <SolidsQ46Torsion fa={fa} />;
    case '1401_q49_bar': return <SolidsQ49Bar fa={fa} />;
    case '1401_q50_ibeam': return <SolidsQ50IBeam fa={fa} />;
    case '1401_q51_beam': return <SolidsQ51Beam fa={fa} />;
    case '1401_q52_comp': return <SolidsQ52Comp fa={fa} />;
    case '1401_q53_tube': return <SolidsQ53Tube fa={fa} />;
    case '1401_q54_bars': return <SolidsQ54Bars fa={fa} />;
    case '1401_q55_torsion2': return <SolidsQ55Torsion2 fa={fa} />;
    case '1401_q56_truss': return <SolidsQ56Truss fa={fa} />;
    case '1401_q57_cant': return <SolidsQ57Cant fa={fa} />;
    case '1401_q58_beam': return <SolidsQ58Beam fa={fa} />;
    case '1401_q59_bridge': return <SolidsQ59Bridge fa={fa} />;
    case '1401_q60_truss2': return <SolidsQ60Truss2 fa={fa} />;
    case '1401_q61_truss3': return <SolidsQ61Truss3 fa={fa} />;
    case '1401_q62_spring': return <SolidsQ62Spring fa={fa} />;
    case '1401_q63_frame': return <SolidsQ63Frame fa={fa} />;
    case '1401_q64_frame2': return <SolidsQ64Frame2 fa={fa} />;
    case '1401_q65_portal': return <SolidsQ65Portal fa={fa} />;
    default: return null;
  }
};
