import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpenCheck, Building2, ClipboardList, FlaskConical, Goal, Languages,
  Map, Moon, Route, Sparkles, Sun, Timer, UserRound, Zap, type LucideIcon } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { StudySessionModeId } from '../../data/journey_phase4_catalog';

export interface JourneyChrome {
  langMode: LangMode;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onLangModeChange: (mode: LangMode) => void;
  onHome: () => void;
  onAccount: () => void;
}

const destinations = [
  ['today', 'امروز', 'Today', Sun],
  ['roadmap', 'مسیر', 'Path', Route],
  ['focus', 'تمرکز', 'Focus', Timer],
  ['arshad_archive', 'آزمون', 'Exams', ClipboardList],
  ['profile', 'پروفایل', 'Profile', UserRound],
] as const;
const tools = {
  mastery_mistakes: ['profile', 'تسلط و اشتباهات', 'Mastery & mistakes', BookOpenCheck],
  omran_motivation: ['profile', 'عمران‌سی و نشان‌ها', 'Omran-C & badges', Sparkles],
  capstone_city: ['roadmap', 'شهر مهندسی', 'Engineering city', Building2],
  interactive_labs: ['roadmap', 'آزمایشگاه', 'Labs', FlaskConical],
  quick_practice: ['focus', 'تمرین سریع', 'Quick practice', Zap],
  reverse_engineering: ['arshad_archive', 'مهندسی معکوس', 'Exam patterns', Goal],
} as const;
export type JourneyPage = typeof destinations[number][0] | keyof typeof tools;
type Go = (page: JourneyPage) => void;
const parentPage = (page: JourneyPage) => page in tools ? tools[page as keyof typeof tools][0] : page;

export function useJourneyPage(initial: JourneyPage) {
  const [page, setPage] = useState(initial);
  useEffect(() => {
    const pop = (e: PopStateEvent) => {
      const target = e.state?.journeyPage;
      setPage(destinations.some(([key]) => key === target) || Object.hasOwn(tools, target) ? target : 'today');
    };
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);
  const go: Go = next => {
    if (page !== next) window.history.pushState({ journeyPage: next }, '');
    setPage(next);
    window.scrollTo(0, 0);
  };
  return [page, go] as const;
}

export function JourneyHeader({ chrome }: { chrome: JourneyChrome }) {
  const { langMode, theme, onHome, onToggleTheme, onLangModeChange } = chrome;
  const fa = langMode !== 'en';
  return <header className="jy-top">
    <button onClick={onHome} aria-label={fa ? 'بازگشت به دانشگاه عمران' : 'Back to university'}>
      <img width="34" height="34" src="/images/university_crest.webp" alt="" />
      <strong>{fa ? 'دانشگاه عمران' : 'Civil University'}</strong>
    </button>
    <div>
      <label className="jy-lang"><Languages size={18}/>{langMode.toUpperCase()}
        <select value={langMode} aria-label={fa ? 'زبان' : 'Language'} onChange={e => onLangModeChange(e.target.value as LangMode)}>
          <option value="fa">فارسی</option><option value="bi">دوزبانه · Both</option><option value="en">English</option>
        </select>
      </label>
      <button onClick={onToggleTheme} aria-label={fa ? 'تغییر روشنایی' : 'Switch theme'}>{theme === 'dark' ? <Sun/> : <Moon/>}</button>
    </div>
  </header>;
}

type NavigationProps = { page: JourneyPage; go: Go; lang: LangMode };
export function JourneyDock({ page, go, lang }: NavigationProps) {
  const active = parentPage(page);
  return <nav className="jy-dock" aria-label={lang === 'en' ? 'Learning journey' : 'مسیر یادگیری'}>
    {destinations.map(([id, fa, en, Icon]) => <button key={id}
      className={id === 'focus' ? 'jy-center' : ''} data-testid={'journey-tab-' + id.replaceAll('_', '-')}
      aria-current={active === id ? 'page' : undefined} onClick={() => go(id)}>
      <span><Icon size={23} strokeWidth={active === id ? 2.4 : 1.9}/></span>{lang === 'en' ? en : fa}
    </button>)}
  </nav>;
}

export function JourneyLinks({ page, go, lang }: NavigationProps) {
  if (page === 'today') return null;
  const group = parentPage(page);
  const defs: ReadonlyArray<readonly [JourneyPage, string, string, LucideIcon]> = [
    ...destinations.filter(([id]) => id === group),
    ...Object.entries(tools).filter(([, [parent]]) => parent === group).map(([id, [, fa, en, Icon]]) =>
      [id as JourneyPage, fa, en, Icon] as const),
  ];
  return <nav className="jy-links" aria-label={lang === 'en' ? 'More tools' : 'ابزارهای مرتبط'}>
    {defs.map(([key, fa, en, Icon]) => <button key={key} aria-current={page === key ? 'page' : undefined}
      data-testid={'journey-link-' + key} onClick={() => go(key)}><Icon size={19}/>{lang === 'en' ? en : fa}</button>)}
  </nav>;
}

export function FocusChoices({ lang, launch }: { lang: LangMode; launch: (id: StudySessionModeId) => void }) {
  const fa = lang !== 'en';
  const Next = fa ? ArrowLeft : ArrowRight;
  return <section className="jy-panel jy-focus">
    <h1>{fa ? 'جلسهٔ تمرکز' : 'Focus session'}</h1>
    {([
      ['daily', 'پیشنهاد امروز', 'Today’s recommendation', Goal],
      ['deep', 'مطالعهٔ عمیق فصل جاری', 'Deep study of this chapter', Map],
      ['speed', 'چالش پنج‌دقیقه‌ای', 'Five-minute sprint', Timer],
      ['quick_review', 'مرور سریع', 'Quick review', Zap],
    ] as const).map(([key, title, en, Icon]) => <button key={key} className="jy-row" onClick={() => launch(key)}>
      <span className="jy-symbol"><Icon/></span><strong>{fa ? title : en}</strong><Next size={20}/>
    </button>)}
  </section>;
}
