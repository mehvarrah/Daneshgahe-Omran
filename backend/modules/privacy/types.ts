export interface DataRetentionPolicySummary {
  version: string;
  sessionsMaxDays: number;
  verificationTokenHours: number;
  passwordResetMinutes: number;
  auditLogsRetentionDays: number;
  encryptedBackupsRetentionDays: number;
  tombstoneRetentionPolicy: 'permanent_hashed_only';
  summaryFa: string;
  summaryEn: string;
}

export const DATA_RETENTION_POLICY: DataRetentionPolicySummary = {
  version: '2026-12-v1',
  sessionsMaxDays: 14,
  verificationTokenHours: 24,
  passwordResetMinutes: 30,
  auditLogsRetentionDays: 90,
  encryptedBackupsRetentionDays: 30,
  tombstoneRetentionPolicy: 'permanent_hashed_only',
  summaryFa:
    'نشست‌های ورود تا ۱۴ روز فعال می‌مانند، لینک‌های تأیید ۲۴ ساعت و بازیابی گذرواژه ۳۰ دقیقه اعتبار دارند، لاگ‌های امنیتی بدون متن یادداشت‌ها تا ۹۰ روز نگهداری می‌شوند و پس از حذف حساب تنها اثرانگشت هش‌شدهٔ غیرقابل‌بازگشت (Tombstone) برای جلوگیری از بازگشت حساب در بازگردانی پشتیبان‌های قدیمی حفظ می‌شود.',
  summaryEn:
    'Sign-in sessions expire after 14 days, email verification links after 24 hours, password reset links after 30 minutes, redacted security audit logs after 90 days, and account deletion retains only an irreversible SHA-256 tombstone so restoring older backups never resurrects a deleted account.',
};

export interface AccountExportDocument {
  schemaVersion: 1;
  exportFormat: 'daneshgahe_omran_account_export_v1';
  exportedAt: string;
  account: {
    email: string;
    emailVerified: boolean;
    role: 'student' | 'admin';
    createdAt: string;
  };
  profile: {
    displayName: string;
    avatarUrl: string | null;
    preferredLang: 'fa' | 'bi' | 'en';
    preferredTheme: 'light' | 'dark' | 'sepia';
    activeFacultyId: string | null;
    updatedAt: string;
  };
  progress: Array<{
    contentKind: 'lesson' | 'chapter' | 'module' | 'eng_studio';
    contentId: string;
    facultyId: string;
    status: 'not_started' | 'in_progress' | 'completed';
    completionSource: 'explicit_user' | 'local_import';
    completedAt: string | null;
    updatedAt: string;
  }>;
  studyPositions: Array<{
    contentId: string;
    facultyId: string;
    sectionKey: string;
    sectionIndex: number | null;
    sectionTotal: number | null;
    readerProgressPct: number;
    mediaPositionSec: number;
    lastStudiedAt: string;
  }>;
  bookmarks: Array<{
    contentKind: 'lesson' | 'module' | 'reader_anchor';
    contentId: string;
    anchorId: string;
    label: string;
    updatedAt: string;
  }>;
  notes: Array<{
    contentId: string;
    body: string;
    isConflictCopy: boolean;
    version: number;
    updatedAt: string;
  }>;
  flashcardReviews: Array<{
    deckId: string;
    cardId: string;
    easeFactor: number;
    intervalDays: number;
    repetitions: number;
    lapses: number;
    nextReviewAt: string;
    lastReviewedAt: string | null;
  }>;
  examAttempts: Array<{
    examKind:
      | 'chopra_quiz'
      | 'mecmovies_exam'
      | 'math_placement'
      | 'fluids'
      | 'english_1264'
      | 'practice';
    examId: string;
    source: 'live_attempt' | 'local_import';
    score: number;
    total: number;
    wrongQuestionIds: string[];
    attemptedAt: string;
  }>;
  savedProjects: Array<{
    id: string;
    projectKind: 'frame2d' | 'soil_lab' | 'fac11_capstone';
    title: string;
    schemaVersion: number;
    sizeBytes: number;
    version: number;
    updatedAt: string;
    payload: Record<string, unknown>;
  }>;
  counts: {
    completedLessons: number;
    completedModules: number;
    studyPositions: number;
    bookmarks: number;
    notes: number;
    flashcardReviews: number;
    examAttempts: number;
    savedProjects: number;
  };
  retentionPolicy: DataRetentionPolicySummary;
}

export interface DeletedAccountTombstone {
  userIdHashHex: string;
  emailHashHex: string;
  deletedAt: string;
}

export interface DeleteAccountResult {
  deleted: boolean;
  tombstoneRecorded: boolean;
  deletedAt: string;
}

export interface PrivacyRepository {
  buildUserExport(userId: string): Promise<AccountExportDocument | null>;
  deleteAccountAndRecordTombstone(input: {
    userId: string;
    normalizedEmail: string;
    userIdHash: Buffer;
    emailHash: Buffer;
  }): Promise<DeleteAccountResult>;
  findTombstoneByUserIdHash(userIdHash: Buffer): Promise<DeletedAccountTombstone | null>;
  findTombstoneByEmailHash(emailHash: Buffer): Promise<DeletedAccountTombstone | null>;
}
