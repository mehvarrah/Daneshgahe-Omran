import assert from 'node:assert/strict';
import test from 'node:test';
import { customExamReportKey } from './custom_exam_report';
import { customExamDraftKey } from './custom_exam_draft';

test('saved report uses its own owner-scoped key, separate from the draft', () => {
  assert.notEqual(customExamReportKey('user-a'), customExamDraftKey('user-a'));
  assert.notEqual(customExamReportKey('user-a'), customExamReportKey('user-b'));
  assert.ok(customExamReportKey(null).includes('omran_custom_exam_report_v1'));
});
