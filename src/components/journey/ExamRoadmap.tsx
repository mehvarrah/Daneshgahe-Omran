import { useMemo, useState, type ReactNode } from 'react';
import { BookOpen, Check, ChevronDown, Flag, Layers, Map, Play, RotateCcw, Target } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { examFoundationStages } from '../../data/journey';
import {
  ARSHAD_1264_EXAMS,
  ARSHAD_1264_SUBJECTS,
  type ArshadExamYear,
  type ArshadSubjectId,
} from '../../data/arshad/arshad_1264_exams';
import { buildArshadQuestionLessonUrl, missionTitle, type Item } from '../../lib/journey/missions';
import { completed, missionItems, type Progress } from '../../lib/journey/progress';
import { examTopics, examPracticeState } from '../../lib/journey/exam_roadmap';
import type { Run } from './Session';
import './exam-roadmap.css';

type Phase = 'learn' | 'practice' | 'review' | 'exam';
interface Selection {
  view: 'exam' | 'bridge';
  subject: ArshadSubjectId;
  phase: Phase;
  topic?: string;
  year: ArshadExamYear['year'];
}
interface Props {
  p: Progress;
  now: Date;
  lang: LangMode;
  start: (run: Run) => void;
  openYear: (year: Selection['year']) => void;
  drill: (subject: ArshadSubjectId) => void;
  planner: () => void;
  placement: () => void;
  resume?: () => void;
  children: ReactNode;
}

const phases = [
  ['learn', 'درسنامه', 'Learn', BookOpen],
  ['practice', 'حل تست', 'Practice', Layers],
  ['review', 'مرور', 'Review', RotateCcw],
  ['exam', 'آزمون', 'Exam', Flag],
] as const;

export function ExamRoadmap({
  p,
  now,
  lang,
  start,
  openYear,
  drill,
  placement,
  planner,
  resume,
  children,
}: Props) {
  const fa = lang !== 'en';
  const t = (persian: string, english: string) => (fa ? persian : english);
  const title = (persian: string, english: string) => lang === 'bi' ? persian + ' · ' + english : t(persian, english);
  const n = (value: number) => value.toLocaleString(fa ? 'fa' : 'en', { useGrouping: false });
  const [selection, setSelection] = useState<Selection>(() => {
    const saved = typeof window !== 'undefined' ? window.history.state?.examRoadmap : null;
    return {
      view:
        saved?.view === 'bridge' || saved?.view === 'exam'
          ? saved.view
          : p.goal === 'exam'
            ? 'exam'
            : 'bridge',
      subject: ARSHAD_1264_SUBJECTS.find((subject) => subject.id === saved?.subject)?.id ?? 'math',
      phase: phases.find(([id]) => id === saved?.phase)?.[0] ?? 'learn',
      topic: typeof saved?.topic === 'string' ? saved.topic : undefined,
      year: ARSHAD_1264_EXAMS.find((exam) => exam.year === saved?.year)?.year ?? ARSHAD_1264_EXAMS[0].year,
    };
  });
  const choose = (change: Partial<Selection>) => {
    const next = { ...selection, ...change };
    setSelection(next);
    window.history.replaceState({ ...window.history.state, examRoadmap: next }, '');
  };
  const { subject, phase, year, view } = selection;
  const subjectMeta = ARSHAD_1264_SUBJECTS.find((entry) => entry.id === subject)!;
  const stages = examFoundationStages[subject];
  const lessons = stages.flatMap((stage) => stage.ids);
  const nextLesson = lessons.find((id) => !completed(p, id));
  const topics = useMemo(() => examTopics(subject), [subject]);
  const all = useMemo(() => topics.flatMap((topic) => topic.items), [topics]);
  const summary = useMemo(() => examPracticeState(all, p, now), [all, p, now]);
  const topic =
    topics.find((group) => group.key === selection.topic) ??
    topics.find((group) => group.items.some((item) => !p.records[item.id + '.' + item.slot])) ??
    topics[0];
  const practice = examPracticeState(topic.items, p, now);
  const itemCount = Math.min(5, p.target);
  const launch = (items: Item[], mode: Run['mode']) =>
    start({ mode, items: items.slice(0, itemCount), originNodeId: items[0].id });
  const study = (id: string) => start({ mode: 'lesson', items: missionItems(id), originNodeId: id });
  const topicName = (group: typeof topic) =>
    title(group.example.lessonTitleFa, group.example.lessonTitleEn) +
    (group.example.chapterId ? ' · ' + group.example.chapterId.toUpperCase() : '');
  const batch = practice.pending.length
    ? practice.pending
    : practice.mistakes.length
      ? practice.mistakes
      : topic.items;
  return (
    <div className="er-shell">
      <nav className="er-switch" aria-label={t('نمای مسیر', 'Roadmap view')}>
        <button type="button" aria-pressed={view === 'exam'} onClick={() => choose({ view: 'exam' })}>
          <Target />
          {t('مسیر کنکور ارشد', 'Master’s exam path')}
        </button>
        <button type="button" aria-pressed={view === 'bridge'} onClick={() => choose({ view: 'bridge' })}>
          <Map />
          {t('نقشهٔ فصل‌ها', 'Chapter map')}
        </button>
      </nav>
      {view === 'bridge' ? (
        children
      ) : (
        <section className="er-path" data-testid="exam-roadmap">
          <header className="er-head">
            <h1>{t('مسیر کنکور ارشد عمران', 'Civil engineering exam path')}</h1>
            {lang === 'bi' && (
              <small lang="en" dir="ltr">
                Civil engineering exam path
              </small>
            )}
            <label>
              {t('درس کنکور', 'Exam subject')}
              <select
                value={subject}
                onChange={(event) =>
                  choose({ subject: event.target.value as ArshadSubjectId, topic: undefined, phase: 'learn' })
                }
              >
                {ARSHAD_1264_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {title(s.shortFa, s.shortEn)}
                  </option>
                ))}
              </select>
            </label>
            <p>{t(subjectMeta.scopeFa, subjectMeta.scopeEn)}</p>
            <progress
              value={summary.answered}
              max={all.length}
              aria-label={t('پوشش بانک سؤال درس', 'Subject question coverage')}
            />
            <small>
              {t('پاسخ‌داده در مسیر', 'Answered in the path')} · {n(summary.answered)} / {n(all.length)}
            </small>
            {resume && (
              <button className="er-resume" onClick={resume}>
                <Play />
                {t('ادامهٔ جلسهٔ ناتمام', 'Resume unfinished session')}
              </button>
            )}
          </header>
          <nav className="er-phases" aria-label={t('گام‌های این درس', 'Study phases')}>
            {phases.map(([id, persian, english, Icon]) => (
              <button
                type="button"
                key={id}
                aria-pressed={phase === id}
                onClick={() => choose({ phase: id })}
              >
                <Icon />
                {t(persian, english)}
              </button>
            ))}
          </nav>
          <section className="er-content" key={subject + phase}>
            {phase === 'learn' && (
              <>
                <h2>{t('از مبانی تا حل مسئله', 'From foundations to problem solving')}</h2>
                {nextLesson && (
                  <button className="er-primary" onClick={() => study(nextLesson)}>
                    <Play />
                    {t('گام بعدی', 'Next lesson')} · {missionTitle(nextLesson)[fa ? 0 : 1]}
                  </button>
                )}
                {stages.map((stage) => (
                  <details key={stage.ids[0]} open={stage.ids.includes(nextLesson ?? '')}>
                    <summary>
                      <span>{stage.title[fa ? 0 : 1]}</span>
                      <small>
                        {n(stage.ids.filter((id) => completed(p, id)).length)} / {n(stage.ids.length)}
                      </small>
                      <ChevronDown />
                    </summary>
                    {stage.ids.map((id) => (
                      <button className="er-lesson" key={id} onClick={() => study(id)}>
                        {completed(p, id) ? <Check aria-label={t('تکمیل شده', 'Completed')} /> : <BookOpen />}
                        {missionTitle(id)[fa ? 0 : 1]}
                      </button>
                    ))}
                  </details>
                ))}
                <button className="er-link" onClick={() => choose({ phase: 'practice' })}>
                  {t('ورود به تست‌های همین درس', 'Open this subject’s questions')}
                </button>
              </>
            )}
            {phase === 'practice' && (
              <>
                <h2>{t('تست‌های کنکور به تفکیک درسنامه', 'Past questions by lesson')}</h2>
                <label>
                  {t('مبحث', 'Topic')}
                  <select value={topic.key} onChange={(event) => choose({ topic: event.target.value })}>
                    {topics.map((group) => (
                      <option key={group.key} value={group.key}>
                        {topicName(group)} ({n(group.items.length)})
                      </option>
                    ))}
                  </select>
                </label>
                <p>
                  {t('پاسخ‌داده در این مبحث', 'Answered in this topic')} · {n(practice.answered)} /{' '}
                  {n(topic.items.length)}
                </p>
                <button
                  className="er-primary"
                  onClick={() => {
                    choose({ topic: topic.key });
                    start({
                      mode: practice.pending.length ? 'lesson' : 'review',
                      items: batch.slice(0, itemCount),
                      fromTopicPractice: true,
                      originNodeId: batch[0].id,
                    });
                  }}
                >
                  <Play />
                  {t('تمرین', 'Practice')} · {n(Math.min(itemCount, batch.length))} {t('سؤال', 'questions')}
                </button>
                <a className="er-link" href={buildArshadQuestionLessonUrl(topic.example)}>
                  <BookOpen />
                  {t('مطالعهٔ درس مرتبط', 'Read the related lesson')}
                </a>
              </>
            )}
            {phase === 'review' && (
              <>
                <h2>{t('مرور و رفع اشتباه‌های همین درس', 'Review this subject')}</h2>
                <p>
                  {t(
                    'مرورهای موعددار از برنامهٔ مرور فاصله‌دار تو می‌آیند.',
                    'Due questions follow your spaced-review schedule.',
                  )}
                </p>
                <button
                  className="er-lesson"
                  disabled={!summary.mistakes.length}
                  onClick={() => launch(summary.mistakes, 'review')}
                >
                  <Target />
                  {t('رفع اشتباه', 'Repair mistakes')} · {n(summary.mistakes.length)}
                </button>
                <button
                  className="er-lesson"
                  disabled={!summary.due.length}
                  onClick={() => launch(summary.due, 'review')}
                >
                  <RotateCcw />
                  {t('مرور موعددار', 'Due for review')} · {n(summary.due.length)}
                </button>
                {!summary.mistakes.length && !summary.due.length && (
                  <button className="er-link" onClick={() => choose({ phase: 'practice' })}>
                    {t('تمرین یک مبحث', 'Practise a topic')}
                  </button>
                )}
              </>
            )}
            {phase === 'exam' && (
              <>
                <h2>{t('از آزمون درسی تا دفترچهٔ جامع', 'Subject test and full paper')}</h2>
                <button className="er-primary" onClick={() => drill(subject)}>
                  <Target />
                  {t('ساخت آزمون', 'Build a test')} · {t(subjectMeta.shortFa, subjectMeta.shortEn)}
                </button>
                <label>
                  {t('سال دفترچهٔ جامع', 'Full paper year')}
                  <select
                    value={year}
                    onChange={(event) => choose({ year: Number(event.target.value) as Selection['year'] })}
                  >
                    {ARSHAD_1264_EXAMS.map((exam) => (
                      <option key={exam.year} value={exam.year}>
                        {n(exam.year)} · {exam.bookletCode}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="er-link" onClick={() => openYear(year)}>
                  <Flag />
                  {t('ورود به مرکز آزمون', 'Open exam centre')} · {n(year)}
                </button>
              </>
            )}
          </section>
          <footer className="er-tools">
            <button onClick={planner}>{t('برنامه‌ریز کنکور', 'Study planner')}</button>
            <button onClick={placement}>{t('تعیین سطح', 'Placement')}</button>
          </footer>
        </section>
      )}
    </div>
  );
}
