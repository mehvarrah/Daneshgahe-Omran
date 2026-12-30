import { BookOpen, Check, ChevronDown, Flag, Layers, Play, RotateCcw, Target } from 'lucide-react';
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
  const run = (step: Step) => {
    start({
      mode: step.repair || step.done ? 'review' : 'lesson',
      examCourseSubject: course.subject,
      items: step.batch,
      originNodeId: step.batch[0].id,
      ...(step.kind === 'practice' && { fromTopicPractice: true }),
    });
  };
  const action = (s: Step) => s.repair ? t('رفع اشتباه', 'Repair') : s.done ? t('مرور', 'Review')
    : s.kind === 'practice' ? t('تست کنکور', 'Past questions') : t('آموزش', 'Learn');
  const target = papers.find(p => p.score === null) ?? papers.find(p => p.score !== 100);
  const reviewFirst = !next && review > 0;
  return (
    <>
      <div className="er-course" data-testid="exam-course">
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
          <button type="button" className="er-primary" data-testid="exam-course-next"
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
      <p className="er-course-note">
        {t('هر فصل را با مثال شروع کن. بعد از هر درس، بدون نگاه به راه‌حل خودت مسئله را حل کن. بسته‌های تست حداکثر ۵ سؤال دارند. اگر اشتباه کردی، همان سؤال دوباره پیشنهاد می‌شود.',
          'Start with the example, then solve independently. Each practice set has up to five past questions. Missed questions return for correction.')}
      </p>
      {blocks.map(({ stage, steps }, index) => {
        const finished = steps.filter(s => s.done).length;
        const active = steps.some(s => s === next);
        return (
          <details key={stage.ids[0]} className="er-stage" open={active}>
            <summary>
              <span className="er-index">{n(index + 1)}</span>
              <span className="er-stage-title">{t(...stage.title)}</span>
              <small className={finished === steps.length ? 'er-stage-done' : undefined}>
                {n(finished)} / {n(steps.length)}
              </small>
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <div className="er-stage-list">
              {steps.map(step => {
                const Icon = step.repair || step.due ? RotateCcw : step.done ? Check : step.kind === 'lesson' ? BookOpen : Layers;
                return (
                  <button type="button" key={step.number} data-kind={step.kind}
                    aria-current={step === next ? 'step' : undefined}
                    className={`er-lesson${step.done ? ' er-lesson-done' : ''}${step === next ? ' er-lesson-active' : ''}`}
                    onClick={() => run(step)}>
                    <Icon size={19} aria-hidden="true"/>
                    <span>
                      <small>{t('گام ', 'Step ')}{n(step.number)} · {step.done && !step.due ? t('انجام شد', 'Done') : action(step)}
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
      <section className="er-finish" data-testid="exam-benchmarks">
        <h2><Flag size={20} aria-hidden="true" />{t('محک آخر این درس', 'Final subject checks')}</h2>
        <p>{t('دو دفترچهٔ آخر را برای آزمون زمان‌دار نگه داشتیم. در مرکز آزمون، همین درس یا کل دفترچه را انتخاب کن. هدف، ۱۰۰٪ در هر دو نوبت است. فقط آخرین نمرهٔ این درس در هر سال نمایش داده می‌شود. آزمون شخصی حساب نمی‌شود.',
          'The guided sets leave the two latest papers for timed exams. Choose this subject or the full paper. Aim for 100% on both. Only the latest subject score per year counts. Custom tests are separate.')}</p>
        <div>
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
