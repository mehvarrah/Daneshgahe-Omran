import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyse, cremona, ritter, truckLoads } from './analysis';
import { trusses } from './models';

const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-8, `${a} vs ${b}`);

test('ST-105 example, including the closing joint and diagonal reversal', () => {
  const m = trusses.lesson;
  const result = analyse(m, [0, ...m.defaults, 0]);
  close(result.left, 30);
  close(result.right, 24);
  const expected = { AE: -50, AB: 40, BE: 30, EF: -40, BF: 10, BC: 32, CF: 18, CD: 32, DF: -40 };
  assert.equal(result.bars.length, 9);
  result.bars.forEach(b => close(b.force, expected[b.name as keyof typeof expected]));
  assert.deepEqual(result.steps.at(-1)?.solved, []);
  for (const [b, f] of [[36, 10], [18, 0], [0, -10]]) {
    close(analyse(m, [0, b, 18, 0]).bars.find(m => m.name === 'BF')!.force, f);
  }
});

for (const m of Object.values(trusses)) {
  test(m.en + ' • equilibrium, reciprocal and both sides of each section', () => {
    const cases = [[0, ...m.defaults, 0], [0, ...m.defaults.map((_, i) => 7 + 31 * i), 0],
      Array(m.roller + 1).fill(0)];
    for (let i = 0; i <= 40; i++) {
      const loads = truckLoads(m, i / 40, 160);
      const s = analyse(m, loads);
      close(s.total, 160);
      close(s.left, 160 * (1 - i / 40));
      close(s.right, 160 * i / 40);
      if (i === 0 || i === 40) s.bars.forEach(b => close(b.force, 0));
      cases.push(loads);
    }
    for (const loads of cases) {
      const s = analyse(m, loads);
      close(s.residual, 0);
      assert.ok(s.steps.every(step => step.solved.length <= 2));
      const graphic = cremona(s);
      close(graphic.closure, 0);
      graphic.lines.forEach(l => close(l.force, l.bar.force));
      for (const x of m.cuts) {
        const a = ritter(s, x, 'left'), b = ritter(s, x, 'right');
        close(a.error, 0);
        close(b.error, 0);
        a.results.forEach((v, j) => {
          close(v.force, b.results[j].force);
          close(v.point.x, x);
          close(v.dir.x, -b.results[j].dir.x);
          close(v.dir.y, -b.results[j].dir.y);
        });
      }
    }
  });
}

test('invalid loads and singular members cannot silently become zero forces', () => {
  const m = trusses.lesson;
  assert.throws(() => analyse(m, [0, NaN, 0, 0]));
  assert.throws(() => analyse(m, [0, 0]));
  assert.throws(() => analyse({ ...m, nodes: m.nodes.map(n => ({ ...n, y: 0 })) }, [0, 1, 0, 0]));
});

test('ST-105 moving-load lesson reverses BF across the middle panel', () => {
  const m = trusses.lesson;
  for (const [x, pb, pc, force] of [[5, 60, 20, 200 / 9], [6, 40, 40, 0], [7, 20, 60, -200 / 9]]) {
    const s = analyse(m, truckLoads(m, x / m.span, 80));
    close(s.loads[1], pb);
    close(s.loads[2], pc);
    close(s.bars.find(b => b.name === 'BF')!.force, force);
  }
});
