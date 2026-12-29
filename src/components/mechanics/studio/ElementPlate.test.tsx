import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { getModuleSpec } from '../../../data/module_specs';
import { buildStoryboardForModule } from '../../../data/lesson_storyboards';
import { resolveSubVariant } from '../../../lib/reader/diagram_subvariant';
import { DirectShearPlate, SpherePlate } from './ElementPlate';

const sphere = getModuleSpec('ch14/m14_01_s000.html');
const shear = getModuleSpec('ch01/m01_03_s000.html');
test('M1.3 loads a shear plane and leaves axial stress in M1.2', () => {
  const axial = getModuleSpec('ch01/m01_02_s000.html');
  assert.equal(resolveSubVariant(shear.diagram, shear.key), 'direct_shear');
  assert.equal(resolveSubVariant(axial.diagram, axial.key), 'axial_basic');
  assert.match(shear.fields[1].formulaStr, /τ/);
  assert.match(axial.fields[1].formulaStr, /σ/);
  assert.equal(shear.fields[1].compute({ P: 12, b: 50, t: 8 }), 30);
  assert.doesNotMatch(JSON.stringify(buildStoryboardForModule(shear)), /σ|axial stress/i);
});
test('M14.1 uses equal membrane stresses and half that stress for outer-surface 3D shear', () => {
  const params = { p: 2, r: 300, t: 10 };
  assert.equal(resolveSubVariant(sphere.diagram, sphere.key), 'spherical_vessel');
  assert.deepEqual(
    sphere.fields.map((f) => f.compute(params)),
    [30, 15],
  );
  assert.equal(getModuleSpec('ch14/m14_02_s000.html').fields[0].compute(params), 60);
  assert.doesNotMatch(JSON.stringify(buildStoryboardForModule(sphere)), /cylind|استوانه|σ_hoop/i);
  const html = renderToStaticMarkup(
    <SpherePlate spec={sphere} p={{ ...params, t: 32 }} phase={1} fa={false} scene="live_lab" />,
  );
  assert.match(html, /Outside thin-wall range/);
});
test('Both special lessons have six scrubbable steps with finite, non-static geometry', () => {
  for (const spec of [sphere, shear]) {
    const slides = buildStoryboardForModule(spec);
    assert.equal(slides.length, 6);
    const Plate = spec === sphere ? SpherePlate : DirectShearPlate;
    for (const scene of slides.map((s) => s.animScene)) {
      for (const prop of ['min', 'max', 'defaultVal'] as const) {
        const p = Object.fromEntries(spec.params.map((x) => [x.key, x[prop]]));
        const frames = [0, 1].map((phase) =>
          renderToStaticMarkup(<Plate spec={spec} p={p} phase={phase} fa={false} scene={scene} />),
        );
        assert.doesNotMatch(frames.join(''), /NaN|undefined|Infinity/);
        assert.notEqual(frames[0], frames[1], scene);
      }
    }
  }
});
