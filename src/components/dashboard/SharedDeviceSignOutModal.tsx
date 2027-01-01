import { useDeskDialog } from './useDeskDialog';
import React from 'react';
import { AlertTriangle, Download, LogOut, RefreshCw, X } from 'lucide-react';
import type { LangMode } from '../../contracts/app';

export interface SharedDeviceSignOutModalProps {
  isOpen: boolean;
  mode: 'single' | 'all';
  pendingCount: number;
  isOnline: boolean;
  isSepia?: boolean;
  langMode: LangMode;
  onClose: () => void;
  onRetrySync: () => Promise<unknown> | void;
  onExportBackup: () => Promise<unknown> | boolean | void;
  onConfirmSignOut: () => Promise<void> | void;
}

export const SharedDeviceSignOutModal: React.FC<SharedDeviceSignOutModalProps> = ({
  isOpen,
  mode,
  pendingCount,
  isOnline,
  isSepia = false,
  langMode,
  onClose,
  onRetrySync,
  onExportBackup,
  onConfirmSignOut,
}) => {
  const dialog = useDeskDialog(isOpen);
  if (!isOpen) return null;
  const isFa = langMode !== 'en';
  const surface = isSepia
    ? 'bg-[#FBF7EE] text-[#3B2E1E] border-[#DFD2B8]'
    : 'bg-white dark:bg-[#102B42] text-[#0F273B] dark:text-[#E6EDF3] border-[#D5E3EE] dark:border-[#244766]';

  return (
    <dialog ref={dialog} onCancel={e => { e.preventDefault(); onClose(); }}
      className="fixed inset-0 m-0 w-screen h-dvh max-w-none max-h-none z-50 backdrop:bg-transparent flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true" aria-labelledby="desk-signout-heading"
    >
      <div className={`w-full max-w-md max-h-full overflow-y-auto rounded-2xl border p-5 shadow-2xl space-y-4 ${surface}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {pendingCount > 0 ? (
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            ) : (
              <LogOut className="w-5 h-5 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />
            )}
            <h3 id="desk-signout-heading" className="text-base font-extrabold">
              {mode === 'all'
                ? isFa
                  ? 'خروج از همهٔ دستگاه‌ها'
                  : 'Sign out from all devices'
                : isFa
                  ? 'خروج از حساب کاربری'
                  : 'Sign out'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isFa ? 'بستن' : 'Close'}
            className="p-1.5 rounded-lg hover:bg-slate-500/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm opacity-85 leading-relaxed">
          {pendingCount > 0
            ? isFa
              ? `${pendingCount.toLocaleString('fa-IR')} تغییر ارسال‌نشده در صف همگام‌سازی وجود دارد. پیش از خروج می‌توانید پشتیبان بگیرید یا دوباره ارسال کنید.`
              : `${pendingCount} unsynced change(s) remain queued on this device. You can retry sync or export a backup before signing out.`
            : isFa
              ? 'کش همگام‌سازی این کاربر روی این مرورگر پاک‌سازی می‌شود.'
              : 'Local sync cache for this account will be cleared from this browser.'}
        </p>

        {pendingCount > 0 && (
          <div className="flex flex-wrap gap-2">
            {isOnline && (
              <button
                type="button"
                onClick={() => void onRetrySync()}
                className="min-h-[38px] px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isFa ? 'تلاش دوباره' : 'Retry sync'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void onExportBackup()}
              className="min-h-[38px] px-3 rounded-xl border border-current/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-500/10"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isFa ? 'دریافت پشتیبان' : 'Export backup'}</span>
            </button>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 rounded-xl border border-current/20 text-xs font-semibold cursor-pointer hover:bg-slate-500/10"
          >
            {isFa ? 'انصراف' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => void onConfirmSignOut()}
            className="min-h-[40px] px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
          >
            {isFa ? 'تأیید و خروج' : 'Confirm sign out'}
          </button>
        </div>
      </div>
    </dialog>
  );
};
