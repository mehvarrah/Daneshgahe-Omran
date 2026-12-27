import React, { useRef, useState } from 'react';
import { ChevronDown, MoveHorizontal, ZoomIn, ZoomOut } from 'lucide-react';

// Native pickers truncate long experiment names. Keep the actual select for touch,
// keyboard and screen readers, with a wrapping label underneath on small screens.
export function LabModeSelect({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const options = React.Children.toArray(children).filter(
    (child): child is React.ReactElement<React.OptionHTMLAttributes<HTMLOptionElement>> =>
      React.isValidElement(child) && child.type === 'option'
  );
  const current = options.find(option => option.props.value === props.value) ?? options[0];
  return (
    <span className="relative block rounded-[14px] focus-within:ring-2 focus-within:ring-[#007aff]">
      <span aria-hidden="true" className="uni-select flex items-center justify-between gap-2 lg:hidden print:hidden">
        <span>{current?.props.children}</span>
        <ChevronDown size={18} className="shrink-0" />
      </span>
      <select {...props} className="uni-select cursor-pointer max-lg:absolute max-lg:inset-0 max-lg:h-full max-lg:opacity-0 print:static print:opacity-100">
        {children}
      </select>
    </span>
  );
}

export function LabDiagramPanel({ fa, inactive, children }: { fa: boolean; inactive: boolean; children: React.ReactNode }) {
  const [zoom, setZoom] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const title = fa ? 'نمای شماتیک' : 'Schematic';
  const Zoom = zoom ? ZoomOut : ZoomIn;

  function toggleZoom() {
    setZoom(!zoom);
    requestAnimationFrame(() => {
      const area = viewport.current;
      if (area) area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2;
    });
  }

  return (
    <div id="lab-diagram" className="lab-pane uni-inset p-2 lg:p-3.5" data-inactive={inactive} tabIndex={-1}>
      <div className="flex items-center justify-between gap-2 font-semibold text-[#173B59] dark:text-[#a7d6ff] mb-1.5">
        <span className="text-base lg:hidden print:hidden">{title}</span>
        <span className="hidden lg:block print:block text-[11px]">
          {fa ? 'نمای شماتیک هم‌زمان با ورودی‌ها' : 'Live Parameterized Schematic'}
        </span>
        <button type="button" className="lg:hidden print:hidden min-h-11 rounded-2xl lg-btn-clear flex items-center gap-1.5 px-3 text-sm cursor-pointer"
          aria-pressed={zoom} aria-controls="lab-schematic" onClick={toggleZoom}>
          <Zoom size={18} aria-hidden="true" />
          {zoom ? (fa ? 'اندازهٔ اصلی' : 'Fit') : (fa ? 'بزرگ‌نمایی' : 'Enlarge')}
        </button>
      </div>
      <div id="lab-schematic" ref={viewport} dir="ltr" role="region" aria-label={title} tabIndex={zoom ? 0 : undefined}
        className="overflow-x-auto overscroll-x-contain rounded-xl focus-visible:outline-2 focus-visible:outline-[#007aff]">
        <div dir={fa ? 'rtl' : 'ltr'} className={zoom ? 'w-[200%] min-w-[36rem] lg:min-w-0 lg:w-auto lg:max-w-md print:min-w-0 print:w-auto mx-auto' : 'mx-auto max-w-md'}>
          {children}
        </div>
      </div>
      {zoom && <p className="flex items-center justify-center gap-2 text-sm mt-2 lg:hidden print:hidden">
        <MoveHorizontal size={17} aria-hidden="true" />{fa ? 'شکل را به چپ و راست بکش.' : 'Scroll sideways to explore.'}
      </p>}
    </div>
  );
}
