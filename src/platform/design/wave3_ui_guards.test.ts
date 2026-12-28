import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

test('BUG-UI-010: index.html bootstraps dark theme synchronously before paint', () => {
  const html = readRepoFile('index.html');
  assert.match(html, /mecmovies_theme_v1/, 'index.html must read mecmovies_theme_v1 before first paint');
  assert.match(html, /classList\.add\(['"]dark['"]\)/, 'index.html pre-paint script must apply .dark class');
  assert.match(html, /html\.dark\s+#ssr-shell/, 'index.html must define dark fallback styles for #ssr-shell');
});

test('BUG-UI-008: PWAUpdateBanner suppresses non-critical toasts during Reader Mode', () => {
  const src = readRepoFile('src/components/pwa/PWAUpdateBanner.tsx');
  assert.match(src, /data-reader-mode/, 'PWAUpdateBanner must observe data-reader-mode attribute');
  assert.match(src, /data-reader-chrome="hide"/, 'PWAUpdateBanner must carry data-reader-chrome="hide"');
  assert.match(src, /OFFLINE_READY_AUTO_DISMISS_MS\s*=\s*4000/, 'Offline-ready toast auto-dismiss should be shortened to 4s');
});

test('BUG-A11Y-001 & BUG-UI-005: AnimationsStudioView exposes semantic h1 and non-clipping tabs', () => {
  const src = readRepoFile('src/app/views/AnimationsStudioView.tsx');
  assert.match(src, /<h1[\s>]/, 'AnimationsStudioView must render a semantic <h1>');
  assert.match(src, /role="tablist"/, 'AnimationsStudioView must expose an accessible tablist');
  assert.match(src, /whitespace-normal/, 'Animations tabs must allow wrapping instead of clipping');
});

test('BUG-UI-012 & BUG-TYPO-002: FacultiesPortalView wraps invalid-lesson CTA and localizes Persian posLabel digits', () => {
  const src = readRepoFile('src/components/faculty/FacultiesPortalView.tsx');
  assert.match(src, /lesson-not-found-cta/, 'Invalid-lesson banner CTA testid must be preserved');
  assert.match(src, /max-w-full.*whitespace-normal/s, 'Invalid-lesson banner CTA must wrap within 320px viewports');
  assert.match(src, /toLocaleString\(['"]fa-IR['"]\)/, 'FacultiesPortalView must localize Persian numerals');
});

test('BUG-UI-003 & BUG-UI-011: Journey desktop shell provides campus nav and anchors dock at >= 1024px', () => {
  const navSrc = readRepoFile('src/components/journey/JourneyNavigation.tsx');
  const cssSrc = readRepoFile('src/components/journey/today.css');
  assert.match(navSrc, /journey-desktop-campus-nav/, 'JourneyHeader must render desktop campus navigation');
  assert.match(navSrc, /jy-dock-scrim/, 'JourneyDock must render a non-blocking mobile fade scrim');
  assert.match(cssSrc, /@media\(min-width:1024px\)[\s\S]*\.jy-dock-scrim\s*\{display:none\}/, 'Mobile dock scrim must hide on desktop');
  assert.match(cssSrc, /@media\(min-width:1024px\)[\s\S]*\.jy-dock\s*\{[\s\S]*position:relative/, 'Desktop Journey dock must anchor inline rather than float fixed over content');
});

test('BUG-UI-009: Dark-mode white-text primary CTA buttons avoid low-contrast #0A84FF fill', () => {
  const filesToCheck = [
    'src/App.tsx',
    'src/app/views/AnimationsStudioView.tsx',
    'src/app/views/SavedLibraryView.tsx',
    'src/components/pwa/PWAUpdateBanner.tsx',
    'src/components/calculators/EngineeringCalculatorsView.tsx',
    'src/components/reader/ReaderModeToggleButton.tsx',
  ];
  for (const rel of filesToCheck) {
    const src = readRepoFile(rel);
    assert.doesNotMatch(
      src,
      /dark:bg-\[#0A84FF\][^\n"']*text-white|text-white[^\n"']*dark:bg-\[#0A84FF\]/,
      `${rel} must not pair dark:bg-[#0A84FF] with white text (below 4.5:1 AA)`
    );
  }
});
