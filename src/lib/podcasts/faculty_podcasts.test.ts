import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  FAC03_GEOTECH_INTRO_PODCAST,
  FAC03_GEOTECH_WATER_PODCAST,
  FAC04_HIGHWAY_INTRO_PODCAST,
  FAC12_MATH_INTRO_PODCAST,
  facultyPodcastForLesson,
} from './faculty_podcasts';

test('faculty podcasts are wired to their intro lessons', () => {
  assert.equal(facultyPodcastForLesson('f12_b1'), FAC12_MATH_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('f3_phase'), FAC03_GEOTECH_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('f3_effective_stress'), FAC03_GEOTECH_WATER_PODCAST);
  assert.equal(facultyPodcastForLesson('f4_intro'), FAC04_HIGHWAY_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('f1_statics_basics'), null);
  assert.equal(facultyPodcastForLesson('f7_ch01'), null);
});

test('faculty podcasts stream from the media repo with raw fallback', () => {
  for (const [episode, path] of [
    [FAC12_MATH_INTRO_PODCAST, 'audio/fac12-math/fac12-math-intro-ep01.m4a'],
    [FAC03_GEOTECH_INTRO_PODCAST, 'audio/fac03-geotech/fac03-geotech-intro-ep01.m4a'],
    [FAC03_GEOTECH_WATER_PODCAST, 'audio/fac03-geotech/fac03-geotech-water-ep02.m4a'],
    [FAC04_HIGHWAY_INTRO_PODCAST, 'audio/fac04-highway-transport/fac04-highway-intro-ep01.m4a'],
  ] as const) {
    assert.ok(episode.audioUrl.includes('cdn.jsdelivr.net'), episode.audioUrl);
    assert.ok(episode.audioUrl.endsWith(path), episode.audioUrl);
    assert.ok(episode.fallbackAudioUrl?.includes('raw.githubusercontent.com'));
    assert.ok(episode.fallbackAudioUrl?.endsWith(path));
    assert.equal(episode.downloadName, path.split('/').pop());
  }
});

test('faculty podcast titles and durations match the NotebookLM episodes', () => {
  assert.equal(FAC12_MATH_INTRO_PODCAST.titleFa, 'درک شهودی حساب دیفرانسیل و انتگرال');
  assert.equal(FAC12_MATH_INTRO_PODCAST.defaultDurationSec, 24 * 60 + 50);
  assert.equal(FAC03_GEOTECH_INTRO_PODCAST.titleFa, 'چگونه خاک بار سازه‌ها را تحمل می‌کند');
  assert.equal(FAC03_GEOTECH_INTRO_PODCAST.defaultDurationSec, 21 * 60 + 35);
  assert.equal(FAC03_GEOTECH_WATER_PODCAST.titleFa, 'تأثیر آب بر مقاومت و نشست خاک');
  assert.equal(FAC03_GEOTECH_WATER_PODCAST.defaultDurationSec, 25 * 60 + 49);
  assert.equal(FAC04_HIGHWAY_INTRO_PODCAST.titleFa, 'رازهای مهندسی زیر آسفالت جاده‌ها');
  assert.equal(FAC04_HIGHWAY_INTRO_PODCAST.defaultDurationSec, 23 * 60 + 40);
});

test('lesson view renders faculty podcasts with the Chopra player', () => {
  const view = readFileSync(
    new URL('../../components/lesson/UniversityLessonView.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(view.includes('FacultyLessonPodcastPlayer'));
  assert.ok(view.includes('facultyPodcastForLesson(lesson.subtopicId)'));
  const wrapper = readFileSync(
    new URL('../../components/lesson/FacultyPodcastPlayer.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(wrapper.includes('ChopraChapterAudioPlayer'));
});
