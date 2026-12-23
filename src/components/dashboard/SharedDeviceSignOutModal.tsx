import React, { useEffect, useState } from 'react';
import { AlertTriangle, Download, LogOut, RefreshCw, X } from 'lucide-react';
import type { LangMode } from '../../contracts/app';

export interface SharedDeviceSignOutModalProps {
  isOpen: boolean;
  mode: 'single' | 'all';
  langMode: LangMode;
  isSepia: boolean;
  pendingCount: number;
  isOnline: boolean;
  onClose: () => void;
  onRetrySync: () => Promise<{ ok: boolean; flushedCount: number; conflictCount: number }>;
  onExportBackup: () => boolean;
  onConfirmSignOut: () => Promise<void>;
}

export const SharedDeviceSignOutModal: React.FC<SharedDeviceSignOutModalProps> = ({
  isOpen,
  mode,
  langMode,
  isSepia,
  pendingCount,
  isOnline,
  onClose,
  onRetrySync,
  onExportBackup,
  onConfirmSignOut,
}) => {
  const isFa = langMode !== 'en';
  const locale = isFa ? 'fa-IR' : 'en-US';
  const fmtNum = (n: number) => n.toLocaleString(locale);

  const [retrying, setRetrying] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [backupDownloaded, setBackupDownloaded] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setRetrying(false);
      setSigningOut(false);
      setStatusMessage(null);
      setBackupDownloaded(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !signingOut) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, signingOut, onClose]);

  if (!isOpen) return null;

  const surfaceClass = isSepia
    ? 'bg-[#FBF6EB] border-[#D8C9AE] text-[#2C2217]'
    : 'bg-white dark:bg-[#102233] border-[#173B59]/15 dark:border-white/15 text-[#0F273B] dark:text-[#EDF4FA]';
  const mutedClass = isSepia
    ? 'text-[#66543E]'
    : 'text-[#4B6170] dark:text-[#9DB4C7]';

  const handleRetry = async () => {
    setRetrying(true);
    setStatusMessage(null);
    const res = await onRetrySync();
    setRetrying(false);
    if (res.ok && res.flushedCount > 0) {
      setStatusMessage(
        isFa
          ? 'همهٔ تغییرات ارسال شدند. اکنون می‌توانید با خیال راحت خارج شوید.'
          : 'All pending changes were uploaded. You can sign out safely now.'
      );
    } else if (!isOnline) {
      setStatusMessage(
        isFa
          ? 'اتصال اینترنت هنوز برقرار نشده است. می‌توانید پشتیبان JSON دانلود کنید یا بدون ارسال خارج شوید.'
          : 'Still offline. You can download a JSON backup before signing out.'
      );
    } else {
      setStatusMessage(
        isFa
          ? 'ارسال هنوز تکمیل نشد. لطفاً پس از چند لحظه دوباره تلاش کنید یا پشتیبان JSON بگیرید.'
          : 'Upload did not finish yet. Retry in a moment or export a JSON backup first.'
      );
    }
  };

  const handleExport = () => {
    const ok = onExportBackup();
    if (ok) {
      setBackupDownloaded(true);
      setStatusMessage(
        isFa
          ? 'فایل پشتیبان تغییرات ارسال‌نشده روی دستگاه دانلود شد.'
          : 'Pending changes backup JSON downloaded.'
      );
    }
  };

  const handleConfirm = async () => {
    setSigningOut(true);
    try {
      await onConfirmSignOut();
      onClose();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !signingOut) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shared-device-signout-title"
        data-testid="shared-device-signout-modal"
        className={`w-full max-w-lg rounded-2xl border shadow-2xl p-5 sm:p-6 space-y-4 ${surfaceClass}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <AlertTriangle
              className="w-6 h-6 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h2
                id="shared-device-signout-title"
                className="text-lg font-extrabold leading-snug"
              >
                {pendingCount > 0
                  ? isFa
                    ? `${fmtNum(pendingCount)} تغییر هنوز به حساب شما ارسال نشده است`
                    : `${fmtNum(pendingCount)} change(s) have not been uploaded yet`
                  : isFa
                    ? 'همهٔ تغییرات همگام شدند — آمادهٔ خروج'
                    : 'All changes synced — ready to sign out'}
              </h2>
              <p className={`text-sm leading-relaxed ${mutedClass}`}>
                {pendingCount > 0
                  ? isFa
                    ? 'برای امنیت در رایانه‌های مشترک، با خروج از حساب، صف ارسال‌نشدهٔ این حساب از حافظهٔ مرورگر پاک می‌شود تا نفر بعدی به آن دسترسی نداشته باشد. پیش از خروج می‌توانید دوباره تلاش کنید یا فایل پشتیبان بگیرید.'
                    : 'For shared-device privacy, signing out clears this account’s pending local queue so the next person on this browser never sees or uploads your edits. Retry upload or download a backup first.'
                  : isFa
                    ? 'صف ارسال این حساب خالی است و خروج هیچ تغییری را از بین نمی‌برد.'
                    : 'Your sync queue is empty; signing out will not lose any changes.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="signout-cancel-btn"
            disabled={signingOut}
            onClick={onClose}
            aria-label={isFa ? 'بستن پنجره' : 'Close dialog'}
            className="min-h-[40px] min-w-[40px] rounded-xl inline-flex items-center justify-center hover:bg-current/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {statusMessage && (
          <p
            role="status"
            className="rounded-xl border border-current/12 px-3.5 py-2.5 text-xs font-semibold leading-relaxed"
          >
            {statusMessage}
          </p>
        )}

        <div className="space-y-2.5 pt-1">
          {pendingCount > 0 && (
            <>
              <button
                type="button"
                data-testid="signout-retry-sync-btn"
                disabled={retrying || signingOut}
                onClick={() => void handleRetry()}
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${retrying ? 'animate-spin' : ''}`} />
                <span>
                  {retrying
                    ? isFa
                      ? 'در حال تلاش برای ارسال...'
                      : 'Retrying upload...'
                    : isFa
                      ? 'تلاش مجدد برای ارسال به حساب'
                      : 'Retry uploading changes'}
                </span>
              </button>

              <button
                type="button"
                data-testid="signout-export-backup-btn"
                disabled={signingOut}
                onClick={handleExport}
                className="w-full min-h-[44px] px-4 rounded-xl border border-current/20 hover:bg-current/5 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>
                  {backupDownloaded
                    ? isFa
                      ? 'پشتیبان دانلود شد (دانلود مجدد)'
                      : 'Backup downloaded (download again)'
                    : isFa
                      ? 'دانلود پشتیبان JSON از تغییرات ارسال‌نشده'
                      : 'Download JSON backup of pending edits'}
                </span>
              </button>
            </>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 pt-2 border-t border-current/10">
            <button
              type="button"
              disabled={signingOut}
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl border border-current/15 hover:bg-current/5 text-sm font-semibold transition-colors cursor-pointer"
            >
              {isFa ? 'انصراف' : 'Cancel'}
            </button>

            <button
              type="button"
              data-testid="signout-confirm-wipe-btn"
              disabled={signingOut}
              onClick={() => void handleConfirm()}
              className="min-h-[44px] px-4 rounded-xl bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>
                {signingOut
                  ? isFa
                    ? 'در حال خروج...'
                    : 'Signing out...'
                  : mode === 'all'
                    ? isFa
                      ? 'خروج از همهٔ دستگاه‌ها و پاک‌سازی کش'
                      : 'Sign out all devices & clear cache'
                    : isFa
                      ? 'خروج و پاک‌سازی کش این حساب'
                      : 'Sign out & clear local cache'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
