import React, { useCallback, useState } from 'react';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';
import '../mobile-study.css';

export function focusStudySection(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  section.focus({ preventScroll: true });
  const instant = window.matchMedia('(width < 64rem)').matches || prefersReducedMotion();
  section.scrollIntoView({ block: 'start', behavior: instant ? 'instant' : 'smooth' });
}

// The selected pane belongs to a single lesson/faculty. A change of route starts at its first pane.
export function useStudySection(owner: string, first: string) {
  const [selection, setSelection] = useState({ owner, id: first });
  if (selection.owner !== owner) setSelection({ owner, id: first });
  const select = useCallback((id: string, focus = true) => {
    setSelection({ owner, id });
    if (focus) requestAnimationFrame(() => focusStudySection(id));
  }, [owner]);
  return { active: selection.id, select };
}

interface Props {
  label: string;
  items: { id: string; label: string; disabled?: boolean }[];
  active: string;
  select: (id: string) => void;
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
          onClick={() => select(item.id)}
          className="flex-1 min-w-0 min-h-[44px] px-2 rounded-[14px] text-[14.5px] font-bold text-[#2b4c68] dark:text-[#c7dff4] aria-pressed:bg-white dark:aria-pressed:bg-[#0A84FF] aria-pressed:text-[#0056b8] dark:aria-pressed:text-white aria-pressed:shadow-xs transition-colors cursor-pointer [overflow-wrap:anywhere] disabled:opacity-40"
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
