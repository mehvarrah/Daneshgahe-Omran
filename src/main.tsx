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
import {
  applyReadingPreferences,
  readStudyPreferences,
} from './platform/preferences/study_preferences';
import './index.css';

if (typeof window !== 'undefined') {
  applyReadingPreferences(readStudyPreferences());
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
          let reloaded = false;
          const reloadOnce = () => {
            if (reloaded) return;
            reloaded = true;
            window.clearTimeout(fallbackTimer);
            navigator.serviceWorker.removeEventListener('controllerchange', reloadOnce);
            window.location.reload();
          };

          const fallbackTimer = window.setTimeout(() => {
            reloadOnce();
          }, 1800);

          navigator.serviceWorker.addEventListener('controllerchange', reloadOnce, { once: true });

          try {
            const reg = swRegistration ?? (await navigator.serviceWorker.getRegistration());
            if (reg?.waiting) {
              reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
            await updateSW(true);
            // Do NOT clear fallbackTimer here: updateSW(true) resolves immediately after
            // postMessage(SKIP_WAITING), before controllerchange fires on all browsers.
          } catch (err) {
            window.clearTimeout(fallbackTimer);
            navigator.serviceWorker.removeEventListener('controllerchange', reloadOnce);
            throw err;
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
  // The production CSP blocks inline event handlers. Promote the preload from
  // this module even if the browser finished downloading it before JS started.
  const link = document.getElementById('app-main-css') as HTMLLinkElement | null;
  if (!link || link.rel === 'stylesheet') return Promise.resolve();
  return new Promise((resolve) => {
    const finish = () => {
      window.clearTimeout(timer);
      link.removeEventListener('load', finish);
      link.removeEventListener('error', finish);
      resolve();
    };
    const timer = window.setTimeout(finish, 3000);
    link.addEventListener('load', finish);
    link.addEventListener('error', finish);
    link.rel = 'stylesheet';
    if (link.sheet) finish();
  });
}

void waitForMainStylesheet().then(() => {
  const rootEl = document.getElementById('root');
  if (!rootEl) return;
  createRoot(rootEl).render(<App />);
  (window as Window & { __OMRAN_MOUNTED__?: boolean }).__OMRAN_MOUNTED__ = true;
});
