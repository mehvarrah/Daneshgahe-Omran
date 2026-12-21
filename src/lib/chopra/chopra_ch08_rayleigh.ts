import { evalHalfSinePulseNorm } from './chopra_ch04_textbook_physics';
import { acceleration, dt, endTime } from './chopra_el_centro_input';
import { GRAVITY, solveSdofGroundMotion } from './chopra_dynamics_engine';
import type { RecordStudio } from './chopra_sim_engine';

// Table 8.5.1. With s = x/L, the three dimensionless integrals are
// ∫ψ² ds, ∫(d²ψ/ds²)² ds and ∫ψ ds. All shapes have unit tip deflection.
export const trialShapes = {
  cubic: {
    fa: 'بار نوک',
    en: 'Tip load',
    shape: (s: number) => (s * s * (3 - s)) / 2,
    mass: 33 / 140,
    stiffness: 3,
    load: 3 / 8,
    formula: String.raw`\psi=\frac{s^2(3-s)}{2}`,
  },
  cosine: {
    fa: 'کسینوسی',
    en: 'Cosine',
    shape: (s: number) => 1 - Math.cos((Math.PI * s) / 2),
    mass: 1.5 - 4 / Math.PI,
    stiffness: Math.PI ** 4 / 32,
    load: 1 - 2 / Math.PI,
    formula: String.raw`\psi=1-\cos(\pi s/2)`,
  },
  quadratic: {
    fa: 'سهمی',
    en: 'Parabola',
    shape: (s: number) => s * s,
    mass: 1 / 5,
    stiffness: 4,
    load: 1 / 3,
    formula: String.raw`\psi=s^2`,
  },
};
export type TrialShape = keyof typeof trialShapes;
export interface TowerModel {
  shape: TrialShape;
  height: number;
}
export const initialTower: TowerModel = { shape: 'cosine', height: 30 };
export const exactCoefficient = 1.875104068711961 ** 2;

/** Uniform Euler–Bernoulli cantilever, using the university exercise in kN, m, t. */
export function towerProperties({ shape, height }: TowerModel) {
  if (!(height > 0 && Number.isFinite(height))) throw new RangeError('Height must be finite and positive');
  const psi = trialShapes[shape];
  const totalMass = 4 * height;
  const EI = 1.8e7;
  const mass = totalMass * psi.mass;
  const stiffness = (EI * psi.stiffness) / height ** 3;
  const load = totalMass * psi.load;
  const omega = Math.sqrt(stiffness / mass);
  const coefficient = Math.sqrt(psi.stiffness / psi.mass);
  const gamma = load / mass;
  return {
    mass,
    stiffness,
    load,
    omega,
    coefficient,
    gamma,
    effectiveMass: load * gamma,
    period: (2 * Math.PI) / omega,
    errorPct: 100 * (coefficient / exactCoefficient - 1),
    exactOmega: exactCoefficient * Math.sqrt(EI / (4 * height ** 4)),
  };
}

const recordedPga = Math.max(...acceleration.map(Math.abs)) / GRAVITY;
export function createTowerStudio(model: TowerModel): RecordStudio {
  const prop = towerProperties(model);
  const shapeAt = trialShapes[model.shape].shape;
  return ({ zeta, pga }) => {
    const linear = solveSdofGroundMotion(prop.period, zeta, acceleration, dt);
    const scale = ((prop.gamma * pga) / recordedPga) * 1000;
    const peakMm = linear.peakU * scale;
    const peakIndex = linear.u.findIndex((u) => Math.abs(u) === linear.peakU);
    const history = linear.u.flatMap((u, i) =>
      i % 5 === 0 || i === peakIndex ? [{ x: i * dt, y: u * scale }] : []
    );
    const motion = {
      duration: endTime,
      scaleMm: Math.max(1, peakMm),
      shapeAt,
      mmAt(t: number) {
        const pos = (Math.max(0, t) % endTime) / dt;
        const i = Math.floor(pos);
        return (linear.u[i] + (linear.u[i + 1] - linear.u[i]) * (pos - i)) * scale;
      },
    };
    // V_b = M* A, where A is pseudo-acceleration of the oscillator before participation scaling.
    const shear = (prop.effectiveMass * prop.omega ** 2 * linear.peakU * pga) / recordedPga;
    return {
      motion,
      metrics: [
        { id: 'period', labelFa: 'دوره', labelEn: 'Period', value: prop.period.toFixed(3), unit: 's' },
        {
          id: 'gamma',
          labelFa: 'ضریب مشارکت',
          labelEn: 'Participation',
          value: prop.gamma.toFixed(3),
          unit: 'Γ',
        },
        {
          id: 'peak',
          labelFa: 'اوج حرکت نوک',
          labelEn: 'Peak tip motion',
          value: peakMm.toFixed(1),
          unit: 'mm',
        },
        {
          id: 'shear',
          labelFa: 'برش پایهٔ برآوردی',
          labelEn: 'Est. base shear',
          value: shear.toFixed(1),
          unit: 'kN',
        },
      ],
      charts: [
        {
          id: 'history',
          titleFa: 'حرکت نوک نسبت به پایه',
          titleEn: 'Tip motion relative to base',
          xLabelFa: 'زمان (s)',
          xLabelEn: 'Time (s)',
          yLabelFa: 'z (mm)',
          yLabelEn: 'z (mm)',
          markerX: peakIndex * dt,
          markerLabel: (peakIndex * dt).toFixed(3) + ' s',
          series: [
            {
              id: 'motion',
              labelFa: 'جابه‌جایی نسبی',
              labelEn: 'Relative displacement',
              color: '#1782ef',
              points: history,
            },
          ],
        },
        {
          id: 'profile',
          titleFa: 'اوج جابه‌جایی در هر ارتفاع',
          titleEn: 'Peak displacement by elevation',
          xLabelFa: 'ارتفاع (m)',
          xLabelEn: 'Height (m)',
          yLabelFa: '|u| (mm)',
          yLabelEn: '|u| (mm)',
          series: [
            {
              id: 'tip',
              labelFa: 'پوش تغییرشکل',
              labelEn: 'Envelope',
              color: '#1782ef',
              points: Array.from({ length: 101 }, (_, i) => ({
                x: (model.height * i) / 100,
                y: peakMm * shapeAt(i / 100),
              })),
            },
          ],
        },
      ],
    };
  };
}

// Examples 8.6–8.9, with identical floors and stories. Return factors of m, k and sqrt(k/m).
export function fiveStoryFrame(staticLoads: boolean) {
  const ordinates = staticLoads ? [5, 9, 12, 14, 15] : [1, 2, 3, 4, 5];
  const psi = ordinates.map((n) => n / ordinates[4]);
  const mass = psi.reduce((sum, x) => sum + x * x, 0);
  const stiffness = psi.reduce((sum, x, i) => sum + (x - (psi[i - 1] ?? 0)) ** 2, 0);
  const load = psi.reduce((sum, x) => sum + x, 0);
  const coefficient = Math.sqrt(stiffness / mass);
  const exact = 2 * Math.sin(Math.PI / 22);
  return {
    psi,
    mass,
    stiffness,
    load,
    gamma: load / mass,
    coefficient,
    errorPct: 100 * (coefficient / exact - 1),
  };
}

/** Example 8.4. One traversing force with negligible mass, first sine mode, no damping.
 * Normalize by the exact static midspan deflection P L³/(48 EI), not by P / k_tilde.
 */
export function bridgeCrossing(mph: number) {
  if (!(mph >= 20 && mph <= 90)) throw new RangeError('Choose a speed of 20–90 mph');
  const span = 200; // ft
  const speed = (mph * 5280) / 3600;
  const transit = span / speed;
  const omega = (Math.PI / span) ** 2 * Math.sqrt((576000 * 700) / (11 / 32.2));
  const period = (2 * Math.PI) / omega;
  const pulse = Math.PI / transit;
  const response = (t: number) => (96 / Math.PI ** 4) * evalHalfSinePulseNorm(t, transit, omega, 0);
  // During this slow crossing the stationary points satisfy cos(Ωt) = cos(ωt).
  // Include entry, exit and the largest free-vibration amplitude after exit.
  const times = [0, transit];
  for (const delta of [omega - pulse, omega + pulse]) {
    for (let n = 1; (2 * Math.PI * n) / delta < transit; n++) times.push((2 * Math.PI * n) / delta);
  }
  times.push(transit / 2 + ((Math.ceil(transit / period - 0.5) + 0.5) * period) / 2);
  const peakTime = times.reduce((a, b) => (Math.abs(response(a)) >= Math.abs(response(b)) ? a : b));
  return {
    transit,
    period,
    omega,
    response,
    peakTime,
    impact: Math.abs(response(peakTime)),
    duration: transit + period,
  };
}
