import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Download, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { SettingsPage, StudyDeskDashboardViewProps } from './desk_types';
import { HOME_STATS } from '../../data/home_catalog_lite';
import { apiGetAdminStatus, type AdminStatusDto } from '../../platform/storage/account_api';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import {
  applyReadingPreferences, readStudyPreferences, writeStudyPreferences, STUDY_PREFS_STORAGE_KEY,
  type StudyDeskPreferences,
} from '../../platform/preferences/study_preferences';
import { GUEST_AVATAR_STORAGE_KEY, readGuestAvatarUrl } from '../../platform/media/profile_avatars';
import { useAccountSession } from '../account/AccountSessionContext';
import { useOptionalCloudAuth } from '../account/CloudAuthContext';
import { shouldShowAuthUnavailableAlert } from '../account/auth_availability';
import { dispatchStudyPrefsUpdated } from '../notifications/NotificationCenterContext';
import { StudyDeskNavigation, useDeskTab } from './StudyDeskNavigation';
import { StudyDeskOverview } from './StudyDeskOverview';
import { useStudyDeskData } from './useStudyDeskData';
import { SharedDeviceSignOutModal } from './SharedDeviceSignOutModal';
import { AuthModal } from './AuthModal';
import './study-desk.css';

const MigrationWizardModal = lazyWithRetry(() => import('./MigrationWizardModal').then(m => ({ default: m.MigrationWizardModal })));
const StudyDeskAdminPanel = lazyWithRetry(() => import('./StudyDeskAdminPanel').then(m => ({ default: m.StudyDeskAdminPanel })));
const StudyDeskSettingsPanel = lazyWithRetry(() => import('./StudyDeskSettingsPanel').then(m => ({ default: m.StudyDeskSettingsPanel })));
const StudyDeskAnalyticsPanel = lazyWithRetry(() => import('./StudyDeskAnalyticsPanel').then(m => ({ default: m.StudyDeskAnalyticsPanel })));
const StudyDeskReviewPanel = lazyWithRetry(() => import('./StudyDeskReviewPanel').then(m => ({ default: m.StudyDeskReviewPanel })));
const StudyDeskNotificationsPanel = lazyWithRetry(() => import('./StudyDeskNotificationsPanel').then(m => ({ default: m.StudyDeskNotificationsPanel })));
const StudyDeskLibraryPanel = lazyWithRetry(() => import('./StudyDeskLibraryPanel').then(m => ({ default: m.StudyDeskLibraryPanel })));

export type { StudyDeskDashboardViewProps } from './desk_types';

export const StudyDeskDashboardView: React.FC<StudyDeskDashboardViewProps> = (props) => {
  const { langMode, theme, onSetTheme, onToggleTheme, onOpenFaculties, onOpenSaved, onExportLocalBackup, onLangModeChange } = props;
  const {
    status, authEnabled, authProbeFailed, user, profile, summary, savedProjects,
    libraryItems, syncState, pendingCount, isOnline, syncError, clearSyncError, retryAuthProbe,
    refreshSummary, flushPendingSync, exportPendingSyncBackup, logout, logoutAll,
    accountDeletedNotice, clearAccountDeletedNotice, updateProfile,
  } = useAccountSession();
  const data = useStudyDeskData();
  const { local: { scan: localFullScan } } = data;
  const { tab, page, selectPage, navigate: setActiveTab } = useDeskTab(!!accountDeletedNotice);
  const openSettings = (target: SettingsPage) => setActiveTab('settings', target);
  const isFa = langMode !== 'en';
  const fmtNum = (n: number) => n.toLocaleString(isFa ? 'fa-IR' : 'en-US');
  const [studyPrefs, setStudyPrefs] = useState<StudyDeskPreferences>(() => readStudyPreferences());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMigrationOpen, setIsMigrationOpen] = useState(false);
  const [migrationInitialTab, setMigrationInitialTab] = useState<'local' | 'json' | 'history'>('local');
  const [signOutConfirmMode, setSignOutConfirmMode] = useState<'single' | 'all' | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [guestAvatarUrl, setGuestAvatarUrl] = useState<string | null>(() => readGuestAvatarUrl());
  const [adminStatus, setAdminStatus] = useState<AdminStatusDto | null>(null);
  const cloudAuth = useOptionalCloudAuth();
  const isSignedIn = status === 'signed_in' && summary !== null;

  const cloudUser = !isSignedIn && cloudAuth?.isSignedIn ? cloudAuth.user : null;
  const [saveError, setSaveError] = useState(false);
  const [savingSurface, setSavingSurface] = useState(false);

  const refreshAdminStatus = useCallback(async () => {
    if (!user?.id) return;
    const res = await apiGetAdminStatus();
    if (res.ok) setAdminStatus(res.data);
  }, [user?.id]);

  useEffect(() => {
    setAdminStatus(null);
    if (!isSignedIn) return;
    let current = true;
    void apiGetAdminStatus().then(res => {
      if (current && res.ok) setAdminStatus(res.data);
    });
    return () => { current = false; };
  }, [isSignedIn, user?.id, user?.role]);

  useEffect(() => {
    const onRestore = () => {
      const prefs = readStudyPreferences();
      applyReadingPreferences(prefs);
      setStudyPrefs(prefs);
      setGuestAvatarUrl(readGuestAvatarUrl());
    };
    const storage = (e: StorageEvent) => {
      if (!e.key || e.key === STUDY_PREFS_STORAGE_KEY) onRestore();
      else if (e.key === GUEST_AVATAR_STORAGE_KEY) setGuestAvatarUrl(readGuestAvatarUrl());
    };
    window.addEventListener('storage', storage);
    window.addEventListener('omran:cloud-state-restored', onRestore);
    return () => {
      window.removeEventListener('storage', storage);
      window.removeEventListener('omran:cloud-state-restored', onRestore);
    };
  }, []);

  const handleUpdateStudyPrefs = (patch: Partial<StudyDeskPreferences>) => {
    const next = writeStudyPreferences(patch);
    setStudyPrefs(next);
    dispatchStudyPrefsUpdated();
    const saved = JSON.stringify(readStudyPreferences()) === JSON.stringify(next);
    setSaveError(!saved);
    return saved;
  };

  useEffect(() => {
    if ((profile ?? cloudUser)?.preferredTheme === 'sepia' && theme !== 'dark') {
      handleUpdateStudyPrefs({ deskSurface: 'sepia' });
    }
  }, [profile?.preferredTheme, cloudUser?.preferredTheme]);

  const handleSelectSurface = async (target: 'light' | 'dark' | 'sepia') => {
    if (savingSurface) return false;
    const next = target === 'sepia' ? 'light' : target;
    const saved = handleUpdateStudyPrefs({ deskSurface: target === 'sepia' ? 'sepia' : 'theme' });
    if (onSetTheme) onSetTheme(next);
    else if (theme !== next) onToggleTheme();
    setSavingSurface(true);
    try {
      const patch = { preferredTheme: target };
      const ok = isSignedIn ? (await updateProfile(patch)).ok
        : cloudUser ? await cloudAuth!.updateCloudProfile(patch) : true;
      setSaveError(!ok || !saved);
      return ok && saved;
    } catch {
      setSaveError(true);
      return false;
    } finally {
      setSavingSurface(false);
    }
  };

  const openMigrationWizard = (tab: 'local' | 'json' | 'history' = 'local') => {
    setMigrationInitialTab(tab);
    setIsMigrationOpen(true);
  };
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

  const isSepia = studyPrefs.deskSurface === 'sepia' && theme === 'light';
  const deskSurface = isSepia ? 'sepia' : 'theme';
  const surface = isSepia ? 'sepia' : theme;
  const surfaceCardClass = 'desk-paper';
  const mutedTextClass = 'desk-muted';
  const showAdminNav = isSignedIn && (!!adminStatus?.isAdmin || !!adminStatus?.bootstrapAvailable || user?.role === 'admin');
  const activeTab = tab === 'admin' && !showAdminNav ? 'overview' : tab;
  const loading = <div role="status" className="desk-paper desk-panel">{isFa ? 'در حال بارگذاری…' : 'Loading…'}</div>;

  return (
    <section className="desk" data-testid="study-desk-dashboard" data-desk-surface={surface}
      data-session-status={status} aria-labelledby="study-desk-heading">
      <div className="desk-layout">
        <StudyDeskNavigation {...props} active={activeTab} admin={showAdminNav}
          navigate={setActiveTab}
          due={data.due} guestAvatar={guestAvatarUrl} backup={onExportLocalBackup ?? onOpenSaved}
          surface={surface} chooseSurface={handleSelectSurface} refreshing={refreshing} refresh={handleRefresh}
          signIn={() => setIsAuthModalOpen(true)} signOut={() => handleRequestSignOut('single')} />
        <div className="desk-stack desk-main">
          {saveError && <div role="alert" className="desk-paper desk-panel">{isFa ? 'ذخیرهٔ تنظیمات کامل نشد. دوباره تلاش کنید.' : 'Settings could not be saved. Please retry.'}</div>}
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
                      ? 'اتصال را بررسی کنید و دوباره تلاش کنید.'
                      : 'Check your connection and try again.'}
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

          {shouldShowAuthUnavailableAlert({ status, isSignedIn: isSignedIn || !!cloudUser, authProbeFailed }) && (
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

          <Suspense fallback={loading}>
          {status === 'loading' ? loading : <React.Fragment key={user?.id ?? cloudUser?.uid ?? 'guest'}>
          {activeTab === 'overview' && <>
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

            <StudyDeskOverview {...props} navigate={setActiveTab} data={data}
              preferences={studyPrefs} editGoal={() => openSettings('study')} />
          </>}
          {/* TAB 2: ANALYTICS & CHARTS */}
          {activeTab === 'analytics' && (
            <StudyDeskAnalyticsPanel
              langMode={langMode}
              isSepia={isSepia}
              surfaceCardClass={surfaceCardClass}
              mutedTextClass={mutedTextClass}
              isSignedIn={isSignedIn}
              facultyRows={data.rows}
              exams={data.exams}
              libraryItems={libraryItems}
              recentStudyDates={data.recentStudyDates}
              totalCompletedLessons={data.completed}
              totalCatalogLessons={HOME_STATS.activeSubtopics}
              bookmarksCount={data.bookmarks}
              notesCount={data.notes}
              projectsCount={savedProjects.filter(p => p.projectKind === 'frame2d').length}
              studyPrefs={studyPrefs}
              onOpenFaculties={onOpenFaculties}
              onOpenReview={() => setActiveTab('review')}
              onOpenSettings={() => openSettings('study')}
            />
          )}

          {/* TAB 2B: UNIVERSITY NOTIFICATION CENTER */}
          {activeTab === 'notifications' && (
            <StudyDeskNotificationsPanel
              isFa={isFa}
              isSepia={isSepia}
              isSignedIn={isSignedIn}
              onOpenSettings={() => openSettings('notifications')}
            />
          )}

          {/* TAB 3: REVIEW & EXAMS */}
          {activeTab === 'review' && (
            <StudyDeskReviewPanel exams={data.exams} due={data.due}
              langMode={langMode}
              onOpenFaculties={onOpenFaculties}
              onOpenAuthModal={() => setIsAuthModalOpen(true)}
            />
          )}

          {/* TAB 4: PERSONAL LIBRARY */}
          {activeTab === 'library' && (
            <StudyDeskLibraryPanel local={data.local} onOpenSaved={onOpenSaved}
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
            <StudyDeskSettingsPanel page={page} onSelectPage={selectPage}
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
              onGuestAvatarChange={setGuestAvatarUrl}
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
          </React.Fragment>}
          </Suspense>
        </div>
      </div>
      {isAuthModalOpen && <AuthModal
        isOpen
        langMode={langMode}
        onClose={() => setIsAuthModalOpen(false)}
      />}

      {isMigrationOpen && <Suspense fallback={loading}><MigrationWizardModal
        isOpen={isMigrationOpen}
        langMode={langMode}
        initialTab={migrationInitialTab}
        onClose={() => setIsMigrationOpen(false)}
      /></Suspense>}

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
