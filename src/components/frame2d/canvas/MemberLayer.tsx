import {
  getMemberDistLoads,
  getMemberMomentLoads,
  getMemberPointLoads,
} from '../../../lib/structural/frame2d_engine';
import { loadDirUnitScreen } from './geometry';
import { MomentArrowGraphic } from './symbols';
import { useFrame } from '../FrameContext';
import { DistributedLoads } from './DistributedLoads';

export function MemberLayer() {
  const {
    activeDiagram,
    activePointersRef,
    bounds,
    dragInfoRef,
    handleMemberClick,
    handleMemberPointerDown,
    inspectorTab,
    model,
    page,
    probeStation,
    removeMemberLoadItem,
    selectedLoad,
    selectedMemberId,
    setActiveDragKind,
    setSelectedLoad,
    setSelectedMemberId,
    setSelectedNodeId,
    showLoads,
    solved,
    tool,
    updateMember,
  } = useFrame();

  return (
    <>
      {' '}
      {/* Members + Interactive Loads & Decluttered Badges */}
      {model.members.map((m) => {
        const n1 = model.nodes.find((n) => n.id === m.startId);
        const n2 = model.nodes.find((n) => n.id === m.endId);
        if (!n1 || !n2) return null;
        const x1 = bounds.toPxX(n1.x);
        const y1 = bounds.toPxY(n1.y);
        const x2 = bounds.toPxX(n2.x);
        const y2 = bounds.toPxY(n2.y);
        const dxPx = x2 - x1;
        const dyPx = y2 - y1;
        const pxLen = Math.hypot(dxPx, dyPx) || 1;
        const ux = dxPx / pxLen;
        const uy = dyPx / pxLen;
        const isSel = m.id === selectedMemberId;
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;

        const mr = solved.ok ? solved.memberResults.find((r) => r.memberId === m.id) : undefined;
        const util = mr?.utilizationPct ?? 0;

        const memberStrokeClass =
          activeDiagram === 'stress' && mr
            ? mr.stressCheckKind === 'rc_elastic_only_unchecked'
              ? 'stroke-slate-500 dark:stroke-slate-400'
              : util > 100
                ? 'stroke-rose-600 dark:stroke-rose-400'
                : util > 75
                  ? 'stroke-amber-500 dark:stroke-amber-400'
                  : 'stroke-teal-700 dark:stroke-teal-400'
            : isSel
              ? 'stroke-teal-700 dark:stroke-teal-400'
              : activeDiagram === 'deformed'
                ? 'stroke-slate-400/60 dark:stroke-slate-600/60'
                : 'stroke-slate-800 dark:stroke-slate-200';

        const distLoads = getMemberDistLoads(m);
        const pointLoads = getMemberPointLoads(m);
        const momentLoads = getMemberMomentLoads(m);
        const hasDist = distLoads.length > 0;
        const [primaryWDx, primaryWDy] = loadDirUnitScreen(distLoads[0]?.dir, dxPx, dyPx);

        const labelOffsetX = showLoads && hasDist ? primaryWDx * 14 : Math.abs(uy) > 0.5 ? 12 : 0;
        const labelOffsetY = showLoads && hasDist ? primaryWDy * 14 : Math.abs(uy) > 0.5 ? 4 : 13;

        return (
          <g key={m.id}>
            <g
              onPointerDown={(e) => handleMemberPointerDown(e, m)}
              onClick={(e) => handleMemberClick(e, m)}
              className={tool === 'select' ? 'cursor-move' : 'cursor-pointer'}
            >
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth="24" />
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className={memberStrokeClass}
                strokeWidth={activeDiagram === 'stress' ? 5.5 : isSel ? 4.2 : 3.1}
                strokeDasharray={m.kind === 'truss' ? '6 3' : undefined}
              />
            </g>
            {(m.kind === 'truss' || m.releaseStart) && (
              <circle
                cx={x1 + ux * 11}
                cy={y1 + uy * 11}
                r="3.8"
                onClick={(e) => {
                  if (tool === 'delete_item' && m.kind === 'frame') {
                    e.stopPropagation();
                    updateMember(m.id, { releaseStart: false });
                  }
                }}
                className={`fill-white dark:fill-[#0B1216] stroke-amber-500 ${
                  tool === 'delete_item' && m.kind === 'frame' ? 'cursor-pointer' : 'pointer-events-none'
                }`}
                strokeWidth="1.9"
              />
            )}
            {(m.kind === 'truss' || m.releaseEnd) && (
              <circle
                cx={x2 - ux * 11}
                cy={y2 - uy * 11}
                r="3.8"
                onClick={(e) => {
                  if (tool === 'delete_item' && m.kind === 'frame') {
                    e.stopPropagation();
                    updateMember(m.id, { releaseEnd: false });
                  }
                }}
                className={`fill-white dark:fill-[#0B1216] stroke-amber-500 ${
                  tool === 'delete_item' && m.kind === 'frame' ? 'cursor-pointer' : 'pointer-events-none'
                }`}
                strokeWidth="1.9"
              />
            )}
            <DistributedLoads m={m} x1={x1} y1={y1} dxPx={dxPx} dyPx={dyPx} />{' '}
            {/* All Point Loads P_i (clickable individually with Eraser, independently draggable) */}
            {showLoads &&
              pointLoads.map((pl) => {
                const [pDx, pDy] = loadDirUnitScreen(pl.dir, dxPx, dyPx);
                const bx = x1 + dxPx * pl.ratio;
                const by = y1 + dyPx * pl.ratio;
                const signP = pl.p_kN >= 0 ? 1 : -1;
                const lenP = Math.max(22, Math.min(40, Math.abs(pl.p_kN) * 0.7 + 14));
                const sx = bx - pDx * signP * lenP;
                const sy = by - pDy * signP * lenP;
                const ex = bx - pDx * signP * 5;
                const ey = by - pDy * signP * 5;
                const ax = pDx * signP;
                const ay = pDy * signP;
                const pxTip = -ay;
                const pyTip = ax;
                const arrowPts = `${ex},${ey} ${ex - ax * 6 + pxTip * 3},${ey - ay * 6 + pyTip * 3} ${ex - ax * 6 - pxTip * 3},${ey - ay * 6 - pyTip * 3}`;
                const isPSel =
                  selectedLoad?.memberId === m.id && selectedLoad?.kind === 'p' && selectedLoad?.loadId === pl.id;
                return (
                  <g
                    key={pl.id}
                    className={
                      isPSel
                        ? 'stroke-teal-600 dark:stroke-teal-300 fill-teal-600 dark:fill-teal-300'
                        : 'stroke-rose-600 dark:stroke-rose-400 fill-rose-600 dark:fill-rose-400'
                    }
                  >
                    <g
                      className={
                        tool === 'select'
                          ? 'cursor-grab active:cursor-grabbing'
                          : tool === 'delete_item'
                            ? 'cursor-pointer'
                            : undefined
                      }
                      onPointerDown={(e) => {
                        if (tool !== 'select' || activePointersRef.current.size >= 2) return;
                        e.stopPropagation();
                        setSelectedMemberId(m.id);
                        setSelectedNodeId('');
                        setSelectedLoad({ memberId: m.id, kind: 'p', loadId: pl.id });
                        dragInfoRef.current = { kind: 'move_p', memberId: m.id, loadId: pl.id, moved: false };
                        setActiveDragKind('move_p');
                      }}
                      onClick={(e) => {
                        if (tool === 'delete_item') {
                          e.stopPropagation();
                          removeMemberLoadItem(m.id, 'p', pl.id);
                        }
                      }}
                    >
                      <line x1={sx} y1={sy} x2={ex} y2={ey} stroke="transparent" strokeWidth="22" />
                      <line
                        x1={sx}
                        y1={sy}
                        x2={ex - ax * 3}
                        y2={ey - ay * 3}
                        strokeWidth={isPSel ? '2.8' : '2.1'}
                      />
                      <polygon points={arrowPts} stroke="none" />
                    </g>
                    {tool === 'select' && (
                      <>
                        <circle
                          cx={sx}
                          cy={sy}
                          r="20"
                          fill="transparent"
                          stroke="none"
                          className="cursor-ns-resize"
                          onPointerDown={(e) => {
                            if (activePointersRef.current.size >= 2) return;
                            e.stopPropagation();
                            setSelectedMemberId(m.id);
                            setSelectedNodeId('');
                            setSelectedLoad({ memberId: m.id, kind: 'p', loadId: pl.id });
                            dragInfoRef.current = { kind: 'scale_p', memberId: m.id, loadId: pl.id, moved: false };
                            setActiveDragKind('scale_p');
                          }}
                        />
                        <circle
                          cx={sx}
                          cy={sy}
                          r={isPSel ? '5.2' : '4.5'}
                          className={`${isPSel ? 'fill-teal-500' : 'fill-rose-500'} stroke-white dark:stroke-slate-900 pointer-events-none`}
                          strokeWidth="1.4"
                        />
                      </>
                    )}
                  </g>
                );
              })}
            {/* All Concentrated Member Moments M0_j (clickable individually with Eraser, independently draggable) */}
            {showLoads &&
              momentLoads.map((ml) => {
                const cx = x1 + dxPx * ml.ratio;
                const cy = y1 + dyPx * ml.ratio;
                const isMSel =
                  selectedLoad?.memberId === m.id && selectedLoad?.kind === 'm0' && selectedLoad?.loadId === ml.id;
                return (
                  <g
                    key={ml.id}
                    className={`${
                      isMSel
                        ? 'stroke-teal-600 dark:stroke-teal-300 text-teal-600 dark:text-teal-300'
                        : 'stroke-violet-600 dark:stroke-violet-400 text-violet-600 dark:text-violet-400'
                    }`}
                  >
                    <g
                      className={
                        tool === 'select'
                          ? 'cursor-grab active:cursor-grabbing'
                          : tool === 'delete_item'
                            ? 'cursor-pointer'
                            : undefined
                      }
                      onPointerDown={(e) => {
                        if (tool !== 'select' || activePointersRef.current.size >= 2) return;
                        e.stopPropagation();
                        setSelectedMemberId(m.id);
                        setSelectedNodeId('');
                        setSelectedLoad({ memberId: m.id, kind: 'm0', loadId: ml.id });
                        dragInfoRef.current = { kind: 'move_m0', memberId: m.id, loadId: ml.id, moved: false };
                        setActiveDragKind('move_m0');
                      }}
                      onClick={(e) => {
                        if (tool === 'delete_item') {
                          e.stopPropagation();
                          removeMemberLoadItem(m.id, 'm0', ml.id);
                        }
                      }}
                    >
                      <circle cx={cx} cy={cy} r="22" fill="transparent" stroke="none" />
                      <MomentArrowGraphic
                        cx={cx}
                        cy={cy}
                        r={11.5}
                        val={ml.m0_kNm}
                        strokeWidth={isMSel ? '2.7' : '2'}
                      />
                      <circle cx={cx} cy={cy} r="2.6" className={isMSel ? 'fill-teal-600' : 'fill-violet-600'} />
                    </g>
                    {tool === 'select' && (
                      <>
                        <circle
                          cx={cx}
                          cy={cy - 11.5}
                          r="20"
                          fill="transparent"
                          stroke="none"
                          className="cursor-ns-resize"
                          onPointerDown={(e) => {
                            if (activePointersRef.current.size >= 2) return;
                            e.stopPropagation();
                            setSelectedMemberId(m.id);
                            setSelectedNodeId('');
                            setSelectedLoad({ memberId: m.id, kind: 'm0', loadId: ml.id });
                            dragInfoRef.current = {
                              kind: 'scale_m0',
                              memberId: m.id,
                              loadId: ml.id,
                              startClientY: e.clientY,
                              origM0: ml.m0_kNm,
                              moved: false,
                            };
                            setActiveDragKind('scale_m0');
                          }}
                        />
                        <circle
                          cx={cx}
                          cy={cy - 11.5}
                          r={isMSel ? '5.2' : '4.5'}
                          className={`${isMSel ? 'fill-teal-500' : 'fill-violet-600'} stroke-white dark:stroke-slate-900 pointer-events-none`}
                          strokeWidth="1.4"
                        />
                      </>
                    )}
                  </g>
                );
              })}
            {activeDiagram !== 'stress' && (
              <text
                x={mx + labelOffsetX}
                y={my + labelOffsetY}
                textAnchor="middle"
                direction="ltr"
                strokeWidth="3.2"
                strokeLinejoin="round"
                className="pointer-events-none fill-slate-600 dark:fill-slate-300 stroke-white/95 dark:stroke-[#0B1216]/95 [paint-order:stroke] font-mono-tabular text-[11px] font-bold"
              >
                {m.label}
              </text>
            )}
          </g>
        );
      })}
      {/* Member Station Probe Cursor */}
      {probeStation && page === 'results' && inspectorTab === 'member_diag' && (
        <circle
          cx={bounds.toPxX(probeStation.x)}
          cy={bounds.toPxY(probeStation.y)}
          r="6"
          className="fill-amber-400 stroke-slate-900 dark:stroke-white pointer-events-none"
          strokeWidth="1.8"
        />
      )}
    </>
  );
}
