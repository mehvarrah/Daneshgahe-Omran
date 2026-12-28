import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Play, Square, Volume2 } from 'lucide-react';
import type { EnglishLearnerState } from '../../data/faculties/fac13/fac13_english_types';
import type { EnglishAccent } from '../../lib/english/english_pronunciation';
import {
  availableVoices, isSpeechSupported, preferredVoice, saveVoice, speakEnglish, stopEnglishSpeech,
} from '../../lib/english/english_speech';

type SpeechProps = { en: boolean; accent: EnglishAccent; rate: number };
const sample = 'The beam bends under load. What happens next?';

export function ReadEnglishButton({ en, accent, rate, text, label }: SpeechProps & {
  text: string;
  label: string;
}) {
  const [status, setStatus] = useState<'idle' | 'playing' | 'error'>('idle');
  const ownsPlayback = useRef(false);
  useEffect(() => {
    setStatus('idle');
    return () => {
      if (ownsPlayback.current) stopEnglishSpeech();
    };
  }, [text, accent, rate]);

  function finish(error = false) {
    ownsPlayback.current = false;
    setStatus(error ? 'error' : 'idle');
  }

  function toggle() {
    if (ownsPlayback.current) return stopEnglishSpeech();
    ownsPlayback.current = true;
    setStatus('playing');
    if (!speakEnglish(text, {
      accent, rate, onEnd: () => finish(), onCancel: () => finish(), onError: () => finish(true),
    })) finish(true);
  }

  const playing = status === 'playing';
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={toggle}
        className="ios-tab-press inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-50 px-3 text-sm font-bold text-blue-800 dark:bg-blue-400/15 dark:text-blue-200">
        {playing ? <Square size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        {playing ? (en ? 'Stop' : 'توقف') : label}
      </button>
      {status === 'error' && (
        <span role="alert" className="text-sm text-red-700 dark:text-red-300">
          {en ? 'Playback failed. Try another English voice.' : 'پخش نشد. یک صدای انگلیسی دیگر را امتحان کن.'}
        </span>
      )}
    </div>
  );
}

type Prefs = Pick<EnglishLearnerState, 'speechRate' | 'accentPreference'>;

export function EnglishVoicePanel({ en, accent, rate, onChange }: SpeechProps & {
  onChange: (prefs: Partial<Prefs>) => void;
}) {
  const [text, setText] = useState('');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [uri, setUri] = useState('');
  const supported = isSpeechSupported();
  useEffect(() => {
    if (!supported) return;
    const refresh = () => {
      setVoices(availableVoices(accent));
      setUri(preferredVoice(accent));
    };
    refresh();
    window.speechSynthesis.addEventListener('voiceschanged', refresh);
    window.addEventListener('online', refresh);
    window.addEventListener('offline', refresh);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', refresh);
      window.removeEventListener('online', refresh);
      window.removeEventListener('offline', refresh);
    };
  }, [accent, supported]);

  const selected = voices.find(v => v.voiceURI === uri);
  const automatic = voices[0]?.name.replace(/^Microsoft (.+?) Online (\(Natural\)).*$/, '$1 $2');
  const control = 'min-h-11 rounded-xl border border-slate-200 bg-white px-2 text-base dark:border-slate-700 dark:bg-slate-900';
  return (
    <details className="group w-full min-w-0 rounded-2xl border uni-divider text-sm text-slate-800 dark:text-slate-100"
      onToggle={event => { if (!event.currentTarget.open) stopEnglishSpeech(); }}>
      <summary className="flex cursor-pointer list-none items-center gap-2 p-3 font-bold [&::-webkit-details-marker]:hidden">
        <Volume2 className="shrink-0 text-blue-500" size={20} />
        <span className="flex-1">{en ? 'Voice & read aloud' : 'صدا و خواندن متن'}</span>
        <span dir="ltr" className="text-xs font-medium">{accent === 'en-US' ? 'US' : 'UK'} · {rate}×</span>
        <ChevronDown size={16} className="shrink-0 group-open:rotate-180" />
      </summary>
      <div className="grid min-w-0 gap-3 px-3 pb-3">
        <div className="flex flex-wrap gap-2">
          <div className="flex gap-1" dir="ltr" role="group" aria-label={en ? 'Accent' : 'لهجه'}>
            {(['en-US', 'en-GB'] as const).map(value => (
              <button key={value} type="button" aria-pressed={accent === value}
                onClick={() => onChange({ accentPreference: value })}
                className="min-h-11 min-w-11 rounded-xl bg-slate-100 font-bold aria-pressed:bg-blue-700 aria-pressed:text-white dark:bg-slate-800 dark:aria-pressed:bg-blue-600">
                {value === 'en-US' ? 'US' : 'UK'}
              </button>
            ))}
          </div>
          <select aria-label={en ? 'Speed' : 'سرعت'} value={rate} className={control} dir="ltr"
            onChange={event => onChange({ speechRate: Number(event.target.value) as Prefs['speechRate'] })}>
            {[0.75, 1, 1.15].map(value => <option key={value} value={value}>{value}×</option>)}
          </select>
          <select dir="ltr" aria-label={en ? 'Voice' : 'صدا'} value={selected?.voiceURI ?? ''}
            className={control + ' w-full min-w-0 flex-auto sm:w-48'} disabled={!voices.length}
            onChange={event => {
              stopEnglishSpeech();
              setUri(event.target.value);
              saveVoice(accent, event.target.value);
            }}>
            <option value="">{en ? 'Auto' : 'خودکار'}{automatic ? ' · ' + automatic : ''}</option>
            {voices.map(v => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name}{v.localService ? '' : en ? ' (online)' : ' (آنلاین)'}
              </option>
            ))}
          </select>
        </div>
        {supported ? (
          <>
            <textarea dir="ltr" lang="en" rows={3} maxLength={5000} value={text} placeholder={sample}
              aria-label={en ? 'English text' : 'متن انگلیسی'}
              onChange={event => setText(event.target.value)}
              className={control + ' w-full min-w-0 py-2 leading-relaxed'} />
            {!(selected ?? voices[0])?.localService && (
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {en ? 'Online voices may send text to the voice provider. Avoid private information.'
                  : 'صدای آنلاین ممکن است متن را به سرویس گفتار بفرستد. متن خصوصی وارد نکن.'}
              </p>
            )}
            <ReadEnglishButton en={en} accent={accent} rate={rate} text={text.trim() || sample}
              label={text.trim() ? (en ? 'Read aloud' : 'خواندن متن') : (en ? 'Preview voice' : 'شنیدن نمونه')} />
          </>
        ) : (
          <p>{en ? 'This browser does not support speech playback.' : 'این مرورگر از پخش گفتار پشتیبانی نمی‌کند.'}</p>
        )}
      </div>
    </details>
  );
}
