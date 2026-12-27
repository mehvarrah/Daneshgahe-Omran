import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../../data/mecmovies.json';
import { buildUniversitySearch, searchUniversity } from './university_search';

const index = buildUniversitySearch(data.chapters);
const search = (query: string) => searchUniversity(index, query);

test('every module code opens just its catalog item, including the repaired M12.14 and appendix', () => {
  for (const { entry } of index) {
    if (entry.target.kind !== 'module') continue;
    assert.deepEqual(search(entry.code).map(item => item.id), [entry.id], entry.code);
  }
  assert.equal(search('m۱.۱')[0].code, 'M1.1');
  assert.equal(search('M۱۲.۱۴')[0].code, 'M12.14');
  assert.deepEqual(search('M1.999'), []);
});

test('direct titles and solver numbers rank ahead of matches in descriptions', () => {
  assert.equal(search('دايره مور')[0].fa, 'دایره مور');
  assert.equal(search('مكانيك خاك')[0].id, 'fac03');
  for (const query of ['قاب ۲بعدی', 'قاب دوبعدی', '2D Frame', '۱۶']) {
    assert.equal(search(query)[0].id, 'calc-frame_2d', query);
  }
  assert.deepEqual(search('  '), []);
});

test('the full set of matches has unique option IDs and retains all three categories', () => {
  const results = search('تیر');
  assert.ok(results.length > 12);
  assert.equal(new Set(index.map(item => item.entry.id)).size, index.length);
  assert.deepEqual(new Set(results.map(item => item.target.kind)), new Set(['faculty', 'calculator', 'module']));
  assert.ok(search('سیالات').some(result => result.id.startsWith('fluid-')));
});
