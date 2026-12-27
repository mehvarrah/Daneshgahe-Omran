import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { triggerStaleChunkReload } from './platform/loading/lazy_import';
import './index.css';

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    triggerStaleChunkReload();
  });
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
