import { useState } from 'react';
import { Search, BookOpen, Check, ChevronDown, Flag, Layers, Play, RotateCcw, Target } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { examCourseProgress } from '../../lib/journey/exam_course';
import type { Run } from './Session';
import { BilingualSubtitle } from '../lesson/BilingualSubtitle';

type Course = ReturnType<typeof examCourseProgress>;
type Step = Course['blocks'][number]['steps'][number];

export function ExamCourse({ course, lang, start, openYear, review, openMistakes }: {
  course: Course;
  lang: LangMode;
  start: (run: Run) => void;
  openYear: (year: Course['papers'][number]['year'], subject?: Course['subject']) => void;
  review: number;
  openMistakes: () => void;
}) {
  const fa = lang !== 'en';
  const t = (a: string, b: string) => fa ? a : b;
  const n = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en', { useGrouping: false });
  const { next, blocks, papers, total, done } = course;
  const [query, setQuery] = useState('');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const search = query.trim().toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک');
  const filtered = blocks.map(({stage, steps}, index) => ({
    stage, steps, index,
    visible: steps.filter(step => (!onlyOpen || !step.done || step.due || step.repair) &&
      (!search || [...stage.title, ...step.title, n(step.number), String(step.number)]
        .some(value => value.toLowerCase().includes(search)))),
  })).filter(block => block.visible.length);
  const run = (step: Step) => {
    start({
      mode: step.repair || step.done ? 'review' : 'lesson',
      examCourseSubject: course.subject,
      items: step.batch,
      originNodeId: step.batch[0].id,
      ...(step.kind === 'practice' && { fromTopicPractice: true }),
    });
  };
  const action = (s: Step) => s.repair ? t('رفع اشتباه', 'Repair') : s.due || s.done ? t('مرور', 'Review')
    : s.kind === 'practice' ? t('تست کنکور', 'Past questions') : t('آموزش', 'Learn');
  const target = papers.find(p => p.score === null) ?? papers.find(p => p.score !== 100);
  const reviewFirst = !next && review > 0;
  return (
    <>
      <div className="er-course rm-panel" data-testid="exam-course">
        <div>
          <div className="er-steps-count">
            <Target size={19} aria-hidden="true"/>
            {t('از پایه تا آزمون', 'From zero to exam day')}
            <span>{t(`${n(done)} از ${n(total)} گام`, `${n(done)} of ${n(total)} steps`)}</span>
          </div>
          <h2>{next ? next.title[fa ? 0 : 1] : reviewFirst ? t('مرور و رفع اشتباه', 'Review and repair')
            : target ? t('وقت شبیه‌سازی کنکور است', 'Time for a timed paper')
            : t('دو کارنامهٔ کامل در این درس', 'Two perfect scores in this subject')}</h2>
          {next && <BilingualSubtitle langMode={lang} fa={next.title[0]} en={next.title[1]} as="div" className="er-subtitle" />}
          <button type="button" className="rm-primary" data-testid="exam-course-next"
            onClick={() => next ? run(next) : reviewFirst ? openMistakes() : openYear((target ?? papers[0]).year, course.subject)}>
            <Play size={17} fill="currentColor" aria-hidden="true" />
            {next ? t(`${action(next)} · گام ${n(next.number)} · ${n(next.batch.length)} سؤال`,
              `${action(next)} · Step ${n(next.number)} · ${n(next.batch.length)} Q`)
              : reviewFirst ? t('باز کردن مرور', 'Open review')
              : t('ورود به مرکز آزمون', 'Open exam centre')}
          </button>
        </div>
        <img src="/images/omran-c/tutor.webp" alt="" width="216" height="288" />
      </div>
      <section className="rm-stack er-syllabus">
        <div className="er-line">
          <h2>{t('گام‌های درس','Course steps')}</h2>
          <button type="button" className="rm-secondary" aria-pressed={onlyOpen} onClick={() => setOnlyOpen(!onlyOpen)}>
            {t('فقط گام‌های باز','Open steps only')}
          </button>
        </div>
        <label className="rm-query"><Search/>
          <input type="search" value={query} onChange={e => setQuery(e.target.value)}
            aria-label={t('جست‌وجوی گام','Search steps')} placeholder={t('نام فصل، مبحث یا شمارهٔ گام…','Chapter, topic or step number…')}/>
        </label>
        {!filtered.length && <p role="status">{t('گامی با این مشخصات پیدا نشد.','No matching steps.')}</p>}
      {filtered.map(({stage, steps, visible, index}) => {
        const finished = steps.filter(s => s.done).length;
        const active = steps.some(s => s === next);
        return (
          <details key={stage.ids[0]} className="er-stage" open={active || !!search}>
            <summary>
              <span className="er-index">{n(index + 1)}</span>
              <span className="er-stage-title">{t(...stage.title)}</span>
              <small className={finished === steps.length ? 'er-stage-done' : undefined}>
                {n(finished)} / {n(steps.length)}
              </small>
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <div className="er-stage-list">
              {visible.map(step => {
                const Icon = step.repair || step.due ? RotateCcw : step.done ? Check : step.kind === 'lesson' ? BookOpen : Layers;
                return (
                  <button type="button" key={step.number} data-kind={step.kind}
                    aria-current={step === next ? 'step' : undefined}
                    className={`er-lesson${step.done ? ' er-lesson-done' : ''}${step === next ? ' er-lesson-active' : ''}`}
                    onClick={() => run(step)}>
                    <Icon size={19} aria-hidden="true"/>
                    <span>
                      <small>{t('گام ', 'Step ')}{n(step.number)} · {step.done && !step.due && !step.repair ? t('انجام شد', 'Done') : action(step)}
                        {' · '}{n(step.items.length)} {t('سؤال', 'Q')}
                        {step.years && <> · <bdi>{step.years.map(n).join(fa ? '، ' : ', ')}</bdi></>}</small>
                      {t(...step.title)}
                      <BilingualSubtitle langMode={lang} fa={step.title[0]} en={step.title[1]} as="span" className="er-subtitle"/>
                    </span>
                  </button>
                );
              })}
            </div>
          </details>
        );
      })}
      </section>
      <section className="er-finish rm-panel rm-stack" data-testid="exam-benchmarks">
        <h2><Flag size={20} aria-hidden="true" />{t('محک آخر این درس', 'Final subject checks')}</h2>
        <p>{t('دو دفترچهٔ آخر برای آزمون زمان‌دار کنار گذاشته شده‌اند. اینجا آخرین نمرهٔ درس در آزمون درسی یا جامع هر سال را می‌بینی. آزمون شخصی جداست.',
          'The two latest papers are reserved for timed exams. Each shows your latest subject score from a subject or full paper. Custom tests are separate.')}</p>
        <div className="er-papers">
          {papers.map(paper => (
            <button type="button" key={paper.year} onClick={() => openYear(paper.year, course.subject)}>
              <strong>{t('آزمون ', 'Paper ')}{n(paper.year)}</strong>
              <span>{paper.score === null ? t('شروع آزمون', 'Start exam') : n(paper.score) + t('٪', '%')}</span>
            </button>
          ))}
        </div>
        <small>{t('نمرهٔ تمرینی پیش‌بینی نتیجهٔ کنکور نیست. پیش از آزمون، وضعیت کلید هر دفترچه را ببین.', 'Practice scores do not predict your exam result. Check the key status before each paper.')}</small>
      </section>
    </>
  );
}
