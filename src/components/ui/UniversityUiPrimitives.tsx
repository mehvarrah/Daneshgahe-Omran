import React from 'react';
import { CalendarCheck } from 'lucide-react';
import { UniversityGlassTabs } from '../university-glass';

/**
 * Unified Architectural UI Primitives for the Civil Engineering University («دانشگاه عمران»)
 * Ensures every Faculty Hub, Portal Section, and Lesson shares ONE cohesive visual soul,
 * typographic rhythm, hairline-bordered surface language, and touch-first mobile navigation.
 */

export interface UniversityHubShellProps {
  id?: string;
  dir?: 'rtl' | 'ltr';
  ariaLabel?: string;
  className?: string;
  children: React.ReactNode;
}

export const UniversityHubShell: React.FC<UniversityHubShellProps> = ({
  id,
  dir,
  ariaLabel,
  className = '',
  children,
}) => (
  <section
    id={id}
    dir={dir}
    aria-label={ariaLabel}
    className={`min-w-0 scroll-mt-20 uni-panel p-4 sm:p-6 lg:p-7 space-y-6 ${className}`}
  >
    {children}
  </section>
);

export interface UniversityHubHeaderProps {
  code?: string;
  kickerLabel: React.ReactNode;
  reviewDate?: string;
  reviewLabel?: string;
  metaSummary?: React.ReactNode;
  title: React.ReactNode;
  description: React.ReactNode;
  actions?: React.ReactNode;
  sideSlot?: React.ReactNode;
}

export const UniversityHubHeader: React.FC<UniversityHubHeaderProps> = ({
  code,
  kickerLabel,
  reviewDate,
  reviewLabel,
  metaSummary,
  title,
  description,
  actions,
  sideSlot,
}) => (
  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 lg:gap-5 pb-4 lg:pb-5 border-b uni-divider">
    <div className={`space-y-2 min-w-0 flex-1 ${sideSlot ? 'lg:min-w-[280px] max-w-3xl' : ''}`}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 uni-kicker">
        {code && (
          <>
            <span dir="ltr" className="uni-kicker-code inline-block">
              {code}
            </span>
            <span aria-hidden="true" className="opacity-50">·</span>
          </>
        )}
        <span className="font-semibold text-[#173B59] dark:text-[#64B5FF]">
          {kickerLabel}
        </span>
        {reviewDate && (
          <>
            <span aria-hidden="true" className="hidden sm:inline opacity-50">·</span>
            <span className="hidden sm:inline-flex items-center gap-1">
              <CalendarCheck className="w-3.5 h-3.5 text-[#007AFF] shrink-0" />
              <span>
                {reviewLabel ? `${reviewLabel}: ` : ''}
                <span dir="ltr" className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                  {reviewDate}
                </span>
              </span>
            </span>
          </>
        )}
        {metaSummary && (
          <>
            <span aria-hidden="true" className="hidden sm:inline opacity-50">·</span>
            <span className="hidden sm:inline font-mono-tabular">{metaSummary}</span>
          </>
        )}
      </div>

      <h2 className="uni-h2">{title}</h2>
      <p className="uni-lead max-w-4xl text-[#455F75] dark:text-[#A9C2D6]">{description}</p>

      {actions && (
        <div className="hub-header-actions grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2 pt-2">
          {actions}
        </div>
      )}
    </div>

    {sideSlot ? (
      <div className="shrink-0 w-full lg:w-auto lg:max-w-[300px]">{sideSlot}</div>
    ) : null}
  </div>
);

export interface UniversityTabItem<T extends string> {
  id: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
}

export interface UniversityTabBarProps<T extends string> {
  tabs: readonly UniversityTabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  isRtl?: boolean;
  idPrefix?: string;
  className?: string;
  cssOnly?: boolean;
}

export function UniversityTabBar<T extends string>({
  tabs,
  activeId,
  onChange,
  ariaLabel,
  className = '',
  cssOnly = false,
}: UniversityTabBarProps<T>) {
  return (
    <div className={`max-w-full ${className}`}>
      {/* Mobile: clean borderless editorial underline rail (never clips a chunky glass capsule) */}
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="md:hidden flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-[#173B59]/12 dark:border-white/12 -mx-1 px-1"
      >
        {tabs.map((tab) => {
          const active = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tab.id)}
              className={`hub-mobile-tab relative shrink-0 inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 text-[14px] whitespace-nowrap border-b-2 -mb-px transition-colors cursor-pointer ${
                active
                  ? 'border-[#007AFF] dark:border-[#64B5FF] font-extrabold text-[#005BBF] dark:text-[#7CC4FF]'
                  : 'border-transparent font-semibold text-[#4B6478] dark:text-[#9CB6CB] hover:text-[#102B42] dark:hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge !== null && (
                <span className="font-mono-tabular text-xs opacity-75">{tab.badge}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Desktop & tablet: liquid glass segmented control */}
      <div className="hidden md:block overflow-x-auto no-scrollbar max-w-full">
        <UniversityGlassTabs<T>
          aria-label={ariaLabel}
          size="md"
          value={activeId}
          onValueChange={onChange}
          cssOnly={cssOnly}
          options={tabs.map((tab) => ({
            value: tab.id,
            icon: tab.icon,
            label:
              tab.badge !== undefined && tab.badge !== null ? (
                <span className="inline-flex items-center gap-1.5">
                  <span>{tab.label}</span>
                  <span className="font-mono-tabular text-[11px] opacity-80">{tab.badge}</span>
                </span>
              ) : (
                tab.label
              ),
          }))}
        />
      </div>
    </div>
  );
}

export interface UniversityFilterOption<T extends string> {
  id: T;
  label: React.ReactNode;
}

export interface UniversityFilterStripProps<T extends string> {
  options: readonly UniversityFilterOption<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel?: string;
  className?: string;
}

export function UniversityFilterStrip<T extends string>({
  options,
  activeId,
  onChange,
  ariaLabel = 'Filter options',
  className = '',
}: UniversityFilterStripProps<T>) {
  return (
    <div className={`max-w-full ${className}`}>
      <div
        role="radiogroup"
        aria-label={ariaLabel}
        className="md:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
      >
        {options.map((opt) => {
          const active = opt.id === activeId;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.id)}
              className={`hub-mobile-chip shrink-0 inline-flex items-center min-h-[40px] px-3.5 rounded-full text-[13.5px] whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0C2944] text-white dark:bg-[#64B5FF] dark:text-[#04182B] font-bold'
                  : 'bg-[#173B59]/[0.06] dark:bg-white/[0.08] text-[#35526B] dark:text-[#C5D8E8] font-semibold'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      <div className="hidden md:block overflow-x-auto no-scrollbar max-w-full">
        <UniversityGlassTabs<T>
          aria-label={ariaLabel}
          size="sm"
          value={activeId}
          onValueChange={onChange}
          options={options.map((opt) => ({
            value: opt.id,
            label: opt.label,
          }))}
        />
      </div>
    </div>
  );
}

export interface UniversityPageHeaderProps {
  breadcrumb?: React.ReactNode;
  kicker?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export const UniversityPageHeader: React.FC<UniversityPageHeaderProps> = ({
  breadcrumb,
  kicker,
  title,
  description,
  actions,
  children,
  className = '',
}) => (
  <section className={`uni-panel p-4 sm:p-6 space-y-4 ${className}`}>
    {breadcrumb && (
      <div className="uni-kicker flex flex-wrap items-center justify-between gap-2 pb-3 border-b uni-divider">
        {breadcrumb}
      </div>
    )}

    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
      <div className={`space-y-1.5 min-w-0 flex-1 ${actions ? 'lg:min-w-[280px] max-w-3xl' : ''}`}>
        {kicker && <div className="uni-kicker">{kicker}</div>}
        <h1 className="uni-h1">{title}</h1>
        {description && <p className="uni-lead">{description}</p>}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0 w-full lg:w-auto lg:max-w-[44%] lg:justify-end">
          {actions}
        </div>
      )}
    </div>

    {children}
  </section>
);

/**
 * Balanced Grid Span Helpers:
 * Prevent orphan trailing cards and half-empty grid rows in RTL/LTR multi-column grids.
 */
export function getBalancedTwoColSpan(index: number, total: number): string {
  return total % 2 === 1 && index === total - 1 ? 'md:col-span-2' : '';
}

export function getBalancedLgTwoColSpan(index: number, total: number): string {
  return total % 2 === 1 && index === total - 1 ? 'lg:col-span-2' : '';
}

/** For container `grid grid-cols-1 sm:grid-cols-6` (2-up at sm, 3-up at lg) */
export function getBalancedSm2Lg3Span(index: number, total: number): string {
  if (total <= 1) return 'sm:col-span-6 lg:col-span-6';
  const smSpan = total % 2 === 1 && index === total - 1 ? 'sm:col-span-6' : 'sm:col-span-3';
  const rem3 = total % 3;
  let lgSpan = 'lg:col-span-2';
  if (rem3 === 2 && index >= total - 2) {
    lgSpan = 'lg:col-span-3';
  } else if (rem3 === 1 && index >= total - 4) {
    lgSpan = 'lg:col-span-3';
  }
  return `${smSpan} ${lgSpan}`;
}

/** For container `grid grid-cols-1 md:grid-cols-6` (2-up at md, 3-up at lg) */
export function getBalancedMd2Lg3Span(index: number, total: number): string {
  if (total <= 1) return 'md:col-span-6 lg:col-span-6';
  const mdSpan = total % 2 === 1 && index === total - 1 ? 'md:col-span-6' : 'md:col-span-3';
  const rem3 = total % 3;
  let lgSpan = 'lg:col-span-2';
  if (rem3 === 2 && index >= total - 2) {
    lgSpan = 'lg:col-span-3';
  } else if (rem3 === 1 && index >= total - 4) {
    lgSpan = 'lg:col-span-3';
  }
  return `${mdSpan} ${lgSpan}`;
}

/** For container `grid grid-cols-1 md:grid-cols-6` (2-up at md, 3-up at xl) */
export function getBalancedMd2Xl3Span(index: number, total: number): string {
  if (total <= 1) return 'md:col-span-6 xl:col-span-6';
  const mdSpan = total % 2 === 1 && index === total - 1 ? 'md:col-span-6' : 'md:col-span-3';
  const rem3 = total % 3;
  let xlSpan = 'xl:col-span-2';
  if (rem3 === 2 && index >= total - 2) {
    xlSpan = 'xl:col-span-3';
  } else if (rem3 === 1 && index >= total - 4) {
    xlSpan = 'xl:col-span-3';
  }
  return `${mdSpan} ${xlSpan}`;
}
