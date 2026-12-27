import React, {
  Suspense,
  useEffect,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import {
  acquireWebGLGlassSlot,
  detectLiquidGlassWebGLEligibility,
  releaseWebGLGlassSlot,
  scheduleIdleWebGLGlassActivation,
} from '../../platform/design/liquid_glass_policy';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import type { GlassButtonSize } from '../liquid-glass/glass-button';
import { GlassErrorBoundary } from './GlassErrorBoundary';

// Lazy-load verbatim MIT GlassButton (bilalgursen/liquid-glass) only on capable GPU clients
// so SSR, mobile, and initial HTML paint remain ultra-lightweight.
const LazyWebGLGlassButton = lazyWithRetry(() =>
  import('../liquid-glass/glass-button').then((m) => ({ default: m.GlassButton }))
);

export interface UniversityGlassButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children?: ReactNode;
  /** Clear bends the backdrop behind the button; tinted takes the button's CSS bg-* colour. */
  material?: 'clear' | 'tinted';
  /** Official GlassButton heights: sm (32px), md (40px), lg (48px), xl (64px). */
  size?: GlassButtonSize;
  /** Optional leading or trailing icon element. */
  icon?: ReactNode;
  iconPosition?: 'start' | 'end';
  /** Clear glass only: backdrop tint coverage (0–1). */
  tint?: number;
  /** Hold-and-drag rubber-band pull & neighboring button liquid cohesion. Default true. */
  pull?: boolean;
  /** Label/icon swap speed ('default' | 'quick'). */
  tempo?: 'default' | 'quick';
  /** Stay on high-contrast specular CSS Liquid Glass without spawning a WebGL2 surface. */
  cssOnly?: boolean;
}

const FALLBACK_SIZES: Record<GlassButtonSize, string> = {
  sm: 'h-8 gap-1.5 px-4 text-[13px] [&_svg]:size-3.5',
  md: 'h-10 gap-2 px-5 text-sm [&_svg]:size-4',
  lg: 'h-12 gap-2 px-6 text-[15px] [&_svg]:size-[18px]',
  xl: 'h-16 gap-2.5 px-8 text-lg [&_svg]:size-5',
};

const FALLBACK_MATERIALS: Record<'clear' | 'tinted', string> = {
  clear: 'lg-btn-clear',
  tinted: 'lg-btn-tinted',
};

/**
 * Authentic Apple iOS 26 / macOS 26 Liquid Glass button powered by verbatim MIT `GlassButton`
 * (https://liquidglass.onemorethink.dev/docs/button) on capable GPU browsers, paired with a
 * pixel-matched high-contrast specular CSS Liquid Glass button for SSR, mobile, and reduced motion.
 */
export const UniversityGlassButton: React.FC<UniversityGlassButtonProps> = ({
  children,
  material = 'clear',
  size = 'md',
  icon,
  iconPosition = 'end',
  tint,
  pull = true,
  tempo = 'quick',
  cssOnly = false,
  className = '',
  type = 'button',
  onClick,
  ...rest
}) => {
  const [useWebGL, setUseWebGL] = useState(false);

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

  const corners = /(^|\s)!?rounded-/.test(className) ? '' : 'rounded-full';
  const fallbackClasses = `inline-flex shrink-0 cursor-pointer items-center justify-center ${corners} font-semibold whitespace-nowrap select-none outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 [&_svg]:shrink-0 ${FALLBACK_SIZES[size]} ${FALLBACK_MATERIALS[material]} ${className}`;

  const fallbackButton = (
    <button type={type} className={fallbackClasses} onClick={onClick} {...rest}>
      {icon && iconPosition === 'start' && icon}
      {children}
      {icon && iconPosition === 'end' && icon}
    </button>
  );

  if (!useWebGL) {
    return fallbackButton;
  }

  return (
    <GlassErrorBoundary fallback={fallbackButton}>
      <Suspense fallback={fallbackButton}>
        <LazyWebGLGlassButton
          material={material}
          size={size}
          icon={icon}
          iconPosition={iconPosition}
          tint={tint}
          pull={pull}
          tempo={tempo}
          type={type}
          className={className}
          onClick={
            onClick
              ? (e) => onClick(e as unknown as React.MouseEvent<HTMLButtonElement>)
              : undefined
          }
          {...rest}
        >
          {children}
        </LazyWebGLGlassButton>
      </Suspense>
    </GlassErrorBoundary>
  );
};
