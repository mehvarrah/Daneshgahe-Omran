import React, { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown, ChevronRight } from 'lucide-react';
import {
  acquireWebGLGlassSlot,
  detectLiquidGlassWebGLEligibility,
  releaseWebGLGlassSlot,
} from '../../platform/design/liquid_glass_policy';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import { GlassErrorBoundary } from './GlassErrorBoundary';

const LazyWebGLDropdownParts = lazyWithRetry(() =>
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
                <span
                  data-tone={item.tone ?? 'sky'}
                  className="uni-tone-tile grid size-8 shrink-0 place-items-center rounded-xl [&_svg]:size-[17px]"
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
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

export type UniversitySemanticTone = 'sky' | 'mint' | 'violet' | 'rose' | 'amber';

export interface UniversityGlassDropdownItem {
  id: string;
  icon: ReactNode;
  tone?: UniversitySemanticTone;
  title: string;
  subtitle?: string;
  current?: boolean;
  onSelect: () => void;
  onPrefetch?: () => void;
}

export function UniversityGlassDropdownList({ items, onDismiss }: {
  items: readonly UniversityGlassDropdownItem[];
  onDismiss: () => void;
}) {
  return (
    <div className="glass-menu-list">
      {items.map(item => (
        <button
          key={item.id}
          data-menu-item={item.id}
          type="button"
          data-tone={item.tone ?? 'sky'}
          aria-current={item.current ? 'page' : undefined}
          onPointerEnter={e => { if (e.pointerType === 'mouse') item.onPrefetch?.(); }}
          onFocus={item.onPrefetch}
          onClick={() => { onDismiss(); item.onSelect(); }}
          className="w-full flex items-center gap-3 text-start px-3 py-2.5 rounded-2xl cursor-pointer transition-colors text-[#112e46] dark:text-[#eff7ff] hover:bg-[#173b59]/[0.045] dark:hover:bg-white/[0.06] aria-[current=page]:bg-[var(--tone-bg)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#007aff]"
        >
          <span
            className={`menu-item-icon grid size-10 shrink-0 place-items-center rounded-[14px] [&_svg]:size-[19px] ${
              item.current
                ? 'bg-[var(--tone-ink)] text-white dark:text-[#071522] shadow-xs'
                : 'uni-tone-tile'
            }`}
            aria-hidden="true"
          >
            {item.icon}
          </span>
          <span className="flex-1 min-w-0">
            <span className="menu-item-title block font-bold text-sm">{item.title}</span>
            {item.subtitle && <span className="menu-item-description block mt-0.5 text-xs leading-5 text-[#455e73] dark:text-[#b4ccdf]">{item.subtitle}</span>}
          </span>
          {item.current
            ? <Check aria-hidden="true" size={18} className="text-[var(--tone-ink)]"/>
            : <ChevronRight aria-hidden="true" size={16} className="opacity-60 rtl:rotate-180"/>}
        </button>
      ))}
    </div>
  );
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
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = React.useId();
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
    const dismissOutside = (event: Event) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
    };
  }, [open]);

  const fallbackMenu = (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        ref={triggerRef}
        aria-controls={open ? menuId : undefined}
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
        <div id={menuId} className="glass-menu-panel absolute top-full mt-2.5 end-0 z-40 w-[21rem] max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain rounded-[24px] lg-surface-elevated [--lg-surface-elevated-bg:rgb(255_255_255/0.97)] dark:[--lg-surface-elevated-bg:rgb(18_33_48/0.97)] p-2">
          {headerSummary && (
            <div className="px-3 py-2 mb-1 rounded-2xl bg-[#0F273B]/[0.045] dark:bg-white/[0.06] flex items-center justify-between text-xs text-[#455e73] dark:text-[#b4ccdf]">
              {headerSummary}
            </div>
          )}
          <UniversityGlassDropdownList items={items} onDismiss={() => setOpen(false)}/>
        </div>
      )}
    </div>
  );

  if (!useWebGL) {
    return fallbackMenu;
  }

  return (
    <GlassErrorBoundary fallback={fallbackMenu}>
      <Suspense fallback={fallbackMenu}>
        <LazyWebGLDropdownParts
          triggerLabel={triggerLabel}
          triggerActive={triggerActive}
          headerSummary={headerSummary}
          items={items}
        />
      </Suspense>
    </GlassErrorBoundary>
  );
};
