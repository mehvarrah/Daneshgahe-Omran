import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { MODULE_SPECS } from '../../../data/module_specs';
import { ProblemFigure } from './ProblemFigure';

test('Every exercise keeps its graphic but omits solved quantities until a solution is shown', () => {
  const specs = Object.values(MODULE_SPECS);
  assert.equal(specs.length, 164);
  for (const spec of specs) {
    const p = Object.fromEntries(spec.params.map(x => [x.key, x.defaultVal]));
    for (const reveal of [false, true]) {
      const html = renderToStaticMarkup(<ProblemFigure spec={spec} p={p} lang="fa" reveal={reveal} />);
      assert.match(html, /<svg/, spec.key);
      assert.doesNotMatch(html, /NaN|undefined|Infinity/, spec.key);
      const labels = html.replace(/<[^>]+>/g, '');
      if (!reveal) {
        assert.doesNotMatch(labels.replace(`p = ${p.p} MPa`, ''), /MPa|mm²|kN·m|τmax|σmax/, spec.key);
        if (html.includes('me-legacy')) assert.equal(labels, '', spec.key);
      } else if (spec.key.includes('m01_03') || spec.key.includes('m14_01')) {
        assert.match(labels, /MPa/, spec.key);
      }
    }
  }
});
