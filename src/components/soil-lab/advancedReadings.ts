import {
  backPressure, cupBlows, cupProgress, directShear, failure, fitLine, flow,
  limits, stage, strength, stressLevels, triaxial, type Advanced,
} from '../../lib/soil_lab/advanced';
import { complete, ease, type Run } from '../../lib/soil_lab/experiments';
import type { Translate } from './lessonTypes';

export type Row = (number | string)[];
export interface Plot {
  caption: string;
  points: number[][];
  xs: number[];
  ys: number[];
  log?: boolean;
  fit?: number[][];
  mark?: number[];
}

const kPa = (value: number) => +value.toFixed(1) + ' kPa';

export function advancedReading(id: Advanced, r: Run, p: number, t: Translate): [string, string][] {
  const { step: s, option: i } = r;
  const travel = stage(s, p, 3);
  if (id === 'shear' || id === 'triaxial') {
    if (complete(id, r)) {
      const result = strength(id, r.trials);
      return [['φ′', result.phi.toFixed(2) + '°'], ['c′', result.cohesion.toFixed(2) + ' kPa']];
    }
    if (id === 'shear') {
      const a = directShear(i, travel);
      if (s < 3) return [['σ′n', kPa(a.normal)], [t('بار قائم هدف', 'Target load'), a.vertical + ' N']];
      if (s === 4) {
        const peak = directShear(i, 0.5);
        return [[t('نیروی اوج', 'Peak force'), peak.force.toFixed(1) + ' N'], ['τ peak', kPa(peak.shear)]];
      }
      return [['δ', a.displacement.toFixed(2) + ' mm'], ['F', a.force.toFixed(1) + ' N'], ['τ', kPa(a.shear)]];
    }
    const a = triaxial(i, travel);
    if (s < 3) {
      const b = backPressure * ease(stage(s, p, 1));
      const total = b + 10 * ease(stage(s, p, 1)) + (a.minor - 10) * ease(stage(s, p, 2));
      return [[t('سلول', 'Cell'), kPa(total)], ['u', kPa(b)], [t('هدف', 'Target σ′₃'), kPa(a.minor)]];
    }
    if (s === 4) {
      const peak = triaxial(i, 0.6);
      return [['σ′₃', kPa(peak.minor)], ['q peak', kPa(peak.q)], ['σ′₁', kPa(peak.major)]];
    }
    return [['εₐ', (100 * a.strain).toFixed(2) + '%'], ['q', kPa(a.q)], ['ΔV', a.outflow.toFixed(2) + ' mL']];
  }
  if (id === 'atterberg') {
    const a = limits(i);
    if (s <= 1) return [[t('ارتفاع سقوط', 'Drop height'), '10 mm'], [t('بسته‌شدن شیار', 'Closure'), '12.7 mm']];
    if (s < 5) {
      const c = cupProgress(s, p);
      return [[t('ضربه', 'Blows'), String(c.blows)], [t('طول بسته‌شده', 'Closed length'), c.closure.toFixed(1) + ' mm']];
    }
    if (s < 7) return [['LL', a.liquid.toFixed(1) + '%'], [t('قطر نهایی فتیله', 'Thread target'), '3.2 mm']];
    return [['LL', a.liquid.toFixed(1) + '%'], ['PL', a.plastic.toFixed(1) + '%'], ['PI', a.index.toFixed(1) + '%']];
  }
  const f = flow(i, travel);
  if (s < 3) return [['L', f.length + ' cm'], ['A', f.area + ' cm²'], ['h₀', f.h0 + ' cm']];
  if (s === 5) return [[t('هدایت هیدرولیکی', 'Hydraulic conductivity'), f.k!.toPrecision(4) + ' cm/s']];
  return [['t', f.time.toFixed(0) + ' s'], ['h', f.head.toFixed(1) + ' cm'], ['V', f.volume.toFixed(1) + ' mL']];
}

export function loadingCurve(id: 'shear' | 'triaxial', i: number, p: number, t: Translate, details?: Row[]): Plot {
  const direct = id === 'shear';
  const ticks = Array.from({ length: 11 }, (_, n) => n / 10).filter(v => v < p);
  ticks.push(p);
  details?.push(direct ? ['δ (mm)', 'F (N)', 'τ (kPa)'] : ['εₐ (%)', 'ΔV (mL)', 'A (mm²)', 'F (N)', 'q (kPa)']);
  const points = ticks.map(v => {
    if (direct) {
      const a = directShear(i, v);
      details?.push([a.displacement.toFixed(1), a.force.toFixed(1), a.shear.toFixed(1)]);
      return [a.displacement, a.shear];
    }
    const b = triaxial(i, v);
    details?.push([(100 * b.strain).toFixed(1), b.outflow.toFixed(2), b.area.toFixed(1), b.force.toFixed(1), b.q.toFixed(1)]);
    return [100 * b.strain, b.q];
  });
  const peak = direct ? directShear(i, 0.5).shear : triaxial(i, 0.6).q;
  const top = Math.ceil(peak / 20) * 20;
  return {
    caption: direct ? t('تنش برشی (kPa) بر حسب جابه‌جایی (mm)', 'Shear stress (kPa) vs travel (mm)')
      : t('تنش انحرافی (kPa) بر حسب کرنش محوری (٪)', 'Deviator stress (kPa) vs axial strain (%)'),
    xs: direct ? [0, 1.5, 3, 4.5, 6] : [0, 3, 6, 9, 12, 15],
    ys: [0, top / 4, top / 2, 3 * top / 4, top], points,
  };
}

interface Report {
  rows: Row[];
  details: Row[];
  graph?: Plot;
  trace?: Plot;
  formula: string;
  description: string;
}

export function advancedReport(id: Advanced, r: Run, t: Translate, selected: number | null): Report {
  const rows: Row[] = [], details: Row[] = [];
  const { step: s, option } = r;
  if (id === 'shear' || id === 'triaxial') {
    const direct = id === 'shear';
    const trials = [...r.trials].sort((a, b) => a - b);
    const points = trials.map(i => failure(id, i));
    rows.push(direct ? ['σ′n (kPa)', 'Fmax (N)', 'τmax (kPa)'] : ['σ′₃ (kPa)', 'qmax (kPa)', 'σ′₁ (kPa)']);
    points.forEach(([x, y], i) => rows.push([x, direct ? directShear(trials[i], 0.5).force.toFixed(1) : y - x, +y.toFixed(1)]));
    const graph: Plot = {
      caption: direct ? t('تنش برشی اوج بر حسب تنش قائم مؤثر (kPa)', 'Peak shear vs effective normal stress (kPa)')
        : t('تنش اصلی بزرگ در گسیختگی بر حسب تنش محصورکنندهٔ مؤثر (kPa)', 'Major vs minor effective stress at failure (kPa)'),
      xs: [0, ...stressLevels], ys: direct ? [0, 40, 80, 120, 160] : [0, 175, 350, 525, 700], points,
    };
    if (complete(id, r)) {
      const line = fitLine(points);
      graph.fit = [[0, line.intercept], [200, 200 * line.slope + line.intercept]];
    }
    const i = selected ?? r.trials.at(-1);
    let trace: Plot | undefined;
    if (i !== undefined) {
      trace = loadingCurve(id, i, 1, t, details);
    }
    return { rows, details, graph, trace,
      formula: direct ? 'τ = F / A₀   ·   τmax = c′ + σ′n tan φ′'
        : 'σ′₁ = m σ′₃ + b   ·   sin φ′ = (m−1)/(m+1)   ·   c′ = b/(2√m)',
      description: direct ? t('سطح اولیه ۳۶۰۰ میلی‌متر مربع است. از سه نقطهٔ اوج، شیب خط و عرض از مبدأ را پیدا کن. افت تنش پس از اوج را در نمودار هر نمونه ببین.', 'Initial area is 3600 mm². Use the three peaks to find the slope and intercept. Inspect post-peak softening for each specimen.')
        : t('تنش انحرافی از تقسیم نیرو بر سطح تصحیح‌شده به دست می‌آید. برای سطح، حجم باقی‌مانده را بر ارتفاع جاری تقسیم کن. خروج آب مثبت است. شیب و عرض از مبدأ را از سه جفت تنش مؤثر در اوج بگیر.', 'Divide force by corrected area to obtain q. Area is remaining volume divided by current height. Outflow is positive. Fit the three effective stress pairs at peak q.') };
  }
  if (id === 'atterberg') {
    const a = limits(option);
    const count = Math.max(0, Math.min(3, s - 2));
    const points = a.points.slice(0, count);
    rows.push(['N / PL', t('تر (g)', 'Wet (g)'), t('خشک (g)', 'Dry (g)'), 'w (%)']);
    a.readings.slice(0, s === 7 ? 5 : count).forEach((m, j) => rows.push([cupBlows[j] ?? 'PL ' + (j - 2), m.wet, m.dry, m.w.toFixed(1)]));
    const graph: Plot = { caption: t('رطوبت (٪) بر حسب تعداد ضربه در مقیاس لگاریتمی', 'Water content (%) vs blows on a log scale'),
      xs: [15, 20, 25, 30, 35], ys: option ? [52, 56, 60, 64, 68] : [36, 39, 42, 45, 48], log: true, points };
    if (count === 3) {
      const line = fitLine(points.map(([x, y]) => [Math.log10(x), y]));
      graph.fit = [15, 35].map(x => [x, line.slope * Math.log10(x) + line.intercept]);
      graph.mark = [25, a.liquid];
    }
    return { rows, details, graph, formula: 'LL = w(N = 25)   ·   PI = LL − PL',
      description: t('جرم قوطی در هر دو توزین ۱۲ گرم است. رطوبت را از تقسیم جرم آب بر جرم خشک خاک به دست بیاور. خط برازش در ۲۵ ضربه، حد روانی و میانگین دو رطوبت فتیله، حد خمیری است.', 'Both weighings include a 12 g tin. Divide water mass by dry soil mass to find w. Read LL at 25 blows on the fitted line. Average the two thread readings for PL.') };
  }
  const a = flow(option, 1);
  rows.push(['t (s)', 'h (cm)', 'V (mL)']);
  const graph: Plot = {
    caption: a.falling ? t('اختلاف بار (cm) بر حسب زمان (s)', 'Head difference (cm) vs time (s)') : t('حجم خروجی (mL) بر حسب زمان (s)', 'Collected volume (mL) vs time (s)'),
    xs: [0, a.time / 4, a.time / 2, 3 * a.time / 4, a.time], ys: a.falling ? [20, 30, 40, 50] : [0, 50, 100, 150, 200], points: [],
  };
  if (s >= 4) for (let j = 0; j <= 8; j++) {
    const b = flow(option, j / 8);
    graph.points.push([b.time, a.falling ? b.head : b.volume]);
    rows.push([b.time, b.head.toFixed(2), b.volume.toFixed(2)]);
  }
  return { rows, details, graph,
    formula: a.falling ? 'k = aL ln(h₀/h₁) / (A t)' : 'k = VL / (A h t)',
    description: t('طول نمونه ۱۲ سانتی‌متر و سطح آن ۵۰ سانتی‌متر مربع است. ', 'Specimen length is 12 cm and area is 50 cm². ') +
      (a.falling ? t('سطح مقطع لوله یک سانتی‌متر مربع است. از لگاریتم طبیعی نسبت اختلاف بار اولیه به نهایی استفاده کن.', 'Standpipe area is 1 cm². Use the natural logarithm of initial to final head difference.')
        : t('هر میلی‌لیتر یک سانتی‌متر مکعب است. دبی برابر حجم جمع‌آوری‌شده تقسیم بر زمان است.', 'Each mL equals one cm³. Discharge is collected volume divided by elapsed time.')) };
}
