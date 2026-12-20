import { getSupportVisualAngle } from './geometry';
import { useFrame } from '../FrameContext';
import { GridLayer } from './GridLayer';
import { DrawingGuides } from './DrawingGuides';
import { DiagramLayer } from './DiagramLayer';
import { MemberLayer } from './MemberLayer';
import { NodeLayer } from './NodeLayer';
import { ValueLabels } from './ValueLabels';
import { LoadPreview } from './LoadPreview';

export function FrameCanvas() {
  const {
    activeDragKind,
    activeNode,
    fa,
    handleSvgClick,
    handleSvgPointerDown,
    handleSvgPointerDownCapture,
    handleSvgPointerMove,
    hoverInfo,
    isLoadMenuActive,
    isSupportMenuActive,
    pendingStartNodeId,
    setHoverInfo,
    svgH,
    svgRef,
    svgW,
    tool,
    uiLang,
    viewportStageRef,
  } = useFrame();

  return (
    <>
      <div data-frame-canvas="" ref={viewportStageRef}>
        <svg
          ref={svgRef}
          direction="ltr"
          viewBox={`0 0 ${svgW} ${svgH}`}
          preserveAspectRatio="xMidYMid meet"
          aria-label={fa ? 'بوم طراحی سازه' : 'Structural model canvas'}
          tabIndex={0}
          onPointerDownCapture={(e) => {
            e.currentTarget.focus({ preventScroll: true });
            handleSvgPointerDownCapture(e);
          }}
          onPointerDown={handleSvgPointerDown}
          onPointerMove={handleSvgPointerMove}
          onPointerLeave={() => setHoverInfo(null)}
          onClick={handleSvgClick}
          className={`w-full block select-none touch-none h-auto [direction:ltr] ${
            tool === 'add_node' ||
            tool === 'add_frame' ||
            tool === 'add_truss' ||
            tool === 'delete_item' ||
            isSupportMenuActive ||
            isLoadMenuActive
              ? 'cursor-crosshair'
              : tool === 'pan' || activeDragKind === 'pan'
                ? 'cursor-grabbing'
                : 'cursor-default'
          }`}
        >
          <GridLayer />
          <DrawingGuides />
          <DiagramLayer />
          <MemberLayer />
          <NodeLayer />
          <ValueLabels />
          <LoadPreview />
        </svg>

        {/* Live Touch Drag HUD Pill (above finger during drags & draws) */}
        {(activeDragKind || pendingStartNodeId) && (
          <div
            dir="ltr"
            className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-full bg-slate-900/90 dark:bg-slate-100/95 text-white dark:text-slate-900 font-mono-tabular text-[11px] font-bold shadow-lg flex items-center gap-2 whitespace-nowrap"
          >
            <span>
              {pendingStartNodeId
                ? uiLang === 'fa'
                  ? 'انتخاب گره دوم برای اتصال عضو'
                  : 'Tap end node / grid to finish member'
                : activeDragKind === 'rotate_support' && activeNode
                  ? `${getSupportVisualAngle(activeNode)}°`
                  : activeDragKind === 'pan'
                    ? uiLang === 'fa'
                      ? 'جابجایی بوم'
                      : 'Panning Canvas'
                    : hoverInfo
                      ? `X=${hoverInfo.wx.toFixed(2)}m · Y=${hoverInfo.wy.toFixed(2)}m`
                      : uiLang === 'fa'
                        ? 'در حال تنظیم...'
                        : 'Adjusting...'}
            </span>
          </div>
        )}
      </div>
    </>
  );
}
