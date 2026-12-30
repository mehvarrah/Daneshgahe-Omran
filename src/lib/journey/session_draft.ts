import { z } from 'zod';
import { examYearSchema, subjectIdSchema } from './study_records';
import { missionIds, validItem } from './mission_catalog';
import { MISTAKE_CATEGORIES, type MistakeCategoryId } from '../../data/journey/journey_mastery_catalog';
import { journeyKey, readJourneyDraft } from '../../platform/storage/journey_sync_store';

const item = z.object({ id: z.string(), slot: z.number().int() }).refine(i => validItem(i.id, i.slot));
const answer = z.object({
  value: z.number(), correct: z.boolean(), gain: z.number(),
  mistakeId: z.string().optional(),
  taggedCategory: z.enum(MISTAKE_CATEGORIES.map(c => c.id) as MistakeCategoryId[]).optional(),
});
const bankPosition = z.object({
  year: examYearSchema,
  subject: z.union([z.literal('all'), subjectIdSchema]),
  page: z.number().int().min(1).max(200),
});
export type BankPosition = z.infer<typeof bankPosition>;

const session = z.object({
  run: z.object({
    mode: z.enum(['lesson', 'review', 'sprint', 'placement']),
    items: z.array(item).min(1).max(200),
    bankPosition: bankPosition.optional(),
    examCourseSubject: subjectIdSchema.optional(),
    fromTopicPractice: z.literal(true).optional(),
    originNodeId: z.string().refine(id => missionIds.includes(id)).optional(),
    originStageIndex: z.number().int().nonnegative().optional(),
  }),
  initialXp: z.number().nonnegative(),
  index: z.number().int().nonnegative(),
  intro: z.boolean(),
  deadline: z.number().int().nonnegative(),
  results: z.record(z.string().regex(/^\d+$/), answer),
  hintUsed: z.boolean(),
  hintStages: z.record(z.string().regex(/^\d+$/), z.number().int().min(0).max(3)).optional(),
  socraticStage: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  pending: z.object({ index: z.number().int(), text: z.string(), choice: z.number().int().optional() }).optional(),
}).refine(s => s.index <= s.run.items.length &&
  Object.keys(s.results).every(k => Number(k) < s.run.items.length));

export type SessionDraft = z.infer<typeof session>;
export const sessionKey = (owner?: string | null) => journeyKey('omran_journey_session_v1', owner);

export function readSession(owner?: string | null): SessionDraft | null {
  const parsed = session.safeParse(readJourneyDraft(sessionKey(owner)));
  return parsed.success ? parsed.data : null;
}

export const placementKey = (owner?: string | null) => journeyKey('omran_journey_placement_v1', owner);

const adaptiveAnswer = z.object({
  skillId: z.string(), questionId: z.string(),
  tier: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  ok: z.boolean(), hintUsed: z.boolean(), elapsedMs: z.number().nonnegative(), suspectedGuess: z.boolean(),
});
const option = z.number().int().min(0).max(3);
const placement = z.object({
  answers: z.array(adaptiveAnswer).max(12),
  selectedOption: option.nullable(),
  hintRevealed: z.boolean(),
  feedback: z.object({ answer: adaptiveAnswer, chosenIndex: option }).nullable(),
});

export function readPlacement(owner?: string | null) {
  const parsed = placement.safeParse(readJourneyDraft(placementKey(owner)));
  return parsed.success ? parsed.data : null;
}
