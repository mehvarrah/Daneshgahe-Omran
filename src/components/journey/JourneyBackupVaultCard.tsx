import React, { useRef, useState } from 'react';
import { CheckCircle2, Download, ShieldAlert, ShieldCheck, Upload } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  createJourneyBackupBundle,
  mergeRestoredBackup,
  readLastBackupAt,
  saveLastBackupAt,
  summarizeJourneyProgress,
  verifyAndParseJourneyBackup,
  type ParsedJourneyBackup,
} from '../../lib/journey/backup_vault';
import type { Progress } from '../../lib/journey/progress_state';
import { saveCityStore } from '../../lib/journey/capstone_city_engine';
import { saveMotivationStore } from '../../lib/journey/motivation_engine';
import { savePlannerConfig } from '../../lib/journey/smart_planner';
import { appendMockHistory, recordSeenMockIds } from '../../lib/journey/arshad_mock_simulator';

interface JourneyBackupVaultCardProps {
  p: Progress;
  langMode: LangMode;
  owner: string | null | undefined;
  isSignedIn: boolean;
  onRestoreProgress: (incoming: Progress) => Promise<{ ok: boolean; error?: string }>;
  onOpenAccount?: () => void;
}

export const JourneyBackupVaultCard: React.FC<JourneyBackupVaultCardProps> = ({
  p,
  langMode,
  owner,
  isSignedIn,
  onRestoreProgress,
  onOpenAccount,
}) => {
  const fa = langMode !== 'en';
  const t = (faText: string, enText: string) => (fa ? faText : enText);
  const n = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en-US');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [lastBackupAt, setLastBackupAt] = useState<string | null>(() => readLastBackupAt(owner));
  const [pendingRestore, setPendingRestore] = useState<ParsedJourneyBackup | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const stats = summarizeJourneyProgress(p);

  const handleDownloadBackup = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const { bundle, jsonText, filename } = createJourneyBackupBundle(p);
      const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      saveLastBackupAt(bundle.exportedAt, owner);
      setLastBackupAt(bundle.exportedAt);
      setSuccessMsg(
        t(
          'فایل پشتیبان کامل با کد صحت SHA-256 دانلود شد. آن را در جای امن نگه دار.',
          'Complete SHA-256 verified backup downloaded. Keep it in a safe place.'
        )
      );
    } catch {
      setErrorMsg(
        t('ساخت فایل پشتیبان انجام نشد. دوباره تلاش کن.', 'Could not create backup file. Please try again.')
      );
    }
  };

  const handleSelectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setPendingRestore(null);
    try {
      const text = await file.text();
      const parsed = verifyAndParseJourneyBackup(text);
      if (!parsed.ok) {
        setErrorMsg(fa ? parsed.messageFa : parsed.messageEn);
        return;
      }
      setPendingRestore(parsed);
    } catch {
      setErrorMsg(
        t('خواندن فایل انتخاب‌شده ممکن نشد.', 'Could not read the selected file.')
      );
    }
  };

  const handleConfirmRestore = async () => {
    if (!pendingRestore || busy) return;
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const { merged, delta } = mergeRestoredBackup(p, pendingRestore.progress);
      // Mirror restored auxiliary stores into local owner-scoped caches
      if (merged.study?.motivation) saveMotivationStore(merged.study.motivation, owner);
      if (merged.study?.city) saveCityStore(merged.study.city, owner);
      if (merged.study?.planner) savePlannerConfig(merged.study.planner, owner);
      if (merged.study?.mockHistory) {
        for (const rec of merged.study.mockHistory) appendMockHistory(rec, owner);
      }
      if (merged.study?.mockSeenIds?.length) {
        recordSeenMockIds(merged.study.mockSeenIds, owner);
      }
      const res = await onRestoreProgress(merged);
      if (!res.ok) {
        setErrorMsg(
          res.error ||
            t('ذخیرهٔ بازیابی با خطا مواجه شد. دوباره تلاش کن.', 'Could not save restored backup. Please try again.')
        );
        return;
      }
      setPendingRestore(null);
      setSuccessMsg(
        t(
          `بازیابی با موفقیت و بدون حذف پیشرفت‌های جدید انجام شد (+${n(delta.addedRecords)} تمرین · +${n(delta.xpDelta)} XP · +${n(delta.addedExams + delta.addedMocks)} آزمون).`,
          `Restored safely without overwriting newer progress (+${n(delta.addedRecords)} exercises · +${n(delta.xpDelta)} XP · +${n(delta.addedExams + delta.addedMocks)} exams).`
        )
      );
    } finally {
      setBusy(false);
    }
  };

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 16);
    }
  };

  return (
    <section
      className="jy-panel rounded-2xl border border-[#D5E3EE] bg-white p-4 dark:border-[#244766] dark:bg-[#102B42]"
      data-testid="journey-backup-vault"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#102B42] dark:text-white">
            <ShieldCheck className="h-5 w-5 text-[#0066D6] dark:text-[#64B5FF]" />
            {t('خزانه پشتیبان و بازیابی ایمن', 'Backup & Safe Restore Vault')}
          </h2>
          <p className="mt-1 text-xs leading-6 text-[#516B7E] dark:text-[#9AC0DC]">
            {isSignedIn
              ? t(
                  'همهٔ امتیازها، تمرین‌ها، جوایز، شهر مهندسی و آزمون‌هایت روی حساب کاربری همگام می‌شوند؛ هر زمان هم می‌توانی نسخهٔ پشتیبان تاییدشده دانلود یا بازیابی کنی.',
                  'All XP, exercises, rewards, city progress, and exams sync to your account; you can also download or safely restore a checksum-verified backup anytime.'
                )
              : t(
                  'در حالت مهمان، اطلاعاتت فقط روی همین مرورگر است. برای امنیت کامل وارد حساب کاربری شو یا فایل پشتیبان دانلود کن.',
                  'In guest mode, progress is stored only in this browser. Sign in for cloud sync or download a verified backup file.'
                )}
          </p>
        </div>
        {lastBackupAt && (
          <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
            {t(`آخرین پشتیبان: ${formatDate(lastBackupAt)}`, `Last backup: ${formatDate(lastBackupAt)}`)}
          </span>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-xl border border-[#E2ECF4] bg-[#F7FAFD] px-3 py-2 dark:border-[#1E3B56] dark:bg-[#0C2133]">
          <div className="text-[11px] font-semibold text-[#516B7E] dark:text-[#9AC0DC]">{t('امتیاز کل', 'Total XP')}</div>
          <div className="text-sm font-black text-[#102B42] tabular-nums dark:text-white">{n(stats.xp)} XP</div>
        </div>
        <div className="rounded-xl border border-[#E2ECF4] bg-[#F7FAFD] px-3 py-2 dark:border-[#1E3B56] dark:bg-[#0C2133]">
          <div className="text-[11px] font-semibold text-[#516B7E] dark:text-[#9AC0DC]">{t('تمرین‌های تکمیل‌شده', 'Completed')}</div>
          <div className="text-sm font-black text-[#102B42] tabular-nums dark:text-white">{n(stats.completedItems)}</div>
        </div>
        <div className="rounded-xl border border-[#E2ECF4] bg-[#F7FAFD] px-3 py-2 dark:border-[#1E3B56] dark:bg-[#0C2133]">
          <div className="text-[11px] font-semibold text-[#516B7E] dark:text-[#9AC0DC]">{t('آزمون‌ها و شبیه‌ساز', 'Exams & Mocks')}</div>
          <div className="text-sm font-black text-[#102B42] tabular-nums dark:text-white">
            {n(stats.examsCount + stats.mockExamsCount)}
          </div>
        </div>
        <div className="rounded-xl border border-[#E2ECF4] bg-[#F7FAFD] px-3 py-2 dark:border-[#1E3B56] dark:bg-[#0C2133]">
          <div className="text-[11px] font-semibold text-[#516B7E] dark:text-[#9AC0DC]">{t('جوایز ثبت‌شده', 'Claimed Rewards')}</div>
          <div className="text-sm font-black text-[#102B42] tabular-nums dark:text-white">{n(stats.claimedRewardsCount)}</div>
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleDownloadBackup}
          data-testid="journey-backup-download"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0066D6] px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-[#0052B0] cursor-pointer"
        >
          <Download className="h-4 w-4" />
          {t('دانلود فایل پشتیبان کامل (JSON)', 'Download Full Backup (JSON)')}
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          data-testid="journey-backup-upload-btn"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#C6D8E8] bg-white px-4 py-2 text-xs font-extrabold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#294E6E] dark:bg-[#0C2133] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF] cursor-pointer"
        >
          <Upload className="h-4 w-4" />
          {t('بازیابی ایمن از فایل پشتیبان', 'Safe Restore from Backup')}
        </button>

        {!isSignedIn && onOpenAccount && (
          <button
            type="button"
            onClick={onOpenAccount}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-500/20 dark:text-amber-200 cursor-pointer"
          >
            {t('ورود برای ذخیرهٔ ابری خودکار', 'Sign in for automatic cloud sync')}
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={(e) => void handleSelectFile(e)}
          className="hidden"
          data-testid="journey-backup-file-input"
        />
      </div>

      {pendingRestore && (
        <div
          className="mt-3.5 rounded-xl border border-[#0066D6]/35 bg-[#F2F8FF] p-3.5 dark:border-[#64B5FF]/35 dark:bg-[#0E2942]"
          data-testid="journey-backup-preview"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-xs font-extrabold text-[#102B42] dark:text-white">
              {t('پیش‌نمایش فایل پشتیبان تأییدشده', 'Verified Backup Preview')}
            </strong>
            <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
              {pendingRestore.verifiedChecksum
                ? t('کد صحت SHA-256 تأیید شد', 'SHA-256 Checksum Verified')
                : t('فرمت خروجی حساب کاربری معتبر', 'Valid Account Export')}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#3C566A] dark:text-[#B4CEE2]">
            {t(
              `تاریخ فایل: ${formatDate(pendingRestore.exportedAt)} · ${n(pendingRestore.summary.xp)} XP · ${n(pendingRestore.summary.completedItems)} تمرین · ${n(pendingRestore.summary.examsCount + pendingRestore.summary.mockExamsCount)} آزمون · ${n(pendingRestore.summary.claimedRewardsCount)} جایزه.`,
              `Exported: ${formatDate(pendingRestore.exportedAt)} · ${n(pendingRestore.summary.xp)} XP · ${n(pendingRestore.summary.completedItems)} exercises · ${n(pendingRestore.summary.examsCount + pendingRestore.summary.mockExamsCount)} exams · ${n(pendingRestore.summary.claimedRewardsCount)} rewards.`
            )}
          </p>
          <p className="mt-1 text-[11px] text-[#516B7E] dark:text-[#9AC0DC]">
            {t(
              'بازیابی به صورت ادغام ایمن انجام می‌شود و هیچ پیشرفت جدیدتری را پاک نمی‌کند.',
              'Restore merges safely and never deletes newer progress.'
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleConfirmRestore()}
              data-testid="journey-backup-confirm-restore"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              {busy ? t('در حال ادغام و ذخیره…', 'Merging & saving…') : t('تأیید و بازیابی ایمن', 'Confirm Safe Restore')}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setPendingRestore(null)}
              className="inline-flex min-h-[40px] items-center rounded-xl border border-[#C6D8E8] px-3.5 py-2 text-xs font-bold text-[#516B7E] transition-colors hover:text-[#102B42] dark:border-[#294E6E] dark:text-[#9AC0DC] cursor-pointer"
            >
              {t('انصراف', 'Cancel')}
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          data-testid="journey-backup-error"
          className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-800 dark:text-rose-200"
        >
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          data-testid="journey-backup-success"
          className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-800 dark:text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
    </section>
  );
};
