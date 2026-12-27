import React, { Suspense, useEffect, useState, type ReactNode } from 'react';
import {
  acquireWebGLGlassSlot,
  detectLiquidGlassWebGLEligibility,
  releaseWebGLGlassSlot,
  scheduleIdleWebGLGlassActivation,
} from '../../platform/design/liquid_glass_policy';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import type { GlassTabOption } from '../liquid-glass/glass-tabs';
import { GlassErrorBoundary } from './GlassErrorBoundary';

// Lazy-load verbatim MIT GlassTabs (GlassLens + @ui-sdk/react) only on capable GPU clients.
const LazyWebGLGlassTabs = lazyWithRetry(() =>
  import('../liquid-glass/glass-tabs').then((m) => ({ default: m.GlassTabs }))
);

export interface UniversityGlassTabItem<T extends string> {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  title?: string;
  'aria-label'?: string;
  onPrefetch?: () => void;
}

export interface UniversityGlassTabsProps<T extends string> {
  options: readonly UniversityGlassTabItem<T>[];
  value: T | null;
  onValueChange: (value: T) => void;
  'aria-label': string;
  size?: 'sm' | 'md' | 'lg';
  highlightClassName?: string;
  className?: string;
  cssOnly?: boolean;
}

const FALLBACK_ITEM_SIZES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-7 px-3 text-xs gap-1.5 [&_svg]:size-3.5',
  md: 'h-8 px-3.5 text-[13px] gap-1.5 [&_svg]:size-4',
  lg: 'h-10 px-4 text-sm gap-2 [&_svg]:size-4',
};

/**
 * Sliding Liquid Glass segmented control powered by verbatim MIT `GlassTabs` (`GlassLens`)
 * from bilalgursen/liquid-glass. Automatically re-anchors its WebGL2 lens whenever RTL/LTR
 * direction changes so bilingual FA/EN switching never misaligns the active glass capsule.
 */
export function UniversityGlassTabs<T extends string>({
  options,
  value,
  onValueChange,
  'aria-label': ariaLabel,
  size = 'md',
  highlightClassName = 'bg-white shadow-xs dark:bg-white/18',
  className = '',
  cssOnly = false,
}: UniversityGlassTabsProps<T>) {
  const [useWebGL, setUseWebGL] = useState(false);
  const [dirKey, setDirKey] = useState<string>(() =>
    typeof document !== 'undefined' ? document.documentElement.dir || 'rtl' : 'rtl'
  );

  useEffect(() => {
    if (!useWebGL || typeof document === 'undefined') return;
    const syncDir = () => setDirKey(document.documentElement.dir || 'rtl');
    syncDir();
    const observer = new MutationObserver(syncDir);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
    return () => observer.disconnect();
  }, [useWebGL]);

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

  const fallbackTabs = (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`lg-tabs-fallback relative isolate inline-flex items-center gap-1 rounded-full p-1 ${className}`}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
 key={opt.value}
 type="button"
 role="radio"
 aria-checked={selected}
 aria-label={opt['aria-label']}
 title={opt.title}
 onPointerEnter={opt.onPrefetch}
 onFocus={opt.onPrefetch}
 onClick={() => onValueChange(opt.value)}
 className={`relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap select-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#007AFF] [&_svg]:shrink-0 ${FALLBACK_ITEM_SIZES[size]} ${
 selected
 ? 'text-[#0F273B] dark:text-white'
 : 'text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white'
 }`}
 >
            {selected && (
              <span
                aria-hidden="true"
                className={`absolute inset-0 rounded-full lg-tab-active-pill ${highlightClassName}`}
              />
            )}
            {opt.icon && <span className="relative z-10 flex">{opt.icon}</span>}
            {opt.label !== undefined && opt.label !== null && opt.label !== '' && (
              <span className="relative z-10">{opt.label}</span>
            )}
          </button>
        );
      })}
    </div>
  );

  if (!useWebGL) {
    return fallbackTabs;
  }

  const mappedOptions: readonly GlassTabOption<T>[] = options.map((opt) => ({
    value: opt.value,
    label: opt.label,
    icon: opt.icon,
    'aria-label': opt['aria-label'],
  }));

  const WebGLTabsTyped = LazyWebGLGlassTabs as unknown as React.ComponentType<{
    options: readonly GlassTabOption<T>[];
    value: T | null;
    onValueChange: (val: T) => void;
    'aria-label': string;
    size?: 'sm' | 'md' | 'lg';
    highlightClassName?: string;
    className?: string;
  }>;

  return (
    <GlassErrorBoundary fallback={fallbackTabs}>
      <Suspense fallback={fallbackTabs}>
        <div
          className="inline-flex max-w-full"
          onPointerEnter={() => {
            for (const opt of options) opt.onPrefetch?.();
          }}
        >
          <WebGLTabsTyped
            key={dirKey}
            aria-label={ariaLabel}
            options={mappedOptions}
            value={value}
            onValueChange={onValueChange}
            size={size}
            highlightClassName={highlightClassName}
            className={className}
          />
        </div>
      </Suspense>
    </GlassErrorBoundary>
  );
}
