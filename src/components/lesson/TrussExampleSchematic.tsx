import React, { useId, useState } from 'react';

type TrussViewMode = 'geometry' | 'section' | 'forces';

interface NodeDef {
  id: string;
  x: number;
  y: number;
  labelDx?: number;
  labelDy?: number;
  anchor?: 'start' | 'middle' | 'end';
}

interface MemberDef {
  id: string;
  from: string;
  to: string;
  force: number;
  kind: 'T' | 'C' | 'Z';
  labelFa: string;
  labelEn: string;
  noteFa: string;
  noteEn: string;
  formulaLtr?: string;
  badgeDx?: number;
  badgeDy?: number;
}

interface LoadDef {
  node: string;
  magnitudeLabel: string;
  kind: 'down' | 'up';
  name: string;
  dx?: number;
}

interface TrussWorkedConfig {
  titleFa: string;
  titleEn: string;
  panelWidthM: number;
  heightM: number;
  slopeText: string;
  nodes: NodeDef[];
  members: MemberDef[];
  loads: LoadDef[];
  pinNode: string;
  rollerNode: string;
  cutMembers: string[];
  cutXWorld: number;
  momentCenters: string[];
  zeroForceHighlight?: string;
}

const TRUSS_CONFIGS: Record<'f1_trusses' | 'f2_truss_analysis', TrussWorkedConfig> = {
  f1_trusses: {
    titleFa: 'شکل شماتیک دقیق مثال: خرپای پل ذوزنقه‌ای ۶گره (شیب ۳:۴:۵)',
    titleEn: 'Exact Example Schematic: 6-Joint Trapezoidal Bridge Truss (3:4:5 Slope)',
    panelWidthM: 4,
    heightM: 3,
    slopeText: '3 : 4 : 5',
    nodes: [
      { id: 'A', x: 0, y: 0, labelDx: -14, labelDy: 6, anchor: 'end' },
      { id: 'B', x: 4, y: 0, labelDx: -12, labelDy: 17, anchor: 'end' },
      { id: 'C', x: 8, y: 0, labelDx: 12, labelDy: 17, anchor: 'start' },
      { id: 'D', x: 12, y: 0, labelDx: 14, labelDy: 6, anchor: 'start' },
      { id: 'E', x: 4, y: 3, labelDx: -10, labelDy: -10, anchor: 'end' },
      { id: 'F', x: 8, y: 3, labelDx: 10, labelDy: -10, anchor: 'start' },
    ],
    members: [
      {
        id: 'AE', from: 'A', to: 'E', force: -50, kind: 'C', badgeDx: -18, badgeDy: -8,
        labelFa: 'یال مایل انتهایی AE', labelEn: 'Inclined End Post AE',
        noteFa: 'گام ۲ · تعادل قائم گره A', noteEn: 'Step 2 · Vertical balance at Joint A',
        formulaLtr: '30 + 0.6 F_AE = 0',
      },
      {
        id: 'EF', from: 'E', to: 'F', force: -40, kind: 'C', badgeDx: 0, badgeDy: -11,
        labelFa: 'یال بالایی EF', labelEn: 'Top Chord EF',
        noteFa: 'گام ۳ · گره E یا لنگر حول B در مقطع ریتر', noteEn: 'Step 3 · Joint E or Ritter cut about B',
        formulaLtr: '∑M_B = 0 ⇒ F_EF = −40 kN',
      },
      {
        id: 'DF', from: 'D', to: 'F', force: -40, kind: 'C', badgeDx: 18, badgeDy: -8,
        labelFa: 'یال مایل انتهایی DF', labelEn: 'Inclined End Post DF',
        noteFa: 'گام ۴ · تعادل قائم گره D', noteEn: 'Step 4 · Vertical balance at Joint D',
        formulaLtr: '24 + 0.6 F_DF = 0',
      },
      {
        id: 'AB', from: 'A', to: 'B', force: 40, kind: 'T', badgeDx: 0, badgeDy: 14,
        labelFa: 'یال پایینی AB', labelEn: 'Bottom Chord AB',
        noteFa: 'گام ۲ · تعادل افقی گره A', noteEn: 'Step 2 · Horizontal balance at Joint A',
        formulaLtr: 'F_AB + 0.8(−50) = 0',
      },
      {
        id: 'BC', from: 'B', to: 'C', force: 32, kind: 'T', badgeDx: 0, badgeDy: 14,
        labelFa: 'یال پایینی BC', labelEn: 'Bottom Chord BC',
        noteFa: 'گام ۳ · گره B یا لنگر حول F در مقطع ریتر', noteEn: 'Step 3 · Joint B or Ritter cut about F',
        formulaLtr: '∑M_F = 0 ⇒ F_BC = +32 kN',
      },
      {
        id: 'CD', from: 'C', to: 'D', force: 32, kind: 'T', badgeDx: 0, badgeDy: 14,
        labelFa: 'یال پایینی CD', labelEn: 'Bottom Chord CD',
        noteFa: 'گام ۴ · گره D و کنترل در گره C', noteEn: 'Step 4 · Joint D, verified at Joint C',
        formulaLtr: 'F_CD = −0.8(−40) = +32 kN',
      },
      {
        id: 'BE', from: 'B', to: 'E', force: 30, kind: 'T', badgeDx: -18, badgeDy: 2,
        labelFa: 'عضو قائم BE', labelEn: 'Vertical Post BE',
        noteFa: 'گام ۳ · تعادل قائم گره E', noteEn: 'Step 3 · Vertical balance at Joint E',
        formulaLtr: 'F_BE = −0.6(−50) = +30 kN',
      },
      {
        id: 'CF', from: 'C', to: 'F', force: 18, kind: 'T', badgeDx: 18, badgeDy: 2,
        labelFa: 'عضو قائم CF', labelEn: 'Vertical Post CF',
        noteFa: 'گام ۴ · حمل مستقیم بار قائم در گره C', noteEn: 'Step 4 · Carries vertical load directly at C',
        formulaLtr: 'F_CF = P_C = +18 kN',
      },
      {
        id: 'BF', from: 'B', to: 'F', force: 10, kind: 'T', badgeDx: 2, badgeDy: -10,
        labelFa: 'قطر میانی BF', labelEn: 'Center Diagonal BF',
        noteFa: 'گام ۳ · تعادل قائم گره B یا مقطع ریتر', noteEn: 'Step 3 · Vertical balance at B or Ritter cut',
        formulaLtr: '30 − 36 + 0.6 F_BF = 0',
      },
    ],
    loads: [
      { node: 'B', magnitudeLabel: '36 kN', kind: 'down', name: 'P_B' },
      { node: 'C', magnitudeLabel: '18 kN', kind: 'down', name: 'P_C' },
      { node: 'A', magnitudeLabel: '30 kN', kind: 'up', name: 'R_Ay' },
      { node: 'D', magnitudeLabel: '24 kN', kind: 'up', name: 'R_Dy' },
    ],
    pinNode: 'A',
    rollerNode: 'D',
    cutMembers: ['EF', 'BF', 'BC'],
    cutXWorld: 6,
    momentCenters: ['B', 'F'],
  },

  f2_truss_analysis: {
    titleFa: 'شکل شماتیک دقیق مثال: خرپای پرات ۳دهانه (زاویه\u00A0۴۵°)',
    titleEn: 'Exact Example Schematic: 3-Bay Pratt Truss (45° Slopes)',
    panelWidthM: 3,
    heightM: 3,
    slopeText: '45°',
    nodes: [
      { id: 'A', x: 0, y: 0, labelDx: -14, labelDy: 6, anchor: 'end' },
      { id: 'B', x: 3, y: 0, labelDx: -12, labelDy: 17, anchor: 'end' },
      { id: 'C', x: 6, y: 0, labelDx: 0, labelDy: 19, anchor: 'middle' },
      { id: 'D', x: 9, y: 0, labelDx: 14, labelDy: 6, anchor: 'start' },
      { id: 'E', x: 3, y: 3, labelDx: -10, labelDy: -10, anchor: 'end' },
      { id: 'F', x: 6, y: 3, labelDx: 10, labelDy: -10, anchor: 'start' },
    ],
    members: [
      {
        id: 'AE', from: 'A', to: 'E', force: -37.71, kind: 'C', badgeDx: -20, badgeDy: -8,
        labelFa: 'یال مایل AE', labelEn: 'End Post AE',
        noteFa: 'گام ۲ · گره A با زاویه ۴۵°', noteEn: 'Step 2 · Joint A at 45°',
        formulaLtr: '26.67 + N_AE·sin45° = 0',
      },
      {
        id: 'EF', from: 'E', to: 'F', force: -26.67, kind: 'C', badgeDx: 0, badgeDy: -11,
        labelFa: 'یال بالایی EF', labelEn: 'Top Chord EF',
        noteFa: 'گام ۳ · لنگر حول B در مقطع ریتر', noteEn: 'Step 3 · Moment about B in Ritter cut',
        formulaLtr: '−26.67(3) − N_EF(3) = 0',
      },
      {
        id: 'DF', from: 'D', to: 'F', force: -18.86, kind: 'C', badgeDx: 20, badgeDy: -8,
        labelFa: 'یال مایل DF', labelEn: 'End Post DF',
        noteFa: 'گام ۴ · تعادل قائم گره D', noteEn: 'Step 4 · Joint D vertical equilibrium',
        formulaLtr: '13.33 + N_DF·sin45° = 0',
      },
      {
        id: 'AB', from: 'A', to: 'B', force: 26.67, kind: 'T', badgeDx: 0, badgeDy: 14,
        labelFa: 'یال پایینی AB', labelEn: 'Bottom Chord AB',
        noteFa: 'گام ۲ · تعادل افقی گره A', noteEn: 'Step 2 · Horizontal balance at A',
        formulaLtr: 'N_AB = +26.67 kN (T)',
      },
      {
        id: 'BC', from: 'B', to: 'C', force: 13.33, kind: 'T', badgeDx: 0, badgeDy: 14,
        labelFa: 'یال پایینی BC', labelEn: 'Bottom Chord BC',
        noteFa: 'گام ۴ · لنگر حول F در مقطع ریتر', noteEn: 'Step 4 · Moment about F in Ritter cut',
        formulaLtr: '[26.67(6) − 40(3)] / 3 = +13.33 kN',
      },
      {
        id: 'CD', from: 'C', to: 'D', force: 13.33, kind: 'T', badgeDx: 0, badgeDy: 14,
        labelFa: 'یال پایینی CD', labelEn: 'Bottom Chord CD',
        noteFa: 'هم‌اندازه با BC در گره بدون بار C', noteEn: 'Equals BC at unloaded Joint C',
        formulaLtr: 'N_CD = N_BC = +13.33 kN',
      },
      {
        id: 'BE', from: 'B', to: 'E', force: 26.67, kind: 'T', badgeDx: -20, badgeDy: 2,
        labelFa: 'عضو قائم BE', labelEn: 'Vertical Post BE',
        noteFa: 'تعادل قائم گره E', noteEn: 'Vertical balance at Joint E',
        formulaLtr: 'N_BE = +26.67 kN (T)',
      },
      {
        id: 'CF', from: 'C', to: 'F', force: 0, kind: 'Z', badgeDx: 18, badgeDy: 2,
        labelFa: 'عضو قائم CF (صفرنیرو)', labelEn: 'Vertical Post CF (Zero-Force)',
        noteFa: 'گام ۱ · قانون دوم اعضای صفرنیرو در گره بدون بار C', noteEn: 'Step 1 · Rule 2 zero-force bar at unloaded Joint C',
        formulaLtr: 'N_CF = 0 kN',
      },
      {
        id: 'BF', from: 'B', to: 'F', force: 18.86, kind: 'T', badgeDx: 2, badgeDy: -10,
        labelFa: 'قطر میانی BF', labelEn: 'Center Diagonal BF',
        noteFa: 'گام ۴ · برش قائم مقطع ریتر', noteEn: 'Step 4 · Vertical shear on Ritter cut',
        formulaLtr: '(40 − 26.67) / sin45° = +18.86 kN',
      },
    ],
    loads: [
      { node: 'B', magnitudeLabel: '40 kN', kind: 'down', name: 'P' },
      { node: 'A', magnitudeLabel: '26.67 kN', kind: 'up', name: 'R_Ay' },
      { node: 'D', magnitudeLabel: '13.33 kN', kind: 'up', name: 'R_Dy' },
    ],
    pinNode: 'A',
    rollerNode: 'D',
    cutMembers: ['EF', 'BF', 'BC'],
    cutXWorld: 4.85,
    momentCenters: ['B', 'F'],
    zeroForceHighlight: 'CF',
  },
};

function fmtForceBadge(m: MemberDef): string {
  if (m.kind === 'Z') return '0';
  const sign = m.force > 0 ? '+' : '';
  const val = Number.isInteger(m.force) ? String(m.force) : m.force.toFixed(1);
  return `${sign}${val}`;
}

export function TrussExampleSchematic({
  subtopicId,
  fa,
}: {
  subtopicId: string;
  fa: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const [mode, setMode] = useState<TrussViewMode>('geometry');
  const [selectedId, setSelectedId] = useState<string | null>('BF');

  if (subtopicId !== 'f1_trusses' && subtopicId !== 'f2_truss_analysis') return null;
  const cfg = TRUSS_CONFIGS[subtopicId];

  // World -> SVG mapping (exact proportional coordinates, dir="ltr")
  const totalW = cfg.panelWidthM * 3;
  const padX = 78;
  const padTop = 58;
  const padBottom = 92;
  const drawW = 384;
  const drawH = (drawW / totalW) * cfg.heightM;
  const svgW = drawW + padX * 2;
  const svgH = drawH + padTop + padBottom;

  const px = (wx: number) => padX + (wx / totalW) * drawW;
  const py = (wy: number) => padTop + drawH - (wy / cfg.heightM) * drawH;

  const nodeMap = new Map(cfg.nodes.map((n) => [n.id, n]));
  const selectedMember = cfg.members.find((m) => m.id === selectedId) ?? null;

  const tabs: { id: TrussViewMode; labelFa: string; labelEn: string }[] = [
    { id: 'geometry', labelFa: 'هندسه', labelEn: 'Geometry' },
    { id: 'section', labelFa: 'مقطع ریتر', labelEn: 'Ritter Cut' },
    { id: 'forces', labelFa: 'کشش/فشار', labelEn: 'T / C' },
  ];

  const memberStroke = (m: MemberDef) => {
    const isCut = mode === 'section' && cfg.cutMembers.includes(m.id);
    if (mode === 'forces') {
      if (m.kind === 'C') return '#e11d48';
      if (m.kind === 'T') return '#0284c7';
      return '#64748b';
    }
    if (isCut) return '#d97706';
    if (mode === 'geometry' && cfg.zeroForceHighlight === m.id) return '#64748b';
    return 'currentColor';
  };

  const memberDash = (m: MemberDef) => {
    if (m.kind === 'Z' && (mode === 'forces' || mode === 'geometry')) return '6 4';
    return undefined;
  };

  const cutX = px(cfg.cutXWorld);

  return (
    <figure
      data-truss-example-schematic={subtopicId}
      className="rounded-2xl border border-[#647783]/25 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] overflow-hidden"
    >
      {/* Header & Interactive View Toggle */}
      <div className="px-3.5 pt-3 pb-2.5 flex flex-col gap-2.5 border-b border-[#647783]/15 dark:border-[#243B4E]/80 bg-white/70 dark:bg-[#0E1E2E]/80">
        <figcaption className="text-xs sm:text-[13px] font-bold text-[#173B59] dark:text-[#E2ECF5]">
          {fa ? cfg.titleFa : cfg.titleEn}
        </figcaption>
        <div
          role="tablist"
          aria-label={fa ? 'حالت نمایش دیاگرام مثال خرپا' : 'Truss example diagram mode'}
          className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 p-1"
        >
          {tabs.map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(tab.id)}
                className={`min-h-[40px] px-1.5 sm:px-2 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold leading-tight transition-colors cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#173B59] text-[#173B59] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#173B59] dark:hover:text-white'
                }`}
              >
                {fa ? tab.labelFa : tab.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* Exact Coordinate Engineering SVG (LTR locked so geometry never mirrors in RTL) */}
      <div dir="ltr" className="w-full overflow-x-auto px-1.5 pt-2 pb-1">
        <svg
          role="img"
          aria-label={fa ? cfg.titleFa : cfg.titleEn}
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-auto block text-[#173B59] dark:text-[#CBD5E1]"
        >
          <defs>
            <marker
              id={`loadDown_${uid}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#e11d48" />
            </marker>
            <marker
              id={`reactUp_${uid}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#059669" />
            </marker>
            <pattern
              id={`ground_${uid}`}
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="8" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" />
            </pattern>
            <pattern id={`grid_${uid}`} width="22" height="22" patternUnits="userSpaceOnUse">
              <path d="M 22 0 L 0 0 0 22" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth="0.8" />
            </pattern>
          </defs>

          {/* Subtle drafting grid */}
          <rect x="0" y="0" width={svgW} height={svgH} fill={`url(#grid_${uid})`} />

          {/* Shaded Left Free Body in Ritter Section mode */}
          {mode === 'section' && (
            <rect
              x={padX - 24}
              y={padTop - 18}
              width={cutX - (padX - 24)}
              height={drawH + 34}
              rx={8}
              fill="#0284c7"
              fillOpacity={0.07}
              stroke="#0284c7"
              strokeOpacity={0.28}
              strokeWidth={1}
            />
          )}

          {/* Supports: Pin at A, Roller at D */}
          {(() => {
            const pA = nodeMap.get(cfg.pinNode)!;
            const pD = nodeMap.get(cfg.rollerNode)!;
            const ax = px(pA.x);
            const ay = py(pA.y);
            const dx = px(pD.x);
            const dy = py(pD.y);
            return (
              <g>
                {/* Pin A */}
                <polygon
                  points={`${ax},${ay} ${ax - 12},${ay + 18} ${ax + 12},${ay + 18}`}
                  fill="currentColor"
                  fillOpacity="0.14"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <rect x={ax - 18} y={ay + 18} width={36} height={7} fill={`url(#ground_${uid})`} />
                <line x1={ax - 18} y1={ay + 18} x2={ax + 18} y2={ay + 18} stroke="currentColor" strokeWidth="1.8" />

                {/* Roller D */}
                <polygon
                  points={`${dx},${dy} ${dx - 11},${dy + 13} ${dx + 11},${dy + 13}`}
                  fill="currentColor"
                  fillOpacity="0.14"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <circle cx={dx - 6} cy={dy + 16.5} r={3.2} fill="none" stroke="currentColor" strokeWidth="1.5" />
                <circle cx={dx + 6} cy={dy + 16.5} r={3.2} fill="none" stroke="currentColor" strokeWidth="1.5" />
                <rect x={dx - 18} y={dy + 20} width={36} height={7} fill={`url(#ground_${uid})`} />
                <line x1={dx - 18} y1={dy + 20} x2={dx + 18} y2={dy + 20} stroke="currentColor" strokeWidth="1.8" />
              </g>
            );
          })()}

          {/* Slope Triangle Annotation on AE */}
          {(() => {
            const pA = nodeMap.get('A')!;
            const pE = nodeMap.get('E')!;
            const sx = px(pA.x) + (px(pE.x) - px(pA.x)) * 0.28;
            const sy = py(pA.y) + (py(pE.y) - py(pA.y)) * 0.28;
            const rx = 34;
            const ry = rx * (cfg.heightM / cfg.panelWidthM);
            return (
              <g opacity={mode === 'forces' ? 0.35 : 0.9}>
                <polyline
                  points={`${sx},${sy} ${sx + rx},${sy} ${sx + rx},${sy - ry}`}
                  fill="none"
                  stroke="#0f766e"
                  strokeWidth="1.2"
                  strokeDasharray="2.5 2"
                />
                <text
                  x={sx + rx / 2}
                  y={sy + 11}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill="#0f766e"
                >
                  {cfg.slopeText === '45°' ? '45°' : '4'}
                </text>
                {cfg.slopeText !== '45°' && (
                  <text
                    x={sx + rx + 6}
                    y={sy - ry / 2 + 3}
                    textAnchor="start"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#0f766e"
                  >
                    3
                  </text>
                )}
              </g>
            );
          })()}

          {/* Members */}
          {cfg.members.map((m) => {
            const n1 = nodeMap.get(m.from)!;
            const n2 = nodeMap.get(m.to)!;
            const x1 = px(n1.x);
            const y1 = py(n1.y);
            const x2 = px(n2.x);
            const y2 = py(n2.y);
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2;
            const isSelected = selectedId === m.id;
            const isCut = mode === 'section' && cfg.cutMembers.includes(m.id);
            const showBadge = mode === 'forces' || isCut || (mode === 'geometry' && cfg.zeroForceHighlight === m.id);
            const stroke = memberStroke(m);
            const badgeColor =
              mode === 'forces'
                ? m.kind === 'C'
                  ? '#e11d48'
                  : m.kind === 'T'
                    ? '#0284c7'
                    : '#475569'
                : isCut
                  ? '#d97706'
                  : '#475569';

            return (
              <g
                key={m.id}
                onClick={() => setSelectedId(m.id)}
                className="cursor-pointer"
              >
                {/* Invisible wider hit target for mobile tap */}
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={18} />
                {isSelected && (
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#f59e0b"
                    strokeOpacity={0.35}
                    strokeWidth={11}
                    strokeLinecap="round"
                  />
                )}
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={stroke}
                  strokeWidth={isCut ? 4.4 : isSelected ? 4 : 3.2}
                  strokeLinecap="round"
                  strokeDasharray={memberDash(m)}
                />
                {showBadge && (
                  <g transform={`translate(${mx + (m.badgeDx ?? 0)}, ${my + (m.badgeDy ?? 0)})`}>
                    <rect
                      x={mode === 'forces' ? -19 : -17}
                      y={-8.5}
                      width={mode === 'forces' ? 38 : 34}
                      height={17}
                      rx={5}
                      fill={badgeColor}
                    />
                    <text
                      x={0}
                      y={3.5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      {mode === 'forces' ? fmtForceBadge(m) : m.kind === 'Z' && mode === 'geometry' ? 'N=0' : m.id}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Ritter Section Cut Line */}
          {mode === 'section' && (
            <g>
              <line
                x1={cutX}
                y1={padTop - 26}
                x2={cutX}
                y2={padTop + drawH + 26}
                stroke="#e11d48"
                strokeWidth="2.4"
                strokeDasharray="7 4"
              />
              <text
                x={cutX}
                y={padTop - 32}
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill="#e11d48"
              >
                a
              </text>
              <text
                x={cutX}
                y={padTop + drawH + 39}
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill="#e11d48"
              >
                a
              </text>
            </g>
          )}

          {/* Loads (Downward Red) & Reactions (Upward Green) */}
          {cfg.loads.map((ld) => {
            const n = nodeMap.get(ld.node)!;
            const lx = px(n.x) + (ld.dx ?? 0);
            const ly = py(n.y);
            if (ld.kind === 'down') {
              return (
                <g key={ld.name}>
                  <line
                    x1={lx}
                    y1={ly + 7}
                    x2={lx}
                    y2={ly + 42}
                    stroke="#e11d48"
                    strokeWidth="2.6"
                    markerEnd={`url(#loadDown_${uid})`}
                  />
                  <text
                    x={lx}
                    y={ly + 55}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="800"
                    fill="#e11d48"
                  >
                    {ld.magnitudeLabel}
                  </text>
                </g>
              );
            }
            // Reaction arrow upward from below support
            return (
              <g key={ld.name}>
                <line
                  x1={lx}
                  y1={ly + 56}
                  x2={lx}
                  y2={ly + 29}
                  stroke="#059669"
                  strokeWidth="2.4"
                  markerEnd={`url(#reactUp_${uid})`}
                />
                <text
                  x={lx}
                  y={ly + 68}
                  textAnchor="middle"
                  fontSize="9.8"
                  fontWeight="800"
                  fill="#059669"
                >
                  {ld.name}={ld.magnitudeLabel.replace(' kN', '')}
                </text>
              </g>
            );
          })}

          {/* Joint Pins & Labels */}
          {cfg.nodes.map((n) => {
            const cx = px(n.x);
            const cy = py(n.y);
            const isMomentCenter = mode === 'section' && cfg.momentCenters.includes(n.id);
            return (
              <g key={n.id}>
                {isMomentCenter && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={11.5}
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="2"
                    strokeDasharray="3 2"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={5.2}
                  fill="#ffffff"
                  stroke="currentColor"
                  strokeWidth="2.3"
                />
                <text
                  x={cx + (n.labelDx ?? 0)}
                  y={cy + (n.labelDy ?? 0)}
                  textAnchor={n.anchor ?? 'middle'}
                  fontSize="12.5"
                  fontWeight="800"
                  fill="currentColor"
                >
                  {n.id}
                </text>
              </g>
            );
          })}

          {/* Panel Width Dimensions (Bottom) */}
          {(() => {
            const dimY = padTop + drawH + 80;
            const segXs = [0, 1, 2, 3].map((i) => px(i * cfg.panelWidthM));
            return (
              <g opacity="0.82">
                <line x1={segXs[0]} y1={dimY} x2={segXs[3]} y2={dimY} stroke="currentColor" strokeWidth="1.1" />
                {segXs.map((sx, idx) => (
                  <g key={idx}>
                    <line x1={sx} y1={dimY - 4} x2={sx} y2={dimY + 4} stroke="currentColor" strokeWidth="1.2" />
                    {idx < 3 && (
                      <text
                        x={(segXs[idx] + segXs[idx + 1]) / 2}
                        y={dimY - 3.5}
                        textAnchor="middle"
                        fontSize="9.8"
                        fontWeight="700"
                        fill="currentColor"
                      >
                        {cfg.panelWidthM} m
                      </text>
                    )}
                  </g>
                ))}
              </g>
            );
          })()}

          {/* Height Dimension (Right) */}
          {(() => {
            const dx = px(totalW) + 46;
            const yTop = py(cfg.heightM);
            const yBot = py(0);
            return (
              <g opacity="0.82">
                <line x1={px(cfg.panelWidthM * 2) + 8} y1={yTop} x2={dx + 4} y2={yTop} stroke="currentColor" strokeOpacity="0.28" strokeDasharray="3 3" strokeWidth="1" />
                <line x1={px(totalW) + 12} y1={yBot} x2={dx + 4} y2={yBot} stroke="currentColor" strokeOpacity="0.28" strokeDasharray="3 3" strokeWidth="1" />
                <line x1={dx} y1={yTop} x2={dx} y2={yBot} stroke="currentColor" strokeWidth="1.1" />
                <line x1={dx - 4} y1={yTop} x2={dx + 4} y2={yTop} stroke="currentColor" strokeWidth="1.2" />
                <line x1={dx - 4} y1={yBot} x2={dx + 4} y2={yBot} stroke="currentColor" strokeWidth="1.2" />
                <text
                  x={dx + 6}
                  y={(yTop + yBot) / 2 + 3.5}
                  textAnchor="start"
                  fontSize="10"
                  fontWeight="700"
                  fill="currentColor"
                >
                  {cfg.heightM} m
                </text>
              </g>
            );
          })()}
        </svg>
      </div>

      {/* Legend & Interactive Selected-Member Readout */}
      <div className="px-3.5 py-2.5 border-t border-[#647783]/15 dark:border-[#243B4E]/80 bg-white/75 dark:bg-[#0E1E2E]/80 space-y-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
          {mode === 'forces' ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-1 rounded-full bg-[#0284c7]" />
                {fa ? 'کشش (+T)' : 'Tension (+T)'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-1 rounded-full bg-[#e11d48]" />
                {fa ? 'فشار (−C)' : 'Compression (−C)'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-500" />
                {fa ? 'صفرنیرو (0)' : 'Zero-Force (0)'}
              </span>
              <span className="text-slate-400 dark:text-slate-500">·</span>
              <span>{fa ? 'واحد اعداد: kN' : 'Units: kN'}</span>
            </>
          ) : mode === 'section' ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 border-t-2 border-dashed border-[#e11d48]" />
                {fa ? 'خط برش ریتر (۳ عضو مجهول: EF, BF, BC)' : 'Ritter cut (3 unknowns: EF, BF, BC)'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border-2 border-dashed border-[#0284c7]" />
                {fa ? 'مراکز لنگر (B و F)' : 'Moment centers (B, F)'}
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#e11d48]" />
                {fa ? 'بار خارجی (↓)' : 'Applied load (↓)'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#059669]" />
                {fa ? 'واکنش تکیه‌گاه (↑ kN)' : 'Support reaction (↑ kN)'}
              </span>
              <span>{fa ? 'روی هر عضو بزنید تا نیروی آن را ببینید' : 'Tap any bar to inspect its force'}</span>
            </>
          )}
        </div>

        {selectedMember && (
          <div className="rounded-lg border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/25 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="font-bold text-[#173B59] dark:text-amber-100">
              {fa ? selectedMember.labelFa : selectedMember.labelEn}
            </div>
            <div
              dir="ltr"
              className={`font-mono font-extrabold px-2 py-0.5 rounded-md text-[11px] ${
                selectedMember.kind === 'C'
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-200'
                  : selectedMember.kind === 'T'
                    ? 'bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-200'
                    : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {selectedMember.kind === 'Z'
                ? '0 kN (Zero-Force)'
                : `${fmtForceBadge(selectedMember)} kN (${selectedMember.kind})`}
            </div>
            <div className="w-full text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{fa ? selectedMember.noteFa : selectedMember.noteEn}</span>
              {selectedMember.formulaLtr && (
                <bdi
                  dir="ltr"
                  className="font-mono text-[11px] font-semibold text-[#173B59] dark:text-amber-100 bg-white/80 dark:bg-[#0B1722]/70 px-1.5 py-0.5 rounded border border-amber-200/70 dark:border-amber-800/60"
                >
                  {selectedMember.formulaLtr}
                </bdi>
              )}
            </div>
          </div>
        )}
      </div>
    </figure>
  );
}
