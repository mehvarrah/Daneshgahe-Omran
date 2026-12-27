import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {
  buildChapterNodes,
  buildDailyRecommendation,
  buildStageMetadataList,
  classifyNodeKind,
  estimateMissionMinutes,
  getAvailableBranchesForTrack,
} from './journey_plan';
import { initialProgress, recordAnswer, missionItems } from './progress';
import { drills } from '../../data/journey/journey_drills';
import { sanitizeUnicodeInLatex } from '../math/katex_latex_engine';

const DAY = new Date('2026-04-20T12:00:00Z');
const LATER = new Date('2026-04-23T12:00:00Z');

test('Phase 1 daily recommendation returns skill, reason, time estimate, and Continue CTA for newcomer', () => {
  const p = initialProgress('engineer', 4);
  const rec = buildDailyRecommendation(p, DAY);
  assert.equal(rec.kind, 'next_mission');
  assert.ok(rec.skillTitle[0].length > 0 && rec.skillTitle[1].length > 0);
  assert.ok(rec.reason[0].length > 0 && rec.reason[1].length > 0);
  assert.ok(rec.estimatedMinutes >= 2);
  assert.equal(rec.ctaLabel[0], 'ادامه');
  assert.equal(rec.ctaLabel[1], 'Continue');
  assert.ok(rec.items.length > 0);
});

test('Phase 1 daily recommendation prioritizes mistakes first, then due reviews', () => {
  let p = initialProgress('engineer', 4);
  const firstMission = missionItems('volume');

  // Record a mistake on slot 1 -> mistakes recommendation must win
  p = recordAnswer(p, firstMission[0], false, 'lesson', DAY);
  const mistakeRec = buildDailyRecommendation(p, DAY);
  assert.equal(mistakeRec.kind, 'mistakes');
  assert.equal(mistakeRec.mode, 'review');
  assert.equal(mistakeRec.missionId, 'volume');
  assert.equal(mistakeRec.ctaLabel[0], 'ادامه');

  // Repair slot 1 -> now after 3 days it becomes due -> due_review must win
  p = recordAnswer(p, firstMission[0], true, 'review', DAY);
  const dueRec = buildDailyRecommendation(p, LATER);
  assert.equal(dueRec.kind, 'due_review');
  assert.equal(dueRec.mode, 'review');
  assert.equal(dueRec.missionId, 'volume');
});

test('Parallel civil engineering branches (soil, water, roads, structures) are never artificially locked behind each other', () => {
  const p = initialProgress('exam', 4);
  const stagesMeta = buildStageMetadataList(p, DAY);
  const branches = getAvailableBranchesForTrack(stagesMeta);

  // Exam track includes foundation, structures, geotech, water, roads, konkoor
  for (const requiredBranch of ['structures', 'geotech', 'water', 'roads', 'konkoor'] as const) {
    assert.ok(
      branches.includes(requiredBranch),
      `Expected branch ${requiredBranch} to appear in exam track`
    );
    const firstStageOfBranch = stagesMeta.find((s) => s.branchId === requiredBranch);
    assert.ok(firstStageOfBranch, `Missing stage for branch ${requiredBranch}`);
    assert.equal(firstStageOfBranch.parallel, true);

    const nodes = buildChapterNodes(p, firstStageOfBranch.stageIndex, DAY);
    assert.ok(nodes.length > 0);
    assert.equal(
      nodes[0].clickable,
      true,
      `First mission of parallel branch ${requiredBranch} must be directly open`
    );
    assert.notEqual(nodes[0].status, 'locked');
  }
});

test('Node kind classification produces all 5 typed pedagogical kinds', () => {
  assert.equal(classifyNodeKind('f1_vectors', 0, 5, true), 'review');
  assert.equal(classifyNodeKind('volume', 0, 5, false), 'lab');
  assert.equal(classifyNodeKind('f1_vectors', 0, 5, false), 'practice');
  assert.equal(classifyNodeKind('f1_vectors', 4, 5, false), 'challenge');
  assert.equal(classifyNodeKind('k1405_solids', 0, 6, false), 'challenge');
  assert.equal(classifyNodeKind('f10_cpm_pert', 0, 3, false), 'lesson');
});

test('Estimate minutes stays bounded and realistic across modes', () => {
  assert.equal(estimateMissionMinutes('volume', 'lesson'), 4);
  assert.equal(estimateMissionMinutes('volume', 'sprint'), 5);
  assert.equal(estimateMissionMinutes('volume', 'placement'), 3);
  assert.ok(estimateMissionMinutes('k1405_solids', 'lesson') >= 10);
});

test('KaTeX sanitizer fixes compound SI units inside \\text{...} and all journey drills render cleanly', () => {
  const samples = [
    String.raw`q = 40\,\text{kN\cdot m/m}`,
    String.raw`\mu = 0.008\,\text{N\cdot s/m}^2`,
    String.raw`M_u = 180\,\text{kN\cdot m}`,
  ];
  for (const raw of samples) {
    const clean = sanitizeUnicodeInLatex(raw);
    const html = katex.renderToString(clean, { throwOnError: true, strict: 'ignore' });
    assert.ok(html.includes('katex'), `Expected KaTeX HTML for ${raw}`);
  }

  for (const [id, drill] of Object.entries(drills)) {
    const matches = [...drill.example.matchAll(/\$([^$]+)\$/g)];
    assert.ok(matches.length > 0, `Drill ${id} example should use explicit LaTeX delimiters`);
    for (const m of matches) {
      const clean = sanitizeUnicodeInLatex(m[1]);
      const html = katex.renderToString(clean, { throwOnError: true, strict: 'ignore' });
      assert.ok(html.includes('katex'), `Drill ${id} failed KaTeX render`);
    }
  }
});
