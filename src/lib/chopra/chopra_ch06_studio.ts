import { EL_CENTRO_1940_NS_G } from './chopra_ch01_lab_engine';
import { endTime, recordSpectrum, spectrumPoint } from './chopra_ch06_spectrum';
import type { ChartSpec, LiveMetric, SimParams } from './chopra_sim_engine';

const recordedPga = Math.max(...EL_CENTRO_1940_NS_G.map(Math.abs));

/** Keep the most recent spectrum per viewer. For a linear oscillator, scaling PGA scales every ordinate. */
export function createRecordStudio() {
  let last: { damping: number; points: ReturnType<typeof recordSpectrum> } | undefined;
  return ({ Tn, zeta, pga }: Pick<SimParams, 'Tn' | 'zeta' | 'pga'>) => {
    if (last?.damping !== zeta) last = { damping: zeta, points: recordSpectrum(zeta) };
    const point = spectrumPoint(Tn, zeta, true);
    const factor = pga / recordedPga;
    const history = point.history.map(({ x, y }) => ({ x, y: y * factor }));
    const peak = point.displacementMm * factor;

    // Ground-fixed frame. Magnify small drifts and limit the visual scale to fit the viewport.
    const motion = {
      duration: endTime,
      scaleMm: Math.max(100, peak),
      mmAt(t: number) {
        const time = Math.max(0, t) % endTime;
        let lo = 0,
          hi = history.length - 1;
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (history[mid].x <= time) lo = mid;
          else hi = mid;
        }
        const a = history[lo],
          b = history[hi];
        return a.y + ((time - a.x) * (b.y - a.y)) / (b.x - a.x);
      },
    };
    const metrics: LiveMetric[] = [
      { id: 'D', labelFa: 'تغییرشکل', labelEn: 'Deformation', value: peak.toFixed(1), unit: 'mm' },
      {
        id: 'V',
        labelFa: 'شبه‌سرعت',
        labelEn: 'Pseudo-velocity',
        value: (factor * point.pseudoVelocity).toFixed(3),
        unit: 'm/s',
      },
      {
        id: 'A',
        labelFa: 'شبه‌شتاب',
        labelEn: 'Pseudo-accel.',
        value: (factor * point.pseudoG).toFixed(3),
        unit: 'g',
      },
      {
        id: 'absolute',
        labelFa: 'اوج شتاب مطلق',
        labelEn: 'Peak absolute',
        value: (factor * point.absoluteG).toFixed(3),
        unit: 'g',
      },
    ];
    const charts: ChartSpec[] = [
      {
        id: 'history',
        titleFa: 'تاریخچهٔ تغییرشکل قاب',
        titleEn: 'Deformation history',
        xLabelFa: 'زمان (s)',
        xLabelEn: 'Time (s)',
        yLabelFa: 'u (mm)',
        yLabelEn: 'u (mm)',
        markerX: point.peakTime,
        markerLabel: point.peakTime.toFixed(3) + ' s',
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
        id: 'spectrum',
        titleFa: 'طیف شبه‌شتاب رکورد مقیاس‌شده',
        titleEn: 'Scaled record spectrum',
        xLabelFa: 'دوره (s)',
        xLabelEn: 'Period (s)',
        yLabelFa: 'A (g)',
        yLabelEn: 'A (g)',
        markerX: Tn,
        markerLabel: Tn.toFixed(2) + ' s',
        series: [
          {
            id: 'elastic',
            labelFa: 'پاسخ الاستیک',
            labelEn: 'Elastic response',
            color: '#1782ef',
            points: last.points.map((p) => ({ x: p.period, y: p.pseudoG * factor })),
          },
        ],
      },
    ];
    return { motion, metrics, charts };
  };
}

export type RecordMotion = ReturnType<ReturnType<typeof createRecordStudio>>['motion'];
