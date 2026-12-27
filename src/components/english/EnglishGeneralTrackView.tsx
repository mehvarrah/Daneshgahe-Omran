import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Compass, Play } from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import type { CefrLevel, EnglishExercise, EnglishLesson } from '../../data/faculties/fac13/fac13_english_types';
import {
  FAC13_GENERAL_LESSONS,
  getGeneralLessonById,
} from '../../data/faculties/fac13/fac13_general_lessons';
import {
  EXERCISE_TYPE_LABELS,
  type ExerciseEvaluationResult,
} from '../../lib/english/english_exercise_engine';
import { EnglishLessonReader } from './EnglishLessonReader';
import { getBalancedTwoColSpan } from '../ui/UniversityUiPrimitives';

interface EnglishGeneralTrackViewProps {
  langMode: LangMode;
  activeLessonId: string | null;
  completedLessonIds: string[];
  recommendedLessonId?: string;
  favoriteTermIds: string[];
  accent: 'en-US' | 'en-GB';
  speechRate: number;
  onSelectLesson: (lessonId: string | null) => void;
  onExerciseOutcome: (exercise: EnglishExercise, result: ExerciseEvaluationResult) => void;
  onToggleSaveKeyWord: (termId: string, label: string, answer: string) => void;
  onCompleteLesson: (lesson: EnglishLesson) => void;
  onOpenCrossFaculty?: (facultyId: string) => void;
}

type CefrBandFilter = 'all' | 'foundation' | 'intermediate' | 'advanced';

const BAND_LEVELS: Record<Exclude<CefrBandFilter, 'all'>, CefrLevel[]> = {
  foundation: ['Pre-A1', 'A1', 'A2'],
  intermediate: ['B1', 'B2'],
  advanced: ['C1', 'C2'],
};

const BAND_TABS: { id: CefrBandFilter; fa: string; en: string }[] = [
  { id: 'all', fa: 'همه سطوح (۷ درس)', en: 'All Levels (7)' },
  { id: 'foundation', fa: 'پایه (Pre-A1 تا A2)', en: 'Foundation (Pre-A1–A2)' },
  { id: 'intermediate', fa: 'میانی (B1 و B2)', en: 'Intermediate (B1–B2)' },
  { id: 'advanced', fa: 'پیشرفته (C1 و C2)', en: 'Advanced (C1–C2)' },
];

export const EnglishGeneralTrackView: React.FC<EnglishGeneralTrackViewProps> = ({
  langMode,
  activeLessonId,
  completedLessonIds,
  recommendedLessonId,
  favoriteTermIds,
  accent,
  speechRate,
  onSelectLesson,
  onExerciseOutcome,
  onToggleSaveKeyWord,
  onCompleteLesson,
  onOpenCrossFaculty,
}) => {
  const isEnOnly = langMode === 'en';
  const [bandFilter, setBandFilter] = useState<CefrBandFilter>('all');

  const completedSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);
  const activeLesson = useMemo(
    () => (activeLessonId ? getGeneralLessonById(activeLessonId) : undefined),
    [activeLessonId]
  );

  const completedGeneralCount = useMemo(
    () => FAC13_GENERAL_LESSONS.filter((l) => completedSet.has(l.id)).length,
    [completedSet]
  );

  const visibleLessons = useMemo(() => {
    if (bandFilter === 'all') return FAC13_GENERAL_LESSONS;
    const allowed = BAND_LEVELS[bandFilter];
    return FAC13_GENERAL_LESSONS.filter((l) => allowed.includes(l.cefrLevel));
  }, [bandFilter]);

  if (activeLesson) {
    return (
      <EnglishLessonReader
        key={activeLesson.id}
        lesson={activeLesson}
        langMode={langMode}
        accent={accent}
        speechRate={speechRate}
        isCompleted={completedSet.has(activeLesson.id)}
        favoriteTermIds={favoriteTermIds}
        onBack={() => onSelectLesson(null)}
        onSelectLesson={(nextId) => onSelectLesson(nextId)}
        onExerciseOutcome={onExerciseOutcome}
        onToggleSaveKeyWord={onToggleSaveKeyWord}
        onCompleteLesson={onCompleteLesson}
        onOpenCrossFaculty={onOpenCrossFaculty}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Track Summary & Band Filter */}
      <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 flex-1 min-w-[260px]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
              <BookOpen className="w-4 h-4" />
              <span>
                {isEnOnly ? (
                  <>
                    General English Curriculum ·{' '}
                    <span dir="ltr" className="inline-block whitespace-nowrap">CEFR Pre-A1–C2</span>
                    {' · 16 Interactive Exercise Types'}
                  </>
                ) : (
                  <>
                    برنامه کامل انگلیسی عمومی از صفر تا پیشرفته ·{' '}
                    <span dir="ltr" className="inline-block whitespace-nowrap">Pre-A1</span>
                    {' تا '}
                    <span dir="ltr" className="inline-block whitespace-nowrap">C2</span>
                    {' · ۱۶ نوع تمرین تعاملی'}
                  </>
                )}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-slate-100">
              {isEnOnly
                ? 'Choose Any CEFR Level — Zero Locks, Step-by-Step Bilingual Study'
                : 'مسیر آموزش گام‌به‌گام انگلیسی عمومی با واژگان IPA، تمرین تعاملی و آزمون پایان درس'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEnOnly ? (
                'Each lesson includes structured explanations, US/UK pronunciation audio, IPA vocabulary cards linked to SM-2 spaced repetition, 5 interactive drills, a guided speaking self-check, and a 3-item quiz.'
              ) : (
                <>
                  هر درس شامل توضیح گام‌به‌گام، مثال‌های تلفظ‌دار، کارت‌های واژگان با آوانگاری{' '}
                  <span dir="ltr" className="inline-block whitespace-nowrap">IPA</span>
                  {' و ذخیره در مرور فاصله‌دار '}
                  <span dir="ltr" className="inline-block whitespace-nowrap">SM-2</span>
                  {'، ۵ تمرین تعاملی متنوع، گفتار هدایت‌شده و آزمون پایان درس است.'}
                </>
              )}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/80 dark:border-slate-800 px-4 py-3 text-center shrink-0">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {isEnOnly ? 'Completed Levels' : 'دروس تکمیل‌شده'}
            </div>
            <div
              dir="ltr"
              className="text-lg font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums"
            >
              {completedGeneralCount} / {FAC13_GENERAL_LESSONS.length}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0D1C29] w-fit">
          {BAND_TABS.map((tab) => {
            const active = bandFilter === tab.id;
            return (
              <button
 key={tab.id}
 type="button"
 onClick={() => setBandFilter(tab.id)}
 className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
 active
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
                {isEnOnly ? tab.en : tab.fa}
              </button>
            );
          })}
        </div>
      </div>

      {/* 7 CEFR Lesson Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleLessons.map((lesson, idx) => {
          const isDone = completedSet.has(lesson.id);
          const isRecommended = recommendedLessonId === lesson.id;
          const uniqueExerciseTypes = Array.from(
            new Set(lesson.exercises.map((e) => e.type))
          );

          return (
            <article
              key={lesson.id}
              className={`bg-white dark:bg-[#122333] border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors ${getBalancedTwoColSpan(idx, visibleLessons.length)} ${
                isRecommended
                  ? 'border-[#007AFF] dark:border-[#64B5FF]'
                  : 'border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span
                    dir="ltr"
                    className="font-mono font-bold text-[#173B59] dark:text-[#64B5FF] whitespace-nowrap"
                  >
                    {lesson.code} · CEFR {lesson.cefrLevel}
                  </span>
                  <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      {lesson.estimatedMinutes} {isEnOnly ? 'min' : 'دقیقه'}
                    </span>
                    {isDone && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isEnOnly ? 'Completed' : 'تکمیل‌شده'}
                      </span>
                    )}
                  </div>
                </div>

                {isRecommended && !isDone && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                    <Compass className="w-3.5 h-3.5" />
                    <span>
                      {isEnOnly
                        ? 'Recommended starting level based on your profile'
                        : 'سطح پیشنهادی شروع بر اساس تعیین سطح شما'}
                    </span>
                  </div>
                )}

                <div className="space-y-1">
                  <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {isEnOnly ? lesson.titleEn : lesson.titleFa}
                  </h4>
                  {!isEnOnly && (
                    <p
                      dir="ltr"
                      className="text-xs font-medium text-slate-500 dark:text-slate-400 text-left"
                    >
                      {lesson.titleEn}
                    </p>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEnOnly ? lesson.objectivesEn[0] : lesson.objectivesFa[0]}
                </p>

                <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {isEnOnly ? 'Practice drills: ' : 'تمرین‌های این درس: '}
                  </span>
                  {uniqueExerciseTypes
                    .map((t) => (isEnOnly ? EXERCISE_TYPE_LABELS[t].en : EXERCISE_TYPE_LABELS[t].fa))
                    .join(' · ')}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {isEnOnly
                    ? `${lesson.keyTermIds.length} IPA words · ${lesson.exercises.length} drills · ${lesson.endQuiz.length} quiz`
                    : `${lesson.keyTermIds.length} واژه IPA · ${lesson.exercises.length} تمرین · ${lesson.endQuiz.length} آزمون`}
                </span>

                <button
 type="button"
 onClick={() => onSelectLesson(lesson.id)}
 className="min-h-[40px] px-4 py-2 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
 >
                  <Play className="w-3.5 h-3.5" />
                  <span>
                    {isDone
                      ? isEnOnly
                        ? 'Review Lesson'
                        : 'مرور دوباره درس'
                      : isEnOnly
                        ? 'Start Lesson'
                        : 'شروع درس تعاملی'}
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
