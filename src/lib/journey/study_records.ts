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

export const motivationStudySchema = z.object({
  version: z.literal(1),
  messagesEnabled: z.boolean().default(true),
  streakFreezeTokens: z.number().int().min(0).max(3).default(2),
  restDaysUsed: z.array(z.string().regex(/^\d{4}-\d\d-\d\d$/)).max(60).default([]),
  claimedRewardIds: z.array(z.string().min(1).max(120)).max(500).default([]),
  blueprintPoints: z.number().int().min(0).max(1_000_000).default(20),
  unlockedGearIds: z.array(z.string().min(1).max(80)).max(40).default(['gear_classic_helmet']),
  equippedGearIds: z.array(z.string().min(1).max(80)).max(10).default(['gear_classic_helmet']),
  leagueOptIn: z.boolean().default(false),
  leagueAlias: z.string().max(32).default(''),
  recentConsecutiveErrors: z.number().int().min(0).max(1000).default(0),
});
export type MotivationStudyRecord = z.infer<typeof motivationStudySchema>;

const bridgeDesignStudySchema = z.object({
  topology: z.enum(['beam_only', 'king_post', 'pratt_truss']),
  supportConfig: z.enum(['pin_roller', 'pin_pin', 'roller_roller', 'pin_free']),
  trussHeight_m: z.number().min(0.8).max(4.0),
  deckProfileId: z.enum(['IPE160', 'IPE200', 'IPE240', 'IPE300']),
  chordProfileId: z.enum(['BOX120', 'IPE160', 'IPE200']),
});

const savedBridgeStudySchema = z.object({
  config: bridgeDesignStudySchema,
  maxDisp_mm: z.number().finite().nonnegative(),
  maxStress_MPa: z.number().finite().nonnegative(),
  maxUtilizationPct: z.number().finite().nonnegative(),
  steelMass_kg: z.number().finite().positive(),
  reactionLeft_kN: z.number().finite(),
  reactionRight_kN: z.number().finite(),
  savedAt: z.string().min(1).max(64),
});

export const cityStudySchema = z.object({
  version: z.literal(1),
  savedBridge: savedBridgeStudySchema.nullable().default(null),
  unlockedLandmarkIds: z.array(z.string().min(1).max(80)).max(20).default([]),
  simpleMode: z.boolean().default(false),
});
export type CityStudyRecord = z.infer<typeof cityStudySchema>;

export const mockHistoryRecordSchema = z.object({
  id: z.string().min(1).max(100),
  bookletCode: z.string().min(1).max(32),
  blueprintId: z.enum(['modern_110', 'classic_135', 'half_55', 'subject_focus']),
  sourceMix: z.enum(['balanced_50_50', 'designer_heavy_70_30', 'synthetic_only', 'official_only']),
  focusSubjectId: z.union([z.literal('all'), subjectIdSchema]),
  completedAt: z.string().min(4).max(40),
  elapsedSeconds: z.number().int().min(0).max(86400),
  total: z.number().int().min(1).max(200),
  officialCount: z.number().int().min(0).max(200),
  syntheticCount: z.number().int().min(0).max(200),
  correct: z.number().int().min(0).max(200),
  wrong: z.number().int().min(0).max(200),
  blank: z.number().int().min(0).max(200),
  overallPercent: z.number().min(-34).max(100),
  officialPercent: z.number().min(-34).max(100),
  syntheticPercent: z.number().min(-34).max(100),
  subjectPercents: z.partialRecord(subjectIdSchema, z.number().min(-34).max(100)),
});
export type MockHistoryStudyRecord = z.infer<typeof mockHistoryRecordSchema>;

const plannerLevelSchema = z.enum(['weak', 'mid', 'strong']);
export const plannerStudySchema = z.object({
  version: z.literal(1),
  subdisciplineId: z.enum([
    'structures',
    'earthquake',
    'geotechnical',
    'road',
    'water',
    'construction_mgmt',
    'transport_traffic',
  ]),
  dailyHours: z.number().min(0.5).max(12),
  freeWeekdays: z.array(z.number().int().min(0).max(6)).max(6),
  subjectLevels: z.object({
    english: plannerLevelSchema,
    math: plannerLevelSchema,
    solids: plannerLevelSchema,
    geotech: plannerLevelSchema,
    fluids: plannerLevelSchema,
    design: plannerLevelSchema,
  }),
  targetPercents: z.object({
    english: z.number().min(0).max(100),
    math: z.number().min(0).max(100),
    solids: z.number().min(0).max(100),
    geotech: z.number().min(0).max(100),
    fluids: z.number().min(0).max(100),
    design: z.number().min(0).max(100),
  }),
  missedDays: z.number().int().min(0).max(30),
});
export type PlannerStudyRecord = z.infer<typeof plannerStudySchema>;

export const studySchema = z.object({
  arcadeXp: arcadeXpSchema.optional(),
  bookmarks: z.array(bookmarkSchema).max(4096).optional(),
  focus: z.array(focusRecordSchema).max(focusHistoryLimit).optional(),
  notebook: MasteryNotebookStoreSchema.optional(),
  history: historySchema.optional(),
  motivation: motivationStudySchema.optional(),
  city: cityStudySchema.optional(),
  mockHistory: z.array(mockHistoryRecordSchema).max(60).optional(),
  mockSeenIds: z.array(z.string().min(1).max(120)).max(3200).optional(),
  planner: plannerStudySchema.optional(),
});
export type StudyRecords = z.infer<typeof studySchema>;

function mergeMotivation(a: MotivationStudyRecord, b: MotivationStudyRecord): MotivationStudyRecord {
  const claimedRewardIds = [...new Set([...a.claimedRewardIds, ...b.claimedRewardIds])].slice(0, 500);
  const unlockedGearIds = [...new Set([...a.unlockedGearIds, ...b.unlockedGearIds])].slice(0, 40);
  const restDaysUsed = [...new Set([...a.restDaysUsed, ...b.restDaysUsed])].sort().slice(-60);
  const aSet = new Set(a.unlockedGearIds);
  const bSet = new Set(b.unlockedGearIds);
  const bAddedGear = b.unlockedGearIds.some((id) => !aSet.has(id));
  const aAddedGear = a.unlockedGearIds.some((id) => !bSet.has(id));
  const bClaimedNew = b.claimedRewardIds.some((id) => !a.claimedRewardIds.includes(id));
  let blueprintPoints: number;
  if (bAddedGear && !aAddedGear && !bClaimedNew) {
    blueprintPoints = b.blueprintPoints;
  } else if (aAddedGear && !bAddedGear) {
    blueprintPoints = a.blueprintPoints;
  } else {
    blueprintPoints = Math.max(a.blueprintPoints, b.blueprintPoints);
  }
  return {
    version: 1,
    messagesEnabled: b.messagesEnabled,
    streakFreezeTokens: b.streakFreezeTokens,
    restDaysUsed,
    claimedRewardIds,
    blueprintPoints,
    unlockedGearIds,
    equippedGearIds: b.equippedGearIds.length > 0 ? b.equippedGearIds : a.equippedGearIds,
    leagueOptIn: b.leagueOptIn,
    leagueAlias: b.leagueAlias || a.leagueAlias,
    recentConsecutiveErrors: b.recentConsecutiveErrors,
  };
}

function mergeCity(a: CityStudyRecord, b: CityStudyRecord): CityStudyRecord {
  const unlockedLandmarkIds = [...new Set([...a.unlockedLandmarkIds, ...b.unlockedLandmarkIds])].slice(0, 20);
  let savedBridge = b.savedBridge ?? a.savedBridge;
  if (a.savedBridge && b.savedBridge) {
    savedBridge = b.savedBridge.savedAt >= a.savedBridge.savedAt ? b.savedBridge : a.savedBridge;
  }
  return {
    version: 1,
    savedBridge,
    unlockedLandmarkIds,
    simpleMode: b.simpleMode,
  };
}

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
  if (a.motivation && b.motivation) {
    result.motivation = mergeMotivation(a.motivation, b.motivation);
  } else if (a.motivation || b.motivation) {
    result.motivation = b.motivation ?? a.motivation;
  }
  if (a.city && b.city) {
    result.city = mergeCity(a.city, b.city);
  } else if (a.city || b.city) {
    result.city = b.city ?? a.city;
  }
  if (a.mockHistory || b.mockHistory) {
    const mocks = new Map([...(a.mockHistory ?? []), ...(b.mockHistory ?? [])].map(m => [m.id, m]));
    result.mockHistory = [...mocks.values()].sort((x, y) => y.completedAt.localeCompare(x.completedAt)).slice(0, 60);
  }
  if (a.mockSeenIds || b.mockSeenIds) {
    result.mockSeenIds = [...new Set([...(a.mockSeenIds ?? []), ...(b.mockSeenIds ?? [])])].slice(-3200);
  }
  if (a.planner || b.planner) {
    result.planner = b.planner ?? a.planner;
  }
  return result;
}
