import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildSmartUniversityReminders,
  computeNotificationStats,
  filterAndSortNotifications,
  formatRelativeNotificationTime,
  isWithinQuietHours,
  sanitizeNotificationRoute,
  type UniversityNotificationItem,
} from './notification_engine';

test('sanitizeNotificationRoute allows internal routes and blocks dangerous protocols/external hosts', () => {
  assert.equal(sanitizeNotificationRoute('#/journey'), '#/journey');
  assert.equal(sanitizeNotificationRoute('/dashboard?tab=review'), '#/dashboard?tab=review');
  assert.equal(sanitizeNotificationRoute('javascript:alert(1)'), null);
  assert.equal(sanitizeNotificationRoute('data:text/html,<h1>x</h1>'), null);
  assert.equal(sanitizeNotificationRoute('https://evil.example.com'), null);
  assert.equal(sanitizeNotificationRoute('//evil.example.com'), null);
  assert.equal(sanitizeNotificationRoute(''), null);
  assert.equal(sanitizeNotificationRoute(null), null);
});

test('isWithinQuietHours handles overnight and daytime spans accurately', () => {
  // Overnight 23:00 -> 07:00
  assert.equal(isWithinQuietHours(new Date('2026-12-31T23:30:00'), 23, 7), true);
  assert.equal(isWithinQuietHours(new Date('2026-12-31T03:15:00'), 23, 7), true);
  assert.equal(isWithinQuietHours(new Date('2026-12-31T07:00:00'), 23, 7), false);
  assert.equal(isWithinQuietHours(new Date('2026-12-31T14:00:00'), 23, 7), false);
  // Daytime 13:00 -> 16:00
  assert.equal(isWithinQuietHours(new Date('2026-12-31T14:00:00'), 13, 16), true);
  assert.equal(isWithinQuietHours(new Date('2026-12-31T16:30:00'), 13, 16), false);
  // Same start/end disables quiet hours
  assert.equal(isWithinQuietHours(new Date('2026-12-31T14:00:00'), 22, 22), false);
});

test('filterAndSortNotifications supports Persian normalization, categories, and archive separation', () => {
  const items: UniversityNotificationItem[] = [
    {
      id: 'n1',
      source: 'server',
      category: 'announcement',
      priority: 'urgent',
      titleFa: 'اطلاعيه مهم آزمون جامع',
      titleEn: 'Important Exam Notice',
      bodyFa: 'ثبت‌نام آزمون كنكور ارشد شروع شد',
      bodyEn: 'Registration opened',
      actionRoute: '#/journey',
      actionLabelFa: 'ورود',
      actionLabelEn: 'Open',
      readAt: null,
      archivedAt: null,
      createdAt: '2026-12-31T10:00:00Z',
    },
    {
      id: 'n2',
      source: 'server',
      category: 'security',
      priority: 'high',
      titleFa: 'تغییر رمز عبور',
      titleEn: 'Password changed',
      bodyFa: 'نشست‌های قبلی قطع شد',
      bodyEn: 'Previous sessions revoked',
      actionRoute: null,
      actionLabelFa: null,
      actionLabelEn: null,
      readAt: '2026-12-31T10:05:00Z',
      archivedAt: null,
      createdAt: '2026-12-31T11:00:00Z',
    },
    {
      id: 'n3',
      source: 'server',
      category: 'academic',
      priority: 'normal',
      titleFa: 'بایگانی‌شده',
      titleEn: 'Archived',
      bodyFa: 'قدیمی',
      bodyEn: 'Old',
      actionRoute: null,
      actionLabelFa: null,
      actionLabelEn: null,
      readAt: '2026-12-30T10:00:00Z',
      archivedAt: '2026-12-30T12:00:00Z',
      createdAt: '2026-12-30T09:00:00Z',
    },
  ];

  // Arabic ي / ك normalized to Persian ی / ک
  const searched = filterAndSortNotifications(items, {
    category: 'all',
    status: 'all',
    search: 'کنکور',
  });
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, 'n1');

  const archived = filterAndSortNotifications(items, {
    category: 'all',
    status: 'archived',
    search: '',
  });
  assert.equal(archived.length, 1);
  assert.equal(archived[0].id, 'n3');

  const stats = computeNotificationStats(items);
  assert.equal(stats.totalInbox, 2);
  assert.equal(stats.unreadCount, 1);
  assert.equal(stats.archivedCount, 1);
  assert.equal(stats.urgentUnread, 1);
  assert.equal(stats.announcementsUnread, 1);
});

test('buildSmartUniversityReminders covers faculties, review/exams, labs, podcasts, journey, and backup', () => {
  const reminders = buildSmartUniversityReminders({
    isSignedIn: true,
    completedLessonsCount: 4,
    dueReviewsCount: 6,
    examsCount: 2,
    bookmarksCount: 1,
    notesCount: 1,
    savedProjectsCount: 0,
    journeyXp: 240,
    journeyStreak: 5,
    hasResumeLesson: true,
    resumeLessonLabelFa: 'دینامیک سازه — فصل ۸',
    resumeFacultyId: 'fac07',
    hasPodcastResume: true,
    nowIso: '2026-12-31T10:00:00Z',
  });

  const ids = reminders.map((r) => r.id);
  assert.ok(ids.some((id) => id.startsWith('smart:review_due:')));
  assert.ok(ids.some((id) => id.startsWith('smart:resume_lesson:fac07')));
  assert.ok(ids.some((id) => id.startsWith('smart:journey_streak:')));
  assert.ok(ids.includes('smart:labs_3d_explore'));
  assert.ok(ids.includes('smart:podcasts_resume'));
  assert.ok(ids.some((id) => id.startsWith('smart:backup_reminder:')));
  assert.ok(reminders.every((r) => sanitizeNotificationRoute(r.actionRoute) !== null));
});

test('formatRelativeNotificationTime renders readable Persian and English relative stamps', () => {
  const now = Date.parse('2026-12-31T12:00:00Z');
  assert.equal(formatRelativeNotificationTime('2026-12-31T11:59:40Z', true, now), 'هم‌اکنون');
  assert.equal(formatRelativeNotificationTime('2026-12-31T11:50:00Z', false, now), '10m ago');
  assert.equal(formatRelativeNotificationTime('2026-12-31T09:00:00Z', false, now), '3h ago');
});
