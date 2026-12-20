import { useMemo } from 'react';
import { useFrame } from '../FrameContext';

export function GridLayer() {
  const { bounds, camera, svgH, svgW } = useFrame();
  // Dynamic numbered axis grid based on camera scale
  const gridLines = useMemo(() => {
    const step =
      camera.pxPerM >= 42
        ? 1
        : camera.pxPerM >= 18
          ? 2
          : camera.pxPerM >= 8
            ? 5
            : camera.pxPerM >= 4
              ? 10
              : camera.pxPerM >= 2
                ? 20
                : 50;
    const minWorldX = bounds.toWorldX(0);
    const maxWorldX = bounds.toWorldX(svgW);
    const minWorldY = bounds.toWorldY(svgH);
    const maxWorldY = bounds.toWorldY(0);
    const gx0 = Math.floor(minWorldX / step) * step;
    const gx1 = Math.ceil(maxWorldX / step) * step;
    const gy0 = Math.floor(minWorldY / step) * step;
    const gy1 = Math.ceil(maxWorldY / step) * step;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let x = gx0; x <= gx1; x += step) xs.push(x);
    for (let y = gy0; y <= gy1; y += step) ys.push(y);
    return { xs, ys };
  }, [bounds, camera.pxPerM, svgW, svgH]);

  return (
    <>
      {' '}
      {/* Coordinate Grid & Axis Numbers (inspired by SW Frame 2D) */}
      <g className="stroke-slate-200/80 dark:stroke-slate-800/75 pointer-events-none" strokeWidth="1">
        {gridLines.xs.map((gx) => {
          const px = bounds.toPxX(gx);
          const isZero = Math.abs(gx) < 1e-6;
          return (
            <g key={`gx-${gx}`}>
              <line
                x1={px}
                y1={0}
                x2={px}
                y2={svgH}
                className={isZero ? 'stroke-slate-400/70 dark:stroke-slate-600/80' : undefined}
                strokeWidth={isZero ? 1.4 : 1}
              />
              {px > 26 && px < svgW - 70 && (
                <text
                  x={px + 3}
                  y={svgH - 7}
                  stroke="none"
                  className="fill-slate-400 dark:fill-slate-500 font-mono-tabular text-[10px]"
                >
                  {gx}
                </text>
              )}
            </g>
          );
        })}
        {gridLines.ys.map((gy) => {
          const py = bounds.toPxY(gy);
          const isZero = Math.abs(gy) < 1e-6;
          return (
            <g key={`gy-${gy}`}>
              <line
                x1={0}
                y1={py}
                x2={svgW}
                y2={py}
                className={isZero ? 'stroke-slate-400/70 dark:stroke-slate-600/80' : undefined}
                strokeWidth={isZero ? 1.4 : 1}
              />
              {py > 14 && py < svgH - 22 && (
                <text
                  x={6}
                  y={py - 3}
                  stroke="none"
                  className="fill-slate-400 dark:fill-slate-500 font-mono-tabular text-[10px]"
                >
                  {gy}
                </text>
              )}
            </g>
          );
        })}
      </g>
      {/* Coordinate Origin Triad Gizmo (Bottom-Left: Red Y, Blue X) */}
      <g className="pointer-events-none" transform={`translate(28, ${svgH - 26})`}>
        <line x1="0" y1="0" x2="0" y2="-22" stroke="#EF4444" strokeWidth="2" />
        <line x1="0" y1="0" x2="22" y2="0" stroke="#38BDF8" strokeWidth="2" />
        <text x="-3" y="-25" stroke="none" fill="#EF4444" className="font-mono-tabular text-[10px] font-bold">
          Y
        </text>
        <text x="25" y="3" stroke="none" fill="#38BDF8" className="font-mono-tabular text-[10px] font-bold">
          X
        </text>
      </g>
    </>
  );
}
