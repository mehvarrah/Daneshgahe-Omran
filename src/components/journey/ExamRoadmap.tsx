import { useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Compass,
  FileText,
  Flag,
  FlaskConical,
  Gamepad2,
  Layers,
  Map,
  Play,
  RotateCcw,
  Target,
  Zap,
  Search, Languages, Sigma, Boxes, Mountain, Waves, Construction,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { examCourseProgress } from '../../lib/journey/exam_course';
import { RoadmapVista } from './RoadmapVista';
import { ExamCourse } from './ExamCourse';
import {
  ARSHAD_1264_EXAMS,
  ARSHAD_1264_SUBJECTS,
  type ArshadExamYear,
  type ArshadKeyStatus,
  type ArshadSubjectId,
} from '../../data/arshad/arshad_1264_exams';
import { buildArshadQuestionLessonUrl, type Item } from '../../lib/journey/missions';
import {
  mapArshadSubjectToReverse,
  type ReverseDeepLink,
} from '../../lib/journey/journey_links';
import type { Progress } from '../../lib/journey/progress';
import {
  examPracticeState,
  examRoadmapOverview,
  examTopics,
  examYearSubjectSummary,
  subjectCoefficientForSpecialty,
  type ExamRoadmapPhase,
  type ExamTopic,
} from '../../lib/journey/exam_roadmap';
import type { Run } from './Session';
import './exam-roadmap.css';

type BatchSize = 5 | 10 | 15;

interface Selection {
  view: 'exam' | 'bridge';
  subject: ArshadSubjectId;
  phase: ExamRoadmapPhase;
  topic?: string;
  year: ArshadExamYear['year'];
  batchSize: BatchSize;
}

interface Props {
  p: Progress;
  now: Date;
  lang: LangMode;
  start: (run: Run) => void;
  openYear: (year: Selection['year'], subject?: ArshadSubjectId | 'all') => void;
  drill: (subject: ArshadSubjectId) => void;
  planner: () => void;
  placement: () => void;
  mistakesHub?: () => void;
  reverseEngineering?: () => void;
  openReverse?: (target: ReverseDeepLink) => void;
  openQuickPractice?: (subject: ArshadSubjectId) => void;
  resume?: () => void;
  children: ReactNode;
}

const PHASES = [
  ['learn', 'گام‌ها', 'Steps', BookOpen],
  ['practice', 'حل تست', 'Practice', Layers],
  ['review', 'مرور', 'Review', RotateCcw],
  ['exam', 'آزمون', 'Exam', Flag],
] as const;

const BATCH_SIZES: readonly BatchSize[] = [5, 10, 15];

function keyStatusLabel(status: ArshadKeyStatus, fa: boolean): string {
  if (status === 'final') return fa ? 'کلید نهایی سنجش' : 'Official final key';
  if (status === 'preliminary') return fa ? 'کلید اولیه سنجش' : 'Preliminary key';
  return fa ? 'حل‌شده از دفترچه رسمی' : 'Solved from official booklet';
}

const ICONS = {english: Languages, math: Sigma, solids: Boxes, geotech: Mountain, fluids: Waves, design: Construction};

const EXAM_ROADMAP_STORAGE_KEY = 'omran_exam_roadmap_sel_v1';

function readStoredExamSelection(): Partial<Selection> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(EXAM_ROADMAP_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Partial<Selection>) : null;
  } catch {
    return null;
  }
}

function writeStoredExamSelection(next: Selection) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(EXAM_ROADMAP_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function ExamRoadmap(props: Props) {
  const {p, lang, children} = props;
  const fa = lang !== 'en';
  const [selection, setSelection] = useState<Selection>(() => {
    const stored = readStoredExamSelection();
    const fromHistory =
      typeof window !== 'undefined' && window.history.state?.examRoadmap
        ? (window.history.state.examRoadmap as Partial<Selection>)
        : null;
    const saved = fromHistory ? { ...stored, ...fromHistory } : stored;
    const savedBatch = saved?.batchSize;
    const validBatch: BatchSize = savedBatch === 10 || savedBatch === 15 ? savedBatch : 5;
    return {
      view:
        saved?.view === 'bridge' || saved?.view === 'exam'
          ? saved.view
          : p.goal === 'exam'
            ? 'exam'
            : 'bridge',
      subject: ARSHAD_1264_SUBJECTS.find((subject) => subject.id === saved?.subject)?.id ?? 'math',
      phase: PHASES.find(([id]) => id === saved?.phase)?.[0] ?? 'learn',
      topic: typeof saved?.topic === 'string' ? saved.topic : undefined,
      year:
        ARSHAD_1264_EXAMS.find((exam) => exam.year === saved?.year)?.year ??
        ARSHAD_1264_EXAMS[0].year,
      batchSize: validBatch,
    };
  });

  const selectionRef = useRef(selection);
  selectionRef.current = selection;

  const choose = (change: Partial<Selection>) => {
    const next = { ...selectionRef.current, ...change };
    selectionRef.current = next;
    setSelection(next);
    writeStoredExamSelection(next);
    if (typeof window !== 'undefined') {
      try {
        window.history.replaceState({ ...window.history.state, examRoadmap: next }, '');
      } catch {
        // Ignore SecurityError in restricted browsing contexts
      }
    }
  };

  return (
    <div className="er-shell">
      <nav className="er-switch" aria-label={fa ? 'نمای مسیر' : 'Roadmap view'}>
        <button type="button" aria-pressed={selection.view === 'exam'} onClick={() => choose({view:'exam'})}>
          <Target/>{fa ? 'مسیر کنکور ارشد' : 'Exam path'}
        </button>
        <button type="button" aria-pressed={selection.view === 'bridge'} onClick={() => choose({view:'bridge'})}>
          <Map/>{fa ? 'نقشهٔ فصل‌ها' : 'Chapter map'}
        </button>
      </nav>
      {selection.view === 'bridge' ? children : <ExamPath {...props} selection={selection} choose={choose}/>}
    </div>
  );
}

// Only evaluate the six exam courses when the exam view is open.
function ExamPath({
  p, now, lang, start, openYear, drill, placement, planner, mistakesHub,
  reverseEngineering, openReverse, openQuickPractice, resume, selection, choose,
}: Props & {selection: Selection; choose: (change: Partial<Selection>) => void}) {
  const fa = lang !== 'en';
  const t = (a: string, b: string) => fa ? a : b;
  const n = (value: number) => value.toLocaleString(fa ? 'fa' : 'en', {useGrouping:false});
  const pct = (value: number) => n(value) + t('٪','%');
  const [expanded, setExpanded] = useState(false);
  const subjectToggle = useRef<HTMLButtonElement>(null);
  const { subject, phase, year, batchSize } = selection;
  const subjectMeta =
    ARSHAD_1264_SUBJECTS.find((entry) => entry.id === subject) ?? ARSHAD_1264_SUBJECTS[0];
  const reverseLinks = useMemo(() => mapArshadSubjectToReverse(subject), [subject]);
  const courses = useMemo(() => ARSHAD_1264_SUBJECTS.map(s => examCourseProgress(s.id, p, now)), [p, now]);
  const course = courses.find(c => c.subject === subject)!;
  const totalSteps = courses.reduce((sum, c) => sum + c.total, 0);
  const completedSteps = courses.reduce((sum, c) => sum + c.done, 0);
  const overview = useMemo(() => examRoadmapOverview(p, now), [p, now]);
  const subjectStats = overview.subjects[subject];
  const reviewTotal = subjectStats.mistakesCount + subjectStats.dueCount;
  const recommended = course.next ? 'learn' : reviewTotal ? 'review' : 'exam';
  const specialtyWeight = subjectCoefficientForSpecialty(p.specialty, subject);

  const topics = useMemo(() => examTopics(subject), [subject]);
  const topicStates = useMemo(() => phase === 'learn' || phase === 'exam' ? [] :
    topics.map(group => ({group, state:examPracticeState(group.items, p, now)})),
    [phase, topics, p, now]);
  const current = topicStates.find(({group}) => group.key === selection.topic)
    ?? topicStates.find(({group}) => group.items.some(item => !p.records[item.id + '.' + item.slot]))
    ?? topicStates[0];
  const topicName = ({example:q}: (typeof topics)[number]) =>
    (lang === 'bi' ? q.lessonTitleFa + ' · ' + q.lessonTitleEn : t(q.lessonTitleFa,q.lessonTitleEn))
    + (q.chapterId ? ' · ' + q.chapterId.toUpperCase() : '');
  const summary = useMemo(() => examPracticeState(phase === 'review' ? topics.flatMap(group => group.items) : [],p,now),
    [phase, topics, p, now]);
  const yearSummary = useMemo(
    () => examYearSubjectSummary(year, subject, p.study?.history),
    [year, subject, p.study?.history]
  );

  const launch = (items: Item[], mode: Run['mode'], fromTopicPractice = false) => {
    const picked = items.slice(0,batchSize);
    if (!picked.length) return;
    start({mode, items:picked, originNodeId:picked[0].id, ...(fromTopicPractice && {fromTopicPractice})});
  };
  const practice = current?.state;
  const batch = practice?.pending.length ? practice.pending :
    practice?.mistakes.length ? practice.mistakes : current?.group.items ?? [];
  const subjectName = t(subjectMeta.shortFa,subjectMeta.shortEn);
  const Icon = ICONS[subject];
  const sizes = <div className="er-line">
    <strong>{t('تعداد سؤال', 'Questions')}</strong>
    <div className="er-batch-sizes" role="group" aria-label={t('تعداد سؤال','Questions per set')}>
      {BATCH_SIZES.map(size => <button key={size} type="button" aria-pressed={size === batchSize}
        onClick={() => choose({batchSize:size})}>{n(size)}</button>)}
    </div>
  </div>;
  return <section className="er-path" data-testid="exam-roadmap">
    <div className="er-overview">
      <RoadmapVista campus title={t('کنکور ارشد عمران','Civil engineering MSc')}
        label={t(`${n(completedSteps)} از ${n(totalSteps)} گام`,`${n(completedSteps)} of ${n(totalSteps)} steps`)}
        value={completedSteps} total={totalSteps}>
        <span><FileText/>{t(`${n(overview.totalAnswered)} از ${n(overview.totalQuestions)} تست`,`${n(overview.totalAnswered)} of ${n(overview.totalQuestions)} questions`)}</span>
      </RoadmapVista>
      {resume && <button type="button" className="rm-primary" onClick={resume}>
        <Play/>{t('ادامهٔ جلسهٔ ناتمام','Resume unfinished session')}
      </button>}
      <div className="rm-panel er-picker">
        <button className="er-subject-toggle" ref={subjectToggle} type="button"
          aria-expanded={expanded} aria-controls="er-subjects" onClick={() => setExpanded(!expanded)}>
          <span className="rm-symbol"><Icon/></span>
          <strong>{subjectName}</strong>
          <span>{t('تغییر درس','Change')}</span><ChevronDown/>
        </button>
        <div id="er-subjects" className="er-subjects" data-expanded={expanded} role="group"
          aria-label={t('انتخاب درس کنکور','Select exam subject')}>
          {ARSHAD_1264_SUBJECTS.map((s,idx) => {
            const SubjectIcon = ICONS[s.id];
            const {done,total} = courses[idx];
            const count = overview.subjects[s.id].mistakesCount;
            return <button type="button" key={s.id} aria-pressed={subject === s.id} data-subject={s.id}
              onClick={() => {
                choose({subject:s.id, topic:undefined});
                setExpanded(false);
                subjectToggle.current?.focus({preventScroll:true});
              }}>
              <SubjectIcon/><strong>{t(s.shortFa,s.shortEn)}</strong>
              <span><bdi dir="ltr">{n(done)} / {n(total)}</bdi> {t('گام','steps')}</span>
              {!!count && <span className="er-alert"><AlertCircle/>{n(count)}</span>}
              <progress max={total} value={done} aria-label={t(s.shortFa,s.shortEn)}/>
            </button>;
          })}
        </div>
        <details className="er-stats">
          <summary>{t('پیشرفت درس','Subject progress')} · <bdi dir="ltr">{n(course.done)} / {n(course.total)}</bdi> <ChevronDown/></summary>
          <p>{t(subjectMeta.scopeFa, subjectMeta.scopeEn)}</p>
          {specialtyWeight && <strong>{t(`ضریب ${n(specialtyWeight.weight)} در گرایش ${specialtyWeight.titleFa}`,
            `Weight ${n(specialtyWeight.weight)} in ${specialtyWeight.titleEn}`)}</strong>}
          <div className="er-metrics">
            <span>{t('درسنامه','Lessons')}<b dir="ltr">{n(subjectStats.lessonsDone)} / {n(subjectStats.lessonsTotal)}</b></span>
            <span>{t('تست','Questions')}<b dir="ltr">{n(subjectStats.answered)} / {n(subjectStats.totalQuestions)}</b></span>
            <span>{t('دقت','Accuracy')}<b>{subjectStats.accuracyPercent === null ? '—' : pct(subjectStats.accuracyPercent)}</b></span>
            <span>{t('مرور','Reviews')}<b>{n(reviewTotal)}</b></span>
          </div>
        </details>
      </div>
    </div>

    <div className="er-workspace">
      <nav className="er-phases" aria-label={t('گام‌های این درس','Study phases')}>
        {PHASES.map(([id,persian,english,Symbol]) => <button type="button" key={id}
          aria-pressed={phase === id} onClick={() => choose({phase:id})}>
          <Symbol/>{t(persian,english)}
          {id === 'review' && reviewTotal > 0 ? <b>{n(reviewTotal)}</b> :
            recommended === id && phase !== id && <i aria-label={t('پیشنهادی','Recommended')}/>}
        </button>)}
      </nav>
      <section className="er-content" key={subject + phase}>
        {phase === 'learn' && <ExamCourse course={course} lang={lang} start={start} openYear={openYear}
          review={reviewTotal} openMistakes={() => choose({phase:'review'})}/>}
        {phase === 'practice' && current && <section className="rm-panel rm-stack">
          <div className="er-line"><h2>{t('تست مبحثی','Topic practice')}</h2>
            <span>{n(topics.length)} {t('مبحث','topics')}</span></div>
          <TopicPicker lang={lang} topics={topicStates} selected={current.group}
            topicName={topicName} onSelect={topic => choose({topic})}/>
          <div className="er-metrics">
            <span>{t('پاسخ‌داده','Answered')}<b dir="ltr">{n(practice.answered)} / {n(current.group.items.length)}</b></span>
            <span>{t('درست','Correct')}<b>{n(practice.correct)}</b></span>
            <span>{t('اشتباه','Missed')}<b>{n(practice.mistakes.length)}</b></span>
            <span>{t('باقی‌مانده','Pending')}<b>{n(practice.pending.length)}</b></span>
          </div>
          <progress value={practice.answered} max={current.group.items.length} aria-label={topicName(current.group)}/>
          {sizes}
          <button type="button" className="rm-primary" disabled={!batch.length} onClick={() => {
            choose({topic:current.group.key});
            launch(batch, practice.pending.length ? 'lesson' : 'review', true);
          }}>
            <Play fill="currentColor"/>{t('شروع تمرین','Start practice')} · {n(Math.min(batchSize,batch.length))} {t('سؤال','questions')}
          </button>
          {!!practice.mistakes.length && <button type="button" className="rm-secondary"
            onClick={() => launch(practice.mistakes,'review')}><AlertCircle/>{t('رفع اشتباه‌های مبحث','Review missed questions')}</button>}
          <a className="rm-secondary" href={buildArshadQuestionLessonUrl(current.group.example)}><BookOpen/>{t('درسنامهٔ مرتبط','Related lesson')}</a>
        </section>}

        {phase === 'review' && <section className="rm-panel rm-stack">
          <div className="er-line"><h2>{t('مرور درس','Subject review')}</h2>
            {subjectStats.accuracyPercent !== null && <span>{t('دقت','Accuracy')} {pct(subjectStats.accuracyPercent)}</span>}</div>
          <div className="er-review-grid">
            {([
              [summary.mistakes,Target,t('رفع اشتباه','Fix mistakes')],
              [summary.due,RotateCcw,t('مرور موعددار','Due today')],
            ] as const).map(([items,Symbol,label]) =>
              <button type="button" key={label} disabled={!items.length} onClick={() => launch(items,'review')}>
                <Symbol/><strong>{n(items.length)}</strong><span>{label}</span>
              </button>)}
          </div>
          {reviewTotal ? <>
            {sizes}
            <h3>{t('مرور به تفکیک مبحث','Review by topic')}</h3>
            {topicStates.filter(({state}) => state.mistakes.length || state.due.length).map(({group,state}) =>
              <button key={group.key} type="button" className="er-topic" onClick={() => launch([...state.mistakes,...state.due],'review')}>
                <RotateCcw/><span>{topicName(group)}</span><b>{n(state.mistakes.length+state.due.length)}</b>
              </button>)}
          </> : <>
            <div className="er-clear"><CheckCircle2/>{t('مرورهای این درس به‌روز است.','All caught up for this subject.')}</div>
            <button type="button" className="rm-primary" onClick={() => choose({phase:'practice'})}><Play/>{t('شروع حل تست','Start practice')}</button>
          </>}
          {mistakesHub && <button type="button" className="rm-secondary" onClick={mistakesHub}><AlertCircle/>{t('دفترچهٔ اشتباهات','Mistake notebook')}</button>}
          {openReverse && <button type="button" className="rm-secondary" data-testid="er-review-reverse-formulas"
            onClick={() => openReverse(reverseLinks.formulasLink)}><FlaskConical/>{t('فرمول‌ها و میان‌بُرها','Formulas & shortcuts')}</button>}
        </section>}

        {phase === 'exam' && <section className="rm-panel rm-stack">
          <div className="er-line"><h2>{t('آرشیو ۱۳۹۴ تا ۱۴۰۵','Archive 1394–1405')}</h2><span>{t('کد ۱۲۶۴','Code 1264')}</span></div>
          <div className="er-years" role="group" aria-label={t('انتخاب سال دفترچه','Paper year')}>
            {ARSHAD_1264_EXAMS.map(exam => <button type="button" key={exam.year} aria-pressed={exam.year === year}
              onClick={() => choose({year:exam.year})}>{n(exam.year)}</button>)}
          </div>
          {yearSummary && <div className="er-paper">
            <div className="er-line"><strong><FileText/>{t('دفترچه','Paper')} <bdi>{yearSummary.bookletCode}</bdi></strong>
              <span>{keyStatusLabel(yearSummary.keyStatus,fa)}</span></div>
            <p>{t(yearSummary.dateFa,yearSummary.dateEn)} · {n(yearSummary.durationMinutes)} {t('دقیقه','min')} · {n(yearSummary.totalQuestions)} {t('سؤال','questions')}</p>
            {yearSummary.sliceFrom !== null && yearSummary.sliceTo !== null && <p>
              {subjectName} · {t(`سؤال ${n(yearSummary.sliceFrom)} تا ${n(yearSummary.sliceTo)}`,`Q${yearSummary.sliceFrom}–${yearSummary.sliceTo}`)}
              {' '}({n(yearSummary.sliceCount)}) {yearSummary.pdfPage && t(`· صفحهٔ ${n(yearSummary.pdfPage)}`,`· p. ${yearSummary.pdfPage}`)}
            </p>}
            {yearSummary.latestPercent !== null && <p>
              {t('آخرین نمره','Latest')} <bdi>{pct(yearSummary.latestPercent)}</bdi>
              {yearSummary.bestPercent !== null && <> · {t('بهترین','Best')} <bdi>{pct(yearSummary.bestPercent)}</bdi></>}
            </p>}
            <button type="button" className="rm-primary" data-testid="er-open-exam-year" onClick={() => openYear(year,subject)}>
              <Play/>{t('مرکز آزمون','Exam centre')} · {n(year)}
            </button>
          </div>}
          <button type="button" className="rm-secondary" onClick={() => drill(subject)}><Target/>
            {t('ساخت آزمون درسی','Build subject test')} · {subjectName}
          </button>
          {subjectStats.examAttemptsCount > 0 && <div className="er-metrics">
            <span>{t('آزمون‌ها','Attempts')}<b>{n(subjectStats.examAttemptsCount)}</b></span>
            <span>{t('آخرین','Latest')}<b>{subjectStats.latestExamPercent === null ? '—' : pct(subjectStats.latestExamPercent)}</b></span>
            <span>{t('بهترین','Best')}<b>{subjectStats.bestExamPercent === null ? '—' : pct(subjectStats.bestExamPercent)}</b></span>
          </div>}
        </section>}
      </section>
    </div>

    <nav className="rm-panel er-tools" aria-label={t('ابزارهای مکمل کنکور','Exam tools')}>
      <button type="button" onClick={planner}><Calendar/>{t('برنامه‌ریز کنکور','Study planner')}</button>
      <button type="button" onClick={placement}><Compass/>{t('تعیین سطح','Placement')}</button>
      {mistakesHub && <button type="button" onClick={mistakesHub}><AlertCircle/>{t('دفترچهٔ اشتباهات','Mistake notebook')}</button>}
      {(openReverse || reverseEngineering) && <button type="button" data-testid="er-open-reverse-patterns"
        onClick={() => openReverse ? openReverse(reverseLinks.patternsLink) : reverseEngineering?.()}>
        <FlaskConical/>{t('مهندسی معکوس','Reverse hub')} · {subjectName}
      </button>}
      {openReverse && <button type="button" data-testid="er-open-reverse-games" onClick={() => openReverse(reverseLinks.gamesLink)}>
        <Gamepad2/>{t(reverseLinks.gamesLabelFa,reverseLinks.gamesLabelEn)}
      </button>}
      {openQuickPractice && <button type="button" data-testid="er-open-quick-practice" onClick={() => openQuickPractice(subject)}>
        <Zap/>{t('تمرین سریع','Quick practice')} · {subjectName}
      </button>}
    </nav>
  </section>;
}

function normalizeTopic(value: string) {
  return value.replace(/[\s\u200c]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').toLowerCase();
}

function TopicPicker({ lang, topics, selected, topicName, onSelect }: {
  lang: LangMode;
  topics: {group: ExamTopic; state: ReturnType<typeof examPracticeState>}[];
  selected: ExamTopic;
  topicName: (group: ExamTopic) => string;
  onSelect: (key: string) => void;
}) {
  const fa = lang !== 'en';
  const n = (value: number) => value.toLocaleString(fa ? 'fa' : 'en');
  const [query, setQuery] = useState('');
  const picker = useRef<HTMLDetailsElement>(null);
  const search = normalizeTopic(query);
  const matches = topics.filter(({group: {example: q}}) =>
    normalizeTopic(q.lessonTitleFa + q.lessonTitleEn + (q.chapterId ?? '')).includes(search)
  );

  const select = (key: string) => {
    onSelect(key);
    setQuery('');
    if (picker.current) {
      picker.current.open = false;
      picker.current.querySelector('summary')?.focus();
    }
  };

  return <details className="er-topic-list" ref={picker}>
    <summary>
      <span><small>{fa ? 'انتخاب مبحث' : 'Choose topic'}</small>{topicName(selected)}</span>
      <ChevronDown/>
    </summary>
    <label className="rm-query">
      <Search/>
      <input type="search" aria-label={fa ? 'جست‌وجوی مبحث' : 'Search topics'}
        placeholder={fa ? 'جست‌وجوی مبحث…' : 'Search topics…'}
        value={query} onChange={event => setQuery(event.target.value)}/>
    </label>
    <div className="rm-scroll">
      {matches.map(({group, state}) => <button type="button" className="er-topic" key={group.key}
        aria-pressed={group.key === selected.key} onClick={() => select(group.key)}>
        <span>{topicName(group)}</span>
        <bdi dir="ltr">{n(state.answered)}/{n(group.items.length)}</bdi>
        {!!state.mistakes.length && <span className="er-alert"><AlertCircle/>{n(state.mistakes.length)}</span>}
      </button>)}
      {!matches.length && <p role="status">{fa ? 'مبحثی پیدا نشد.' : 'No topics found.'}</p>}
    </div>
  </details>;
}
