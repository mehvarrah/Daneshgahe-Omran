import React, { memo, useId, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Building2,
  ChevronDown,
  Download,
  FlaskConical,
  Github,
  Info,
  Moon,
  Route,
  Scale,
  Search,
  Sun,
} from 'lucide-react';
import './footer.css';
import type { LangMode } from '../../contracts/app';
import { LANG_MODE_META } from '../../platform/i18n/bilingual';
import type { FacultyId } from '../../data/university_faculties';
import {
  HOME_FACULTIES_LITE,
  HOME_STATS,
  type HomeFacultySummary,
} from '../../data/home_catalog_lite';
import type { CalculatorId } from '../../contracts/calculator_modes';
import type { AnimationSceneId } from '../structural/StructuralAnimationStudio';
import type { AssignmentTab } from '../views/NativeAssignmentsView';
import { UniversityGlassButton, UniversityGlassTabs } from '../university-glass';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

const CORE_STRUCTURAL_FACULTIES: readonly FacultyId[] = [
  'fac01',
  'fac02',
  'fac05',
  'fac06',
  'fac07',
  'fac12',
  'fac14',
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

/**
 * Concise, natural footer display labels so neither Persian nor English faculty titles
 * truncate mid-word while keeping full canonical titles on hover (`title` attribute).
 */
const FOOTER_FACULTY_LABEL_OVERRIDES: Partial<
  Record<FacultyId, { fa?: string; en?: string }>
> = {
  fac03: { en: 'Soil Mechanics & Foundations' },
  fac04: { en: 'Highway & Transportation' },
  fac05: { en: 'Concrete & Reinforced Concrete' },
  fac07: { en: 'Earthquake & Structural Dynamics' },
  fac08: { en: 'Water & Environmental Engineering' },
  fac09: { en: 'Surveying & Geomatics' },
  fac10: { en: 'Construction Management' },
  fac11: { en: 'Special Structures & Bridges' },
  fac12: {
    fa: 'ریاضیات و محاسبات مهندسی عمران',
    en: 'Engineering Mathematics & Computing',
  },
  fac13: {
    fa: 'زبان انگلیسی عمومی و تخصصی عمران',
    en: 'General & Civil Engineering English',
  },
};

const FACULTY_MAP = new Map<FacultyId, HomeFacultySummary>(
  HOME_FACULTIES_LITE.map((fac) => [fac.id, fac])
);

type FooterSectionId = 'core' | 'infra' | 'labs' | 'resources';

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
  onOpenJourney?: () => void;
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
  onOpenJourney,
}) => {
  const isFa = langMode !== 'en';
  const NavChevron = isFa ? ArrowLeft : ArrowRight;
  const [openMobileSection, setOpenMobileSection] = useState<FooterSectionId | null>(null);
  // Mobile footer starts collapsed into a slim disclosure bar (like the
  // compact home sections) so it adds no long scroll; desktop stays open.
  const [footerOpen, setFooterOpen] = useState(false);
  const footerPanelId = useId();

  const toggleMobileSection = (id: FooterSectionId) => {
    setOpenMobileSection((prev) => (prev === id ? null : id));
  };

  const scrollToTop = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      !!window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const renderFacultyItem = (fac: HomeFacultySummary) => {
    const override = FOOTER_FACULTY_LABEL_OVERRIDES[fac.id];
    const displayLabel = isFa
      ? (override?.fa ?? fac.titleFa)
      : (override?.en ?? fac.titleEn);
    const fullTitle = isFa ? fac.titleFa : fac.titleEn;

    return (
      <li key={fac.id}>
        <button
          type="button"
          title={fullTitle}
          onClick={() => onOpenFaculties(fac.id)}
          onMouseEnter={() => onPrefetchFaculty?.(fac.id)}
          onFocus={() => onPrefetchFaculty?.(fac.id)}
          className="group w-full min-h-[44px] sm:min-h-[32px] flex items-center justify-start gap-2.5 py-1 text-[13px] leading-snug text-start text-[#2F4658] hover:text-[#0066D6] dark:text-[#BDD0DD] dark:hover:text-[#7CC4FF] transition-colors duration-150 cursor-pointer"
        >
          <span
            dir="ltr"
            className="w-[54px] shrink-0 text-left rtl:text-right font-mono-tabular text-[11px] font-semibold tracking-tight text-[#4A6070] group-hover:text-[#0058BC] dark:text-[#9AB1C2] dark:group-hover:text-[#7CC4FF] transition-colors duration-150"
          >
            {fac.code}
          </span>
          <span className="truncate font-medium">{displayLabel}</span>
        </button>
      </li>
    );
  };

  const containerWidthClass =
    activeView === 'calculators' ? 'max-w-[1680px]' : 'max-w-[1320px]';

  return (
    <footer
      aria-label={isFa ? 'پاورقی دانشگاه عمران' : 'Civil Engineering University Footer'}
      className="campus-footer mt-auto relative"
    >
      {/* Bottom padding on mobile keeps the card clear of the bottom dock. */}
      <div className={`${containerWidthClass} mx-auto px-3 sm:px-6 lg:px-8 pt-4 pb-24 sm:pt-6 md:pb-6`}>
       <div className="campus-footer-card">
        {/* Mobile-only disclosure bar: slim and eye-catching while collapsed. */}
        <button
          type="button"
          onClick={() => setFooterOpen((open) => !open)}
          aria-expanded={footerOpen}
          aria-controls={footerPanelId}
          aria-label={
            footerOpen
              ? isFa
                ? 'بستن پاورقی و پیوندها'
                : 'Close footer and links'
              : isFa
                ? 'باز کردن پاورقی و پیوندها'
                : 'Open footer and links'
          }
          className="campus-footer-disclosure sm:hidden"
        >
          <img
            src="/images/university_crest.webp?v=2"
            alt=""
            width={36}
            height={36}
            loading="lazy"
            decoding="async"
            className="w-9 h-9 rounded-xl object-cover ring-1 ring-[#173B59]/18 dark:ring-[#7CC4FF]/40 shadow-xs shrink-0"
          />
          <span className="min-w-0 text-start">
            <span className="block text-[15px] font-extrabold tracking-tight text-[#0F273B] dark:text-white">
              {isFa ? 'دانشگاه عمران' : 'Civil Engineering University'}
            </span>
            <span className="block text-xs text-[#556773] dark:text-[#94A8B6]">
              {isFa ? 'پاورقی و پیوندهای دانشگاه' : 'Footer & university links'}
            </span>
          </span>
          <span className="campus-footer-disclosure-chevron" aria-hidden="true">
            <ChevronDown className="w-5 h-5" />
          </span>
        </button>
        <div
          id={footerPanelId}
          className={`${footerOpen ? 'block' : 'hidden'} sm:block`}
        >
        <div className="campus-footer-bridge" aria-hidden="true">
          <img src="/images/campus-bridge.svg" alt="" loading="lazy" decoding="async" />
        </div>
        <div className="px-4 sm:px-6 lg:px-8 pb-5 sm:pb-6 -mt-3 relative">
        {/* Top Zone: Brand Identity + Academic Summary + Optical-Center Utility Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5">
          <div className="space-y-1.5 max-w-xl">
            <button
              type="button"
              onClick={onOpenHome}
              className="group inline-flex items-center gap-3 text-start cursor-pointer min-h-[38px]"
            >
              <img
                src="/images/university_crest.webp?v=2"
                alt=""
                width={36}
                height={36}
                loading="lazy"
                decoding="async"
                className="w-9 h-9 rounded-xl object-cover ring-1 ring-[#173B59]/18 dark:ring-[#7CC4FF]/40 shadow-xs shrink-0 transition-transform duration-200 group-hover:scale-105"
              />
              <div>
                <div className="text-[15px] sm:text-base font-extrabold tracking-tight text-[#0F273B] dark:text-white group-hover:text-[#0066D6] dark:group-hover:text-[#7CC4FF] transition-colors">
                  {isFa ? 'دانشگاه عمران' : 'Civil Engineering University'}
                </div>
                <div className="text-xs text-[#556773] dark:text-[#94A8B6]">
                  {isFa
                    ? 'آزمایشگاه دیجیتال، کتابخانه تخصصی و استودیو مهندسی عمران'
                    : 'Digital Lab, Reference Library & Civil Engineering Studio'}
                </div>
              </div>
            </button>

            <p className="text-[12.5px] sm:text-[13px] text-[#4B6170] dark:text-[#A8BDCC] leading-relaxed">
              {isFa
                ? 'مرجع تعاملی دوزبانه آموزش دروس کارشناسی و ارشد مهندسی عمران؛ همراه با درسنامه‌های مستند، آزمایشگاه‌های محاسباتی، شبیه‌سازی سه‌بعدی و بانک مسائل تشریحی.'
                : 'Bilingual interactive platform for civil engineering — uniting documented textbooks, computational labs, 3D simulations, and worked problem banks.'}
            </p>

            {/* Quiet Unboxed Academic Stats Line */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#556773] dark:text-[#94A8B6] font-medium pt-0.5">
              <span className="font-mono-tabular text-[#173B59] dark:text-[#7CC4FF] font-semibold">
                {isFa ? `${HOME_STATS.totalFaculties.toLocaleString('fa-IR')} دانشکده تخصصی` : `${HOME_STATS.totalFaculties} Faculties`}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {isFa ? `${completedCount} درس و ماژول تکمیل‌شده` : `${completedCount} lessons & modules completed`}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {isFa ? `${savedCount} مورد نشان‌شده` : `${savedCount} saved`}
              </span>
            </div>
          </div>

          {/* Unified Compact Utility Bar */}
          <div className="flex flex-wrap items-center gap-2 lg:justify-end shrink-0">
            <UniversityGlassTabs<LangMode>
              aria-label={isFa ? 'انتخاب زبان نمایش در پاورقی' : 'Footer display language'}
              size="sm"
              cssOnly
              value={langMode}
              onValueChange={onLangModeChange}
              options={[
                {
                  value: 'fa',
                  label: 'فارسی',
                  title: isFa ? LANG_MODE_META.fa.descriptionFa : LANG_MODE_META.fa.descriptionEn,
                },
                {
                  value: 'bi',
                  label: 'دوزبانه',
                  title: isFa ? LANG_MODE_META.bi.descriptionFa : LANG_MODE_META.bi.descriptionEn,
                },
                {
                  value: 'en',
                  label: 'EN',
                  title: isFa ? LANG_MODE_META.en.descriptionFa : LANG_MODE_META.en.descriptionEn,
                },
              ]}
            />

            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-5 w-px bg-[#173B59]/12 dark:bg-white/12 mx-0.5"
            />

            <UniversityGlassButton
              size="sm"
              material="clear"
              cssOnly
              tint={0.32}
              onClick={onOpenSearch}
              icon={<Search className="w-3.5 h-3.5 text-[#173B59] dark:text-[#7CC4FF]" />}
              iconPosition="start"
              className="text-[#0F273B] dark:text-white font-semibold"
            >
              {isFa ? 'جستجو' : 'Search'}
            </UniversityGlassButton>

            <UniversityGlassButton
              size="sm"
              material="clear"
              cssOnly
              tint={0.32}
              onClick={onExportProgress}
              icon={<Download className="w-3.5 h-3.5 text-[#0066D6] dark:text-[#7CC4FF]" />}
              iconPosition="start"
              className="text-[#0F273B] dark:text-white font-semibold"
            >
              {isFa ? 'پشتیبان' : 'Backup'}
            </UniversityGlassButton>

            <PWAInstallButton langMode={langMode} variant="footer" />

            <UniversityGlassButton
              size="sm"
              material="clear"
              cssOnly
              tint={0.32}
              onClick={onToggleTheme}
              className="w-9 !px-0"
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
                <Moon className="w-3.5 h-3.5 text-[#173B59]" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-[#7CC4FF]" />
              )}
            </UniversityGlassButton>

            <UniversityGlassButton
              size="sm"
              material="clear"
              cssOnly
              tint={0.38}
              onClick={scrollToTop}
              icon={<ArrowUp className="w-3.5 h-3.5 text-[#0066D6] dark:text-[#7CC4FF]" />}
              iconPosition="start"
              className="text-[#173B59] dark:text-[#7CC4FF] font-semibold"
              aria-label={isFa ? 'بازگشت به بالای صفحه' : 'Back to top'}
            >
              {isFa ? 'بالای صفحه' : 'Top'}
            </UniversityGlassButton>
          </div>
        </div>


        {/* Essential quick links: simple, thumb-friendly, campus subject colors */}
        <nav
          aria-label={isFa ? 'پیوندهای ضروری' : 'Essential links'}
          className="campus-footer-quick pb-5"
        >
          <button type="button" className="campus-footer-chip" onClick={() => onOpenFaculties(null)}>
            <Building2 className="text-[#0058bc] dark:text-[#76bdff]" />
            <span>{isFa ? 'دانشکده‌ها' : 'Faculties'}</span>
          </button>
          <button type="button" className="campus-footer-chip" onClick={() => onOpenJourney?.()}>
            <Route className="text-[#008477] dark:text-[#5ae1c2]" />
            <span>{isFa ? 'مسیر یادگیری' : 'Learning Path'}</span>
          </button>
          <button type="button" className="campus-footer-chip" onClick={() => onOpenCalculators()}>
            <FlaskConical className="text-[#8151d8] dark:text-[#bca3ff]" />
            <span>{isFa ? 'آزمایشگاه' : 'Labs'}</span>
          </button>
          <button type="button" className="campus-footer-chip" onClick={onOpenCivilIntro}>
            <Info className="text-[#d66b19] dark:text-[#ffb25f]" />
            <span>{isFa ? 'دربارهٔ دانشگاه' : 'About'}</span>
          </button>
          <a
            className="campus-footer-chip"
            href="https://github.com/mehvarrah/Daneshgahe-Omran"
            target="_blank"
            rel="noreferrer"
          >
            <Github className="text-[#173b59] dark:text-[#eef6ff]" />
            <span>GitHub</span>
          </a>
          <a
            className="campus-footer-chip"
            href="https://github.com/mehvarrah/Daneshgahe-Omran/blob/main/LICENSE"
            target="_blank"
            rel="noreferrer"
          >
            <Scale className="text-[#b8860b] dark:text-[#ffd166]" />
            <span>{isFa ? 'مجوز GPL-3.0' : 'GPL-3.0 License'}</span>
          </a>
        </nav>

        {/* Middle Directory: Asymmetric 4-Column Desktop Grid (7 Balanced Rows Per Column) + Mobile Accordion */}
        <nav
          aria-label={isFa ? 'دسترسی سریع بخش‌های دانشگاه' : 'University directory links'}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.18fr_1.24fr_1fr_0.96fr] divide-y divide-[#173B59]/10 dark:divide-white/10 sm:divide-y-0 sm:gap-x-8 sm:gap-y-6 lg:gap-x-8 xl:gap-x-10 py-1 sm:py-5 border-y border-[#173B59]/10 dark:border-white/10"
        >
          {/* Column 1: Core & Structural Faculties (6 + All-Faculties Directory = 7 rows) */}
          <FooterColumn
            id="core"
            title={isFa ? 'دانشکده‌های پایه و سازه' : 'Core & Structural'}
            countLabel={isFa ? '۷ مورد' : '7 links'}
            isOpen={openMobileSection === 'core'}
            onToggle={() => toggleMobileSection('core')}
          >
            {CORE_STRUCTURAL_FACULTIES.map((id) => {
              const fac = FACULTY_MAP.get(id);
              return fac ? renderFacultyItem(fac) : null;
            })}
            <li>
              <button
                type="button"
                onClick={() => onOpenFaculties(null)}
                className="group w-full min-h-[44px] sm:min-h-[32px] flex items-center justify-start gap-2.5 py-1 text-[13px] leading-snug text-start text-[#0058BC] hover:text-[#004494] dark:text-[#7CC4FF] dark:hover:text-[#A8D8FF] transition-colors duration-150 cursor-pointer"
              >
                <span
                  dir="ltr"
                  className="w-[54px] shrink-0 text-left rtl:text-right font-mono-tabular text-[11px] font-bold tracking-tight"
                >
                  {`ALL ${HOME_STATS.totalFaculties}`}
                </span>
                <span className="inline-flex items-center gap-1.5 min-w-0 font-semibold">
                  <span className="truncate">
                    {isFa ? `فهرست جامع ${HOME_STATS.totalFaculties.toLocaleString('fa-IR')} دانشکده` : `All ${HOME_STATS.totalFaculties} Faculties Directory`}
                  </span>
                  <NavChevron className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </span>
              </button>
            </li>
          </FooterColumn>

          {/* Column 2: Infrastructure, Geotech, & Specialized (7 faculties = 7 rows) */}
          <FooterColumn
            id="infra"
            title={isFa ? 'زیرساخت، زمین و تخصصی' : 'Infrastructure & Specialized'}
            countLabel={isFa ? '۷ مورد' : '7 links'}
            isOpen={openMobileSection === 'infra'}
            onToggle={() => toggleMobileSection('infra')}
          >
            {INFRA_SPECIALIZED_FACULTIES.map((id) => {
              const fac = FACULTY_MAP.get(id);
              return fac ? renderFacultyItem(fac) : null;
            })}
          </FooterColumn>

          {/* Column 3: Labs & Interactive Simulators (7 clean typographic rows) */}
          <FooterColumn
            id="labs"
            title={isFa ? 'آزمایشگاه‌ها و ابزارها' : 'Labs & Simulators'}
            countLabel={isFa ? '۷ مورد' : '7 links'}
            isOpen={openMobileSection === 'labs'}
            onToggle={() => toggleMobileSection('labs')}
            className="lg:border-s lg:border-[#173B59]/10 dark:lg:border-white/10 lg:ps-8"
          >
            <li>
              <FooterActionLink
                label={isFa ? 'آزمایشگاه‌های محاسباتی عمران' : 'Engineering Calculators Hub'}
                onClick={() => onOpenCalculators()}
                Chevron={NavChevron}
              />
            </li>
            <li>
              <FooterActionLink
                label={isFa ? 'تحلیلگر قاب و خرپای ۲بعدی' : '2D Frame & Truss Analyzer'}
                onClick={() => onOpenCalculators('frame_2d')}
                Chevron={NavChevron}
              />
            </li>
            <li>
              <FooterActionLink
                label={isFa ? 'آزمایشگاه دینامیک سازه چوپرا' : 'Chopra Dynamics Lab'}
                onClick={() => onOpenCalculators('chopra_dynamics')}
                Chevron={NavChevron}
              />
            </li>
            <li>
              <FooterActionLink
                label={isFa ? 'آزمایشگاه بتن‌آرمه و فولاد' : 'Concrete & Steel Design Lab'}
                onClick={() => onOpenCalculators('concrete_lab')}
                Chevron={NavChevron}
              />
            </li>
            <li>
              <FooterActionLink
                label={isFa ? 'آزمایشگاه مکانیک خاک و پی' : 'Soil & Foundation Lab'}
                onClick={() => onOpenCalculators('geotech_lab')}
                Chevron={NavChevron}
              />
            </li>
            <li>
              <FooterActionLink
                label={isFa ? 'استودیو انیمیشن سه‌بعدی' : '3D Animation Studio'}
                onClick={() => onOpenAnimations('tension_comp')}
                Chevron={NavChevron}
              />
            </li>
            <li>
              <FooterActionLink
                label={isFa ? '۱۶ فصل مقاومت مصالح (۳بعدی)' : '16 Core Mechanics Chapters'}
                onClick={onOpenChaptersOverview}
                Chevron={NavChevron}
              />
            </li>
          </FooterColumn>

          {/* Column 4: Academic References & Personal Workspace (7 clean typographic rows) */}
          <FooterColumn
            id="resources"
            title={isFa ? 'منابع و مسیر مطالعه' : 'Resources & Study Path'}
            countLabel={isFa ? '۷ مورد' : '7 links'}
            isOpen={openMobileSection === 'resources'}
            onToggle={() => toggleMobileSection('resources')}
          >
            <li>
              <FooterActionLink
                label={isFa ? 'پیش‌فصل ۰: شروع از پایه' : 'Pre-Ch. 0: Start From Zero'}
                onClick={onOpenCivilIntro}
                Chevron={NavChevron}
              />
            </li>
            <li>
              <FooterActionLink
                label={isFa ? 'فصل ۰: مقدمه مقاومت مصالح' : 'Ch. 0: Mechanics Intro'}
                onClick={onOpenIntro}
                Chevron={NavChevron}
              />
            </li>
            <li>
              <FooterActionLink
                label={isFa ? 'ضمائم، پروفیل‌ها و جداول' : 'Steel Tables & Deflections'}
                onClick={onOpenAppendices}
                Chevron={NavChevron}
              />
            </li>
            <li>
              <FooterActionLink
                label={isFa ? 'مسائل تشریحی و آزمون‌ها' : 'Solved Problems & Exams'}
                onClick={() => onOpenAssignments('solved')}
                Chevron={NavChevron}
              />
            </li>
            <li>
              <FooterActionLink
                label={isFa ? '۱۸ مبحث پیشرفته سازه و FEM' : '18 Advanced Topics & FEM'}
                onClick={onOpenAdvanced}
                Chevron={NavChevron}
              />
            </li>
            <li>
              <FooterActionLink
                label={
                  isFa
                    ? `موارد نشان‌شده (${savedCount})`
                    : `Saved Bookmarks (${savedCount})`
                }
                onClick={onOpenSaved}
                Chevron={NavChevron}
              />
            </li>
            <li>
              <FooterActionLink
                label={isFa ? 'پشتیبان‌گیری از پیشرفت' : 'Export Progress Backup'}
                onClick={onExportProgress}
                Chevron={NavChevron}
              />
            </li>
          </FooterColumn>
        </nav>

        {/* Bottom Legal, Standards & Developer Attribution Strip */}
        <div className="pt-4 sm:pt-5 flex flex-col lg:flex-row items-center justify-between gap-2 text-xs text-[#556773] dark:text-[#94A8B6]">
          <p className="text-center lg:text-start leading-relaxed">
            {isFa
              ? 'مبتنی بر استانداردها و مراجع معتبر: ACI 318-19 · AISC 360-22 · Chopra 4e · Hibbeler · Eurocode · مباحث مقررات ملی ساختمان'
              : 'Grounded in canonical codes & references: ACI 318-19 · AISC 360-22 · Chopra 4e · Hibbeler · Eurocode'}
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-x-2.5 gap-y-1 shrink-0">
            <div className="flex items-center justify-center gap-2">
              <span className="font-semibold text-[#173B59] dark:text-slate-200">
                {isFa ? '© ۲۰۲۶ دانشگاه عمران' : '© 2026 Civil Engineering University'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {isFa ? 'توسعه‌دهنده: مرتضی عبدی' : 'Developer: Morteza Abdi'}
              </span>
            </div>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <a
              href="mailto:morteza.abdi@gmail.com"
              dir="ltr"
              className="font-mono-tabular text-[#0058BC] dark:text-[#7CC4FF] font-semibold hover:underline"
            >
              morteza.abdi@gmail.com
            </a>
          </div>
        </div>
        </div>
        </div>
       </div>
      </div>
    </footer>
  );
});

UniversityFooter.displayName = 'UniversityFooter';

const FooterColumn: React.FC<{
  id: FooterSectionId;
  title: string;
  countLabel: string;
  isOpen: boolean;
  onToggle: () => void;
  className?: string;
  children: React.ReactNode;
}> = ({ id, title, countLabel, isOpen, onToggle, className = '', children }) => {
  const listId = `footer-section-${id}`;
  return (
    <div className={`py-1 sm:py-0 sm:space-y-2 ${className}`}>
      {/* Mobile accordion trigger (< sm) */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={listId}
        className="sm:hidden w-full min-h-[44px] flex items-center justify-between gap-2 py-2 text-start cursor-pointer"
      >
        <span className="text-xs font-bold tracking-wide text-[#173B59] dark:text-[#7CC4FF]">
          {title}
        </span>
        <span className="inline-flex items-center gap-2 text-[11px] font-medium text-[#4A6070] dark:text-[#9AB1C2]">
          <span>{countLabel}</span>
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {/* Tablet/Desktop always-visible heading (sm+) */}
      <h3 className="hidden sm:block text-[11px] font-bold tracking-wide text-[#173B59] dark:text-[#7CC4FF]">
        {title}
      </h3>

      <ul
        id={listId}
        className={`${isOpen ? 'block pb-2.5' : 'hidden'} sm:block sm:pb-0 space-y-0.5 sm:space-y-1`}
      >
        {children}
      </ul>
    </div>
  );
};

const FooterActionLink: React.FC<{
  label: string;
  onClick: () => void;
  Chevron: React.ComponentType<{ className?: string }>;
}> = ({ label, onClick, Chevron }) => (
  <button
    type="button"
    onClick={onClick}
    className="group w-full min-h-[44px] sm:min-h-[32px] flex items-center justify-start gap-1.5 py-1 text-[13px] leading-snug text-start text-[#2F4658] hover:text-[#0066D6] dark:text-[#BDD0DD] dark:hover:text-[#7CC4FF] transition-colors duration-150 cursor-pointer"
  >
    <span className="truncate font-medium">{label}</span>
    <Chevron className="w-3.5 h-3.5 shrink-0 opacity-0 -translate-x-1 rtl:translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-[opacity,transform] duration-150" />
  </button>
);
