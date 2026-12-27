import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFacultyCurriculum, type FacultyCurriculumNode } from '../learning/study_progress';
import { getFacultyStudyStep } from './faculty_study_step';

const lessons: FacultyCurriculumNode[] = ['a', 'b', 'c'].map(targetId => ({
  key: 'lesson:' + targetId, targetId, kind: 'lesson', code: targetId,
  titleFa: '', titleEn: '', groupFa: '', groupEn: '',
}));

test('faculty overview resumes only a known unfinished lesson and ignores unrelated progress', () => {
  assert.equal(getFacultyStudyStep(lessons, [])?.action, 'start');
  assert.deepEqual(getFacultyStudyStep(lessons, ['b', 'b', 'other'], 'c'), {
    action: 'resume', target: lessons[2], total: 3, completed: 1,
  });
  assert.equal(getFacultyStudyStep(lessons, ['a'], 'other')?.target.targetId, 'b');
  assert.equal(getFacultyStudyStep(lessons, ['a'], 'a')?.action, 'next');
  assert.equal(getFacultyStudyStep(lessons, ['a', 'b', 'c'], 'c')?.action, 'review');
});

test('chapters and tools do not replace lessons when a catalog is loading or complete', () => {
  const chapters = buildFacultyCurriculum('fac01', {});
  assert.equal(getFacultyStudyStep(chapters, []), null);
  assert.equal(getFacultyStudyStep([...chapters, ...lessons], [])?.total, lessons.length);
  const english = buildFacultyCurriculum('fac13', {});
  const ids = english.filter(n => n.englishLessonId).map(n => n.targetId);
  const step = getFacultyStudyStep(english, [...ids, 'eng_tool:placement']);
  assert.equal(step?.target.targetId, ids[0]);
  assert.equal(step?.action, 'review');
  assert.equal(step?.completed, ids.length);
});
