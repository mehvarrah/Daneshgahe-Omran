import type { Progress } from './progress_state';
import { addDays, today } from './scheduler';

const dayMs = 86_400_000;
const dayNumber = (iso: string) => Date.parse(iso + 'T00:00:00Z') / dayMs;
export const daysToExam = (iso: string | null | undefined, now: Date) =>
  iso ? dayNumber(iso) - dayNumber(today(now)) : null;

const persian = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
  timeZone: 'UTC', year: 'numeric', month: '2-digit', day: '2-digit',
});

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export function toPersianDigits(value: string): string {
  return value.replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function jalaliDate(iso: string) {
  const values = Object.fromEntries(persian.formatToParts(new Date(iso)).map(p => [p.type, p.value]));
  return [values.year, values.month, values.day].join('/');
}

export function jalaliDateFa(iso: string): string {
  return toPersianDigits(jalaliDate(iso));
}

// The device's Persian calendar determines leap years. Compare date-only UTC
// days so a timezone shift or daylight saving change cannot move the exam.
export function parseJalali(raw: string): string | null {
  const normalized = raw.trim().replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) & 15));
  const parts = /^(1\d{3})[.\/-](\d{1,2})[.\/-](\d{1,2})$/.exec(normalized);
  if (!parts) return null;
  const target = [parts[1], parts[2].padStart(2, '0'), parts[3].padStart(2, '0')].join('/');
  let low = Date.UTC(+parts[1] + 621, 2, 15) / dayMs;
  let high = low + 380;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const iso = new Date(mid * dayMs).toISOString().slice(0, 10);
    const date = jalaliDate(iso);
    if (date === target) return iso;
    if (date < target) low = mid + 1;
    else high = mid - 1;
  }
  return null;
}

export function recentStudy(p: Progress, now: Date) {
  const days = Array.from({ length: 7 }, (_, i) => ({
    date: addDays(today(now), i - 6), answers: 0, correct: 0, milliseconds: 0,
  }));
  const byDay = new Map(days.map(d => [d.date, d]));
  // Count an interval only once when solving an exercise during focus.
  // Clip spans to local calendar days, including sessions crossing midnight.
  const ranges: [number, number][] = [];
  const add = (timestamp: string, elapsed: number, answers: number, correct: number) => {
    const date = new Date(timestamp);
    if (!Number.isFinite(date.getTime()) || date > now) return;
    const day = byDay.get(today(date));
    if (!day) return;
    day.answers += answers;
    day.correct += correct;
    if (elapsed > 0) ranges.push([date.getTime() - elapsed, date.getTime()]);
  };
  for (const e of p.study?.notebook?.evidence ?? []) add(e.answeredAt, e.elapsedMs, 1, Number(e.ok));
  for (const e of p.study?.history ?? []) add(e.completedAt, e.elapsedSeconds * 1000, e.correct + e.wrong, e.correct);
  for (const f of p.study?.focus ?? []) if (f.kind === 'work') ranges.push(...f.spans);
  ranges.sort(([a], [b]) => a - b);
  for (const day of days) {
    let cursor = Date.parse(day.date + 'T00:00:00');
    const end = Math.min(now.getTime(), Date.parse(addDays(day.date, 1) + 'T00:00:00'));
    for (const [a, b] of ranges) {
      if (a >= end) break;
      day.milliseconds += Math.max(0, Math.min(b, end) - Math.max(cursor, a));
      cursor = Math.max(cursor, b);
    }
  }
  return days;
}
