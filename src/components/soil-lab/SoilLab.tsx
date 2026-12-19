import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen, Box, Check, ChevronLeft, CircleCheck, CircleDot, Crosshair, DoorOpen, Grid3X3,
  Hammer, Minus, MousePointer2, NotebookPen, Pause, Play, Plus, RotateCcw, ScanEye, SkipForward,
  ThermometerSun, Weight, X, MoveHorizontal, Cylinder, Droplets, RotateCw, Scale,
} from 'lucide-react';
import { complete, freshRun, maxStep, moistureLevels, proctor, sections, stations, trialCount, type Station } from '../../lib/soil_lab/experiments';
import { failure, limits } from '../../lib/soil_lab/advanced';
import { instruction, lessons, type LabProps, type Lesson, type Translate } from './lessons';
import { loadingCurve } from './advancedReadings';
import { Chart, disclaimer, Meter, Notebook } from './Readings';
import { Quiz, Tools } from './Tools';
import { useLab } from './useLab';
import './soilLab.css';

const icons = [Grid3X3, Hammer, Weight, ThermometerSun, MoveHorizontal, Cylinder, Scale, Droplets];
const serial = (i: number) => String(i + 1).padStart(2, '0');
type Lab = ReturnType<typeof useLab>;

function Procedure({ lab, lesson, t }: { lab: Lab; lesson: Lesson; t: Translate }) {
  const { busy, motion, p, update, finish, toggle, show } = lab;
  const r = lab.run!, id = lab.id!;
  const done = complete(id, r);
  const [reset, setReset] = useState(false);
  const [action, detail] = done ? ['', ''] : instruction(id, r, t);
  const options = id === 'proctor' ? moistureLevels.map(w => w + '%') : lesson.options;
  const count = maxStep(id);
  const compact = id === 'proctor';
  const strength = id === 'shear' || id === 'triaxial';
  const cup = id === 'atterberg' && r.step >= 2 && r.step <= 4;
  const repeated = trialCount(id) > 1;
  const last = compact && r.trials.length ? proctor(r.trials.at(-1)!) : null;
  const n = done ? count : r.step + 1;
  return <div className="sl-stack">
    {done ? <>
      <h3 className="sl-success"><CircleCheck size={21}/>{t('آزمایش کامل شد', 'Experiment complete')}</h3>
      <Meter id={id} run={r} t={t} progress={0} />
      <button className="sl-primary" onClick={() => show('book')}><NotebookPen size={17} />{t('مشاهدهٔ نتایج', 'View results')}</button>
      <Quiz lesson={lesson} t={t}/>
    </> : <>
      <div className="sl-progress">
        <div>
          <strong>{t('مرحلهٔ ', 'Step ')}{n}{t(' از ', ' of ')}{count}</strong>
          <span>{repeated ? t('نمونهٔ ', 'Trial ') + (r.trials.length + 1) + t(' از ', ' of ') + trialCount(id)
            : r.step > 0 && options[r.option]}</span>
        </div>
        <div dir="ltr">{Array.from({ length: count }, (_, i) =>
          <span key={i} className={i < r.step ? 'passed' : i === r.step ? 'here' : ''} />)}</div>
      </div>
      {r.step === 0 && <div className="sl-choice" dir={repeated ? 'ltr' : undefined}>
        {options.map((x, i) => <button key={i} onClick={() => update({ ...r, option: i })}
          disabled={busy || r.trials.includes(i)} aria-pressed={i === r.option}>
          {r.trials.includes(i) && <Check size={12}/>} {x}
        </button>)}
      </div>}
      <p>{detail}</p>
      {strength && r.step === 3 && <label className="sl-scrub">
        {id === 'shear' ? t('جابه‌جایی افقی (میلی‌متر)', 'Horizontal travel (mm)') : t('کرنش محوری (٪)', 'Axial strain (%)')}
        <input type="range" dir="ltr" min={0} max={id === 'shear' ? 6 : 15} step={0.01}
          data-testid="soil-travel" value={(id === 'shear' ? 6 : 15) * p} disabled={motion === 'moving'}
          onChange={event => lab.scrub(event.target.valueAsNumber / Number(event.target.max))} />
        <span dir="ltr"><b>0</b><b>{id === 'shear' ? '6 mm' : '15%'}</b></span>
      </label>}
      {busy ? <>
        {!(strength && r.step === 3) && <progress value={p} max={1} aria-label={action} />}
        <div className="sl-playback">
          <button className="sl-primary" onClick={toggle}>
            {motion === 'moving' ? <><Pause size={17}/>{t('مکث', 'Pause')}</> : <><Play size={17}/>{t('ادامهٔ خودکار', 'Resume')}</>}
          </button>
          <button className="sl-outline" onClick={finish}><SkipForward size={15}/>{t('پایان مرحله', 'Finish step')}</button>
        </div>
      </> : <button className="sl-primary" data-testid="soil-action" onClick={toggle}><Play size={16} fill="currentColor"/><bdi>{action}</bdi></button>}
      {(cup || (compact && r.step >= 1 && r.step <= 3)) && motion !== 'moving' &&
        <button className="sl-outline" onClick={lab.strike} data-testid="soil-strike">
          {cup ? <><RotateCw size={17}/>{t('یک دور دسته', 'One revolution')}</>
            : <><Hammer size={17}/>{t('یک ضربه با چکش', 'Strike once')}</>}
        </button>}
      <Meter id={id} run={r} t={t} progress={p} />
      {strength && (r.step === 3 || r.step === 4) &&
        <Chart {...loadingCurve(id, r.option, r.step === 4 ? 1 : p, t)} />}
      {strength && r.trials.length > 0 && !r.step && <p role="status">
        {t('آخرین نقطهٔ گسیختگی', 'Last failure point')} · <bdi dir="ltr">{failure(id, r.trials.at(-1)!).map(n => n.toFixed(1)).join(' → ')} kPa</bdi>
      </p>}
      {id === 'atterberg' && r.step >= 3 && <button className="sl-help" disabled={busy} onClick={() => show('book')}>
        <NotebookPen size={16}/>{t('آخرین قرائت', 'Last reading')} · <bdi dir="ltr">{limits(r.option).points[Math.min(2, r.step - 3)].map(n => n.toFixed(0)).join(' → ')}%</bdi>
      </button>}
      {last && !r.step && <p role="status">{t('آخرین توزین', 'Last weighing')} · <bdi dir="ltr">w = {last.w}% · {last.gross} g · ρd = {last.dry.toFixed(3)} g/cm³</bdi></p>}
      {id === 'sieve' && r.step === 0 && !busy && <button className="sl-help" onClick={() => show('tools', 0)}>
        <ScanEye size={18}/>{t('چشمهٔ الک چیست؟', 'What is a sieve opening?')}</button>}
      {repeated && r.trials.length > 0 && <button className="sl-help" disabled={busy} onClick={() => show('book')}>
        <NotebookPen size={16}/>{compact ? t('منحنی تراکم', 'Compaction curve') : t('نقاط گسیختگی', 'Failure points')} · <bdi dir="ltr">{r.trials.map(i => options[i]).join(' / ')}</bdi>
      </button>}
    </>}
    {!busy && (r.trials.length > 0 || r.step > 0) && (reset ? <div className="sl-confirm">
      <p>{t('نتایج همین میز پاک شود؟', 'Clear the results for this bench?')}</p>
      <div className="sl-playback">
        <button className="sl-outline" onClick={() => { update(freshRun(id)); setReset(false); }}>{t('شروع دوباره', 'Restart')}</button>
        <button className="sl-outline" onClick={() => setReset(false)}>{t('لغو', 'Cancel')}</button>
      </div>
    </div> : <button className="sl-link" onClick={() => setReset(true)}><RotateCcw size={14}/>{t('تکرار آزمایش', 'Reset experiment')}</button>)}
  </div>;
}

function Bench({ lab, lesson, t }: { lab: Lab; lesson: Lesson; t: Translate }) {
  const { id, run, page, tool, show, busy } = lab;
  return <>
    <div className="sl-caption">
      <span>{t('میز ', 'Bench ')}{serial(stations.indexOf(id!))}</span>
      <bdi dir="ltr">{lesson.ref}</bdi>
    </div>
    <h2>{lesson.title}</h2>
    <nav aria-label={lesson.title}>
      <button disabled={busy} aria-pressed={page === 'run'} onClick={() => show('run')}>{t('اجرای آزمایش', 'Experiment')}</button>
      <button disabled={busy} aria-pressed={page === 'tools'} onClick={() => show('tools')}>{t('شناخت ابزار', 'Tools')}</button>
      <button disabled={busy} aria-pressed={page === 'book'} onClick={() => show('book')}>{t('دفتر ثبت', 'Notebook')}</button>
    </nav>
    {page === 'tools' ? <Tools lesson={lesson} index={tool} select={i => show('tools', i)} t={t}
      drop={(d, opening) => lab.scene.current?.tryGrain(d, opening)}
      sieve={id === 'sieve'} back={() => show('run')} /> :
      page === 'book' ? <Notebook id={id!} run={run!} t={t} lesson={lesson} /> : <Procedure lab={lab} lesson={lesson} t={t} />}
  </>;
}

function Room({ lab, courses, t }: { lab: Lab; courses: Record<Station, Lesson>; t: Translate }) {
  const total = stations.filter(s => complete(s, lab.runs[s])).length;
  return <>
    <div className="sl-caption"><span>{t('انتخاب آزمایش', 'Choose an experiment')}</span><span><bdi dir="ltr">{total} / {stations.length}</bdi> {t('تکمیل شده', 'complete')}</span></div>
    <h2>{t('از کدام میز شروع می‌کنی؟', 'Where will you start?')}</h2>
    <div className="sl-sections">
      {[t('بخش اول', 'Section 1'), t('بخش دوم', 'Section 2')].map((name, i) =>
        <button key={i} aria-pressed={lab.section === i} data-testid={'section-' + i}
          onClick={() => { lab.setSection(i); lab.setPins(true); }}>
          {name}<small>{i === 0 ? t('میزهای ۱ تا ۴', 'Benches 1–4') : t('میزهای ۵ تا ۸', 'Benches 5–8')}</small>
        </button>)}
    </div>
    <p>{t('میز را انتخاب کن و روی ابزار یا شماره‌اش بزن تا کاربردش را ببینی.', 'Choose a bench and tap a tool or its number to inspect it.')}</p>
    <div className="sl-benches">{sections[lab.section].map(s => {
      const i = stations.indexOf(s);
      const Icon = icons[i], r = lab.runs[s];
      return <button key={s} onClick={() => lab.visit(s)} data-testid={'bench-' + s}>
        <span className="sl-icon"><Icon size={24}/></span>
        <span><strong>{courses[s].title}</strong><small>{courses[s].summary}</small>
          {(r.step > 0 || r.trials.length > 0) && !complete(s, r) && <em>{t('ادامه از مرحلهٔ ', 'Resume at step ')}{r.step + 1}</em>}
        </span>
        {complete(s, r) ? <CircleCheck size={21} color="#097763" /> : <b>{serial(i)}</b>}
      </button>;
    })}</div>
    <button className="sl-other" onClick={() => { lab.setSection(1 - lab.section); lab.setPins(true); }}>
      <span>{lab.section ? t('بخش اول', 'Section 1') : t('بخش دوم', 'Section 2')}</span>
      <small>{sections[1 - lab.section].map(s => courses[s].title).join(' · ')}</small>
    </button>
  </>;
}

function Viewport({ lab, courses, t }: { lab: Lab; courses: Record<Station, Lesson>; t: Translate }) {
  const { id, tool, scene, ready, busy, pins, setPins, show, visit } = lab;
  const benches = sections[lab.section];
  const labels = id ? courses[id].tools.map(([name]) => name) : benches.map(s => courses[s].title);
  return <section className="sl-view" aria-label={t('محیط سه‌بعدی', '3D workspace')}>
    <div className="sl-canvas" ref={lab.mount}/>
    <div className="sl-markers" ref={lab.markers} hidden={ready !== 'ready' || !pins || busy || tool !== null}>
      {labels.map((label, i) => <button className={id ? 'sl-pin' : 'sl-sign'} key={(id ?? 'room') + i}
        aria-label={label} title={label} onClick={() => id ? show('tools', i) : visit(benches[i])}>
        <b>{id ? i + 1 : serial(stations.indexOf(benches[i]))}</b>{!id && <span>{label}</span>}
      </button>)}
    </div>
    {ready === 'ready' ? <>
      {tool !== null && <button className="sl-return" onClick={() => show('tools')}>
        <ChevronLeft size={17}/>{t('نمای کامل میز', 'Full bench')}</button>}
      <div className="sl-controls" dir="ltr">
        <button title={t('نزدیک‌تر', 'Zoom in')} onClick={() => scene.current?.zoom(0.8)}><Plus/></button>
        <button title={t('دورتر', 'Zoom out')} onClick={() => scene.current?.zoom(1.25)}><Minus/></button>
        <button title={t('تنظیم دوبارهٔ دوربین', 'Reset camera')} onClick={() => scene.current?.focus({ station: id, tool })}><Crosshair/></button>
        {tool === null && <button title={t('نمایش شماره‌ها', 'Show labels')} disabled={busy} aria-pressed={pins} onClick={() => setPins(!pins)}><CircleDot/></button>}
      </div>
      <div className="sl-hint"><MousePointer2 size={15}/>{t('برای چرخش بکش · برای انتخاب بزن', 'Drag to orbit · Tap to inspect')}</div>
    </> : <div className="sl-loading" role="status">
      <Box size={35}/>
      {ready === 'loading' ? t('آماده‌سازی آزمایشگاه…', 'Preparing laboratory…') : <>
        {t('نمای سه‌بعدی به WebGL نیاز دارد. راهنما و آزمایش‌ها همچنان قابل استفاده‌اند.', 'The 3D view requires WebGL. You can still use the guide and experiments.')}
        <button className="sl-primary" onClick={lab.retry}>{t('تلاش دوباره', 'Retry')}</button>
      </>}
    </div>}
  </section>;
}

export default function SoilLab({ uiLang, onOpenLesson, onClose }: LabProps & { onClose: () => void }) {
  const t: Translate = (fa, en) => uiLang === 'fa' ? fa : en;
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLElement>(null);
  const lab = useLab();
  const { id, page, tool, visit } = lab;
  const courses = lessons(t);
  useLayoutEffect(() => {
    const node = dialog.current!;
    const old = document.body.style.overflow;
    const gutter = document.documentElement.style.scrollbarGutter;
    document.documentElement.style.scrollbarGutter = 'auto';
    document.body.style.overflow = 'hidden';
    node.showModal();
    return () => {
      node.close();
      document.body.style.overflow = old;
      document.documentElement.style.scrollbarGutter = gutter;
    };
  }, []);
  useLayoutEffect(() => { panel.current?.scrollTo(0, 0); }, [id, page, tool, lab.section]);
  return createPortal(<dialog className="soil-lab" data-testid="soil-lab" ref={dialog} lang={uiLang}
    aria-labelledby="sl-title" dir={uiLang === 'fa' ? 'rtl' : 'ltr'} onCancel={e => {
      e.preventDefault();
      if (tool !== null) lab.show('tools');
      else if (id) visit(null);
      else onClose();
    }}>
    <header>
      <Box className="sl-logo" size={27}/>
      <h1 id="sl-title">{t('آزمایشگاه مکانیک خاک', 'Soil mechanics lab')}</h1>
      {id && <button className="sl-home" onClick={() => visit(null)}><DoorOpen size={17}/>{t('همهٔ میزها', 'All benches')}</button>}
      <button className="sl-close" onClick={onClose} aria-label={t('خروج از آزمایشگاه', 'Exit lab')}><X size={21}/></button>
    </header>
    <div className="sl-body">
      <Viewport lab={lab} courses={courses} t={t}/>
      <aside ref={panel}>
        {id ? <Bench key={id} lab={lab} lesson={courses[id]} t={t} /> : <Room lab={lab} courses={courses} t={t}/>}
        <footer>
          {id && <button className="sl-link" onClick={() => { onClose(); onOpenLesson(courses[id].lessonId); }}>
            <BookOpen size={16}/>{t('مطالعهٔ درس مرتبط', 'Open related lesson')}</button>}
          <span>{disclaimer(t)} · {t('زمان شبیه‌سازی فشرده است', 'Time is accelerated')}</span>
          <span>{lab.saved ? t('مراحل کامل در این مرورگر ذخیره می‌شوند.', 'Finished steps are saved in this browser.') :
            t('ذخیره در مرورگر در دسترس نیست.', 'Browser storage unavailable.')}</span>
        </footer>
      </aside>
    </div>
  </dialog>, document.body);
}
