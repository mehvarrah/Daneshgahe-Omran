/**
 * Pure, deterministic, unit-testable Civil Mathematical Modeling Engine
 * Powers Faculty 12 Virtual Lab 15 (lab_civil_modeling):
 *  1) Euler-Bernoulli Beam (4th-order BVP): Exact analytical vs. FDM numerical + Rayleigh-Ritz
 *  2) Trapezoidal Open Channel (Nonlinear Manning Equation): Newton-Raphson + Froude Similitude
 *  3) 1D Terzaghi Clay Consolidation (Parabolic PDE): Exact Fourier series vs. Crank-Nicolson FDM
 *
 * All default presets are explicitly hypothetical educational data ("داده آموزشی فرضی").
 */

export type CivilModelingTabId =
  | 'beam_modeling'
  | 'channel_modeling'
  | 'consolidation_modeling';

// ============================================================================
// Helper: Thomas Tridiagonal Solver (A x = d)
// ============================================================================
function solveTridiagonal(
  lower: number[],
  diag: number[],
  upper: number[],
  rhs: number[]
): number[] {
  const n = diag.length;
  if (n === 0) return [];
  if (n === 1) return [rhs[0] / diag[0]];

  const cPrime = new Array<number>(n).fill(0);
  const dPrime = new Array<number>(n).fill(0);

  cPrime[0] = upper[0] / diag[0];
  dPrime[0] = rhs[0] / diag[0];

  for (let i = 1; i < n; i++) {
    const m = diag[i] - lower[i] * cPrime[i - 1];
    cPrime[i] = i < n - 1 ? upper[i] / m : 0;
    dPrime[i] = (rhs[i] - lower[i] * dPrime[i - 1]) / m;
  }

  const x = new Array<number>(n).fill(0);
  x[n - 1] = dPrime[n - 1];
  for (let i = n - 2; i >= 0; i--) {
    x[i] = dPrime[i] - cPrime[i] * x[i + 1];
  }
  return x;
}

// ============================================================================
// MODEL 1: Euler-Bernoulli Simply Supported Beam (BVP: EI y'''' = w)
// ============================================================================
export interface BeamModelInput {
  spanL: number; // m (3..12)
  loadW: number; // kN/m (5..60)
  rigidityEI: number; // MN·m² (10..120) -> 1 MN·m² = 1000 kN·m²
  meshN: number; // number of FDM elements (4..24)
}

export interface BeamModelPoint {
  x: number; // m
  yExactMm: number; // mm (downward positive)
  yNumMm: number; // mm (FDM O(h^2))
  yRitzMm: number; // mm (1-term Rayleigh-Ritz)
  momentKnm: number; // kN·m
  shearKn: number; // kN
}

export interface BeamModelResult {
  input: BeamModelInput;
  points: BeamModelPoint[];
  maxDeflectionExactMm: number;
  maxDeflectionNumMm: number;
  maxDeflectionRitzMm: number;
  fdmRelErrorPct: number;
  ritzRelErrorPct: number;
  maxMomentKnm: number;
  maxShearKn: number;
  spanOverDelta: number;
  stepH: number;
  dimensionalCheckOk: boolean;
}

export function solveBeamModeling(raw: BeamModelInput): BeamModelResult {
  const spanL = Math.max(2, Math.min(20, raw.spanL));
  const loadW = Math.max(1, Math.min(200, raw.loadW));
  const rigidityEI = Math.max(2, Math.min(500, raw.rigidityEI)); // MN·m²
  const meshN = Math.max(4, Math.min(32, Math.round(raw.meshN)));

  // Convert EI from MN·m² to kN·m² for consistent kN & m SI units
  const eiKnm2 = rigidityEI * 1000;
  const h = spanL / meshN;

  // Solve EI y''(x) = -M(x) with y(0) = y(L) = 0 using 2nd-order central FDM
  // (y_{i-1} - 2 y_i + y_{i+1}) / h^2 = -M(x_i) / EI  =>  2 y_i - y_{i-1} - y_{i+1} = (h^2 / EI) M(x_i)
  const nInt = meshN - 1;
  const lower = new Array<number>(nInt).fill(-1);
  const diag = new Array<number>(nInt).fill(2);
  const upper = new Array<number>(nInt).fill(-1);
  const rhs = new Array<number>(nInt).fill(0);
  lower[0] = 0;
  upper[nInt - 1] = 0;

  for (let i = 1; i <= nInt; i++) {
    const x = i * h;
    const mVal = 0.5 * loadW * x * (spanL - x);
    rhs[i - 1] = (h * h * mVal) / eiKnm2; // meters (downward positive)
  }

  const yInteriorM = solveTridiagonal(lower, diag, upper, rhs);
  const yNumM = [0, ...yInteriorM, 0];

  const ritzAmpM = (4 * loadW * Math.pow(spanL, 4)) / (Math.pow(Math.PI, 5) * eiKnm2);

  const points: BeamModelPoint[] = [];
  for (let i = 0; i <= meshN; i++) {
    const x = i * h;
    const yExactM =
      (loadW * x * (Math.pow(spanL, 3) - 2 * spanL * x * x + Math.pow(x, 3))) /
      (24 * eiKnm2);
    const yRitzM = ritzAmpM * Math.sin((Math.PI * x) / spanL);
    const momentKnm = 0.5 * loadW * x * (spanL - x);
    const shearKn = loadW * (0.5 * spanL - x);
    points.push({
      x,
      yExactMm: yExactM * 1000,
      yNumMm: yNumM[i] * 1000,
      yRitzMm: yRitzM * 1000,
      momentKnm,
      shearKn,
    });
  }

  const maxDeflectionExactMm = ((5 * loadW * Math.pow(spanL, 4)) / (384 * eiKnm2)) * 1000;
  // Evaluate midspan numerical deflection (linear interpolation if meshN is odd)
  const midIdx = meshN / 2;
  const maxDeflectionNumMm = Number.isInteger(midIdx)
    ? points[midIdx].yNumMm
    : 0.5 * (points[Math.floor(midIdx)].yNumMm + points[Math.ceil(midIdx)].yNumMm);
  const maxDeflectionRitzMm = ritzAmpM * 1000;

  const fdmRelErrorPct =
    maxDeflectionExactMm > 1e-12
      ? (Math.abs(maxDeflectionNumMm - maxDeflectionExactMm) / maxDeflectionExactMm) * 100
      : 0;
  const ritzRelErrorPct =
    maxDeflectionExactMm > 1e-12
      ? (Math.abs(maxDeflectionRitzMm - maxDeflectionExactMm) / maxDeflectionExactMm) * 100
      : 0;

  const maxMomentKnm = (loadW * spanL * spanL) / 8;
  const maxShearKn = (loadW * spanL) / 2;
  const spanOverDelta = maxDeflectionExactMm > 1e-9 ? (spanL * 1000) / maxDeflectionExactMm : 9999;

  return {
    input: { spanL, loadW, rigidityEI, meshN },
    points,
    maxDeflectionExactMm,
    maxDeflectionNumMm,
    maxDeflectionRitzMm,
    fdmRelErrorPct,
    ritzRelErrorPct,
    maxMomentKnm,
    maxShearKn,
    spanOverDelta,
    stepH: h,
    dimensionalCheckOk: Number.isFinite(maxDeflectionExactMm) && maxDeflectionExactMm > 0,
  };
}

// ============================================================================
// MODEL 2: Trapezoidal Open Channel (Nonlinear Manning + Froude Similitude)
// ============================================================================
export interface ChannelModelInput {
  dischargeQ: number; // m³/s (2..60)
  bedWidthB: number; // m (1.5..10)
  sideSlopeZ: number; // H:V (0..2.5)
  bedSlopeS0: number; // m/m (0.0005..0.01)
  manningN: number; // s/m^(1/3) (0.012..0.035)
}

export interface ChannelNewtonIter {
  iter: number;
  y: number;
  qEst: number;
  residual: number;
}

export interface ChannelModelResult {
  input: ChannelModelInput;
  normalDepthY: number; // m
  criticalDepthYc: number; // m
  areaA: number; // m²
  wettedPerimeterP: number; // m
  hydraulicRadiusR: number; // m
  topWidthT: number; // m
  velocityV: number; // m/s
  froudeFr: number; // dimensionless
  regime: 'subcritical' | 'critical' | 'supercritical';
  specificEnergyE: number; // m
  modelScale1To25QmLs: number; // L/s under Froude 1:25 similitude
  iterations: ChannelNewtonIter[];
  converged: boolean;
}

const GRAVITY_G = 9.81;

function manningDischarge(
  y: number,
  b: number,
  z: number,
  s0: number,
  n: number
): { q: number; area: number; perim: number; rad: number; topW: number } {
  const safeY = Math.max(1e-5, y);
  const area = (b + z * safeY) * safeY;
  const perim = b + 2 * safeY * Math.sqrt(1 + z * z);
  const rad = area / perim;
  const topW = b + 2 * z * safeY;
  const q = (1 / n) * area * Math.pow(rad, 2 / 3) * Math.sqrt(s0);
  return { q, area, perim, rad, topW };
}

function solveCriticalDepth(q: number, b: number, z: number): number {
  // Solve Q² T / (g A³) = 1 via robust bisection
  let lo = 1e-4;
  let hi = 25;
  const evalFn = (y: number) => {
    const a = (b + z * y) * y;
    const t = b + 2 * z * y;
    return (q * q * t) / (GRAVITY_G * a * a * a) - 1;
  };
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (lo + hi);
    if (evalFn(mid) > 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return 0.5 * (lo + hi);
}

export function solveChannelModeling(raw: ChannelModelInput): ChannelModelResult {
  const dischargeQ = Math.max(0.5, Math.min(200, raw.dischargeQ));
  const bedWidthB = Math.max(0.5, Math.min(30, raw.bedWidthB));
  const sideSlopeZ = Math.max(0, Math.min(4, raw.sideSlopeZ));
  const bedSlopeS0 = Math.max(0.0001, Math.min(0.05, raw.bedSlopeS0));
  const manningN = Math.max(0.009, Math.min(0.06, raw.manningN));

  // Initial guess from wide-rectangular approximation
  let y = Math.max(
    0.15,
    Math.pow((dischargeQ * manningN) / (bedWidthB * Math.sqrt(bedSlopeS0)), 0.6)
  );
  const iterations: ChannelNewtonIter[] = [];
  let converged = false;

  for (let k = 0; k < 12; k++) {
    const cur = manningDischarge(y, bedWidthB, sideSlopeZ, bedSlopeS0, manningN);
    const fVal = cur.q - dischargeQ;
    iterations.push({ iter: k, y, qEst: cur.q, residual: Math.abs(fVal) });

    if (Math.abs(fVal) / dischargeQ < 1e-7) {
      converged = true;
      break;
    }

    // Central finite-difference derivative dQ/dy (strictly positive for open channels)
    const dy = Math.max(1e-5, y * 1e-4);
    const qPlus = manningDischarge(y + dy, bedWidthB, sideSlopeZ, bedSlopeS0, manningN).q;
    const qMinus = manningDischarge(
      Math.max(1e-5, y - dy),
      bedWidthB,
      sideSlopeZ,
      bedSlopeS0,
      manningN
    ).q;
    const dqdy = (qPlus - qMinus) / (2 * dy);
    if (dqdy <= 1e-12) break;

    const nextY = Math.max(0.02, y - fVal / dqdy);
    y = nextY;
  }

  const finalGeo = manningDischarge(y, bedWidthB, sideSlopeZ, bedSlopeS0, manningN);
  const velocityV = dischargeQ / finalGeo.area;
  const hydraulicDepth = finalGeo.area / finalGeo.topW;
  const froudeFr = velocityV / Math.sqrt(GRAVITY_G * hydraulicDepth);
  const regime: 'subcritical' | 'critical' | 'supercritical' =
    Math.abs(froudeFr - 1) < 0.03 ? 'critical' : froudeFr < 1 ? 'subcritical' : 'supercritical';
  const criticalDepthYc = solveCriticalDepth(dischargeQ, bedWidthB, sideSlopeZ);
  const specificEnergyE = y + (velocityV * velocityV) / (2 * GRAVITY_G);

  // Buckingham Π Froude scaling at 1:25 geometric scale: λ_Q = (1/25)^(5/2) = 1/3125
  const modelScale1To25QmLs = (dischargeQ / Math.pow(25, 2.5)) * 1000;

  return {
    input: { dischargeQ, bedWidthB, sideSlopeZ, bedSlopeS0, manningN },
    normalDepthY: y,
    criticalDepthYc,
    areaA: finalGeo.area,
    wettedPerimeterP: finalGeo.perim,
    hydraulicRadiusR: finalGeo.rad,
    topWidthT: finalGeo.topW,
    velocityV,
    froudeFr,
    regime,
    specificEnergyE,
    modelScale1To25QmLs,
    iterations,
    converged,
  };
}

// ============================================================================
// MODEL 3: 1D Terzaghi Clay Consolidation (Parabolic PDE: ∂u/∂t = cv ∂²u/∂z²)
// ============================================================================
export interface ConsolidationModelInput {
  surchargeU0: number; // kPa (40..250)
  drainageHdr: number; // m (1.5..8.0) -> double-drained thickness H = 2 * Hdr
  coeffCv: number; // m²/year (0.5..6.0)
  timeYr: number; // years (0.1..10.0)
  meshNz: number; // spatial cells across 2*Hdr (8..24)
}

export interface ConsolidationProfilePoint {
  z: number; // depth in m (0..2*Hdr)
  uExactKpa: number; // Analytical Fourier series excess pore pressure (kPa)
  uNumKpa: number; // Crank-Nicolson numerical excess pore pressure (kPa)
}

export interface ConsolidationModelResult {
  input: ConsolidationModelInput;
  totalThicknessH: number; // 2 * Hdr (m)
  timeFactorTv: number; // dimensionless Tv = cv * t / Hdr^2
  avgConsolidationExactPct: number; // U(%) analytical
  avgConsolidationNumPct: number; // U(%) Crank-Nicolson trapezoidal integration
  midplaneUExactKpa: number;
  midplaneUNumKpa: number;
  maxProfileErrorKpa: number;
  explicitStableDtYr: number; // Δz² / (2 cv) for explicit FTCS comparison
  cnDtYr: number; // step used in Crank-Nicolson
  profile: ConsolidationProfilePoint[];
  uCurvePoints: { tv: number; uPct: number }[];
}

export function terzaghiExactU(z: number, hdr: number, tv: number, u0: number): number {
  let sum = 0;
  for (let m = 0; m < 35; m++) {
    const odd = 2 * m + 1;
    const M = (odd * Math.PI) / 2;
    const term = (2 / M) * Math.sin((M * z) / hdr) * Math.exp(-M * M * tv);
    sum += term;
    if (Math.abs(term) < 1e-10) break;
  }
  return Math.max(0, u0 * sum);
}

export function terzaghiAvgConsolidationPct(tv: number): number {
  if (tv <= 0) return 0;
  let rem = 0;
  for (let m = 0; m < 35; m++) {
    const odd = 2 * m + 1;
    const M = (odd * Math.PI) / 2;
    const term = (2 / (M * M)) * Math.exp(-M * M * tv);
    rem += term;
    if (term < 1e-10) break;
  }
  return Math.max(0, Math.min(100, (1 - rem) * 100));
}

export function solveConsolidationModeling(
  raw: ConsolidationModelInput
): ConsolidationModelResult {
  const surchargeU0 = Math.max(10, Math.min(500, raw.surchargeU0));
  const drainageHdr = Math.max(0.5, Math.min(15, raw.drainageHdr));
  const coeffCv = Math.max(0.1, Math.min(20, raw.coeffCv));
  const timeYr = Math.max(0.02, Math.min(30, raw.timeYr));
  const meshNz = Math.max(8, Math.min(32, Math.round(raw.meshNz)));

  const totalThicknessH = 2 * drainageHdr;
  const dz = totalThicknessH / meshNz;
  const timeFactorTv = (coeffCv * timeYr) / (drainageHdr * drainageHdr);

  // Crank-Nicolson implicit solver across interior nodes 1..(meshNz-1)
  const nSteps = 48;
  const dt = timeYr / nSteps;
  const r = (coeffCv * dt) / (dz * dz);
  const nInt = meshNz - 1;

  // Initial condition: u(z, 0) = u0 on interior, 0 on drained top/bottom boundaries
  let uInt = new Array<number>(nInt).fill(surchargeU0);

  const lower = new Array<number>(nInt).fill(-0.5 * r);
  const diag = new Array<number>(nInt).fill(1 + r);
  const upper = new Array<number>(nInt).fill(-0.5 * r);
  lower[0] = 0;
  upper[nInt - 1] = 0;

  for (let step = 0; step < nSteps; step++) {
    const rhs = new Array<number>(nInt).fill(0);
    for (let i = 0; i < nInt; i++) {
      const left = i > 0 ? uInt[i - 1] : 0;
      const right = i < nInt - 1 ? uInt[i + 1] : 0;
      rhs[i] = 0.5 * r * left + (1 - r) * uInt[i] + 0.5 * r * right;
    }
    uInt = solveTridiagonal(lower, diag, upper, rhs);
  }

  const uNumFull = [0, ...uInt, 0];

  const profile: ConsolidationProfilePoint[] = [];
  let maxProfileErrorKpa = 0;
  let trapIntegralNum = 0;

  for (let i = 0; i <= meshNz; i++) {
    const z = i * dz;
    const uExactKpa =
      i === 0 || i === meshNz ? 0 : terzaghiExactU(z, drainageHdr, timeFactorTv, surchargeU0);
    const uNumKpa = Math.max(0, uNumFull[i]);
    const err = Math.abs(uNumKpa - uExactKpa);
    if (err > maxProfileErrorKpa) maxProfileErrorKpa = err;
    profile.push({ z, uExactKpa, uNumKpa });

    if (i > 0) {
      trapIntegralNum += 0.5 * (profile[i - 1].uNumKpa + uNumKpa) * dz;
    }
  }

  const avgConsolidationExactPct = terzaghiAvgConsolidationPct(timeFactorTv);
  const avgConsolidationNumPct = Math.max(
    0,
    Math.min(100, (1 - trapIntegralNum / (surchargeU0 * totalThicknessH)) * 100)
  );

  const midIdx = Math.floor(meshNz / 2);
  const midplaneUExactKpa = terzaghiExactU(drainageHdr, drainageHdr, timeFactorTv, surchargeU0);
  const midplaneUNumKpa =
    meshNz % 2 === 0
      ? profile[midIdx].uNumKpa
      : 0.5 * (profile[midIdx].uNumKpa + profile[midIdx + 1].uNumKpa);

  const explicitStableDtYr = (dz * dz) / (2 * coeffCv);

  // Reference U(Tv) curve for Tv in [0, 2.0]
  const uCurvePoints: { tv: number; uPct: number }[] = [];
  for (let k = 0; k <= 40; k++) {
    const tv = (2.0 * k) / 40;
    uCurvePoints.push({ tv, uPct: terzaghiAvgConsolidationPct(tv) });
  }

  return {
    input: { surchargeU0, drainageHdr, coeffCv, timeYr, meshNz },
    totalThicknessH,
    timeFactorTv,
    avgConsolidationExactPct,
    avgConsolidationNumPct,
    midplaneUExactKpa,
    midplaneUNumKpa,
    maxProfileErrorKpa,
    explicitStableDtYr,
    cnDtYr: dt,
    profile,
    uCurvePoints,
  };
}
