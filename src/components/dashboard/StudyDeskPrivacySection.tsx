import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileJson,
  Lock,
  Trash2,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { useAccountSession } from '../account/AccountSessionContext';

export interface StudyDeskPrivacySectionProps {
  langMode: LangMode;
  isSepia: boolean;
  surfaceClass: string;
  mutedClass: string;
  inputClass: string;
  subtleBtnClass: string;
}

function triggerJsonDownload(filename: string, payload: unknown): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const StudyDeskPrivacySection: React.FC<StudyDeskPrivacySectionProps> = ({
  langMode,
  isSepia,
  surfaceClass,
  mutedClass,
  inputClass,
  subtleBtnClass,
}) => {
  const { status, user, exportAccountData, deleteAccount } = useAccountSession();
  const isFa = langMode !== 'en';
  const locale = isFa ? 'fa-IR' : 'en-US';
  const fmtNum = (n: number) => n.toLocaleString(locale);
  const isSignedIn = status === 'signed_in';

  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [policyExpanded, setPolicyExpanded] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmationText, setConfirmationText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (!isSignedIn) {
    return null;
  }

  const handleExportAccount = async () => {
    setExporting(true);
    setExportError(null);
    setExportSuccess(null);
    const res = await exportAccountData();
    setExporting(false);
    if (!res.ok) {
      setExportError(
        isFa
          ? 'دریافت خروجی کامل حساب ممکن نشد. لطفاً دوباره تلاش کنید.'
          : res.message || 'Could not generate account export. Please try again.'
      );
      return;
    }

    const dateStamp = new Date().toISOString().slice(0, 10);
    triggerJsonDownload(`daneshgahe-omran-account-export-${dateStamp}.json`, res.data);

    const c = res.data.counts;
    setExportSuccess(
      isFa
        ? `فایل خروجی کامل دانلود شد (${fmtNum(c.completedLessons)} درس تکمیل‌شده، ${fmtNum(c.bookmarks)} نشانک، ${fmtNum(c.notes)} یادداشت، ${fmtNum(c.examAttempts)} آزمون، ${fmtNum(c.savedProjects)} پروژهٔ مهندسی؛ بدون هیچ‌گونه گذرواژه یا توکن نشست).`
        : `Account export downloaded (${fmtNum(c.completedLessons)} completed lessons, ${fmtNum(c.bookmarks)} bookmarks, ${fmtNum(c.notes)} notes, ${fmtNum(c.examAttempts)} exam attempts, ${fmtNum(c.savedProjects)} engineering projects; zero passwords or session tokens).`
    );
  };

  const handleConfirmDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError(null);
    if (!password) {
      setDeleteError(isFa ? 'لطفاً گذرواژهٔ فعلی خود را وارد کنید.' : 'Please enter your current password.');
      return;
    }
    const normConfirm = confirmationText.replace(/\s+/g, ' ').trim();
    if (normConfirm !== 'حذف حساب' && normConfirm.toUpperCase() !== 'DELETE') {
      setDeleteError(
        isFa
          ? 'برای تأیید نهایی دقیقاً عبارت «حذف حساب» یا DELETE را وارد کنید.'
          : 'Please type "DELETE" or "حذف حساب" to confirm permanent deletion.'
      );
      return;
    }

    setDeleting(true);
    const res = await deleteAccount({ password, confirmationText: normConfirm });
    setDeleting(false);

    if (!res.ok) {
      if (res.status === 401) {
        setDeleteError(
          isFa
            ? 'گذرواژهٔ فعلی نادرست است. هیچ تغییری در حساب شما ایجاد نشد.'
            : 'Current password is incorrect. Your account was not modified.'
        );
      } else if (res.status === 429) {
        setDeleteError(
          isFa
            ? 'تعداد تلاش‌ها بیش از حد مجاز بود. چند دقیقه بعد دوباره امتحان کنید.'
            : 'Too many attempts. Please try again in a few minutes.'
        );
      } else {
        setDeleteError(
          isFa
            ? 'حذف حساب در این لحظه انجام نشد. لطفاً اتصال را بررسی و دوباره تلاش کنید.'
            : res.message || 'Account deletion could not be completed.'
        );
      }
      return;
    }

    setPassword('');
    setConfirmationText('');
    setDeleteOpen(false);
  };

  const dangerBorderClass = isSepia
    ? 'border-red-900/30 bg-red-950/5'
    : 'border-red-300/70 dark:border-red-500/30 bg-red-50/50 dark:bg-red-950/20';

  return (
    <section
      aria-labelledby="settings-privacy-heading"
      data-testid="settings-privacy-section"
      className={`rounded-2xl border p-5 sm:p-6 space-y-5 ${surfaceClass}`}
    >
      <div className="flex items-center gap-2 border-b border-current/10 pb-3">
        <Lock className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF]" />
        <h2 id="settings-privacy-heading" className="text-base font-extrabold">
          {isFa ? 'حریم خصوصی، خروجی کامل و حذف حساب' : 'Privacy, Portable Export & Account Deletion'}
        </h2>
      </div>

      {/* 1. Full Portable Account Export (Zero Secrets) */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <FileJson className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />
              <span>{isFa ? 'خروجی کامل و قابل حمل حساب (JSON نسخهٔ ۱)' : 'Full Portable Account Export (JSON v1)'}</span>
            </h3>
            <p className={`text-xs leading-relaxed ${mutedClass}`}>
              {isFa
                ? 'تمامی پیشرفت درس‌ها، آخرین موقعیت مطالعه، نشانک‌ها، یادداشت‌ها، فلش‌کارت‌ها، آزمون‌ها و پروژه‌های Frame 2D شما در یک فایل استاندارد و قابل بازگردانی دانلود می‌شود — بدون هش گذرواژه، توکن یا نشست.'
                : 'Downloads your profile, explicit progress, study positions, bookmarks, private notes, flashcards, exam history, and saved Frame 2D projects in a portable re-importable JSON file — strictly excluding passwords, tokens, and sessions.'}
            </p>
          </div>
          <button
            type="button"
            data-testid="settings-export-account-btn"
            disabled={exporting}
            onClick={() => void handleExportAccount()}
            className="min-h-[44px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>
              {exporting
                ? isFa
                  ? 'در حال آماده‌سازی...'
                  : 'Preparing export...'
                : isFa
                  ? 'دانلود کل داده‌های حساب'
                  : 'Export all account data'}
            </span>
          </button>
        </div>

        {exportSuccess && (
          <div
            role="status"
            data-testid="settings-export-success"
            className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold flex items-start gap-2 ${
              isSepia
                ? 'border-emerald-800/35 bg-emerald-900/10 text-emerald-950'
                : 'border-emerald-500/40 bg-emerald-50/80 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{exportSuccess}</span>
          </div>
        )}

        {exportError && (
          <div
            role="alert"
            data-testid="settings-export-error"
            className="rounded-xl border border-red-400/50 bg-red-50/80 dark:bg-red-950/35 px-3.5 py-2.5 text-xs font-semibold text-red-800 dark:text-red-200"
          >
            {exportError}
          </div>
        )}
      </div>

      {/* 2. Data Retention Policy Disclosure */}
      <div className="border-t border-current/10 pt-4">
        <button
          type="button"
          data-testid="settings-retention-toggle"
          aria-expanded={policyExpanded}
          onClick={() => setPolicyExpanded((v) => !v)}
          className="w-full min-h-[40px] flex items-center justify-between gap-2 text-start text-sm font-bold cursor-pointer"
        >
          <span>{isFa ? 'سیاست شفاف نگهداری داده‌ها و حریم خصوصی' : 'Data Retention & Privacy Policy'}</span>
          {policyExpanded ? (
            <ChevronUp className="w-4 h-4 shrink-0 opacity-70" />
          ) : (
            <ChevronDown className="w-4 h-4 shrink-0 opacity-70" />
          )}
        </button>

        {policyExpanded && (
          <div
            data-testid="settings-retention-details"
            className={`mt-3 rounded-xl border border-current/10 p-4 space-y-2 text-xs leading-relaxed ${mutedClass}`}
          >
            <ul className="space-y-1.5 list-disc ps-4">
              <li>
                {isFa
                  ? 'نشست‌های ورود (کوکی HttpOnly): اعتبار حداکثر ۱۴ روز و قابل قطع فوری برای هر دستگاه.'
                  : 'Sign-in sessions (HttpOnly cookie): expire after 14 days and can be revoked per device immediately.'}
              </li>
              <li>
                {isFa
                  ? 'لینک‌های یک‌بارمصرف: تأیید ایمیل ۲۴ ساعت و بازیابی گذرواژه ۳۰ دقیقه (ذخیره تنها به صورت هش SHA-256).'
                  : 'Single-use links: email verification 24h, password reset 30m (stored only as SHA-256 hashes).'}
              </li>
              <li>
                {isFa
                  ? 'یادداشت‌های خصوصی: هرگز در گزارش‌های خطا، لاگ‌های سرور یا بخش مدیریت ثبت نمی‌شوند.'
                  : 'Private notes: never written to server logs, error telemetry, or administrative records.'}
              </li>
              <li>
                {isFa
                  ? 'گزارش‌های امنیتی و پشتیبان‌های رمزنگاری‌شده: نگهداری محدود (لاگ امنیتی ۹۰ روز، پشتیبان رمزنگاری‌شده ۳۰ روز).'
                  : 'Redacted security logs & encrypted backups: bounded retention (90 days logs, 30 days encrypted backups).'}
              </li>
              <li>
                {isFa
                  ? 'حذف دائمی حساب: تمام اطلاعات آموزشی و نشست‌ها فوری پاک می‌شوند و تنها اثرانگشت هش‌شده (Tombstone) نگه داشته می‌شود تا بازگردانی پشتیبان‌های قدیمی هرگز حساب حذف‌شده را برنگرداند.'
                  : 'Permanent deletion: immediately removes all study data and revokes sessions, keeping only an irreversible SHA-256 tombstone so older backup restores never resurrect a deleted account.'}
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* 3. Confirmed Permanent Account Deletion */}
      <div className={`rounded-xl border p-4 space-y-3.5 ${dangerBorderClass}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <h3 className="text-sm font-extrabold text-red-800 dark:text-red-300 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{isFa ? 'حذف دائمی حساب کاربری' : 'Permanently Delete Account'}</span>
            </h3>
            <p className={`text-xs leading-relaxed ${mutedClass}`}>
              {isFa
                ? 'همهٔ نشست‌ها فوراً قطع و تمام پیشرفت، یادداشت‌ها، نشانک‌ها، آزمون‌ها و پروژه‌های ذخیره‌شده برای همیشه حذف می‌شوند.'
                : 'Immediately invalidates all sessions and permanently erases all progress, notes, bookmarks, exams, and saved projects.'}
            </p>
          </div>

          {!deleteOpen && (
            <button
              type="button"
              data-testid="settings-open-delete-account-btn"
              onClick={() => {
                setDeleteOpen(true);
                setDeleteError(null);
              }}
              className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                isSepia
                  ? 'border-red-900/50 text-red-950 hover:bg-red-900/10'
                  : 'border-red-500/50 text-red-700 dark:text-red-300 hover:bg-red-500/10'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isFa ? 'درخواست حذف حساب' : 'Delete my account'}</span>
            </button>
          )}
        </div>

        {deleteOpen && (
          <form
            data-testid="delete-account-form"
            onSubmit={(e) => void handleConfirmDelete(e)}
            className="space-y-3.5 border-t border-red-500/20 pt-3.5"
          >
            <p className="text-xs leading-relaxed text-red-900 dark:text-red-200 font-medium">
              {isFa ? (
                <>
                  این عمل برگشت‌ناپذیر است و حساب{' '}
                  <bdi dir="ltr" className="font-mono font-bold">
                    {user?.email}
                  </bdi>{' '}
                  را برای همیشه حذف می‌کند. توصیه می‌کنیم پیش از ادامه، فایل خروجی JSON بالا را دانلود کنید.
                </>
              ) : (
                <>
                  This action is permanent and will erase{' '}
                  <bdi dir="ltr" className="font-mono font-bold">
                    {user?.email}
                  </bdi>
                  . We recommend downloading your portable JSON export above first.
                </>
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="delete-account-password"
                  className="block text-xs font-semibold text-red-900 dark:text-red-200"
                >
                  {isFa ? 'گذرواژهٔ فعلی حساب' : 'Current password'}
                </label>
                <input
                  id="delete-account-password"
                  data-testid="delete-account-password-input"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full min-h-[44px] rounded-xl border px-3 text-base focus-visible:outline-2 focus-visible:outline-red-600 ${inputClass}`}
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="delete-account-confirm"
                  className="block text-xs font-semibold text-red-900 dark:text-red-200"
                >
                  {isFa ? 'برای تأیید بنویسید: حذف حساب (یا DELETE)' : 'Type DELETE (or حذف حساب) to confirm'}
                </label>
                <input
                  id="delete-account-confirm"
                  data-testid="delete-account-confirm-input"
                  type="text"
                  required
                  placeholder={isFa ? 'حذف حساب' : 'DELETE'}
                  value={confirmationText}
                  onChange={(e) => setConfirmationText(e.target.value)}
                  className={`w-full min-h-[44px] rounded-xl border px-3 text-base focus-visible:outline-2 focus-visible:outline-red-600 ${inputClass}`}
                />
              </div>
            </div>

            {deleteError && (
              <div
                role="alert"
                data-testid="delete-account-error"
                className="rounded-xl border border-red-500/50 bg-red-100/80 dark:bg-red-950/60 px-3.5 py-2.5 text-xs font-bold text-red-900 dark:text-red-200"
              >
                {deleteError}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                data-testid="delete-account-submit-btn"
                disabled={deleting}
                className="min-h-[44px] px-4 rounded-xl bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  {deleting
                    ? isFa
                      ? 'در حال حذف دائمی...'
                      : 'Deleting permanently...'
                    : isFa
                      ? 'تأیید و حذف دائمی حساب'
                      : 'Confirm permanent deletion'}
                </span>
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => {
                  setDeleteOpen(false);
                  setPassword('');
                  setConfirmationText('');
                  setDeleteError(null);
                }}
                className={`min-h-[44px] px-4 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${subtleBtnClass}`}
              >
                {isFa ? 'انصراف' : 'Cancel'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
