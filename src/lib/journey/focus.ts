import { z } from 'zod';

export const focusStorageKey = 'omran_journey_focus_v1';
export const focusPresets = [5, 15, 25, 45] as const;
export const maxFocusMinutes = 180;
export const focusHistoryLimit = 240;
const epoch = z.number().int().positive().max(8_640_000_000_000_000);
const minutes = z.number().int().min(1).max(maxFocusMinutes);
const span = z.tuple([epoch, epoch]);
const base = z.object({
  id: z.string().min(1).max(80),
  kind: z.enum(['work', 'break']),
  minutes,
  round: z.number().int().min(1).max(4),
  pomodoro: z.boolean(),
  spans: z.array(span).max(256),
});
type Span = z.infer<typeof span>;
export const spanTime = (spans: Span[]) => spans.reduce((ms, [a, b]) => ms + b - a, 0);
function validSpans({ spans, minutes }: z.infer<typeof base>) {
  return spans.every(([a, b], i) => a < b && (!i || a >= spans[i - 1][1])) && spanTime(spans) <= minutes * 60000;
}

export const focusRecordSchema = base.refine(s => s.spans.length > 0 && validSpans(s));
export type FocusRecord = z.infer<typeof focusRecordSchema>;
export const endOfRecord = (record: FocusRecord) => record.spans[record.spans.length - 1][1];

export const focusDraftSchema = base.extend({
  workMinutes: minutes,
  breakMinutes: minutes.optional(),
  state: z.enum(['running', 'paused', 'done']),
  since: epoch,
}).refine(s => validSpans(s) && (s.state === 'done' || spanTime(s.spans) < s.minutes * 60000)
  && (!s.spans.length || s.since >= endOfRecord(s)));
export type FocusDraft = z.infer<typeof focusDraftSchema>;
export type FocusSetup = Pick<FocusDraft, 'kind' | 'workMinutes' | 'breakMinutes' | 'pomodoro' | 'round'>;
export const initialFocus: FocusSetup = { kind: 'work', workMinutes: 25, round: 1, pomodoro: true };

export function parseFocusMinutes(raw: string): number | null {
  const value = raw.trim().replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) & 15));
  return /^\d{1,3}$/.test(value) && minutes.safeParse(+value).success ? +value : null;
}

export function lengthMinutes(s: FocusSetup) {
  return s.kind === 'work' ? s.workMinutes : s.pomodoro && s.round === 4 ? 15 : (s.breakMinutes ?? 5);
}

export function startFocus(setup: FocusSetup, id: string, now: number): FocusDraft {
  return focusDraftSchema.parse({ ...setup, id, minutes: lengthMinutes(setup), spans: [], state: 'running', since: now });
}

export function elapsedFocus(s: FocusDraft, now: number) {
  return Math.min(s.minutes * 60000, spanTime(s.spans) + (s.state === 'running' ? Math.max(0, now - s.since) : 0));
}

export function focusDeadline(s: FocusDraft) {
  return s.since + s.minutes * 60000 - spanTime(s.spans);
}

export type FocusAction = 'tick' | 'pause' | 'resume' | 'finish';

// Only close intervals at an explicit boundary. No timer ticks are persisted.
export function stepFocus(s: FocusDraft, action: FocusAction, now: number): FocusDraft {
  if (s.state === 'done') return s;
  if (s.state === 'paused') {
    if (action === 'resume') return { ...s, since: Math.max(s.since, now), state: 'running' };
    return action === 'finish' ? { ...s, state: 'done' } : s;
  }
  const deadline = focusDeadline(s);
  if (now < deadline && action !== 'pause' && action !== 'finish') return s;
  const end = Math.max(s.since, Math.min(now, deadline));
  const spans = s.spans.slice();
  if (end > s.since) spans.push([s.since, end]);
  const done = end === deadline || action === 'finish' || spans.length === 256;
  return { ...s, spans, since: end, state: done ? 'done' : 'paused' };
}

export function nextFocus(s: FocusDraft): FocusSetup {
  const { workMinutes, pomodoro, round } = s;
  const timing = s.breakMinutes ? { workMinutes, breakMinutes: s.breakMinutes } : { workMinutes };
  const completed = spanTime(s.spans) === s.minutes * 60000;
  if (s.kind === 'work') return { ...timing, pomodoro, round, kind: completed ? 'break' : 'work' };
  return { ...timing, pomodoro, kind: 'work', round: pomodoro ? round % 4 + 1 : 1 };
}

export function mergeFocus(left: FocusRecord[] = [], right: FocusRecord[] = []) {
  const events = new Map([...right, ...left].map(s => [s.id, s]));
  return [...events.values()].sort((a, b) => endOfRecord(b) - endOfRecord(a) || a.id.localeCompare(b.id))
    .slice(0, focusHistoryLimit);
}
