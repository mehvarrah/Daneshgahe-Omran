import { Download, Gauge } from 'lucide-react';
import {
  binders, complete, density, Gsb, marshall, mean, mixes, penetration, softening, stage, type Station,
} from '../../lib/asphalt_lab/experiments';
import type { Run } from '../../lib/soil_lab/experiments';
import type { Translate } from '../soil-lab/lessonTypes';
import { Chart, disclaimer, saveTable, Table } from '../soil-lab/Readings';
import type { TestLesson } from './testLessons';

type Data = { id: Station; run: Run; t: Translate };

function readings({ id, run, t }: Data, p: number) {
  const i = run.option, step = run.step;
  const mix = mixes[i], binder = binders[i];
  const u = stage(run, p, 2);
  if (id === 'marshall') {
    const { x, force, peak, flow } = marshall(i, u);
    return complete(id, run)
      ? [[t('استقامت', 'Stability'), peak.toFixed(1) + ' kN'], [t('روانی', 'Flow'), flow.toFixed(1) + ' mm']]
      : [[t('بار', 'Load'), force.toFixed(2) + ' kN'], [t('جابه‌جایی', 'Travel'), x.toFixed(2) + ' mm']];
  }
  if (id === 'density') {
    const { Gmb, Va } = density(mix);
    return complete(id, run) ? [['Gmb', Gmb.toFixed(3)], [t('فضای خالی', 'Air voids'), Va.toFixed(2) + '%']]
      : [['A', step ? mix.dry + ' g' : '—'], ['C', step > 1 ? mix.submerged + ' g' : '—'], ['Gmm', mix.Gmm.toFixed(3)]];
  }
  if (id === 'penetration') {
    const a = penetration(i, u), avg = mean(binder.dmm);
    if (step < 2) return [[t('دما', 'Temperature'), (20 + 5 * stage(run, p, 0)).toFixed(1) + ' °C'], [t('جرم', 'Mass'), '100 g']];
    return complete(id, run)
      ? [[t('میانگین', 'Mean'), avg + ' dmm'], [t('عمق', 'Depth'), (avg / 10).toFixed(1) + ' mm']]
      : [[t('نقطه', 'Point'), String(a.index + 1)], [t('زمان', 'Time'), a.elapsed.toFixed(1) + ' s'], [t('نفوذ', 'Depth'), a.depth.toFixed(0) + ' dmm']];
  }
  const { temperature, drops } = softening(i, u, stage(run, p, 0));
  return complete(id, run)
    ? [[t('نقطهٔ نرمی', 'Softening point'), mean(binder.celsius).toFixed(1) + ' °C']]
    : [[t('دمای حمام', 'Bath'), temperature.toFixed(1) + ' °C'], [t('تماس با صفحه', 'Contacts'), drops.filter(d => d === 1).length + ' / 2']];
}

export function TestMeter({ p, ...data }: Data & { p: number }) {
  return <div className="sl-meter uni-kpi"><Gauge size={17} aria-hidden />
    {readings(data, p).map(([name, value]) => <div key={name}>
      <small>{name}</small><strong dir="ltr">{value}</strong>
    </div>)}
  </div>;
}

export function LoadPlot({ run, p, t }: Omit<Data, 'id'> & { p: number }) {
  const i = run.option, u = stage(run, p, 2);
  const { flow, peak, x, force } = marshall(i, u);
  const fit = Array.from({ length: 101 }, (_, n) => {
    const a = marshall(i, n * u / 100);
    return [a.x, a.force];
  });
  return <Chart caption={t('بار (کیلونیوتن) بر حسب جابه‌جایی (میلی‌متر)', 'Load (kN) vs travel (mm)')}
    xs={[0, 1, 2, 3, 4, 5]} ys={[0, 4, 8, 12, 16]} fit={fit}
    points={x >= flow ? [[flow, peak]] : []} mark={u === 1 ? [flow, peak] : [x, force]} />;
}

function report(id: Station, trials: number[], t: Translate) {
  const options = [...trials].sort((a, b) => a - b);
  switch (id) {
    case 'marshall':
      return [['Pb (%)', t('استقامت (kN)', 'Stability (kN)'), t('روانی (mm)', 'Flow (mm)')],
        ...options.map(i => [mixes[i].Pb, mixes[i].peak, mixes[i].flow])];
    case 'density':
      return [['Pb (%)', 'A (g)', 'C (g)', 'B (g)', 'Gmm', 'Gmb', 'Va (%)', 'VMA (%)', 'VFA (%)'],
        ...options.map(i => {
          const m = mixes[i], a = density(m);
          return [m.Pb, m.dry, m.submerged, m.ssd, m.Gmm, a.Gmb.toFixed(3), a.Va.toFixed(2), a.VMA.toFixed(2), a.VFA.toFixed(2)];
        })];
    case 'penetration':
      return [[t('قیر', 'Binder'), 'P₁', 'P₂', 'P₃', t('میانگین (dmm)', 'Mean (dmm)')],
        ...options.map(i => [binders[i].name, ...binders[i].dmm, mean(binders[i].dmm)])];
    case 'softening':
      return [[t('قیر', 'Binder'), 'T₁ (°C)', 'T₂ (°C)', t('میانگین (°C)', 'Mean (°C)')],
        ...options.map(i => [binders[i].name, ...binders[i].celsius, mean(binders[i].celsius)])];
  }
}

export function TestNotebook({ lesson, ...data }: Data & { lesson: TestLesson }) {
  const { id, run, t } = data;
  const rows = report(id, run.trials, t);
  const extra = id === 'density' ? [
    'Gsb = ' + Gsb + ' · VMA = 100 − Gmb (100 − Pb) / Gsb',
    'VFA = 100 (VMA − Va) / VMA',
  ] : [];
  const conditions = { marshall: '60 °C · 50.8 mm/min', penetration: '25 °C · 100 g · 5 s', softening: '5 °C/min', density: 'Gsb = ' + Gsb };
  return <div className="sl-stack">
    <strong>{lesson.options[run.option]} · <bdi dir="ltr">{conditions[id]}</bdi></strong>
    <TestMeter {...data} p={0} />
    {id === 'marshall' && complete(id, run) && <LoadPlot run={run} p={0} t={t} />}
    {run.trials.length ? <Table rows={rows} /> :
      <p>{t('پس از پایان آزمایش، نتایج نمونه‌ها در این جدول ثبت می‌شوند.', 'Finish a test to add its results to the comparison table.')}</p>}
    {[lesson.formula, ...extra].map(eq => <div key={eq} className="sl-equation uni-inset" dir="ltr">{eq}</div>)}
    <p>{lesson.interpretation}</p>
    <button className="sl-outline lg-btn-clear" disabled={!run.trials.length}
      onClick={() => saveTable('asphalt-' + id, [[disclaimer(t)], [lesson.title, conditions[id]], ...rows])}>
      <Download size={16}/>{t('دریافت جدول CSV', 'Download CSV')}
    </button>
  </div>;
}
