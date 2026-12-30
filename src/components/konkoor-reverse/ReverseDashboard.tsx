import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, ArrowRight, ChartNoAxesCombined, ChevronDown, Clock3, MousePointerClick, Play } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { ScoreSummary, SubjectId } from '../../contracts/konkoor_reverse';
import { ARSHAD_1264_EXAMS } from '../../data/arshad/arshad_1264_exams';
import { SUBJECT_MAP } from '../../data/konkoor_reverse/exam_meta';
import { QUESTION_BANK } from '../../data/konkoor_reverse/question_bank';
import { isSimulatorExpired, loadQuizDraft } from '../../lib/konkoor_reverse/quiz_session';
import { modes } from './QuizSetup';
import { useJourneyOwner } from '../journey/useJourneyOwner';
import { BridgeScene } from './BridgeScene';

const labels: Record<SubjectId, [string, string]> = {
  english: ['English', '#3087f8'], math: ['Math', '#9572ed'], solids: ['Mechanics', '#00b79b'],
  geotech: ['Geotechnics', '#f59a38'], fluids: ['Fluids', '#10accd'], design: ['Design', '#eb6088'],
};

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
  const n = (v: number) => v.toLocaleString(t('fa-IR','en'), {maximumFractionDigits: 2});
  const owner = useJourneyOwner();
  const [draft] = useState(() => loadQuizDraft(owner));
  const [expired, setExpired] = useState(() => !!draft && isSimulatorExpired(draft.mode, draft.deadlineMs));
  useEffect(() => {
    if (draft?.mode !== 'simulator' || !draft.deadlineMs || expired) return;
    const timeout = window.setTimeout(() => setExpired(true), draft.deadlineMs - Date.now());
    return () => clearTimeout(timeout);
  }, [draft, expired]);

  const [exam, setExam] = useState(() => ARSHAD_1264_EXAMS.find(e => e.year === history.state?.reverseYear) ?? ARSHAD_1264_EXAMS[0]);
  const [active, setActive] = useState<SubjectId | undefined>(() => exam.subjects.find(s => s.subjectId === history.state?.reverseFocus)?.subjectId);
  const detail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (history.state?.journeyPage !== 'reverse_engineering' || history.state?.lesson) return;
    history.replaceState({...history.state, reverseYear: exam.year, reverseFocus: active}, '');
  }, [exam, active]);

  const toggle = (id: SubjectId) => {
    setActive(active === id ? undefined : id);
    if (id !== active) requestAnimationFrame(() => detail.current?.scrollIntoView({block: 'nearest'}));
  };
  const Arrow = fa ? ArrowLeft : ArrowRight;
  const subject = exam.subjects.find(s => s.subjectId === active);
  const name = (id: SubjectId) => t(SUBJECT_MAP[id].shortName, labels[id][0]);
  const count = Math.min(modes.adaptive.limit, missedCount || QUESTION_BANK.length);
  const title = expired ? t('زمان آزمون تمام شد', 'Time is up')
    : draft ? t('ادامهٔ آزمون', 'Resume quiz') : missedCount
    ? t('مرور اشتباهات', 'Review mistakes') : t('تمرین هوشمند', 'Adaptive practice');
  const subtitle = expired ? t('نتیجهٔ آزمون زمان‌دار آماده است.', 'Your timed quiz results are ready.')
    : draft ? t(`سؤال ${n(draft.currentIndex + 1)} از ${n(draft.questionIds.length)}`, `Question ${draft.currentIndex + 1} of ${draft.questionIds.length}`)
    : missedCount ? t(`${n(count)} سؤال از ${n(missedCount)} سؤالِ صف مرور`, `${count} of ${missedCount} questions to review`)
    : t(`${n(count)} سؤال از مباحث پرتکرار کنکور`, `${count} questions on recurring topics`);

  return <>
    <section className="kr-banner">
      <BridgeScene/>
      <h2>{title}</h2>
      <p>{subtitle}</p>
      <div className="kr-actions">
        <button type="button" onClick={start} data-testid="reverse-primary">
          <Play size={16} fill="currentColor"/>{expired ? t('دیدن نتیجه','Results') : draft ? t('ادامه بده','Continue') : t('شروع تمرین','Start practice')}
        </button>
        <button type="button" className="kr-report" onClick={openReport}>
          <ChartNoAxesCombined size={18}/>{summary.total
            ? <bdi>{t(`خالص ${n(summary.konkoorPercent)}٪`, `${n(summary.konkoorPercent)}% net`)}</bdi>
            : t('گزارش تمرین‌ها','My report')}
        </button>
      </div>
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
      <div className="kr-distribution">
        <div className="kr-ring">
          <svg viewBox="0 0 120 120" aria-hidden="true" fill="none" strokeWidth="12">
            {exam.subjects.map(({subjectId: id, from, to}) => (
              <circle key={id} cx="60" cy="60" r="52" pathLength={exam.totalQuestions}
                transform="rotate(-90 60 60)" stroke={labels[id][1]}
                strokeDasharray={`${to - from + 0.35} ${exam.totalQuestions}`} strokeDashoffset={1 - from - .325}
                opacity={!active || active === id ? 1 : .24} onClick={() => toggle(id)}/>
            ))}
          </svg>
          <div aria-live="polite">
            <strong>{subject ? n(Math.round((subject.to - subject.from + 1) * 100 / exam.totalQuestions)) + t('٪','%') : n(exam.totalQuestions)}</strong>
            <span>{subject ? name(subject.subjectId) : t('سؤال','questions')}</span>
          </div>
        </div>
        <div className="kr-legend">
          {exam.subjects.map(({subjectId: id, from, to}) => <button key={id} type="button"
            aria-pressed={id === active} data-testid={'reverse-subject-' + id} onClick={() => toggle(id)}>
            <i style={{background: labels[id][1]}}/>
            {name(id)}<b>{n(to - from + 1)}</b>
          </button>)}
        </div>
      </div>
      {subject ? <div className="kr-subject-detail" ref={detail}>
        <span>{t('سؤال‌های','Questions')} {n(subject.from)} {t('تا','to')} {n(subject.to)}</span>
        <button onClick={() => openPatterns(subject.subjectId)}>{t('الگوها','Patterns')}</button>
        <button data-testid="reverse-practice-first" onClick={() => practice(`q_${exam.year}_${subject.from}`)}>
          {t('حل سؤال','Solve Q')} {n(subject.from)}<Arrow size={16}/>
        </button>
      </div> : <div className="kr-subject-detail">
        <span><MousePointerClick size={17}/>{t('یک درس را برای تمرین انتخاب کن.', 'Choose a subject to practice.')}</span>
        <span><Clock3 size={16}/>{n(exam.durationMinutes)} {t('دقیقه','minutes')}</span>
      </div>}
    </section>
  </>;
}
