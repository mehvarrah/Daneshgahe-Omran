export type EnglishAccent = 'en-US' | 'en-GB';

// Only expand units next to a number. Keep case significant (e.g. MPa vs mPa).
const units: Record<string, string> = {
  GPa: 'gigapascal', MPa: 'megapascal', kPa: 'kilopascal', Pa: 'pascal',
  kN: 'kilonewton', N: 'newton', mm: 'millimeter', cm: 'centimeter', m: 'meter',
};
const denominators: Record<string, string> = {
  m: 'meter', 'm²': 'square meter', 'm³': 'cubic meter', 'mm²': 'square millimeter',
};

export function pronunciationText(text: string): string {
  return text.replace(
    /\b(\d+(?:\.\d+)?)\s*(GPa|MPa|kPa|Pa|kN|N|mm|cm|m)(?:\/(mm²|m[²³]?))?(?![\w/²³^])/g,
    (_, amount, unit, per) =>
      `${amount} ${units[unit]}${Number(amount) === 1 ? '' : 's'}${per ? ' per ' + denominators[per] : ''}`
  );
}

// Short utterances avoid long-text cutoffs on mobile. Let the voice handle
// intonation within a sentence, breaking long ones at clauses before words.
export function speechChunks(text: string): string[] {
  const chunks: string[] = [];
  const input = pronunciationText(text).trim().replace(/\s+/g, ' ');
  if (!input) return chunks;
  const sentences = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('en', { granularity: 'sentence' }).segment(input)
    : [{ segment: input }];
  for (const { segment } of sentences) {
    let rest = segment.trim();
    while (rest.length > 180) {
      const prefix = rest.slice(0, 181);
      const clause = Math.max(...[', ', '; ', ': '].map(mark => prefix.lastIndexOf(mark) + 1));
      let split = clause >= 75 ? clause : prefix.lastIndexOf(' ');
      if (split <= 0) split = 180;
      chunks.push(rest.slice(0, split));
      rest = rest.slice(split).trimStart();
    }
    if (rest) chunks.push(rest);
  }
  return chunks;
}

function voiceRank(voice: SpeechSynthesisVoice) {
  // Quality is not exposed by Web Speech. Use the vendor's explicit tier
  // when present, then the system preference amongst otherwise equal voices.
  const tier = /\b(natural|neural|premium)\b/i.test(voice.name) ? 2
    : /\b(enhanced|wavenet)\b/i.test(voice.name) ? 1 : 0;
  return tier * 4 + (voice.default ? 2 : 0) + (voice.localService ? 1 : 0);
}

export function accentVoices(voices: SpeechSynthesisVoice[], accent: EnglishAccent) {
  return voices.filter(v => v.lang.replace(/_/g, '-').toLowerCase() === accent.toLowerCase())
    .sort((a, b) => voiceRank(b) - voiceRank(a));
}
