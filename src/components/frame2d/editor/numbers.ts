export function normalizeNumber(input: string) {
  return input
    .replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) & 15))
    .replace(/[−﹣]/g, '-')
    .replace(/[,٫]/g, '.')
    .replace(/[٬\u200e\u200f]/g, '');
}
export function parseFrameNumber(input: string, min = -Infinity, max = Infinity): number | null {
  const text = normalizeNumber(input).trim();
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(text)) return null;
  const n = Number(text);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : null;
}
