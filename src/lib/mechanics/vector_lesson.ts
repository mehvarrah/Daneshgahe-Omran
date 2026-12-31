import { computeVectorResultant2D } from './statics_diagram_math';

export type Point = [number, number];
export type Triple = [number, number, number];
export type Pull = { magnitude: number; angle: number };

const clean = (x: number) => Math.abs(x) < 1e-10 ? 0 : x;

export function components({ magnitude, angle }: Pull): Point {
  const rad = angle * Math.PI / 180;
  return [clean(magnitude * Math.cos(rad)), clean(magnitude * Math.sin(rad))];
}

// The teaching controls take one to three nonnegative magnitudes in kN.
export function planar(forces: Pull[]) {
  const [a, b, c] = forces;
  const { Rx_kN, Ry_kN } = computeVectorResultant2D(
    a.magnitude, a.angle, b?.magnitude ?? 0, b?.angle ?? 0, c?.magnitude, c?.angle
  );
  const x = clean(Rx_kN), y = clean(Ry_kN);
  const magnitude = Math.hypot(x, y);
  const angle = magnitude ? (Math.atan2(y, x) * 180 / Math.PI + 360) % 360 : null;
  const gap = b ? Math.abs(a.angle - b.angle) % 360 : 0;
  return {
    entries: forces.map(components), resultant: [x, y] as Point, magnitude, angle,
    included: Math.min(gap, 360 - gap), opposite: [-x, -y] as Point,
  };
}

function scale(v: Triple, factor: number): Triple {
  return [v[0] * factor, v[1] * factor, v[2] * factor];
}

// Offset is B − A in m. The rail runs along (3, 4, 0), or its reverse.
export function cable(offset: Triple, tension: number, reverseRail: boolean) {
  const length = Math.hypot(...offset);
  if (!length) return null;
  const unit = scale(offset, 1 / length);
  const force = scale(unit, tension);
  const rail = scale([3, 4, 0], reverseRail ? -.2 : .2);
  const scalar = clean(force[0] * rail[0] + force[1] * rail[1]);
  const parallel = scale(rail, scalar);
  const perpendicular = force.map((v, i) => v - parallel[i]) as Triple;
  return { length, unit, force, rail, scalar, parallel, perpendicular };
}
