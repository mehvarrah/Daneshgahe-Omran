import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_READER_SETTINGS,
  READER_FONTS,
  READER_PALETTES,
  buildFluidFontSizeCss,
  clampColumnWidth,
  clampFontSize,
  clampLineHeight,
  clampParagraphSpacing,
  contrastRatio,
  countAcademicWords,
  createReaderBookmark,
  deleteReaderBookmark,
  estimateReadingMetrics,
  evaluateContrast,
  formatSessionTimer,
  getDefaultSettingsForLang,
  loadAllDocumentProgress,
  loadReaderBookmarks,
  loadReaderSettings,
  readableReaderInk,
  resolveReaderPalette,
  resolveReaderTheme,
  sanitizeHexColor,
  validateReaderSettings,
} from './reader_mode_engine';

test('All three calibrated themes (Light, Sepia, Dark) meet WCAG 2.2 AAA for body text and AA+ for muted/accent', () => {
  for (const themeKey of ['light', 'sepia', 'dark'] as const) {
    const p = READER_PALETTES[themeKey];
    const bodyEval = evaluateContrast(p.ink, p.bg);
    const mutedEval = evaluateContrast(p.muted, p.bg);
    const accentEval = evaluateContrast(p.accent, p.bg);
    const surfaceBodyEval = evaluateContrast(p.ink, p.surface);

    assert.ok(
      bodyEval.passesAAA,
      `${themeKey} body ink contrast (${bodyEval.ratio}:1) must pass WCAG AAA (>= 7:1)`
    );
    assert.ok(
      mutedEval.passesAA,
      `${themeKey} muted text contrast (${mutedEval.ratio}:1) must pass WCAG AA (>= 4.5:1)`
    );
    assert.ok(
      accentEval.passesAA,
      `${themeKey} accent contrast (${accentEval.ratio}:1) must pass WCAG AA (>= 4.5:1)`
    );
    assert.ok(
      surfaceBodyEval.passesAAA,
      `${themeKey} ink on surface (${surfaceBodyEval.ratio}:1) must pass WCAG AAA (>= 7:1)`
    );
  }
});

test('WCAG 2.2 contrast evaluator accurately distinguishes passing and failing custom pairs', () => {
  assert.ok(contrastRatio('#000000', '#FFFFFF') >= 20.9);
  const lowContrast = evaluateContrast('#9CA3AF', '#FAF9F5');
  assert.equal(lowContrast.passesAA, false);
  assert.equal(lowContrast.level, 'Fail');

  const aaPair = evaluateContrast('#4B5563', '#FFFFFF');
  assert.equal(aaPair.passesAA, true);

  assert.equal(sanitizeHexColor('#abc', '#000000'), '#AABBCC');
  assert.equal(sanitizeHexColor('not-a-color', '#123456'), '#123456');
});

test('Typography clamping and fluid CSS clamp() generation stay within safe reading bounds', () => {
  assert.equal(clampFontSize(8), 14);
  assert.equal(clampFontSize(48), 32);
  assert.equal(clampFontSize(20), 20);
  assert.equal(clampLineHeight(1.0), 1.45);
  assert.equal(clampLineHeight(3.5), 2.25);
  assert.equal(clampParagraphSpacing(0.2), 0.75);
  assert.equal(clampParagraphSpacing(5.0), 2.5);
  assert.equal(clampColumnWidth(300), 580);
  assert.equal(clampColumnWidth(2000), 1080);

  const fluid = buildFluidFontSizeCss(20);
  assert.match(fluid, /^clamp\(18px, calc\(18px \+ 0\.35vw\), 20px\)$/);
});

test('Auto theme resolves system preference and custom palette adapts dark/light surfaces', () => {
  assert.equal(resolveReaderTheme('auto', true), 'dark');
  assert.equal(resolveReaderTheme('auto', false), 'light');
  assert.equal(resolveReaderTheme('sepia', true), 'sepia');

  const darkCustom = resolveReaderPalette(
    { theme: 'custom', customBg: '#101418', customText: '#EAE6DF' },
    false
  );
  assert.equal(darkCustom.resolvedTheme, 'custom');
  assert.equal(darkCustom.palette.isDark, true);
  assert.equal(darkCustom.palette.bg, '#101418');
  assert.equal(darkCustom.palette.ink, '#EAE6DF');
});

test('reader contrast correction keeps body and muted text readable on custom paper and raised surfaces', () => {
  const samples = Array.from({ length: 256 }, (_, i) => '#' + i.toString(16).padStart(2, '0').repeat(3));
  for (const customBg of [...samples, '#394F7A', '#008388', '#9E6379', '#DDB16D']) {
    const customText = readableReaderInk(customBg);
    const { palette } = resolveReaderPalette({ theme: 'custom', customBg, customText }, false);
    for (const bg of [customBg, palette.surface, palette.surfaceRaised, palette.codeBg]) {
      assert.ok(contrastRatio(customText, bg) >= 4.5, customBg);
      assert.ok(contrastRatio(palette.muted, bg) >= 4.5, customBg);
      assert.ok(contrastRatio(palette.accent, bg) >= 4.5, customBg);
    }
  }
});

test('Academic word count and reading time estimation handle Persian, English, and progress accurately', () => {
  const mixed = 'ارتعاش آزاد سیستم یک‌درجه‌آزادی Undamped Free Vibration with ω_n = 12.5 rad/s.';
  const count = countAcademicWords(mixed);
  assert.ok(count >= 10, `expected >= 10 tokens, got ${count}`);

  const atStart = estimateReadingMetrics(900, 0, 'fa');
  assert.equal(atStart.totalMinutes, 5);
  assert.equal(atStart.remainingMinutes, 5);
  assert.equal(atStart.progressPct, 0);

  const atHalf = estimateReadingMetrics(900, 0.5, 'fa');
  assert.equal(atHalf.remainingMinutes, 3);
  assert.equal(atHalf.progressPct, 50);

  const atEnd = estimateReadingMetrics(900, 0.99, 'fa');
  assert.equal(atEnd.remainingMinutes, 0);
  assert.equal(atEnd.progressPct, 99);

  assert.equal(formatSessionTimer(65), '01:05');
  assert.equal(formatSessionTimer(3661), '01:01:01');
});

test('Settings validation recovers safely from malformed data and SSR storage fallback works', () => {
  const validated = validateReaderSettings({
    fontSizePx: 999,
    fontFamily: 'invalid_font',
    fontWeight: 700,
    lineHeight: 0.5,
    paragraphSpacingEm: 9,
    columnWidthPx: 100,
    theme: 'neon_pink',
    customBg: 'bad',
    customText: '#fff',
    direction: 'diagonal',
  });

  assert.equal(validated.fontSizePx, 32);
  assert.equal(validated.fontFamily, DEFAULT_READER_SETTINGS.fontFamily);
  assert.equal(validated.fontWeight, 400);
  assert.equal(validated.lineHeight, 1.45);
  assert.equal(validated.paragraphSpacingEm, 2.5);
  assert.equal(validated.columnWidthPx, 580);
  assert.equal(validated.theme, DEFAULT_READER_SETTINGS.theme);
  assert.equal(validated.customBg, DEFAULT_READER_SETTINGS.customBg);
  assert.equal(validated.customText, '#FFFFFF');
  assert.equal(validated.direction, 'auto');

  // In Node SSR environment (no window), loaders must return clean defaults without throwing
  assert.deepEqual(loadReaderSettings(), DEFAULT_READER_SETTINGS);
  assert.deepEqual(loadAllDocumentProgress(), {});
  assert.deepEqual(loadReaderBookmarks(), []);
  assert.equal(getDefaultSettingsForLang('en').fontFamily, 'literata');
  assert.equal(getDefaultSettingsForLang('fa').fontFamily, 'vazirmatn');
});

test('Bookmark create and delete operations preserve immutability and ordering', () => {
  const list1 = createReaderBookmark([], {
    docId: 'lesson:f7_ch02',
    label: 'بخش دوم: ارتعاش آزاد بدون میرایی',
    scrollY: 1420,
    progressPct: 34,
    headingId: 'sec-2',
  });
  assert.equal(list1.length, 1);
  assert.equal(list1[0].docId, 'lesson:f7_ch02');
  assert.equal(list1[0].progressPct, 34);

  const list2 = createReaderBookmark(list1, {
    docId: 'lesson:f7_ch02',
    label: 'بخش سوم: میرایی ویسکوز',
    scrollY: 2880,
    progressPct: 68,
  });
  assert.equal(list2.length, 2);
  assert.equal(list2[0].progressPct, 68);

  const afterDelete = deleteReaderBookmark(list2, list1[0].id);
  assert.equal(afterDelete.length, 1);
  assert.equal(afterDelete[0].progressPct, 68);
});

test('Font registry includes required Persian and English long-form faces with valid fallback stacks', () => {
  const ids = new Set(READER_FONTS.map((f) => f.id));
  for (const required of ['vazirmatn', 'mahin', 'iransansx', 'estedad', 'noto_arabic', 'literata', 'source_serif', 'georgia', 'jakarta', 'system'] as const) {
    assert.ok(ids.has(required), `Missing required font option: ${required}`);
  }
  for (const font of READER_FONTS) {
    assert.ok(font.cssStack.length > 5);
  }
});
