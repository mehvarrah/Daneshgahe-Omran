import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, ChevronDown, Coffee, Hourglass, Pause, Pencil, Play, Sparkles, Square, Timer, Zap } from 'lucide-react';
import type { LangMode } from '../../../contracts/app';
import {
  type FocusRecord, type FocusSetup, focusPresets, initialFocus, lengthMinutes, maxFocusMinutes,
  nextFocus, parseFocusMinutes, spanTime,
} from '../../../lib/journey/focus';
import { clockText, FocusClock } from './FocusClock';
import { FocusLandscape } from './FocusLandscape';
import type { FocusController } from './useFocusTimer';

const sceneTime = () => {
  const hour = new Date().getHours();
  return hour < 6 || hour >= 20 ? 'night' : hour < 8 || hour >= 17 ? 'golden' : 'day';
};

type Props = {
  lang: LangMode; timer: FocusController; study: () => void; practice: () => void;
  records?: FocusRecord[]; children: React.ReactNode;
};

export function FocusRoom({ lang, timer, study, practice, records, children }: Props) {
  const fa = lang !== 'en';
  const t = (a: string, b: string) => fa ? a : b;
  const num = (n: number) => n.toLocaleString(fa ? 'fa-IR' : 'en');
  const { draft, dispatch } = timer;
  const [settings, setSettings] = useState<FocusSetup>(initialFocus);
  const [custom, setCustom] = useState('');
  const [sky, setSky] = useState(sceneTime);
  const input = useRef<HTMLDialogElement>(null);
  const stop = useRef<HTMLDialogElement>(null);
  const setup = draft ?? settings;
  const minutes = lengthMinutes(setup);
  const state = draft?.state ?? 'idle';
  const paused = state === 'paused';
  const done = state === 'done';
  const rest = setup.kind === 'break';
  const full = done && draft && spanTime(draft.spans) === minutes * 60000;
  const next = draft ? nextFocus(draft) : initialFocus;
  const recent = records?.slice(0, 5) ?? [];
  const status = done ? rest ? t('زمان استراحت', 'Break time') : t('زمان تمرکز', 'Time focused')
    : paused ? t('مکث', 'Paused') : rest ? t('استراحت', 'Break') : t('اتاق تمرکز', 'Focus room');
  useEffect(() => {
    const refresh = () => setSky(sceneTime());
    const id = window.setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', refresh);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', refresh); };
  }, []);
  useEffect(() => { if (done) stop.current?.close(); }, [done]);

  const choose = (workMinutes: number) => setSettings({ ...settings, workMinutes });
  const switchMode = (kind: FocusSetup['kind']) => setSettings({ ...settings, kind });
  const customMinutes = parseFocusMinutes(custom);
  return <div className="jy-focus fc-room" data-testid="focus-room" data-state={state} data-kind={setup.kind}
    data-sky={sky} data-celebrate={full && !rest ? 'yes' : 'no'}>
    <section className="fc-studio">
      <div className="fc-window">
        <h1 aria-live="polite">
          {full ? <Sparkles/> : rest ? <Coffee/> : <Timer/>}{status}
          {setup.pomodoro && <span>· {t('دور', 'Round')} {num(setup.round)} {t('از', 'of')} {num(4)}</span>}
        </h1>
        <FocusClock draft={draft} fa={fa} minutes={minutes}/>
        <FocusLandscape night={sky === 'night'}/>
      </div>
      <div className="fc-controls">
        {!draft ? <>
          <div className="fc-mode">
            <button data-testid="focus-work" aria-pressed={!rest} onClick={() => switchMode('work')}><Timer/>{t('تمرکز', 'Focus')}</button>
            <button data-testid="focus-break" aria-pressed={rest} onClick={() => switchMode('break')}><Coffee/>{t('استراحت', 'Break')}</button>
          </div>
          {!rest && <div className="fc-lengths" role="group" aria-label={t('مدت تمرکز به دقیقه', 'Focus minutes')}>
            {focusPresets.map(m => <button key={m} data-testid={'focus-duration-' + m} aria-pressed={minutes === m}
              aria-label={num(m) + t(' دقیقه', ' minutes')} onClick={() => choose(m)}>{num(m)}</button>)}
            <button data-testid="focus-custom" aria-label={t('زمان دلخواه', 'Custom duration')}
              aria-pressed={!focusPresets.some(m => m === minutes)} onClick={() => { setCustom(''); input.current?.showModal(); }}>
              {focusPresets.some(m => m === minutes) ? <Pencil/> : num(minutes)}
            </button>
          </div>}
          <button role="switch" aria-checked={settings.pomodoro} className="fc-policy" data-testid="pomodoro"
            onClick={() => setSettings({ ...settings, round: 1, pomodoro: !settings.pomodoro })}>
            <span>{t('پومودورو', 'Pomodoro')}</span>
            <small>{t('هر ۴ دور، ۱۵ دقیقه استراحت', '15 min rest every 4 rounds')}</small><i/>
          </button>
          <button className="fc-primary" data-testid="focus-start" onClick={() => dispatch(settings)}>
            <Play fill="currentColor"/>{rest ? t('شروع استراحت', 'Start break') : t('شروع تمرکز', 'Start focus')}
          </button>
        </> : done ? <>
          <div className="fc-summary" role="status">
            <strong>{full && !rest ? t('آفرین، مهندس!', 'Great work, engineer!') : t('جلسه پایان یافت', 'Session finished')}</strong>
            <p>{rest ? t('استراحت', 'Rested') : t('تمرکز خالص', 'Focused')} <bdi dir="ltr">{clockText(spanTime(draft.spans), fa)}</bdi> · {t('هدف', 'Goal')} {num(minutes)} {t('دقیقه', 'min')}</p>
          </div>
          <button className="fc-primary" data-testid="focus-next" onClick={() => dispatch(next)}>
            {next.kind === 'break' ? <Coffee/> : <Play/>}
            {next.kind === 'break' ? t('شروع استراحت', 'Start break') : t('شروع تمرکز', 'Start focus')}
            {' · '}{num(lengthMinutes(next))} {t('دقیقه', 'min')}
          </button>
          <button className="fc-secondary" data-testid="focus-reset" onClick={() => {
            setSettings({ ...initialFocus, pomodoro: draft.pomodoro, workMinutes: draft.workMinutes });
            dispatch('clear');
          }}>{t('تنظیم جلسهٔ جدید', 'Set up new session')}</button>
        </> : <>
          <div className="fc-in-progress">
            <Hourglass/><strong>{num(minutes)} {rest ? t('دقیقه استراحت', 'min break') : t('دقیقه تمرکز', 'min focus')}</strong>
          </div>
          <div className="fc-buttons">
            <button className="fc-primary" data-testid="focus-toggle" onClick={() => dispatch(paused ? 'resume' : 'pause')}>
              {paused ? <Play/> : <Pause/>}{paused ? t('ادامه', 'Resume') : t('مکث', 'Pause')}
            </button>
            <button className="fc-secondary" data-testid="focus-stop" onClick={() => stop.current?.showModal()}>
              <Square size={16}/>{t('پایان', 'End')}
            </button>
          </div>
          {!rest && <button className="fc-secondary" data-testid="focus-study" onClick={study}>
            <BookOpen/>{t('ادامهٔ مطالعه با تایمر', 'Study with timer')}
          </button>}
        </>}
        <div className="fc-shortcuts">
          <button onClick={practice} data-testid="journey-link-quick_practice"><Zap/>{t('تمرین سریع', 'Quick practice')}</button>
          {(!draft || rest || done) && <button onClick={study}><BookOpen/>{t('درس امروز', 'Today’s lesson')}</button>}
        </div>
      </div>
    </section>
    <details className="fc-details">
      <summary>{t('حالت‌های مطالعه', 'Study modes')}<ChevronDown/></summary>{children}
    </details>
    {recent.length > 0 && <section className="fc-log" data-testid="focus-history">
      <h2>{t('جلسه‌های اخیر', 'Recent sessions')}</h2>
      {recent.map(f => <div key={f.id}>
        {f.kind === 'work' ? <Timer/> : <Coffee/>}
        <span>{f.kind === 'work' ? t('تمرکز', 'Focus') : t('استراحت', 'Break')}</span>
        <small>{new Date(f.spans[0][0]).toLocaleString(fa ? 'fa-IR' : 'en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</small>
        <bdi dir="ltr">{clockText(spanTime(f.spans), fa)}</bdi>
      </div>)}
    </section>}
    <dialog ref={input} className="jy-dialog" aria-label={t('زمان دلخواه', 'Custom duration')}>
      <form onSubmit={e => {
        e.preventDefault();
        if (!customMinutes) return;
        choose(customMinutes);
        input.current?.close();
      }}>
        <label>{t('مدت تمرکز به دقیقه', 'Focus minutes')} ({num(1)}–{num(maxFocusMinutes)})
          <input autoFocus dir="ltr" inputMode="numeric" maxLength={3} value={custom} onChange={e => setCustom(e.target.value)}/>
        </label>
        {custom && !customMinutes && <p role="alert">{t('مدت معتبر وارد کن.', 'Enter a valid duration.')}</p>}
        <div><button disabled={!customMinutes} className="jy-save"><Check/>{t('تأیید', 'Set')}</button>
          <button type="button" onClick={() => input.current?.close()}>{t('انصراف', 'Cancel')}</button></div>
      </form>
    </dialog>
    <dialog ref={stop} className="jy-dialog" aria-label={t('پایان جلسه', 'End session')}>
      <form method="dialog">
        <h2>{t('جلسه را به پایان می‌رسانی؟', 'End this session?')}</h2>
        <p>{t('فقط زمان سپری‌شده ثبت می‌شود.', 'Only elapsed time is recorded.')}</p>
        <div><button type="button" data-testid="focus-confirm-end" className="jy-save" onClick={() => {
          stop.current?.close();
          dispatch('finish');
        }}>{t('ثبت و پایان', 'Save and end')}</button>
          <button>{t('بازگشت', 'Go back')}</button></div>
      </form>
    </dialog>
  </div>;
}
