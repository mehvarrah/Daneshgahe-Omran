import { useId, useState, type ReactNode } from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';

// Keep mounted content and its selections intact across rotation and re-opening.
export function HomeSection({ label, icon: Icon, children, anchor }: {
  label: string;
  icon: LucideIcon;
  children: ReactNode;
  anchor?: string;
}) {
  const panel = useId();
  const [open, setOpen] = useState(() => Boolean(anchor && typeof location !== 'undefined' && location.hash === '#' + anchor));
  return (
    <div className="campus-section">
      <button type="button" className="campus-disclosure" aria-controls={panel}
        aria-expanded={open} onClick={() => setOpen(value => !value)}>
        <Icon size={20} aria-hidden />
        <span>{label}</span>
        <ChevronDown size={18} aria-hidden />
      </button>
      <div id={panel}>{children}</div>
    </div>
  );
}
