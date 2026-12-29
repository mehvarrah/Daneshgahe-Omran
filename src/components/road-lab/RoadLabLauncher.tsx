import { type ReactNode, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Box, X } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { MachineId } from '../../data/faculties/fac04/machines';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import './road-lab.css';

const RoadLab = lazyWithRetry(() => import('./RoadLab'));

type Props = {
  lang: LangMode;
  machine?: MachineId;
  renderTrigger?: (open: () => void) => ReactNode;
  onSelect?: (machine: MachineId) => void;
  onOpenChange?: (open: boolean) => void;
};

export function RoadLabLauncher({ lang, machine, onSelect, onOpenChange, renderTrigger }: Props) {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<MachineId>('excavator');
  const dialog = useRef<HTMLDialogElement>(null);
  const fa = lang !== 'en';
  const name = fa ? 'کارگاه سه‌بعدی ماشین‌آلات' : '3D Machinery Lab';

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node || !open) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    node.showModal();
    const back = () => {
      setOpen(false);
      onOpenChange?.(false);
    };
    window.addEventListener('popstate', back);
    return () => {
      node.close();
      window.removeEventListener('popstate', back);
      document.body.style.overflow = overflow;
    };
  }, [open, onOpenChange]);

  function close() {
    setOpen(false);
    onOpenChange?.(false);
    if (history.state?.roadLab) history.back();
  }

  function launch() {
    history.pushState({ ...history.state, roadLab: true }, '');
    setOpen(true);
    onOpenChange?.(true);
  }
  return (
    <>
      {renderTrigger ? renderTrigger(launch) : (
        <button
          className="road-launch lg:col-span-12"
          type="button"
          data-testid="road-lab-launch"
          aria-haspopup="dialog"
          onClick={launch}
        >
          <Box size={20} aria-hidden />
          {name}
        </button>
      )}
      {open &&
        createPortal(
          <dialog
            ref={dialog}
            className="road-lab"
            dir={fa ? 'rtl' : 'ltr'}
            aria-label={name}
            onCancel={(event) => {
              event.preventDefault();
              close();
            }}
          >
            <button className="rl-close" aria-label={fa ? 'بستن کارگاه' : 'Close lab'} onClick={close}>
              <X />
            </button>
            <ErrorBoundary
              langMode={lang}
              fallbackTitleFa="کارگاه بارگیری نشد"
              fallbackTitleEn="Lab failed to load"
              onReset={close}
            >
              <Suspense
                fallback={
                  <div className="rl-loading" role="status">
                    {fa ? 'آماده‌سازی کارگاه…' : 'Preparing workshop…'}
                  </div>
                }
              >
                <RoadLab lang={lang} machine={machine ?? last} onSelect={onSelect ?? setLast} />
              </Suspense>
            </ErrorBoundary>
          </dialog>,
          document.body,
        )}
    </>
  );
}
