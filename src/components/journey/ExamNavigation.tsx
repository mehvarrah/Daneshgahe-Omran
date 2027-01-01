import { useEffect, useRef, useState } from 'react';
import {
  BookOpen, Boxes, Building2, Calculator, CalendarDays, ChevronDown, ClipboardCheck,
  Clock, Download, FileCheck2, Files, Languages, Layers, LayoutGrid, Map, Shuffle, Waves,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  ARSHAD_1264_EXAMS, ARSHAD_1264_SUBJECTS, countOfficialKeyedQuestions,
  type ArshadExamYear, type ArshadSubjectId,
} from '../../data/arshad/arshad_1264_exams';
import { ARSHAD_1264_QUESTIONS, getArshadQuestionsByYear } from '../../data/arshad/arshad_1264_questions';
import { getArchiveSummaryStats, toLocaleDigits, type ArshadAttemptRecord } from '../../lib/journey/arshad_1264_engine';
import { getYearBridgeProgress, type ArshadBridgeStore } from '../../lib/journey/arshad_scientific_audit';
import { getUnifiedPoolStats } from '../../lib/journey/arshad_mock_simulator';
import { pickLangText } from '../../platform/i18n/bilingual';
import './exam-center.css';

const modes = [
  { id: 'bank', icon: BookOpen, fa: 'تمرین', en: 'Practice' },
  { id: 'timed', icon: Clock, fa: 'زمان‌دار', en: 'Timed' },
  { id: 'mock', icon: Shuffle, fa: 'شبیه‌ساز', en: 'Mock' },
  { id: 'audit', icon: ClipboardCheck, fa: 'ارزیابی علمی', en: 'Audit' },
] as const;
export type ExamCenterMode = typeof modes[number]['id'];
type Year = ArshadExamYear['year'];
type Subject = ArshadSubjectId | 'all';
const archive = getArchiveSummaryStats();

interface HeaderProps {
  lang: LangMode;
  exam: ArshadExamYear;
  mode: ExamCenterMode;
  inProgress: boolean;
  isPdfOnly: boolean;
  bestByYear: Readonly<Partial<Record<Year, ArshadAttemptRecord>>>;
  bridgeStore: ArshadBridgeStore;
  onMode: (mode: ExamCenterMode) => void;
  onYear: (year: Year) => void;
  onBack?: () => void;
}

export function ExamHeader({ lang, exam, mode, inProgress, isPdfOnly, bestByYear, bridgeStore, onMode, onYear, onBack }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const fa = lang !== 'en';
  const t = (persian: string, english: string) => pickLangText(lang, persian, english);
  const n = (value: number) => toLocaleDigits(value, fa);
  const byYear = mode === 'bank' || mode === 'timed';
  const mock = mode === 'mock' ? getUnifiedPoolStats() : null;
  const title = mode === 'audit' ? ['ارزیابی علمی', 'Scientific audit']
    : mode === 'mock' ? ['شبیه‌ساز کنکور', 'Mock exam'] : ['کنکور ارشد عمران', 'Civil MSc exam'];
  const close = () => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };

  return (
    <header className="ex-header" onKeyDown={event => {
      if (open && event.key === 'Escape') close();
    }}>
      <div className="ex-scenery">
        <div className="ex-heading">
          <h1>{t(title[0], title[1])}{byYear && <bdi> {n(exam.year)}</bdi>}</h1>
          {lang === 'bi' && <span lang="en" dir="ltr">{title[1]}</span>}
          <div className="ex-facts">
            <span><Files size={17}/>{n(byYear ? exam.totalQuestions : mock?.totalPool ?? ARSHAD_1264_QUESTIONS.length)} {t('سؤال', 'questions')}</span>
            {byYear
              ? <span><Clock size={17}/>{n(exam.durationMinutes)} {t('دقیقه', 'min')}</span>
              : mock ? <span><Shuffle size={17}/>{t('رسمی و تألیفی', 'Mixed pool')}</span>
              : <span><CalendarDays size={17}/>{t(archive.yearsSpanFa, archive.yearsSpanEn)}</span>}
          </div>
        </div>
        {byYear && <button className="ex-year-toggle" type="button" data-testid="exam-year-picker"
          ref={trigger} aria-expanded={open} aria-controls="exam-resources" onClick={() => setOpen(!open)}>
          <CalendarDays size={18}/>{t('سال و منابع', 'Years & PDFs')}<ChevronDown size={16}/>
        </button>}
      </div>
      {byYear && <div id="exam-resources" hidden={!open}>
        {open && <div className="ex-resources">
          <div className="ex-year-grid" role="group" aria-label={t('سال کنکور', 'Exam year')}>
            {ARSHAD_1264_EXAMS.map(item => {
              const best = bestByYear[item.year];
              const extracted = getArshadQuestionsByYear(item.year).length;
              const progress = !extracted && getYearBridgeProgress(bridgeStore, item.year);
              return <button key={item.year} type="button" aria-pressed={exam.year === item.year}
                disabled={inProgress && exam.year !== item.year} data-testid={`arshad-year-tab-${item.year}`}
                onClick={() => { onYear(item.year); close(); }}>
                <strong>{n(item.year)}</strong>
                <span>{best ? t(`بهترین ${n(best.overallPercent)}٪`, `Best ${best.overallPercent}%`)
                  : extracted ? t(`${n(extracted)} سؤال`, `${extracted} questions`)
                  : progress && progress.completedSubjects
                    ? t(`PDF · ${n(progress.completedSubjects)} درس`, `PDF · ${progress.completedSubjects} subjects`)
                    : t('دفترچه PDF', 'Booklet PDF')}</span>
              </button>;
            })}
          </div>
          <div className="ex-source-info">
            <strong>{t('دفترچه', 'Booklet')} <bdi>{exam.bookletCode}</bdi> · {t(exam.dateFa, exam.dateEn)}</strong>
            {isPdfOnly
              ? t(`کلید رسمی برای ${n(countOfficialKeyedQuestions(exam))} سؤال`, `${countOfficialKeyedQuestions(exam)} keyed questions`)
              : exam.keyStatus === 'final' ? t('کلید نهایی سنجش', 'Final key')
              : exam.keyStatus === 'solved_from_booklet' ? t('حل از روی دفترچهٔ رسمی', 'Solved from official booklet')
              : t('کلید اولیهٔ سنجش', 'Preliminary key')}
          </div>
          <div className="ex-downloads">
            <a href={exam.bookletPdfUrl} target="_blank" rel="noopener noreferrer"><Download size={17}/>{t('دفترچه PDF', 'Booklet PDF')}</a>
            <a href={exam.keyPdfUrl} target="_blank" rel="noopener noreferrer"><FileCheck2 size={17}/>{t('کلید سنجش PDF', 'Sanjesh key PDF')}</a>
            {onBack && <button type="button" onClick={onBack}><Map size={17}/>{t('بازگشت به نقشهٔ مسیر', 'Back to roadmap')}</button>}
          </div>
        </div>}
      </div>}
      <div className="ex-modes" role="group" aria-label={t('حالت آزمون', 'Exam mode')}>
        {modes.map(({ id, icon: Icon, fa, en }) => (
          <button type="button" key={id} data-testid={`arshad-mode-${id}`} aria-pressed={id === mode}
            disabled={inProgress && id !== 'timed'} onClick={() => { setOpen(false); onMode(id); }}>
            <Icon size={20} aria-hidden="true"/>
            {id === 'bank' && isPdfOnly ? t('دفترچه', 'Booklet') : t(fa, en)}
          </button>
        ))}
      </div>
    </header>
  );
}

const icons = { all: LayoutGrid, english: Languages, math: Calculator, solids: Boxes, geotech: Layers, fluids: Waves, design: Building2 };

export function ExamSubjects({ exam, active, fa, onSelect }: {
  exam: ArshadExamYear; active: Subject; fa: boolean; onSelect: (id: Subject) => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = row.current;
    const selected = list?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (!list || !selected || list.scrollWidth <= list.clientWidth) return;
    list.scrollBy({ left: selected.getBoundingClientRect().left - list.getBoundingClientRect().left
      + (selected.offsetWidth - list.clientWidth) / 2, behavior: 'instant' });
  }, [active, fa]);
  const questions = getArshadQuestionsByYear(exam.year);
  const subjects = [{ id: 'all' as const, shortFa: 'همهٔ درس‌ها', shortEn: 'All subjects' }, ...ARSHAD_1264_SUBJECTS];
  return (
    <div className="ex-subjects" ref={row} role="group" aria-label={fa ? 'انتخاب درس' : 'Choose subject'}>
      {subjects.map(({ id, shortFa, shortEn }) => {
        const slice = exam.subjects.find(s => s.subjectId === id);
        const count = id === 'all' ? questions.length || exam.totalQuestions
          : questions.length ? questions.filter(q => q.subjectId === id).length : slice ? slice.to - slice.from + 1 : 0;
        const Icon = icons[id];
        return <button key={id} type="button" data-testid={`arshad-scope-${id}`} data-subject={id}
          aria-pressed={active === id} onClick={() => onSelect(id)}>
          <Icon size={19} aria-hidden="true"/>{fa ? shortFa : shortEn}<span>{toLocaleDigits(count, fa)}</span>
        </button>;
      })}
    </div>
  );
}
