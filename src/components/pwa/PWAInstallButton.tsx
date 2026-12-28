import React, { useEffect, useRef } from 'react';
import {
  CheckCircle2,
  Download,
  Monitor,
  RefreshCw,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { UniversityGlassButton } from '../university-glass';
import { useOptionalPWAInstall } from './usePWAInstall';

export interface PWAInstallButtonProps {
  langMode?: LangMode;
  uiLang?: 'fa' | 'en';
  variant?: 'header' | 'journey_header' | 'mobile_sheet' | 'footer';
  onAfterTrigger?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  langMode,
  uiLang,
  variant = 'header',
  onAfterTrigger,
}) => {
  const pwa = useOptionalPWAInstall();
  if (!pwa) {
    return null;
  }

  const fa = uiLang ? uiLang === 'fa' : langMode !== 'en';
  const isJourney = variant === 'journey_header';

  if (pwa.needRefresh) {
    const handleUpdateClick = () => {
      void pwa.applyUpdate();
      onAfterTrigger?.();
    };

    if (variant === 'mobile_sheet') {
      return (
        <div className="mt-2 mx-2 pt-3 border-t border-[#173B59]/10 dark:border-white/15">
          <button
            type="button"
            onClick={handleUpdateClick}
            disabled={pwa.updating}
            data-testid="pwa-update-mobile-sheet"
            className="w-full min-h-[52px] px-3.5 py-2.5 rounded-2xl flex items-center gap-3 text-start bg-[#0066D6]/12 hover:bg-[#0066D6]/18 dark:bg-[#0A84FF]/20 dark:hover:bg-[#0A84FF]/28 border border-[#0066D6]/28 dark:border-[#7CC4FF]/34 transition-colors cursor-pointer disabled:opacity-70"
          >
            <span className="size-10 rounded-xl bg-[#0066D6] dark:bg-[#0062CC] text-white grid place-items-center shrink-0 shadow-xs">
              <RefreshCw
                className={`w-4.5 h-4.5 ${pwa.updating ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-bold text-[#0F273B] dark:text-white leading-snug">
                {pwa.updating
                  ? fa
                    ? 'در حال به‌روزرسانی برنامه...'
                    : 'Updating app...'
                  : fa
                    ? 'به‌روزرسانی به نسخهٔ جدید'
                    : 'Update to New Version'}
              </span>
              <span className="block text-[11.5px] text-[#4B6170] dark:text-[#B2C9DB] leading-snug mt-0.5">
                {fa
                  ? 'نسخهٔ جدید دانشگاه عمران آماده است — برای اعمال بزنید'
                  : 'A fresh version is ready — tap to reload'}
              </span>
            </span>
          </button>
        </div>
      );
    }

    if (variant === 'footer') {
      return (
        <UniversityGlassButton
          size="sm"
          material="tinted"
          cssOnly
          tint={0.52}
          onClick={handleUpdateClick}
          disabled={pwa.updating}
          data-testid="pwa-update-footer"
          icon={
            <RefreshCw
              className={`w-3.5 h-3.5 text-white ${pwa.updating ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          }
          iconPosition="start"
          className="bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] dark:text-white font-bold"
          aria-label={fa ? 'به‌روزرسانی به نسخهٔ جدید برنامه' : 'Update to new version'}
        >
          {pwa.updating
            ? fa
              ? 'به‌روزرسانی...'
              : 'Updating...'
            : fa
              ? 'نسخهٔ جدید'
              : 'Update App'}
        </UniversityGlassButton>
      );
    }

    const updateAria = fa
      ? 'نسخهٔ جدید آماده است — برای به‌روزرسانی کلیک کنید'
      : 'New version available — click to update';

    return (
      <UniversityGlassButton
        size="md"
        material="tinted"
        cssOnly
        tint={0.54}
        onClick={handleUpdateClick}
        disabled={pwa.updating}
        data-testid={isJourney ? 'journey-pwa-update-btn' : 'header-pwa-update-btn'}
        aria-label={updateAria}
        title={updateAria}
        className={`relative min-w-11 ${isJourney ? '!h-11 md:!h-10' : 'min-h-[44px]'} !px-0 sm:w-auto sm:!px-3.5 bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] dark:text-white font-bold`}
        icon={
          <span className="relative inline-flex items-center justify-center">
            <RefreshCw
              className={`w-4 h-4 text-white ${pwa.updating ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span
              className="absolute -top-1 -end-1 size-2 rounded-full bg-emerald-300 ring-1 ring-[#0066D6] dark:ring-[#0A84FF]"
              aria-hidden="true"
            />
          </span>
        }
        iconPosition="start"
      >
        <span className="hidden sm:inline">
          {pwa.updating ? (fa ? 'آپدیت...' : 'Updating...') : fa ? 'آپدیت' : 'Update'}
        </span>
      </UniversityGlassButton>
    );
  }

  if (pwa.isInstalled) {
    return null;
  }

  const { isInstallable, isIOS, triggerInstallOrGuide } = pwa;

  const handleClick = () => {
    void triggerInstallOrGuide();
    onAfterTrigger?.();
  };

  if (variant === 'mobile_sheet') {
    const title = isInstallable
      ? fa
        ? 'نصب اپلیکیشن دانشگاه عمران'
        : 'Install Civil Eng. University'
      : isIOS
        ? fa
          ? 'نصب روی آیفون و آیپد (PWA)'
          : 'Install on iPhone / iPad (PWA)'
        : fa
          ? 'نصب نسخهٔ اپلیکیشن (PWA)'
          : 'Install App (PWA)';

    const subtitle = isInstallable
      ? fa
        ? 'اجرای تمام‌صفحه، آیکون صفحهٔ اصلی و دسترسی آفلاین'
        : 'Full-screen launch, home screen icon & offline access'
      : isIOS
        ? fa
          ? 'راهنمای افزودن به صفحهٔ اصلی در Safari'
          : 'Safari Add to Home Screen guide'
        : fa
          ? 'دسترسی سریع، تمام‌صفحه و آفلاین روی موبایل و دسکتاپ'
          : 'Fast full-screen & offline app on mobile and desktop';

    return (
      <div className="mt-2 mx-2 pt-3 border-t border-[#173B59]/10 dark:border-white/15">
        <button
          type="button"
          onClick={handleClick}
          data-testid="pwa-install-mobile-sheet"
          className="w-full min-h-[52px] px-3.5 py-2.5 rounded-2xl flex items-center gap-3 text-start bg-[#007AFF]/10 hover:bg-[#007AFF]/16 dark:bg-[#3291FF]/16 dark:hover:bg-[#3291FF]/24 border border-[#007AFF]/22 dark:border-[#7CC4FF]/28 transition-colors cursor-pointer"
        >
          <span className="size-10 rounded-xl bg-[#0066D6] dark:bg-[#0062CC] text-white grid place-items-center shrink-0 shadow-xs">
            <Download className="w-4.5 h-4.5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13.5px] font-bold text-[#0F273B] dark:text-white leading-snug">
              {title}
            </span>
            <span className="block text-[11.5px] text-[#4B6170] dark:text-[#B2C9DB] leading-snug mt-0.5">
              {subtitle}
            </span>
          </span>
        </button>
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <UniversityGlassButton
        size="sm"
        material={isInstallable ? 'tinted' : 'clear'}
        cssOnly
        tint={isInstallable ? 0.5 : 0.34}
        onClick={handleClick}
        data-testid="pwa-install-footer"
        icon={
          <Download
            className={`w-3.5 h-3.5 ${
              isInstallable
                ? 'text-white'
                : 'text-[#0066D6] dark:text-[#7CC4FF]'
            }`}
            aria-hidden="true"
          />
        }
        iconPosition="start"
        className={
          isInstallable
            ? 'bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] dark:text-white font-bold'
            : 'text-[#0F273B] dark:text-white font-semibold'
        }
        aria-label={fa ? 'نصب اپلیکیشن دانشگاه عمران (PWA)' : 'Install app (PWA)'}
      >
        {fa ? 'نصب اپ' : 'Install App'}
      </UniversityGlassButton>
    );
  }

  // 'header' or 'journey_header'
  const label = isInstallable
    ? fa
      ? 'نصب اپ'
      : 'Install'
    : fa
      ? 'نصب'
      : 'Install';

  const ariaLabel = isInstallable
    ? fa
      ? 'نصب اپلیکیشن دانشگاه عمران'
      : 'Install Civil Engineering University App'
    : isIOS
      ? fa
        ? 'راهنمای نصب اپلیکیشن در iOS'
        : 'Install app on iOS'
      : fa
        ? 'نصب اپلیکیشن (PWA)'
        : 'Install app (PWA)';

  return (
    <UniversityGlassButton
      size="md"
      material={isInstallable ? 'tinted' : 'clear'}
      cssOnly
      tint={isInstallable ? 0.52 : 0.35}
      onClick={handleClick}
      data-testid={isJourney ? 'journey-pwa-install-btn' : 'header-pwa-install-btn'}
      aria-label={ariaLabel}
      title={ariaLabel}
      className={
        isInstallable
          ? `min-w-11 ${isJourney ? '!h-11 md:!h-10' : 'min-h-[44px]'} !px-0 xl:w-auto xl:!px-3.5 bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] dark:text-white font-bold`
          : `w-11 ${isJourney ? '!h-11 md:w-10 md:!h-10' : 'min-h-[44px]'} !px-0 2xl:w-auto 2xl:!px-3.5 font-semibold text-[#0F273B] dark:text-white`
      }
      icon={
        <Download
          className={`w-4 h-4 ${
            isInstallable ? 'text-white' : 'text-[#0066D6] dark:text-[#7CC4FF]'
          }`}
          aria-hidden="true"
        />
      }
      iconPosition="start"
    >
      <span className={isInstallable ? 'hidden xl:inline' : 'hidden 2xl:inline'}>
        {label}
      </span>
    </UniversityGlassButton>
  );
};

export const PWAInstallGuideDialog: React.FC<{
  langMode: LangMode;
}> = ({ langMode }) => {
  const pwa = useOptionalPWAInstall();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = Boolean(pwa?.isGuideOpen);
  const fa = langMode !== 'en';

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (isOpen) {
      if (!el.open) el.showModal();
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        if (el.open) el.close();
        document.body.style.overflow = prevOverflow;
      };
    }
    if (el.open) el.close();
  }, [isOpen]);

  if (!pwa || !isOpen) {
    return null;
  }

  const { isInstallable, isIOS, isEmbedded, platform, install, closeInstallGuide } = pwa;

  return (
    <dialog
      ref={dialogRef}
      data-testid="pwa-install-dialog"
      dir={fa ? 'rtl' : 'ltr'}
      aria-labelledby="pwa-install-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        closeInstallGuide();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeInstallGuide();
      }}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-transparent open:flex items-center justify-center p-4 backdrop:bg-[#0C2133]/55 backdrop:backdrop-blur-xs z-50"
    >
      <div className="lg-surface-elevated w-full max-w-md rounded-[26px] border border-[#173B59]/14 dark:border-white/16 text-[#0F273B] dark:text-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-4 border-b border-[#173B59]/10 dark:border-white/12">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt=""
              width={44}
              height={44}
              className="w-11 h-11 rounded-2xl object-cover ring-1 ring-[#173B59]/15 dark:ring-white/20 shadow-xs shrink-0"
            />
            <div className="min-w-0">
              <h2 id="pwa-install-dialog-title" className="text-base font-extrabold leading-snug truncate">
                {fa ? 'نصب اپلیکیشن دانشگاه عمران' : 'Install Civil Eng. University'}
              </h2>
              <p className="text-xs text-[#4B6170] dark:text-[#A8BDCC] mt-0.5">
                {fa ? 'نسخهٔ وب‌اپلیکیشن پیشرونده (PWA)' : 'Progressive Web App (PWA)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeInstallGuide}
            aria-label={fa ? 'بستن پنجره نصب' : 'Close install dialog'}
            className="lg-btn-clear size-11 rounded-full grid place-items-center shrink-0 cursor-pointer"
          >
            <X className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-4 text-sm">
          {/* Capabilities */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-[#007AFF]/7 dark:bg-white/6 border border-[#173B59]/8 dark:border-white/10 p-2.5">
              <Smartphone className="w-4 h-4 mx-auto text-[#0066D6] dark:text-[#7CC4FF] mb-1" aria-hidden="true" />
              <span className="block text-[11.5px] font-semibold leading-tight">
                {fa ? 'اجرای تمام‌صفحه' : 'Full Screen'}
              </span>
            </div>
            <div className="rounded-xl bg-[#007AFF]/7 dark:bg-white/6 border border-[#173B59]/8 dark:border-white/10 p-2.5">
              <WifiOff className="w-4 h-4 mx-auto text-[#0066D6] dark:text-[#7CC4FF] mb-1" aria-hidden="true" />
              <span className="block text-[11.5px] font-semibold leading-tight">
                {fa ? 'دسترسی آفلاین' : 'Offline Ready'}
              </span>
            </div>
            <div className="rounded-xl bg-[#007AFF]/7 dark:bg-white/6 border border-[#173B59]/8 dark:border-white/10 p-2.5">
              <CheckCircle2 className="w-4 h-4 mx-auto text-[#0066D6] dark:text-[#7CC4FF] mb-1" aria-hidden="true" />
              <span className="block text-[11.5px] font-semibold leading-tight">
                {fa ? 'بدون نیاز به استور' : 'Instant Update'}
              </span>
            </div>
          </div>

          {isInstallable ? (
            <div className="rounded-2xl bg-[#EBF5FF] dark:bg-[#0A84FF]/14 border border-[#007AFF]/25 p-4 space-y-3">
              <p className="text-[13px] leading-relaxed text-[#173B59] dark:text-[#DBEAFE]">
                {fa
                  ? 'مرورگر شما آمادهٔ نصب مستقیم است. با یک کلیک آیکون دانشگاه عمران به صفحهٔ اصلی اضافه می‌شود.'
                  : 'Your browser is ready for direct installation. Tap below to add Civil Engineering University to your home screen.'}
              </p>
              <button
                type="button"
                onClick={() => void install()}
                data-testid="pwa-dialog-native-install-btn"
                className="w-full min-h-[44px] rounded-xl bg-[#0066D6] hover:bg-[#0055B3] dark:bg-[#0062CC] dark:hover:bg-[#0052AD] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{fa ? 'نصب مستقیم اپلیکیشن' : 'Install App Now'}</span>
              </button>
            </div>
          ) : isIOS ? (
            <div className="rounded-2xl bg-[#F4F8FC] dark:bg-white/6 border border-[#173B59]/12 dark:border-white/12 p-4 space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-[13.5px] text-[#0F273B] dark:text-white">
                <Share className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF]" aria-hidden="true" />
                <span>{fa ? 'راهنمای نصب در آیفون و آیپد (Safari)' : 'Install on iPhone / iPad (Safari)'}</span>
              </div>
              <ol className="space-y-2 text-[13px] text-[#354C5E] dark:text-[#C5D6E3] leading-relaxed list-decimal ps-5">
                <li>
                  {fa ? (
                    <>
                      در نوار پایین مرورگر <strong>Safari</strong> روی دکمهٔ <strong>اشتراک‌گذاری (Share)</strong> بزنید.
                    </>
                  ) : (
                    <>
                      Tap the <strong>Share</strong> button in the Safari toolbar.
                    </>
                  )}
                </li>
                <li>
                  {fa ? (
                    <>
                      به پایین بروید و گزینهٔ <strong>Add to Home Screen</strong> (افزودن به صفحهٔ اصلی) را انتخاب کنید.
                    </>
                  ) : (
                    <>
                      Scroll down and tap <strong>Add to Home Screen</strong>.
                    </>
                  )}
                </li>
                <li>
                  {fa ? (
                    <>
                      در بالا روی <strong>Add</strong> بزنید تا آیکون دانشگاه عمران نصب شود.
                    </>
                  ) : (
                    <>
                      Tap <strong>Add</strong> in the top corner to finish installing.
                    </>
                  )}
                </li>
              </ol>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#F4F8FC] dark:bg-white/6 border border-[#173B59]/12 dark:border-white/12 p-4 space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-[13.5px] text-[#0F273B] dark:text-white">
                {platform === 'android' ? (
                  <Smartphone className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF]" aria-hidden="true" />
                ) : (
                  <Monitor className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF]" aria-hidden="true" />
                )}
                <span>
                  {platform === 'android'
                    ? fa
                      ? 'راهنمای نصب در اندروید (Chrome / Edge)'
                      : 'Install on Android (Chrome / Edge)'
                    : fa
                      ? 'راهنمای نصب روی دسکتاپ (Chrome / Edge / Safari)'
                      : 'Install on Desktop (Chrome / Edge / Safari)'}
                </span>
              </div>
              <ol className="space-y-2 text-[13px] text-[#354C5E] dark:text-[#C5D6E3] leading-relaxed list-decimal ps-5">
                {isEmbedded && (
                  <li>
                    {fa
                      ? 'ابتدا سایت را در یک تب مستقل مرورگر باز کنید (مرورگرها اجازهٔ نصب مستقیم داخل پنجرهٔ پیش‌نمایش را نمی‌دهند).'
                      : 'First open the site in its own browser tab (browsers restrict direct PWA install inside embedded preview frames).'}
                  </li>
                )}
                {platform === 'android' ? (
                  <>
                    <li>
                      {fa ? (
                        <>
                          منوی سه‌نقطهٔ مرورگر (<strong>⋮</strong>) را باز کنید.
                        </>
                      ) : (
                        <>
                          Open the browser menu (<strong>⋮</strong>) in the top corner.
                        </>
                      )}
                    </li>
                    <li>
                      {fa ? (
                        <>
                          گزینهٔ <strong>Install app</strong> یا <strong>افزودن به صفحهٔ اصلی</strong> را لمس کنید.
                        </>
                      ) : (
                        <>
                          Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                        </>
                      )}
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      {fa ? (
                        <>
                          در نوار آدرس Chrome یا Edge روی آیکون <strong>نصب (Install)</strong> کلیک کنید، یا در Safari macOS از منوی <strong>File → Add to Dock</strong> استفاده کنید.
                        </>
                      ) : (
                        <>
                          Click the <strong>Install</strong> icon in the Chrome/Edge address bar, or choose <strong>File → Add to Dock</strong> in Safari on macOS.
                        </>
                      )}
                    </li>
                    <li>
                      {fa
                        ? 'گزینهٔ Install را تأیید کنید تا برنامه با پنجرهٔ مستقل اجرا شود.'
                        : 'Confirm Install to launch the university in its own standalone app window.'}
                    </li>
                  </>
                )}
              </ol>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 pb-5 pt-1">
          <button
            type="button"
            onClick={closeInstallGuide}
            className="w-full min-h-[44px] rounded-xl bg-[#173B59]/8 hover:bg-[#173B59]/14 dark:bg-white/10 dark:hover:bg-white/16 text-[#0F273B] dark:text-white text-sm font-bold transition-colors cursor-pointer"
          >
            {fa ? 'متوجه شدم' : 'Got it'}
          </button>
        </div>
      </div>
    </dialog>
  );
};
