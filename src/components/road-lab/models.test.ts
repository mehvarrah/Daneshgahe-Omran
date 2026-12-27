import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Vector3 } from 'three';
import { disposeThreeTree } from '../../platform/webgl/webgl_lifecycle';
import { batch } from './parts';
import { excavator, dumpTruck } from './earthwork';
import { dozer, grader, roller } from './grading';
import { mill, paver } from './paving';

for (const build of [excavator, dumpTruck, dozer, grader, roller, paver, mill]) {
  test(build.name + ' can scrub backwards with attached, repeatable 3D part positions', () => {
    const root = new Group();
    const model = build(root);
    batch(root);
    assert.equal(model.pins.length, 3);
    const at = (step: number) => {
      model.pose(step);
      root.updateMatrixWorld(true);
      const points = model.pins.map((pin) => pin.getWorldPosition(new Vector3()).toArray());
      assert.ok(points.flat().every(Number.isFinite));
      assert.equal(new Set(points.map((p) => p.join())).size, 3);
      return points;
    };
    const middle = at(2.5);
    assert.notDeepEqual(at(0), middle);
    for (const step of [0.5, 1, 2, 3.5, 4]) at(step);
    assert.deepEqual(at(2.5), middle);
    disposeThreeTree(root);
  });
}
