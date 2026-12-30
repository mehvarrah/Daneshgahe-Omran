import { useCallback, useEffect, useState } from 'react';
import { Activity, Archive, Compass, Gamepad2, LayoutDashboard, Repeat2, Sigma, Target, Zap } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { SubjectId, ViewTab } from '../../contracts/konkoor_reverse';
import { SUBJECTS } from '../../data/konkoor_reverse/exam_meta';
import { toPersianDigits } from '../../lib/konkoor_reverse/scoring';

type HubTab = Exclude<ViewTab, 'archive'>;
const tabs = [
  { id: 'overview', fa: 'نمای کلی', en: 'Overview', icon: LayoutDashboard },
  { id: 'repeats', fa: 'تکراری‌ها', en: 'Repeats', icon: Repeat2 },
  { id: 'patterns', fa: 'الگوها', en: 'Patterns', icon: Compass },
  { id: 'formulas', fa: 'فرمول‌ها', en: 'Formulas', icon: Sigma },
  { id: 'games', fa: 'بازی و حفظ', en: 'Games', icon: Gamepad2 },
  { id: 'shortcuts', fa: 'میان‌برها', en: 'Shortcuts', icon: Zap },
  { id: 'quiz', fa: 'آزمون', en: 'Quiz', icon: Target },
  { id: 'weakness', fa: 'عملکرد', en: 'Report', icon: Activity },
] as const;

function readSection() {
  const state = typeof window === 'undefined' ? null : window.history.state;
  const tab = tabs.find(t => t.id === state?.reverseTab)?.id ?? 'overview';
  const subject = SUBJECTS.find(s => s.id === state?.reverseSubject)?.id;
  return { tab, subject };
}

export function useReverseSection() {
  const [section, setSection] = useState(readSection);
  useEffect(() => {
    const back = () => {
      if (history.state?.journeyPage === 'reverse_engineering' && !history.state.lesson) setSection(readSection());
    };
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);
  const go = useCallback((tab: HubTab, subject?: SubjectId) => {
    if (history.state?.journeyPage === 'reverse_engineering' && readSection().tab !== tab) {
      const {journeyPage, reverseYear, reverseFocus} = history.state;
      history.pushState({journeyPage, reverseYear, reverseFocus, reverseTab: tab, reverseSubject: subject}, '');
    }
    setSection({tab, subject});
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  return { ...section, go };
}

type Props = {
  lang: LangMode;
  active: HubTab;
  go: (section: HubTab) => void;
  archive?: () => void;
  due: number;
  missed: number;
};

export function ReverseNavigation({lang, active, go, archive, due, missed}: Props) {
  const fa = lang !== 'en';
  return <>
    <header className="kr-pair kr-title">
      <h1>{fa ? 'مهندسی معکوس' : 'Exam insights'}
        {lang === 'bi' && <small dir="ltr">Exam insights</small>}
      </h1>
      {archive && <button type="button" onClick={archive} data-testid="reverse-open-archive">
        <Archive size={17}/>{fa ? 'بانک سؤال' : 'Archive'}
      </button>}
    </header>
    <div className="kr-sections">
      <nav role="tablist" className="kr-tab-rail" id="kr-tabs"
        aria-label={fa ? 'بخش‌های مهندسی معکوس' : 'Exam analysis tools'}>
        {tabs.map(({id, icon: Icon, ...label}, i) => {
          const badge = id === 'formulas' ? due : id === 'weakness' ? missed : 0;
          return <button key={id} type="button" role="tab" id={'kr-' + id}
            data-testid={'reverse-tab-' + id} tabIndex={active === id ? 0 : -1}
            aria-selected={active === id} aria-controls="kr-pane"
            onClick={() => { if (id !== active) go(id); }}
            onKeyDown={e => {
              const twoRows = window.matchMedia('(max-width: 959px)').matches;
              if (!twoRows && ['ArrowDown','ArrowUp'].includes(e.key)) return;
              const step = fa ? -1 : 1;
              const pos = ({ArrowRight: i+step, ArrowLeft: i-step, ArrowUp: i-4, ArrowDown: i+4, Home: 0, End: tabs.length-1} as Record<string,number>)[e.key];
              if (pos == null) return;
              e.preventDefault();
              const next = tabs[(pos + tabs.length) % tabs.length].id;
              document.getElementById('kr-' + next)?.focus({preventScroll: true});
              go(next);
            }}>
            <Icon size={17}/>{fa ? label.fa : label.en}
            {badge > 0 && <b>{fa ? toPersianDigits(badge) : badge}</b>}
          </button>;
        })}
      </nav>
    </div>
  </>;
}
