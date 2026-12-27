import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { UNIVERSITY_FACULTIES } from './university_faculties';
import { FACULTY_FOUNDATIONS } from './faculty_foundations';
import {
  HOME_FACULTIES_LITE,
  HOME_FACULTY_CLUSTERS,
  VALID_FACULTY_IDS,
} from './home_catalog_lite';
import { hasFacultyLessonsLoader, loadFacultyLessons } from '../lib/faculty/faculty_lessons_loader';
import { parseAppLocation } from '../lib/routing/hash_route';

const ROOT = process.cwd();

test('RM-08: UNIVERSITY_FACULTIES, HOME_FACULTIES_LITE, and FACULTY_FOUNDATIONS stay in exact 14-faculty parity', () => {
  assert.equal(UNIVERSITY_FACULTIES.length, 14);
  assert.equal(HOME_FACULTIES_LITE.length, 14);
  assert.equal(VALID_FACULTY_IDS.size, 14);

  const seenIds = new Set<string>();
  const seenCodes = new Set<string>();
  const seenNums = new Set<number>();

  for (const fac of UNIVERSITY_FACULTIES) {
    assert.equal(seenIds.has(fac.id), false, `Duplicate faculty id: ${fac.id}`);
    assert.equal(seenCodes.has(fac.code), false, `Duplicate faculty code: ${fac.code}`);
    assert.equal(seenNums.has(fac.num), false, `Duplicate faculty num: ${fac.num}`);
    seenIds.add(fac.id);
    seenCodes.add(fac.code);
    seenNums.add(fac.num);

    const foundation = FACULTY_FOUNDATIONS[fac.id];
    assert.ok(foundation, `Missing FACULTY_FOUNDATIONS entry for ${fac.id}`);
    assert.equal(foundation.facultyId, fac.id, `Mismatched facultyId in FACULTY_FOUNDATIONS[${fac.id}]`);
    assert.ok(foundation.theorySections.length > 0, `FACULTY_FOUNDATIONS[${fac.id}] must include theorySections`);

    const lite = HOME_FACULTIES_LITE.find((item) => item.id === fac.id);
    assert.ok(lite, `Missing HOME_FACULTIES_LITE entry for ${fac.id}`);
    assert.equal(lite.code, fac.code);
    assert.equal(lite.num, fac.num);
    assert.equal(lite.titleFa, fac.titleFa);
    assert.equal(lite.titleEn, fac.titleEn);
    assert.equal(lite.totalLessons, fac.subtopics.length);
  }
});

test('RM-08: Every faculty with zero upcoming subtopics is marked readiness="active"', () => {
  for (const fac of UNIVERSITY_FACULTIES) {
    const upcomingCount = fac.subtopics.filter((s) => s.status === 'upcoming').length;
    if (upcomingCount === 0 && fac.subtopics.length > 0) {
      assert.equal(
        fac.readiness,
        'active',
        `Faculty ${fac.id} (${fac.code}) has 0 upcoming subtopics but readiness="${fac.readiness}"`
      );
    }
  }
});

test('RM-08: Every subtopic with hasLesson=true resolves in its faculty lesson loader and linkedAssetId resolves canonically', async () => {
  for (const fac of UNIVERSITY_FACULTIES) {
    const assetIds = new Set(fac.canonicalAssets.map((a) => a.id));
    const subtopicIds = new Set<string>();

    for (const sub of fac.subtopics) {
      assert.equal(subtopicIds.has(sub.id), false, `Duplicate subtopic id ${sub.id} in ${fac.id}`);
      subtopicIds.add(sub.id);

      if (sub.linkedAssetId) {
        assert.ok(
          assetIds.has(sub.linkedAssetId),
          `Subtopic ${fac.id}/${sub.id} references unknown linkedAssetId "${sub.linkedAssetId}"`
        );
      }
    }

    if (!hasFacultyLessonsLoader(fac.id)) continue;

    const lessons = await loadFacultyLessons(fac.id);
    for (const sub of fac.subtopics) {
      if (!sub.hasLesson) continue;
      const lessonKey = sub.lessonId ?? sub.id;
      assert.ok(
        Boolean(lessons[lessonKey]),
        `Faculty ${fac.id} subtopic ${sub.id} (hasLesson=true) missing lesson "${lessonKey}" in loader`
      );
    }
  }
});

test('RM-08: HOME_FACULTY_CLUSTERS forms an exact disjoint partition of all 14 faculties (4+4+3+3)', () => {
  assert.equal(HOME_FACULTY_CLUSTERS.foundations.length, 4);
  assert.equal(HOME_FACULTY_CLUSTERS.structures.length, 4);
  assert.equal(HOME_FACULTY_CLUSTERS.infra.length, 3);
  assert.equal(HOME_FACULTY_CLUSTERS.mgmt_special.length, 3);

  const flat = [
    ...HOME_FACULTY_CLUSTERS.foundations,
    ...HOME_FACULTY_CLUSTERS.structures,
    ...HOME_FACULTY_CLUSTERS.infra,
    ...HOME_FACULTY_CLUSTERS.mgmt_special,
  ];
  assert.equal(flat.length, 14);
  assert.equal(new Set(flat).size, 14, 'HOME_FACULTY_CLUSTERS must not overlap');
  for (const id of VALID_FACULTY_IDS) {
    assert.ok(flat.includes(id as typeof flat[number]), `Faculty ${id} missing from HOME_FACULTY_CLUSTERS`);
  }
});

test('RM-05 Part 2: public/sitemap.xml covers all 14 clean faculty URLs and every app route parses cleanly', () => {
  const sitemap = fs.readFileSync(path.join(ROOT, 'public/sitemap.xml'), 'utf8');
  const locs = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1].trim());
  assert.ok(locs.length >= 20, 'sitemap.xml should list core views and all 14 faculties');

  const pathnames = new Set(locs.map((u) => new URL(u).pathname));
  for (const required of ['/', '/faculties', '/calculators', '/animations', '/chapters', '/civil-intro']) {
    assert.ok(pathnames.has(required), `sitemap.xml missing required clean route ${required}`);
  }
  for (const fac of UNIVERSITY_FACULTIES) {
    assert.ok(
      pathnames.has(`/faculty/${fac.id}`),
      `sitemap.xml missing clean faculty route /faculty/${fac.id}`
    );
  }

  // Every non-file route in sitemap.xml must resolve cleanly without hash fallback
  for (const urlStr of locs) {
    const parsedUrl = new URL(urlStr);
    if (/\.(txt|json|xml)$/i.test(parsedUrl.pathname)) continue;
    const resolved = parseAppLocation({ pathname: parsedUrl.pathname, search: parsedUrl.search, hash: '' });
    assert.equal(resolved.isLegacyHash, false);
    assert.equal(
      resolved.canonicalPath,
      parsedUrl.pathname,
      `Sitemap URL ${parsedUrl.pathname} did not round-trip to its own canonicalPath (${resolved.canonicalPath})`
    );
  }
});
