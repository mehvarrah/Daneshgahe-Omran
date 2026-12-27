import { z } from 'zod';
import type { ArshadChoice } from '../../data/arshad/arshad_1264_exams';
import type { ArshadExtractedQuestion } from '../../data/arshad/arshad_1264_q_types';
import { journeyKey, readJourneyDraft } from '../../platform/storage/journey_sync_store';
import { removeSafe, saveValidatedJson } from '../../platform/storage/safe_storage';

const choiceSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);

const customExamDraftSchema = z
  .object({
    questionIds: z.array(z.string().min(1)).min(1).max(60),
    selections: z.record(z.string(), choiceSchema),
    perQMs: z.record(z.string(), z.number().nonnegative()),
    examIdx: z.number().int().nonnegative(),
    startedAtMs: z.number().int().positive(),
    deadlineMs: z.number().int().positive(),
    negativeMarking: z.boolean(),
  })
  .refine((d) => d.examIdx < d.questionIds.length);

export type CustomExamDraft = z.infer<typeof customExamDraftSchema>;

export const customExamDraftKey = (owner?: string | null) =>
  journeyKey('omran_custom_exam_draft_v1', owner);

export function readCustomExamDraft(owner?: string | null): CustomExamDraft | null {
  const parsed = customExamDraftSchema.safeParse(readJourneyDraft(customExamDraftKey(owner)));
  return parsed.success ? parsed.data : null;
}

export function saveCustomExamDraft(draft: CustomExamDraft, owner?: string | null): boolean {
  const parsed = customExamDraftSchema.safeParse(draft);
  if (!parsed.success) return false;
  return saveValidatedJson(customExamDraftKey(owner), parsed.data);
}

export function clearCustomExamDraft(owner?: string | null): boolean {
  return removeSafe(customExamDraftKey(owner));
}

export function sanitizeSelectionsForDraft(
  selections: Record<string, ArshadChoice | undefined>
): Record<string, ArshadChoice> {
  const out: Record<string, ArshadChoice> = {};
  for (const [k, v] of Object.entries(selections)) {
    if (v === 1 || v === 2 || v === 3 || v === 4) out[k] = v;
  }
  return out;
}

export function resolveDraftQuestions(
  draft: CustomExamDraft,
  bank: readonly ArshadExtractedQuestion[]
): ArshadExtractedQuestion[] {
  const byId = new Map(bank.map((q) => [q.id, q] as const));
  const out: ArshadExtractedQuestion[] = [];
  for (const id of draft.questionIds) {
    const q = byId.get(id);
    if (q) out.push(q);
  }
  return out;
}
