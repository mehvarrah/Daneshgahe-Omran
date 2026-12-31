/**
 * Pure, DOM-free analytics transformations for the University Dashboard
 * and Admin Management Console.
 *
 * Layer invariant: src/lib/ never imports from src/components/ or src/app/.
 */

export interface StudentActivityDay {
  day: string; // YYYY-MM-DD (UTC)
  labelFa: string;
  labelEn: string;
  exams: number;
  library: number;
  lessons: number;
  total: number;
}

export interface ExamAttemptInput {
  id: string;
  examId: string;
  examKind: string;
  attemptedAt: string;
  score: number;
  total: number;
}

export interface ExamTrendPoint {
  id: string;
  examId: string;
  examKind: string;
  attemptedAt: string;
  labelFa: string;
  labelEn: string;
  score: number;
  total: number;
  scorePct: number;
}

export interface ExamTrendSummary {
  points: ExamTrendPoint[];
  averagePct: number;
  bestPct: number;
  passRatePct: number;
  totalAttempts: number;
}

export interface FacultyMasteryInput {
  id: string;
  code: string;
  titleFa: string;
  titleEn: string;
  completedCount: number;
  activeLessons: number;
  percent: number;
}

export interface FacultyMasterySummary {
  ranked: FacultyMasteryInput[];
  startedCount: number;
  masteredCount: number;
  topFaculty: FacultyMasteryInput | null;
  focusCandidate: FacultyMasteryInput | null;
  overallPercent: number;
}

export interface AcademicBalanceSlice {
  key: 'lessons' | 'exams' | 'bookmarks' | 'notes' | 'projects';
  labelFa: string;
  labelEn: string;
  value: number;
  sharePct: number;
  color: string;
}

export interface AdminUserCsvRow {
  id: string;
  email: string;
  displayName: string;
  role: string;
  status: string;
  emailVerified: boolean;
  completedLessonsCount: number;
  examAttemptsCount: number;
  libraryItemsCount: number;
  journeyXp: number;
  activeSessionsCount: number;
  createdAt: string;
  lastLoginAt: string | null;
}

function toUtcDayKey(isoOrDate: string | Date): string | null {
  const date = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

function formatShortDayLabel(dayKey: string, locale: 'fa-IR' | 'en-US'): string {
  try {
    const parsed = new Date(`${dayKey}T12:00:00.000Z`);
    return new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(parsed);
  } catch {
    return dayKey.slice(5);
  }
}

export function buildStudentActivity14d(input: {
  examDates: ReadonlyArray<string>;
  libraryDates: ReadonlyArray<string>;
  lessonDates: ReadonlyArray<string>;
  now?: Date;
  days?: number;
}): StudentActivityDay[] {
  const totalDays = Math.max(7, Math.min(30, input.days ?? 14));
  const anchor = input.now ? new Date(input.now.getTime()) : new Date();
  anchor.setUTCHours(12, 0, 0, 0);

  const buckets = new Map<string, { exams: number; library: number; lessons: number }>();
  const orderedKeys: string[] = [];

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(anchor.getTime() - i * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    orderedKeys.push(key);
    buckets.set(key, { exams: 0, library: 0, lessons: 0 });
  }

  for (const iso of input.examDates) {
    const key = toUtcDayKey(iso);
    const bucket = key ? buckets.get(key) : undefined;
    if (bucket) bucket.exams += 1;
  }

  for (const iso of input.libraryDates) {
    const key = toUtcDayKey(iso);
    const bucket = key ? buckets.get(key) : undefined;
    if (bucket) bucket.library += 1;
  }

  for (const iso of input.lessonDates) {
    const key = toUtcDayKey(iso);
    const bucket = key ? buckets.get(key) : undefined;
    if (bucket) bucket.lessons += 1;
  }

  return orderedKeys.map((day) => {
    const b = buckets.get(day) ?? { exams: 0, library: 0, lessons: 0 };
    return {
      day,
      labelFa: formatShortDayLabel(day, 'fa-IR'),
      labelEn: formatShortDayLabel(day, 'en-US'),
      exams: b.exams,
      library: b.library,
      lessons: b.lessons,
      total: b.exams + b.library + b.lessons,
    };
  });
}

export function buildExamTrendSeries(
  attempts: ReadonlyArray<ExamAttemptInput>,
  maxPoints = 16
): ExamTrendSummary {
  const valid = attempts
    .filter((a) => Number.isFinite(a.total) && a.total > 0 && Number.isFinite(a.score))
    .map((a) => {
      const pct = Math.max(0, Math.min(100, Math.round((a.score / a.total) * 100)));
      const dayKey = toUtcDayKey(a.attemptedAt) ?? a.attemptedAt.slice(0, 10);
      return {
        id: a.id,
        examId: a.examId,
        examKind: a.examKind,
        attemptedAt: a.attemptedAt,
        labelFa: formatShortDayLabel(dayKey, 'fa-IR'),
        labelEn: formatShortDayLabel(dayKey, 'en-US'),
        score: a.score,
        total: a.total,
        scorePct: pct,
      };
    })
    .sort((a, b) => a.attemptedAt.localeCompare(b.attemptedAt));

  if (valid.length === 0) {
    return {
      points: [],
      averagePct: 0,
      bestPct: 0,
      passRatePct: 0,
      totalAttempts: 0,
    };
  }

  const sum = valid.reduce((acc, p) => acc + p.scorePct, 0);
  const bestPct = valid.reduce((acc, p) => Math.max(acc, p.scorePct), 0);
  const passedCount = valid.filter((p) => p.scorePct >= 60).length;

  return {
    points: valid.slice(-Math.max(4, maxPoints)),
    averagePct: Math.round(sum / valid.length),
    bestPct,
    passRatePct: Math.round((passedCount / valid.length) * 100),
    totalAttempts: valid.length,
  };
}

export function buildFacultyMasterySummary(
  rows: ReadonlyArray<FacultyMasteryInput>
): FacultyMasterySummary {
  const ranked = [...rows].sort((a, b) => {
    if (b.percent !== a.percent) return b.percent - a.percent;
    if (b.completedCount !== a.completedCount) return b.completedCount - a.completedCount;
    return a.id.localeCompare(b.id);
  });

  const started = ranked.filter((r) => r.completedCount > 0);
  const mastered = ranked.filter((r) => r.activeLessons > 0 && r.completedCount >= r.activeLessons);

  const totalCompleted = ranked.reduce((acc, r) => acc + Math.max(0, r.completedCount), 0);
  const totalLessons = ranked.reduce((acc, r) => acc + Math.max(0, r.activeLessons), 0);
  const overallPercent =
    totalLessons > 0 ? Math.min(100, Math.round((totalCompleted / totalLessons) * 100)) : 0;

  const topFaculty = started.length > 0 ? started[0] : null;
  const inProgress = started.filter((r) => r.percent < 100);
  const focusCandidate =
    inProgress.length > 0
      ? inProgress[inProgress.length - 1]
      : ranked.find((r) => r.completedCount === 0) ?? null;

  return {
    ranked,
    startedCount: started.length,
    masteredCount: mastered.length,
    topFaculty,
    focusCandidate,
    overallPercent,
  };
}

export function buildAcademicBalanceSlices(counts: {
  lessons: number;
  exams: number;
  bookmarks: number;
  notes: number;
  projects: number;
}): { total: number; slices: AcademicBalanceSlice[] } {
  const raw: ReadonlyArray<{
    key: AcademicBalanceSlice['key'];
    labelFa: string;
    labelEn: string;
    value: number;
    color: string;
  }> = [
    {
      key: 'lessons',
      labelFa: 'درس‌های تکمیل‌شده',
      labelEn: 'Completed lessons',
      value: Math.max(0, Math.floor(counts.lessons)),
      color: '#0066D6',
    },
    {
      key: 'exams',
      labelFa: 'آزمون‌ها',
      labelEn: 'Exam attempts',
      value: Math.max(0, Math.floor(counts.exams)),
      color: '#00977D',
    },
    {
      key: 'bookmarks',
      labelFa: 'نشانک‌ها',
      labelEn: 'Bookmarks',
      value: Math.max(0, Math.floor(counts.bookmarks)),
      color: '#D96512',
    },
    {
      key: 'notes',
      labelFa: 'یادداشت‌ها',
      labelEn: 'Study notes',
      value: Math.max(0, Math.floor(counts.notes)),
      color: '#7243D4',
    },
    {
      key: 'projects',
      labelFa: 'پروژه‌های مهندسی',
      labelEn: 'Engineering projects',
      value: Math.max(0, Math.floor(counts.projects)),
      color: '#2A6391',
    },
  ];

  const total = raw.reduce((acc, item) => acc + item.value, 0);
  const slices: AcademicBalanceSlice[] = raw.map((item) => ({
    ...item,
    sharePct: total > 0 ? Math.round((item.value / total) * 100) : 0,
  }));

  return { total, slices };
}

/**
 * RFC-4180 CSV cell escaping with strict spreadsheet formula-injection neutralization.
 * Any value starting with =, +, -, @, tab, or CR (even after leading spaces) is prefixed with `'`.
 */
export function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  const trimmedStart = str.replace(/^ +/, '');
  const safe = /^[=+\-@\t\r]/.test(trimmedStart) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function formatAdminUsersCsv(users: ReadonlyArray<AdminUserCsvRow>): string {
  const headers = [
    'id',
    'email',
    'display_name',
    'role',
    'status',
    'email_verified',
    'completed_lessons',
    'exam_attempts',
    'library_items',
    'journey_xp',
    'active_sessions',
    'created_at',
    'last_login_at',
  ];

  const lines = [headers.join(',')];
  for (const u of users) {
    lines.push(
      [
        u.id,
        u.email,
        u.displayName,
        u.role,
        u.status,
        u.emailVerified ? 'true' : 'false',
        u.completedLessonsCount,
        u.examAttemptsCount,
        u.libraryItemsCount,
        u.journeyXp,
        u.activeSessionsCount,
        u.createdAt,
        u.lastLoginAt ?? '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  // UTF-8 BOM ensures Excel renders Persian display names cleanly.
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}
