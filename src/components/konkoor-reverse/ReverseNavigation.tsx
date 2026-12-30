import { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, Archive, ChevronDown, Compass, Gamepad2, LayoutDashboard, Repeat2, Sigma, Target, Zap } from 'lucide-react';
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
  { id: 'games', fa: 'بازی و حفظ', en: 'Memory Games', icon: Gamepad2 },
  { id: 'shortcuts', fa: 'میان‌برها', en: 'Shortcuts', icon: Zap },
  { id: 'quiz', fa: 'آزمون', en: 'Quiz', icon: Target },
  { id: 'weakness', fa: 'تحلیل عملکرد', en: 'Report', icon: Activity },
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
      history.pushState({journeyPage: 'reverse_engineering', reverseTab: tab, reverseSubject: subject}, '');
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
  const [expanded, setExpanded] = useState(false);
  const rail = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rail.current;
    const button = root?.querySelector<HTMLElement>('[aria-selected=true]');
    if (!root || !button || expanded) return;
    const delta = button.getBoundingClientRect().left - root.getBoundingClientRect().left
      + (button.offsetWidth - root.clientWidth) / 2;
    root.scrollBy({left: delta, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }, [active, expanded, fa]);

  return <>
    <header className="kr-pair kr-title">
      <h1>{fa ? 'مهندسی معکوس' : 'Exam insights'}
        {lang === 'bi' && <small dir="ltr">Exam insights</small>}
      </h1>
      {archive && <button type="button" onClick={archive} data-testid="reverse-open-archive">
        <Archive size={17}/>{fa ? 'بانک سؤال' : 'Archive'}
      </button>}
    </header>
    <div className="kr-sections" data-expanded={expanded}>
      <nav ref={rail} role="tablist" className="kr-tab-rail" id="kr-tabs"
        aria-label={fa ? 'بخش‌های مهندسی معکوس' : 'Exam analysis tools'}>
        {tabs.map(({id, icon: Icon, ...label}, i) => {
          const badge = id === 'formulas' ? due : id === 'weakness' ? missed : 0;
          return <button key={id} type="button" role="tab" id={'kr-' + id}
            data-testid={'reverse-tab-' + id} tabIndex={active === id ? 0 : -1}
            aria-selected={active === id} aria-controls="kr-pane"
            onClick={() => { setExpanded(false); go(id); }}
            onKeyDown={e => {
              const step = fa ? -1 : 1;
              const pos = ({ArrowRight: i+step, ArrowLeft: i-step, Home: 0, End: tabs.length-1} as Record<string,number>)[e.key];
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
      <button type="button" className="kr-expand" aria-expanded={expanded} aria-controls="kr-tabs"
        aria-label={fa ? 'همهٔ بخش‌ها' : 'All sections'} onClick={() => setExpanded(!expanded)}>
        <ChevronDown size={20}/>
      </button>
    </div>
  </>;
}
