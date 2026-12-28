import { getSafe, setSafe } from '../../platform/storage/safe_storage';
import { accentVoices, speechChunks, type EnglishAccent } from './english_pronunciation';

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && !!window.speechSynthesis &&
    typeof window.SpeechSynthesisUtterance === 'function';
}

// Voice URIs are device-specific. Keep them out of synced learner progress.
const voiceKey = (accent: EnglishAccent) => 'omran_english_voice_' + accent;
const sessionVoice: Partial<Record<EnglishAccent, string>> = {};
export const preferredVoice = (accent: EnglishAccent) =>
  sessionVoice[accent] ?? getSafe(voiceKey(accent)) ?? '';

export function saveVoice(accent: EnglishAccent, uri: string) {
  if (setSafe(voiceKey(accent), uri)) delete sessionVoice[accent];
  else sessionVoice[accent] = uri;
}

export function availableVoices(accent: EnglishAccent) {
  if (!isSpeechSupported()) return [];
  try {
    const voices = window.speechSynthesis.getVoices();
    const offline = window.navigator?.onLine === false;
    return accentVoices(offline ? voices.filter(v => v.localService) : voices, accent);
  } catch {
    return [];
  }
}

type SpeechOptions = {
  accent?: EnglishAccent;
  rate?: number;
  onEnd?: () => void;
  onCancel?: () => void;
  onError?: () => void;
};

let active: { utterance: SpeechSynthesisUtterance; cancel?: () => void } | undefined;

export function stopEnglishSpeech(): void {
  const previous = active;
  active = undefined;
  if (!previous) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // The browser may have already torn down its audio service.
  }
  previous.cancel?.();
}

export function speakEnglish(text: string, options: SpeechOptions = {}): boolean {
  if (!isSpeechSupported() || !text.trim()) return false;
  stopEnglishSpeech();
  const accent = options.accent ?? 'en-US';
  const voices = availableVoices(accent);
  const preference = preferredVoice(accent);
  let voice = voices.find(v => v.voiceURI === preference) ?? voices[0];
  const chunks = speechChunks(text);
  let index = 0;

  function continueReading() {
    if (!play()) (options.onError ?? options.onEnd)?.();
  }

  function play(): boolean {
    try {
      const utterance = new window.SpeechSynthesisUtterance(chunks[index]);
      utterance.lang = accent;
      utterance.rate = options.rate ?? 1;
      // getVoices() can be empty on first tap. Let the OS resolve the locale.
      if (voice) utterance.voice = voice;
      active = { utterance, cancel: options.onCancel };
      utterance.onend = () => {
        if (active?.utterance !== utterance) return;
        active = undefined;
        if (++index < chunks.length) continueReading();
        else options.onEnd?.();
      };
      utterance.onerror = ({ error }) => {
        if (active?.utterance !== utterance) return;
        active = undefined;
        if (error === 'canceled' || error === 'interrupted') {
          options.onCancel?.();
          return;
        }
        const local = voices.find(v => v.localService);
        if (voice && !voice.localService && local && ['network', 'voice-unavailable', 'synthesis-failed'].includes(error)) {
          voice = local;
          continueReading();
          return;
        }
        (options.onError ?? options.onEnd)?.();
      };
      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      active = undefined;
      return false;
    }
  }

  return play();
}
