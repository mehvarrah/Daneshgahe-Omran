import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearCapturedInstallPrompt,
  detectEmbeddedContext,
  detectIOSDevice,
  detectStandaloneMode,
  dismissPWAOfflineReady,
  dismissPWAUpdateBanner,
  getCapturedInstallPrompt,
  getPWAUpdateState,
  primeBeforeInstallPromptCapture,
  resolveInstallActionMode,
  resolveInstallPlatform,
  subscribePWAUpdateState,
  syncThemeColorMeta,
  triggerPWAApplyUpdate,
  triggerPWACheckForUpdate,
  type BeforeInstallPromptEvent,
  type InstallActionMode,
  type InstallPlatform,
  type PWAUpdateState,
} from '../../platform/pwa/pwa_state';

export interface PWAInstallContextValue {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isEmbedded: boolean;
  platform: InstallPlatform;
  actionMode: InstallActionMode;
  isOnline: boolean;
  isGuideOpen: boolean;
  needRefresh: boolean;
  bannerDismissed: boolean;
  offlineReady: boolean;
  checkingUpdate: boolean;
  updating: boolean;
  lastCheckedAt: number | null;
  install: () => Promise<boolean>;
  triggerInstallOrGuide: () => Promise<void>;
  openInstallGuide: () => void;
  closeInstallGuide: () => void;
  applyUpdate: () => Promise<void>;
  dismissUpdateBanner: () => void;
  dismissOfflineReady: () => void;
  checkForUpdate: () => Promise<boolean>;
}

const PWAInstallContext = createContext<PWAInstallContextValue | null>(null);

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

function usePWAInstallState(): PWAInstallContextValue {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() =>
    getCapturedInstallPrompt()
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(() => detectStandaloneMode());
  const [isIOS, setIsIOS] = useState<boolean>(() =>
    typeof navigator !== 'undefined'
      ? detectIOSDevice(navigator.userAgent, navigator.maxTouchPoints || 0)
      : false
  );
  const [platform, setPlatform] = useState<InstallPlatform>(() =>
    typeof navigator !== 'undefined'
      ? resolveInstallPlatform(navigator.userAgent, navigator.maxTouchPoints || 0)
      : 'desktop'
  );
  const [isEmbedded, setIsEmbedded] = useState<boolean>(() => detectEmbeddedContext());
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [updateState, setUpdateState] = useState<PWAUpdateState>(() => getPWAUpdateState());
  const isOnline = useOnlineStatus();

  useEffect(() => {
    setUpdateState(getPWAUpdateState());
    return subscribePWAUpdateState(setUpdateState);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    primeBeforeInstallPromptCapture();

    const ua = window.navigator.userAgent || '';
    const touchPoints = window.navigator.maxTouchPoints || 0;
    setIsIOS(detectIOSDevice(ua, touchPoints));
    setPlatform(resolveInstallPlatform(ua, touchPoints));
    setIsEmbedded(detectEmbeddedContext(window));
    setIsInstalled(detectStandaloneMode(window));

    const existing = getCapturedInstallPrompt();
    if (existing) {
      setDeferredPrompt(existing);
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      clearCapturedInstallPrompt();
      setDeferredPrompt(null);
      setIsInstalled(true);
      setIsGuideOpen(false);
    };

    const displayMedia =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(display-mode: standalone)')
        : null;
    const handleDisplayModeChange = () => {
      if (detectStandaloneMode(window)) {
        setIsInstalled(true);
        setDeferredPrompt(null);
        setIsGuideOpen(false);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    displayMedia?.addEventListener?.('change', handleDisplayModeChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      displayMedia?.removeEventListener?.('change', handleDisplayModeChange);
    };
  }, []);

  const install = useCallback(async (): Promise<boolean> => {
    const promptEvent = deferredPrompt ?? getCapturedInstallPrompt();
    if (!promptEvent) return false;
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      clearCapturedInstallPrompt();
      setDeferredPrompt(null);
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setIsGuideOpen(false);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [deferredPrompt]);

  const openInstallGuide = useCallback(() => {
    setIsGuideOpen(true);
  }, []);

  const closeInstallGuide = useCallback(() => {
    setIsGuideOpen(false);
  }, []);

  const triggerInstallOrGuide = useCallback(async () => {
    if (isInstalled) return;
    if (deferredPrompt ?? getCapturedInstallPrompt()) {
      await install();
      return;
    }
    setIsGuideOpen(true);
  }, [deferredPrompt, install, isInstalled]);

  const applyUpdate = useCallback(() => triggerPWAApplyUpdate(), []);
  const dismissUpdateBanner = useCallback(() => dismissPWAUpdateBanner(), []);
  const dismissOfflineReady = useCallback(() => dismissPWAOfflineReady(), []);
  const checkForUpdate = useCallback(() => triggerPWACheckForUpdate(), []);

  const actionMode = resolveInstallActionMode({
    isInstalled,
    hasDeferredPrompt: Boolean(deferredPrompt),
    isIOS,
  });

  return useMemo(
    () => ({
      isInstallable: Boolean(deferredPrompt),
      isInstalled,
      isIOS,
      isEmbedded,
      platform,
      actionMode,
      isOnline,
      isGuideOpen,
      needRefresh: updateState.needRefresh,
      bannerDismissed: updateState.bannerDismissed,
      offlineReady: updateState.offlineReady,
      checkingUpdate: updateState.checkingUpdate,
      updating: updateState.updating,
      lastCheckedAt: updateState.lastCheckedAt,
      install,
      triggerInstallOrGuide,
      openInstallGuide,
      closeInstallGuide,
      applyUpdate,
      dismissUpdateBanner,
      dismissOfflineReady,
      checkForUpdate,
    }),
    [
      actionMode,
      applyUpdate,
      checkForUpdate,
      closeInstallGuide,
      deferredPrompt,
      dismissOfflineReady,
      dismissUpdateBanner,
      install,
      isEmbedded,
      isGuideOpen,
      isIOS,
      isInstalled,
      isOnline,
      openInstallGuide,
      platform,
      triggerInstallOrGuide,
      updateState.bannerDismissed,
      updateState.checkingUpdate,
      updateState.lastCheckedAt,
      updateState.needRefresh,
      updateState.offlineReady,
      updateState.updating,
    ]
  );
}

export const PWAProvider: React.FC<{
  theme?: 'light' | 'dark';
  children: React.ReactNode;
}> = ({ theme, children }) => {
  const value = usePWAInstallState();

  useEffect(() => {
    if (theme) {
      syncThemeColorMeta(theme);
    }
  }, [theme]);

  return React.createElement(PWAInstallContext.Provider, { value }, children);
};

export function usePWAInstall(): PWAInstallContextValue {
  const ctx = useContext(PWAInstallContext);
  const fallback = usePWAInstallState();
  return ctx ?? fallback;
}

export function useOptionalPWAInstall(): PWAInstallContextValue | null {
  return useContext(PWAInstallContext);
}
