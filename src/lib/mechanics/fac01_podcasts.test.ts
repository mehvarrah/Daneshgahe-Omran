import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  FAC01_INTRO_PODCASTS,
  FAC01_STATICS_INTRO_PODCAST,
  FAC01_STRENGTH_INTRO_PODCAST,
} from './fac01_podcasts';

test('fac01 intro podcasts sit at the top of the faculty page', () => {
  assert.deepEqual(FAC01_INTRO_PODCASTS, [
    FAC01_STATICS_INTRO_PODCAST,
    FAC01_STRENGTH_INTRO_PODCAST,
  ]);
});

test('fac01 podcasts stream from the media repo with raw fallback', () => {
  for (const [episode, path] of [
    [FAC01_STATICS_INTRO_PODCAST, 'audio/fac01-statics/fac01-statics-intro-ep01.m4a'],
    [FAC01_STRENGTH_INTRO_PODCAST, 'audio/fac01-statics/fac01-strength-intro-ep01.m4a'],
  ] as const) {
    assert.ok(episode.audioUrl.includes('cdn.jsdelivr.net'), episode.audioUrl);
    assert.ok(episode.audioUrl.endsWith(path), episode.audioUrl);
    assert.ok(episode.fallbackAudioUrl?.includes('raw.githubusercontent.com'));
    assert.ok(episode.fallbackAudioUrl?.endsWith(path));
    assert.equal(episode.downloadName, path.split('/').pop());
  }
});

test('fac01 podcast titles and durations match the NotebookLM episodes', () => {
  assert.equal(FAC01_STATICS_INTRO_PODCAST.titleFa, 'جنگ نامرئی نیروها در استاتیک');
  assert.equal(FAC01_STATICS_INTRO_PODCAST.defaultDurationSec, 21 * 60 + 12);
  assert.equal(FAC01_STRENGTH_INTRO_PODCAST.titleFa, 'چرا سازه‌ها زیر بار خراب نمی‌شوند');
  assert.equal(FAC01_STRENGTH_INTRO_PODCAST.defaultDurationSec, 21 * 60 + 58);
});

test('faculty page renders fac01 intro podcasts at the top, not in lessons', () => {
  const portal = readFileSync(
    new URL('../../components/faculty/FacultiesPortalView.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(portal.includes('<FacultyIntroPodcast facultyId={activeFaculty.id}'));
  assert.ok(
    portal.indexOf('<FacultyOverviewHeader') <
      portal.indexOf('<FacultyIntroPodcast facultyId={activeFaculty.id}')
  );
  assert.ok(
    portal.indexOf('<FacultyIntroPodcast facultyId={activeFaculty.id}') <
      portal.indexOf('id="faculty-syllabus-section"')
  );
  const wrapper = readFileSync(
    new URL('../../components/faculty/FacultyIntroPodcast.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(wrapper.includes('ChopraChapterAudioPlayer'));
  assert.ok(wrapper.includes('FAC01_INTRO_PODCASTS'));
  const lessonView = readFileSync(
    new URL('../../components/lesson/UniversityLessonView.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(!lessonView.includes('Fac01LessonPodcastPlayer'));
  const intro = readFileSync(
    new URL('../../components/mechanics/MechanicsIntroView.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(!intro.includes('Fac01LessonPodcastPlayer'));
});
