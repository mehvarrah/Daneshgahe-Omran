import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { FlaskConical } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import './launcher.css';

const AsphaltLab = lazyWithRetry(() => import('./AsphaltLab'));

export function AsphaltLabLauncher({ lang, onOpenLesson, renderTrigger }: {
  lang: LangMode;
  onOpenLesson?: (id: string) => void;
  renderTrigger?: (launch: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pending = useRef<string | null>(null);
  const fa = lang !== 'en';
  useEffect(() => {
    if (!open) return;
    function restore() {
      setOpen(false);
      if (pending.current) onOpenLesson?.(pending.current);
      pending.current = null;
    }
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [open, onOpenLesson]);
  function launch() {
    history.pushState({ ...history.state, asphaltLab: true }, '');
    setOpen(true);
  }
  function close() {
    if (history.state?.asphaltLab) history.back();
    else setOpen(false);
  }
  return <>
    {renderTrigger ? renderTrigger(launch) :
      <button type="button" className="ap-launch ap-compact" aria-haspopup="dialog"
        data-reader-chrome="hide" data-testid="asphalt-lab-launch" onClick={launch}>
        <FlaskConical size={20} aria-hidden/>
        <span>{fa ? 'آزمایشگاه سه‌بعدی آسفالت' : '3D Asphalt Lab'}</span>
      </button>}
    {open && <ErrorBoundary langMode={lang} onReset={close}
      fallbackTitleFa="آزمایشگاه آسفالت بارگیری نشد" fallbackTitleEn="Asphalt lab failed to load">
      <Suspense fallback={<span role="status">{fa ? 'آماده‌سازی آزمایشگاه…' : 'Preparing lab…'}</span>}>
        <AsphaltLab lang={lang} onClose={close}
          onOpenLesson={onOpenLesson && (id => { pending.current = id; })}/>
      </Suspense>
    </ErrorBoundary>}
  </>;
}
