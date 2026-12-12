import React, { memo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bookmark,
  BookOpen,
  Calculator,
  Compass,
  Download,
  GraduationCap,
  Layers,
  Moon,
  Search,
  Sparkles,
  Sun,
  TableProperties,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import {
  UNIVERSITY_FACULTIES,
  type FacultyId,
  type UniversityFaculty,
} from '../data/university_faculties';
import type { CalculatorId } from '../data/calculators_catalog';
import type { AnimationSceneId } from './StructuralAnimationStudio';
import type { AssignmentTab } from './NativeAssignmentsView';
import { UniversityGlassButton, UniversityGlassTabs } from './university-glass';

const CORE_STRUCTURAL_FACULTIES: readonly FacultyId[] = [
  'fac01',
  'fac02',
  'fac05',
  'fac06',
  'fac07',
  'fac12',
];

const INFRA_SPECIALIZED_FACULTIES: readonly FacultyId[] = [
  'fac03',
  'fac04',
  'fac08',
  'fac09',
  'fac10',
  'fac11',
  'fac13',
];

const FACULTY_MAP = new Map<FacultyId, UniversityFaculty>(
  UNIVERSITY_FACULTIES.map((fac) => [fac.id, fac])
);

export interface UniversityFooterProps {
  langMode: LangMode;
  theme: 'light' | 'dark';
  activeView: string;
  completedCount: number;
  savedCount: number;
  onLangModeChange: (mode: LangMode) => void;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenHome: () => void;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onPrefetchFaculty?: (facId: string) => void;
  onOpenCalculators: (calcId?: CalculatorId) => void;
  onOpenAnimations: (sceneId?: AnimationSceneId) => void;
  onOpenChaptersOverview: () => void;
  onOpenCivilIntro: () => void;
  onOpenIntro: () => void;
  onOpenAppendices: () => void;
  onOpenAssignments: (tab?: AssignmentTab) => void;
  onOpenAdvanced: () => void;
  onOpenSaved: () => void;
  onExportProgress: () => void;
}

export const UniversityFooter: React.FC<UniversityFooterProps> = memo(({
  langMode,
  theme,
  activeView,
  completedCount,
  savedCount,
  onLangModeChange,
  onToggleTheme,
  onOpenSearch,
  onOpenHome,
  onOpenFaculties,
  onPrefetchFaculty,
  onOpenCalculators,
  onOpenAnimations,
  onOpenChaptersOverview,
  onOpenCivilIntro,
  onOpenIntro,
  onOpenAppendices,
  onOpenAssignments,
  onOpenAdvanced,
  onOpenSaved,
  onExportProgress,
}) => {
  const isFa = langMode !== 'en';
  const NavChevron = isFa ? ArrowLeft : ArrowRight;

  const scrollToTop = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      !!window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const renderFacultyLinks = (ids: readonly FacultyId[]) => (
    <ul className="space-y-1.5">
      {ids.map((id) => {
        const fac = FACULTY_MAP.get(id);
        if (!fac) return null;
        return (
          <li key={fac.id}>
            <button
              type="button"
              onClick={() => onOpenFaculties(fac.id)}
              onMouseEnter={() => onPrefetchFaculty?.(fac.id)}
              onFocus={() => onPrefetchFaculty?.(fac.id)}
              className="group w-full min-h-[34px] flex items-center justify-between gap-2.5 py-1 text-[13px] leading-snug text-start text-[#334A5B] hover:text-[#0066D6] dark:text-[#BDD0DD] dark:hover:text-[#7CC4FF] transition-colors duration-150 cursor-pointer"
            >
              <span className="truncate font-medium">
                {isFa ? fac.titleFa : fac.titleEn}
              </span>
              <span
                dir="ltr"
                className="shrink-0 font-mono-tabular text-[11px] font-semibold text-[#647783] group-hover:text-[#0066D6] dark:text-[#7E94A3] dark:group-hover:text-[#7CC4FF] transition-colors duration-150"
              >
                {fac.code}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  const containerWidthClass =
    activeView === 'calculators' ? 'max-w-[1680px]' : 'max-w-[1320px]';

  return (
    <footer
      aria-label={isFa ? 'پاورقی دانشگاه عمران' : 'Civil Engineering University Footer'}
      className="lg-surface border-x-0 border-b-0 mt-auto mb-16 md:mb-0 relative overflow-hidden"
    >
      {/* Subtle architectural specular top edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#007AFF]/35 dark:via-[#64B5FF]/35 to-transparent"
      />

      <div className={`${containerWidthClass} mx-auto px-4 sm:px-6 lg:px-8 pt-9 pb-7 sm:pt-11 sm:pb-8`}>
        {/* Top Zone: Brand Identity + Live Study Summary + Instant Workspace Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pb-8">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onOpenHome}
                className="group inline-flex items-center gap-3 text-start cursor-pointer min-h-[40px]"
              >
                <img
                  src="/images/university_crest.webp"
                  alt=""
                  width={36}
                  height={36}
                  loading="lazy"
                  decoding="async"
                  className="w-9 h-9 rounded-xl object-cover ring-1 ring-[#173B59]/18 dark:ring-[#7CC4FF]/40 shadow-xs shrink-0 transition-transform duration-200 group-hover:scale-105"
                />
                <div>
                  <div className="text-base sm:text-lg font-extrabold tracking-tight text-[#0F273B] dark:text-white group-hover:text-[#0066D6] dark:group-hover:text-[#7CC4FF] transition-colors">
                    {isFa ? 'دانشگاه عمران' : 'Civil Engineering University'}
                  </div>
                  <div className="text-xs text-[#556773] dark:text-[#94A8B6]">
                    {isFa
                      ? 'آزمایشگاه دیجیتال، کتابخانه تخصصی و استودیو مهندسی عمران'
                      : 'Digital Lab, Reference Library & Civil Engineering Studio'}
                  </div>
                </div>
              </button>
            </div>

            <p className="text-[13px] sm:text-sm text-[#4B6170] dark:text-[#A8BDCC] leading-relaxed">
              {isFa
                ? 'مرجع تعاملی دوزبانه برای آموزش گام‌به‌گام دروس کارشناسی و ارشد مهندسی عمران؛ همراه با درسنامه‌های مستند، ماشین‌حساب‌های مهندسی، شبیه‌سازی سه‌بعدی و بانک مسائل تشریحی.'
                : 'Bilingual interactive platform for undergraduate and graduate civil engineering — uniting documented textbooks, computational labs, 3D simulations, and worked problem banks.'}
            </p>

            {/* Unboxed Clean Academic Metadata Strip */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#556773] dark:text-[#94A8B6] font-medium">
              <span className="font-mono-tabular text-[#173B59] dark:text-[#7CC4FF] font-semibold">
                {isFa ? '۱۳ دانشکده تخصصی' : '13 Faculties'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {isFa ? `${completedCount} واحد تکمیل‌شده` : `${completedCount} completed`}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {isFa ? `${savedCount} مورد نشان‌شده` : `${savedCount} saved`}
              </span>
            </div>
          </div>

          {/* Right Action Controls (Real Working Controls) */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              <UniversityGlassButton
                size="md"
                material="clear"
                cssOnly
                tint={0.34}
                onClick={onOpenSearch}
                icon={<Search className="w-3.5 h-3.5 text-[#173B59] dark:text-[#7CC4FF]" />}
                iconPosition="start"
                className="text-[#0F273B] dark:text-white font-semibold"
              >
                {isFa ? 'جستجو در دانشگاه' : 'Search All'}
              </UniversityGlassButton>

              <UniversityGlassButton
                size="md"
                material="clear"
                cssOnly
                tint={0.34}
                onClick={onExportProgress}
                icon={<Download className="w-3.5 h-3.5 text-[#0066D6] dark:text-[#7CC4FF]" />}
                iconPosition="start"
                className="text-[#0F273B] dark:text-white font-semibold"
              >
                {isFa ? 'پشتیبان پیشرفت' : 'Export Backup'}
              </UniversityGlassButton>

              <UniversityGlassButton
                size="md"
                material="clear"
                cssOnly
                tint={0.34}
                onClick={onToggleTheme}
                className="w-10 !px-0"
                aria-label={
                  theme === 'light'
                    ? isFa
                      ? 'تغییر به حالت شب'
                      : 'Switch to dark mode'
                    : isFa
                      ? 'تغییر به حالت روز'
                      : 'Switch to light mode'
                }
                title={
                  theme === 'light'
                    ? isFa
                      ? 'حالت شب'
                      : 'Dark mode'
                    : isFa
                      ? 'حالت روز'
                      : 'Light mode'
                }
              >
                {theme === 'light' ? (
                  <Moon className="w-4 h-4 text-[#173B59]" />
                ) : (
                  <Sun className="w-4 h-4 text-[#7CC4FF]" />
                )}
              </UniversityGlassButton>

              <UniversityGlassButton
                size="md"
                material="tinted"
                cssOnly
                onClick={scrollToTop}
                icon={<ArrowUp className="w-3.5 h-3.5" />}
                iconPosition="start"
                className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-semibold"
                aria-label={isFa ? 'بازگشت به بالای صفحه' : 'Back to top'}
              >
                {isFa ? 'بالای صفحه' : 'Top'}
              </UniversityGlassButton>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2.5">
              <span className="text-xs text-[#647783] dark:text-[#94A8B6]">
                {isFa ? 'زبان نمایش:' : 'Language:'}
              </span>
              <UniversityGlassTabs<LangMode>
                aria-label={isFa ? 'انتخاب زبان نمایش در پاورقی' : 'Footer display language'}
                size="sm"
                cssOnly
                value={langMode}
                onValueChange={onLangModeChange}
                options={[
                  { value: 'fa', label: 'فارسی' },
                  { value: 'bi', label: 'دوزبانه' },
                  { value: 'en', label: 'EN' },
                ]}
              />
            </div>
          </div>
        </div>

        {/* Middle Directory: 4 Balanced Columns Covering All 13 Faculties, Labs, & Resources */}
        <nav
          aria-label={isFa ? 'دسترسی سریع بخش‌های دانشگاه' : 'University directory links'}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-8 border-y border-[#173B59]/10 dark:border-white/10"
        >
          {/* Column 1: Core & Structural Faculties */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold tracking-wide text-[#173B59] dark:text-[#7CC4FF]">
              {isFa ? 'دانشکده‌های پایه و سازه' : 'Core & Structural Faculties'}
            </h3>
            {renderFacultyLinks(CORE_STRUCTURAL_FACULTIES)}
          </div>

          {/* Column 2: Infrastructure, Geotech, & Specialized */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold tracking-wide text-[#173B59] dark:text-[#7CC4FF]">
              {isFa ? 'زیرساخت، زمین و تخصصی' : 'Infrastructure & Specialized'}
            </h3>
            {renderFacultyLinks(INFRA_SPECIALIZED_FACULTIES)}
          </div>

          {/* Column 3: Labs & Interactive Simulators */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#173B59] dark:text-[#7CC4FF]">
              {isFa ? 'آزمایشگاه‌ها و ابزارها' : 'Labs & Simulators'}
            </h3>
            <ul className="space-y-1.5">
              <li>
                <FooterActionLink
                  icon={<GraduationCap className="w-3.5 h-3.5 shrink-0" />}
                  label={isFa ? 'فهرست جامع ۱۳ دانشکده' : 'All 13 Faculties Directory'}
                  onClick={() => onOpenFaculties(null)}
                  Chevron={NavChevron}
                />
              </li>
              <li>
                <FooterActionLink
                  icon={<Calculator className="w-3.5 h-3.5 shrink-0" />}
                  label={isFa ? 'آزمایشگاه‌های محاسباتی عمران' : 'Engineering Calculators Hub'}
                  onClick={() => onOpenCalculators()}
                  Chevron={NavChevron}
                />
              </li>
              <li>
                <FooterActionLink
                  icon={<Compass className="w-3.5 h-3.5 shrink-0" />}
                  label={isFa ? 'تحلیلگر قاب و خرپای ۲بعدی' : '2D Frame & Truss Analyzer'}
                  onClick={() => onOpenCalculators('frame_2d')}
                  Chevron={NavChevron}
                />
              </li>
              <li>
                <FooterActionLink
                  icon={<Layers className="w-3.5 h-3.5 shrink-0" />}
                  label={isFa ? 'آزمایشگاه دینامیک سازه چوپرا' : 'Chopra Dynamics Lab'}
                  onClick={() => onOpenCalculators('chopra_dynamics')}
                  Chevron={NavChevron}
                />
              </li>
              <li>
                <FooterActionLink
                  icon={<Sparkles className="w-3.5 h-3.5 shrink-0" />}
                  label={isFa ? 'استودیو انیمیشن سه‌بعدی' : '3D Structural Animation Studio'}
                  onClick={() => onOpenAnimations('tension_comp')}
                  Chevron={NavChevron}
                />
              </li>
              <li>
                <FooterActionLink
                  icon={<BookOpen className="w-3.5 h-3.5 shrink-0" />}
                  label={isFa ? '۱۶ فصل مقاومت مصالح (۳بعدی)' : '16 Core Mechanics Chapters'}
                  onClick={onOpenChaptersOverview}
                  Chevron={NavChevron}
                />
              </li>
            </ul>
          </div>

          {/* Column 4: Academic References & Personal Workspace */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#173B59] dark:text-[#7CC4FF]">
              {isFa ? 'منابع و مسیر مطالعه' : 'Resources & Study Path'}
            </h3>
            <ul className="space-y-1.5">
              <li>
                <FooterActionLink
                  icon={<GraduationCap className="w-3.5 h-3.5 shrink-0" />}
                  label={isFa ? 'پیش‌فصل ۰: شروع از پایه' : 'Pre-Ch. 0: Start From Zero'}
                  onClick={onOpenCivilIntro}
                  Chevron={NavChevron}
                />
              </li>
              <li>
                <FooterActionLink
                  icon={<BookOpen className="w-3.5 h-3.5 shrink-0" />}
                  label={isFa ? 'فصل ۰: مقدمه مقاومت مصالح' : 'Ch. 0: Mechanics Intro'}
                  onClick={onOpenIntro}
                  Chevron={NavChevron}
                />
              </li>
              <li>
                <FooterActionLink
                  icon={<TableProperties className="w-3.5 h-3.5 shrink-0" />}
                  label={isFa ? 'ضمائم، پروفیل‌ها و جداول مهندسی' : 'Steel Tables & Deflections'}
                  onClick={onOpenAppendices}
                  Chevron={NavChevron}
                />
              </li>
              <li>
                <FooterActionLink
                  icon={<Compass className="w-3.5 h-3.5 shrink-0" />}
                  label={isFa ? 'مسائل تشریحی و آزمون‌ها' : 'Solved Problems & Exams'}
                  onClick={() => onOpenAssignments('solved')}
                  Chevron={NavChevron}
                />
              </li>
              <li>
                <FooterActionLink
                  icon={<Sparkles className="w-3.5 h-3.5 shrink-0" />}
                  label={isFa ? '۱۸ مبحث پیشرفته سازه و FEM' : '18 Advanced Topics & FEM'}
                  onClick={onOpenAdvanced}
                  Chevron={NavChevron}
                />
              </li>
              <li>
                <FooterActionLink
                  icon={<Bookmark className="w-3.5 h-3.5 shrink-0" />}
                  label={
                    isFa
                      ? `نشان‌شده‌ها (${savedCount}) و پشتیبان‌گیری`
                      : `Bookmarks (${savedCount}) & Backup`
                  }
                  onClick={onOpenSaved}
                  Chevron={NavChevron}
                />
              </li>
            </ul>
          </div>
        </nav>

        {/* Bottom Legal, Standards & Developer Attribution Strip */}
        <div className="pt-6 flex flex-col lg:flex-row items-center justify-between gap-3 text-xs text-[#556773] dark:text-[#94A8B6]">
          <p className="text-center lg:text-start leading-relaxed">
            {isFa
              ? 'مبتنی بر استانداردها و مراجع معتبر: ACI 318-19 · AISC 360-22 · Chopra 4e · Hibbeler · Eurocode · مباحث مقررات ملی ساختمان'
              : 'Grounded in canonical codes & references: ACI 318-19 · AISC 360-22 · Chopra 4e · Hibbeler · Eurocode'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 shrink-0">
            <span className="font-semibold text-[#173B59] dark:text-slate-200">
              {isFa ? '© ۲۰۲۶ دانشگاه عمران' : '© 2026 Civil Engineering University'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isFa ? 'توسعه‌دهنده: مرتضی عبدی' : 'Developer: Morteza Abdi'}
            </span>
            <span aria-hidden="true">·</span>
            <a
              href="mailto:morteza.abdi@gmail.com"
              dir="ltr"
              className="font-mono-tabular text-[#0066D6] dark:text-[#7CC4FF] font-semibold hover:underline"
            >
              morteza.abdi@gmail.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
});

UniversityFooter.displayName = 'UniversityFooter';

const FooterActionLink: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  Chevron: React.ComponentType<{ className?: string }>;
}> = ({ icon, label, onClick, Chevron }) => (
  <button
    type="button"
    onClick={onClick}
    className="group w-full min-h-[36px] flex items-center justify-between gap-2 py-1 text-[13px] leading-snug text-start text-[#334A5B] hover:text-[#0066D6] dark:text-[#BDD0DD] dark:hover:text-[#7CC4FF] transition-colors duration-150 cursor-pointer"
  >
    <span className="inline-flex items-center gap-2 min-w-0">
      <span className="text-[#647783] group-hover:text-[#0066D6] dark:text-[#7E94A3] dark:group-hover:text-[#7CC4FF] transition-colors duration-150">
        {icon}
      </span>
      <span className="truncate font-medium">{label}</span>
    </span>
    <Chevron className="w-3.5 h-3.5 shrink-0 opacity-0 -translate-x-1 rtl:translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150" />
  </button>
);
