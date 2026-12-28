import { resolveMediaRepoUrls } from '../../platform/media/media_resolver';
import type { ChopraAudioEpisode } from '../chopra/chopra_ch01_audio';

/**
 * NotebookLM intro podcasts for fac01 (Statics & Strength of Materials),
 * played with the same beautiful player as the Chopra podcasts.
 * Files live in the media repo (mehvarrah/daneshkade-omran-media):
 * jsDelivr primary, GitHub Raw fallback via resolveMediaRepoUrls.
 */

const STATICS_INTRO_URLS = resolveMediaRepoUrls(
  'audio/fac01-statics/fac01-statics-intro-ep01.m4a'
);
const STRENGTH_INTRO_URLS = resolveMediaRepoUrls(
  'audio/fac01-statics/fac01-strength-intro-ep01.m4a'
);

export const FAC01_STATICS_INTRO_PODCAST: ChopraAudioEpisode = {
  id: 'fac01-statics-intro-ep01',
  chapterBadge: 'EP. 1',
  gradientId: 'fac01-statics-intro-wave',
  testId: 'fac01-statics-intro-podcast-player',
  audioUrl: STATICS_INTRO_URLS.primaryUrl,
  fallbackAudioUrl: STATICS_INTRO_URLS.fallbackUrl,
  downloadName: 'fac01-statics-intro-ep01.m4a',
  defaultDurationSec: 1272, // 21:12
  kickerFa: 'پادکست صوتی · مقدمهٔ استاتیک',
  kickerEn: 'Audio Podcast · Introduction to Statics',
  titleFa: 'جنگ نامرئی نیروها در استاتیک',
  titleEn: 'The Invisible War of Forces in Statics',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی برای شروع استاتیک — از مفهوم نیرو و',
  subtitleFaCode: 'FBD',
  subtitleFaSuffix: 'تا تعادل و مسیر انتقال بار در سازه.',
  subtitleEn:
    'Two-host educational podcast introducing statics: forces, free-body diagrams, equilibrium and load paths.',
  downloadAriaFa: 'دانلود پادکست مقدمهٔ استاتیک',
  downloadAriaEn: 'Download the statics intro podcast',
  scrubberAriaFa: 'نوار زمان پادکست مقدمهٔ استاتیک',
  scrubberAriaEn: 'Statics intro podcast timeline',
  playAriaFa: 'پخش پادکست مقدمهٔ استاتیک',
  playAriaEn: 'Play the statics intro podcast',
  chapters: [],
};

export const FAC01_STRENGTH_INTRO_PODCAST: ChopraAudioEpisode = {
  id: 'fac01-strength-intro-ep01',
  chapterBadge: 'EP. 1',
  gradientId: 'fac01-strength-intro-wave',
  testId: 'fac01-strength-intro-podcast-player',
  audioUrl: STRENGTH_INTRO_URLS.primaryUrl,
  fallbackAudioUrl: STRENGTH_INTRO_URLS.fallbackUrl,
  downloadName: 'fac01-strength-intro-ep01.m4a',
  defaultDurationSec: 1318, // 21:58
  kickerFa: 'پادکست صوتی · مقدمهٔ مقاومت مصالح',
  kickerEn: 'Audio Podcast · Introduction to Strength of Materials',
  titleFa: 'چرا سازه‌ها زیر بار خراب نمی‌شوند',
  titleEn: "Why Structures Don't Collapse Under Load",
  subtitleFaPrefix: 'گفت‌وگوی آموزشی برای شروع مقاومت مصالح — از تنش و کرنش',
  subtitleFaCode: 'σ = P/A',
  subtitleFaSuffix: 'تا قانون هوک و رفتار مصالح زیر بار.',
  subtitleEn:
    'Two-host educational podcast introducing strength of materials: stress, strain, Hooke\'s law and how materials carry load.',
  downloadAriaFa: 'دانلود پادکست مقدمهٔ مقاومت مصالح',
  downloadAriaEn: 'Download the strength of materials intro podcast',
  scrubberAriaFa: 'نوار زمان پادکست مقدمهٔ مقاومت مصالح',
  scrubberAriaEn: 'Strength of materials intro podcast timeline',
  playAriaFa: 'پخش پادکست مقدمهٔ مقاومت مصالح',
  playAriaEn: 'Play the strength of materials intro podcast',
  chapters: [],
};

/** Lesson subtopic id -> intro podcast episode shown on that lesson. */
export const FAC01_LESSON_PODCASTS: Readonly<Record<string, ChopraAudioEpisode>> = {
  f1_statics_basics: FAC01_STATICS_INTRO_PODCAST,
  f1_stress_strain: FAC01_STRENGTH_INTRO_PODCAST,
};

export function fac01PodcastForLesson(lessonId: string): ChopraAudioEpisode | null {
  return FAC01_LESSON_PODCASTS[lessonId] ?? null;
}
