import { getHomeFacultyLiteById } from '../../data/home_catalog_lite';
import { focusRecordSchema, focusDraftSchema, focusDeadline, focusHistoryLimit } from '../journey/focus';

// Legacy guest records carry a lesson ID but no separate faculty ID.
export function lessonFaculty(id: string) {
  const number = /^f(\d{1,2})_/.exec(id)?.[1];
  const key = number ? 'fac' + number.padStart(2, '0') : id.startsWith('eng_') ? 'fac13' : '';
  return getHomeFacultyLiteById(key);
}

export function countFacultyLessons(ids: Iterable<string>) {
  const counts = new Map<string, number>();
  for (const id of new Set(ids)) {
    const faculty = lessonFaculty(id);
    if (faculty) counts.set(faculty.id, (counts.get(faculty.id) ?? 0) + 1);
  }
  return Array.from(counts, ([facultyId, completedCount]) => ({ facultyId, completedCount, inProgressCount: 0 }));
}

// Read only the focus portion of the Journey cache. Never count breaks, future
// time or overlapping intervals from two devices twice. Split at local midnight.
export function focusWeek(progress: unknown, draft: unknown, now: Date) {
  const raw = (progress as { study?: { focus?: unknown } } | null)?.study?.focus;
  const spans: [number, number][] = [];
  if (Array.isArray(raw)) {
    for (const item of raw.slice(0, focusHistoryLimit)) {
      const record = focusRecordSchema.safeParse(item).data;
      if (record?.kind === 'work') spans.push(...record.spans);
    }
  }
  const session = focusDraftSchema.safeParse(draft).data;
  if (session?.kind === 'work') {
    spans.push(...session.spans);
    if (session.state === 'running') spans.push([session.since, focusDeadline(session)]);
  }
  spans.sort(([a], [b]) => a - b);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - 6 + index);
    const tomorrow = new Date(date);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const end = Math.min(tomorrow.getTime(), now.getTime());
    let cursor = date.getTime();
    let milliseconds = 0;
    for (const [a, b] of spans) {
      if (a >= end) break;
      milliseconds += Math.max(0, Math.min(b, end) - Math.max(a, cursor));
      cursor = Math.max(cursor, b);
    }
    return { date, minutes: Math.floor(milliseconds / 60000) };
  });
}
