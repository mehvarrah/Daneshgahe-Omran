import { type FrameMember, getMemberDistLoads } from '../../../lib/structural/frame2d_engine';
import { distLoadVisualHeights, loadDirUnitScreen } from './geometry';
import { useFrame } from '../FrameContext';

export function DistributedLoads({
  m,
  x1,
  y1,
  dxPx,
  dyPx,
}: {
  m: FrameMember;
  x1: number;
  y1: number;
  dxPx: number;
  dyPx: number;
}) {
  const {
    activePointersRef,
    bounds,
    dragInfoRef,
    removeMemberLoadItem,
    selectedLoad,
    setActiveDragKind,
    setSelectedLoad,
    setSelectedMemberId,
    setSelectedNodeId,
    showLoads,
    tool,
  } = useFrame();
  const distLoads = getMemberDistLoads(m);
  const [primaryWDx, primaryWDy] = loadDirUnitScreen(distLoads[0]?.dir, dxPx, dyPx);
  const memberAngleDeg = (Math.atan2(dyPx, dxPx) * 180) / Math.PI;
  const spanCursorCls = Math.abs(dyPx) > Math.abs(dxPx) ? 'cursor-ns-resize' : 'cursor-ew-resize';
  const scaleCursorCls = Math.abs(primaryWDy) >= Math.abs(primaryWDx) ? 'cursor-ns-resize' : 'cursor-ew-resize';
  const memberLenWorld = Math.hypot(dxPx, dyPx) / bounds.pxPerM;

  return (
    <>
      {' '}
      {showLoads &&
        distLoads.map((dl) => {
          const w1 = dl.w1_kNm;
          const w2 = dl.w2_kNm ?? w1;
          const sr = dl.startRatio ?? 0;
          const er = dl.endRatio ?? 1;
          const ax1 = x1 + dxPx * sr;
          const ay1 = y1 + dyPx * sr;
          const ax2 = x1 + dxPx * er;
          const ay2 = y1 + dyPx * er;
          const [wDx, wDy] = loadDirUnitScreen(dl.dir, dxPx, dyPx);
          const [h1, h2] = distLoadVisualHeights(w1, w2);
          const tx1 = ax1 - wDx * h1;
          const ty1 = ay1 - wDy * h1;
          const tx2 = ax2 - wDx * h2;
          const ty2 = ay2 - wDy * h2;
          const tMidX = (tx1 + tx2) / 2;
          const tMidY = (ty1 + ty2) / 2;
          const isLoadSel =
            selectedLoad?.memberId === m.id && selectedLoad?.kind === 'w' && selectedLoad?.loadId === dl.id;
          const showDistHandles =
            tool === 'select' || (isLoadSel && (tool === 'load_w' || tool === 'load_p' || tool === 'load_m0'));
          const avgSign = w1 + w2 >= 0 ? 1 : -1;
          const oppX = wDx * avgSign;
          const oppY = wDy * avgSign;
          const gx1 = ax1 + oppX * 12;
          const gy1 = ay1 + oppY * 12;
          const gx2 = ax2 + oppX * 12;
          const gy2 = ay2 + oppY * 12;
          const spanLabel = `${sr.toFixed(2)}–${er.toFixed(2)}L (${((er - sr) * memberLenWorld).toFixed(2)}m) · ${
            Math.abs(w1 - w2) < 1e-3 ? `w=${w1}` : `${w1}→${w2}`
          } kN/m`;
          const readX = (gx1 + gx2) / 2 + oppX * 20;
          const readY = (gy1 + gy2) / 2 + oppY * 20;

          return (
            <g
              key={dl.id}
              className={`stroke-amber-600 dark:stroke-amber-400 ${
                isLoadSel ? 'fill-amber-500/26 dark:fill-amber-400/22' : 'fill-amber-500/14'
              } ${tool === 'delete_item' ? 'cursor-pointer' : ''}`}
              onClick={(e) => {
                if (tool === 'delete_item') {
                  e.stopPropagation();
                  removeMemberLoadItem(m.id, 'w', dl.id);
                } else if (tool === 'select') {
                  e.stopPropagation();
                  setSelectedMemberId(m.id);
                  setSelectedNodeId('');
                  setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                }
              }}
            >
              {isLoadSel && (
                <g className="pointer-events-none">
                  <line
                    x1={tx1}
                    y1={ty1}
                    x2={gx1}
                    y2={gy1}
                    strokeDasharray="3 2"
                    strokeWidth="1.2"
                    className="stroke-teal-600 dark:stroke-teal-300"
                  />
                  <line
                    x1={tx2}
                    y1={ty2}
                    x2={gx2}
                    y2={gy2}
                    strokeDasharray="3 2"
                    strokeWidth="1.2"
                    className="stroke-teal-600 dark:stroke-teal-300"
                  />
                  <line
                    x1={gx1}
                    y1={gy1}
                    x2={gx2}
                    y2={gy2}
                    strokeWidth="1.4"
                    className="stroke-teal-600/80 dark:stroke-teal-300/80"
                  />
                </g>
              )}

              <polygon
                points={`${ax1},${ay1} ${tx1},${ty1} ${tx2},${ty2} ${ax2},${ay2}`}
                strokeWidth={isLoadSel ? '2' : '1.15'}
                className={`${isLoadSel ? 'stroke-teal-600 dark:stroke-teal-300' : ''} ${
                  tool === 'delete_item'
                    ? 'cursor-pointer'
                    : tool === 'select'
                      ? er - sr < 0.99
                        ? 'cursor-move'
                        : scaleCursorCls
                      : 'pointer-events-none'
                }`}
                onPointerDown={(e) => {
                  if (tool !== 'select' || activePointersRef.current.size >= 2) return;
                  e.stopPropagation();
                  setSelectedMemberId(m.id);
                  setSelectedNodeId('');
                  setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                  dragInfoRef.current = {
                    kind: 'scale_w_body',
                    memberId: m.id,
                    loadId: dl.id,
                    startClientX: e.clientX,
                    startClientY: e.clientY,
                    origW1: w1,
                    origW2: w2,
                    origSr: sr,
                    origEr: er,
                    gestureAxis: 'undecided',
                    moved: false,
                  };
                  setActiveDragKind('scale_w_body');
                }}
              />
              {[0.14, 0.38, 0.62, 0.86].map((frac) => {
                const t = sr + (er - sr) * frac;
                const bx = x1 + dxPx * t;
                const by = y1 + dyPx * t;
                const ht = h1 + (h2 - h1) * frac;
                if (Math.abs(ht) < 2) return null;
                const sx = bx - wDx * ht;
                const sy = by - wDy * ht;
                const tipX = bx - wDx * 3.5;
                const tipY = by - wDy * 3.5;
                return (
                  <line
                    key={frac}
                    x1={sx}
                    y1={sy}
                    x2={tipX}
                    y2={tipY}
                    strokeWidth="1.25"
                    className="pointer-events-none"
                  />
                );
              })}

              {showDistHandles && (
                <>
                  {/* Top edge: scale uniform height/width (w1 & w2 together) */}
                  <line
                    x1={tx1}
                    y1={ty1}
                    x2={tx2}
                    y2={ty2}
                    stroke="transparent"
                    strokeWidth="20"
                    className={scaleCursorCls}
                    onPointerDown={(e) => {
                      if (activePointersRef.current.size >= 2) return;
                      e.stopPropagation();
                      setSelectedMemberId(m.id);
                      setSelectedNodeId('');
                      setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                      dragInfoRef.current = {
                        kind: 'scale_w_both',
                        memberId: m.id,
                        loadId: dl.id,
                        startClientX: e.clientX,
                        startClientY: e.clientY,
                        origW1: w1,
                        origW2: w2,
                        moved: false,
                      };
                      setActiveDragKind('scale_w_both');
                    }}
                  />
                  {/* Top-mid pill handle */}
                  <g transform={`rotate(${memberAngleDeg} ${tMidX} ${tMidY})`} className="pointer-events-none">
                    <rect
                      x={tMidX - 9}
                      y={tMidY - 3.2}
                      width="18"
                      height="6.4"
                      rx="3"
                      className={`${
                        isLoadSel ? 'fill-teal-600 dark:fill-teal-400' : 'fill-amber-500/90'
                      } stroke-white dark:stroke-slate-900`}
                      strokeWidth="1.2"
                    />
                  </g>

                  {/* Side edges on trapezoid for dragging start/end length */}
                  <line
                    x1={ax1}
                    y1={ay1}
                    x2={tx1}
                    y2={ty1}
                    stroke="transparent"
                    strokeWidth="20"
                    className={spanCursorCls}
                    onPointerDown={(e) => {
                      if (activePointersRef.current.size >= 2) return;
                      e.stopPropagation();
                      setSelectedMemberId(m.id);
                      setSelectedNodeId('');
                      setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                      dragInfoRef.current = {
                        kind: 'span_w_start',
                        memberId: m.id,
                        loadId: dl.id,
                        moved: false,
                      };
                      setActiveDragKind('span_w_start');
                    }}
                  />
                  <line
                    x1={ax2}
                    y1={ay2}
                    x2={tx2}
                    y2={ty2}
                    stroke="transparent"
                    strokeWidth="20"
                    className={spanCursorCls}
                    onPointerDown={(e) => {
                      if (activePointersRef.current.size >= 2) return;
                      e.stopPropagation();
                      setSelectedMemberId(m.id);
                      setSelectedNodeId('');
                      setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                      dragInfoRef.current = {
                        kind: 'span_w_end',
                        memberId: m.id,
                        loadId: dl.id,
                        moved: false,
                      };
                      setActiveDragKind('span_w_end');
                    }}
                  />

                  {/* Dedicated Base Span Start Handle (◀) */}
                  <g
                    className={spanCursorCls}
                    onPointerDown={(e) => {
                      if (activePointersRef.current.size >= 2) return;
                      e.stopPropagation();
                      setSelectedMemberId(m.id);
                      setSelectedNodeId('');
                      setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                      dragInfoRef.current = {
                        kind: 'span_w_start',
                        memberId: m.id,
                        loadId: dl.id,
                        moved: false,
                      };
                      setActiveDragKind('span_w_start');
                    }}
                  >
                    <circle cx={gx1} cy={gy1} r="20" fill="transparent" stroke="none" />
                    <g transform={`rotate(${memberAngleDeg} ${gx1} ${gy1})`} className="pointer-events-none">
                      <rect
                        x={gx1 - 4.5}
                        y={gy1 - 6.5}
                        width="9"
                        height="13"
                        rx="2.5"
                        className={`${
                          isLoadSel
                            ? 'fill-teal-600 dark:fill-teal-400'
                            : 'fill-slate-600/85 dark:fill-slate-300/85'
                        } stroke-white dark:stroke-slate-900`}
                        strokeWidth="1.2"
                      />
                      <line
                        x1={gx1}
                        y1={gy1 - 3}
                        x2={gx1}
                        y2={gy1 + 3}
                        className="stroke-white dark:stroke-slate-900"
                        strokeWidth="1.2"
                      />
                    </g>
                  </g>

                  {/* Dedicated Base Span End Handle (▶) */}
                  <g
                    className={spanCursorCls}
                    onPointerDown={(e) => {
                      if (activePointersRef.current.size >= 2) return;
                      e.stopPropagation();
                      setSelectedMemberId(m.id);
                      setSelectedNodeId('');
                      setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                      dragInfoRef.current = {
                        kind: 'span_w_end',
                        memberId: m.id,
                        loadId: dl.id,
                        moved: false,
                      };
                      setActiveDragKind('span_w_end');
                    }}
                  >
                    <circle cx={gx2} cy={gy2} r="20" fill="transparent" stroke="none" />
                    <g transform={`rotate(${memberAngleDeg} ${gx2} ${gy2})`} className="pointer-events-none">
                      <rect
                        x={gx2 - 4.5}
                        y={gy2 - 6.5}
                        width="9"
                        height="13"
                        rx="2.5"
                        className={`${
                          isLoadSel
                            ? 'fill-teal-600 dark:fill-teal-400'
                            : 'fill-slate-600/85 dark:fill-slate-300/85'
                        } stroke-white dark:stroke-slate-900`}
                        strokeWidth="1.2"
                      />
                      <line
                        x1={gx2}
                        y1={gy2 - 3}
                        x2={gx2}
                        y2={gy2 + 3}
                        className="stroke-white dark:stroke-slate-900"
                        strokeWidth="1.2"
                      />
                    </g>
                  </g>

                  {/* Top-Start Corner Handle (w₁) */}
                  <circle
                    cx={tx1}
                    cy={ty1}
                    r="20"
                    fill="transparent"
                    stroke="none"
                    className={scaleCursorCls}
                    onPointerDown={(e) => {
                      if (activePointersRef.current.size >= 2) return;
                      e.stopPropagation();
                      setSelectedMemberId(m.id);
                      setSelectedNodeId('');
                      setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                      dragInfoRef.current = {
                        kind: 'scale_w1',
                        memberId: m.id,
                        loadId: dl.id,
                        startClientX: e.clientX,
                        startClientY: e.clientY,
                        origW1: w1,
                        origW2: w2,
                        moved: false,
                      };
                      setActiveDragKind('scale_w1');
                    }}
                  />
                  <circle
                    cx={tx1}
                    cy={ty1}
                    r={isLoadSel ? '5.2' : '4.3'}
                    className={`${
                      isLoadSel ? 'fill-teal-500' : 'fill-amber-500'
                    } stroke-white dark:stroke-slate-900 pointer-events-none`}
                    strokeWidth="1.4"
                  />

                  {/* Top-End Corner Handle (w₂) */}
                  <circle
                    cx={tx2}
                    cy={ty2}
                    r="20"
                    fill="transparent"
                    stroke="none"
                    className={scaleCursorCls}
                    onPointerDown={(e) => {
                      if (activePointersRef.current.size >= 2) return;
                      e.stopPropagation();
                      setSelectedMemberId(m.id);
                      setSelectedNodeId('');
                      setSelectedLoad({ memberId: m.id, kind: 'w', loadId: dl.id });
                      dragInfoRef.current = {
                        kind: 'scale_w2',
                        memberId: m.id,
                        loadId: dl.id,
                        startClientX: e.clientX,
                        startClientY: e.clientY,
                        origW1: w1,
                        origW2: w2,
                        moved: false,
                      };
                      setActiveDragKind('scale_w2');
                    }}
                  />
                  <circle
                    cx={tx2}
                    cy={ty2}
                    r={isLoadSel ? '5.2' : '4.3'}
                    className={`${
                      isLoadSel ? 'fill-teal-500' : 'fill-amber-500'
                    } stroke-white dark:stroke-slate-900 pointer-events-none`}
                    strokeWidth="1.4"
                  />
                </>
              )}

              {isLoadSel && (
                <g className="pointer-events-none">
                  <rect
                    x={readX - Math.max(66, spanLabel.length * 3.1)}
                    y={readY - 9}
                    width={Math.max(132, spanLabel.length * 6.2)}
                    height="18"
                    rx="4"
                    className="fill-slate-900/90 dark:fill-slate-100/95 stroke-teal-500/80"
                    strokeWidth="1"
                  />
                  <text
                    x={readX}
                    y={readY + 3.2}
                    textAnchor="middle"
                    direction="ltr"
                    fontSize="9.5"
                    fontWeight="700"
                    className="fill-white dark:fill-slate-900 font-mono-tabular"
                  >
                    {spanLabel}
                  </text>
                </g>
              )}
            </g>
          );
        })}
    </>
  );
}
