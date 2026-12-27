import React, { useEffect, useState } from 'react';
import { Pause, Play, X } from 'lucide-react';
import { FocusCompanion } from './FocusCompanion';
import './focus-mini.css';
import { elapsedFocus, type FocusDraft } from '../../../lib/journey/focus';
import type { FocusController } from './useFocusTimer';

export function clockText(ms: number, fa: boolean, remaining = false) {
  const secs = (remaining ? Math.ceil : Math.floor)(ms / 1000);
  const two = (n: number) => String(n).padStart(2, '0');
  const text = two(Math.floor(secs / 60)) + ':' + two(secs % 60);
  return fa ? text.replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[+digit]) : text;
}

function RollingDigit({ digit }: { digit: string }) {
  const [roll, setRoll] = useState({ current: digit, previous: '' });
  if (roll.current !== digit) setRoll({ current: digit, previous: roll.current });
  return <b key={digit} data-from={roll.previous || undefined}>{digit}</b>;
}

// Only the clock renders each second. Large lessons and exam panels stay put.
export function FocusClock({ draft, fa, minutes, mini = false }: {
  draft: FocusDraft | null; fa: boolean; minutes: number; mini?: boolean;
}) {
  const [, update] = useState(0);
  useEffect(() => {
    if (draft?.state !== 'running') return;
    let timer: number;
    const refresh = () => {
      clearTimeout(timer);
      const left = draft.minutes * 60000 - elapsedFocus(draft, Date.now());
      update(n => n + 1);
      if (left > 0) timer = window.setTimeout(refresh, left % 1000 || 1000);
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', refresh); };
  }, [draft]);
  const total = minutes * 60000;
  const elapsed = draft ? elapsedFocus(draft, Date.now()) : 0;
  const done = draft?.state === 'done';
  const display = clockText(done ? elapsed : total - elapsed, fa, !done);

  const digits = <bdi dir="ltr" role="timer" className="fc-digits" aria-label={display}
    data-testid={mini ? 'focus-mini-time' : 'focus-timer'}>
    {Array.from(display, (digit, i) => (
      <span key={display.length + '-' + i} aria-hidden="true" className={digit === ':' ? 'fc-colon' : undefined}>
        <RollingDigit digit={digit}/>
      </span>
    ))}
  </bdi>;

  if (mini) return <>
    <svg className="fc-watch" viewBox="0 0 42 42" width="40" height="40" aria-hidden="true">
      <g fill="none" strokeWidth="3.2" stroke="currentColor">
        <circle cx="21" cy="21" r="18" opacity=".17"/>
        <circle cx="21" cy="21" r="18" pathLength="1" strokeDasharray="1" strokeLinecap="round"
          strokeDashoffset={1 - elapsed / total} transform="rotate(-90 21 21)"/>
      </g>
      <g transform="translate(21 22) scale(.38)"><FocusCompanion/></g>
    </svg>
    {digits}
  </>;
  return <>
    {digits}
    <div className="fc-meter" data-arriving={!!draft && total - elapsed <= 8000} role="progressbar" aria-label={fa ? 'زمان سپری‌شده' : 'Elapsed time'}
      aria-valuenow={Math.floor(elapsed / 1000)} aria-valuemax={total / 1000} dir="ltr">
      <span style={{ width: elapsed / total * 100 + '%' }}/>
    </div>
  </>;
}

export function FocusMini({ timer, fa, open }: { timer: FocusController; fa: boolean; open: () => void }) {
  const { draft, dispatch } = timer;
  if (!draft) return null;
  const running = draft.state === 'running';
  const done = draft.state === 'done';
  const t = (a: string, b: string) => fa ? a : b;
  const label = done ? t('گزارش جلسه', 'Session report') : draft.kind === 'break' ? t('استراحت', 'Break') : t('تمرکز', 'Focus');
  return <aside className="fc-mini" data-testid="focus-mini" data-state={draft.state} data-still={timer.still}
    aria-label={t('تایمر همراه', 'Focus timer')}>
    <button onClick={open} data-testid="focus-mini-open">
      <span className="fc-mini-label">{label}</span>
      <FocusClock draft={draft} fa={fa} minutes={draft.minutes} mini/>
    </button>
    {done ? <button onClick={() => dispatch('clear')} aria-label={t('بستن گزارش', 'Dismiss report')}><X size={18}/></button>
      : <button data-testid="focus-mini-toggle" aria-label={running ? t('مکث', 'Pause') : t('ادامه', 'Resume')}
        onClick={() => dispatch(running ? 'pause' : 'resume')}>
        {running ? <Pause size={17} fill="currentColor"/> : <Play size={17} fill="currentColor"/>}
      </button>}
  </aside>;
}
