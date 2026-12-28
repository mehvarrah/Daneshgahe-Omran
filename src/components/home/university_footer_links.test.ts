import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Source guard (same pattern as exam_submit_confirmations): the campus footer
// must always keep its essential, thumb-friendly links wired to real routes.
const footer = fs.readFileSync(
  path.join(process.cwd(), 'src/components/home/UniversityFooter.tsx'),
  'utf8'
);
const css = fs.readFileSync(
  path.join(process.cwd(), 'src/components/home/footer.css'),
  'utf8'
);

test('footer essential links stay wired', () => {
  assert.match(footer, /onClick=\{\(\) => onOpenFaculties\(null\)\}/);
  assert.match(footer, /onClick=\{\(\) => onOpenJourney\?\.\(\)\}/);
  assert.match(footer, /onClick=\{\(\) => onOpenCalculators\(\)\}/);
  assert.match(footer, /onClick=\{onOpenCivilIntro\}/);
  assert.match(footer, /href="https:\/\/github\.com\/mehvarrah\/Daneshgahe-Omran"/);
  assert.match(
    footer,
    /href="https:\/\/github\.com\/mehvarrah\/Daneshgahe-Omran\/blob\/main\/LICENSE"/
  );
  for (const label of ['دانشکده‌ها', 'مسیر یادگیری', 'آزمایشگاه', 'دربارهٔ دانشگاه', 'مجوز GPL-3.0']) {
    assert.ok(footer.includes(label), `missing footer label: ${label}`);
  }
});

test('footer collapses into a disclosure bar on mobile, open on desktop', () => {
  // Collapsed by default so mobile visitors get no long footer scroll.
  assert.match(footer, /const \[footerOpen, setFooterOpen\] = useState\(false\)/);
  assert.match(footer, /aria-expanded=\{footerOpen\}/);
  assert.match(footer, /aria-controls=\{footerPanelId\}/);
  assert.match(footer, /campus-footer-disclosure sm:hidden/);
  // Panel hidden while collapsed on mobile, always visible from sm up.
  assert.match(footer, /\$\{footerOpen \? 'block' : 'hidden'\} sm:block/);
  assert.ok(footer.includes('پاورقی و پیوندهای دانشگاه'));
  // Disclosure bar only exists below the sm breakpoint.
  assert.match(css, /\.campus-footer-disclosure \{ display: none; \}/);
  assert.match(css, /@media \(width < 40rem\) \{[^}]*\.campus-footer-disclosure \{\s*display: flex;/);
  assert.match(css, /aria-expanded="true"[^}]*rotate\(180deg\)/);
});

test('footer quick chips stay thumb-friendly on mobile', () => {
  assert.match(css, /\.campus-footer-chip \{[^}]*min-height: 48px/);
  assert.match(css, /\.campus-footer-quick \{[^}]*grid-template-columns: repeat\(2,/);
  assert.match(footer, /campus-footer-bridge/);
});

test('the mobile footer is reachable outside the journey shell', () => {
  const app = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
  assert.match(app, /activeView !== 'journey' && <>\s*<div data-reader-chrome="hide">\s*<UniversityFooter/);
  assert.match(footer, /onClick=\{scrollToTop\}/);
  assert.match(css, /padding-bottom: calc\(96px \+ env\(safe-area-inset-bottom/);
});
