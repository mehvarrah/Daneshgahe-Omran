import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  detectLiquidGlassWebGLEligibility,
  scheduleIdleWebGLGlassActivation,
} from '../../platform/design/liquid_glass_policy';

const LazyWebGLGlassToaster = lazy(() =>
  import('../liquid-glass/glass-toast').then((m) => ({
    default: m.GlassToaster,
  }))
);

const toastWakeListeners = new Set<() => void>();

export interface UniversityGlassToasterProps {
  uiLang: 'fa' | 'en';
}

/**
 * Lazy-mounted verbatim MIT `GlassToaster` (bilalgursen/liquid-glass).
 * Defers chunk download and DOM measurement until first user interaction or
 * an imperative `notifyGlassToast()` call so initial paint incurs zero forced
 * reflows and zero eager WebGL chunk downloads.
 */
export const UniversityGlassToaster: React.FC<UniversityGlassToasterProps> = ({ uiLang }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!detectLiquidGlassWebGLEligibility()) return;
    const wake = () => setMounted(true);
    toastWakeListeners.add(wake);
    const cancelSchedule = scheduleIdleWebGLGlassActivation(wake, 300);
    return () => {
      toastWakeListeners.delete(wake);
      cancelSchedule();
    };
  }, []);

  if (!mounted) return null;

  return (
    <Suspense fallback={null}>
      <LazyWebGLGlassToaster
        side="bottom"
        align="end"
        gather={false}
        title={uiLang === 'fa' ? 'اعلان‌های دانشگاه عمران' : 'University Notifications'}
        labels={
          uiLang === 'fa'
            ? { less: 'نمایش کمتر', clear: 'پاک کردن' }
            : { less: 'Show less', clear: 'Clear' }
        }
      />
    </Suspense>
  );
};

/**
 * Fire a non-blocking Liquid Glass toast notification without eagerly importing the toast bundle.
 */
export function notifyGlassToast(
  message: string,
  opts?: { description?: string; variant?: 'default' | 'success' | 'error' }
): void {
  if (typeof window === 'undefined') return;
  if (!detectLiquidGlassWebGLEligibility()) return;
  toastWakeListeners.forEach((cb) => cb());
  void import('../liquid-glass/glass-toast')
    .then(({ toast }) => {
      if (opts?.variant === 'success') {
        toast.success(message, opts.description ? { description: opts.description } : undefined);
      } else if (opts?.variant === 'error') {
        toast.error(message, opts.description ? { description: opts.description } : undefined);
      } else {
        toast(message, opts?.description ? { description: opts.description } : undefined);
      }
    })
    .catch(() => {
      // Non-blocking decorative toast — fail silently on transient chunk fetch errors
    });
}
