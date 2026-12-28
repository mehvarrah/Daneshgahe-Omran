import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  FAC01_STATICS_INTRO_PODCAST,
  FAC01_STRENGTH_INTRO_PODCAST,
  fac01PodcastForLesson,
} from './fac01_podcasts';

test('fac01 intro podcasts are wired to their intro lessons', () => {
  assert.equal(fac01PodcastForLesson('f1_statics_basics'), FAC01_STATICS_INTRO_PODCAST);
  assert.equal(fac01PodcastForLesson('f1_stress_strain'), FAC01_STRENGTH_INTRO_PODCAST);
  assert.equal(fac01PodcastForLesson('f1_vectors'), null);
  assert.equal(fac01PodcastForLesson('f7_ch01'), null);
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

test('lesson view renders fac01 podcasts with the Chopra player', () => {
  const view = readFileSync(
    new URL('../../components/lesson/UniversityLessonView.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(view.includes('Fac01LessonPodcastPlayer'));
  assert.ok(view.includes('fac01PodcastForLesson(lesson.subtopicId)'));
  const wrapper = readFileSync(
    new URL('../../components/lesson/Fac01PodcastPlayer.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(wrapper.includes('ChopraChapterAudioPlayer'));
  const intro = readFileSync(
    new URL('../../components/mechanics/MechanicsIntroView.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(intro.includes('<Fac01LessonPodcastPlayer lessonId="f1_stress_strain"'));
});
