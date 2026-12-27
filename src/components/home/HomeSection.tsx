import { useId, useState, type ReactNode } from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';
import type { UniversitySemanticTone } from '../university-glass/UniversityGlassDropdown';

// Keep mounted content and its selections intact across rotation and re-opening.
export function HomeSection({ label, icon: Icon, children, anchor, tone = 'sky' }: {
  label: string;
  icon: LucideIcon;
  children: ReactNode;
  anchor?: string;
  tone?: UniversitySemanticTone;
}) {
  const panel = useId();
  const [open, setOpen] = useState(() => Boolean(anchor && typeof location !== 'undefined' && location.hash === '#' + anchor));
  return (
    <div className="campus-section">
      <button type="button" className="campus-disclosure" data-tone={tone} aria-controls={panel}
        aria-expanded={open} onClick={() => setOpen(value => !value)}>
        <span className="campus-disclosure-icon uni-tone-tile" aria-hidden="true">
          <Icon size={19} aria-hidden />
        </span>
        <span>{label}</span>
        <ChevronDown size={18} aria-hidden />
      </button>
      <div id={panel}>{children}</div>
    </div>
  );
}
