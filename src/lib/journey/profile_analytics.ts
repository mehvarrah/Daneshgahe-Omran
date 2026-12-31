import { ARSHAD_1264_SUBJECTS, type ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import { PLACEMENT_SKILL_DOMAINS, type MasteryLevelId } from '../../data/journey/journey_mastery_catalog';
import { computeSkillMastery, type SkillMasterySummary } from './mastery_engine';
import type { Progress } from './progress_state';
import { addDays, today } from './scheduler';
import type { MasteryNotebookStore } from './study_records';

export type AnalyticsRange = '7d' | '30d';

export interface ActivityRingMetric {
  id: 'goal' | 'focus' | 'consistency';
  color: string;
  current: number;
  target: number;
  ratio: number; // clamped 0..1 for SVG arc
  percent: number; // rounded 0..100+
}

export interface StudyDayBucket {
  date: string;
  answers: number;
  correct: number;
  milliseconds: number;
  minutes: number;
  accuracy: number | null;
}

export interface CalendarCell {
  date: string;
  minutes: number;
  answers: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface SubjectPerformance {
  id: ArshadSubjectId;
  shortFa: string;
  shortEn: string;
  color: string;
  answers: number;
  correct: number;
  accuracy: number | null;
  examAttempts: number;
  avgPercent: number | null;
  focusMinutes: number;
  hasData: boolean;
}

export interface ExamTrendPoint {
  id: string;
  year: number;
  completedAt: string;
  scopeSubjectId: 'all' | ArshadSubjectId;
  overallPercent: number;
  correct: number;
  wrong: number;
  blank: number;
}

export interface SkillLevelRow {
  skillId: string;
  labelFa: string;
  labelEn: string;
  level: MasteryLevelId;
  rank: number;
  summary: SkillMasterySummary;
}

export interface ProfileSuggestion {
  id: string;
  priority: number;
  action: 'review' | 'mistakes' | 'placement' | 'focus' | 'exam' | 'roadmap';
  titleFa: string;
  titleEn: string;
  detailFa: string;
  detailEn: string;
}

export interface ProfileAnalyticsReport {
  range: AnalyticsRange;
  rings: readonly [ActivityRingMetric, ActivityRingMetric, ActivityRingMetric];
  series: StudyDayBucket[];
  totalMinutes: number;
  totalAnswers: number;
  overallAccuracy: number | null;
  activeDays: number;
  calendar: CalendarCell[]; // 28 days oldest -> newest
  subjects: SubjectPerformance[];
  examTrend: ExamTrendPoint[];
  skills: SkillLevelRow[];
  masteryCounts: Record<MasteryLevelId, number>;
  strengths: SubjectPerformance[];
  weaknesses: SubjectPerformance[];
  suggestions: ProfileSuggestion[];
  unresolvedMistakes: number;
}

const SUBJECT_COLORS: Record<ArshadSubjectId, string> = {
  english: '#9161e9',
  math: '#0864db',
  solids: '#00977d',
  geotech: '#f57b21',
  fluids: '#0ea5c6',
  design: '#ea4b7f',
};

export function inferSubjectFromMission(missionId: string): ArshadSubjectId | null {
  const konkoor = /^k\d{4}_(english|math|solids|geotech|fluids|design)$/.exec(missionId);
  if (konkoor) return konkoor[1] as ArshadSubjectId;
  if (/^(f13_|eng|vocab)/.test(missionId)) return 'english';
  if (/^(f12_|math)/.test(missionId)) return 'math';
  if (/^(f3_|pressure|soil|geotech)/.test(missionId)) return 'geotech';
  if (/^(f8_|flow|fluid|hydraul)/.test(missionId)) return 'fluids';
  if (/^(f4_|f5_|f6_|f7_|f10_|materials|steel|concrete|road|highway|handover)/.test(missionId)) {
    return 'design';
  }
  if (/^(f1_|f2_|moment|volume|reaction|stress|strain|bending|statics|beam)/.test(missionId)) {
    return 'solids';
  }
  return null;
}

function collectDailyBuckets(p: Progress, now: Date, dayCount: number): StudyDayBucket[] {
  const days: StudyDayBucket[] = Array.from({ length: dayCount }, (_, i) => ({
    date: addDays(today(now), i - (dayCount - 1)),
    answers: 0,
    correct: 0,
    milliseconds: 0,
    minutes: 0,
    accuracy: null,
  }));
  const byDay = new Map(days.map((d) => [d.date, d]));
  const ranges: [number, number][] = [];

  const addEvent = (timestamp: string, elapsedMs: number, answers: number, correct: number) => {
    const dt = new Date(timestamp);
    if (!Number.isFinite(dt.getTime()) || dt > now) return;
    const bucket = byDay.get(today(dt));
    if (!bucket) return;
    bucket.answers += answers;
    bucket.correct += correct;
    if (elapsedMs > 0) ranges.push([dt.getTime() - elapsedMs, dt.getTime()]);
  };

  for (const e of p.study?.notebook?.evidence ?? []) {
    addEvent(e.answeredAt, e.elapsedMs, 1, Number(e.ok));
  }
  for (const h of p.study?.history ?? []) {
    addEvent(h.completedAt, h.elapsedSeconds * 1000, h.correct + h.wrong, h.correct);
  }
  for (const m of p.study?.mockHistory ?? []) {
    addEvent(m.completedAt, m.elapsedSeconds * 1000, m.correct + m.wrong, m.correct);
  }
  for (const f of p.study?.focus ?? []) {
    if (f.kind === 'work') ranges.push(...f.spans);
  }

  // Merge overlapping intervals per local calendar day so focus + solving never double-counts.
  ranges.sort(([a], [b]) => a - b);
  for (const day of days) {
    let cursor = Date.parse(day.date + 'T00:00:00');
    const end = Math.min(now.getTime(), Date.parse(addDays(day.date, 1) + 'T00:00:00'));
    for (const [a, b] of ranges) {
      if (a >= end) break;
      day.milliseconds += Math.max(0, Math.min(b, end) - Math.max(cursor, a));
      cursor = Math.max(cursor, b);
    }
    day.minutes = Math.round(day.milliseconds / 60_000);
    day.accuracy = day.answers > 0 ? Math.round((day.correct / day.answers) * 100) : null;
  }
  return days;
}

function heatLevel(minutes: number, answers: number): 0 | 1 | 2 | 3 | 4 {
  const score = Math.max(minutes, answers * 4);
  if (score <= 0) return 0;
  if (score < 15) return 1;
  if (score < 35) return 2;
  if (score < 60) return 3;
  return 4;
}

function effectiveMasteryStore(p: Progress, external?: MasteryNotebookStore): MasteryNotebookStore {
  if (p.study?.notebook && external) {
    const ev = new Map([...external.evidence, ...p.study.notebook.evidence].map((e) => [e.id, e]));
    const ms = new Map([...external.mistakes, ...p.study.notebook.mistakes].map((m) => [m.id, m]));
    return {
      version: 1,
      evidence: [...ev.values()],
      mistakes: [...ms.values()],
      lastPlacementAt: p.study.notebook.lastPlacementAt ?? external.lastPlacementAt,
    };
  }
  return p.study?.notebook ?? external ?? { version: 1, evidence: [], mistakes: [] };
}

export function buildProfileAnalytics(
  p: Progress,
  masteryStore: MasteryNotebookStore | undefined,
  now: Date,
  range: AnalyticsRange = '7d'
): ProfileAnalyticsReport {
  const store = effectiveMasteryStore(p, masteryStore);
  const all30 = collectDailyBuckets(p, now, 30);
  const last7 = all30.slice(-7);
  const series = range === '7d' ? last7 : all30;
  const calendar: CalendarCell[] = all30.slice(-28).map((d) => ({
    date: d.date,
    minutes: d.minutes,
    answers: d.answers,
    level: heatLevel(d.minutes, d.answers),
  }));

  const todayIso = today(now);
  const todayBucket = last7[last7.length - 1];
  const dailyAnswers = p.day === todayIso ? Math.max(p.daily, todayBucket?.answers ?? 0) : todayBucket?.answers ?? 0;
  const dailyFocusMinutes = todayBucket?.minutes ?? 0;
  const focusTargetMinutes = Math.max(15, p.target * 8);
  const activeWeekDays = last7.filter((d) => d.answers > 0 || d.minutes > 0).length;

  const makeRing = (
    id: ActivityRingMetric['id'],
    color: string,
    current: number,
    target: number
  ): ActivityRingMetric => {
    const safeTarget = Math.max(1, target);
    const raw = current / safeTarget;
    return {
      id,
      color,
      current,
      target: safeTarget,
      ratio: Math.max(0, Math.min(1, raw)),
      percent: Math.round(raw * 100),
    };
  };

  const rings: readonly [ActivityRingMetric, ActivityRingMetric, ActivityRingMetric] = [
    makeRing('goal', '#0864db', dailyAnswers, p.target),
    makeRing('focus', '#16b89a', dailyFocusMinutes, focusTargetMinutes),
    makeRing('consistency', '#f57b21', activeWeekDays, 7),
  ];

  const totalMinutes = series.reduce((sum, d) => sum + d.minutes, 0);
  const totalAnswers = series.reduce((sum, d) => sum + d.answers, 0);
  const totalCorrect = series.reduce((sum, d) => sum + d.correct, 0);
  const activeDays = series.filter((d) => d.answers > 0 || d.minutes > 0).length;
  const overallAccuracy = totalAnswers > 0 ? Math.round((totalCorrect / totalAnswers) * 100) : null;

  // Per-subject breakdown strictly from real recorded evidence, mission records, and exam history.
  const subAccum = new Map<
    ArshadSubjectId,
    { answers: number; correct: number; ms: number; examSum: number; examCount: number }
  >(
    ARSHAD_1264_SUBJECTS.map((s) => [
      s.id,
      { answers: 0, correct: 0, ms: 0, examSum: 0, examCount: 0 },
    ])
  );

  for (const e of store.evidence) {
    const sid = inferSubjectFromMission(e.missionId);
    if (!sid) continue;
    const acc = subAccum.get(sid)!;
    acc.answers += 1;
    acc.correct += Number(e.ok);
    acc.ms += Math.max(0, e.elapsedMs);
  }

  // Include legacy/FSRS record accuracy only for missions not already represented in evidence.
  const evidenceMissions = new Set(store.evidence.map((e) => e.missionId));
  for (const [key, rec] of Object.entries(p.records)) {
    const missionId = key.split('.')[0] ?? '';
    if (evidenceMissions.has(missionId)) continue;
    const sid = inferSubjectFromMission(missionId);
    if (!sid || (!rec.passed && !rec.missed)) continue;
    const acc = subAccum.get(sid)!;
    acc.answers += 1;
    acc.correct += Number(rec.passed && !rec.missed);
  }

  for (const h of p.study?.history ?? []) {
    for (const [sid, pct] of Object.entries(h.subjectPercents)) {
      if (typeof pct !== 'number') continue;
      const acc = subAccum.get(sid as ArshadSubjectId);
      if (!acc) continue;
      acc.examSum += pct;
      acc.examCount += 1;
    }
  }
  for (const m of p.study?.mockHistory ?? []) {
    for (const [sid, pct] of Object.entries(m.subjectPercents)) {
      if (typeof pct !== 'number') continue;
      const acc = subAccum.get(sid as ArshadSubjectId);
      if (!acc) continue;
      acc.examSum += pct;
      acc.examCount += 1;
    }
  }

  const subjects: SubjectPerformance[] = ARSHAD_1264_SUBJECTS.map((meta) => {
    const acc = subAccum.get(meta.id)!;
    const accuracy = acc.answers > 0 ? Math.round((acc.correct / acc.answers) * 100) : null;
    const avgPercent = acc.examCount > 0 ? Math.round((acc.examSum / acc.examCount) * 10) / 10 : null;
    const focusMinutes = Math.round(acc.ms / 60_000);
    return {
      id: meta.id,
      shortFa: meta.shortFa,
      shortEn: meta.shortEn,
      color: SUBJECT_COLORS[meta.id],
      answers: acc.answers,
      correct: acc.correct,
      accuracy,
      examAttempts: acc.examCount,
      avgPercent,
      focusMinutes,
      hasData: acc.answers > 0 || acc.examCount > 0,
    };
  });

  const combinedExamPoints: ExamTrendPoint[] = [
    ...(p.study?.history ?? []).map((h) => ({
      id: h.id,
      year: h.year,
      completedAt: h.completedAt,
      scopeSubjectId: h.scopeSubjectId,
      overallPercent: h.overallPercent,
      correct: h.correct,
      wrong: h.wrong,
      blank: h.blank,
    })),
    ...(p.study?.mockHistory ?? []).map((m) => ({
      id: m.id,
      year: 1405,
      completedAt: m.completedAt,
      scopeSubjectId: m.focusSubjectId,
      overallPercent: m.overallPercent,
      correct: m.correct,
      wrong: m.wrong,
      blank: m.blank,
    })),
  ];

  const examTrend: ExamTrendPoint[] = combinedExamPoints
    .sort((a, b) => a.completedAt.localeCompare(b.completedAt))
    .slice(-12);

  // 5-level scientific mastery counts via existing computeSkillMastery (never XP-based).
  const masteryCounts: Record<MasteryLevelId, number> = {
    needs_assessment: 0,
    familiarity: 0,
    conceptual: 0,
    problem_solving: 0,
    engineering_application: 0,
    durable_mastery: 0,
  };
  const skills: SkillLevelRow[] = PLACEMENT_SKILL_DOMAINS.map((domain) => {
    const summary = computeSkillMastery(domain, p, store, now);
    masteryCounts[summary.level] += 1;
    return {
      skillId: domain.skillId,
      labelFa: domain.title[0],
      labelEn: domain.title[1],
      level: summary.level,
      rank: summary.rank,
      summary,
    };
  });

  // Strengths & weaknesses require real evidence (>= 2 answers or >= 1 exam attempt).
  const scoredSubjects = subjects
    .filter((s) => s.answers >= 2 || s.examAttempts >= 1)
    .map((s) => ({
      subject: s,
      score: s.avgPercent !== null ? s.avgPercent : (s.accuracy ?? 0),
    }))
    .sort((a, b) => b.score - a.score);

  const strengths = scoredSubjects
    .filter((item) => item.score >= 60)
    .slice(0, 3)
    .map((item) => item.subject);
  const weaknesses = [...scoredSubjects]
    .reverse()
    .filter((item) => item.score < 60)
    .slice(0, 3)
    .map((item) => item.subject);

  const unresolvedMistakes = store.mistakes.filter((m) => !m.resolved).length;
  const suggestions: ProfileSuggestion[] = [];

  if (unresolvedMistakes > 0) {
    suggestions.push({
      id: 'repair_mistakes',
      priority: 1,
      action: 'mistakes',
      titleFa: `${unresolvedMistakes} اشتباه حل‌نشده را مرور کن`,
      titleEn: `Review ${unresolvedMistakes} open mistake${unresolvedMistakes > 1 ? 's' : ''}`,
      detailFa: 'رفع ریشه‌ای اشتباه‌ها بیشترین اثر را روی درصد خالص کنکور دارد.',
      detailEn: 'Fixing root causes gives the fastest lift to net exam percentage.',
    });
  }

  if (weaknesses.length > 0) {
    const topWeak = weaknesses[0];
    const metricLabelFa =
      topWeak.avgPercent !== null ? `${topWeak.avgPercent}٪ آزمون` : `${topWeak.accuracy}٪ تمرین`;
    const metricLabelEn =
      topWeak.avgPercent !== null ? `${topWeak.avgPercent}% exam` : `${topWeak.accuracy}% practice`;
    suggestions.push({
      id: `boost_${topWeak.id}`,
      priority: 2,
      action: 'exam',
      titleFa: `تقویت ${topWeak.shortFa} (${metricLabelFa})`,
      titleEn: `Strengthen ${topWeak.shortEn} (${metricLabelEn})`,
      detailFa: 'یک راند کوتاه تست و تحلیل پاسخ تشریحی برای این درس انجام بده.',
      detailEn: 'Run a focused question set with worked solutions for this subject.',
    });
  }

  if (activeWeekDays < 3) {
    suggestions.push({
      id: 'build_focus_habit',
      priority: 3,
      action: 'focus',
      titleFa: 'یک جلسهٔ تمرکز ۱۵ دقیقه‌ای شروع کن',
      titleEn: 'Start a 15-minute focus session',
      detailFa: 'تداوم کوتاه و روزانه از مطالعهٔ سنگین و پراکنده مؤثرتر است.',
      detailEn: 'Short daily sessions outperform rare marathon blocks.',
    });
  }

  if (store.evidence.length === 0 && Object.keys(p.records).length === 0) {
    suggestions.push({
      id: 'run_placement',
      priority: 1,
      action: 'placement',
      titleFa: 'تعیین سطح تطبیقی را بزن',
      titleEn: 'Take the adaptive placement',
      detailFa: 'برای نمایش دقیق نقاط قوت و ضعف و ساخت نمودارهای واقعی.',
      detailEn: 'Unlocks real strengths, weaknesses, and mastery level tracking.',
    });
  } else if (suggestions.length === 0) {
    suggestions.push({
      id: 'continue_roadmap',
      priority: 4,
      action: 'roadmap',
      titleFa: 'یک گام تازه در نقشه یادگیری بردار',
      titleEn: 'Advance one node on the roadmap',
      detailFa: 'روند فعلی تو پایدار است؛ برای تسلط پایدار سراغ مرور فاصله‌دار برو.',
      detailEn: 'Your pace is steady; keep spaced reviews going for durable mastery.',
    });
  }

  suggestions.sort((a, b) => a.priority - b.priority);

  return {
    range,
    rings,
    series,
    totalMinutes,
    totalAnswers,
    overallAccuracy,
    activeDays,
    calendar,
    subjects,
    examTrend,
    skills,
    masteryCounts,
    strengths,
    weaknesses,
    suggestions: suggestions.slice(0, 3),
    unresolvedMistakes,
  };
}
