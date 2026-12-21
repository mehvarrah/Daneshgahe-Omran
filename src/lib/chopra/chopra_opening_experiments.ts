import { computeSdofParams, evaluateViscousFreeVibration } from './chopra_ch02_physics';
import { computeHarmonicMetrics } from './chopra_ch03_textbook_physics';
import { evalRectangularPulseNorm } from './chopra_ch04_textbook_physics';

export const presets = {
  1: [40, 80, 160], // k (kN/m)
  2: [0, 5, 10], // damping (%)
  3: [0.5, 1, 1.5], // forcing frequency / natural frequency
  4: [0.25, 0.5, 1], // pulse duration (s)
} as const;
export type OpeningChapter = keyof typeof presets;

// A fixed three-second window and millimetre scale let students compare traces directly.
function trace(displacementMm: (time: number) => number, metric: number) {
  const points = Array.from({ length: 181 }, (_, i) => ({ time: i / 60, mm: displacementMm(i / 60) }));
  return { points, metric };
}

export function openingResponse(chapter: OpeningChapter, choice: 0 | 1 | 2) {
  const value = presets[chapter][choice];
  const omega = 2 * Math.PI; // Tn = 1 s in chapters 2–4.
  if (chapter === 1 || chapter === 2) {
    const params =
      chapter === 1
        ? computeSdofParams(1000, value * 1000, 0)
        : computeSdofParams(1, omega ** 2, 2 * omega * (value / 100));
    const mm = (time: number) => 1000 * evaluateViscousFreeVibration(params, 0.01, 0, time).u;
    return trace(mm, chapter === 1 ? params.Tn : mm(3));
  }
  if (chapter === 3) {
    // Steady state only. The static deflection under the force amplitude is 1 mm.
    const { Rd, phaseRad } = computeHarmonicMetrics(value, 0.05);
    return trace((time) => Rd * Math.sin(value * omega * time - phaseRad), Rd);
  }
  // Opposite steps separated by td. The free amplitude is 2 u_st |sin(ωn td / 2)|.
  return trace(
    (time) => 5 * evalRectangularPulseNorm(time, value, omega, 0),
    10 * Math.abs(Math.sin(Math.PI * value))
  );
}
