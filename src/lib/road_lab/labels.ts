export type Rect = { left: number; top: number; right: number; bottom: number };

// Find the nearest free 44 px target. Include the edges of earlier targets and the camera toolbar.
export function labelPosition(x: number, y: number, width: number, height: number, occupied: Rect[]) {
  const inset = 24;
  const xs = [Math.max(inset, Math.min(x, width - inset))];
  const ys = [Math.max(inset, Math.min(y, height - inset))];
  for (const rect of occupied) {
    xs.push(rect.left - inset, rect.right + inset);
    ys.push(rect.top - inset, rect.bottom + inset);
  }
  let best = Infinity;
  let result = { x: xs[0], y: ys[0] };
  for (const a of xs)
    for (const b of ys) {
      if (a < inset || a > width - inset || b < inset || b > height - inset) continue;
      const distance = (x - a) ** 2 + (y - b) ** 2;
      if (
        distance >= best ||
        occupied.some((r) => a > r.left - inset && a < r.right + inset && b > r.top - inset && b < r.bottom + inset)
      )
        continue;
      result = { x: a, y: b };
      best = distance;
    }
  return result;
}
