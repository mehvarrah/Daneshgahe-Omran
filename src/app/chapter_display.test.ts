import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatBilingual,
  getChapterDisplay,
  getModuleKey,
  getMovieDisplay,
} from './chapter_display';

test('getModuleKey resolves standard keys and preserves ch12 duplicate index mapping', () => {
  assert.equal(getModuleKey('ch01', 'm01_01'), 'ch01/m01_01');
  assert.equal(getModuleKey('ch12', 'm12_14', 13), 'ch12/m12_14_dup');
  assert.equal(getModuleKey('ch12', 'm12_14', 12), 'ch12/m12_14');
});

test('formatBilingual formats fa, en, and bi modes cleanly', () => {
  assert.equal(formatBilingual('fa', 'خانه', 'Home'), 'خانه');
  assert.equal(formatBilingual('en', 'خانه', 'Home'), 'Home');
  assert.equal(formatBilingual('bi', 'خانه', 'Home'), 'خانه · Home');
});

test('getChapterDisplay formats Persian, English, and bilingual chapter headers', () => {
  const sampleChapter = { id: 'ch01', num: 1, title: 'Stress', movies: [] };
  const fa = getChapterDisplay(sampleChapter, 'fa');
  const en = getChapterDisplay(sampleChapter, 'en');
  const bi = getChapterDisplay(sampleChapter, 'bi');

  assert.equal(en.primaryTitle, 'Chapter 1: Stress');
  assert.equal(en.secondaryTitle, '');
  assert.ok(fa.primaryTitle.startsWith('فصل 1:'));
  assert.equal(bi.secondaryTitle, 'Chapter 1: Stress');
});

test('getMovieDisplay repairs duplicate ch12 idx=13 title and maps bilingual fields', () => {
  const brokenMovie = {
    file: 'm12_14',
    title: ':',
    thumb: '',
    category: 'Example',
    comment: 'Raw comment',
  };
  const disp = getMovieDisplay('ch12', brokenMovie, 'bi', 13);
  assert.equal(disp.enTitle, 'M12.14: Stress Element Orientation Sketching');
  assert.ok(disp.faTitle.includes('M12.14'));
  assert.equal(disp.secondaryTitle, disp.enTitle);
});
