import { lazy, Suspense, useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  ChartSpline,
  ChevronDown,
  Pause,
  Play,
  RotateCcw,
  Repeat,
  SlidersHorizontal,
  Maximize,
  Minimize,
} from 'lucide-react';
import type { LangMode } from '../../../contracts/app';
import type { NativeModuleSpec } from '../../../data/module_specs';
import type { LessonSlide } from '../../../data/lesson_storyboards';
import { AnimatedLessonCanvas } from '../../lesson/AnimatedLessonCanvas';
import { RichMathText, TextbookMath } from '../../lesson/TextbookMath';
import { mapDiagramTo3DMode } from '../../../lib/mechanics/mechanics_3d_mode';
import {
  advanceLesson,
  hasSpecialRig,
  constrainInputs,
  modelInputs,
  type Inputs,
} from '../../../lib/mechanics/lesson_motion';
import { prefersReducedMotion } from '../../../platform/webgl/motion_preferences';
import { readingFor } from './readings';
import { GearPlate, SectionPlate, AxialPlate } from './Profiles';
import { BeamPlate } from './BeamPlate';
import { PinPlate } from './PinPlate';
import { CirclePlate, TwistPlate, DeflectionPlate } from './ResponsePlates';
import { ErrorBoundary } from '../../ui/ErrorBoundary';

const Viewer = lazy(() => import('../Mechanics3DViewer').then((m) => ({ default: m.Mechanics3DViewer })));
type Props = {
  spec: NativeModuleSpec;
  lang: LangMode;
  slides: LessonSlide[];
  dark: boolean;
  p: Inputs;
  set: (p: Inputs) => void;
  step: number;
  select: (i: number) => void;
  example: () => void;
};
const clean = (s: string) => s.replace(/^(گام|مرحله|Step|Slide|اسلاید)?\s*[۰-۹0-9]+\s*[.:،)\-–—]\s*/i, '');
function Plate({
  spec,
  p,
  phase,
  slide,
  fa,
  lang,
  change,
}: Pick<Props, 'spec' | 'p' | 'lang'> & {
  phase: number;
  slide: LessonSlide;
  fa: boolean;
  change: (v: number) => void;
}) {
  const props = { spec, p, phase, fa };
  switch (hasSpecialRig(spec.key) ? null : spec.diagram) {
    case 'pin_clevis':
    case 'double_shear':
      return <PinPlate {...props} scene={slide.animScene} double={spec.diagram === 'double_shear'} />;
    case 'gear_train':
      return <GearPlate {...props} />;
    case 'axial_bar':
      return <AxialPlate {...props} />;
    case 'beam_flexure':
    case 'transverse_shear':
      return <SectionPlate {...props} />;
    case 'beam_diagrams':
      return <BeamPlate {...props} move={change} />;
    case 'torsion_shaft':
      return <TwistPlate {...props} />;
    case 'beam_deflection':
      return <DeflectionPlate {...props} />;
    case 'inertia_mohr':
    case 'strain_rosette':
    case 'mohr_circle':
    case 'stress_element':
      return <CirclePlate {...props} />;
    default:
      return (
        <div className="me-legacy">
          <AnimatedLessonCanvas
            diagram={spec.diagram}
            modKey={spec.key}
            animScene={slide.animScene}
            params={p}
            t={phase}
            langMode={lang}
          />
        </div>
      );
  }
}

function InputsPanel({ spec, p, set, lang }: Pick<Props, 'spec' | 'p' | 'set' | 'lang'>) {
  const fa = lang !== 'en';
  return (
    <section className="me-inputs">
      <div className="me-row">
        <strong>
          <SlidersHorizontal size={17} />
          {fa ? 'آزمایش با داده‌ها' : 'Experiment'}
        </strong>
        <button onClick={() => set(Object.fromEntries(spec.params.map((x) => [x.key, x.defaultVal])))}>
          <RotateCcw size={15} />
          {fa ? 'مقادیر اولیه' : 'Reset values'}
        </button>
      </div>
      {spec.params.map((x) => (
        <label key={x.key}>
          <span>{fa ? x.labelFa : x.labelEn}</span>
          <bdi dir="ltr">
            {p[x.key]} {x.unit}
          </bdi>
          <input
            type="range"
            dir="ltr"
            value={p[x.key]}
            min={x.min}
            max={x.key === 'a' && spec.diagram === 'beam_diagrams' ? Math.min(x.max, p.L - 0.5) : x.max}
            step={x.step}
            onChange={(e) => set(constrainInputs(spec, { ...p, [x.key]: e.target.valueAsNumber }))}
          />
        </label>
      ))}
      <div className="me-readings">
        {spec.fields.map((field) => (
          <div key={field.id}>
            <span>{fa ? field.labelFa : field.labelEn}</span>
            <bdi dir="ltr">
              {Number(field.compute(p).toPrecision(5))} {field.unit}
            </bdi>
            <small dir="ltr">{field.formulaStr}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

export function MotionStage({ spec, lang, slides, dark, p, set, step, select, example }: Props) {
  const fa = lang !== 'en',
    bi = lang === 'bi';
  const slide = slides[step] ?? slides[0],
    last = step === slides.length - 1;
  const [view3, set3] = useState(false);
  const [play, run] = useState(() => !prefersReducedMotion());
  const [auto, chain] = useState(false);
  const [speed, rate] = useState(1);
  const [phase, setPhase] = useState(() => (prefersReducedMotion() ? 0.65 : 0));
  const cursor = useRef(phase);
  const [focus, expand] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const [panel, show] = useState<'text' | 'data'>('text');
  const Next = fa ? ArrowLeft : ArrowRight,
    Prev = fa ? ArrowRight : ArrowLeft;
  const fmt = (n: number) => n.toLocaleString(fa ? 'fa-IR' : 'en');
  const seek = (v: number) => {
    cursor.current = v;
    setPhase(v);
  };
  const jump = (n: number) => {
    select(n);
    seek(prefersReducedMotion() ? 0.65 : 0);
    show('text');
    run(!prefersReducedMotion());
  };
  const toggle = () => {
    if (!play && cursor.current >= 1) seek(0);
    run(!play);
  };
  useEffect(() => {
    if (!play) return;
    let id = 0,
      prev = 0;
    const tick = (now: number) => {
      if (!prev) prev = now;
      if (now - prev >= 1000 / 40) {
        const next = advanceLesson(cursor.current, (now - prev) / 1000, speed, auto, last);
        prev = now;
        seek(next.time);
        if (next.advance) {
          select(step + 1);
          show('text');
          return;
        }
        if (!next.playing) {
          run(false);
          return;
        }
      }
      id = requestAnimationFrame(tick);
    };
    const visibility = () => {
      cancelAnimationFrame(id);
      prev = 0;
      if (!document.hidden) id = requestAnimationFrame(tick);
    };
    visibility();
    document.addEventListener('visibilitychange', visibility);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [play, auto, speed, last, step, select]);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => {
      if (media.matches) run(false);
    };
    media.addEventListener?.('change', stop);
    return () => media.removeEventListener?.('change', stop);
  }, []);
  useEffect(() => {
    if (!focus) return;
    const overflow = document.body.style.overflow;
    const restore = document.activeElement;
    const page = frame.current?.closest('.me-page');
    const siblings = Array.from(
      page?.querySelectorAll<HTMLElement>('.me-bar, .me-main > :not(.me-lab)') ?? [],
    ).filter((el) => !el.inert);
    siblings.forEach((el) => {
      el.inert = true;
    });
    document.body.style.overflow = 'hidden';
    const close = () => expand(false);
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') history.back();
    };
    window.addEventListener('popstate', close);
    window.addEventListener('keydown', key);
    frame.current?.querySelector<HTMLButtonElement>('.me-expand')?.focus();
    return () => {
      document.body.style.overflow = overflow;
      siblings.forEach((el) => {
        el.inert = false;
      });
      if (restore instanceof HTMLElement && restore.isConnected) restore.focus({ preventScroll: true });
      window.removeEventListener('popstate', close);
      window.removeEventListener('keydown', key);
    };
  }, [focus]);
  const tip =
    spec.diagram === 'beam_diagrams'
      ? fa
        ? 'بار نارنجی را بکش. خط سفید محل مقطع است.'
        : 'Drag the orange load. The white line marks the cut.'
      : spec.diagram === 'gear_train'
        ? fa
          ? 'دو دایرهٔ گام هم‌سرعت‌اند و جهت دوران دو چرخ مخالف است.'
          : 'Equal pitch-line speeds, opposite rotations.'
        : spec.diagram === 'transverse_shear'
          ? fa
            ? 'خط طلایی را روی ارتفاع مقطع دنبال کن. تنش در لبه‌ها صفر است.'
            : 'Follow the gold line. Shear vanishes at both edges.'
          : spec.diagram === 'beam_flexure'
            ? fa
              ? 'بالای محور خنثی فشار و پایین آن کشش است.'
              : 'Compression above the neutral axis, tension below.'
            : spec.diagram === 'torsion_shaft' ||
                spec.diagram === 'beam_deflection' ||
                spec.diagram === 'axial_bar'
              ? fa
                ? 'شکل تغییر‌یافته برای آموزش بزرگ‌نمایی شده است.'
                : 'Deformation is exaggerated for visibility.'
              : spec.diagram === 'stress_element' || spec.diagram === 'mohr_circle'
                ? fa
                  ? 'جهت مثبت تنش برشی روی نمودار رو به بالاست.'
                  : 'Positive shear is plotted upward.'
                : null;
  const data = panel === 'data';
  const model = modelInputs(spec, p);
  const reading = view3 && !hasSpecialRig(spec.key) ? readingFor(spec.diagram, model, phase, spec.key) : null;
  return (
    <div
      className="me-lab"
      role={focus ? 'dialog' : undefined}
      aria-modal={focus || undefined}
      aria-label={focus ? (fa ? 'نمای تمام صفحهٔ آزمایش' : 'Experiment full screen') : undefined}
      ref={frame}
      data-focus={focus}
      data-inputs={data}
    >
      <div className="me-screen">
        <div className="me-toolbar">
          <button aria-pressed={!view3} onClick={() => set3(false)}>
            <ChartSpline size={17} />
            {fa ? 'دوبعدی' : '2D'}
          </button>
          <button aria-pressed={view3} onClick={() => set3(true)}>
            <Box size={17} />
            {fa ? 'سه‌بعدی' : '3D'}
          </button>
          <button
            className="me-expand"
            aria-label={
              focus ? (fa ? 'خروج از تمام صفحه' : 'Exit full screen') : fa ? 'تمام صفحه' : 'Full screen'
            }
            onClick={() => {
              if (focus) history.back();
              else {
                history.pushState({ ...history.state, mechanicsFocus: true }, '');
                expand(true);
              }
            }}
          >
            {focus ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
        </div>
        <div className="me-viewport" data-three={view3}>
          {view3 ? (
            <ErrorBoundary
              langMode={lang}
              onReset={() => set3(false)}
              fallbackTitleFa="مدل در دسترس نیست"
              fallbackTitleEn="Model unavailable"
            >
              <Suspense
                fallback={<div className="me-wait">{fa ? 'در حال ساخت مدل…' : 'Building model…'}</div>}
              >
                <Viewer
                  mode={mapDiagramTo3DMode(spec.diagram, spec.key)}
                  diagram={spec.diagram}
                  modKey={spec.key}
                  params={model}
                  langMode={lang}
                  externalPhase={phase}
                  lessonScene={slide.animScene}
                  isDarkTheme={dark}
                />
              </Suspense>
            </ErrorBoundary>
          ) : (
            <Plate
              spec={spec}
              p={p}
              phase={phase}
              slide={slide}
              fa={fa}
              lang={lang}
              change={(a) => set({ ...p, a })}
            />
          )}
        </div>
        {view3 && reading && (
          <div className="me-reading" dir="ltr">
            {reading}
          </div>
        )}
        <div className="me-play" dir="ltr">
          <button aria-label={play ? (fa ? 'مکث' : 'Pause') : fa ? 'پخش' : 'Play'} onClick={toggle}>
            {play ? (
              <Pause size={18} fill="currentColor" />
            ) : phase === 1 ? (
              <RotateCcw size={18} />
            ) : (
              <Play size={18} fill="currentColor" />
            )}
          </button>
          <input
            type="range"
            aria-label={fa ? 'زمان انیمیشن' : 'Animation time'}
            min="0"
            max="1"
            step=".001"
            value={phase}
            onChange={(e) => {
              run(false);
              seek(e.target.valueAsNumber);
            }}
          />
          <button
            aria-label={fa ? 'سرعت پخش' : 'Playback speed'}
            onClick={() => rate(speed === 1 ? 1.5 : speed === 1.5 ? 0.5 : 1)}
          >
            {speed}×
          </button>
          <button
            title={fa ? 'پخش پیوسته' : 'Auto advance'}
            aria-label={fa ? 'پخش پیوسته' : 'Auto advance'}
            aria-pressed={auto}
            onClick={() => {
              chain(!auto);
              if (!auto && !play) toggle();
            }}
          >
            <Repeat size={17} />
          </button>
        </div>
        {view3 || tip ? (
          <p className="me-caption">
            {view3
              ? fa
                ? 'بچرخان و روی قطعه بزن. رنگ و تغییر شکل نمایشی است.'
                : 'Rotate and tap a part. Colors and deformation are illustrative.'
              : tip}
          </p>
        ) : null}
      </div>
      <aside className="me-lesson">
        <div className="me-pager">
          <button
            aria-label={fa ? 'گام قبل' : 'Previous step'}
            disabled={step === 0}
            onClick={() => jump(step - 1)}
          >
            <Prev size={19} />
          </button>
          <label>
            {fa ? 'گام' : 'Step'} {fmt(step + 1)} {fa ? 'از' : 'of'} {fmt(slides.length)}{' '}
            <ChevronDown size={16} />
            <select
              aria-label={fa ? 'انتخاب گام' : 'Choose step'}
              value={step}
              onChange={(e) => jump(Number(e.target.value))}
            >
              {slides.map((s, i) => (
                <option key={i} value={i}>
                  {fmt(i + 1)}. {clean(fa ? s.titleFa : s.titleEn)}
                </option>
              ))}
            </select>
          </label>
          <button className="me-next" onClick={() => (last ? example() : jump(step + 1))}>
            {last ? (fa ? 'مثال' : 'Example') : fa ? 'بعدی' : 'Next'} <Next size={17} />
          </button>
        </div>
        <div className="me-strip" aria-hidden>
          {slides.map((s, i) => (
            <i key={i} data-active={i <= step} />
          ))}
        </div>
        <div className="me-row me-lessontabs">
          <button aria-pressed={!data} onClick={() => show('text')}>
            {fa ? 'توضیح گام' : 'Explanation'}
          </button>
          <button aria-pressed={data} onClick={() => show('data')}>
            <SlidersHorizontal size={15} />
            {fa ? 'تغییر مقادیر' : 'Change inputs'}
          </button>
        </div>
        <section className="me-copy" hidden={data}>
          <h2>{clean(fa ? slide.titleFa : slide.titleEn)}</h2>
          {bi && <h3 dir="ltr">{clean(slide.titleEn)}</h3>}
          <RichMathText text={fa ? slide.narrationFa : slide.narrationEn} />
          {bi && (
            <div dir="ltr">
              <RichMathText text={slide.narrationEn} />
            </div>
          )}
          {slide.eq && (
            <div className="me-equation" dir="ltr">
              <TextbookMath expr={slide.eq} displayMode size="md" />
            </div>
          )}
          <div className="me-note">
            <RichMathText text={fa ? slide.calloutFa : slide.calloutEn} />
            {bi && (
              <div dir="ltr">
                <RichMathText text={slide.calloutEn} />
              </div>
            )}
          </div>
        </section>
        {data && <InputsPanel spec={spec} p={p} set={set} lang={lang} />}
      </aside>
    </div>
  );
}
