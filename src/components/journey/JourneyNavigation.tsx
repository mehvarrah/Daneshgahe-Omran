import React, { useCallback, useEffect, useState } from 'react';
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
  Globe,
  Layers,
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
import {
  SESSION_MODES_CATALOG,
  type StudySessionModeId,
} from '../../data/journey_phase4_catalog';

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

export function useJourneyPage(initial: JourneyPage): [JourneyPage, (page: JourneyPage) => void] {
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

  const go = useCallback((next: JourneyPage) => {
    setPage((current) => {
      if (current === next) return current;
      if (typeof window !== 'undefined') {
        window.history.pushState({ journeyPage: next }, '');
      }
      return next;
    });
  }, []);

  return [page, go];
}

export function JourneyHeader({ chrome }: { chrome: JourneyChrome }) {
  const { langMode, theme, onToggleTheme, onLangModeChange, onHome, onAccount } = chrome;
  const fa = langMode !== 'en';
  const langLabel = langMode === 'fa' ? 'فا' : langMode === 'bi' ? 'دو' : 'EN';

  return (
    <header className="jy-top" data-testid="journey-header">
      <button
        type="button"
        onClick={onHome}
        aria-label={fa ? 'بازگشت به صفحهٔ اصلی دانشگاه عمران' : 'Return to Daneshgahe Omran home'}
      >
        <img src="/images/university_crest.webp" alt="" width={32} height={32} />
        <strong>{fa ? 'دانشگاه عمران' : 'Daneshgahe Omran'}</strong>
      </button>

      <div>
        <label className="jy-lang" aria-label={fa ? 'انتخاب زبان نمایش' : 'Display language'}>
          <Globe size={16} aria-hidden="true" />
          <span>{langLabel}</span>
          <select
            value={langMode}
            onChange={(event) => onLangModeChange(event.target.value as LangMode)}
          >
            <option value="fa">فارسی</option>
            <option value="bi">دوزبانه (Bilingual)</option>
            <option value="en">English</option>
          </select>
        </label>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={
            theme === 'dark'
              ? fa
                ? 'تغییر به حالت روشن'
                : 'Switch to light theme'
              : fa
                ? 'تغییر به حالت تاریک'
                : 'Switch to dark theme'
          }
        >
          {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
        </button>

        <button
          type="button"
          onClick={onAccount}
          aria-label={fa ? 'حساب کاربری و میز مطالعه' : 'Account and study desk'}
        >
          <User aria-hidden="true" />
        </button>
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
  { id: 'quick_practice', fa: 'تمرین', en: 'Practice', icon: Zap },
  { id: 'profile', fa: 'پروفایل', en: 'Profile', icon: User },
];

const DOCK_GROUP_MAP: Record<JourneyPage, JourneyPage> = {
  today: 'today',
  roadmap: 'roadmap',
  interactive_labs: 'roadmap',
  capstone_city: 'roadmap',
  smart_planner: 'roadmap',
  focus: 'focus',
  quick_practice: 'quick_practice',
  arshad_archive: 'quick_practice',
  custom_exam: 'quick_practice',
  reverse_engineering: 'quick_practice',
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
    <nav
      className="jy-dock"
      aria-label={fa ? 'بخش‌های اصلی مسیر یادگیری' : 'Primary learning journey destinations'}
    >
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
  );
}

const LINK_ITEMS: Array<{
  id: JourneyPage;
  fa: string;
  en: string;
  icon: typeof BookOpenCheck;
}> = [
  { id: 'arshad_archive', fa: 'آرشیو ارشد', en: 'Konkoor archive', icon: FileText },
  { id: 'custom_exam', fa: 'آزمون‌ساز شخصی', en: 'Custom exam', icon: SlidersHorizontal },
  { id: 'smart_planner', fa: 'برنامه‌ریز کنکور', en: 'Konkoor planner', icon: CalendarClock },
  { id: 'mastery_mistakes', fa: 'تسلط و اشتباهات', en: 'Mastery & mistakes', icon: BookOpenCheck },
  { id: 'reverse_engineering', fa: 'مهندس معکوس', en: 'Reverse engineering', icon: FlaskConical },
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

  useEffect(() => {
    const activeEl = navRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    activeEl?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [page]);

  return (
    <nav
      ref={navRef}
      className="jy-links"
      aria-label={fa ? 'ابزارهای تخصصی یادگیری' : 'Secondary learning tools'}
    >
      {LINK_ITEMS.map(({ id, fa: faLabel, en: enLabel, icon: Icon }) => (
        <button
          key={id}
          type="button"
          data-testid={`journey-tab-${id}`}
          aria-current={page === id ? 'page' : undefined}
          onClick={() => go(id)}
        >
          <Icon size={16} aria-hidden="true" />
          <span>{fa ? faLabel : enLabel}</span>
        </button>
      ))}
    </nav>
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
