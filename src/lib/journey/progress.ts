import { z } from 'zod';
import { type Goal, type Specialty, paths, stagesFor, specialties } from '../../data/journey';
import { dueToday, newCard, review, addDays, today, fromSql, endOfDay } from './scheduler';
import { type Item, missionIds, missionSlotCount, shuffled, trackIds } from './missions';
import { getSafe } from '../../platform/safe_storage';

const dateTime = z.string().regex(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/).refine(s => Number.isFinite(fromSql(s).getTime()));
const count = z.number().int().min(0).max(10_000_000);
const recordSchema = z.object({
  passed: z.boolean(), missed: z.boolean(),
  card: z.object({
    due: dateTime, last_review: dateTime.nullable(), state: z.number().int().min(0).max(3),
    stability: z.number().min(0).max(36500), difficulty: z.number().min(0).max(10),
    reps: count, lapses: count,
  }),
});
const itemKey = ({id, slot}: Item) => id + '.' + slot;
const keys = new Set(
  missionIds.flatMap(id => Array.from({ length: missionSlotCount(id) }, (_, slot) => `${id}.${slot}`))
);
const progressSchema = z.object({
  startAt: z.string().refine(id => missionIds.includes(id)).optional(),
  bestStreak: count.default(0),
  specialty: z.enum(Object.keys(specialties) as Specialty[]).default('structures'),
  goal: z.enum(['exam', 'engineer', 'graduate']), target: z.union([z.literal(2), z.literal(4), z.literal(8)]),
  records: z.record(z.string().refine(k => keys.has(k)), recordSchema),
  placed: z.array(z.string().refine(id => paths.exam[0].ids.includes(id))).max(3),
  xp: count, day: z.string().regex(/^(|\d{4}-\d\d-\d\d)$/), daily: count, streak: count,
  best: z.partialRecord(z.enum(['exam', 'engineer', 'graduate']), z.number().int().min(0).max(5)),
});

export type Progress = z.infer<typeof progressSchema>;
export type Target = Progress['target'];
export type Mode = 'lesson' | 'placement' | 'review' | 'sprint';
export const initialProgress = (goal: Goal, target: Target, specialty: Specialty = 'structures'): Progress => ({
  goal, target, specialty, bestStreak: 0, records: {}, placed: [], xp: 0, day: '', daily: 0, streak: 0, best: {},
});

export function validateJourney(data: unknown): Progress | null {
  const parsed = progressSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}

export function readProgress(): Progress | null {
  try {
    return validateJourney(JSON.parse(getSafe('omran_journey_v1') ?? 'null'));
  } catch {
    return null;
  }
}

export const missionItems = (id: string): Item[] =>
  Array.from({ length: missionSlotCount(id) }, (_, slot) => ({ id, slot }));
export const completed = (p: Progress, id: string) =>
  p.placed.includes(id) || missionItems(id).every(item => p.records[itemKey(item)]?.passed);

export function plan(p: Progress, now: Date) {
  const stages = stagesFor(p.goal, p.specialty);
  const ids = trackIds(p.goal, p.specialty);
  const finished = ids.filter(id => completed(p, id));
  const start = Math.max(0, ids.indexOf(p.startAt ?? ''));
  const next = [...ids.slice(start), ...ids.slice(0, start)].find(id => !completed(p, id));
  const items = ids.flatMap(missionItems);
  const cards = items.flatMap(item => {
    const record = p.records[itemKey(item)];
    return record ? [{ item, ...record }] : [];
  });
  const mistakes = cards.filter(entry => entry.missed).map(entry => entry.item);
  const due = dueToday(cards.filter(entry => !entry.missed), now).map(entry => entry.item);
  const day = today(now);
  return {
    finished, next, total: ids.length, mistakes, due,
    daily: p.day === day ? p.daily : 0,
    streak: p.day === day || p.day === addDays(day, -1) ? p.streak : 0,
    chapter: next ? stages.findIndex(s => s.ids.includes(next)) : stages.length - 1,
  };
}

// A second attempt can repair an error, but cannot farm XP or inflate memory stability.
export function recordAnswer(p: Progress, item: Item, ok: boolean, mode: Mode, now: Date): Progress {
  const key = itemKey(item);
  const prev = p.records[key];
  const day = today(now);
  const eligible = !prev || fromSql(prev.card.due) <= endOfDay(now);
  const gain = ok && (!prev?.passed || eligible) ? (prev?.passed ? 5 : 10) : 0;
  const card = eligible || (!ok && !prev.missed)
    ? review(prev?.card ?? newCard(now), ok, now) : prev.card;
  const placed = mode === 'placement' && ok && !p.placed.includes(item.id) ? [...p.placed, item.id] : p.placed;
  const streak = !gain || day === p.day ? p.streak : p.day === addDays(day, -1) ? p.streak + 1 : 1;
  return {
    ...p, placed, xp: p.xp + gain,
    day: gain ? day : p.day,
    daily: gain ? (day === p.day ? p.daily : 0) + 1 : p.daily,
    streak, bestStreak: Math.max(p.bestStreak, streak),
    records: { ...p.records, [key]: { passed: ok || !!prev?.passed, missed: !ok, card } },
  };
}

export function sprintItems(goal: Goal, specialty?: Specialty): Item[] {
  // One challenge per chapter across five distinct subject areas.
  return shuffled(stagesFor(goal, specialty)).slice(0, 5).map(stage => {
    const id = shuffled(stage.ids)[0];
    const count = missionSlotCount(id);
    const slot = count > 2 ? Math.floor(Math.random() * count) : 1;
    return { id, slot };
  });
}
