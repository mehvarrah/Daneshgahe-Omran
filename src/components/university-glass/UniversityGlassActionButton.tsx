import React, {
  Suspense,
  useEffect,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { ArrowLeft, ArrowRight, Check, Loader2 } from 'lucide-react';
import {
  acquireWebGLGlassSlot,
  detectLiquidGlassWebGLEligibility,
  releaseWebGLGlassSlot,
  scheduleIdleWebGLGlassActivation,
} from '../../platform/design/liquid_glass_policy';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import type { GlassActionSweep } from '../liquid-glass/glass-action-button';
import type { GlassButtonSize } from '../liquid-glass/glass-button';
import { GlassErrorBoundary } from './GlassErrorBoundary';

const LazyWebGLGlassActionButton = lazyWithRetry(() =>
  import('../liquid-glass/glass-action-button').then((m) => ({
    default: m.GlassActionButton,
  }))
);

export interface UniversityGlassActionButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'onClick'> {
  children: ReactNode;
  onAction: () => unknown;
  pendingLabel?: ReactNode;
  successLabel?: ReactNode;
  resetAfter?: number;
  material?: 'clear' | 'tinted';
  size?: GlassButtonSize;
  sweep?: boolean | GlassActionSweep;
  isRtl?: boolean;
  cssOnly?: boolean;
}

const FALLBACK_SIZES: Record<GlassButtonSize, string> = {
  sm: 'h-8 gap-1.5 px-4 text-[13px]',
  md: 'h-10 gap-2 px-5 text-sm',
  lg: 'h-12 gap-2.5 px-6 text-[15px]',
  xl: 'h-16 gap-3 px-8 text-lg',
};

/**
 * Lazy-loaded wrapper around verbatim MIT `GlassActionButton` (bilalgursen/liquid-glass).
 * Keeps initial HTML paint free of eager WebGL / glass-sweep bundle preloads, while providing
 * full-width-consistent alignment on mobile and liquid droplet merging on capable desktop GPUs.
 */
export const UniversityGlassActionButton: React.FC<UniversityGlassActionButtonProps> = ({
  children,
  onAction,
  pendingLabel,
  successLabel,
  resetAfter = 2200,
  material = 'tinted',
  size = 'lg',
  sweep,
  isRtl = false,
  cssOnly = false,
  className = '',
  disabled,
  ...rest
}) => {
  const [useWebGL, setUseWebGL] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'pending' | 'success'>('idle');

  useEffect(() => {
    if (cssOnly) {
      setUseWebGL(false);
      return;
    }
    if (!detectLiquidGlassWebGLEligibility()) return;
    let acquired = false;
    const cancelSchedule = scheduleIdleWebGLGlassActivation(() => {
      if (!acquireWebGLGlassSlot()) return;
      acquired = true;
      setUseWebGL(true);
    });
    return () => {
      cancelSchedule();
      if (acquired) {
        releaseWebGLGlassSlot();
      }
      setUseWebGL(false);
    };
  }, [cssOnly]);

  const handleFallbackClick = async () => {
    if (phase !== 'idle' || disabled) return;
    setPhase('pending');
    try {
      await Promise.resolve(onAction());
      setPhase('success');
      if (sweep && typeof sweep === 'object' && sweep.change) {
        sweep.change();
      }
      if (resetAfter > 0) {
        window.setTimeout(() => setPhase('idle'), resetAfter);
      }
    } catch {
      setPhase('idle');
    }
  };

  const materialCls = material === 'tinted' ? 'lg-btn-tinted' : 'lg-btn-clear';
  const fallbackButton = (
    <button
      type="button"
      disabled={disabled || phase === 'pending'}
      onClick={handleFallbackClick}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-bold whitespace-nowrap select-none outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65 ${FALLBACK_SIZES[size]} ${materialCls} ${className}`}
      {...rest}
    >
      <span>
        {phase === 'pending' && pendingLabel
          ? pendingLabel
          : phase === 'success' && successLabel
          ? successLabel
          : children}
      </span>
      <span className="inline-flex items-center justify-center shrink-0">
        {phase === 'pending' ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : phase === 'success' ? (
          <Check className="w-4 h-4" />
        ) : isRtl ? (
          <ArrowLeft className="w-4 h-4" />
        ) : (
          <ArrowRight className="w-4 h-4" />
        )}
      </span>
    </button>
  );

  if (!useWebGL) {
    return fallbackButton;
  }

  return (
    <GlassErrorBoundary fallback={fallbackButton}>
      <Suspense fallback={fallbackButton}>
        <LazyWebGLGlassActionButton
          dir="ltr"
          size={size === 'xl' ? 'lg' : size}
          material={material}
          pendingLabel={pendingLabel}
          successLabel={successLabel}
          resetAfter={resetAfter}
          onAction={onAction}
          sweep={sweep}
          disabled={disabled}
          className={className}
          {...rest}
        >
          {children}
        </LazyWebGLGlassActionButton>
      </Suspense>
    </GlassErrorBoundary>
  );
};
