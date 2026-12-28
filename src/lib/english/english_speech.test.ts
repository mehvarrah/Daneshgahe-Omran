import test from 'node:test';
import assert from 'node:assert/strict';
import { accentVoices, pronunciationText, speechChunks } from './english_pronunciation';
import { saveVoice, speakEnglish, stopEnglishSpeech } from './english_speech';

function voice(name: string, lang: string, localService: boolean): SpeechSynthesisVoice {
  return { name, lang, localService, default: false, voiceURI: name };
}
const local = voice('US', 'en-US', true);
const natural = voice('US Online (Natural)', 'en_US', false);
const uk = voice('GB Premium', 'en-GB', true);

test('English pronunciation respects the chosen accent before voice quality', () => {
  assert.deepEqual(accentVoices([uk, local, natural], 'en-US'), [natural, local]);
  assert.deepEqual(accentVoices([local, natural], 'en-GB'), []);
});

test('technical units are spoken in context, preserving ordinary English and other symbols', () => {
  assert.equal(pronunciationText('Apply 1 kN/m at 2.5 MPa, then 15 kN/m².'),
    'Apply 1 kilonewton per meter at 2.5 megapascals, then 15 kilonewtons per square meter.');
  assert.equal(pronunciationText('Point N, 3 m/s, 40 mPa and 5 mm².'), 'Point N, 3 m/s, 40 mPa and 5 mm².');
});

test('split paragraphs at sentence or word boundaries, retaining decimals and all words', () => {
  const text = 'Take 7.5 percent. ' + 'The stiffness of the beam depends on its section, '.repeat(8).trim();
  const parts = speechChunks(text);
  assert.equal(parts[0], 'Take 7.5 percent.');
  assert.equal(parts.join(' '), text);
  assert.ok(parts.every(s => s.length <= 180));
});

test('speech uses device preferences, retries offline, cancels stale events and finishes once', t => {
  const storage = new Map<string, string>();
  const spoken: SpeechSynthesisUtterance[] = [];
  const navigator = { onLine: true };
  const old = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {
    SpeechSynthesisUtterance: class { constructor(public text: string) {} },
    speechSynthesis: {
      getVoices: () => [local, natural, uk],
      cancel() {},
      speak: (utterance: SpeechSynthesisUtterance) => spoken.push(utterance),
    },
    navigator,
    localStorage: { getItem: storage.get.bind(storage), setItem: storage.set.bind(storage) },
  } });
  t.after(() => {
    stopEnglishSpeech();
    if (old) Object.defineProperty(globalThis, 'window', old);
    else Reflect.deleteProperty(globalThis, 'window');
  });

  const text = 'How does it work? Load travels through the deck.';
  let ends = 0;
  let cancels = 0;
  const opts = { rate: 0.75, onEnd: () => ends++, onCancel: () => cancels++ };
  assert.ok(speakEnglish(text, opts));
  assert.equal(spoken[0].voice, natural);
  spoken[0].onerror!({ error: 'network' } as SpeechSynthesisErrorEvent);
  assert.equal(spoken[1].voice, local);
  assert.equal(spoken[1].text, spoken[0].text);
  const end = {} as SpeechSynthesisEvent;
  spoken[1].onend!(end);
  assert.equal(spoken[2].rate, 0.75);
  assert.equal(spoken[2].voice, local);
  assert.equal(ends, 0);
  spoken[2].onend!(end);
  spoken[2].onend!(end);
  assert.equal(ends, 1);

  saveVoice('en-US', local.voiceURI);
  speakEnglish(text, opts);
  assert.equal(spoken[3].voice, local);
  speakEnglish(text, { ...opts, accent: 'en-GB' });
  assert.equal(spoken[4].voice, uk);
  spoken[3].onend!(end);
  stopEnglishSpeech();
  spoken[4].onend!(end);
  assert.equal(spoken.length, 5);
  assert.equal(ends, 1);
  assert.equal(cancels, 2);
  navigator.onLine = false;
  saveVoice('en-US', natural.voiceURI);
  speakEnglish(text);
  assert.equal(spoken[5].voice, local);
});
