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

/**
 * Normalizes Persian/Arabic/English strings for library search:
 * unifies Arabic Yeh/Kaf, strips diacritics, replaces ZWNJ & punctuation, and maps digits to ASCII.
 */
export function normalizeLibraryText(input: string): string {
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

export function matchesLibraryQuery(
  query: string | undefined,
  fields: readonly (string | null | undefined)[]
): boolean {
  if (!query || !query.trim()) return true;
  const tokens = normalizeLibraryText(query)
    .split(' ')
    .filter((tok) => tok.length > 0);
  if (tokens.length === 0) return true;
  const haystack = normalizeLibraryText(fields.filter(Boolean).join(' '));
  if (!haystack) return false;
  const compact = haystack.replace(/\s+/g, '');
  return tokens.every((tok) => haystack.includes(tok) || compact.includes(tok));
}

export function inferFacultyIdFromContentId(contentId: string): string | null {
  const fMatch = contentId.match(/^f(\d{1,2})_/i);
  if (fMatch) {
    const num = Number.parseInt(fMatch[1], 10);
    if (num >= 1 && num <= 13) {
      return `fac${String(num).padStart(2, '0')}`;
    }
  }
  if (/^(ch\d{2}|m\d{2}_|adv_)/i.test(contentId)) {
    return 'fac01';
  }
  if (/^fl_/i.test(contentId)) {
    return 'fac08';
  }
  if (/^eng_/i.test(contentId)) {
    return 'fac13';
  }
  return null;
}
