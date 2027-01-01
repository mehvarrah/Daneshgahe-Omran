import { type ReactNode, Suspense, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Box } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { Station } from '../../lib/strength_lab/experiments';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import { ErrorBoundary } from '../ui/ErrorBoundary';

const Lab = lazyWithRetry(() => import('./StrengthLab'));
export const chapterBenches: Record<string, Station> = {
  ch01: 'shear',
  ch02: 'tension',
  ch03: 'tension',
  ch05: 'thermal',
  ch06: 'torsion',
  ch07: 'bending',
  ch08: 'bending',
  ch10: 'bending',
  ch14: 'pressure',
};

export function StrengthLabLauncher({
  lang,
  initial,
  compact,
  renderTrigger,
}: {
  lang: LangMode;
  initial?: Station;
  compact?: boolean;
  renderTrigger?: (launch: () => void) => ReactNode;
}) {
  const key = useId();
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    const back = () => setOpen(history.state?.strengthLab === key);
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, [key]);
  const ref = useRef<HTMLDialogElement>(null);
  const fa = lang !== 'en';
  const name = fa ? 'آزمایشگاه سه‌بعدی مقاومت مصالح' : '3D Mechanics of Materials Lab';
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = old;
    };
  }, [open]);
  function close() {
    setOpen(false);
    if (history.state?.strengthLab) history.back();
  }
  function launch() {
    history.pushState({ ...history.state, strengthLab: key }, '');
    setOpen(true);
  }
  return (
    <>
      {renderTrigger ? (
        renderTrigger(launch)
      ) : (
        <button
          type="button"
          data-reader-chrome="hide"
          aria-haspopup="dialog"
          data-testid="strength-lab"
          className={
            compact
              ? 'mb-2'
              : 'inline-flex items-center gap-2 rounded-2xl min-h-12 px-5 font-bold bg-[#0066D6] text-white cursor-pointer hover:bg-[#0055B3] dark:bg-[#0062CC] dark:hover:bg-[#0052AD]'
          }
          onClick={launch}
        >
          <Box size={19} aria-hidden />
          {name}
        </button>
      )}
      {open &&
        createPortal(
          <dialog
            ref={ref}
            dir={fa ? 'rtl' : 'ltr'}
            aria-label={name}
            className="fixed inset-0 m-0 p-0 w-full h-dvh max-w-none max-h-none border-0 overflow-hidden"
            onCancel={(event) => {
              if (event.target !== event.currentTarget) return;
              event.preventDefault();
              close();
            }}
          >
            <ErrorBoundary
              langMode={lang}
              onReset={close}
              fallbackTitleFa="بارگذاری آزمایشگاه ناموفق بود"
              fallbackTitleEn="Lab failed to load"
            >
              <Suspense
                fallback={
                  <button className="p-6" onClick={close}>
                    {fa ? 'آماده‌سازی آزمایشگاه… لغو' : 'Preparing lab… Cancel'}
                  </button>
                }
              >
                <Lab lang={lang} initial={initial} onClose={close} />
              </Suspense>
            </ErrorBoundary>
          </dialog>,
          document.body,
        )}
    </>
  );
}
