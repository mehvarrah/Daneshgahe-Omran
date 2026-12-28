import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useStudyHistory } from './useStudyHistory';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';
import '../mobile-study.css';

export function focusStudySection(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  section.focus({ preventScroll: true });
  const isMobile = window.matchMedia('(width < 64rem)').matches;
  const instant = isMobile || prefersReducedMotion();
  const container = section.closest('.lab-workspace, .faculty-study');
  const tabs = isMobile ? container?.querySelector<HTMLElement>('.mobile-study-tabs') : null;
  const target = tabs && tabs.offsetParent !== null ? tabs : section;
  const rect = target.getBoundingClientRect();
  if (rect.top < 64 || rect.top > window.innerHeight * 0.6) {
    target.scrollIntoView({ block: 'start', behavior: instant ? 'instant' : 'smooth' });
  }
}

// A fresh visit starts on the first pane. Back restores the pane without
// moving focus or overriding the browser's own scroll restoration.
export function useStudySection(owner: string, first: string) {
  const [selection, setSelection] = useStudyHistory('pane', { owner, id: first });
  const pending = useRef<string | null>(null);
  const select = useCallback((id: string, focus = true) => {
    pending.current = focus ? id : null;
    setSelection({ owner, id });
  }, [owner, setSelection]);
  useLayoutEffect(() => {
    if (selection.owner === owner && pending.current === selection.id) {
      focusStudySection(selection.id);
    }
    pending.current = null;
  }, [owner, selection]);
  return { active: selection.owner === owner ? selection.id : first, select };
}

interface Props {
  label: string;
  items: { id: string; label: string; disabled?: boolean }[];
  active: string;
  select: (id: string, focus?: boolean) => void;
}

export function MobileStudyNav({ label, items, active, select }: Props) {
  return (
    <nav
      aria-label={label}
      data-reader-chrome="hide"
      className="mobile-study-tabs flex lg:hidden print:hidden gap-1 p-1 rounded-[18px] bg-[#173b59]/[0.07] dark:bg-white/[0.08] border border-[#173b59]/[0.08] dark:border-white/[0.1]"
    >
      {items.map(item => (
        <button
          key={item.id}
          type="button"
          disabled={item.disabled}
          aria-pressed={active === item.id}
          aria-controls={item.disabled ? undefined : item.id}
          onClick={() => select(item.id, false)}
          className="flex-auto min-w-0 min-h-[44px] px-1 rounded-[14px] text-sm font-bold text-[#2b4c68] dark:text-[#c7dff4] aria-pressed:bg-white dark:aria-pressed:bg-[#0062CC] aria-pressed:text-[#0056b8] dark:aria-pressed:text-white aria-pressed:shadow-xs transition-colors cursor-pointer [overflow-wrap:anywhere] disabled:opacity-40"
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}

export function MobileStudyDetails({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="mobile-study-details">
      <button
        type="button"
        className="lg:hidden print:hidden w-full flex justify-between gap-3 items-center text-start min-h-[52px] px-4 py-3 rounded-[18px] bg-white/80 dark:bg-[#112538]/85 border border-[#173b59]/12 dark:border-white/12 text-[15.5px] font-bold leading-snug text-[#0f273b] dark:text-[#eef6ff] transition-colors active:bg-[#007aff]/8 cursor-pointer"
        data-reader-chrome="hide"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setExpanded(!expanded)}
      >
        <span className="min-w-0 flex-1">{label}</span>
        <span
          aria-hidden="true"
          className="size-8 rounded-full bg-[#007aff]/10 dark:bg-[#3291ff]/18 text-[#005dc3] dark:text-[#84c6ff] grid place-items-center text-lg font-bold shrink-0"
        >
          {expanded ? '−' : '+'}
        </span>
      </button>
      <div id={id} data-study-inactive={!expanded} className="space-y-4 mt-4 lg:mt-0">
        {children}
      </div>
    </div>
  );
}
