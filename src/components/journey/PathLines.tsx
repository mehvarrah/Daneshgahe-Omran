// Adapted from Sprigo (ozerozdas/sprigo@234e988), © 2026 Mehmet Özer Özdaş.
// MIT license in docs/licenses/Sprigo-MIT.txt.
import { useLayoutEffect, useRef, useState } from 'react';

// Dashed winding connector between lesson nodes (same curve as the design).
// Measure pin centers again if the language, font metrics or layout change.
export function PathLines({ language }: { language: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const [geo, setGeo] = useState<{ w: number; h: number; d: string } | null>(null);
  useLayoutEffect(() => {
    const el = svg.current!.parentElement!;
    const measure = () => {
      const btns = [...el.querySelectorAll(".trip-pin")];
      if (btns.length < 2) return setGeo(null);
      const pr = el.getBoundingClientRect();
      const pts = btns.map((b) => { const r = b.getBoundingClientRect(); return [r.left - pr.left + r.width / 2, r.top - pr.top + r.height / 2]; });
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2;
        d += ` C ${x0} ${my}, ${x1} ${my}, ${x1} ${y1}`;
      }
      setGeo({ w: pr.width, h: pr.height, d });
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [language]);
  return (
    <svg ref={svg} className="trip-line" aria-hidden="true" width={geo?.w} height={geo?.h} viewBox={geo ? `0 0 ${geo.w} ${geo.h}` : undefined}>
      {geo && <path d={geo.d} fill="none" strokeWidth={6} strokeLinecap="round" strokeDasharray="1 14" />}
    </svg>
  );
}
