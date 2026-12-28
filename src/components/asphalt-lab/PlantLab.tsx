import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Focus,
  Layers,
  MapPin,
  Minus,
  Pause,
  Play,
  Plus,
  Rotate3D,
  RotateCcw,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';
import { stations, type View, type Station } from '../../lib/asphalt_lab/plant';
import { course, type Copy } from './course';
import { details } from './interiors';
import { Balance, Checkpoint } from './Exercises';
import { initPlant } from './scene';
import './plant.css';

type Mode = 'line' | 'balance' | 'test';
const tabs = [
  ['line', BookOpen, 'خط تولید', 'Process'],
  ['balance', Calculator, 'تراز جرم', 'Mass balance'],
  ['test', CheckCircle2, 'تمرین', 'Practice'],
] as const;

export default function PlantLab({ lang }: { lang: LangMode }) {
  const mount = useRef<HTMLDivElement>(null),
    pins = useRef<HTMLDivElement>(null),
    panel = useRef<HTMLDivElement>(null);
  const api = useRef<ReturnType<typeof initPlant> | null>(null);
  const [mode, setMode] = useState<Mode>('line');
  const [step, setStep] = useState<View>('all');
  const [detail, setDetail] = useState<number | null>(null);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [tour, setTour] = useState(false);
  const [cut, setCut] = useState(true);
  const [showPins, setShowPins] = useState(true);
  const [failure, setFailure] = useState(false);
  const [finished, setFinished] = useState(false);
  const fa = lang !== 'en',
    bi = lang === 'bi';
  const t = (pair: Copy) => pair[fa ? 0 : 1];
  const n = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en');
  const index = step === 'all' ? -1 : stations.indexOf(step);
  const current = course[step];
  const parts = step === 'all' ? [] : details[step];
  const last = index === stations.length - 1;
  const Prev = fa ? ArrowRight : ArrowLeft;
  const Next = fa ? ArrowLeft : ArrowRight;
  function go(id: View) {
    setStep(id);
    setDetail(null);
    setTour(false);
    setFinished(false);
  }
  function inspect(i: number) {
    setDetail(detail === i ? null : i);
    setCut(true);
    setShowPins(true);
    setTour(false);
    setMode('line');
  }
  function changeMode(tab: Mode) {
    setMode(tab);
    setTour(false);
    setDetail(null);
    if (tab === 'line') return;
    if (tab === 'balance') go('all');
  }
  function startTour() {
    go('feed');
    setCut(true);
    setPlaying(true);
    setTour(true);
  }
  useLayoutEffect(() => {
    if (failure || !mount.current || !pins.current) return;
    const fail = () => {
      setTour(false);
      setFailure(true);
    };
    try {
      api.current = initPlant(
        mount.current,
        pins.current,
        (s: Station) => {
          go(s);
          setMode('line');
        },
        () => {
          setDetail(null);
          setStep((active) => stations[stations.indexOf(active as Station) + 1] ?? 'all');
        },
        fail,
      );
    } catch {
      fail();
    }
    return () => {
      api.current?.dispose();
      api.current = null;
    };
  }, [failure]);
  useLayoutEffect(() => {
    if (tour && step === 'all') {
      setTour(false);
      setFinished(true);
    }
    api.current?.configure(step, playing, tour, cut, detail);
  }, [step, playing, tour, cut, failure, detail]);
  useEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
  }, [mode, step, detail]);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => {
      if (mq.matches) {
        setPlaying(false);
        setTour(false);
      }
    };
    mq.addEventListener('change', stop);
    return () => mq.removeEventListener('change', stop);
  }, []);
  const pick = (
    <div className="ap-pick">
      <select
        value={step}
        onChange={(e) => go(e.target.value as View)}
        aria-label={fa ? 'انتخاب دستگاه' : 'Choose station'}
      >
        <option value="all">{fa ? 'نمای کلی کارخانه' : 'Whole plant'}</option>
        {stations.map((s, i) => (
          <option key={s} value={s}>
            {n(i + 1)}. {t(course[s].name)}
          </option>
        ))}
      </select>
      <ChevronDown size={17} aria-hidden />
    </div>
  );
  return (
    <div className="ap-layout">
      <div className="ap-stage" data-tour={tour}>
        {!failure ? (
          <>
            <div className="ap-canvas" ref={mount} />
            <div className="ap-pins" ref={pins} hidden={!showPins}>
              {(step === 'all' ? stations.map((s) => course[s].name) : parts.map((p) => p.name)).map(
                (title, i) => (
                  <button
                    type="button"
                    key={step + i}
                    title={t(title)}
                    aria-label={t(title)}
                    data-on={step !== 'all' && i === detail}
                    onClick={() => {
                      if (step === 'all') {
                        go(stations[i]);
                        setMode('line');
                      } else inspect(i);
                    }}
                  >
                    <span>{n(i + 1)}</span>
                  </button>
                ),
              )}
            </div>
            <div className="ap-tools">
              <button
                type="button"
                aria-pressed={cut}
                onClick={() => {
                  setCut(!cut);
                  setDetail(null);
                }}
              >
                <Layers size={17} />
                {fa ? 'برش' : 'Cutaway'}
              </button>
              <button
                type="button"
                aria-pressed={showPins}
                aria-label={fa ? 'شمارهٔ قطعات' : 'Part markers'}
                onClick={() => setShowPins(!showPins)}
              >
                <MapPin size={18} />
              </button>
              <button
                type="button"
                aria-label={fa ? 'بازنشانی دوربین' : 'Reset camera'}
                onClick={() => (detail === null ? api.current?.reset() : setDetail(null))}
              >
                <Focus size={19} />
              </button>
            </div>
            <div className="ap-zoom">
              <button
                type="button"
                aria-label={fa ? 'بزرگ‌نمایی' : 'Zoom in'}
                onClick={() => api.current?.zoom(1.25)}
              >
                <Plus size={19} />
              </button>
              <button
                type="button"
                aria-label={fa ? 'کوچک‌نمایی' : 'Zoom out'}
                onClick={() => api.current?.zoom(0.8)}
              >
                <Minus size={19} />
              </button>
            </div>
            <div className="ap-motion">
              <button
                type="button"
                onClick={() => setPlaying(!playing)}
                aria-label={playing ? (fa ? 'مکث' : 'Pause') : fa ? 'پخش' : 'Play'}
              >
                {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
              </button>
              {step !== 'all' ? (
                <button
                  onClick={() => {
                    if (detail !== null) setDetail(null);
                    else go('all');
                    setMode('line');
                  }}
                >
                  <Rotate3D size={18} />
                  {detail !== null ? (fa ? 'دستگاه' : 'Station') : fa ? 'نمای کلی' : 'Overview'}
                </button>
              ) : (
                <span>{fa ? 'بچ نمایشی' : 'Batch demo'}</span>
              )}
            </div>
            {tour && <div className="ap-clock" />}
          </>
        ) : (
          <div className="ap-unavailable">
            <b>{fa ? 'نمای سه‌بعدی در دسترس نیست' : '3D view unavailable'}</b>
            <p>
              {fa
                ? 'مسیر مواد و اجزای هر دستگاه را از خط تولید بررسی کن.'
                : 'Explore the material path and each component in Process.'}
            </p>
            <button onClick={() => setFailure(false)}>
              <RotateCcw size={17} />
              {fa ? 'تلاش دوباره' : 'Retry 3D'}
            </button>
          </div>
        )}
      </div>
      <section className="ap-panel">
        <nav className="ap-tabs">
          {tabs.map(([key, Icon, persian, en]) => (
            <button type="button" key={key} aria-pressed={mode === key} onClick={() => changeMode(key)}>
              <Icon size={17} />
              {fa ? persian : en}
            </button>
          ))}
        </nav>
        <div className="ap-content" ref={panel}>
          <div hidden={mode !== 'line'}>
            <div className="ap-linebar">
              {pick}
              {step !== 'all' && (
                <b>
                  {n(index + 1)} / {n(stations.length)}
                </b>
              )}
            </div>
            {step === 'all' ? (
              <>
                <h2>{finished ? (fa ? 'یک دور تولید را دیدی' : 'Tour complete') : t(current.name)}</h2>
                {bi && (
                  <small lang="en" dir="ltr">
                    {current.name[1]}
                  </small>
                )}
                <p>{t(current.body)}</p>
                <div className="ap-route">
                  {stations.map((s, i) => (
                    <button type="button" key={s} onClick={() => go(s)}>
                      <span>{n(i + 1)}</span>
                      {t(course[s].name)}
                      <Next size={15} />
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                {bi && (
                  <small lang="en" dir="ltr">
                    {current.name[1]}
                  </small>
                )}
                {detail === null ? (
                  <p>{t(current.body)}</p>
                ) : (
                  <p className="ap-tip" aria-live="polite">
                    <b>
                      {t(parts[detail].name)} {bi && <bdi>{parts[detail].name[1]}</bdi>}
                    </b>
                    {t(parts[detail].role)}
                  </p>
                )}
                <div className="ap-parts">
                  {parts.map((d, i) => (
                    <button type="button" key={i} aria-pressed={detail === i} onClick={() => inspect(i)}>
                      <span>{n(i + 1)}</span>
                      {t(d.name)}
                    </button>
                  ))}
                </div>
                {detail === null && <p className="ap-tip">{t(current.tip)}</p>}
              </>
            )}
            <small>
              {fa
                ? 'زمان و مقیاس آموزشی است. غبارگیری هم‌زمان با خشک‌کردن انجام می‌شود.'
                : 'Time and scale are illustrative. Dust removal runs in parallel with drying.'}
            </small>
          </div>
          <div hidden={mode !== 'balance'}>
            <Balance fa={fa} go={go} />
          </div>
          <div hidden={mode !== 'test'}>
            <Checkpoint fa={fa} go={go} />
          </div>
        </div>
        {mode === 'line' && (
          <div className="ap-footer">
            {step === 'all' ? (
              <>
                {!failure && (
                  <button type="button" className="ap-primary" onClick={startTour}>
                    {finished ? <RotateCcw size={18} /> : <Play size={17} fill="currentColor" />}
                    {finished ? (fa ? 'تکرار تور' : 'Replay tour') : fa ? 'شروع تور' : 'Start tour'}
                  </button>
                )}
                <button type="button" onClick={() => (finished ? changeMode('test') : go('feed'))}>
                  {finished ? (fa ? 'شروع تمرین' : 'Practice') : fa ? 'گام‌به‌گام' : 'Step by step'}
                  <Next size={18} />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  aria-label={fa ? 'قبلی' : 'Previous'}
                  onClick={() => go(stations[index - 1] ?? 'all')}
                >
                  <Prev size={19} />
                </button>
                {!failure && (
                  <button
                    type="button"
                    onClick={() => {
                      if (tour) setTour(false);
                      else {
                        setDetail(null);
                        setTour(true);
                        setPlaying(true);
                      }
                    }}
                  >
                    {tour ? (fa ? 'دستی' : 'Manual') : fa ? 'خودکار' : 'Auto'}
                  </button>
                )}
                <button
                  type="button"
                  className="ap-primary"
                  onClick={() => (last ? changeMode('balance') : go(stations[index + 1]))}
                >
                  {last ? (fa ? 'تراز جرم' : 'Mass balance') : fa ? 'مرحلهٔ بعد' : 'Next step'}
                  <Next size={18} />
                </button>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
