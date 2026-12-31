import { z } from 'zod';
import {
  ARSHAD_1264_SUBDISCIPLINES,
  ARSHAD_1264_SUBJECTS,
  type ArshadSubjectId,
} from '../../data/arshad/arshad_1264_exams';
import { getSafe, saveValidatedJson } from '../../platform/storage/safe_storage';
import { journeyKey } from '../../platform/storage/journey_sync_store';
import { buildProfileAnalytics } from './profile_analytics';
import type { Progress } from './progress_state';
import { addDays, today } from './scheduler';
import type { MasteryNotebookStore } from './study_records';
import { daysToExam } from './today';

export type SubjectSelfLevel = 'weak' | 'mid' | 'strong';
export type SubdisciplineId =
  | 'structures'
  | 'earthquake'
  | 'geotechnical'
  | 'road'
  | 'water'
  | 'construction_mgmt'
  | 'transport_traffic';

export const PLANNER_STORAGE_KEY = 'omran_journey_planner_v1';

const SubjectLevelSchema = z.enum(['weak', 'mid', 'strong']);
const SubjectLevelsSchema = z.object({
  english: SubjectLevelSchema,
  math: SubjectLevelSchema,
  solids: SubjectLevelSchema,
  geotech: SubjectLevelSchema,
  fluids: SubjectLevelSchema,
  design: SubjectLevelSchema,
});
const TargetPercentsSchema = z.object({
  english: z.number().min(0).max(100),
  math: z.number().min(0).max(100),
  solids: z.number().min(0).max(100),
  geotech: z.number().min(0).max(100),
  fluids: z.number().min(0).max(100),
  design: z.number().min(0).max(100),
});

export const PlannerConfigSchema = z.object({
  version: z.literal(1),
  subdisciplineId: z.enum([
    'structures',
    'earthquake',
    'geotechnical',
    'road',
    'water',
    'construction_mgmt',
    'transport_traffic',
  ]),
  dailyHours: z.number().min(0.5).max(12),
  freeWeekdays: z.array(z.number().int().min(0).max(6)).max(6),
  subjectLevels: SubjectLevelsSchema,
  targetPercents: TargetPercentsSchema,
  missedDays: z.number().int().min(0).max(30),
});

export type PlannerConfig = z.infer<typeof PlannerConfigSchema>;

export function defaultPlannerConfig(specialty?: Progress['specialty']): PlannerConfig {
  const mapped: SubdisciplineId =
    specialty === 'soil'
      ? 'geotechnical'
      : specialty === 'water'
      ? 'water'
      : specialty === 'transport'
      ? 'road'
      : specialty === 'management'
      ? 'construction_mgmt'
      : 'structures';

  return {
    version: 1,
    subdisciplineId: mapped,
    dailyHours: 3,
    freeWeekdays: [5], // Friday default rest day in Iran (editable)
    subjectLevels: {
      english: 'mid',
      math: 'mid',
      solids: 'mid',
      geotech: 'mid',
      fluids: 'mid',
      design: 'mid',
    },
    targetPercents: {
      english: 50,
      math: 55,
      solids: 65,
      geotech: 60,
      fluids: 55,
      design: 65,
    },
    missedDays: 0,
  };
}

export function plannerStorageKey(owner?: string | null): string {
  return journeyKey(PLANNER_STORAGE_KEY, owner);
}

export function readPlannerConfig(owner?: string | null, specialty?: Progress['specialty']): PlannerConfig {
  const fallback = defaultPlannerConfig(specialty);
  const rawStr =
    getSafe(plannerStorageKey(owner)) ??
    (owner ? getSafe(`${PLANNER_STORAGE_KEY}:${owner}`) : null);
  if (!rawStr) return fallback;
  try {
    const parsed = PlannerConfigSchema.safeParse(JSON.parse(rawStr));
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

export function savePlannerConfig(config: PlannerConfig, owner?: string | null): boolean {
  const parsed = PlannerConfigSchema.safeParse(config);
  if (!parsed.success) return false;
  return saveValidatedJson(plannerStorageKey(owner), parsed.data);
}

export interface PlannerSubjectPriority {
  id: ArshadSubjectId;
  shortFa: string;
  shortEn: string;
  coefficient: number;
  level: SubjectSelfLevel;
  currentEstimate: number;
  usedRealData: boolean;
  targetPercent: number;
  gap: number;
  priorityScore: number;
  sharePercent: number;
  weeklyMinutes: number;
  excluded: boolean;
}

export interface PlannerTodayBlock {
  id: string;
  subjectId: ArshadSubjectId | 'review';
  titleFa: string;
  titleEn: string;
  minutes: number;
  kind: 'study' | 'review' | 'mistakes';
  coefficient?: number;
}

export interface PlannerDayPlan {
  date: string;
  weekday: number;
  isFreeDay: boolean;
  totalMinutes: number;
  blocks: PlannerTodayBlock[];
}

export interface PlannerMilestone {
  id: 'foundation' | 'skills' | 'mocks' | 'final_review';
  titleFa: string;
  titleEn: string;
  startDate: string;
  endDate: string;
  days: number;
  studyHours: number;
  focusFa: string;
  focusEn: string;
}

export interface CatchUpPlan {
  missedDays: number;
  missedHours: number;
  spreadDays: number;
  extraMinutesPerDay: number;
  overloaded: boolean;
  noteFa: string;
  noteEn: string;
}

export interface SmartKonkoorPlan {
  subdiscipline: (typeof ARSHAD_1264_SUBDISCIPLINES)[number];
  daysRemaining: number | null;
  totalStudyHoursRemaining: number | null;
  activeDaysPerWeek: number;
  isTodayFree: boolean;
  priorities: PlannerSubjectPriority[];
  todayBlocks: PlannerTodayBlock[];
  weekPlan: PlannerDayPlan[];
  milestones: PlannerMilestone[];
  catchUp: CatchUpPlan | null;
  unresolvedMistakes: number;
}

const LEVEL_FACTOR: Record<SubjectSelfLevel, number> = {
  weak: 1.45,
  mid: 1.0,
  strong: 0.7,
};

const LEVEL_BASELINE: Record<SubjectSelfLevel, number> = {
  weak: 25,
  mid: 50,
  strong: 75,
};

function roundToFive(minutes: number): number {
  return Math.max(10, Math.round(minutes / 5) * 5);
}

function countActiveDaysBetween(startIso: string, totalDays: number, freeSet: Set<number>): number {
  let count = 0;
  for (let i = 0; i < totalDays; i++) {
    const dt = new Date(`${addDays(startIso, i)}T12:00:00Z`);
    if (!freeSet.has(dt.getUTCDay())) count += 1;
  }
  return count;
}

export function buildSmartKonkoorPlan(
  config: PlannerConfig,
  p: Progress,
  masteryStore: MasteryNotebookStore | undefined,
  now: Date,
  dueReviewCount = 0
): SmartKonkoorPlan {
  const subdiscipline =
    ARSHAD_1264_SUBDISCIPLINES.find((s) => s.id === config.subdisciplineId) ??
    ARSHAD_1264_SUBDISCIPLINES[0];

  const analytics = buildProfileAnalytics(p, masteryStore, now, '7d');
  const freeSet = new Set(config.freeWeekdays);
  const activeDaysPerWeek = Math.max(1, 7 - freeSet.size);
  const dailyMinutes = Math.round(config.dailyHours * 60);
  const weeklyStudyMinutes = dailyMinutes * activeDaysPerWeek;

  // 1. Compute documented coefficient × weakness gap priority scores
  const rawPriorities = ARSHAD_1264_SUBJECTS.map((meta) => {
    const coefficient = subdiscipline.weights[meta.id];
    const level = config.subjectLevels[meta.id];
    const real = analytics.subjects.find((s) => s.id === meta.id);
    const usedRealData = Boolean(real?.hasData && (real.avgPercent !== null || real.accuracy !== null));
    const currentEstimate = usedRealData
      ? Math.round((real!.avgPercent !== null ? real!.avgPercent : real!.accuracy!) * 10) / 10
      : LEVEL_BASELINE[level];
    const targetPercent = config.targetPercents[meta.id];
    const gap = Math.max(0, targetPercent - currentEstimate);
    const excluded = coefficient <= 0;
    const priorityScore = excluded
      ? 0
      : Math.round(coefficient * LEVEL_FACTOR[level] * (1 + gap / 100) * 100) / 100;
    return {
      id: meta.id,
      shortFa: meta.shortFa,
      shortEn: meta.shortEn,
      coefficient,
      level,
      currentEstimate,
      usedRealData,
      targetPercent,
      gap: Math.round(gap * 10) / 10,
      priorityScore,
      excluded,
    };
  });

  const totalScore = rawPriorities.reduce((sum, item) => sum + item.priorityScore, 0);
  const priorities: PlannerSubjectPriority[] = rawPriorities
    .map((item) => {
      const share = totalScore > 0 && !item.excluded ? item.priorityScore / totalScore : 0;
      return {
        ...item,
        sharePercent: Math.round(share * 100),
        weeklyMinutes: Math.round((weeklyStudyMinutes * share) / 5) * 5,
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore || b.coefficient - a.coefficient);

  const activeSubjects = priorities.filter((s) => !s.excluded);
  const unresolvedMistakes = analytics.unresolvedMistakes;

  // 2. Build 7-day rolling weekly schedule honoring free days
  const startIso = today(now);
  const buildDayBlocks = (dayOffset: number, isFreeDay: boolean): PlannerTodayBlock[] => {
    if (isFreeDay) {
      return dueReviewCount > 0
        ? [
            {
              id: `day_${dayOffset}_light_review`,
              subjectId: 'review',
              titleFa: 'استراحت · مرور اختیاری FSRS',
              titleEn: 'Rest day · Optional FSRS review',
              minutes: 15,
              kind: 'review',
            },
          ]
        : [];
    }

    const blocks: PlannerTodayBlock[] = [];
    let remaining = dailyMinutes;

    // Reserve a short review/mistake block when overdue items exist
    if (unresolvedMistakes > 0 && remaining >= 45) {
      const mins = Math.min(25, roundToFive(remaining * 0.2));
      blocks.push({
        id: `day_${dayOffset}_mistakes`,
        subjectId: 'review',
        titleFa: `رفع اشتباهات دفترچه (${unresolvedMistakes})`,
        titleEn: `Mistake notebook repair (${unresolvedMistakes})`,
        minutes: mins,
        kind: 'mistakes',
      });
      remaining -= mins;
    } else if (dueReviewCount > 0 && remaining >= 45) {
      const mins = Math.min(20, roundToFive(remaining * 0.15));
      blocks.push({
        id: `day_${dayOffset}_fsrs`,
        subjectId: 'review',
        titleFa: `مرور فاصله‌دار FSRS (${dueReviewCount})`,
        titleEn: `FSRS spaced review (${dueReviewCount})`,
        minutes: mins,
        kind: 'review',
      });
      remaining -= mins;
    }

    // Rotate 2–3 prioritized subjects per study day based on priority rank
    const pool = activeSubjects.length > 0 ? activeSubjects : priorities;
    const slotCount = remaining >= 150 ? 3 : remaining >= 70 ? 2 : 1;
    const picked: PlannerSubjectPriority[] = [];
    for (let i = 0; i < Math.min(slotCount, pool.length); i++) {
      // Keep top-priority subject recurring often while rotating secondary subjects
      const idx = i === 0 ? dayOffset % Math.min(2, pool.length) : (dayOffset + i) % pool.length;
      const candidate = pool[idx];
      if (!picked.some((x) => x.id === candidate.id)) picked.push(candidate);
      else picked.push(pool[(idx + 1) % pool.length]);
    }

    const pickedScore = picked.reduce((sum, s) => sum + Math.max(0.1, s.priorityScore), 0);
    picked.forEach((subj, idx) => {
      const isLast = idx === picked.length - 1;
      const mins = isLast
        ? Math.max(15, remaining)
        : Math.max(15, roundToFive((remaining * Math.max(0.1, subj.priorityScore)) / pickedScore));
      const actualMins = isLast ? mins : Math.min(mins, Math.max(15, remaining - 15 * (picked.length - 1 - idx)));
      remaining -= actualMins;
      blocks.push({
        id: `day_${dayOffset}_${subj.id}`,
        subjectId: subj.id,
        titleFa: subj.shortFa,
        titleEn: subj.shortEn,
        minutes: actualMins,
        kind: 'study',
        coefficient: subj.coefficient,
      });
    });

    return blocks;
  };

  const weekPlan: PlannerDayPlan[] = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(startIso, i);
    const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
    const isFreeDay = freeSet.has(weekday);
    const blocks = buildDayBlocks(i, isFreeDay);
    return {
      date,
      weekday,
      isFreeDay,
      totalMinutes: isFreeDay ? 0 : blocks.reduce((sum, b) => sum + b.minutes, 0),
      blocks,
    };
  });

  // 3. Milestones up to student's explicit exam date (never guesses a date!)
  const rawDays = daysToExam(p.examDate, now);
  const daysRemaining = rawDays !== null ? Math.max(0, rawDays) : null;
  let totalStudyHoursRemaining: number | null = null;
  const milestones: PlannerMilestone[] = [];

  if (daysRemaining !== null && daysRemaining > 0) {
    const activeTotal = countActiveDaysBetween(startIso, daysRemaining, freeSet);
    totalStudyHoursRemaining = Math.round(activeTotal * config.dailyHours * 10) / 10;

    const specs: Array<{
      id: PlannerMilestone['id'];
      ratio: number;
      titleFa: string;
      titleEn: string;
      focusFa: string;
      focusEn: string;
    }> = [
      {
        id: 'foundation',
        ratio: 0.3,
        titleFa: 'تثبیت پایه‌ها و پیش‌نیازها',
        titleEn: 'Foundation & prerequisites',
        focusFa: 'درس‌های پرتأثیر و رفع ضعف‌های پایه + مرور FSRS',
        focusEn: 'High-weight fundamentals, prerequisite repair & FSRS',
      },
      {
        id: 'skills',
        ratio: 0.35,
        titleFa: 'تست‌زنی هدفمند و مباحث پرتکرار',
        titleEn: 'Targeted drills & high-yield topics',
        focusFa: 'آرشیو ۱۳۹۴–۱۴۰۵ به تفکیک درس و مهندسی معکوس',
        focusEn: '1394–1405 topic sets & recurring exam patterns',
      },
      {
        id: 'mocks',
        ratio: 0.2,
        titleFa: 'آزمون‌های جامع زمان‌دار',
        titleEn: 'Full timed mock exams',
        focusFa: 'شبیه‌سازی شرایط واقعی با نمره منفی ۳:۱ و تحلیل زمان',
        focusEn: '3:1 negative-marking simulations & pacing review',
      },
      {
        id: 'final_review',
        ratio: 0.15,
        titleFa: 'جمع‌بندی نهایی و مرور دفترچه',
        titleEn: 'Final review & consolidation',
        focusFa: 'مرور فرمول‌ها، اشتباهات نشان‌دار و استراحت ذهنی',
        focusEn: 'Key formulas, flagged mistakes & recovery pace',
      },
    ];

    let cursor = 0;
    specs.forEach((sp, idx) => {
      const len =
        idx === specs.length - 1
          ? Math.max(1, daysRemaining - cursor)
          : Math.max(1, Math.round(daysRemaining * sp.ratio));
      if (cursor >= daysRemaining) return;
      const clampedLen = Math.min(len, daysRemaining - cursor);
      const sDate = addDays(startIso, cursor);
      const eDate = addDays(startIso, cursor + clampedLen - 1);
      const activeInPhase = countActiveDaysBetween(sDate, clampedLen, freeSet);
      milestones.push({
        id: sp.id,
        titleFa: sp.titleFa,
        titleEn: sp.titleEn,
        startDate: sDate,
        endDate: eDate,
        days: clampedLen,
        studyHours: Math.round(activeInPhase * config.dailyHours * 10) / 10,
        focusFa: sp.focusFa,
        focusEn: sp.focusEn,
      });
      cursor += clampedLen;
    });
  }

  // 4. Burnout-safe missed-day catch-up calculator
  let catchUp: CatchUpPlan | null = null;
  if (config.missedDays > 0) {
    const missedHours = Math.round(config.missedDays * config.dailyHours * 10) / 10;
    const spreadWindow = daysRemaining !== null ? Math.min(14, Math.max(3, daysRemaining)) : 14;
    const activeSpread = Math.max(1, countActiveDaysBetween(startIso, spreadWindow, freeSet));
    const rawExtra = Math.ceil((missedHours * 60) / activeSpread / 5) * 5;
    const overloaded = rawExtra > 90;
    const cappedExtra = Math.min(90, rawExtra);
    catchUp = {
      missedDays: config.missedDays,
      missedHours,
      spreadDays: activeSpread,
      extraMinutesPerDay: cappedExtra,
      overloaded,
      noteFa: overloaded
        ? `حجم جبرانی زیاد است. برای جلوگیری از فرسودگی حداکثر ۹۰ دقیقه به هر روز اضافه کن و مباحث کم‌ضریب را سبک‌تر بخوان.`
        : `${missedHours} ساعت عقب‌ماندگی را در ${activeSpread} روز کاری آینده با روزی ${cappedExtra} دقیقه اضافه جبران کن.`,
      noteEn: overloaded
        ? `Catch-up load is high. Cap extra study at 90 min/day to avoid burnout and trim low-coefficient topics.`
        : `Spread ${missedHours} missed hours over your next ${activeSpread} study days (+${cappedExtra} min/day).`,
    };
  }

  return {
    subdiscipline,
    daysRemaining,
    totalStudyHoursRemaining,
    activeDaysPerWeek,
    isTodayFree: weekPlan[0]?.isFreeDay ?? false,
    priorities,
    todayBlocks: weekPlan[0]?.blocks ?? [],
    weekPlan,
    milestones,
    catchUp,
    unresolvedMistakes,
  };
}
