import { z } from 'zod';
import { journeyKey, readJourneyDraft } from '../../platform/storage/journey_sync_store';
import { removeSafe, saveValidatedJson } from '../../platform/storage/safe_storage';
import { sanitizeSelectionsForDraft } from './custom_exam_draft';
import type { ArshadChoice } from '../../data/arshad/arshad_1264_exams';

/**
 * Last completed custom-exam report card, owner-scoped like the draft.
 * Only the inputs are stored (question ids, selections, per-question time);
 * the report itself is re-graded on restore, so it can never drift from
 * the grading engine. A page reload no longer loses the result.
 */
const choiceSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);

const customExamReportSchema = z.object({
  questionIds: z.array(z.string().min(1)).min(1).max(60),
  selections: z.record(z.string(), choiceSchema),
  perQMs: z.record(z.string(), z.number().nonnegative()),
  negativeMarking: z.boolean(),
  completedAtMs: z.number().int().positive(),
});

export type SavedCustomExamReport = z.infer<typeof customExamReportSchema>;

export const customExamReportKey = (owner?: string | null) =>
  journeyKey('omran_custom_exam_report_v1', owner);

export function readCustomExamReport(owner?: string | null): SavedCustomExamReport | null {
  const parsed = customExamReportSchema.safeParse(
    readJourneyDraft(customExamReportKey(owner))
  );
  return parsed.success ? parsed.data : null;
}

export function saveCustomExamReport(
  input: {
    questionIds: string[];
    selections: Record<string, ArshadChoice | undefined>;
    perQMs: Record<string, number>;
    negativeMarking: boolean;
    completedAtMs?: number;
  },
  owner?: string | null
): boolean {
  const parsed = customExamReportSchema.safeParse({
    questionIds: input.questionIds,
    selections: sanitizeSelectionsForDraft(input.selections),
    perQMs: input.perQMs,
    negativeMarking: input.negativeMarking,
    completedAtMs: input.completedAtMs ?? Date.now(),
  });
  if (!parsed.success) return false;
  return saveValidatedJson(customExamReportKey(owner), parsed.data);
}

export function clearCustomExamReport(owner?: string | null): boolean {
  return removeSafe(customExamReportKey(owner));
}
