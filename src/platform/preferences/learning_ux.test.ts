import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  matchesSearchQuery,
  normalizeSearchText,
  tokenizeSearchQuery,
} from '../i18n/search_normalize';
import { validateProgressBackup } from '../storage/safe_storage';

function walkTsxFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkTsxFiles(full, out);
    else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) out.push(full);
  }
  return out;
}

test('normalizeSearchText unifies Persian/Arabic letters, ZWNJ, diacritics, and numerals', () => {
  assert.equal(normalizeSearchText('بتن‌آرمه'), 'بتن ارمه');
  assert.equal(normalizeSearchText('بتن ارمه'), 'بتن ارمه');
  assert.equal(normalizeSearchText('تير و برش'), normalizeSearchText('تیر و برش'));
  assert.equal(normalizeSearchText('كمانش ستون'), normalizeSearchText('کمانش ستون'));
  assert.equal(normalizeSearchText('CE-۵۰۰ / M۱.۱'), 'ce 500 m1 1');
  assert.deepEqual(tokenizeSearchQuery('  بتن‌آرمه   ۵۰۰ '), ['بتن', 'ارمه', '500']);
});

test('matchesSearchQuery supports multi-token bilingual queries across ZWNJ and digit variations', () => {
  assert.equal(
    matchesSearchQuery('بتن ارمه ۵۰۰', ['CE-500', 'مهندسی بتن و بتن‌آرمه', 'Concrete']),
    true
  );
  assert.equal(
    matchesSearchQuery('تير خمش', ['تحلیل تیر و لنگر خمشی', 'Beam Bending']),
    true
  );
  assert.equal(
    matchesSearchQuery('mohr 2d', ['Mohr Circle & 2D Stress Transformation']),
    true
  );
  assert.equal(
    matchesSearchQuery('بتن زلزله', ['مهندسی بتن و بتن‌آرمه']),
    false
  );
  assert.equal(matchesSearchQuery('   ', ['anything']), false);
});

test('validateProgressBackup supports legacy v1 payloads and full-fidelity lesson/note backups safely', () => {
  // 1. Legacy v1 backup without lesson fields remains valid
  const legacy = validateProgressBackup(
    JSON.stringify({
      schemaVersion: 1,
      exportedAt: '2026-01-01T00:00:00.000Z',
      completedIds: ['ch01/m01_01', 'ch01/m01_01'],
      savedIds: ['ch02/m02_03'],
      solvedProblems: ['p1'],
      examHistory: [],
    })
  );
  assert.ok(legacy);
  assert.deepEqual(legacy.completedIds, ['ch01/m01_01']);
  assert.deepEqual(legacy.savedIds, ['ch02/m02_03']);
  assert.equal(legacy.completedLessonIds, undefined);

  // 2. Full v1 backup with university lessons, bookmarks, notes, lastLesson, mathMastery, readerBookmarks
  const full = validateProgressBackup(
    JSON.stringify({
      schemaVersion: 1,
      exportedAt: '2026-12-19T06:00:00.000Z',
      completedIds: ['ch01/m01_01'],
      savedIds: ['ch01/m01_02'],
      solvedProblems: [],
      examHistory: [],
      completedLessonIds: ['f5_beams_flexure', 'f1_trusses', 'f5_beams_flexure'],
      lessonBookmarks: ['f5_beams_flexure'],
      lessonNotes: {
        f5_beams_flexure: 'Check ACI 318-19 strain limit 0.005',
        __proto__: 'malicious',
        constructor: 'bad',
        emptyNote: '   ',
      },
      lastLesson: { facultyId: 'fac05', lessonId: 'f5_beams_flexure' },
      mathMastery: { placementScore: 8, placementTotal: 10 },
      readerBookmarks: [{ id: 'rb1', docId: 'doc1', ratio: 0.4 }],
      englishState: { xp: 120 },
    })
  );
  assert.ok(full);
  assert.deepEqual(full.completedLessonIds, ['f5_beams_flexure', 'f1_trusses']);
  assert.deepEqual(full.lessonBookmarks, ['f5_beams_flexure']);
  assert.deepEqual(full.lessonNotes, {
    f5_beams_flexure: 'Check ACI 318-19 strain limit 0.005',
  });
  assert.equal(Object.prototype.hasOwnProperty.call(full.lessonNotes, '__proto__'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(full.lessonNotes, 'constructor'), false);
  assert.deepEqual(full.lastLesson, { facultyId: 'fac05', lessonId: 'f5_beams_flexure' });
  assert.deepEqual(full.mathMastery, { placementScore: 8, placementTotal: 10 });
  assert.equal(full.readerBookmarks?.length, 1);

  // 3. Invalid schemaVersion or non-object payloads are rejected
  assert.equal(validateProgressBackup('[]'), null);
  assert.equal(validateProgressBackup('{"schemaVersion":2}'), null);
  assert.equal(validateProgressBackup('not-json'), null);
});

test('no formula container uses left-clipping flex justify-center overflow-x-auto classes', () => {
  const files = walkTsxFiles(path.resolve('src'));
  const badPattern = /\b(?:flex\s+justify-center\s+overflow-x-auto|overflow-x-auto\s+flex\s+justify-center)\b/;
  const offenders: string[] = [];
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    if (badPattern.test(content)) {
      offenders.push(path.relative(process.cwd(), file));
    }
  }
  assert.deepEqual(
    offenders,
    [],
    `Found left-clipping formula containers (use .formula-scroll-box instead): ${offenders.join(', ')}`
  );

  const css = fs.readFileSync(path.resolve('src/index.css'), 'utf8');
  assert.ok(css.includes('.formula-scroll-box'), 'src/index.css must define .formula-scroll-box');
  assert.ok(css.includes('.table-scroll-box'), 'src/index.css must define .table-scroll-box');
});
