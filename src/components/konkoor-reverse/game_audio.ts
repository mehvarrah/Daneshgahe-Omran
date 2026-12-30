/**
 * Procedural Web Audio API sound effects + guarded English TTS pronunciation
 * for the Konkoor Reverse Memorization Arcade. Zero external audio assets.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delaySec = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.02);
  } catch {
    // Ignore autoplay / restricted audio context errors
  }
}

export function playGameSfx(
  kind: 'correct' | 'wrong' | 'match' | 'combo' | 'flip' | 'victory',
  muted: boolean
): void {
  if (muted) return;
  switch (kind) {
    case 'correct':
      playTone(587.33, 0.11, 'triangle', 0.075, 0);
      playTone(880, 0.16, 'sine', 0.08, 0.07);
      break;
    case 'match':
      playTone(523.25, 0.09, 'sine', 0.07, 0);
      playTone(659.25, 0.11, 'sine', 0.07, 0.05);
      playTone(783.99, 0.14, 'triangle', 0.075, 0.1);
      break;
    case 'combo':
      playTone(659.25, 0.09, 'triangle', 0.07, 0);
      playTone(783.99, 0.1, 'triangle', 0.075, 0.06);
      playTone(1046.5, 0.18, 'sine', 0.085, 0.12);
      break;
    case 'wrong':
      playTone(220, 0.14, 'sawtooth', 0.045, 0);
      playTone(174.61, 0.18, 'triangle', 0.05, 0.08);
      break;
    case 'flip':
      playTone(440, 0.06, 'sine', 0.04, 0);
      break;
    case 'victory':
      playTone(523.25, 0.12, 'triangle', 0.075, 0);
      playTone(659.25, 0.12, 'triangle', 0.075, 0.09);
      playTone(783.99, 0.14, 'triangle', 0.08, 0.18);
      playTone(1046.5, 0.28, 'sine', 0.09, 0.27);
      break;
  }
}

export function speakEnglishTerm(text: string | undefined, muted: boolean): void {
  if (muted || !text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 0.92;
    const voices = synth.getVoices();
    const preferred =
      voices.find((v) => v.lang === 'en-US') ?? voices.find((v) => v.lang.startsWith('en'));
    if (preferred) utter.voice = preferred;
    synth.speak(utter);
  } catch {
    // Graceful no-op when speech synthesis is unavailable
  }
}
