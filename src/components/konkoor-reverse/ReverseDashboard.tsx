import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Play, Timer, Target, BookOpen } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { ScoreSummary, SubjectId } from '../../contracts/konkoor_reverse';
import { ARSHAD_1264_EXAMS } from '../../data/arshad/arshad_1264_exams';
import { SUBJECT_MAP } from '../../data/konkoor_reverse/exam_meta';
import { QUESTION_BANK } from '../../data/konkoor_reverse/question_bank';
import { loadQuizDraft } from '../../lib/konkoor_reverse/quiz_session';
import { modes } from './QuizSetup';
import { useJourneyOwner } from '../journey/useJourneyOwner';

const labels: Record<SubjectId, [string, string]> = {
  english: ['English', '#3087f8'], math: ['Math', '#9572ed'], solids: ['Mechanics', '#00b79b'],
  geotech: ['Geotechnics', '#f59a38'], fluids: ['Fluids', '#10accd'], design: ['Design', '#eb6088'],
};

// Truss elevation, dimension chain and section lines drawn in the university palette.
function Truss() {
  return <svg className="kr-truss" viewBox="0 0 220 166" aria-hidden="true" fill="none" stroke="currentColor">
    <g opacity=".18">
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${18*i} 0v166 M0 ${18*i}h220`}/>)}
    </g>
    <path d="M0 121h204M0 139h184M0 39h160M18 29v124M162 46v106" strokeDasharray="4 4" opacity=".6"/>
    <path d="M18 110v30m144-30v30M18 134h144m-148 4 8-8m136 8 8-8"/>
    <g className="kr-truss-lines" strokeWidth="1.7" strokeLinejoin="round">
      <path d="M-8 103H204M18 103 54 62 90 49 126 62 162 103M54 62v41l36-54v54l36-41v41"/>
      <path d="M-8 93H213M18 103 37 93 73 52 109 39 145 52 181 93M73 52v41l36-54v54l36-41v41M54 62l19-10m17-3 19-10m17 23 19-10m17 51 19-10" opacity=".5"/>
      <path d="M10 114h16l-8-11ZM154 114h16l-8-11ZM7 118h22m122 0h22"/>
    </g>
    {[18,54,90,126,162].map((x,i) => <circle key={x} cx={x} cy={[103,62,49,62,103][i]} r="3" fill="#b3ffea"/>)}
    <path d="M90 13v25m-6-7 6 7 6-7" stroke="#b3ffea" strokeWidth="2.5"/>
  </svg>;
}

type Props = {
  lang: LangMode;
  summary: ScoreSummary;
  missedCount: number;
  start: () => void;
  openReport: () => void;
  openPatterns: (subject: SubjectId) => void;
  practice: (id: string) => void;
};

export function ReverseDashboard({ lang, summary, missedCount, start, openReport, openPatterns, practice }: Props) {
  const fa = lang !== 'en';
  const t = (a: string, b: string) => fa ? a : b;
  const n = (v: number) => v.toLocaleString(t('fa-IR','en'), { maximumFractionDigits: 2 });
  const owner = useJourneyOwner();
  const [draft] = useState(() => loadQuizDraft(owner));
  const [exam, setExam] = useState(() => ARSHAD_1264_EXAMS.find(e => e.year === history.state?.reverseYear) ?? ARSHAD_1264_EXAMS[0]);
  const [active, setActive] = useState<SubjectId | undefined>(() => exam.subjects.find(s => s.subjectId === history.state?.reverseFocus)?.subjectId);
  const detail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (history.state?.journeyPage !== 'reverse_engineering' || history.state?.lesson) return;
    history.replaceState({...history.state, reverseYear: exam.year, reverseFocus: active}, '');
    if (active) detail.current?.scrollIntoView({block: 'nearest', behavior: 'instant'});
  }, [exam, active]);
  const Arrow = fa ? ArrowLeft : ArrowRight;
  const subject = exam.subjects.find(s => s.subjectId === active);
  const title = draft ? t('ادامهٔ آزمون', 'Resume quiz') : missedCount
    ? t('مرور اشتباهات', 'Review mistakes') : t('تمرین هوشمند', 'Adaptive practice');
  const adaptiveCount = Math.min(modes.adaptive.limit, QUESTION_BANK.length);
  const subtitle = draft
    ? t(`سؤال ${n(draft.currentIndex + 1)} از ${n(draft.questionIds.length)}`, `Question ${draft.currentIndex + 1} of ${draft.questionIds.length}`)
    : missedCount ? t(`${n(missedCount)} سؤال در صف مرور`, `${missedCount} to review`)
    : t(`${n(adaptiveCount)} سؤال از مباحث پرتکرار`, `${adaptiveCount} questions on recurring topics`);
  return <div dir={fa ? 'rtl' : 'ltr'} className="kr-dash">
    <section className="kr-daily">
      <div className="kr-banner">
        <Truss/>
        <h2>{title}</h2>
        <p>{subtitle}</p>
        <button type="button" onClick={start} data-testid="reverse-primary">
          <Play size={16} fill="currentColor"/>{draft ? t('ادامه بده','Continue') : t('شروع تمرین','Start practice')}
        </button>
      </div>
      <button type="button" className="kr-report" onClick={openReport}>
        <Target size={20}/><span>{t('گزارش تمرین‌ها','Practice report')}</span>
        <bdi>{summary.total ? t(`${n(summary.konkoorPercent)}٪ خالص`, `${n(summary.konkoorPercent)}% net`) : t('بدون سابقه','No attempts')}</bdi>
        <Arrow size={17}/>
      </button>
    </section>
    <section className="kr-breakdown">
      <div className="kr-pair">
        <h2>{t('سهم هر درس','Subject breakdown')}</h2>
        <label className="kr-year">
          <select aria-label={t('سال دفترچه','Exam year')} data-testid="reverse-year" value={exam.year}
            onChange={e => setExam(ARSHAD_1264_EXAMS.find(a => a.year === Number(e.target.value))!)}>
            {ARSHAD_1264_EXAMS.map(a => <option key={a.year} value={a.year}>{a.year.toLocaleString(t('fa-IR','en'), {useGrouping: false})}</option>)}
          </select><ChevronDown size={16}/>
        </label>
      </div>
      <div className="kr-totals" aria-live="polite">
        <BookOpen size={16}/>{n(exam.totalQuestions)} {t('سؤال','questions')}
        <Timer size={16}/>{n(exam.durationMinutes)} {t('دقیقه','minutes')}
      </div>
      <div className="kr-bar" aria-hidden="true">
        {exam.subjects.map(s => <span key={s.subjectId} style={{flexGrow: s.to - s.from + 1, background: labels[s.subjectId][1], opacity: !active || active === s.subjectId ? 1 : .28}}/>)}
      </div>
      <div className="kr-legend">
        {exam.subjects.map(s => <button key={s.subjectId} type="button"
          aria-pressed={s.subjectId === active} data-testid={'reverse-subject-' + s.subjectId}
          onClick={() => setActive(prev => prev === s.subjectId ? undefined : s.subjectId)}>
          <i style={{background: labels[s.subjectId][1]}}/>
          <span>{t(SUBJECT_MAP[s.subjectId].shortName,labels[s.subjectId][0])}</span>
          <b>{n(s.to - s.from + 1)}</b>
        </button>)}
      </div>
      {subject ? <div className="kr-subject-detail" key={subject.subjectId} ref={detail}>
        <span>{t('سؤال‌های','Questions')} {n(subject.from)} {t('تا','to')} {n(subject.to)}</span>
        <button onClick={() => openPatterns(subject.subjectId)}>{t('الگوها','Patterns')}</button>
        <button data-testid="reverse-practice-first" onClick={() => practice(`q_${exam.year}_${subject.from}`)}>
          {t('حل سؤال','Solve Q')} {n(subject.from)}<Arrow size={16}/>
        </button>
      </div> : <p>{t('برای دیدن الگوها و حل سؤال، یک درس را انتخاب کن.', 'Choose a subject to explore patterns or solve a question.')}</p>}
    </section>
  </div>;
}
