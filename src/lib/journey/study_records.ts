import { bankQuestionId, validItem } from './mission_catalog.ts';
import { z } from 'zod';
import { focusHistoryLimit, focusRecordSchema, mergeFocus } from './focus.ts';

const MistakeCategorySchema = z.enum([
  'conceptual',
  'calculation',
  'unit',
  'sign',
  'formula_selection',
  'prerequisite',
  'time',
  'unknown',
]);

export const MasteryEvidenceSchema = z.object({
  id: z.string().min(1),
  skillId: z.string().min(1),
  missionId: z.string().min(1),
  itemKey: z.string().min(1),
  ok: z.boolean(),
  hintUsed: z.boolean(),
  elapsedMs: z.number().min(0),
  suspectedGuess: z.boolean(),
  isFreshItem: z.boolean(),
  source: z.enum(['mission', 'placement', 'review', 'interactive', 'transfer', 'sprint']),
  answeredAt: z.string().datetime({ offset: true }),
});

export type MasteryEvidenceRecord = z.infer<typeof MasteryEvidenceSchema>;

export const MistakeEntrySchema = z.object({
  id: z.string().min(1),
  skillId: z.string().min(1),
  missionId: z.string().min(1),
  slot: z.number().int().min(0),
  questionId: z.string().min(1).max(120).optional(),
  prompt: z.string().min(1),
  category: MistakeCategorySchema,
  studentClassified: z.boolean(),
  remedialMissionId: z.string().min(1),
  remedialExerciseId: z.string().optional(),
  lessonUrl: z.string().min(1),
  resolved: z.boolean(),
  createdAt: z.string().datetime({ offset: true }),
  resolvedAt: z.string().datetime({ offset: true }).optional(),
});

export type MistakeNotebookEntry = z.infer<typeof MistakeEntrySchema>;

export const MasteryNotebookStoreSchema = z.object({
  version: z.literal(1),
  evidence: z.array(MasteryEvidenceSchema).max(600),
  mistakes: z.array(MistakeEntrySchema).max(300),
  lastPlacementAt: z.string().datetime({ offset: true }).optional(),
});

export type MasteryNotebookStore = z.infer<typeof MasteryNotebookStoreSchema>;

export const subjectIdSchema = z.enum(['english', 'math', 'solids', 'geotech', 'fluids', 'design']);
export const examYearSchema = z.union([
  z.literal(1405),
  z.literal(1404),
  z.literal(1403),
  z.literal(1402),
  z.literal(1401),
  z.literal(1400),
  z.literal(1399),
  z.literal(1398),
  z.literal(1397),
  z.literal(1396),
  z.literal(1395),
  z.literal(1394),
]);
export const choiceSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);

const attemptRecordSchema = z.object({
  id: z.string().min(1).max(80),
  year: examYearSchema,
  scopeSubjectId: z.union([z.literal('all'), subjectIdSchema]),
  completedAt: z.string().min(4).max(40),
  elapsedSeconds: z.number().int().min(0).max(86400),
  total: z.number().int().min(1).max(200),
  correct: z.number().int().min(0).max(200),
  wrong: z.number().int().min(0).max(200),
  blank: z.number().int().min(0).max(200),
  overallPercent: z.number().min(-34).max(100),
  subjectPercents: z.partialRecord(subjectIdSchema, z.number().min(-34).max(100)),
});

export const historySchema = z.array(attemptRecordSchema).max(60);

const bookmarkSchema = z.object({
  id: z.string().max(120), slot: z.number().int(), questionId: z.string().max(120).optional(),
  saved: z.boolean(), updatedAt: z.number().int().nonnegative(),
}).refine(b => validItem(b.id, b.slot) && bankQuestionId(b.id, b.slot) === b.questionId);
export type BookmarkRecord = z.infer<typeof bookmarkSchema>;

// Keep removals so reconnecting an offline device cannot restore an older save.
export function mergeBookmarks(a: BookmarkRecord[] = [], b: BookmarkRecord[] = []) {
  const byItem = new Map<string, BookmarkRecord>();
  for (const mark of [...a, ...b]) {
    const key = mark.questionId ?? `${mark.id}.${mark.slot}`;
    const prev = byItem.get(key);
    if (!prev || mark.updatedAt > prev.updatedAt || (mark.updatedAt === prev.updatedAt && !mark.saved)) {
      byItem.set(key, mark);
    }
  }
  return [...byItem.values()].sort((x, y) => y.updatedAt - x.updatedAt || x.id.localeCompare(y.id) || x.slot - y.slot);
}

export function toggleBookmark(marks: BookmarkRecord[] = [], item: { id: string; slot: number }, now = Date.now()) {
  const { id, slot } = item;
  const prev = marks.find(m => m.id === id && m.slot === slot);
  return mergeBookmarks(marks, [{ id, slot, questionId: bankQuestionId(id, slot),
    saved: !prev?.saved, updatedAt: Math.max(now, (prev?.updatedAt ?? 0) + 1) }]);
}

// A local arcade save is cumulative. Merge retries by maximum within that
// save, then sum independent saves (other devices or a fresh login).
export const arcadeSourceSchema = z.string().regex(/^[a-z0-9][a-z0-9_-]{7,63}$/i);
const arcadeXpSchema = z.record(arcadeSourceSchema, z.number().int().min(0).max(10_000_000));

export const studySchema = z.object({
  arcadeXp: arcadeXpSchema.optional(),
  bookmarks: z.array(bookmarkSchema).max(4096).optional(),
  focus: z.array(focusRecordSchema).max(focusHistoryLimit).optional(),
  notebook: MasteryNotebookStoreSchema.optional(),
  history: historySchema.optional(),
});
export type StudyRecords = z.infer<typeof studySchema>;

// Independent devices can contribute different events. Never reopen a resolved
// mistake or replace a student's classification with an automatic guess.
export function mergeStudy(a?: StudyRecords, b?: StudyRecords): StudyRecords | undefined {
  if (!a || !b) return a ?? b;
  const left = a.notebook;
  const right = b.notebook;
  const result: StudyRecords = {};
  if (a.arcadeXp || b.arcadeXp) {
    result.arcadeXp = { ...a.arcadeXp };
    for (const [source, xp] of Object.entries(b.arcadeXp ?? {})) {
      result.arcadeXp[source] = Math.max(result.arcadeXp[source] ?? 0, xp);
    }
  }
  if (a.bookmarks || b.bookmarks) result.bookmarks = mergeBookmarks(a.bookmarks, b.bookmarks);
  if (a.focus || b.focus) result.focus = mergeFocus(a.focus, b.focus);
  if (left && right) {
    const evidence = new Map([...left.evidence, ...right.evidence].map(e => [e.id, e]));
    const mistakes = new Map(left.mistakes.map(m => [m.id, m]));
    for (const m of right.mistakes) {
      const prev = mistakes.get(m.id);
      mistakes.set(m.id, {
        ...m,
        ...(prev?.resolved ? { resolved: true, resolvedAt: prev.resolvedAt } : {}),
        ...(prev?.studentClassified && !m.studentClassified
          ? { studentClassified: true, category: prev.category } : {}),
      });
    }
    result.notebook = {
      version: 1,
      evidence: [...evidence.values()].sort((x, y) => x.answeredAt.localeCompare(y.answeredAt)).slice(-600),
      mistakes: [...mistakes.values()].sort((x, y) => y.createdAt.localeCompare(x.createdAt)).slice(0, 300),
      lastPlacementAt: [left.lastPlacementAt, right.lastPlacementAt].sort().reverse().find(Boolean),
    };
  } else if (left || right) result.notebook = left ?? right;
  if (a.history || b.history) {
    const history = new Map([...(b.history ?? []), ...(a.history ?? [])].map(h => [h.id, h]));
    result.history = [...history.values()].sort((x, y) => y.completedAt.localeCompare(x.completedAt)).slice(0, 60);
  }
  return result;
}
