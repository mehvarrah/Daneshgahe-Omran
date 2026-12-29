import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { CHAPTERS_RICH } from '../../../../data/chapters/chapters_rich';
import { FAC01_STATICS_LESSONS } from '../../../../data/faculties/fac01/fac01_statics_lessons';
import { ConceptPlate } from './ConceptPlate';
import { materialsFrame } from './materials';
import { staticsFrame } from './statics';

const topics = [
  ...Object.values(FAC01_STATICS_LESSONS)
    .filter((lesson) => lesson.facultyId === 'fac01')
    .map((lesson) => lesson.diagramType),
  ...Object.keys(CHAPTERS_RICH),
];
const paint = { steel: 'silver', blue: 'blue', brass: 'orange' };
test('Each CE-100 concept has bilingual, finite and scrubbable geometry including both endpoints', () => {
  assert.equal(new Set(topics).size, 27);
  for (const topic of topics) {
    assert.ok(topic);
    const frames = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const frame = { ...paint, t, topic };
      const scene = topic.startsWith('ch') ? materialsFrame(frame) : staticsFrame(frame);
      assert.ok(scene, topic);
      assert.ok(scene.fa && scene.en && scene.value);
      const html = renderToStaticMarkup(<svg>{scene.art}</svg>);
      assert.doesNotMatch(html + scene.value, /NaN|Infinity|undefined/, topic);
      return html;
    });
    assert.notEqual(frames[0], frames.at(-1), topic);
  }
});
test('Repeated plates reference only their own gradients and expose a labelled range', () => {
  const html = renderToStaticMarkup(
    <>
      <ConceptPlate topic="ch01" lang="bi" />
      <ConceptPlate topic="ch01" lang="en" />
    </>,
  );
  const ids = Array.from(html.matchAll(/ id="([^"]+)"/g), (m) => m[1]);
  assert.equal(ids.length, 6);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, url] of html.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(url));
  assert.equal((html.match(/aria-valuetext=/g) ?? []).length, 2);
});
test('Midspan reactions split a point load equally and rectangular shear vanishes at both faces', () => {
  assert.match(
    staticsFrame({ ...paint, topic: 'equilibrium_beam_fbd', t: 0.5 })!.value,
    /Aᵧ = 20.*Bᵧ = 20 kN/,
  );
  for (const t of [0, 1]) assert.match(materialsFrame({ ...paint, topic: 'ch09', t })!.value, / = 0$/);
});
