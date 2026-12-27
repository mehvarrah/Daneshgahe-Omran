import test from 'node:test';
import assert from 'node:assert/strict';
import { BoundedCache } from './math_cache';
import { expressionToLatex, splitFormulaClauses } from '../../components/lesson/TextbookMath';

test('BoundedCache enforces LRU eviction cap and tracks hits/misses', () => {
  const cache = new BoundedCache<string>(3);
  assert.equal(cache.get('a'), undefined);
  assert.equal(cache.misses, 1);

  cache.set('a', '1');
  cache.set('b', '2');
  cache.set('c', '3');
  assert.equal(cache.size, 3);

  // Touch 'a' so 'b' becomes least-recently-used
  assert.equal(cache.get('a'), '1');
  assert.equal(cache.hits, 1);

  // Adding 'd' evicts 'b'
  cache.set('d', '4');
  assert.equal(cache.size, 3);
  assert.equal(cache.has('b'), false);
  assert.equal(cache.has('a'), true);
  assert.equal(cache.has('c'), true);
  assert.equal(cache.has('d'), true);
});

test('expressionToLatex returns identical LaTeX on repeated cached calls', () => {
  const first = expressionToLatex('σ_x = P / A');
  const second = expressionToLatex('σ_x = P / A');
  assert.equal(first, second);
  assert.ok(first.includes('\\sigma'));
  assert.ok(first.includes('\\dfrac'));

  const latexDirect = expressionToLatex('$\\tau_{xy} = \\frac{VQ}{It}$');
  assert.equal(latexDirect, '\\tau_{xy} = \\frac{VQ}{It}');
});

test('splitFormulaClauses splits comma-separated engineering equations accurately', () => {
  const clauses = splitFormulaClauses('σ = P/A , ε = ΔL/L_0 , E = σ/ε');
  assert.deepEqual(clauses, ['σ = P/A', 'ε = ΔL/L_0', 'E = σ/ε']);
});
