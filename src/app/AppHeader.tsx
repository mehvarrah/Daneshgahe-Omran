import React from 'react';
import {
  Bookmark,
  BookOpenCheck,
  GraduationCap,
  Moon,
  Search,
  Sparkles,
  Sun,
  TableProperties,
} from 'lucide-react';
import type { LangMode } from '../contracts/app';
import { LANG_MODE_META, getLangModeMeta, nextLangMode } from '../platform/bilingual';
import type { AnimationSceneId, AssignmentTab } from '../contracts/calculator_modes';
import type { ActiveView } from '../lib/hash_route';
import { prefetchOnce } from '../lib/route_prefetch';
import {
  UniversityGlassButton,
  UniversityGlassDropdown,
  UniversityGlassTabs,
} from '../components/university-glass';
import {
  importAdvancedTopicsView,
  importAppendicesReference,
  importCivilIntroView,
  importEngineeringCalculatorsView,
  importFacultiesPortalView,
  importNativeAssignmentsView,
  importStructuralAnimationStudio,
} from './lazy_views';

export interface AppHeaderProps {
  activeView: ActiveView;
  langMode: LangMode;
  uiLang: 'fa' | 'en';
  theme: 'light' | 'dark';
  completedTotal: number;
  savedCount: number;
  onLangModeChange: (mode: LangMode) => void;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenHome: () => void;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenCalculators: () => void;
  onOpenAnimations: (scene?: AnimationSceneId) => void;
  onOpenCivilIntro: () => void;
  onOpenAppendices: () => void;
  onOpenAssignments: (tab?: AssignmentTab) => void;
  onOpenAdvanced: () => void;
  onOpenSaved: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  activeView,
  langMode,
  uiLang,
  theme,
  completedTotal,
  savedCount,
  onLangModeChange,
  onToggleTheme,
  onOpenSearch,
  onOpenHome,
  onOpenFaculties,
  onOpenCalculators,
  onOpenAnimations,
  onOpenCivilIntro,
  onOpenAppendices,
  onOpenAssignments,
  onOpenAdvanced,
  onOpenSaved,
}) => {
  const maxWidthClass =
    activeView === 'calculators'
      ? 'max-w-[1680px]'
      : activeView === 'animations'
        ? 'max-w-[1520px]'
        : 'max-w-[1400px]';

  return (
    <header
      data-reader-chrome="hide"
      className="sticky top-0 z-30 lg-header text-[#0F273B] dark:text-white"
    >
      <div
        className={`${maxWidthClass} mx-auto px-3.5 sm:px-6 lg:px-8 h-15 md:h-[68px] flex items-center justify-between gap-2 lg:gap-4`}
      >
        {/* Zone 1: Clean Brand Wordmark with Custom Civil Engineering University Crest */}
        <button
          type="button"
          onClick={onOpenHome}
          aria-label={langMode === 'en' ? 'Civil Eng. University Home' : 'صفحه اصلی دانشگاه عمران'}
          className="text-[15px] lg:text-lg font-bold ltr:tracking-tight text-[#0F273B] dark:text-white whitespace-nowrap shrink-0 cursor-pointer hover:text-[#0066D6] dark:hover:text-[#7CC4FF] transition-colors min-h-[44px] inline-flex items-center gap-2.5"
        >
          <img
            src="/images/university_crest.webp?v=2"
            alt=""
            width={30}
            height={30}
            decoding="async"
            className="w-7.5 h-7.5 rounded-xl object-cover ring-1 ring-[#173B59]/18 dark:ring-[#7CC4FF]/45 shadow-xs shrink-0"
          />
          <span className="max-[360px]:hidden sm:inline md:hidden lg:inline">
            {langMode === 'en' ? 'Civil Eng. University' : 'دانشگاه عمران'}
          </span>
        </button>

        {/* Zone 2: Floating macOS 26 Liquid Glass Navigation Capsule */}
        <nav
          aria-label={uiLang === 'fa' ? 'ناوبری اصلی دانشگاه' : 'Primary university navigation'}
          className="hidden md:flex items-center gap-2 rounded-full lg-nav-capsule p-1"
        >
          <UniversityGlassTabs<'home' | 'faculties' | 'calculators' | 'animations'>
            aria-label={uiLang === 'fa' ? 'بخش‌های اصلی دانشگاه' : 'Main sections'}
            size="md"
            cssOnly
            className="bg-transparent! dark:bg-transparent! border-0! shadow-none! p-0!"
            highlightClassName="bg-white dark:bg-white/18 shadow-xs"
            value={
              activeView === 'home'
                ? 'home'
                : activeView === 'faculties' ||
                    activeView === 'chapter' ||
                    activeView === 'chapters'
                  ? 'faculties'
                  : activeView === 'calculators'
                    ? 'calculators'
                    : activeView === 'animations'
                      ? 'animations'
                      : null
            }
            onValueChange={(next) => {
              if (next === 'home') onOpenHome();
              else if (next === 'faculties') onOpenFaculties(null);
              else if (next === 'calculators') onOpenCalculators();
              else if (next === 'animations') onOpenAnimations('tension_comp');
            }}
            options={[
              { value: 'home', label: uiLang === 'fa' ? 'خانه' : 'Home' },
              {
                value: 'faculties',
                label: uiLang === 'fa' ? 'دانشکده‌ها' : 'Faculties',
                onPrefetch: () => prefetchOnce('view:faculties', importFacultiesPortalView),
              },
              {
                value: 'calculators',
                label: uiLang === 'fa' ? 'آزمایشگاه‌ها' : 'Labs',
                onPrefetch: () =>
                  prefetchOnce('view:calculators', importEngineeringCalculatorsView),
              },
              {
                value: 'animations',
                label: uiLang === 'fa' ? 'استودیو ۳بعدی' : '3D Studio',
                onPrefetch: () =>
                  prefetchOnce('view:animations', importStructuralAnimationStudio),
              },
            ]}
          />

          <UniversityGlassDropdown
            cssOnly
            triggerLabel={uiLang === 'fa' ? 'منابع' : 'Resources'}
            triggerActive={[
              'civil_intro',
              'intro',
              'appendices',
              'assignments',
              'advanced',
              'saved',
            ].includes(activeView)}
            headerSummary={
              <>
                <span>{uiLang === 'fa' ? 'پیشرفت مطالعه' : 'Study Progress'}</span>
                <span className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#7CC4FF]">
                  {completedTotal} {uiLang === 'fa' ? 'تکمیل‌شده' : 'done'}
                </span>
              </>
            }
            items={[
              {
                id: 'civil_intro',
                icon: <GraduationCap className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />,
                title: uiLang === 'fa' ? 'پیش‌فصل ۰: شروع از پایه' : 'Pre-Ch. 0: Start From Zero',
                subtitle:
                  uiLang === 'fa' ? 'آشنایی ساده بدون پیش‌نیاز' : 'Zero-prerequisite intuition',
                onSelect: onOpenCivilIntro,
                onPrefetch: () => prefetchOnce('view:civil_intro', importCivilIntroView),
              },
              {
                id: 'appendices',
                icon: (
                  <TableProperties className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />
                ),
                title: uiLang === 'fa' ? 'ضمائم، پروفیل‌ها و جداول' : 'Appendices & Steel Tables',
                subtitle:
                  uiLang === 'fa'
                    ? 'جداول W، خیز تیرها و مصالح'
                    : 'W-shapes, deflections & materials',
                onSelect: onOpenAppendices,
                onPrefetch: () => prefetchOnce('view:appendices', importAppendicesReference),
              },
              {
                id: 'assignments',
                icon: (
                  <BookOpenCheck className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />
                ),
                title: uiLang === 'fa' ? 'مسائل حل‌شده و آزمون‌ها' : 'Solved Problems & Exams',
                subtitle:
                  uiLang === 'fa'
                    ? '۳۴ مسئله تشریحی و آزمون نمره‌دار'
                    : '34 worked examples & 5 exams',
                onSelect: () => onOpenAssignments('solved'),
                onPrefetch: () => prefetchOnce('view:assignments', importNativeAssignmentsView),
              },
              {
                id: 'advanced',
                icon: <Sparkles className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] shrink-0" />,
                title: uiLang === 'fa' ? '۱۸ مبحث پیشرفته سازه' : '18 Advanced Topics',
                subtitle:
                  uiLang === 'fa' ? 'کمانش، شکست، تحلیل ماتریسی' : 'Buckling, failure & FEM',
                onSelect: onOpenAdvanced,
                onPrefetch: () => prefetchOnce('view:advanced', importAdvancedTopicsView),
              },
              {
                id: 'saved',
                icon: <Bookmark className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" />,
                title:
                  uiLang === 'fa'
                    ? `نشان‌شده‌ها (${savedCount}) و پشتیبان`
                    : `Saved (${savedCount}) & Backup`,
                subtitle:
                  uiLang === 'fa' ? 'ذخیره و انتقال پیشرفت مطالعه' : 'Bookmarks & JSON backup',
                onSelect: onOpenSaved,
              },
            ]}
          />
        </nav>

        {/* Zone 3: Utility Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden xl:flex">
            <UniversityGlassTabs<LangMode>
              aria-label={uiLang === 'fa' ? 'انتخاب زبان نمایش' : 'Display language'}
              size="md"
              cssOnly
              value={langMode}
              onValueChange={onLangModeChange}
              options={[
                {
                  value: 'fa',
                  label: 'فارسی',
                  title: uiLang === 'fa' ? LANG_MODE_META.fa.descriptionFa : LANG_MODE_META.fa.descriptionEn,
                },
                {
                  value: 'bi',
                  label: 'دوزبانه',
                  title: uiLang === 'fa' ? LANG_MODE_META.bi.descriptionFa : LANG_MODE_META.bi.descriptionEn,
                },
                {
                  value: 'en',
                  label: 'EN',
                  title: uiLang === 'fa' ? LANG_MODE_META.en.descriptionFa : LANG_MODE_META.en.descriptionEn,
                },
              ]}
            />
          </div>

          <UniversityGlassButton
            size="md"
            material="clear"
            cssOnly
            onClick={() => onLangModeChange(nextLangMode(langMode))}
            aria-label={
              uiLang === 'fa'
                ? `${getLangModeMeta(langMode).shortCode} — تغییر زبان نمایش`
                : `${getLangModeMeta(langMode).shortCode} — Cycle display language`
            }
            title={
              uiLang === 'fa'
                ? getLangModeMeta(langMode).descriptionFa
                : getLangModeMeta(langMode).descriptionEn
            }
            className="hidden md:inline-flex xl:hidden px-3"
          >
            {getLangModeMeta(langMode).shortCode}
          </UniversityGlassButton>

          <UniversityGlassButton
            size="md"
            material="clear"
            cssOnly
            tint={0.35}
            onClick={onToggleTheme}
            className="w-10 !px-0"
            aria-label={
              theme === 'light'
                ? uiLang === 'fa'
                  ? 'حالت شب (راحتی چشم)'
                  : 'Dark mode'
                : uiLang === 'fa'
                  ? 'حالت روز'
                  : 'Light mode'
            }
            title={
              theme === 'light'
                ? uiLang === 'fa'
                  ? 'حالت شب'
                  : 'Dark mode'
                : uiLang === 'fa'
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
            material="clear"
            cssOnly
            tint={0.38}
            onClick={onOpenSearch}
            aria-label={uiLang === 'fa' ? 'جستجو' : 'Search'}
            className="w-10 !px-0 xl:w-auto xl:!px-4 text-[#0F273B] dark:text-white font-semibold"
            icon={
              <Search className="w-4 h-4 xl:w-3.5 xl:h-3.5 text-[#173B59] dark:text-[#7CC4FF]" />
            }
            iconPosition="start"
          >
            <span className="hidden xl:inline">{uiLang === 'fa' ? 'جستجو' : 'Search'}</span>
          </UniversityGlassButton>
        </div>
      </div>
    </header>
  );
};
