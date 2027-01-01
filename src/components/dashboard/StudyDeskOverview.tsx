import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight,
  ClipboardCheck, Compass, DraftingCompass, FileCheck2, GraduationCap, Headphones, History,
  LibraryBig, Play, Settings2, Target, Trash2, X,
} from 'lucide-react';
import { HOME_STATS, getHomeFacultyLiteById } from '../../data/home_catalog_lite';
import { focusWeek } from '../../lib/dashboard/study_desk';
import { focusStorageKey } from '../../lib/journey/focus';
import { resolveLocalizedText } from '../../platform/i18n/bilingual';
import { formatMediaTimestamp, type StudyDeskPreferences } from '../../platform/preferences/study_preferences';
import { computeTransparentProgress } from '../../platform/storage/account_api';
import { journeyKey, readGuestJourneyRaw, readJourneyDraft, readJourneyUserCache } from '../../platform/storage/journey_sync_store';
import { useAccountSession } from '../account/AccountSessionContext';
import type { StudyDeskDashboardViewProps } from './desk_types';
import type { DeskTab } from './StudyDeskNavigation';
import type { StudyDeskData } from './useStudyDeskData';
import skyline from './desk-skyline.svg';

type Props = Pick<StudyDeskDashboardViewProps, 'langMode' | 'onOpenFaculties' | 'onOpenCivilIntro' | 'onOpenJourney' | 'onOpenFocus' | 'onOpenFrame2DProject'> & {
  data: StudyDeskData;
  preferences: StudyDeskPreferences;
  navigate: (tab: DeskTab) => void;
  editGoal: () => void;
};

function FocusGoal({ preferences, langMode, editGoal, onOpenFocus }: Props) {
  const { user } = useAccountSession();
  const fa = langMode !== 'en';
  const locale = fa ? 'fa-IR' : 'en-US';
  const num = (n: number) => n.toLocaleString(locale);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const refresh = () => setNow(new Date());
    const id = setInterval(refresh, 60000);
    const events = ['storage', 'pageshow', 'omran:cloud-state-restored'];
    events.forEach(name => window.addEventListener(name, refresh));
    return () => {
      clearInterval(id);
      events.forEach(name => window.removeEventListener(name, refresh));
    };
  }, []);
  const [selected, setSelected] = useState<number | null>(null);
  const days = useMemo(() => focusWeek(user ? readJourneyUserCache(user.id) : readGuestJourneyRaw(),
    readJourneyDraft(journeyKey(focusStorageKey, user?.id)), now), [user?.id, now]);
  const day = days.find(d => d.date.getTime() === selected);
  const goal = preferences.dailyStudyMinutesGoal;
  const minutes = days[6].minutes;
  const percent = Math.min(100, Math.floor(minutes * 100 / goal));
  const restDay = preferences.weeklyRestDay === 'fri' ? 5 : preferences.weeklyRestDay === 'thu' ? 4 : -1;
  function describe(date: Date, value: number) {
    const label = date.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'short' });
    const rest = date.getDay() === restDay ? (fa ? ' · استراحت' : ' · Rest') : '';
    return label + ' · ' + num(value) + (fa ? ' دقیقه تمرکز' : ' min of focus') + rest;
  }
  return <section className="desk-paper desk-panel desk-goal">
    <div className="desk-panel-title">
      <h2 className="uni-h3"><Target />{fa ? 'هدف روزانه' : 'Daily goal'}</h2>
      <button type="button" className="desk-icon" onClick={editGoal} aria-label={fa ? 'تنظیم هدف روزانه' : 'Edit daily goal'} data-testid="desk-edit-goal"><Settings2 size={19} /></button>
    </div>
    <div className="desk-goal-body">
      <div className="desk-ring" role="progressbar" aria-label={fa ? 'هدف تمرکز امروز' : 'Today’s focus goal'}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="53" stroke="var(--desk-track)" />
          <circle cx="60" cy="60" r="53" pathLength="100" stroke="currentColor" strokeDasharray={percent + ' 100'} transform="rotate(-90 60 60)" />
          <circle cx="60" cy="60" r="43" stroke="currentColor" opacity=".4" style={{strokeWidth: 4}} pathLength="120" strokeDasharray="0.6 1.4" />
        </svg>
        <b>{num(percent)}{fa ? '٪' : '%'}</b>
      </div>
      <div className="desk-goal-copy">
        <strong>{fa ? 'تمرکز امروز' : 'Today’s focus'}</strong>
        <div><b>{num(minutes)}</b> {fa ? 'از' : 'of'} {num(goal)} {fa ? 'دقیقه' : 'minutes'}</div>
        {onOpenFocus && <button type="button" className="desk-soft" data-testid="desk-focus" onClick={onOpenFocus}>
          <Play size={15} fill="currentColor" />{fa ? 'اتاق تمرکز' : 'Focus room'}
        </button>}
      </div>
    </div>
    <div className="desk-week" role="group" aria-label={fa ? 'دقایق تمرکز در هفت روز اخیر' : 'Focus minutes in the last seven days'}>
      {days.map(({ date, minutes: value }, index) => {
        const id = date.getTime();
        const label = describe(date, value);
        return <button key={id} type="button" title={label} aria-label={label}
          aria-pressed={selected === id} onClick={() => setSelected(selected === id ? null : id)}
          aria-current={index === 6 ? 'date' : undefined} data-rest={date.getDay() === restDay}>
          <span>{date.toLocaleDateString(locale, { weekday:'narrow' })}</span>
          <b data-met={value >= goal}>{value >= goal ? <Check size={16} /> : date.toLocaleDateString(locale, { day:'numeric' })}</b>
        </button>;
      })}
    </div>
    <div className="desk-caption" aria-live="polite" data-testid="progress-systems-note">
      {day ? describe(day.date, day.minutes) : now.getDay() === restDay ? (fa ? 'امروز روز استراحتت است.' : 'Today is your rest day.')
        : fa ? 'زمان تمرکز در ۷ روز اخیر، جدا از تکمیل درس‌ها' : 'Focus sessions in the last 7 days, separate from lesson completion'}
    </div>
  </section>;
}

function Projects({ langMode, onOpenFrame2DProject: open }: Props) {
  const { status, savedProjects, savedProjectsLoading, deleteSavedProject } = useAccountSession();
  const projects = savedProjects.filter(p => p.projectKind === 'frame2d');
  const [confirm, setConfirm] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const fa = langMode !== 'en';
  const num = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en-US');
  const remove = async (id: string) => {
    setBusy(true);
    setFailed(false);
    try {
      const result = await deleteSavedProject(id);
      if (result.ok) setConfirm(null);
      else setFailed(true);
    } finally {
      setBusy(false);
    }
  };
  return <section className="desk-paper desk-panel" data-testid="dashboard-projects-card">
    <div className="desk-panel-title">
      <h2 className="uni-h3"><DraftingCompass />{fa ? 'پروژه‌های قاب دوبعدی' : 'Frame 2D projects'}</h2>
      {open && <button type="button" data-testid="dashboard-open-frame2d-btn" className="desk-link" onClick={() => open()}>{fa ? 'باز کردن تحلیلگر' : 'Open solver'}</button>}
    </div>
    {status !== 'signed_in' ? <p className="uni-muted">{fa ? 'پیش‌نویس مدل‌ها در همین مرورگر ذخیره می‌شود.' : 'Model drafts are saved in this browser.'}</p>
      : !projects.length ? <p className="uni-muted">{savedProjectsLoading ? (fa ? 'در حال دریافت…' : 'Loading…')
        : fa ? 'در تحلیلگر، از منوی پروژه گزینهٔ «ذخیره در میز مطالعه» را بزن.' : 'Use “Save to Study Desk” in the solver’s Project tab.'}</p>
      : projects.map(p => <div key={p.id} className="desk-list-row" data-testid={'dashboard-project-row-' + p.id}>
        <div className="grow min-w-0"><strong>{p.title}</strong>
          <div className="desk-caption">{num(p.summary.nodeCount ?? 0)} {fa ? 'گره' : 'nodes'} · {num(p.summary.memberCount ?? 0)} {fa ? 'عضو' : 'members'} · {fa ? 'نسخه' : 'v'} {num(p.version)} {p.summary.analysisMode === 'p_delta' && <bdi>P-Δ</bdi>}</div>
        </div>
        {confirm === p.id ? <>
          <button type="button" className="desk-outline text-red-600" disabled={busy} onClick={() => void remove(p.id)}>{fa ? 'تأیید حذف' : 'Confirm deletion'}</button>
          <button type="button" className="desk-icon" disabled={busy} aria-label={fa ? 'انصراف' : 'Cancel'} onClick={() => { setConfirm(null); setFailed(false); }}><X size={18} /></button>
          {failed && <span role="alert">{fa ? 'حذف نشد. دوباره تلاش کن.' : 'Deletion failed. Please retry.'}</span>}
        </> : <>
          {open && <button type="button" className="desk-link" data-testid={'dashboard-open-project-' + p.id} onClick={() => open(p.id)}>{fa ? 'بازگشایی' : 'Open'}</button>}
          <button type="button" className="desk-icon" disabled={busy} aria-label={(fa ? 'حذف ' : 'Delete ') + p.title} onClick={() => { setConfirm(p.id); setFailed(false); }}><Trash2 size={17}/></button>
        </>}
      </div>)}
  </section>;
}

export function StudyDeskOverview(props: Props) {
  const { data, langMode, navigate, onOpenFaculties: open, onOpenJourney } = props;
  const { summary, status } = useAccountSession();
  const fa = langMode !== 'en';
  const t = (a: string, b: string) => fa ? a : b;
  const num = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en-US');
  const [all, setAll] = useState(false);
  const Arrow = fa ? ArrowLeft : ArrowRight;
  const Chevron = fa ? ChevronLeft : ChevronRight;
  const position = summary?.resume;
  const last = status === 'signed_in' ? null : data.local.last;
  const facultyId = position?.facultyId ?? last?.facultyId;
  const lessonId = position?.contentId ?? last?.lessonId;
  const faculty = getHomeFacultyLiteById(facultyId ?? '');
  const resume = !!faculty && !!lessonId;
  const title = resume ? resolveLocalizedText(langMode, last?.titleFa || faculty.titleFa, last?.titleEn || faculty.titleEn)
    : resolveLocalizedText(langMode, 'آشنایی با مهندسی عمران', 'Discover civil engineering');
  const read = position?.readerProgressPct ?? (lessonId ? data.local.scan.payload.readerProgress[lessonId]?.progressPct : 0);
  const total = computeTransparentProgress(data.completed, HOME_STATS.activeSubtopics);
  const rows = [...data.rows].sort((a,b) => Number(b.id === data.activeFaculty) - Number(a.id === data.activeFaculty)
    || b.completedCount - a.completedCount);
  const metrics = [
    { label: t('دروس تکمیل‌شده', 'Lessons done'), action: 'analytics', Icon: BookOpen, color: 'blue',
      value: total.completed, detail: t('از', 'of') + ' ' + num(total.total), test: 'overall-progress-fraction' },
    { label: t('مرور امروز', 'Due today'), action: 'review', Icon: ClipboardCheck, color: 'orange',
      value: data.due, detail: t('مورد', 'due'), test: 'overview-due-count' },
    { label: t('کتابخانهٔ من', 'My library'), action: 'library', Icon: LibraryBig, color: 'violet',
      value: data.bookmarks + data.notes, detail: t('مورد', 'saved'), test: 'overview-library-count' },
    { label: t('آزمون‌ها', 'Exam attempts'), action: 'review', Icon: FileCheck2, color: 'teal',
      value: data.attempts, detail: t('آزمون', 'taken'), test: 'overview-exam-count' },
  ] as const;
  return <>
    <section className="desk-hero" data-testid="dashboard-resume-card">
      <img alt="" src={skyline} fetchPriority="high" />
      <div className="desk-hero-copy">
        <div className="desk-eyebrow"><BookOpen size={17} />{resume ? t('ادامهٔ مطالعه', 'Continue studying') : t('اولین گام', 'First steps')}
          {resume && <bdi>{faculty.code}</bdi>}
        </div>
        <h2>{title.primary}{title.secondary && <small dir="ltr" lang="en">{title.secondary}</small>}</h2>
        {!resume ? <p>{t('اولین درس را شروع کن و دفعهٔ بعد از همین‌جا ادامه بده.', 'Start your first lesson and pick up here next time.')}</p> :
          <div className="desk-lesson-info">
            <bdi dir="auto">{title.primary === t(faculty.titleFa, faculty.titleEn) ? lessonId : t(faculty.titleFa, faculty.titleEn)}</bdi>
            {!!position?.sectionIndex && !!position.sectionTotal && <span data-testid="resume-section-indicator">
              {t('بخش', 'Part')} {num(position.sectionIndex)} {t('از', 'of')} {num(position.sectionTotal)} <bdi>{position.sectionKey}</bdi>
            </span>}
            {!!read && <span>{num(read)}{t('٪ خوانده شده', '% read')}</span>}
            {!!position?.mediaPositionSec && <span data-testid="resume-media-indicator"><Headphones size={16} /><bdi>{formatMediaTimestamp(position.mediaPositionSec)}</bdi></span>}
          </div>}
        <div className="desk-hero-actions">
          <button type="button" data-testid={resume ? 'resume-primary-cta' : 'dashboard-empty-start-zero'}
            onClick={resume ? () => open(facultyId, lessonId) : props.onOpenCivilIntro ?? (() => open('fac12', 'f12_a1'))}>
            {resume ? t('ادامهٔ درس', 'Resume lesson') : t('شروع درس', 'Start lesson')}<Arrow size={18} />
          </button>
          {onOpenJourney && <button type="button" data-testid="dashboard-empty-journey" onClick={onOpenJourney}>
            <Compass size={18} />{t('مسیر یادگیری', 'My journey')}
          </button>}
        </div>
      </div>
    </section>
    <div className="desk-metrics">
      {metrics.map(({label, action, Icon, color, value, detail, test}) =>
        <button type="button" className="desk-paper desk-metric" key={label} data-tone={color} onClick={() => navigate(action)}>
          <span className="desk-badge"><Icon size={23} /></span>
          <span className="desk-metric-label">{label}</span>
          <span className="desk-value" data-testid={test}><b>{num(value)}</b> {detail}</span>
          <Chevron size={16} />
        </button>)}
    </div>
    <div className="desk-columns">
      <section className="desk-paper desk-panel">
        <div className="desk-panel-title">
          <h2 className="uni-h3"><GraduationCap />{t('پیشرفت دانشکده‌ها', 'Faculty progress')}</h2>
          <button type="button" className="desk-link" onClick={() => navigate('analytics')}>{t('گزارش کامل', 'Full report')}<Chevron size={16}/></button>
        </div>
        <div id="desk-faculties">
          {(all ? rows : rows.slice(0, 4)).map(row =>
            <button type="button" className="desk-faculty" key={row.id} onClick={() => open(row.id)}>
              <img src={'/images/faculties/' + row.id + '.webp'} width="60" height="48" loading="lazy" alt="" />
              <span>
                <strong>{t(row.titleFa, row.titleEn)}
                  {row.id === data.activeFaculty && <span className="desk-active-faculty">{t('فعال', 'Active')}</span>}
                </strong>
                {langMode === 'bi' && <small lang="en" dir="ltr">{row.titleEn}</small>}
                <span className="desk-track"><span style={{width: row.percent + '%'}} /></span>
              </span>
              <span className="desk-fraction" data-testid={row.id === data.activeFaculty ? 'active-faculty-progress-fraction' : undefined}>
                <bdi dir="ltr">{num(row.completedCount)} / {num(row.activeLessons)}</bdi>
                <small>{num(row.percent)}{t('٪', '%')}</small>
              </span>
              <Chevron size={17} />
            </button>)}
        </div>
        <button type="button" className="desk-link desk-expand" aria-controls="desk-faculties"
          aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? t('نمایش کمتر', 'Show less') : t('نمایش هر ' + num(rows.length) + ' دانشکده', 'Show all ' + rows.length + ' faculties')}
          <ChevronDown size={17} />
        </button>
      </section>
      <div className="desk-stack">
        <FocusGoal {...props} />
        <Projects {...props} />
      </div>
    </div>
    {summary && summary.recentPositions.length > 1 && <section className="desk-paper desk-panel">
      <h2 className="uni-h3"><History />{t('درس‌های اخیر', 'Recently studied')}</h2>
      {summary.recentPositions.map(p => {
        const fac = getHomeFacultyLiteById(p.facultyId);
        return <button type="button" key={p.id} className="desk-list-row w-full" onClick={() => open(p.facultyId, p.contentId)}>
          {fac ? t(fac.titleFa, fac.titleEn) : p.facultyId}<bdi>{p.contentId}</bdi><bdi>{p.sectionKey}</bdi>
          {p.mediaPositionSec > 0 && <bdi>{formatMediaTimestamp(p.mediaPositionSec)}</bdi>}<Chevron size={17}/>
        </button>;
      })}
    </section>}
  </>;
}
