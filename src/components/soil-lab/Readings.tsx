import { isAdvanced, stressLevels } from '../../lib/soil_lab/advanced';
import { advancedReading, advancedReport, type Row, type Plot } from './advancedReadings';
import { useState } from 'react';
import { Download, Gauge } from 'lucide-react';
import {
  compactionPeak, complete, gradation, hammer, loadReading, minutes, mold, oedometer, oven,
  pressures, proctor, ramp, sampleMass, type Run, type Station,
} from '../../lib/soil_lab/experiments';
import type { Lesson, Translate } from './lessons';

type Data = { id: Station; run: Run; t: Translate };
const fmt = (n: number) => n.toFixed(3);
export const disclaimer = (t: Translate) => t('داده آموزشی فرضی', 'Synthetic Educational Data');

function reading({ id, run: r, t }: Data, p: number): [string, string][] {
  if (isAdvanced(id)) return advancedReading(id, r, p, t);
  const s = r.step;
  if (id === 'sieve') {
    const rows = gradation(r.option);
    if (!s) return [[t('جرم نمونه', 'Specimen mass'), p > 0.46 ? sampleMass + ' g' : '—']];
    if (s === 2 && p) return [[t('زمان لرزش', 'Shaking time'), Math.round(600 * ramp(p, 0.27, 0.85)) + ' s']];
    if (s <= 3) return [[t('جرم اولیه', 'Starting mass'), sampleMass + ' g']];
    const row = rows[s - 4];
    return [[row.mm ? t('مانده روی ', 'Retained on ') + row.no : t('زیرالکی', 'Pan'), row.mass + ' g'],
      row.mm ? [t('عبوری', 'Passing'), row.passing + '%'] : [t('جمع مانده‌ها', 'Total recovered'), rows.reduce((a, x) => a + x.mass, 0) + ' g']];
  }
  if (id === 'proctor') {
    if (complete(id, r)) {
      const best = compactionPeak(r.trials);
      return [[t('بهترین رطوبت آزموده', 'Best trial moisture'), best.w + '%'], ['ρd, max', fmt(best.dry) + ' g/cm³']];
    }
    const a = proctor(r.option);
    return [[t('رطوبت نمونه', 'Water content'), a.w + '%'],
      s > 0 && s < 4 ? [t('ضربه در لایه', 'Blows in layer'), hammer(p).blows + ' / ' + mold.blows]
        : [t('حجم قالب', 'Mold volume'), mold.volume + ' cm³']];
  }
  if (id === 'oedometer') {
    const a = loadReading(r, p);
    return s < 2 ? [[t('مسیر زهکشی', 'Drainage path'), a.path + ' mm'], [t('ضخامت اولیه', 'Thickness'), '20 mm']]
      : [[t('تنش', 'Stress'), a.pressure + ' kPa'], [t('زمان', 'Time'), +a.time.toFixed(2) + ' min'], [t('نشست', 'Settlement'), a.settlement.toFixed(2) + ' mm']];
  }
  const a = oven(r.option);
  if (!s) return [[t('جرم ظرف', 'Tin mass'), '—']];
  if (s === 1) return [[t('جرم ظرف', 'Tin mass'), a.tare + ' g']];
  if (s < 4) return [[t('ظرف با خاک مرطوب', 'Tin + wet soil'), a.wet + ' g'], [t('دمای آون', 'Oven setting'), '110 °C']];
  return [[t('جرم آب', 'Water'), a.water.toFixed(1) + ' g'], [t('رطوبت', 'Water content'), a.w.toFixed(1) + '%']];
}

export function Meter({ progress, ...data }: Data & { progress: number }) {
  return <div className="sl-meter uni-kpi"><Gauge size={17} aria-hidden />
    {reading(data, progress).map(([label, value]) => <div key={label}>
      <small>{label}</small><strong dir="ltr">{value}</strong>
    </div>)}
  </div>;
}

export function Chart({ caption, points, xs, ys, log, fit, mark }: Plot) {
  const scale = (n: number) => log ? Math.log10(n) : n;
  const x = (n: number) => 35 + 232 * (scale(n) - scale(xs[0])) / (scale(xs.at(-1)!) - scale(xs[0]));
  const y = (n: number) => 112 - 97 * (n - ys[0]) / (ys.at(-1)! - ys[0]);
  return <figure className="sl-plot lg-observatory-stage">
    <figcaption>{caption}</figcaption>
    <svg viewBox="0 0 292 138" direction="ltr" role="img" aria-label={caption}>
      {ys.map(n => <g key={n}>
        <line x1="35" y1={y(n)} x2="267" y2={y(n)} stroke="var(--obs-grid)" />
        <text x="29" y={y(n) + 3} textAnchor="end">{n}</text>
      </g>)}
      {xs.map(n => <g key={n}>
        <line x1={x(n)} y1="15" x2={x(n)} y2="112" stroke="var(--obs-grid)" />
        <text x={x(n)} y="129" textAnchor="middle">{n}</text>
      </g>)}
      <polyline stroke="var(--sl-blue)" strokeWidth="2" fill="none" points={(fit ?? points).map(([a, b]) => [x(a), y(b)].join(',')).join(' ')} />
      {mark && <g>
        <path d={`M35 ${y(mark[1])} H${x(mark[0])} V112`} stroke="var(--sl-mark)" strokeDasharray="3 2" fill="none" />
        <circle cx={x(mark[0])} cy={y(mark[1])} r="3.4" fill="var(--sl-mark)" />
      </g>}
      {points.map(([a, b]) => <circle key={a} cx={x(a)} cy={y(b)} r="3.7" fill="var(--obs-bg)" stroke="var(--sl-blue)" strokeWidth="2" />)}
    </svg>
  </figure>;
}

export function Table({ rows }: { rows: Row[] }) {
  return <div className="sl-data uni-table-wrap"><table>
    <thead><tr>{rows[0].map((c, i) => <th scope="col" key={i}>{c}</th>)}</tr></thead>
    <tbody>{rows.slice(1).map((row, i) => <tr key={i}>{row.map((v, j) => <td key={j}><bdi>{v}</bdi></td>)}</tr>)}</tbody>
  </table></div>;
}

export function saveTable(filename: string, rows: Row[]) {
  const csv = rows.map(row => row.map(col => '"' + String(col).replaceAll('"', '""') + '"').join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Notebook({ id, run: r, lesson, t }: Data & { lesson: Lesson }) {
  const [stage, setStage] = useState<number | null>(null);
  const rows: Row[] = [];
  const details: Row[] = [];
  let graph: Plot | undefined, trace: Plot | undefined;
  let formula = '', description = '';
  let detailSelector;
  const s = r.step;
  if (isAdvanced(id)) {
    const report = advancedReport(id, r, t, stage);
    rows.push(...report.rows);
    details.push(...report.details);
    ({ graph, formula, description, trace } = report);
    if (trace) detailSelector = <label>{t('نمونه در تنش', 'Specimen at stress')} <select className="uni-select" dir="ltr"
      value={stage ?? r.trials.at(-1)} onChange={e => setStage(+e.target.value)}>
      {r.trials.map(i => <option key={i} value={i}>{stressLevels[i]} kPa</option>)}
    </select></label>;
  } else if (id === 'sieve') {
    const data = gradation(r.option).slice(0, Math.max(0, s - 3));
    rows.push([t('الک', 'Sieve'), 'mm', t('مانده (g)', 'Mass (g)'), t('مانده ٪', 'Held %'), t('عبوری ٪', 'Passing %')]);
    data.forEach(a => rows.push(a.mm ? [a.no, a.mm, a.mass, a.retained, a.passing] : [t('زیرالکی', 'Pan'), '—', a.mass, a.retained, '—']));
    graph = { caption: t('درصد عبوری بر حسب چشمه (میلی‌متر، مقیاس لگاریتمی)', 'Passing (%) vs opening (mm, log scale)'),
      xs: [0.075, 0.425, 2, 4.75], ys: [0, 25, 50, 75, 100], log: true, points: data.filter(a => a.mm).map(a => [a.mm, a.passing]) };
    formula = 'P = 100 × (1 − Σm / ' + sampleMass + ')';
    description = t('جرم مانده‌ها را از بالاترین الک تا الک مورد نظر جمع کن. هر مقدار عبوری، سهم ذرات کوچک‌تر از آن چشمه است.', 'Sum retained masses down to the chosen sieve. Passing represents the fraction finer than that opening.');
  } else if (id === 'proctor') {
    const data = r.trials.map(proctor).sort((a, b) => a.w - b.w);
    rows.push(['w (%)', t('قالب پر (g)', 'Full (g)'), 'ρ (g/cm³)', 'ρd (g/cm³)']);
    data.forEach(a => rows.push([a.w, a.gross, fmt(a.wet), fmt(a.dry)]));
    graph = { caption: t('چگالی خشک (گرم بر سانتی‌متر مکعب) بر حسب رطوبت (٪)', 'Dry density (g/cm³) vs water content (%)'),
      xs: [6, 9, 12, 15, 18], ys: [1.6, 1.7, 1.8, 1.9], points: data.map(a => [a.w, a.dry]) };
    formula = 'ρd = (M − 4130) / [944 × (1 + w/100)]';
    description = t('از جرم قالب پر، جرم قالب خالی را کم کن. هر نقطه یک نمونه با انرژی تراکم یکسان است. بیشینه را بین نقاط ثبت‌شده مقایسه کن.', 'Subtract the empty mold mass. Compare peak dry densities among measured trials with equal effort.');
  } else if (id === 'oedometer') {
    rows.push([t('تنش (kPa)', 'Stress (kPa)'), t('نشست (mm)', 'Settlement (mm)'), t('نسبت تخلخل', 'Void ratio')]);
    const data = pressures.slice(0, Math.max(0, s - 1)).map((_, i) => oedometer(i, 1440, r.option === 1));
    data.forEach(a => rows.push([a.pressure, fmt(a.settlement), fmt(a.e)]));
    graph = { caption: t('نسبت تخلخل در پایان پله‌ها بر حسب تنش (کیلوپاسکال، لگاریتمی)', 'End-of-stage void ratio vs stress (kPa, log scale)'),
      xs: pressures, ys: [0.55, 0.65, 0.75, 0.85], log: true, points: data.map(a => [a.pressure, a.e]) };
    formula = 'Tv = Cv × t / Hdr²   ·   Cv = 1.5 mm²/min';
    description = t('مدل تحکیم اولیهٔ یک‌بعدی ترزاقی با مسیر زهکشی ثابت. زمان در هر پله از صفر شروع می‌شود و نشست تجمعی است.', 'Terzaghi primary consolidation with constant drainage length. Time restarts at each load, settlement is cumulative.');
    if (data.length > 1) {
      const load = stage ?? data.length - 1;
      detailSelector = <label>{t('قرائت ساعت در تنش', 'Gauge at stress')} <select className="uni-select" dir="ltr" value={load} onChange={e => setStage(+e.target.value)}>
        {data.slice(1).map((a, i) => <option key={i} value={i + 1}>{a.pressure} kPa</option>)}
      </select></label>;
      details.push(['kPa', 'min', t('نشست (mm)', 'Settlement (mm)'), 'U (%)']);
      minutes.forEach(time => {
        const a = oedometer(load, time, r.option === 1);
        details.push([a.pressure, time, fmt(a.settlement), (100 * a.u).toFixed(1)]);
      });
    }
  } else {
    const a = oven(r.option);
    rows.push([t('توزین', 'Weighing'), t('جرم (g)', 'Mass (g)')]);
    if (s) rows.push([t('ظرف خالی', 'Empty tin'), a.tare]);
    if (s > 1) rows.push([t('ظرف با خاک مرطوب', 'Tin + wet soil'), a.wet]);
    if (s > 3) rows.push([t('ظرف با خاک خشک', 'Tin + dry soil'), a.dry], [t('آب', 'Water'), a.water.toFixed(1)], [t('خاک خشک', 'Dry solids'), a.solids.toFixed(1)]);
    formula = s === 4 ? 'w = 100 × ' + a.water.toFixed(1) + ' / ' + a.solids.toFixed(1) + ' = ' + a.w.toFixed(1) + '%' : 'w = 100 × (Mwet − Mdry) / (Mdry − Mtin)';
    description = t('اختلاف دو توزین آخر جرم آب است. برای به دست آوردن جرم خاک خشک، جرم ظرف را کم کن.', 'Water mass is the difference between the last two readings. Subtract the tin to find dry soil mass.');
  }
  const sample = id === 'shear' || id === 'triaxial' ? lesson.ref : lesson.options[r.option] ?? lesson.ref;
  const summary = reading({ id, run: r, t }, 0);
  const hasData = rows.length > 1 || (id === 'sieve' && s > 0);
  return <div className="sl-stack">
    <strong>{sample}</strong>
    <Meter id={id} run={r} t={t} progress={0} />
    {graph && graph.points.length > 0 && <Chart {...graph} />}
    {rows.length > 1 ? <Table rows={rows} /> : <p>{t('پس از اولین اندازه‌گیری، نتیجه اینجا ثبت می‌شود.', 'Finish a measurement to record results here.')}</p>}
    <div className="sl-equation uni-inset" dir="ltr">{formula}</div>
    <p>{description}</p>
    {detailSelector}
    {trace && <Chart {...trace} />}
    {details.length > 0 && <Table rows={details} />}
    <button className="sl-outline lg-btn-clear" disabled={!hasData} onClick={() => saveTable('soil-' + id, [[disclaimer(t)], [lesson.title, sample], ...summary, [], ...rows, [], ...(trace ? [[stressLevels[stage ?? r.trials.at(-1)!] + ' kPa']] : []), ...details])}>
      <Download size={16} />{t('دریافت جدول CSV', 'Download CSV')}
    </button>
  </div>;
}
