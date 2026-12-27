import { useLayoutEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  Box,
  ChevronDown,
  CircleHelp,
  Focus,
  Layers,
  ListOrdered,
  Minus,
  Pause,
  Play,
  Plus,
  Rotate3D,
  RotateCcw,
  ScanLine,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { MACHINES, type MachineId } from '../../data/faculties/fac04/machines';
import { lessons } from '../../lib/road_lab/lessons';
import { duration, phaseAt } from '../../lib/road_lab/motion';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';
import { BilingualSubtitle } from '../lesson/BilingualSubtitle';
import { createScene } from './scene';

type Mode = 'steps' | 'parts' | 'quiz';
type Props = { machine: MachineId; lang: LangMode; onSelect: (id: MachineId) => void };

export default function RoadLab({ machine, lang, onSelect }: Props) {
  const fa = lang !== 'en';
  const t = (persian: string, english: string) => (fa ? persian : english);
  const num = (x: number) => x.toLocaleString(fa ? 'fa' : 'en');
  const content = ([persian, english]: [string, string]) =>
    lang === 'bi' ? (
      <>
        {persian}
        <BilingualSubtitle as="span" className="rl-en" langMode={lang} fa={persian} en={english} />
      </>
    ) : (
      t(persian, english)
    );
  const lesson = lessons[machine];
  const spec = MACHINES.find((item) => item.id === machine)!;
  const [mode, setMode] = useState<Mode>('steps');
  const [selected, setSelected] = useState(-1);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [step, setStep] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [offline, setOffline] = useState(false);
  const feedback = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const pins = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof createScene> | null>(null);
  const phase = phaseAt(step);
  const correct = selected === lesson.answer;

  useLayoutEffect(() => {
    if (offline) return;
    function unavailable() {
      setOffline(true);
      setPlaying(false);
    }
    try {
      scene.current = createScene(
        surface.current!,
        pins.current!,
        (value) => {
          setStep(value);
          if (value >= 4) setPlaying(false);
        },
        unavailable,
      );
    } catch {
      unavailable();
    }
    return () => {
      scene.current?.dispose();
      scene.current = null;
    };
  }, [offline]);

  useLayoutEffect(() => {
    if (!scene.current) return;
    try {
      scene.current.load(machine, document.documentElement.classList.contains('dark'));
      scene.current.seek(0);
    } catch {
      setOffline(true);
      setPlaying(false);
    }
  }, [machine, offline]);
  useLayoutEffect(() => {
    scene.current?.speed(speed);
  }, [speed, offline]);
  useLayoutEffect(() => {
    scene.current?.play(playing);
  }, [machine, playing, offline]);

  useLayoutEffect(() => {
    sheet.current?.scrollTo(0, 0);
  }, [mode, machine]);
  useLayoutEffect(() => {
    if (selected >= 0) feedback.current?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  function switchMode(next: Mode) {
    if (next === mode) return;
    setPlaying(false);
    setMode(next);
    setSelected(-1);
    scene.current?.view();
  }
  function inspect(index: number) {
    setSelected(index);
    scene.current?.view(index);
  }
  function seek(value: number) {
    setPlaying(false);
    if (scene.current) scene.current.seek(value);
    else setStep(value);
  }
  const modes = [
    ['steps', ListOrdered, t('مراحل کار', 'Cycle')],
    ['parts', Layers, t('قطعات', 'Parts')],
    ['quiz', CircleHelp, t('تمرین', 'Practice')],
  ] as const;
  const cameras = [
    [Focus, t('نمای اصلی', 'Reset view'), () => scene.current?.view()],
    [ScanLine, t('نمای جانبی', 'Side view'), () => scene.current?.view(-1, true)],
    [Plus, t('بزرگ‌نمایی', 'Zoom in'), () => scene.current?.zoom(0.8)],
    [Minus, t('کوچک‌نمایی', 'Zoom out'), () => scene.current?.zoom(1.25)],
  ] as const;
  const playLabel = playing ? t('مکث', 'Pause') : step >= 4 ? t('پخش دوباره', 'Replay') : t('پخش', 'Play');
  return (
    <div className="rl-shell">
      <header>
        <div className="rl-brand">
          <Box size={25} />
          {t('کارگاه راه‌سازی', 'Highway workshop')}
        </div>
        <label className="rl-picker">
          <select
            data-testid="road-machine"
            aria-label={t('انتخاب دستگاه', 'Select machine')}
            value={machine}
            onChange={(event) => {
              const id = event.target.value as MachineId;
              onSelect(id);
              setMode('steps');
              setSelected(-1);
              setStep(0);
              setPlaying(!offline && !prefersReducedMotion());
            }}
          >
            {MACHINES.map((item, index) => (
              <option key={item.id} value={item.id}>
                {num(index + 1)}. {t(...lessons[item.id].model)}
              </option>
            ))}
          </select>
          <ChevronDown size={18} />
        </label>
      </header>
      <div className="rl-viewer">
        <div className="rl-stage">
          <div className="rl-surface" ref={surface} />
          <div className="rl-pins" ref={pins} hidden={mode === 'steps' || offline}>
            {lesson.parts.map(([title], i) => (
              <button
                key={machine + mode + i}
                aria-pressed={selected === i}
                aria-label={mode === 'quiz' ? t('نقطه ', 'Point ') + num(i + 1) : t(...title)}
                onClick={() => inspect(i)}
              >
                <b>{num(i + 1)}</b>
              </button>
            ))}
          </div>
          {offline ? (
            <div className="rl-retry" role="status">
              <Box size={32} />
              {t(
                'نمای سه‌بعدی در دسترس نیست. مراحل و تمرین را می‌توانی ادامه بدهی.',
                '3D is unavailable. The lesson and practice are still accessible.',
              )}
              <button
                onClick={() => {
                  setOffline(false);
                  setSelected(-1);
                }}
              >
                {t('تلاش دوباره', 'Retry')}
              </button>
            </div>
          ) : (
            <>
              <div className="rl-camera">
                {cameras.map(([Icon, name, click]) => (
                  <button key={name} title={name} aria-label={name} onClick={click}>
                    <Icon size={20} />
                  </button>
                ))}
              </div>
              <div className="rl-orbit" hidden={mode !== 'steps'}>
                <Rotate3D size={18} />
                {t('برای چرخش بکش', 'Drag to orbit')}
              </div>
            </>
          )}
        </div>
        {mode === 'steps' && !offline && (
          <div className="rl-transport" dir="ltr">
            <button
              className="rl-play"
              data-testid="road-play"
              title={playLabel}
              aria-label={playLabel}
              onClick={() => {
                if (step >= 4) scene.current?.seek(0);
                setPlaying(!playing);
              }}
            >
              {playing ? (
                <Pause size={20} fill="currentColor" />
              ) : step >= 4 ? (
                <RotateCcw size={21} />
              ) : (
                <Play size={19} fill="currentColor" />
              )}
            </button>
            <input
              aria-label={t('زمان پخش آموزشی', 'Animation time')}
              type="range"
              min="0"
              max="4"
              step=".01"
              value={step}
              onChange={(event) => seek(Number(event.target.value))}
              style={{ backgroundSize: step * 25 + '% 5px, 100% 5px' }}
            />
            <span>
              {num(Math.floor((step * duration) / 4))} / {num(duration)} {t('ث', 's')}
            </span>
            <button
              className="rl-rate"
              aria-label={t('تغییر سرعت پخش', 'Change playback speed')}
              onClick={() => setSpeed(speed === 1 ? 0.5 : 1)}
            >
              {speed}×
            </button>
          </div>
        )}
      </div>
      <section className="rl-sheet" ref={sheet}>
        <nav aria-label={t('حالت یادگیری', 'Learning mode')}>
          {modes.map(([id, Icon, text]) => (
            <button key={id} data-testid={'road-' + id} aria-pressed={mode === id} onClick={() => switchMode(id)}>
              <Icon size={18} />
              {text}
            </button>
          ))}
        </nav>
        {mode === 'steps' ? (
          <>
            <div className="rl-sub">
              {step >= 4
                ? t('پایان چرخه', 'Cycle complete')
                : t('مرحلهٔ ' + num(phase + 1) + ' از ۴', 'Step ' + (phase + 1) + ' of 4')}
            </div>
            <div className="rl-steps">
              {lesson.steps.map(([name], i) => (
                <button key={i} aria-pressed={phase === i} onClick={() => seek(i + 0.55)}>
                  {t(...name)}
                </button>
              ))}
            </div>
            <p aria-live="polite" key={phase} className="rl-explanation">
              {content(lesson.steps[phase][1])}
            </p>
            <div className="rl-role">
              <strong>{t('کاربرد در راه‌سازی', 'On the job')}</strong>
              <p>{content([spec.roleFa, spec.roleEn])}</p>
              <small>
                {t(
                  'زمان پخش آموزشی با زمان واقعی عملیات متفاوت است.',
                  'Animation timing differs from real operating time.',
                )}
              </small>
            </div>
          </>
        ) : (
          <>
            <h2>{mode === 'parts' ? t('یک قطعه را انتخاب کن', 'Inspect a part') : content(lesson.question)}</h2>
            <div className="rl-options">
              {lesson.parts.map(([title], i) => (
                <button key={i} aria-pressed={selected === i} onClick={() => inspect(i)}>
                  <b>{num(i + 1)}</b>
                  <span>{content(title)}</span>
                  {selected === i &&
                    (mode === 'parts' ? (
                      <Focus size={19} />
                    ) : correct ? (
                      <BadgeCheck size={20} />
                    ) : (
                      <RotateCcw size={18} />
                    ))}
                </button>
              ))}
            </div>
            <div className="rl-feedback" role="status" ref={feedback}>
              {selected >= 0 && (
                <>
                  {mode === 'quiz' && (
                    <strong className={correct ? 'rl-success' : ''}>
                      {correct ? t('درست است', 'Correct') : t('دوباره امتحان کن', 'Try again')}
                    </strong>
                  )}
                  <p>{content(lesson.parts[selected][1])}</p>
                </>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
