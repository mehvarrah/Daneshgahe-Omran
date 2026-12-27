import React, { useMemo } from 'react';
import { BookMarked, CheckCircle2, Clock, Link2, Play, Wrench } from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import type {
  CivilDomainId,
  EnglishExercise,
  EnglishLesson,
} from '../../data/faculties/fac13/fac13_english_types';
import { FAC13_ESP_LESSONS, getEspLessonById } from '../../data/faculties/fac13/fac13_esp_lessons';
import { FAC13_CIVIL_GLOSSARY } from '../../data/faculties/fac13/fac13_civil_glossary';
import { CIVIL_DOMAIN_META } from '../../lib/english/english_glossary_engine';
import type { ExerciseEvaluationResult } from '../../lib/english/english_exercise_engine';
import { EnglishLessonReader } from './EnglishLessonReader';
import { getBalancedTwoColSpan } from '../ui/UniversityUiPrimitives';

interface EnglishEspTrackViewProps {
  langMode: LangMode;
  activeLessonId: string | null;
  completedLessonIds: string[];
  favoriteTermIds: string[];
  accent: 'en-US' | 'en-GB';
  speechRate: number;
  onSelectLesson: (lessonId: string | null) => void;
  onOpenGlossaryForDomain: (domain: CivilDomainId) => void;
  onExerciseOutcome: (exercise: EnglishExercise, result: ExerciseEvaluationResult) => void;
  onToggleSaveKeyWord: (termId: string, label: string, answer: string) => void;
  onCompleteLesson: (lesson: EnglishLesson) => void;
  onOpenCrossFaculty?: (facultyId: string) => void;
}

export const EnglishEspTrackView: React.FC<EnglishEspTrackViewProps> = ({
  langMode,
  activeLessonId,
  completedLessonIds,
  favoriteTermIds,
  accent,
  speechRate,
  onSelectLesson,
  onOpenGlossaryForDomain,
  onExerciseOutcome,
  onToggleSaveKeyWord,
  onCompleteLesson,
  onOpenCrossFaculty,
}) => {
  const isEnOnly = langMode === 'en';
  const completedSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);
  const activeLesson = useMemo(
    () => (activeLessonId ? getEspLessonById(activeLessonId) : undefined),
    [activeLessonId]
  );

  const completedEspCount = useMemo(
    () => FAC13_ESP_LESSONS.filter((l) => completedSet.has(l.id)).length,
    [completedSet]
  );

  const termCountsByDomain = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const t of FAC13_CIVIL_GLOSSARY) {
      counts[t.civilDomain] = (counts[t.civilDomain] || 0) + 1;
    }
    return counts;
  }, []);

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
      {/* ESP Track Summary Card */}
      <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5 flex-1 min-w-[260px]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
            <Wrench className="w-4 h-4" />
            <span>
              {isEnOnly ? (
                <>
                  Civil Engineering{' '}
                  <span dir="ltr" className="inline-block whitespace-nowrap">ESP</span>
                  {' · 7 Mandatory Domains · Linked to Faculties '}
                  <span dir="ltr" className="inline-block whitespace-nowrap">fac02–fac12</span>
                </>
              ) : (
                <>
                  انگلیسی تخصصی مهندسی عمران (
                  <span dir="ltr" className="inline-block whitespace-nowrap">ESP</span>
                  ) · پوشش کامل ۷ گرایش اصلی دانشگاه عمران
                </>
              )}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-slate-100">
            {isEnOnly
              ? 'Read Civil Engineering Textbooks, Design Codes & Research Papers with Confidence'
              : 'خوانش تخصصی متون مرجع، آیین‌نامه‌ها، گزارش‌های فنی و مقالات ۷ حوزه مهندسی عمران'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {isEnOnly ? (
              'Every domain module pairs authentic engineering prose, confusable-term contrasts, IPA glossary decks, interactive ESP drills, guided engineering speaking, and direct links to the corresponding Civil Engineering faculty.'
            ) : (
              <>
                هر درس تخصصی شامل تحلیل دقیق متون مهندسی، تفکیک اصطلاحات مشابه، کارت‌های واژگان{' '}
                <span dir="ltr" className="inline-block whitespace-nowrap">IPA</span>
                {' متصل به مرور هوشمند '}
                <span dir="ltr" className="inline-block whitespace-nowrap">SM-2</span>
                {' و تمرین‌های تعاملی، ارائه شفاهی و پیوند مستقیم به دانشکده تخصصی متناظر است.'}
              </>
            )}
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/80 dark:border-slate-800 px-4 py-3 text-center shrink-0">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {isEnOnly ? 'Completed Domains' : 'گرایش‌های تکمیل‌شده'}
          </div>
          <div
            dir="ltr"
            className="text-lg font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums"
          >
            {completedEspCount} / {FAC13_ESP_LESSONS.length}
          </div>
        </div>
      </div>

      {/* 7 Civil Engineering Domain Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {FAC13_ESP_LESSONS.map((lesson, idx) => {
          const isDone = completedSet.has(lesson.id);
          const domainId = lesson.civilDomain!;
          const meta = CIVIL_DOMAIN_META[domainId];
          const domainTermCount = termCountsByDomain[domainId] ?? 10;

          return (
            <article
              key={lesson.id}
              className={`bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 ${getBalancedTwoColSpan(idx, FAC13_ESP_LESSONS.length)}`}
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

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span className="tabular-nums">
                    {isEnOnly
                      ? `${domainTermCount} Glossary Terms · ${lesson.exercises.length} Drills · ${lesson.endQuiz.length} Quiz`
                      : `${domainTermCount} اصطلاح تخصصی · ${lesson.exercises.length} تمرین · ${lesson.endQuiz.length} آزمون`}
                  </span>
                  {onOpenCrossFaculty && (
                    <button
 type="button"
 onClick={() => onOpenCrossFaculty(meta.crossFacultyId)}
 className="inline-flex items-center gap-1 text-[#173B59] dark:text-[#7DB4DD] hover:underline font-medium cursor-pointer"
 >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>
                        {isEnOnly
                          ? `Civil Link (${meta.crossFacultyId})`
                          : `دانشکده مرتبط (${meta.crossFacultyId})`}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
 type="button"
 onClick={() => onOpenGlossaryForDomain(domainId)}
 className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
 >
                  <BookMarked className="w-3.5 h-3.5 text-[#007AFF]" />
                  <span>{isEnOnly ? 'Domain Glossary' : 'واژگان این گرایش'}</span>
                </button>

                <button
 type="button"
 onClick={() => onSelectLesson(lesson.id)}
 className="min-h-[40px] px-4 py-2 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
 >
                  <Play className="w-3.5 h-3.5" />
                  <span>
                    {isDone
                      ? isEnOnly
                        ? 'Review ESP Lesson'
                        : 'مرور دوباره درس'
                      : isEnOnly
                        ? 'Start ESP Lesson'
                        : 'شروع درس تخصصی'}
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
