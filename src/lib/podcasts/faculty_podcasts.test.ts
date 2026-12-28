import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  FAC03_GEOTECH_INTRO_PODCAST,
  FAC03_GEOTECH_WATER_PODCAST,
  FAC04_HIGHWAY_INTRO_PODCAST,
  FAC06_STEEL_DESIGN_PODCAST,
  FAC06_STEEL_INTRO_PODCAST,
  FAC07_EARTHQUAKE_INTRO_PODCAST,
  FAC11_SPECIAL_INTRO_PODCAST,
  FAC12_MATH_INTRO_PODCAST,
  FAC02_STRUCTURAL_INTRO_PODCAST,
  FAC05_CONCRETE_INTRO_PODCAST,
  FAC08_WATER_INTRO_PODCAST,
  FAC09_SURVEYING_INTRO_PODCAST,
  FAC09_SURVEYING_LIDAR_PODCAST,
  FAC10_CONSTRUCTION_INTRO_PODCAST,
  FAC10_CONSTRUCTION_ROADMAP_PODCAST,
  FAC14_BASIC_SCIENCES_INTRO_PODCAST,
  FAC13_ENGLISH_INTRO_PODCAST,
  FAC13_ENGLISH_TERMS_PODCAST,
  facultyPodcastForLesson,
} from './faculty_podcasts';

test('faculty podcasts are wired to their intro lessons', () => {
  assert.equal(facultyPodcastForLesson('f12_b1'), FAC12_MATH_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('f3_phase'), FAC03_GEOTECH_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('f3_effective_stress'), FAC03_GEOTECH_WATER_PODCAST);
  assert.equal(facultyPodcastForLesson('f4_intro'), FAC04_HIGHWAY_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('f6_intro_fundamentals'), FAC06_STEEL_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('f6_design_philosophy'), FAC06_STEEL_DESIGN_PODCAST);
  assert.equal(facultyPodcastForLesson('f7_seismology'), FAC07_EARTHQUAKE_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('f11_tall'), FAC11_SPECIAL_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('f2_intro_foundations'), FAC02_STRUCTURAL_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('f5_cement_agg'), FAC05_CONCRETE_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('f8_water_zero'), FAC08_WATER_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('f9_basics'), FAC09_SURVEYING_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('f9_photogram'), FAC09_SURVEYING_LIDAR_PODCAST);
  assert.equal(facultyPodcastForLesson('f10_execution'), FAC10_CONSTRUCTION_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('f10_planning'), FAC10_CONSTRUCTION_ROADMAP_PODCAST);
  assert.equal(facultyPodcastForLesson('f12_physics1'), FAC14_BASIC_SCIENCES_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('eng_g_pre_a1_01'), FAC13_ENGLISH_INTRO_PODCAST);
  assert.equal(facultyPodcastForLesson('eng_esp_str_01'), FAC13_ENGLISH_TERMS_PODCAST);
  assert.equal(facultyPodcastForLesson('f1_statics_basics'), null);
  assert.equal(facultyPodcastForLesson('f7_ch01'), null);
});

test('faculty podcasts stream from the media repo with raw fallback', () => {
  for (const [episode, path] of [
    [FAC12_MATH_INTRO_PODCAST, 'audio/fac12-math/fac12-math-intro-ep01.m4a'],
    [FAC03_GEOTECH_INTRO_PODCAST, 'audio/fac03-geotech/fac03-geotech-intro-ep01.m4a'],
    [FAC03_GEOTECH_WATER_PODCAST, 'audio/fac03-geotech/fac03-geotech-water-ep02.m4a'],
    [FAC04_HIGHWAY_INTRO_PODCAST, 'audio/fac04-highway-transport/fac04-highway-intro-ep01.m4a'],
    [FAC06_STEEL_INTRO_PODCAST, 'audio/fac06-steel/fac06-steel-intro-ep01.m4a'],
    [FAC06_STEEL_DESIGN_PODCAST, 'audio/fac06-steel/fac06-steel-design-ep02.m4a'],
    [FAC07_EARTHQUAKE_INTRO_PODCAST, 'audio/fac07-earthquake/fac07-earthquake-intro-ep01.m4a'],
    [FAC11_SPECIAL_INTRO_PODCAST, 'audio/fac11-special-structures/fac11-special-intro-ep01.m4a'],
    [FAC02_STRUCTURAL_INTRO_PODCAST, 'audio/fac02-structural-analysis/fac02-structural-intro-ep01.m4a'],
    [FAC05_CONCRETE_INTRO_PODCAST, 'audio/fac05-concrete/fac05-concrete-intro-ep01.m4a'],
    [FAC08_WATER_INTRO_PODCAST, 'audio/fac08-water-environment/fac08-water-intro-ep01.m4a'],
    [FAC09_SURVEYING_INTRO_PODCAST, 'audio/fac09-surveying/fac09-surveying-intro-ep01.m4a'],
    [FAC09_SURVEYING_LIDAR_PODCAST, 'audio/fac09-surveying/fac09-surveying-lidar-ep02.m4a'],
    [FAC10_CONSTRUCTION_INTRO_PODCAST, 'audio/fac10-construction/fac10-construction-intro-ep01.m4a'],
    [FAC10_CONSTRUCTION_ROADMAP_PODCAST, 'audio/fac10-construction/fac10-construction-roadmap-ep02.m4a'],
    [FAC14_BASIC_SCIENCES_INTRO_PODCAST, 'audio/fac14-basic-sciences/fac14-basic-sciences-intro-ep01.m4a'],
    [FAC13_ENGLISH_INTRO_PODCAST, 'audio/fac13-english/fac13-english-intro-ep01.m4a'],
    [FAC13_ENGLISH_TERMS_PODCAST, 'audio/fac13-english/fac13-english-terms-ep02.m4a'],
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
  assert.equal(FAC06_STEEL_INTRO_PODCAST.titleFa, 'نبرد پنهان نیروها در اسکلت‌های فولادی');
  assert.equal(FAC06_STEEL_INTRO_PODCAST.defaultDurationSec, 23 * 60 + 19);
  assert.equal(FAC06_STEEL_DESIGN_PODCAST.titleFa, 'منطق رفتار و طراحی سازه‌های فولادی');
  assert.equal(FAC06_STEEL_DESIGN_PODCAST.defaultDurationSec, 12 * 60 + 44);
  assert.equal(FAC07_EARTHQUAKE_INTRO_PODCAST.titleFa, 'چرا برخی ساختمان‌ها در زلزله فرونمی‌ریزند');
  assert.equal(FAC07_EARTHQUAKE_INTRO_PODCAST.defaultDurationSec, 19 * 60 + 11);
  assert.equal(FAC11_SPECIAL_INTRO_PODCAST.titleFa, 'چرا برج‌های چهل طبقه فرو نمی‌ریزند');
  assert.equal(FAC11_SPECIAL_INTRO_PODCAST.defaultDurationSec, 20 * 60 + 1);
  assert.equal(FAC02_STRUCTURAL_INTRO_PODCAST.titleFa, 'مسیر نیروهای نامرئی از سازه تا زمین');
  assert.equal(FAC02_STRUCTURAL_INTRO_PODCAST.defaultDurationSec, 25 * 60 + 10);
  assert.equal(FAC05_CONCRETE_INTRO_PODCAST.titleFa, 'نبرد بتن و فولاد با جاذبه');
  assert.equal(FAC05_CONCRETE_INTRO_PODCAST.defaultDurationSec, 20 * 60 + 19);
  assert.equal(FAC08_WATER_INTRO_PODCAST.titleFa, 'نبرد فیزیکی آب از لوله تا فاضلاب');
  assert.equal(FAC08_WATER_INTRO_PODCAST.defaultDurationSec, 22 * 60 + 8);
  assert.equal(FAC09_SURVEYING_INTRO_PODCAST.titleFa, 'چالش‌های واقعی نقشه‌برداری و طراحی مسیر');
  assert.equal(FAC09_SURVEYING_INTRO_PODCAST.defaultDurationSec, 26 * 60 + 10);
  assert.equal(FAC09_SURVEYING_LIDAR_PODCAST.titleFa, 'نقشه‌برداری عمران از مثلث فیثاغورس تا لایدار');
  assert.equal(FAC09_SURVEYING_LIDAR_PODCAST.defaultDurationSec, 17 * 60 + 36);
  assert.equal(FAC10_CONSTRUCTION_INTRO_PODCAST.titleFa, 'انفجار هزینه در پروژه‌های عمرانی');
  assert.equal(FAC10_CONSTRUCTION_INTRO_PODCAST.defaultDurationSec, 23 * 60 + 32);
  assert.equal(FAC10_CONSTRUCTION_ROADMAP_PODCAST.titleFa, 'نقشه راه مدیریت ساخت در عمران');
  assert.equal(FAC10_CONSTRUCTION_ROADMAP_PODCAST.defaultDurationSec, 16 * 60 + 20);
  assert.equal(FAC14_BASIC_SCIENCES_INTRO_PODCAST.titleFa, 'جنگ پنهان نیروهای طبیعت درون سازه‌ها');
  assert.equal(FAC14_BASIC_SCIENCES_INTRO_PODCAST.defaultDurationSec, 24 * 60 + 54);
  assert.equal(FAC13_ENGLISH_INTRO_PODCAST.titleFa, 'از توربین بادی ویلیام تا مهندسی عمران');
  assert.equal(FAC13_ENGLISH_INTRO_PODCAST.defaultDurationSec, 15 * 60 + 20);
  assert.equal(FAC13_ENGLISH_TERMS_PODCAST.titleFa, 'کلماتی که مانع فروپاشی سازه‌ها می‌شوند');
  assert.equal(FAC13_ENGLISH_TERMS_PODCAST.defaultDurationSec, 12 * 60 + 37);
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
  const englishReader = readFileSync(
    new URL('../../components/english/EnglishLessonReader.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(englishReader.includes('FacultyLessonPodcastPlayer'));
  assert.ok(englishReader.includes('facultyPodcastForLesson(lesson.id)'));
});
