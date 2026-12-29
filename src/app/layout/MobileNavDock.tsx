import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { UniversityGlassDropdownList } from '../../components/university-glass/UniversityGlassDropdown';
import {
  Download,
  Github,
  Scale,
  Landmark,
  FlaskConical,
  House,
  LayoutGrid,
  X,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { resourceItems, type ResourceActions } from './resourceItems';
import { UniversityGlassTabs } from '../../components/university-glass';
import { PWAInstallButton } from '../../components/pwa/PWAInstallButton';

export interface MobileNavDockProps extends ResourceActions {
  langMode: LangMode;
  isOpen: boolean;
  completedLessonsCount: number;
  completedModulesCount: number;
  onToggleOpen: () => void;
  onClose: () => void;
  onLangModeChange: (mode: LangMode) => void;
  onOpenHome: () => void;
  onOpenFaculties: (facId?: string | null) => void;
  onOpenCalculators: () => void;
  onExportProgress?: () => void;
}

export const MobileNavDock: React.FC<MobileNavDockProps> = (props) => {
  const {
    activeView,
    langMode,
    uiLang,
    isOpen,
    completedLessonsCount,
    completedModulesCount,
    onToggleOpen,
    onClose,
    onLangModeChange,
    onOpenHome,
    onOpenFaculties,
    onOpenCalculators,
    onExportProgress,
  } = props;
  const items = resourceItems(props, true);
  const dialog = useRef<HTMLDialogElement>(null);
  const fa = uiLang === 'fa';
  const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en').format;
  const inFaculty = ['faculties', 'intro', 'chapter', 'chapters'].includes(activeView);

  const destinations = [
    { id: 'home', tone: 'sky', title: fa ? 'خانه' : 'Home', Icon: House, current: activeView === 'home', open: onOpenHome },
    { id: 'faculties', tone: 'violet', title: fa ? 'دانشکده‌ها' : 'Faculties', Icon: Landmark, current: inFaculty, open: () => onOpenFaculties(null) },
    { id: 'calculators', tone: 'mint', title: fa ? 'آزمایشگاه' : 'Labs', Icon: FlaskConical, current: activeView === 'calculators', open: onOpenCalculators },
    { id: 'more', tone: 'rose', title: fa ? 'بیشتر' : 'More', Icon: isOpen ? X : LayoutGrid, current: items.some(item => item.current), open: onToggleOpen },
  ];

  const sheetPanel = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const sheet = dialog.current;
    if (!isOpen || !sheet) return;
    sheet.showModal();
    sheetPanel.current?.focus({ preventScroll: true });
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      sheet.close();
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const desktop = window.matchMedia('(min-width: 48rem)');
    desktop.addEventListener('change', onClose);
    window.addEventListener('popstate', onClose);
    return () => {
      desktop.removeEventListener('change', onClose);
      window.removeEventListener('popstate', onClose);
    };
  }, [isOpen, onClose]);

  return (
    <>
      <div
        aria-hidden="true"
        data-reader-chrome="hide"
        className="campus-dock-scrim md:hidden"
      />
      <nav
        data-reader-chrome="hide"
        aria-label={uiLang === 'fa' ? 'ناوبری سریع موبایل' : 'Mobile bottom navigation'}
        className="md:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 z-30 max-w-md mx-auto rounded-[28px] campus-dock lg-mobile-dock p-1.5"
      >
        <div className="grid grid-cols-4 gap-1">
          {destinations.map(({ id, tone, title, Icon, current, open }) => (
            <button type="button" key={id} onClick={open} aria-current={current ? 'page' : undefined}
              data-tone={tone} data-selected={isOpen ? id === 'more' : current}
              aria-expanded={id === 'more' ? isOpen : undefined}
              aria-controls={id === 'more' ? 'mobile-resources' : undefined}
              aria-haspopup={id === 'more' ? 'dialog' : undefined}>
              <Icon size={20} aria-hidden="true"/>
              <span>{title}</span>
            </button>
          ))}
        </div>
      </nav>

      <dialog
        ref={dialog}
        id="mobile-resources"
        aria-labelledby="resources-title"
        onCancel={onClose}
        onClick={e => { if (e.target === e.currentTarget) onClose(); }}
        className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-hidden overscroll-none bg-transparent open:flex items-end justify-center backdrop:bg-[#0C2133]/50 backdrop:backdrop-blur-xs"
      >
        {isOpen && (
          <div
            ref={sheetPanel}
            tabIndex={-1}
            className="campus-sheet uni-drawer-sheet lg-surface-elevated flex flex-col w-full max-w-lg max-h-[min(88svh,calc(100%-3rem))] rounded-t-[28px] text-[#0F273B] dark:text-white pb-[max(1rem,env(safe-area-inset-bottom))] outline-none"
          >
            <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3 border-b border-[#173B59]/10 dark:border-white/15">
              <div>
                <h2 id="resources-title" className="font-bold text-lg">{fa ? 'منابع دانشگاه' : 'University resources'}</h2>
                <p className="text-xs mt-1 text-[#4B6170] dark:text-[#B2C9DB]">
                  {fa
                    ? `تکمیل‌شده · ${number(completedLessonsCount)} درس و ${number(completedModulesCount)} ماژول`
                    : `Completed · Lessons ${number(completedLessonsCount)} · Modules ${number(completedModulesCount)}`}
                </p>
              </div>
              <button type="button" onClick={onClose} aria-label={fa ? 'بستن منو' : 'Close menu'}
                className="lg-btn-clear size-11 rounded-full grid place-items-center cursor-pointer">
                <X size={19}/>
              </button>
            </div>
            <div className="campus-scroll overflow-y-auto overscroll-contain px-3 pt-2">
              <UniversityGlassDropdownList items={items} onDismiss={onClose}/>
              <PWAInstallButton uiLang={uiLang} variant="mobile_sheet" onAfterTrigger={onClose} />
              <div className="mt-2 mx-2 pt-3 border-t border-[#173B59]/10 dark:border-white/15 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#4B6170] dark:text-[#9CB6CB]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {onExportProgress && (
                      <button
                        type="button"
                        onClick={() => {
                          onExportProgress();
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 min-h-11 px-2 rounded-full bg-[#173B59]/[0.06] dark:bg-white/[0.08] font-semibold text-[#102B42] dark:text-[#EAF2FA] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-[#0066D6] dark:text-[#7CC4FF]" />
                        <span>{fa ? 'پشتیبان' : 'Backup'}</span>
                      </button>
                    )}
                    <a
                      href="https://github.com/mehvarrah/Daneshgahe-Omran"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-11 px-2 rounded-full bg-[#173B59]/[0.06] dark:bg-white/[0.08] font-semibold text-[#102B42] dark:text-[#EAF2FA]"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </a>
                    <a
                      href="https://github.com/mehvarrah/Daneshgahe-Omran/blob/main/LICENSE"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-11 px-2 rounded-full bg-[#173B59]/[0.06] dark:bg-white/[0.08] font-semibold text-[#102B42] dark:text-[#EAF2FA]"
                    >
                      <Scale className="w-3.5 h-3.5 text-[#B8860B] dark:text-[#FFD166]" />
                      <span>GPL-3.0</span>
                    </a>
                  </div>
                  <span className="w-full text-center text-[11.5px] opacity-80 pt-1">
                    {fa ? '© ۲۰۲۶ دانشگاه عمران · مرتضی عبدی' : '© 2026 Civil Engineering University · Morteza Abdi'}
                  </span>
                </div>
              </div>
            </div>
            <div className="campus-language mx-4 pt-2 border-t border-[#173B59]/10 dark:border-white/15">
              <UniversityGlassTabs<LangMode>
                cssOnly
                aria-label={fa ? 'زبان نمایش محتوا' : 'Display language'}
                size="md"
                className="w-full justify-between"
                value={langMode}
                onValueChange={onLangModeChange}
                options={[
                  { value: 'fa', label: 'فارسی' },
                  { value: 'bi', label: 'دوزبانه' },
                  { value: 'en', label: 'English' },
                ]}
              />
            </div>
          </div>
        )}
      </dialog>
    </>
  );
};
