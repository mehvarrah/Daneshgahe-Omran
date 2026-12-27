import React, { useEffect, useRef } from 'react';
import { UniversityGlassDropdownList } from '../../components/university-glass/UniversityGlassDropdown';
import {
  Building2,
  Calculator,
  Download,
  Github,
  Home,
  Menu,
  Scale,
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

  useEffect(() => {
    const sheet = dialog.current;
    if (!isOpen || !sheet) return;
    sheet.showModal();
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
      <nav
        data-reader-chrome="hide"
        aria-label={uiLang === 'fa' ? 'ناوبری سریع موبایل' : 'Mobile bottom navigation'}
        className="md:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 z-30 max-w-md mx-auto rounded-[28px] lg-mobile-dock p-1.5"
      >
        <div className="grid grid-cols-4 gap-1">
          <button
            type="button"
            data-tone="sky"
            onClick={onOpenHome}
            aria-current={activeView === 'home' ? 'page' : undefined}
            className={`min-h-[48px] rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[12.5px] leading-tight font-semibold cursor-pointer transition-colors ${
              activeView === 'home' && !isOpen
                ? 'bg-[var(--tone-bg)] text-[var(--tone-ink)] shadow-xs'
                : 'text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>{uiLang === 'fa' ? 'خانه' : 'Home'}</span>
          </button>

          <button
            type="button"
            data-tone="violet"
            onClick={() => onOpenFaculties(null)}
            aria-current={inFaculty ? 'page' : undefined}
            className={`min-h-[48px] rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[12.5px] leading-tight font-semibold cursor-pointer transition-colors ${
              inFaculty && !isOpen
                ? 'bg-[var(--tone-bg)] text-[var(--tone-ink)] shadow-xs'
                : 'text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white'
            }`}
          >
            <Building2 className="w-5 h-5" />
            <span>{uiLang === 'fa' ? 'دانشکده‌ها' : 'Faculties'}</span>
          </button>

          <button
            type="button"
            data-tone="mint"
            onClick={onOpenCalculators}
            aria-current={activeView === 'calculators' ? 'page' : undefined}
            className={`min-h-[48px] rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[12.5px] leading-tight font-semibold cursor-pointer transition-colors ${
              activeView === 'calculators' && !isOpen
                ? 'bg-[var(--tone-bg)] text-[var(--tone-ink)] shadow-xs'
                : 'text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white'
            }`}
          >
            <Calculator className="w-5 h-5" />
            <span>{uiLang === 'fa' ? 'آزمایشگاه' : 'Labs'}</span>
          </button>

          <button
            type="button"
            data-tone="rose"
            onClick={onToggleOpen}
            aria-expanded={isOpen}
            aria-controls="mobile-resources"
            aria-haspopup="dialog"
            className={`min-h-[48px] rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[12.5px] leading-tight font-semibold cursor-pointer transition-colors ${
              isOpen || items.some(item => item.current)
                ? 'bg-[var(--tone-bg)] text-[var(--tone-ink)] shadow-xs'
                : 'text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white'
            }`}
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            <span>{uiLang === 'fa' ? 'بیشتر' : 'More'}</span>
          </button>
        </div>
      </nav>

      <dialog
        ref={dialog}
        id="mobile-resources"
        aria-labelledby="resources-title"
        onCancel={onClose}
        onClick={e => { if (e.target === e.currentTarget) onClose(); }}
        className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-transparent open:flex items-end justify-center backdrop:bg-[#0C2133]/50 backdrop:backdrop-blur-xs"
      >
        {isOpen && (
          <div className="uni-drawer-sheet lg-surface-elevated flex flex-col w-full max-w-lg max-h-[92dvh] rounded-t-[28px] text-[#0F273B] dark:text-white pb-[max(1rem,env(safe-area-inset-bottom))]">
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
            <div className="overflow-y-auto overscroll-contain px-3 pt-2">
              <UniversityGlassDropdownList items={items} onDismiss={onClose}/>
              <PWAInstallButton uiLang={uiLang} variant="mobile_sheet" onAfterTrigger={onClose} />
              <div className="mt-2 mx-2 pt-3 border-t border-[#173B59]/10 dark:border-white/15 space-y-3">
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
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#4B6170] dark:text-[#9CB6CB]">
                  <div className="flex items-center gap-1.5">
                    {onExportProgress && (
                      <button
                        type="button"
                        onClick={() => {
                          onExportProgress();
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full bg-[#173B59]/[0.06] dark:bg-white/[0.08] font-semibold text-[#102B42] dark:text-[#EAF2FA] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-[#0066D6] dark:text-[#7CC4FF]" />
                        <span>{fa ? 'پشتیبان' : 'Backup'}</span>
                      </button>
                    )}
                    <a
                      href="https://github.com/mehvarrah/Daneshgahe-Omran"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full bg-[#173B59]/[0.06] dark:bg-white/[0.08] font-semibold text-[#102B42] dark:text-[#EAF2FA]"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </a>
                    <a
                      href="https://github.com/mehvarrah/Daneshgahe-Omran/blob/main/LICENSE"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full bg-[#173B59]/[0.06] dark:bg-white/[0.08] font-semibold text-[#102B42] dark:text-[#EAF2FA]"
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
          </div>
        )}
      </dialog>
    </>
  );
};
