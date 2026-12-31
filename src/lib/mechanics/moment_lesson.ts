import { computeVarignonMoment } from './statics_diagram_math';

export function pointMoment(x: number, y: number, fx: number, fy: number) {
  const { M_O_kNm: moment, forceMag_kN: force, leverArm_m: distance } = computeVarignonMoment(x, y, fx, fy);
  // H is the nearest point to O on A + tF. No direction exists for a zero force.
  const scale = force ? moment / (force * force) : 0;
  const foot = force ? { x: fy * scale, y: -fx * scale } : null;
  return { moment, force, foot, distance: foot ? distance : null, horizontal: -y * fx, vertical: x * fy };
}

export function coupleMoment(topFx: number, gap: number, originHeight: number) {
  const top = -(gap - originHeight) * topFx;
  const bottom = -originHeight * topFx;
  return { top, bottom, moment: -gap * topFx };
}

export type Triple = [number, number, number];

export function spatialMoment([x, y, z]: Triple, [fx, fy, fz]: Triple, axis: Triple) {
  const moment: Triple = [y * fz - z * fy, z * fx - x * fz, x * fy - y * fx];
  const length = Math.hypot(...axis);
  const projection = length ? moment.reduce((sum, m, i) => sum + m * axis[i], 0) / length : null;
  return { moment, projection, magnitude: Math.hypot(...moment) };
}
