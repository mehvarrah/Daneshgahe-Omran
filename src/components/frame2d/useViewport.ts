import { useEffect, useLayoutEffect, useMemo } from 'react';
import { computeFitCamera } from './canvas/geometry';
import type { FrameState } from './useFrameState';

export function useViewport(state: FrameState) {
  const {
    activeDiagram,
    camera,
    expanded,
    isAnimating,
    lastViewport,
    liveRef,
    model,
    narrow,
    setAnimPhase,
    setCamera,
    setIsAnimating,
    setIsExpanded,
    setNormalStageSize,
    svgH,
    svgW,
    viewportStageRef,
    workspaceRef,
  } = state;
  // Keep the SVG and its pointer coordinates on the same scale in both layouts.
  useLayoutEffect(() => {
    const overflow = document.body.style.overflow;
    if (expanded) document.body.style.overflow = 'hidden';
    const measureNormal = () => {
      const el = viewportStageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // A hidden design pane has no usable dimensions. Keep its camera while editing.
      if (!rect.width) return;
      const cw = Math.round(rect.width);
      const nextW = Math.max(320, cw);
      // Reserve space for the actual wrapped toolbars, including mobile safe areas.
      const workspace = workspaceRef.current;
      const top = rect.top + (workspace?.scrollTop ?? 0);
      const footer = el.nextElementSibling?.getBoundingClientRect().height ?? 0;
      const inset = expanded && workspace ? parseFloat(getComputedStyle(workspace).paddingBottom) : 0;
      const nextH = expanded
        ? Math.max(216, Math.floor(window.innerHeight - top - footer - inset - 24))
        : narrow
          ? Math.min(490, Math.max(330, cw - 15))
          : Math.min(700, Math.max(354, window.innerHeight - 354));
      setNormalStageSize((prev) => (prev.w === nextW && prev.h === nextH ? prev : { w: nextW, h: nextH }));
      const previous = lastViewport.current;
      const nodes = liveRef.current.model.nodes;
      if (previous.w !== nextW) {
        setCamera(computeFitCamera(nodes, nextW, nextH));
      } else if (previous.h !== nextH) {
        // Keep manual zoom and pan when browser chrome or the keyboard changes height.
        const fit = computeFitCamera(nodes, previous.w, previous.h);
        setCamera((cam) =>
          cam.pxPerM === fit.pxPerM && cam.cx === fit.cx && cam.cy === fit.cy
            ? computeFitCamera(nodes, nextW, nextH)
            : cam
        );
      }
      lastViewport.current = { w: nextW, h: nextH };
    };

    measureNormal();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && viewportStageRef.current) {
      ro = new ResizeObserver(() => measureNormal());
      const canvas = viewportStageRef.current;
      ro.observe(canvas);
      if (expanded) {
        if (canvas.previousElementSibling) ro.observe(canvas.previousElementSibling);
        if (canvas.nextElementSibling) ro.observe(canvas.nextElementSibling);
      }
    }
    const onResize = () => measureNormal();
    window.addEventListener('resize', onResize);
    return () => {
      if (expanded) document.body.style.overflow = overflow;
      ro?.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [expanded, narrow]);
  // Animation loop for Deformed shape
  useEffect(() => {
    if (!isAnimating || activeDiagram !== 'deformed') {
      setAnimPhase(1);
      return;
    }
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setIsAnimating(false);
      setAnimPhase(1);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const s = 0.5 + 0.5 * Math.sin(((now - t0) / 1000) * 3.1);
      setAnimPhase(s);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isAnimating, activeDiagram]);

  const bounds = useMemo(() => {
    const { cx, cy, pxPerM } = camera;
    return {
      cx,
      cy,
      pxPerM,
      toPxX: (wx: number) => svgW / 2 + (wx - cx) * pxPerM,
      toPxY: (wy: number) => svgH / 2 - (wy - cy) * pxPerM,
      toWorldX: (px: number) => cx + (px - svgW / 2) / pxPerM,
      toWorldY: (py: number) => cy - (py - svgH / 2) / pxPerM,
    };
  }, [camera, svgW, svgH]);
  const fitCamera = useMemo(() => computeFitCamera(model.nodes, svgW, svgH), [model.nodes, svgW, svgH]);
  const zoomPct = Math.round((camera.pxPerM / Math.max(1, fitCamera.pxPerM)) * 100);

  const handleZoomBy = (factor: number) => {
    setCamera((prev) => ({
      ...prev,
      pxPerM: Math.max(1, Math.min(220, prev.pxPerM * factor)),
    }));
  };

  const handleFitView = () => {
    setCamera(computeFitCamera(model.nodes, svgW, svgH));
  };

  const toggleFullscreen = () => setIsExpanded((value) => !value);

  return { bounds, fitCamera, zoomPct, handleZoomBy, handleFitView, toggleFullscreen };
}
export type Viewport = ReturnType<typeof useViewport>;
