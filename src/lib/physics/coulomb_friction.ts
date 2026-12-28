/**
 * Pure DOM-free Coulomb dry-friction & Newton's 2nd Law engine
 * for horizontal crate motion with optional upward cable angle.
 *
 * Sign convention:
 *   +x: to the right (direction of positive pull T_x = T cos(theta))
 *   +y: upward (against gravity W = -m g)
 *
 * Model assumptions (stated explicitly to students):
 *   - Particle / non-tipping rigid block model on a flat rigid surface.
 *   - Amontons–Coulomb dry friction: |f_s| <= mu_s * N, |f_k| = mu_k * N (0 <= mu_k <= mu_s).
 *   - Valid only while contact holds (N = m g - T sin(theta) >= 0).
 */

export type FrictionRegime =
  | 'static_hold'
  | 'impending_limit'
  | 'kinetic_forward'
  | 'kinetic_backward'
  | 'frictionless_accel'
  | 'lift_off';

export type FrictionValidationError =
  | 'invalid_mass'
  | 'invalid_gravity'
  | 'invalid_mu'
  | 'mu_k_exceeds_mu_s'
  | 'invalid_pull'
  | 'invalid_angle'
  | 'invalid_velocity';

export interface CoulombFrictionInput {
  /** Mass m in kg (> 0). */
  massKg: number;
  /** Gravitational acceleration g in m/s^2 (> 0; standard 9.81). */
  g: number;
  /** Static friction coefficient mu_s (>= 0). */
  muS: number;
  /** Kinetic friction coefficient mu_k (0 <= mu_k <= mu_s). */
  muK: number;
  /** Cable pull magnitude T in N (>= 0). */
  pullN: number;
  /** Pull elevation angle theta in degrees above +x (0 to 90). */
  angleDeg: number;
  /** Current velocity v along +x in m/s. */
  v0: number;
}

export interface CoulombFrictionResult {
  valid: boolean;
  error?: FrictionValidationError;
  weightN: number;
  pullX: number;
  pullY: number;
  /** Raw mg - T*sin(theta) before clamping to 0. */
  rawNormalN: number;
  /** Effective normal contact force N >= 0. */
  normalN: number;
  hasContact: boolean;
  fStaticMaxN: number;
  fKineticN: number;
  /** Signed friction force along +x (N). */
  frictionSignedN: number;
  /** Magnitude of friction force (N). */
  frictionMagN: number;
  netForceX: number;
  accelMs2: number;
  regime: FrictionRegime;
  /** Time to come to rest under constant deceleration (s), or null if not stopping. */
  timeToStopS: number | null;
  /** Stopping distance (m), or null if not stopping. */
  stopDistanceM: number | null;
  /** Pull magnitude T at which lift-off begins (N) if sin(theta) > 0, else null. */
  liftOffPullN: number | null;
  /** Pull magnitude T for impending slip at the given angle theta (N). */
  impendingPullN: number | null;
}

export interface FrictionMotionState {
  tS: number;
  xM: number;
  vMs: number;
}

export interface FrictionCurvePoint {
  pullN: number;
  frictionMagN: number;
  regime: FrictionRegime;
}

const EPS_FORCE = 1e-6;
const EPS_VEL = 1e-7;

export const BENCHMARK_CRATE_BASE: CoulombFrictionInput = {
  massKg: 50,
  g: 9.81,
  muS: 0.4,
  muK: 0.3,
  pullN: 120,
  angleDeg: 0,
  v0: 0,
};

function isFiniteNum(v: number): boolean {
  return typeof v === 'number' && Number.isFinite(v);
}

function invalidResult(error: FrictionValidationError): CoulombFrictionResult {
  return {
    valid: false,
    error,
    weightN: 0,
    pullX: 0,
    pullY: 0,
    rawNormalN: 0,
    normalN: 0,
    hasContact: false,
    fStaticMaxN: 0,
    fKineticN: 0,
    frictionSignedN: 0,
    frictionMagN: 0,
    netForceX: 0,
    accelMs2: 0,
    regime: 'static_hold',
    timeToStopS: null,
    stopDistanceM: null,
    liftOffPullN: null,
    impendingPullN: null,
  };
}

export function evaluateCoulombFriction(input: CoulombFrictionInput): CoulombFrictionResult {
  const { massKg, g, muS, muK, pullN, angleDeg, v0 } = input;

  if (!isFiniteNum(massKg) || massKg <= 0) return invalidResult('invalid_mass');
  if (!isFiniteNum(g) || g <= 0) return invalidResult('invalid_gravity');
  if (!isFiniteNum(muS) || muS < 0 || !isFiniteNum(muK) || muK < 0) return invalidResult('invalid_mu');
  if (muK > muS + 1e-9) return invalidResult('mu_k_exceeds_mu_s');
  if (!isFiniteNum(pullN) || pullN < 0) return invalidResult('invalid_pull');
  if (!isFiniteNum(angleDeg) || angleDeg < 0 || angleDeg > 90) return invalidResult('invalid_angle');
  if (!isFiniteNum(v0)) return invalidResult('invalid_velocity');

  const rad = (angleDeg * Math.PI) / 180;
  const cosT = Math.cos(rad);
  const sinT = Math.sin(rad);

  const weightN = massKg * g;
  const pullX = pullN * cosT;
  const pullY = pullN * sinT;
  const rawNormalN = weightN - pullY;
  const liftOffPullN = sinT > 1e-9 ? weightN / sinT : null;
  const denom = cosT + muS * sinT;
  const impendingPullN = denom > 1e-9 ? (muS * weightN) / denom : null;

  if (rawNormalN < -EPS_FORCE) {
    return {
      valid: true,
      weightN,
      pullX,
      pullY,
      rawNormalN,
      normalN: 0,
      hasContact: false,
      fStaticMaxN: 0,
      fKineticN: 0,
      frictionSignedN: 0,
      frictionMagN: 0,
      netForceX: pullX,
      accelMs2: pullX / massKg,
      regime: 'lift_off',
      timeToStopS: null,
      stopDistanceM: null,
      liftOffPullN,
      impendingPullN,
    };
  }

  const normalN = Math.max(0, rawNormalN);
  const fStaticMaxN = muS * normalN;
  const fKineticN = muK * normalN;
  const frictionless = muS <= EPS_FORCE && muK <= EPS_FORCE;

  let frictionSignedN = 0;
  let regime: FrictionRegime = 'static_hold';

  if (frictionless) {
    frictionSignedN = 0;
    regime = Math.abs(pullX) <= EPS_FORCE && Math.abs(v0) <= EPS_VEL ? 'static_hold' : 'frictionless_accel';
  } else if (v0 > EPS_VEL) {
    // Moving forward (+x): kinetic friction opposes motion (-x).
    frictionSignedN = -fKineticN;
    regime = 'kinetic_forward';
  } else if (v0 < -EPS_VEL) {
    // Moving backward (-x): kinetic friction opposes motion (+x).
    frictionSignedN = fKineticN;
    regime = 'kinetic_backward';
  } else {
    // Currently at rest (v0 ≈ 0): check static equilibrium limit.
    if (Math.abs(pullX) < fStaticMaxN - EPS_FORCE) {
      frictionSignedN = -pullX;
      regime = 'static_hold';
    } else if (Math.abs(Math.abs(pullX) - fStaticMaxN) <= Math.max(EPS_FORCE, 1e-4 * fStaticMaxN)) {
      // Exact impending-slip boundary: static equilibrium is STILL possible (a = 0).
      frictionSignedN = -pullX;
      regime = 'impending_limit';
    } else {
      // Exceeds static limit: block breaks away in the direction of pullX.
      frictionSignedN = -Math.sign(pullX) * fKineticN;
      regime = pullX > 0 ? 'kinetic_forward' : 'kinetic_backward';
    }
  }

  const cleanFriction = Math.abs(frictionSignedN) <= 1e-12 ? 0 : frictionSignedN;
  const netForceX =
    regime === 'static_hold' || regime === 'impending_limit' ? 0 : pullX + cleanFriction;
  const accelMs2 = Math.abs(netForceX) <= 1e-12 ? 0 : netForceX / massKg;

  let timeToStopS: number | null = null;
  let stopDistanceM: number | null = null;
  if (Math.abs(v0) > EPS_VEL && v0 * accelMs2 < -1e-12) {
    timeToStopS = Math.abs(v0 / accelMs2);
    stopDistanceM = (v0 * v0) / (2 * Math.abs(accelMs2));
  }

  return {
    valid: true,
    weightN,
    pullX,
    pullY,
    rawNormalN,
    normalN,
    hasContact: true,
    fStaticMaxN,
    fKineticN,
    frictionSignedN: cleanFriction,
    frictionMagN: Math.abs(cleanFriction),
    netForceX,
    accelMs2,
    regime,
    timeToStopS,
    stopDistanceM,
    liftOffPullN,
    impendingPullN,
  };
}

/**
 * Advances motion by dtS with exact zero-velocity event detection.
 * Prevents the classic simulation bug where kinetic friction reverses a
 * decelerating block after it stops while |T_x| <= f_s,max.
 */
export function stepCoulombFriction(
  state: FrictionMotionState,
  input: Omit<CoulombFrictionInput, 'v0'>,
  dtS: number
): { state: FrictionMotionState; eval: CoulombFrictionResult; stoppedDuringStep: boolean } {
  if (!isFiniteNum(dtS) || dtS <= 0) {
    const evalNow = evaluateCoulombFriction({ ...input, v0: state.vMs });
    return { state, eval: evalNow, stoppedDuringStep: false };
  }

  const evalStart = evaluateCoulombFriction({ ...input, v0: state.vMs });
  if (!evalStart.valid) {
    return { state, eval: evalStart, stoppedDuringStep: false };
  }

  // Case 1: Block starts at rest and stays in equilibrium.
  if (evalStart.regime === 'static_hold' || evalStart.regime === 'impending_limit') {
    return {
      state: { tS: state.tS + dtS, xM: state.xM, vMs: 0 },
      eval: evalStart,
      stoppedDuringStep: false,
    };
  }

  // Case 2: Block is moving and will cross v = 0 inside this time step.
  if (evalStart.timeToStopS !== null && evalStart.timeToStopS <= dtS) {
    const tStop = evalStart.timeToStopS;
    const xAtStop = state.xM + state.vMs * tStop + 0.5 * evalStart.accelMs2 * tStop * tStop;
    const restEval = evaluateCoulombFriction({ ...input, v0: 0 });

    if (restEval.regime === 'static_hold' || restEval.regime === 'impending_limit') {
      // Static friction captures the block at rest; it does NOT reverse spontaneously.
      return {
        state: { tS: state.tS + dtS, xM: xAtStop, vMs: 0 },
        eval: restEval,
        stoppedDuringStep: true,
      };
    }

    // If |T_x| > mu_s * N, it breaks away in the pull direction for the remaining dt.
    const rem = dtS - tStop;
    const xEnd = xAtStop + 0.5 * restEval.accelMs2 * rem * rem;
    const vEnd = restEval.accelMs2 * rem;
    return {
      state: { tS: state.tS + dtS, xM: xEnd, vMs: vEnd },
      eval: evaluateCoulombFriction({ ...input, v0: vEnd }),
      stoppedDuringStep: true,
    };
  }

  // Case 3: Constant acceleration throughout the step.
  const xNext = state.xM + state.vMs * dtS + 0.5 * evalStart.accelMs2 * dtS * dtS;
  const vNext = state.vMs + evalStart.accelMs2 * dtS;
  return {
    state: { tS: state.tS + dtS, xM: xNext, vMs: vNext },
    eval: evaluateCoulombFriction({ ...input, v0: vNext }),
    stoppedDuringStep: false,
  };
}

/**
 * Generates f_mag(T) curve points directly from evaluateCoulombFriction
 * for a block starting from rest across T in [0, maxPullN].
 */
export function sampleFrictionCurve(
  input: Omit<CoulombFrictionInput, 'pullN' | 'v0'>,
  maxPullN = 320,
  steps = 48
): FrictionCurvePoint[] {
  const probe = evaluateCoulombFriction({ ...input, pullN: 0, v0: 0 });
  if (!probe.valid) return [];
  const capPull =
    probe.impendingPullN !== null && probe.impendingPullN < maxPullN
      ? probe.impendingPullN
      : null;

  const samplePulls = new Set<number>();
  for (let k = 0; k <= steps; k++) {
    samplePulls.add((k / steps) * maxPullN);
  }
  if (capPull !== null) {
    samplePulls.add(Math.max(0, capPull - 0.05));
    samplePulls.add(capPull);
    samplePulls.add(Math.min(maxPullN, capPull + 0.05));
  }

  return [...samplePulls]
    .sort((a, b) => a - b)
    .map((pullN) => {
      const r = evaluateCoulombFriction({ ...input, pullN, v0: 0 });
      return {
        pullN,
        frictionMagN: r.frictionMagN,
        regime: r.regime,
      };
    });
}
