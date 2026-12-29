import { type ReactNode, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Box, X } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import './launcher.css';

const Lab = lazyWithRetry(() => import('./PlantLab'));

export function PlantLauncher({ lang, compact = false, renderTrigger }: {
  lang: LangMode;
  compact?: boolean;
  renderTrigger?: (open: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const fa = lang !== 'en';
  const name = fa ? 'کارخانهٔ سه‌بعدی آسفالت' : '3D Asphalt Plant';
  useLayoutEffect(() => {
    if (!open || !ref.current) return;
    const dialog = ref.current,
      overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    const back = () => setOpen(false);
    window.addEventListener('popstate', back);
    return () => {
      window.removeEventListener('popstate', back);
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, [open]);
  function close() {
    setOpen(false);
    if (history.state?.asphaltPlant) history.back();
  }
  function launch() {
    history.pushState({ ...history.state, asphaltPlant: true }, '');
    setOpen(true);
  }
  return (
    <>
      {renderTrigger ? renderTrigger(launch) : (
        <button
          type="button"
          className={'ap-launch' + (compact ? ' ap-compact' : '')}
          aria-haspopup="dialog"
          data-reader-chrome="hide"
          data-testid="asphalt-plant"
          onClick={launch}
        >
          <Box size={21} aria-hidden />
          <span>
            {name}
            {!compact && (
              <small>
                {fa ? 'تور تعاملی از سنگدانه تا بارگیری' : 'Interactive tour from aggregate to loadout'}
              </small>
            )}
          </span>
          {!compact && (
            <svg viewBox="0 0 106 76" width="106" height="76" aria-hidden="true">
              <path fill="#C5E7FF" d="M7 25h8v45H7zm11 12h16v33H18z" />
              <path stroke="#FA8750" strokeWidth="5" d="M7 27h8M7 37h8" />
              <path fill="#98d4fa" d="M34 14h7v53h-7zM84 26q7-6 14 0v38H84z" />
              <path
                stroke="#9CCDF6"
                strokeWidth="3"
                fill="none"
                d="M40 23l10 5m10 20H32L17 61M50 30v44m24-49v49m3-34h13"
              />
              <path fill="#EDF8FF" d="M44 16h34v20l-8 9H52l-8-9zM50 46h22v7H50z" />
              <path stroke="#1973c7" strokeWidth="2" d="M55 22v18m11-18v18" />
              <path fill="#FFB63D" d="M42 12h38v10H42zM44 42h34v5H44zM51 58h25v8H54zm26 1h9l5 8v3H77z" />
              <path stroke="#cbecff" strokeWidth="3" d="M0 72h106" />
              <g fill="#092b5a">
                <circle cx="59" cy="69" r="4" />
                <circle cx="70" cy="69" r="4" />
                <circle cx="85" cy="69" r="4" />
              </g>
            </svg>
          )}
        </button>
      )}
      {open &&
        createPortal(
          <dialog
            ref={ref}
            dir={fa ? 'rtl' : 'ltr'}
            aria-label={name}
            className="ap-dialog"
            onCancel={(e) => {
              e.preventDefault();
              close();
            }}
          >
            <header className="ap-header">
              <span>
                <Box size={20} />
                {name}
              </span>
              <button type="button" aria-label={fa ? 'بستن کارخانه' : 'Close plant'} onClick={close}>
                <X size={21} />
              </button>
            </header>
            <ErrorBoundary
              langMode={lang}
              onReset={close}
              fallbackTitleFa="کارخانه بارگیری نشد"
              fallbackTitleEn="Plant failed to load"
            >
              <Suspense
                fallback={
                  <div className="ap-load" role="status">
                    {fa ? 'در حال ساخت کارخانه…' : 'Building the plant…'}
                  </div>
                }
              >
                <Lab lang={lang} />
              </Suspense>
            </ErrorBoundary>
          </dialog>,
          document.body,
        )}
    </>
  );
}
