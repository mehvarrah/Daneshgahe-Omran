import { z } from 'zod';
import { type Goal, type Specialty, specialties } from '../../data/journey.ts';
import { newCard, review, addDays, today, fromSql, endOfDay } from './scheduler.ts';
import { missionIds, missionSlotCount, placementIds } from './mission_catalog.ts';
import { studySchema } from './study_records.ts';

type Item = { id: string; slot: number };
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
export const progressSchema = z.object({
  examDate: z.iso.date().nullable().optional(),
  startAt: z.string().refine(id => missionIds.includes(id)).optional(),
  bestStreak: count.default(0),
  specialty: z.enum(Object.keys(specialties) as Specialty[]).default('structures'),
  goal: z.enum(['exam', 'engineer', 'graduate']), target: z.union([z.literal(2), z.literal(4), z.literal(8)]),
  records: z.record(z.string().refine(k => keys.has(k)), recordSchema),
  placed: z.array(z.string().refine(id => placementIds.has(id)))
    .max(placementIds.size).transform(ids => [...new Set(ids)]),
  study: studySchema.optional(),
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

// A second attempt can repair an error, but cannot farm XP or inflate memory stability.
export function recordAnswer(p: Progress, item: Item, ok: boolean, mode: Mode, now: Date): Progress {
  const key = itemKey(item);
  const prev = p.records[key];
  // A delayed offline event must not rewind the card to an older review.
  if (prev?.card.last_review && fromSql(prev.card.last_review) > now) {
    const placed = mode === 'placement' && ok ? [...new Set([...p.placed, item.id])] : p.placed;
    return { ...p, placed, records: { ...p.records, [key]: { ...prev, passed: prev.passed || ok } } };
  }
  const day = today(now);
  const eligible = !prev || fromSql(prev.card.due) <= endOfDay(now);
  const gain = ok && (!prev?.passed || eligible) ? (prev?.passed ? 5 : 10) : 0;
  const card = eligible || (!ok && !prev.missed)
    ? review(prev?.card ?? newCard(now), ok, now) : prev.card;
  const placed = mode === 'placement' && ok && !p.placed.includes(item.id) ? [...p.placed, item.id] : p.placed;
  const advancesDay = gain > 0 && day >= p.day;
  const streak = !advancesDay || day === p.day ? p.streak : p.day === addDays(day, -1) ? p.streak + 1 : 1;
  return {
    ...p, placed, xp: p.xp + gain,
    day: advancesDay ? day : p.day,
    daily: advancesDay ? (day === p.day ? p.daily : 0) + 1 : p.daily,
    streak, bestStreak: Math.max(p.bestStreak, streak),
    records: { ...p.records, [key]: { passed: ok || !!prev?.passed, missed: !ok, card } },
  };
}
