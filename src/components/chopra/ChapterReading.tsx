import { Children, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChartSpline,
  Film,
  GraduationCap,
  List,
  Lightbulb,
  X,
} from 'lucide-react';
import type { OpeningChapter } from '../../lib/chopra/chopra_opening_experiments';
import { getSafe, setSafe } from '../../platform/storage/safe_storage';
import { readStudyPreferences } from '../../platform/preferences/study_preferences';
import { useOptionalAccountSession } from '../account/AccountSessionContext';
import { useAcademicReader } from '../reader/AcademicReaderContext';
import { RichMathText } from '../lesson/TextbookMath';
import { ChapterExperiment } from './ChapterExperiment';
import './chapter-reading.css';

type Chapter = OpeningChapter | 6 | 7 | 8;
const tabs = [
  ['textbook', BookOpen, 'درس', 'Read'],
  ['animations', Film, 'آزمایش', 'Lab'],
  ['diagrams_tables', ChartSpline, 'شکل‌ها', 'Figures'],
  ['seismic_clinic', Lightbulb, 'نکته‌ها', 'Tips'],
  ['synthesis', GraduationCap, 'مرور', 'Review'],
] as const;
type StudyTab = (typeof tabs)[number][0];

const usesOpeningExperiment = (chapter: Chapter): chapter is OpeningChapter => chapter <= 4;

const digits = (n: number, fa: boolean) => n.toLocaleString(fa ? 'fa-IR' : 'en');

export function useChapterTab() {
  const [tab, select] = useState<StudyTab>('textbook');
  const { isReaderActive } = useAcademicReader();
  return { activeTab: isReaderActive ? ('textbook' as const) : tab, select };
}

export function ChapterTabs({
  chapter,
  fa,
  active,
  select,
}: {
  chapter: Chapter;
  fa: boolean;
  active: StudyTab;
  select: (next: StudyTab) => void;
}) {
  const nav = useRef<HTMLElement>(null);
  return (
    <nav
      ref={nav}
      data-reader-chrome="hide"
      aria-label={fa ? 'بخش‌های فصل' : 'Chapter sections'}
      className="sticky z-20 top-16 md:top-[72px] scroll-mt-16 md:scroll-mt-[72px] rounded-[20px] flex p-1 gap-0.5 border uni-divider bg-white/95 dark:bg-[#11263a]/95 shadow-sm backdrop-blur-xl print:hidden"
    >
      {tabs.map(([id, Icon, label, en]) => {
        const examples = chapter >= 4 && id === 'seismic_clinic';
        const formulas = chapter >= 6 && id === 'diagrams_tables';
        const prefix = chapter === 2 ? 'ch02-studio' : 'ch0' + chapter;
        return (
          <button
            type="button"
            key={id}
            data-testid={`${prefix}-tab-${examples ? 'examples_clinic' : id}`}
            aria-pressed={id === active}
            onClick={() => {
              select(id);
              requestAnimationFrame(() =>
                nav.current?.parentElement?.scrollIntoView({ block: 'start', behavior: 'instant' })
              );
            }}
            className="min-w-0 flex-1 min-h-11 flex items-center justify-center gap-1.5 rounded-2xl cursor-pointer text-sm font-bold text-[#264b69] dark:text-sky-100 aria-pressed:bg-[#0062cb] aria-pressed:text-white dark:aria-pressed:text-white hover:bg-[#007aff]/10"
          >
            <Icon size={16} aria-hidden="true" className="hidden sm:block shrink-0" />
            {examples ? (fa ? 'مثال' : 'Example') : formulas ? (fa ? 'فرمول' : 'Math') : fa ? label : en}
          </button>
        );
      })}
    </nav>
  );
}

interface Part {
  titleFa: string;
  titleEn: string;
  sec: string;
}

export function ChapterPages({
  chapter,
  fa,
  parts,
  intro,
  children,
}: {
  chapter: Chapter;
  fa: boolean;
  parts: readonly Part[];
  intro?: ReactNode;
  children: ReactNode;
}) {
  const { isReaderActive } = useAcademicReader();
  const account = useOptionalAccountSession();
  const lessonId = `f7_ch${String(chapter).padStart(2, '0')}`;
  const storageKey = 'chopra:reading-part:v1:' + chapter;
  const [page, setPage] = useState(() => {
    const saved = Number(getSafe(storageKey));
    return Number.isInteger(saved) && saved >= 0 && saved < parts.length ? saved : 0;
  });
  const [open, setOpen] = useState(false);
  const control = useRef<HTMLDivElement>(null);
  const indexButton = useRef<HTMLButtonElement>(null);
  const restoredServerSeqRef = useRef<number>(-1);
  const id = useId();
  const [printing, setPrinting] = useState(false);

  // Restore exact saved reading part from PostgreSQL when signed in and preference allows
  useEffect(() => {
    if (account?.status !== 'signed_in' || !account.summary) return;
    const prefs = readStudyPreferences();
    if (!prefs.autoJumpReadingPart) return;
    const savedPos =
      (account.summary.resume?.contentId === lessonId ? account.summary.resume : null) ??
      account.summary.recentPositions.find((p) => p.contentId === lessonId) ??
      null;
    if (!savedPos || savedPos.sectionIndex == null) return;
    if (restoredServerSeqRef.current === savedPos.serverSeq) return;
    const targetIdx = savedPos.sectionIndex - 1;
    if (targetIdx >= 0 && targetIdx < parts.length) {
      restoredServerSeqRef.current = savedPos.serverSeq;
      setPage(targetIdx);
      setSafe(storageKey, String(targetIdx));
    }
  }, [account?.status, account?.summary, lessonId, parts.length, storageKey]);

  useEffect(() => {
    const before = () => flushSync(() => setPrinting(true));
    const after = () => setPrinting(false);
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, []);
  if (isReaderActive || printing) return <div className="space-y-8">{children}</div>;

  const pages = Children.toArray(children);
  const current = parts[page];
  const title = (p: Part) => (fa ? p.titleFa : p.titleEn).replace(/^(?:بخش|Part)\s+[^:：]+[:：]\s*/u, '');
  const jump = (i: number) => {
    if (i < 0 || i >= parts.length) return;
    setOpen(false);
    setPage(i);
    setSafe(storageKey, String(i));
    if (account?.status === 'signed_in') {
      const targetPart = parts[i];
      void account.saveStudyPosition('fac07', lessonId, {
        sectionKey: targetPart.sec,
        sectionIndex: i + 1,
        sectionTotal: parts.length,
        readerProgressPct: Math.round(((i + 1) / parts.length) * 100),
      });
    }
    requestAnimationFrame(() => {
      indexButton.current?.focus({ preventScroll: true });
      control.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  };
  const Next = fa ? ArrowLeft : ArrowRight;
  const Previous = fa ? ArrowRight : ArrowLeft;
  const previous = fa ? 'بخش قبلی' : 'Previous part';
  const next = fa ? 'بخش بعدی' : 'Next part';
  return (
    <div className="space-y-4" data-testid={`ch0${chapter}-pages`}>
      <div ref={control} className="scroll-mt-[8.75rem] lg:scroll-mt-36">
        <div className="flex items-center justify-between gap-1 text-[#143754] dark:text-sky-50">
          <button
            type="button"
            ref={indexButton}
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen(!open)}
            className="lg-btn-clear min-h-11 flex items-center gap-2 rounded-full px-3 font-semibold cursor-pointer text-sm"
          >
            {open ? <X size={17} aria-hidden="true" /> : <List size={17} aria-hidden="true" />}
            {fa ? 'فهرست فصل' : 'Contents'}
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page === 0}
              aria-label={previous}
              onClick={() => jump(page - 1)}
              className="size-11 grid place-items-center cursor-pointer disabled:opacity-30 disabled:cursor-default hover:bg-[#007aff]/10 rounded-full"
            >
              <Previous aria-hidden="true" size={18} />
            </button>
            <span className="text-sm font-bold tabular-nums" aria-live="polite">
              {digits(page + 1, fa)} {fa ? 'از' : 'of'} {digits(parts.length, fa)}
            </span>
            <button
              type="button"
              disabled={page + 1 === parts.length}
              aria-label={next}
              onClick={() => jump(page + 1)}
              className="size-11 grid place-items-center cursor-pointer disabled:opacity-30 disabled:cursor-default hover:bg-[#007aff]/10 rounded-full"
            >
              <Next aria-hidden="true" size={18} />
            </button>
          </div>
        </div>
        <div className="flex gap-1 mt-2" aria-hidden="true">
          {parts.map((_, i) => (
            <span
              key={i}
              className={`h-1 rounded-full flex-1 ${i === page ? 'bg-[#0065cf] dark:bg-sky-300' : i < page ? 'bg-[#88bff8] dark:bg-[#3275ad]' : 'bg-[#173b59]/10 dark:bg-white/15'}`}
            />
          ))}
        </div>
        <div
          id={id}
          hidden={!open}
          className="lg-card rounded-2xl mt-3 overflow-hidden divide-y divide-slate-200/80 dark:divide-white/10"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
              indexButton.current?.focus();
            }
          }}
        >
          {open &&
            parts.map((p, i) => (
              <button
                type="button"
                key={i}
                onClick={() => jump(i)}
                aria-current={page === i ? 'page' : undefined}
                className="flex w-full min-h-12 cursor-pointer gap-3 text-start items-baseline p-3 text-base leading-7 text-[#173b59] dark:text-sky-50 hover:bg-[#007aff]/5 aria-[current=page]:bg-[#007aff]/10 aria-[current=page]:font-bold"
              >
                <span dir="ltr" className="shrink-0 text-sm text-[#005abb] dark:text-sky-300">
                  {digits(i + 1, fa)}
                </span>
                <span className="min-w-0">
                  <RichMathText text={title(p)} />
                </span>
              </button>
            ))}
        </div>
      </div>
      {page === 0 && (usesOpeningExperiment(chapter) ? <ChapterExperiment chapter={chapter} fa={fa} /> : intro)}
      <div className="flex items-baseline gap-2 flex-wrap" aria-live="polite">
        {current.sec && (
          <span dir="ltr" className="text-[#005abb] dark:text-[#8dcaff] text-sm font-bold">
            {current.sec}
          </span>
        )}
        <h2 className="flex-1 min-w-[70%] font-bold text-lg sm:text-xl leading-8">
          <RichMathText text={title(current)} />
        </h2>
      </div>
      <div className="chopra-page" data-part={page + 1}>
        {pages[page]}
      </div>
      <div className="flex items-center gap-2 border-t uni-divider pt-4">
        {page > 0 && (
          <button
            type="button"
            onClick={() => jump(page - 1)}
            className="lg-btn-clear rounded-2xl px-3 min-h-12 flex items-center gap-1 cursor-pointer font-semibold"
          >
            <Previous size={16} aria-hidden="true" />
            {fa ? 'قبلی' : 'Back'}
          </button>
        )}
        <button
          type="button"
          onClick={() => (page + 1 < parts.length ? jump(page + 1) : jump(0))}
          className="min-h-12 px-3 rounded-2xl flex-1 flex items-center justify-center gap-2 cursor-pointer text-white bg-[#0062cb] hover:bg-[#0054b5] font-bold"
        >
          {page + 1 < parts.length
            ? fa
              ? 'ادامه به بخش ' + digits(page + 2, fa)
              : 'Continue to part ' + (page + 2)
            : fa
              ? 'بازگشت به بخش اول'
              : 'Return to part 1'}
          <Next size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
