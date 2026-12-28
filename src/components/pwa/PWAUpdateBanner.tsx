import React, { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, X } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { useOptionalPWAInstall } from './usePWAInstall';

const OFFLINE_READY_AUTO_DISMISS_MS = 4000;

function readReaderModeActive(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.dataset.readerMode === 'true';
}

export const PWAUpdateBanner: React.FC<{
  langMode: LangMode;
}> = ({ langMode }) => {
  const pwa = useOptionalPWAInstall();
  const [readerActive, setReaderActive] = useState<boolean>(readReaderModeActive);
  const fa = langMode !== 'en';

  useEffect(() => {
    if (typeof document === 'undefined') return;
    setReaderActive(readReaderModeActive());
    if (typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(() => {
      setReaderActive(readReaderModeActive());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-reader-mode'],
    });
    return () => observer.disconnect();
  }, []);

  const showUpdateCard = Boolean(pwa?.needRefresh && !pwa.bannerDismissed && !readerActive);
  const showOfflineReadyToast = Boolean(pwa?.offlineReady && !pwa.needRefresh && !readerActive);
  const dismissOfflineReady = pwa?.dismissOfflineReady;

  useEffect(() => {
    if (!showOfflineReadyToast || !dismissOfflineReady) return;
    const timer = window.setTimeout(() => {
      dismissOfflineReady();
    }, OFFLINE_READY_AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [showOfflineReadyToast, dismissOfflineReady]);

  if (!pwa || readerActive) {
    return null;
  }

  if (showUpdateCard) {
    return (
      <section
        role="status"
        aria-live="polite"
        aria-labelledby="pwa-update-banner-title"
        data-testid="pwa-update-banner"
        data-reader-chrome="hide"
        dir={fa ? 'rtl' : 'ltr'}
        className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] md:bottom-5 end-4 z-50 w-[min(380px,calc(100vw-2rem))]"
      >
        <div className="lg-surface-elevated rounded-[22px] border border-[#0066D6]/24 dark:border-[#7CC4FF]/26 text-[#0F273B] dark:text-white shadow-2xl overflow-hidden">
          <div
            className="h-1 w-full bg-gradient-to-r from-[#0066D6] via-[#0062CC] to-[#38BDF8]"
            aria-hidden="true"
          />

          <div className="p-4">
            <div className="flex items-start gap-3">
              <div className="relative size-10 rounded-xl bg-[#0066D6]/12 dark:bg-[#0062CC]/28 border border-[#0066D6]/20 dark:border-[#7CC4FF]/25 text-[#0066D6] dark:text-[#7CC4FF] grid place-items-center shrink-0">
                <RefreshCw
                  className={`w-4.5 h-4.5 ${pwa.updating ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span
                  className="absolute -top-1 -end-1 size-2.5 rounded-full bg-[#0A84FF] ring-2 ring-white dark:ring-[#0F2233]"
                  aria-hidden="true"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h2
                  id="pwa-update-banner-title"
                  className="text-[14px] font-extrabold leading-snug text-[#0F273B] dark:text-white"
                >
                  {fa ? 'نسخهٔ جدید دانشگاه عمران آماده است' : 'New version available'}
                </h2>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[#465E70] dark:text-[#B6CADB]">
                  {fa
                    ? 'برای دریافت درس‌ها، امکانات و اصلاحات تازه، برنامه را به‌روزرسانی کنید.'
                    : 'Refresh now to get the latest lessons, fixes, and features.'}
                </p>
              </div>

              <button
                type="button"
                onClick={pwa.dismissUpdateBanner}
                disabled={pwa.updating}
                aria-label={fa ? 'بستن اعلان به‌روزرسانی' : 'Dismiss update notification'}
                data-testid="pwa-update-close-btn"
                className="size-11 -mt-2 -me-2 rounded-full grid place-items-center text-[#4B6170] hover:text-[#0F273B] hover:bg-[#173B59]/8 dark:text-[#A8BDCC] dark:hover:text-white dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => void pwa.applyUpdate()}
                disabled={pwa.updating}
                data-testid="pwa-update-apply-btn"
                className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] dark:bg-[#0062CC] dark:hover:bg-[#0052AD] text-white text-[13px] font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-75"
              >
                <RefreshCw
                  className={`w-4 h-4 shrink-0 ${pwa.updating ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>
                  {pwa.updating
                    ? fa
                      ? 'در حال به‌روزرسانی...'
                      : 'Updating...'
                    : fa
                      ? 'به‌روزرسانی الان'
                      : 'Update now'}
                </span>
              </button>

              <button
                type="button"
                onClick={pwa.dismissUpdateBanner}
                disabled={pwa.updating}
                data-testid="pwa-update-later-btn"
                className="min-h-[44px] px-4 rounded-xl bg-[#173B59]/8 hover:bg-[#173B59]/14 dark:bg-white/10 dark:hover:bg-white/16 text-[#0F273B] dark:text-white text-[13px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                {fa ? 'بعداً' : 'Later'}
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (showOfflineReadyToast) {
    return (
      <div
        role="status"
        aria-live="polite"
        data-testid="pwa-offline-ready-toast"
        data-reader-chrome="hide"
        dir={fa ? 'rtl' : 'ltr'}
        className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] md:bottom-5 end-4 z-50 max-w-[calc(100vw-2rem)]"
      >
        <div className="lg-surface-elevated rounded-2xl border border-emerald-600/24 dark:border-emerald-400/28 ps-3.5 pe-1.5 py-1.5 text-[#0F273B] dark:text-white shadow-xl flex items-center gap-2">
          <CheckCircle2
            className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0"
            aria-hidden="true"
          />
          <span className="text-[12.5px] font-bold leading-snug">
            {fa ? 'آماده برای استفادهٔ آفلاین' : 'Ready to work offline'}
          </span>
          <button
            type="button"
            onClick={pwa.dismissOfflineReady}
            aria-label={fa ? 'بستن پیام آماده‌سازی آفلاین' : 'Dismiss offline ready message'}
            data-testid="pwa-offline-ready-close-btn"
            className="size-11 rounded-full grid place-items-center text-[#4B6170] hover:text-[#0F273B] hover:bg-[#173B59]/8 dark:text-[#A8BDCC] dark:hover:text-white dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return null;
};
