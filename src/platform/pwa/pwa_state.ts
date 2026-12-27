export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt: () => Promise<void>;
}

export type InstallPlatform = 'ios' | 'android' | 'desktop';
export type InstallActionMode = 'installed' | 'native_prompt' | 'ios_guide' | 'manual_guide';

export interface PWAUpdateState {
  needRefresh: boolean;
  bannerDismissed: boolean;
  offlineReady: boolean;
  checkingUpdate: boolean;
  updating: boolean;
  lastCheckedAt: number | null;
}

export interface PWAUpdateHandlers {
  applyUpdate?: () => Promise<void>;
  checkForUpdate?: () => Promise<boolean>;
}

export const AUTO_UPDATE_CHECK_MIN_INTERVAL_MS = 5 * 60 * 1000;
export const PERIODIC_UPDATE_CHECK_INTERVAL_MS = 30 * 60 * 1000;

const THEME_COLOR_LIGHT = '#F4F6F8';
const THEME_COLOR_DARK = '#0B1722';

let capturedInstallPrompt: BeforeInstallPromptEvent | null = null;
let capturePrimed = false;

const INITIAL_UPDATE_STATE: PWAUpdateState = {
  needRefresh: false,
  bannerDismissed: false,
  offlineReady: false,
  checkingUpdate: false,
  updating: false,
  lastCheckedAt: null,
};

let updateState: PWAUpdateState = { ...INITIAL_UPDATE_STATE };
let updateHandlers: PWAUpdateHandlers = {};
const updateListeners = new Set<(state: PWAUpdateState) => void>();

function emitUpdateState(): void {
  const snapshot: PWAUpdateState = { ...updateState };
  for (const listener of updateListeners) {
    try {
      listener(snapshot);
    } catch {
      // Keep other subscribers isolated
    }
  }
}

export function getPWAUpdateState(): PWAUpdateState {
  return { ...updateState };
}

export function subscribePWAUpdateState(listener: (state: PWAUpdateState) => void): () => void {
  updateListeners.add(listener);
  return () => {
    updateListeners.delete(listener);
  };
}

export function registerPWAUpdateHandlers(handlers: PWAUpdateHandlers): void {
  updateHandlers = { ...updateHandlers, ...handlers };
}

export function notifyPWANeedRefresh(): void {
  updateState = {
    ...updateState,
    needRefresh: true,
    bannerDismissed: false,
    offlineReady: false,
    checkingUpdate: false,
  };
  emitUpdateState();
}

export function notifyPWAOfflineReady(): void {
  if (updateState.needRefresh) return;
  updateState = {
    ...updateState,
    offlineReady: true,
  };
  emitUpdateState();
}

export function dismissPWAUpdateBanner(): void {
  if (!updateState.needRefresh || updateState.bannerDismissed) return;
  updateState = {
    ...updateState,
    bannerDismissed: true,
  };
  emitUpdateState();
}

export function dismissPWAOfflineReady(): void {
  if (!updateState.offlineReady) return;
  updateState = {
    ...updateState,
    offlineReady: false,
  };
  emitUpdateState();
}

export async function triggerPWAApplyUpdate(): Promise<void> {
  if (updateState.updating) return;
  updateState = {
    ...updateState,
    updating: true,
  };
  emitUpdateState();

  try {
    if (updateHandlers.applyUpdate) {
      await updateHandlers.applyUpdate();
    } else if (typeof window !== 'undefined') {
      window.location.reload();
    }
  } catch {
    updateState = {
      ...updateState,
      updating: false,
    };
    emitUpdateState();
  }
}

export async function triggerPWACheckForUpdate(now: number = Date.now()): Promise<boolean> {
  if (updateState.checkingUpdate || updateState.updating) {
    return updateState.needRefresh;
  }
  updateState = {
    ...updateState,
    checkingUpdate: true,
    lastCheckedAt: now,
  };
  emitUpdateState();

  try {
    const found = updateHandlers.checkForUpdate ? await updateHandlers.checkForUpdate() : false;
    updateState = {
      ...updateState,
      checkingUpdate: false,
      lastCheckedAt: now,
      ...(found ? { needRefresh: true, bannerDismissed: false } : {}),
    };
    emitUpdateState();
    return Boolean(found || updateState.needRefresh);
  } catch {
    updateState = {
      ...updateState,
      checkingUpdate: false,
    };
    emitUpdateState();
    return updateState.needRefresh;
  }
}

export function shouldAutoCheckForUpdate(
  lastCheckedAt: number | null,
  now: number,
  minIntervalMs: number = AUTO_UPDATE_CHECK_MIN_INTERVAL_MS
): boolean {
  if (lastCheckedAt === null) return true;
  return now - lastCheckedAt >= minIntervalMs;
}

export function resetPWAUpdateStateForTests(): void {
  updateState = { ...INITIAL_UPDATE_STATE };
  updateHandlers = {};
  updateListeners.clear();
}

export function detectIOSDevice(userAgent: string, maxTouchPoints = 0): boolean {
  const ua = userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return true;
  // iPadOS 13+ reports Macintosh in UA with multi-touch support
  return /macintosh/.test(ua) && maxTouchPoints > 1;
}

export function detectAndroidDevice(userAgent: string): boolean {
  return /android/i.test(userAgent);
}

export function resolveInstallPlatform(userAgent: string, maxTouchPoints = 0): InstallPlatform {
  if (detectIOSDevice(userAgent, maxTouchPoints)) return 'ios';
  if (detectAndroidDevice(userAgent)) return 'android';
  return 'desktop';
}

export function detectStandaloneMode(
  win: Pick<Window, 'matchMedia' | 'navigator'> | undefined = typeof window !== 'undefined'
    ? window
    : undefined
): boolean {
  if (!win) return false;
  try {
    if (typeof win.matchMedia === 'function') {
      if (win.matchMedia('(display-mode: standalone)').matches) return true;
      if (win.matchMedia('(display-mode: window-controls-overlay)').matches) return true;
    }
    const nav = win.navigator as Navigator & { standalone?: boolean };
    if (nav?.standalone === true) return true;
  } catch {
    return false;
  }
  return false;
}

export function detectEmbeddedContext(
  win: { self?: unknown; top?: unknown } | undefined = typeof window !== 'undefined' ? window : undefined
): boolean {
  if (!win) return false;
  try {
    return win.self !== win.top;
  } catch {
    return true;
  }
}

export function resolveInstallActionMode(params: {
  isInstalled: boolean;
  hasDeferredPrompt: boolean;
  isIOS: boolean;
}): InstallActionMode {
  if (params.isInstalled) return 'installed';
  if (params.hasDeferredPrompt) return 'native_prompt';
  if (params.isIOS) return 'ios_guide';
  return 'manual_guide';
}

export function primeBeforeInstallPromptCapture(): void {
  if (capturePrimed || typeof window === 'undefined') return;
  capturePrimed = true;
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    capturedInstallPrompt = event as BeforeInstallPromptEvent;
  });
  window.addEventListener('appinstalled', () => {
    capturedInstallPrompt = null;
  });
}

export function getCapturedInstallPrompt(): BeforeInstallPromptEvent | null {
  return capturedInstallPrompt;
}

export function clearCapturedInstallPrompt(): void {
  capturedInstallPrompt = null;
}

export function syncThemeColorMeta(theme: 'light' | 'dark'): void {
  if (typeof document === 'undefined') return;
  const color = theme === 'dark' ? THEME_COLOR_DARK : THEME_COLOR_LIGHT;
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }
  meta.content = color;
}
