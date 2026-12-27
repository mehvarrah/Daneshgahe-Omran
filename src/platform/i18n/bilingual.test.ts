import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LANG_MODE_META,
  formatBilingualInline,
  getLangModeMeta,
  nextLangMode,
  pickLangText,
  resolveLocalizedText,
} from './bilingual';

test('bilingual policy: getLangModeMeta defines exact direction, htmlLang, and bilingual flag for fa/bi/en', () => {
  const fa = getLangModeMeta('fa');
  assert.equal(fa.htmlLang, 'fa');
  assert.equal(fa.dir, 'rtl');
  assert.equal(fa.isRtl, true);
  assert.equal(fa.isBilingual, false);
  assert.equal(fa.uiLang, 'fa');

  const bi = getLangModeMeta('bi');
  assert.equal(bi.htmlLang, 'fa');
  assert.equal(bi.dir, 'rtl');
  assert.equal(bi.isRtl, true);
  assert.equal(bi.isBilingual, true);
  assert.equal(bi.uiLang, 'fa');
  assert.equal(bi.shortCode, 'FA·EN');

  const en = getLangModeMeta('en');
  assert.equal(en.htmlLang, 'en');
  assert.equal(en.dir, 'ltr');
  assert.equal(en.isRtl, false);
  assert.equal(en.isBilingual, false);
  assert.equal(en.uiLang, 'en');

  assert.equal(Object.keys(LANG_MODE_META).length, 3);
});

test('bilingual policy: nextLangMode cycles cleanly fa -> bi -> en -> fa', () => {
  assert.equal(nextLangMode('fa'), 'bi');
  assert.equal(nextLangMode('bi'), 'en');
  assert.equal(nextLangMode('en'), 'fa');
});

test('bilingual policy: resolveLocalizedText returns secondary LTR English subtitle only in bi mode and deduplicates', () => {
  const faRes = resolveLocalizedText('fa', 'تحلیل سازه', 'Structural Analysis');
  assert.equal(faRes.primary, 'تحلیل سازه');
  assert.equal(faRes.secondary, null);
  assert.equal(faRes.primaryDir, 'rtl');

  const biRes = resolveLocalizedText('bi', 'تحلیل سازه', 'Structural Analysis');
  assert.equal(biRes.primary, 'تحلیل سازه');
  assert.equal(biRes.secondary, 'Structural Analysis');
  assert.equal(biRes.primaryDir, 'rtl');
  assert.equal(biRes.secondaryDir, 'ltr');
  assert.equal(biRes.secondaryLang, 'en');

  const enRes = resolveLocalizedText('en', 'تحلیل سازه', 'Structural Analysis');
  assert.equal(enRes.primary, 'Structural Analysis');
  assert.equal(enRes.secondary, null);
  assert.equal(enRes.primaryDir, 'ltr');

  // Deduplication: identical strings (case-insensitive) or blank EN suppress secondary line
  assert.equal(resolveLocalizedText('bi', 'FEM 2D', 'fem 2d').secondary, null);
  assert.equal(resolveLocalizedText('bi', 'مکانیک خاک', '   ').secondary, null);
});

test('bilingual policy: pickLangText and formatBilingualInline handle all 3 modes cleanly', () => {
  assert.equal(pickLangText('fa', 'مکانیک خاک', 'Soil Mechanics'), 'مکانیک خاک');
  assert.equal(pickLangText('bi', 'مکانیک خاک', 'Soil Mechanics'), 'مکانیک خاک');
  assert.equal(pickLangText('en', 'مکانیک خاک', 'Soil Mechanics'), 'Soil Mechanics');

  assert.equal(formatBilingualInline('fa', 'مکانیک خاک', 'Soil Mechanics'), 'مکانیک خاک');
  assert.equal(formatBilingualInline('en', 'مکانیک خاک', 'Soil Mechanics'), 'Soil Mechanics');
  assert.equal(
    formatBilingualInline('bi', 'مکانیک خاک', 'Soil Mechanics'),
    'مکانیک خاک · Soil Mechanics'
  );
  assert.equal(formatBilingualInline('bi', 'ACI 318', 'ACI 318'), 'ACI 318');
});

test('attribution & licenses guard (RM-10): docs/ATTRIBUTION_AND_LICENSES.md exists and covers key dependencies & fonts', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const docPath = path.join(process.cwd(), 'docs', 'ATTRIBUTION_AND_LICENSES.md');
  assert.equal(fs.existsSync(docPath), true, 'Missing docs/ATTRIBUTION_AND_LICENSES.md');
  const content = fs.readFileSync(docPath, 'utf8');
  for (const needle of [
    'Apache-2.0',
    'Vazirmatn-Variable.woff2',
    'OFL-1.1',
    'Bilal Abdullah Gürşen',
    'Three.js',
    'KaTeX',
    'ACI 318-19',
    'AISC 360-22',
    'src/platform/i18n/bilingual.ts',
  ]) {
    assert.ok(content.includes(needle), `ATTRIBUTION_AND_LICENSES.md must document "${needle}"`);
  }
});
