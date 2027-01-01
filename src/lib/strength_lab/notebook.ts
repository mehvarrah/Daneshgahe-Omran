import { benches, instrument, sample, validTrial, type Trial } from './experiments';

export interface RecordEntry extends Trial {
  time: number;
}
export const maxEntries = 80;
export function notebook(raw: string | null): RecordEntry[] {
  try {
    const items = JSON.parse(raw ?? '[]');
    if (!Array.isArray(items)) return [];
    return items
      .filter((r) => validTrial(r) && Number.isSafeInteger(r.time) && r.time > 0 && r.time < 8.64e15)
      .slice(0, maxEntries)
      .map(({ id, material, dimensions, progress, time }) => ({ id, material, dimensions, progress, time }));
  } catch {
    return [];
  }
}

export const num = (v: number) =>
  Number.isInteger(v)
    ? String(v)
    : Math.abs(v) < 1e-10
      ? '0'
      : Math.abs(v) < 0.0001
        ? v.toExponential(2)
        : String(+v.toPrecision(5));

/** Only trusted catalogue strings and validated numeric fields are exported. */
export function exportCsv(r: RecordEntry, en: boolean) {
  const bench = benches[r.id],
    lang = en ? 1 : 0;
  const headers = [
    en ? 'Simulated test' : 'آزمایش شبیه‌سازی‌شده',
    en ? 'Material' : 'جنس',
    'UTC',
    ...bench.fields.map(([label, unit]) => label[lang] + (unit ? ' (' + unit + ')' : '')),
    ...bench.metrics.map(([label, sym, unit]) => label[lang] + ' ' + sym + (unit ? ' (' + unit + ')' : '')),
  ];
  const fixed = [
    bench.title[lang],
    bench.choices[r.material][lang],
    new Date(r.time).toISOString(),
    ...r.dimensions,
  ];
  const rows = sample(r, r.progress).map((row) => [...fixed, ...row.map((n) => +n.toPrecision(10))]);
  return (
    '\ufeff' +
    [headers, ...rows]
      .map((row) => row.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(','))
      .join('\r\n')
  );
}

export function readings(r: Trial) {
  return instrument(r)(r.progress).values;
}
