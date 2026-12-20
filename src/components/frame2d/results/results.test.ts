import test from 'node:test';
import assert from 'node:assert/strict';
import { FRAME_2D_PRESETS, solveFrame2D, type FrameModel } from '../../../lib/structural/frame2d_engine';
import { frameCheck } from '../../../lib/structural/frame2d_checks';
import {
  generateFrame2DReportHtml,
  generateFrame2DReportMarkdown,
} from '../../../lib/structural/frame2d_report';
import { scaleAllModelLoads } from '../../../lib/structural/frame2d_utils';
import { recordEdit } from '../model/history';
import { captureReference, comparePeak, metrics, peakText } from './comparison';
import { findModelIssue } from './modelIssues';

const portal = FRAME_2D_PRESETS[0];
const solved = solveFrame2D(portal);

test('All presets have independent external restraints and pass the first-order residual checks', () => {
  for (const model of FRAME_2D_PRESETS) {
    assert.equal(findModelIssue(model), null, model.id);
    assert.equal(frameCheck(solveFrame2D(model)), 'balanced', model.id);
  }
});

test('Scaling the portal loads doubles all peaks without altering the reference and can be undone', () => {
  const ref = captureReference(portal, solved);
  assert.ok(ref);
  const history = recordEdit({ items: [portal], idx: 0 }, (m) => scaleAllModelLoads(m, 2));
  const doubled = solveFrame2D(history.items[1]);
  for (const { key } of metrics) {
    const { delta, percent } = comparePeak(ref.peaks[key], doubled[key]);
    assert.ok(Math.abs(delta - solved[key]) < 1e-7);
    assert.ok(percent !== null && Math.abs(percent - 100) < 1e-7);
    assert.equal(peakText(percent, true, 1), '+100');
  }
  const restored = recordEdit(history, () => ref.model);
  assert.equal(restored.idx, 2);
  assert.equal(restored.items[restored.idx], portal);
  assert.equal(restored.items[restored.idx - 1], history.items[1]);
});

test('Comparison handles negative changes, tiny nonzero results and a zero reference', () => {
  assert.deepEqual(comparePeak(100, 25), { delta: -75, percent: -75 });
  assert.deepEqual(comparePeak(0, 3), { delta: 3, percent: null });
  assert.deepEqual(comparePeak(1e-12, 0), { delta: 0, percent: null });
  assert.equal(peakText(-1e-13, true), '0');
  assert.equal(peakText(0.0004), '4.0e-4');
});

test('Residual checks include moment and both forces, independent of solver success', () => {
  for (const key of ['sumFxResidual_kN', 'sumFyResidual_kN', 'sumMzResidual_kNm']) {
    const review = { ...solved, [key]: -1e-6 };
    assert.equal(frameCheck(review), 'review');
    assert.equal(captureReference(portal, review), null);
    assert.equal(frameCheck({ ...solved, [key]: Number.NaN }), 'invalid');
    assert.match(generateFrame2DReportMarkdown(portal, review, 'en'), /Check equilibrium residuals/);
  }
});

test('Convergence and equilibrium are separate in P-Δ reports and comparisons', () => {
  const model: FrameModel = { ...portal, analysisMode: 'p_delta' };
  const result = solveFrame2D(model);
  assert.equal(frameCheck(result), 'converged');
  assert.ok(captureReference(model, result));
  const unconverged = { ...result, analysisScope: { ...result.analysisScope, pDeltaConverged: false } };
  assert.equal(frameCheck(unconverged), 'unconverged');
  assert.equal(captureReference(model, unconverged), null);
  const html = generateFrame2DReportHtml(model, unconverged, 'en');
  assert.match(html, /did not converge/);
  assert.match(html, /ΣMz=.+ kN·m/);
  assert.doesNotMatch(generateFrame2DReportMarkdown(model, unconverged, 'en'), /Equilibrium Satisfied/);
});

function beam(): FrameModel {
  return {
    ...portal,
    nodes: portal.nodes.slice(1, 3).map((n, i) => ({ ...n, support: i ? 'roller_y' : 'pin' })),
    members: [portal.members[1]],
  };
}

test('Hints distinguish missing supports, parallel reactions and rotation around a pin', () => {
  const m = beam();
  assert.equal(findModelIssue(m), null);
  m.nodes[1].supportAngleDeg = 90;
  assert.equal(findModelIssue(m)?.kind, 'rotation');
  m.nodes[0].support = 'roller_x';
  assert.equal(findModelIssue(m)?.kind, 'translation');
  m.nodes.forEach((n) => (n.support = 'free'));
  assert.equal(findModelIssue(m)?.kind, 'unsupported');
  const fail = solveFrame2D(m);
  assert.equal(frameCheck(fail), 'failed');
  assert.equal(captureReference(m, fail), null);
  assert.doesNotMatch(generateFrame2DReportHtml(m, fail, 'en'), /Equilibrium Residuals:/);
});

test('Supports account for local springs, a shifted origin and end releases', () => {
  const m = beam();
  m.nodes[0].x += 2;
  m.nodes[1].support = 'spring';
  m.nodes[1].springKy_kNm = 2000;
  assert.equal(findModelIssue(m), null);
  m.nodes[1].springKy_kNm = 0;
  m.nodes[0].springKrz_kNmRad = 200;
  assert.equal(findModelIssue(m), null);
  m.members = [{ ...m.members[0], releaseStart: true }];
  assert.equal(findModelIssue(m)?.kind, 'rotation');
});

test('Hints locate the unsupported part of a disconnected model and isolated nodes', () => {
  const m = beam();
  assert.equal(findModelIssue({ ...m, members: [] })?.kind, 'empty');
  m.nodes.push({ ...m.nodes[0], id: 'p', support: 'free' });
  assert.equal(findModelIssue(m)?.kind, 'isolated');
  m.nodes.push({ ...m.nodes[1], id: 'q', support: 'free' });
  m.members.push({ ...m.members[0], id: 'pq', startId: 'p', endId: 'q' });
  assert.equal(findModelIssue(m)?.kind, 'unsupported');
  assert.equal(findModelIssue(m)?.node?.id, 'p');
});
