import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  BookOpenCheck,
  Building2,
  CalendarCheck,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  FlaskConical,
  Layers,
  LayoutGrid,
  X,
  Map,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Target,
  Timer,
  User,
  Wrench,
  Zap,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { LANG_MODE_META, getLangModeMeta, nextLangMode } from '../../platform/i18n/bilingual';
import {
  SESSION_MODES_CATALOG,
  type StudySessionModeId,
} from '../../data/journey/journey_mastery_catalog';
import { useOptionalAccountSession } from '../account/AccountSessionContext';
import { isGoogleAvatarUrl, useOptionalCloudAuth } from '../account/CloudAuthContext';
import { ProfileAvatar } from '../account/ProfileAvatar';
import { UniversityGlassButton, UniversityGlassTabs } from '../university-glass';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

export type JourneyPage =
  | 'today'
  | 'roadmap'
  | 'focus'
  | 'quick_practice'
  | 'profile'
  | 'mastery_mistakes'
  | 'arshad_archive'
  | 'reverse_engineering'
  | 'interactive_labs'
  | 'capstone_city'
  | 'omran_motivation'
  | 'smart_planner'
  | 'custom_exam';

export interface JourneyChrome {
  langMode: LangMode;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLangModeChange: (mode: LangMode) => void;
  onHome: () => void;
  onAccount: () => void;
  onOpenFaculties?: () => void;
  onOpenCalculators?: () => void;
  onOpenPodcasts?: () => void;
  onOpenInFrame2D?: (model: import('../../lib/structural/frame2d_engine').FrameModel) => void;
}

const VALID_PAGES = new Set<JourneyPage>([
  'today',
  'roadmap',
  'focus',
  'quick_practice',
  'profile',
  'mastery_mistakes',
  'arshad_archive',
  'reverse_engineering',
  'interactive_labs',
  'capstone_city',
  'omran_motivation',
  'smart_planner',
  'custom_exam',
]);

function readHistoryPage(): JourneyPage | null {
  if (typeof window === 'undefined') return null;
  const candidate = window.history.state?.journeyPage;
  return typeof candidate === 'string' && VALID_PAGES.has(candidate as JourneyPage)
    ? (candidate as JourneyPage)
    : null;
}

export interface JourneyNavContext {
  view?: 'bridge' | 'exam';
  examSubject?: string;
  examPhase?: 'learn' | 'practice' | 'review' | 'exam';
  reverseTab?: string;
  reverseSubject?: string;
  reverseGameDomain?: string;
}

export type NavigateJourney = (
  page: JourneyPage,
  context?: 'bridge' | 'exam' | JourneyNavContext
) => void;

export function useJourneyPage(initial: JourneyPage): [JourneyPage, NavigateJourney] {
  const [page, setPage] = useState<JourneyPage>(() => readHistoryPage() ?? initial);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!readHistoryPage()) {
      window.history.replaceState({ ...(window.history.state ?? {}), journeyPage: page }, '');
    }
  }, [page]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = (event: PopStateEvent) => {
      if (window.location.pathname !== '/journey') return;
      const next = event.state?.journeyPage;
      if (typeof next === 'string' && VALID_PAGES.has(next as JourneyPage)) {
        setPage(next as JourneyPage);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Reset after the previous screen has unmounted, including any scroll anchoring
  // from its closing dialog. Let Back restore its own scroll position.
  const destination = useRef<JourneyPage | null>(null);
  useLayoutEffect(() => {
    if (destination.current === page) window.scrollTo({ top: 0, behavior: 'instant' });
    destination.current = null;
  }, [page]);

  // History writes must run only once, outside React's replayable state updater.
  const go = useCallback<NavigateJourney>((next, context) => {
    const ctx: JourneyNavContext | undefined =
      typeof context === 'string' ? { view: context } : context;
    const nextState: Record<string, unknown> = { journeyPage: next };
    if (ctx?.view || ctx?.examSubject || ctx?.examPhase) {
      nextState.examRoadmap = {
        ...(ctx.view ? { view: ctx.view } : { view: 'exam' }),
        ...(ctx.examSubject ? { subject: ctx.examSubject } : {}),
        ...(ctx.examPhase ? { phase: ctx.examPhase } : {}),
      };
    }
    if (ctx?.reverseTab) nextState.reverseTab = ctx.reverseTab;
    if (ctx?.reverseSubject) nextState.reverseSubject = ctx.reverseSubject;
    if (ctx?.reverseGameDomain) nextState.reverseGameDomain = ctx.reverseGameDomain;

    if (readHistoryPage() !== next) {
      window.history.pushState(nextState, '');
      destination.current = next;
    } else if (ctx) {
      window.history.replaceState({ ...(window.history.state ?? {}), ...nextState }, '');
    }
    setPage(next);
  }, []);

  return [page, go];
}

export function JourneyHeader({ chrome }: { chrome: JourneyChrome }) {
  const {
    langMode,
    theme,
    onToggleTheme,
    onLangModeChange,
    onHome,
    onAccount,
    onOpenFaculties,
    onOpenCalculators,
    onOpenPodcasts,
  } = chrome;
  const fa = langMode !== 'en';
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
      (fa ? 'حساب من' : 'Account')
    : fa
      ? 'ورود'
      : 'Sign in';

  return (
    <header className="jy-top" data-testid="journey-header">
      <button
        type="button"
        onClick={onHome}
        aria-label={fa ? 'صفحه اصلی دانشگاه عمران' : 'Civil Eng. University Home'}
        className="text-[15px] lg:text-lg font-bold ltr:tracking-tight text-[#0F273B] dark:text-white whitespace-nowrap min-w-[44px] shrink-0 cursor-pointer hover:text-[#0066D6] dark:hover:text-[#7CC4FF] transition-colors min-h-[44px] inline-flex items-center justify-center md:justify-start gap-2.5"
      >
        <img
          src="/images/university_crest.webp?v=2"
          alt=""
          width={32}
          height={32}
          decoding="async"
          className="w-8 h-8 md:w-7.5 md:h-7.5 rounded-xl object-cover ring-1 ring-[#173B59]/18 dark:ring-[#7CC4FF]/45 shadow-xs shrink-0"
        />
        <span className="hidden md:inline">
          {langMode === 'en' ? 'Civil Eng. University' : 'دانشگاه عمران'}
        </span>
      </button>

      <nav
        aria-label={fa ? 'ناوبری اصلی دانشگاه' : 'Main campus navigation'}
        data-testid="journey-desktop-campus-nav"
        className="hidden lg:flex items-center gap-1 rounded-full border border-[#173B59]/10 dark:border-white/12 bg-white/75 dark:bg-[#14283E]/80 px-1.5 py-1 shadow-xs"
      >
        <button
          type="button"
          onClick={onHome}
          className="min-h-[36px] px-3 rounded-full text-xs font-semibold text-[#3C5368] dark:text-[#B9CFE3] hover:text-[#0F273B] dark:hover:text-white hover:bg-[#173B59]/6 dark:hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap"
        >
          {fa ? 'خانه' : 'Home'}
        </button>
        {onOpenFaculties && (
          <button
            type="button"
            onClick={onOpenFaculties}
            className="min-h-[36px] px-3 rounded-full text-xs font-semibold text-[#3C5368] dark:text-[#B9CFE3] hover:text-[#0F273B] dark:hover:text-white hover:bg-[#173B59]/6 dark:hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap"
          >
            {fa ? 'دانشکده‌ها' : 'Faculties'}
          </button>
        )}
        {onOpenCalculators && (
          <button
            type="button"
            onClick={onOpenCalculators}
            className="min-h-[36px] px-3 rounded-full text-xs font-semibold text-[#3C5368] dark:text-[#B9CFE3] hover:text-[#0F273B] dark:hover:text-white hover:bg-[#173B59]/6 dark:hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap"
          >
            {fa ? 'ماشین‌حساب‌ها' : 'Calculators'}
          </button>
        )}
        {onOpenPodcasts && (
          <button
            type="button"
            onClick={onOpenPodcasts}
            className="min-h-[36px] px-3 rounded-full text-xs font-semibold text-[#3C5368] dark:text-[#B9CFE3] hover:text-[#0F273B] dark:hover:text-white hover:bg-[#173B59]/6 dark:hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap"
          >
            {fa ? 'پادکست‌ها' : 'Podcasts'}
          </button>
        )}
        <span
          aria-current="page"
          className="min-h-[36px] px-3 rounded-full text-xs font-bold inline-flex items-center bg-[#0066D6] dark:bg-[#0062CC] text-white whitespace-nowrap"
        >
          {fa ? 'مسیر یادگیری' : 'Journey'}
        </span>
      </nav>

      <div className="flex items-center gap-2 shrink-0">
        <div className="hidden md:flex">
          <UniversityGlassTabs<LangMode>
            aria-label={fa ? 'انتخاب زبان نمایش' : 'Display language'}
            size="md"
            cssOnly
            value={langMode}
            onValueChange={onLangModeChange}
            options={[
              {
                value: 'fa',
                label: 'فارسی',
                title: fa ? LANG_MODE_META.fa.descriptionFa : LANG_MODE_META.fa.descriptionEn,
              },
              {
                value: 'bi',
                label: 'دوزبانه',
                title: fa ? LANG_MODE_META.bi.descriptionFa : LANG_MODE_META.bi.descriptionEn,
              },
              {
                value: 'en',
                label: 'EN',
                title: fa ? LANG_MODE_META.en.descriptionFa : LANG_MODE_META.en.descriptionEn,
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
            fa
              ? `${getLangModeMeta(langMode).shortCode} — تغییر زبان نمایش`
              : `${getLangModeMeta(langMode).shortCode} — Cycle display language`
          }
          title={
            fa
              ? getLangModeMeta(langMode).descriptionFa
              : getLangModeMeta(langMode).descriptionEn
          }
          className="inline-flex md:hidden !h-11 min-w-[44px] !px-3 text-[#0F273B] dark:text-white"
        >
          {getLangModeMeta(langMode).shortCode}
        </UniversityGlassButton>

        <UniversityGlassButton
          size="md"
          material="clear"
          cssOnly
          tint={0.35}
          onClick={onToggleTheme}
          className="w-11 !h-11 md:w-10 md:!h-10 !px-0"
          aria-label={
            theme === 'light'
              ? fa
                ? 'حالت شب (راحتی چشم)'
                : 'Dark mode'
              : fa
                ? 'حالت روز'
                : 'Light mode'
          }
          title={
            theme === 'light'
              ? fa
                ? 'حالت شب'
                : 'Dark mode'
              : fa
                ? 'حالت روز'
                : 'Light mode'
          }
        >
          {theme === 'light' ? (
            <Moon className="w-4 h-4 text-[#173B59]" aria-hidden="true" />
          ) : (
            <Sun className="w-4 h-4 text-[#7CC4FF]" aria-hidden="true" />
          )}
        </UniversityGlassButton>

        <PWAInstallButton langMode={langMode} variant="journey_header" />

        <UniversityGlassButton
          size="md"
          material="clear"
          cssOnly
          tint={isSignedIn ? 0.48 : 0.38}
          onClick={onAccount}
          data-testid="journey-header-account-btn"
          aria-label={
            isSignedIn
              ? fa
                ? `حساب کاربری (${accountLabel}) — میز مطالعه`
                : `Account (${accountLabel}) — Study Desk`
              : fa
                ? 'ورود یا ساخت حساب کاربری'
                : 'Sign in or create account'
          }
          title={
            isSignedIn
              ? fa
                ? `وارد شده با ${accountLabel} — باز کردن میز مطالعه و خروج`
                : `Signed in as ${accountLabel} — open Study Desk`
              : fa
                ? 'ورود / ثبت‌نام در میز مطالعه'
                : 'Sign in / Sign up on Study Desk'
          }
          className="w-11 !h-11 md:!h-10 !px-0 sm:w-auto sm:!px-3.5 font-semibold text-[#0F273B] dark:text-white"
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
              <User className="w-4 h-4 text-[#173B59] dark:text-[#7CC4FF]" aria-hidden="true" />
            )
          }
          iconPosition="start"
        >
          <span className="hidden sm:inline max-w-[104px] truncate">{accountLabel}</span>
        </UniversityGlassButton>
      </div>
    </header>
  );
}

const DOCK_ITEMS: Array<{
  id: JourneyPage;
  fa: string;
  en: string;
  icon: typeof CalendarCheck;
  center?: boolean;
}> = [
  { id: 'today', fa: 'امروز', en: 'Today', icon: CalendarCheck },
  { id: 'roadmap', fa: 'مسیر', en: 'Path', icon: Map },
  { id: 'focus', fa: 'تمرکز', en: 'Focus', icon: Timer, center: true },
  { id: 'arshad_archive', fa: 'آزمون', en: 'Exams', icon: FileText },
  { id: 'profile', fa: 'پروفایل', en: 'Profile', icon: User },
];

const DOCK_GROUP_MAP: Record<JourneyPage, JourneyPage> = {
  today: 'today',
  roadmap: 'roadmap',
  interactive_labs: 'roadmap',
  capstone_city: 'roadmap',
  smart_planner: 'roadmap',
  focus: 'focus',
  arshad_archive: 'arshad_archive',
  custom_exam: 'arshad_archive',
  quick_practice: 'arshad_archive',
  reverse_engineering: 'arshad_archive',
  profile: 'profile',
  mastery_mistakes: 'profile',
  omran_motivation: 'profile',
};

export function JourneyDock({
  page,
  go,
  lang,
}: {
  page: JourneyPage;
  go: (page: JourneyPage) => void;
  lang: LangMode;
}) {
  const fa = lang !== 'en';
  const activeGroup = DOCK_GROUP_MAP[page] ?? page;
  return (
    <>
      <div className="jy-dock-scrim" aria-hidden="true" />
      <nav
        className="jy-dock"
        aria-label={fa ? 'بخش‌های اصلی مسیر یادگیری' : 'Primary learning journey destinations'}
      >
        <span className="jy-dock-lens" aria-hidden="true" style={{
          transform: `translateX(${(fa ? -100 : 100) * DOCK_ITEMS.findIndex(it => it.id === activeGroup)}%)`,
        }}/>
        {DOCK_ITEMS.map(({ id, fa: faLabel, en: enLabel, icon: Icon, center }) => (
          <button
            key={id}
            type="button"
            className={center ? 'jy-center' : undefined}
            data-testid={`journey-tab-${id}`}
            aria-current={page === id ? 'page' : undefined}
            data-group-active={page !== id && activeGroup === id ? 'true' : undefined}
            onClick={() => go(id)}
          >
            {center ? (
              <>
                <span aria-hidden="true">
                  <Icon />
                </span>
                {fa ? faLabel : enLabel}
              </>
            ) : (
              <>
                <Icon size={20} aria-hidden="true" />
                <span>{fa ? faLabel : enLabel}</span>
              </>
            )}
          </button>
        ))}
      </nav>
    </>
  );
}

const LINK_ITEMS: Array<{
  id: JourneyPage;
  fa: string;
  en: string;
  icon: typeof BookOpenCheck;
}> = [
  { id: 'custom_exam', fa: 'آزمون‌ساز شخصی', en: 'Custom exam', icon: SlidersHorizontal },
  { id: 'quick_practice', fa: 'تمرین سریع', en: 'Quick practice', icon: Zap },
  { id: 'smart_planner', fa: 'برنامه‌ریز کنکور', en: 'Konkoor planner', icon: CalendarClock },
  { id: 'mastery_mistakes', fa: 'تسلط و اشتباهات', en: 'Mastery & mistakes', icon: BookOpenCheck },
  { id: 'reverse_engineering', fa: 'مهندسی معکوس', en: 'Reverse engineering', icon: FlaskConical },
  { id: 'interactive_labs', fa: 'کارگاه تعاملی', en: 'Interactive labs', icon: Wrench },
  { id: 'capstone_city', fa: 'پل و شهر من', en: 'Bridge & city', icon: Building2 },
  { id: 'omran_motivation', fa: 'همراه عمران‌سی', en: 'Omran-C', icon: Sparkles },
];

export function JourneyLinks({
  page,
  go,
  lang,
}: {
  page: JourneyPage;
  go: (page: JourneyPage) => void;
  lang: LangMode;
}) {
  const fa = lang !== 'en';
  const navRef = React.useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const group = DOCK_GROUP_MAP[page];
  const priority = (id: JourneyPage) => id === page ? 2 : group === 'today'
    ? Number(id === 'quick_practice' || id === 'smart_planner')
    : Number(DOCK_GROUP_MAP[id] === group);
  const links = [...LINK_ITEMS].sort((a, b) => priority(b.id) - priority(a.id));

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || expanded) return;
    const active = nav.querySelector<HTMLElement>('[aria-current="page"]');
    // Scroll only the strip. Changing tools must never shift the whole page.
    const delta = active ? active.getBoundingClientRect().left - nav.getBoundingClientRect().left
      + (active.offsetWidth - nav.clientWidth) / 2 : -nav.scrollLeft;
    nav.scrollBy({ left: delta, behavior: 'instant' });
  }, [page, fa, expanded]);

  return (
    <div className="jy-toolstrip" data-expanded={expanded} onKeyDown={event => {
      if (expanded && event.key === 'Escape') {
        setExpanded(false);
        toggle.current?.focus();
      }
    }}>
    <nav
      id="journey-tools" ref={navRef}
      className="jy-links"
      aria-label={fa ? 'ابزارهای تخصصی یادگیری' : 'Secondary learning tools'}
    >
      {links.map(({ id, fa: faLabel, en: enLabel, icon: Icon }) => (
        <button
          key={id}
          type="button"
          data-testid={`journey-tab-${id}`}
          aria-current={page === id ? 'page' : undefined}
          onClick={() => { setExpanded(false); go(id); }}
        >
          <Icon size={16} aria-hidden="true" />
          <span>{fa ? faLabel : enLabel}</span>
        </button>
      ))}
    </nav>
    <button ref={toggle} className="jy-all-tools" type="button" aria-controls="journey-tools" aria-expanded={expanded}
      aria-label={fa ? 'همهٔ ابزارها' : 'All tools'} data-testid="journey-all-tools"
      onClick={() => {
        if (!expanded) requestAnimationFrame(() => navRef.current?.querySelector('button')?.focus({ preventScroll: true }));
        setExpanded(open => !open);
      }}>
      {expanded ? <X size={20}/> : <LayoutGrid size={20}/>}
    </button>
    </div>
  );
}

const MODE_ICONS: Record<StudySessionModeId, { icon: typeof Target; tone?: string }> = {
  daily: { icon: CalendarCheck },
  deep: { icon: Layers, tone: 'mint' },
  quick_review: { icon: RotateCcw },
  mistake_repair: { icon: Target, tone: 'pink' },
  speed: { icon: Zap },
  free: { icon: Compass, tone: 'mint' },
  execution: { icon: Wrench },
  arshad: { icon: FileText, tone: 'pink' },
};

export function FocusChoices({
  lang,
  launch,
}: {
  lang: LangMode;
  launch: (mode: StudySessionModeId) => void;
}) {
  const fa = lang !== 'en';
  const i = fa ? 0 : 1;
  const Arrow = fa ? ChevronLeft : ChevronRight;
  const n = (value: number) => value.toLocaleString(fa ? 'fa-IR' : 'en');

  return (
    <div className="fc-modes">
      {SESSION_MODES_CATALOG.map((mode) => {
        const meta = MODE_ICONS[mode.id];
        const Icon = meta.icon;
        return (
          <button
            key={mode.id}
            type="button"
            className="jy-row"
            data-testid={`focus-mode-${mode.id}`}
            onClick={() => launch(mode.id)}
          >
            <span className={`jy-symbol${meta.tone ? ` ${meta.tone}` : ''}`} aria-hidden="true">
              <Icon size={19} />
            </span>
            <span>
              <strong>
                {mode.title[i]} · {n(mode.estimatedMinutes)} {fa ? 'دقیقه' : 'min'}
              </strong>
              <span>{mode.subtitle[i]}</span>
            </span>
            <Arrow aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
