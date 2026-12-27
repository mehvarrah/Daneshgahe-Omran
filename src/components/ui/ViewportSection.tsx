import React, { useEffect, useRef, useState } from 'react';
import { observeOnceNearViewport } from '../../platform/webgl/viewport_observer';

interface ViewportSectionProps {
  children: React.ReactNode;
  /** Resets deferred state when switching to a different lesson or topic */
  resetKey?: string | number;
  /** Reserved minimum height (px) before mount to prevent layout shift */
  minHeight?: number;
  /** Distance ahead of viewport to mount seamlessly before the user arrives */
  rootMargin?: string;
  /** Force immediate mount (e.g. when user jumps directly to section) */
  forceVisible?: boolean;
  /** Optional, stable focus target even before the contents load. */
  id?: string;
  className?: string;
}

/**
 * Progressively mounts heavy below-the-fold educational sections (worked
 * examples, quiz banks, interactive labs, formula tables) using a shared
 * IntersectionObserver, latching mounted state so user inputs/answers are
 * never lost on scroll-away, while applying CSS `content-visibility: auto`.
 */
export const ViewportSection: React.FC<ViewportSectionProps> = ({
  children,
  resetKey,
  minHeight = 220,
  rootMargin = '500px 0px',
  forceVisible = false,
  id,
  className = '',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState<boolean>(forceVisible);
  const prevResetKeyRef = useRef(resetKey);

  // Reset mounted flag synchronously in state when switching lesson/topic
  if (prevResetKeyRef.current !== resetKey) {
    prevResetKeyRef.current = resetKey;
    if (!forceVisible && mounted) {
      setMounted(false);
    }
  }

  useEffect(() => {
    if (forceVisible) {
      setMounted(true);
      return;
    }
    if (mounted) return;
    const el = hostRef.current;
    if (!el) return;
    return observeOnceNearViewport(el, () => setMounted(true), rootMargin);
  }, [forceVisible, mounted, resetKey, rootMargin]);

  return (
    <div
      ref={hostRef}
      id={id}
      tabIndex={id ? -1 : undefined}
      data-viewport-section={mounted ? 'mounted' : 'deferred'}
      className={`${mounted ? 'uni-deferred-section' : ''} ${className}`.trim()}
      style={!mounted ? { minHeight: `${minHeight}px` } : undefined}
    >
      {mounted ? (
        children
      ) : (
        <div
          aria-hidden="true"
          className="rounded-2xl border border-[#647783]/15 dark:border-[#243B4E]/60 bg-white/60 dark:bg-[#122333]/50 p-6 space-y-3"
          style={{ minHeight: `${minHeight}px` }}
        >
          <div className="h-4 w-44 rounded bg-slate-200/80 dark:bg-slate-800/80" />
          <div className="h-3 w-full max-w-2xl rounded bg-slate-100 dark:bg-slate-800/60" />
          <div className="h-3 w-4/5 max-w-xl rounded bg-slate-100 dark:bg-slate-800/60" />
        </div>
      )}
    </div>
  );
};
