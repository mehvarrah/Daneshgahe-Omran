import { integrateLinearSdof, type NumericalMethodId } from './chopra_dynamics_engine';

// Free vibration from rest, m = 1 t, k = 4π² kN/m, u(0) = 10 mm, Tn = 1 s.
// Keep the observation window fixed so changing Δt changes only discretization error.
export const cycles = 3;
export const exactDisplacementMm = (time: number) => 10 * Math.cos(2 * Math.PI * time);

export function sampleResponse(method: NumericalMethodId, stepsPerCycle: number) {
  if (!Number.isInteger(stepsPerCycle) || stepsPerCycle < 3 || stepsPerCycle > 40) {
    throw new RangeError('Choose between 3 and 40 steps per cycle.');
  }
  const dt = 1 / stepsPerCycle;
  const response = integrateLinearSdof(1, 0, 4 * Math.PI ** 2, () => 0, dt, cycles, method, 0.01);
  const points = response.u.slice(0, cycles * stepsPerCycle + 1).map((u, i) => ({
    time: i * dt,
    mm: u * 1000,
  }));

  // For γ = 1/2 the undamped recurrence is u[i+1] + u[i-1] = 2 cos(θ) u[i].
  // β = 0 recovers the central difference formula. Outside the stability
  // interval θ is not a real phase angle, so no numerical period exists.
  const beta = method === 'central_diff' ? 0 : method === 'newmark_lin' ? 1 / 6 : 1 / 4;
  const omegaDt = 2 * Math.PI * dt;
  const cosTheta = 1 - omegaDt ** 2 / (2 * (1 + beta * omegaDt ** 2));
  const periodError = cosTheta <= -1 ? null : 100 * (omegaDt / Math.acos(cosTheta) - 1);
  return { dt, points, periodError };
}
