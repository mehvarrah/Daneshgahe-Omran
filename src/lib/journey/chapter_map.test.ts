import test from 'node:test';
import assert from 'node:assert/strict';
import { initialProgress, recordAnswer } from './progress_state';
import { buildChapterNodes, buildStageMetadataList } from './journey_plan';
import {
  BRANCH_THEMES,
  buildWindingCableGeometry,
  computeChapterMapSummary,
  filterChapterStages,
  findJumpTargetStageIndex,
  nodeMasteryRatio,
  stageCompanionCue,
  windingOffsetFactor,
} from './chapter_map';

test('windingOffsetFactor produces bounded periodic wave offsets in [0, 1]', () => {
  const values = Array.from({ length: 10 }, (_, idx) => windingOffsetFactor(idx));
  for (const v of values) {
    assert.ok(v >= 0 && v <= 1);
  }
  assert.equal(values[0], 0);
  assert.equal(values[2], 1);
  assert.equal(values[4], 0);
  assert.equal(values[0], values[8]);
});

test('buildWindingCableGeometry connects every consecutive medallion center with smooth cubic Beziers', () => {
  const geom = buildWindingCableGeometry(5, 132, 43, 52, 56);
  assert.equal(geom.points.length, 5);
  assert.equal(geom.segments.length, 4);
  assert.equal(geom.points[0].x, 43);
  assert.equal(geom.points[0].y, 56);
  assert.equal(geom.points[2].x, 95);
  assert.equal(geom.points[4].y, 584);
  assert.ok(geom.segments[0].d.startsWith('M 43 56 C '));
  assert.equal(buildWindingCableGeometry(0).segments.length, 0);
});

test('nodeMasteryRatio handles done, partial, and zero-question guards cleanly', () => {
  assert.equal(nodeMasteryRatio({ status: 'done', answeredPassedCount: 0, questionCount: 2 }), 1);
  assert.equal(nodeMasteryRatio({ status: 'current', answeredPassedCount: 1, questionCount: 4 }), 0.25);
  assert.equal(nodeMasteryRatio({ status: 'locked', answeredPassedCount: 0, questionCount: 0 }), 0);
});

test('filterChapterStages filters by branch, status, and Persian/English search query', () => {
  const now = new Date('2026-12-29T12:00:00Z');
  let p = initialProgress('exam', 4);
  p = recordAnswer(p, { id: 'volume', slot: 0 }, false, 'lesson', now);
  const stages = buildStageMetadataList(p, now);

  const reviewOnly = filterChapterStages(stages, 'all', 'review');
  assert.ok(reviewOnly.length >= 1);
  assert.equal(reviewOnly[0].stageIndex, 0);

  const structuresOnly = filterChapterStages(stages, 'structures', 'all');
  assert.ok(structuresOnly.length >= 1);
  assert.ok(structuresOnly.every((s) => s.branchId === 'structures'));

  const mathSearch = filterChapterStages(stages, 'all', 'all', 'ریاضی');
  assert.ok(mathSearch.length >= 1);

  const emptySearch = filterChapterStages(stages, 'all', 'all', 'zzzz_nonexistent_topic');
  assert.equal(emptySearch.length, 0);
});

test('findJumpTargetStageIndex, stageCompanionCue, and computeChapterMapSummary reflect real progress', () => {
  const now = new Date('2026-12-29T12:00:00Z');
  const p = initialProgress('exam', 4);
  const stages = buildStageMetadataList(p, now);
  const jumpIdx = findJumpTargetStageIndex(stages);
  assert.equal(jumpIdx, 0);

  const nodes = buildChapterNodes(p, 0, now);
  const cue = stageCompanionCue(stages[0], nodes);
  assert.ok(cue.image.startsWith('/images/omran-c/'));
  assert.ok(cue.captionFa.length > 0 && cue.captionEn.length > 0);

  const summary = computeChapterMapSummary(stages);
  assert.equal(summary.totalChapters, stages.length);
  assert.equal(summary.builtChapters, 0);
  assert.ok(summary.remainingMinutes > 0);

  for (const s of stages) {
    assert.ok(BRANCH_THEMES[s.branchId], `Missing visual theme for branch ${s.branchId}`);
  }
});
