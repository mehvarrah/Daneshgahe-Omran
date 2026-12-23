import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, BookOpen, Check, ChevronLeft, ChevronRight, CircleCheckBig, FileText, Flame, GraduationCap, HardHat, LockKeyhole, Map, PencilLine, Play, RotateCcw, Star, Target, Timer, Trophy, Zap } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { ARSHAD_1264_EXAMS, type ArshadExamYear } from '../../data/arshad_1264_exams';
import { goals, paths, specialties, stagesFor, type Goal, type Specialty } from '../../data/journey';
import { getBestAttemptByYear, readArshadHistory, toLocaleDigits } from '../../lib/journey/arshad_1264_engine';
import { missionTitle, type Item } from '../../lib/journey/missions';
import { type Progress, type Target as GoalTarget, initialProgress, completed, plan, readProgress, missionItems, sprintItems } from '../../lib/journey/progress';
import { saveValidatedJson } from '../../platform/safe_storage';
import { BilingualSubtitle } from '../BilingualSubtitle';
import { Arshad1264ExamCenter } from './Arshad1264ExamCenter';
import { PathLines } from './PathLines';
import { Crossing } from './Crossing';
import { Session, type Run } from './Session';
import './journey.css';

const icons = { exam: Target, engineer: HardHat, graduate: GraduationCap };

function Setup({ langMode, previous, onSave, cancel }: {
  langMode: LangMode; previous: Progress | null;
  onSave: (goal: Goal, target: GoalTarget, specialty: Specialty, place: boolean) => void; cancel: () => void;
}) {
  const [goal, choose] = useState<Goal>(previous?.goal ?? 'exam');
  const [specialty, setSpecialty] = useState<Specialty>(previous?.specialty ?? 'structures');
  const [target, setTarget] = useState<GoalTarget>(previous?.target ?? 4);
  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => fa ? a : b;
  const Arrow = fa ? ChevronLeft : ChevronRight;
  return <div className="trip-setup trip-panel">
    <div className="trip-sky trip-intro">
      <div>
        <span className="trip-kicker"><Map size={17}/>{t('مسیر یادگیری من', 'My learning journey')}</span>
        <h1>{t('با هم پل بسازیم!', 'Let’s build a bridge!')}</h1>
        <p>{t('من عمران‌سی‌ام. با هر فصل، یک قطعه از پل را با هم می‌سازیم.',
          'I’m Omran-C. I’ll help you from the first problem. Finish a chapter to build a section of our bridge.')}</p>
      </div>
      <Crossing built={3} total={12}/>
      <img className="trip-guide" src="/images/omran-c/hero.webp" alt="" width="486" height="648"/>
    </div>
    <div className="trip-config">
      <h2>{t('هدفت چیه؟', 'Where are you headed?')}</h2>
      <BilingualSubtitle langMode={langMode} fa="هدفت چیه؟" en="Where are you headed?"/>
      <div className="trip-goals">
        {(Object.keys(goals) as Goal[]).map(id => {
          const Icon = icons[id];
          return <button key={id} type="button" aria-pressed={goal === id} onClick={() => choose(id)}>
            <span className={'trip-mark ' + id}><Icon/></span>
            <span><strong>{goals[id].title[i]}</strong><small>{goals[id].description[i]}</small></span>
            <span className="trip-radio">{goal === id && <Check size={15} strokeWidth={3}/>}</span>
          </button>;
        })}
      </div>
      {goal === 'graduate' && <label className="trip-specialty">
        {t('گرایش', 'Specialty')}
        <select value={specialty} onChange={event => setSpecialty(event.target.value as Specialty)}>
          {(Object.keys(specialties) as Specialty[]).map(key => <option value={key} key={key}>{specialties[key][i]}</option>)}
        </select>
      </label>}
      <h3>{t('هدف روزانه', 'Daily goal')}</h3>
      <div className="trip-paces">
        {([2, 4, 8] as const).map(n => <button key={n} type="button" aria-pressed={n === target} onClick={() => setTarget(n)}>
          {t(n.toLocaleString('fa-IR') + ' پاسخ درست', n + ' correct')}
        </button>)}
      </div>
      <button className="trip-primary" type="button" onClick={() => onSave(goal, target, specialty, false)}>
        {previous ? t('ذخیره و ادامه', 'Save & continue') : t('شروع از صفر', 'Start from zero')}<Arrow size={19}/>
      </button>
      {previous
        ? <button className="trip-text" onClick={cancel}>{t('انصراف', 'Cancel')}</button>
        : <button className="trip-text" onClick={() => onSave(goal, target, specialty, true)}>
          <PencilLine size={17}/>{t('پایه دارم، تعیین سطح با ۳ سؤال', 'Test out with 3 questions')}
        </button>}
      <small>{t('پیشرفت روی این مرورگر می‌ماند. برای انتقال، از بخش نشان‌شده‌ها پشتیبان بگیر.',
        'Progress stays in this browser. Use Bookmarks & backup to move it.')}</small>
    </div>
  </div>;
}

function Roadmap({ p, langMode, configure, start, move, examTab, setExamTab, selectedArshadYear, openArshadYear }: {
  p: Progress; langMode: LangMode; configure: () => void; move: (id: string) => void; start: (run: Run) => void;
  examTab: 'roadmap' | 'arshad_archive';
  setExamTab: (tab: 'roadmap' | 'arshad_archive') => void;
  selectedArshadYear: ArshadExamYear['year'];
  openArshadYear: (year: ArshadExamYear['year']) => void;
}) {
  const [now, update] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => update(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const { finished, next, total, daily, streak, mistakes, due, chapter } = plan(p, now);
  const [index, select] = useState(chapter);
  const stages = stagesFor(p.goal, p.specialty);
  const current = stages[index];
  const built = stages.filter(s => s.ids.every(id => completed(p, id))).length;
  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => fa ? a : b;
  const n = (value: number) => value.toLocaleString(fa ? 'fa-IR' : 'en');
  const Back = fa ? ChevronRight : ChevronLeft;
  const Forward = fa ? ChevronLeft : ChevronRight;
  const lesson = (id: string) => start({ mode: 'lesson', items: missionItems(id) });
  const review = (items: Item[]) => start({ mode: 'review', items: items.slice(0, 5) });
  const focus = mistakes.length ? mistakes : due;
  const sprint = () => start({ mode: 'sprint', items: sprintItems(p.goal, p.specialty) });
  const pathRef = useRef<HTMLDivElement>(null);
  const isExamGoal = p.goal === 'exam';
  const bestByYear = useMemo(
    () => (isExamGoal ? getBestAttemptByYear(readArshadHistory()) : {}),
    [isExamGoal, examTab]
  );
  const badges = [
    { icon: Star, label: t('اولین قدم', 'First step'), won: finished.length > 0 },
    { icon: Flame, label: t('سه روز پیاپی', '3 day streak'), won: p.bestStreak >= 3 },
    { icon: Award, label: t('پل‌ساز', 'Bridge builder'), won: built > 0 },
    { icon: Trophy, label: t('پنج از پنج', 'Perfect five'), won: p.best[p.goal] === 5 },
  ];
  return <>
    <header className="trip-heading">
      <button onClick={configure} aria-label={t('تغییر مسیر و هدف روزانه', 'Edit path and daily goal')}>
        <Map size={20}/>{p.goal === 'graduate' ? specialties[p.specialty][i] : goals[p.goal].title[i]}<PencilLine size={16}/>
      </button>
      <div className="trip-counts">
        <span><Flame size={18}/>{n(streak)} {t('روز', 'days')}</span>
        <span><Zap size={18}/>{n(p.xp)} {t('امتیاز', 'XP')}</span>
      </div>
    </header>

    {isExamGoal && (
      <nav className="trip-subtabs" role="tablist" aria-label={t('بخش‌های مسیر کنکور ارشد', 'M.Sc. exam track views')}>
        <button
          type="button"
          role="tab"
          aria-selected={examTab === 'roadmap'}
          data-testid="journey-tab-roadmap"
          onClick={() => setExamTab('roadmap')}
        >
          <Map size={17}/>
          <span>{t('نقشهٔ مسیر و تمرین روزانه', 'Roadmap & daily missions')}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={examTab === 'arshad_archive'}
          data-testid="journey-tab-arshad-archive"
          onClick={() => setExamTab('arshad_archive')}
        >
          <FileText size={17}/>
          <span>{t('بانک سؤالات تشریحی و آزمون ۱۴۰۰–۱۴۰۵', 'Descriptive Bank & 1400–1405 Exams')}</span>
        </button>
      </nav>
    )}

    {isExamGoal && examTab === 'arshad_archive' ? (
      <Arshad1264ExamCenter
        langMode={langMode}
        initialYear={selectedArshadYear}
        onBackToRoadmap={() => setExamTab('roadmap')}
        onStartMission={(missionId) => lesson(missionId)}
      />
    ) : <>
      <section className="trip-sky trip-today">
        <div className="trip-mission">
          <span className="trip-kicker"><Target size={17}/>{t('هدف امروز', 'Today’s goal')} {n(daily)} {t('از', 'of')} {n(p.target)}
            {daily >= p.target && <CircleCheckBig size={18}/>}</span>
          <h1>{mistakes.length ? t('اشتباه‌ها را با هم حل کنیم', 'Let’s fix those mistakes') :
            due.length ? t('وقت مرور رسیده!', 'Ready to review?') :
              next ? missionTitle(next)[i] : t('پل تو کامل شد!', 'Your bridge is complete!')}</h1>
          <p>{focus.length ? t(n(focus.length) + ' سؤال منتظرته. هر بار تا ۵ تا حل می‌کنیم.', n(focus.length) + ' waiting. Let’s tackle up to 5 at a time.') :
            daily >= p.target ? t('به هدف امروزت رسیدی. فردا هم منتظرتم!', 'Daily goal met. See you tomorrow!') :
            next ? (next.startsWith('k14')
              ? t(`با هم تمام ${n(missionItems(next).length)} سؤال واقعی این درس کنکور را گام‌به‌گام حل کنیم.`, `Solve all ${missionItems(next).length} official exam questions step by step.`)
              : t('با من یک مثال ببین و دو مسئله حل کن.', 'Learn with me, then solve two problems.')) :
            t('حالا مهارتت را در یک چالش بسنج.', 'Put your skills to the test.')}</p>
          <button className="trip-gold" onClick={() => focus.length ? review(focus) : next ? lesson(next) : sprint()}>
            <Play size={16} fill="currentColor"/>{focus.length ? t('شروع مرور', 'Start review') : next ? t('شروع مأموریت', 'Start mission') : t('چالش زمان‌دار', 'Timed challenge')}
          </button>
        </div>
        <Crossing built={built} total={stages.length}/>
        <img src="/images/omran-c/hero.webp" width="486" height="648" className="trip-guide" alt=""/>
      </section>

      {isExamGoal && (
        <section className="trip-panel trip-arshad-strip" aria-label={t('آزمون‌های رسمی کنکور ارشد عمران ۱۴۰۰ تا ۱۴۰۵', 'Official 1400-1405 Civil M.Sc. Exams')}>
          <div className="trip-arshad-head">
            <div>
              <h2>{t('بانک کامل سؤالات تشریحی و شبیه‌ساز کنکور ارشد (۱۴۰۰ تا ۱۴۰۵)', 'Complete 750-Question Konkoor Bank & Timed Simulator (1400–1405)')}</h2>
              <small>{t('پوشش ۱۰۰٪ تمام ۷۵۰ سؤال ۶ دورهٔ رسمی سنجش با پاسخ تشریحی گام‌به‌گام، شکل‌ها و متون رسمی دفترچه، اتصال مستقیم به دروس دانشکده‌ها و آزمون زمان‌دار ۳:۱', '100% coverage of all 750 official Sanjesh questions across 6 years with step-by-step solutions, inline booklet figures/passages, university links, and 3:1 timed exam mode')}</small>
            </div>
            <button type="button" className="trip-arshad-cta" onClick={() => openArshadYear(1405)}>
              <span>{t('ورود به بانک سؤالات', 'Open Question Bank')}</span>
              <Forward size={16}/>
            </button>
          </div>
          <div className="trip-arshad-grid">
            {ARSHAD_1264_EXAMS.map((examItem) => {
              const best = bestByYear[examItem.year];
              return (
                <button
                  key={examItem.year}
                  type="button"
                  className="trip-arshad-card"
                  data-testid={`roadmap-arshad-card-${examItem.year}`}
                  onClick={() => openArshadYear(examItem.year)}
                >
                  <strong>{t(`کنکور ${toLocaleDigits(examItem.year, fa)}`, `Exam ${examItem.year}`)}</strong>
                  <span>
                    {t(
                      `کد ${examItem.bookletCode} · ${toLocaleDigits(examItem.totalQuestions, fa)} سؤال کامل + آزمون ۳:۱`,
                      `Code ${examItem.bookletCode} · ${examItem.totalQuestions} full Qs + 3:1 exam`
                    )}
                  </span>
                  <em>
                    {best
                      ? t(`بهترین درصد شما: ${toLocaleDigits(best.overallPercent.toFixed(1), fa)}٪`, `Best: ${best.overallPercent.toFixed(1)}%`)
                      : t('حل تشریحی، گام یادگیری و درس دانشگاه ←', 'Study solutions & university links →')}
                  </em>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <div className="trip-layout">
        <section className="trip-panel trip-map" ref={pathRef}>
          <div className="trip-row"><h2>{t('نقشهٔ مسیر', 'Your path')}</h2>
            <small>{n(finished.length)} {t('از', 'of')} {n(total)} {t('مأموریت', 'missions')}</small></div>
          <progress value={finished.length} max={total} aria-label={t('پیشرفت مسیر', 'Journey progress')}/>
          <div className="trip-chapter">
            <button aria-label={t('فصل قبل', 'Previous chapter')} disabled={!index} onClick={() => select(index - 1)}><Back/></button>
            <label>
              <small>{t('فصل', 'Chapter')} {n(index + 1)} {t('از', 'of')} {n(stages.length)}</small>
              <select aria-label={t('انتخاب فصل', 'Select chapter')} value={index} onChange={e => select(Number(e.target.value))}>
                {stages.map((s, j) => <option key={j} value={j}>{s.title[i]}</option>)}
              </select>
            </label>
            <button aria-label={t('فصل بعد', 'Next chapter')} disabled={index === stages.length - 1} onClick={() => select(index + 1)}><Forward/></button>
          </div>
          {index !== chapter && !current.ids.every(id => completed(p, id)) && <button className="trip-text"
            onClick={() => move(current.ids[0])}><Play size={16}/>{t('از این فصل شروع کن', 'Start from this chapter')}</button>}
          <div className="trip-route" key={index}>
            <PathLines language={langMode}/>
            {current.ids.map((id, j) => {
              const done = completed(p, id);
              const active = id === next;
              const openKonkoor = id.startsWith('k14');
              const Icon = done ? Check : active || openKonkoor ? Play : LockKeyhole;
              return <button type="button" key={id} className={'trip-node ' + (done ? 'done' : active ? 'current' : '')}
                disabled={!done && !active && !openKonkoor} aria-current={active ? 'step' : undefined} onClick={() => lesson(id)}>
                <span className="trip-pin"><Icon size={24} strokeWidth={2.6} fill={active ? 'currentColor' : 'none'}/></span>
                <span><small>{done ? t('مرور دوباره', 'Practice again') : active ? t('نوبت توست', 'Your turn') : openKonkoor ? t('آزمون تشریحی کنکور', 'Konkoor mission') : t('مرحلهٔ ', 'Step ') + n(j + 1)}</small>
                  <strong>{missionTitle(id)[i]}</strong>
                  <BilingualSubtitle langMode={langMode} fa={missionTitle(id)[0]} en={missionTitle(id)[1]} as="span"/>
                </span>
              </button>;
            })}
          </div>
          {index !== chapter && <button className="trip-text" onClick={() => {
            select(chapter);
            pathRef.current?.scrollIntoView({ block: 'start' });
          }}><Map size={17}/>{t('بازگشت به فصل من', 'Back to my chapter')}</button>}
        </section>
        <aside className="trip-tools">
          <section className="trip-panel">
            <h2>{t('زمین تمرین', 'Practice field')}</h2>
            {isExamGoal && (
              <button onClick={() => openArshadYear(1405)}>
                <FileText/>{t('آزمون‌های رسمی ۱۴۰۰–۱۴۰۵', 'Official 1400–1405 exams')}<b>{n(ARSHAD_1264_EXAMS.length)}</b>
              </button>
            )}
            <button disabled={!mistakes.length} onClick={() => review(mistakes)}><RotateCcw/>{t('رفع اشتباه‌ها', 'Fix mistakes')}<b>{n(mistakes.length)}</b></button>
            <button disabled={!due.length} onClick={() => review(due)}><BookOpen/>{t('مرور امروز', 'Due today')}<b>{n(due.length)}</b></button>
            <button onClick={sprint}><Timer/>{t('چالش زمان‌دار', 'Timed challenge')}<Forward/></button>
            <small>{t('۵ سؤال تمرینی از سراسر مسیر در ۵ دقیقه', '5 practice questions across the path in 5 minutes')}</small>
            {p.best[p.goal] !== undefined && <small>{t('بهترین نتیجه از ۵ سؤال ', 'Best score out of 5 · ') + n(p.best[p.goal]!)}</small>}
          </section>
          <section className="trip-panel">
            <div className="trip-row"><h2>{t('نشان‌ها', 'Badges')}</h2><small>{t('قطعات پل', 'Bridge panels')} {n(built)} / {n(stages.length)}</small></div>
            <div className="trip-badges">
              {badges.map(({icon: Icon, label, won}) => <div key={label} className={won ? 'won' : ''}>
                <Icon size={29}/>{label}<span className="sr-only">{won ? t('گرفته شد', 'earned') : t('قفل', 'locked')}</span>
              </div>)}
            </div>
          </section>
        </aside>
      </div>
    </>}
  </>;
}

export function JourneyView({ langMode }: { langMode: LangMode }) {
  const [p, setProgress] = useState(readProgress);
  const [config, configure] = useState(!p);
  const [run, setRun] = useState<Run | null>(null);
  const [examTab, setExamTab] = useState<'roadmap' | 'arshad_archive'>('roadmap');
  const [selectedArshadYear, setSelectedArshadYear] = useState<ArshadExamYear['year']>(1405);
  const [unsaved, warn] = useState(false);
  const fa = langMode !== 'en';
  const commit = (next: Progress) => {
    setProgress(next);
    warn(!saveValidatedJson('omran_journey_v1', next));
  };
  const openArshadYear = (year: ArshadExamYear['year']) => {
    setSelectedArshadYear(year);
    setExamTab('arshad_archive');
  };
  useEffect(() => { window.scrollTo(0, 0); }, [config, run, examTab]);
  const isWide = !config && !!p && !run && p.goal === 'exam' && examTab === 'arshad_archive';
  return <div className={`trip${isWide ? ' trip-wide' : ''}`} dir={fa ? 'rtl' : 'ltr'}>
    {unsaved && <p role="alert">{fa ? 'ذخیره نشد. فضای مرورگر را بررسی کن.' : 'Progress could not be saved. Check browser storage.'}</p>}
    {config || !p ? <Setup langMode={langMode} previous={p} cancel={() => configure(false)}
      onSave={(goal, target, specialty, place) => {
        commit(p ? { ...p, goal, target, specialty, startAt: goal === p.goal && specialty === p.specialty ? p.startAt : undefined } : initialProgress(goal, target, specialty));
        configure(false);
        if (goal !== 'exam') setExamTab('roadmap');
        if (place) setRun({ mode: 'placement', items: paths[goal][0].ids.map(id => ({ id, slot: 1 })) });
      }}/> : run ? <Session run={run} p={p} commit={commit} langMode={langMode} close={() => setRun(null)}/>
      : <Roadmap p={p} langMode={langMode} configure={() => configure(true)} move={id => commit({ ...p, startAt: id })} start={setRun}
          examTab={examTab} setExamTab={setExamTab} selectedArshadYear={selectedArshadYear} openArshadYear={openArshadYear}/>}
  </div>;
}

