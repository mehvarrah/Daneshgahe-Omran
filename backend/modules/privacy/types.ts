export interface DataRetentionPolicy {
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

/**
 * Single source of truth for account-data retention. Values mirror the
 * lifetimes enforced in code: 14-day sessions and 24h/30min auth tokens
 * (auth/service.ts) and the 30-day encrypted-backup bound
 * (backup/retention.ts MAX_ENCRYPTED_BACKUP_RETENTION_DAYS).
 */
export const DATA_RETENTION_POLICY: DataRetentionPolicy = {
  version: '1',
  sessionsMaxDays: 14,
  verificationTokenHours: 24,
  passwordResetMinutes: 30,
  auditLogsRetentionDays: 365,
  encryptedBackupsRetentionDays: 30,
  tombstoneRetentionPolicy: 'permanent_hashed_only',
  summaryFa:
    'نشست‌ها حداکثر ۱۴ روز، لینک تأیید ایمیل ۲۴ ساعت و لینک بازیابی گذرواژه ۳۰ دقیقه اعتبار دارند. بک‌آپ‌های رمزنگاری‌شده حداکثر ۳۰ روز نگه داشته می‌شوند. پس از حذف حساب، فقط هش یک‌طرفهٔ شناسه و ایمیل برای جلوگیری از احیای حساب از بک‌آپ قدیمی به‌صورت دائمی می‌ماند و هیچ دادهٔ شخصی دیگری نگه داشته نمی‌شود.',
  summaryEn:
    'Sessions last at most 14 days, email verification links 24 hours, and password reset links 30 minutes. Encrypted backups are kept for at most 30 days. After account deletion only one-way hashes of the user id and email are kept permanently to prevent resurrection from older backups; no other personal data is retained.',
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
    contentKind: string;
    contentId: string;
    facultyId: string;
    status: string;
    completionSource: string;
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
    contentKind: string;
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
    examKind: string;
    examId: string;
    source: string;
    score: number;
    total: number;
    wrongQuestionIds: string[];
    attemptedAt: string;
  }>;
  savedProjects: Array<{
    id: string;
    projectKind: string;
    title: string;
    schemaVersion: number;
    sizeBytes: number;
    version: number;
    updatedAt: string;
    payload: Record<string, unknown>;
  }>;
  journeyState?: {
    serverSeq: number;
    updatedAt: string;
    progress: Record<string, unknown>;
  } | null;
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
  retentionPolicy: DataRetentionPolicy;
}

export interface DeleteAccountResult {
  deleted: boolean;
  tombstoneRecorded: boolean;
  deletedAt: string;
}

export interface DeletedAccountTombstone {
  userIdHashHex: string;
  emailHashHex: string;
  deletedAt: string;
}

export interface PrivacyRepository {
  readonly kind?: string;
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
