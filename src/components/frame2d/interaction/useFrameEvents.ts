import { useEffect, useEffectEvent } from 'react';
import { clientToSvgCoords } from '../canvas/geometry';
import type { Workspace } from '../useWorkspace';
import { movePointer } from './movePointer';
import { finishPointer } from './finishPointer';
import { frameKeyboard } from './frameKeyboard';

export function useFrameEvents(state: Workspace) {
  const {
    activePointersRef,
    dragInfoRef,
    liveRef,
    pinchRef,
    setActiveDragKind,
    setCamera,
    setLoadDragPreview,
    setSupportDragPreview,
    suppressClickRef,
    svgRef,
  } = state;
  const handleWinPointerMove = useEffectEvent((e: PointerEvent) => movePointer(state, e));
  const handleWinPointerUp = useEffectEvent((e: PointerEvent) => finishPointer(state, e));
  const handleKeyDown = useEffectEvent((e: KeyboardEvent) => frameKeyboard(state, e));
  useEffect(() => {
    const svgEl = svgRef.current;

    const handleWheel = (e: WheelEvent) => {
      if (!svgEl) return;
      // Preserve page scrolling until the user focuses the canvas.
      if (!e.ctrlKey && !e.metaKey && !svgEl.closest('[data-expanded="true"]') && document.activeElement !== svgEl)
        return;
      e.preventDefault();
      const curW = liveRef.current.svgW;
      const curH = liveRef.current.svgH;
      const { px, py } = clientToSvgCoords(svgEl, e.clientX, e.clientY, curW, curH);
      const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
      setCamera((prev) => {
        const nextPx = Math.max(1, Math.min(220, prev.pxPerM * factor));
        const wx = prev.cx + (px - curW / 2) / prev.pxPerM;
        const wy = prev.cy - (py - curH / 2) / prev.pxPerM;
        return {
          cx: wx - (px - curW / 2) / nextPx,
          cy: wy + (py - curH / 2) / nextPx,
          pxPerM: nextPx,
        };
      });
    };

    if (svgEl) {
      svgEl.addEventListener('wheel', handleWheel, { passive: false });
    }

    const handleWinPointerCancel = (e: PointerEvent) => {
      activePointersRef.current.delete(e.pointerId);
      if (activePointersRef.current.size < 2) {
        pinchRef.current = null;
      }
      dragInfoRef.current = null;
      setActiveDragKind(null);
      setSupportDragPreview(null);
      setLoadDragPreview(null);
      suppressClickRef.current = false;
    };

    window.addEventListener('pointermove', handleWinPointerMove);
    window.addEventListener('pointerup', handleWinPointerUp);
    window.addEventListener('pointercancel', handleWinPointerCancel);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      if (svgEl) svgEl.removeEventListener('wheel', handleWheel);
      window.removeEventListener('pointermove', handleWinPointerMove);
      window.removeEventListener('pointerup', handleWinPointerUp);
      window.removeEventListener('pointercancel', handleWinPointerCancel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
}
