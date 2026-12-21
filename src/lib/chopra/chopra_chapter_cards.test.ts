import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import { CHOPRA_CHAPTER_REGISTRY } from '../../data/faculties/fac07/chopra_tracking_matrix';
import {
  CHOPRA_AUDIO_EPISODES_BY_LESSON_ID,
  CHOPRA_CHAPTER_VISUAL_META,
  filterChopraChapters,
  formatChapterFolio,
  getChapterAudioBadgeInfo,
  getConciseCrossLinks,
  getFacultyShortLabel,
  groupChaptersByPart,
  stripChapterPrefix,
  toPersianDigits,
} from './chopra_chapter_cards';

test('every canonical Chopra chapter & appendix node has visual metadata and KaTeX-safe equations', () => {
  assert.equal(CHOPRA_CHAPTER_REGISTRY.length, 26);

  for (const ch of CHOPRA_CHAPTER_REGISTRY) {
    const meta = CHOPRA_CHAPTER_VISUAL_META[ch.lessonId];
    assert.ok(meta, `Missing visual metadata for ${ch.lessonId}`);
    assert.ok(meta.hookFa.length > 10, `Missing Persian hook for ${ch.lessonId}`);
    assert.ok(meta.hookEn.length > 10, `Missing English hook for ${ch.lessonId}`);

    const strings = [meta.formulaTex, meta.hookFa, meta.hookEn];
    for (const str of strings) {
      const dollarRe = /\$([^$\n]+)\$/g;
      let m: RegExpExecArray | null;
      while ((m = dollarRe.exec(str)) !== null) {
        assert.doesNotThrow(
          () => katex.renderToString(m![1], { throwOnError: true, strict: false }),
          `KaTeX failed for ${ch.lessonId}: ${m[1]}`
        );
      }
      const outsideMath = str.replace(/\$(?:\\.|[^$\n\\])+\$/g, '');
      assert.equal(
        /[A-Za-zωζβρ]_[A-Za-z0-9{]/.test(outsideMath),
        false,
        `Un-delimited underscore math found in ${ch.lessonId}: ${outsideMath}`
      );
    }
  }
});

test('stripChapterPrefix removes redundant chapter and appendix prefixes cleanly', () => {
  assert.equal(
    stripChapterPrefix('فصل ۱: معادلات حرکت، تعریف مسئله و روش‌های حل'),
    'معادلات حرکت، تعریف مسئله و روش‌های حل'
  );
  assert.equal(
    stripChapterPrefix('Ch. 7: Earthquake Response of Inelastic Systems'),
    'Earthquake Response of Inelastic Systems'
  );
  assert.equal(
    stripChapterPrefix('ضمیمه A: روش تحلیل پاسخ در حوزه فرکانس'),
    'روش تحلیل پاسخ در حوزه فرکانس'
  );
  assert.equal(
    stripChapterPrefix('Appendix C & Index: Answers to Selected Problems'),
    'Answers to Selected Problems'
  );
});

test('formatChapterFolio and toPersianDigits format numeric and appendix folios accurately', () => {
  assert.equal(formatChapterFolio(1, true), '۰۱');
  assert.equal(formatChapterFolio(1, false), '01');
  assert.equal(formatChapterFolio(23, true), '۲۳');
  assert.equal(formatChapterFolio('AppA', true), 'A');
  assert.equal(formatChapterFolio('AppC', false), 'C');
  assert.equal(toPersianDigits('23:36'), '۲۳:۳۶');
});

test('audio episode lookup covers Chapters 1–23 and audioOnly filter returns all 23 chapters', () => {
  assert.equal(Object.keys(CHOPRA_AUDIO_EPISODES_BY_LESSON_ID).length, 23);

  const ch7BadgeFa = getChapterAudioBadgeInfo('f7_ch07', 'fa');
  assert.ok(ch7BadgeFa);
  assert.equal(ch7BadgeFa.durationText, '۲۳:۳۶');
  assert.equal(ch7BadgeFa.chapterCount, 7);

  const ch8BadgeFa = getChapterAudioBadgeInfo('f7_ch08', 'fa');
  assert.ok(ch8BadgeFa);
  assert.equal(ch8BadgeFa.durationText, '۲۲:۰۲');
  assert.equal(ch8BadgeFa.chapterCount, 7);

  const ch9BadgeFa = getChapterAudioBadgeInfo('f7_ch09', 'fa');
  assert.ok(ch9BadgeFa);
  assert.equal(ch9BadgeFa.durationText, '۲۸:۲۳');
  assert.equal(ch9BadgeFa.chapterCount, 7);

  const ch23BadgeEn = getChapterAudioBadgeInfo('f7_ch23', 'en');
  assert.ok(ch23BadgeEn);
  assert.equal(ch23BadgeEn.durationText, '14:19');
  assert.equal(ch23BadgeEn.chapterCount, 4);

  assert.equal(getChapterAudioBadgeInfo('f7_app_a', 'fa'), null);

  const audioOnlyList = filterChopraChapters(CHOPRA_CHAPTER_REGISTRY, {
    partFilter: 'all',
    audioOnly: true,
    query: '',
  });
  assert.equal(audioOnlyList.length, 23);
  assert.deepEqual(
    audioOnlyList.map((c) => c.lessonId),
    Array.from({ length: 23 }, (_, i) => `f7_ch${String(i + 1).padStart(2, '0')}`)
  );
});

test('groupChaptersByPart organizes 26 nodes into 4 canonical parts with accurate counts', () => {
  const completed = new Set(['f7_ch01', 'f7_ch02', 'f7_ch10']);
  const groups = groupChaptersByPart(CHOPRA_CHAPTER_REGISTRY, completed);

  assert.equal(groups.length, 4);
  assert.equal(groups[0].meta.id, 'part1_sdof');
  assert.equal(groups[0].chapters.length, 8);
  assert.equal(groups[0].completedCount, 2);
  assert.equal(groups[0].audioCount, 8);

  assert.equal(groups[1].meta.id, 'part2_mdof');
  assert.equal(groups[1].chapters.length, 10);
  assert.equal(groups[1].completedCount, 1);
  assert.equal(groups[1].audioCount, 10);

  assert.equal(groups[2].meta.id, 'part3_buildings');
  assert.equal(groups[2].chapters.length, 5);
  assert.equal(groups[2].audioCount, 5);

  assert.equal(groups[3].meta.id, 'appendices');
  assert.equal(groups[3].chapters.length, 3);
  assert.equal(groups[3].audioCount, 0);
});

test('getConciseCrossLinks deduplicates faculties and getFacultyShortLabel humanizes IDs', () => {
  const ch1 = CHOPRA_CHAPTER_REGISTRY[0];
  const concise = getConciseCrossLinks(ch1.crossFacultyLinks, 2);
  assert.equal(concise.length, 2);
  assert.equal(concise[0].facultyId, 'fac01');
  assert.equal(concise[1].facultyId, 'fac02');
  assert.equal(getFacultyShortLabel('fac02', 'fa'), 'تحلیل سازه و FEM');
  assert.equal(getFacultyShortLabel('fac05', 'en'), 'Concrete');
});

test('chapter search accepts Persian, Arabic and Latin digits and keyboard variants', () => {
  const search = (query: string) =>
    filterChopraChapters(CHOPRA_CHAPTER_REGISTRY, { partFilter: 'all', audioOnly: false, query })
      .map(ch => ch.lessonId);
  for (const query of ['۵', '٥', '05', 'فصل 5', 'Ch. 5', 'chapter 5', 'SD-105']) {
    assert.deepEqual(search(query), ['f7_ch05']);
  }
  assert.ok(search('نيومارك').includes('f7_ch05'));
  assert.ok(search('تفاضل‌مرکزی').includes('f7_ch05'));
});
