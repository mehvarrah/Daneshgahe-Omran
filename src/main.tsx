import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { triggerStaleChunkReload } from './platform/loading/lazy_import';
import {
  PERIODIC_UPDATE_CHECK_INTERVAL_MS,
  getPWAUpdateState,
  notifyPWANeedRefresh,
  notifyPWAOfflineReady,
  primeBeforeInstallPromptCapture,
  registerPWAUpdateHandlers,
  shouldAutoCheckForUpdate,
  triggerPWACheckForUpdate,
} from './platform/pwa/pwa_state';
import './index.css';

if (typeof window !== 'undefined') {
  primeBeforeInstallPromptCapture();

  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    triggerStaleChunkReload();
  });

  if ('serviceWorker' in navigator) {
    try {
      let swRegistration: ServiceWorkerRegistration | undefined;

      const updateSW = registerSW({
        immediate: true,
        onNeedRefresh() {
          notifyPWANeedRefresh();
        },
        onOfflineReady() {
          notifyPWAOfflineReady();
        },
        onRegisteredSW(_swUrl, registration) {
          swRegistration = registration;
          if (!registration) return;

          const runAutoCheck = () => {
            if (!navigator.onLine) return;
            if (document.visibilityState === 'hidden') return;
            const { lastCheckedAt, needRefresh } = getPWAUpdateState();
            if (needRefresh) return;
            if (!shouldAutoCheckForUpdate(lastCheckedAt, Date.now())) return;
            void triggerPWACheckForUpdate();
          };

          window.setInterval(runAutoCheck, PERIODIC_UPDATE_CHECK_INTERVAL_MS);
          document.addEventListener('visibilitychange', runAutoCheck);
          window.addEventListener('online', runAutoCheck);
        },
        onRegisterError() {
          // Restricted iframes or private browsing contexts may block service workers; fail silently.
        },
      });

      registerPWAUpdateHandlers({
        applyUpdate: async () => {
          const fallbackTimer = window.setTimeout(() => {
            window.location.reload();
          }, 2500);
          try {
            await updateSW(true);
          } finally {
            window.clearTimeout(fallbackTimer);
          }
        },
        checkForUpdate: async () => {
          const reg = swRegistration ?? (await navigator.serviceWorker.getRegistration());
          if (!reg) return false;
          if (reg.waiting) return true;
          if (reg.installing) return false;
          await reg.update();
          return Boolean(reg.waiting);
        },
      });
    } catch {
      // Ignore registration failure in unsupported contexts.
    }
  }
}

function waitForMainStylesheet(): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve();
  const win = window as Window & { __OMRAN_CSS_READY__?: boolean };
  const link = document.getElementById('app-main-css') as HTMLLinkElement | null;
  if (!link || win.__OMRAN_CSS_READY__ || link.rel === 'stylesheet') {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      if (link.rel !== 'stylesheet') {
        link.rel = 'stylesheet';
      }
      resolve();
    };
    const timer = window.setTimeout(finish, 3000);
    link.addEventListener(
      'load',
      () => {
        window.clearTimeout(timer);
        finish();
      },
      { once: true }
    );
    link.addEventListener(
      'error',
      () => {
        window.clearTimeout(timer);
        finish();
      },
      { once: true }
    );
  });
}

void waitForMainStylesheet().then(() => {
  const rootEl = document.getElementById('root');
  if (!rootEl) return;
  createRoot(rootEl).render(<App />);
  (window as Window & { __OMRAN_MOUNTED__?: boolean }).__OMRAN_MOUNTED__ = true;
});
