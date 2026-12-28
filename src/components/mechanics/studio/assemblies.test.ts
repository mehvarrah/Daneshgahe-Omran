import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { beamAssembly, jointAssembly } from './assemblies';
import { trussAssembly, stressAssembly, shaftAssembly, deflectionAssembly } from './models';
import { axialAssembly, sectionAssembly, gearAssembly } from './sections';
import type { BuiltAssembly } from '../../mechanics3d/mechanics3d_helpers';
import type { Inputs } from '../../../lib/mechanics/lesson_motion';

const examples: [string, (root: T.Group) => BuiltAssembly, Inputs][] = [
  ['beam', beamAssembly, { P: 60, L: 4, a: 1 }],
  ['double pin', (g) => jointAssembly(g, true), { b: 40, d: 28, t: 10, P: 60 }],
  ['truss', trussAssembly, { P: 24, L: 8, h: 3 }],
  ['stress', stressAssembly, { sx: 80, sy: -20, txy: 40 }],
  ['shaft', shaftAssembly, { L: 1.5, c: 25, angle: 2.6 }],
  ['deflection', deflectionAssembly, { P: 20, simple: 3, cant: 48 }],
  ['gear pair', gearAssembly, { ratio: 3.5, d2: 45 }],
  ['shear', (g) => sectionAssembly(g, true), { b: 100, h: 200, peak: 4 }],
  ['axial', axialAssembly, { P: 30, b: 50, t: 8 }],
];
for (const [name, create, params] of examples) {
  test(name + ' updates in place and rewinds without drift', () => {
    const root = new T.Group(),
      assembly = create(root);
    assert.ok(assembly.inspectables.length > 0);
    function sample(phase: number) {
      assembly.update({
        dt: 0.016,
        params: name === 'truss' ? { ...params, h: 1.8 + 3 * phase } : params,
        simClock: 2 * Math.PI * phase,
        wave: phase,
        lesson: { phase, scene: 'explode_load' },
        explode: 0,
        showStress: true,
        showWire: false,
        isAnimating: true,
      });
      root.updateMatrixWorld(true);
      const values: number[] = [];
      root.traverse((m) => {
        values.push(...m.matrixWorld.elements);
        if (m instanceof T.Mesh || m instanceof T.Line)
          values.push(...m.geometry.getAttribute('position').array);
      });
      assert.ok(values.every(Number.isFinite));
      return values;
    }
    const start = sample(0.15);
    const resources = root.children.map((m) => m.id);
    assert.notDeepEqual(sample(0.74), start);
    assert.deepEqual(sample(0.15), start);
    assert.deepEqual(
      root.children.map((m) => m.id),
      resources,
    );
  });
}
