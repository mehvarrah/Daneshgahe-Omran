import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  BookOpenCheck,
  Building2,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GraduationCap,
  Home,
  Menu,
  Sparkles,
  TableProperties,
  X,
} from 'lucide-react';
import type { LangMode } from '../contracts/app';
import type { AnimationSceneId, AssignmentTab } from '../contracts/calculator_modes';
import type { ActiveView } from '../lib/hash_route';
import { UniversityGlassTabs } from '../components/university-glass';

export interface MobileNavDockProps {
  activeView: ActiveView;
  langMode: LangMode;
  uiLang: 'fa' | 'en';
  isRtl: boolean;
  isOpen: boolean;
  completedLessonsCount: number;
  completedModulesCount: number;
  savedCount: number;
  onToggleOpen: () => void;
  onClose: () => void;
  onLangModeChange: (mode: LangMode) => void;
  onOpenHome: () => void;
  onOpenFaculties: (facId?: string | null) => void;
  onOpenCalculators: () => void;
  onOpenCivilIntro: () => void;
  onOpenAnimations: (scene?: AnimationSceneId) => void;
  onOpenAssignments: (tab?: AssignmentTab) => void;
  onOpenAppendices: () => void;
  onOpenAdvanced: () => void;
  onOpenSaved: () => void;
}

export const MobileNavDock: React.FC<MobileNavDockProps> = ({
  activeView,
  langMode,
  uiLang,
  isRtl,
  isOpen,
  completedLessonsCount,
  completedModulesCount,
  savedCount,
  onToggleOpen,
  onClose,
  onLangModeChange,
  onOpenHome,
  onOpenFaculties,
  onOpenCalculators,
  onOpenCivilIntro,
  onOpenAnimations,
  onOpenAssignments,
  onOpenAppendices,
  onOpenAdvanced,
  onOpenSaved,
}) => {
  const arrow = isRtl ? (
    <ChevronLeft className="w-4 h-4 text-[#647783]" />
  ) : (
    <ChevronRight className="w-4 h-4 text-[#647783]" />
  );

  return (
    <>
      <nav
        data-reader-chrome="hide"
        aria-label={uiLang === 'fa' ? 'ناوبری سریع موبایل' : 'Mobile bottom navigation'}
        className="md:hidden fixed bottom-3 inset-x-3 z-30 max-w-md mx-auto rounded-[28px] lg-mobile-dock p-1.5"
      >
        <div className="grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={onOpenHome}
            className={`min-h-[48px] rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
              activeView === 'home' && !isOpen
                ? 'bg-[#007AFF]/12 text-[#0066D6] dark:bg-[#3291FF]/18 dark:text-[#7CC4FF] shadow-xs'
                : 'text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>{uiLang === 'fa' ? 'خانه' : 'Home'}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenFaculties(null)}
            className={`min-h-[48px] rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
              (activeView === 'faculties' ||
                activeView === 'chapter' ||
                activeView === 'chapters') &&
              !isOpen
                ? 'bg-[#007AFF]/12 text-[#0066D6] dark:bg-[#3291FF]/18 dark:text-[#7CC4FF] shadow-xs'
                : 'text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white'
            }`}
          >
            <Building2 className="w-5 h-5" />
            <span>{uiLang === 'fa' ? 'دانشکده‌ها' : 'Faculties'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCalculators}
            className={`min-h-[48px] rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
              activeView === 'calculators' && !isOpen
                ? 'bg-[#007AFF]/12 text-[#0066D6] dark:bg-[#3291FF]/18 dark:text-[#7CC4FF] shadow-xs'
                : 'text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white'
            }`}
          >
            <Calculator className="w-5 h-5" />
            <span>{uiLang === 'fa' ? 'آزمایشگاه' : 'Labs'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleOpen}
            aria-expanded={isOpen}
            className={`min-h-[48px] rounded-[22px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
              isOpen ||
              [
                'animations',
                'civil_intro',
                'intro',
                'appendices',
                'assignments',
                'advanced',
                'saved',
              ].includes(activeView)
                ? 'bg-[#007AFF]/12 text-[#0066D6] dark:bg-[#3291FF]/18 dark:text-[#7CC4FF] shadow-xs'
                : 'text-[#4B6170] hover:text-[#0F273B] dark:text-[#A8BDCC] dark:hover:text-white'
            }`}
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            <span>{uiLang === 'fa' ? 'بیشتر' : 'More'}</span>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="md:hidden fixed inset-0 z-40 bg-[#0C2133]/60 backdrop-blur-xs flex items-end"
            onClick={onClose}
          >
            <motion.div
              initial={{ y: 40, opacity: 0.9 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0.9 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[82vh] overflow-y-auto rounded-t-3xl lg-surface-elevated border-x-0 border-b-0 px-5 pt-4 pb-20 space-y-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#173B59] dark:text-white">
                  {uiLang === 'fa' ? 'تنظیمات و سایر بخش‌ها' : 'Settings & More'}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={uiLang === 'fa' ? 'بستن منو' : 'Close menu'}
                  className="min-h-[44px] min-w-[44px] -me-2 rounded-xl flex items-center justify-center text-[#647783] hover:text-[#173B59] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-[#647783] dark:text-[#94A8B6]">
                  {uiLang === 'fa' ? 'زبان نمایش محتوا' : 'Display Language'}
                </div>
                <UniversityGlassTabs<LangMode>
                  aria-label={uiLang === 'fa' ? 'زبان نمایش محتوا' : 'Display Language'}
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

              <div className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] px-4 py-3 flex items-center justify-between text-xs text-[#647783] dark:text-[#94A8B6]">
                <span>{uiLang === 'fa' ? 'پیشرفت مطالعه شما' : 'Your Study Progress'}</span>
                <span className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#64B5FF]">
                  {completedLessonsCount} {uiLang === 'fa' ? 'درس' : 'lessons'} ·{' '}
                  {completedModulesCount} {uiLang === 'fa' ? 'ماژول' : 'modules'}
                </span>
              </div>

              <div className="divide-y divide-[#647783]/15 dark:divide-[#243B4E]">
                <button
                  type="button"
                  onClick={onOpenCivilIntro}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <GraduationCap className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />
                    <span>
                      {uiLang === 'fa' ? 'پیش‌فصل ۰: شروع از پایه' : 'Pre-Ch. 0: Start From Zero'}
                    </span>
                  </span>
                  {arrow}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAnimations('tension_comp')}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Cpu className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />
                    <span>{uiLang === 'fa' ? 'استودیو سه‌بعدی FEM' : '3D FEM Studio'}</span>
                  </span>
                  {arrow}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAssignments('solved')}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <BookOpenCheck className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />
                    <span>
                      {uiLang === 'fa' ? 'مسائل حل‌شده و آزمون‌ها' : 'Solved Problems & Exams'}
                    </span>
                  </span>
                  {arrow}
                </button>
                <button
                  type="button"
                  onClick={onOpenAppendices}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <TableProperties className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />
                    <span>
                      {uiLang === 'fa' ? 'ضمائم، پروفیل‌ها و جداول' : 'Appendices & Tables'}
                    </span>
                  </span>
                  {arrow}
                </button>
                <button
                  type="button"
                  onClick={onOpenAdvanced}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Sparkles className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />
                    <span>{uiLang === 'fa' ? '۱۸ مبحث پیشرفته سازه' : '18 Advanced Topics'}</span>
                  </span>
                  {arrow}
                </button>
                <button
                  type="button"
                  onClick={onOpenSaved}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Bookmark className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />
                    <span>
                      {uiLang === 'fa'
                        ? `نشان‌شده‌ها (${savedCount}) و پشتیبان`
                        : `Saved (${savedCount}) & Backup`}
                    </span>
                  </span>
                  {arrow}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
