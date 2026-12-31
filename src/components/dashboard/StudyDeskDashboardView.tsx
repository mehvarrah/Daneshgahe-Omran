import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  GraduationCap,
  History,
  Bookmark,
  BookOpen,
  ClipboardCheck,
  Cloud,
  CloudOff,
  Compass,
  Download,
  FolderOpen,
  HardDrive,
  Headphones,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Trash2,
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
import { buildStudentActivity14d } from '../../lib/dashboard/dashboard_analytics';
import {
  apiGetAdminStatus,
  buildFacultyProgressRows,
  computeTransparentProgress,
  type AdminStatusDto,
  type FacultyCompletedCountDto,
} from '../../platform/storage/account_api';
import { scanLocalGuestData } from '../../platform/storage/migration_scanner';
import {
  findExamQuestionDescriptor,
  findFlashcardDescriptor,
  formatMediaTimestamp,
  readStudyPreferences,
  writeStudyPreferences,
  type DeskSurfacePreference,
  type StudyDeskPreferences,
} from '../../platform/preferences/study_preferences';
import {
  readGuestAvatarUrl,
  writeGuestAvatarUrl,
} from '../../platform/media/profile_avatars';
import { useAccountSession } from '../account/AccountSessionContext';
import { isGoogleAvatarUrl, useOptionalCloudAuth } from '../account/CloudAuthContext';
import { shouldShowAuthUnavailableAlert } from '../account/auth_availability';
import { ProfileAvatar } from '../account/ProfileAvatar';
import { AuthModal } from './AuthModal';
import { MigrationWizardModal } from './MigrationWizardModal';
import { SharedDeviceSignOutModal } from './SharedDeviceSignOutModal';
import { StudyDeskAdminPanel } from './StudyDeskAdminPanel';
import { StudyDeskAnalyticsPanel } from './StudyDeskAnalyticsPanel';
import { StudyDeskLibraryPanel } from './StudyDeskLibraryPanel';
import { StudyDeskNotificationsPanel } from './StudyDeskNotificationsPanel';
import { StudyDeskReviewPanel } from './StudyDeskReviewPanel';
import { StudyDeskSettingsPanel } from './StudyDeskSettingsPanel';
import {
  consumePendingDashboardTab,
  dispatchStudyPrefsUpdated,
  useOptionalNotificationCenter,
} from '../notifications/NotificationCenterContext';

export interface StudyDeskDashboardViewProps {
  langMode: LangMode;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSetTheme?: (next: 'light' | 'dark') => void;
  onLangModeChange?: (next: LangMode) => void;
  onExportLocalBackup?: () => void;
  onOpenHome: () => void;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenSaved: () => void;
  onOpenCivilIntro?: () => void;
  onOpenJourney?: () => void;
  onOpenFrame2DProject?: (projectId?: string) => void;
}

type WorkspaceTab =
  | 'overview'
  | 'analytics'
  | 'notifications'
  | 'review'
  | 'library'
  | 'settings'
  | 'admin';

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
  onSetTheme,
  onLangModeChange,
  onExportLocalBackup,
  onOpenHome,
  onOpenFaculties,
  onOpenSaved,
  onOpenCivilIntro,
  onOpenJourney,
  onOpenFrame2DProject,
}) => {
  const {
    status,
    authEnabled,
    authProbeFailed,
    user,
    profile,
    summary,
    todayReview,
    examAttempts,
    savedProjects,
    savedProjectsLoading,
    deleteSavedProject,
    serverCompletedSet,
    libraryItems,
    syncState,
    pendingCount,
    conflictNotesCount,
    isOnline,
    syncError,
    clearSyncError,
    retryAuthProbe,
    refreshSummary,
    flushPendingSync,
    exportPendingSyncBackup,
    logout,
    logoutAll,
    accountDeletedNotice,
    clearAccountDeletedNotice,
  } = useAccountSession();

  const isFa = langMode !== 'en';
  const isBi = langMode === 'bi';
  const locale = isFa ? 'fa-IR' : 'en-US';
  const fmtNum = (n: number) => n.toLocaleString(locale);
  const DirArrow = isFa ? ArrowLeft : ArrowRight;

  const notifCtx = useOptionalNotificationCenter();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>(
    () => consumePendingDashboardTab() ?? 'overview'
  );
  const [studyPrefs, setStudyPrefs] = useState<StudyDeskPreferences>(() => readStudyPreferences());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMigrationOpen, setIsMigrationOpen] = useState(false);
  const [migrationInitialTab, setMigrationInitialTab] = useState<'local' | 'json' | 'history'>('local');
  const [signOutConfirmMode, setSignOutConfirmMode] = useState<'single' | 'all' | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showAllFaculties, setShowAllFaculties] = useState(false);
  const [confirmDeleteProjectId, setConfirmDeleteProjectId] = useState<string | null>(null);
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(null);
  const [guestAvatarUrl, setGuestAvatarUrl] = useState<string | null>(() => readGuestAvatarUrl());
  const [adminStatus, setAdminStatus] = useState<AdminStatusDto | null>(null);

  const handleGuestAvatarChange = (nextUrl: string | null) => {
    writeGuestAvatarUrl(nextUrl);
    setGuestAvatarUrl(nextUrl);
  };

  const frame2dProjects = useMemo(
    () => savedProjects.filter((p) => p.projectKind === 'frame2d'),
    [savedProjects]
  );

  const cloudAuth = useOptionalCloudAuth();
  const isSignedIn = status === 'signed_in' && summary !== null;
  const isCloudSignedIn = cloudAuth?.isSignedIn === true;
  const hasAnyAccount = isSignedIn || isCloudSignedIn;
  const activeAvatarUrl = isSignedIn
    ? (profile?.avatarUrl ?? null)
    : isCloudSignedIn
      ? (cloudAuth?.user?.avatarUrl ?? null)
      : guestAvatarUrl;
  const activeDisplayName = isSignedIn ? profile?.displayName : cloudAuth?.user?.displayName;
  const activeEmail = isSignedIn ? user?.email : cloudAuth?.user?.email;

  const refreshAdminStatus = useCallback(async () => {
    if (!isSignedIn) {
      setAdminStatus(null);
      return;
    }
    const res = await apiGetAdminStatus();
    if (res.ok) {
      setAdminStatus(res.data);
    }
  }, [isSignedIn]);

  useEffect(() => {
    void refreshAdminStatus();
  }, [refreshAdminStatus, user?.id, user?.role]);

  // If user signs out while on admin tab, return smoothly to overview
  useEffect(() => {
    if (!isSignedIn && activeTab === 'admin') {
      setActiveTab('overview');
    }
  }, [isSignedIn, activeTab]);

  // Sync saved account preferredTheme ('sepia' vs 'light'/'dark') once profile loads
  useEffect(() => {
    if (!isSignedIn || !profile?.preferredTheme) return;
    if (profile.preferredTheme === 'sepia') {
      setStudyPrefs((prev) =>
        prev.deskSurface === 'sepia' ? prev : writeStudyPreferences({ deskSurface: 'sepia' })
      );
    }
  }, [isSignedIn, profile?.preferredTheme]);

  // Return to overview & top of viewport right after permanent deletion so the confirmation banner is immediately visible
  useEffect(() => {
    if (!accountDeletedNotice) return;
    setActiveTab('overview');
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      const raf = window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [accountDeletedNotice]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onOpenTab = (ev: Event) => {
      const detail = (ev as CustomEvent<{ tab?: WorkspaceTab }>).detail;
      const target = detail?.tab ?? consumePendingDashboardTab();
      if (target) {
        consumePendingDashboardTab();
        setActiveTab(target);
      }
    };
    window.addEventListener('omran:dashboard-open-tab', onOpenTab);
    return () => window.removeEventListener('omran:dashboard-open-tab', onOpenTab);
  }, []);

  const handleUpdateStudyPrefs = (patch: Partial<StudyDeskPreferences>) => {
    const next = writeStudyPreferences(patch);
    setStudyPrefs(next);
    dispatchStudyPrefsUpdated();
  };

  const handleSelectSurface = (target: 'light' | 'dark' | 'sepia') => {
    if (target === 'sepia') {
      handleUpdateStudyPrefs({ deskSurface: 'sepia' });
      if (onSetTheme) {
        onSetTheme('light');
      } else if (theme === 'dark') {
        onToggleTheme();
      }
      return;
    }
    handleUpdateStudyPrefs({ deskSurface: 'theme' });
    if (onSetTheme) {
      onSetTheme(target);
    } else if (theme !== target) {
      onToggleTheme();
    }
  };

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

  const completedByFaculty: FacultyCompletedCountDto[] = useMemo(() => {
    if (isSignedIn && summary && pendingCount === 0) {
      return summary.completedByFaculty;
    }
    const sourceIds = isSignedIn ? [...serverCompletedSet] : localCompletedIds;
    const counts = new Map<string, number>();
    for (const lid of sourceIds) {
      const facId = inferFacultyFromLessonId(lid);
      if (!facId) continue;
      counts.set(facId, (counts.get(facId) ?? 0) + 1);
    }
    return [...counts.entries()].map(([facultyId, completedCount]) => ({
      facultyId,
      completedCount,
      inProgressCount: 0,
    }));
  }, [isSignedIn, summary, pendingCount, serverCompletedSet, localCompletedIds]);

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
    ? pendingCount > 0
      ? serverCompletedSet.size
      : summary?.counts.completedTotal ?? 0
    : localCompletedIds.length;
  const universityProgress = computeTransparentProgress(
    totalCompletedLessons,
    HOME_STATS.activeSubtopics
  );

  const displayedBookmarksCount = isSignedIn
    ? pendingCount > 0
      ? libraryItems.filter((i) => i.itemType === 'bookmark').length
      : summary?.counts.bookmarksCount ?? 0
    : localBookmarksCount;

  const displayedNotesCount = isSignedIn
    ? pendingCount > 0
      ? libraryItems.filter((i) => i.itemType === 'note').length
      : summary?.counts.notesCount ?? 0
    : localNotesCount;

  const dueReviewCount = isSignedIn
    ? todayReview?.counts.totalDue ??
      (summary?.counts.dueFlashcardsCount ?? 0) + (summary?.counts.wrongAnswersCount ?? 0)
    : 0;

  const liveExamsCount = isSignedIn
    ? examAttempts?.counts.liveAttempts ?? summary?.counts.liveExamsCount ?? 0
    : 0;
  const importedExamsCount = isSignedIn
    ? examAttempts?.counts.localImports ?? summary?.counts.importedExamsCount ?? 0
    : 0;

  const recentStudyDates = useMemo(
    () => (summary?.recentPositions ?? []).map((p) => p.lastStudiedAt).filter(Boolean),
    [summary]
  );

  const miniSpark14d = useMemo(() => {
    const examDates = (examAttempts?.items ?? []).map((a) => a.attemptedAt);
    const libraryDates = libraryItems.map((i) => i.updatedAt);
    return buildStudentActivity14d({
      examDates,
      libraryDates,
      lessonDates: recentStudyDates,
      days: 14,
    });
  }, [examAttempts, libraryItems, recentStudyDates]);

  const miniSparkMax = useMemo(
    () => Math.max(1, ...miniSpark14d.map((d) => d.total)),
    [miniSpark14d]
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
        mediaPositionSec: summary.resume.mediaPositionSec,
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
        mediaPositionSec: 0,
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
      if (isSignedIn && pendingCount > 0 && isOnline) {
        await flushPendingSync();
      } else {
        await refreshSummary();
      }
      await refreshAdminStatus();
    } finally {
      setRefreshing(false);
    }
  };

  const handleRequestSignOut = (mode: 'single' | 'all') => {
    if (pendingCount > 0) {
      setSignOutConfirmMode(mode);
      return;
    }
    if (mode === 'all') {
      void logoutAll();
    } else {
      void logout();
    }
  };

  const deskSurface: DeskSurfacePreference = studyPrefs.deskSurface;
  const isSepia = deskSurface === 'sepia';
  const deskRootClass = isSepia
    ? 'bg-[#F7F1E3] text-[#2C2217] border-[#D8C9AE]'
    : 'bg-[#F8FAFC] dark:bg-[#0B1722] text-[#0F273B] dark:text-[#EDF4FA] border-[#173B59]/12 dark:border-white/12';
  const sidebarClass = isSepia
    ? 'bg-[#F2E9D5] border-[#D8C9AE] text-[#2C2217]'
    : 'bg-white dark:bg-[#0F2030] border-[#173B59]/10 dark:border-white/10 text-[#0F273B] dark:text-[#EDF4FA]';
  const surfaceCardClass = isSepia
    ? 'bg-[#FBF6EB] border-[#D8C9AE] text-[#2C2217]'
    : 'bg-white dark:bg-[#13293D] border-[#173B59]/12 dark:border-white/12 text-[#0F273B] dark:text-[#EDF4FA]';
  const mutedTextClass = isSepia
    ? 'text-[#66543E]'
    : 'text-[#4B6170] dark:text-[#9DB4C7]';

  const showAdminNav =
    isSignedIn &&
    (Boolean(adminStatus?.isAdmin) ||
      Boolean(adminStatus?.bootstrapAvailable) ||
      user?.role === 'admin');

  const studyNavItems: ReadonlyArray<{
    id: WorkspaceTab;
    labelFa: string;
    labelEn: string;
    Icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }> = [
    { id: 'overview', labelFa: 'نمای کلی', labelEn: 'Overview', Icon: LayoutGrid },
    { id: 'analytics', labelFa: 'آمار و نمودارها', labelEn: 'Analytics & Charts', Icon: BarChart3 },
    {
      id: 'notifications',
      labelFa: 'اعلان‌ها',
      labelEn: 'Notifications',
      Icon: Bell,
      count: notifCtx && notifCtx.stats.unreadCount > 0 ? notifCtx.stats.unreadCount : undefined,
    },
    {
      id: 'review',
      labelFa: 'مرور و آزمون‌ها',
      labelEn: 'Review & Exams',
      Icon: ClipboardCheck,
      count: dueReviewCount > 0 ? dueReviewCount : undefined,
    },
    {
      id: 'library',
      labelFa: 'کتابخانه',
      labelEn: 'Library',
      Icon: Bookmark,
      count: conflictNotesCount > 0 ? conflictNotesCount : undefined,
    },
  ];

  const allNavItems: ReadonlyArray<{
    id: WorkspaceTab;
    labelFa: string;
    labelEn: string;
    Icon: React.ComponentType<{ className?: string }>;
    count?: number;
    hint?: string;
  }> = [
    ...studyNavItems,
    { id: 'settings', labelFa: 'تنظیمات', labelEn: 'Settings', Icon: Settings },
    ...(showAdminNav
      ? [
          {
            id: 'admin' as WorkspaceTab,
            labelFa: 'پنل مدیریت',
            labelEn: 'Admin Console',
            Icon: ShieldCheck,
            hint:
              adminStatus?.bootstrapAvailable && !adminStatus?.isAdmin
                ? isFa
                  ? 'راه‌اندازی'
                  : 'Setup'
                : undefined,
          },
        ]
      : []),
  ];

  const sectionHeadingMap: Record<WorkspaceTab, { fa: string; en: string }> = {
    overview: { fa: 'نمای کلی میز مطالعه', en: 'Study Desk Overview' },
    analytics: { fa: 'آمار تحلیلی و نمودارهای پیشرفت', en: 'Learning Analytics & Charts' },
    notifications: { fa: 'مرکز اعلان‌ها و یادآوری‌های دانشگاه', en: 'University Notification Center' },
    review: { fa: 'مرور هوشمند و تاریخچهٔ آزمون‌ها', en: 'Review & Exam History' },
    library: { fa: 'کتابخانه، نشانک‌ها و یادداشت‌ها', en: 'Personal Library & Notes' },
    settings: { fa: 'تنظیمات پیشرفته، تمرکز و امنیت', en: 'Advanced Settings & Security' },
    admin: { fa: 'پنل مدیریت دانشگاه عمران', en: 'University Admin Console' },
  };

  return (
    <section
      data-testid="study-desk-dashboard"
      data-desk-surface={isSepia ? 'sepia' : theme}
      data-session-status={status}
      aria-labelledby="study-desk-heading"
      className={`rounded-2xl sm:rounded-3xl border overflow-hidden shadow-sm transition-colors ${deskRootClass}`}
    >
      <div className="flex flex-col lg:flex-row min-h-[680px]">
        {/* Unified Responsive Workspace Sidebar (Left/Right 256px Rail on lg+, Clean Collapsible Nav Bar on <lg) */}
        <aside
          aria-label={isFa ? 'ناوبری فضای کار دانشگاه' : 'University workspace sidebar'}
          className={`w-full lg:w-56 shrink-0 flex flex-col border-b lg:border-b-0 lg:border-e p-2 sm:p-4 gap-5 ${sidebarClass}`}
        >
          <div className="space-y-4">
            {/* Compact Workspace Brand & Role Context */}
            <div className="hidden lg:flex items-center gap-2 pb-4 border-b border-current/10">
              <GraduationCap className="size-9 shrink-0 rounded-xl bg-sky-500/10 p-1.5 text-sky-600 dark:text-sky-300" />
              <div className="min-w-0">
                <div className="text-sm font-extrabold truncate">
                  {isFa ? 'فضای کار دانشگاه عمران' : 'University Workspace'}
                </div>
                <div className={`text-xs truncate ${mutedTextClass}`}>
                  {isSignedIn
                    ? adminStatus?.isAdmin || user?.role === 'admin'
                      ? isFa
                        ? 'مدیر کل دانشگاه'
                        : 'University Admin'
                      : isFa
                        ? 'حساب دانشجویی'
                        : 'Student Account'
                    : isFa
                      ? 'ذخیرهٔ محلی مرورگر'
                      : 'Browser local storage'}
                </div>
              </div>
            </div>

            {/* Scrollable mobile tabs and desktop navigation */}
            <nav
              aria-label={isFa ? 'بخش‌های میز مطالعه' : 'Study Desk sections'}
              className="space-y-3"
            >
              <div className="space-y-1">
                <div className={`hidden lg:block px-2.5 pb-1 text-[11px] font-bold tracking-wide ${mutedTextClass}`}>
                  {isFa ? 'فضای مطالعه' : 'STUDY SPACE'}
                </div>
                <div className="flex overflow-x-auto lg:flex-col gap-1.5 p-1">
                  {allNavItems.map(({ id, labelFa, labelEn, Icon, count, hint }) => {
                    const active = activeTab === id;
                    const isSectionDivider = id === 'settings';
                    return (
                      <React.Fragment key={id}>
                        {isSectionDivider && (
                          <div
                            className={`hidden lg:block px-2.5 pt-3 pb-1 mt-2 border-t border-current/10 text-[11px] font-bold tracking-wide ${mutedTextClass}`}
                          >
                            {isFa ? 'پیکربندی و مدیریت' : 'SETTINGS & ADMIN'}
                          </div>
                        )}
                        <button
                          type="button"
                          data-testid={`desk-tab-${id}`}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => setActiveTab(id)}
                          className={`min-h-11 shrink-0 lg:w-full px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center sm:justify-between gap-2 transition-colors cursor-pointer whitespace-nowrap border lg:border-transparent ${
                            active
                              ? 'bg-[#0066D6] border-[#0066D6] text-white shadow-sm'
                              : `border-current/10 hover:bg-current/5 ${mutedTextClass} hover:text-current`
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <Icon className="size-[18px] shrink-0" />
                            <span className="truncate">{isFa ? labelFa : labelEn}</span>
                          </span>
                          {count !== undefined && (
                            <span className="text-xs tabular-nums opacity-90 shrink-0">
                              ({fmtNum(count)})
                            </span>
                          )}
                          {hint && (
                            <span className="text-[11px] font-bold opacity-85 shrink-0">
                              {hint}
                            </span>
                          )}
                        </button>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            </nav>
          </div>

          {/* Sidebar Bottom Quick Jumps (Desktop Rail) */}
          <div className="hidden lg:block space-y-1 pt-4 border-t border-current/10">
            {onOpenJourney && (
              <button
                type="button"
                onClick={onOpenJourney}
                className={`w-full min-h-[38px] px-3 rounded-xl text-xs font-semibold flex items-center gap-2 hover:bg-current/5 transition-colors cursor-pointer ${mutedTextClass} hover:text-current`}
              >
                <Compass className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{isFa ? 'مسیر یادگیری من' : 'My Learning Journey'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenFaculties(null)}
              className={`w-full min-h-[38px] px-3 rounded-xl text-xs font-semibold flex items-center gap-2 hover:bg-current/5 transition-colors cursor-pointer ${mutedTextClass} hover:text-current`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{isFa ? 'همهٔ دانشکده‌ها' : 'All Faculties'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenHome}
              className={`w-full min-h-[38px] px-3 rounded-xl text-xs font-semibold flex items-center gap-2 hover:bg-current/5 transition-colors cursor-pointer ${mutedTextClass} hover:text-current`}
            >
              <Home className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{isFa ? 'صفحهٔ اصلی دانشگاه' : 'University Home'}</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <div className="flex-1 min-w-0 p-3 sm:p-6 space-y-5">
          {/* Top Workspace Header Bar */}
          <header className="flex flex-col md:flex-row md:flex-wrap md:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <button
                type="button"
                data-testid="desk-header-avatar-btn"
                onClick={() => setActiveTab('settings')}
                aria-label={isFa ? 'تغییر تصویر پروفایل در تنظیمات' : 'Change profile picture in settings'}
                title={isFa ? 'تغییر تصویر پروفایل' : 'Change profile picture'}
                className="rounded-full shrink-0 cursor-pointer transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066D6]"
              >
                {isGoogleAvatarUrl(activeAvatarUrl) ? (
                  <img
                    src={activeAvatarUrl!}
                    alt={activeDisplayName || activeEmail || ''}
                    referrerPolicy="no-referrer"
                    decoding="async"
                    className="w-14 h-14 rounded-full object-cover ring-2 ring-[#0066D6]/20 dark:ring-[#7CC4FF]/30 shadow-xs"
                  />
                ) : (
                  <ProfileAvatar
                    size="lg"
                    avatarUrl={activeAvatarUrl}
                    displayName={activeDisplayName}
                    email={activeEmail}
                    className="ring-2 ring-[#0066D6]/20 dark:ring-[#7CC4FF]/30 shadow-xs"
                  />
                )}
              </button>

              <div className="space-y-1 min-w-0">
                <div className={`text-xs flex items-center gap-2 ${mutedTextClass}`}>
                  <button
                    type="button"
                    onClick={onOpenHome}
                    className="hover:underline cursor-pointer min-h-[36px] inline-flex items-center"
                  >
                    {isFa ? 'دانشگاه عمران' : 'Civil Eng. University'}
                  </button>
                  <span aria-hidden="true">/</span>
                  <span className="font-semibold text-current">
                    {isFa ? sectionHeadingMap[activeTab].fa : sectionHeadingMap[activeTab].en}
                  </span>
                </div>

                <h1
                  id="study-desk-heading"
                  className="text-xl sm:text-2xl font-extrabold text-balance [overflow-wrap:anywhere]"
                >
                  {activeTab === 'overview'
                    ? hasAnyAccount
                      ? isFa
                        ? `میز مطالعهٔ ${activeDisplayName || activeEmail}`
                        : `${activeDisplayName || activeEmail} — Study Desk`
                      : isBi
                        ? 'میز مطالعهٔ من · My Study Desk'
                        : isFa
                          ? 'میز مطالعهٔ من'
                          : 'My Study Desk'
                    : isFa
                      ? sectionHeadingMap[activeTab].fa
                      : sectionHeadingMap[activeTab].en}
                </h1>

                {/* Quiet single-line sync & account subtitle */}
                <div
                  role="status"
                  data-testid="study-desk-sync-status"
                  data-sync-state={isCloudSignedIn && !isSignedIn ? (cloudAuth?.syncing ? 'syncing' : 'synced') : syncState}
                  className={`text-xs sm:text-sm flex items-start sm:items-center gap-2 ${mutedTextClass}`}
                >
                  {isCloudSignedIn && !isSignedIn ? (
                    cloudAuth?.syncing ? (
                      <RefreshCw className="w-3.5 h-3.5 mt-1 sm:mt-0 shrink-0 animate-spin text-[#0066D6] dark:text-[#7CC4FF]" aria-hidden="true" />
                    ) : (
                      <Cloud className="w-3.5 h-3.5 mt-1 sm:mt-0 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    )
                  ) : syncState === 'local_only' ? (
                    <HardDrive className="w-3.5 h-3.5 mt-1 sm:mt-0 shrink-0 text-[#0066D6] dark:text-[#7CC4FF]" aria-hidden="true" />
                  ) : syncState === 'pending_sync' ? (
                    <CloudOff className="w-3.5 h-3.5 mt-1 sm:mt-0 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  ) : syncState === 'conflict' ? (
                    <AlertTriangle className="w-3.5 h-3.5 mt-1 sm:mt-0 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  ) : syncState === 'syncing' ? (
                    <RefreshCw className="w-3.5 h-3.5 mt-1 sm:mt-0 shrink-0 animate-spin text-[#0066D6] dark:text-[#7CC4FF]" aria-hidden="true" />
                  ) : (
                    <Cloud className="w-3.5 h-3.5 mt-1 sm:mt-0 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  )}

                  {isSignedIn ? (
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                      <bdi dir="ltr">{user?.email}</bdi>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-current">
                        {syncState === 'pending_sync'
                          ? isFa
                            ? `در انتظار ارسال (${fmtNum(pendingCount)})`
                            : `Pending upload (${fmtNum(pendingCount)})`
                          : syncState === 'conflict'
                            ? isFa
                              ? `تداخل یادداشت (${fmtNum(conflictNotesCount)})`
                              : `Note conflict (${fmtNum(conflictNotesCount)})`
                            : syncState === 'syncing'
                              ? isFa
                                ? 'در حال همگام‌سازی...'
                                : 'Syncing...'
                              : isFa
                                ? 'همگام شد'
                                : 'Synced'}
                      </span>
                      {(adminStatus?.isAdmin || user?.role === 'admin') && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-bold text-[#0066D6] dark:text-[#7CC4FF]">
                            {isFa ? 'مدیر دانشگاه' : 'Admin'}
                          </span>
                        </>
                      )}
                    </span>
                  ) : isCloudSignedIn ? (
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                      <bdi dir="ltr">{cloudAuth?.user?.email}</bdi>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-current">
                        {cloudAuth?.syncing
                          ? isFa
                            ? 'در حال همگام‌سازی...'
                            : 'Syncing...'
                          : isFa
                            ? 'ذخیرهٔ دائمی ابری فعال'
                            : 'Cloud sync active'}
                      </span>
                    </span>
                  ) : (
                    <span className="min-w-0 leading-relaxed">
                      {isFa
                        ? 'ذخیره فقط در همین مرورگر'
                        : 'Stored only in this browser'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
              {/* Compact Reading Surface Switcher */}
              <div
                role="group"
                aria-label={isFa ? 'پوستهٔ سطح مطالعه' : 'Study surface theme'}
                className={`inline-flex items-center gap-1 p-1 rounded-xl border ${
                  isSepia
                    ? 'border-[#CBB896] bg-[#EFE6D2]'
                    : 'border-[#173B59]/12 dark:border-white/15 bg-[#F2F5F8] dark:bg-[#0F2030]'
                }`}
              >
                <button
                  type="button"
                  data-testid="desk-surface-light"
                  onClick={() => handleSelectSurface('light')}
                  aria-pressed={!isSepia && theme === 'light'}
                  className={`min-h-[40px] sm:min-h-[34px] px-1.5 sm:px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    !isSepia && theme === 'light'
                      ? 'bg-white text-[#0F273B]'
                      : mutedTextClass
                  }`}
                >
                  {isFa ? 'روشن' : 'Light'}
                </button>
                <button
                  type="button"
                  data-testid="desk-surface-dark"
                  onClick={() => handleSelectSurface('dark')}
                  aria-pressed={!isSepia && theme === 'dark'}
                  className={`min-h-[40px] sm:min-h-[34px] px-1.5 sm:px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    !isSepia && theme === 'dark'
                      ? 'bg-[#173B59] text-white'
                      : mutedTextClass
                  }`}
                >
                  {isFa ? 'تاریک' : 'Dark'}
                </button>
                <button
                  type="button"
                  data-testid="desk-surface-sepia"
                  onClick={() => handleSelectSurface('sepia')}
                  aria-pressed={isSepia}
                  className={`min-h-[40px] sm:min-h-[34px] px-1.5 sm:px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    isSepia ? 'bg-[#DFCEAF] text-[#2C2217]' : mutedTextClass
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
                    aria-label={isFa ? 'به‌روزرسانی' : 'Refresh'}
                    className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${surfaceCardClass}`}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                    <span className="hidden sm:inline">{isFa ? 'همگام‌سازی' : 'Sync'}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="desk-signout-btn"
                    onClick={() => handleRequestSignOut('single')}
                    className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${surfaceCardClass}`}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{isFa ? 'خروج' : 'Sign out'}</span>
                  </button>
                </>
              ) : isCloudSignedIn ? (
                <>
                  <button
                    type="button"
                    data-testid="desk-cloud-sync-btn"
                    onClick={() => void cloudAuth?.syncNow()}
                    disabled={cloudAuth?.syncing}
                    aria-label={isFa ? 'همگام‌سازی' : 'Sync'}
                    className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${surfaceCardClass}`}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${cloudAuth?.syncing ? 'animate-spin' : ''}`} />
                    <span className="hidden sm:inline">{isFa ? 'همگام‌سازی' : 'Sync'}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="desk-cloud-signout-btn"
                    onClick={() => void cloudAuth?.signOutCloud()}
                    className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${surfaceCardClass}`}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{isFa ? 'خروج' : 'Sign out'}</span>
                  </button>
                </>
              ) : authEnabled || cloudAuth ? (
                <button
                  type="button"
                  data-testid="open-auth-modal-btn"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="min-h-[42px] px-2 sm:px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{isFa ? 'ورود / ساخت حساب' : 'Sign in / Sign up'}</span>
                </button>
              ) : null}
            </div>
          </header>

          {/* Conditional Action Banners (Shown ONLY when genuinely needed — zero idle clutter) */}
          {accountDeletedNotice && (
            <div
              role="status"
              data-testid="account-deleted-notice"
              className="rounded-2xl border border-emerald-500/45 bg-emerald-50/85 dark:bg-emerald-950/35 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-emerald-950 dark:text-emerald-100"
            >
              <p className="font-semibold">
                {isFa
                  ? 'حساب کاربری شما با موفقیت و برای همیشه حذف شد، همهٔ نشست‌ها قطع شدند و کش محلی این مرورگر پاک‌سازی شد.'
                  : 'Your account has been permanently deleted, all sessions were invalidated, and local sync cache on this browser was cleared.'}
              </p>
              <button
                type="button"
                onClick={clearAccountDeletedNotice}
                className="min-h-[44px] px-3.5 rounded-xl border border-emerald-700/30 hover:bg-emerald-500/10 text-xs font-bold shrink-0 cursor-pointer"
              >
                {isFa ? 'بستن' : 'Dismiss'}
              </button>
            </div>
          )}

          {syncState === 'pending_sync' && (
            <div
              role="status"
              className="rounded-2xl border border-amber-400/60 dark:border-amber-500/45 bg-amber-50/75 dark:bg-amber-950/30 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-950 dark:text-amber-100"
            >
              <p className="text-xs sm:text-sm">
                {!isOnline
                  ? isFa
                    ? `${fmtNum(pendingCount)} تغییر آفلاین ذخیره شده و با اتصال اینترنت خودکار ارسال می‌شود.`
                    : `${fmtNum(pendingCount)} offline change(s) queued — will upload automatically once online.`
                  : isFa
                    ? `${fmtNum(pendingCount)} تغییر در صف ارسال به حساب شماست.`
                    : `${fmtNum(pendingCount)} change(s) waiting to sync.`}
              </p>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-testid="retry-pending-sync-btn"
                  onClick={() => void flushPendingSync()}
                  className="min-h-[44px] px-3.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{isFa ? 'ارسال دوباره' : 'Retry sync'}</span>
                </button>
                <button
                  type="button"
                  data-testid="export-pending-sync-btn"
                  onClick={() => void exportPendingSyncBackup()}
                  className="min-h-[44px] px-3.5 rounded-xl border border-amber-700/40 dark:border-amber-400/40 hover:bg-amber-700/10 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isFa ? 'پشتیبان ارسال‌نشده‌ها' : 'Backup pending'}</span>
                </button>
              </div>
            </div>
          )}

          {syncError && (
            <div
              role="alert"
              data-testid="dashboard-sync-error"
              className="rounded-2xl border border-red-300 dark:border-red-800/80 bg-red-50 dark:bg-red-950/40 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-red-950 dark:text-red-100"
            >
              <div className="flex items-start gap-3 min-w-0">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                <div className="text-sm leading-relaxed">
                  <p className="font-bold">{isFa ? syncError.messageFa : syncError.messageEn}</p>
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
                  className="min-h-[44px] px-4 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  {isFa ? 'تلاش مجدد' : 'Retry'}
                </button>
                <button
                  type="button"
                  onClick={clearSyncError}
                  className="min-h-[44px] px-3.5 rounded-xl border border-red-300 dark:border-red-700 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  {isFa ? 'بستن' : 'Dismiss'}
                </button>
              </div>
            </div>
          )}

          {status === 'loading' && (
            <div
              aria-busy="true"
              data-testid="session-loading-banner"
              className={`rounded-2xl border p-4 text-sm ${surfaceCardClass} ${mutedTextClass}`}
            >
              {isFa ? 'در حال بررسی نشست و بارگذاری میز مطالعه...' : 'Checking session and loading Study Desk...'}
            </div>
          )}

          {shouldShowAuthUnavailableAlert({ status, isSignedIn, authProbeFailed }) && (
            <div
              role="alert"
              data-testid="auth-unavailable-banner"
              className="rounded-2xl border border-amber-400/60 dark:border-amber-500/45 bg-amber-50/75 dark:bg-amber-950/30 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-950 dark:text-amber-100"
            >
              <p className="text-xs sm:text-sm leading-relaxed">
                {isFa
                  ? 'ورود به حساب در حال حاضر در دسترس نیست؛ سرور پاسخ نمی‌دهد. پیشرفت شما به‌صورت مهمان روی همین مرورگر ذخیره می‌شود؛ اتصال را بررسی کنید و دوباره تلاش کنید.'
                  : 'Sign-in is currently unavailable — the server did not respond. Your progress is saved as a guest in this browser; check your connection and try again.'}
              </p>
              <button
                type="button"
                data-testid="retry-auth-probe-btn"
                onClick={retryAuthProbe}
                className="min-h-[44px] px-3.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isFa ? 'تلاش دوباره برای ورود' : 'Retry sign-in'}</span>
              </button>
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {isSignedIn && localFullScan.hasAnyData && (
                <div
                  data-testid="guest-not-auto-uploaded-notice"
                  className={`rounded-2xl border px-4 py-3 text-xs sm:text-sm flex flex-col md:flex-row md:items-center justify-between gap-3 ${surfaceCardClass}`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                    <p className={mutedTextClass}>
                      {isFa
                        ? `روی این مرورگر ${fmtNum(localFullScan.counts.totalItems)} مورد مهمان وجود دارد که بدون اجازهٔ شما به حساب ارسال نشده‌اند.`
                        : `${fmtNum(localFullScan.counts.totalItems)} guest item(s) exist on this browser and were not auto-uploaded.`}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="review-local-migration-btn"
                    onClick={() => openMigrationWizard('local')}
                    className="min-h-[44px] px-3.5 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-xs font-bold shrink-0 transition-colors cursor-pointer whitespace-nowrap self-start md:self-auto"
                  >
                    {isFa ? 'بررسی و انتقال انتخابی' : 'Review & import'}
                  </button>
                </div>
              )}

              {/* First-run Admin Setup Quiet Banner */}
              {isSignedIn && adminStatus?.bootstrapAvailable && !adminStatus?.isAdmin && (
                <div
                  data-testid="admin-bootstrap-banner"
                  className={`rounded-2xl border px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${surfaceCardClass}`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-[#0066D6] dark:text-[#7CC4FF]" />
                    <p className={`text-xs sm:text-sm ${mutedTextClass}`}>
                      <span className="font-bold text-current">
                        {isFa ? 'پنل مدیریت دانشگاه آمادهٔ راه‌اندازی است.' : 'University Admin Console ready for setup.'}
                      </span>{' '}
                      {isFa
                        ? 'می‌توانید همین حساب را به‌عنوان مدیر کل دانشگاه ثبت کنید تا کاربران و آمار کل سامانه را مدیریت کنید.'
                        : 'Activate this account as University Admin to manage users and view platform analytics.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="open-admin-bootstrap-btn"
                    onClick={() => setActiveTab('admin')}
                    className="min-h-[42px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-xs font-bold shrink-0 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
                  >
                    {isFa ? 'راه‌اندازی پنل مدیریت' : 'Set up Admin Console'}
                  </button>
                </div>
              )}

              {/* Dominant Focal Anchor: Continue Studying */}
              <div
                data-testid="dashboard-resume-card"
                className={`relative isolate overflow-hidden rounded-2xl border border-current/10 ${isSepia ? 'bg-[#F4E6CA]' : 'bg-[#E3F3FF] dark:bg-[#102D48]'}`}
              >
                <img
                  src="/images/journey-bridge.webp"
                  alt=""
                  className={`w-full h-32 object-cover sm:absolute sm:inset-y-0 sm:end-0 sm:h-full sm:w-1/2 ${isSepia ? 'sepia-50' : 'dark:brightness-75'}`}
                  style={{ maskImage: `linear-gradient(to ${isFa ? 'right' : 'left'}, black 55%, transparent)` }}
                />
                <div className="relative flex flex-col gap-5 p-4 sm:p-6 sm:w-[62%]">
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className={`text-xs font-bold flex flex-wrap items-center gap-x-2 gap-y-1 ${isSepia ? mutedTextClass : 'text-[#005DAE] dark:text-sky-300'}`}>
                      <Compass className="size-4" />
                      <span>{resumeCard
                        ? isFa ? 'ادامهٔ مطالعه' : 'Continue studying'
                        : isFa ? 'اولین گام' : 'First steps'}</span>
                      {resumeCard && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{resumeCard.facultyCode}</span>
                          {resumeCard.sectionIndex && resumeCard.sectionTotal && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span data-testid="resume-section-indicator" className="tabular-nums font-bold text-current">
                                {isFa
                                  ? `بخش ${fmtNum(resumeCard.sectionIndex)} از ${fmtNum(resumeCard.sectionTotal)}`
                                  : `Part ${fmtNum(resumeCard.sectionIndex)} of ${fmtNum(resumeCard.sectionTotal)}`}
                                {resumeCard.sectionKey && (
                                  <>
                                    {' '}
                                    (<bdi dir="ltr" className="font-mono">{resumeCard.sectionKey}</bdi>)
                                  </>
                                )}
                              </span>
                            </>
                          )}
                          {resumeCard.mediaPositionSec > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span
                                data-testid="resume-media-indicator"
                                className="inline-flex items-center gap-1 tabular-nums font-bold text-[#0066D6] dark:text-[#7CC4FF]"
                              >
                                <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>
                                  {isFa ? 'پادکست از ' : 'Podcast at '}
                                  <bdi dir="ltr" className="font-mono">
                                    {formatMediaTimestamp(resumeCard.mediaPositionSec)}
                                  </bdi>
                                </span>
                              </span>
                            </>
                          )}
                        </>
                      )}
                    </div>

                    {resumeCard ? (
                      <>
                        <h2 className="text-xl sm:text-3xl font-extrabold leading-snug">
                          {resumeCard.facultyTitle}
                        </h2>
                        <p className={`text-sm ${mutedTextClass}`}>
                          {isFa ? 'درس فعال: ' : 'Active lesson: '}
                          <bdi dir="ltr" className="font-mono font-semibold text-current">
                            {resumeCard.lessonId}
                          </bdi>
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
                            ? 'باز کردن درس فقط نقطهٔ ادامه را ذخیره می‌کند و به‌تنهایی «درس تکمیل‌شده» حساب نمی‌شود.'
                            : 'Visiting a lesson updates your resume point without inflating explicit completed lessons.'}
                        </p>
                      </>
                    ) : (
                      <>
                        <h2 className="text-xl sm:text-3xl font-extrabold">
                          {isFa ? 'آشنایی با مهندسی عمران' : 'Discover civil engineering'}
                        </h2>
                        <p className={`text-sm ${mutedTextClass}`}>
                          {isFa
                            ? 'اولین درس را رایگان شروع کنید. دفعهٔ بعد از همین‌جا ادامه دهید.'
                            : 'Start your first lesson for free. Pick up where you left off right here.'}
                        </p>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {resumeCard ? (
                      <button
                        type="button"
                        data-testid="resume-primary-cta"
                        onClick={() => onOpenFaculties(resumeCard.facultyId, resumeCard.lessonId)}
                        className="min-h-11 px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-sm sm:text-base font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <BookOpen className="w-4 h-4" />
                        <span>{isFa ? 'ادامهٔ درس' : 'Resume lesson'}</span>
                        <DirArrow className="w-4 h-4" />
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          data-testid="dashboard-empty-start-zero"
                          onClick={() =>
                            onOpenCivilIntro ? onOpenCivilIntro() : onOpenFaculties('fac12', 'f12_a1')
                          }
                          className="min-h-11 px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-sm sm:text-base font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span>{isFa ? 'شروع درس' : 'Start lesson'}</span>
                          <DirArrow className="w-4 h-4" />
                        </button>
                        {onOpenJourney && (
                          <button
                            type="button"
                            data-testid="dashboard-empty-journey"
                            onClick={onOpenJourney}
                            className={`min-h-11 px-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${surfaceCardClass}`}
                          >
                            {isFa ? 'مسیر یادگیری من' : 'My learning journey'}
                          </button>
                        )}
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => onOpenFaculties(null)}
                      className={`min-h-11 px-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${surfaceCardClass}`}
                    >
                      {isFa ? 'همهٔ دانشکده‌ها' : 'All faculties'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 xl:grid-cols-4 gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('analytics')}
                  className={`rounded-2xl border p-3 sm:p-4 space-y-1.5 text-start hover:border-blue-400 transition-colors cursor-pointer ${surfaceCardClass}`}
                >
                  <BookOpen className="size-9 rounded-xl p-2 bg-blue-500/10 text-blue-700 dark:text-blue-300" />
                  <div className={`text-xs ${mutedTextClass}`}>
                    {isFa ? 'درس‌های تکمیل‌شده' : 'Completed lessons'}
                  </div>
                  <div data-testid="overall-progress-fraction" dir="ltr" className="w-fit text-xl font-extrabold tabular-nums">
                    {fmtNum(universityProgress.completed)} / {fmtNum(universityProgress.total)}
                  </div>
                  <div className={`text-xs tabular-nums ${mutedTextClass}`}>
                    {fmtNum(universityProgress.percent)}
                    {isFa ? '٪ پیشرفت' : '% complete'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('review')}
                  className={`rounded-2xl border p-3 sm:p-4 space-y-1.5 text-start hover:border-blue-400 transition-colors cursor-pointer ${surfaceCardClass}`}
                >
                  <ClipboardCheck className="size-9 rounded-xl p-2 bg-amber-500/10 text-amber-700 dark:text-amber-300" />
                  <div className={`text-xs ${mutedTextClass}`}>
                    {isFa ? 'مرور امروز' : "Today's Review"}
                  </div>
                  <div data-testid="overview-due-count" className="text-xl font-extrabold tabular-nums">
                    {fmtNum(dueReviewCount)}
                  </div>
                  <div className={`text-xs ${mutedTextClass}`}>
                    {isFa ? 'کارت سررسید و خطاها' : 'Due cards & errors'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('library')}
                  className={`rounded-2xl border p-3 sm:p-4 space-y-1.5 text-start hover:border-blue-400 transition-colors cursor-pointer ${surfaceCardClass}`}
                >
                  <Bookmark className="size-9 rounded-xl p-2 bg-violet-500/10 text-violet-700 dark:text-violet-300" />
                  <div className={`text-xs ${mutedTextClass}`}>
                    {isFa ? 'کتابخانهٔ شخصی' : 'Personal Library'}
                  </div>
                  <div className="text-xl font-extrabold tabular-nums">
                    {fmtNum(displayedBookmarksCount + displayedNotesCount)}
                  </div>
                  <div className={`text-xs tabular-nums ${mutedTextClass}`}>
                    {isFa
                      ? `${fmtNum(displayedBookmarksCount)} نشانک · ${fmtNum(displayedNotesCount)} یادداشت`
                      : `${fmtNum(displayedBookmarksCount)} bookmarks · ${fmtNum(displayedNotesCount)} notes`}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('analytics')}
                  className={`rounded-2xl border p-3 sm:p-4 space-y-1.5 text-start hover:border-blue-400 transition-colors cursor-pointer ${surfaceCardClass}`}
                >
                  <History className="size-9 rounded-xl p-2 bg-teal-500/10 text-teal-700 dark:text-teal-300" />
                  <div className={`text-xs ${mutedTextClass}`}>
                    {isFa ? 'تاریخچهٔ آزمون‌ها' : 'Exam attempts'}
                  </div>
                  <div className="text-xl font-extrabold tabular-nums">
                    {fmtNum(liveExamsCount + importedExamsCount)}
                  </div>
                  <div className={`text-xs tabular-nums ${mutedTextClass}`}>
                    {isFa
                      ? `${fmtNum(liveExamsCount)} زنده · ${fmtNum(importedExamsCount)} منتقل‌شده`
                      : `${fmtNum(liveExamsCount)} live · ${fmtNum(importedExamsCount)} imported`}
                  </div>
                </button>
              </div>

              <p className={`text-xs leading-relaxed ${mutedTextClass}`} data-testid="progress-systems-note">
                {isFa
                  ? 'زنجیره، هدف روزانه و تمرین‌ها را جداگانه در '
                  : 'Track streaks, daily goals and practice separately in '}
                {onOpenJourney ? (
                  <a
                    href="/journey"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenJourney();
                    }}
                    className="font-bold text-[#0066D6] dark:text-[#7CC4FF] hover:underline cursor-pointer"
                  >
                    {isFa ? 'مسیر یادگیری من' : 'My learning journey'}
                  </a>
                ) : (
                  <span>{isFa ? 'مسیر یادگیری من' : 'My learning journey'}</span>
                )}
                {isFa ? ' ببینید.' : '.'}
              </p>

              {status !== 'loading' && !hasAnyAccount && (
                <div
                  data-testid="guest-mode-banner"
                  className={`rounded-xl border px-3 py-1.5 flex flex-wrap items-center justify-between gap-x-3 ${surfaceCardClass}`}
                >
                  <p className={`text-xs leading-relaxed ${mutedTextClass}`}>
                    {isFa
                      ? 'در حالت مهمان، پیشرفت فقط در این مرورگر ذخیره می‌شود. برای همگام‌سازی وارد شوید.'
                      : 'Guest progress stays in this browser. Sign in to sync devices.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={onOpenSaved}
                      className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${surfaceCardClass}`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isFa ? 'پشتیبان JSON' : 'JSON backup'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Balanced Two-Column Overview: Transparent Progress (7) + Analytics Mini-Preview & Today's Review (5) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left: Transparent Progress & Faculty Breakdown */}
                <div className={`lg:col-span-7 rounded-2xl border p-5 space-y-5 ${surfaceCardClass}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-base font-extrabold">
                      {isFa ? 'پیشرفت دانشکده‌ها' : 'Faculty progress'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('analytics')}
                      className="text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline cursor-pointer"
                    >
                      {isFa ? 'نمودار کامل دانشکده‌ها' : 'Open analytics charts'}
                    </button>
                  </div>

                  {/* Active Faculty Bar */}
                  <div className="space-y-2 pb-4 border-b border-current/10">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="min-w-0">
                        <span className={`text-xs ${mutedTextClass}`}>
                          {isFa ? 'دانشکدهٔ فعال' : 'Active faculty'} · {activeFacultyRow.code}
                        </span>
                        <div className="text-base font-bold truncate">
                          {isFa ? activeFacultyRow.titleFa : activeFacultyRow.titleEn}
                        </div>
                      </div>
                      <div className="shrink-0 inline-flex items-baseline gap-2.5 tabular-nums">
                        <span data-testid="active-faculty-progress-fraction" className="text-lg font-extrabold">
                          {fmtNum(activeFacultyRow.completedCount)} / {fmtNum(activeFacultyRow.activeLessons)}
                        </span>
                        <span className={`text-xs font-semibold ${mutedTextClass}`}>
                          {fmtNum(activeFacultyRow.percent)}
                          {isFa ? '٪' : '%'}
                        </span>
                      </div>
                    </div>
                    <div
                      role="progressbar"
                      aria-valuenow={activeFacultyRow.percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={isFa ? 'درصد تکمیل دانشکده فعال' : 'Active faculty completion'}
                      className="h-2 rounded-full bg-current/10 overflow-hidden"
                    >
                      <div
                        className="h-full rounded-full bg-[#0066D6] dark:bg-[#3291FF]"
                        style={{ width: `${activeFacultyRow.percent}%` }}
                      />
                    </div>
                  </div>

                  {/* Per-Faculty List */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className={`text-xs font-bold ${mutedTextClass}`}>
                        {isFa
                          ? `تفکیک ${HOME_STATS.totalFaculties.toLocaleString('fa-IR')} دانشکده`
                          : `${HOME_STATS.totalFaculties} Faculties`}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowAllFaculties((v) => !v)}
                        className="text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline min-h-[36px] px-2 cursor-pointer"
                      >
                        {showAllFaculties
                          ? isFa
                            ? 'نمایش فشرده'
                            : 'Show fewer'
                          : isFa
                            ? `همهٔ ${fmtNum(facultyRows.length)} دانشکده`
                            : `All ${fmtNum(facultyRows.length)} faculties`}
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
                                  : ' · Active'
                                : ''}
                            </div>
                          </div>
                          <div className="shrink-0 text-end tabular-nums">
                            <div className="text-sm font-bold">
                              {fmtNum(fac.completedCount)} / {fmtNum(fac.activeLessons)}
                            </div>
                            <div className={`text-xs ${mutedTextClass}`}>
                              {fmtNum(fac.percent)}
                              {isFa ? '٪' : '%'}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right: 14-Day Mini Activity Spark Chart + Today's Review + Frame2D */}
                <div className="lg:col-span-5 space-y-5">
                  {/* Compact Visual Activity Spark Card */}
                  <div className={`rounded-2xl border p-5 space-y-3 ${surfaceCardClass}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-extrabold">
                          {isFa ? 'نبض مطالعهٔ ۱۴ روز اخیر' : '14-Day Study Pulse'}
                        </h2>
                        <p className={`text-xs text-start ${mutedTextClass}`}>
                          {isFa
                            ? `هدف روزانه: ${fmtNum(studyPrefs.dailyStudyMinutesGoal)} دقیقه · پومودورو ${fmtNum(studyPrefs.focusSessionMinutes)}/${fmtNum(studyPrefs.breakSessionMinutes)}`
                            : `Daily goal: ${fmtNum(studyPrefs.dailyStudyMinutesGoal)}m · Focus ${fmtNum(studyPrefs.focusSessionMinutes)}/${fmtNum(studyPrefs.breakSessionMinutes)}`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('analytics')}
                        className="text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline cursor-pointer shrink-0"
                      >
                        {isFa ? 'آمار کامل' : 'Full charts'}
                      </button>
                    </div>

                    <svg
                      viewBox="0 0 280 62"
                      role="img"
                      aria-label={isFa ? 'نمودار فشرده فعالیت ۱۴ روزه' : '14-day compact activity sparkline'}
                      className="w-full h-16"
                    >
                      {miniSpark14d.map((day, idx) => {
                        const slot = 280 / miniSpark14d.length;
                        const w = Math.max(8, slot - 6);
                        const h = day.total > 0 ? Math.max(8, (day.total / miniSparkMax) * 52) : 4;
                        return (
                          <rect
                            key={day.day}
                            x={idx * slot + 3}
                            y={58 - h}
                            width={w}
                            height={h}
                            rx="3"
                            fill={day.total > 0 ? '#0066D6' : 'currentColor'}
                            fillOpacity={day.total > 0 ? 0.9 : 0.14}
                          />
                        );
                      })}
                    </svg>
                  </div>

                  {/* Focused Today's Review Preview */}
                  <div className={`rounded-2xl border p-5 space-y-4 ${surfaceCardClass}`}>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-extrabold">
                        {isFa ? 'مرور امروز' : "Today's Review"}
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('review')}
                        className="text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline min-h-[36px] px-2 cursor-pointer"
                      >
                        {isFa ? 'باز کردن صف کامل' : 'Open full queue'}
                      </button>
                    </div>

                    {isSignedIn && (todayReview?.items.length ?? 0) > 0 ? (
                      <div className="divide-y divide-current/10">
                        {(todayReview?.items ?? []).slice(0, 3).map((item) => {
                          const title =
                            item.itemKind === 'flashcard'
                              ? (() => {
                                  const c = findFlashcardDescriptor(item.deckId, item.cardId);
                                  return c ? (isFa ? c.promptFa : c.promptEn) : item.cardId;
                                })()
                              : (() => {
                                  const q = findExamQuestionDescriptor(item.examId, item.questionId);
                                  return q ? (isFa ? q.labelFa : q.labelEn) : item.questionId;
                                })();
                          return (
                            <div key={item.key} className="py-3 space-y-1">
                              <p className="text-sm font-semibold leading-snug line-clamp-2">{title}</p>
                              <p className={`text-xs ${mutedTextClass}`}>
                                {isFa ? item.reasonFa : item.reasonEn}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className={`text-sm leading-relaxed ${mutedTextClass}`}>
                        {isSignedIn
                          ? isFa
                            ? 'فعلاً مورد سررسیدی ندارید. برای مرور کارت‌ها یا دیدن تاریخچهٔ آزمون‌ها وارد بخش «مرور و آزمون‌ها» شوید.'
                            : 'Nothing overdue right now. Open Review & Exams to practice Chopra Ch. 8 cards or inspect exam history.'
                          : isFa
                            ? 'با ورود به حساب، کارت‌های مرور و خطاهای خودآزمایی به‌صورت خودکار زمان‌بندی و همگام می‌شوند.'
                            : 'Sign in to schedule spaced-repetition cards and track wrong answers from quizzes.'}
                      </p>
                    )}

                    <div className="pt-2 border-t border-current/10 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('review')}
                        className="min-h-[42px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        {isFa ? 'شروع مرور امروز' : "Open Today's Review"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('settings')}
                        className="min-h-[42px] px-2 text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline cursor-pointer"
                      >
                        {isFa ? 'تنظیمات میز مطالعه' : 'Desk settings'}
                      </button>
                    </div>
                  </div>

                  {/* Saved Engineering Projects (Frame 2D) */}
                  <div
                    data-testid="dashboard-projects-card"
                    className={`rounded-2xl border p-5 space-y-3.5 ${surfaceCardClass}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="text-base font-extrabold">
                          {isFa ? 'پروژه‌های قاب دوبعدی' : 'Frame 2D Projects'}
                        </h2>
                        <p className={`text-xs text-start ${mutedTextClass}`}>
                          {isFa
                            ? 'ذخیرهٔ اختیاری مدل‌ها روی حساب · بازگشایی یکسان روی هر دستگاه'
                            : 'Opt-in cloud models · identical reopen across devices'}
                        </p>
                      </div>
                      {onOpenFrame2DProject && (
                        <button
                          type="button"
                          data-testid="dashboard-open-frame2d-btn"
                          onClick={() => onOpenFrame2DProject()}
                          className="text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline min-h-[36px] px-2 shrink-0 cursor-pointer whitespace-nowrap"
                        >
                          {isFa ? 'باز کردن Frame 2D' : 'Open Frame 2D'}
                        </button>
                      )}
                    </div>

                    {!isSignedIn ? (
                      <p className={`text-sm leading-relaxed ${mutedTextClass}`}>
                        {isFa
                          ? 'پیش‌نویس‌های Frame 2D بدون حساب روی همین مرورگر ذخیره می‌شوند. برای دسترسی بین دستگاه‌ها وارد حساب شوید.'
                          : 'Frame 2D autosave works locally without an account. Sign in to save and reopen models across devices.'}
                      </p>
                    ) : savedProjectsLoading && frame2dProjects.length === 0 ? (
                      <p className={`text-xs ${mutedTextClass}`}>
                        {isFa ? 'در حال دریافت پروژه‌های ذخیره‌شده...' : 'Loading saved projects...'}
                      </p>
                    ) : frame2dProjects.length === 0 ? (
                      <div className="space-y-3">
                        <p className={`text-sm leading-relaxed ${mutedTextClass}`}>
                          {isFa
                            ? 'هنوز مدلی در حساب ذخیره نکرده‌اید. در تحلیلگر Frame 2D از بخش «پروژه ← ذخیره در میز مطالعه» مدل خود را ثبت کنید.'
                            : 'No Frame 2D models saved yet. Open Frame 2D and click "Save to Study Desk" from the Project tab.'}
                        </p>
                        {onOpenFrame2DProject && (
                          <button
                            type="button"
                            onClick={() => onOpenFrame2DProject()}
                            className="min-h-[42px] px-4 rounded-xl border border-current/20 hover:bg-current/5 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <FolderOpen className="w-3.5 h-3.5" />
                            <span>{isFa ? 'ساخت یا ذخیرهٔ اولین مدل' : 'Create your first model'}</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="divide-y divide-current/10">
                        {frame2dProjects.slice(0, 6).map((proj) => {
                          const nodes = proj.summary.nodeCount ?? 0;
                          const members = proj.summary.memberCount ?? 0;
                          const isDeleting = deletingProjectId === proj.id;
                          return (
                            <div
                              key={proj.id}
                              data-testid={`dashboard-project-row-${proj.id}`}
                              className="py-2.5 flex items-center justify-between gap-2.5"
                            >
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="text-sm font-bold truncate">{proj.title}</div>
                                <div className={`text-xs tabular-nums flex flex-wrap items-center gap-x-1.5 ${mutedTextClass}`}>
                                  <span>
                                    {isFa
                                      ? `${fmtNum(nodes)} گره · ${fmtNum(members)} عضو`
                                      : `${fmtNum(nodes)} nodes · ${fmtNum(members)} members`}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>
                                    {isFa ? `نسخه ${fmtNum(proj.version)}` : `v${fmtNum(proj.version)}`}
                                  </span>
                                  {proj.summary.analysisMode === 'p_delta' && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <bdi dir="ltr" className="font-mono">P-Delta</bdi>
                                    </>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {onOpenFrame2DProject && (
                                  <button
                                    type="button"
                                    data-testid={`dashboard-open-project-${proj.id}`}
                                    onClick={() => onOpenFrame2DProject(proj.id)}
                                    className="min-h-[36px] px-3 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                                  >
                                    <FolderOpen className="w-3.5 h-3.5" />
                                    <span>{isFa ? 'بازگشایی' : 'Open'}</span>
                                  </button>
                                )}

                                {confirmDeleteProjectId === proj.id ? (
                                  <button
                                    type="button"
                                    disabled={isDeleting}
                                    onClick={async () => {
                                      setDeletingProjectId(proj.id);
                                      await deleteSavedProject(proj.id);
                                      setDeletingProjectId(null);
                                      setConfirmDeleteProjectId(null);
                                    }}
                                    className="min-h-[36px] px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                                  >
                                    {isFa ? 'حذف؟' : 'Confirm'}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    aria-label={isFa ? `حذف پروژه ${proj.title}` : `Delete ${proj.title}`}
                                    onClick={() => setConfirmDeleteProjectId(proj.id)}
                                    className={`min-h-[36px] min-w-[36px] rounded-xl border border-current/15 hover:text-red-600 dark:hover:text-red-400 inline-flex items-center justify-center transition-colors cursor-pointer ${mutedTextClass}`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Recent Studied Positions (when > 1) */}
                  {isSignedIn && (summary?.recentPositions.length ?? 0) > 1 && (
                    <div className={`rounded-2xl border p-5 space-y-3 ${surfaceCardClass}`}>
                      <h2 className="text-sm font-extrabold">
                        {isFa ? 'درس‌های اخیر' : 'Recently studied'}
                      </h2>
                      <div className="divide-y divide-current/8">
                        {(summary?.recentPositions ?? []).slice(0, 3).map((pos) => {
                          const fac = getHomeFacultyLiteById(pos.facultyId);
                          return (
                            <button
                              key={pos.id}
                              type="button"
                              onClick={() => onOpenFaculties(pos.facultyId, pos.contentId)}
                              className="w-full min-h-[44px] py-2.5 flex items-center justify-between gap-3 text-start hover:bg-current/4 rounded-lg px-2 transition-colors cursor-pointer"
                            >
                              <div className="min-w-0">
                                <div className="text-sm font-semibold truncate">
                                  {fac ? (isFa ? fac.titleFa : fac.titleEn) : pos.facultyId}
                                </div>
                                <div className={`text-xs ${mutedTextClass}`}>
                                  <bdi dir="ltr" className="font-mono">
                                    {pos.contentId}
                                  </bdi>
                                  {pos.sectionKey ? ` · ${pos.sectionKey}` : ''}
                                </div>
                              </div>
                              {pos.mediaPositionSec > 0 && (
                                <span className={`text-xs font-mono tabular-nums shrink-0 ${mutedTextClass}`}>
                                  <bdi dir="ltr">{formatMediaTimestamp(pos.mediaPositionSec)}</bdi>
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ANALYTICS & CHARTS */}
          {activeTab === 'analytics' && (
            <StudyDeskAnalyticsPanel
              langMode={langMode}
              isSepia={isSepia}
              surfaceCardClass={surfaceCardClass}
              mutedTextClass={mutedTextClass}
              isSignedIn={isSignedIn}
              facultyRows={facultyRows}
              examAttempts={examAttempts}
              libraryItems={libraryItems}
              recentStudyDates={recentStudyDates}
              totalCompletedLessons={totalCompletedLessons}
              totalCatalogLessons={HOME_STATS.activeSubtopics}
              bookmarksCount={displayedBookmarksCount}
              notesCount={displayedNotesCount}
              projectsCount={frame2dProjects.length}
              studyPrefs={studyPrefs}
              onOpenFaculties={onOpenFaculties}
              onOpenReview={() => setActiveTab('review')}
              onOpenSettings={() => setActiveTab('settings')}
            />
          )}

          {/* TAB 2B: UNIVERSITY NOTIFICATION CENTER */}
          {activeTab === 'notifications' && (
            <StudyDeskNotificationsPanel
              isFa={isFa}
              isSepia={isSepia}
              isSignedIn={isSignedIn}
              onOpenSettings={() => setActiveTab('settings')}
            />
          )}

          {/* TAB 3: REVIEW & EXAMS */}
          {activeTab === 'review' && (
            <StudyDeskReviewPanel
              langMode={langMode}
              isSepia={isSepia}
              onOpenFaculties={onOpenFaculties}
              onOpenAuthModal={() => setIsAuthModalOpen(true)}
            />
          )}

          {/* TAB 4: PERSONAL LIBRARY */}
          {activeTab === 'library' && (
            <StudyDeskLibraryPanel
              langMode={langMode}
              isSepia={isSepia}
              surfaceCardClass={surfaceCardClass}
              mutedTextClass={mutedTextClass}
              onOpenFaculties={onOpenFaculties}
              onOpenMigrationWizard={openMigrationWizard}
            />
          )}

          {/* TAB 5: COMPREHENSIVE SETTINGS */}
          {activeTab === 'settings' && (
            <StudyDeskSettingsPanel
              langMode={langMode}
              theme={theme}
              deskSurface={deskSurface}
              studyPrefs={studyPrefs}
              onUpdateStudyPrefs={handleUpdateStudyPrefs}
              onSelectSurface={handleSelectSurface}
              onLangModeChange={onLangModeChange}
              onRequestSignOut={handleRequestSignOut}
              onOpenMigrationWizard={openMigrationWizard}
              onOpenSaved={onOpenSaved}
              onExportLocalBackup={onExportLocalBackup}
              onOpenAuthModal={() => setIsAuthModalOpen(true)}
              guestAvatarUrl={guestAvatarUrl}
              onGuestAvatarChange={handleGuestAvatarChange}
              adminStatus={adminStatus}
              onOpenAdminTab={() => setActiveTab('admin')}
            />
          )}

          {/* TAB 6: UNIVERSITY ADMIN CONSOLE */}
          {activeTab === 'admin' && (
            <StudyDeskAdminPanel
              langMode={langMode}
              isSepia={isSepia}
              surfaceCardClass={surfaceCardClass}
              mutedTextClass={mutedTextClass}
              currentUserId={user?.id ?? null}
              currentUserEmail={user?.email ?? null}
              adminStatus={adminStatus}
              onAdminPromoted={async () => {
                await Promise.all([refreshSummary(), refreshAdminStatus()]);
              }}
            />
          )}
        </div>
      </div>

      <AuthModal
        isOpen={isAuthModalOpen}
        langMode={langMode}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <MigrationWizardModal
        isOpen={isMigrationOpen}
        langMode={langMode}
        initialTab={migrationInitialTab}
        onClose={() => setIsMigrationOpen(false)}
      />

      <SharedDeviceSignOutModal
        isOpen={signOutConfirmMode !== null}
        mode={signOutConfirmMode ?? 'single'}
        pendingCount={pendingCount}
        isOnline={isOnline}
        isSepia={isSepia}
        langMode={langMode}
        onClose={() => setSignOutConfirmMode(null)}
        onRetrySync={flushPendingSync}
        onExportBackup={exportPendingSyncBackup}
        onConfirmSignOut={async () => {
          const mode = signOutConfirmMode ?? 'single';
          setSignOutConfirmMode(null);
          if (mode === 'all') {
            await logoutAll();
          } else {
            await logout();
          }
        }}
      />
    </section>
  );
};
