import React, { useEffect, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Download,
  Globe,
  Headphones,
  History,
  KeyRound,
  Laptop,
  LogOut,
  Palette,
  RefreshCw,
  Shield,
  ShieldCheck,
  Sliders,
  Sparkles,
  Type,
  Upload,
  User,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { HOME_FACULTIES_LITE } from '../../data/home_catalog_lite';
import {
  type BreakSessionMinutes,
  type DailyReviewTarget,
  type DailyStudyMinutesGoal,
  type DeskSurfacePreference,
  type FocusSessionMinutes,
  type FormulaScalePreference,
  type NotificationCategoryPreferences,
  type ReadingDensityPreference,
  type SiteFontPreference,
  type StudyDeskPreferences,
  type StudyPlaybackRate,
  type WeeklyRestDayPreference,
} from '../../platform/preferences/study_preferences';
import {
  apiChangePassword,
  localizeApiFailureMessage,
  type AdminStatusDto,
} from '../../platform/storage/account_api';
import {
  readGuestAvatarUrl,
  writeGuestAvatarUrl,
} from '../../platform/media/profile_avatars';
import { useAccountSession } from '../account/AccountSessionContext';
import { ProfileAvatarPicker } from './ProfileAvatarPicker';
import { StudyDeskPrivacySection } from './StudyDeskPrivacySection';

export interface StudyDeskSettingsPanelProps {
  langMode: LangMode;
  theme: 'light' | 'dark';
  deskSurface: DeskSurfacePreference;
  studyPrefs: StudyDeskPreferences;
  onUpdateStudyPrefs: (patch: Partial<StudyDeskPreferences>) => void;
  onSelectSurface: (target: 'light' | 'dark' | 'sepia') => void;
  onLangModeChange?: (next: LangMode) => void;
  onRequestSignOut: (mode: 'single' | 'all') => void;
  onOpenMigrationWizard: (tab: 'local' | 'json' | 'history') => void;
  onOpenSaved: () => void;
  onExportLocalBackup?: () => void;
  onOpenAuthModal: () => void;
  guestAvatarUrl?: string | null;
  onGuestAvatarChange?: (nextUrl: string | null) => void;
  adminStatus?: AdminStatusDto | null;
  onOpenAdminTab?: () => void;
}

const PLAYBACK_RATES: readonly StudyPlaybackRate[] = [0.75, 1, 1.25, 1.5];
const REVIEW_TARGETS: readonly DailyReviewTarget[] = [5, 10, 20, 30];
const DAILY_STUDY_GOALS: readonly DailyStudyMinutesGoal[] = [15, 30, 45, 60, 90];
const FOCUS_MINUTES: readonly FocusSessionMinutes[] = [25, 40, 50];
const BREAK_MINUTES: readonly BreakSessionMinutes[] = [5, 10, 15];

export const StudyDeskSettingsPanel: React.FC<StudyDeskSettingsPanelProps> = ({
  langMode,
  theme,
  deskSurface,
  studyPrefs,
  onUpdateStudyPrefs,
  onSelectSurface,
  onLangModeChange,
  onRequestSignOut,
  onOpenMigrationWizard,
  onOpenSaved,
  onExportLocalBackup,
  onOpenAuthModal,
  guestAvatarUrl,
  onGuestAvatarChange,
  adminStatus,
  onOpenAdminTab,
}) => {
  const {
    status,
    authEnabled,
    user,
    profile,
    sessions,
    sessionsLoading,
    pendingCount,
    syncState,
    lastSyncedAt,
    updateProfile,
    loadSessions,
    revokeSession,
    flushPendingSync,
    exportPendingSyncBackup,
    refreshLearningDetails,
  } = useAccountSession();

  const isFa = langMode !== 'en';
  const locale = isFa ? 'fa-IR' : 'en-US';
  const fmtNum = (n: number) => n.toLocaleString(locale);
  const isSignedIn = status === 'signed_in';
  const isSepia = deskSurface === 'sepia';

  const [displayNameDraft, setDisplayNameDraft] = useState(profile?.displayName ?? '');
  const [localGuestAvatarUrl, setLocalGuestAvatarUrl] = useState<string | null>(() =>
    readGuestAvatarUrl()
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  const activeAvatarUrl = isSignedIn
    ? (profile?.avatarUrl ?? null)
    : (guestAvatarUrl !== undefined ? guestAvatarUrl : localGuestAvatarUrl);

  useEffect(() => {
    setDisplayNameDraft(profile?.displayName ?? '');
  }, [profile?.displayName]);

  useEffect(() => {
    if (isSignedIn) {
      void loadSessions();
    }
  }, [isSignedIn, loadSessions]);

  const surfaceClass = isSepia
    ? 'bg-[#FBF6EB] border-[#D8C9AE] text-[#2C2217]'
    : 'bg-white dark:bg-[#13293D] border-[#173B59]/12 dark:border-white/12 text-[#0F273B] dark:text-[#EDF4FA]';
  const mutedClass = isSepia ? 'text-[#66543E]' : 'text-[#4B6170] dark:text-[#9DB4C7]';
  const inputClass = isSepia
    ? 'border-[#CBB896] bg-[#FFFDF7] text-[#2C2217]'
    : 'border-[#173B59]/20 dark:border-white/20 bg-white dark:bg-[#0B1722] text-[#0F273B] dark:text-white';
  const subtleBtnClass = isSepia
    ? 'border-[#CBB896] hover:bg-[#EFE6D2] text-[#2C2217]'
    : 'border-[#173B59]/16 dark:border-white/16 hover:bg-current/5 text-current';

  const showNotice = (faText: string, enText: string) => {
    setSavedFeedback(isFa ? faText : enText);
  };

  const handleSaveDisplayName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) return;
    const trimmed = displayNameDraft.trim();
    if (!trimmed) return;
    setSavingProfile(true);
    setSavedFeedback(null);
    const res = await updateProfile({ displayName: trimmed });
    setSavingProfile(false);
    if (res.ok) {
      showNotice('نام نمایشی در حساب شما ذخیره شد.', 'Display name saved to your account.');
    }
  };

  const handleSelectAvatar = async (nextUrl: string | null): Promise<boolean> => {
    setSavedFeedback(null);
    if (isSignedIn) {
      setSavingProfile(true);
      const res = await updateProfile({ avatarUrl: nextUrl });
      setSavingProfile(false);
      if (res.ok) {
        if (nextUrl) {
          showNotice('تصویر پروفایل در حساب شما ذخیره شد.', 'Profile picture saved to your account.');
        } else {
          showNotice('تصویر پروفایل حذف شد و حروف نام نمایش داده می‌شود.', 'Profile picture cleared; showing initials.');
        }
      }
      return res.ok;
    }
    writeGuestAvatarUrl(nextUrl);
    setLocalGuestAvatarUrl(nextUrl);
    onGuestAvatarChange?.(nextUrl);
    if (nextUrl) {
      showNotice('تصویر پروفایل روی همین مرورگر ذخیره شد.', 'Profile picture saved on this browser.');
    } else {
      showNotice('تصویر پروفایل حذف شد.', 'Profile picture cleared.');
    }
    return true;
  };

  const handleChangeFaculty = async (nextFacultyId: string) => {
    if (!isSignedIn) return;
    setSavingProfile(true);
    setSavedFeedback(null);
    const res = await updateProfile({ activeFacultyId: nextFacultyId });
    setSavingProfile(false);
    if (res.ok) {
      showNotice('دانشکدهٔ فعال به‌روزرسانی شد.', 'Active faculty updated.');
    }
  };

  const handleSelectLang = async (nextLang: LangMode) => {
    onLangModeChange?.(nextLang);
    if (isSignedIn) {
      const res = await updateProfile({ preferredLang: nextLang });
      if (res.ok) {
        showNotice('زبان ترجیحی در حساب ذخیره شد.', 'Preferred language saved to account.');
      }
    }
  };

  const handleSelectSurfaceOption = async (target: 'light' | 'dark' | 'sepia') => {
    onSelectSurface(target);
    if (isSignedIn) {
      const res = await updateProfile({ preferredTheme: target });
      if (res.ok) {
        showNotice('پوستهٔ مطالعه در حساب ذخیره شد.', 'Reading surface saved to account.');
      }
    }
  };

  const handleChangeReviewTarget = (target: DailyReviewTarget) => {
    onUpdateStudyPrefs({ dailyReviewTarget: target });
    if (isSignedIn) {
      void refreshLearningDetails(target);
    }
    showNotice('سقف صف مرور امروز ذخیره شد.', 'Daily review queue cap updated.');
  };

  const handleRevokeSession = async (sessionId: string) => {
    setRevokingId(sessionId);
    await revokeSession(sessionId);
    setRevokingId(null);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);
    if (newPassword.length < 10) {
      setPasswordError(
        isFa
          ? 'رمز عبور جدید باید حداقل ۱۰ کاراکتر باشد.'
          : 'New password must be at least 10 characters.'
      );
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError(
        isFa
          ? 'تکرار رمز عبور جدید با رمز جدید مطابقت ندارد.'
          : 'New password confirmation does not match.'
      );
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError(
        isFa
          ? 'رمز عبور جدید باید با رمز فعلی متفاوت باشد.'
          : 'New password must differ from your current password.'
      );
      return;
    }
    setChangingPassword(true);
    const res = await apiChangePassword({ currentPassword, newPassword });
    setChangingPassword(false);
    if (res.ok) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordSuccess(
        isFa
          ? `رمز عبور با موفقیت تغییر کرد و ${fmtNum(res.data.revokedSessionsCount)} نشست قبلی قطع شد.`
          : `Password updated and ${fmtNum(res.data.revokedSessionsCount)} previous session(s) revoked.`
      );
      void loadSessions();
    } else {
      setPasswordError(localizeApiFailureMessage(res, isFa ? 'fa' : 'en'));
    }
  };

  const formatDateTime = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(locale, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const currentSurfaceValue: 'light' | 'dark' | 'sepia' = isSepia ? 'sepia' : theme;

  return (
    <div data-testid="study-desk-settings-panel" className="space-y-6">
      {savedFeedback && (
        <div
          role="status"
          data-testid="settings-saved-notice"
          className={`rounded-xl border px-4 py-2.5 text-xs font-semibold flex items-center gap-2 ${
            isSepia
              ? 'border-emerald-800/35 bg-emerald-900/10 text-emerald-950'
              : 'border-emerald-500/40 bg-emerald-50/80 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedFeedback}</span>
        </div>
      )}

      {/* 1. Profile & Focus Faculty */}
      <section
        aria-labelledby="settings-profile-heading"
        className={`rounded-2xl border p-5 sm:p-6 space-y-5 ${surfaceClass}`}
      >
        <div className="flex items-center gap-2 border-b border-current/10 pb-3">
          <User className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF]" />
          <h2 id="settings-profile-heading" className="text-base font-extrabold">
            {isFa ? 'پروفایل و تمرکز درسی' : 'Profile & Academic Focus'}
          </h2>
        </div>

        <ProfileAvatarPicker
          langMode={langMode}
          currentAvatarUrl={activeAvatarUrl}
          displayName={profile?.displayName}
          email={user?.email}
          isSepia={isSepia}
          disabled={savingProfile}
          onSelectAvatar={handleSelectAvatar}
        />

        <div className="border-t border-current/10 pt-5">
        {isSignedIn ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <form onSubmit={(e) => void handleSaveDisplayName(e)} className="space-y-2">
              <label htmlFor="settings-display-name" className={`block text-xs font-semibold ${mutedClass}`}>
                {isFa ? 'نام نمایشی در میز مطالعه' : 'Display name'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="settings-display-name"
                  data-testid="settings-display-name-input"
                  type="text"
                  maxLength={80}
                  value={displayNameDraft}
                  onChange={(e) => setDisplayNameDraft(e.target.value)}
                  className={`flex-1 min-w-0 min-h-[44px] rounded-xl border px-3.5 text-base focus-visible:outline-2 focus-visible:outline-[#0066D6] ${inputClass}`}
                />
                <button
                  type="submit"
                  data-testid="settings-save-name-btn"
                  disabled={savingProfile || !displayNameDraft.trim()}
                  className="min-h-[44px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-sm font-bold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  {isFa ? 'ذخیره' : 'Save'}
                </button>
              </div>
              <p className={`text-xs ${mutedClass}`}>
                {isFa ? 'نشانی حساب: ' : 'Account email: '}
                <bdi dir="ltr" className="font-mono">
                  {user?.email}
                </bdi>
                {user?.emailVerified
                  ? isFa
                    ? ' · تأییدشده'
                    : ' · Verified'
                  : ''}
              </p>
            </form>

            <div className="space-y-2">
              <label htmlFor="settings-active-faculty" className={`block text-xs font-semibold ${mutedClass}`}>
                {isFa ? 'دانشکدهٔ تمرکز فعلی' : 'Active focus faculty'}
              </label>
              <select
                id="settings-active-faculty"
                data-testid="settings-active-faculty-select"
                disabled={savingProfile}
                value={profile?.activeFacultyId ?? 'fac07'}
                onChange={(e) => void handleChangeFaculty(e.target.value)}
                className={`w-full min-h-[44px] rounded-xl border px-3.5 text-base focus-visible:outline-2 focus-visible:outline-[#0066D6] ${inputClass}`}
              >
                {HOME_FACULTIES_LITE.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.code} — {isFa ? f.titleFa : f.titleEn}
                  </option>
                ))}
              </select>
              <p className={`text-xs ${mutedClass}`}>
                {isFa
                  ? 'مبنای نوار پیشرفت اصلی در نمای کلی میز مطالعه خواهد بود.'
                  : 'Shown as your primary faculty denominator in the Overview tab.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className={`text-sm ${mutedClass}`}>
              {isFa
                ? 'در حالت مهمان هستید. تنظیمات زبان، پوسته و پادکست همین حالا روی مرورگر شما ذخیره می‌شوند؛ برای همگام‌سازی بین دستگاه‌ها وارد حساب شوید.'
                : 'You are in guest mode. Language, reading surface, and podcast settings save locally now; sign in to sync across devices.'}
            </p>
            {authEnabled && (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="min-h-[44px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-sm font-bold shrink-0 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isFa ? 'ورود / ساخت حساب' : 'Sign in / Sign up'}
              </button>
            )}
          </div>
        )}
        </div>
      </section>

      {/* 2. Language & Reading Surface */}
      <section
        aria-labelledby="settings-appearance-heading"
        className={`rounded-2xl border p-5 sm:p-6 space-y-5 ${surfaceClass}`}
      >
        <div className="flex items-center gap-2 border-b border-current/10 pb-3">
          <Palette className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF]" />
          <h2 id="settings-appearance-heading" className="text-base font-extrabold">
            {isFa ? 'ظاهر مطالعه و زبان رابط' : 'Reading Surface & Language'}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Reading Surface */}
          <div className="space-y-2">
            <div className={`text-xs font-semibold ${mutedClass}`}>
              {isFa ? 'پوستهٔ مطالعه (کنتراست استاندارد WCAG AA)' : 'Reading surface (WCAG AA)'}
            </div>
            <div
              role="group"
              aria-label={isFa ? 'انتخاب پوستهٔ مطالعه' : 'Choose reading surface'}
              className="grid grid-cols-3 gap-2"
            >
              {(
                [
                  ['light', isFa ? 'روشن' : 'Light'],
                  ['dark', isFa ? 'تاریک' : 'Dark'],
                  ['sepia', isFa ? 'سپیا' : 'Sepia'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  data-testid={`settings-surface-${key}`}
                  aria-pressed={currentSurfaceValue === key}
                  onClick={() => void handleSelectSurfaceOption(key)}
                  className={`min-h-[44px] px-3 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                    currentSurfaceValue === key
                      ? 'bg-[#0066D6] border-[#0066D6] text-white'
                      : subtleBtnClass
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Language Mode */}
          <div className="space-y-2">
            <div className={`text-xs font-semibold flex items-center gap-1.5 ${mutedClass}`}>
              <Globe className="w-3.5 h-3.5" />
              <span>{isFa ? 'زبان نمایش درس‌ها و میز مطالعه' : 'Interface & lesson language'}</span>
            </div>
            <div
              role="group"
              aria-label={isFa ? 'انتخاب زبان' : 'Choose language'}
              className="grid grid-cols-3 gap-2"
            >
              {(
                [
                  ['fa', 'فارسی'],
                  ['bi', isFa ? 'دوزبانه' : 'Bilingual'],
                  ['en', 'English'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  data-testid={`settings-lang-${key}`}
                  aria-pressed={langMode === key}
                  onClick={() => void handleSelectLang(key)}
                  className={`min-h-[44px] px-3 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                    langMode === key
                      ? 'bg-[#0066D6] border-[#0066D6] text-white'
                      : subtleBtnClass
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Site Typeface (Vazirmatn / IRANSansX) */}
        <div className="space-y-2 border-t border-current/10 pt-4">
          <div className={`text-xs font-semibold flex items-center gap-1.5 ${mutedClass}`}>
            <Type className="w-3.5 h-3.5" />
            <span>{isFa ? 'قلم نمایش سایت (فونت محلی)' : 'Site typeface (local WOFF2)'}</span>
          </div>
          <div
            role="group"
            aria-label={isFa ? 'انتخاب قلم نمایش سایت' : 'Choose site typeface'}
            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
          >
            {(
              [
                {
                  key: 'vazirmatn' as SiteFontPreference,
                  titleFa: 'وزیرمتن (پیش‌فرض)',
                  titleEn: 'Vazirmatn (Default)',
                  sampleFa: 'تحلیل سازه و مقاومت مصالح — ۱۴۰۵',
                  sampleEn: 'Structural Analysis & Mechanics — 2026',
                  previewClass: 'font-preview-vazirmatn',
                  noticeFa: 'قلم نمایش سایت به وزیرمتن تغییر یافت.',
                  noticeEn: 'Site typeface switched to Vazirmatn.',
                },
                {
                  key: 'mahin' as SiteFontPreference,
                  titleFa: 'مهین (وریبل دانشگاهی)',
                  titleEn: 'Mahin (Academic Variable)',
                  sampleFa: 'تحلیل سازه و مقاومت مصالح — ۱۴۰۵',
                  sampleEn: 'Structural Analysis & Mechanics — 2026',
                  previewClass: 'font-preview-mahin',
                  noticeFa: 'قلم نمایش سایت به مهین (نسخهٔ دانشگاهی) تغییر یافت.',
                  noticeEn: 'Site typeface switched to Mahin Academic Variable.',
                },
                {
                  key: 'iransansx' as SiteFontPreference,
                  titleFa: 'ایران‌سنس‌اکس (IRANSansX)',
                  titleEn: 'IRANSansX',
                  sampleFa: 'تحلیل سازه و مقاومت مصالح — ۱۴۰۵',
                  sampleEn: 'Structural Analysis & Mechanics — 2026',
                  previewClass: 'font-preview-iransansx',
                  noticeFa: 'قلم نمایش سایت به ایران‌سنس‌اکس تغییر یافت.',
                  noticeEn: 'Site typeface switched to IRANSansX.',
                },
              ] as const
            ).map((opt) => {
              const active = studyPrefs.siteFont === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  data-testid={`settings-font-${opt.key}`}
                  aria-pressed={active}
                  onClick={() => {
                    onUpdateStudyPrefs({ siteFont: opt.key });
                    showNotice(opt.noticeFa, opt.noticeEn);
                  }}
                  className={`min-h-[60px] px-3.5 py-2.5 rounded-xl border text-start transition-colors cursor-pointer flex flex-col justify-center gap-0.5 ${opt.previewClass} ${
                    active
                      ? 'bg-[#0066D6] border-[#0066D6] text-white'
                      : subtleBtnClass
                  }`}
                >
                  <span className="text-sm font-bold leading-snug">
                    {isFa ? opt.titleFa : opt.titleEn}
                  </span>
                  <span className={`text-xs leading-relaxed ${active ? 'text-white/85' : mutedClass}`}>
                    {isFa ? opt.sampleFa : opt.sampleEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Study, Review & Podcast Preferences */}
      <section
        aria-labelledby="settings-study-heading"
        className={`rounded-2xl border p-5 sm:p-6 space-y-5 ${surfaceClass}`}
      >
        <div className="flex items-center gap-2 border-b border-current/10 pb-3">
          <Sliders className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF]" />
          <h2 id="settings-study-heading" className="text-base font-extrabold">
            {isFa ? 'تنظیمات مطالعه، مرور و پادکست' : 'Study, Review & Podcast Preferences'}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Default Podcast Playback Speed */}
          <div className="space-y-2">
            <div className={`text-xs font-semibold flex items-center gap-1.5 ${mutedClass}`}>
              <Headphones className="w-3.5 h-3.5" />
              <span>{isFa ? 'سرعت پیش‌فرض پخش پادکست‌های درسی' : 'Default podcast playback speed'}</span>
            </div>
            <div className="grid grid-cols-4 gap-2 tabular-nums">
              {PLAYBACK_RATES.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  data-testid={`settings-speed-${rate}`}
                  aria-pressed={studyPrefs.defaultPlaybackRate === rate}
                  onClick={() => {
                    onUpdateStudyPrefs({ defaultPlaybackRate: rate });
                    showNotice('سرعت پیش‌فرض پادکست ذخیره شد.', 'Default podcast speed saved.');
                  }}
                  className={`min-h-[44px] px-2 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                    studyPrefs.defaultPlaybackRate === rate
                      ? 'bg-[#0066D6] border-[#0066D6] text-white'
                      : subtleBtnClass
                  }`}
                >
                  <bdi dir="ltr">{rate}×</bdi>
                </button>
              ))}
            </div>
          </div>

          {/* Daily Review Queue Cap */}
          <div className="space-y-2">
            <div className={`text-xs font-semibold ${mutedClass}`}>
              {isFa ? 'سقف روزانهٔ صف «مرور امروز»' : "Daily cap for Today's Review"}
            </div>
            <div className="grid grid-cols-4 gap-2 tabular-nums">
              {REVIEW_TARGETS.map((target) => (
                <button
                  key={target}
                  type="button"
                  data-testid={`settings-review-target-${target}`}
                  aria-pressed={studyPrefs.dailyReviewTarget === target}
                  onClick={() => handleChangeReviewTarget(target)}
                  className={`min-h-[44px] px-2 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                    studyPrefs.dailyReviewTarget === target
                      ? 'bg-[#0066D6] border-[#0066D6] text-white'
                      : subtleBtnClass
                  }`}
                >
                  {fmtNum(target)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Resume Behavior Toggles */}
        <div className="divide-y divide-current/10 border-t border-current/10 pt-2">
          <div className="py-3 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-bold">
                {isFa ? 'بازگشت مستقیم به آخرین بخش خوانده‌شده' : 'Jump directly to saved reading part'}
              </p>
              <p className={`text-xs text-start ${mutedClass}`}>
                {isFa ? (
                  <>
                    هنگام زدن «ادامهٔ درس» از میز مطالعه، فصل مستقیماً روی همان بخش (مثلاً{' '}
                    <bdi dir="ltr" className="font-mono">§8.4</bdi>) باز می‌شود.
                  </>
                ) : (
                  'Resuming a chapter opens directly on your last saved reading part (e.g. §8.4).'
                )}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={studyPrefs.autoJumpReadingPart}
              data-testid="settings-toggle-auto-jump"
              onClick={() => {
                onUpdateStudyPrefs({ autoJumpReadingPart: !studyPrefs.autoJumpReadingPart });
                showNotice('تنظیم بازگشت به بخش متن ذخیره شد.', 'Reading resume preference saved.');
              }}
              className={`min-h-[40px] min-w-[68px] px-3 rounded-xl border text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                studyPrefs.autoJumpReadingPart
                  ? 'bg-[#0066D6] border-[#0066D6] text-white'
                  : subtleBtnClass
              }`}
            >
              {studyPrefs.autoJumpReadingPart ? (isFa ? 'فعال' : 'On') : isFa ? 'خاموش' : 'Off'}
            </button>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-bold">
                {isFa ? 'تنظیم خودکار زمان پادکست (بدون پخش خودکار)' : 'Cue saved podcast timestamp (no autoplay)'}
              </p>
              <p className={`text-xs text-start ${mutedClass}`}>
                {isFa
                  ? 'پخش‌کننده روی آخرین دقیقهٔ شنیده‌شده آماده می‌ماند و تنها با کلیک خود شما پخش می‌شود.'
                  : 'Player cues your saved timestamp and waits strictly for your explicit click to play.'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={studyPrefs.autoCuePodcast}
              data-testid="settings-toggle-auto-cue"
              onClick={() => {
                onUpdateStudyPrefs({ autoCuePodcast: !studyPrefs.autoCuePodcast });
                showNotice('تنظیم همگام‌سازی زمان پادکست ذخیره شد.', 'Podcast cue preference saved.');
              }}
              className={`min-h-[40px] min-w-[68px] px-3 rounded-xl border text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                studyPrefs.autoCuePodcast
                  ? 'bg-[#0066D6] border-[#0066D6] text-white'
                  : subtleBtnClass
              }`}
            >
              {studyPrefs.autoCuePodcast ? (isFa ? 'فعال' : 'On') : isFa ? 'خاموش' : 'Off'}
            </button>
          </div>
        </div>
      </section>

      {/* 3B. Study Goals, Pomodoro & Reading Comfort */}
      <section
        aria-labelledby="settings-focus-heading"
        className={`rounded-2xl border p-5 sm:p-6 space-y-5 ${surfaceClass}`}
      >
        <div className="flex items-center gap-2 border-b border-current/10 pb-3">
          <Clock className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF]" />
          <h2 id="settings-focus-heading" className="text-base font-extrabold">
            {isFa ? 'برنامه‌ریزی تمرکز، پومودورو و راحتی مطالعه' : 'Study Goals, Focus & Reading Comfort'}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Daily Study Minutes Goal */}
          <div className="space-y-2">
            <div className={`text-xs font-semibold ${mutedClass}`}>
              {isFa ? 'هدف مطالعهٔ روزانه (دقیقه)' : 'Daily study time goal (minutes)'}
            </div>
            <div className="grid grid-cols-5 gap-2 tabular-nums">
              {DAILY_STUDY_GOALS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  data-testid={`settings-goal-mins-${mins}`}
                  aria-pressed={studyPrefs.dailyStudyMinutesGoal === mins}
                  onClick={() => {
                    onUpdateStudyPrefs({ dailyStudyMinutesGoal: mins });
                    showNotice('هدف مطالعهٔ روزانه ذخیره شد.', 'Daily study goal updated.');
                  }}
                  className={`min-h-[42px] px-2 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    studyPrefs.dailyStudyMinutesGoal === mins
                      ? 'bg-[#0066D6] border-[#0066D6] text-white'
                      : subtleBtnClass
                  }`}
                >
                  {fmtNum(mins)}
                </button>
              ))}
            </div>
          </div>

          {/* Weekly Rest Day */}
          <div className="space-y-2">
            <div className={`text-xs font-semibold ${mutedClass}`}>
              {isFa ? 'روز استراحت هفتگی (حفظ زنجیره)' : 'Weekly rest day'}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['fri', isFa ? 'جمعه' : 'Friday'],
                  ['thu', isFa ? 'پنج‌شنبه' : 'Thursday'],
                  ['none', isFa ? 'بدون تعطیلی' : 'None'],
                ] as readonly [WeeklyRestDayPreference, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  data-testid={`settings-rest-day-${key}`}
                  aria-pressed={studyPrefs.weeklyRestDay === key}
                  onClick={() => {
                    onUpdateStudyPrefs({ weeklyRestDay: key });
                    showNotice('روز استراحت هفتگی ذخیره شد.', 'Weekly rest day updated.');
                  }}
                  className={`min-h-[42px] px-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    studyPrefs.weeklyRestDay === key
                      ? 'bg-[#0066D6] border-[#0066D6] text-white'
                      : subtleBtnClass
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Focus / Break Pomodoro */}
          <div className="space-y-2">
            <div className={`text-xs font-semibold ${mutedClass}`}>
              {isFa ? 'مدت هر بازهٔ تمرکز عمیق (دقیقه)' : 'Deep focus session (minutes)'}
            </div>
            <div className="grid grid-cols-3 gap-2 tabular-nums">
              {FOCUS_MINUTES.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  aria-pressed={studyPrefs.focusSessionMinutes === mins}
                  onClick={() => {
                    onUpdateStudyPrefs({ focusSessionMinutes: mins });
                    showNotice('مدت بازهٔ تمرکز ذخیره شد.', 'Focus session duration saved.');
                  }}
                  className={`min-h-[42px] px-2.5 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                    studyPrefs.focusSessionMinutes === mins
                      ? 'bg-[#0066D6] border-[#0066D6] text-white'
                      : subtleBtnClass
                  }`}
                >
                  {fmtNum(mins)} {isFa ? 'دقیقه' : 'min'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className={`text-xs font-semibold ${mutedClass}`}>
              {isFa ? 'مدت استراحت بین بازه‌ها (دقیقه)' : 'Break duration (minutes)'}
            </div>
            <div className="grid grid-cols-3 gap-2 tabular-nums">
              {BREAK_MINUTES.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  aria-pressed={studyPrefs.breakSessionMinutes === mins}
                  onClick={() => {
                    onUpdateStudyPrefs({ breakSessionMinutes: mins });
                    showNotice('مدت استراحت ذخیره شد.', 'Break duration saved.');
                  }}
                  className={`min-h-[42px] px-2.5 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                    studyPrefs.breakSessionMinutes === mins
                      ? 'bg-[#0066D6] border-[#0066D6] text-white'
                      : subtleBtnClass
                  }`}
                >
                  {fmtNum(mins)} {isFa ? 'دقیقه' : 'min'}
                </button>
              ))}
            </div>
          </div>

          {/* Reading Density & Formula Scale */}
          <div className="space-y-2">
            <div className={`text-xs font-semibold flex items-center gap-1.5 ${mutedClass}`}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isFa ? 'تراکم چیدمان مطالعه' : 'Reading layout density'}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['compact', isFa ? 'فشرده' : 'Compact'],
                  ['comfortable', isFa ? 'متعادل' : 'Balanced'],
                  ['spacious', isFa ? 'باز و آرام' : 'Spacious'],
                ] as readonly [ReadingDensityPreference, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  data-testid={`settings-density-${key}`}
                  aria-pressed={studyPrefs.readingDensity === key}
                  onClick={() => {
                    onUpdateStudyPrefs({ readingDensity: key });
                    showNotice('تراکم چیدمان مطالعه ذخیره شد.', 'Reading density saved.');
                  }}
                  className={`min-h-[42px] px-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    studyPrefs.readingDensity === key
                      ? 'bg-[#0066D6] border-[#0066D6] text-white'
                      : subtleBtnClass
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className={`text-xs font-semibold ${mutedClass}`}>
              {isFa ? 'اندازهٔ نمایش فرمول‌های ریاضی و مهندسی (KaTeX)' : 'Formula scale (KaTeX)'}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['normal', isFa ? 'استاندارد' : 'Standard'],
                  ['large', isFa ? 'درشت و خواناتر' : 'Large'],
                ] as readonly [FormulaScalePreference, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  data-testid={`settings-formula-${key}`}
                  aria-pressed={studyPrefs.formulaScale === key}
                  onClick={() => {
                    onUpdateStudyPrefs({ formulaScale: key });
                    showNotice('اندازهٔ نمایش فرمول‌ها ذخیره شد.', 'Formula scale updated.');
                  }}
                  className={`min-h-[42px] px-3 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    studyPrefs.formulaScale === key
                      ? 'bg-[#0066D6] border-[#0066D6] text-white'
                      : subtleBtnClass
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Accessibility & Interaction Toggles */}
        <div className="divide-y divide-current/10 border-t border-current/10 pt-2">
          <div className="py-3 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-bold">
                {isFa ? 'جلوه‌های صوتی بازخورد تمرین و آزمون' : 'Practice & quiz sound effects'}
              </p>
              <p className={`text-xs text-start ${mutedClass}`}>
                {isFa
                  ? 'پخش صدای کوتاه هنگام پاسخ درست یا پایان مرحله در تمرین‌های تعاملی.'
                  : 'Play subtle audio cues on correct answers and completed stages.'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={studyPrefs.soundEffectsEnabled}
              data-testid="settings-toggle-sound"
              onClick={() => {
                onUpdateStudyPrefs({ soundEffectsEnabled: !studyPrefs.soundEffectsEnabled });
                showNotice('تنظیم صدا ذخیره شد.', 'Sound preference updated.');
              }}
              className={`min-h-[40px] min-w-[68px] px-3 rounded-xl border text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                studyPrefs.soundEffectsEnabled
                  ? 'bg-[#0066D6] border-[#0066D6] text-white'
                  : subtleBtnClass
              }`}
            >
              {studyPrefs.soundEffectsEnabled ? (isFa ? 'فعال' : 'On') : isFa ? 'خاموش' : 'Off'}
            </button>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-bold">
                {isFa ? 'میانبرهای صفحه‌کلید در آزمون و مرور' : 'Keyboard shortcuts in quizzes & review'}
              </p>
              <p className={`text-xs text-start ${mutedClass}`}>
                {isFa
                  ? 'انتخاب سریع گزینه‌ها و ورق‌زدن فلش‌کارت‌ها با کیبورد در دسکتاپ.'
                  : 'Use keyboard keys to rate flashcards and navigate questions faster.'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={studyPrefs.keyboardShortcutsEnabled}
              data-testid="settings-toggle-shortcuts"
              onClick={() => {
                onUpdateStudyPrefs({
                  keyboardShortcutsEnabled: !studyPrefs.keyboardShortcutsEnabled,
                });
                showNotice('تنظیم میانبرهای کیبورد ذخیره شد.', 'Keyboard shortcut preference saved.');
              }}
              className={`min-h-[40px] min-w-[68px] px-3 rounded-xl border text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                studyPrefs.keyboardShortcutsEnabled
                  ? 'bg-[#0066D6] border-[#0066D6] text-white'
                  : subtleBtnClass
              }`}
            >
              {studyPrefs.keyboardShortcutsEnabled ? (isFa ? 'فعال' : 'On') : isFa ? 'خاموش' : 'Off'}
            </button>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-bold">
                {isFa ? 'کاهش انیمیشن و حرکت‌ها (دسترسی‌پذیری)' : 'Reduce motion & animations'}
              </p>
              <p className={`text-xs text-start ${mutedClass}`}>
                {isFa
                  ? 'غیرفعال‌سازی انیمیشن‌های رابط برای تمرکز بیشتر و کاهش خستگی چشم.'
                  : 'Disable UI transitions and animations for calmer reading.'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={studyPrefs.reducedMotionOverride}
              data-testid="settings-toggle-reduced-motion"
              onClick={() => {
                onUpdateStudyPrefs({ reducedMotionOverride: !studyPrefs.reducedMotionOverride });
                showNotice('تنظیم کاهش حرکت ذخیره شد.', 'Reduced motion preference saved.');
              }}
              className={`min-h-[40px] min-w-[68px] px-3 rounded-xl border text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                studyPrefs.reducedMotionOverride
                  ? 'bg-[#0066D6] border-[#0066D6] text-white'
                  : subtleBtnClass
              }`}
            >
              {studyPrefs.reducedMotionOverride ? (isFa ? 'فعال' : 'On') : isFa ? 'خاموش' : 'Off'}
            </button>
          </div>
        </div>
      </section>

      {/* 3C. Notifications, Quiet Hours & Category Preferences */}
      <section
        data-testid="settings-notifications-section"
        aria-labelledby="settings-notifications-heading"
        className={`rounded-2xl border p-5 sm:p-6 space-y-5 ${surfaceClass}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-current/10 pb-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF]" />
            <h2 id="settings-notifications-heading" className="text-base font-extrabold">
              {isFa ? 'تنظیمات اعلان‌ها و ساعات سکوت' : 'Notifications & Quiet Hours'}
            </h2>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={studyPrefs.notificationsEnabled}
            data-testid="settings-toggle-notif-master"
            onClick={() => {
              onUpdateStudyPrefs({ notificationsEnabled: !studyPrefs.notificationsEnabled });
              showNotice('وضعیت کلی اعلان‌ها ذخیره شد.', 'Master notification setting updated.');
            }}
            className={`min-h-[38px] min-w-[82px] px-3.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
              studyPrefs.notificationsEnabled
                ? 'bg-[#0066D6] border-[#0066D6] text-white'
                : subtleBtnClass
            }`}
          >
            {studyPrefs.notificationsEnabled
              ? isFa
                ? 'همه فعال'
                : 'Enabled'
              : isFa
                ? 'متوقف'
                : 'Paused'}
          </button>
        </div>

        <div
          className={`divide-y divide-current/10 ${
            studyPrefs.notificationsEnabled ? '' : 'opacity-55'
          }`}
        >
          {/* Live Toast Notifications */}
          <div className="py-3 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-start">
                {isFa ? 'نمایش اعلان زنده (توست) داخل صفحه' : 'In-app live toast banners'}
              </p>
              <p className={`text-xs text-start ${mutedClass}`}>
                {isFa
                  ? 'نمایش پیام‌های تازه از مدیریت دانشگاه، تکمیل درس و نتایج آزمون بدون قطع مطالعه.'
                  : 'Show subtle corner alerts when new announcements or milestones arrive.'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={studyPrefs.notificationsToastEnabled}
              data-testid="settings-toggle-notif-toast"
              onClick={() => {
                onUpdateStudyPrefs({
                  notificationsToastEnabled: !studyPrefs.notificationsToastEnabled,
                });
                showNotice('تنظیم اعلان زنده ذخیره شد.', 'Live toast preference saved.');
              }}
              className={`min-h-[40px] min-w-[68px] px-3 rounded-xl border text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                studyPrefs.notificationsToastEnabled
                  ? 'bg-[#0066D6] border-[#0066D6] text-white'
                  : subtleBtnClass
              }`}
            >
              {studyPrefs.notificationsToastEnabled ? (isFa ? 'فعال' : 'On') : isFa ? 'خاموش' : 'Off'}
            </button>
          </div>

          {/* Notification Chime */}
          <div className="py-3 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-start">
                {isFa ? 'زنگ کوتاه هنگام دریافت اعلان جدید' : 'Subtle chime for new notifications'}
              </p>
              <p className={`text-xs text-start ${mutedClass}`}>
                {isFa
                  ? 'پخش یک زنگ ملایم هنگام دریافت اعلان‌های زنده (در ساعات سکوت پخش نمی‌شود).'
                  : 'Play a gentle bell sound for live notifications (muted during quiet hours).'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={studyPrefs.notificationsSoundEnabled}
              data-testid="settings-toggle-notif-sound"
              onClick={() => {
                onUpdateStudyPrefs({
                  notificationsSoundEnabled: !studyPrefs.notificationsSoundEnabled,
                });
                showNotice('تنظیم صدای اعلان ذخیره شد.', 'Notification chime preference saved.');
              }}
              className={`min-h-[40px] min-w-[68px] px-3 rounded-xl border text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                studyPrefs.notificationsSoundEnabled
                  ? 'bg-[#0066D6] border-[#0066D6] text-white'
                  : subtleBtnClass
              }`}
            >
              {studyPrefs.notificationsSoundEnabled ? (isFa ? 'فعال' : 'On') : isFa ? 'خاموش' : 'Off'}
            </button>
          </div>

          {/* Browser Desktop Notifications */}
          {(() => {
            const browserNotifSupported =
              typeof window !== 'undefined' && typeof window.Notification !== 'undefined';
            const permission = browserNotifSupported ? window.Notification.permission : 'unsupported';
            return (
              <div className="py-3 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-start">
                    {isFa ? 'اعلان دسکتاپ مرورگر (در پس‌زمینه)' : 'Browser desktop notifications'}
                  </p>
                  <p className={`text-xs text-start ${mutedClass}`}>
                    {permission === 'denied'
                      ? isFa
                        ? 'مجوز اعلان در تنظیمات مرورگر مسدود شده است؛ برای فعال‌سازی از قفل نوار آدرس اجازه دهید.'
                        : 'Blocked in browser site settings; enable notifications from the address bar.'
                      : !browserNotifSupported
                        ? isFa
                          ? 'مرورگر فعلی از اعلان‌های دسکتاپ پشتیبانی نمی‌کند.'
                          : 'This browser does not support desktop notifications.'
                        : isFa
                          ? 'نمایش اعلان‌های فوری دانشگاه حتی وقتی زبانهٔ دیگری باز است.'
                          : 'Receive urgent university notices even while viewing another tab.'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  disabled={!browserNotifSupported || permission === 'denied'}
                  aria-checked={
                    studyPrefs.notificationsBrowserPushEnabled && permission === 'granted'
                  }
                  data-testid="settings-toggle-notif-browser"
                  onClick={async () => {
                    if (!browserNotifSupported) return;
                    if (studyPrefs.notificationsBrowserPushEnabled) {
                      onUpdateStudyPrefs({ notificationsBrowserPushEnabled: false });
                      showNotice('اعلان دسکتاپ خاموش شد.', 'Browser notifications disabled.');
                      return;
                    }
                    const nextPerm =
                      window.Notification.permission === 'granted'
                        ? 'granted'
                        : await window.Notification.requestPermission();
                    if (nextPerm === 'granted') {
                      onUpdateStudyPrefs({ notificationsBrowserPushEnabled: true });
                      showNotice(
                        'اعلان دسکتاپ مرورگر فعال شد.',
                        'Browser notifications enabled.'
                      );
                    } else {
                      onUpdateStudyPrefs({ notificationsBrowserPushEnabled: false });
                      showNotice(
                        'اجازهٔ اعلان مرورگر صادر نشد.',
                        'Browser notification permission was not granted.'
                      );
                    }
                  }}
                  className={`min-h-[40px] min-w-[68px] px-3 rounded-xl border text-xs font-bold shrink-0 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    studyPrefs.notificationsBrowserPushEnabled && permission === 'granted'
                      ? 'bg-[#0066D6] border-[#0066D6] text-white'
                      : subtleBtnClass
                  }`}
                >
                  {studyPrefs.notificationsBrowserPushEnabled && permission === 'granted'
                    ? isFa
                      ? 'فعال'
                      : 'On'
                    : isFa
                      ? 'خاموش'
                      : 'Off'}
                </button>
              </div>
            );
          })()}

          {/* Quiet Hours */}
          <div className="py-3 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-sm font-bold text-start">
                  {isFa ? 'ساعات سکوت (مزاحم نشوید)' : 'Quiet hours (Do Not Disturb)'}
                </p>
                <p className={`text-xs text-start ${mutedClass}`}>
                  {isFa
                    ? 'در بازهٔ انتخابی هیچ توست یا زنگی پخش نمی‌شود، اما اعلان‌ها در صندوق ذخیره می‌شوند.'
                    : 'Silence live toasts and chimes during your selected rest hours; notifications stay in your inbox.'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={studyPrefs.notificationsQuietHoursEnabled}
                data-testid="settings-toggle-notif-quiet"
                onClick={() => {
                  onUpdateStudyPrefs({
                    notificationsQuietHoursEnabled: !studyPrefs.notificationsQuietHoursEnabled,
                  });
                  showNotice('تنظیم ساعات سکوت ذخیره شد.', 'Quiet hours setting updated.');
                }}
                className={`min-h-[40px] min-w-[68px] px-3 rounded-xl border text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                  studyPrefs.notificationsQuietHoursEnabled
                    ? 'bg-[#0066D6] border-[#0066D6] text-white'
                    : subtleBtnClass
                }`}
              >
                {studyPrefs.notificationsQuietHoursEnabled
                  ? isFa
                    ? 'فعال'
                    : 'On'
                  : isFa
                    ? 'خاموش'
                    : 'Off'}
              </button>
            </div>

            {studyPrefs.notificationsQuietHoursEnabled && (
              <div className="grid grid-cols-2 gap-3 max-w-md pt-1">
                <label className="space-y-1">
                  <span className={`block text-xs font-semibold ${mutedClass}`}>
                    {isFa ? 'شروع سکوت' : 'Start hour'}
                  </span>
                  <select
                    data-testid="settings-quiet-start"
                    value={studyPrefs.notificationsQuietStartHour}
                    onChange={(e) => {
                      onUpdateStudyPrefs({
                        notificationsQuietStartHour: Number.parseInt(e.target.value, 10),
                      });
                      showNotice('ساعت شروع سکوت ذخیره شد.', 'Quiet start hour saved.');
                    }}
                    className={`w-full min-h-[40px] rounded-xl border px-3 text-xs sm:text-sm tabular-nums ${inputClass}`}
                  >
                    {Array.from({ length: 24 }, (_, hour) => (
                      <option key={hour} value={hour}>
                        {String(hour).padStart(2, '0')}:00
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className={`block text-xs font-semibold ${mutedClass}`}>
                    {isFa ? 'پایان سکوت' : 'End hour'}
                  </span>
                  <select
                    data-testid="settings-quiet-end"
                    value={studyPrefs.notificationsQuietEndHour}
                    onChange={(e) => {
                      onUpdateStudyPrefs({
                        notificationsQuietEndHour: Number.parseInt(e.target.value, 10),
                      });
                      showNotice('ساعت پایان سکوت ذخیره شد.', 'Quiet end hour saved.');
                    }}
                    className={`w-full min-h-[40px] rounded-xl border px-3 text-xs sm:text-sm tabular-nums ${inputClass}`}
                  >
                    {Array.from({ length: 24 }, (_, hour) => (
                      <option key={hour} value={hour}>
                        {String(hour).padStart(2, '0')}:00
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>

          {/* Per-Category Toggles */}
          <div className="pt-4 space-y-2.5">
            <div className={`text-xs font-semibold ${mutedClass}`}>
              {isFa
                ? 'دسته‌بندی اعلان‌های دریافتی (پوشش کل بخش‌های دانشگاه)'
                : 'Notification categories across the university'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {(
                [
                  [
                    'announcement',
                    isFa ? 'اطلاعیه‌های دانشگاه و مدیریت' : 'University Announcements',
                    isFa ? 'اطلاعیه‌های رسمی و اخبار فوری' : 'Official notices & broadcasts',
                  ],
                  [
                    'academic',
                    isFa ? 'درس‌ها، مسیر یادگیری و پادکست' : 'Courses, Journey & Podcasts',
                    isFa ? 'تکمیل درس، زنجیره، XP و آزمایشگاه‌ها' : 'Lessons, streaks, XP & labs',
                  ],
                  [
                    'exam',
                    isFa ? 'آزمون‌ها، کنکور و مرور هوشمند' : 'Exams, Arshad & Reviews',
                    isFa ? 'نتایج آزمون و کارت‌های مرور سررسید' : 'Exam scores & SM-2 reviews',
                  ],
                  [
                    'security',
                    isFa ? 'امنیت حساب و نشست‌ها' : 'Account & Security',
                    isFa ? 'تغییر رمز عبور، نقش و ورودها' : 'Password, role & session alerts',
                  ],
                  [
                    'system',
                    isFa ? 'همگام‌سازی و پشتیبان‌گیری' : 'Sync & Backups',
                    isFa ? 'وضعیت ابر و یادآور بکاپ ماهانه' : 'Cloud sync & backup reminders',
                  ],
                ] as readonly [keyof NotificationCategoryPreferences, string, string][]
              ).map(([key, title, desc]) => {
                const enabled = studyPrefs.notificationsCategories[key];
                return (
                  <button
                    key={key}
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    data-testid={`settings-notif-cat-${key}`}
                    onClick={() => {
                      onUpdateStudyPrefs({
                        notificationsCategories: {
                          ...studyPrefs.notificationsCategories,
                          [key]: !enabled,
                        },
                      });
                      showNotice('تنظیم دسته‌بندی اعلان ذخیره شد.', 'Category preference saved.');
                    }}
                    className={`p-3 rounded-xl border text-start flex items-start justify-between gap-2.5 transition-colors cursor-pointer ${
                      enabled
                        ? 'border-[#0066D6]/50 bg-[#0066D6]/[0.06] dark:bg-[#0066D6]/15'
                        : `${subtleBtnClass} opacity-70`
                    }`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-xs font-bold leading-snug">{title}</div>
                      <div className={`text-[11px] leading-relaxed ${mutedClass}`}>{desc}</div>
                    </div>
                    <span
                      className={`text-[11px] font-bold shrink-0 px-2 py-0.5 rounded-lg ${
                        enabled
                          ? 'bg-[#0066D6] text-white'
                          : 'bg-current/10 text-current'
                      }`}
                    >
                      {enabled ? (isFa ? 'فعال' : 'On') : isFa ? 'خاموش' : 'Off'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Active Sessions, Security, Password Rotation & Data Management */}
      <section
        aria-labelledby="settings-security-heading"
        className={`rounded-2xl border p-5 sm:p-6 space-y-5 ${surfaceClass}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-current/10 pb-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF]" />
            <h2 id="settings-security-heading" className="text-base font-extrabold">
              {isFa ? 'دستگاه‌ها، نشست‌های فعال و مدیریت داده‌ها' : 'Active Sessions, Sync & Data'}
            </h2>
          </div>
          {isSignedIn && (
            <button
              type="button"
              onClick={() => void loadSessions()}
              disabled={sessionsLoading}
              className={`min-h-[36px] px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${subtleBtnClass}`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${sessionsLoading ? 'animate-spin' : ''}`} />
              <span>{isFa ? 'به‌روزرسانی نشست‌ها' : 'Refresh sessions'}</span>
            </button>
          )}
        </div>

        {/* Change Password & Admin Role Quick Access (Signed-in only) */}
        {isSignedIn && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 border-b border-current/10 pb-5">
            <form
              data-testid="settings-change-password-form"
              onSubmit={(e) => void handleChangePassword(e)}
              className="lg:col-span-8 space-y-3"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <KeyRound className="w-3.5 h-3.5 text-[#0066D6] dark:text-[#7CC4FF]" />
                <span>{isFa ? 'تغییر رمز عبور حساب (قطع خودکار نشست‌های دیگر)' : 'Change account password'}</span>
              </div>

              {passwordError && (
                <div
                  role="alert"
                  data-testid="settings-password-error"
                  className="rounded-xl border border-red-400/50 bg-red-50/80 dark:bg-red-950/35 px-3.5 py-2 text-xs font-semibold text-red-800 dark:text-red-200"
                >
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div
                  role="status"
                  data-testid="settings-password-success"
                  className="rounded-xl border border-emerald-500/40 bg-emerald-50/80 dark:bg-emerald-950/35 px-3.5 py-2 text-xs font-semibold text-emerald-900 dark:text-emerald-200"
                >
                  {passwordSuccess}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="password"
                  data-testid="settings-current-password"
                  autoComplete="current-password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder={isFa ? 'رمز عبور فعلی' : 'Current password'}
                  className={`min-h-[42px] rounded-xl border px-3 text-sm ${inputClass}`}
                />
                <input
                  type="password"
                  data-testid="settings-new-password"
                  autoComplete="new-password"
                  required
                  minLength={10}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={isFa ? 'رمز جدید (حداقل ۱۰ کاراکتر)' : 'New password (10+ chars)'}
                  className={`min-h-[42px] rounded-xl border px-3 text-sm ${inputClass}`}
                />
                <input
                  type="password"
                  data-testid="settings-confirm-password"
                  autoComplete="new-password"
                  required
                  minLength={10}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder={isFa ? 'تکرار رمز جدید' : 'Confirm new password'}
                  className={`min-h-[42px] rounded-xl border px-3 text-sm ${inputClass}`}
                />
              </div>

              <button
                type="submit"
                data-testid="settings-change-password-submit"
                disabled={changingPassword || !currentPassword || !newPassword || !confirmNewPassword}
                className="min-h-[40px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                {changingPassword
                  ? isFa
                    ? 'در حال به‌روزرسانی رمز...'
                    : 'Updating password...'
                  : isFa
                    ? 'ثبت رمز عبور جدید'
                    : 'Update password'}
              </button>
            </form>

            <div className="lg:col-span-4 space-y-2.5 lg:border-s lg:border-current/10 lg:ps-5">
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0066D6] dark:text-[#7CC4FF]" />
                <span>{isFa ? 'سطح دسترسی و مدیریت' : 'Account role & administration'}</span>
              </div>
              <p className={`text-xs leading-relaxed ${mutedClass}`}>
                {adminStatus?.isAdmin
                  ? isFa
                    ? 'نقش حساب شما «مدیر کل دانشگاه» است و می‌توانید کاربران، آمار کل سامانه و گزارش‌های امنیتی را مدیریت کنید.'
                    : 'Your account has University Admin privileges to manage users, platform analytics, and security logs.'
                  : adminStatus?.bootstrapAvailable
                    ? isFa
                      ? 'راه‌اندازی اولیهٔ مدیر کل دانشگاه آماده است. از بخش پنل مدیریت می‌توانید نقش مدیر کل را یک‌بار فعال کنید.'
                      : 'Initial University Admin setup is available. Open the Admin Console to claim administrator access.'
                    : isFa
                      ? 'نقش حساب فعلی: دانشجو. برای ارتقای نقش با مدیر سامانه هماهنگ کنید.'
                      : 'Current account role: Student.'}
              </p>
              {(adminStatus?.isAdmin || adminStatus?.bootstrapAvailable) && onOpenAdminTab && (
                <button
                  type="button"
                  onClick={onOpenAdminTab}
                  className={`min-h-[38px] px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${subtleBtnClass}`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>
                    {adminStatus?.isAdmin
                      ? isFa
                        ? 'باز کردن پنل مدیریت'
                        : 'Open Admin Console'
                      : isFa
                        ? 'راه‌اندازی مدیر کل'
                        : 'Set up Admin Console'}
                  </span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Active Sessions List (Signed-in only) */}
        {isSignedIn && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={`text-xs font-semibold ${mutedClass}`}>
                {isFa
                  ? `دستگاه‌های متصل به این حساب (${fmtNum(sessions.length)})`
                  : `Active sessions on this account (${fmtNum(sessions.length)})`}
              </p>
              {lastSyncedAt && (
                <span className={`text-xs tabular-nums ${mutedClass}`}>
                  {isFa ? 'آخرین همگام‌سازی: ' : 'Last synced: '}
                  {formatDateTime(lastSyncedAt)}
                </span>
              )}
            </div>

            <div
              data-testid="settings-sessions-list"
              className="divide-y divide-current/10 border-t border-b border-current/10"
            >
              {sessions.length === 0 ? (
                <p className={`py-3 text-xs ${mutedClass}`}>
                  {sessionsLoading
                    ? isFa
                      ? 'در حال بارگذاری نشست‌های فعال...'
                      : 'Loading active sessions...'
                    : isFa
                      ? 'نشست فعالی گزارش نشد.'
                      : 'No active sessions found.'}
                </p>
              ) : (
                sessions.map((s) => (
                  <div
                    key={s.id}
                    data-testid="settings-session-row"
                    data-current={s.isCurrent ? 'true' : 'false'}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <Laptop className={`w-4 h-4 mt-0.5 shrink-0 ${mutedClass}`} />
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate">
                          {s.deviceLabel || (isFa ? 'مرورگر وب' : 'Web browser')}
                          {s.isCurrent && (
                            <span
                              className={`ms-2 text-xs font-semibold ${
                                isSepia
                                  ? 'text-emerald-900'
                                  : 'text-emerald-700 dark:text-emerald-300'
                              }`}
                            >
                              {isFa ? '· این دستگاه' : '· This device'}
                            </span>
                          )}
                        </p>
                        <p className={`text-xs ${mutedClass}`}>
                          {s.ipPrefix && (
                            <>
                              <bdi dir="ltr" className="font-mono">
                                {s.ipPrefix}
                              </bdi>
                              <span aria-hidden="true"> · </span>
                            </>
                          )}
                          <span>
                            {isFa ? 'آخرین فعالیت: ' : 'Last active: '}
                            {formatDateTime(s.lastSeenAt)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={revokingId === s.id}
                      data-testid={`revoke-session-${s.isCurrent ? 'current' : s.id}`}
                      onClick={() => void handleRevokeSession(s.id)}
                      className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold shrink-0 transition-colors cursor-pointer disabled:opacity-50 ${subtleBtnClass}`}
                    >
                      {s.isCurrent
                        ? isFa
                          ? 'خروج از این دستگاه'
                          : 'Sign out here'
                        : isFa
                          ? 'قطع نشست'
                          : 'Revoke'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Data, Sync & Migration Controls */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          {isSignedIn && (
            <>
              <button
                type="button"
                data-testid="settings-open-migration-btn"
                onClick={() => onOpenMigrationWizard('local')}
                className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${subtleBtnClass}`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isFa ? 'انتقال داده‌های مهمان / JSON' : 'Import guest / JSON'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenMigrationWizard('history')}
                className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${subtleBtnClass}`}
              >
                <History className="w-3.5 h-3.5" />
                <span>{isFa ? 'تاریخچهٔ انتقال و بازگردانی' : 'Import history & rollback'}</span>
              </button>
              {syncState === 'pending_sync' && pendingCount > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => void flushPendingSync()}
                    className="min-h-[42px] px-3.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{isFa ? 'ارسال تغییرات معلق' : 'Sync pending now'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void exportPendingSyncBackup()}
                    className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${subtleBtnClass}`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isFa ? 'پشتیبان صف ارسال‌نشده' : 'Export pending queue'}</span>
                  </button>
                </>
              )}
              <button
                type="button"
                data-testid="desk-signout-all-btn"
                onClick={() => onRequestSignOut('all')}
                className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isSepia
                    ? 'border-red-800/40 text-red-900 hover:bg-red-800/10'
                    : 'border-red-400/50 dark:border-red-500/40 text-red-700 dark:text-red-300 hover:bg-red-500/10'
                }`}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isFa ? 'خروج از همهٔ دستگاه‌ها' : 'Sign out all devices'}</span>
              </button>
            </>
          )}

          {onExportLocalBackup ? (
            <button
              type="button"
              onClick={onExportLocalBackup}
              className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${subtleBtnClass}`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isFa ? 'دانلود پشتیبان محلی JSON' : 'Export local JSON backup'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenSaved}
              className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${subtleBtnClass}`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isFa ? 'بخش پشتیبان‌گیری محلی' : 'Local backup'}</span>
            </button>
          )}
        </div>
      </section>

      {/* 5. Privacy, Portable Account Export & Confirmed Deletion */}
      <StudyDeskPrivacySection
        langMode={langMode}
        isSepia={isSepia}
        surfaceClass={surfaceClass}
        mutedClass={mutedClass}
        inputClass={inputClass}
        subtleBtnClass={subtleBtnClass}
      />
    </div>
  );
};
