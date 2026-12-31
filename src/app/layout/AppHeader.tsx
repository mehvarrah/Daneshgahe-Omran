import React from 'react';
import './campus-navigation.css';
import {
  Box,
  FlaskConical,
  House,
  Landmark,
  Moon,
  Search,
  Sun,
  User,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { LANG_MODE_META, getLangModeMeta, nextLangMode } from '../../platform/i18n/bilingual';
import { resourceItems, type ResourceActions } from './resourceItems';
import { useOptionalAccountSession } from '../../components/account/AccountSessionContext';
import { isGoogleAvatarUrl, useOptionalCloudAuth } from '../../components/account/CloudAuthContext';
import { ProfileAvatar } from '../../components/account/ProfileAvatar';
import { prefetchOnce } from '../../lib/routing/route_prefetch';
import {
  UniversityGlassButton,
  UniversityGlassDropdown,
  UniversityGlassTabs,
} from '../../components/university-glass';
import { PWAInstallButton } from '../../components/pwa/PWAInstallButton';
import { NotificationBellMenu } from '../../components/notifications/NotificationBellMenu';
import { dispatchOpenDashboardTab } from '../../components/notifications/NotificationCenterContext';
import {
  importEngineeringCalculatorsView,
  importFacultiesPortalView,
  importStructuralAnimationStudio,
} from '../lazy_views';

export interface AppHeaderProps extends ResourceActions {
  langMode: LangMode;
  theme: 'light' | 'dark';
  completedTotal: number;
  onLangModeChange: (mode: LangMode) => void;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenHome: () => void;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenCalculators: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = (props) => {
  const {
    activeView,
    langMode,
    uiLang,
    theme,
    completedTotal,
    onLangModeChange,
    onToggleTheme,
    onOpenSearch,
    onOpenHome,
    onOpenFaculties,
    onOpenCalculators,
    onOpenAnimations,
    onOpenDashboard,
  } = props;
  const account = useOptionalAccountSession();
  const cloudAuth = useOptionalCloudAuth();
  const isStandaloneSignedIn = account?.status === 'signed_in';
  const isCloudSignedIn = cloudAuth?.isSignedIn === true;
  const isSignedIn = isStandaloneSignedIn || isCloudSignedIn;
  const activeDisplayName = isStandaloneSignedIn
    ? account?.profile?.displayName
    : cloudAuth?.user?.displayName;
  const activeEmail = isStandaloneSignedIn ? account?.user?.email : cloudAuth?.user?.email;
  const activeAvatarUrl = isStandaloneSignedIn
    ? (account?.profile?.avatarUrl ?? null)
    : (cloudAuth?.user?.avatarUrl ?? null);
  const accountLabel = isSignedIn
    ? activeDisplayName?.trim() ||
      activeEmail?.split('@')[0] ||
      (uiLang === 'fa' ? 'حساب من' : 'Account')
    : uiLang === 'fa'
      ? 'ورود'
      : 'Sign in';
  const items = resourceItems(props);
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
        className={`${maxWidthClass} mx-auto px-3.5 max-[350px]:px-2 sm:px-6 lg:px-8 h-15 md:h-[68px] flex items-center justify-between gap-2 lg:gap-4`}
      >
        {/* Zone 1: Clean Brand Wordmark with Custom Civil Engineering University Crest */}
        <button
          type="button"
          onClick={onOpenHome}
          aria-label={langMode === 'en' ? 'Civil Eng. University Home' : 'صفحه اصلی دانشگاه عمران'}
          className="text-[15px] lg:text-lg font-bold ltr:tracking-tight text-[#0F273B] dark:text-white whitespace-nowrap min-w-[44px] shrink-0 cursor-pointer hover:text-[#0066D6] dark:hover:text-[#7CC4FF] transition-colors min-h-[44px] inline-flex items-center justify-center lg:justify-start gap-2.5"
        >
          <img
            src="/images/university_crest.webp?v=2"
            alt=""
            width={32}
            height={32}
            decoding="async"
            className="w-8 h-8 md:w-7.5 md:h-7.5 rounded-xl object-cover ring-1 ring-[#173B59]/18 dark:ring-[#7CC4FF]/45 shadow-xs shrink-0"
          />
          <span className="hidden lg:inline truncate">
            {langMode === 'en' ? 'Civil Eng. University' : 'دانشگاه عمران'}
          </span>
        </button>

        {/* Zone 2: Floating macOS 26 Liquid Glass Navigation Capsule */}
        <nav
          aria-label={uiLang === 'fa' ? 'ناوبری اصلی دانشگاه' : 'Primary university navigation'}
          className="hidden md:flex items-center gap-1 campus-nav"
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
                    activeView === 'intro' ||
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
              { value: 'home', icon: <House className="campus-tab-icon" size={17} aria-hidden="true"/>, label: uiLang === 'fa' ? 'خانه' : 'Home' },
              {
                value: 'faculties', icon: <Landmark className="campus-tab-icon" size={17} aria-hidden="true"/>,
                label: uiLang === 'fa' ? 'دانشکده‌ها' : 'Faculties',
                onPrefetch: () => prefetchOnce('view:faculties', importFacultiesPortalView),
              },
              {
                value: 'calculators', icon: <FlaskConical className="campus-tab-icon" size={17} aria-hidden="true"/>,
                label: uiLang === 'fa' ? 'آزمایشگاه‌ها' : 'Labs',
                onPrefetch: () =>
                  prefetchOnce('view:calculators', importEngineeringCalculatorsView),
              },
              {
                value: 'animations', icon: <Box className="campus-tab-icon" size={17} aria-hidden="true"/>,
                label: uiLang === 'fa' ? 'استودیو ۳بعدی' : '3D Studio',
                onPrefetch: () =>
                  prefetchOnce('view:animations', importStructuralAnimationStudio),
              },
            ]}
          />

          <UniversityGlassDropdown
            cssOnly
            triggerLabel={uiLang === 'fa' ? 'منابع' : 'Resources'}
            triggerActive={items.some(item => item.current)}
            headerSummary={
              <>
                <span>{uiLang === 'fa' ? 'پیشرفت مطالعه' : 'Study Progress'}</span>
                <span className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#7CC4FF]">
                  {completedTotal.toLocaleString(uiLang === 'fa' ? 'fa-IR' : 'en')} {uiLang === 'fa' ? 'درس و ماژول تکمیل‌شده' : 'lessons & modules done'}
                </span>
              </>
            }
            items={items}
          />
        </nav>

        {/* Zone 3: Utility Controls */}
        <div className="header-utilities flex items-center gap-2 max-[350px]:gap-1.5 md:gap-0.5 xl:gap-1 shrink-0">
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
            className="max-md:!hidden xl:!hidden px-3"
          >
            {getLangModeMeta(langMode).shortCode}
          </UniversityGlassButton>

          <UniversityGlassButton
            size="md"
            material="clear"
            cssOnly
            tint={0.35}
            onClick={onToggleTheme}
            className="w-11 min-h-[44px] !px-0"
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
            className="w-11 min-h-[44px] !px-0 xl:w-auto xl:!px-4 text-[#0F273B] dark:text-white font-semibold"
            icon={
              <Search className="w-4 h-4 text-[#173B59] dark:text-[#7CC4FF]" />
            }
            iconPosition="start"
          >
            <span className="hidden xl:inline">{uiLang === 'fa' ? 'جستجو' : 'Search'}</span>
          </UniversityGlassButton>

          <PWAInstallButton uiLang={uiLang} variant="header" />

          <NotificationBellMenu
            uiLang={uiLang}
            onOpenCenter={() => {
              onOpenDashboard();
              window.setTimeout(() => dispatchOpenDashboardTab('notifications'), 60);
            }}
          />

          <UniversityGlassButton
            size="md"
            material="clear"
            cssOnly
            tint={isSignedIn ? 0.48 : 0.38}
            onClick={onOpenDashboard}
            data-testid="header-account-btn"
            aria-label={
              isSignedIn
                ? uiLang === 'fa'
                  ? `حساب کاربری (${accountLabel}) — میز مطالعه`
                  : `Account (${accountLabel}) — Study Desk`
                : uiLang === 'fa'
                  ? 'ورود یا ساخت حساب کاربری'
                  : 'Sign in or create account'
            }
            title={
              isSignedIn
                ? uiLang === 'fa'
                  ? `وارد شده با ${accountLabel} — باز کردن میز مطالعه و خروج`
                  : `Signed in as ${accountLabel} — open Study Desk`
                : uiLang === 'fa'
                  ? 'ورود / ثبت‌نام در میز مطالعه'
                  : 'Sign in / Sign up on Study Desk'
            }
            className={`min-w-11 min-h-[44px] !px-0 sm:w-auto sm:!px-3.5 font-semibold ${
              activeView === 'dashboard'
                ? 'text-[#0066D6] dark:text-[#7CC4FF]'
                : 'text-[#0F273B] dark:text-white'
            }`}
            icon={
              isSignedIn ? (
                isGoogleAvatarUrl(activeAvatarUrl) ? (
                  <img
                    src={activeAvatarUrl!}
                    alt={activeDisplayName || activeEmail || ''}
                    referrerPolicy="no-referrer"
                    decoding="async"
                    className="w-6 h-6 rounded-full object-cover ring-1 ring-[#173B59]/18 dark:ring-white/20 shrink-0"
                  />
                ) : (
                  <ProfileAvatar
                    size="xs"
                    avatarUrl={activeAvatarUrl}
                    displayName={activeDisplayName}
                    email={activeEmail}
                  />
                )
              ) : (
                <User className="w-4 h-4 text-[#173B59] dark:text-[#7CC4FF]" />
              )
            }
            iconPosition="start"
          >
            <span className="hidden min-[1366px]:inline max-w-[88px] truncate">{accountLabel}</span>
          </UniversityGlassButton>
        </div>
      </div>
    </header>
  );
};
