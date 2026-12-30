import { useMemo, useState, type ReactNode } from 'react';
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
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { examCourseProgress } from '../../lib/journey/exam_course';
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

export function ExamRoadmap({
  p,
  now,
  lang,
  start,
  openYear,
  drill,
  placement,
  planner,
  mistakesHub,
  reverseEngineering,
  openReverse,
  openQuickPractice,
  resume,
  children,
}: Props) {
  const fa = lang !== 'en';
  const t = (persian: string, english: string) => (fa ? persian : english);
  const title = (persian: string, english: string) =>
    lang === 'bi' ? `${persian} · ${english}` : t(persian, english);
  const n = (value: number) => value.toLocaleString(fa ? 'fa' : 'en', { useGrouping: false });
  const pct = (value: number) => (fa ? `${n(value)}٪` : `${n(value)}%`);

  const [selection, setSelection] = useState<Selection>(() => {
    const saved = typeof window !== 'undefined' ? window.history.state?.examRoadmap : null;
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

  const choose = (change: Partial<Selection>) => {
    const next = { ...selection, ...change };
    setSelection(next);
    if (typeof window !== 'undefined') {
      try {
        window.history.replaceState({ ...window.history.state, examRoadmap: next }, '');
      } catch {
        // Ignore SecurityError in restricted browsing contexts
      }
    }
  };

  const { subject, phase, year, view, batchSize } = selection;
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
  const all = useMemo(() => topics.flatMap((group) => group.items), [topics]);
  const summary = useMemo(() => examPracticeState(all, p, now), [all, p, now]);

  const topic =
    topics.find((group) => group.key === selection.topic) ??
    topics.find((group) => group.items.some((item) => !p.records[item.id + '.' + item.slot])) ??
    topics[0];

  const practice = useMemo(
    () => examPracticeState(topic ? topic.items : [], p, now),
    [topic, p, now]
  );

  const topicStates = useMemo(
    () =>
      topics.map((group) => ({
        group,
        state: examPracticeState(group.items, p, now),
      })),
    [topics, p, now]
  );

  const yearSummary = useMemo(
    () => examYearSubjectSummary(year, subject, p.study?.history),
    [year, subject, p.study?.history]
  );

  const launch = (items: Item[], mode: Run['mode'], count = batchSize) => {
    if (!items.length) return;
    const picked = items.slice(0, Math.max(1, count));
    start({ mode, items: picked, originNodeId: picked[0].id });
  };

  const topicName = (group: (typeof topics)[number]) =>
    title(group.example.lessonTitleFa, group.example.lessonTitleEn) +
    (group.example.chapterId ? ` · ${group.example.chapterId.toUpperCase()}` : '');

  const batch = practice.pending.length
    ? practice.pending
    : practice.mistakes.length
      ? practice.mistakes
      : topic
        ? topic.items
        : [];

  return (
    <div className="er-shell">
      <nav className="er-switch" aria-label={t('نمای مسیر', 'Roadmap view')}>
        <button
          type="button"
          aria-pressed={view === 'exam'}
          onClick={() => choose({ view: 'exam' })}
        >
          <Target />
          <span>{t('مسیر کنکور ارشد', 'Master’s exam path')}</span>
        </button>
        <button
          type="button"
          aria-pressed={view === 'bridge'}
          onClick={() => choose({ view: 'bridge' })}
        >
          <Map />
          <span>{t('نقشهٔ فصل‌ها', 'Chapter map')}</span>
        </button>
      </nav>

      {view === 'bridge' ? (
        children
      ) : (
        <section className="er-path" data-testid="exam-roadmap">
          <header className="er-head">
            <div className="er-head-top">
              <div className="er-title-wrap">
                <h1>{t('مسیر کنکور ارشد عمران', 'Civil engineering exam path')}</h1>
                {lang === 'bi' && (
                  <small className="er-bilingual" lang="en" dir="ltr">
                    Civil engineering exam path (Code 1264)
                  </small>
                )}
              </div>
              <div className="er-total-pill" aria-label={t('پیشرفت کل بانک کنکور', 'Overall exam bank progress')}>
                <span>{t('کل بانک کنکور', 'Full exam bank')}</span>
                <strong dir="ltr">
                  {n(overview.totalAnswered)} / {n(overview.totalQuestions)}
                </strong>
              </div>
            </div>

            <div className="er-subject-control">
              <span className="er-subj-heading">{t('درس کنکور', 'Exam subject')}</span>
              <div
                className="er-subjects"
                role="group"
                aria-label={t('انتخاب درس کنکور', 'Select exam subject')}
              >
                {ARSHAD_1264_SUBJECTS.map((s, index) => {
                  const st = overview.subjects[s.id];
                  const { done, total } = courses[index];
                  const fillPct = Math.round(done / total * 100);
                  const active = s.id === subject;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => choose({ subject: s.id, topic: undefined })}
                    >
                      <span className="er-subj-row">
                        <span className="er-subj-name">{t(s.shortFa, s.shortEn)}</span>
                        {st.mistakesCount > 0 && (
                          <span
                            className="er-subj-mistake"
                            title={t('اشتباه باز', 'Open mistakes')}
                          >
                            {n(st.mistakesCount)}
                          </span>
                        )}
                      </span>
                      <span className="er-subj-meta">
                        <span dir="ltr">
                          {n(done)}/{n(total)}
                        </span>{' '}{t('گام', 'steps')}
                      </span>
                      <span className="er-subj-bar" aria-hidden="true">
                        <span style={{ width: `${fillPct}%` }} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="er-scope-row">
              <p className="er-scope">{t(subjectMeta.scopeFa, subjectMeta.scopeEn)}</p>
              {specialtyWeight && (
                <span className="er-coeff">
                  {t(
                    `ضریب ${n(specialtyWeight.weight)} در گرایش ${specialtyWeight.titleFa}`,
                    `Weight ${n(specialtyWeight.weight)} in ${specialtyWeight.titleEn}`
                  )}
                </span>
              )}
            </div>

            <div className="er-kpis" aria-label={t('شاخص‌های درس انتخابی', 'Subject readiness metrics')}>
              <div className="er-kpi">
                <span>{t('درسنامه‌ها', 'Lessons')}</span>
                <strong>
                  <span dir="ltr">
                    {n(subjectStats.lessonsDone)} / {n(subjectStats.lessonsTotal)}
                  </span>
                </strong>
              </div>
              <div className="er-kpi">
                <span>{t('تست و دقت', 'Tests & accuracy')}</span>
                <strong>
                  <span dir="ltr">
                    {n(subjectStats.answered)} / {n(subjectStats.totalQuestions)}
                  </span>
                  {subjectStats.accuracyPercent !== null && (
                    <em className="er-kpi-sub"> · {pct(subjectStats.accuracyPercent)}</em>
                  )}
                </strong>
              </div>
              <div className="er-kpi">
                <span>{t('مرور و اشتباه باز', 'Review & mistakes')}</span>
                <strong>
                  {reviewTotal > 0
                    ? t(`${n(reviewTotal)} مورد`, `${n(reviewTotal)} items`)
                    : t('بدون مورد باز', 'All clear')}
                </strong>
              </div>
            </div>

            <div className="er-progress-block">
              <div className="er-progress-meta">
                <small>
                  {t('کل گام‌های شش درس', 'Steps across all six subjects')} ·{' '}
                  <span dir="ltr">
                    {n(completedSteps)} / {n(totalSteps)}
                  </span>
                </small>
                <small dir="ltr">{pct(Math.floor(completedSteps / totalSteps * 100))}</small>
              </div>
              <progress
                value={completedSteps}
                max={totalSteps}
                aria-label={t('گام‌های کامل‌شده', 'Completed steps')}
              />
            </div>

            {resume && (
              <button type="button" className="er-resume" onClick={resume}>
                <Play />
                <span>{t('ادامهٔ جلسهٔ ناتمام', 'Resume unfinished session')}</span>
              </button>
            )}
          </header>

          <nav className="er-phases" aria-label={t('گام‌های این درس', 'Study phases')}>
            {PHASES.map(([id, persian, english, Icon]) => {
              const isActive = phase === id;
              const showBadge = id === 'review' && reviewTotal > 0;
              const isRecommended = recommended === id && !isActive;
              return (
                <button
                  type="button"
                  key={id}
                  aria-pressed={isActive}
                  onClick={() => choose({ phase: id })}
                >
                  <Icon />
                  <span className="er-phase-label">{t(persian, english)}</span>
                  {showBadge && <span className="er-phase-badge">{n(reviewTotal)}</span>}
                  {!showBadge && isRecommended && (
                    <span
                      className="er-phase-dot"
                      aria-label={t('پیشنهادی', 'Recommended')}
                      title={t('گام پیشنهادی بعدی', 'Recommended next step')}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <section className="er-content" key={subject + phase}>
            {phase === 'learn' && (
              <ExamCourse course={course} lang={lang} start={start} openYear={openYear}
                review={reviewTotal} openMistakes={() => choose({ phase: 'review' })} />
            )}

            {phase === 'practice' && topic && (
              <>
                <div className="er-section-head">
                  <h2>{t('تست‌های کنکور به تفکیک درسنامه', 'Past questions by lesson')}</h2>
                  <span className="er-section-stat">
                    {t(`${n(topics.length)} مبحث`, `${n(topics.length)} topics`)}
                  </span>
                </div>

                <label>
                  <span>{t('مبحث', 'Topic')}</span>
                  <select
                    value={topic.key}
                    onChange={(event) => choose({ topic: event.target.value })}
                  >
                    {topics.map((group) => (
                      <option key={group.key} value={group.key}>
                        {topicName(group)} ({n(group.items.length)})
                      </option>
                    ))}
                  </select>
                </label>

                <div className="er-topic-card">
                  <div className="er-topic-metrics">
                    <div>
                      <span>{t('پاسخ‌داده', 'Answered')}</span>
                      <strong>
                        <span dir="ltr">
                          {n(practice.answered)} / {n(topic.items.length)}
                        </span>
                      </strong>
                    </div>
                    <div>
                      <span>{t('درست', 'Correct')}</span>
                      <strong>{n(practice.correct)}</strong>
                    </div>
                    <div>
                      <span>{t('اشتباه باز', 'Mistakes')}</span>
                      <strong>{n(practice.mistakes.length)}</strong>
                    </div>
                    <div>
                      <span>{t('باقی‌مانده', 'Remaining')}</span>
                      <strong>{n(practice.pending.length)}</strong>
                    </div>
                  </div>
                  <progress
                    className="er-topic-progress"
                    value={practice.answered}
                    max={Math.max(1, topic.items.length)}
                    aria-label={t('پیشرفت مبحث انتخابی', 'Selected topic progress')}
                  />
                </div>

                <div className="er-batch-row">
                  <span className="er-batch-label">
                    {t('تعداد سؤال هر نوبت', 'Questions per session')}
                  </span>
                  <div
                    className="er-batch-sizes"
                    role="group"
                    aria-label={t('انتخاب تعداد سؤال تمرین', 'Select practice batch size')}
                  >
                    {BATCH_SIZES.map((size) => (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={batchSize === size}
                        onClick={() => choose({ batchSize: size })}
                      >
                        {n(size)} {t('سؤال', 'Q')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="er-actions-stack">
                  <button
                    type="button"
                    className="er-primary"
                    disabled={!batch.length}
                    onClick={() => {
                      if (!batch.length) return;
                      choose({ topic: topic.key });
                      const picked = batch.slice(0, batchSize);
                      start({
                        mode: practice.pending.length ? 'lesson' : 'review',
                        items: picked,
                        fromTopicPractice: true,
                        originNodeId: picked[0].id,
                      });
                    }}
                  >
                    <Play />
                    <span>
                      {t('تمرین', 'Practice')} · {n(Math.min(batchSize, batch.length))}{' '}
                      {t('سؤال', 'questions')}
                    </span>
                  </button>

                  {practice.mistakes.length > 0 && (
                    <button
                      type="button"
                      className="er-secondary"
                      onClick={() => launch(practice.mistakes, 'review', batchSize)}
                    >
                      <AlertCircle />
                      <span>
                        {t('رفع اشتباه‌های این مبحث', 'Repair this topic’s mistakes')} ·{' '}
                        {n(practice.mistakes.length)}
                      </span>
                    </button>
                  )}

                  <a className="er-link" href={buildArshadQuestionLessonUrl(topic.example)}>
                    <BookOpen />
                    <span>{t('مطالعهٔ درس مرتبط', 'Read the related lesson')}</span>
                  </a>
                </div>

                <details className="er-topic-list">
                  <summary>
                    <span>{t('فهرست همهٔ مباحث این درس', 'All topics in this subject')}</span>
                    <small>{n(topics.length)}</small>
                    <ChevronDown />
                  </summary>
                  <div className="er-stage-list">
                    {topicStates.map(({ group, state }) => {
                      const active = group.key === topic.key;
                      return (
                        <button
                          key={group.key}
                          type="button"
                          className={active ? 'er-lesson er-lesson-active' : 'er-lesson'}
                          onClick={() => choose({ topic: group.key })}
                        >
                          <Layers />
                          <span className="er-topic-item-name">{topicName(group)}</span>
                          <span className="er-topic-item-meta" dir="ltr">
                            {n(state.answered)}/{n(group.items.length)}
                            {state.mistakes.length > 0 ? ` · !${n(state.mistakes.length)}` : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </details>
              </>
            )}

            {phase === 'review' && (
              <>
                <div className="er-section-head">
                  <h2>{t('مرور و رفع اشتباه‌های همین درس', 'Review this subject')}</h2>
                  {subjectStats.accuracyPercent !== null && (
                    <span className="er-section-stat">
                      {t('دقت', 'Accuracy')} {pct(subjectStats.accuracyPercent)}
                    </span>
                  )}
                </div>

                <p className="er-lead">
                  {t(
                    'اشتباه‌های ثبت‌شده و مرورهای موعددار از برنامهٔ مرور فاصله‌دار تو برای همین درس جمع می‌شوند.',
                    'Recorded mistakes and due spaced-review cards for this subject appear here.'
                  )}
                </p>

                <div className="er-review-grid">
                  <button
                    type="button"
                    className="er-review-card"
                    disabled={!summary.mistakes.length}
                    onClick={() => launch(summary.mistakes, 'review', batchSize)}
                  >
                    <span className="er-review-head">
                      <Target />
                      <strong>{t('رفع اشتباه', 'Repair mistakes')}</strong>
                      <span className="er-count-chip">{n(summary.mistakes.length)}</span>
                    </span>
                    <small>
                      {summary.mistakes.length > 0
                        ? t(
                            'حل دوبارهٔ سؤال‌های غلط‌زده تا تثبیت کامل',
                            'Re-solve missed questions until mastered'
                          )
                        : t('اشتباه بازی ثبت نشده است', 'No open mistakes recorded')}
                    </small>
                  </button>

                  <button
                    type="button"
                    className="er-review-card"
                    disabled={!summary.due.length}
                    onClick={() => launch(summary.due, 'review', batchSize)}
                  >
                    <span className="er-review-head">
                      <RotateCcw />
                      <strong>{t('مرور موعددار', 'Due for review')}</strong>
                      <span className="er-count-chip">{n(summary.due.length)}</span>
                    </span>
                    <small>
                      {summary.due.length > 0
                        ? t(
                            'مرور امروز بر اساس منحنی فراموشی',
                            'Due today from your spaced-repetition queue'
                          )
                        : t('فعلاً مرور موعدداری نداری', 'Nothing due for review today')}
                    </small>
                  </button>
                </div>

                {!summary.mistakes.length && !summary.due.length && (
                  <div className="er-empty-box">
                    <CheckCircle2 />
                    <p>
                      {t(
                        'عالی است! برای این درس اشتباه باز یا مرور عقب‌افتاده‌ای نداری.',
                        'Great! You have no open mistakes or overdue reviews in this subject.'
                      )}
                    </p>
                    <button
                      type="button"
                      className="er-primary"
                      onClick={() => choose({ phase: 'practice' })}
                    >
                      <Layers />
                      <span>{t('تمرین یک مبحث جدید', 'Practise a new topic')}</span>
                    </button>
                  </div>
                )}

                {mistakesHub && (
                  <button type="button" className="er-link" onClick={mistakesHub}>
                    <AlertCircle />
                    <span>{t('باز کردن دفترچهٔ کامل اشتباهات', 'Open full mistake notebook')}</span>
                  </button>
                )}
                {openReverse && (
                  <button
                    type="button"
                    className="er-link"
                    data-testid="er-review-reverse-formulas"
                    onClick={() => openReverse(reverseLinks.formulasLink)}
                  >
                    <FlaskConical />
                    <span>
                      {t(
                        `مرور فرمول‌ها و میان‌بُرهای ${subjectMeta.shortFa} در مهندسی معکوس`,
                        `Review ${subjectMeta.shortEn} formulas & shortcuts in Reverse Hub`
                      )}
                    </span>
                  </button>
                )}
              </>
            )}

            {phase === 'exam' && (
              <>
                <div className="er-section-head">
                  <h2>{t('از آزمون درسی تا دفترچهٔ جامع', 'Subject test and full paper')}</h2>
                  {subjectStats.bestExamPercent !== null && (
                    <span className="er-section-stat">
                      {t('بهترین درصد', 'Best')} {pct(subjectStats.bestExamPercent)}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  className="er-primary"
                  onClick={() => drill(subject)}
                >
                  <Target />
                  <span>
                    {t('ساخت آزمون درسی', 'Build a subject test')} ·{' '}
                    {t(subjectMeta.shortFa, subjectMeta.shortEn)}
                  </span>
                </button>

                {subjectStats.examAttemptsCount > 0 && (
                  <div className="er-history-strip">
                    <span>
                      {t(
                        `سوابق ثبت‌شدهٔ این درس: ${n(subjectStats.examAttemptsCount)} آزمون`,
                        `Recorded history: ${n(subjectStats.examAttemptsCount)} attempts`
                      )}
                    </span>
                    {subjectStats.latestExamPercent !== null && (
                      <span>
                        {t('آخرین', 'Latest')}: {pct(subjectStats.latestExamPercent)}
                      </span>
                    )}
                    {subjectStats.bestExamPercent !== null && (
                      <span>
                        {t('بهترین', 'Best')}: {pct(subjectStats.bestExamPercent)}
                      </span>
                    )}
                  </div>
                )}

                <label>
                  <span>{t('سال دفترچهٔ جامع کنکور (کد ۱۲۶۴)', 'Full paper year (Code 1264)')}</span>
                  <select
                    value={year}
                    onChange={(event) =>
                      choose({ year: Number(event.target.value) as Selection['year'] })
                    }
                  >
                    {ARSHAD_1264_EXAMS.map((exam) => (
                      <option key={exam.year} value={exam.year}>
                        {n(exam.year)} · {exam.bookletCode}
                      </option>
                    ))}
                  </select>
                </label>

                {yearSummary && (
                  <div className="er-booklet-card">
                    <div className="er-booklet-head">
                      <FileText />
                      <strong>
                        {t(`دفترچهٔ کنکور ${n(yearSummary.year)}`, `${n(yearSummary.year)} Booklet`)} ·{' '}
                        <span dir="ltr">{yearSummary.bookletCode}</span>
                      </strong>
                      <span className="er-key-badge">
                        {keyStatusLabel(yearSummary.keyStatus, fa)}
                      </span>
                    </div>
                    <div className="er-booklet-meta">
                      <span>
                        <Calendar />
                        {t(yearSummary.dateFa, yearSummary.dateEn)}
                      </span>
                      <span>
                        {t(
                          `${n(yearSummary.durationMinutes)} دقیقه · ${n(yearSummary.totalQuestions)} سؤال کل دفترچه`,
                          `${n(yearSummary.durationMinutes)} min · ${n(yearSummary.totalQuestions)} total questions`
                        )}
                      </span>
                      {yearSummary.sliceFrom !== null && yearSummary.sliceTo !== null && (
                        <span>
                          {t(
                            `سهم ${subjectMeta.shortFa}: سؤال ${n(yearSummary.sliceFrom)} تا ${n(yearSummary.sliceTo)} (${n(yearSummary.sliceCount)} سؤال)${yearSummary.pdfPage ? ` · صفحهٔ ${n(yearSummary.pdfPage)}` : ''}`,
                            `${subjectMeta.shortEn} slice: Q${n(yearSummary.sliceFrom)}–${n(yearSummary.sliceTo)} (${n(yearSummary.sliceCount)} Q)${yearSummary.pdfPage ? ` · p.${n(yearSummary.pdfPage)}` : ''}`
                          )}
                        </span>
                      )}
                      {yearSummary.attemptsCount > 0 && yearSummary.bestPercent !== null && (
                        <span className="er-booklet-record">
                          {t(
                            `کارنامهٔ تو در سال ${n(yearSummary.year)}: ${n(yearSummary.attemptsCount)} بار · بهترین ${pct(yearSummary.bestPercent)}`,
                            `Your ${n(yearSummary.year)} record: ${n(yearSummary.attemptsCount)} runs · best ${pct(yearSummary.bestPercent)}`
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  className="er-link"
                  data-testid="er-open-exam-year"
                  onClick={() => openYear(year, subject)}
                >
                  <Flag />
                  <span>
                    {t(
                      `ورود به مرکز آزمون (${subjectMeta.shortFa})`,
                      `Open exam centre (${subjectMeta.shortEn})`
                    )}{' '}
                    · {n(year)}
                  </span>
                </button>
              </>
            )}
          </section>

          <footer className="er-tools" aria-label={t('ابزارهای مکمل کنکور', 'Exam companion tools')}>
            <button type="button" onClick={planner}>
              <Calendar />
              <span>{t('برنامه‌ریز کنکور', 'Study planner')}</span>
            </button>
            <button type="button" onClick={placement}>
              <Compass />
              <span>{t('تعیین سطح', 'Placement')}</span>
            </button>
            {mistakesHub && (
              <button type="button" onClick={mistakesHub}>
                <AlertCircle />
                <span>{t('دفترچهٔ اشتباهات', 'Mistake notebook')}</span>
              </button>
            )}
            {(openReverse || reverseEngineering) && (
              <button
                type="button"
                data-testid="er-open-reverse-patterns"
                onClick={() =>
                  openReverse ? openReverse(reverseLinks.patternsLink) : reverseEngineering?.()
                }
              >
                <FlaskConical />
                <span>
                  {t(
                    `مهندسی معکوس · ${subjectMeta.shortFa}`,
                    `Reverse · ${subjectMeta.shortEn}`
                  )}
                </span>
              </button>
            )}
            {openReverse && (
              <button
                type="button"
                data-testid="er-open-reverse-games"
                onClick={() => openReverse(reverseLinks.gamesLink)}
              >
                <Gamepad2 />
                <span>{t(reverseLinks.gamesLabelFa, reverseLinks.gamesLabelEn)}</span>
              </button>
            )}
            {openQuickPractice && (
              <button
                type="button"
                data-testid="er-open-quick-practice"
                onClick={() => openQuickPractice(subject)}
              >
                <Zap />
                <span>
                  {t(
                    `تمرین سریع · ${subjectMeta.shortFa}`,
                    `Quick drill · ${subjectMeta.shortEn}`
                  )}
                </span>
              </button>
            )}
          </footer>
        </section>
      )}
    </div>
  );
}
