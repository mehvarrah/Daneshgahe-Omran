import React, {
  Suspense,
  useEffect,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import {
  acquireWebGLGlassSlot,
  detectLiquidGlassWebGLEligibility,
  releaseWebGLGlassSlot,
  scheduleIdleWebGLGlassActivation,
} from '../../platform/design/liquid_glass_policy';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import { GlassErrorBoundary } from './GlassErrorBoundary';

// Lazy-load verbatim MIT GlassCard (bilalgursen/liquid-glass) only on capable GPU clients.
const LazyWebGLGlassCard = lazyWithRetry(() =>
  import('../liquid-glass/glass-card').then((m) => ({ default: m.GlassCard }))
);

export interface UniversityGlassPlateProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /**
   * Clear glass tint override (0–1). Leave undefined (default) so verbatim GlassCard
   * uses its official adaptive optical profile: 0.85 crisp frosted white on Light pages
   * and 0.62 #282828 smoked obsidian with 45% white hairline rim on Dark pages.
   */
  tint?: number;
  /** Backdrop blur radius in px (verbatim GlassCard default is 3). */
  blur?: number;
  /** Set true only when animated elements move continuously behind the glass card. */
  live?: boolean;
  /** Stay on pixel-matched specular CSS frosted glass without spawning a WebGL2 surface. */
  cssOnly?: boolean;
}

/**
 * Authentic iOS 26 / macOS 26 Liquid Glass card container powered by verbatim MIT `GlassCard`
 * (https://liquidglass.onemorethink.dev/docs/card). Ideal over rich hero photography, studio
 * scenes, and vivid backgrounds while keeping 100% WCAG readability in Light & Dark modes.
 */
export const UniversityGlassPlate: React.FC<UniversityGlassPlateProps> = ({
  children,
  className = '',
  style,
  tint,
  blur = 3,
  live = false,
  cssOnly = false,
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

  const corners = /(^|\s)!?rounded-/.test(className) ? '' : 'rounded-[28px]';

  const fallbackPlate = (
    <div
      className={`lg-glass-card-fallback ${corners} ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </div>
  );

  if (!useWebGL) {
    return fallbackPlate;
  }

  return (
    <GlassErrorBoundary fallback={fallbackPlate}>
      <Suspense fallback={fallbackPlate}>
        <LazyWebGLGlassCard
          blur={blur}
          tint={tint}
          live={live}
          className={`${corners} ${className}`}
          style={style}
          {...rest}
        >
          {children}
        </LazyWebGLGlassCard>
      </Suspense>
    </GlassErrorBoundary>
  );
};
