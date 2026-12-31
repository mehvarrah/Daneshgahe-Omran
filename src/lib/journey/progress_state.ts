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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

// Keep only the entries the field's own schema accepts, so one unknown or
// legacy entry (e.g. a bookmark for a removed mission) cannot discard the
// rest of the student's study records.
function salvageEntries(
  field: { safeParse: (value: unknown) => { success: boolean } },
  value: unknown, cap: number, keep: 'first' | 'last' = 'first',
) {
  if (!Array.isArray(value)) return undefined;
  const kept = value.filter(entry => field.safeParse([entry]).success);
  if (kept.length <= cap) return kept;
  // Most collections are newest-first; evidence is chronological.
  return keep === 'last' ? kept.slice(kept.length - cap) : kept.slice(0, cap);
}

function salvageStudy(value: unknown): unknown {
  if (!isRecord(value)) return undefined;
  const study: Record<string, unknown> = {};
  const arcadeXp = studySchema.shape.arcadeXp.safeParse(value.arcadeXp);
  if (arcadeXp.success && arcadeXp.data) study.arcadeXp = arcadeXp.data;
  const bookmarks = salvageEntries(studySchema.shape.bookmarks, value.bookmarks, 4096);
  if (bookmarks) study.bookmarks = bookmarks;
  const focus = salvageEntries(studySchema.shape.focus, value.focus, 240);
  if (focus) study.focus = focus;
  const history = salvageEntries(studySchema.shape.history, value.history, 60);
  if (history) study.history = history;
  if (isRecord(value.notebook) && value.notebook.version === 1) {
    const notebookSchema = studySchema.shape.notebook.unwrap();
    const evidence = salvageEntries(notebookSchema.shape.evidence, value.notebook.evidence, 600, 'last');
    const mistakes = salvageEntries(notebookSchema.shape.mistakes, value.notebook.mistakes, 300);
    if (evidence && mistakes) {
      study.notebook = {
        version: 1, evidence, mistakes,
        ...(notebookSchema.shape.lastPlacementAt.safeParse(value.notebook.lastPlacementAt).success
          ? { lastPlacementAt: value.notebook.lastPlacementAt } : {}),
      };
    }
  }
  const motivation = studySchema.shape.motivation.safeParse(value.motivation);
  if (motivation.success && motivation.data) study.motivation = motivation.data;
  const city = studySchema.shape.city.safeParse(value.city);
  if (city.success && city.data) study.city = city.data;
  const mockHistory = salvageEntries(studySchema.shape.mockHistory, value.mockHistory, 60);
  if (mockHistory) study.mockHistory = mockHistory;
  if (Array.isArray(value.mockSeenIds)) {
    const seen = [...new Set(value.mockSeenIds.filter((v): v is string => typeof v === 'string' && v.length > 0 && v.length <= 120))].slice(-3200);
    if (seen.length) study.mockSeenIds = seen;
  }
  const planner = studySchema.shape.planner.safeParse(value.planner);
  if (planner.success && planner.data) study.planner = planner.data;
  return study;
}

// Salvage, never all-or-nothing: unknown/legacy record keys, malformed
// records, unknown placement ids and stale optional fields are dropped while
// every still-valid record survives. Core fields that cannot be invented
// (goal, target, xp, day, daily, streak, examDate) stay strict.
export function validateJourney(data: unknown): Progress | null {
  if (!isRecord(data)) return null;
  const records: Record<string, unknown> = {};
  if (isRecord(data.records)) {
    for (const [key, value] of Object.entries(data.records)) {
      if (!keys.has(key)) continue;
      const record = recordSchema.safeParse(value);
      if (record.success) records[key] = record.data;
    }
  }
  const best: Record<string, unknown> = {};
  if (isRecord(data.best)) {
    for (const goal of ['exam', 'engineer', 'graduate'] as const) {
      const value = data.best[goal];
      if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 5) best[goal] = value;
    }
  }
  const sanitized: Record<string, unknown> = {
    ...data,
    records,
    placed: Array.isArray(data.placed)
      ? [...new Set(data.placed.filter((id): id is string => typeof id === 'string' && placementIds.has(id)))]
      : [],
    best,
  };
  const study = salvageStudy(data.study);
  if (study !== undefined) sanitized.study = study;
  else delete sanitized.study;
  if (typeof data.startAt !== 'string' || !missionIds.includes(data.startAt)) delete sanitized.startAt;
  // An unknown/removed specialty or streak falls back to the schema default.
  if (typeof data.specialty !== 'string' || !(data.specialty in specialties)) delete sanitized.specialty;
  if (typeof data.bestStreak !== 'number' || !Number.isInteger(data.bestStreak)
    || data.bestStreak < 0 || data.bestStreak > 10_000_000) delete sanitized.bestStreak;
  const parsed = progressSchema.safeParse(sanitized);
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
