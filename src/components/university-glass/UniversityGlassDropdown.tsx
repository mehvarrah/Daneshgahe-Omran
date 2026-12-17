import React, { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  acquireWebGLGlassSlot,
  detectLiquidGlassWebGLEligibility,
  releaseWebGLGlassSlot,
} from '../../platform/liquid_glass_policy';

const LazyWebGLDropdownParts = lazy(() =>
  import('../liquid-glass/glass-dropdown-menu').then((m) => ({
    default: function WebGLGlassDropdownRenderer({
      triggerLabel,
      triggerActive,
      headerSummary,
      items,
    }: {
      triggerLabel: string;
      triggerActive: boolean;
      headerSummary?: ReactNode;
      items: readonly UniversityGlassDropdownItem[];
    }) {
      return (
        <m.GlassDropdownMenu tempo="quick">
          <m.GlassDropdownMenuTrigger
            className={`!h-8 !px-3.5 !text-[13px] ${
              triggerActive
                ? '!border-[#007AFF]/50 !bg-[#007AFF]/10 !text-[#02458F] dark:!bg-[#3291FF]/20 dark:!text-[#64B5FF]'
                : '!text-[#4B6170] hover:!text-[#0F273B] dark:!text-[#A8BDCC] dark:hover:!text-white'
            }`}
          >
            <span>{triggerLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-80" />
          </m.GlassDropdownMenuTrigger>
          <m.GlassDropdownMenuContent
            align="end"
            className="!w-72 !p-2 !rounded-[24px] !text-xs"
          >
            {headerSummary && (
              <div className="px-3 py-2 mb-1 rounded-2xl bg-[#0F273B]/[0.045] dark:bg-white/[0.08] flex items-center justify-between text-[11px] text-[#556773] dark:text-[#C2D1DC]">
                {headerSummary}
              </div>
            )}
            {items.map((item) => (
              <m.GlassDropdownMenuItem
                key={item.id}
                onSelect={item.onSelect}
                onPointerEnter={item.onPrefetch}
                onFocus={item.onPrefetch}
                className="!rounded-2xl !px-3 !py-2 !items-center !gap-2.5"
              >
                {item.icon}
                <div className="min-w-0 text-start">
                  <div className="font-semibold text-xs text-[#173B59] dark:text-white leading-snug">
                    {item.title}
                  </div>
                  {item.subtitle && (
                    <div className="text-[11px] text-[#556773] dark:text-[#A8BDCC] leading-snug">
                      {item.subtitle}
                    </div>
                  )}
                </div>
              </m.GlassDropdownMenuItem>
            ))}
          </m.GlassDropdownMenuContent>
        </m.GlassDropdownMenu>
      );
    },
  }))
);

export interface UniversityGlassDropdownItem {
  id: string;
  icon: ReactNode;
  title: string;
  subtitle?: string;
  onSelect: () => void;
  onPrefetch?: () => void;
}

export interface UniversityGlassDropdownProps {
  triggerLabel: string;
  triggerActive?: boolean;
  headerSummary?: ReactNode;
  items: readonly UniversityGlassDropdownItem[];
  cssOnly?: boolean;
}

/**
 * Lazy-loaded Liquid Glass dropdown menu powered by verbatim MIT `GlassDropdownMenu`
 * (bilalgursen/liquid-glass) on capable GPU clients, paired with an accessible
 * specular frosted-glass fallback menu for SSR, mobile, and reduced-motion users.
 */
export const UniversityGlassDropdown: React.FC<UniversityGlassDropdownProps> = ({
  triggerLabel,
  triggerActive = false,
  headerSummary,
  items,
  cssOnly = false,
}) => {
  const [useWebGL, setUseWebGL] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (cssOnly) {
      setUseWebGL(false);
      return;
    }
    if (!detectLiquidGlassWebGLEligibility()) return;
    if (!acquireWebGLGlassSlot()) return;
    setUseWebGL(true);
    return () => {
      releaseWebGLGlassSlot();
      setUseWebGL(false);
    };
  }, [cssOnly]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const fallbackMenu = (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold whitespace-nowrap select-none transition-colors ${
          triggerActive || open
            ? 'bg-[#007AFF]/10 text-[#02458F] border border-[#007AFF]/45 dark:bg-[#3291FF]/20 dark:text-[#64B5FF] dark:border-[#3291FF]/50'
            : 'lg-btn-clear !h-8 !px-3.5 !text-[13px] text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white'
        }`}
      >
        <span>{triggerLabel}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute top-full mt-2.5 end-0 z-40 w-76 rounded-[24px] lg-surface-elevated p-2 space-y-1 text-xs">
            {headerSummary && (
              <div className="px-3 py-2 mb-1 rounded-2xl bg-[#0F273B]/[0.045] dark:bg-white/[0.06] flex items-center justify-between text-[11px] text-[#556773] dark:text-[#94A8B6]">
                {headerSummary}
              </div>
            )}
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onPointerEnter={item.onPrefetch}
                onFocus={item.onPrefetch}
                onClick={() => {
                  setOpen(false);
                  item.onSelect();
                }}
                className="w-full text-start px-3 py-2.5 rounded-2xl hover:bg-[#0F273B]/[0.05] dark:hover:bg-white/[0.08] flex items-center gap-2.5 text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer transition-colors"
              >
                {item.icon}
                <div className="min-w-0">
                  <div className="font-semibold">{item.title}</div>
                  {item.subtitle && (
                    <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{item.subtitle}</div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );

  if (!useWebGL) {
    return fallbackMenu;
  }

  return (
    <Suspense fallback={fallbackMenu}>
      <LazyWebGLDropdownParts
        triggerLabel={triggerLabel}
        triggerActive={triggerActive}
        headerSummary={headerSummary}
        items={items}
      />
    </Suspense>
  );
};
