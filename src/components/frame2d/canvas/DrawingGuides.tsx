import { SupportGraphic, SvgBadge } from './symbols';
import { useFrame } from '../FrameContext';

export function DrawingGuides() {
  const { bounds, hoverInfo, model, pendingStartNodeId, supportDragPreview, supportToolToType, tool } = useFrame();

  return (
    <>
      {' '}
      {/* Hover Snap Crosshair for Add/Draw */}
      {(tool === 'add_node' || tool === 'add_frame' || tool === 'add_truss') && hoverInfo && (
        <circle
          cx={bounds.toPxX(hoverInfo.wx)}
          cy={bounds.toPxY(hoverInfo.wy)}
          r={hoverInfo.snapNodeId || hoverInfo.memberSnap ? 9 : 6}
          className="fill-amber-400/25 stroke-amber-500 pointer-events-none"
          strokeWidth="1.6"
          strokeDasharray={hoverInfo.snapNodeId ? undefined : '2 2'}
        />
      )}
      {/* Hover Ghost Preview for Adding Supports Anywhere */}
      {(() => {
        const sup = supportToolToType(tool);
        if (!sup || sup === 'free' || !hoverInfo || supportDragPreview) return null;
        const px = bounds.toPxX(hoverInfo.wx);
        const py = bounds.toPxY(hoverInfo.wy);
        const ang = sup === 'roller_x' ? -90 : 0;
        return (
          <g className="pointer-events-none">
            <circle cx={px} cy={py} r="7" className="fill-amber-400/25 stroke-amber-500" strokeWidth="1.5" />
            <SupportGraphic support={sup} px={px} py={py} angleDeg={ang} ghost />
          </g>
        );
      })()}
      {/* Dragging Support Ghost Preview (Moving Support to Node, Member, or Grid) */}
      {supportDragPreview && (
        <g className="pointer-events-none">
          <circle
            cx={bounds.toPxX(supportDragPreview.wx)}
            cy={bounds.toPxY(supportDragPreview.wy)}
            r={supportDragPreview.snapNodeId ? 11 : 7}
            className="fill-amber-400/25 stroke-amber-500"
            strokeWidth="2"
            strokeDasharray="3 2"
          />
          <SupportGraphic
            support={supportDragPreview.support}
            px={bounds.toPxX(supportDragPreview.wx)}
            py={bounds.toPxY(supportDragPreview.wy)}
            angleDeg={supportDragPreview.angleDeg}
            ghost
          />
        </g>
      )}
      {/* Rubber-band preview when drawing Frame/Truss member */}
      {(tool === 'add_frame' || tool === 'add_truss') &&
        pendingStartNodeId &&
        hoverInfo &&
        (() => {
          const startN = model.nodes.find((n) => n.id === pendingStartNodeId);
          if (!startN) return null;
          const x1 = bounds.toPxX(startN.x);
          const y1 = bounds.toPxY(startN.y);
          const x2 = bounds.toPxX(hoverInfo.wx);
          const y2 = bounds.toPxY(hoverInfo.wy);
          const dist = Math.hypot(hoverInfo.wx - startN.x, hoverInfo.wy - startN.y);
          const ang = (Math.atan2(hoverInfo.wy - startN.y, hoverInfo.wx - startN.x) * 180) / Math.PI;
          return (
            <g className="pointer-events-none">
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className="stroke-amber-500"
                strokeWidth="2.4"
                strokeDasharray={tool === 'add_truss' ? '5 3' : '6 4'}
              />
              <SvgBadge
                x={(x1 + x2) / 2}
                y={(y1 + y2) / 2 - 14}
                text={`L=${dist.toFixed(2)}m (${ang.toFixed(0)}°)`}
                textClass="fill-amber-700 dark:fill-amber-300"
              />
            </g>
          );
        })()}
    </>
  );
}
