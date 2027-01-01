import { evalStressStrain, TENSILE_MATERIALS } from '../mechanics/stress_strain_engine';

export type Copy = readonly [string, string];
export type Field = readonly [Copy, string, number, number, number, number];
export type Metric = readonly [Copy, string, string];
const field = (
  fa: string,
  en: string,
  init: number,
  min: number,
  max: number,
  step = 1,
  unit = 'mm',
): Field => [[fa, en], unit, init, min, max, step];
const metric = (fa: string, en: string, symbol: string, unit: string): Metric => [[fa, en], symbol, unit];

const metals = ['structural_steel', 'aluminum_6061', 'alloy_steel', 'annealed_copper'] as const;
const names: Copy[] = [
  ['فولاد سازه‌ای', 'Structural steel'],
  ['آلومینیوم ۶۰۶۱', 'Aluminium 6061'],
  ['فولاد آلیاژی', 'Alloy steel'],
  ['مس آنیل‌شده', 'Annealed copper'],
];
const concrete: Copy[] = [
  ['بتن ۲۵ مگاپاسکال', 'Concrete 25 MPa'],
  ['بتن ۳۵ مگاپاسکال', 'Concrete 35 MPa'],
  ['بتن ۵۰ مگاپاسکال', 'Concrete 50 MPa'],
];
const diameter = field('قطر نمونه', 'Diameter', 12, 6, 20);
const strain = metric('کرنش', 'Strain', 'ε', '%');
const stress = metric('تنش', 'Stress', 'σ', 'MPa');
const shearStress = metric('تنش برشی', 'Shear stress', 'τ', 'MPa');
const force = metric('نیرو', 'Force', 'P', 'kN');
const elongation = metric('افزایش طول', 'Elongation', 'ΔL', 'mm');
const displacement = metric('جابجایی', 'Travel', 'δ', 'mm');
const angle = metric('زاویه', 'Angle', 'θ', '°');

interface Bench {
  title: Copy;
  choices: Copy[];
  fields: Field[];
  // First two channels are the horizontal and vertical graph axes.
  metrics: [Metric, Metric, Metric, Metric];
  formula: string;
}
export const benches = {
  tension: {
    title: ['کشش تک‌محوری', 'Uniaxial tension'],
    choices: [...names, ['چدن خاکستری', 'Grey cast iron']],
    fields: [diameter, field('طول مبنا', 'Gauge length', 50, 25, 100, 5)],
    metrics: [strain, stress, force, elongation],
    formula: 'A₀ = πd²/4     σ = P/A₀     ε = ΔL/L₀',
  },
  compression: {
    title: ['فشار بتن', 'Concrete compression'],
    choices: concrete,
    fields: [
      field('قطر استوانه', 'Diameter', 150, 100, 200, 10),
      field('ارتفاع', 'Height', 300, 200, 400, 10),
    ],
    metrics: [strain, stress, force, metric('کوتاه‌شدگی', 'Shortening', 'ΔL', 'mm')],
    formula: 'x = ε/0.002     σ = f′c (2x − x²)     P = σA',
  },
  torsion: {
    title: ['پیچش محور', 'Shaft torsion'],
    choices: names,
    fields: [
      field('قطر محور', 'Shaft diameter', 20, 10, 40),
      field('طول محور', 'Shaft length', 500, 200, 800, 10),
    ],
    metrics: [
      metric('زاویه پیچش', 'Twist', 'φ', '°'),
      metric('گشتاور', 'Torque', 'T', 'N·m'),
      shearStress,
      metric('مدول برشی', 'Shear modulus', 'G', 'GPa'),
    ],
    formula: 'J = πd⁴/32     τ = Td/(2J)     φ = TL/(GJ) [rad]',
  },
  bending: {
    title: ['خمش سه‌نقطه‌ای', 'Three-point bending'],
    choices: names,
    fields: [
      field('دهانه', 'Span', 600, 500, 1200, 10),
      field('عرض', 'Width', 30, 10, 60),
      field('ارتفاع', 'Depth', 20, 12, 40),
    ],
    metrics: [
      metric('خیز وسط', 'Midspan sag', 'δ', 'mm'),
      force,
      stress,
      metric('لنگر وسط', 'Moment', 'M', 'N·m'),
    ],
    formula: 'I = bh³/12     M = PL/4     σ = Mh/(2I)     δ = PL³/(48EI)',
  },
  shear: {
    title: ['برش پین', 'Pin shear'],
    choices: names,
    fields: [diameter, field('صفحه‌های برش', 'Shear planes', 2, 1, 2, 1, '')],
    metrics: [
      force,
      shearStress,
      metric('سطح برش', 'Shear area', 'Aᵥ', 'mm²'),
      metric('نیروی هر صفحه', 'Per plane', 'V', 'kN'),
    ],
    formula: 'Aᵥ = nπd²/4     τ = P/Aᵥ     V = P/n',
  },
  buckling: {
    title: ['کمانش ستون', 'Column buckling'],
    choices: names.slice(0, 3),
    fields: [field('طول ستون', 'Length', 1000, 800, 1600, 10), field('قطر ستون', 'Diameter', 12, 8, 16)],
    metrics: [
      force,
      metric('انحراف کل', 'Total bow', 'w', 'mm'),
      metric('بار اویلر', 'Euler load', 'Pcr', 'kN'),
      metric('لاغری', 'Slenderness', 'λ', ''),
    ],
    formula: 'I = πd⁴/64     Pcr = π²EI/L²     w = w₀/(1 − P/Pcr)',
  },
  spring: {
    title: ['فنر مارپیچ', 'Coil spring'],
    choices: names.slice(0, 3),
    fields: [
      field('قطر سیم', 'Wire diameter', 5, 3, 7, 0.5),
      field('قطر میانگین', 'Mean diameter', 40, 35, 55),
      field('حلقه‌های فعال', 'Active turns', 8, 5, 12, 1, ''),
    ],
    metrics: [
      displacement,
      metric('نیرو', 'Force', 'P', 'N'),
      metric('سختی', 'Stiffness', 'k', 'N/mm'),
      metric('انرژی', 'Energy', 'U', 'J'),
    ],
    formula: 'k = Gd⁴/(8D³n)     P = kδ     U = Pδ/2',
  },
  pressure: {
    title: ['مخزن جدارنازک', 'Thin pressure vessel'],
    choices: names,
    fields: [
      field('شعاع داخلی', 'Inner radius', 200, 150, 400, 10),
      field('ضخامت', 'Wall thickness', 5, 3, 10, 0.5),
    ],
    metrics: [
      metric('فشار داخلی', 'Pressure', 'p', 'MPa'),
      metric('تنش حلقوی', 'Hoop stress', 'σθ', 'MPa'),
      metric('تنش طولی', 'Axial stress', 'σz', 'MPa'),
      metric('افزایش شعاع', 'Expansion', 'Δr', 'mm'),
    ],
    formula: 'σθ = pr/t     σz = pr/(2t)     Δr = r(σθ − νσz)/E',
  },
  thermal: {
    title: ['تنش حرارتی', 'Thermal restraint'],
    choices: names,
    fields: [field('طول میله', 'Length', 400, 250, 800, 10), field('قطر میله', 'Diameter', 20, 15, 40)],
    metrics: [
      metric('افزایش دما', 'Heating', 'ΔT', '°C'),
      metric('تنش فشاری', 'Compression', '|σ|', 'MPa'),
      metric('انبساط آزاد', 'Free expansion', 'ΔL₀', 'mm'),
      metric('واکنش', 'Reaction', 'R', 'kN'),
    ],
    formula: 'ΔL₀ = αLΔT     ΔL = 0     σ = −EαΔT     R = |σ|A',
  },
  hardness: {
    title: ['سختی برینل', 'Brinell hardness'],
    choices: names,
    fields: [
      field('قطر ساچمه', 'Ball diameter', 10, 5, 10, 5),
      field('قطر اثر نهایی', 'Final imprint', 3, 1.5, 4, 0.1),
    ],
    metrics: [
      metric('قطر اثر', 'Imprint', 'd', 'mm'),
      force,
      metric('سختی فرضی', 'Assumed hardness', 'HBW', ''),
      metric('عمق اثر', 'Imprint depth', 'h', 'mm'),
    ],
    formula: 'h = (D − √(D² − d²))/2     HBW ≈ 0.102 P[N]/(πDh)',
  },
  impact: {
    title: ['ضربه شارپی', 'Charpy impact'],
    choices: names.slice(0, 3),
    fields: [
      field('جرم چکش', 'Hammer mass', 20, 15, 30, 1, 'kg'),
      field('زاویه رهاسازی', 'Release angle', 140, 120, 155, 1, '°'),
    ],
    metrics: [
      metric('مسیر زاویه‌ای', 'Angular travel', 'Δθ', '°'),
      metric('انرژی جنبشی', 'Kinetic energy', 'K', 'J'),
      metric('انرژی جذب‌شده', 'Absorbed', 'U', 'J'),
      angle,
    ],
    formula: 'U = mgL(cos β − cos α)     L = 0.75 m     g = 9.81 m/s²',
  },
  fatigue: {
    title: ['خستگی دورانی', 'Rotating fatigue'],
    choices: names.slice(0, 3),
    fields: [
      field('قطر نمونه', 'Diameter', 10, 6, 15),
      field('دامنه تنش', 'Stress amplitude', 180, 130, 220, 5, 'MPa'),
    ],
    metrics: [
      metric('چرخه', 'Cycles', 'N', ''),
      metric('آسیب', 'Damage', 'D', '%'),
      metric('عمر تخمینی', 'Predicted life', 'Nf', ''),
      metric('لنگر', 'Moment', 'M', 'N·m'),
    ],
    formula: 'σₐ = 32M/(πd³)     Nf = 10⁶ (S₆/σₐ)⁵     D = N/Nf',
  },
} satisfies Record<string, Bench>;

export type Station = keyof typeof benches;
export const stations = Object.keys(benches) as Station[];
export interface Specimen {
  id: Station;
  material: number;
  dimensions: number[];
}
export interface Trial extends Specimen {
  progress: number;
}
export const defaults = (id: Station): Specimen => ({
  id,
  material: 0,
  dimensions: benches[id].fields.map((f) => f[2]),
});

export function validSpecimen(s: Specimen) {
  if (
    !s ||
    !stations.includes(s.id) ||
    !Number.isInteger(s.material) ||
    s.material < 0 ||
    s.material >= benches[s.id].choices.length ||
    !Array.isArray(s.dimensions)
  )
    return false;
  const fields = benches[s.id].fields;
  return (
    s.dimensions.length === fields.length &&
    fields.every(([, , , min, max, step], i) => {
      const x = s.dimensions[i];
      return (
        Number.isFinite(x) &&
        x >= min &&
        x <= max &&
        Math.abs((x - min) / step - Math.round((x - min) / step)) < 1e-7
      );
    })
  );
}
export function validTrial(r: Trial) {
  return validSpecimen(r) && Number.isFinite(r.progress) && r.progress >= 0 && r.progress <= 1;
}
export type Reading = {
  values: [number, number, number, number];
  stage: Copy;
  // Geometry drivers for localised contraction and swinging hammer.
  neck?: number;
};
const linear: Copy = ['الاستیک', 'Elastic'];
const limit: Copy = ['حد آزمایش', 'Test limit'];
export const properties = (s: Specimen) =>
  TENSILE_MATERIALS[s.material === 4 ? 'gray_cast_iron' : metals[s.material]];
export const concreteStrength = [25, 35, 50];
export const expansion = [12, 23.6, 12.3, 16.5]; // microstrain/K
export const brinell = [125, 95, 240, 50];
export const absorbed = [110, 34, 75]; // J, illustrative not measured
export const fatigueStrength = [160, 100, 260]; // MPa at 10⁶ cycles

/** Prepare one run. SI prefixes are converted at the boundary. Internal forces in N,
 * lengths in mm and moduli in MPa, unless explicitly indicated (pendulum in m, kg, s).
 * Progress is a replay coordinate, not physical time or percentage of peak load. */
export function instrument(s: Specimen): (progress: number) => Reading {
  if (!validSpecimen(s)) throw new RangeError('Invalid specimen');
  const {
    id,
    material: i,
    dimensions: [a, b, c],
  } = s;
  const mat = properties(s);
  const E = mat.E_GPa * 1000,
    G = E / (2 * (1 + mat.nu));
  const area = (Math.PI * a ** 2) / 4,
    J = (Math.PI * a ** 4) / 32;
  const rad = Math.PI / 180,
    capacity = mat.sigmaPL_MPa;
  return (p) => {
    if (!Number.isFinite(p) || p < 0 || p > 1) throw new RangeError('Invalid progress');
    const stage: Copy = p === 0 ? ['آماده', 'Ready'] : p === 1 ? limit : linear;
    switch (id) {
      case 'tension': {
        // Expand the elastic interval on the scrubber to allow measuring the slope.
        const pl = capacity / E;
        const eps = p <= 0.2 ? pl * p * 5 : pl + (mat.epsF - pl) * ((p - 0.2) / 0.8) ** 2;
        const state = evalStressStrain(mat, eps);
        const phases: Record<typeof state.regime, Copy> = {
          elastic: linear,
          yield: ['تسلیم', 'Yield'],
          hardening: ['سخت‌شوندگی', 'Hardening'],
          necking: ['گلویی‌شدن', 'Necking'],
          fracture: ['آستانه شکست', 'Fracture'],
        };
        return {
          values: [eps * 100, state.sigmaEng_MPa, (state.sigmaEng_MPa * area) / 1000, eps * b],
          neck: state.neckFactor,
          stage: !p
            ? stage
            : mat.behavior === 'brittle' && p < 1 && eps > pl
              ? ['غیرخطی', 'Nonlinear']
              : phases[state.regime],
        };
      }
      case 'compression': {
        const x = 1.75 * p,
          sigma = concreteStrength[i] * x * (2 - x);
        return {
          values: [0.2 * x, sigma, (sigma * area) / 1000, 0.002 * x * b],
          stage: !p ? stage : x < 1 ? ['تراکم', 'Loading'] : ['پس از اوج', 'Post-peak'],
        };
      }
      case 'torsion': {
        const tau = (capacity * p) / Math.sqrt(3);
        const torque = (tau * 2 * J) / a;
        return { values: [(torque * b) / (J * G * rad), torque / 1000, tau, G / 1000], stage };
      }
      case 'bending': {
        const I = (b * c ** 3) / 12;
        const P = p * Math.min((8 * I * capacity) / (a * c), (48 * E * I) / (100 * a ** 2));
        return {
          values: [(P * a ** 3) / (48 * E * I), P / 1000, (P * a * c) / (8 * I), (P * a) / 4000],
          stage,
        };
      }
      case 'shear':
        return {
          values: [
            (area * b * p * capacity) / Math.sqrt(3) / 1000,
            (p * capacity) / Math.sqrt(3),
            area * b,
            (area * p * capacity) / Math.sqrt(3) / 1000,
          ],
          stage,
        };
      case 'buckling': {
        const critical = (Math.PI ** 3 * E * b ** 4) / (64 * a ** 2 * 1000);
        return {
          values: [p * 0.9 * critical, a / 1000 / (1 - 0.9 * p), critical, (4 * a) / b],
          stage: p > 0.88 ? ['نزدیک کمانش', 'Near buckling'] : stage,
        };
      }
      case 'spring': {
        const k = (G * a ** 4) / (8 * b ** 3 * c);
        const P = p * Math.min(k * 2 * c, (Math.PI * a ** 3 * capacity) / (16 * b * Math.sqrt(3)));
        return { values: [P / k, P, k, P ** 2 / (2000 * k)], stage };
      }
      case 'pressure': {
        const hoop = p * capacity;
        return { values: [(hoop * b) / a, hoop, hoop / 2, (a * hoop * (1 - mat.nu / 2)) / E], stage };
      }
      case 'thermal': {
        const alpha = expansion[i] / 1e6,
          dt = p * Math.min(100, capacity / (E * alpha));
        return {
          values: [dt, E * alpha * dt, a * alpha * dt, (E * alpha * dt * Math.PI * b ** 2) / 4000],
          stage,
        };
      }
      case 'hardness': {
        const d = p * b,
          h = (a - Math.sqrt(a ** 2 - d ** 2)) / 2;
        return {
          values: [d, (brinell[i] * Math.PI * a * h) / 102, brinell[i], h],
          stage: p ? ['فرورفتگی', 'Indenting'] : stage,
        };
      }
      case 'impact': {
        const scale = a * 9.81 * 0.75,
          start = b * rad;
        const end = Math.acos(Math.cos(start) + absorbed[i] / scale);
        const swing = p * (start + end),
          theta = swing - start;
        const loss = swing >= start ? absorbed[i] : 0;
        return {
          values: [
            swing / rad,
            Math.max(0, scale * (Math.cos(theta) - Math.cos(start)) - loss),
            loss,
            theta / rad,
          ],
          stage: loss ? ['پس از ضربه', 'After impact'] : ['پیش از ضربه', 'Before impact'],
        };
      }
      case 'fatigue': {
        const life = Math.round(1e6 * (fatigueStrength[i] / b) ** 5),
          cycles = Math.round(life * p);
        return {
          values: [cycles, (100 * cycles) / life, life, (b * Math.PI * a ** 3) / 32000],
          stage: p === 1 ? ['شکست', 'Fracture'] : p ? ['بار متناوب', 'Cyclic load'] : stage,
        };
      }
    }
  };
}

export function sample(s: Specimen, until = 1, count = 160) {
  const read = instrument(s);
  const points = Array.from({ length: count + 1 }, (_, i) => until * (i / count));
  if (s.id === 'tension') {
    const mat = properties(s),
      pl = mat.sigmaPL_MPa / (1000 * mat.E_GPa);
    points.push(0.2, 0.2 + 0.8 * Math.sqrt((mat.epsU - pl) / (mat.epsF - pl)));
  }
  if (s.id === 'compression') points.push(1 / 1.75);
  if (s.id === 'impact') {
    const hit = s.dimensions[1] / read(1).values[0];
    points.push(hit - 1e-8, hit + 1e-8);
  }
  return [...new Set(points.filter((x) => x <= until))].sort((a, b) => a - b).map((p) => read(p).values);
}

// Use a strictly increasing control channel, even past peak stress and impact.
export function controlAxis(id: Station) {
  return id === 'torsion' || id === 'bending' || id === 'spring' ? 1 : 0;
}
export function seek(s: Specimen, value: number): number | undefined {
  const read = instrument(s),
    axis = controlAxis(s.id),
    max = read(1).values[axis];
  if (!Number.isFinite(value) || value < 0 || value > max || (s.id === 'fatigue' && !Number.isInteger(value)))
    return;
  if (value === max) return 1;
  if (s.id !== 'tension') return value / max;
  const mat = properties(s),
    pl = mat.sigmaPL_MPa / (10 * mat.E_GPa);
  return value <= pl ? (0.2 * value) / pl : 0.2 + 0.8 * Math.sqrt((value - pl) / (max - pl));
}

/** Meaningful stops on the replay coordinate for the expanded chart. */
export function checkpoints(s: Specimen): [Copy, number][] {
  const end: [Copy, number] = [['پایان آزمایش', 'End of test'], 1];
  switch (s.id) {
    case 'tension': {
      const m = properties(s);
      const points: [Copy, number][] = [[['حد تناسب', 'Proportional limit'], 0.2]];
      if (m.epsU < m.epsF) points.push([['اوج تنش', 'Peak stress'], seek(s, 100 * m.epsU)!]);
      return [...points, [['شکست', 'Fracture'], 1]];
    }
    case 'compression':
      return [
        [['نیمهٔ شاخهٔ صعودی', 'Midway to peak strain'], 0.5 / 1.75],
        [['اوج فشار', 'Peak stress'], 1 / 1.75],
        end,
      ];
    case 'impact': {
      const hit = s.dimensions[1] / instrument(s)(1).values[0];
      return [
        [['پیش از ضربه', 'Before impact'], hit - 1e-8],
        [['پس از ضربه', 'After impact'], hit + 1e-8],
        end,
      ];
    }
    case 'buckling':
      return [
        [['نصف بار بحرانی', 'Half critical load'], 5 / 9],
        [['۸۰٪ بار بحرانی', '80% critical load'], 8 / 9],
        end,
      ];
    default:
      return [[['یک‌چهارم مسیر', 'Quarter run'], 0.25], [['نیمهٔ مسیر', 'Half run'], 0.5], end];
  }
}
