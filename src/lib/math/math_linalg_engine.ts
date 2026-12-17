/**
 * Pure Mathematical Engine for Faculty 12 — Phase 4 Virtual Labs (Track D: Linear Algebra)
 * - Lab 4 (lab_matrix_transform): 2x2 Geometric Transformation, Determinant, Rank, Conditioning & Linear System Ax = b
 * - Lab 5 (lab_eigen): 2-DOF Structural Vibration Generalized Eigenproblem (K - w^2 M)phi = 0 & 2D Principal Stresses
 * - General Helpers: Gaussian Elimination with Partial Pivoting & Linear Least Squares (OLS)
 *
 * Strictly pure TypeScript (zero DOM/React dependencies) for independent analytical verification.
 */

export type Matrix2x2 = [[number, number], [number, number]];
export type Vec2 = [number, number];

export type MatrixPresetId =
  | 'rotation_30'
  | 'shear_strain'
  | 'stiffness_2dof'
  | 'mechanism_singular'
  | 'ill_conditioned';

export interface MatrixPreset {
  id: MatrixPresetId;
  titleFa: string;
  titleEn: string;
  matrix: Matrix2x2;
  rhs: Vec2;
  testVec: Vec2;
  civilNoteFa: string;
  civilNoteEn: string;
}

export const MATRIX_2X2_PRESETS: MatrixPreset[] = [
  {
    id: 'stiffness_2dof',
    titleFa: 'ماتریس سختی دو فنر سری (داده آموزشی فرضی)',
    titleEn: '2-Spring Series Stiffness Matrix (Hypothetical)',
    matrix: [
      [2, -1],
      [-1, 1],
    ],
    rhs: [1, 2],
    testVec: [1, 1],
    civilNoteFa:
      'ماتریس سختی متقارن مثبت معین ($\\det = 1 > 0$)؛ تغییرمکان‌ها یکتا و سازه کاملاً پایدار است.',
    civilNoteEn:
      'Symmetric positive-definite stiffness matrix (det = 1 > 0); unique stable equilibrium displacements.',
  },
  {
    id: 'rotation_30',
    titleFa: 'ماتریس دوران مختصات عضو ($30^\\circ$)',
    titleEn: 'Member Coordinate Rotation Matrix (30 deg)',
    matrix: [
      [0.866, -0.5],
      [0.5, 0.866],
    ],
    rhs: [1, 0],
    testVec: [1, 0],
    civilNoteFa:
      'ماتریس متعامد ($Q^T = Q^{-1}$): طول بردارها و مساحت را حفظ می‌کند ($\\det = 1$، عدد شرطی $\\kappa_2 = 1$).',
    civilNoteEn:
      'Orthogonal matrix (Q^T = Q^-1): preserves vector lengths and area (det = 1, condition number = 1).',
  },
  {
    id: 'shear_strain',
    titleFa: 'تغییرشکل برشی خالص المان خاک/سازه',
    titleEn: 'Pure Shear Deformation of a Soil/Wall Element',
    matrix: [
      [1, 0.6],
      [0, 1],
    ],
    rhs: [2, 1],
    testVec: [0, 1],
    civilNoteFa:
      'تبدیل برشی مربع واحد را به متوازی‌الاضلاع تبدیل می‌کند بدون تغییر مساحت ($\\det = 1$).',
    civilNoteEn:
      'Shear transform skews the unit square into a parallelogram while preserving area (det = 1).',
  },
  {
    id: 'mechanism_singular',
    titleFa: 'مکانیزم ناپایدار / ماتریس منفرد ($\\det = 0$)',
    titleEn: 'Unstable Mechanism / Singular Matrix (det = 0)',
    matrix: [
      [1, -1],
      [-1, 1],
    ],
    rhs: [2, -2],
    testVec: [1, 1],
    civilNoteFa:
      'ماتریس سختی یک سازه بدون تکیه‌گاه: $\\det(K) = 0$، رتبه $1$ و بردار حرکت جسم صلب $(1, 1)^T$ در فضای پوچ است!',
    civilNoteEn:
      'Unrestrained structure stiffness: det(K) = 0, rank = 1, and rigid-body mode (1,1)^T lies in Null(K).',
  },
  {
    id: 'ill_conditioned',
    titleFa: 'ماتریس بدشرط (اختلاف سختی شدید اعضا)',
    titleEn: 'Ill-Conditioned Stiffness (Extreme Rigidity Ratio)',
    matrix: [
      [1, 1],
      [1, 1.02],
    ],
    rhs: [2, 2.02],
    testVec: [1, -1],
    civilNoteFa:
      'دترمینان بسیار کوچک ($0.02$) و عدد شرطی بزرگ ($\\kappa_2 \\approx 202$)؛ خطای کوچک در بارگذاری، خطای عظیمی در تغییرمکان ایجاد می‌کند.',
    civilNoteEn:
      'Tiny determinant (0.02) and high condition number (~202); tiny force perturbations cause huge displacement swings.',
  },
];

export interface Matrix2x2Analysis {
  A: Matrix2x2;
  b: Vec2;
  v: Vec2;
  det: number;
  trace: number;
  rank: 0 | 1 | 2;
  isInvertible: boolean;
  isSymmetric: boolean;
  isPositiveDefinite: boolean;
  inverse: Matrix2x2 | null;
  solutionX: Vec2 | null;
  Av: Vec2;
  sigma1: number;
  sigma2: number;
  conditionNumber: number; // Infinity when singular
  unitSquareMapped: [Vec2, Vec2, Vec2, Vec2];
  nullBasis: Vec2 | null;
  eigenvaluesReal: [number, number] | null;
}

export function analyzeMatrix2x2(A: Matrix2x2, b: Vec2, v: Vec2): Matrix2x2Analysis {
  const [[a11, a12], [a21, a22]] = A;
  const det = a11 * a22 - a12 * a21;
  const trace = a11 + a22;
  const frob = Math.sqrt(a11 * a11 + a12 * a12 + a21 * a21 + a22 * a22);
  const tol = 1e-9 * Math.max(1, frob);

  const isSymmetric = Math.abs(a12 - a21) <= 1e-6 * Math.max(1, frob);

  let rank: 0 | 1 | 2 = 2;
  if (frob <= 1e-12) {
    rank = 0;
  } else if (Math.abs(det) <= tol * Math.max(1, frob)) {
    rank = 1;
  }

  const isInvertible = rank === 2;
  let inverse: Matrix2x2 | null = null;
  let solutionX: Vec2 | null = null;

  if (isInvertible) {
    inverse = [
      [a22 / det, -a12 / det],
      [-a21 / det, a11 / det],
    ];
    solutionX = [
      inverse[0][0] * b[0] + inverse[0][1] * b[1],
      inverse[1][0] * b[0] + inverse[1][1] * b[1],
    ];
  }

  const Av: Vec2 = [a11 * v[0] + a12 * v[1], a21 * v[0] + a22 * v[1]];

  // Singular values via eigenvalues of G = A^T A (always 2x2 symmetric PSD)
  const g11 = a11 * a11 + a21 * a21;
  const g12 = a11 * a12 + a21 * a22;
  const g22 = a12 * a12 + a22 * a22;
  const gTrace = g11 + g22;
  const gDisc = Math.sqrt(Math.max(0, (g11 - g22) * (g11 - g22) + 4 * g12 * g12));
  const lam1 = Math.max(0, 0.5 * (gTrace + gDisc));
  const lam2 = Math.max(0, 0.5 * (gTrace - gDisc));
  const sigma1 = Math.sqrt(lam1);
  const sigma2 = Math.sqrt(lam2);
  const conditionNumber = sigma2 > 1e-12 ? sigma1 / sigma2 : Number.POSITIVE_INFINITY;

  // Real eigenvalues of A if discriminant >= 0
  const eigDisc = trace * trace - 4 * det;
  const eigenvaluesReal: [number, number] | null =
    eigDisc >= -1e-12
      ? [
          0.5 * (trace + Math.sqrt(Math.max(0, eigDisc))),
          0.5 * (trace - Math.sqrt(Math.max(0, eigDisc))),
        ]
      : null;

  const isPositiveDefinite = isSymmetric && a11 > 0 && det > 0;

  let nullBasis: Vec2 | null = null;
  if (rank === 1) {
    if (Math.abs(a11) + Math.abs(a12) >= Math.abs(a21) + Math.abs(a22)) {
      const nrm = Math.hypot(-a12, a11) || 1;
      nullBasis = [-a12 / nrm, a11 / nrm];
    } else {
      const nrm = Math.hypot(-a22, a21) || 1;
      nullBasis = [-a22 / nrm, a21 / nrm];
    }
  } else if (rank === 0) {
    nullBasis = [1, 0];
  }

  const unitSquareMapped: [Vec2, Vec2, Vec2, Vec2] = [
    [0, 0],
    [a11, a21],
    [a11 + a12, a21 + a22],
    [a12, a22],
  ];

  return {
    A,
    b,
    v,
    det,
    trace,
    rank,
    isInvertible,
    isSymmetric,
    isPositiveDefinite,
    inverse,
    solutionX,
    Av,
    sigma1,
    sigma2,
    conditionNumber,
    unitSquareMapped,
    nullBasis,
    eigenvaluesReal,
  };
}

// ============================================================================
// LAB 5: 2-DOF STRUCTURAL MODAL EIGENPROBLEM & 2D PRINCIPAL STRESS EIGENPROBLEM
// ============================================================================

export interface Modal2DOFResult {
  m1: number;
  m2: number;
  k1: number;
  k2: number;
  K: Matrix2x2;
  M: Matrix2x2;
  omega1Sq: number;
  omega2Sq: number;
  omega1: number; // rad/s
  omega2: number; // rad/s
  freq1Hz: number;
  freq2Hz: number;
  period1Sec: number;
  period2Sec: number;
  phi1: Vec2; // normalized so top story = 1
  phi2: Vec2; // normalized so top story = 1
  massOrthogonality: number; // phi1^T M phi2 (should be 0)
  stiffnessOrthogonality: number; // phi1^T K phi2 (should be 0)
  animDisp1: Vec2; // [u1, u2] for active mode at phaseRad
}

/**
 * Exact closed-form generalized eigenproblem (K - w^2 M) phi = 0 for a 2-story shear building:
 *   K = [[k1 + k2, -k2], [-k2, k2]],  M = diag(m1, m2)
 * Units: m1, m2 in tonnes (Mg = kN*s^2/m), k1, k2 in kN/m -> omega in rad/s.
 */
export function analyzeEigen2DOF(
  m1Input: number,
  m2Input: number,
  k1Input: number,
  k2Input: number,
  activeMode: 1 | 2 = 1,
  phaseRad = 0
): Modal2DOFResult {
  const m1 = Math.max(1, m1Input);
  const m2 = Math.max(1, m2Input);
  const k1 = Math.max(100, k1Input);
  const k2 = Math.max(100, k2Input);

  const K: Matrix2x2 = [
    [k1 + k2, -k2],
    [-k2, k2],
  ];
  const M: Matrix2x2 = [
    [m1, 0],
    [0, m2],
  ];

  // Solve det(K - lam M) = 0 => (m1*m2)*lam^2 - (m2*(k1+k2) + m1*k2)*lam + k1*k2 = 0
  const Acoef = m1 * m2;
  const Bcoef = -(m2 * (k1 + k2) + m1 * k2);
  const Ccoef = k1 * k2;
  const disc = Math.sqrt(Math.max(0, Bcoef * Bcoef - 4 * Acoef * Ccoef));

  const omega1Sq = (-Bcoef - disc) / (2 * Acoef);
  const omega2Sq = (-Bcoef + disc) / (2 * Acoef);
  const omega1 = Math.sqrt(Math.max(0, omega1Sq));
  const omega2 = Math.sqrt(Math.max(0, omega2Sq));

  const freq1Hz = omega1 / (2 * Math.PI);
  const freq2Hz = omega2 / (2 * Math.PI);
  const period1Sec = freq1Hz > 1e-12 ? 1 / freq1Hz : 0;
  const period2Sec = freq2Hz > 1e-12 ? 1 / freq2Hz : 0;

  // From row 2: -k2 * phi_1 + (k2 - w^2 m2) * phi_2 = 0 => phi_1 / phi_2 = (k2 - w^2 m2) / k2
  const phi1: Vec2 = [(k2 - omega1Sq * m2) / k2, 1];
  const phi2: Vec2 = [(k2 - omega2Sq * m2) / k2, 1];

  const massOrthogonality = phi1[0] * m1 * phi2[0] + phi1[1] * m2 * phi2[1];
  const stiffnessOrthogonality =
    phi1[0] * (K[0][0] * phi2[0] + K[0][1] * phi2[1]) +
    phi1[1] * (K[1][0] * phi2[0] + K[1][1] * phi2[1]);

  const activePhi = activeMode === 1 ? phi1 : phi2;
  const scale = Math.sin(phaseRad);
  const maxAbs = Math.max(Math.abs(activePhi[0]), Math.abs(activePhi[1]), 1e-6);
  const animDisp1: Vec2 = [(activePhi[0] / maxAbs) * scale, (activePhi[1] / maxAbs) * scale];

  return {
    m1,
    m2,
    k1,
    k2,
    K,
    M,
    omega1Sq,
    omega2Sq,
    omega1,
    omega2,
    freq1Hz,
    freq2Hz,
    period1Sec,
    period2Sec,
    phi1,
    phi2,
    massOrthogonality,
    stiffnessOrthogonality,
    animDisp1,
  };
}

export interface PrincipalStressResult {
  sigmaX: number;
  sigmaY: number;
  tauXY: number;
  sigma1: number;
  sigma2: number;
  tauMax: number;
  thetaPDeg: number;
  v1: Vec2;
  v2: Vec2;
  orthogonalityDot: number;
}

export function analyzePrincipalStress2D(
  sigmaX: number,
  sigmaY: number,
  tauXY: number
): PrincipalStressResult {
  const avg = 0.5 * (sigmaX + sigmaY);
  const halfDiff = 0.5 * (sigmaX - sigmaY);
  const radius = Math.hypot(halfDiff, tauXY);
  const sigma1 = avg + radius;
  const sigma2 = avg - radius;
  const tauMax = radius;

  const thetaPRad = 0.5 * Math.atan2(2 * tauXY, sigmaX - sigmaY);
  const thetaPDeg = (thetaPRad * 180) / Math.PI;
  const v1: Vec2 = [Math.cos(thetaPRad), Math.sin(thetaPRad)];
  const v2: Vec2 = [-Math.sin(thetaPRad), Math.cos(thetaPRad)];
  const orthogonalityDot = v1[0] * v2[0] + v1[1] * v2[1];

  return {
    sigmaX,
    sigmaY,
    tauXY,
    sigma1,
    sigma2,
    tauMax,
    thetaPDeg,
    v1,
    v2,
    orthogonalityDot,
  };
}

// ============================================================================
// GENERAL N x N GAUSSIAN ELIMINATION & LINEAR LEAST SQUARES (VERIFIED HELPERS)
// ============================================================================

export function solveLinearSystemGauss(AInput: number[][], bInput: number[]): number[] | null {
  const n = AInput.length;
  if (n === 0 || bInput.length !== n) return null;
  const M = AInput.map((row, i) => [...row, bInput[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > maxVal) {
        maxVal = Math.abs(M[r][col]);
        pivotRow = r;
      }
    }
    if (maxVal < 1e-12) return null;
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }
    const piv = M[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / piv;
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= M[i][j] * x[j];
    }
    x[i] = sum / M[i][i];
  }
  return x;
}

export interface LinearLeastSquaresResult {
  slope: number;
  intercept: number;
  rSquared: number;
  residualNorm: number;
}

export function fitLinearLeastSquares(
  points: { x: number; y: number }[]
): LinearLeastSquaresResult {
  const n = points.length;
  if (n < 2) return { slope: 0, intercept: 0, rSquared: 0, residualNorm: 0 };

  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let sxy = 0;
  for (const p of points) {
    sx += p.x;
    sy += p.y;
    sxx += p.x * p.x;
    sxy += p.x * p.y;
  }

  const denom = n * sxx - sx * sx;
  const slope = Math.abs(denom) > 1e-12 ? (n * sxy - sx * sy) / denom : 0;
  const intercept = (sy - slope * sx) / n;

  const yMean = sy / n;
  let ssRes = 0;
  let ssTot = 0;
  for (const p of points) {
    const yHat = slope * p.x + intercept;
    ssRes += (p.y - yHat) * (p.y - yHat);
    ssTot += (p.y - yMean) * (p.y - yMean);
  }
  const rSquared = ssTot > 1e-12 ? 1 - ssRes / ssTot : 1;

  return {
    slope,
    intercept,
    rSquared,
    residualNorm: Math.sqrt(ssRes),
  };
}
