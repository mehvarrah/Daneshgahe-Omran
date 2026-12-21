import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  HardDrive,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldAlert,
  User,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  HOME_FACULTIES_LITE,
  HOME_STATS,
  getHomeFacultyLiteById,
  readCompletedLessonIdsLite,
  readLastStudiedLessonLite,
  readLessonBookmarksLite,
  readLessonNotesLite,
} from '../../data/home_catalog_lite';
import {
  buildFacultyProgressRows,
  computeTransparentProgress,
  type FacultyCompletedCountDto,
} from '../../platform/account_api';
import { scanLocalGuestData } from '../../platform/migration_scanner';
import { useAccountSession } from '../account/AccountSessionContext';
import { AuthModal } from './AuthModal';
import { MigrationWizardModal } from './MigrationWizardModal';
import { StudyDeskLibraryPanel } from './StudyDeskLibraryPanel';

export interface StudyDeskDashboardViewProps {
  langMode: LangMode;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenHome: () => void;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenSaved: () => void;
}

type DeskSurface = 'theme' | 'sepia';

function inferFacultyFromLessonId(lessonId: string): string | null {
  const match = lessonId.match(/^f(\d{1,2})_/);
  if (!match) return null;
  const num = Number.parseInt(match[1], 10);
  if (num >= 1 && num <= 13) {
    return `fac${String(num).padStart(2, '0')}`;
  }
  return null;
}

export const StudyDeskDashboardView: React.FC<StudyDeskDashboardViewProps> = ({
  langMode,
  theme,
  onToggleTheme,
  onOpenHome,
  onOpenFaculties,
  onOpenSaved,
}) => {
  const {
    status,
    authEnabled,
    user,
    profile,
    summary,
    syncError,
    clearSyncError,
    refreshSummary,
    logout,
    logoutAll,
    updateProfile,
  } = useAccountSession();

  const isFa = langMode !== 'en';
  const isBi = langMode === 'bi';
  const locale = isFa ? 'fa-IR' : 'en-US';
  const fmtNum = (n: number) => n.toLocaleString(locale);
  const DirArrow = isFa ? ArrowLeft : ArrowRight;

  const [deskSurface, setDeskSurface] = useState<DeskSurface>('theme');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMigrationOpen, setIsMigrationOpen] = useState(false);
  const [migrationInitialTab, setMigrationInitialTab] = useState<'local' | 'json' | 'history'>('local');
  const [refreshing, setRefreshing] = useState(false);
  const [showAllFaculties, setShowAllFaculties] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);

  // Local guest snapshots (read-only; NEVER auto-uploaded when signed in!)
  const localCompletedIds = useMemo(() => readCompletedLessonIdsLite(), []);
  const localLastLesson = useMemo(() => readLastStudiedLessonLite(), []);
  const localBookmarksCount = useMemo(() => readLessonBookmarksLite().length, []);
  const localNotesCount = useMemo(() => Object.keys(readLessonNotesLite()).length, []);
  const localFullScan = useMemo(() => scanLocalGuestData(), []);

  const openMigrationWizard = (tab: 'local' | 'json' | 'history' = 'local') => {
    setMigrationInitialTab(tab);
    setIsMigrationOpen(true);
  };

  const isSignedIn = status === 'signed_in' && summary !== null;

  // Build transparent completedByFaculty from confirmed server data (signed in) OR local guest storage (guest)
  const completedByFaculty: FacultyCompletedCountDto[] = useMemo(() => {
    if (isSignedIn && summary) {
      return summary.completedByFaculty;
    }
    const counts = new Map<string, number>();
    for (const lid of localCompletedIds) {
      const facId = inferFacultyFromLessonId(lid);
      if (!facId) continue;
      counts.set(facId, (counts.get(facId) ?? 0) + 1);
    }
    return [...counts.entries()].map(([facultyId, completedCount]) => ({
      facultyId,
      completedCount,
      inProgressCount: 0,
    }));
  }, [isSignedIn, summary, localCompletedIds]);

  const facultyRows = useMemo(
    () => buildFacultyProgressRows(HOME_FACULTIES_LITE, completedByFaculty),
    [completedByFaculty]
  );

  const activeFacultyId =
    (isSignedIn ? profile?.activeFacultyId : null) ??
    (isSignedIn ? summary?.resume?.facultyId : localLastLesson?.facultyId) ??
    'fac07';

  const activeFacultyRow =
    facultyRows.find((f) => f.id === activeFacultyId) ?? facultyRows[0];

  const totalCompletedLessons = isSignedIn
    ? summary?.counts.completedTotal ?? 0
    : localCompletedIds.length;
  const universityProgress = computeTransparentProgress(
    totalCompletedLessons,
    HOME_STATS.activeSubtopics
  );

  const resumeCard = useMemo(() => {
    if (isSignedIn && summary?.resume) {
      const fac = getHomeFacultyLiteById(summary.resume.facultyId);
      return {
        facultyId: summary.resume.facultyId,
        facultyTitle: fac ? (isFa ? fac.titleFa : fac.titleEn) : summary.resume.facultyId,
        facultyCode: fac?.code ?? summary.resume.facultyId,
        lessonId: summary.resume.contentId,
        sectionIndex: summary.resume.sectionIndex,
        sectionTotal: summary.resume.sectionTotal,
        sectionKey: summary.resume.sectionKey,
        readerProgressPct: summary.resume.readerProgressPct,
        lastStudiedAt: summary.resume.lastStudiedAt,
        source: 'server' as const,
      };
    }
    if (!isSignedIn && localLastLesson) {
      const fac = getHomeFacultyLiteById(localLastLesson.facultyId);
      return {
        facultyId: localLastLesson.facultyId,
        facultyTitle: fac ? (isFa ? fac.titleFa : fac.titleEn) : localLastLesson.facultyId,
        facultyCode: fac?.code ?? localLastLesson.facultyId,
        lessonId: localLastLesson.lessonId,
        sectionIndex: null,
        sectionTotal: null,
        sectionKey: '',
        readerProgressPct: 0,
        lastStudiedAt: null,
        source: 'local' as const,
      };
    }
    return null;
  }, [isSignedIn, summary, localLastLesson, isFa]);

  const visibleFaculties = useMemo(() => {
    const sorted = [...facultyRows].sort((a, b) => {
      if (a.id === activeFacultyId) return -1;
      if (b.id === activeFacultyId) return 1;
      if (b.completedCount !== a.completedCount) return b.completedCount - a.completedCount;
      return a.id.localeCompare(b.id);
    });
    return showAllFaculties ? sorted : sorted.slice(0, 5);
  }, [facultyRows, activeFacultyId, showAllFaculties]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshSummary();
    } finally {
      setRefreshing(false);
    }
  };

  const handleChangeActiveFaculty = async (nextFacultyId: string) => {
    if (!isSignedIn) return;
    setProfileSaving(true);
    setProfileNotice(null);
    const res = await updateProfile({ activeFacultyId: nextFacultyId });
    setProfileSaving(false);
    if (res.ok) {
      setProfileNotice(
        isFa ? 'دانشکدهٔ فعال در حساب شما ذخیره شد.' : 'Active faculty saved to your account.'
      );
    }
  };

  const isSepia = deskSurface === 'sepia';
  const deskRootClass = isSepia
    ? 'bg-[#F7F1E3] text-[#2C2217] border-[#D8C9AE]'
    : 'bg-white/90 dark:bg-[#102233]/92 text-[#0F273B] dark:text-[#EDF4FA] border-[#173B59]/12 dark:border-white/12';
  const surfaceCardClass = isSepia
    ? 'bg-[#FBF6EB] border-[#D8C9AE] text-[#2C2217]'
    : 'bg-white dark:bg-[#13293D] border-[#173B59]/12 dark:border-white/12 text-[#0F273B] dark:text-[#EDF4FA]';
  const mutedTextClass = isSepia
    ? 'text-[#66543E]'
    : 'text-[#4B6170] dark:text-[#9DB4C7]';

  return (
    <section
      data-testid="study-desk-dashboard"
      data-desk-surface={isSepia ? 'sepia' : theme}
      data-session-status={status}
      aria-labelledby="study-desk-heading"
      className={`rounded-3xl border p-4 sm:p-6 lg:p-8 space-y-6 transition-colors ${deskRootClass}`}
    >
      {/* Top Context Row: Breadcrumb + Reading Surface Switcher + Account Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-current/10 pb-4">
        <div className="space-y-1 min-w-0">
          <div className={`text-xs flex items-center gap-2 ${mutedTextClass}`}>
            <button
              type="button"
              onClick={onOpenHome}
              className="hover:underline cursor-pointer min-h-[32px] inline-flex items-center"
            >
              {isFa ? 'دانشگاه عمران' : 'Civil Eng. University'}
            </button>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-current">
              {isFa ? 'میز مطالعهٔ من' : 'My Study Desk'}
            </span>
          </div>

          <h1
            id="study-desk-heading"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-balance"
          >
            {isSignedIn
              ? isFa
                ? `میز مطالعهٔ ${profile?.displayName || user?.email}`
                : `${profile?.displayName || user?.email} — Study Desk`
              : isBi
                ? 'میز مطالعهٔ من · My Study Desk'
                : isFa
                  ? 'میز مطالعهٔ من'
                  : 'My Study Desk'}
          </h1>

          <p className={`text-sm ${mutedTextClass}`}>
            {isSignedIn ? (
              <>
                <span>{user?.email}</span>
                <span aria-hidden="true"> · </span>
                <span>
                  {isFa ? 'همگام‌سازی مستقل با PostgreSQL' : 'Synced with independent PostgreSQL'}
                </span>
              </>
            ) : (
              <>
                <span>{isFa ? 'حالت مهمان' : 'Guest mode'}</span>
                <span aria-hidden="true"> · </span>
                <span>
                  {isFa
                    ? 'ذخیره فقط روی همین مرورگر (بدون ارسال خودکار)'
                    : 'Stored locally on this browser only'}
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Light / Dark / Sepia surface selector for WCAG AA verification across all 3 reading surfaces */}
          <div
            role="group"
            aria-label={isFa ? 'پوستهٔ سطح مطالعه' : 'Study surface theme'}
            className={`inline-flex items-center gap-1 p-1 rounded-xl border ${
              isSepia
                ? 'border-[#CBB896] bg-[#EFE6D2]'
                : 'border-[#173B59]/12 dark:border-white/15 bg-[#F2F5F8] dark:bg-[#0B1722]'
            }`}
          >
            <button
              type="button"
              data-testid="desk-surface-light"
              onClick={() => {
                setDeskSurface('theme');
                if (theme === 'dark') onToggleTheme();
              }}
              aria-pressed={!isSepia && theme === 'light'}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                !isSepia && theme === 'light'
                  ? 'bg-white text-[#0F273B] shadow-xs'
                  : mutedTextClass
              }`}
            >
              {isFa ? 'روشن' : 'Light'}
            </button>
            <button
              type="button"
              data-testid="desk-surface-dark"
              onClick={() => {
                setDeskSurface('theme');
                if (theme === 'light') onToggleTheme();
              }}
              aria-pressed={!isSepia && theme === 'dark'}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                !isSepia && theme === 'dark'
                  ? 'bg-[#173B59] text-white shadow-xs'
                  : mutedTextClass
              }`}
            >
              {isFa ? 'تاریک' : 'Dark'}
            </button>
            <button
              type="button"
              data-testid="desk-surface-sepia"
              onClick={() => setDeskSurface('sepia')}
              aria-pressed={isSepia}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isSepia ? 'bg-[#DFCEAF] text-[#2C2217] shadow-xs' : mutedTextClass
              }`}
            >
              {isFa ? 'سپیا' : 'Sepia'}
            </button>
          </div>

          {isSignedIn ? (
            <>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className={`min-h-[44px] px-3.5 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${surfaceCardClass}`}
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span className="whitespace-nowrap">{isFa ? 'به‌روزرسانی' : 'Refresh'}</span>
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                className={`min-h-[44px] px-3.5 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${surfaceCardClass}`}
              >
                <LogOut className="w-4 h-4" />
                <span className="whitespace-nowrap">{isFa ? 'خروج' : 'Sign out'}</span>
              </button>
            </>
          ) : authEnabled ? (
            <button
              type="button"
              data-testid="open-auth-modal-btn"
              onClick={() => setIsAuthModalOpen(true)}
              className="min-h-[44px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              <span>{isFa ? 'ورود / ساخت حساب' : 'Sign in / Sign up'}</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Honest Server / Database Error Banner (never fakes Saved!) */}
      {syncError && (
        <div
          role="alert"
          data-testid="dashboard-sync-error"
          className="rounded-2xl border border-red-300 dark:border-red-800/80 bg-red-50 dark:bg-red-950/40 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-red-950 dark:text-red-100"
        >
          <div className="flex items-start gap-3 min-w-0">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
            <div className="text-base sm:text-sm leading-relaxed">
              <p className="font-bold">
                {isFa ? syncError.messageFa : syncError.messageEn}
              </p>
              <p className="text-xs opacity-85 mt-0.5">
                {isFa
                  ? 'هیچ تغییری به‌دروغ «ذخیره‌شده» نمایش داده نمی‌شود؛ پس از برقراری ارتباط دوباره تلاش کنید.'
                  : 'No change is falsely marked as saved; please retry once the connection recovers.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              className="min-h-[44px] px-4 rounded-xl bg-red-700 hover:bg-red-800 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              {isFa ? 'تلاش مجدد' : 'Retry'}
            </button>
            <button
              type="button"
              onClick={clearSyncError}
              className="min-h-[44px] px-3 rounded-xl border border-red-300 dark:border-red-700 text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              {isFa ? 'بستن' : 'Dismiss'}
            </button>
          </div>
        </div>
      )}

      {/* Honest Guest-Mode Banner OR Zero-Auto-Upload Local Guest Notice */}
      {status === 'loading' ? (
        <div
          aria-busy="true"
          data-testid="session-loading-banner"
          className={`rounded-2xl border p-4 sm:p-5 text-sm ${surfaceCardClass} ${mutedTextClass}`}
        >
          {isFa ? 'در حال بررسی وضعیت نشست و بارگذاری میز مطالعه...' : 'Checking session and loading your Study Desk...'}
        </div>
      ) : !isSignedIn ? (
        <div
          data-testid="guest-mode-banner"
          className={`rounded-2xl border p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${surfaceCardClass}`}
        >
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <HardDrive className="w-5 h-5 shrink-0 mt-0.5 text-[#0066D6] dark:text-[#7CC4FF]" />
            <div className="space-y-1 text-base sm:text-sm leading-relaxed">
              <p className="font-bold">
                {status === 'guest_only'
                  ? isFa
                    ? 'حالت مهمان فعال است (ذخیره‌سازی محلی روی این مرورگر)'
                    : 'Guest mode active (stored locally on this browser)'
                  : isFa
                    ? 'در حال مطالعه به‌عنوان مهمان هستید — پیشرفت فقط روی همین دستگاه می‌ماند'
                    : 'Studying as guest — progress stays on this device only'}
              </p>
              <p className={mutedTextClass}>
                {status === 'guest_only'
                  ? isFa
                    ? 'می‌توانید همین حالا تمام درس‌ها را بخوانید و از بخش «نشان‌شده‌ها و پشتیبان‌گیری» فایل JSON بگیرید. با فعال شدن حساب مستقل در سرور، همگام‌سازی چنددستگاهی در همین صفحه در دسترس خواهد بود.'
                    : 'You can study all lessons right now and export a portable JSON backup anytime from Bookmarks & Backup.'
                  : isFa
                    ? 'برای ذخیرهٔ مستقل روی سرور و ادامهٔ مطالعه روی موبایل و رایانه وارد حساب شوید. داده‌های فعلی این مرورگر به‌صورت خودکار ارسال نمی‌شوند.'
                    : 'Sign in to sync across devices on your independent server. Existing local browser data is never uploaded automatically.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSaved}
              className={`min-h-[44px] px-4 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${surfaceCardClass}`}
            >
              <Bookmark className="w-4 h-4" />
              <span>{isFa ? 'پشتیبان‌گیری JSON' : 'JSON backup'}</span>
            </button>
            {authEnabled && (
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="min-h-[44px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                <span>{isFa ? 'ورود / ساخت حساب' : 'Sign in / Sign up'}</span>
              </button>
            )}
          </div>
        </div>
      ) : localFullScan.hasAnyData ? (
        <div
          data-testid="guest-not-auto-uploaded-notice"
          className={`rounded-2xl border px-4 py-3 text-sm flex flex-col md:flex-row md:items-center justify-between gap-3 ${surfaceCardClass}`}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <p className={mutedTextClass}>
              {isFa
                ? `روی این مرورگر ${fmtNum(localFullScan.counts.totalItems)} مورد مهمان (${fmtNum(localFullScan.counts.completedLessons)} درس، ${fmtNum(localFullScan.counts.bookmarks)} نشان‌شده، ${fmtNum(localFullScan.counts.notes)} یادداشت) وجود دارد که بدون اجازهٔ شما به سرور ارسال نشده‌اند.`
                : `This browser holds ${fmtNum(localFullScan.counts.totalItems)} guest item(s) (${fmtNum(localFullScan.counts.completedLessons)} lessons, ${fmtNum(localFullScan.counts.bookmarks)} bookmarks, ${fmtNum(localFullScan.counts.notes)} notes) that were not auto-uploaded.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="review-local-migration-btn"
              onClick={() => openMigrationWizard('local')}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {isFa ? 'بررسی و انتقال انتخابی' : 'Review & import'}
            </button>
            <button
              type="button"
              onClick={onOpenSaved}
              className="text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline min-h-[40px] px-2 cursor-pointer whitespace-nowrap"
            >
              {isFa ? 'پشتیبان محلی' : 'Local backup'}
            </button>
          </div>
        </div>
      ) : null}

      {/* Dominant Focal Anchor: Continue Studying (Resume Card) */}
      <div
        data-testid="dashboard-resume-card"
        className={`rounded-2xl border p-5 sm:p-6 ${surfaceCardClass}`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 min-w-0 flex-1">
            <div className={`text-xs font-semibold flex flex-wrap items-center gap-2 ${mutedTextClass}`}>
              <span>{isFa ? 'ادامهٔ مطالعه از آخرین نقطه' : 'Continue where you left off'}</span>
              {resumeCard && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{resumeCard.facultyCode}</span>
                  {resumeCard.sectionIndex && resumeCard.sectionTotal && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {isFa
                          ? `بخش ${fmtNum(resumeCard.sectionIndex)} از ${fmtNum(resumeCard.sectionTotal)}`
                          : `Part ${fmtNum(resumeCard.sectionIndex)} of ${fmtNum(resumeCard.sectionTotal)}`}
                      </span>
                    </>
                  )}
                </>
              )}
            </div>

            {resumeCard ? (
              <>
                <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
                  {resumeCard.facultyTitle}
                </h2>
                <p className={`text-base sm:text-sm ${mutedTextClass}`}>
                  {isFa ? 'شناسهٔ آخرین درس دیده‌شده: ' : 'Last studied lesson ID: '}
                  <span dir="ltr" className="font-mono font-semibold text-current">
                    {resumeCard.lessonId}
                  </span>
                  {resumeCard.readerProgressPct > 0 && (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">
                        {isFa
                          ? `پیشروی خوانش ${fmtNum(resumeCard.readerProgressPct)}٪`
                          : `${fmtNum(resumeCard.readerProgressPct)}% read`}
                      </span>
                    </>
                  )}
                </p>
                <p className={`text-xs ${mutedTextClass}`}>
                  {isFa
                    ? 'توجه شفاف: صرفاً باز کردن درس یا خواندن بخشی از آن، نقطهٔ ادامهٔ مطالعه را ثبت می‌کند و به‌تنهایی «درس تکمیل‌شده» حساب نمی‌شود.'
                    : 'Transparent rule: visiting a lesson or reading a section updates your resume point without inflating explicit completed lessons.'}
                </p>
              </>
            ) : (
              <>
                <h2 className="text-xl sm:text-2xl font-extrabold">
                  {isFa ? 'هنوز درسی را شروع نکرده‌اید' : 'No active lesson yet'}
                </h2>
                <p className={`text-base sm:text-sm ${mutedTextClass}`}>
                  {isFa
                    ? 'یک دانشکده را انتخاب کنید و اولین درس را باز کنید تا نقطهٔ دقیق ادامهٔ مطالعه در اینجا ثبت شود.'
                    : 'Open any faculty and start your first lesson — your exact resume point will appear right here.'}
                </p>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {resumeCard ? (
              <button
                type="button"
                data-testid="resume-primary-cta"
                onClick={() => onOpenFaculties(resumeCard.facultyId, resumeCard.lessonId)}
                className="min-h-[48px] px-6 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-base font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-5 h-5" />
                <span>{isFa ? 'ادامهٔ درس' : 'Resume lesson'}</span>
                <DirArrow className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenFaculties('fac07', 'f7_ch08')}
                className="min-h-[48px] px-6 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-base font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-5 h-5" />
                <span>{isFa ? 'شروع از فصل ۸ چوپرا' : 'Start Chopra Ch. 8'}</span>
                <DirArrow className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenFaculties(null)}
              className={`min-h-[48px] px-4 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${surfaceCardClass}`}
            >
              <span>{isFa ? 'همهٔ دانشکده‌ها' : 'All faculties'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Two-Column Transparent Progress Overview + Active Faculty Focus */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Transparent Progress Denominators */}
        <div className={`lg:col-span-7 rounded-2xl border p-5 space-y-5 ${surfaceCardClass}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold">
              {isFa ? 'پیشرفت شفاف و قابل راستی‌آزمایی' : 'Transparent Study Progress'}
            </h2>
            <span className={`text-xs ${mutedTextClass}`}>
              {isFa ? 'مبنای محاسبه: فقط درس‌های تکمیل‌شده با تأیید دستی' : 'Basis: explicit user-completed lessons only'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Active Faculty Denominator */}
            <div className="space-y-2 pb-3 sm:pb-0 sm:pe-4 border-b sm:border-b-0 sm:border-e border-current/10">
              <div className={`text-xs ${mutedTextClass}`}>
                {isFa ? 'دانشکدهٔ فعال' : 'Active faculty'} · {activeFacultyRow.code}
              </div>
              <div className="text-base font-bold leading-snug">
                {isFa ? activeFacultyRow.titleFa : activeFacultyRow.titleEn}
              </div>
              <div className="flex items-baseline justify-between gap-2 tabular-nums">
                <span data-testid="active-faculty-progress-fraction" className="text-2xl font-extrabold">
                  {fmtNum(activeFacultyRow.completedCount)} / {fmtNum(activeFacultyRow.activeLessons)}
                </span>
                <span className={`text-sm font-semibold ${mutedTextClass}`}>
                  {fmtNum(activeFacultyRow.percent)}{isFa ? '٪' : '%'}
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={activeFacultyRow.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={isFa ? 'درصد تکمیل دانشکده فعال' : 'Active faculty completion percentage'}
                className="h-2 rounded-full bg-current/10 overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-[#0066D6] dark:bg-[#3291FF]"
                  style={{ width: `${activeFacultyRow.percent}%` }}
                />
              </div>
              <p className={`text-xs ${mutedTextClass}`}>
                {isFa
                  ? `${fmtNum(activeFacultyRow.completedCount)} درس تکمیل‌شده از ${fmtNum(activeFacultyRow.activeLessons)} درس فعال این دانشکده`
                  : `${fmtNum(activeFacultyRow.completedCount)} completed out of ${fmtNum(activeFacultyRow.activeLessons)} active lessons`}
              </p>
            </div>

            {/* University-Wide Denominator */}
            <div className="space-y-2">
              <div className={`text-xs ${mutedTextClass}`}>
                {isFa ? 'کل ۱۳ دانشکدهٔ دانشگاه عمران' : 'All 13 University Faculties'}
              </div>
              <div className="text-base font-bold leading-snug">
                {isFa ? 'تکمیل کل برنامهٔ درسی' : 'Overall Curriculum Completion'}
              </div>
              <div className="flex items-baseline justify-between gap-2 tabular-nums">
                <span data-testid="overall-progress-fraction" className="text-2xl font-extrabold">
                  {fmtNum(universityProgress.completed)} / {fmtNum(universityProgress.total)}
                </span>
                <span className={`text-sm font-semibold ${mutedTextClass}`}>
                  {fmtNum(universityProgress.percent)}{isFa ? '٪' : '%'}
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={universityProgress.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={isFa ? 'درصد تکمیل کل دانشگاه' : 'Overall university completion percentage'}
                className="h-2 rounded-full bg-current/10 overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400"
                  style={{ width: `${universityProgress.percent}%` }}
                />
              </div>
              <p className={`text-xs ${mutedTextClass}`}>
                {isFa
                  ? `${fmtNum(universityProgress.completed)} درس تکمیل‌شده از ${fmtNum(universityProgress.total)} سرفصل فعال دانشگاه`
                  : `${fmtNum(universityProgress.completed)} completed out of ${fmtNum(universityProgress.total)} active university topics`}
              </p>
            </div>
          </div>

          {/* Per-Faculty Compact Table (Zero full-catalog import — uses HOME_FACULTIES_LITE) */}
          <div className="pt-2 border-t border-current/10 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold">
                {isFa ? 'تفکیک پیشرفت دانشکده‌ها' : 'Progress by Faculty'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAllFaculties((v) => !v)}
                className="text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline min-h-[36px] px-2 cursor-pointer whitespace-nowrap"
              >
                {showAllFaculties
                  ? isFa
                    ? 'نمایش فشرده'
                    : 'Show fewer'
                  : isFa
                    ? `نمایش همهٔ ${fmtNum(facultyRows.length)} دانشکده`
                    : `Show all ${fmtNum(facultyRows.length)} faculties`}
              </button>
            </div>

            <div className="divide-y divide-current/8">
              {visibleFaculties.map((fac) => (
                <button
                  key={fac.id}
                  type="button"
                  onClick={() => onOpenFaculties(fac.id)}
                  className="w-full min-h-[44px] py-2.5 px-2 rounded-lg hover:bg-current/5 flex items-center justify-between gap-3 text-start transition-colors cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold truncate">
                      {isFa ? fac.titleFa : fac.titleEn}
                    </div>
                    <div className={`text-xs ${mutedTextClass}`}>
                      {fac.code}
                      {fac.id === activeFacultyId
                        ? isFa
                          ? ' · دانشکدهٔ فعال'
                          : ' · Active faculty'
                        : ''}
                    </div>
                  </div>
                  <div className="shrink-0 text-end tabular-nums">
                    <div className="text-sm font-bold">
                      {fmtNum(fac.completedCount)} / {fmtNum(fac.activeLessons)}
                    </div>
                    <div className={`text-xs ${mutedTextClass}`}>{fmtNum(fac.percent)}٪</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Account & Focus Controls */}
        <div className={`lg:col-span-5 rounded-2xl border p-5 flex flex-col justify-between gap-5 ${surfaceCardClass}`}>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-[#0066D6] dark:text-[#7CC4FF]" />
              <h2 className="text-lg font-bold">
                {isFa ? 'تنظیمات میز مطالعه و نشست' : 'Study Desk & Account'}
              </h2>
            </div>

            {isSignedIn ? (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="desk-active-faculty"
                    className={`block text-sm font-medium mb-1.5 ${mutedTextClass}`}
                  >
                    {isFa ? 'دانشکدهٔ تمرکز فعلی شما' : 'Your active focus faculty'}
                  </label>
                  <select
                    id="desk-active-faculty"
                    disabled={profileSaving}
                    value={activeFacultyId}
                    onChange={(e) => void handleChangeActiveFaculty(e.target.value)}
                    className={`w-full min-h-[44px] rounded-xl border px-3 text-base focus-visible:outline-2 focus-visible:outline-[#0066D6] ${
                      isSepia
                        ? 'border-[#CBB896] bg-[#FFFDF7] text-[#2C2217]'
                        : 'border-[#173B59]/20 dark:border-white/20 bg-white dark:bg-[#0B1722] text-[#0F273B] dark:text-white'
                    }`}
                  >
                    {HOME_FACULTIES_LITE.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.code} — {isFa ? f.titleFa : f.titleEn}
                      </option>
                    ))}
                  </select>
                  {profileNotice && (
                    <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-1.5 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{profileNotice}</span>
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-current/10 space-y-2 text-sm">
                  <div className="flex items-center justify-between gap-2 tabular-nums">
                    <span className={mutedTextClass}>
                      {isFa ? 'نشان‌شده‌های ذخیره‌شده در حساب' : 'Account bookmarks'}
                    </span>
                    <span className="font-bold">
                      {fmtNum(summary?.counts.bookmarksCount ?? 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 tabular-nums">
                    <span className={mutedTextClass}>
                      {isFa ? 'یادداشت‌های خصوصی در حساب' : 'Account private notes'}
                    </span>
                    <span className="font-bold">
                      {fmtNum(summary?.counts.notesCount ?? 0)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-base sm:text-sm leading-relaxed">
                <p className={mutedTextClass}>
                  {isFa
                    ? 'در حالت مهمان، پیشرفت شما در همین مرورگر نگهداری می‌شود. صفحهٔ میز مطالعه بدون بارگیری کل کاتالوگ ۱۳ دانشکده یا موتور سه‌بعدی باز می‌شود تا روی موبایل هم سریع باشد.'
                    : 'In guest mode, progress is stored locally in this browser. My Study Desk loads lazily without pulling all 13 faculty catalogs or Three.js.'}
                </p>
                <div className="pt-2 border-t border-current/10 space-y-2 text-sm tabular-nums">
                  <div className="flex items-center justify-between gap-2">
                    <span className={mutedTextClass}>
                      {isFa ? 'نشان‌شده‌های محلی این مرورگر' : 'Local browser bookmarks'}
                    </span>
                    <span className="font-bold">{fmtNum(localBookmarksCount)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={mutedTextClass}>
                      {isFa ? 'یادداشت‌های محلی این مرورگر' : 'Local browser notes'}
                    </span>
                    <span className="font-bold">{fmtNum(localNotesCount)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-current/10 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onOpenSaved}
              className={`min-h-[44px] px-4 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${surfaceCardClass}`}
            >
              <Bookmark className="w-4 h-4" />
              <span>{isFa ? 'کتابخانه و پشتیبان‌گیری' : 'Library & backup'}</span>
            </button>

            {isSignedIn && (
              <button
                type="button"
                onClick={() => void logoutAll()}
                className="min-h-[44px] px-3.5 rounded-xl text-sm font-semibold text-red-700 dark:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isFa ? 'خروج از همهٔ دستگاه‌ها' : 'Sign out all devices'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Signed-In Personal Library Panel (Bookmarks, Private Notes & Migration Trigger) */}
      <StudyDeskLibraryPanel
        langMode={langMode}
        isSepia={isSepia}
        surfaceCardClass={surfaceCardClass}
        mutedTextClass={mutedTextClass}
        onOpenFaculties={onOpenFaculties}
        onOpenMigrationWizard={openMigrationWizard}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        langMode={langMode}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={() => {
          // Consent-gated first-sign-in preview: only opens modal if local guest data exists; NEVER auto-uploads
          if (scanLocalGuestData().hasAnyData) {
            openMigrationWizard('local');
          }
        }}
      />

      <MigrationWizardModal
        isOpen={isMigrationOpen}
        langMode={langMode}
        initialTab={migrationInitialTab}
        onClose={() => setIsMigrationOpen(false)}
      />
    </section>
  );
};
