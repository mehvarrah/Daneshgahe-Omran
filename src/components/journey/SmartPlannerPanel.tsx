import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CalendarClock,
  CalendarRange,
  Boxes,
  Coffee,
  Construction,
  Languages,
  Mountain,
  Pencil,
  Sigma,
  Waves,
  Clock,
  Compass,
  Flag,
  Gamepad2,
  Map,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Target,
  TriangleAlert,
  X,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  ARSHAD_1264_SUBDISCIPLINES,
  ARSHAD_1264_SUBJECTS,
  type ArshadSubjectId,
} from '../../data/arshad/arshad_1264_exams';
import type { Progress } from '../../lib/journey/progress_state';
import {
  buildSmartKonkoorPlan,
  readPlannerConfig,
  savePlannerConfig,
  type PlannerConfig,
  type PlannerTodayBlock,
  type SubdisciplineId,
  type SubjectSelfLevel,
} from '../../lib/journey/smart_planner';
import {
  mapArshadSubjectToReverse,
  type ReverseDeepLink,
} from '../../lib/journey/journey_links';
import type { MasteryNotebookStore } from '../../lib/journey/study_records';
import { jalaliDate, jalaliDateFa, parseJalali, toPersianDigits } from '../../lib/journey/today';
import { useJourneyOwner } from './useJourneyOwner';
import { PlannerBridge } from './PlannerBridge';
import './planner.css';

interface SmartPlannerPanelProps {
  p: Progress;
  langMode: LangMode;
  masteryStore: MasteryNotebookStore;
  dueReviewCount: number;
  now: Date;
  onSaveExamDate: (iso: string | null) => void;
  onSavePlannerConfig?: (config: PlannerConfig) => void;
  onOpenFocus: () => void;
  onOpenExam: () => void;
  onDrillSubject?: (subjectId: ArshadSubjectId) => void;
  onOpenSubjectRoadmap?: (subjectId: ArshadSubjectId) => void;
  onOpenReverse?: (target: ReverseDeepLink) => void;
  onOpenProfile?: () => void;
  onOpenMistakes: () => void;
  onOpenReview: () => void;
}

const WEEKDAY_ORDER = [6, 0, 1, 2, 3, 4, 5] as const; // Sat -> Fri
const WEEKDAY_SHORT_FA: Record<number, string> = {
  6: 'ش',
  0: 'ی',
  1: 'د',
  2: 'س',
  3: 'چ',
  4: 'پ',
  5: 'ج',
};
const WEEKDAY_FULL_FA: Record<number, string> = {
  6: 'شنبه',
  0: 'یکشنبه',
  1: 'دوشنبه',
  2: 'سه‌شنبه',
  3: 'چهارشنبه',
  4: 'پنجشنبه',
  5: 'جمعه',
};
const WEEKDAY_SHORT_EN: Record<number, string> = {
  6: 'Sat',
  0: 'Sun',
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
};
const WEEKDAY_FULL_EN: Record<number, string> = {
  6: 'Saturday',
  0: 'Sunday',
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
};

const SUBJECT_ACCENT: Record<ArshadSubjectId | 'review' | 'mistakes', string> = {
  solids: '#0066D6',
  math: '#8859E9',
  geotech: '#ED982F',
  fluids: '#13ADCE',
  design: '#10AC8B',
  english: '#E2588A',
  review: '#059669',
  mistakes: '#E11D48',
};

const SUBJECT_ICONS = {
  solids: Boxes, math: Sigma, geotech: Mountain, fluids: Waves, design: Construction, english: Languages,
};

function blockAccent(block: PlannerTodayBlock): string {
  if (block.kind === 'mistakes') return SUBJECT_ACCENT.mistakes;
  if (block.kind === 'review') return SUBJECT_ACCENT.review;
  return SUBJECT_ACCENT[block.subjectId] ?? SUBJECT_ACCENT.solids;
}

function formatAutoSlashDate(nextRaw: string, prevRaw: string, persianDigits: boolean): string {
  let out = nextRaw;
  if (
    out.length > prevRaw.length &&
    /^[0-9۰-۹٠-٩]{4}(\/[0-9۰-۹٠-٩]{2})?$/.test(out)
  ) {
    out = `${out}/`;
  }
  return persianDigits ? toPersianDigits(out) : out;
}

export const SmartPlannerPanel: React.FC<SmartPlannerPanelProps> = ({
  p,
  langMode,
  masteryStore,
  dueReviewCount,
  now,
  onSaveExamDate,
  onSavePlannerConfig,
  onOpenFocus,
  onOpenExam,
  onDrillSubject,
  onOpenSubjectRoadmap,
  onOpenReverse,
  onOpenProfile,
  onOpenMistakes,
  onOpenReview,
}) => {
  const owner = useJourneyOwner();
  const isEn = langMode === 'en';
  const t = (fa: string, en: string) => (isEn ? en : fa);
  const locale = isEn ? 'en-US' : 'fa-IR';
  const n = (v: number) => v.toLocaleString(locale);

  const [config, setConfig] = useState<PlannerConfig>(() =>
    p.study?.planner ?? readPlannerConfig(owner, p.specialty)
  );
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);
  const formatStoredJalali = (iso: string | null | undefined) => {
    if (!iso) return '';
    return isEn ? jalaliDate(`${iso}T12:00:00Z`) : jalaliDateFa(`${iso}T12:00:00Z`);
  };

  const [dateInput, setDateInput] = useState<string>(() => formatStoredJalali(p.examDate));
  const [dateError, setDateError] = useState<string>('');
  const settingsDateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (p.study?.planner) {
      setConfig(p.study.planner);
    }
  }, [p.study?.planner]);

  useEffect(() => {
    setDateInput(formatStoredJalali(p.examDate));
    setDateError('');
  }, [p.examDate, isEn]);

  const updateConfig = (next: PlannerConfig) => {
    setConfig(next);
    savePlannerConfig(next, owner);
    onSavePlannerConfig?.(next);
  };

  const plan = useMemo(
    () => buildSmartKonkoorPlan(config, p, masteryStore, now, dueReviewCount),
    [config, p, masteryStore, now, dueReviewCount]
  );

  const handleSaveDate = () => {
    const trimmed = dateInput.trim();
    if (!trimmed) {
      setDateError('');
      onSaveExamDate(null);
      return;
    }
    const iso = parseJalali(trimmed);
    if (!iso) {
      setDateError(
        t(
          'تاریخ شمسی معتبر وارد کن (مثلاً ۱۴۰۶/۰۲/۱۰).',
          'Enter a valid Persian date (e.g. 1406/02/10).'
        )
      );
      return;
    }
    setDateError('');
    onSaveExamDate(iso);
  };

  const openSettingsAndFocusDate = () => {
    setShowSettings(true);
    window.setTimeout(() => {
      settingsDateRef.current?.focus();
    }, 60);
  };

  const toggleFreeDay = (wd: number) => {
    const exists = config.freeWeekdays.includes(wd);
    const nextDays = exists
      ? config.freeWeekdays.filter((d) => d !== wd)
      : config.freeWeekdays.length < 6
      ? [...config.freeWeekdays, wd]
      : config.freeWeekdays;
    updateConfig({ ...config, freeWeekdays: nextDays });
  };

  const setLevel = (sid: ArshadSubjectId, level: SubjectSelfLevel) => {
    updateConfig({
      ...config,
      subjectLevels: { ...config.subjectLevels, [sid]: level },
    });
  };

  const setTargetPct = (sid: ArshadSubjectId, val: number) => {
    const clamped = Math.max(0, Math.min(100, Number.isFinite(val) ? val : 0));
    updateConfig({
      ...config,
      targetPercents: { ...config.targetPercents, [sid]: clamped },
    });
  };

  const fmtDate = (iso: string) => (isEn ? iso : jalaliDateFa(`${iso}T12:00:00Z`));
  const fmtMins = (mins: number) => {
    if (mins < 60) return `${n(mins)} ${t('دقیقه', 'min')}`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0
      ? `${n(h)} ${t('ساعت و', 'h')} ${n(m)} ${t('دقیقه', 'm')}`
      : `${n(h)} ${t('ساعت', 'h')}`;
  };
  const fmtCompactHours = (mins: number) => {
    if (mins <= 0) return t('آزاد', 'Off');
    if (mins < 60) return `${n(mins)}${t('د', 'm')}`;
    const hrs = Math.round((mins / 60) * 10) / 10;
    return `${n(hrs)} ${t('ساعت', 'h')}`;
  };

  const launchBlockAction = (b: PlannerTodayBlock) => {
    if (b.kind === 'mistakes') {
      onOpenMistakes();
      return;
    }
    if (b.kind === 'review') {
      onOpenReview();
      return;
    }
    if (b.subjectId && b.subjectId !== 'review' && onDrillSubject) {
      onDrillSubject(b.subjectId as ArshadSubjectId);
      return;
    }
    onOpenExam();
  };

  const weeklyHours = Math.round(config.dailyHours * plan.activeDaysPerWeek * 10) / 10;
  const todayTotalMinutes = plan.todayBlocks.reduce((sum, b) => sum + b.minutes, 0);
  const selectedDay = plan.weekPlan[selectedDayIdx] ?? plan.weekPlan[0];
  const ArrowIcon = isEn ? ArrowRight : ArrowLeft;

  const [priorityId, setPriorityId] = useState<ArshadSubjectId | null>(null);
  const priority = plan.priorities.find((item) => item.id === priorityId) ?? plan.priorities[0];
  const totalScore = plan.priorities.reduce((sum, item) => sum + item.priorityScore, 0);
  let angle = 0;
  const segments = plan.priorities.filter((item) => item.priorityScore > 0).map((item) => {
    const start = angle;
    angle += (item.priorityScore / totalScore) * 360;
    return `${SUBJECT_ACCENT[item.id]} ${start}deg ${angle - 2}deg, transparent ${angle - 2}deg ${angle}deg`;
  });
  const calendar = new Intl.DateTimeFormat(locale, {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC',
  });
  const dayLabel = (iso: string) => calendar.format(new Date(iso + 'T12:00:00Z'));
  const percent = (value: number) => n(value) + t('٪', '%');
  const dateField = (settings: boolean) => (
    <form onSubmit={(event) => { event.preventDefault(); handleSaveDate(); }}>
      <div className="jy-pl-date-row">
        <input
          ref={settings ? settingsDateRef : undefined}
          id={settings ? 'pl-exam-date' : 'pl-quick-date'}
          aria-label={t('تاریخ دقیق کنکور (شمسی)', 'Exact exam date (Persian)')}
          type="text"
          className="jy-pl-input"
          dir="ltr"
          inputMode="numeric"
          maxLength={10}
          placeholder={t('۱۴۰۶/۰۲/۱۰', '1406/02/10')}
          value={dateInput}
          onChange={(e) => {
            setDateInput(formatAutoSlashDate(e.target.value, dateInput, !isEn));
            setDateError('');
          }}
        />
        <button type="submit" className="jy-pl-btn primary" data-testid="planner-save-date">
          {t('ثبت تاریخ', 'Save')}
        </button>
      </div>
      {dateError && <p className="jy-pl-alert" role="alert">{dateError}</p>}
    </form>
  );

  return (
    <div className="jy-planner" dir={isEn ? 'ltr' : 'rtl'} data-testid="smart-planner-panel">
      <header className="jy-pl-heading">
        <div>
          <h1>{t('برنامه‌ریز کنکور', 'Konkoor planner')}</h1>
          <p className="jy-pl-sub">
            {t('ارشد عمران ۱۲۶۴', 'Civil Engineering M.Sc. 1264')} · <bdi>{t(plan.subdiscipline.titleFa, plan.subdiscipline.titleEn)}</bdi>
          </p>
        </div>
        <div className="jy-pl-actions">
          <button type="button" className="jy-pl-btn" data-testid="planner-toggle-settings"
            aria-expanded={showSettings} onClick={() => setShowSettings((s) => !s)}>
            <SlidersHorizontal size={17} aria-hidden="true" />
            {showSettings ? t('بستن تنظیمات', 'Close setup') : t('تنظیم برنامه', 'Edit plan')}
          </button>
          {onOpenProfile && (
            <button type="button" className="jy-pl-btn" data-testid="planner-open-profile" onClick={onOpenProfile}>
              <BarChart3 size={17} aria-hidden="true" />
              {t('کارنامه', 'Analytics')}
            </button>
          )}
        </div>
      </header>

      {showSettings && (
        <section className="jy-panel jy-pl-settings" data-testid="planner-settings-form">
          <div className="jy-pl-section-head">
            <div>
              <h2>{t('شخصی‌سازی برنامهٔ مطالعه', 'Customize your study plan')}</h2>
              <p className="jy-pl-sub">
                {t(
                  'با هر تغییر، برنامهٔ این هفته و سهم درس‌ها به‌روز می‌شن.',
                  'Every adjustment recalculates today’s blocks, your 7-day grid, and subject shares live.'
                )}
              </p>
            </div>
            <button
              type="button"
              className="jy-pl-icon-close"
              aria-label={t('بستن تنظیمات', 'Close settings')}
              onClick={() => setShowSettings(false)}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="jy-pl-settings-grid">
            <div className="jy-pl-field">
              <label htmlFor="pl-exam-date">{t('تاریخ دقیق کنکور (شمسی)', 'Exact exam date (Persian)')}</label>
              {dateField(true)}
            </div>

            <div className="jy-pl-field">
              <label htmlFor="pl-track">{t('گرایش هدف (کد ۱۲۶۴)', 'Target sub-discipline (Code 1264)')}</label>
              <select
                id="pl-track"
                className="jy-pl-select"
                value={config.subdisciplineId}
                onChange={(e) =>
                  updateConfig({
                    ...config,
                    subdisciplineId: e.target.value as SubdisciplineId,
                  })
                }
              >
                {ARSHAD_1264_SUBDISCIPLINES.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    {isEn ? tr.titleEn : tr.titleFa}
                  </option>
                ))}
              </select>
            </div>

            <div className="jy-pl-field">
              <span>{t('ساعت مطالعهٔ روزانه', 'Daily study hours')}</span>
              <div className="jy-pl-stepper">
                <button
                  type="button"
                  aria-label={t('کاهش ساعت مطالعه', 'Decrease daily hours')}
                  onClick={() =>
                    updateConfig({
                      ...config,
                      dailyHours: Math.max(0.5, Math.round((config.dailyHours - 0.5) * 2) / 2),
                    })
                  }
                >
                  −
                </button>
                <strong>
                  {n(config.dailyHours)} {t('ساعت', 'h')}
                </strong>
                <button
                  type="button"
                  aria-label={t('افزایش ساعت مطالعه', 'Increase daily hours')}
                  onClick={() =>
                    updateConfig({
                      ...config,
                      dailyHours: Math.min(12, Math.round((config.dailyHours + 0.5) * 2) / 2),
                    })
                  }
                >
                  +
                </button>
              </div>
            </div>

            <div className="jy-pl-field">
              <span>{t('روزهای عقب‌افتاده (جبرانی)', 'Missed days (catch-up)')}</span>
              <div className="jy-pl-stepper">
                <button
                  type="button"
                  aria-label={t('کاهش روز جبرانی', 'Decrease missed days')}
                  onClick={() =>
                    updateConfig({ ...config, missedDays: Math.max(0, config.missedDays - 1) })
                  }
                >
                  −
                </button>
                <strong>
                  {n(config.missedDays)} {t('روز', 'days')}
                </strong>
                <button
                  type="button"
                  aria-label={t('افزایش روز جبرانی', 'Increase missed days')}
                  onClick={() =>
                    updateConfig({ ...config, missedDays: Math.min(30, config.missedDays + 1) })
                  }
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="jy-pl-divider" />

          <div className="jy-pl-field">
            <div className="jy-pl-field-head">
              <span>{t('روزهای استراحت هفته', 'Weekly rest days')}</span>
              <small>{t('روی هر روز بزن تا به روز آزاد تبدیل شود', 'Tap any day to toggle rest')}</small>
            </div>
            <div className="jy-pl-days">
              {WEEKDAY_ORDER.map((wd) => {
                const active = config.freeWeekdays.includes(wd);
                return (
                  <button
                    key={wd}
                    type="button"
                    className="jy-pl-day-btn"
                    aria-label={t(WEEKDAY_FULL_FA[wd], WEEKDAY_FULL_EN[wd])}
                    aria-pressed={active}
                    onClick={() => toggleFreeDay(wd)}
                  >
                    <span className="jy-pl-day-short">
                      {isEn ? WEEKDAY_SHORT_EN[wd] : WEEKDAY_SHORT_FA[wd]}
                    </span>
                    <span className="jy-pl-day-state">
                      {active ? t('آزاد', 'Off') : t('مطالعه', 'Study')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="jy-pl-divider" />

          <div className="jy-pl-field">
            <div className="jy-pl-field-head">
              <span>{t('سطح فعلی و هدف درصدی دروس', 'Current level & target % per subject')}</span>
              <small>{t('ضرایب مطابق دفترچه رسمی کد ۱۲۶۴', 'Official Code 1264 weights')}</small>
            </div>
            <div className="jy-pl-subj-cfg">
              {ARSHAD_1264_SUBJECTS.map((sub) => {
                const coeff = plan.subdiscipline.weights[sub.id];
                const accent = SUBJECT_ACCENT[sub.id];
                return (
                  <div
                    className={`jy-pl-subj-cfg-row ${coeff === 0 ? 'excluded' : ''}`}
                    key={sub.id}
                  >
                    <div className="jy-pl-subj-cfg-head">
                      <div className="jy-pl-subj-title">
                        <span
                          className="jy-pl-swatch"
                          style={{ backgroundColor: coeff === 0 ? 'var(--sub)' : accent }}
                          aria-hidden="true"
                        />
                        <strong>{isEn ? sub.shortEn : sub.shortFa}</strong>
                      </div>
                      <span className={`jy-pl-coeff-txt ${coeff === 0 ? 'zero' : ''}`}>
                        {coeff === 0
                          ? t('ضریب ۰ · خارج از گرایش', 'Coeff 0 · Excluded')
                          : `${t('ضریب', 'Coeff')} ${n(coeff)}`}
                      </span>
                    </div>
                    <div className="jy-pl-cfg-controls">
                      <div className="jy-pl-lvl-group" role="group" aria-label={t(sub.shortFa, sub.shortEn)}>
                        {(['weak', 'mid', 'strong'] as const).map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            className="jy-pl-lvl-btn"
                            aria-pressed={config.subjectLevels[sub.id] === lvl}
                            onClick={() => setLevel(sub.id, lvl)}
                          >
                            {lvl === 'weak'
                              ? t('ضعیف', 'Weak')
                              : lvl === 'mid'
                              ? t('متوسط', 'Mid')
                              : t('قوی', 'Strong')}
                          </button>
                        ))}
                      </div>
                      <label className="jy-pl-tgt">
                        <span>{t('هدف', 'Target')}</span>
                        <input
                          type="number"
                          aria-label={t(`هدف ${sub.shortFa}`, `${sub.shortEn} target`)}
                          min={0}
                          max={100}
                          value={config.targetPercents[sub.id]}
                          onChange={(e) => setTargetPct(sub.id, Number(e.target.value))}
                        />
                        <span aria-hidden="true">%</span>
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {plan.catchUp && (
        <section className="jy-pl-catchup" role="status" data-testid="planner-catchup-banner">
          <div className="jy-pl-catchup-row">
            <span className="jy-pl-catchup-badge" aria-hidden="true">
              <TriangleAlert size={19} />
            </span>
            <div className="jy-pl-catchup-body">
              <div className="jy-pl-catchup-head">
                <strong>{t('برنامهٔ جبران روزهای ازدست‌رفته', 'Missed-day catch-up plan')}</strong>
                <span className="jy-pl-catchup-metric">
                  +{n(plan.catchUp.extraMinutesPerDay)} {t('دقیقه در روز', 'min/day')}
                </span>
              </div>
              <p className="jy-pl-catchup-note">
                {isEn ? plan.catchUp.noteEn : plan.catchUp.noteFa}
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="jy-pl-scenery">
        <PlannerBridge />
        <div className="jy-pl-today">
          <time dateTime={plan.weekPlan[0].date}>
            <CalendarRange size={18} aria-hidden="true" />
            {dayLabel(plan.weekPlan[0].date)}
          </time>
          <h2>{plan.isTodayFree ? t('امروز استراحت کن', 'Today is a rest day') :
            t(`امروز ${fmtMins(todayTotalMinutes)} مطالعه`, `${fmtMins(todayTotalMinutes)} of study today`)}</h2>
          <p className="text-center">
            {plan.isTodayFree ? t('امروز مطالعه‌ای توی برنامه‌ات نیست.', 'No study scheduled today.') :
              plan.todayBlocks.map((b, idx) => (
                <React.Fragment key={b.id + idx}>
                  {idx > 0 && ' · '}<bdi>{t(b.titleFa, b.titleEn)}</bdi>
                </React.Fragment>
              ))}
          </p>
          <button type="button" className="jy-pl-start" onClick={onOpenFocus}>
            <Play size={17} fill="currentColor" aria-hidden="true" />
            {t('شروع تمرکز', 'Start focus session')}
          </button>
        </div>
      </section>

      <div className="jy-pl-layout">
        <section className="jy-panel jy-pl-week">
          <div className="jy-pl-heading">
            <h2 className="jy-pl-h2">
              <CalendarRange size={21} className="jy-pl-icon-accent" aria-hidden="true" />
              {t('برنامهٔ هفتگی', 'Week ahead')}
            </h2>
            <span className="jy-pl-week-summary">
              {n(plan.activeDaysPerWeek)} {t('روز مطالعه', 'study days')} · {n(7 - plan.activeDaysPerWeek)} {t('روز استراحت', 'off')}
            </span>
          </div>
          <div className="jy-pl-calendar" role="group" aria-label={t('انتخاب روز', 'Select day')}>
            {plan.weekPlan.map((day, idx) => (
              <button key={day.date} type="button" className="jy-pl-tile"
                aria-pressed={idx === selectedDayIdx} aria-current={idx === 0 ? 'date' : undefined}
                aria-label={`${dayLabel(day.date)} · ${fmtCompactHours(day.totalMinutes)}`}
                onClick={() => setSelectedDayIdx(idx)}>
                <span>{idx === 0 ? t('امروز', 'Today') : t(WEEKDAY_SHORT_FA[day.weekday], WEEKDAY_SHORT_EN[day.weekday])}</span>
                <strong>{n(Number(isEn ? day.date.slice(-2) : jalaliDate(day.date).slice(-2)))}</strong>
                {day.isFreeDay ? <Coffee size={15} aria-hidden="true" /> : (
                  <span className="jy-pl-mix" aria-hidden="true">
                    {day.blocks.map((b, i) => <i key={i} style={{ flex: b.minutes, background: blockAccent(b) }} />)}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="jy-pl-heading jy-pl-selected" aria-live="polite">
            <h3>{dayLabel(selectedDay.date)}</h3>
            <span><Clock size={16} aria-hidden="true" />{selectedDay.isFreeDay ? t('استراحت', 'Day off') : fmtMins(selectedDay.totalMinutes)}</span>
          </div>
          {selectedDay.isFreeDay ? (
            <div className="jy-pl-rest">
              <Coffee size={38} aria-hidden="true" />
              <strong>{t('این روز برای استراحته', 'Give yourself a break')}</strong>
              {selectedDay.blocks.length > 0 ? (
                <button type="button" className="jy-pl-btn" onClick={onOpenReview}>
                  <RotateCcw size={16} aria-hidden="true" />
                  {t('مرور اختیاری', 'Optional review')} · {fmtMins(selectedDay.blocks[0].minutes)}
                </button>
              ) : (
                <p className="text-center">{t('برای دیدن درس‌ها، یک روز مطالعه رو انتخاب کن.', 'Select a study day to see your sessions.')}</p>
              )}
            </div>
          ) : (
            <>
              <div className="jy-pl-day-share" aria-hidden="true">
                {selectedDay.blocks.map((b, idx) => <i key={idx} style={{ flex: b.minutes, background: blockAccent(b) }} />)}
              </div>
              <ol className="jy-pl-agenda">
                {selectedDay.blocks.map((b, idx) => {
                  const subject = b.kind === 'study' && b.subjectId !== 'review' ? b.subjectId : null;
                  const Icon = subject ? SUBJECT_ICONS[subject] : b.kind === 'mistakes' ? RotateCcw : Flag;
                  const title = t(b.titleFa, b.titleEn);
                  return (
                    <li key={b.id + idx} style={{ '--subject': blockAccent(b) } as React.CSSProperties}>
                      <span className="jy-pl-symbol" aria-hidden="true"><Icon size={23} /></span>
                      <div className="jy-pl-lesson">
                        <strong><bdi>{title}</bdi></strong>
                        <span>
                          {fmtMins(b.minutes)}
                          {b.coefficient != null && ` · ${t('ضریب', 'Weight')} ${n(b.coefficient)}`}
                        </span>
                        <small>{percent(Math.round(b.minutes * 100 / selectedDay.totalMinutes))} {t('از زمان مطالعه', 'of study time')}</small>
                      </div>
                      <div className="jy-pl-actions">
                        {subject && onOpenSubjectRoadmap && (
                          <button type="button" className="jy-pl-btn" data-testid={`planner-block-roadmap-${subject}`}
                            aria-label={t(`مسیر ${title}`, `${title} roadmap`)} onClick={() => onOpenSubjectRoadmap(subject)}>
                            <Map size={16} aria-hidden="true" />{t('مسیر', 'Steps')}
                          </button>
                        )}
                        <button type="button" className="jy-pl-btn primary" onClick={() => launchBlockAction(b)}
                          aria-label={t(`شروع ${title}`, `Start ${title}`)}>
                          {subject ? t('شروع تست', 'Practice') : b.kind === 'mistakes' ? t('رفع اشتباه', 'Retry') : t('مرور', 'Review')}
                          <ArrowIcon size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </section>

        <aside className="jy-pl-aside">
          {(!showSettings || p.examDate) && (
            <section className="jy-panel jy-pl-exam">
              <h2 className="jy-pl-h2-sm">
                <CalendarClock className="jy-pl-icon-accent" size={20} aria-hidden="true" />
                {t('تا روز کنکور', 'Exam countdown')}
              </h2>
              {plan.daysRemaining !== null && p.examDate ? (
                <div className="jy-pl-heading">
                  <div>
                    <strong>{n(plan.daysRemaining)} {t('روز', 'days')}</strong>
                    <p className="jy-pl-sub">{n(plan.totalStudyHoursRemaining ?? 0)} {t('ساعت مطالعه', 'study hours')}</p>
                  </div>
                  <button className="jy-pl-btn" type="button" onClick={openSettingsAndFocusDate}
                    aria-label={t('ویرایش تاریخ کنکور', 'Edit exam date')}>
                    <bdi dir="ltr">{fmtDate(p.examDate)}</bdi><Pencil size={15} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <>
                  <p className="jy-pl-sub">{t('تاریخ شمسی آزمون رو ثبت کن تا نقشهٔ راهت آماده بشه.', 'Enter the Persian exam date to build your roadmap.')}</p>
                  {dateField(false)}
                </>
              )}
            </section>
          )}
          <section className="jy-panel jy-pl-allocation">
            <h2 className="jy-pl-h2-sm">
              <Target size={20} className="jy-pl-icon-accent" aria-hidden="true" />
              {t('سهم هفتگی درس‌ها', 'Weekly targets')}
            </h2>
            <div className="jy-pl-chart">
              <div className="jy-pl-ring" style={{ backgroundImage: segments.length ? `conic-gradient(${segments.join(', ')})` : undefined }}>
                <div><strong>{n(weeklyHours)}</strong>{t('ساعت', 'hours')}</div>
              </div>
              <div className="jy-pl-legend" role="group" aria-label={t('انتخاب درس', 'Select subject')}>
                {plan.priorities.map((item) => (
                  <button type="button" key={item.id} aria-pressed={priority.id === item.id}
                    onClick={() => setPriorityId(item.id)}>
                    <i style={{ backgroundColor: item.excluded ? 'var(--sub)' : SUBJECT_ACCENT[item.id] }} aria-hidden="true" />
                    <span>{t(item.shortFa, item.shortEn)}</span>
                    <bdi>{percent(item.sharePercent)}</bdi>
                  </button>
                ))}
              </div>
            </div>
            <div className="jy-pl-focus" aria-live="polite">
              <div className="jy-pl-heading">
                <strong>{t(priority.shortFa, priority.shortEn)}</strong>
                <span>{priority.excluded ? t('خارج از گرایش', 'Excluded') : fmtMins(priority.weeklyMinutes)}</span>
              </div>
              {!priority.excluded && (
                <>
                  <p className="jy-pl-sub">
                    {t('ضریب', 'Weight')} {n(priority.coefficient)} · {priority.usedRealData ? t('عملکرد', 'Score') : t('برآورد', 'Estimate')} {percent(priority.currentEstimate)} · {t('هدف', 'Goal')} {percent(priority.targetPercent)}
                  </p>
                  <div className="jy-pl-actions">
                    {onOpenSubjectRoadmap && (
                      <button type="button" className="jy-pl-btn" data-testid={`planner-prio-roadmap-${priority.id}`}
                        onClick={() => onOpenSubjectRoadmap(priority.id)}>
                        <Map size={16} aria-hidden="true" />{t('مسیر درس', 'Steps')}
                      </button>
                    )}
                    {onOpenReverse && (
                      <button type="button" className="jy-pl-btn" data-testid={`planner-prio-reverse-${priority.id}`}
                        onClick={() => onOpenReverse(mapArshadSubjectToReverse(priority.id).gamesLink)}>
                        <Gamepad2 size={17} aria-hidden="true" />{t('بازی بی‌قلم', 'Memory game')}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </section>
        </aside>
      </div>

      {plan.milestones.length > 0 && (
        <section className="jy-panel">
          <div className="jy-pl-section-head compact">
            <div>
              <h2 className="jy-pl-h2-sm">
                <Compass size={19} className="jy-pl-icon-accent" aria-hidden="true" />
                <span>{t('نقشهٔ راه تا روز کنکور', 'Roadmap to exam day')}</span>
              </h2>
              <p className="jy-pl-sub">
                {t(
                  'برنامهٔ مطالعه و مرور بر اساس فرصت باقی‌مانده تا آزمون',
                  'Study and review phases based on the time left until your exam.'
                )}
              </p>
            </div>
          </div>

          <div className="jy-pl-phase-bar" aria-hidden="true">
            {plan.milestones.map((ms, i) => (
              <span
                key={ms.id}
                className={`jy-pl-phase-seg phase-${i + 1}`}
                style={{ flex: ms.days }}
              />
            ))}
          </div>
          <ol className="jy-pl-timeline">
            {plan.milestones.map((ms, idx) => (
              <li className={`jy-pl-ms-item ${idx === 0 ? 'active' : ''}`} key={ms.id}>
                <span className="jy-pl-ms-step" aria-hidden="true">
                  {n(idx + 1)}
                </span>
                <div className="jy-pl-ms-body">
                  <div className="jy-pl-ms-head">
                    <strong>{isEn ? ms.titleEn : ms.titleFa}</strong>
                    <span className="jy-pl-ms-dur">
                      <span>{n(ms.days)} {t('روز', 'd')}</span>
                      <span className="jy-pl-sep" aria-hidden="true">|</span>
                      <span>{n(ms.studyHours)} {t('ساعت', 'h')}</span>
                    </span>
                  </div>
                  <p className="jy-pl-ms-dates">
                    <bdi dir="ltr">
                      {fmtDate(ms.startDate)} → {fmtDate(ms.endDate)}
                    </bdi>
                  </p>
                  <p className="jy-pl-ms-focus">{isEn ? ms.focusEn : ms.focusFa}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
};
