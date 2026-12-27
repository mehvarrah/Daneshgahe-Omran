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
    <nav aria-label={label} data-reader-chrome="hide"
      className="sticky top-16 md:top-[72px] z-20 flex lg:hidden print:hidden gap-0.5 p-1 rounded-[20px] border border-[#173b59]/10 dark:border-white/15 bg-white/95 dark:bg-[#11263a]/95 shadow-sm backdrop-blur-xl">
      {items.map(item => (
        <button key={item.id} type="button" disabled={item.disabled} aria-pressed={active === item.id}
          aria-controls={item.disabled ? undefined : item.id}
          onClick={() => select(item.id)}
          className="flex-1 min-w-0 min-h-11 rounded-2xl text-sm font-bold text-[#264b69] dark:text-[#d4e9ff] aria-pressed:bg-[#0062cb] aria-pressed:text-white dark:aria-pressed:text-white cursor-pointer [overflow-wrap:anywhere]">
          {item.label}
        </button>
      ))}
    </nav>
  );
}

export function MobileStudyDetails({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div>
      <button type="button" className="lg:hidden print:hidden w-full flex justify-between gap-2 items-center text-start min-h-12 px-4 py-2 rounded-2xl lg-btn-clear text-base font-semibold cursor-pointer"
        data-reader-chrome="hide" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
        {label}<span aria-hidden="true" className="text-xl text-[#0065cf] dark:text-[#91ceff]">{expanded ? '−' : '+'}</span>
      </button>
      <div id={id} data-study-inactive={!expanded} className="space-y-4 mt-3 lg:mt-0">{children}</div>
    </div>
  );
}
