import { loadDirUnitScreen } from './geometry';
import { MomentArrowGraphic, SvgBadge } from './symbols';
import { useFrame } from '../FrameContext';

export function LoadPreview() {
  const {
    activeDragKind,
    bounds,
    brushVal,
    hoverInfo,
    isLoadMenuActive,
    loadDirBrush,
    loadDragPreview,
    model,
    resolveMemberLoadDir,
    tool,
    wEndBrush,
    wSpanRange,
  } = useFrame();

  return (
    <>
      {' '}
      {/* Topmost Live Ghost Load Preview (Hovering with Load Tool OR Dragging Load Chip onto Member/Node) */}
      {((isLoadMenuActive && hoverInfo && !activeDragKind) || loadDragPreview?.overSvg) &&
        (() => {
          const previewTool = (loadDragPreview?.overSvg ? loadDragPreview.loadTool : tool) as
            | 'load_p'
            | 'load_w'
            | 'load_m0'
            | 'load_fy'
            | 'load_fx'
            | 'load_mz';
          const previewVal = loadDragPreview?.overSvg ? loadDragPreview.val : brushVal;
          const pHover = loadDragPreview?.overSvg ? loadDragPreview : hoverInfo;
          if (!pHover) return null;

          const curPx = bounds.toPxX(pHover.wx);
          const curPy = bounds.toPxY(pHover.wy);
          const isMemTool = previewTool === 'load_p' || previewTool === 'load_w' || previewTool === 'load_m0';

          if (isMemTool) {
            const snapMem = pHover.memberSnap
              ? model.members.find((m) => m.id === pHover.memberSnap?.memberId)
              : undefined;
            const sn1 = snapMem ? model.nodes.find((n) => n.id === snapMem.startId) : undefined;
            const sn2 = snapMem ? model.nodes.find((n) => n.id === snapMem.endId) : undefined;

            return (
              <g className="pointer-events-none">
                {model.members.map((tm) => {
                  const tn1 = model.nodes.find((n) => n.id === tm.startId);
                  const tn2 = model.nodes.find((n) => n.id === tm.endId);
                  if (!tn1 || !tn2) return null;
                  const isTarget = tm.id === snapMem?.id;
                  return (
                    <line
                      key={`ghost-target-${tm.id}`}
                      x1={bounds.toPxX(tn1.x)}
                      y1={bounds.toPxY(tn1.y)}
                      x2={bounds.toPxX(tn2.x)}
                      y2={bounds.toPxY(tn2.y)}
                      className={
                        isTarget
                          ? previewTool === 'load_w'
                            ? 'stroke-amber-400/75'
                            : previewTool === 'load_m0'
                              ? 'stroke-violet-400/75'
                              : 'stroke-rose-400/75'
                          : 'stroke-rose-400/20'
                      }
                      strokeWidth={isTarget ? 12 : 8}
                      strokeLinecap="round"
                      strokeDasharray={isTarget ? undefined : '4 4'}
                    />
                  );
                })}

                {snapMem && sn1 && sn2 && pHover.memberSnap ? (
                  (() => {
                    const x1 = bounds.toPxX(sn1.x);
                    const y1 = bounds.toPxY(sn1.y);
                    const x2 = bounds.toPxX(sn2.x);
                    const y2 = bounds.toPxY(sn2.y);
                    const dxPx = x2 - x1;
                    const dyPx = y2 - y1;
                    const bx = x1 + dxPx * pHover.memberSnap.t;
                    const by = y1 + dyPx * pHover.memberSnap.t;

                    if (previewTool === 'load_w') {
                      const effWDir = resolveMemberLoadDir(snapMem, model.nodes, loadDirBrush);
                      const [wDx, wDy] = loadDirUnitScreen(effWDir, dxPx, dyPx);
                      const [sr, er] = wSpanRange;
                      const ax1 = x1 + dxPx * sr;
                      const ay1 = y1 + dyPx * sr;
                      const ax2 = x1 + dxPx * er;
                      const ay2 = y1 + dyPx * er;
                      const w2Preview = wEndBrush ?? previewVal;
                      const mW = Math.max(1, Math.abs(previewVal), Math.abs(w2Preview));
                      const h1 = (previewVal / mW) * 22;
                      const h2 = (w2Preview / mW) * 22;
                      const tx1 = ax1 - wDx * h1;
                      const ty1 = ay1 - wDy * h1;
                      const tx2 = ax2 - wDx * h2;
                      const ty2 = ay2 - wDy * h2;
                      return (
                        <g className="stroke-amber-500 fill-amber-500/25 opacity-95">
                          <polygon
                            points={`${ax1},${ay1} ${tx1},${ty1} ${tx2},${ty2} ${ax2},${ay2}`}
                            strokeWidth="1.8"
                            strokeDasharray="4 2"
                          />
                          {[0.14, 0.38, 0.62, 0.86].map((frac) => {
                            const t = sr + (er - sr) * frac;
                            const ax = x1 + dxPx * t;
                            const ay = y1 + dyPx * t;
                            const ht = h1 + (h2 - h1) * frac;
                            if (Math.abs(ht) < 2) return null;
                            return (
                              <line
                                key={frac}
                                x1={ax - wDx * ht}
                                y1={ay - wDy * ht}
                                x2={ax - wDx * 3.5}
                                y2={ay - wDy * 3.5}
                                strokeWidth="1.6"
                              />
                            );
                          })}
                          <SvgBadge
                            x={(tx1 + tx2) / 2}
                            y={(ty1 + ty2) / 2 - 14}
                            text={
                              Math.abs(previewVal - w2Preview) < 1e-3
                                ? `w = ${previewVal} kN/m`
                                : `w = ${previewVal}→${w2Preview} kN/m`
                            }
                            textClass="fill-amber-700 dark:fill-amber-300"
                          />
                        </g>
                      );
                    }

                    if (previewTool === 'load_p') {
                      const effPDir = resolveMemberLoadDir(snapMem, model.nodes, loadDirBrush);
                      const [pDx, pDy] = loadDirUnitScreen(effPDir, dxPx, dyPx);
                      const signP = previewVal >= 0 ? 1 : -1;
                      const lenP = 32;
                      const sx = bx - pDx * signP * lenP;
                      const sy = by - pDy * signP * lenP;
                      const ex = bx - pDx * signP * 5;
                      const ey = by - pDy * signP * 5;
                      const ax = pDx * signP;
                      const ay = pDy * signP;
                      const pxTip = -ay;
                      const pyTip = ax;
                      const arrowPts = `${ex},${ey} ${ex - ax * 6 + pxTip * 3},${ey - ay * 6 + pyTip * 3} ${ex - ax * 6 - pxTip * 3},${ey - ay * 6 - pyTip * 3}`;
                      return (
                        <g className="stroke-rose-500 fill-rose-500 opacity-95">
                          <circle
                            cx={bx}
                            cy={by}
                            r="5.5"
                            className="fill-rose-500/30 stroke-rose-500"
                            strokeWidth="1.6"
                          />
                          <line
                            x1={sx}
                            y1={sy}
                            x2={ex - ax * 3}
                            y2={ey - ay * 3}
                            strokeWidth="2.4"
                            strokeDasharray="4 2"
                          />
                          <polygon points={arrowPts} stroke="none" />
                          <SvgBadge
                            x={sx}
                            y={sy - 14}
                            text={`+ P = ${previewVal} kN (${Math.round(pHover.memberSnap.t * 100)}%)`}
                            textClass="fill-rose-700 dark:fill-rose-300"
                          />
                        </g>
                      );
                    }

                    return (
                      <g className="stroke-violet-500 text-violet-500 opacity-95">
                        <circle
                          cx={bx}
                          cy={by}
                          r="4.5"
                          className="fill-violet-500/35 stroke-violet-500"
                          strokeWidth="1.5"
                        />
                        <MomentArrowGraphic cx={bx} cy={by} r={13} val={previewVal} strokeWidth={2.2} dashed />
                        <SvgBadge
                          x={bx}
                          y={by - 26}
                          text={`+ M₀ = ${previewVal} kN·m (${Math.round(pHover.memberSnap.t * 100)}%)`}
                          textClass="fill-violet-700 dark:fill-violet-300"
                        />
                      </g>
                    );
                  })()
                ) : (
                  <g className="opacity-85">
                    {previewTool === 'load_w' ? (
                      <g className="stroke-amber-500 fill-amber-500/20">
                        <rect
                          x={curPx - 24}
                          y={curPy - 20}
                          width={48}
                          height={18}
                          strokeWidth="1.6"
                          strokeDasharray="3 2"
                          rx="2"
                        />
                        {[-16, 0, 16].map((ox) => (
                          <line
                            key={ox}
                            x1={curPx + ox}
                            y1={curPy - 18}
                            x2={curPx + ox}
                            y2={curPy - 4}
                            strokeWidth="1.5"
                          />
                        ))}
                        <SvgBadge
                          x={curPx}
                          y={curPy - 30}
                          text={`w = ${previewVal} kN/m`}
                          textClass="fill-amber-700 dark:fill-amber-300"
                        />
                      </g>
                    ) : previewTool === 'load_p' ? (
                      <g className="stroke-rose-500 fill-rose-500">
                        <line
                          x1={curPx}
                          y1={curPy - 34}
                          x2={curPx}
                          y2={curPy - 6}
                          strokeWidth="2.2"
                          strokeDasharray="3 2"
                        />
                        <polygon
                          points={`${curPx},${curPy - 3} ${curPx - 4},${curPy - 10} ${curPx + 4},${curPy - 10}`}
                          stroke="none"
                        />
                        <SvgBadge
                          x={curPx}
                          y={curPy - 44}
                          text={`P = ${previewVal} kN`}
                          textClass="fill-rose-700 dark:fill-rose-300"
                        />
                      </g>
                    ) : (
                      <g className="stroke-violet-500 text-violet-500">
                        <MomentArrowGraphic
                          cx={curPx}
                          cy={curPy}
                          r={13}
                          val={previewVal}
                          strokeWidth={2.2}
                          dashed
                        />
                        <circle cx={curPx} cy={curPy} r="3.5" className="fill-violet-500/40" />
                        <SvgBadge
                          x={curPx}
                          y={curPy - 26}
                          text={`M₀ = ${previewVal} kN·m`}
                          textClass="fill-violet-700 dark:fill-violet-300"
                        />
                      </g>
                    )}
                  </g>
                )}
              </g>
            );
          }

          const snapNode = pHover.snapNodeId ? model.nodes.find((n) => n.id === pHover.snapNodeId) : undefined;
          const tx = snapNode ? bounds.toPxX(snapNode.x) : curPx;
          const ty = snapNode ? bounds.toPxY(snapNode.y) : curPy;
          const effFy = -previewVal;
          const upFy = effFy > 0;

          return (
            <g className="pointer-events-none">
              {model.nodes.map((tn) => {
                const isTarget = tn.id === snapNode?.id;
                return (
                  <circle
                    key={`ghost-node-${tn.id}`}
                    cx={bounds.toPxX(tn.x)}
                    cy={bounds.toPxY(tn.y)}
                    r={isTarget ? 13 : 9}
                    className={
                      isTarget ? 'fill-rose-500/25 stroke-rose-500' : 'fill-rose-400/10 stroke-rose-400/45'
                    }
                    strokeWidth={isTarget ? 2 : 1.2}
                    strokeDasharray={isTarget ? undefined : '2 2'}
                  />
                );
              })}
              {previewTool === 'load_fy' ? (
                <g className="stroke-rose-500 fill-rose-500 opacity-95">
                  <line
                    x1={tx}
                    y1={upFy ? ty + 36 : ty - 36}
                    x2={tx}
                    y2={upFy ? ty + 8 : ty - 8}
                    strokeWidth="2.4"
                    strokeDasharray="4 2"
                  />
                  <polygon
                    points={
                      upFy
                        ? `${tx},${ty + 5} ${tx - 4},${ty + 12} ${tx + 4},${ty + 12}`
                        : `${tx},${ty - 5} ${tx - 4},${ty - 12} ${tx + 4},${ty - 12}`
                    }
                    stroke="none"
                  />
                  <SvgBadge
                    x={tx}
                    y={upFy ? ty + 46 : ty - 46}
                    text={`Fy = ${effFy > 0 ? `+${effFy}` : effFy} kN`}
                    textClass="fill-rose-700 dark:fill-rose-300"
                  />
                </g>
              ) : previewTool === 'load_fx' ? (
                <g className="stroke-rose-500 fill-rose-500 opacity-95">
                  {(() => {
                    const dir = previewVal >= 0 ? 1 : -1;
                    return (
                      <>
                        <line
                          x1={tx - dir * 36}
                          y1={ty}
                          x2={tx - dir * 8}
                          y2={ty}
                          strokeWidth="2.4"
                          strokeDasharray="4 2"
                        />
                        <polygon
                          points={`${tx - dir * 5},${ty} ${tx - dir * 12},${ty - 4} ${tx - dir * 12},${ty + 4}`}
                          stroke="none"
                        />
                        <SvgBadge
                          x={tx - dir * 24}
                          y={ty - 18}
                          text={`Fx = ${previewVal} kN`}
                          textClass="fill-rose-700 dark:fill-rose-300"
                        />
                      </>
                    );
                  })()}
                </g>
              ) : (
                <g className="stroke-violet-500 text-violet-500 opacity-95">
                  <MomentArrowGraphic cx={tx} cy={ty} r={13} val={previewVal} strokeWidth={2.2} dashed />
                  <SvgBadge
                    x={tx}
                    y={ty - 26}
                    text={`Mz = ${previewVal} kN·m`}
                    textClass="fill-violet-700 dark:fill-violet-300"
                  />
                </g>
              )}
            </g>
          );
        })()}
    </>
  );
}
