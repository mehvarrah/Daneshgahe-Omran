/**
 * Pure, deterministic, unit-testable Engineering Optimization Engine
 * Powers Faculty 12 Virtual Lab 14 (lab_optimization):
 *  1) 2D Contour, Constrained/Unconstrained Gradient Descent & KKT Explorer
 *  2) 2D Linear Programming (LP) Feasible Polygon, Simplex Vertices & Shadow-Price Sensitivity
 *
 * All educational presets are explicitly synthetic ("داده آموزشی فرضی") for teaching.
 */

export type OptimizationProblemId = 'beam_cost' | 'ill_conditioned_bowl' | 'rosenbrock_valley';

export interface OptimizationProblemMeta {
  id: OptimizationProblemId;
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  xLabelFa: string;
  xLabelEn: string;
  yLabelFa: string;
  yLabelEn: string;
  objectiveLatex: string;
  constraintLatex: string;
  xRange: [number, number];
  yRange: [number, number];
  defaultStart: [number, number];
  defaultAlpha: number;
  unconstrainedOpt: [number, number];
  constrainedOpt: [number, number];
}

export const OPTIMIZATION_PROBLEMS: OptimizationProblemMeta[] = [
  {
    id: 'beam_cost',
    titleFa: 'کمینه‌سازی هزینه تیر مستطیلی (با قید لنگر مقاوم)',
    titleEn: 'Minimum-Cost Rectangular Beam (With Strength Constraint)',
    subtitleFa: 'داده آموزشی فرضی: عرض تیر b و ارتفاع مؤثر h با قید ظرفیت خمشی',
    subtitleEn: 'Hypothetical: beam width x and depth y subject to flexural capacity constraint',
    xLabelFa: 'عرض تیر x (dm)',
    xLabelEn: 'Width x (dm)',
    yLabelFa: 'عمق تیر y (dm)',
    yLabelEn: 'Depth y (dm)',
    objectiveLatex: 'f(x,y) = (x - 2.2)^2 + 1.4\\,(y - 2.4)^2 + 0.6\\,x\\,y',
    constraintLatex: 'g(x,y) = 7.5 - x - 1.25\\,y \\le 0 \\quad (x + 1.25\\,y \\ge 7.5)',
    xRange: [0.5, 6.5],
    yRange: [0.5, 6.5],
    defaultStart: [5.6, 5.4],
    defaultAlpha: 0.14,
    unconstrainedOpt: [1.564, 2.065],
    constrainedOpt: [3.26, 3.39],
  },
  {
    id: 'ill_conditioned_bowl',
    titleFa: 'دره بیضوی ناهمسان‌گرد (اثر عدد شرطی κ بر زیگزاگ گرادیان)',
    titleEn: 'Anisotropic Quadratic Bowl (Ill-Conditioning κ & Zig-Zag)',
    subtitleFa: 'نمایش نوسان نزول گرادیان در دره‌های باریک (κ = 8)',
    subtitleEn: 'Demonstrates steepest-descent zig-zagging when Hessian condition number κ = 8',
    xLabelFa: 'پارامتر x₁',
    xLabelEn: 'Parameter x₁',
    yLabelFa: 'پارامتر x₂',
    yLabelEn: 'Parameter x₂',
    objectiveLatex: 'f(x,y) = 0.5\\,(x - 3)^2 + 4.0\\,(y - 3)^2',
    constraintLatex: 'g(x,y) = x + y - 4.8 \\le 0',
    xRange: [0, 6],
    yRange: [0, 6],
    defaultStart: [0.6, 5.2],
    defaultAlpha: 0.18,
    unconstrainedOpt: [3.0, 3.0],
    constrainedOpt: [2.0, 2.8],
  },
  {
    id: 'rosenbrock_valley',
    titleFa: 'دره خمیده غیرخطی (کالیبراسیون مدل‌های غیرخطی)',
    titleEn: 'Curved Nonlinear Valley (Model Calibration Benchmark)',
    subtitleFa: 'تابع غیرمحدب کلاسیک روزن‌براک مقیاس‌شده برای آزمون نرخ گام α',
    subtitleEn: 'Scaled Rosenbrock curved valley illustrating step-size sensitivity',
    xLabelFa: 'پارامتر مدل x',
    xLabelEn: 'Model param x',
    yLabelFa: 'پارامتر مدل y',
    yLabelEn: 'Model param y',
    objectiveLatex: 'f(x,y) = (1 - x)^2 + 4\\,(y - x^2)^2',
    constraintLatex: 'g(x,y) = x + y - 1.5 \\le 0',
    xRange: [-1.5, 2.0],
    yRange: [-0.5, 3.0],
    defaultStart: [-1.1, 2.2],
    defaultAlpha: 0.035,
    unconstrainedOpt: [1.0, 1.0],
    constrainedOpt: [0.85, 0.65],
  },
];

export function evaluateObjective(id: OptimizationProblemId, x: number, y: number): number {
  if (id === 'beam_cost') {
    return (x - 2.2) ** 2 + 1.4 * (y - 2.4) ** 2 + 0.6 * x * y;
  }
  if (id === 'ill_conditioned_bowl') {
    return 0.5 * (x - 3) ** 2 + 4.0 * (y - 3) ** 2;
  }
  // rosenbrock_valley
  return (1 - x) ** 2 + 4.0 * (y - x * x) ** 2;
}

export function evaluateGradient(id: OptimizationProblemId, x: number, y: number): [number, number] {
  if (id === 'beam_cost') {
    return [2 * (x - 2.2) + 0.6 * y, 2.8 * (y - 2.4) + 0.6 * x];
  }
  if (id === 'ill_conditioned_bowl') {
    return [x - 3, 8 * (y - 3)];
  }
  // rosenbrock_valley
  const dx = -2 * (1 - x) - 16 * x * (y - x * x);
  const dy = 8 * (y - x * x);
  return [dx, dy];
}

/**
 * Linear constraint g(x, y) <= 0 represented as a*x + b*y <= c
 * Returns signed violation g(x,y) = a*x + b*y - c (<= 0 means feasible).
 */
export function getConstraintLinear(id: OptimizationProblemId): { a: number; b: number; c: number } {
  if (id === 'beam_cost') {
    // x + 1.25 y >= 7.5  <=>  -x - 1.25 y <= -7.5
    return { a: -1, b: -1.25, c: -7.5 };
  }
  if (id === 'ill_conditioned_bowl') {
    // x + y <= 4.8
    return { a: 1, b: 1, c: 4.8 };
  }
  // rosenbrock_valley: x + y <= 1.5
  return { a: 1, b: 1, c: 1.5 };
}

export function evaluateConstraint(id: OptimizationProblemId, x: number, y: number): number {
  const { a, b, c } = getConstraintLinear(id);
  return a * x + b * y - c;
}

export function projectOntoLinearConstraint(
  id: OptimizationProblemId,
  x: number,
  y: number
): [number, number] {
  const { a, b, c } = getConstraintLinear(id);
  const g = a * x + b * y - c;
  if (g <= 0) return [x, y];
  const denom = a * a + b * b;
  return [x - (g * a) / denom, y - (g * b) / denom];
}

export interface GradientStepPoint {
  iter: number;
  x: number;
  y: number;
  f: number;
  gradNorm: number;
  feasible: boolean;
}

export interface GradientDescentResult {
  problem: OptimizationProblemMeta;
  steps: GradientStepPoint[];
  finalPoint: GradientStepPoint;
  converged: boolean;
  diverged: boolean;
  constraintActive: boolean;
  kktMultiplier: number; // estimated Lagrange multiplier μ >= 0 when active
  contourLevels: number[];
  gridValues: { nx: number; ny: number; values: number[]; minVal: number; maxVal: number };
}

export function runGradientDescent2D(params: {
  problemId: OptimizationProblemId;
  startX: number;
  startY: number;
  alpha: number;
  maxIter: number;
  enableConstraint: boolean;
  tol?: number;
}): GradientDescentResult {
  const problem = OPTIMIZATION_PROBLEMS.find((p) => p.id === params.problemId) ?? OPTIMIZATION_PROBLEMS[0];
  const tol = params.tol ?? 1e-3;
  const maxIter = Math.max(5, Math.min(80, Math.round(params.maxIter)));
  const alpha = Math.max(0.002, Math.min(0.6, params.alpha));

  let x = Math.max(problem.xRange[0], Math.min(problem.xRange[1], params.startX));
  let y = Math.max(problem.yRange[0], Math.min(problem.yRange[1], params.startY));
  if (params.enableConstraint) {
    [x, y] = projectOntoLinearConstraint(problem.id, x, y);
  }

  const steps: GradientStepPoint[] = [];
  let converged = false;
  let diverged = false;

  for (let k = 0; k <= maxIter; k++) {
    const f = evaluateObjective(problem.id, x, y);
    const [gx, gy] = evaluateGradient(problem.id, x, y);
    const gNorm = Math.hypot(gx, gy);
    const gVal = evaluateConstraint(problem.id, x, y);
    const feasible = !params.enableConstraint || gVal <= 1e-5;

    steps.push({ iter: k, x, y, f, gradNorm: gNorm, feasible });

    if (!Number.isFinite(f) || !Number.isFinite(gNorm) || Math.abs(x) > 50 || Math.abs(y) > 50) {
      diverged = true;
      break;
    }

    // Proposed step
    let nextX = x - alpha * gx;
    let nextY = y - alpha * gy;
    if (params.enableConstraint) {
      [nextX, nextY] = projectOntoLinearConstraint(problem.id, nextX, nextY);
    }

    const stepDisp = Math.hypot(nextX - x, nextY - y);
    if (k > 0 && (stepDisp < tol * 0.25 || (!params.enableConstraint && gNorm < tol))) {
      converged = true;
      break;
    }

    x = nextX;
    y = nextY;
  }

  const finalPoint = steps[steps.length - 1];
  const { a, b } = getConstraintLinear(problem.id);
  const finalG = evaluateConstraint(problem.id, finalPoint.x, finalPoint.y);
  const constraintActive = params.enableConstraint && Math.abs(finalG) < 0.04;

  // Estimate KKT multiplier: ∇f + μ ∇g = 0  =>  μ = -(∇f · ∇g) / ||∇g||²
  let kktMultiplier = 0;
  if (constraintActive) {
    const [gx, gy] = evaluateGradient(problem.id, finalPoint.x, finalPoint.y);
    kktMultiplier = Math.max(0, -(gx * a + gy * b) / (a * a + b * b));
  }

  // Sample 2D grid for contour rendering
  const nx = 36;
  const ny = 36;
  const values: number[] = [];
  let minVal = Infinity;
  let maxVal = -Infinity;
  for (let iy = 0; iy < ny; iy++) {
    const yv = problem.yRange[0] + ((problem.yRange[1] - problem.yRange[0]) * iy) / (ny - 1);
    for (let ix = 0; ix < nx; ix++) {
      const xv = problem.xRange[0] + ((problem.xRange[1] - problem.xRange[0]) * ix) / (nx - 1);
      const val = evaluateObjective(problem.id, xv, yv);
      values.push(val);
      if (val < minVal) minVal = val;
      if (val > maxVal) maxVal = val;
    }
  }

  const contourLevels = [0.04, 0.1, 0.2, 0.35, 0.55, 0.8].map(
    (frac) => minVal + frac * Math.min(maxVal - minVal, problem.id === 'rosenbrock_valley' ? 18 : 28)
  );

  return {
    problem,
    steps,
    finalPoint,
    converged,
    diverged,
    constraintActive,
    kktMultiplier,
    contourLevels,
    gridValues: { nx, ny, values, minVal, maxVal },
  };
}

// ============================================================================
// PART 2: 2D LINEAR PROGRAMMING (LP) & SIMPLEX CORNER-POINT SOLVER
// ============================================================================

export type LpPresetId = 'concrete_batching' | 'earthwork_haul';

export interface LpConstraint {
  id: string;
  labelFa: string;
  labelEn: string;
  a1: number; // a1*x1 + a2*x2 <= rhs  (or >= if sense === '>=')
  a2: number;
  rhs: number;
  sense: '<=' | '>=';
}

export interface LpPresetMeta {
  id: LpPresetId;
  sense: 'max' | 'min';
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
  x1LabelFa: string;
  x1LabelEn: string;
  x2LabelFa: string;
  x2LabelEn: string;
  unitZFa: string;
  unitZEn: string;
  defaultC1: number;
  defaultC2: number;
  defaultRhs1: number;
  rhs1Min: number;
  rhs1Max: number;
  maxAxis: number;
  constraints: LpConstraint[];
}

export const LP_PRESETS: LpPresetMeta[] = [
  {
    id: 'concrete_batching',
    sense: 'max',
    titleFa: 'بیشینه‌سازی سود بچینگ کارگاه (تولید بتن C25 و C35)',
    titleEn: 'Maximize Concrete Plant Profit (C25 vs. C35 Batches)',
    descFa: 'داده آموزشی فرضی: تخصیص روزانه سیمان، سنگدانه و ظرفیت بچینگ بین دو رده بتن (x₁ و x₂ بر حسب ۱۰ m³)',
    descEn: 'Hypothetical: daily allocation of cement, aggregate & mixer hours across two concrete grades',
    x1LabelFa: 'بتن C25 (×10 m³)',
    x1LabelEn: 'C25 Concrete (×10 m³)',
    x2LabelFa: 'بتن C35 (×10 m³)',
    x2LabelEn: 'C35 Concrete (×10 m³)',
    unitZFa: 'میلیون تومان',
    unitZEn: 'kUSD',
    defaultC1: 40,
    defaultC2: 55,
    defaultRhs1: 24,
    rhs1Min: 14,
    rhs1Max: 34,
    maxAxis: 14,
    constraints: [
      { id: 'c_cement', labelFa: 'ذخیره سیمان (تن)', labelEn: 'Cement Stock (t)', a1: 2, a2: 3, rhs: 24, sense: '<=' },
      { id: 'c_agg', labelFa: 'ظرفیت سنگدانه', labelEn: 'Aggregate Cap', a1: 2, a2: 1, rhs: 16, sense: '<=' },
      { id: 'c_mixer', labelFa: 'ساعات میکسر', labelEn: 'Mixer Hours', a1: 1, a2: 1, rhs: 10, sense: '<=' },
    ],
  },
  {
    id: 'earthwork_haul',
    sense: 'min',
    titleFa: 'کمینه‌سازی هزینه حمل خاک از دو معدن قرضه',
    titleEn: 'Minimize Earthwork Haul Cost from Two Borrow Pits',
    descFa: 'داده آموزشی فرضی: تأمین حداقل حجم خاکریز و ضریب مصالح دانه‌ای با کمترین هزینه حمل',
    descEn: 'Hypothetical: satisfy minimum fill volume & granular blend requirements at minimum haul cost',
    x1LabelFa: 'قرضه A (×100 m³)',
    x1LabelEn: 'Borrow Pit A (×100 m³)',
    x2LabelFa: 'قرضه B (×100 m³)',
    x2LabelEn: 'Borrow Pit B (×100 m³)',
    unitZFa: 'میلیون تومان',
    unitZEn: 'kUSD',
    defaultC1: 30,
    defaultC2: 45,
    defaultRhs1: 12,
    rhs1Min: 8,
    rhs1Max: 18,
    maxAxis: 14,
    constraints: [
      { id: 'c_vol', labelFa: 'حداقل حجم خاکریز', labelEn: 'Min Fill Volume', a1: 1, a2: 2, rhs: 12, sense: '>=' },
      { id: 'c_qual', labelFa: 'حداقل مصالح دانه‌ای', labelEn: 'Min Granular Blend', a1: 2, a2: 1, rhs: 10, sense: '>=' },
      { id: 'c_cap', labelFa: 'سقف ناوگان روزانه', labelEn: 'Daily Fleet Cap', a1: 1, a2: 1, rhs: 12, sense: '<=' },
    ],
  },
];

export interface LpVertex {
  x1: number;
  x2: number;
  z: number;
  isOptimal: boolean;
}

export interface LpConstraintStatus {
  id: string;
  labelFa: string;
  labelEn: string;
  lhs: number;
  rhs: number;
  slack: number;
  binding: boolean;
  shadowPrice: number;
}

export interface LpSolutionResult {
  preset: LpPresetMeta;
  constraints: LpConstraint[];
  c1: number;
  c2: number;
  feasible: boolean;
  polygon: LpVertex[]; // ordered CCW convex polygon vertices
  optimal: LpVertex | null;
  constraintStatuses: LpConstraintStatus[];
}

function solve2x2Lines(
  a1: number,
  b1: number,
  r1: number,
  a2: number,
  b2: number,
  r2: number
): [number, number] | null {
  const det = a1 * b2 - a2 * b1;
  if (Math.abs(det) < 1e-9) return null;
  const x = (r1 * b2 - r2 * b1) / det;
  const y = (a1 * r2 - a2 * r1) / det;
  return [x, y];
}

function isFeasiblePoint(x1: number, x2: number, constraints: LpConstraint[], maxAxis: number): boolean {
  const eps = 1e-6;
  if (x1 < -eps || x2 < -eps || x1 > maxAxis + eps || x2 > maxAxis + eps) return false;
  for (const c of constraints) {
    const lhs = c.a1 * x1 + c.a2 * x2;
    if (c.sense === '<=' && lhs > c.rhs + eps) return false;
    if (c.sense === '>=' && lhs < c.rhs - eps) return false;
  }
  return true;
}

function solveLpCore(
  constraints: LpConstraint[],
  c1: number,
  c2: number,
  sense: 'max' | 'min',
  maxAxis: number
): { vertices: LpVertex[]; optimal: LpVertex | null } {
  // Include boundary lines x1 = 0, x2 = 0, x1 = maxAxis, x2 = maxAxis
  const lines: { a1: number; a2: number; rhs: number }[] = [
    ...constraints.map((c) => ({ a1: c.a1, a2: c.a2, rhs: c.rhs })),
    { a1: 1, a2: 0, rhs: 0 },
    { a1: 0, a2: 1, rhs: 0 },
    { a1: 1, a2: 0, rhs: maxAxis },
    { a1: 0, a2: 1, rhs: maxAxis },
  ];

  const rawPts: [number, number][] = [];
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      const pt = solve2x2Lines(
        lines[i].a1,
        lines[i].a2,
        lines[i].rhs,
        lines[j].a1,
        lines[j].a2,
        lines[j].rhs
      );
      if (!pt) continue;
      const [x1, x2] = pt;
      if (isFeasiblePoint(x1, x2, constraints, maxAxis)) {
        const dup = rawPts.some((p) => Math.hypot(p[0] - x1, p[1] - x2) < 1e-5);
        if (!dup) rawPts.push([Math.max(0, x1), Math.max(0, x2)]);
      }
    }
  }

  if (rawPts.length === 0) return { vertices: [], optimal: null };

  // Order polygon vertices CCW around centroid
  const cx = rawPts.reduce((s, p) => s + p[0], 0) / rawPts.length;
  const cy = rawPts.reduce((s, p) => s + p[1], 0) / rawPts.length;
  rawPts.sort((p, q) => Math.atan2(p[1] - cy, p[0] - cx) - Math.atan2(q[1] - cy, q[0] - cx));

  let bestIdx = 0;
  let bestZ = sense === 'max' ? -Infinity : Infinity;
  const vertices: LpVertex[] = rawPts.map(([x1, x2], idx) => {
    const z = c1 * x1 + c2 * x2;
    if ((sense === 'max' && z > bestZ) || (sense === 'min' && z < bestZ)) {
      bestZ = z;
      bestIdx = idx;
    }
    return { x1, x2, z, isOptimal: false };
  });

  vertices[bestIdx].isOptimal = true;
  return { vertices, optimal: vertices[bestIdx] };
}

export function solveLinearProgram2D(params: {
  presetId: LpPresetId;
  c1: number;
  c2: number;
  rhs1: number;
}): LpSolutionResult {
  const preset = LP_PRESETS.find((p) => p.id === params.presetId) ?? LP_PRESETS[0];
  const constraints: LpConstraint[] = preset.constraints.map((c, idx) =>
    idx === 0 ? { ...c, rhs: params.rhs1 } : { ...c }
  );

  const { vertices, optimal } = solveLpCore(
    constraints,
    params.c1,
    params.c2,
    preset.sense,
    preset.maxAxis
  );

  const constraintStatuses: LpConstraintStatus[] = constraints.map((c, idx) => {
    if (!optimal) {
      return {
        id: c.id,
        labelFa: c.labelFa,
        labelEn: c.labelEn,
        lhs: 0,
        rhs: c.rhs,
        slack: 0,
        binding: false,
        shadowPrice: 0,
      };
    }
    const lhs = c.a1 * optimal.x1 + c.a2 * optimal.x2;
    const slack = c.sense === '<=' ? c.rhs - lhs : lhs - c.rhs;
    const binding = Math.abs(slack) < 1e-4;

    // Finite-difference shadow price (∂Z*/∂b_i)
    let shadowPrice = 0;
    if (binding) {
      const delta = 0.05;
      const perturbed = constraints.map((cc, k) => (k === idx ? { ...cc, rhs: cc.rhs + delta } : cc));
      const { optimal: optPert } = solveLpCore(
        perturbed,
        params.c1,
        params.c2,
        preset.sense,
        preset.maxAxis
      );
      if (optPert) {
        shadowPrice = (optPert.z - optimal.z) / delta;
      }
    }

    return {
      id: c.id,
      labelFa: c.labelFa,
      labelEn: c.labelEn,
      lhs,
      rhs: c.rhs,
      slack: Math.max(0, slack),
      binding,
      shadowPrice,
    };
  });

  return {
    preset,
    constraints,
    c1: params.c1,
    c2: params.c2,
    feasible: vertices.length >= 3 && optimal !== null,
    polygon: vertices,
    optimal,
    constraintStatuses,
  };
}
