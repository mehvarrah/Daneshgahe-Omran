import { sectionProfile } from '../../data/chapters/section_profile';
import test from 'node:test';
import assert from 'node:assert/strict';
import { MODULE_SPECS } from '../../data/module_specs';
import {
  advanceLesson,
  beamAt,
  constrainInputs,
  deflectionShape,
  gearMotion,
  modelInputs,
  pinAreas,
  rotatePlane,
} from './lesson_motion';
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-7, `${a} ≠ ${b}`);

test('point load stays on the span and V jumps by P while M is continuous', () => {
  const spec = MODULE_SPECS['ch07/m07_01_s000.html'];
  const p = constrainInputs(spec, { L: 3, a: 5, P: 60 });
  assert.equal(p.a, 2.5);
  const before = beamAt(p, p.a / p.L - 1e-10),
    at = beamAt(p, p.a / p.L);
  near(at.left + at.right, p.P);
  near(at.right * p.L, p.P * p.a);
  near(before.shear - at.shear, p.P);
  near(before.moment, at.moment);
  near(at.moment, at.peak);
  near(beamAt(p, 0).moment, 0);
  near(beamAt(p, 1).moment, 0);
});
test('pin cut areas agree with the exercise for both connections', () => {
  for (const s of Object.values(MODULE_SPECS).filter((m) =>
    ['pin_clevis', 'double_shear'].includes(m.diagram),
  )) {
    const p = { P: 45, b: 60, t: 10, d: 16 };
    const a = pinAreas(p, s.diagram === 'double_shear');
    [a.gross, a.net, a.shear, a.bearing].forEach((area, i) =>
      near(s.fields[i].compute(p), (p.P * 1000) / area),
    );
  }
});
test('Mohr rotation preserves mean and radius and exchanges faces at 90 degrees', () => {
  for (const angle of [0, 0.5, 1.7, Math.PI]) {
    const { normal, shear, other } = rotatePlane(80, -20, 40, angle);
    near(normal + other, 60);
    near((normal - 30) ** 2 + shear ** 2, 50 ** 2 + 40 ** 2);
  }
  const half = rotatePlane(80, -20, 40, Math.PI / 2);
  near(half.normal, -20);
  near(half.shear, -40);
  near(rotatePlane(1, 1, 0, 1.3).r, 0);
});
test('deflection boundary conditions, neutral axis, edge shear and ideal gear kinematics', () => {
  const rect = sectionProfile({ b: 100, h: 200 }, 'rect');
  const sectionRatio = (u: number, shear: boolean) => rect.ratio((1 + u) * 100, shear);
  for (const x of [0, 1]) {
    near(deflectionShape(x, false), 0);
    near(sectionRatio(2 * x - 1, true), 0);
  }
  near(deflectionShape(0.5, false), 1);
  near(deflectionShape(1, true), 1);
  near(deflectionShape(0, true), 0);
  near(sectionRatio(0, true), 1);
  near(sectionRatio(0, false), 0);
  for (const ratio of [1.5, 2, 2.5, 3, 3.5, 4]) {
    const { input, output, driver, driven } = gearMotion(ratio, 0.3);
    near(driven / driver, ratio);
    near(input * driver + output * driven, 0);
  }
});
test('one shot, chained playback and final slide stop at the right boundary', () => {
  near(advanceLesson(0.25, 1, 1.5, false, false).time, 0.5);
  assert.deepEqual(advanceLesson(0.95, 0.6, 1, true, false), { time: 0, advance: true, playing: true });
  for (const [auto, last] of [
    [false, false],
    [true, true],
  ])
    assert.deepEqual(advanceLesson(0.95, 0.6, 1, auto, last), { time: 1, advance: false, playing: false });
});
test('all catalog inputs supplied to the drawing and model remain finite at their limits', () => {
  for (const s of Object.values(MODULE_SPECS)) {
    for (const level of ['min', 'max', 'defaultVal'] as const) {
      const p = constrainInputs(s, Object.fromEntries(s.params.map((k) => [k.key, k[level]])));
      assert.ok(Object.values(modelInputs(s, p)).every(Number.isFinite), s.key);
    }
  }
});
test('I, T and U sections use the actual centroid and thickness in the drawing and exercise', () => {
  const p = { M: 25, V: 60, b: 100, h: 200, tw: 10, tf: 16 };
  const beam = sectionProfile(p, 'I');
  const expected = (100 * 200 ** 3 - 90 * 168 ** 3) / 12;
  near(beam.I, expected);
  near(beam.centroid, 100);
  near(beam.ratio(100, false), 0);
  near(beam.ratio(100, true), 1);
  near(beam.ratio(184, true, 10), 10 * beam.ratio(184, true, 100));
  const fields = MODULE_SPECS['ch08/m08_03_s000.html'].fields;
  near(fields[0].compute(p) * 1e6, expected);
  near(fields[1].compute(p), (25e6 * 100) / expected);
  for (const shape of ['T', 'U'] as const) {
    const model = sectionProfile(p, shape);
    near(model.ratio(model.centroid, false), 0);
    near(model.ratio(200, true), 0);
    near(model.ratio(0, true), 0);
    assert.equal(model.centroid > 100, shape === 'T');
  }
});
