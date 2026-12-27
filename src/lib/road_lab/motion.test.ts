import test from 'node:test';
import assert from 'node:assert/strict';
import { MACHINES } from '../../data/faculties/fac04/machines';
import { labelPosition } from './labels';
import { lessons } from './lessons';
import { dig, phaseAt, tip, travel } from './motion';

test('Each studio machine has a bilingual four-step cycle, three distinct parts and a valid exercise', () => {
  assert.deepEqual(Object.keys(lessons).sort(), MACHINES.map((m) => m.id).sort());
  for (const { id } of MACHINES) {
    const { steps, parts, question, answer } = lessons[id];
    assert.equal(steps.length, 4);
    assert.equal(parts.length, 3);
    assert.equal(new Set(parts.map(([name]) => name[0])).size, 3);
    assert.ok(parts[answer]);
    assert.ok([...steps.flat(), ...parts.flat(), question].every(([fa, en]) => fa.trim() && en.trim()));
  }
});

test('Seeking to either end always selects an existing phase', () => {
  assert.deepEqual([-0.1, 0, 0.99, 1, 2, 3, 4, 4.1].map(phaseAt), [0, 0, 0, 1, 2, 3, 3, 3]);
  assert.equal(travel(0), -2);
  assert.equal(travel(4), 2);
});

test('Excavator keeps its bucket curled through lifting and slewing, then releases over the bed', () => {
  assert.equal(dig(0).load, 0);
  assert.equal(dig(2).slew, 0);
  assert.ok(dig(3).slew > 0);
  assert.equal(dig(4).load, 0);
  for (const step of [1, 1.7, 2, 2.8, 3]) {
    assert.equal(dig(step).bucket, dig(1).bucket);
    assert.equal(dig(step).load, 1);
  }
  assert.equal(dig(3.5).slew, dig(3).slew);
  assert.ok(dig(3.5).discharge > 0);
});

test('Truck stops before hoisting, releases only with tailgate open, then lowers', () => {
  for (let i = 0; i <= 100; i++) {
    const { x, tilt, door, discharge } = tip(i / 25);
    if (tilt > 0) assert.equal(x, 0);
    if (discharge > 0 && discharge < 1) assert.ok(door > 0 && tilt > 0);
  }
  assert.deepEqual(tip(4), { x: 0, tilt: 0, door: 0, discharge: 1 });
});

test('Coincident part labels stay tappable beside the camera controls on a narrow phone', () => {
  const occupied = [{ left: 4, top: 4, right: 50, bottom: 182 }];
  for (const [x, y] of [
    [45, 100],
    [45, 100],
    [58, 110],
  ]) {
    const p = labelPosition(x, y, 320, 188, occupied);
    assert.ok(p.x > 72 && p.x <= 298 && p.y >= 22 && p.y <= 166);
    assert.ok(
      occupied.every((r) => p.x - 22 >= r.right || p.x + 22 <= r.left || p.y - 22 >= r.bottom || p.y + 22 <= r.top),
    );
    occupied.push({ left: p.x - 22, right: p.x + 22, top: p.y - 22, bottom: p.y + 22 });
  }
});
