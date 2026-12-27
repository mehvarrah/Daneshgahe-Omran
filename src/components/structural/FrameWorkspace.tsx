import { useSyncExternalStore } from 'react';
import { Maximize2, Minimize2, Redo2, Scan, Undo2, ZoomIn, ZoomOut } from 'lucide-react';
import '../frame-workspace.css';

const narrow = '(width < 64rem)';
const subscribe = (fn: () => void) => {
  const media = window.matchMedia(narrow);
  media.addEventListener('change', fn);
  return () => media.removeEventListener('change', fn);
};

export function useCompactFrame() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(narrow).matches, () => false);
}

export type FramePage = 'design' | 'edit' | 'results' | 'project';

interface NavigationProps {
  fa: boolean;
  page: FramePage;
  select: (page: FramePage) => void;
  expanded: boolean;
  toggle: () => void;
  hasDraft: boolean;
}

export function FrameNavigation({ fa, page, select, expanded, toggle, hasDraft }: NavigationProps) {
  const label = expanded ? (fa ? 'خروج از تمام‌صفحه' : 'Exit fullscreen') : (fa ? 'تمام‌صفحه' : 'Fullscreen');
  const Icon = expanded ? Minimize2 : Maximize2;
  return (
    <nav aria-label={fa ? 'بخش‌های تحلیل قاب' : 'Frame workspace'} className="frame-nav lg-segment-tray">
      {(['design', 'edit', 'results', 'project'] as const).map((id, i) => (
        <button key={id} type="button" aria-pressed={page === id} onClick={() => select(id)}>
          {(fa ? ['طراحی', 'ویرایش', 'نتایج', 'پروژه'] : ['Model', 'Edit', 'Results', 'Project'])[i]}
          {id === 'project' && hasDraft && <span aria-label={fa ? 'پیش‌نویس' : 'Draft'}> •</span>}
        </button>
      ))}
      <button type="button" aria-label={label} title={label} onClick={toggle}>
        <Icon size={18} aria-hidden="true" />
      </button>
    </nav>
  );
}

interface ViewportProps {
  fa: boolean;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  zoom: (scale: number) => void;
  fit: () => void;
  percentage: number;
}

export function FrameViewportTools({ fa, undo, redo, canUndo, canRedo, zoom, fit, percentage }: ViewportProps) {
  const tools = [
    { label: fa ? 'واگرد' : 'Undo', icon: Undo2, run: undo, disabled: !canUndo },
    { label: fa ? 'انجام دوباره' : 'Redo', icon: Redo2, run: redo, disabled: !canRedo },
    { label: fa ? 'نمایش کل سازه' : 'Fit structure', icon: Scan, run: fit },
    { label: fa ? 'کوچک‌نمایی' : 'Zoom out', icon: ZoomOut, run: () => zoom(1 / 1.2) },
    { label: fa ? 'بزرگ‌نمایی' : 'Zoom in', icon: ZoomIn, run: () => zoom(1.2) },
  ];
  return (
    <div className="frame-viewport-tools" dir="ltr" role="group" aria-label={fa ? 'ابزارهای بوم' : 'Canvas controls'}>
      {tools.map(({ label, icon: Icon, run, disabled }) => (
        <button type="button" onClick={run} disabled={disabled} key={label} title={label} aria-label={label}>
          <Icon size={18} aria-hidden="true" />
          {run === fit && <span>{percentage}%</span>}
        </button>
      ))}
    </div>
  );
}
