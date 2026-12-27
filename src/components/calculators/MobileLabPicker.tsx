import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Check, LayoutGrid, Search, X } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { CALCULATORS, type CalculatorId, type CalcMeta } from '../../data/calculators_catalog';
import { filterCalculators, LAB_CATEGORIES, type LabCategoryId } from '../../lib/calculators/calc_input_utils';

interface PickerProps {
  active: CalcMeta;
  langMode: LangMode;
  onSelect: (id: CalculatorId) => void;
}

export function MobileLabPicker({ active, langMode, onSelect }: PickerProps) {
  const fa = langMode !== 'en';
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  if (active.id === 'frame_2d') {
    return (
      <header className="lg:hidden print:hidden flex items-center justify-between gap-2 text-[#102b42] dark:text-[#eff7ff]">
        <h1 className="text-lg font-bold">{fa ? 'تحلیل قاب و خرپای دوبعدی' : '2D Frame & Truss Analysis'}</h1>
        <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}
          aria-label={fa ? 'تغییر ابزار' : 'Switch tool'}
          className="lg-btn-clear rounded-2xl min-h-11 min-w-11 inline-flex justify-center items-center">
          <LayoutGrid size={18} aria-hidden="true" />
        </button>
        {open && <LabDirectory active={active} langMode={langMode} onSelect={onSelect} onClose={close} />}
      </header>
    );
  }
  return (
    <header className="lg:hidden print:hidden space-y-2 px-1 text-[#102b42] dark:text-[#eff7ff]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-[#45627c] dark:text-[#b6cee0]">
          {fa ? 'آزمایشگاه محاسباتی' : 'Computational lab'} · SI
        </span>
        <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 min-h-11 shrink-0 rounded-2xl lg-btn-clear px-3 text-sm font-bold text-[#0056b8] dark:text-[#a7d6ff] cursor-pointer">
          <LayoutGrid size={17} aria-hidden="true" />
          {fa ? 'تغییر ابزار' : 'Switch tool'}
        </button>
      </div>
      <h1 className="text-xl font-bold leading-relaxed [overflow-wrap:anywhere]">
        {fa ? active.fa : active.en}
      </h1>
      {langMode === 'bi' && <p lang="en" dir="ltr" className="text-sm text-[#45627c] dark:text-[#b6cee0]">{active.en}</p>}
      {open && <LabDirectory active={active} langMode={langMode} onSelect={onSelect} onClose={close} />}
    </header>
  );
}

function LabDirectory({ active, langMode, onSelect, onClose }: PickerProps & { onClose: () => void }) {
  const fa = langMode !== 'en';
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<LabCategoryId>('all');
  const matches = filterCalculators(CALCULATORS, category, query);
  const count = new Intl.NumberFormat(fa ? 'fa-IR' : 'en');

  // Close before React detaches the dialog so native focus restoration works.
  useLayoutEffect(() => {
    const modal = dialog.current!;
    const previous = document.body.style.overflow;
    modal.showModal();
    document.body.style.overflow = 'hidden';
    // A hidden modal would keep the desktop and tablet landscape layout inert.
    const desktop = window.matchMedia('(min-width: 64rem)');
    desktop.addEventListener('change', onClose);
    const viewport = window.visualViewport;
    const resize = () => {
      modal.style.height = (viewport?.height ?? window.innerHeight) + 'px';
      modal.style.top = (viewport?.offsetTop ?? 0) + 'px';
    };
    resize();
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', resize);
    return () => {
      desktop.removeEventListener('change', onClose);
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', resize);
      modal.close();
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <dialog ref={dialog} aria-labelledby="lab-directory-title" onCancel={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 m-0 max-h-none max-w-none w-full open:flex items-end justify-center bg-transparent p-2 backdrop:bg-[#0C2133]/50 backdrop:backdrop-blur-sm">
      <div className="lg-surface-elevated flex flex-col gap-3 p-3 w-full max-w-lg max-h-full rounded-[26px] text-[#102b42] dark:text-[#eff7ff]">
        <div className="flex items-center justify-between gap-2">
          <h2 id="lab-directory-title" className="font-bold text-lg">
            {fa ? 'انتخاب ابزار' : 'Choose a tool'}
            <span role="status" className="ms-2 text-sm text-[#45627c] dark:text-[#b6cee0]">
              {count.format(matches.length)} {fa ? 'از' : 'of'} {count.format(CALCULATORS.length)}
            </span>
          </h2>
          <button type="button" onClick={onClose} aria-label={fa ? 'بستن فهرست' : 'Close directory'}
            className="size-11 grid place-items-center lg-btn-clear rounded-full cursor-pointer">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="relative">
          <Search size={18} aria-hidden="true" className="absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)}
            aria-label={fa ? 'جستجوی ابزار' : 'Search tools'} placeholder={fa ? 'نام یا شمارهٔ ابزار' : 'Tool name or number'}
            className="uni-input ps-10! text-base!" />
        </div>
        <select className="uni-select text-base!" aria-label={fa ? 'گروه آموزشی' : 'Discipline'}
          value={category} onChange={e => setCategory(e.target.value as LabCategoryId)}>
          {LAB_CATEGORIES.map(c => <option key={c.id} value={c.id}>{fa ? c.fa : c.en}</option>)}
        </select>
        <div key={category + ':' + query} className="overflow-y-auto overscroll-contain min-h-0 h-[55dvh] space-y-1 sidebar-scroll">
          {matches.map(tool => (
            <button type="button" key={tool.id} aria-current={tool.id === active.id}
              onClick={() => { onClose(); if (tool.id !== active.id) onSelect(tool.id); }}
              className="flex w-full min-h-14 items-center gap-2 px-2 py-2 text-start text-base rounded-2xl cursor-pointer hover:bg-[#007aff]/10 aria-current:bg-[#0062cb] aria-current:text-white">
              <span className="text-sm font-bold w-7 shrink-0 text-center">{tool.num}</span>
              <span className="flex-1 min-w-0 [overflow-wrap:anywhere]">
                {fa ? tool.fa : tool.en}
                {langMode === 'bi' && <span className="block text-sm" dir="ltr" lang="en">{tool.en}</span>}
              </span>
              {tool.id === active.id && <Check size={18} aria-hidden="true" className="shrink-0" />}
            </button>
          ))}
          {!matches.length && <div className="py-4 text-center space-y-3">
            <p>{fa ? 'ابزاری در این گروه پیدا نشد.' : 'No matching tools in this group.'}</p>
            <button type="button" onClick={() => { setCategory('all'); setQuery(''); }}
              className="min-h-11 px-4 rounded-2xl lg-btn-clear text-sm font-bold cursor-pointer">
              {fa ? 'نمایش همهٔ ابزارها' : 'Show all tools'}
            </button>
          </div>}
        </div>
      </div>
    </dialog>
  );
}
