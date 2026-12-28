import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene, Mesh, InstancedMesh } from 'three';
import { disposeThreeTree } from '../../platform/webgl/webgl_lifecycle';
import { stations } from '../../lib/asphalt_lab/plant';
import { buildPlant, views, anchors } from './model';
import { details } from './interiors';
import { course } from './course';

test('each tour stop has a pickable model, bilingual labels and a repeatable animation', () => {
  const scene = new Scene();
  const model = buildPlant(scene);
  assert.deepEqual(
    model.units.map((p) => p.name),
    stations,
  );
  const state = (time: number) => {
    model.tick(time);
    scene.updateMatrixWorld(true);
    return model.units.map((part) => {
      const transforms: number[] = [];
      part.traverseVisible((node) => {
        if (node instanceof Mesh) transforms.push(...node.matrixWorld.elements);
        if (node instanceof InstancedMesh)
          transforms.push(...node.instanceMatrix.array.subarray(0, node.count * 16));
      });
      assert.ok(transforms.length && transforms.every(Number.isFinite));
      return transforms;
    });
  };
  model.section(false);
  const closed = state(1);
  model.section(true);
  const open = state(1);
  assert.notDeepEqual(open, closed);
  const spray = state(3.2);
  const later = state(7.5);
  assert.deepEqual(state(1), open);
  stations.forEach((s, i) => {
    assert.notDeepEqual(open[i], s === 'binder' ? spray[i] : later[i], s);
    model.section(true, s);
    assert.ok(model.units[i].visible);
    assert.ok(model.units.filter((unit) => unit.visible).length <= 2);
    assert.ok([...views[s].target, ...anchors[s]].every(Number.isFinite));
    assert.ok(course[s].body.every(Boolean));
    assert.equal(details[s].length, 3);
    for (const d of details[s]) {
      assert.ok([...d.name, ...d.role].every(Boolean));
      assert.ok(d.at.every(Number.isFinite));
    }
  });
  model.section(false);
  assert.deepEqual(state(1), closed);
  disposeThreeTree(scene);
});
