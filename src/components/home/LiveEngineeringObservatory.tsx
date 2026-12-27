import { memo, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, ChartNoAxesCombined, ChevronDown, GitCompareArrows, Lightbulb, Maximize, Minimize, Pause, Play, RotateCcw, X } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { CalculatorId } from '../../contracts/calculator_modes';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import { BilingualSubtitle } from '../lesson/BilingualSubtitle';
import { normalizeNumericDigits } from '../../lib/calculators/calc_input_utils';
import { calculatorFor, experiments, initialValues, solveExperiment,
  type BenchControl, type BenchValues, type HomeCalculatorOptions, type Experiment } from '../../lib/calculators/engineering_bench';
import { describeExperiment, subjects } from './benchContent';
import { BenchDiagram } from './BenchDiagram';
import './bench.css';

const Equation = lazyWithRetry(() => import('../lesson/TextbookMath').then(m => ({ default: m.TextbookMath })));

export interface LiveObservatoryProps {
  langMode: LangMode;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenCalculators: (calcId?: CalculatorId, opts?: HomeCalculatorOptions) => void;
}

type Scenario = { values: BenchValues; reference?: BenchValues };

function BenchInput({ spec, value, onChange, onFocus, fa, index }: {
  spec: BenchControl; value: number; onChange: (value: number) => void; onFocus: () => void;
  fa: boolean; index: number;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const label = fa ? spec.fa : spec.en;
  const { unit, min, max, step } = spec;
  function parse(text: string) {
    const raw = normalizeNumericDigits(text).trim().replace(',', '.');
    const n = Number(raw);
    return /^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(raw) && n >= min && n <= max ? n : null;
  }
  const valid = draft === null || parse(draft) !== null;
  const start = useRef(value);
  // Fine-grained typed values should never move the slider to a different step.
  const onStep = Math.round((value - min) * 100) % Math.round(step * 100) === 0;
  const id = 'bench-value-' + index;
  return <div className="bench-control">
    <label htmlFor={id}>{label}</label>
    <div className="bench-number" dir="ltr">
      <input id={id} type="text" inputMode="decimal" autoComplete="off" maxLength={7}
        value={draft ?? value} aria-label={label + ' (' + unit + ')'} aria-invalid={!valid}
        aria-describedby={!valid ? id + '-error' : undefined}
        onFocus={e => { onFocus(); start.current = value; e.target.select(); }}
        onKeyDown={e => {
          if (e.key === 'Enter' && valid) e.currentTarget.blur();
          if (e.key === 'Escape') {
            e.preventDefault();
            onChange(start.current);
            setDraft(null);
          }
        }}
        onChange={e => {
          const n = parse(e.target.value);
          setDraft(e.target.value);
          if (n !== null) onChange(n);
        }}
        onBlur={() => { if (!valid) onChange(start.current); setDraft(null); }}/>
      <span>{unit}</span>
    </div>
    {!valid && <span id={id + '-error'} role="alert">
      {fa ? 'تا دو رقم اعشار در بازهٔ' : 'Up to 2 decimals in'} <bdi dir="ltr">{min} – {max} {unit}</bdi>
    </span>}
    <div className="bench-track" dir="ltr">
      <span>{min}</span>
      <input type="range" id={index === 0 ? 'home-obs-load-slider' : 'home-obs-second-slider'}
        min={min} max={max} step={onStep ? step : 0.01} value={value}
        aria-label={label} aria-valuetext={value + ' ' + unit}
        style={{ '--percent': (value - min) / (max - min) * 100 + '%' } as React.CSSProperties}
        onChange={e => onChange(e.target.valueAsNumber)}/>
      <span>{max}</span>
    </div>
  </div>;
}

export const LiveEngineeringObservatory = memo(function LiveEngineeringObservatory({
  langMode, onOpenFaculties, onOpenCalculators,
}: LiveObservatoryProps) {
  const fa = langMode !== 'en';
  const t = (f: string, e: string) => fa ? f : e;
  const [id, setId] = useState<Experiment>('structures');
  const [scenarios, setScenarios] = useState<Partial<Record<Experiment, Scenario>>>({});
  const [frameView, setFrameView] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [reservedHeight, setReservedHeight] = useState<number>();
  const focused = reservedHeight !== undefined;
  const direction = useRef(1);
  const subject = subjects[id];
  const controls = experiments[id];
  const view = id === 'structures' ? frameView : 0;
  const defaults = useMemo(() => initialValues(id), [id]);
  const { values, reference } = scenarios[id] ?? { values: defaults };
  const result = useMemo(() => solveExperiment(id, values), [id, values]);
  const baseline = useMemo(() => reference && solveExperiment(id, reference), [id, reference]);
  const content = describeExperiment(result, values, fa, view);
  const title = t(subject.titleFa, subject.titleEn);
  const Arrow = fa ? ArrowLeft : ArrowRight;

  function update(scenario: Scenario) {
    setPlaying(false);
    setScenarios(prev => ({ ...prev, [id]: scenario }));
  }

  // Playback is opt-in. Sweep a physical input instead of animating the drawing independently.
  useEffect(() => {
    if (!playing) return;
    const { min, max, step } = experiments[id][0];
    let current = values[0];
    let visible = true;
    let timer: number | undefined;
    function sync() {
      window.clearInterval(timer);
      if (!visible || document.hidden) return;
      timer = window.setInterval(() => {
        if (current >= max) direction.current = -1;
        if (current <= min) direction.current = 1;
        current = Math.min(max, Math.max(min, +(current + direction.current * step).toFixed(2)));
        const next = current;
        setScenarios(prev => {
          const scenario = prev[id] ?? { values: initialValues(id) };
          return { ...prev, [id]: { ...scenario, values: [next, scenario.values[1]] } };
        });
      }, Math.max(70, 6500 * step / (max - min)));
    }
    const observer = typeof IntersectionObserver === 'undefined' ? null :
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    if (stage.current) observer?.observe(stage.current);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearInterval(timer);
      observer?.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [playing, id, focused]);

  function toggleFocus() {
    if (focused) dialog.current?.close();
    else {
      setReservedHeight(section.current?.offsetHeight);
      dialog.current?.showModal();
    }
  }

  function openLab() {
    const target = calculatorFor(result);
    if (target) onOpenCalculators(target.calcId, target);
    else onOpenFaculties('fac12', 'f12_h6');
  }

  const panel = <div className="bench lg-card">
    <div className="bench-head">
      <h2 id="bench-heading"><ChartNoAxesCombined size={22} aria-hidden="true"/>
        {t('میز شبیه‌سازی', 'Simulation lab')}</h2>
      <div>
        <button type="button" className="bench-compare" aria-pressed={!!reference}
          title={t('حالت فعلی را برای مقایسه ثبت کنید', 'Pin current values for comparison')}
          onClick={() => update({ values, reference: reference ? undefined : values })}>
          {reference ? <X size={16}/> : <GitCompareArrows size={17}/>}
          {reference ? t('پایان مقایسه', 'Clear') : t('مقایسه', 'Compare')}
        </button>
        <button type="button" aria-label={t('بازنشانی آزمایش', 'Reset experiment')}
          title={t('بازنشانی آزمایش', 'Reset experiment')}
          onClick={() => { update({ values: initialValues(id) }); if (id === 'structures') setFrameView(0); direction.current = 1; }}>
          <RotateCcw size={18}/>
        </button>
        <button type="button" className="bench-focus" onClick={toggleFocus}
          aria-label={focused ? t('خروج از تمام‌صفحه', 'Exit fullscreen') : t('تمام‌صفحه', 'Fullscreen')}>
          {focused ? <Minimize size={18}/> : <Maximize size={18}/>}
        </button>
      </div>
    </div>

    <div className="bench-tabs" role="group" aria-label={t('انتخاب آزمایش', 'Choose experiment')}>
      {(Object.keys(subjects) as Experiment[]).map(key => {
        const { icon: Icon, ...item } = subjects[key];
        return <button type="button" key={key} aria-pressed={id === key} data-experiment={key}
          onClick={() => { direction.current = 1; setId(key); setPlaying(false); setExpanded(false); }}>
          <Icon size={20} strokeWidth={1.8} aria-hidden="true"/>{t(item.fa, item.en)}
        </button>;
      })}
    </div>

    <div className="bench-layout">
      <div className="bench-visual" data-model={id} ref={stage}>
        <div className="bench-stage">
          <div className="bench-toolbar">
            <div>
              <h3>{title}</h3>
              <BilingualSubtitle fa={subject.titleFa} en={subject.titleEn} langMode={langMode} className="bench-subtitle"/>
            </div>
            <button type="button" onClick={() => { setExpanded(false); setPlaying(prev => !prev); }}>
              {playing ? <Pause size={14} fill="currentColor"/> : <Play size={14} fill="currentColor"/>}
              {playing ? t('مکث', 'Pause') : t(subject.playFa, subject.playEn)}
            </button>
          </div>
          <BenchDiagram result={result} view={view} values={values} label={title + ' · ' + content.caption}/>
          <div className="bench-legend">
            <span>{content.caption}</span>
            {id === 'structures' && <span>{view === 0 ? t('قاب اولیه', 'Original') : t('محور عضو', 'Member axis')}</span>}
            {id === 'soil' && <span>{t('تنش کل', 'Total stress')}</span>}
            {id === 'math' && <span>{t('شکست', 'Failure')}</span>}
          </div>
        </div>

        <div className="bench-readings" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
          {result.metrics.map((metric, i) => {
            const { value, unit, decimals } = metric;
            const prev = baseline?.metrics[i].value;
            const delta = prev === undefined ? 0 : +(value - prev).toFixed(decimals);
            const reading = <>
              <span>{t(metric.fa, metric.en)}</span>
              <bdi dir="ltr"><strong>{value.toFixed(decimals)}</strong> <small>{unit}</small></bdi>
              {prev !== undefined && <span className="bench-delta" dir="ltr">
                {prev.toFixed(decimals)} <b>({delta > 0 ? '+' : ''}{delta})</b>
              </span>}
            </>;
            return id === 'structures'
              ? <button type="button" key={metric.en} aria-pressed={view === i}
                  onClick={() => setFrameView(i)}>{reading}</button>
              : <div key={metric.en}>{reading}</div>;
          })}
        </div>
      </div>

      <div className="bench-controls">
        {controls.map((spec, i) => <BenchInput key={spec.en} fa={fa} spec={spec}
          index={i} value={values[i]} onFocus={() => setPlaying(false)}
          onChange={value => update({ values: i === 0 ? [value, values[1]] : [values[0], value], reference })}/>)}
        {reference && <div className="bench-reference" role="status">
          <GitCompareArrows size={17}/>
          <div>{t('مبنا', 'Baseline')} <bdi dir="ltr">{reference[0]} {controls[0].unit} · {reference[1]} {controls[1].unit}</bdi>
            <p>{t('ورودی‌ها را تغییر دهید. اختلاف با مبنا داخل پرانتز است.', 'Change an input. Differences from baseline appear in parentheses.')}</p>
          </div>
        </div>}
        <p className="bench-insight"><Lightbulb size={18} aria-hidden="true"/>{content.insight}</p>
        <button type="button" className="bench-toggle" aria-expanded={expanded} aria-controls="bench-steps"
          onClick={() => { setPlaying(false); setExpanded(v => !v); }}>
          {t('فرض‌ها و روش محاسبه', 'Model and equations')}
          <Suspense fallback={null}>
            <Equation expr={subject.formula} disableInteractive displayMode={false} size="sm"/>
          </Suspense>
          <ChevronDown size={17}/>
        </button>
        <div id="bench-steps" data-ifi-faculty={subject.faculty} hidden={!expanded}>
          {expanded && <>
            <p>{content.note}</p>
            <Suspense fallback={<p>{t('در حال نمایش روابط…', 'Loading equations…')}</p>}>
              {content.equations.map((expr, i) => <div dir="ltr" key={i}>
                <Equation expr={expr} displayMode={false} size="sm"/>
              </div>)}
            </Suspense>
            {id === 'seismic' && <button type="button" onClick={() => onOpenCalculators('chopra_dynamics')}>
              {t('استودیوی دینامیک چوپرا', 'Chopra dynamics studio')}<Arrow size={16}/></button>}
            {id === 'special' && <button type="button" onClick={() => onOpenCalculators('special_structures_lab', { specialMode: 'bridge_girder' })}>
              {t('طراحی شاه‌تیر پل', 'Bridge girder design')}<Arrow size={16}/></button>}
          </>}
        </div>
        <div className="bench-actions">
          <button type="button" onClick={openLab}>{t(subject.goFa, subject.goEn)}<Arrow size={17}/></button>
          <button type="button" onClick={() => onOpenFaculties(subject.faculty)}>
            <BookOpen size={17}/>{t('دانشکده', 'Faculty')}
          </button>
        </div>
      </div>
    </div>
  </div>;

  return <section id="live-observatory" ref={section} style={{ height: reservedHeight }} aria-labelledby="bench-heading">
    {!focused && panel}
    <dialog ref={dialog} className="bench-dialog" aria-labelledby="bench-heading"
      onClose={() => {
        setReservedHeight(undefined);
        requestAnimationFrame(() => section.current?.querySelector<HTMLButtonElement>('.bench-focus')?.focus({ preventScroll: true }));
      }}>
      {focused && panel}
    </dialog>
  </section>;
});

export default LiveEngineeringObservatory;
