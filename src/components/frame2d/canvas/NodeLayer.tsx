import { getSupportVisualAngle } from './geometry';
import { MomentArrowGraphic, SupportGraphic, SvgBadge } from './symbols';
import { useFrame } from '../FrameContext';

export function NodeLayer() {
  const {
    activeDragKind,
    activePointersRef,
    bounds,
    dragInfoRef,
    handleNodeClick,
    handleNodeDoubleClick,
    handleNodePointerDown,
    handleSupportClick,
    handleSupportPointerDown,
    model,
    pendingStartNodeId,
    selectedNodeId,
    setActiveDragKind,
    setSelectedMemberId,
    setSelectedNodeId,
    showLoads,
    showReactions,
    solved,
    tool,
    updateNode,
  } = useFrame();

  return (
    <>
      {' '}
      {/* Support Symbols, Rotation Handle, Interactive Nodal Loads, Reactions & Nodes */}
      {model.nodes.map((n) => {
        const px = bounds.toPxX(n.x);
        const py = bounds.toPxY(n.y);
        const isSel = n.id === selectedNodeId || n.id === pendingStartNodeId;
        const nr = solved.ok ? solved.nodeResults[n.id] : undefined;
        const visAngle = getSupportVisualAngle(n);
        const radSup = (visAngle * Math.PI) / 180;
        const rotKnobX = px + 32 * Math.sin(radSup);
        const rotKnobY = py + 32 * Math.cos(radSup);

        return (
          <g key={n.id}>
            {/* Interactive Support Symbol (grab body to move position, click with Eraser to remove support) */}
            {n.support !== 'free' && (
              <g
                onPointerDown={(e) => handleSupportPointerDown(e, n)}
                onClick={(e) => handleSupportClick(e, n)}
                className={tool === 'select' ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}
              >
                <SupportGraphic support={n.support} px={px} py={py} angleDeg={visAngle} />
              </g>
            )}

            {/* Direct Support Rotation Handle on selected supported node */}
            {n.support !== 'free' &&
              (isSel || (activeDragKind === 'rotate_support' && n.id === selectedNodeId)) &&
              tool === 'select' && (
                <g>
                  <line
                    x1={px + 15 * Math.sin(radSup)}
                    y1={py + 15 * Math.cos(radSup)}
                    x2={rotKnobX}
                    y2={rotKnobY}
                    className="stroke-amber-500/85 pointer-events-none"
                    strokeWidth="1.6"
                    strokeDasharray="2 2"
                  />
                  <circle
                    cx={rotKnobX}
                    cy={rotKnobY}
                    r="20"
                    fill="transparent"
                    className="cursor-grab active:cursor-grabbing"
                    onPointerDown={(e) => {
                      if (activePointersRef.current.size >= 2) return;
                      e.stopPropagation();
                      setSelectedNodeId(n.id);
                      setSelectedMemberId('');
                      dragInfoRef.current = { kind: 'rotate_support', nodeId: n.id, moved: false };
                      setActiveDragKind('rotate_support');
                    }}
                  />
                  <circle
                    cx={rotKnobX}
                    cy={rotKnobY}
                    r="5.6"
                    className="fill-amber-500 stroke-white dark:stroke-slate-900 pointer-events-none"
                    strokeWidth="1.6"
                  />
                  {activeDragKind === 'rotate_support' && (
                    <SvgBadge
                      x={rotKnobX + 18 * Math.sin(radSup)}
                      y={rotKnobY + 16 * Math.cos(radSup)}
                      text={`${visAngle}°`}
                      textClass="fill-amber-700 dark:fill-amber-300"
                    />
                  )}
                </g>
              )}

            {/* Node Dot (grab center dot to move node coordinates) */}
            <g
              onPointerDown={(e) => handleNodePointerDown(e, n)}
              onDoubleClick={(e) => handleNodeDoubleClick(e, n)}
              onClick={(e) => handleNodeClick(e, n.id)}
              className={tool === 'select' ? 'cursor-move' : 'cursor-pointer'}
            >
              <circle cx={px} cy={py} r="22" fill="transparent" />
              <circle
                cx={px}
                cy={py}
                r={isSel ? 7.2 : 5.6}
                className={
                  isSel
                    ? 'fill-amber-500 stroke-white dark:stroke-slate-900'
                    : 'fill-teal-700 dark:fill-teal-400 stroke-white dark:stroke-slate-900'
                }
                strokeWidth="2"
              />
              <text
                x={px + 10}
                y={py - 9}
                direction="ltr"
                strokeWidth="3.2"
                strokeLinejoin="round"
                className="fill-slate-800 dark:fill-slate-100 stroke-white/95 dark:stroke-[#0B1216]/95 [paint-order:stroke] font-mono-tabular text-[12px] font-bold pointer-events-none"
              >
                {n.label}
              </text>
            </g>

            {/* Interactive Nodal Fx (clickable with Eraser) */}
            {showLoads &&
              Math.abs(n.fx_kN) > 1e-3 &&
              (() => {
                const dir = n.fx_kN > 0 ? 1 : -1;
                const lenF = Math.max(22, Math.min(40, Math.abs(n.fx_kN) * 0.65 + 14));
                const startX = px - dir * lenF;
                const endX = px - dir * 7;
                return (
                  <g
                    className={`stroke-rose-600 dark:stroke-rose-400 fill-rose-600 dark:fill-rose-400 ${
                      tool === 'delete_item' ? 'cursor-pointer' : ''
                    }`}
                    onClick={(e) => {
                      if (tool === 'delete_item') {
                        e.stopPropagation();
                        updateNode(n.id, { fx_kN: 0 });
                      }
                    }}
                  >
                    <line x1={startX} y1={py} x2={endX} y2={py} stroke="transparent" strokeWidth="20" />
                    <line x1={startX} y1={py} x2={endX} y2={py} strokeWidth="2.1" className="pointer-events-none" />
                    <polygon
                      points={`${endX - dir * 5},${py - 3.2} ${endX - dir * 5},${py + 3.2} ${endX},${py}`}
                      className="pointer-events-none"
                    />
                    {tool === 'select' && (
                      <>
                        <circle
                          cx={startX}
                          cy={py}
                          r="20"
                          fill="transparent"
                          stroke="none"
                          className="cursor-ew-resize"
                          onPointerDown={(e) => {
                            if (activePointersRef.current.size >= 2) return;
                            e.stopPropagation();
                            setSelectedNodeId(n.id);
                            setSelectedMemberId('');
                            dragInfoRef.current = {
                              kind: 'scale_node_fx',
                              nodeId: n.id,
                              startClientY: e.clientY,
                              origVal: n.fx_kN,
                              moved: false,
                            };
                            setActiveDragKind('scale_node_fx');
                          }}
                        />
                        <circle
                          cx={startX}
                          cy={py}
                          r="4.5"
                          className="fill-rose-500 stroke-white dark:stroke-slate-900 pointer-events-none"
                          strokeWidth="1.4"
                        />
                      </>
                    )}
                  </g>
                );
              })()}

            {/* Interactive Nodal Fy (clickable with Eraser) */}
            {showLoads &&
              Math.abs(n.fy_kN) > 1e-3 &&
              (() => {
                const down = n.fy_kN < 0;
                const lenF = Math.max(22, Math.min(40, Math.abs(n.fy_kN) * 0.65 + 14));
                const startY = down ? py - lenF : py + lenF;
                const endY = down ? py - 7 : py + 7;
                return (
                  <g
                    className={`stroke-rose-600 dark:stroke-rose-400 fill-rose-600 dark:fill-rose-400 ${
                      tool === 'delete_item' ? 'cursor-pointer' : ''
                    }`}
                    onClick={(e) => {
                      if (tool === 'delete_item') {
                        e.stopPropagation();
                        updateNode(n.id, { fy_kN: 0 });
                      }
                    }}
                  >
                    <line x1={px} y1={startY} x2={px} y2={endY} stroke="transparent" strokeWidth="20" />
                    <line x1={px} y1={startY} x2={px} y2={endY} strokeWidth="2.1" className="pointer-events-none" />
                    <polygon
                      points={`${px - 3.2},${endY + (down ? -5 : 5)} ${px + 3.2},${endY + (down ? -5 : 5)} ${px},${endY}`}
                      className="pointer-events-none"
                    />
                    {tool === 'select' && (
                      <>
                        <circle
                          cx={px}
                          cy={startY}
                          r="20"
                          fill="transparent"
                          stroke="none"
                          className="cursor-ns-resize"
                          onPointerDown={(e) => {
                            if (activePointersRef.current.size >= 2) return;
                            e.stopPropagation();
                            setSelectedNodeId(n.id);
                            setSelectedMemberId('');
                            dragInfoRef.current = {
                              kind: 'scale_node_fy',
                              nodeId: n.id,
                              startClientY: e.clientY,
                              origVal: n.fy_kN,
                              moved: false,
                            };
                            setActiveDragKind('scale_node_fy');
                          }}
                        />
                        <circle
                          cx={px}
                          cy={startY}
                          r="4.5"
                          className="fill-rose-500 stroke-white dark:stroke-slate-900 pointer-events-none"
                          strokeWidth="1.4"
                        />
                      </>
                    )}
                  </g>
                );
              })()}

            {/* Interactive Nodal Mz (clickable with Eraser) */}
            {showLoads && Math.abs(n.mz_kNm) > 1e-3 && (
              <g
                className={`stroke-violet-600 dark:stroke-violet-400 text-violet-600 dark:text-violet-400 ${
                  tool === 'delete_item' ? 'cursor-pointer' : ''
                }`}
                onClick={(e) => {
                  if (tool === 'delete_item') {
                    e.stopPropagation();
                    updateNode(n.id, { mz_kNm: 0 });
                  }
                }}
              >
                <circle cx={px} cy={py} r="22" fill="transparent" stroke="none" />
                <MomentArrowGraphic cx={px} cy={py} r={12.5} val={n.mz_kNm} strokeWidth="1.9" />
                {tool === 'select' && (
                  <>
                    <circle
                      cx={px}
                      cy={py - 12.5}
                      r="20"
                      fill="transparent"
                      stroke="none"
                      className="cursor-ns-resize"
                      onPointerDown={(e) => {
                        if (activePointersRef.current.size >= 2) return;
                        e.stopPropagation();
                        setSelectedNodeId(n.id);
                        setSelectedMemberId('');
                        dragInfoRef.current = {
                          kind: 'scale_node_mz',
                          nodeId: n.id,
                          startClientY: e.clientY,
                          origVal: n.mz_kNm,
                          moved: false,
                        };
                        setActiveDragKind('scale_node_mz');
                      }}
                    />
                    <circle
                      cx={px}
                      cy={py - 12.5}
                      r="4.5"
                      className="fill-violet-600 stroke-white dark:stroke-slate-900 pointer-events-none"
                      strokeWidth="1.4"
                    />
                  </>
                )}
              </g>
            )}

            {/* Crisp Support Reaction Vectors (Rx, Ry, Rmz) */}
            {solved.ok && nr && showReactions && n.support !== 'free' && (
              <g className="pointer-events-none stroke-emerald-600 dark:stroke-emerald-400 fill-emerald-600 dark:fill-emerald-400">
                {Math.abs(nr.ry_kN) > 0.05 &&
                  (() => {
                    const up = nr.ry_kN > 0;
                    const yTop = py + 20;
                    const yBot = py + 41;
                    const tipY = up ? yTop : yBot;
                    const tailY = up ? yBot : yTop;
                    const dirY = up ? -1 : 1;
                    return (
                      <g>
                        <line x1={px} y1={tailY} x2={px} y2={tipY - dirY * 3} strokeWidth="2" />
                        <polygon
                          points={`${px},${tipY} ${px - 3.2},${tipY - dirY * 5} ${px + 3.2},${tipY - dirY * 5}`}
                          stroke="none"
                        />
                      </g>
                    );
                  })()}

                {Math.abs(nr.rx_kN) > 0.05 &&
                  (() => {
                    const dirX = nr.rx_kN > 0 ? 1 : -1;
                    const xInner = n.support === 'roller_x' ? px - 22 : px - 14;
                    const xOuter = xInner - 21;
                    const tipX = dirX > 0 ? xInner : xOuter;
                    const tailX = dirX > 0 ? xOuter : xInner;
                    return (
                      <g>
                        <line x1={tailX} y1={py + 6} x2={tipX - dirX * 3} y2={py + 6} strokeWidth="2" />
                        <polygon
                          points={`${tipX},${py + 6} ${tipX - dirX * 5},${py + 2.8} ${tipX - dirX * 5},${py + 9.2}`}
                          stroke="none"
                        />
                      </g>
                    );
                  })()}

                {Math.abs(nr.rmz_kNm) > 0.05 && (
                  <g>
                    <path
                      d={`M ${px - 15},${py - 2} A 11 11 0 0 1 ${px - 5},${py - 14}`}
                      fill="none"
                      strokeWidth="1.8"
                    />
                    <polygon
                      points={
                        nr.rmz_kNm >= 0
                          ? `${px - 15},${py - 1} ${px - 17.5},${py - 5.5} ${px - 12},${py - 4.5}`
                          : `${px - 4},${py - 14} ${px - 8.5},${py - 16.5} ${px - 7.5},${py - 11}`
                      }
                      stroke="none"
                    />
                  </g>
                )}
              </g>
            )}
          </g>
        );
      })}
    </>
  );
}
