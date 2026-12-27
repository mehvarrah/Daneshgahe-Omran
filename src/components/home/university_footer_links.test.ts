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

test('footer quick chips stay thumb-friendly on mobile', () => {
  assert.match(css, /\.campus-footer-chip \{[^}]*min-height: 48px/);
  assert.match(css, /\.campus-footer-quick \{[^}]*grid-template-columns: repeat\(2,/);
  assert.match(footer, /campus-footer-bridge/);
});
