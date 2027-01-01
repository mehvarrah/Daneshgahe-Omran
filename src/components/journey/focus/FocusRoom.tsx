import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Calendar, Check, ChevronDown, Coffee, DraftingCompass, Footprints, Gamepad2, Pause, Wind, Pencil, Play, Sparkles, Square, Timer, Zap } from 'lucide-react';
import type { LangMode } from '../../../contracts/app';
import {
  type FocusRecord, type FocusSetup, focusPresets, initialFocus, lengthMinutes, maxFocusMinutes,
  nextFocus, parseFocusMinutes, spanTime,
} from '../../../lib/journey/focus';
import type { PlannedFocusHint } from '../../../lib/journey/journey_links';
import { readStudyPreferences } from '../../../platform/preferences/study_preferences';
import { clockText, FocusClock } from './FocusClock';
import { FocusTrail } from './FocusTrail';
import { FocusLandscape } from './FocusLandscape';
import type { FocusController } from './useFocusTimer';

const sceneTime = () => {
  const hour = new Date().getHours();
  return hour < 6 || hour >= 20 ? 'night' : hour < 8 || hour >= 17 ? 'golden' : 'day';
};

type Props = {
  lang: LangMode; timer: FocusController; study: () => void; practice: () => void;
  records?: FocusRecord[]; children: React.ReactNode;
  plannedHint?: PlannedFocusHint | null;
  onOpenReverseGames?: () => void;
  onOpenPlanner?: () => void;
};

export function FocusRoom({
  lang,
  timer,
  study,
  practice,
  records,
  children,
  plannedHint,
  onOpenReverseGames,
  onOpenPlanner,
}: Props) {
  const fa = lang !== 'en';
  const t = (a: string, b: string) => fa ? a : b;
  const num = (n: number) => n.toLocaleString(fa ? 'fa-IR' : 'en');
  const { draft, dispatch } = timer;
  const [settings, setSettings] = useState<FocusSetup>(() => {
    const prefs = readStudyPreferences();
    return { ...initialFocus, workMinutes: prefs.focusSessionMinutes, breakMinutes: prefs.breakSessionMinutes };
  });
  const [custom, setCustom] = useState('');
  const { trail, setTrail, still, setStill } = timer;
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
    data-sky={sky} data-view={trail ? 'trail' : 'desk'} data-still={still} data-celebrate={full && !rest ? 'yes' : 'no'}>
    <section className="fc-studio">
      <div className="fc-window">
        <div className="fc-toolbar">
          <button data-testid="focus-scene" onClick={() => setTrail(!trail)}
            aria-label={trail ? t('نمای میز نقشه‌کشی', 'Show drafting desk') : t('نمای مسیر دویدن', 'Show running trail')}>
            {trail ? <DraftingCompass/> : <Footprints/>}
          </button>
          {!draft ? <div className="fc-mode">
            <button data-testid="focus-work" aria-pressed={!rest} onClick={() => switchMode('work')}>{t('تمرکز', 'Focus')}</button>
            <button data-testid="focus-break" aria-pressed={rest} onClick={() => switchMode('break')}>{t('استراحت', 'Break')}</button>
          </div> : <h1 aria-live="polite">
            <span key={state}>{full ? <Sparkles/> : rest ? <Coffee/> : <i/>}{status}</span>
            <small>{num(minutes)} {t('دقیقه', 'min')}
              {setup.pomodoro && <> · {t('دور', 'Round')} {num(setup.round)} {t('از', 'of')} {num(4)}</>}
            </small>
          </h1>}
          <button className="fc-motion" role="switch" aria-checked={!still} data-testid="focus-motion" onClick={() => setStill(!still)}
            aria-label={t('حرکت صحنه', 'Scene motion')}
            title={still ? t('پخش انیمیشن', 'Play animation') : t('توقف انیمیشن', 'Freeze animation')}>
            <Wind/>
          </button>
        </div>
        <FocusClock draft={draft} fa={fa} minutes={minutes}/>
        {trail ? <FocusTrail night={sky === 'night'}/> : <FocusLandscape night={sky === 'night'}/>}
      </div>
      <div className="fc-controls">
        {!draft ? <>
          <button className="fc-primary" data-testid="focus-start" onClick={() => dispatch(settings)}>
            <Play fill="currentColor"/>{rest ? t('شروع استراحت', 'Start break') : t('شروع تمرکز', 'Start focus')}
          </button>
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
            setSettings({ ...initialFocus, breakMinutes: settings.breakMinutes, pomodoro: draft.pomodoro, workMinutes: draft.workMinutes });
            dispatch('clear');
          }}>{t('تنظیم جلسهٔ جدید', 'Set up new session')}</button>
        </> : <>
          <div className="fc-buttons">
            <button className="fc-primary" data-testid="focus-toggle" onClick={() => dispatch(paused ? 'resume' : 'pause')}>
              {paused ? <Play/> : <Pause/>}{paused ? t('ادامه', 'Resume') : t('مکث', 'Pause')}
            </button>
            <button className="fc-secondary" data-testid="focus-stop" onClick={() => stop.current?.showModal()}>
              <Square size={16}/>{t('پایان', 'End')}
            </button>
          </div>
        </>}
        <div className="fc-shortcuts">
          <button type="button" onClick={practice} data-testid="journey-link-quick_practice"><Zap/>{t('تمرین سریع', 'Quick practice')}</button>
          <button type="button" data-testid="focus-study" onClick={study}><BookOpen/>
            {draft && !rest && !done ? t('مطالعه با تایمر', 'Study with timer') : t('درس امروز', 'Today’s lesson')}
          </button>
          {onOpenReverseGames && (
            <button type="button" data-testid="focus-open-reverse" onClick={onOpenReverseGames}>
              <Gamepad2/>{t('بازی بی‌قلم', 'Games')}
            </button>
          )}
        </div>
        {plannedHint && onOpenPlanner && (
          <button
            type="button"
            data-testid="focus-planned-hint"
            onClick={onOpenPlanner}
            className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl border border-[#D5E3EE] bg-white/85 px-3.5 py-2 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438]/90 dark:text-[#E6EDF3] dark:hover:border-[#64B5FF]"
          >
            <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
              <Calendar size={14} className="shrink-0 text-[#0066D6] dark:text-[#64B5FF]" aria-hidden="true" />
              <span className="truncate">
                {t(
                  `اولویت امروز: ${plannedHint.titleFa} (${num(plannedHint.minutes)} دقیقه)`,
                  `Today’s priority: ${plannedHint.titleEn} (${plannedHint.minutes} min)`
                )}
              </span>
            </span>
            <span className="shrink-0 text-[#0066D6] dark:text-[#64B5FF]">
              {t('برنامه ←', 'Plan →')}
            </span>
          </button>
        )}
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
