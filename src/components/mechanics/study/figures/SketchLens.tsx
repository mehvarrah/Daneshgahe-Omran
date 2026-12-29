import { useState, type ReactNode } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';

// Keep the whole diagram in view by default. Only its own viewport can pan.
export function SketchLens({
  children,
  fa,
  enabled = true,
}: {
  children: ReactNode;
  fa: boolean;
  enabled?: boolean;
}) {
  const [large, zoom] = useState(false);
  if (!enabled) return children;
  const label = large ? (fa ? 'نمای کامل' : 'Fit diagram') : fa ? 'بزرگ‌نمایی شکل' : 'Enlarge diagram';
  return (
    <div className="ce-lens">
      <div className="ce-lens-window" dir="ltr" data-enlarged={large} tabIndex={large ? 0 : undefined}>
        {children}
      </div>
      <button type="button" onClick={() => zoom(!large)}>
        {large ? <ZoomOut size={18} /> : <ZoomIn size={18} />} {label}
      </button>
    </div>
  );
}
