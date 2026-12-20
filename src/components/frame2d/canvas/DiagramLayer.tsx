import { useFrame } from '../FrameContext';

export function DiagramLayer() {
  const { DIAG_MAX_PX, activeDiagram, bounds, deformPxFactor, maxValForOverlay, model, solved } = useFrame();

  return (
    <>
      {' '}
      {/* Internal Force Diagrams (BMD / SFD / AFD) */}
      {solved.ok &&
        (activeDiagram === 'bmd' || activeDiagram === 'sfd' || activeDiagram === 'afd') &&
        solved.memberResults.map((mr) => {
          const n1 = model.nodes.find((n) => n.id === mr.startId);
          const n2 = model.nodes.find((n) => n.id === mr.endId);
          if (!n1 || !n2 || mr.stations.length < 2) return null;

          const angle = (mr.angleDeg * Math.PI) / 180;
          const nxScreen = -Math.sin(angle);
          const nyScreen = -Math.cos(angle);
          const signFlip = activeDiagram === 'bmd' ? -1 : 1;

          const pts: string[] = [];
          pts.push(`${bounds.toPxX(n1.x).toFixed(1)},${bounds.toPxY(n1.y).toFixed(1)}`);

          let peakVal = 0;

          mr.stations.forEach((st) => {
            const val = activeDiagram === 'bmd' ? st.M_kNm : activeDiagram === 'sfd' ? st.V_kN : st.N_kN;
            const offset = (val / maxValForOverlay) * DIAG_MAX_PX * signFlip;
            const sx = bounds.toPxX(st.x) + nxScreen * offset;
            const sy = bounds.toPxY(st.y) + nyScreen * offset;
            pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
            if (Math.abs(val) >= Math.abs(peakVal)) {
              peakVal = val;
            }
          });
          pts.push(`${bounds.toPxX(n2.x).toFixed(1)},${bounds.toPxY(n2.y).toFixed(1)}`);

          const strokeCls =
            activeDiagram === 'bmd'
              ? 'stroke-rose-600 dark:stroke-rose-400 fill-rose-500/18'
              : activeDiagram === 'sfd'
                ? 'stroke-sky-600 dark:stroke-sky-400 fill-sky-500/18'
                : peakVal >= 0
                  ? 'stroke-teal-700 dark:stroke-teal-400 fill-teal-500/18'
                  : 'stroke-amber-600 dark:stroke-amber-400 fill-amber-500/18';

          return (
            <g key={`diag-${mr.memberId}`} className="pointer-events-none">
              <polygon points={pts.join(' ')} className={strokeCls} strokeWidth="1.7" />
            </g>
          );
        })}
      {/* Deformed Shape Curve */}
      {solved.ok &&
        activeDiagram === 'deformed' &&
        solved.memberResults.map((mr) => {
          const pts = mr.stations
            .map((st) => {
              const sx = bounds.toPxX(st.x) + st.dx_m * 1000 * deformPxFactor;
              const sy = bounds.toPxY(st.y) - st.dy_m * 1000 * deformPxFactor;
              return `${sx.toFixed(1)},${sy.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polyline
              key={`def-${mr.memberId}`}
              points={pts}
              fill="none"
              className="stroke-rose-600 dark:stroke-rose-400 pointer-events-none"
              strokeWidth="2.6"
            />
          );
        })}
    </>
  );
}
