import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { UniversityGlassButton } from '../university-glass';
import {
  BookOpen, Box, Check, ChevronLeft, CircleCheck, CircleDot, Crosshair, DoorOpen, Grid3X3,
  Hammer, Maximize, Minimize, Minus, MousePointer2, NotebookPen, PanelRight, Pause, Play, Plus, RotateCcw, ScanEye, SkipForward,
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
const tabStyle = (active: boolean) => active ? 'uni-tab-btn uni-tab-btn-active' : 'uni-tab-btn uni-tab-btn-idle';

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
      <button className="sl-primary uni-btn-primary" onClick={() => show('book')}><NotebookPen size={17} />{t('مشاهدهٔ نتایج', 'View results')}</button>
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
        {options.map((x, i) => <button className="lg-btn-clear" key={i} onClick={() => update({ ...r, option: i })}
          disabled={busy || r.trials.includes(i)} aria-pressed={i === r.option}>
          {r.trials.includes(i) && <Check size={12}/>} {x}
        </button>)}
      </div>}
      <p>{detail}</p>
      {strength && r.step === 3 && <label className="sl-scrub">
        {id === 'shear' ? t('جابه‌جایی افقی (میلی‌متر)', 'Horizontal travel (mm)') : t('کرنش محوری (٪)', 'Axial strain (%)')}
        <input className="home-eng-slider" type="range" dir="ltr" min={0} max={id === 'shear' ? 6 : 15} step={0.01}
          data-testid="soil-travel" value={(id === 'shear' ? 6 : 15) * p} disabled={motion === 'moving'}
          onChange={event => lab.scrub(event.target.valueAsNumber / Number(event.target.max))} />
        <span dir="ltr"><b>0</b><b>{id === 'shear' ? '6 mm' : '15%'}</b></span>
      </label>}
      {busy ? <>
        {!(strength && r.step === 3) && <progress value={p} max={1} aria-label={action} />}
        <div className="sl-playback">
          <button className="sl-primary uni-btn-primary" onClick={toggle}>
            {motion === 'moving' ? <><Pause size={17}/>{t('مکث', 'Pause')}</> : <><Play size={17}/>{t('ادامهٔ خودکار', 'Resume')}</>}
          </button>
          <button className="sl-outline lg-btn-clear" onClick={finish}><SkipForward size={15}/>{t('پایان مرحله', 'Finish step')}</button>
        </div>
      </> : <button className="sl-primary uni-btn-primary" data-testid="soil-action" onClick={toggle}><Play size={16} fill="currentColor"/><bdi>{action}</bdi></button>}
      {(cup || (compact && r.step >= 1 && r.step <= 3)) && motion !== 'moving' &&
        <button className="sl-outline lg-btn-clear" onClick={lab.strike} data-testid="soil-strike">
          {cup ? <><RotateCw size={17}/>{t('یک دور دسته', 'One revolution')}</>
            : <><Hammer size={17}/>{t('یک ضربه با چکش', 'Strike once')}</>}
        </button>}
      <Meter id={id} run={r} t={t} progress={p} />
      {strength && (r.step === 3 || r.step === 4) &&
        <Chart {...loadingCurve(id, r.option, r.step === 4 ? 1 : p, t)} />}
      {strength && r.trials.length > 0 && !r.step && <p role="status">
        {t('آخرین نقطهٔ گسیختگی', 'Last failure point')} · <bdi dir="ltr">{failure(id, r.trials.at(-1)!).map(n => n.toFixed(1)).join(' → ')} kPa</bdi>
      </p>}
      {id === 'atterberg' && r.step >= 3 && <button className="sl-help uni-callout-gold" disabled={busy} onClick={() => show('book')}>
        <NotebookPen size={16}/>{t('آخرین قرائت', 'Last reading')} · <bdi dir="ltr">{limits(r.option).points[Math.min(2, r.step - 3)].map(n => n.toFixed(0)).join(' → ')}%</bdi>
      </button>}
      {last && !r.step && <p role="status">{t('آخرین توزین', 'Last weighing')} · <bdi dir="ltr">w = {last.w}% · {last.gross} g · ρd = {last.dry.toFixed(3)} g/cm³</bdi></p>}
      {id === 'sieve' && r.step === 0 && !busy && <button className="sl-help uni-callout-gold" onClick={() => show('tools', 0)}>
        <ScanEye size={18}/>{t('چشمهٔ الک چیست؟', 'What is a sieve opening?')}</button>}
      {repeated && r.trials.length > 0 && <button className="sl-help uni-callout-gold" disabled={busy} onClick={() => show('book')}>
        <NotebookPen size={16}/>{compact ? t('منحنی تراکم', 'Compaction curve') : t('نقاط گسیختگی', 'Failure points')} · <bdi dir="ltr">{r.trials.map(i => options[i]).join(' / ')}</bdi>
      </button>}
    </>}
    {!busy && (r.trials.length > 0 || r.step > 0) && (reset ? <div className="sl-confirm uni-callout">
      <p>{t('نتایج همین میز پاک شود؟', 'Clear the results for this bench?')}</p>
      <div className="sl-playback">
        <button className="sl-outline lg-btn-clear" onClick={() => { update(freshRun(id)); setReset(false); }}>{t('شروع دوباره', 'Restart')}</button>
        <button className="sl-outline lg-btn-clear" onClick={() => setReset(false)}>{t('لغو', 'Cancel')}</button>
      </div>
    </div> : <button className="sl-link" onClick={() => setReset(true)}><RotateCcw size={14}/>{t('تکرار آزمایش', 'Reset experiment')}</button>)}
  </div>;
}

function Bench({ lab, lesson, t }: { lab: Lab; lesson: Lesson; t: Translate }) {
  const { id, run, page, tool, show, busy } = lab;
  return <>
    <div className="sl-caption uni-kicker">
      <span>{t('میز ', 'Bench ')}{serial(stations.indexOf(id!))}</span>
      <bdi dir="ltr">{lesson.ref}</bdi>
    </div>
    <h2 className="uni-h2">{lesson.title}</h2>
    <nav className="lg-segment-tray" aria-label={lesson.title}>
      <button className={tabStyle(page === 'run')} disabled={busy} aria-pressed={page === 'run'} onClick={() => show('run')}>{t('اجرای آزمایش', 'Experiment')}</button>
      <button className={tabStyle(page === 'tools')} disabled={busy} aria-pressed={page === 'tools'} onClick={() => show('tools')}>{t('شناخت ابزار', 'Tools')}</button>
      <button className={tabStyle(page === 'book')} disabled={busy} aria-pressed={page === 'book'} onClick={() => show('book')}>{t('دفتر ثبت', 'Notebook')}</button>
    </nav>
    {page === 'tools' ? <Tools lesson={lesson} index={tool} select={i => show('tools', i)} t={t}
      drop={(d, opening) => lab.scene.current?.tryGrain(d, opening)}
      sieve={id === 'sieve'} back={() => show('run')} /> :
      page === 'book' ? <Notebook id={id!} run={run!} t={t} lesson={lesson} /> : <Procedure lab={lab} lesson={lesson} t={t} />}
  </>;
}

function SectionTabs({ lab, t, floating = false }: { lab: Lab; t: Translate; floating?: boolean }) {
  return <div className={floating ? 'sl-sections sl-floating lg-mobile-dock' : 'sl-sections lg-segment-tray'}>
    {[t('بخش اول', 'Section 1'), t('بخش دوم', 'Section 2')].map((name, i) =>
      <button className={tabStyle(lab.section === i)} key={i} aria-pressed={lab.section === i}
        data-testid={(floating ? 'scene-section-' : 'section-') + i}
        onClick={() => { lab.setSection(i); lab.setPins(true); }}>
        {name}<small>{i === 0 ? t('میزهای ۱ تا ۴', 'Benches 1–4') : t('میزهای ۵ تا ۸', 'Benches 5–8')}</small>
      </button>)}
  </div>;
}

function Room({ lab, courses, t }: { lab: Lab; courses: Record<Station, Lesson>; t: Translate }) {
  const total = stations.filter(s => complete(s, lab.runs[s])).length;
  return <>
    <div className="sl-caption uni-kicker"><span>{t('انتخاب آزمایش', 'Choose an experiment')}</span><span><bdi dir="ltr">{total} / {stations.length}</bdi> {t('تکمیل شده', 'complete')}</span></div>
    <h2 className="uni-h2">{t('از کدام میز شروع می‌کنی؟', 'Where will you start?')}</h2>
    <SectionTabs lab={lab} t={t}/>
    <p>{t('میز را انتخاب کن و روی ابزار یا شماره‌اش بزن تا کاربردش را ببینی.', 'Choose a bench and tap a tool or its number to inspect it.')}</p>
    <div className="sl-benches">{sections[lab.section].map(s => {
      const i = stations.indexOf(s);
      const Icon = icons[i], r = lab.runs[s];
      return <button className="lg-faculty-card" key={s} onClick={() => lab.visit(s)} data-testid={'bench-' + s}>
        <span className="sl-icon"><Icon size={24}/></span>
        <span><strong>{courses[s].title}</strong><small>{courses[s].summary}</small>
          {(r.step > 0 || r.trials.length > 0) && !complete(s, r) && <em>{t('ادامه از مرحلهٔ ', 'Resume at step ')}{r.step + 1}</em>}
        </span>
        {complete(s, r) ? <CircleCheck size={21} className="sl-success" /> : <b className="uni-kicker-code">{serial(i)}</b>}
      </button>;
    })}</div>
    <button className="sl-other uni-callout-gold" onClick={() => { lab.setSection(1 - lab.section); lab.setPins(true); }}>
      <span>{lab.section ? t('بخش اول', 'Section 1') : t('بخش دوم', 'Section 2')}<ChevronLeft size={15}/></span>
      <small>{sections[1 - lab.section].map(s => courses[s].title).join(' · ')}</small>
    </button>
  </>;
}

function useLabFullscreen({ id, tool }: Lab) {
  // A dialog cannot itself go fullscreen. Keep both the scene and the panel inside the target.
  const workspace = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  useLayoutEffect(() => {
    const node = workspace.current!;
    const sync = () => setActive(document.fullscreenElement === node);
    document.addEventListener('fullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      if (document.fullscreenElement === node) void document.exitFullscreen().catch(() => {});
    };
  }, []);
  // Picking an instrument in the expanded scene should still reveal its instructions.
  useLayoutEffect(() => { setCollapsed(false); }, [id, tool]);
  function toggle() {
    const node = workspace.current!;
    setActive(!active);
    setCollapsed(!active);
    if (active) {
      if (document.fullscreenElement === node) void document.exitFullscreen().catch(() => setActive(document.fullscreenElement === node));
    } else if (document.fullscreenEnabled && node.requestFullscreen) {
      // The viewport layout also works on phones and in frames that deny the native request.
      void node.requestFullscreen().catch(() => {});
    }
  }
  return { workspace, active, collapsed, toggle, togglePanel: () => setCollapsed(value => !value) };
}

function Viewport({ lab, courses, t, full }: {
  lab: Lab; courses: Record<Station, Lesson>; t: Translate; full: ReturnType<typeof useLabFullscreen>;
}) {
  const { id, tool, scene, ready, busy, pins, setPins, show, visit } = lab;
  const benches = sections[lab.section];
  const labels = id ? courses[id].tools.map(([name]) => name) : benches.map(s => courses[s].title);
  const expandLabel = full.active ? t('خروج از تمام‌صفحه', 'Exit fullscreen') : t('تمام‌صفحه', 'Fullscreen');
  return <section className="sl-view lg-observatory-stage" aria-label={t('محیط سه‌بعدی', '3D workspace')}>
    <div className="sl-canvas" ref={lab.mount}/>
    <div className="sl-markers" ref={lab.markers} hidden={ready !== 'ready' || !pins || busy || tool !== null}>
      {labels.map((label, i) => <button className={id ? 'sl-pin' : 'sl-sign lg-mobile-dock'} key={(id ?? 'room') + i}
        aria-label={label} title={label} onClick={() => id ? show('tools', i) : visit(benches[i])}>
        <b>{id ? i + 1 : serial(stations.indexOf(benches[i]))}</b>{!id && <span>{label}</span>}
      </button>)}
    </div>
    {ready === 'ready' ? <>
      {tool !== null ? <button className="sl-return lg-mobile-dock" onClick={() => show('tools')}>
        <ChevronLeft size={17}/><span>{t('نمای کامل میز', 'Full bench')}</span></button> :
        full.active && id && <button className="sl-return lg-mobile-dock" onClick={() => visit(null)}>
          <DoorOpen size={17}/><span>{t('همهٔ میزها', 'All benches')}</span></button>}
      <div className="sl-controls lg-mobile-dock" dir="ltr">
        <button title={t('نزدیک‌تر', 'Zoom in')} onClick={() => scene.current?.zoom(0.8)}><Plus/></button>
        <button title={t('دورتر', 'Zoom out')} onClick={() => scene.current?.zoom(1.25)}><Minus/></button>
        <button title={t('تنظیم دوبارهٔ دوربین', 'Reset camera')} onClick={() => scene.current?.focus({ station: id, tool })}><Crosshair/></button>
        {tool === null && <button title={t('نمایش شماره‌ها', 'Show labels')} disabled={busy} aria-pressed={pins} onClick={() => setPins(!pins)}><CircleDot/></button>}
      </div>
      {full.active && full.collapsed && !id ? <SectionTabs lab={lab} t={t} floating/> :
        <div className="sl-hint lg-surface-elevated"><MousePointer2 size={15}/>{t('برای چرخش بکش · برای انتخاب بزن', 'Drag to orbit · Tap to inspect')}</div>}
    </> : <div className="sl-loading" role="status">
      <Box size={35}/>
      {ready === 'loading' ? t('آماده‌سازی آزمایشگاه…', 'Preparing laboratory…') : <>
        {t('نمای سه‌بعدی به WebGL نیاز دارد. راهنما و آزمایش‌ها همچنان قابل استفاده‌اند.', 'The 3D view requires WebGL. You can still use the guide and experiments.')}
        <button className="sl-primary uni-btn-primary" onClick={lab.retry}>{t('تلاش دوباره', 'Retry')}</button>
      </>}
    </div>}
    {(ready === 'ready' || full.active) && <div className="sl-display lg-mobile-dock">
      {full.active && <button aria-controls="sl-panel" aria-expanded={!full.collapsed} onClick={full.togglePanel}>
        <PanelRight size={17}/><span>{id ? t('پنل آزمایش', 'Experiment panel') : t('میزها', 'Benches')}</span>
      </button>}
      <button data-testid="soil-fullscreen" aria-label={expandLabel} title={expandLabel} onClick={full.toggle}>
        {full.active ? <Minimize size={17}/> : <Maximize size={17}/>}<span>{expandLabel}</span>
      </button>
    </div>}
  </section>;
}

export default function SoilLab({ uiLang, onOpenLesson, onClose }: LabProps & { onClose: () => void }) {
  const t: Translate = (fa, en) => uiLang === 'fa' ? fa : en;
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLElement>(null);
  const lab = useLab();
  const full = useLabFullscreen(lab);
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
  return createPortal(<dialog className={full.active ? 'soil-lab sl-expanded' : 'soil-lab'} data-testid="soil-lab" ref={dialog} lang={uiLang}
    aria-labelledby="sl-title" dir={uiLang === 'fa' ? 'rtl' : 'ltr'} onCancel={e => {
      e.preventDefault();
      if (full.active) full.toggle();
      else if (tool !== null) lab.show('tools');
      else if (id) visit(null);
      else onClose();
    }}>
    <header className="lg-header">
      <img className="sl-crest" src="/images/university_crest.webp?v=2" alt="" width={30} height={30} />
      <span className="sl-brand">{t('دانشگاه عمران', 'Civil Eng. University')}</span>
      <h1 id="sl-title">{t('آزمایشگاه مکانیک خاک', 'Soil mechanics lab')}</h1>
      {id && <UniversityGlassButton cssOnly className="sl-home" onClick={() => visit(null)}>
        <DoorOpen size={17}/>{t('همهٔ میزها', 'All benches')}
      </UniversityGlassButton>}
      <UniversityGlassButton cssOnly className="sl-close" onClick={onClose} aria-label={t('خروج از آزمایشگاه', 'Exit lab')}>
        <X size={20}/>
      </UniversityGlassButton>
    </header>
    <div className="sl-body" ref={full.workspace}>
      <Viewport lab={lab} courses={courses} t={t} full={full}/>
      <aside id="sl-panel" className="uni-panel" ref={panel} hidden={full.active && full.collapsed}>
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
