import React, { useMemo, useState } from 'react';
import { BookOpenCheck, ChartNoAxesColumn, ChevronDown, ChevronLeft, ChevronRight, Clock3,
  FileQuestion, Flame, FlaskConical, GraduationCap, PencilLine, Play, RotateCcw, ScanSearch, Sparkles, Sun, Target, Timer, Zap } from 'lucide-react';
import type { Run } from './Session';
import type { LangMode } from '../../contracts/app';
import type { ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import { BilingualSubtitle } from '../lesson/BilingualSubtitle';
import { TodayTrail } from './TodayTrail';
import type { DailyRecommendation, NodeMetadata, StageMetadata } from '../../lib/journey/journey_plan';
import type { JourneyCrossPulse, ReverseDeepLink } from '../../lib/journey/journey_links';
import type { Progress, plan } from '../../lib/journey/progress';
import { recentStudy } from '../../lib/journey/today';
import { missionTitle } from '../../lib/journey/missions';
import { missionIds } from '../../lib/journey/mission_catalog';
import { useOptionalAccountSession } from '../account/AccountSessionContext';
import { useOptionalCloudAuth } from '../account/CloudAuthContext';
import { BridgeSkyline } from './BridgeSkyline';
import { ExamCountdown } from './ExamCountdown';

type TodayProps = {
  p: Progress; now: Date; lang: LangMode; rec: DailyRecommendation;
  chapter: StageMetadata; onLaunchNode: (node: NodeMetadata) => void;
  summary: ReturnType<typeof plan>; streak: number; greet: boolean;
  onContinue: () => void; configure: () => void; onReview: () => void;
  onMistakes: () => void; onPlacement: () => void; onPath: () => void; onCourse: () => void;
  onPractice?: () => void; onExam?: () => void;
  onPlanner?: () => void;
  crossPulse?: JourneyCrossPulse;
  onReverse?: (target: ReverseDeepLink) => void;
  onQuickPractice?: () => void;
  onOpenSubjectRoadmap?: (subjectId: ArshadSubjectId) => void;
  resume?: { run: Run; index: number }; save: (p: Progress) => void;
};

function duration(ms: number, fa: boolean) {
  const num = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en');
  const minutes = Math.floor(ms / 60000);
  if (!minutes && ms) return num(Math.max(1, Math.floor(ms / 1000))) + (fa ? ' ثانیه' : ' sec');
  return num(minutes) + (fa ? ' دقیقه' : ' min');
}

export function StudyWeek({ week, fa }: { week: ReturnType<typeof recentStudy>; fa: boolean }) {
  const [picked, pick] = useState('');
  const selected = week.find(d => d.date === picked);
  const scope = selected ? [selected] : week;
  const count = scope.reduce((n, d) => n + d.answers, 0);
  const correct = scope.reduce((n, d) => n + d.correct, 0);
  const total = scope.reduce((n, d) => n + d.milliseconds, 0);
  const peak = Math.max(1, ...week.map(d => d.answers));
  const locale = fa ? 'fa-IR' : 'en';
  const n = (v: number) => v.toLocaleString(locale);
  const day = (date: string, weekday: 'short' | 'long') =>
    new Date(date + 'T12:00:00').toLocaleDateString(locale, { weekday });
  return <section className="jy-panel jy-week">
    <div className="jy-between"><h2>{fa ? '۷ روز اخیر' : 'Last 7 days'}</h2><ChartNoAxesColumn size={22}/></div>
    <div className="jy-chart">
      {week.map(d => <button key={d.date} aria-label={day(d.date, 'long') + ' · ' + n(d.answers) + (fa ? ' پاسخ' : ' answers')}
        aria-pressed={d === selected} onClick={() => pick(d === selected ? '' : d.date)}>
        <span><i style={{ height: d.answers / peak * 100 + '%' }}/></span>
        {day(d.date, 'short').slice(0, fa ? 1 : 2)}
      </button>)}
    </div>
    <div className="jy-week-note" aria-live="polite">
      {selected && <strong>{day(selected.date, 'long')} · </strong>}
      {count || total ? (fa ? `${n(correct)} درست از ${n(count)} پاسخ · ` : `${n(correct)} of ${n(count)} correct · `) + duration(total, fa)
        : fa ? 'هنوز پاسخی ثبت نشده' : 'No answers recorded yet'}
    </div>
  </section>;
}

export function TodayPlan({ p, now, lang, rec, summary, streak, greet, onContinue, configure,
  onReview, onMistakes, onPlacement, onPath, onCourse, onPlanner, onPractice, onExam,
  crossPulse, onReverse, onQuickPractice, onOpenSubjectRoadmap, resume, save, chapter, onLaunchNode }: TodayProps) {
  const fa = lang !== 'en';
  const t = (a: string, b: string) => fa ? a : b;
  const n = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en');
  const accountSession = useOptionalAccountSession();
  const cloudAuth = useOptionalCloudAuth();
  const name = (accountSession?.profile?.displayName ?? cloudAuth?.user?.displayName)?.trim().split(/\s+/)[0];
  const week = useMemo(() => recentStudy(p, now), [p, now]);
  const { daily, due, mistakes } = summary;
  const open = p.study?.notebook?.mistakes.filter(m => !m.resolved) ?? [];
  const weak = mistakes[0]?.id ?? open[0]?.missionId;
  const Go = fa ? ChevronLeft : ChevronRight;
  const current = resume?.run.items[resume.index]?.id ?? rec.missionId;
  const title = current ? missionTitle(current) : rec.skillTitle;
  const remaining = resume ? resume.run.items.length - resume.index : rec.questionCount;
  const newLearner = !p.xp && !Object.keys(p.records).length && !p.placed.length;
  const progress = Math.min(daily / p.target, 1);
  const label = resume ? t('جلسهٔ ناتمام', 'In progress') : rec.kind === 'mistakes' ? t('رفع اشتباه', 'Fix mistakes')
    : rec.kind === 'due_review' ? t('مرور امروز', 'Due review')
    : rec.kind === 'sprint_mastery' ? t('چالش', 'Challenge') : t('درس پیشنهادی', 'Suggested lesson');
  return <div className="jy-today" data-testid="journey-today">
    <div className="jy-between jy-title">
      <div className="jy-welcome">
        <h1>{greet ? <>{t('سلام، ', 'Hi, ')}<bdi>{name || t('مهندس', 'engineer')}</bdi>!</>
          : t('برنامهٔ امروز', 'Today’s plan')}</h1>
        <span><Sun size={18} aria-hidden="true"/>{now.toLocaleDateString(fa ? 'fa-IR' : 'en', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
      </div>
      <ExamCountdown date={p.examDate} now={now} fa={fa} save={examDate => save({ ...p, examDate })}/>
    </div>
    <div className="jy-grid">
      <section className="jy-hero" data-testid="journey-primary-hero">
        <BridgeSkyline/>
        <div className="jy-copy">
          <span><Sparkles size={16} aria-hidden="true"/>{label}</span>
          <h2 data-testid="journey-hero-skill">{title[fa ? 0 : 1]}</h2>
          <BilingualSubtitle langMode={lang} fa={title[0]} en={title[1]} as="div" className="jy-secondary text-sm" />
          <div className="jy-meta">
            {!resume && <span><Clock3 size={17} aria-hidden="true"/>{n(rec.estimatedMinutes)} {t('دقیقه', 'min')}</span>}
            <span><FileQuestion size={17} aria-hidden="true"/>{n(remaining)} {t('پرسش', remaining === 1 ? 'question' : 'questions')}</span>
          </div>
          <button data-testid="journey-primary-continue" onClick={onContinue}>
            <Play size={18} fill="currentColor" aria-hidden="true"/>
            {newLearner && !resume ? t('شروع یادگیری', 'Start learning') : t('ادامه مطالعه', 'Continue')}
          </button>
        </div>
      </section>
      {chapter && <TodayTrail p={p} now={now} lang={lang} chapter={chapter} onPath={onPath}
        onLaunchNode={node => resume && current === node.id ? onContinue() : onLaunchNode(node)} />}
      <section className="jy-panel jy-progress" data-testid="journey-daily-strip">
        <button className="jy-goal" data-testid="journey-strip-goal" onClick={configure}>
          <span className="jy-ring" aria-hidden="true">
            <svg viewBox="0 0 84 84">
              <circle cx="42" cy="42" r="36"/><circle cx="42" cy="42" r="36" pathLength="100" strokeOpacity={progress ? 1 : 0} strokeDasharray={progress * 100 + ' 100'}/>
            </svg>
            <Target strokeWidth={2.6}/>
          </span>
          <span className="jy-goal-copy">
            <strong>{progress === 1 ? t('به هدف رسیدی!', 'Goal reached!') : t('هدف روزانه', 'Daily goal')}</strong>
            <span><b>{n(daily)}</b> {t('از', 'of')} {n(p.target)} {t('پاسخ درست', 'correct')}</span>
          </span>
          <span className="jy-edit"><PencilLine size={17}/></span>
        </button>
        <div className="jy-stats">
          <div data-testid="journey-strip-streak"><Flame/><strong>{n(streak)} {t('روز', streak === 1 ? 'day' : 'days')}</strong>{t('استمرار', 'Streak')}</div>
          <div><Zap/><strong>{n(crossPulse?.totalXp ?? p.xp)}</strong>{t('امتیاز', 'Total XP')}</div>
          <div title={t('زمان ثبت‌شدهٔ تمرکز، تمرین و آزمون امروز', 'Recorded focus, practice and exam time today')}><Timer/>
            <strong>{duration(week[6].milliseconds, fa)}</strong>{t('مطالعه امروز', 'Study today')}
          </div>
        </div>
      </section>
      <section className="jy-panel jy-next">
        <h2>{t('تمرین و مرور', 'Practice & review')}</h2>
        <button className="jy-row" data-testid="journey-strip-reviews" disabled={!due.length} onClick={onReview}>
          <span className="jy-symbol mint"><RotateCcw/></span>
          <span><strong>{t('مرورهای موعددار', 'Due reviews')}</strong>{due.length ? t(n(due.length) + ' پرسش آمادهٔ مرور', n(due.length) + ' questions ready') : t('مرور عقب‌افتاده نداری', 'All caught up')}</span>
          {due.length > 0 && <Go/>}
        </button>
        <button className="jy-row" onClick={onMistakes}>
          <span className="jy-symbol pink"><ScanSearch/></span>
          <span><strong>{t('نقاط ضعف', 'Areas to improve')}</strong>{weak && missionIds.includes(weak) ? missionTitle(weak)[fa ? 0 : 1] : t('دفترچهٔ اشتباهات', 'Mistake notebook')}</span><Go/>
        </button>
        <button className="jy-row" onClick={newLearner ? onPlacement : onPath}>
          <span className="jy-symbol"><BookOpenCheck/></span>
          <span><strong>{newLearner ? t('تعیین سطح', 'Placement') : t('نقشهٔ یادگیری', 'Learning map')}</strong>
            {newLearner ? t('نقطهٔ شروع خودت را پیدا کن', 'Find your starting point') : t(n(summary.finished.length) + ' مرحله کامل شده', n(summary.finished.length) + ' steps complete')}</span><Go/>
        </button>
        {onReverse && crossPulse && (
          <button
            className="jy-row"
            data-testid="today-open-reverse"
            onClick={() => onReverse(crossPulse.recommendedReverseLink)}
          >
            <span className="jy-symbol mint"><FlaskConical/></span>
            <span>
              <strong>{t('بازی بی‌قلم و مهندسی معکوس', 'Zero-paper games & reverse hub')}</strong>
              {crossPulse.dueFormulasCount > 0
                ? t(`${n(crossPulse.dueFormulasCount)} فرمول موعددار برای مرور`, `${n(crossPulse.dueFormulasCount)} formulas due for review`)
                : crossPulse.reverseMissedCount > 0
                  ? t(`${n(crossPulse.reverseMissedCount)} سؤال غلط‌زده آمادهٔ جبران`, `${n(crossPulse.reverseMissedCount)} missed questions to repair`)
                  : crossPulse.memoryMasteredCards > 0
                    ? t(`${n(crossPulse.memoryMasteredCards)} کارت مسلط · ${n(crossPulse.memoryArcadeXp)} امتیاز بازی`, `${n(crossPulse.memoryMasteredCards)} mastered · ${n(crossPulse.memoryArcadeXp)} arcade XP`)
                    : t('حفظ واژگان، فرمول و محاسبهٔ ذهنی بدون کاغذ', 'Memorise vocab, formulas & mental math paper-free')}
            </span>
            <Go/>
          </button>
        )}
        {onQuickPractice && crossPulse && (
          <button
            className="jy-row"
            data-testid="today-open-quick-practice"
            onClick={onQuickPractice}
          >
            <span className="jy-symbol"><Zap/></span>
            <span>
              <strong>{t('تمرین سریع و رادار مباحث', 'Quick practice & pattern radar')}</strong>
              {crossPulse.quickPracticeDue + crossPulse.quickPracticeMistakes > 0
                ? t(`${n(crossPulse.quickPracticeDue + crossPulse.quickPracticeMistakes)} کارت آماده در جعبهٔ مرور`, `${n(crossPulse.quickPracticeDue + crossPulse.quickPracticeMistakes)} cards waiting in review box`)
                : crossPulse.quickPracticeMastered > 0
                  ? t(`${n(crossPulse.quickPracticeMastered)} کارت مسلط‌شده`, `${n(crossPulse.quickPracticeMastered)} cards mastered`)
                  : t('راندهای کوتاه ۵ تا ۱۵ کارتی با مرور فاصله‌دار', 'Short 5–15 card rounds with spaced repetition')}
            </span>
            <Go/>
          </button>
        )}

      </section>
      {onPlanner && onPractice && onExam && (
        <details className="jy-panel jy-exam-path" open={p.goal === 'exam'}>
          <summary><GraduationCap aria-hidden="true"/>{t('مسیر آمادگی کنکور ارشد', 'Master’s exam preparation')}<ChevronDown size={20} aria-hidden="true"/></summary>
          <ol>
            {([
              [
                t('برنامهٔ مطالعه', 'Study plan'),
                crossPulse?.topPlannedSubject
                  ? t(
                      `اولویت امروز: ${crossPulse.topPlannedSubject.titleFa} (${n(crossPulse.topPlannedSubject.minutes)} دقیقه)`,
                      `Today’s top block: ${crossPulse.topPlannedSubject.titleEn} (${n(crossPulse.topPlannedSubject.minutes)} min)`
                    )
                  : p.examDate
                    ? t('برنامهٔ این هفته را ببین', 'See this week’s schedule')
                    : t('تاریخ آزمون و گرایش را انتخاب کن', 'Choose your date and specialty'),
                onPlanner,
                'today-open-planner',
              ],
              [
                t('مسیر گام‌به‌گام از صفر', 'Step-by-step from zero'),
                crossPulse?.topPlannedSubject
                  ? t(
                      `شروع از ${crossPulse.topPlannedSubject.titleFa} یا انتخاب هر شش درس`,
                      `Jump into ${crossPulse.topPlannedSubject.titleEn} or browse all six`
                    )
                  : t('آموزش و تست هر شش درس', 'Lessons and practice for all six subjects'),
                () =>
                  crossPulse?.topPlannedSubject && onOpenSubjectRoadmap
                    ? onOpenSubjectRoadmap(crossPulse.topPlannedSubject.subjectId)
                    : onCourse(),
                'today-open-course',
              ],
              [t('تعیین سطح', 'Placement'), t('نقطهٔ شروع درس‌ها را پیدا کن', 'Find your starting level'), onPlacement, undefined],
              [t('آزمون مبحثی', 'Subject test'), t('درس و تعداد سؤال را انتخاب کن', 'Choose a subject and question count'), onPractice, undefined],
              [t('آزمون سال‌های گذشته', 'Past papers'), t('یک دفترچه را زمان‌دار حل کن', 'Sit a timed paper'), onExam, undefined],
              [t('تحلیل و جبران', 'Review and repair'), t('به دفترچهٔ اشتباهات برگرد', 'Revisit your mistake notebook'), onMistakes, undefined],
              ...(onReverse && crossPulse
                ? [[
                    t('مهندسی معکوس و بازی بی‌قلم', 'Reverse hub & memory games'),
                    t('الگوهای پرتکرار، فرمول‌های لایتنر و بازی‌های حفظ', 'High-yield patterns, Leitner formulas & memory games'),
                    () => onReverse(crossPulse.recommendedReverseLink),
                    'today-open-reverse-step',
                  ] as const]
                : []),
            ] as const).map(([name, hint, action, testId], index) => (
              <li key={index}><button className="jy-row" data-testid={testId} onClick={action}>
                <b aria-hidden="true">{n(index + 1)}</b><span><strong>{name}</strong>{hint}</span><Go/>
              </button></li>
            ))}
          </ol>
        </details>
      )}
      <StudyWeek week={week} fa={fa}/>
    </div>
  </div>;
}
