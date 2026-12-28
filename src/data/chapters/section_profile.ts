export type Profile = 'I' | 'T' | 'U' | 'rect';
export function profileFor(key = ''): Profile {
  if (/m08_(03|11)_|m09_(04|06)_/.test(key)) return 'I';
  if (/m08_12_|m09_05_/.test(key)) return 'T';
  if (key.includes('m08_13_')) return 'U';
  return 'rect';
}

// Non-overlapping rectangles. Heights are measured from the bottom face.
// A U opens upward. Flange/web junctions have distinct one-sided shear values.
export function sectionProfile({ b, h, tf = 16, tw = 10 }: Record<string, number>, profile: Profile) {
  const rect = (x: number, bottom: number, width: number, depth: number) => ({
    x,
    bottom,
    width,
    depth,
    center: bottom + depth / 2,
    area: width * depth,
  });
  const pieces =
    profile === 'I'
      ? [rect(0, 0, b, tf), rect(0, tf, tw, h - 2 * tf), rect(0, h - tf, b, tf)]
      : profile === 'T'
        ? [rect(0, 0, tw, h - tf), rect(0, h - tf, b, tf)]
        : profile === 'U'
          ? [rect(0, 0, b, tf), rect((tw - b) / 2, tf, tw, h - tf), rect((b - tw) / 2, tf, tw, h - tf)]
          : [rect(0, 0, b, h)];
  const area = pieces.reduce((s, z) => s + z.area, 0);
  const centroid = pieces.reduce((s, z) => s + z.area * z.center, 0) / area;
  const I = pieces.reduce((s, z) => s + z.area * (z.depth ** 2 / 12 + (z.center - centroid) ** 2), 0);
  const c = Math.max(centroid, h - centroid);
  // First moment of the material above the horizontal cut.
  function Q(y: number) {
    return pieces.reduce((s, z) => {
      const top = z.bottom + z.depth,
        base = Math.max(y, z.bottom);
      return top <= base ? s : s + z.width * (top - base) * ((top + base) / 2 - centroid);
    }, 0);
  }
  const layers = pieces
    .filter((z, i) => profile !== 'U' || i !== 2)
    .map((z) => ({ ...z, width: profile === 'U' && z.bottom === tf ? 2 * tw : z.width }));
  const widthAt = (y: number) =>
    layers.find((z) => y < z.bottom + z.depth)?.width ?? layers[layers.length - 1].width;
  // Jourawski shear, averaged across the local width of each layer.
  const peakShear = Math.max(
    ...layers.map((z) => Q(Math.max(z.bottom, Math.min(z.bottom + z.depth, centroid))) / (I * z.width)),
  );
  function ratio(y: number, shear: boolean, width = widthAt(y)) {
    return shear ? Q(y) / (width * I * peakShear) : (centroid - y) / c;
  }
  return { pieces, layers, centroid, c, area, I, peakShear, ratio };
}
