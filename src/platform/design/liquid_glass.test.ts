import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  MAX_CONCURRENT_WEBGL_GLASS_SURFACES,
  createWebGLGlassBudget,
  shouldEnableWebGLGlass,
} from './liquid_glass_policy';

const ROOT = process.cwd();

test('Phase 8 Liquid Glass Policy: enables WebGL2 glass only on capable desktop GPU clients', () => {
  const capableDesktop = {
    hasDom: true,
    isReducedMotion: false,
    isSoftwareWebGL: false,
    viewportWidth: 1440,
    deviceMemoryGb: 8,
    saveData: false,
  };
  assert.equal(shouldEnableWebGLGlass(capableDesktop), true);

  // SSR guard
  assert.equal(shouldEnableWebGLGlass({ ...capableDesktop, hasDom: false }), false);

  // Reduced motion guard
  assert.equal(shouldEnableWebGLGlass({ ...capableDesktop, isReducedMotion: true }), false);

  // Tablet/Desktop viewport gate (>= 768px enabled, mobile < 768px disabled)
  assert.equal(shouldEnableWebGLGlass({ ...capableDesktop, viewportWidth: 768 }), true);
  assert.equal(shouldEnableWebGLGlass({ ...capableDesktop, viewportWidth: 767 }), false);
  assert.equal(shouldEnableWebGLGlass({ ...capableDesktop, viewportWidth: 390 }), false);

  // Software WebGL / SwiftShader guard
  assert.equal(shouldEnableWebGLGlass({ ...capableDesktop, isSoftwareWebGL: true }), false);

  // Low-RAM & Save-Data guard
  assert.equal(shouldEnableWebGLGlass({ ...capableDesktop, deviceMemoryGb: 2 }), false);
  assert.equal(shouldEnableWebGLGlass({ ...capableDesktop, saveData: true }), false);
});

test('Phase 8 Brand Assets: custom Civil Engineering University favicon and WebP crest exist and are wired in index.html', () => {
  const icoPublic = path.join(ROOT, 'public/favicon.ico');
  const crestWebp = path.join(ROOT, 'public/images/university_crest.webp');
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

  assert.equal(fs.existsSync(icoPublic), true, 'public/favicon.ico must exist');
  assert.equal(fs.existsSync(crestWebp), true, 'public/images/university_crest.webp must exist');
  const ico = fs.readFileSync(icoPublic);
  assert.equal(ico.readUInt32LE(0), 0x00010000, 'Expected an ICO file header');
  const sizes = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => {
    const entry = 6 + 16 * i;
    assert.equal(ico[entry], ico[entry + 1], 'Icon must be square');
    assert.ok(ico.readUInt32LE(entry + 12) + ico.readUInt32LE(entry + 8) <= ico.length);
    return ico[entry] || 256;
  });
  for (const size of [16, 24, 32, 48, 64]) assert.ok(sizes.includes(size));
  const apple = fs.readFileSync(path.join(ROOT, 'public/apple-touch-icon.png'));
  assert.equal(apple.readUInt32BE(0), 0x89504e47);
  assert.equal(apple.readUInt32BE(16), 180);
  assert.equal(apple.readUInt32BE(20), 180);
  assert.ok(fs.statSync(crestWebp).size > 1000, 'university_crest.webp should be a valid non-empty WebP');
  assert.match(html, /href="\/favicon\.ico(?:\?v=\d+)?"/);
  assert.match(html, /href="\/images\/university_crest\.webp(?:\?v=\d+)?"/);
  assert.match(html, /rel="apple-touch-icon"[^>]*href="\/apple-touch-icon\.png"/);
});

test('Phase 8 Liquid Glass System: verbatim upstream bilalgursen/liquid-glass kit & readability-first CSS classes exist cleanly', () => {
  const licensePath = path.join(ROOT, 'src/components/liquid-glass/LICENSE');
  assert.equal(fs.existsSync(licensePath), true, 'MIT LICENSE from bilalgursen/liquid-glass must be preserved');
  assert.match(fs.readFileSync(licensePath, 'utf8'), /MIT License/i);

  for (const upstreamFile of [
    'engine.ts',
    'dom-snapshot.ts',
    'glass-layer.tsx',
    'glass-button.tsx',
    'glass-card.tsx',
    'glass-lens.tsx',
    'glass-tabs.tsx',
    'glass-dialog.tsx',
    'glass-search.tsx',
    'glass-select.tsx',
    'index.ts',
  ]) {
    assert.equal(
      fs.existsSync(path.join(ROOT, 'src/components/liquid-glass', upstreamFile)),
      true,
      `Verbatim upstream Liquid Glass file ${upstreamFile} must exist`
    );
  }

  const css = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
  for (const cls of [
    '.lg-header',
    '.lg-surface',
    '.lg-surface-elevated',
    '.lg-card',
    '.lg-faculty-card',
    '.lg-btn-clear',
    '.lg-btn-tinted',
    '.lg-observatory-stage',
    '.lg-hero-plate',
    '.lg-hero-plinth',
    '.lg-segment-tray',
    '.lg-mobile-dock',
  ]) {
    assert.ok(css.includes(cls), `src/index.css must define ${cls}`);
  }
  assert.ok(css.includes('--lg-header-bg'), 'src/index.css must define dual-theme Liquid Glass custom properties');
  assert.ok(css.includes('@supports not'), 'src/index.css must include @supports fallback when backdrop-filter is unavailable');
});

test('Phase 8 Unified Architecture: lazy university-glass wrappers exist, no eager liquid-glass imports, and unified Navy/Gold palette', () => {
  for (const wrapper of [
    'UniversityGlassButton.tsx',
    'UniversityGlassPlate.tsx',
    'UniversityGlassTabs.tsx',
    'UniversityGlassActionButton.tsx',
    'UniversityGlassSlider.tsx',
    'UniversityGlassDropdown.tsx',
    'UniversityGlassToaster.tsx',
    'index.ts',
  ]) {
    assert.equal(
      fs.existsSync(path.join(ROOT, 'src/components/university-glass', wrapper)),
      true,
      `Lazy wrapper ${wrapper} must exist`
    );
  }

  const homeSrc = fs.readFileSync(path.join(ROOT, 'src/components/home/UniversityHomeView.tsx'), 'utf8');
  const appSrc = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  const cssSrc = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');

  assert.doesNotMatch(homeSrc, /from ['"]\.\/liquid-glass/, 'UniversityHomeView must never eagerly import ./liquid-glass');
  assert.doesNotMatch(appSrc, /from ['"]\.\/components\/liquid-glass/, 'App.tsx must never eagerly import ./components/liquid-glass');
  assert.doesNotMatch(homeSrc, /#0A6CFF/i, 'UniversityHomeView must not use clashing neon blue');
  assert.doesNotMatch(cssSrc, /#0A6CFF/i, 'src/index.css must not use clashing neon blue');
});

test('Performance Guard: WebGL glass budget caps concurrent GPU surfaces and KaTeX uses HTML-only output', () => {
  assert.equal(MAX_CONCURRENT_WEBGL_GLASS_SURFACES, 6);
  const budget = createWebGLGlassBudget(MAX_CONCURRENT_WEBGL_GLASS_SURFACES);

  for (let i = 0; i < MAX_CONCURRENT_WEBGL_GLASS_SURFACES; i++) {
    assert.equal(budget.acquire(), true, `Slot ${i + 1} should be granted`);
  }
  assert.equal(budget.activeCount(), MAX_CONCURRENT_WEBGL_GLASS_SURFACES);
  assert.equal(budget.acquire(), false, 'Acquiring beyond max concurrent WebGL glass slots must be denied');

  budget.release();
  assert.equal(budget.activeCount(), MAX_CONCURRENT_WEBGL_GLASS_SURFACES - 1);
  assert.equal(budget.acquire(), true, 'Releasing a slot must allow a subsequent surface to acquire');

  budget.reset();
  assert.equal(budget.activeCount(), 0);
  budget.release();
  assert.equal(budget.activeCount(), 0, 'Releasing at zero must not go negative');

  const textbookMathSrc = fs.readFileSync(path.join(ROOT, 'src/components/lesson/TextbookMath.tsx'), 'utf8');
  assert.match(
    textbookMathSrc,
    /output:\s*['"]html['"]/,
    'TextbookMath must render KaTeX with output: "html" to prevent redundant MathML DOM bloat'
  );
});


