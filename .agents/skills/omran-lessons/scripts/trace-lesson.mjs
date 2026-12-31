// Run from the repository root with node --import tsx --import ./scripts/node_asset_loader.mjs
import assert from 'node:assert/strict';
import { UNIVERSITY_FACULTIES } from '../../../../src/data/university_faculties.ts';
import { buildCleanPath } from '../../../../src/lib/routing/hash_route.ts';
import {
  hasFacultyLessonsLoader, loadFacultyLessonChunk, loadFacultyLessons, resolveLessonChunkKey,
} from '../../../../src/lib/faculty/faculty_lessons_loader.ts';

const keys = new Set(process.argv.slice(2));
if (!keys.size) {
  console.error('Pass one or more subtopic or lesson IDs, e.g. f1_moments f12_physics1');
  process.exit(2);
}

const missing = new Set(keys);
const checks = [];
for (const { id, subtopics } of UNIVERSITY_FACULTIES) {
  for (const topic of subtopics) {
    const key = topic.lessonId ?? topic.id;
    if (!keys.has(topic.id) && !keys.has(key)) continue;
    missing.delete(topic.id);
    missing.delete(key);
    const lessonId = topic.hasLesson && id !== 'fac13' ? key : undefined;
    const route = buildCleanPath({ view: 'faculties', facultyId: id, lessonId });
    assert.ok(route.startsWith('/faculty/' + id), 'Router rejected ' + id);
    console.log(topic.id, route, topic.titleFa, 'src/data/faculties/' + id + '/AGENTS.md');
    if (!lessonId) {
      console.log(id === 'fac13' ? 'English hub' : topic.status, '— no standard lesson check');
      continue;
    }
    assert.ok(hasFacultyLessonsLoader(id), 'Missing loader for ' + id);
    // Check direct loads first. A full faculty load populates a cache that could hide a broken chunk.
    const direct = (await loadFacultyLessonChunk(id, key))[key];
    assert.ok(direct, 'Direct load failed for ' + route);
    checks.push({ id, key, direct });
  }
}
for (const { id, key, direct } of checks) {
  const full = (await loadFacultyLessons(id))[key];
  assert.ok(full, 'Full load failed for ' + key);
  assert.equal(full.subtopicId, direct.subtopicId, 'Mismatched lesson identity for ' + key);
  assert.equal(full.code, direct.code, 'Mismatched course code for ' + key);
  console.log(key, full.code, resolveLessonChunkKey(id, key) ?? 'full faculty', '— both loads OK');
}
if (missing.size) {
  console.error('Unknown catalog IDs:', ...missing);
  process.exitCode = 1;
}
