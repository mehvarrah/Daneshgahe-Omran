import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHOPRA_CH08_CHECKPOINT_QUESTIONS,
  CHOPRA_CH08_FLASHCARDS,
  DEFAULT_STUDY_PREFERENCES,
  findExamQuestionDescriptor,
  findFlashcardDescriptor,
  formatExamTitle,
  formatMediaTimestamp,
  normalizeStudyPreferences,
} from './study_preferences';

test('normalizeStudyPreferences clamps invalid fields safely to defaults', () => {
  assert.deepEqual(normalizeStudyPreferences(null), DEFAULT_STUDY_PREFERENCES);
  assert.deepEqual(
    normalizeStudyPreferences({
      defaultPlaybackRate: 99,
      dailyReviewTarget: 999,
      dailyStudyMinutesGoal: 999,
      focusSessionMinutes: 999,
      breakSessionMinutes: 999,
      readingDensity: 'giant',
      formulaScale: 'huge',
      weeklyRestDay: 'mon',
      autoJumpReadingPart: 'yes',
      autoCuePodcast: false,
      deskSurface: 'sepia',
      siteFont: 'unknown-font',
    }),
    {
      ...DEFAULT_STUDY_PREFERENCES,
      defaultPlaybackRate: 1,
      dailyReviewTarget: 10,
      autoJumpReadingPart: true,
      autoCuePodcast: false,
      deskSurface: 'sepia',
      siteFont: 'vazirmatn',
    }
  );
  assert.deepEqual(
    normalizeStudyPreferences({
      defaultPlaybackRate: 1.25,
      dailyReviewTarget: 20,
      dailyStudyMinutesGoal: 60,
      focusSessionMinutes: 40,
      breakSessionMinutes: 10,
      readingDensity: 'spacious',
      formulaScale: 'large',
      weeklyRestDay: 'thu',
      soundEffectsEnabled: false,
      keyboardShortcutsEnabled: false,
      reducedMotionOverride: true,
      autoJumpReadingPart: false,
      autoCuePodcast: true,
      deskSurface: 'theme',
      siteFont: 'iransansx',
      notificationsQuietHoursEnabled: true,
      notificationsQuietStartHour: 22,
      notificationsQuietEndHour: 6,
      notificationsCategories: { announcement: true, academic: false, exam: true, security: true, system: false },
    }),
    {
      ...DEFAULT_STUDY_PREFERENCES,
      defaultPlaybackRate: 1.25,
      dailyReviewTarget: 20,
      dailyStudyMinutesGoal: 60,
      focusSessionMinutes: 40,
      breakSessionMinutes: 10,
      readingDensity: 'spacious',
      formulaScale: 'large',
      weeklyRestDay: 'thu',
      soundEffectsEnabled: false,
      keyboardShortcutsEnabled: false,
      reducedMotionOverride: true,
      autoJumpReadingPart: false,
      autoCuePodcast: true,
      deskSurface: 'theme',
      siteFont: 'iransansx',
      notificationsQuietHoursEnabled: true,
      notificationsQuietStartHour: 22,
      notificationsQuietEndHour: 6,
      notificationsCategories: { announcement: true, academic: false, exam: true, security: true, system: false },
    }
  );
  assert.equal(normalizeStudyPreferences({ siteFont: 'mahin' }).siteFont, 'mahin');
  assert.equal(normalizeStudyPreferences({ notificationsQuietStartHour: 99 }).notificationsQuietStartHour, 23);
});

test('formatMediaTimestamp formats mm:ss and h:mm:ss cleanly', () => {
  assert.equal(formatMediaTimestamp(0), '00:00');
  assert.equal(formatMediaTimestamp(-15), '00:00');
  assert.equal(formatMediaTimestamp(185), '03:05');
  assert.equal(formatMediaTimestamp(3661), '1:01:01');
});

test('Chopra Ch. 8 lightweight review descriptors resolve cards and questions accurately', () => {
  assert.equal(CHOPRA_CH08_FLASHCARDS.length, 4);
  assert.equal(CHOPRA_CH08_CHECKPOINT_QUESTIONS.length, 3);
  const card = findFlashcardDescriptor('chopra_ch08', 'ch08_c1');
  assert.ok(card && card.contentId === 'f7_ch08' && card.sectionKey === '§8.1');
  const q = findExamQuestionDescriptor('chopra_ch08_checkpoint', 'ch08_q2');
  assert.ok(q && q.contentId === 'f7_ch08' && q.sectionKey === '§8.5');
  assert.ok(formatExamTitle('chopra_ch08_checkpoint', true).includes('فصل ۸'));
});
