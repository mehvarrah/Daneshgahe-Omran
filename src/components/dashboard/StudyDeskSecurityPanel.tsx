import React, { useEffect, useState } from 'react';
import { Download, History, KeyRound, Laptop, LogOut, RefreshCw, Shield, ShieldCheck, Upload } from 'lucide-react';
import { apiChangePassword, localizeApiFailureMessage } from '../../platform/storage/account_api';
import { useAccountSession } from '../account/AccountSessionContext';
import { StudyDeskPrivacySection } from './StudyDeskPrivacySection';
import type { StudyDeskSettingsPanelProps } from './desk_types';

export function StudyDeskSecurityPanel({
  langMode, deskSurface, adminStatus, onOpenAdminTab, onRequestSignOut, onOpenMigrationWizard,
  onExportLocalBackup, onOpenSaved,
}: StudyDeskSettingsPanelProps) {
  const {
    status, sessions, sessionsLoading, pendingCount, syncState, lastSyncedAt, loadSessions,
    revokeSession, flushPendingSync, exportPendingSyncBackup,
  } = useAccountSession();
  const isFa = langMode !== 'en';
  const locale = isFa ? 'fa-IR' : 'en-US';
  const fmtNum = (n: number) => n.toLocaleString(locale);
  const isSignedIn = status === 'signed_in';
  const isSepia = deskSurface === 'sepia';
  const [sessionsFailed, setSessionsFailed] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (isSignedIn) {
      void loadSessions().then(ok => setSessionsFailed(!ok));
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

  const handleRevokeSession = async (sessionId: string) => {
    setRevokingId(sessionId);
    try {
      await revokeSession(sessionId);
    } finally {
      setRevokingId(null);
    }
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

  return (
    <>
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
                  aria-label={isFa ? 'رمز فعلی' : 'Current password'}
                  autoComplete="current-password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder={isFa ? 'رمز عبور فعلی' : 'Current password'}
                  className={`min-w-0 min-h-[44px] rounded-xl border px-3 text-sm ${inputClass}`}
                />
                <input
                  type="password"
                  data-testid="settings-new-password"
                  aria-label={isFa ? 'رمز جدید' : 'New password'}
                  autoComplete="new-password"
                  required
                  minLength={10}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={isFa ? 'رمز جدید (حداقل ۱۰ کاراکتر)' : 'New password (10+ chars)'}
                  className={`min-w-0 min-h-[44px] rounded-xl border px-3 text-sm ${inputClass}`}
                />
                <input
                  type="password"
                  data-testid="settings-confirm-password"
                  aria-label={isFa ? 'تکرار رمز جدید' : 'Confirm new password'}
                  autoComplete="new-password"
                  required
                  minLength={10}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder={isFa ? 'تکرار رمز جدید' : 'Confirm new password'}
                  className={`min-w-0 min-h-[44px] rounded-xl border px-3 text-sm ${inputClass}`}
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
              {sessionsFailed && <div role="alert" className="desk-list-row">
                {isFa ? 'دریافت فهرست نشست‌ها ممکن نشد.' : 'Could not load active sessions.'}
                <button type="button" disabled={sessionsLoading} className="desk-soft"
                  onClick={() => void loadSessions().then(ok => setSessionsFailed(!ok))}>
                  <RefreshCw size={16} />{isFa ? 'تلاش دوباره' : 'Retry'}
                </button>
              </div>}
              {sessions.length === 0 ? !sessionsFailed && (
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
                      disabled={revokingId !== null}
                      data-testid={`revoke-session-${s.isCurrent ? 'current' : s.id}`}
                      onClick={() => s.isCurrent ? onRequestSignOut('single') : void handleRevokeSession(s.id)}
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

        {!isSignedIn && <p className="desk-caption">{isFa
          ? 'برای جابه‌جایی بین مرورگرها، از اطلاعات روی این دستگاه نسخهٔ پشتیبان بگیر. برای بازیابی، بخش ذخیره‌ها را باز کن.'
          : 'Download a backup of the data on this device. Open Saved items to restore a backup.'}</p>}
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

          <button type="button" className="desk-soft" onClick={onOpenSaved}>
            <History size={17} />{isFa ? 'ذخیره‌ها و بازیابی' : 'Saved items & restore'}
          </button>
          {onExportLocalBackup && (
            <button
              type="button"
              onClick={onExportLocalBackup}
              className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${subtleBtnClass}`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isFa ? 'دانلود پشتیبان محلی JSON' : 'Export local JSON backup'}</span>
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
    </>
  );
}
