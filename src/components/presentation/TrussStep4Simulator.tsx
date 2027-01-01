import React, { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  TRUSS_MEMBER_TABLE_ORDER,
  computeTrussJointFbd,
  computeTrussJointsState,
  type TrussJointId,
  type TrussLoadCase,
  type TrussMemberState,
} from '../../lib/presentation/auto_presentation';

interface TrussStep4SimulatorProps {
  isFa: boolean;
  /** Called whenever the user manipulates any control so autoplay pauses until Play is pressed again. */
  onUserInteract: () => void;
}

const LOAD_CASES: ReadonlyArray<{
  id: TrussLoadCase;
  labelFa: string;
  labelEn: string;
}> = [
  { id: 'C', labelFa: 'گره C (وسط پایین)', labelEn: 'Joint C (Middle)' },
  { id: 'B', labelFa: 'گره B (بالا چپ)', labelEn: 'Joint B (Left-Top)' },
  { id: 'D', labelFa: 'گره D (بالا راست)', labelEn: 'Joint D (Right-Top)' },
  { id: 'BD', labelFa: 'متقارن B و D', labelEn: 'Symmetric B & D' },
];

const JOINTS_ORDER: readonly TrussJointId[] = ['A', 'B', 'C', 'D', 'E'];

// SVG coordinates for the 5-joint / 7-member Warren truss (span 8 m, height 3 m)
const SVG_NODES: Record<TrussJointId, { x: number; y: number }> = {
  A: { x: 76, y: 224 },
  C: { x: 320, y: 224 },
  E: { x: 564, y: 224 },
  B: { x: 198, y: 74 },
  D: { x: 442, y: 74 },
};

function formatSignedKN(val: number): string {
  const clean = Math.abs(val) < 0.05 ? 0 : val;
  if (clean === 0) return '0.0';
  return `${clean > 0 ? '+' : ''}${clean.toFixed(1)}`;
}

function memberStrokeColor(state: TrussMemberState): string {
  if (state === 'tension') return '#0284C7';
  if (state === 'compression') return '#DC2626';
  return '#94A3B8';
}

function memberStatusLabel(state: TrussMemberState, isFa: boolean): string {
  if (state === 'tension') return isFa ? 'کشش (T)' : 'Tension (T)';
  if (state === 'compression') return isFa ? 'فشار (C)' : 'Compression (C)';
  return isFa ? 'صفرنیرو (0)' : 'Zero-force (0)';
}

function memberLabelOffset(id: string): { dx: number; dy: number } {
  switch (id) {
    case 'AB':
      return { dx: -34, dy: -8 };
    case 'DE':
      return { dx: 34, dy: -8 };
    case 'BC':
      return { dx: 32, dy: -6 };
    case 'CD':
      return { dx: -32, dy: -6 };
    case 'BD':
      return { dx: 0, dy: -16 };
    case 'AC':
      return { dx: 0, dy: 20 };
    case 'CE':
      return { dx: 0, dy: 20 };
    default:
      return { dx: 0, dy: -10 };
  }
}

/**
 * Step 4 Interactive Warren Truss Simulator — faithful to Gemini Agent Canvas:
 * - User-controlled ONLY (zero narration drift/animation; same-frame sync)
 * - Control bar ABOVE diagram: 4 load-position buttons (C, B, D, BD) + ONE P slider (10..100 kN)
 * - Full-width 5-joint / 7-member Warren truss SVG with clickable joints A..E
 * - Joint FBD equilibrium panel (reactions, connected members, ΣFx=0, ΣFy=0, max residual)
 * - Member force table in exact order AB, AC, BC, BD, CD, CE, DE
 * - No m/r/j sliders and no max tension/compression summary cards
 */
export const TrussStep4Simulator: React.FC<TrussStep4SimulatorProps> = ({
  isFa,
  onUserInteract,
}) => {
  const [loadCase, setLoadCase] = useState<TrussLoadCase>('C');
  const [loadKN, setLoadKN] = useState<number>(60);
  const [selectedJoint, setSelectedJoint] = useState<TrussJointId>('C');

  // Synchronous same-frame computation from user state
  const sim = useMemo(() => computeTrussJointsState(loadKN, loadCase, 7, 3, 5), [loadKN, loadCase]);
  const jointFbd = useMemo(() => computeTrussJointFbd(sim, selectedJoint), [sim, selectedJoint]);

  const orderedMembers = useMemo(() => {
    const byId = new Map(sim.members.map((m) => [m.id, m]));
    return TRUSS_MEMBER_TABLE_ORDER.map((id) => byId.get(id)).filter(
      (m): m is NonNullable<typeof m> => Boolean(m)
    );
  }, [sim.members]);

  const handleLoadCaseChange = (nextCase: TrussLoadCase) => {
    onUserInteract();
    setLoadCase(nextCase);
  };

  const handleLoadSliderChange = (nextLoad: number) => {
    onUserInteract();
    setLoadKN(nextLoad);
  };

  const handleSelectJoint = (joint: TrussJointId) => {
    onUserInteract();
    setSelectedJoint(joint);
  };

  return (
    <div className="space-y-4 min-w-0" data-testid="truss-step4-simulator">
      {/* Control Bar ABOVE Diagram: Load-position buttons + ONE load slider P (kN) */}
      <div className="rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/85 dark:bg-[#0D161A] p-3 sm:p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <span className="text-xs font-bold text-[#173B59] dark:text-slate-200 text-start shrink-0">
            {isFa ? 'محل اعمال بار:' : 'Load position:'}
          </span>
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={isFa ? 'انتخاب محل بارگذاری روی گره‌ها' : 'Select load position'}
          >
            {LOAD_CASES.map((lc) => {
              const active = loadCase === lc.id;
              return (
                <button
                  key={lc.id}
                  type="button"
                  data-testid={`truss-loadcase-${lc.id}`}
                  aria-pressed={active}
                  onClick={() => handleLoadCaseChange(lc.id)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0066D6] text-white border-[#0066D6]'
                      : 'bg-white dark:bg-[#111D22] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {isFa ? lc.labelFa : lc.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        {/* Single Load Slider P (kN) */}
        <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label
              htmlFor="truss-load-p-slider"
              className="font-bold text-slate-800 dark:text-slate-100"
            >
              {isFa ? 'بزرگی بار متمرکز (P)' : 'Applied Load Magnitude (P)'}
            </label>
            <bdi
              dir="ltr"
              data-testid="truss-load-p-value"
              className="font-mono tabular-nums font-extrabold text-sm text-[#0066D6] dark:text-sky-400"
            >
              P = {loadKN} kN
            </bdi>
          </div>
          <input
            id="truss-load-p-slider"
            data-testid="truss-load-p-slider"
            type="range"
            min={10}
            max={100}
            step={5}
            value={loadKN}
            aria-label={isFa ? 'بزرگی بار P بر حسب کیلونیوتن' : 'Load P in kN'}
            onPointerDown={() => onUserInteract()}
            onChange={(e) => handleLoadSliderChange(Number(e.target.value))}
            className="w-full h-2.5 rounded-lg accent-[#0066D6] cursor-pointer touch-none"
          />
          <div
            dir="ltr"
            className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400"
          >
            <span>10 kN</span>
            <span>60 kN</span>
            <span>100 kN</span>
          </div>
        </div>
      </div>

      {/* Full-Width 5-Joint / 7-Member Warren Truss SVG Diagram */}
      <div className="rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#0B1418] p-2.5 sm:p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300">
          <span className="font-semibold text-[#173B59] dark:text-slate-200">
            {isFa
              ? 'روی هر گره (A تا E) بزنید تا نمودار جسم آزاد و چک تعادلش نمایش داده شود'
              : 'Click any joint (A–E) to inspect its Free-Body Diagram & equilibrium'}
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 text-[#0284C7] dark:text-sky-400">
              <span className="inline-block w-3.5 h-1 rounded-full bg-[#0284C7] dark:bg-sky-400" aria-hidden="true" />
              <span>{isFa ? 'کشش (+)' : 'Tension (+)'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#DC2626] dark:text-rose-400">
              <span className="inline-block w-3.5 h-1 rounded-full bg-[#DC2626] dark:bg-rose-400" aria-hidden="true" />
              <span>{isFa ? 'فشار (−)' : 'Compression (−)'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <span
                className="inline-block w-3.5 h-0 border-t-2 border-dashed border-slate-400"
                aria-hidden="true"
              />
              <span>{isFa ? 'صفرنیرو (0)' : 'Zero-force (0)'}</span>
            </span>
          </div>
        </div>

        <svg
          viewBox="0 0 640 314"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={
            isFa
              ? `خرپای وارن ۵ گره‌ای و ۷ عضوی با بار ${loadKN} کیلونیوتن روی ${loadCase}`
              : `5-joint 7-member Warren truss with load ${loadKN} kN at ${loadCase}`
          }
        >
          <defs>
            <marker id="truss-arrow-load" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#D97706" />
            </marker>
            <marker id="truss-arrow-react" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#059669" />
            </marker>
          </defs>

          {/* Subtle span & height engineering guides */}
          <line
            x1={76}
            y1={224}
            x2={564}
            y2={224}
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
            strokeWidth="1"
          />

          {/* Pin Support at A */}
          <g aria-label="Pin support A">
            <polygon
              points="76,232 61,254 91,254"
              className="fill-slate-200 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-400"
              strokeWidth="2"
            />
            <line x1={54} y1={255} x2={98} y2={255} stroke="currentColor" className="text-slate-500 dark:text-slate-400" strokeWidth="2.2" />
            {[58, 66, 74, 82, 90].map((hx) => (
              <line key={`pin-h-${hx}`} x1={hx} y1={255} x2={hx - 5} y2={262} stroke="currentColor" className="text-slate-400 dark:text-slate-600" strokeWidth="1.2" />
            ))}
          </g>

          {/* Roller Support at E */}
          <g aria-label="Roller support E">
            <polygon
              points="564,232 549,250 579,250"
              className="fill-slate-200 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-400"
              strokeWidth="2"
            />
            <circle cx={556} cy={255} r={4} className="fill-white dark:fill-slate-800 stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.8" />
            <circle cx={572} cy={255} r={4} className="fill-white dark:fill-slate-800 stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.8" />
            <line x1={542} y1={260} x2={586} y2={260} stroke="currentColor" className="text-slate-500 dark:text-slate-400" strokeWidth="2.2" />
          </g>

          {/* 7 Truss Members */}
          {orderedMembers.map((m) => {
            const p1 = SVG_NODES[m.from];
            const p2 = SVG_NODES[m.to];
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            const off = memberLabelOffset(m.id);
            const lx = mx + off.dx;
            const ly = my + off.dy;
            const connectedToActive = m.from === selectedJoint || m.to === selectedJoint;
            const stroke = memberStrokeColor(m.state);
            const formatted = formatSignedKN(m.forceKN);
            return (
              <g key={m.id} data-member-id={m.id}>
                {connectedToActive && (
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={stroke}
                    strokeOpacity={0.22}
                    strokeWidth={12}
                    strokeLinecap="round"
                  />
                )}
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={stroke}
                  strokeWidth={m.state === 'zero' ? 3.2 : 5.2}
                  strokeDasharray={m.state === 'zero' ? '8 6' : undefined}
                  strokeLinecap="round"
                />
                {/* Crisp pill-free halo backing for member force readout */}
                <rect
                  x={lx - 37}
                  y={ly - 11}
                  width={74}
                  height={20}
                  rx={4}
                  className="fill-white/95 dark:fill-[#0B1418]/95 stroke-slate-200/90 dark:stroke-slate-700/80"
                  strokeWidth="1"
                />
                <text
                  x={lx}
                  y={ly + 3}
                  textAnchor="middle"
                  direction="ltr"
                  className="text-[11px] font-mono font-bold"
                  fill={stroke}
                >
                  {m.id}: {formatted}
                </text>
              </g>
            );
          })}

          {/* External Nodal Load Arrow(s) */}
          {loadCase === 'C' && (
            <g>
              <line
                x1={320}
                y1={238}
                x2={320}
                y2={288}
                stroke="#D97706"
                strokeWidth="3.6"
                markerEnd="url(#truss-arrow-load)"
              />
              <text
                x={332}
                y={284}
                textAnchor="start"
                direction="ltr"
                className="fill-amber-700 dark:fill-amber-400 text-[12px] font-mono font-extrabold"
              >
                P = {sim.loadKN} kN
              </text>
            </g>
          )}
          {(loadCase === 'B' || loadCase === 'BD') && (
            <g>
              <line
                x1={198}
                y1={16}
                x2={198}
                y2={58}
                stroke="#D97706"
                strokeWidth="3.6"
                markerEnd="url(#truss-arrow-load)"
              />
              <text
                x={198}
                y={12}
                textAnchor="middle"
                direction="ltr"
                className="fill-amber-700 dark:fill-amber-400 text-[12px] font-mono font-extrabold"
              >
                {loadCase === 'BD' ? `P/2 = ${(sim.loadKN / 2).toFixed(0)} kN` : `P = ${sim.loadKN} kN`}
              </text>
            </g>
          )}
          {(loadCase === 'D' || loadCase === 'BD') && (
            <g>
              <line
                x1={442}
                y1={16}
                x2={442}
                y2={58}
                stroke="#D97706"
                strokeWidth="3.6"
                markerEnd="url(#truss-arrow-load)"
              />
              <text
                x={442}
                y={12}
                textAnchor="middle"
                direction="ltr"
                className="fill-amber-700 dark:fill-amber-400 text-[12px] font-mono font-extrabold"
              >
                {loadCase === 'BD' ? `P/2 = ${(sim.loadKN / 2).toFixed(0)} kN` : `P = ${sim.loadKN} kN`}
              </text>
            </g>
          )}

          {/* Support Reaction Arrows & Labels (Ay, Ey) */}
          <g>
            <line
              x1={76}
              y1={296}
              x2={76}
              y2={264}
              stroke="#059669"
              strokeWidth="3.4"
              markerEnd="url(#truss-arrow-react)"
            />
            <text
              x={76}
              y={309}
              textAnchor="middle"
              direction="ltr"
              data-testid="truss-reaction-ay"
              className="fill-emerald-700 dark:fill-emerald-400 text-[12px] font-mono font-extrabold"
            >
              Ay = {sim.reactionAyKN.toFixed(1)} kN
            </text>
          </g>
          <g>
            <line
              x1={564}
              y1={296}
              x2={564}
              y2={264}
              stroke="#059669"
              strokeWidth="3.4"
              markerEnd="url(#truss-arrow-react)"
            />
            <text
              x={564}
              y={309}
              textAnchor="middle"
              direction="ltr"
              data-testid="truss-reaction-ey"
              className="fill-emerald-700 dark:fill-emerald-400 text-[12px] font-mono font-extrabold"
            >
              Ey = {sim.reactionEyKN.toFixed(1)} kN
            </text>
          </g>

          {/* Clickable Joints A..E */}
          {JOINTS_ORDER.map((jid) => {
            const pt = SVG_NODES[jid];
            const active = selectedJoint === jid;
            return (
              <g
                key={jid}
                data-testid={`truss-joint-${jid}`}
                onClick={() => handleSelectJoint(jid)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectJoint(jid);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-pressed={active}
                aria-label={isFa ? `مشاهدهٔ نمودار جسم آزاد گره ${jid}` : `Inspect joint ${jid} FBD`}
                className="cursor-pointer focus:outline-none"
              >
                {/* Generous touch hit area */}
                <circle cx={pt.x} cy={pt.y} r={24} fill="transparent" />
                {active && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={18}
                    fill="#0066D6"
                    fillOpacity={0.18}
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={active ? 13 : 11}
                  fill={active ? '#0066D6' : '#FFFFFF'}
                  stroke="#173B59"
                  strokeWidth={active ? 2.8 : 2.2}
                />
                <text
                  x={pt.x}
                  y={pt.y + 4}
                  textAnchor="middle"
                  className={`text-[12px] font-mono font-extrabold ${
                    active ? 'fill-white' : 'fill-[#173B59]'
                  }`}
                >
                  {jid}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Below Diagram: Joint FBD Equilibrium Panel + Member Force Table (single column mobile, 2-col lg) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Joint FBD Equilibrium Panel */}
        <div
          data-testid="truss-joint-fbd-panel"
          className="lg:col-span-6 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3 min-w-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white text-start">
                {isFa ? `نمودار جسم آزاد گره ${selectedJoint}` : `Joint ${selectedJoint} FBD Equilibrium`}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 text-start">
                {jointFbd.supportType === 'pin'
                  ? isFa
                    ? 'تکیه‌گاه مفصلی (Ax, Ay)'
                    : 'Pin support (Ax, Ay)'
                  : jointFbd.supportType === 'roller'
                    ? isFa
                      ? 'تکیه‌گاه غلتکی (Ey)'
                      : 'Roller support (Ey)'
                    : isFa
                      ? 'گره مفصلی داخلی'
                      : 'Internal pin joint'}
              </p>
            </div>
            <div className="flex items-center gap-1" role="group" aria-label={isFa ? 'انتخاب گره' : 'Select joint'}>
              {JOINTS_ORDER.map((jid) => (
                <button
                  key={jid}
                  type="button"
                  data-testid={`truss-fbd-btn-${jid}`}
                  aria-pressed={selectedJoint === jid}
                  onClick={() => handleSelectJoint(jid)}
                  className={`min-h-[34px] min-w-[34px] px-2 rounded-lg border text-xs font-mono font-bold transition-colors cursor-pointer ${
                    selectedJoint === jid
                      ? 'bg-[#0066D6] text-white border-[#0066D6]'
                      : 'bg-slate-50 dark:bg-[#111D22] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  }`}
                >
                  {jid}
                </button>
              ))}
            </div>
          </div>

          {/* Isolated Joint FBD Mini Vector Diagram */}
          <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1418] p-2">
            <svg
              viewBox="0 0 260 132"
              className="w-full h-auto max-h-[132px] block select-none"
              role="img"
              aria-label={isFa ? `بردارهای نیروی وارد بر گره ${selectedJoint}` : `Force vectors on joint ${selectedJoint}`}
            >
              <defs>
                <marker id="fbd-t" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
                  <path d="M0,1 L6,3.5 L0,6 Z" fill="#0284C7" />
                </marker>
                <marker id="fbd-c" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
                  <path d="M0,1 L6,3.5 L0,6 Z" fill="#DC2626" />
                </marker>
                <marker id="fbd-r" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
                  <path d="M0,1 L6,3.5 L0,6 Z" fill="#059669" />
                </marker>
                <marker id="fbd-p" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
                  <path d="M0,1 L6,3.5 L0,6 Z" fill="#D97706" />
                </marker>
              </defs>
              {/* Faint axes */}
              <line x1={32} y1={66} x2={228} y2={66} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" strokeWidth="1" />
              <line x1={130} y1={14} x2={130} y2={118} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" strokeWidth="1" />

              {/* Connected member force vectors */}
              {jointFbd.connectedMembers.map((cm) => {
                const cx = 130;
                const cy = 66;
                const len = 46;
                const tipX = cx + cm.ux * len;
                const tipY = cy - cm.uy * len; // SVG y is downward
                const startX = cx + cm.ux * 14;
                const startY = cy - cm.uy * 14;
                const labelX = cx + cm.ux * (len + 18);
                const labelY = cy - cm.uy * (len + 12);

                if (cm.state === 'zero') {
                  return (
                    <g key={`fbd-vec-${cm.memberId}`}>
                      <line
                        x1={startX}
                        y1={startY}
                        x2={tipX}
                        y2={tipY}
                        stroke="#94A3B8"
                        strokeWidth="2"
                        strokeDasharray="4 3"
                      />
                      <text x={labelX} y={labelY + 3} textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono font-bold">
                        {cm.memberId}=0
                      </text>
                    </g>
                  );
                }

                const isTension = cm.state === 'tension';
                return (
                  <g key={`fbd-vec-${cm.memberId}`}>
                    <line
                      x1={isTension ? startX : tipX}
                      y1={isTension ? startY : tipY}
                      x2={isTension ? tipX : startX}
                      y2={isTension ? tipY : startY}
                      stroke={isTension ? '#0284C7' : '#DC2626'}
                      strokeWidth="2.6"
                      markerEnd={isTension ? 'url(#fbd-t)' : 'url(#fbd-c)'}
                    />
                    <text
                      x={labelX}
                      y={labelY + 3}
                      textAnchor="middle"
                      direction="ltr"
                      className={`text-[9.5px] font-mono font-bold ${
                        isTension ? 'fill-[#0284C7] dark:fill-sky-400' : 'fill-[#DC2626] dark:fill-rose-400'
                      }`}
                    >
                      {cm.memberId}
                    </text>
                  </g>
                );
              })}

              {/* Support reaction arrow if Ay or Ey > 0 */}
              {jointFbd.reactionAyKN > 0.05 && (
                <g>
                  <line x1={130} y1={116} x2={130} y2={80} stroke="#059669" strokeWidth="2.8" markerEnd="url(#fbd-r)" />
                  <text x={140} y={114} direction="ltr" className="fill-emerald-700 dark:fill-emerald-400 text-[9.5px] font-mono font-bold">
                    {selectedJoint === 'A' ? 'Ay' : 'Ey'}={jointFbd.reactionAyKN.toFixed(1)}
                  </text>
                </g>
              )}

              {/* External downward load arrow if present */}
              {jointFbd.externalLoadFyKN < -0.05 && (
                <g>
                  <line x1={130} y1={14} x2={130} y2={52} stroke="#D97706" strokeWidth="2.8" markerEnd="url(#fbd-p)" />
                  <text x={140} y={24} direction="ltr" className="fill-amber-700 dark:fill-amber-400 text-[9.5px] font-mono font-bold">
                    P={Math.abs(jointFbd.externalLoadFyKN).toFixed(1)}
                  </text>
                </g>
              )}

              {/* Central joint pin */}
              <circle cx={130} cy={66} r={10} fill="#0066D6" stroke="#173B59" strokeWidth="2" />
              <text x={130} y={70} textAnchor="middle" className="fill-white text-[11px] font-mono font-extrabold">
                {selectedJoint}
              </text>
            </svg>
          </div>

          {/* Reactions & External Forces at Joint */}
          <div className="space-y-1.5 text-xs">
            {(jointFbd.supportType !== 'free' || Math.abs(jointFbd.externalLoadFyKN) > 0.05) && (
              <div className="rounded-lg bg-slate-50 dark:bg-[#111D22] border border-slate-200/80 dark:border-slate-800 px-3 py-2 space-y-1">
                {jointFbd.supportType === 'pin' && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-300 font-semibold">
                      {isFa ? 'عکس‌العمل تکیه‌گاه A:' : 'Support reactions at A:'}
                    </span>
                    <bdi dir="ltr" className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                      Ay = +{jointFbd.reactionAyKN.toFixed(1)} kN, Ax = {jointFbd.reactionAxKN.toFixed(1)} kN
                    </bdi>
                  </div>
                )}
                {jointFbd.supportType === 'roller' && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-300 font-semibold">
                      {isFa ? 'عکس‌العمل تکیه‌گاه E:' : 'Support reaction at E:'}
                    </span>
                    <bdi dir="ltr" className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                      Ey = +{jointFbd.reactionAyKN.toFixed(1)} kN
                    </bdi>
                  </div>
                )}
                {Math.abs(jointFbd.externalLoadFyKN) > 0.05 && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-300 font-semibold">
                      {isFa ? 'بار خارجی وارد بر گره:' : 'External nodal load:'}
                    </span>
                    <bdi dir="ltr" className="font-mono tabular-nums font-bold text-amber-700 dark:text-amber-400">
                      Fy = {jointFbd.externalLoadFyKN.toFixed(1)} kN
                    </bdi>
                  </div>
                )}
              </div>
            )}

            {/* Connected member forces list */}
            <div className="divide-y divide-slate-200/80 dark:divide-slate-800 rounded-lg border border-slate-200/80 dark:border-slate-800 overflow-hidden">
              {jointFbd.connectedMembers.map((cm) => (
                <div
                  key={cm.memberId}
                  className="px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-[#111D22]"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-[#173B59] dark:text-white">
                      {cm.memberId}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        cm.state === 'tension'
                          ? 'text-[#0284C7] dark:text-sky-400'
                          : cm.state === 'compression'
                            ? 'text-[#DC2626] dark:text-rose-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {memberStatusLabel(cm.state, isFa)}
                    </span>
                  </div>
                  <div dir="ltr" className="flex items-center gap-2.5 font-mono tabular-nums text-[11px]">
                    <span
                      className={`font-bold ${
                        cm.state === 'tension'
                          ? 'text-[#0284C7] dark:text-sky-400'
                          : cm.state === 'compression'
                            ? 'text-[#DC2626] dark:text-rose-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {formatSignedKN(cm.forceKN)} kN
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      (Fx {formatSignedKN(cm.fxKN)}, Fy {formatSignedKN(cm.fyKN)})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ΣFx = 0, ΣFy = 0, Max Residual Verification Footer */}
          <div
            data-testid="truss-fbd-equilibrium"
            className="rounded-lg border border-emerald-200/90 dark:border-emerald-800/70 bg-emerald-50/75 dark:bg-emerald-950/30 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <span className="inline-flex items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isFa ? `تعادل گره ${selectedJoint}` : `Joint ${selectedJoint} check`}</span>
            </span>
            <div dir="ltr" className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono tabular-nums font-bold text-emerald-900 dark:text-emerald-200">
              <span>ΣFx = {jointFbd.sumFxKN.toFixed(2)} kN</span>
              <span>ΣFy = {jointFbd.sumFyKN.toFixed(2)} kN</span>
              <span>max |r| = {jointFbd.maxResidualKN.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Member Force Table: AB, AC, BC, BD, CD, CE, DE */}
        <div
          data-testid="truss-member-table"
          className="lg:col-span-6 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#0D161A] overflow-hidden min-w-0"
        >
          <div className="px-3.5 sm:px-4 py-2.5 border-b border-slate-200/85 dark:border-slate-800 flex items-center justify-between gap-2">
            <h4 className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white">
              {isFa ? 'جدول نیروهای محوری اعضا (۷ عضو)' : 'Member Axial Forces Table (7 Members)'}
            </h4>
            <bdi dir="ltr" className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Ay = {sim.reactionAyKN.toFixed(1)} · Ey = {sim.reactionEyKN.toFixed(1)} kN
            </bdi>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/90 dark:bg-[#111D22] text-slate-600 dark:text-slate-300 border-b border-slate-200/80 dark:border-slate-800">
                  <th scope="col" className="py-2 px-3 text-start font-bold">
                    {isFa ? 'عضو' : 'Member'}
                  </th>
                  <th scope="col" className="py-2 px-3 text-center font-bold">
                    {isFa ? 'نیروی محوری (kN)' : 'Axial Force (kN)'}
                  </th>
                  <th scope="col" className="py-2 px-3 text-end font-bold">
                    {isFa ? 'وضعیت' : 'State'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/75 dark:divide-slate-800/80">
                {orderedMembers.map((m) => {
                  const connected = m.from === selectedJoint || m.to === selectedJoint;
                  return (
                    <tr
                      key={m.id}
                      data-testid={`truss-row-${m.id}`}
                      onClick={() => handleSelectJoint(m.from)}
                      className={`cursor-pointer transition-colors ${
                        connected
                          ? 'bg-sky-50/70 dark:bg-sky-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-2 px-3 font-mono font-extrabold text-[#173B59] dark:text-white text-start">
                        {m.id}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <bdi
                          dir="ltr"
                          className={`font-mono tabular-nums font-bold ${
                            m.state === 'tension'
                              ? 'text-[#0284C7] dark:text-sky-400'
                              : m.state === 'compression'
                                ? 'text-[#DC2626] dark:text-rose-400'
                                : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {formatSignedKN(m.forceKN)}
                        </bdi>
                      </td>
                      <td className="py-2 px-3 text-end">
                        <span
                          className={`font-bold ${
                            m.state === 'tension'
                              ? 'text-[#0284C7] dark:text-sky-400'
                              : m.state === 'compression'
                                ? 'text-[#DC2626] dark:text-rose-400'
                                : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {memberStatusLabel(m.state, isFa)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
