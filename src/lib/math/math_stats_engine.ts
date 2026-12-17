/**
 * Pure Probability, Statistics, Monte Carlo Reliability & OLS Regression Engine
 * Faculty 12 — Track H (Engineering Probability & Statistics) — Virtual Labs 11, 12, 13
 *
 * All numerical routines are pure, deterministic (seedable PRNG), and unit-testable.
 * All preset engineering datasets are explicitly educational hypothetical scenarios.
 */

// ============================================================================
// 1. Core Mathematical & Probability Special Functions
// ============================================================================

const SQRT2 = Math.SQRT2;
const SQRT2PI = Math.sqrt(2 * Math.PI);
const EULER_GAMMA = 0.5772156649015329;

/** Mulberry32 deterministic 32-bit PRNG returning uniform U(0, 1) */
export function createSeededRng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box-Muller standard normal sampler N(0, 1) */
export function sampleStandardNormal(rng: () => number): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/** Error function erf(x) — Abramowitz & Stegun 7.1.26 (|error| < 1.5e-7) */
export function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const poly =
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t);
  return sign * (1 - poly * Math.exp(-ax * ax));
}

/** Standard Normal PDF φ(z) */
export function normalPdf(x: number, mu = 0, sigma = 1): number {
  if (sigma <= 0) return 0;
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * SQRT2PI);
}

/** Standard Normal CDF Φ((x - mu)/sigma) */
export function normalCdf(x: number, mu = 0, sigma = 1): number {
  if (sigma <= 0) return x >= mu ? 1 : 0;
  return 0.5 * (1 + erf((x - mu) / (sigma * SQRT2)));
}

/**
 * Inverse Standard Normal CDF Φ⁻¹(p) (Acklam rational approximation, accuracy ~1e-9)
 */
export function normalInvCdf(p: number): number {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  if (p === 0.5) return 0;

  const a = [
    -3.969683028665376e1,
    2.209460984245205e2,
    -2.759285104469687e2,
    1.38357751867269e2,
    -3.066479806614716e1,
    2.506628277459239,
  ];
  const b = [
    -5.447609879822406e1,
    1.615858368580409e2,
    -1.556989798598866e2,
    6.680131188771972e1,
    -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3,
    -3.223964580411365e-1,
    -2.400758277161838,
    -2.549732539343734,
    4.374664141464968,
    2.938163982698783,
  ];
  const d = [
    7.784695709041462e-3,
    3.224671290700398e-1,
    2.445134137142996,
    3.754408661907416,
  ];

  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
  if (p <= pHigh) {
    const q = p - 0.5;
    const r = q * q;
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    );
  }
  const q = Math.sqrt(-2 * Math.log(1 - p));
  return -(
    (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  );
}

/** Log-factorial ln(k!) for exact discrete Poisson PMF */
export function lnFactorial(k: number): number {
  if (k <= 1) return 0;
  let sum = 0;
  for (let i = 2; i <= k; i++) sum += Math.log(i);
  return sum;
}

/** Poisson PMF P(X = k) */
export function poissonPmf(k: number, lambda: number): number {
  if (k < 0 || !Number.isInteger(k) || lambda <= 0) return 0;
  return Math.exp(k * Math.log(lambda) - lambda - lnFactorial(k));
}

/**
 * Two-sided Student-t critical value t_{α/2, df} for standard confidence levels (90%, 95%, 99%).
 * Uses exact tabulated small-df values and Cornish-Fisher asymptotic expansion for df > 30.
 */
export function studentTCritical(df: number, confidenceLevel: 90 | 95 | 99): number {
  const safeDf = Math.max(1, Math.round(df));
  const table95: Record<number, number> = {
    1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447, 7: 2.365, 8: 2.306, 9: 2.262, 10: 2.228,
    11: 2.201, 12: 2.179, 13: 2.160, 14: 2.145, 15: 2.131, 16: 2.120, 17: 2.110, 18: 2.101, 19: 2.093, 20: 2.086,
    24: 2.064, 25: 2.060, 29: 2.045, 30: 2.042,
  };
  const table90: Record<number, number> = {
    1: 6.314, 2: 2.920, 3: 2.353, 4: 2.132, 5: 2.015, 6: 1.943, 7: 1.895, 8: 1.860, 9: 1.833, 10: 1.812,
    15: 1.753, 20: 1.725, 25: 1.708, 29: 1.699, 30: 1.697,
  };
  const table99: Record<number, number> = {
    1: 63.657, 2: 9.925, 3: 5.841, 4: 4.604, 5: 4.032, 6: 3.707, 7: 3.499, 8: 3.355, 9: 3.250, 10: 3.169,
    15: 2.947, 20: 2.845, 25: 2.787, 29: 2.756, 30: 2.750,
  };
  const tbl = confidenceLevel === 90 ? table90 : confidenceLevel === 99 ? table99 : table95;
  if (tbl[safeDf] !== undefined) return tbl[safeDf];

  const alpha = (100 - confidenceLevel) / 100;
  const z = normalInvCdf(1 - alpha / 2);
  // Cornish-Fisher expansion (accurate to < 0.002 for df >= 10)
  const z2 = z * z;
  const g1 = (z2 * z + z) / 4;
  const g2 = (5 * Math.pow(z, 5) + 16 * z2 * z + 3 * z) / 96;
  const g3 = (3 * Math.pow(z, 7) + 19 * Math.pow(z, 5) + 17 * z2 * z - 15 * z) / 384;
  return z + g1 / safeDf + g2 / (safeDf * safeDf) + g3 / Math.pow(safeDf, 3);
}

/** Lognormal (λ, ζ) parameters from arithmetic mean μ > 0 and standard deviation σ > 0 */
export function lognormalParamsFromMeanStd(mu: number, sigma: number): {
  lambdaLn: number;
  zetaLn: number;
  cov: number;
} {
  const safeMu = Math.max(1e-6, mu);
  const safeSigma = Math.max(1e-6, sigma);
  const cov = safeSigma / safeMu;
  const zeta2 = Math.log(1 + cov * cov);
  const zetaLn = Math.sqrt(zeta2);
  const lambdaLn = Math.log(safeMu) - 0.5 * zeta2;
  return { lambdaLn, zetaLn, cov };
}

export function lognormalPdf(x: number, lambdaLn: number, zetaLn: number): number {
  if (x <= 0 || zetaLn <= 0) return 0;
  const z = (Math.log(x) - lambdaLn) / zetaLn;
  return Math.exp(-0.5 * z * z) / (x * zetaLn * SQRT2PI);
}

/** Gumbel Type-I (Extreme Value Max) parameters from mean μ and std σ */
export function gumbelParamsFromMeanStd(mu: number, sigma: number): {
  alpha: number;
  u: number;
} {
  const safeSigma = Math.max(1e-6, sigma);
  const alpha = Math.PI / (Math.sqrt(6) * safeSigma);
  const u = mu - EULER_GAMMA / alpha;
  return { alpha, u };
}

export function gumbelPdf(x: number, u: number, alpha: number): number {
  const z = alpha * (x - u);
  if (z < -40 || z > 60) return 0;
  const ez = Math.exp(-z);
  return alpha * Math.exp(-(z + ez));
}

export function gumbelReturnQuantile(T: number, u: number, alpha: number): number {
  const safeT = Math.max(1.01, T);
  return u - Math.log(-Math.log(1 - 1 / safeT)) / alpha;
}

// ============================================================================
// 2. Lab 11: Probability Distributions, Sampling & Confidence Intervals
// ============================================================================

export type StatsDistributionId = 'normal' | 'lognormal' | 'poisson' | 'gumbel';

export interface StatsDistPoint {
  x: number;
  pdf: number;
}

export interface HistogramBin {
  x0: number;
  x1: number;
  mid: number;
  density: number;
  count: number;
}

export interface StatsDistAnalysis {
  distId: StatsDistributionId;
  mu: number;
  sigma: number;
  n: number;
  confidenceLevel: 90 | 95 | 99;
  // Theoretical curve (continuous) or discrete bars (Poisson)
  curve: StatsDistPoint[];
  discreteBars: { k: number; pmf: number }[];
  histogram: HistogramBin[];
  // Sample statistics from simulated n samples
  sampleMean: number;
  sampleStd: number;
  seMean: number;
  tCrit: number;
  zCrit: number;
  ciHalfWidth: number;
  ciLower: number;
  ciUpper: number;
  ciCoversTrueMean: boolean;
  // Engineering summary metrics
  covPct: number;
  q05: number;
  q50: number;
  q95: number;
  // Gumbel flood extras
  gumbelQ50?: number;
  gumbelQ100?: number;
  exceedance50YrOf100Yr?: number;
  // Poisson extras
  poissonP0?: number;
  poissonPGeMean?: number;
}

export function analyzeStatsDistribution(params: {
  distId: StatsDistributionId;
  mu: number;
  sigma: number;
  n: number;
  confidenceLevel: 90 | 95 | 99;
  seed: number;
}): StatsDistAnalysis {
  const { distId, confidenceLevel, seed } = params;
  const mu = Math.max(0.5, params.mu);
  const sigma = distId === 'poisson' ? Math.sqrt(mu) : Math.max(0.2, params.sigma);
  const n = Math.max(5, Math.min(300, Math.round(params.n)));
  const rng = createSeededRng(seed * 7919 + 137);

  const samples: number[] = [];
  const curve: StatsDistPoint[] = [];
  const discreteBars: { k: number; pmf: number }[] = [];

  let q05 = 0;
  let q50 = mu;
  let q95 = 0;
  let gumbelQ50: number | undefined;
  let gumbelQ100: number | undefined;
  let exceedance50YrOf100Yr: number | undefined;
  let poissonP0: number | undefined;
  let poissonPGeMean: number | undefined;

  if (distId === 'normal') {
    for (let i = 0; i < n; i++) {
      samples.push(mu + sigma * sampleStandardNormal(rng));
    }
    const xMin = mu - 3.8 * sigma;
    const xMax = mu + 3.8 * sigma;
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + ((xMax - xMin) * i) / steps;
      curve.push({ x, pdf: normalPdf(x, mu, sigma) });
    }
    q05 = mu - 1.6448536 * sigma;
    q50 = mu;
    q95 = mu + 1.6448536 * sigma;
  } else if (distId === 'lognormal') {
    const { lambdaLn, zetaLn } = lognormalParamsFromMeanStd(mu, sigma);
    for (let i = 0; i < n; i++) {
      samples.push(Math.exp(lambdaLn + zetaLn * sampleStandardNormal(rng)));
    }
    q05 = Math.exp(lambdaLn - 1.6448536 * zetaLn);
    q50 = Math.exp(lambdaLn);
    q95 = Math.exp(lambdaLn + 1.6448536 * zetaLn);
    const xMin = Math.max(1e-3, Math.exp(lambdaLn - 3.2 * zetaLn));
    const xMax = Math.exp(lambdaLn + 3.2 * zetaLn);
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + ((xMax - xMin) * i) / steps;
      curve.push({ x, pdf: lognormalPdf(x, lambdaLn, zetaLn) });
    }
  } else if (distId === 'gumbel') {
    const { alpha, u } = gumbelParamsFromMeanStd(mu, sigma);
    for (let i = 0; i < n; i++) {
      const U = Math.max(1e-9, Math.min(1 - 1e-9, rng()));
      samples.push(u - Math.log(-Math.log(U)) / alpha);
    }
    q05 = u - Math.log(-Math.log(0.05)) / alpha;
    q50 = u - Math.log(-Math.log(0.5)) / alpha;
    q95 = u - Math.log(-Math.log(0.95)) / alpha;
    gumbelQ50 = gumbelReturnQuantile(50, u, alpha);
    gumbelQ100 = gumbelReturnQuantile(100, u, alpha);
    exceedance50YrOf100Yr = 1 - Math.pow(1 - 1 / 100, 50); // 39.499%

    const xMin = mu - 2.6 * sigma;
    const xMax = mu + 4.4 * sigma;
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + ((xMax - xMin) * i) / steps;
      curve.push({ x, pdf: gumbelPdf(x, u, alpha) });
    }
  } else {
    // Poisson (discrete): Knuth algorithm for small λ or normal-rounded for large λ
    const kMax = Math.max(12, Math.min(45, Math.ceil(mu + 4 * Math.sqrt(mu))));
    for (let k = 0; k <= kMax; k++) {
      discreteBars.push({ k, pmf: poissonPmf(k, mu) });
    }
    poissonP0 = Math.exp(-mu);
    const kCut = Math.ceil(mu);
    let cdfBelow = 0;
    for (let k = 0; k < kCut; k++) cdfBelow += poissonPmf(k, mu);
    poissonPGeMean = Math.max(0, 1 - cdfBelow);

    for (let i = 0; i < n; i++) {
      if (mu <= 25) {
        const L = Math.exp(-mu);
        let k = 0;
        let p = 1;
        do {
          k++;
          p *= Math.max(1e-12, rng());
        } while (p > L);
        samples.push(k - 1);
      } else {
        samples.push(Math.max(0, Math.round(mu + Math.sqrt(mu) * sampleStandardNormal(rng))));
      }
    }
    q05 = Math.max(0, mu - 1.6448536 * Math.sqrt(mu));
    q50 = mu;
    q95 = mu + 1.6448536 * Math.sqrt(mu);
  }

  const sampleMean = samples.reduce((a, b) => a + b, 0) / n;
  const sampleVar =
    n > 1 ? samples.reduce((acc, v) => acc + (v - sampleMean) * (v - sampleMean), 0) / (n - 1) : 0;
  const sampleStd = Math.sqrt(sampleVar);
  const seMean = sampleStd / Math.sqrt(n);
  const tCrit = studentTCritical(n - 1, confidenceLevel);
  const zCrit = confidenceLevel === 90 ? 1.6449 : confidenceLevel === 99 ? 2.5758 : 1.96;
  const ciHalfWidth = tCrit * seMean;
  const ciLower = sampleMean - ciHalfWidth;
  const ciUpper = sampleMean + ciHalfWidth;
  const ciCoversTrueMean = mu >= ciLower && mu <= ciUpper;

  // Build normalized density histogram for continuous distributions
  const histogram: HistogramBin[] = [];
  if (distId !== 'poisson' && curve.length >= 2) {
    const xMin = curve[0].x;
    const xMax = curve[curve.length - 1].x;
    const binCount = 16;
    const binW = (xMax - xMin) / binCount;
    const counts = new Array<number>(binCount).fill(0);
    for (const s of samples) {
      const idx = Math.floor((s - xMin) / binW);
      if (idx >= 0 && idx < binCount) counts[idx]++;
    }
    for (let i = 0; i < binCount; i++) {
      const x0 = xMin + i * binW;
      const x1 = x0 + binW;
      histogram.push({
        x0,
        x1,
        mid: 0.5 * (x0 + x1),
        count: counts[i],
        density: counts[i] / (n * binW),
      });
    }
  }

  return {
    distId,
    mu,
    sigma,
    n,
    confidenceLevel,
    curve,
    discreteBars,
    histogram,
    sampleMean,
    sampleStd,
    seMean,
    tCrit,
    zCrit,
    ciHalfWidth,
    ciLower,
    ciUpper,
    ciCoversTrueMean,
    covPct: (sigma / mu) * 100,
    q05,
    q50,
    q95,
    gumbelQ50,
    gumbelQ100,
    exceedance50YrOf100Yr,
    poissonP0,
    poissonPGeMean,
  };
}

// ============================================================================
// 3. Lab 12: Monte Carlo Structural Reliability & Uncertainty Simulation
// ============================================================================

export type MonteCarloPresetId = 'rc_beam' | 'slope_fs' | 'project_cost';
export type ReliabilityModelKind = 'normal' | 'lognormal';

export interface MonteCarloPresetMeta {
  id: MonteCarloPresetId;
  titleFa: string;
  titleEn: string;
  rLabelFa: string;
  rLabelEn: string;
  sLabelFa: string;
  sLabelEn: string;
  unit: string;
  muR: number;
  covR: number; // fraction e.g. 0.12
  muS: number;
  covS: number; // fraction e.g. 0.22
}

export const MONTE_CARLO_PRESETS: MonteCarloPresetMeta[] = [
  {
    id: 'rc_beam',
    titleFa: 'خمش تیر بتن مسلح: ظرفیت M_R در برابر لنگر بار M_S (فرضی)',
    titleEn: 'RC Beam Flexure: Resistance M_R vs. Load Moment M_S (Hypothetical)',
    rLabelFa: 'ظرفیت خمشی R',
    rLabelEn: 'Flexural Capacity R',
    sLabelFa: 'لنگر بارگذاری S',
    sLabelEn: 'Applied Moment S',
    unit: 'kN·m',
    muR: 260,
    covR: 0.12,
    muS: 165,
    covS: 0.20,
  },
  {
    id: 'slope_fs',
    titleFa: 'پایداری شیروانی خاک: لنگر مقاوم R در برابر لنگر محرک S (فرضی)',
    titleEn: 'Slope Stability: Resisting Moment R vs. Driving Moment S (Hypothetical)',
    rLabelFa: 'مقاومت برشی R',
    rLabelEn: 'Shear Resistance R',
    sLabelFa: 'نیروی محرک S',
    sLabelEn: 'Driving Load S',
    unit: 'kN·m/m',
    muR: 480,
    covR: 0.18,
    muS: 320,
    covS: 0.12,
  },
  {
    id: 'project_cost',
    titleFa: 'ریسک بودجه پروژه: سقف بودجه R در برابر هزینه تصادفی S (فرضی)',
    titleEn: 'Project Budget Risk: Allocated Budget R vs. Stochastic Cost S (Hypothetical)',
    rLabelFa: 'سقف بودجه R',
    rLabelEn: 'Budget Limit R',
    sLabelFa: 'هزینه نهایی S',
    sLabelEn: 'Actual Cost S',
    unit: 'M·USD',
    muR: 12.5,
    covR: 0.05,
    muS: 10.2,
    covS: 0.15,
  },
];

export interface MonteCarloResult {
  trials: number;
  failures: number;
  pfEmpirical: number;
  pfSe: number;
  betaEmpirical: number;
  betaAnalytical: number;
  pfAnalytical: number;
  centralFs: number;
  sigmaR: number;
  sigmaS: number;
  marginMean: number;
  marginStd: number;
  // Histograms
  rHist: HistogramBin[];
  sHist: HistogramBin[];
  marginHist: (HistogramBin & { isFailureBin: boolean })[];
  convergenceTrace: { k: number; pf: number }[];
  rsDomain: [number, number];
  marginDomain: [number, number];
}

export function runMonteCarloReliability(params: {
  muR: number;
  covR: number;
  muS: number;
  covS: number;
  trials: number;
  model: ReliabilityModelKind;
  seed: number;
}): MonteCarloResult {
  const muR = Math.max(0.1, params.muR);
  const muS = Math.max(0.1, params.muS);
  const covR = Math.max(0.01, Math.min(0.6, params.covR));
  const covS = Math.max(0.01, Math.min(0.6, params.covS));
  const trials = Math.max(200, Math.min(20000, Math.round(params.trials)));
  const sigmaR = muR * covR;
  const sigmaS = muS * covS;

  const rng = createSeededRng(params.seed * 104729 + 31);

  const lnR = lognormalParamsFromMeanStd(muR, sigmaR);
  const lnS = lognormalParamsFromMeanStd(muS, sigmaS);

  // Analytical exact β & P_f
  let betaAnalytical: number;
  if (params.model === 'normal') {
    betaAnalytical = (muR - muS) / Math.sqrt(sigmaR * sigmaR + sigmaS * sigmaS);
  } else {
    betaAnalytical = (lnR.lambdaLn - lnS.lambdaLn) / Math.sqrt(lnR.zetaLn * lnR.zetaLn + lnS.zetaLn * lnS.zetaLn);
  }
  const pfAnalytical = normalCdf(-betaAnalytical);

  const rVals = new Float64Array(trials);
  const sVals = new Float64Array(trials);
  const mVals = new Float64Array(trials);

  let failures = 0;
  let sumM = 0;
  let sumM2 = 0;
  const traceCount = 40;
  const traceStep = Math.max(1, Math.floor(trials / traceCount));
  const convergenceTrace: { k: number; pf: number }[] = [];

  for (let i = 0; i < trials; i++) {
    const z1 = sampleStandardNormal(rng);
    const z2 = sampleStandardNormal(rng);
    const r =
      params.model === 'normal'
        ? muR + sigmaR * z1
        : Math.exp(lnR.lambdaLn + lnR.zetaLn * z1);
    const s =
      params.model === 'normal'
        ? muS + sigmaS * z2
        : Math.exp(lnS.lambdaLn + lnS.zetaLn * z2);
    const m = r - s;
    rVals[i] = r;
    sVals[i] = s;
    mVals[i] = m;
    if (m < 0) failures++;
    sumM += m;
    sumM2 += m * m;

    if ((i + 1) % traceStep === 0 || i === trials - 1) {
      convergenceTrace.push({ k: i + 1, pf: failures / (i + 1) });
    }
  }

  const pfEmpirical = failures / trials;
  const pfSe = Math.sqrt((pfEmpirical * (1 - pfEmpirical)) / trials);
  const clampedPf = Math.max(1 / (trials + 1), Math.min(1 - 1 / (trials + 1), pfEmpirical));
  const betaEmpirical = failures === 0 ? Math.max(betaAnalytical, -normalInvCdf(0.5 / trials)) : -normalInvCdf(clampedPf);

  const marginMean = sumM / trials;
  const marginStd = Math.sqrt(Math.max(0, sumM2 / trials - marginMean * marginMean));

  // Build R & S overlapping histograms on a common domain
  const rsMin = Math.max(0, Math.min(muS - 3.5 * sigmaS, muR - 3.5 * sigmaR));
  const rsMax = Math.max(muR + 3.5 * sigmaR, muS + 3.5 * sigmaS);
  const rsBins = 24;
  const rsBinW = (rsMax - rsMin) / rsBins;
  const rCounts = new Array<number>(rsBins).fill(0);
  const sCounts = new Array<number>(rsBins).fill(0);
  for (let i = 0; i < trials; i++) {
    const ir = Math.floor((rVals[i] - rsMin) / rsBinW);
    if (ir >= 0 && ir < rsBins) rCounts[ir]++;
    const is = Math.floor((sVals[i] - rsMin) / rsBinW);
    if (is >= 0 && is < rsBins) sCounts[is]++;
  }
  const rHist: HistogramBin[] = [];
  const sHist: HistogramBin[] = [];
  for (let b = 0; b < rsBins; b++) {
    const x0 = rsMin + b * rsBinW;
    const x1 = x0 + rsBinW;
    rHist.push({ x0, x1, mid: 0.5 * (x0 + x1), count: rCounts[b], density: rCounts[b] / (trials * rsBinW) });
    sHist.push({ x0, x1, mid: 0.5 * (x0 + x1), count: sCounts[b], density: sCounts[b] / (trials * rsBinW) });
  }

  // Build safety margin M = R - S histogram
  const mMin = Math.min(-1.2 * marginStd, marginMean - 3.6 * marginStd);
  const mMax = Math.max(1.2 * marginStd, marginMean + 3.6 * marginStd);
  const mBins = 26;
  const mBinW = (mMax - mMin) / mBins;
  const mCounts = new Array<number>(mBins).fill(0);
  for (let i = 0; i < trials; i++) {
    const im = Math.floor((mVals[i] - mMin) / mBinW);
    if (im >= 0 && im < mBins) mCounts[im]++;
  }
  const marginHist = Array.from({ length: mBins }, (_, b) => {
    const x0 = mMin + b * mBinW;
    const x1 = x0 + mBinW;
    const mid = 0.5 * (x0 + x1);
    return {
      x0,
      x1,
      mid,
      count: mCounts[b],
      density: mCounts[b] / (trials * mBinW),
      isFailureBin: mid < 0,
    };
  });

  return {
    trials,
    failures,
    pfEmpirical,
    pfSe,
    betaEmpirical,
    betaAnalytical,
    pfAnalytical,
    centralFs: muR / muS,
    sigmaR,
    sigmaS,
    marginMean,
    marginStd,
    rHist,
    sHist,
    marginHist,
    convergenceTrace,
    rsDomain: [rsMin, rsMax],
    marginDomain: [mMin, mMax],
  };
}

// ============================================================================
// 4. Lab 13: OLS Linear / Polynomial Regression & Residual Diagnostics
// ============================================================================

export type RegressionDatasetId = 'mohr_coulomb' | 'concrete_wc' | 'traffic_speed';

export interface RegressionPoint {
  x: number;
  y: number;
  isOutlier?: boolean;
}

export interface RegressionDatasetMeta {
  id: RegressionDatasetId;
  titleFa: string;
  titleEn: string;
  xLabelFa: string;
  xLabelEn: string;
  yLabelFa: string;
  yLabelEn: string;
  points: RegressionPoint[];
  outlierPoint: RegressionPoint;
}

export const REGRESSION_DATASETS: RegressionDatasetMeta[] = [
  {
    id: 'mohr_coulomb',
    titleFa: 'آزمایش برش مستقیم خاک (پوش موهر-کولمب — فرضی)',
    titleEn: 'Soil Direct Shear Test (Mohr-Coulomb Envelope — Hypothetical)',
    xLabelFa: 'تنش قائم σ_n (kPa)',
    xLabelEn: 'Normal Stress σ_n (kPa)',
    yLabelFa: 'مقاومت برشی τ_f (kPa)',
    yLabelEn: 'Shear Strength τ_f (kPa)',
    points: [
      { x: 50, y: 47 },
      { x: 100, y: 78 },
      { x: 150, y: 104 },
      { x: 200, y: 136 },
      { x: 250, y: 162 },
      { x: 300, y: 194 },
    ],
    outlierPoint: { x: 225, y: 82, isOutlier: true },
  },
  {
    id: 'concrete_wc',
    titleFa: 'رابطه نسبت آب به سیمان w/c و مقاومت فشاری بتن (فرضی)',
    titleEn: 'Water-Cement Ratio w/c vs. Concrete Strength f′_c (Hypothetical)',
    xLabelFa: 'نسبت آب به سیمان (w/c)',
    xLabelEn: 'Water-Cement Ratio (w/c)',
    yLabelFa: 'مقاومت فشاری ۲۸روزه (MPa)',
    yLabelEn: '28-Day Strength f′_c (MPa)',
    points: [
      { x: 0.35, y: 54.5 },
      { x: 0.40, y: 46.2 },
      { x: 0.45, y: 39.8 },
      { x: 0.50, y: 34.0 },
      { x: 0.55, y: 29.4 },
      { x: 0.60, y: 25.5 },
      { x: 0.65, y: 22.8 },
    ],
    outlierPoint: { x: 0.52, y: 51.0, isOutlier: true },
  },
  {
    id: 'traffic_speed',
    titleFa: 'رابطه سرعت و تراکم جریان ترافیک آزادراه (گرین‌شیلدز — فرضی)',
    titleEn: 'Highway Speed vs. Density (Greenshields — Hypothetical)',
    xLabelFa: 'تراکم k (veh/km)',
    xLabelEn: 'Density k (veh/km)',
    yLabelFa: 'سرعت میانگین v (km/h)',
    yLabelEn: 'Mean Speed v (km/h)',
    points: [
      { x: 10, y: 92 },
      { x: 25, y: 77 },
      { x: 40, y: 65 },
      { x: 55, y: 50 },
      { x: 70, y: 39 },
      { x: 85, y: 24 },
    ],
    outlierPoint: { x: 60, y: 88, isOutlier: true },
  },
];

/** Small dense linear solver Ax = b via Gaussian elimination with partial pivoting */
function solveSmallLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(M[r][col]);
      if (v > maxVal) {
        maxVal = v;
        pivotRow = r;
      }
    }
    if (maxVal < 1e-14) {
      // Ridge regularization fallback for degenerate collinear points
      M[col][col] += 1e-10;
    } else if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }
    const diag = M[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / diag;
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let sum = M[r][n];
    for (let c = r + 1; c < n; c++) sum -= M[r][c] * x[c];
    x[r] = sum / M[r][r];
  }
  return x;
}

export interface RegressionResult {
  degree: 1 | 2 | 3;
  coefficients: number[]; // [b0, b1, ...] for y = b0 + b1*x + b2*x^2 + ...
  r2: number;
  r2Adj: number;
  pearsonR: number;
  rmse: number;
  sse: number;
  sst: number;
  residuals: { x: number; y: number; yHat: number; e: number; isOutlier?: boolean }[];
  fittedCurve: { x: number; y: number }[];
  equationLatex: string;
  // Domain-specific linear interpretations
  mohrCohesionKpa?: number;
  mohrPhiDeg?: number;
}

export function fitPolynomialOls(
  points: RegressionPoint[],
  degree: 1 | 2 | 3,
  datasetId?: RegressionDatasetId
): RegressionResult {
  const n = points.length;
  const effectiveDeg = Math.min(degree, Math.max(1, n - 1)) as 1 | 2 | 3;
  const p = effectiveDeg + 1;

  // Shift & scale x for numerical conditioning during normal equation solve
  const xMean = points.reduce((s, pt) => s + pt.x, 0) / n;
  const xStd = Math.max(
    1e-9,
    Math.sqrt(points.reduce((s, pt) => s + (pt.x - xMean) * (pt.x - xMean), 0) / n)
  );
  const xs = points.map((pt) => (pt.x - xMean) / xStd);

  const XtX: number[][] = Array.from({ length: p }, () => new Array<number>(p).fill(0));
  const Xty: number[] = new Array<number>(p).fill(0);

  for (let i = 0; i < n; i++) {
    const powers = [1];
    for (let k = 1; k < p; k++) powers.push(powers[k - 1] * xs[i]);
    for (let r = 0; r < p; r++) {
      Xty[r] += powers[r] * points[i].y;
      for (let c = 0; c < p; c++) {
        XtX[r][c] += powers[r] * powers[c];
      }
    }
  }

  const scaledCoeffs = solveSmallLinearSystem(XtX, Xty);

  // Convert polynomial in u = (x - xMean)/xStd back to standard coefficients in x
  const coeffs = new Array<number>(p).fill(0);
  // Binomial expansion of ((x - xMean)/xStd)^k
  const binom = (nn: number, kk: number): number => {
    let res = 1;
    for (let i = 1; i <= kk; i++) res = (res * (nn - i + 1)) / i;
    return res;
  };
  for (let k = 0; k < p; k++) {
    const ck = scaledCoeffs[k] / Math.pow(xStd, k);
    for (let j = 0; j <= k; j++) {
      coeffs[j] += ck * binom(k, j) * Math.pow(-xMean, k - j);
    }
  }

  const evalPoly = (x: number): number => {
    let y = 0;
    let xp = 1;
    for (let k = 0; k < coeffs.length; k++) {
      y += coeffs[k] * xp;
      xp *= x;
    }
    return y;
  };

  const yMean = points.reduce((s, pt) => s + pt.y, 0) / n;
  let sse = 0;
  let sst = 0;
  const residuals = points.map((pt) => {
    const yHat = evalPoly(pt.x);
    const e = pt.y - yHat;
    sse += e * e;
    sst += (pt.y - yMean) * (pt.y - yMean);
    return { x: pt.x, y: pt.y, yHat, e, isOutlier: pt.isOutlier };
  });

  const r2 = sst > 1e-12 ? Math.max(0, 1 - sse / sst) : 1;
  const dof = Math.max(1, n - p);
  const r2Adj = n > p ? 1 - (1 - r2) * ((n - 1) / dof) : r2;
  const rmse = Math.sqrt(sse / dof);

  // Pearson correlation r
  let sxx = 0;
  let sxy = 0;
  for (const pt of points) {
    sxx += (pt.x - xMean) * (pt.x - xMean);
    sxy += (pt.x - xMean) * (pt.y - yMean);
  }
  const pearsonR = sxx > 1e-12 && sst > 1e-12 ? sxy / Math.sqrt(sxx * sst) : 0;

  const xVals = points.map((pt) => pt.x);
  const xMin = Math.min(...xVals);
  const xMax = Math.max(...xVals);
  const span = Math.max(1e-6, xMax - xMin);
  const fittedCurve: { x: number; y: number }[] = [];
  const steps = 80;
  for (let i = 0; i <= steps; i++) {
    const x = xMin - 0.05 * span + (1.1 * span * i) / steps;
    fittedCurve.push({ x, y: evalPoly(x) });
  }

  // Format clean LaTeX equation
  const fmtC = (v: number) => (Math.abs(v) < 0.01 && v !== 0 ? v.toExponential(2) : v.toFixed(3));
  let eq = `\\hat{y} = ${fmtC(coeffs[0])}`;
  for (let k = 1; k < coeffs.length; k++) {
    const sign = coeffs[k] >= 0 ? '+' : '-';
    const powStr = k === 1 ? 'x' : `x^{${k}}`;
    eq += ` ${sign} ${fmtC(Math.abs(coeffs[k]))}${powStr}`;
  }

  let mohrCohesionKpa: number | undefined;
  let mohrPhiDeg: number | undefined;
  if (datasetId === 'mohr_coulomb' && effectiveDeg === 1 && coeffs.length >= 2) {
    mohrCohesionKpa = coeffs[0];
    mohrPhiDeg = (Math.atan(Math.max(0, coeffs[1])) * 180) / Math.PI;
  }

  return {
    degree: effectiveDeg,
    coefficients: coeffs,
    r2,
    r2Adj,
    pearsonR,
    rmse,
    sse,
    sst,
    residuals,
    fittedCurve,
    equationLatex: eq,
    mohrCohesionKpa,
    mohrPhiDeg,
  };
}
