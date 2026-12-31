export type NotificationCategory =
  | 'announcement'
  | 'academic'
  | 'exam'
  | 'security'
  | 'system';

export type NotificationPriority = 'low' | 'normal' | 'high' | 'urgent';

export type NotificationStatusFilter = 'all' | 'unread' | 'archived';

export interface UniversityNotificationItem {
  id: string;
  source: 'server' | 'smart_local';
  category: NotificationCategory;
  priority: NotificationPriority;
  titleFa: string;
  titleEn: string;
  bodyFa: string;
  bodyEn: string;
  actionRoute: string | null;
  actionLabelFa: string | null;
  actionLabelEn: string | null;
  readAt: string | null;
  archivedAt: string | null;
  createdAt: string;
}

export interface NotificationFilterOptions {
  category: 'all' | NotificationCategory;
  status: NotificationStatusFilter;
  search: string;
}

export interface NotificationStats {
  totalInbox: number;
  unreadCount: number;
  archivedCount: number;
  urgentUnread: number;
  announcementsUnread: number;
  academicAndExamUnread: number;
  securityUnread: number;
}

export interface StudentUniversityPulseInput {
  isSignedIn: boolean;
  completedLessonsCount: number;
  dueReviewsCount: number;
  examsCount: number;
  bookmarksCount: number;
  notesCount: number;
  savedProjectsCount: number;
  journeyXp: number;
  journeyStreak: number;
  hasResumeLesson: boolean;
  resumeLessonLabelFa?: string;
  resumeFacultyId?: string | null;
  hasPodcastResume: boolean;
  nowIso?: string;
}

/**
 * Strictly allows only safe internal SPA routes (`#/...` or `/...`, never `javascript:`, `data:`, `//`, or external domains).
 */
export function sanitizeNotificationRoute(route: string | null | undefined): string | null {
  if (!route || typeof route !== 'string') return null;
  const trimmed = route.trim();
  if (!trimmed || trimmed.length > 200) return null;
  if (/[\r\n\0]/.test(trimmed)) return null;
  if (trimmed.startsWith('//')) return null;
  if (trimmed.startsWith('#/')) return trimmed;
  if (trimmed.startsWith('/') && !trimmed.startsWith('/\\')) return `#${trimmed}`;
  return null;
}

export function normalizePersianQuery(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ');
}

/**
 * Evaluates whether `now` falls inside a user's configured quiet hours window.
 * Supports both overnight spans (e.g. 23 -> 7) and daytime spans (e.g. 13 -> 15).
 */
export function isWithinQuietHours(
  now: Date,
  startHour: number,
  endHour: number
): boolean {
  const s = ((Math.floor(startHour) % 24) + 24) % 24;
  const e = ((Math.floor(endHour) % 24) + 24) % 24;
  if (s === e) return false;
  const h = now.getHours();
  if (s < e) {
    return h >= s && h < e;
  }
  return h >= s || h < e;
}

export function filterAndSortNotifications(
  items: readonly UniversityNotificationItem[],
  opts: NotificationFilterOptions
): UniversityNotificationItem[] {
  const q = normalizePersianQuery(opts.search);

  return items
    .filter((item) => {
      if (opts.status === 'archived') {
        if (!item.archivedAt) return false;
      } else if (opts.status === 'unread') {
        if (item.archivedAt || item.readAt) return false;
      } else {
        if (item.archivedAt) return false;
      }

      if (opts.category !== 'all' && item.category !== opts.category) {
        return false;
      }

      if (q) {
        const hay = normalizePersianQuery(
          `${item.titleFa} ${item.titleEn} ${item.bodyFa} ${item.bodyEn}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      // Unread urgent items bubble slightly above older read items only when created close;
      // primary sort is strictly newest-first for predictable inbox reading.
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    });
}

export function computeNotificationStats(
  items: readonly UniversityNotificationItem[]
): NotificationStats {
  let totalInbox = 0;
  let unreadCount = 0;
  let archivedCount = 0;
  let urgentUnread = 0;
  let announcementsUnread = 0;
  let academicAndExamUnread = 0;
  let securityUnread = 0;

  for (const item of items) {
    if (item.archivedAt) {
      archivedCount += 1;
      continue;
    }
    totalInbox += 1;
    if (!item.readAt) {
      unreadCount += 1;
      if (item.priority === 'urgent' || item.priority === 'high') {
        urgentUnread += 1;
      }
      if (item.category === 'announcement') announcementsUnread += 1;
      if (item.category === 'academic' || item.category === 'exam') {
        academicAndExamUnread += 1;
      }
      if (item.category === 'security') securityUnread += 1;
    }
  }

  return {
    totalInbox,
    unreadCount,
    archivedCount,
    urgentUnread,
    announcementsUnread,
    academicAndExamUnread,
    securityUnread,
  };
}

export function formatRelativeNotificationTime(
  iso: string,
  isFa: boolean,
  nowMs = Date.now()
): string {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return '';
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 60) return isFa ? 'هم‌اکنون' : 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return isFa
      ? `${diffMin.toLocaleString('fa-IR')} دقیقه پیش`
      : `${diffMin}m ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return isFa
      ? `${diffHr.toLocaleString('fa-IR')} ساعت پیش`
      : `${diffHr}h ago`;
  }
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 14) {
    return isFa
      ? `${diffDay.toLocaleString('fa-IR')} روز پیش`
      : `${diffDay}d ago`;
  }
  try {
    return new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en-US', {
      month: 'short',
      day: 'numeric',
    }).format(new Date(ts));
  } catch {
    return iso.slice(0, 10);
  }
}

/**
 * Generates deterministic, non-spammy smart university reminders covering ALL major
 * parts of Daneshgahe Omran (Faculties, Learning Journey, Review/Exams, Engineering Labs/3D,
 * Podcasts, and Library/Backup), usable for both signed-in students and guests.
 */
export function buildSmartUniversityReminders(
  input: StudentUniversityPulseInput
): UniversityNotificationItem[] {
  const baseMs = input.nowIso ? Date.parse(input.nowIso) : Date.now();
  const safeBase = Number.isFinite(baseMs) ? baseMs : Date.now();
  const dayKey = new Date(safeBase).toISOString().slice(0, 10);
  const reminders: UniversityNotificationItem[] = [];

  // 1. Smart Review & Exams Queue (SM-2 Flashcards + Wrong Questions)
  if (input.dueReviewsCount > 0) {
    reminders.push({
      id: `smart:review_due:${dayKey}`,
      source: 'smart_local',
      category: 'exam',
      priority: input.dueReviewsCount >= 5 ? 'high' : 'normal',
      titleFa: `${input.dueReviewsCount.toLocaleString('fa-IR')} مورد آمادهٔ مرور هوشمند امروز`,
      titleEn: `${input.dueReviewsCount} Item(s) Ready for Today's Review`,
      bodyFa:
        'فلش‌کارت‌های سررسیدشده و خطاهای آزمون‌های قبلی شما برای تثبیت حافظهٔ بلندمدت آمادهٔ مرور هستند.',
      bodyEn:
        'Your due spaced-repetition flashcards and missed exam items are ready for review.',
      actionRoute: '#/dashboard?tab=review',
      actionLabelFa: 'شروع مرور امروز',
      actionLabelEn: 'Start Today Review',
      readAt: null,
      archivedAt: null,
      createdAt: new Date(safeBase - 2 * 60_000).toISOString(),
    });
  } else if (input.examsCount === 0) {
    reminders.push({
      id: 'smart:exam_arshad_intro',
      source: 'smart_local',
      category: 'exam',
      priority: 'normal',
      titleFa: 'شبیه‌ساز کنکور ارشد عمران (۳۱۲۰ سوال) آماده است',
      titleEn: 'Arshad Civil Exam Simulator (3,120 Questions) Ready',
      bodyFa:
        'در بخش مسیر یادگیری می‌توانید آزمون آزمایشی تصادفی با تحلیل نمره و ترجمهٔ فارسی زبان تخصصی برگزار کنید.',
      bodyEn:
        'Take a randomized practice exam in Learning Journey with instant analytics and full Persian translations.',
      actionRoute: '#/journey',
      actionLabelFa: 'ورود به آزمون آزمایشی',
      actionLabelEn: 'Open Mock Exam',
      readAt: null,
      archivedAt: null,
      createdAt: new Date(safeBase - 8 * 60_000).toISOString(),
    });
  }

  // 2. Faculties & Lessons Resume / Start
  if (input.hasResumeLesson && input.resumeFacultyId) {
    reminders.push({
      id: `smart:resume_lesson:${input.resumeFacultyId}`,
      source: 'smart_local',
      category: 'academic',
      priority: 'normal',
      titleFa: 'ادامهٔ آخرین درس مطالعه‌شده',
      titleEn: 'Resume Your Last Studied Lesson',
      bodyFa: input.resumeLessonLabelFa
        ? `درس «${input.resumeLessonLabelFa}» دقیقاً از آخرین بخش خوانده‌شده آمادهٔ ادامه است.`
        : 'آخرین درس مطالعه‌شدهٔ شما در دانشکده آمادهٔ ادامه از همان نقطهٔ قبلی است.',
      bodyEn: 'Pick up right where you left off in your latest Civil Engineering faculty lesson.',
      actionRoute: `#/faculties/${input.resumeFacultyId}`,
      actionLabelFa: 'ادامهٔ درس',
      actionLabelEn: 'Resume Lesson',
      readAt: null,
      archivedAt: null,
      createdAt: new Date(safeBase - 15 * 60_000).toISOString(),
    });
  } else if (input.completedLessonsCount === 0) {
    reminders.push({
      id: 'smart:faculties_welcome',
      source: 'smart_local',
      category: 'academic',
      priority: 'normal',
      titleFa: '۱۴ دانشکدهٔ مهندسی عمران در دسترس شماست',
      titleEn: '14 Civil Engineering Faculties Available',
      bodyFa:
        'از استاتیک و مقاومت مصالح تا زلزله، مکانیک خاک و بتن‌آرمه؛ اولین درس خود را شروع کنید تا نمودار پیشرفت فعال شود.',
      bodyEn:
        'From Statics and Mechanics of Materials to Seismic, Geotech, and Concrete—start your first lesson.',
      actionRoute: '#/faculties',
      actionLabelFa: 'مشاهدهٔ دانشکده‌ها',
      actionLabelEn: 'Browse Faculties',
      readAt: null,
      archivedAt: null,
      createdAt: new Date(safeBase - 20 * 60_000).toISOString(),
    });
  }

  // 3. Learning Journey & Streak Protection
  if (input.journeyStreak > 0) {
    reminders.push({
      id: `smart:journey_streak:${dayKey}`,
      source: 'smart_local',
      category: 'academic',
      priority: 'normal',
      titleFa: `حفظ زنجیرهٔ ${input.journeyStreak.toLocaleString('fa-IR')} روزه در مسیر یادگیری`,
      titleEn: `Protect Your ${input.journeyStreak}-Day Journey Streak`,
      bodyFa:
        'یک تمرین سریع ۵ دقیقه‌ای یا یک دور بازی حافظه در مسیر یادگیری، زنجیرهٔ مطالعهٔ شما را زنده نگه می‌دارد.',
      bodyEn:
        'Complete a quick 5-minute drill or memory round in Learning Journey to keep your streak alive.',
      actionRoute: '#/journey',
      actionLabelFa: 'ادامهٔ مسیر یادگیری',
      actionLabelEn: 'Open Journey',
      readAt: null,
      archivedAt: null,
      createdAt: new Date(safeBase - 30 * 60_000).toISOString(),
    });
  }

  // 4. Engineering Labs, Frame 2D & 3D Studio
  if (input.savedProjectsCount === 0) {
    reminders.push({
      id: 'smart:labs_3d_explore',
      source: 'smart_local',
      category: 'academic',
      priority: 'low',
      titleFa: 'آزمایشگاه‌های محاسباتی و استودیو سه‌بعدی سازه و خاک',
      titleEn: 'Engineering Labs & 3D Structural/Soil Studio',
      bodyFa:
        'می‌توانید قاب دوبعدی (Frame 2D)، آزمایشگاه سه‌بعدی مکانیک خاک و اتصالات فولادی را به‌صورت تعاملی مدل‌سازی و ذخیره کنید.',
      bodyEn:
        'Model interactive 2D Frames, 3D Soil Mechanics stations, and Steel Connections and save them to your Study Desk.',
      actionRoute: '#/calculators',
      actionLabelFa: 'ورود به آزمایشگاه‌ها',
      actionLabelEn: 'Open Engineering Labs',
      readAt: null,
      archivedAt: null,
      createdAt: new Date(safeBase - 45 * 60_000).toISOString(),
    });
  }

  // 5. Podcasts Hub Reminder
  reminders.push({
    id: input.hasPodcastResume ? 'smart:podcasts_resume' : 'smart:podcasts_discover',
    source: 'smart_local',
    category: 'academic',
    priority: 'low',
    titleFa: input.hasPodcastResume
      ? 'ادامهٔ اپیزود ناتمام پادکست درسی'
      : '۷۳ اپیزود پادکست تخصصی مهندسی عمران',
    titleEn: input.hasPodcastResume
      ? 'Resume Your In-Progress Study Podcast'
      : '73 Civil Engineering Audio Podcast Episodes',
    bodyFa: input.hasPodcastResume
      ? 'اپیزود درسی شما دقیقاً از آخرین ثانیهٔ شنیده‌شده ذخیره شده است.'
      : 'برای مرور شنیداری مفاهیم سازه، زلزله و مکانیک خاک در مسیر روزانه، مرکز پادکست‌ها همیشه در دسترس است.',
    bodyEn: input.hasPodcastResume
      ? 'Your study podcast episode is cued right at your last playback timestamp.'
      : 'Listen to concise Civil Engineering audio lectures across structures, seismic, and geotech.',
    actionRoute: '#/podcasts',
    actionLabelFa: 'باز کردن پادکست‌ها',
    actionLabelEn: 'Open Podcasts',
    readAt: null,
    archivedAt: null,
    createdAt: new Date(safeBase - 60 * 60_000).toISOString(),
  });

  // 6. Account Cloud Sync / Backup Safety Reminder
  if (!input.isSignedIn) {
    reminders.push({
      id: 'smart:guest_cloud_sync',
      source: 'smart_local',
      category: 'system',
      priority: 'normal',
      titleFa: 'پیشرفت شما فعلاً فقط روی همین مرورگر ذخیره می‌شود',
      titleEn: 'Your Progress Is Currently Saved Locally Only',
      bodyFa:
        'برای همگام‌سازی خودکار درس‌ها، آزمون‌ها، اعلان‌های دانشگاهی و دسترسی از چند دستگاه، وارد حساب کاربری خود شوید یا فایل پشتیبان بگیرید.',
      bodyEn:
        'Sign in to sync lessons, exams, university announcements, and projects across devices, or download a JSON backup.',
      actionRoute: '#/dashboard?tab=settings',
      actionLabelFa: 'تنظیمات و ورود',
      actionLabelEn: 'Account & Backup',
      readAt: null,
      archivedAt: null,
      createdAt: new Date(safeBase - 90 * 60_000).toISOString(),
    });
  } else if (input.completedLessonsCount >= 3 || input.examsCount >= 2 || input.journeyXp >= 150) {
    reminders.push({
      id: `smart:backup_reminder:${dayKey.slice(0, 7)}`,
      source: 'smart_local',
      category: 'system',
      priority: 'low',
      titleFa: 'توصیهٔ ماهانه: دریافت نسخهٔ پشتیبان از داده‌های تحصیلی',
      titleEn: 'Monthly Tip: Export a Portable Study Backup',
      bodyFa:
        'از بخش تنظیمات میز مطالعه یا گاوصندوق مسیر یادگیری می‌توانید خروجی JSON کامل و قابل بازیابی دانلود کنید.',
      bodyEn:
        'You can export a complete, portable JSON backup of your academic records anytime from Settings.',
      actionRoute: '#/dashboard?tab=settings',
      actionLabelFa: 'مدیریت پشتیبان‌گیری',
      actionLabelEn: 'Open Backup Settings',
      readAt: null,
      archivedAt: null,
      createdAt: new Date(safeBase - 120 * 60_000).toISOString(),
    });
  }

  return reminders;
}
