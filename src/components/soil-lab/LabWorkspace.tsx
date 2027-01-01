import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen, Box, ChevronLeft, CircleCheck, CircleDot, Crosshair, DoorOpen, Maximize, Minimize,
  Minus, MousePointer2, PanelRight, Plus, X, type LucideIcon,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { LANG_MODE_META } from '../../platform/i18n/bilingual';
import { UniversityGlassButton } from '../university-glass';
import type { Lesson, Translate } from './lessonTypes';
import { disclaimer } from './Readings';
import { Tools } from './Tools';
import type { Lab } from './useLab';
import './soilLab.css';

type WorkspaceProps<S extends string> = {
  lab: Lab<S>;
  t: Translate;
  title: string;
  lang: LangMode;
  courses: Record<S, Lesson>;
  titlesEn?: Record<S, string>;
  icons: LucideIcon[];
  complete: (id: S, run: Lab<S>['runs'][S]) => boolean;
  renderBench: (id: S, lesson: Lesson) => ReactNode;
  onClose: () => void;
  onOpenLesson?: (id: string) => void;
};
const serial = (i: number) => String(i + 1).padStart(2, '0');
const tabStyle = (active: boolean) => active ? 'uni-tab-btn uni-tab-btn-active' : 'uni-tab-btn uni-tab-btn-idle';

function Bench<S extends string>({ lab, courses, titlesEn, t, renderBench }: WorkspaceProps<S>) {
  const { stations } = lab.setup;
  const { page, tool, show, busy } = lab;
  const id = lab.id!;
  const lesson = courses[id];
  return <>
    <div className="sl-caption uni-kicker">
      <span>{t('میز ', 'Bench ')}{serial(stations.indexOf(id!))}</span>
      <bdi dir="ltr">{lesson.ref}</bdi>
    </div>
    <h2 className="uni-h2">{lesson.title}
      {titlesEn && <small className="block uni-muted" dir="ltr" lang="en">{titlesEn[id]}</small>}
    </h2>
    <nav className="lg-segment-tray" aria-label={lesson.title}>
      <button className={tabStyle(page === 'run')} disabled={busy} aria-pressed={page === 'run'} onClick={() => show('run')}>{t('اجرای آزمایش', 'Experiment')}</button>
      <button className={tabStyle(page === 'tools')} disabled={busy} aria-pressed={page === 'tools'} onClick={() => show('tools')}>{t('شناخت ابزار', 'Tools')}</button>
      <button className={tabStyle(page === 'book')} disabled={busy} aria-pressed={page === 'book'} onClick={() => show('book')}>{t('دفتر ثبت', 'Notebook')}</button>
    </nav>
    {page === 'tools' ? <Tools lesson={lesson} index={tool} select={i => show('tools', i)} t={t}
      drop={(d, opening) => lab.scene.current?.tryGrain(d, opening)}
      sieve={id === 'sieve'} back={() => show('run')} /> :
      renderBench(id, lesson)}
  </>;
}

function SectionTabs<S extends string>({ lab, t, floating = false }: { lab: Lab<S>; t: Translate; floating?: boolean }) {
  if (lab.setup.sections.length < 2) return null;
  return <div className={floating ? 'sl-sections sl-floating lg-mobile-dock' : 'sl-sections lg-segment-tray'}>
    {[t('بخش اول', 'Section 1'), t('بخش دوم', 'Section 2')].map((name, i) =>
      <button className={tabStyle(lab.section === i)} key={i} aria-pressed={lab.section === i}
        data-testid={(floating ? 'scene-section-' : 'section-') + i}
        onClick={() => { lab.setSection(i); lab.setPins(true); }}>
        {name}<small>{i === 0 ? t('میزهای ۱ تا ۴', 'Benches 1–4') : t('میزهای ۵ تا ۸', 'Benches 5–8')}</small>
      </button>)}
  </div>;
}

function Room<S extends string>({ lab, courses, titlesEn, t, complete, icons }: WorkspaceProps<S>) {
  const { stations, sections } = lab.setup;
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
        <span><strong>{courses[s].title}</strong>
          {titlesEn && <small dir="ltr" lang="en">{titlesEn[s]}</small>}<small>{courses[s].summary}</small>
          {(r.step > 0 || r.trials.length > 0) && !complete(s, r) && <em>{t('ادامه از مرحلهٔ ', 'Resume at step ')}{r.step + 1}</em>}
        </span>
        {complete(s, r) ? <CircleCheck size={21} className="sl-success" /> : <b className="uni-kicker-code">{serial(i)}</b>}
      </button>;
    })}</div>
    {sections.length > 1 && <button className="sl-other uni-callout-gold" onClick={() => { lab.setSection(1 - lab.section); lab.setPins(true); }}>
      <span>{lab.section ? t('بخش اول', 'Section 1') : t('بخش دوم', 'Section 2')}<ChevronLeft size={15}/></span>
      <small>{sections[1 - lab.section].map(s => courses[s].title).join(' · ')}</small>
    </button>}
  </>;
}

function useLabFullscreen<S extends string>({ id, tool }: Lab<S>) {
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

function Viewport<S extends string>({ lab, courses, t, full }: {
  lab: Lab<S>; courses: Record<S, Lesson>; t: Translate; full: ReturnType<typeof useLabFullscreen>;
}) {
  const { id, tool, scene, ready, busy, pins, setPins, show, visit } = lab;
  const { stations, sections, kind } = lab.setup;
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
      {full.active && full.collapsed && !id && sections.length > 1 ? <SectionTabs lab={lab} t={t} floating/> :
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
      <button data-testid={kind + '-fullscreen'} aria-label={expandLabel} title={expandLabel} onClick={full.toggle}>
        {full.active ? <Minimize size={17}/> : <Maximize size={17}/>}<span>{expandLabel}</span>
      </button>
    </div>}
  </section>;
}

export function LabWorkspace<S extends string>(props: WorkspaceProps<S>) {
  const { lang, onOpenLesson, onClose, lab, title, courses, t } = props;
  const { uiLang, dir } = LANG_MODE_META[lang];
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLElement>(null);
  const full = useLabFullscreen(lab);
  const { id, page, tool, visit } = lab;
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
  return createPortal(<dialog className={full.active ? 'soil-lab sl-expanded' : 'soil-lab'} data-testid={lab.setup.kind + '-lab'} ref={dialog} lang={uiLang}
    aria-labelledby="sl-title" dir={dir} onCancel={e => {
      e.preventDefault();
      if (full.active) full.toggle();
      else if (tool !== null) lab.show('tools');
      else if (id) visit(null);
      else onClose();
    }}>
    <header className="lg-header">
      <img className="sl-crest" src="/images/university_crest.webp?v=2" alt="" width={30} height={30} />
      <span className="sl-brand">{t('دانشگاه عمران', 'Civil Eng. University')}</span>
      <h1 id="sl-title">{title}</h1>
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
        {id ? <Bench key={id} {...props} /> : <Room {...props} />}
        <footer>
          {id && onOpenLesson && <button className="sl-link" onClick={() => { onClose(); onOpenLesson(courses[id].lessonId); }}>
            <BookOpen size={16}/>{t('مطالعهٔ درس مرتبط', 'Open related lesson')}</button>}
          <span>{disclaimer(t)} · {t('زمان شبیه‌سازی فشرده است', 'Time is accelerated')}</span>
          <span>{lab.saved ? t('مراحل کامل در این مرورگر ذخیره می‌شوند.', 'Finished steps are saved in this browser.') :
            t('ذخیره در مرورگر در دسترس نیست.', 'Browser storage unavailable.')}</span>
        </footer>
      </aside>
    </div>
  </dialog>, document.body);
}
