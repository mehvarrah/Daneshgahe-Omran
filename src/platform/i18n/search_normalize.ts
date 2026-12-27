/**
 * Bilingual Persian/Arabic/English search normalization and multi-token matching.
 * Handles Arabic Yeh/Kaf variants, diacritics, ZWNJ (نیم‌فاصله), Persian/Arabic digits,
 * and punctuation so queries like "بتن ارمه", "بتن‌آرمه", "تير", "۵۰۰", or "CE-500"
 * consistently match canonical academic entries.
 */

const PERSIAN_DIGIT_MAP: Record<string, string> = {
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

const ARABIC_DIACRITICS_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
const DIGIT_RE = /[۰-۹٠-٩]/g;

export function normalizeSearchText(input: string): string {
  if (!input) return '';
  return input
    .toLowerCase()
    .replace(ARABIC_DIACRITICS_RE, '')
    .replace(/[يیىئ]/g, 'ی')
    .replace(/[كک]/g, 'ک')
    .replace(/[ةۀ]/g, 'ه')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(DIGIT_RE, (ch) => PERSIAN_DIGIT_MAP[ch] ?? ch)
    .replace(/[\u200c\u200d\u00a0\-_/·•–—:()[\].,،؛]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeSearchQuery(query: string): string[] {
  const norm = normalizeSearchText(query);
  if (!norm) return [];
  return norm.split(' ').filter((tok) => tok.length > 0);
}

/** Normalize stable catalog fields once, then match successive keystrokes. */
export function createSearchMatcher(fields: readonly (string | undefined | null)[]) {
  const text = normalizeSearchText(fields.filter(Boolean).join(' '));
  const compact = text.replace(/\s+/g, '');
  return (tokens: readonly string[]) =>
    tokens.length > 0 && Boolean(text) && tokens.every(tok => text.includes(tok) || compact.includes(tok));
}

export function matchesSearchTokens(
  queryTokens: readonly string[],
  fields: readonly (string | undefined | null)[]
): boolean {
  return createSearchMatcher(fields)(queryTokens);
}

export function matchesSearchQuery(
  query: string,
  fields: readonly (string | undefined | null)[]
): boolean {
  return matchesSearchTokens(tokenizeSearchQuery(query), fields);
}
