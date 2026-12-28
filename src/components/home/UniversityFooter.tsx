import React, { memo, useId, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Building2,
  ChevronDown,
  Download,
  FlaskConical,
  BookOpen,
  Landmark,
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
import { UniversityGlassTabs } from '../university-glass';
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
          <span className="font-medium">{displayLabel}</span>
        </button>
      </li>
    );
  };

  const containerWidthClass =
    activeView === 'calculators' ? 'max-w-[1680px]' : 'max-w-[1320px]';

  const name = isFa ? 'دانشگاه عمران' : 'Civil Engineering University';
  const number = (value: number) => value.toLocaleString(isFa ? 'fa-IR' : 'en-US');
  const brand = (
    <span className="campus-footer-brand">
      <img src="/images/university_crest.webp?v=2" width={44} height={44}
        alt="" loading="lazy" decoding="async" />
      <span>
        <strong>{name}</strong>
        <span className="flex items-center gap-1 sm:hidden">
          {isFa ? 'پاورقی و پیوندهای دانشگاه' : 'University links'}
          <ChevronDown className="campus-footer-disclosure-chevron" size={16} aria-hidden="true" />
        </span>
        <span className="hidden sm:block">
          {isFa ? 'از کلاس تا کارگاه' : 'From the classroom to the construction site'}
        </span>
      </span>
    </span>
  );

  return (
    <footer aria-label={isFa ? 'پاورقی دانشگاه عمران' : 'Civil Engineering University Footer'}
      className="campus-footer mt-auto">
      <div className={`${containerWidthClass} campus-footer-wrap mx-auto px-3.5 sm:px-6 lg:px-8`}>
        <div className="campus-footer-card">
          <div className="campus-footer-banner">
            <div className="campus-footer-bridge" aria-hidden="true" />
            <button type="button" className="campus-footer-disclosure sm:hidden"
              onClick={() => setFooterOpen((open) => !open)}
              aria-expanded={footerOpen} aria-controls={footerPanelId}>
              {brand}
            </button>
            <button type="button" className="campus-footer-home hidden sm:block"
              onClick={onOpenHome} aria-label={isFa ? 'صفحه اصلی دانشگاه عمران' : 'University home'}>
              {brand}
            </button>
            <button type="button" className="campus-footer-top" onClick={scrollToTop}
              aria-label={isFa ? 'بازگشت به بالای صفحه' : 'Back to top'}>
              <ArrowUp size={19} />
            </button>
          </div>
          <div id={footerPanelId} className={`${footerOpen ? 'block' : 'hidden'} sm:block`}>
            <div className="campus-footer-body">
              <nav
                aria-label={isFa ? 'پیوندهای ضروری' : 'Essential links'}
                className="campus-footer-quick"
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


              <nav
                aria-label={isFa ? 'دسترسی سریع بخش‌های دانشگاه' : 'University directory links'}
                className="campus-footer-directory"
              >
                <FooterColumn
                  id="core"
                  title={isFa ? 'دانشکده‌های پایه و سازه' : 'Core & Structural'}
                  isFa={isFa}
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
                        <span>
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
                  isFa={isFa}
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
                  isFa={isFa}
                  isOpen={openMobileSection === 'labs'}
                  onToggle={() => toggleMobileSection('labs')}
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
                  isFa={isFa}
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
                          ? `موارد نشان‌شده (${number(savedCount)})`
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

              <div className="campus-footer-toolbar">
                <div className="campus-footer-numbers">
                  <span>{number(HOME_STATS.totalFaculties)} {isFa ? 'دانشکده' : 'faculties'}</span>
                  {completedCount > 0 && <span>{number(completedCount)} {isFa ? 'تکمیل‌شده' : 'completed'}</span>}
                  {savedCount > 0 && <span>{number(savedCount)} {isFa ? 'نشان‌شده' : 'saved'}</span>}
                </div>
                <div className="campus-footer-preferences">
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
                  <button type="button" onClick={onToggleTheme}
                    aria-label={theme === 'light' ? (isFa ? 'حالت شب' : 'Dark mode') : (isFa ? 'حالت روز' : 'Light mode')}>
                    {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                  </button>
                </div>
                <div className="campus-footer-tools">
                  <button type="button" onClick={onOpenSearch}>
                    <Search size={16} />{isFa ? 'جستجو' : 'Search'}
                  </button>
                  <button type="button" onClick={onExportProgress}>
                    <Download size={16} />{isFa ? 'پشتیبان' : 'Backup'}
                  </button>
                  <PWAInstallButton langMode={langMode} variant="footer" />
                </div>
              </div>
              <div className="campus-footer-legal">
                <p>
                  {isFa ? 'مراجع آموزشی' : 'References'} · <bdi dir="ltr">ACI 318-19 · AISC 360-22 · Chopra 4e · Hibbeler · Eurocode</bdi>
                  {isFa && ' · مباحث مقررات ملی ساختمان'}
                </p>
                <div>
                  <span>© {isFa ? '۲۰۲۶' : '2026'} {name}</span>
                  <a href="mailto:morteza.abdi@gmail.com" title="morteza.abdi@gmail.com">
                    {isFa ? 'توسعه‌دهنده مرتضی عبدی' : 'Developed by Morteza Abdi'}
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
  isFa: boolean;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}> = ({ id, title, isFa, isOpen, onToggle, children }) => {
  const count = React.Children.toArray(children).length;
  const Icon = { core: Landmark, infra: Building2, labs: FlaskConical, resources: BookOpen }[id];
  const heading = <><Icon size={18} aria-hidden="true" />{title}</>;
  const listId = `footer-section-${id}`;
  return (
    <div className="min-w-0">
      {/* Mobile accordion trigger (< sm) */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={listId}
        className="sm:hidden w-full min-h-14 flex items-center justify-between gap-2 text-start cursor-pointer"
      >
        <span className="campus-footer-heading">{heading}</span>
        <span className="inline-flex items-center gap-2 text-xs text-[#4A6070] dark:text-[#9AB1C2]">
          {count.toLocaleString(isFa ? 'fa-IR' : 'en-US')}
          <ChevronDown size={16} aria-hidden="true" className={isOpen ? 'rotate-180' : ''} />
        </span>
      </button>
      <h3 className="hidden sm:block mb-2"><span className="campus-footer-heading">{heading}</span></h3>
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
    <span className="font-medium">{label}</span>
    <Chevron className="w-3.5 h-3.5 shrink-0 opacity-0 -translate-x-1 rtl:translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-[opacity,transform] duration-150" />
  </button>
);
