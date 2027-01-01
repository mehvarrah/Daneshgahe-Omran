import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowDownToLine,
  BookOpen,
  Box,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  CircleDot,
  Columns2,
  Cylinder,
  Expand,
  Focus,
  Gauge,
  Hammer,
  Languages,
  Maximize2,
  Minimize2,
  Minus,
  NotebookPen,
  Pause,
  Play,
  Plus,
  Rotate3D,
  RotateCcw,
  Scissors,
  SkipForward,
  SlidersHorizontal,
  Tags,
  Thermometer,
  Waves,
  X,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { getLangModeMeta, pickLangText } from '../../platform/i18n/bilingual';
import { getSafe, saveValidatedJson } from '../../platform/storage/safe_storage';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';
import {
  benches,
  checkpoints,
  controlAxis,
  defaults,
  instrument,
  seek,
  stations,
  type Specimen,
  type Station,
} from '../../lib/strength_lab/experiments';
import { maxEntries, notebook, num, readings, type RecordEntry } from '../../lib/strength_lab/notebook';
import { parseCalcNumber } from '../../lib/calculators/calc_input_utils';
import { Chart } from './Chart';
import { guide } from './guide';
import { Book, Guide, Sheet, type Translate } from './Notes';
import { createViewer } from './viewer';
import './lab.css';

const storage = 'omran.strength-lab.v1';
const icons = {
  tension: ChevronsDownUp,
  compression: ChevronsUpDown,
  torsion: Rotate3D,
  bending: ArrowDownToLine,
  shear: Scissors,
  buckling: Columns2,
  spring: Waves,
  pressure: Cylinder,
  thermal: Thermometer,
  impact: Hammer,
  fatigue: Activity,
  hardness: CircleDot,
};
const serial = (id: Station) => String(stations.indexOf(id) + 1).padStart(2, '0');

function Model({
  s,
  progress,
  t,
  inspect,
  expanded,
  expand,
}: {
  s: Specimen;
  progress: number;
  t: Translate;
  inspect: (i: number) => void;
  expanded: boolean;
  expand: () => void;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const pins = useRef<HTMLDivElement>(null);
  const api = useRef<ReturnType<typeof createViewer> | null>(null);
  const [failed, fail] = useState(false);
  const [tags, toggle] = useState(true);
  useLayoutEffect(() => {
    if (failed) return;
    try {
      api.current = createViewer(mount.current!, pins.current!, () => fail(true));
    } catch {
      fail(true);
    }
    return () => {
      api.current?.dispose();
      api.current = null;
    };
  }, [failed]);
  useLayoutEffect(() => {
    try {
      api.current?.update(s, progress);
    } catch {
      fail(true);
    }
  }, [s, progress, failed]);
  const resize = expanded ? t('نمای عادی', 'Normal view') : t('نمای بزرگ', 'Expand model');
  return (
    <div className="sm-viewport">
      <div ref={mount} className="sm-mount" role="img" aria-label={t(...benches[s.id].title)} />
      {!failed && (
        <>
          <div ref={pins} dir="ltr" className="sm-tags" hidden={!tags}>
            {guide[s.id].tools.map((part, i) => (
              <div key={i}>
                <i />
                <button onClick={() => inspect(i)}>{t(...part)}</button>
              </div>
            ))}
          </div>
          <div className="sm-camera" dir="ltr">
            {(
              [
                [Plus, t('بزرگ‌نمایی', 'Zoom in'), () => api.current?.zoom(1.2)],
                [Minus, t('کوچک‌نمایی', 'Zoom out'), () => api.current?.zoom(1 / 1.2)],
                [Rotate3D, t('چرخش مدل', 'Rotate model'), () => api.current?.rotate()],
                [Focus, t('بازنشانی نما', 'Reset camera'), () => api.current?.fit()],
              ] as const
            ).map(([Icon, label, action]) => (
              <button key={label} title={label} aria-label={label} onClick={action}>
                <Icon size={19} />
              </button>
            ))}
          </div>
          <div className="sm-view-tools">
            <button aria-label={resize} title={resize} onClick={expand}>
              {expanded ? <Minimize2 size={19} /> : <Maximize2 size={19} />}
            </button>
            <button
              aria-pressed={tags}
              title={t('برچسب‌ها', 'Labels')}
              aria-label={t('برچسب‌ها', 'Labels')}
              onClick={() => toggle(!tags)}
            >
              <Tags size={19} />
            </button>
          </div>
          <span className="sm-hint">
            <Rotate3D size={16} />
            {t('برای چرخش، مدل را بکش', 'Drag the model to rotate')}
          </span>
        </>
      )}
      {failed && (
        <div className="sm-fallback">
          <div>
            <Box size={32} />
            <strong>
              {t(
                'نمای سه‌بعدی در دسترس نیست. آزمایش با نمودار فعال است.',
                '3D unavailable. Use the graph to run the test.',
              )}
            </strong>
            <Chart s={s} values={instrument(s)(progress).values} label={t(...benches[s.id].title)} />
            <button onClick={() => fail(false)}>{t('تلاش دوباره', 'Retry 3D')}</button>
            {expanded && <button onClick={expand}>{resize}</button>}
          </div>
        </div>
      )}
    </div>
  );
}
function Slider({
  min,
  max,
  step,
  value,
  label,
  onChange,
}: {
  min: number;
  max: number;
  step: number;
  value: number;
  label: string;
  onChange: (n: number) => void;
}) {
  return (
    <input
      type="range"
      dir="ltr"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={label}
      style={{ backgroundSize: (100 * (value - min)) / (max - min) + '% 5px, 100% 5px' }}
      onChange={(e) => onChange(+e.currentTarget.value)}
    />
  );
}

function Target({
  s,
  t,
  scrub,
  pause,
}: {
  s: Specimen;
  t: Translate;
  scrub: (p: number) => void;
  pause: () => void;
}) {
  const [text, setText] = useState('');
  const [error, warn] = useState(false);
  const channel = controlAxis(s.id);
  const [name, , unit] = benches[s.id].metrics[channel];
  const max = instrument(s)(1).values[channel];
  const label = t('تنظیم دقیق', 'Set') + ' ' + t(...name);
  return (
    <form
      className="sm-target"
      onSubmit={(event) => {
        event.preventDefault();
        const p = seek(s, parseCalcNumber(text));
        warn(p === undefined);
        if (p !== undefined) {
          scrub(p);
          setText('');
        }
      }}
    >
      <label>
        {label} <bdi dir="ltr">{unit}</bdi>
        <input
          inputMode="decimal"
          dir="ltr"
          value={text}
          placeholder={'0 – ' + Math.floor(max * 1e5) / 1e5}
          onFocus={pause}
          aria-invalid={error}
          onChange={(event) => {
            setText(event.target.value);
            warn(false);
          }}
        />
      </label>
      <button type="submit">{t('اعمال', 'Apply')}</button>
      {error && (
        <small role="alert">
          {t('مقدار مجاز', 'Valid range')}{' '}
          <bdi dir="ltr">
            0 – {Math.floor(max * 1e7) / 1e7} {unit}
          </bdi>
          {s.id === 'fatigue' && t(' (عدد صحیح)', ' (whole cycles)')}
        </small>
      )}
    </form>
  );
}

export default function StrengthLab({
  lang,
  initial = 'tension',
  onClose,
  onLanguage,
}: {
  lang: LangMode;
  initial?: Station;
  onClose?: () => void;
  onLanguage?: () => void;
}) {
  const { dir, htmlLang, isBilingual: bi } = getLangModeMeta(lang);
  const t: Translate = (fa, en) => pickLangText(lang, fa, en);
  const [s, configure] = useState(() => defaults(initial));
  const [p, setProgress] = useState(0);
  const [playing, play] = useState(false);
  const [speed, changeSpeed] = useState(1);
  const [expanded, expand] = useState(false);
  const [items, setItems] = useState(() => notebook(getSafe(storage)));
  const [saved, persist] = useState(true);
  const [panel, open] = useState<'guide' | 'book' | 'graph'>();
  const [step, setStep] = useState(0);
  const [ref, compare] = useState<RecordEntry>();
  const [message, notify] = useState('');
  const current = useRef(0);
  const id = s.id,
    bench = benches[id];
  const read = useMemo(() => instrument(s), [s]);
  const { values, stage } = read(p);
  const count = new Set(items.filter((r) => r.progress === 1).map((r) => r.id));
  const n = (x: number) => x.toLocaleString(lang === 'en' ? 'en' : 'fa-IR');
  const label = t(...bench.title);
  const chartTitle = t(...bench.metrics[1][0]) + ' – ' + t(...bench.metrics[0][0]);
  const title = t('آزمایشگاه مقاومت مصالح', 'Mechanics of Materials Lab');
  const start =
    p === 1 ? t('تکرار آزمایش', 'Replay test') : p ? t('ادامه', 'Resume') : t('شروع آزمایش', 'Start test');
  const book = t('دفتر آزمایش', 'Notebook'),
    help = t('راهنمای آزمایش', 'Test guide');
  function scrub(next: number) {
    play(false);
    current.current = next;
    setProgress(next);
  }
  function select(next: Specimen, progress = 0) {
    if (next.id !== id) compare(undefined);
    configure(next);
    scrub(progress);
    open(undefined);
    notify('');
  }
  function show(panel: 'guide' | 'book' | 'graph', i = 0) {
    setStep(i);
    play(false);
    open(panel);
  }
  function update(list: RecordEntry[]) {
    setItems(list);
    persist(saveValidatedJson(storage, list));
  }
  function save() {
    play(false);
    if (items.length >= maxEntries) {
      notify(t('دفتر پر است. ابتدا یک قرائت را حذف کن.', 'Notebook full. Delete a reading first.'));
      return;
    }
    update([{ ...s, progress: p, time: Date.now() }, ...items]);
    notify(t('قرائت به دفتر اضافه شد', 'Reading recorded'));
  }
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => notify(''), 2800);
    return () => clearTimeout(timer);
  }, [message]);
  useEffect(() => {
    if (!playing) return;
    let last = performance.now(),
      frame = 0;
    function tick(now: number) {
      if (document.hidden) {
        play(false);
        return;
      }
      const next = Math.min(1, current.current + (Math.max(0, Math.min(now - last, 200)) * speed) / 10000);
      if (now - last >= 32 || next === 1) {
        last = now;
        current.current = next;
        setProgress(next);
      }
      if (next === 1) play(false);
      else frame = requestAnimationFrame(tick);
    }
    const hide = () => {
      if (document.hidden) play(false);
    };
    document.addEventListener('visibilitychange', hide);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [playing, speed]);
  function toggle() {
    if (playing) return play(false);
    if (prefersReducedMotion()) return scrub(p === 1 ? 0 : Math.min(1, Math.round((p + 0.1) * 1000) / 1000));
    if (p === 1) scrub(0);
    play(true);
  }
  const reduced = prefersReducedMotion();
  const chart = (
    <>
      <Chart s={s} other={ref} values={values} label={chartTitle} />
      <div className="sm-legend">
        <span>{t('قرائت', 'Reading')}</span>
        <span>{t('ادامهٔ مدل', 'Prediction')}</span>
        {ref && (
          <button onClick={() => compare(undefined)}>
            {t('مرجع', 'Reference') + ' · ' + t(...bench.choices[ref.material])} <X size={15} />
          </button>
        )}
      </div>
    </>
  );
  return (
    <div className={'sm-lab' + (expanded ? ' sm-wide' : '')} dir={dir} lang={htmlLang}>
      <header className="sm-head">
        <div className="sm-brand">
          <img src="/images/university_crest.webp?v=2" alt="" width={36} height={36} />
          <span className="sm-campus">{t('دانشگاه عمران', 'Civil Eng. University')}</span>
          <div>
            <strong>{title}</strong>
            {bi && (
              <small dir="ltr" lang="en">
                Mechanics of Materials Lab
              </small>
            )}
          </div>
        </div>
        <div className="sm-head-actions">
          <button title={help} aria-label={help} onClick={() => show('guide')}>
            <BookOpen size={19} />
            <span>{help}</span>
          </button>
          <button title={book} aria-label={book} onClick={() => show('book')}>
            <NotebookPen size={19} />
            <span>{book}</span>
            {items.length > 0 && <b>{n(items.length)}</b>}
          </button>
          {onLanguage && (
            <button
              aria-label={t('تغییر زبان', 'Switch language')}
              title={t('تغییر زبان', 'Switch language')}
              onClick={onLanguage}
            >
              <Languages size={21} />
            </button>
          )}
          {onClose && (
            <button
              aria-label={t('خروج از آزمایشگاه', 'Exit lab')}
              title={t('خروج', 'Exit')}
              onClick={onClose}
            >
              <X size={21} />
            </button>
          )}
        </div>
      </header>
      <div className="sm-work">
        <nav className="sm-nav" aria-label={t('آزمایش‌ها', 'Experiments')}>
          <div>
            <strong>{t('آزمایش‌ها', 'Experiments')}</strong>
            <b>{n(stations.length)}</b>
          </div>
          <div className="sm-list">
            {stations.map((item) => {
              const Icon = icons[item];
              return (
                <button
                  key={item}
                  data-bench={item}
                  aria-pressed={item === id}
                  onClick={() => {
                    if (item !== id) select(defaults(item));
                  }}
                >
                  <Icon size={20} strokeWidth={1.8} />
                  <span>{t(...benches[item].title)}</span>
                  {count.has(item) ? (
                    <Check size={16} aria-label={t('ثبت شده', 'Recorded')} />
                  ) : (
                    <small>{serial(item)}</small>
                  )}
                </button>
              );
            })}
          </div>
          <footer>
            <div>
              <span>{t('آزمایش کامل ثبت‌شده', 'Full runs recorded')}</span>
              <bdi dir="ltr">
                {n(count.size)} / {n(stations.length)}
              </bdi>
            </div>
            <progress max={stations.length} value={count.size} />
          </footer>
        </nav>
        <article className="sm-stage">
          <div className="sm-stage-head">
            <div className="sm-name">
              <bdi>{serial(id)}</bdi>
              <div>
                <h2 className="uni-h2">{label}</h2>
                {bi && (
                  <small dir="ltr" lang="en">
                    {bench.title[1]}
                  </small>
                )}
              </div>
              <ChevronDown size={18} />
              <select
                value={id}
                aria-label={t('انتخاب آزمایش', 'Select experiment')}
                onChange={(e) => select(defaults(e.target.value as Station))}
              >
                {stations.map((item) => (
                  <option key={item} value={item}>
                    {serial(item)} · {t(...benches[item].title)}
                  </option>
                ))}
              </select>
            </div>
            <span className="sm-status">
              <i />
              {t(...stage)}
            </span>
          </div>
          <Model
            s={s}
            progress={p}
            t={t}
            expanded={expanded}
            expand={() => expand(!expanded)}
            inspect={(i) => show('guide', i)}
          />
          <div className="sm-transport">
            <button className="sm-primary uni-btn-primary" data-testid="strength-play" onClick={toggle}>
              {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
              {playing
                ? t('مکث', 'Pause')
                : reduced && p === 1
                  ? t('بازگشت به ابتدا', 'Rewind')
                  : reduced && p > 0 && p < 1
                    ? t('گام بعدی', 'Next step')
                    : start}
            </button>
            <button
              aria-label={t('بازگشت به ابتدا', 'Rewind')}
              title={t('بازگشت به ابتدا', 'Rewind')}
              onClick={() => scrub(0)}
            >
              <RotateCcw size={19} />
            </button>
            <div className="sm-scrub" dir="ltr">
              <Slider
                min={0}
                max={1}
                step={0.001}
                label={t('پیشرفت آزمایش', 'Test progress')}
                value={p}
                onChange={scrub}
              />
              <bdi>{Math.round(p * 100)}%</bdi>
            </div>
            <button
              title={t('پایان آزمایش', 'Finish test')}
              aria-label={t('پایان آزمایش', 'Finish test')}
              onClick={() => scrub(1)}
            >
              <SkipForward size={18} />
            </button>
            {!reduced && (
              <button
                className="sm-rate"
                aria-label={t('سرعت پخش', 'Playback speed')}
                dir="ltr"
                onClick={() => changeSpeed(speed === 2 ? 0.5 : speed * 2)}
              >
                {speed}×
              </button>
            )}
          </div>
          <div className="sm-data">
            <div className="sm-row">
              <h3>
                <Gauge size={20} />
                {t('قرائت‌های لحظه‌ای', 'Live readings')}
              </h3>
              <button className="sm-save" onClick={save}>
                <NotebookPen size={17} />
                {t('ثبت قرائت', 'Record reading')}
              </button>
            </div>
            <div className="sm-values">
              {bench.metrics.map(([name, sym, unit], i) => (
                <div key={sym}>
                  <span>
                    {t(...name)} <bdi dir="ltr">{sym}</bdi>
                  </span>
                  <div dir="ltr">
                    <b>{num(values[i])}</b> <small>{unit}</small>
                  </div>
                  {ref && (
                    <small dir="ltr" className="sm-reference">
                      {num(readings(ref)[i])} {unit}
                    </small>
                  )}
                </div>
              ))}
            </div>
          </div>
        </article>
        <aside className="sm-panel">
          <section className="sm-config">
            <div className="sm-row">
              <h3>
                <SlidersHorizontal size={18} />
                {t('تنظیمات نمونه', 'Specimen setup')}
              </h3>
              <button
                title={t('تنظیمات اولیه', 'Restore defaults')}
                aria-label={t('تنظیمات اولیه', 'Restore defaults')}
                onClick={() => select(defaults(id))}
              >
                <RotateCcw size={17} />
              </button>
            </div>
            <label className="sm-choice">
              <span>{t('جنس نمونه', 'Material')}</span>
              <select value={s.material} onChange={(e) => select({ ...s, material: +e.target.value })}>
                {bench.choices.map((item, i) => (
                  <option key={i} value={i}>
                    {t(...item)}
                  </option>
                ))}
              </select>
            </label>
            {bench.fields.map(([name, unit, , min, max, step], i) => (
              <label key={i} className="sm-field">
                <span>
                  {t(...name)}
                  <bdi dir="ltr">
                    <b>{s.dimensions[i]}</b> {unit}
                  </bdi>
                </span>
                <Slider
                  min={min}
                  max={max}
                  step={step}
                  value={s.dimensions[i]}
                  label={t(...name)}
                  onChange={(v) =>
                    select({ ...s, dimensions: s.dimensions.map((x, j) => (i === j ? v : x)) })
                  }
                />
              </label>
            ))}
            <Target
              key={id + s.material + '-' + s.dimensions.join('-')}
              s={s}
              t={t}
              scrub={scrub}
              pause={() => play(false)}
            />
          </section>
          <section className="sm-plot">
            <div className="sm-row">
              <h3>
                <ChartNoAxesCombined size={19} />
                {chartTitle}
              </h3>
              <button aria-label={t('بزرگ‌نمایی نمودار', 'Expand chart')} onClick={() => show('graph')}>
                <Expand size={17} />
              </button>
            </div>
            {chart}
          </section>
          <small className="sm-warning">
            {t('داده‌ها آموزشی و تغییرشکل‌ها نمایشی‌اند.', 'Simulated readings and schematic deformation.')}
          </small>
        </aside>
      </div>
      {message && (
        <div className="sm-toast" role="status">
          {message}
        </div>
      )}
      {!saved && (
        <div className="sm-error" role="alert">
          {t(
            'ذخیره در مرورگر ممکن نشد. پیش از خروج گزارش را بگیر.',
            'Storage unavailable. Export before closing.',
          )}
        </div>
      )}
      {panel && (
        <Sheet
          close={() => open(undefined)}
          t={t}
          title={panel === 'book' ? book : panel === 'guide' ? help : chartTitle}
        >
          {panel === 'guide' ? (
            <Guide s={s} t={t} start={step} />
          ) : panel === 'book' ? (
            <Book
              items={items}
              en={lang === 'en'}
              t={t}
              s={s}
              restore={(r) =>
                select({ id: r.id, dimensions: r.dimensions, material: r.material }, r.progress)
              }
              remove={(time) => {
                update(items.filter((r) => r.time !== time));
                if (ref?.time === time) compare(undefined);
              }}
              compare={(r) => {
                compare(r);
                open(undefined);
              }}
            />
          ) : (
            <>
              {chart}
              <Slider
                min={0}
                max={1}
                step={0.001}
                value={p}
                label={t('پیشرفت آزمایش', 'Test progress')}
                onChange={scrub}
              />
              <div className="sm-steps">
                {checkpoints(s).map(([name, value]) => (
                  <button key={value} aria-pressed={p === value} onClick={() => scrub(value)}>
                    {t(...name)}
                  </button>
                ))}
              </div>
              <div className="sm-strip" dir="ltr">
                {values.map((v, j) => (
                  <span key={j}>
                    {bench.metrics[j][1]} = <b>{num(v)}</b> {bench.metrics[j][2]}
                  </span>
                ))}
              </div>
              <div dir="ltr" className="sm-equations">
                {bench.formula}
              </div>
            </>
          )}
        </Sheet>
      )}
    </div>
  );
}
