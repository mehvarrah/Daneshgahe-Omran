export type Translate = (fa: string, en: string) => string;

export function number(n: number, precision = 2) {
  return String(Number(n.toFixed(precision))).replace('-', '−');
}
export const signed = (n: number) => (n > 0 ? '+' : '') + number(n);
export const kind = (n: number, t: Translate) =>
  n > 0 ? t('کشش', 'Tension') : n < 0 ? t('فشار', 'Compression') : t('صفرنیرو', 'Zero force');
export const paint = (n: number) => n > 0 ? 'var(--ts-t)' : n < 0 ? 'var(--ts-c)' : 'var(--ce-quiet)';
