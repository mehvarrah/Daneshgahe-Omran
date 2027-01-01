import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import {
  BookOpen,
  Check,
  ClipboardList,
  Download,
  FileText,
  GitCompareArrows,
  NotebookPen,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import {
  absorbed,
  benches,
  concreteStrength,
  expansion,
  fatigueStrength,
  properties,
  sample,
  type Copy,
  type Specimen,
} from '../../lib/strength_lab/experiments';
import { exportCsv, num, readings, type RecordEntry } from '../../lib/strength_lab/notebook';
import { guide } from './guide';
import { Chart } from './Chart';

export type Translate = (fa: string, en: string) => string;
export function Sheet({
  title,
  close,
  children,
  t,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  t: Translate;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      className="sm-sheet"
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.stopPropagation();
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <header>
          <h2 className="uni-h2">{title}</h2>
          <button aria-label={t('بستن پنجره', 'Close panel')} onClick={close}>
            <X size={21} />
          </button>
        </header>
        <div className="sm-sheet-body">{children}</div>
      </div>
    </dialog>
  );
}

function specs(s: Specimen) {
  const i = s.material;
  const m = properties(s);
  switch (s.id) {
    case 'impact':
      return 'U = ' + absorbed[i] + ' J';
    case 'compression':
      return 'f′c = ' + concreteStrength[i] + ' MPa';
    case 'fatigue':
      return 'S₆ = ' + fatigueStrength[i] + ' MPa';
    case 'hardness':
      return '';
    case 'thermal':
      return 'α = ' + expansion[i] + ' × 10⁻⁶ /K   ·   E = ' + m.E_GPa + ' GPa';
    default:
      return 'E = ' + m.E_GPa + ' GPa   ·   ν = ' + m.nu + '   ·   σPL = ' + m.sigmaPL_MPa + ' MPa';
  }
}
const disclaimer: Copy = [
  'داده‌ها شبیه‌سازی آموزشی‌اند و برای تأیید ایمنی یا پذیرش مصالح کاربرد ندارند.',
  'Simulated teaching data only. Do not use for safety checks or material acceptance.',
];

export function Guide({ s, t, start = 0 }: { s: Specimen; t: Translate; start?: number }) {
  const g = guide[s.id];
  const [answer, choose] = useState<number>();
  const [step, show] = useState(start);
  return (
    <>
      <h3 className="uni-h3">
        <BookOpen size={19} />
        {t(...benches[s.id].title)}
      </h3>
      <div className="sm-steps">
        {g.tools.map((tool, j) => (
          <button key={j} aria-pressed={j === step} onClick={() => show(j)}>
            {j + 1} · {t(...tool)}
          </button>
        ))}
      </div>
      <ol className="sm-procedure">
        {g.steps.map((part, i) => (
          <li key={i} className={i === step ? 'sm-current' : ''}>
            {t(...part)}
          </li>
        ))}
      </ol>
      <div className="sm-equations" dir="ltr">
        {benches[s.id].formula}
        <br />
        {specs(s)}
      </div>
      <p>{t(...g.limits)}</p>
      <h3 className="uni-h3">
        <ClipboardList size={19} />
        {t('پیش‌بینی کن', 'Make a prediction')}
      </h3>
      <p>{t(...g.question)}</p>
      <div className="sm-steps">
        {g.options.map((a, i) => (
          <button key={i} onClick={() => choose(i)} aria-pressed={i === answer}>
            {t(...a)}
          </button>
        ))}
      </div>
      {answer !== undefined && (
        <p className="sm-feedback" role="status">
          <strong>
            {answer === g.correct ? t('درست است. ', 'Correct. ') : t('دوباره فکر کن. ', 'Try again. ')}
          </strong>
          {t(...g.explanation)}
        </p>
      )}
      <small>{t(...disclaimer)}</small>
    </>
  );
}
function download(url: string, file: string, mime: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([url], { type: mime + ';charset=utf-8' }));
  link.download = file;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
function summary(r: RecordEntry, t: Translate) {
  const bench = benches[r.id];
  return (
    t(...bench.choices[r.material]) +
    ' · ' +
    r.dimensions.map((v, i) => t(...bench.fields[i][0]) + ' ' + v + ' ' + bench.fields[i][1]).join(' · ')
  );
}

function Report({ r, t, en }: { r: RecordEntry; t: Translate; en: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const bench = benches[r.id],
    values = readings(r);
  const rows = sample(r, r.progress, 10);
  const label = t(...bench.title);
  const file = 'strength-' + r.id + '-' + r.time;
  function html() {
    const css =
      'body{max-width:720px;margin:2em auto;padding:0 1em;font:16px/1.9 Tahoma,sans-serif;--paper:white;--accent:#0864db;--muted:#30435c;--line:#cedae2;color:#192d43}table{width:100%;border-collapse:collapse;text-align:center}td,th{padding:5px;border:1px solid #cedae2}svg{display:block;width:360px;max-width:100%;margin:auto;fill:#30435c;font-size:12px}small{display:block}h3{color:var(--accent)}@media print{body{font-size:12px;margin:0}svg{width:260px}tr{break-inside:avoid}}';
    download(
      '<!doctype html><html lang="' +
        (en ? 'en' : 'fa') +
        '" dir="' +
        (en ? 'ltr' : 'rtl') +
        '"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>' +
        label +
        '</title><style>' +
        css +
        '</style><body>' +
        ref.current!.innerHTML +
        '</body></html>',
      file + '.html',
      'text/html',
    );
  }
  return (
    <section className="sm-report">
      <div ref={ref}>
        <h3 className="uni-h3">
          {t('گزارش آزمایش', 'Experiment report')} · {label}
        </h3>
        <small>{new Date(r.time).toLocaleString(en ? 'en' : 'fa-IR')}</small>
        <p>{summary(r, t)}</p>
        <div dir="ltr" className="sm-equations">
          {bench.formula}
          <br />
          {specs(r)}
        </div>
        <Chart s={r} values={values} label={label} />
        <small>
          {t(
            'خط پیوسته تا قرائت ثبت‌شده و خط‌چین ادامهٔ مدل را نشان می‌دهد.',
            'Solid to the recorded reading, dashed for the rest of the model.',
          )}
        </small>
        <div className="sm-table">
          <table>
            <thead>
              <tr>
                {bench.metrics.map(([name, sym, unit]) => (
                  <th key={sym}>
                    {t(...name)}
                    <br />
                    <bdi dir="ltr">
                      {sym} {unit}
                    </bdi>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i}>
                  {row.map((v, j) => (
                    <td dir="ltr" key={j}>
                      {num(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>{t(...guide[r.id].limits)}</p>
        <small>{t(...disclaimer)}</small>
      </div>
      <div className="sm-steps">
        <button onClick={() => download(exportCsv(r, en), file + '.csv', 'text/csv')}>
          <Download size={17} />
          CSV
        </button>
        <button onClick={html}>
          <FileText size={17} />
          {t('گزارش قابل چاپ', 'Printable report')}
        </button>
      </div>
    </section>
  );
}

export function Book({
  items,
  t,
  en,
  s,
  remove,
  restore,
  compare,
}: {
  items: RecordEntry[];
  t: Translate;
  en: boolean;
  s: Specimen;
  remove: (time: number) => void;
  restore: (r: RecordEntry) => void;
  compare: (r: RecordEntry) => void;
}) {
  const [deleting, ask] = useState<number>();
  const [selected, select] = useState<number>();
  const active = items.find((r) => r.time === selected);
  if (active)
    return (
      <>
        <button onClick={() => select(undefined)}>
          <Undo2 size={18} />
          {t('همهٔ قرائت‌ها', 'All readings')}
        </button>
        <Report r={active} t={t} en={en} />
      </>
    );
  return (
    <>
      <small>
        {t(
          'قرائت‌ها در همین مرورگر می‌مانند. برای مقایسه، یک قرائت از همین آزمایش انتخاب کن.',
          'Readings stay in this browser. Compare a saved run of the current experiment.',
        )}
      </small>
      {!items.length && (
        <div className="sm-blank">
          <NotebookPen size={44} />
          {t('آزمایش را اجرا کن و «ثبت قرائت» را بزن.', 'Run an experiment and select “Record reading”.')}
        </div>
      )}
      {items.map((r) => {
        const bench = benches[r.id];
        return (
          <article key={r.time} className="sm-saved">
            <h3 className="uni-h3">
              {t(...bench.title)}
              <small>{new Date(r.time).toLocaleString(en ? 'en' : 'fa-IR')}</small>
            </h3>
            <p>{summary(r, t)}</p>
            <div className="sm-strip" dir="ltr">
              {readings(r).map((v, j) => (
                <span key={j}>
                  {bench.metrics[j][1]} = <b>{num(v)}</b> {bench.metrics[j][2]}
                </span>
              ))}
            </div>
            <div className="sm-actions">
              {deleting === r.time ? (
                <>
                  <button
                    onClick={() => {
                      remove(r.time);
                      ask(undefined);
                    }}
                  >
                    <Check size={18} />
                    {t('تأیید حذف', 'Confirm delete')}
                  </button>
                  <button onClick={() => ask(undefined)}>{t('لغو', 'Cancel')}</button>
                </>
              ) : (
                <>
                  <button onClick={() => select(r.time)}>
                    <FileText size={16} />
                    {t('گزارش و CSV', 'Report & CSV')}
                  </button>
                  <button onClick={() => restore(r)}>
                    <Undo2 size={16} />
                    {t('بازیابی', 'Restore')}
                  </button>
                  {r.id === s.id && (
                    <button onClick={() => compare(r)}>
                      <GitCompareArrows size={16} />
                      {t('مقایسه', 'Compare')}
                    </button>
                  )}
                  <button aria-label={t('حذف قرائت', 'Delete reading')} onClick={() => ask(r.time)}>
                    <Trash2 size={17} />
                  </button>
                </>
              )}
            </div>
          </article>
        );
      })}
    </>
  );
}
