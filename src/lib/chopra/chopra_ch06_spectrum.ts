import { EL_CENTRO_1940_NS_G, EL_CENTRO_DT, elCentroAgAt } from './chopra_ch01_lab_engine';
import { GRAVITY, solveSdofGroundMotion } from './chopra_dynamics_engine';

// Use only the 0–11 s NS excerpt in Appendix 6, with zero initial displacement and velocity.
// Linear interpolation gives at least 50 Newmark steps per cycle at the shortest period.
export const endTime = (EL_CENTRO_1940_NS_G.length - 1) * EL_CENTRO_DT;
const subdivisions = 10;
const dt = EL_CENTRO_DT / subdivisions;
const acceleration = Array.from(
  { length: (EL_CENTRO_1940_NS_G.length - 1) * subdivisions + 1 },
  (_, i) => elCentroAgAt(i * dt) * GRAVITY
);
export const periods = Array.from({ length: 59 }, (_, i) => (10 + i * 5) / 100);
export const dampingRatios = [0.02, 0.05, 0.1] as const;

export function spectrumPoint(period: number, damping: number, keepTrace = false) {
  if (
    !Number.isFinite(period) ||
    period < periods[0] ||
    period > periods[periods.length - 1] ||
    !Number.isFinite(damping) ||
    damping < 0 ||
    damping > 1
  ) {
    throw new RangeError('Choose a period between 0.1 and 3 s and a damping ratio between 0 and 1.');
  }
  const { u, peakU, peakV, peakATot } = solveSdofGroundMotion(period, damping, acceleration, dt);
  const omega = (2 * Math.PI) / period;
  const peakIndex = u.findIndex((value) => Math.abs(value) === peakU);
  const history: { x: number; y: number }[] = [];
  if (keepTrace) {
    // Preserve the actual extremum even when decimating for the SVG.
    u.forEach((value, i) => {
      if (i % 5 === 0 || i === peakIndex) history.push({ x: i * dt, y: value * 1000 });
    });
  }
  return {
    period,
    displacementMm: peakU * 1000,
    pseudoVelocity: omega * peakU,
    pseudoG: (omega ** 2 * peakU) / GRAVITY,
    absoluteG: peakATot / GRAVITY,
    peakVelocity: peakV,
    peakTime: peakIndex * dt,
    peakMm: u[peakIndex] * 1000,
    history,
  };
}

export function recordSpectrum(damping: number) {
  return periods.map((period) => spectrumPoint(period, damping));
}

// Rounded median Newmark–Hall factors for 5% damping in the chapter's water tank example.
// Only the three main branches are used. Short-period and long-period tails are excluded.
export const tankPeriods = [0.4, 0.8, 2, 5] as const;
const a = 2.12 * 0.4 * GRAVITY;
const v = 1.65 * 0.48;
const d = 1.39 * 0.36;
export const corners = { tc: (2 * Math.PI * v) / a, td: (2 * Math.PI * d) / v };

export function tankResponse(period: (typeof tankPeriods)[number]) {
  const omega = (2 * Math.PI) / period;
  const band = period < corners.tc ? 'acceleration' : period < corners.td ? 'velocity' : 'displacement';
  const pseudo = band === 'acceleration' ? a : band === 'velocity' ? omega * v : omega ** 2 * d;
  const shearKN = 150 * pseudo; // mass 150 t, height 12 m
  return {
    band,
    omega,
    displacementMm: (1000 * pseudo) / omega ** 2,
    pseudoG: pseudo / GRAVITY,
    shearKN,
    momentKNm: shearKN * 12,
  } as const;
}
