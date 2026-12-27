import test from 'node:test';
import assert from 'node:assert/strict';
import { ARSHAD_1264_QUESTIONS } from '../../data/arshad/arshad_1264_questions';
import {
  resolveDraftQuestions,
  sanitizeSelectionsForDraft,
  type CustomExamDraft,
} from './custom_exam_draft';

test('sanitizeSelectionsForDraft strips undefined entries and retains valid 1..4 choices', () => {
  const clean = sanitizeSelectionsForDraft({
    q1: 2,
    q2: undefined,
    q3: 4,
  });
  assert.deepEqual(clean, { q1: 2, q3: 4 });
});

test('resolveDraftQuestions preserves question order and skips unknown IDs', () => {
  const sample = ARSHAD_1264_QUESTIONS.slice(0, 3);
  const draft: CustomExamDraft = {
    questionIds: [sample[2].id, 'missing_id', sample[0].id],
    selections: { [sample[2].id]: 1 },
    perQMs: { [sample[2].id]: 15000 },
    examIdx: 0,
    startedAtMs: 1700000000000,
    deadlineMs: 1700000360000,
    negativeMarking: true,
  };
  const resolved = resolveDraftQuestions(draft, ARSHAD_1264_QUESTIONS);
  assert.equal(resolved.length, 2);
  assert.equal(resolved[0].id, sample[2].id);
  assert.equal(resolved[1].id, sample[0].id);
});
