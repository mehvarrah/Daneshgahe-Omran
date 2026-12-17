/**
 * Browser Web Speech Synthesis (TTS) helper for Faculty 13 (ENG-000).
 * Supports US ('en-US') and UK ('en-GB') pronunciation with rate control
 * and safe graceful fallback when speech synthesis is unavailable.
 */

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopEnglishSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech cancellation error
  }
}

export function speakEnglish(
  text: string,
  options?: {
    accent?: 'en-US' | 'en-GB';
    rate?: number;
    onEnd?: () => void;
  }
): boolean {
  if (!isSpeechSupported() || !text.trim()) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    const accent = options?.accent ?? 'en-US';
    utterance.lang = accent;
    utterance.rate = options?.rate ?? 1;

    const voices = window.speechSynthesis.getVoices();
    const matched =
      voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (matched) utterance.voice = matched;

    if (options?.onEnd) {
      utterance.onend = options.onEnd;
      utterance.onerror = options.onEnd;
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
