import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {
  CHOPRA_ALL_AUDIO_EPISODES,
  CHOPRA_CH01_AUDIO_CHAPTERS,
  CHOPRA_CH01_AUDIO_DEFAULT_DURATION_SEC,
  CHOPRA_CH01_AUDIO_EPISODE,
  CHOPRA_CH01_AUDIO_URL,
  CHOPRA_CH01_PLAYBACK_RATES,
  CHOPRA_CH02_AUDIO_CHAPTERS,
  CHOPRA_CH02_AUDIO_DEFAULT_DURATION_SEC,
  CHOPRA_CH02_AUDIO_EPISODE,
  CHOPRA_CH02_AUDIO_URL,
  CHOPRA_CH03_AUDIO_CHAPTERS,
  CHOPRA_CH03_AUDIO_DEFAULT_DURATION_SEC,
  CHOPRA_CH03_AUDIO_EPISODE,
  CHOPRA_CH03_AUDIO_URL,
  CHOPRA_CH04_AUDIO_CHAPTERS,
  CHOPRA_CH04_AUDIO_DEFAULT_DURATION_SEC,
  CHOPRA_CH04_AUDIO_EPISODE,
  CHOPRA_CH04_AUDIO_URL,
  CHOPRA_CH05_AUDIO_CHAPTERS,
  CHOPRA_CH05_AUDIO_DEFAULT_DURATION_SEC,
  CHOPRA_CH05_AUDIO_EPISODE,
  CHOPRA_CH05_AUDIO_URL,
  CHOPRA_CH06_AUDIO_CHAPTERS,
  CHOPRA_CH06_AUDIO_DEFAULT_DURATION_SEC,
  CHOPRA_CH06_AUDIO_EPISODE,
  CHOPRA_CH06_AUDIO_URL,
  CHOPRA_CH07_AUDIO_CHAPTERS,
  CHOPRA_CH07_AUDIO_DEFAULT_DURATION_SEC,
  CHOPRA_CH07_AUDIO_EPISODE,
  CHOPRA_CH07_AUDIO_URL,
  CHOPRA_CH08_AUDIO_CHAPTERS,
  CHOPRA_CH08_AUDIO_DEFAULT_DURATION_SEC,
  CHOPRA_CH08_AUDIO_EPISODE,
  CHOPRA_CH08_AUDIO_URL,
  clampAudioTime,
  computeProgressRatio,
  findActiveAudioChapter,
  formatAudioTime,
  generateWaveformBars,
  getActiveAudioChapter,
  getNextPlaybackRate,
  stepAudioTime,
} from './chopra_ch01_audio';

test('audio chapters are ordered monotonically within episode duration', () => {
  assert.equal(CHOPRA_CH01_AUDIO_CHAPTERS.length, 7);
  assert.equal(CHOPRA_CH01_AUDIO_CHAPTERS[0].timeSec, 0);
  for (let i = 1; i < CHOPRA_CH01_AUDIO_CHAPTERS.length; i++) {
    const prev = CHOPRA_CH01_AUDIO_CHAPTERS[i - 1];
    const curr = CHOPRA_CH01_AUDIO_CHAPTERS[i];
    assert.ok(curr.timeSec > prev.timeSec, `Chapter ${curr.id} must start after ${prev.id}`);
    assert.ok(
      curr.timeSec < CHOPRA_CH01_AUDIO_DEFAULT_DURATION_SEC,
      `Chapter ${curr.id} must be inside duration`
    );
  }
  assert.ok(CHOPRA_CH01_AUDIO_URL.endsWith('.m4a'));
});

test('Chapter 2 audio episode catalog has 7 verified monotonic chapters within 18:09', () => {
  assert.equal(CHOPRA_CH02_AUDIO_CHAPTERS.length, 7);
  assert.equal(CHOPRA_CH02_AUDIO_DEFAULT_DURATION_SEC, 1089);
  assert.equal(formatAudioTime(CHOPRA_CH02_AUDIO_DEFAULT_DURATION_SEC), '18:09');
  assert.equal(CHOPRA_CH02_AUDIO_CHAPTERS[0].timeSec, 0);
  for (let i = 1; i < CHOPRA_CH02_AUDIO_CHAPTERS.length; i++) {
    const prev = CHOPRA_CH02_AUDIO_CHAPTERS[i - 1];
    const curr = CHOPRA_CH02_AUDIO_CHAPTERS[i];
    assert.ok(curr.timeSec > prev.timeSec, `Ch2 ${curr.id} must start after ${prev.id}`);
    assert.ok(
      curr.timeSec < CHOPRA_CH02_AUDIO_DEFAULT_DURATION_SEC,
      `Ch2 ${curr.id} must be inside duration`
    );
  }
  assert.ok(CHOPRA_CH02_AUDIO_URL.endsWith('.m4a'));
  assert.notEqual(CHOPRA_CH01_AUDIO_EPISODE.gradientId, CHOPRA_CH02_AUDIO_EPISODE.gradientId);
  assert.notEqual(CHOPRA_CH01_AUDIO_EPISODE.testId, CHOPRA_CH02_AUDIO_EPISODE.testId);

  assert.equal(getActiveAudioChapter(0, CHOPRA_CH02_AUDIO_CHAPTERS).id, 'ch1');
  assert.equal(getActiveAudioChapter(88, CHOPRA_CH02_AUDIO_CHAPTERS).id, 'ch2');
  assert.equal(getActiveAudioChapter(277, CHOPRA_CH02_AUDIO_CHAPTERS).id, 'ch3');
  assert.equal(getActiveAudioChapter(508, CHOPRA_CH02_AUDIO_CHAPTERS).id, 'ch4');
  assert.equal(getActiveAudioChapter(617, CHOPRA_CH02_AUDIO_CHAPTERS).id, 'ch5');
  assert.equal(getActiveAudioChapter(764, CHOPRA_CH02_AUDIO_CHAPTERS).id, 'ch6');
  assert.equal(getActiveAudioChapter(935, CHOPRA_CH02_AUDIO_CHAPTERS).id, 'ch7');
  assert.equal(getActiveAudioChapter(1050, CHOPRA_CH02_AUDIO_CHAPTERS).id, 'ch7');
});

test('Chapter 3 audio episode catalog has 7 verified monotonic chapters within 17:50', () => {
  assert.equal(CHOPRA_CH03_AUDIO_CHAPTERS.length, 7);
  assert.equal(CHOPRA_CH03_AUDIO_DEFAULT_DURATION_SEC, 1070);
  assert.equal(formatAudioTime(CHOPRA_CH03_AUDIO_DEFAULT_DURATION_SEC), '17:50');
  assert.equal(CHOPRA_CH03_AUDIO_CHAPTERS[0].timeSec, 0);
  for (let i = 1; i < CHOPRA_CH03_AUDIO_CHAPTERS.length; i++) {
    const prev = CHOPRA_CH03_AUDIO_CHAPTERS[i - 1];
    const curr = CHOPRA_CH03_AUDIO_CHAPTERS[i];
    assert.ok(curr.timeSec > prev.timeSec, `Ch3 ${curr.id} must start after ${prev.id}`);
    assert.ok(
      curr.timeSec < CHOPRA_CH03_AUDIO_DEFAULT_DURATION_SEC,
      `Ch3 ${curr.id} must be inside duration`
    );
  }
  assert.ok(CHOPRA_CH03_AUDIO_URL.endsWith('.m4a'));
  assert.notEqual(CHOPRA_CH03_AUDIO_EPISODE.gradientId, CHOPRA_CH01_AUDIO_EPISODE.gradientId);
  assert.notEqual(CHOPRA_CH03_AUDIO_EPISODE.gradientId, CHOPRA_CH02_AUDIO_EPISODE.gradientId);
  assert.notEqual(CHOPRA_CH03_AUDIO_EPISODE.testId, CHOPRA_CH01_AUDIO_EPISODE.testId);
  assert.notEqual(CHOPRA_CH03_AUDIO_EPISODE.testId, CHOPRA_CH02_AUDIO_EPISODE.testId);

  assert.equal(getActiveAudioChapter(0, CHOPRA_CH03_AUDIO_CHAPTERS).id, 'ch1');
  assert.equal(getActiveAudioChapter(112, CHOPRA_CH03_AUDIO_CHAPTERS).id, 'ch2');
  assert.equal(getActiveAudioChapter(230, CHOPRA_CH03_AUDIO_CHAPTERS).id, 'ch3');
  assert.equal(getActiveAudioChapter(408, CHOPRA_CH03_AUDIO_CHAPTERS).id, 'ch4');
  assert.equal(getActiveAudioChapter(545, CHOPRA_CH03_AUDIO_CHAPTERS).id, 'ch5');
  assert.equal(getActiveAudioChapter(756, CHOPRA_CH03_AUDIO_CHAPTERS).id, 'ch6');
  assert.equal(getActiveAudioChapter(886, CHOPRA_CH03_AUDIO_CHAPTERS).id, 'ch7');
  assert.equal(getActiveAudioChapter(1050, CHOPRA_CH03_AUDIO_CHAPTERS).id, 'ch7');
});

test('Chapter 4 audio episode catalog has 7 verified monotonic chapters within 14:28', () => {
  assert.equal(CHOPRA_CH04_AUDIO_CHAPTERS.length, 7);
  assert.equal(CHOPRA_CH04_AUDIO_DEFAULT_DURATION_SEC, 868);
  assert.equal(formatAudioTime(CHOPRA_CH04_AUDIO_DEFAULT_DURATION_SEC), '14:28');
  assert.equal(CHOPRA_CH04_AUDIO_CHAPTERS[0].timeSec, 0);
  for (let i = 1; i < CHOPRA_CH04_AUDIO_CHAPTERS.length; i++) {
    const prev = CHOPRA_CH04_AUDIO_CHAPTERS[i - 1];
    const curr = CHOPRA_CH04_AUDIO_CHAPTERS[i];
    assert.ok(curr.timeSec > prev.timeSec, `Ch4 ${curr.id} must start after ${prev.id}`);
    assert.ok(
      curr.timeSec < CHOPRA_CH04_AUDIO_DEFAULT_DURATION_SEC,
      `Ch4 ${curr.id} must be inside duration`
    );
  }
  assert.ok(CHOPRA_CH04_AUDIO_URL.endsWith('.m4a'));

  const episodes = [
    CHOPRA_CH01_AUDIO_EPISODE,
    CHOPRA_CH02_AUDIO_EPISODE,
    CHOPRA_CH03_AUDIO_EPISODE,
    CHOPRA_CH04_AUDIO_EPISODE,
  ];
  assert.equal(new Set(episodes.map((e) => e.gradientId)).size, episodes.length);
  assert.equal(new Set(episodes.map((e) => e.testId)).size, episodes.length);
  assert.equal(new Set(episodes.map((e) => e.id)).size, episodes.length);

  assert.equal(getActiveAudioChapter(0, CHOPRA_CH04_AUDIO_CHAPTERS).id, 'ch1');
  assert.equal(getActiveAudioChapter(96, CHOPRA_CH04_AUDIO_CHAPTERS).id, 'ch2');
  assert.equal(getActiveAudioChapter(205, CHOPRA_CH04_AUDIO_CHAPTERS).id, 'ch3');
  assert.equal(getActiveAudioChapter(328, CHOPRA_CH04_AUDIO_CHAPTERS).id, 'ch4');
  assert.equal(getActiveAudioChapter(518, CHOPRA_CH04_AUDIO_CHAPTERS).id, 'ch5');
  assert.equal(getActiveAudioChapter(639, CHOPRA_CH04_AUDIO_CHAPTERS).id, 'ch6');
  assert.equal(getActiveAudioChapter(789, CHOPRA_CH04_AUDIO_CHAPTERS).id, 'ch7');
  assert.equal(getActiveAudioChapter(850, CHOPRA_CH04_AUDIO_CHAPTERS).id, 'ch7');
});

test('Chapter 5 audio episode catalog has 7 verified monotonic chapters within 19:38', () => {
  assert.equal(CHOPRA_CH05_AUDIO_CHAPTERS.length, 7);
  assert.equal(CHOPRA_CH05_AUDIO_DEFAULT_DURATION_SEC, 1178);
  assert.equal(formatAudioTime(CHOPRA_CH05_AUDIO_DEFAULT_DURATION_SEC), '19:38');
  assert.equal(CHOPRA_CH05_AUDIO_CHAPTERS[0].timeSec, 0);
  for (let i = 1; i < CHOPRA_CH05_AUDIO_CHAPTERS.length; i++) {
    const prev = CHOPRA_CH05_AUDIO_CHAPTERS[i - 1];
    const curr = CHOPRA_CH05_AUDIO_CHAPTERS[i];
    assert.ok(curr.timeSec > prev.timeSec, `Ch5 ${curr.id} must start after ${prev.id}`);
    assert.ok(
      curr.timeSec < CHOPRA_CH05_AUDIO_DEFAULT_DURATION_SEC,
      `Ch5 ${curr.id} must be inside duration`
    );
  }
  assert.ok(CHOPRA_CH05_AUDIO_URL.endsWith('.m4a'));

  const episodes = [
    CHOPRA_CH01_AUDIO_EPISODE,
    CHOPRA_CH02_AUDIO_EPISODE,
    CHOPRA_CH03_AUDIO_EPISODE,
    CHOPRA_CH04_AUDIO_EPISODE,
    CHOPRA_CH05_AUDIO_EPISODE,
  ];
  assert.equal(new Set(episodes.map((e) => e.gradientId)).size, episodes.length);
  assert.equal(new Set(episodes.map((e) => e.testId)).size, episodes.length);
  assert.equal(new Set(episodes.map((e) => e.id)).size, episodes.length);

  assert.equal(getActiveAudioChapter(0, CHOPRA_CH05_AUDIO_CHAPTERS).id, 'ch1');
  assert.equal(getActiveAudioChapter(135, CHOPRA_CH05_AUDIO_CHAPTERS).id, 'ch2');
  assert.equal(getActiveAudioChapter(295, CHOPRA_CH05_AUDIO_CHAPTERS).id, 'ch3');
  assert.equal(getActiveAudioChapter(495, CHOPRA_CH05_AUDIO_CHAPTERS).id, 'ch4');
  assert.equal(getActiveAudioChapter(657, CHOPRA_CH05_AUDIO_CHAPTERS).id, 'ch5');
  assert.equal(getActiveAudioChapter(810, CHOPRA_CH05_AUDIO_CHAPTERS).id, 'ch6');
  assert.equal(getActiveAudioChapter(1020, CHOPRA_CH05_AUDIO_CHAPTERS).id, 'ch7');
  assert.equal(getActiveAudioChapter(1150, CHOPRA_CH05_AUDIO_CHAPTERS).id, 'ch7');
});

test('Chapter 6 audio episode catalog has 7 verified monotonic chapters within 19:50', () => {
  assert.equal(CHOPRA_CH06_AUDIO_CHAPTERS.length, 7);
  assert.equal(CHOPRA_CH06_AUDIO_DEFAULT_DURATION_SEC, 1190);
  assert.equal(formatAudioTime(CHOPRA_CH06_AUDIO_DEFAULT_DURATION_SEC), '19:50');
  assert.equal(CHOPRA_CH06_AUDIO_CHAPTERS[0].timeSec, 0);
  for (let i = 1; i < CHOPRA_CH06_AUDIO_CHAPTERS.length; i++) {
    const prev = CHOPRA_CH06_AUDIO_CHAPTERS[i - 1];
    const curr = CHOPRA_CH06_AUDIO_CHAPTERS[i];
    assert.ok(curr.timeSec > prev.timeSec, `Ch6 ${curr.id} must start after ${prev.id}`);
    assert.ok(
      curr.timeSec < CHOPRA_CH06_AUDIO_DEFAULT_DURATION_SEC,
      `Ch6 ${curr.id} must be inside duration`
    );
  }
  assert.ok(CHOPRA_CH06_AUDIO_URL.endsWith('.m4a'));

  const episodes = [
    CHOPRA_CH01_AUDIO_EPISODE,
    CHOPRA_CH02_AUDIO_EPISODE,
    CHOPRA_CH03_AUDIO_EPISODE,
    CHOPRA_CH04_AUDIO_EPISODE,
    CHOPRA_CH05_AUDIO_EPISODE,
    CHOPRA_CH06_AUDIO_EPISODE,
  ];
  assert.equal(new Set(episodes.map((e) => e.gradientId)).size, episodes.length);
  assert.equal(new Set(episodes.map((e) => e.testId)).size, episodes.length);
  assert.equal(new Set(episodes.map((e) => e.id)).size, episodes.length);

  assert.equal(getActiveAudioChapter(0, CHOPRA_CH06_AUDIO_CHAPTERS).id, 'ch1');
  assert.equal(getActiveAudioChapter(167, CHOPRA_CH06_AUDIO_CHAPTERS).id, 'ch2');
  assert.equal(getActiveAudioChapter(382, CHOPRA_CH06_AUDIO_CHAPTERS).id, 'ch3');
  assert.equal(getActiveAudioChapter(554, CHOPRA_CH06_AUDIO_CHAPTERS).id, 'ch4');
  assert.equal(getActiveAudioChapter(709, CHOPRA_CH06_AUDIO_CHAPTERS).id, 'ch5');
  assert.equal(getActiveAudioChapter(885, CHOPRA_CH06_AUDIO_CHAPTERS).id, 'ch6');
  assert.equal(getActiveAudioChapter(992, CHOPRA_CH06_AUDIO_CHAPTERS).id, 'ch7');
  assert.equal(getActiveAudioChapter(1180, CHOPRA_CH06_AUDIO_CHAPTERS).id, 'ch7');
});

test('Chapter 7 audio episode catalog has 7 verified monotonic chapters within 23:36', () => {
  assert.equal(CHOPRA_CH07_AUDIO_CHAPTERS.length, 7);
  assert.equal(CHOPRA_CH07_AUDIO_DEFAULT_DURATION_SEC, 1416);
  assert.equal(formatAudioTime(CHOPRA_CH07_AUDIO_DEFAULT_DURATION_SEC), '23:36');
  assert.equal(CHOPRA_CH07_AUDIO_CHAPTERS[0].timeSec, 0);
  for (let i = 1; i < CHOPRA_CH07_AUDIO_CHAPTERS.length; i++) {
    const prev = CHOPRA_CH07_AUDIO_CHAPTERS[i - 1];
    const curr = CHOPRA_CH07_AUDIO_CHAPTERS[i];
    assert.ok(curr.timeSec > prev.timeSec, `Ch7 ${curr.id} must start after ${prev.id}`);
    assert.ok(
      curr.timeSec < CHOPRA_CH07_AUDIO_DEFAULT_DURATION_SEC,
      `Ch7 ${curr.id} must be inside duration`
    );
  }
  assert.ok(CHOPRA_CH07_AUDIO_URL.endsWith('.m4a'));

  const episodes = [
    CHOPRA_CH01_AUDIO_EPISODE,
    CHOPRA_CH02_AUDIO_EPISODE,
    CHOPRA_CH03_AUDIO_EPISODE,
    CHOPRA_CH04_AUDIO_EPISODE,
    CHOPRA_CH05_AUDIO_EPISODE,
    CHOPRA_CH06_AUDIO_EPISODE,
    CHOPRA_CH07_AUDIO_EPISODE,
  ];
  assert.equal(new Set(episodes.map((e) => e.gradientId)).size, episodes.length);
  assert.equal(new Set(episodes.map((e) => e.testId)).size, episodes.length);
  assert.equal(new Set(episodes.map((e) => e.id)).size, episodes.length);

  assert.equal(getActiveAudioChapter(0, CHOPRA_CH07_AUDIO_CHAPTERS).id, 'ch1');
  assert.equal(getActiveAudioChapter(146, CHOPRA_CH07_AUDIO_CHAPTERS).id, 'ch2');
  assert.equal(getActiveAudioChapter(345, CHOPRA_CH07_AUDIO_CHAPTERS).id, 'ch3');
  assert.equal(getActiveAudioChapter(505, CHOPRA_CH07_AUDIO_CHAPTERS).id, 'ch4');
  assert.equal(getActiveAudioChapter(662, CHOPRA_CH07_AUDIO_CHAPTERS).id, 'ch5');
  assert.equal(getActiveAudioChapter(884, CHOPRA_CH07_AUDIO_CHAPTERS).id, 'ch6');
  assert.equal(getActiveAudioChapter(1120, CHOPRA_CH07_AUDIO_CHAPTERS).id, 'ch7');
  assert.equal(getActiveAudioChapter(1400, CHOPRA_CH07_AUDIO_CHAPTERS).id, 'ch7');
});

test('Chapter 8 audio episode catalog has 7 verified monotonic chapters within 22:02', () => {
  assert.equal(CHOPRA_CH08_AUDIO_CHAPTERS.length, 7);
  assert.equal(CHOPRA_CH08_AUDIO_DEFAULT_DURATION_SEC, 1322);
  assert.equal(formatAudioTime(CHOPRA_CH08_AUDIO_DEFAULT_DURATION_SEC), '22:02');
  assert.equal(CHOPRA_CH08_AUDIO_CHAPTERS[0].timeSec, 0);
  for (let i = 1; i < CHOPRA_CH08_AUDIO_CHAPTERS.length; i++) {
    const prev = CHOPRA_CH08_AUDIO_CHAPTERS[i - 1];
    const curr = CHOPRA_CH08_AUDIO_CHAPTERS[i];
    assert.ok(curr.timeSec > prev.timeSec, `Ch8 ${curr.id} must start after ${prev.id}`);
    assert.ok(
      curr.timeSec < CHOPRA_CH08_AUDIO_DEFAULT_DURATION_SEC,
      `Ch8 ${curr.id} must be inside duration`
    );
  }
  assert.ok(CHOPRA_CH08_AUDIO_URL.endsWith('.m4a'));

  const episodes = [
    CHOPRA_CH01_AUDIO_EPISODE,
    CHOPRA_CH02_AUDIO_EPISODE,
    CHOPRA_CH03_AUDIO_EPISODE,
    CHOPRA_CH04_AUDIO_EPISODE,
    CHOPRA_CH05_AUDIO_EPISODE,
    CHOPRA_CH06_AUDIO_EPISODE,
    CHOPRA_CH07_AUDIO_EPISODE,
    CHOPRA_CH08_AUDIO_EPISODE,
  ];
  assert.equal(new Set(episodes.map((e) => e.gradientId)).size, episodes.length);
  assert.equal(new Set(episodes.map((e) => e.testId)).size, episodes.length);
  assert.equal(new Set(episodes.map((e) => e.id)).size, episodes.length);

  assert.equal(getActiveAudioChapter(0, CHOPRA_CH08_AUDIO_CHAPTERS).id, 'ch1');
  assert.equal(getActiveAudioChapter(125, CHOPRA_CH08_AUDIO_CHAPTERS).id, 'ch2');
  assert.equal(getActiveAudioChapter(308, CHOPRA_CH08_AUDIO_CHAPTERS).id, 'ch3');
  assert.equal(getActiveAudioChapter(546, CHOPRA_CH08_AUDIO_CHAPTERS).id, 'ch4');
  assert.equal(getActiveAudioChapter(750, CHOPRA_CH08_AUDIO_CHAPTERS).id, 'ch5');
  assert.equal(getActiveAudioChapter(934, CHOPRA_CH08_AUDIO_CHAPTERS).id, 'ch6');
  assert.equal(getActiveAudioChapter(1073, CHOPRA_CH08_AUDIO_CHAPTERS).id, 'ch7');
  assert.equal(getActiveAudioChapter(1300, CHOPRA_CH08_AUDIO_CHAPTERS).id, 'ch7');
});

test('formatAudioTime formats mm:ss, handles edge cases and hours', () => {
  assert.equal(formatAudioTime(0), '00:00');
  assert.equal(formatAudioTime(-12), '00:00');
  assert.equal(formatAudioTime(Number.NaN), '00:00');
  assert.equal(formatAudioTime(153), '02:33');
  assert.equal(formatAudioTime(461.9), '07:41');
  assert.equal(formatAudioTime(1014), '16:54');
  assert.equal(formatAudioTime(3665), '1:01:05');
});

test('clampAudioTime and stepAudioTime stay safely within [0, duration]', () => {
  assert.equal(clampAudioTime(-5, 1014), 0);
  assert.equal(clampAudioTime(Number.NaN, 1014), 0);
  assert.equal(clampAudioTime(500, 1014), 500);
  assert.equal(clampAudioTime(2500, 1014), 1014);

  assert.equal(stepAudioTime(10, -15, 1014), 0);
  assert.equal(stepAudioTime(100, 15, 1014), 115);
  assert.equal(stepAudioTime(1005, 15, 1014), 1014);
});

test('getActiveAudioChapter resolves exact timestamps and mid-chapter positions', () => {
  assert.equal(getActiveAudioChapter(0).id, 'ch1');
  assert.equal(getActiveAudioChapter(152).id, 'ch1');
  assert.equal(getActiveAudioChapter(153).id, 'ch2');
  assert.equal(getActiveAudioChapter(461).id, 'ch4');
  assert.equal(getActiveAudioChapter(460.85).id, 'ch4');
  assert.equal(getActiveAudioChapter(777).id, 'ch6');
  assert.equal(getActiveAudioChapter(999).id, 'ch7');
});

test('getNextPlaybackRate cycles cleanly through presets', () => {
  assert.equal(getNextPlaybackRate(1), 1.25);
  assert.equal(getNextPlaybackRate(1.5), 2);
  assert.equal(getNextPlaybackRate(2), CHOPRA_CH01_PLAYBACK_RATES[0]);
  assert.equal(getNextPlaybackRate(99), CHOPRA_CH01_PLAYBACK_RATES[0]);
});

test('computeProgressRatio and generateWaveformBars produce bounded deterministic values', () => {
  assert.equal(computeProgressRatio(0, 1014), 0);
  assert.equal(computeProgressRatio(507, 1014), 0.5);
  assert.equal(computeProgressRatio(1200, 1014), 1);
  assert.equal(computeProgressRatio(50, 0), 0);

  const a = generateWaveformBars(64);
  const b = generateWaveformBars(64);
  assert.equal(a.length, 64);
  assert.deepEqual(a, b);
  for (const v of a) {
    assert.ok(v >= 0.22 && v <= 1.0, `bar height ${v} out of range`);
  }
});

test('all Chopra Ch. 1–8 audio episode and chapter math expressions compile cleanly in KaTeX with zero raw underscore math', () => {
  const episodes = [
    CHOPRA_CH01_AUDIO_EPISODE,
    CHOPRA_CH02_AUDIO_EPISODE,
    CHOPRA_CH03_AUDIO_EPISODE,
    CHOPRA_CH04_AUDIO_EPISODE,
    CHOPRA_CH05_AUDIO_EPISODE,
    CHOPRA_CH06_AUDIO_EPISODE,
    CHOPRA_CH07_AUDIO_EPISODE,
    CHOPRA_CH08_AUDIO_EPISODE,
  ];
  let formulaCount = 0;

  for (const ep of episodes) {
    const strings = [
      ep.titleFa,
      ep.titleEn,
      ep.subtitleFaPrefix,
      ep.subtitleFaCode,
      ep.subtitleFaSuffix,
      ep.subtitleEn,
      ...ep.chapters.flatMap((c) => [c.titleFa, c.titleEn, c.summaryFa, c.summaryEn]),
    ];

    for (const str of strings) {
      const dollarRe = /\$([^$\n]+)\$/g;
      let m: RegExpExecArray | null;
      while ((m = dollarRe.exec(str)) !== null) {
        formulaCount++;
        assert.doesNotThrow(
          () => katex.renderToString(m![1], { throwOnError: true, strict: false }),
          `KaTeX failed in ${ep.id} for formula: ${m[1]}`
        );
      }
      const outsideMath = str.replace(/\$(?:\\.|[^$\n\\])+\$/g, '');
      assert.equal(
        /[A-Za-zωζβρ]_[A-Za-z0-9{]/.test(outsideMath),
        false,
        `Found raw un-delimited underscore math in ${ep.id}: ${outsideMath}`
      );
    }
  }

  assert.ok(formulaCount >= 120, `Expected rich KaTeX formulas across Ch. 1–8, got ${formulaCount}`);
});

test('all 23 Chopra episodes resolve via daneshkade-omran-media jsDelivr + GitHub Raw fallback with valid KaTeX and unique IDs', () => {
  assert.equal(CHOPRA_ALL_AUDIO_EPISODES.length, 23);
  assert.equal(new Set(CHOPRA_ALL_AUDIO_EPISODES.map((e) => e.id)).size, 23);
  assert.equal(new Set(CHOPRA_ALL_AUDIO_EPISODES.map((e) => e.gradientId)).size, 23);
  assert.equal(new Set(CHOPRA_ALL_AUDIO_EPISODES.map((e) => e.testId)).size, 23);
  assert.equal(new Set(CHOPRA_ALL_AUDIO_EPISODES.map((e) => e.audioUrl)).size, 23);
  assert.equal(new Set(CHOPRA_ALL_AUDIO_EPISODES.map((e) => e.fallbackAudioUrl)).size, 23);

  CHOPRA_ALL_AUDIO_EPISODES.forEach((ep, idx) => {
    const padded = String(idx + 1).padStart(2, '0');
    assert.equal(ep.id, `chopra-ch${padded}`);
    assert.equal(
      ep.audioUrl,
      `https://cdn.jsdelivr.net/gh/mehvarrah/daneshkade-omran-media@main/audio/fac07/chopra/ch${padded}.m4a`
    );
    assert.equal(
      ep.fallbackAudioUrl,
      `https://raw.githubusercontent.com/mehvarrah/daneshkade-omran-media/main/audio/fac07/chopra/ch${padded}.m4a`
    );
    assert.ok(ep.defaultDurationSec >= 600, `Duration for ${ep.id} should be valid`);
    if (idx < 8) {
      assert.ok(ep.localAudioUrl?.endsWith('.m4a'), `Expected local fallback preserved for ${ep.id}`);
      assert.equal(ep.chapters.length, 7);
      assert.ok(!ep.approximateChapters, `Ch. 1–8 should keep exact timestamps for ${ep.id}`);
    } else {
      assert.equal(ep.approximateChapters, true, `Expected approximateChapters=true for ${ep.id}`);
      assert.ok(ep.chapters.length >= 4, `Expected >=4 sections for ${ep.id}`);
    }

    assert.equal(ep.chapters[0].timeSec, 0, `First section of ${ep.id} must start at 0`);
    for (let i = 1; i < ep.chapters.length; i++) {
      const prev = ep.chapters[i - 1];
      const curr = ep.chapters[i];
      assert.ok(curr.timeSec > prev.timeSec, `${ep.id} section ${curr.id} must start after ${prev.id}`);
      assert.ok(
        curr.timeSec < ep.defaultDurationSec,
        `${ep.id} section ${curr.id} must be inside duration`
      );
    }

    const strings = [
      ep.titleFa,
      ep.titleEn,
      ep.subtitleFaPrefix,
      ep.subtitleFaCode,
      ep.subtitleFaSuffix,
      ep.subtitleEn,
      ...ep.chapters.flatMap((c) => [c.titleFa, c.titleEn, c.summaryFa, c.summaryEn]),
    ];
    for (const str of strings) {
      const dollarRe = /\$([^$\n]+)\$/g;
      let m: RegExpExecArray | null;
      while ((m = dollarRe.exec(str)) !== null) {
        assert.doesNotThrow(
          () => katex.renderToString(m![1], { throwOnError: true, strict: false }),
          `KaTeX failed in ${ep.id} for formula: ${m[1]}`
        );
      }
      const outsideMath = str.replace(/\$(?:\\.|[^$\n\\])+\$/g, '');
      assert.equal(
        /[A-Za-zωζβρ]_[A-Za-z0-9{]/.test(outsideMath),
        false,
        `Found raw un-delimited underscore math in ${ep.id}: ${outsideMath}`
      );
    }
  });

  assert.equal(findActiveAudioChapter(0, []), null);
  assert.equal(findActiveAudioChapter(100, CHOPRA_CH01_AUDIO_CHAPTERS)?.id, 'ch1');
});
