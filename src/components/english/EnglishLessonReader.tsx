import { ReadEnglishButton } from './EnglishVoicePanel';
import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Link2,
  Mic,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import type { EnglishExercise, EnglishLesson } from '../../data/faculties/fac13/fac13_english_types';
import {
  FAC13_GENERAL_LESSONS,
  FAC13_LESSON_KEY_WORDS,
  FAC13_SPEAKING_PROMPTS,
} from '../../data/faculties/fac13/fac13_general_lessons';
import {
  FAC13_ESP_LESSONS,
  FAC13_ESP_SPEAKING_PROMPTS,
} from '../../data/faculties/fac13/fac13_esp_lessons';
import { FAC13_GLOSSARY_MAP } from '../../data/faculties/fac13/fac13_civil_glossary';
import { FAC13_SKILL_TREE } from '../../data/faculties/fac13/fac13_placement_and_skills';
import { FAC13_BIBLIOGRAPHY } from '../../data/faculties/fac13/fac13_bibliography';
import {
  recommendNextLessonAndDifficulty,
  type ExerciseEvaluationResult,
} from '../../lib/english/english_exercise_engine';
import { isSpeechSupported, speakEnglish } from '../../lib/english/english_speech';
import { EnglishExerciseRunner } from './EnglishExerciseRunner';
import { TextbookMath } from '../lesson/TextbookMath';
import { getBalancedTwoColSpan, UniversityTabBar } from '../ui/UniversityUiPrimitives';
import { ReaderModeToggleButton } from '../reader/ReaderModeToggleButton';
import { facultyPodcastForLesson } from '../../lib/podcasts/faculty_podcasts';

const FacultyLessonPodcastPlayer = React.lazy(() =>
  import('../lesson/FacultyPodcastPlayer').then((m) => ({
    default: m.FacultyLessonPodcastPlayer,
  }))
);

interface EnglishLessonReaderProps {
  lesson: EnglishLesson;
  langMode: LangMode;
  accent: 'en-US' | 'en-GB';
  speechRate: number;
  isCompleted: boolean;
  favoriteTermIds: string[];
  onBack: () => void;
  onSelectLesson: (lessonId: string) => void;
  onExerciseOutcome: (exercise: EnglishExercise, result: ExerciseEvaluationResult) => void;
  onToggleSaveKeyWord: (termId: string, label: string, answer: string) => void;
  onCompleteLesson: (lesson: EnglishLesson) => void;
  onOpenCrossFaculty?: (facultyId: string) => void;
}

type LessonStage = 'study' | 'practice' | 'quiz' | 'summary';

export const EnglishLessonReader: React.FC<EnglishLessonReaderProps> = ({
  lesson,
  langMode,
  accent,
  speechRate,
  isCompleted,
  favoriteTermIds,
  onBack,
  onSelectLesson,
  onExerciseOutcome,
  onToggleSaveKeyWord,
  onCompleteLesson,
  onOpenCrossFaculty,
}) => {
  const isEnOnly = langMode === 'en';
  const speechReady = useMemo(() => isSpeechSupported(), []);
  const topRef = useRef<HTMLDivElement | null>(null);

  const [stage, setStage] = useState<LessonStage>('study');
  const [practiceStats, setPracticeStats] = useState<{ correct: number; total: number }>({
    correct: 0,
    total: 0,
  });
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [speakingChecks, setSpeakingChecks] = useState<Record<number, boolean>>({});

  const trackLessons = useMemo(
    () => (lesson.track === 'esp_civil' ? FAC13_ESP_LESSONS : FAC13_GENERAL_LESSONS),
    [lesson.track]
  );

  const allAvailableLessons = useMemo(
    () => [...FAC13_GENERAL_LESSONS, ...FAC13_ESP_LESSONS],
    []
  );

  const keyWords = useMemo(
    () =>
      lesson.keyTermIds
        .map((id) => {
          const gen = FAC13_LESSON_KEY_WORDS[id];
          if (gen) return gen;
          const esp = FAC13_GLOSSARY_MAP[id];
          if (!esp) return undefined;
          return {
            id: esp.id,
            term: esp.term,
            ipaUs: esp.ipaUs,
            ipaUk: esp.ipaUk,
            persianMeaning: esp.persianEquivalent,
            collocation: esp.collocations[0] ?? esp.topicTag,
            exampleEn: esp.exampleEn,
          };
        })
        .filter((kw): kw is NonNullable<typeof kw> => Boolean(kw)),
    [lesson.keyTermIds]
  );

  const speakingPrompt =
    FAC13_SPEAKING_PROMPTS[lesson.id] ?? FAC13_ESP_SPEAKING_PROMPTS[lesson.id];

  const bibEntries = useMemo(() => {
    const map = new Map(FAC13_BIBLIOGRAPHY.map((b) => [b.id, b]));
    return lesson.bibliographyIds
      .map((id) => map.get(id))
      .filter((b): b is NonNullable<typeof b> => Boolean(b));
  }, [lesson.bibliographyIds]);

  const prereqLessons = useMemo(
    () =>
      lesson.prereqLessonIds
        .map((id) => allAvailableLessons.find((l) => l.id === id))
        .filter((l): l is EnglishLesson => Boolean(l)),
    [lesson.prereqLessonIds, allAvailableLessons]
  );

  const quizCorrectCount = useMemo(
    () =>
      lesson.endQuiz.reduce(
        (acc, q) => (quizAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
        0
      ),
    [lesson.endQuiz, quizAnswers]
  );

  const canSubmitQuiz = Object.keys(quizAnswers).length === lesson.endQuiz.length;

  const exerciseAccuracyPercent =
    practiceStats.total > 0
      ? Math.round((practiceStats.correct / practiceStats.total) * 100)
      : quizSubmitted && lesson.endQuiz.length > 0
        ? Math.round((quizCorrectCount / lesson.endQuiz.length) * 100)
        : 0;

  const adaptiveRec = useMemo(
    () =>
      recommendNextLessonAndDifficulty({
        currentLesson: lesson,
        quizCorrect: quizCorrectCount,
        quizTotal: lesson.endQuiz.length,
        exerciseAccuracyPercent,
        allLessons: trackLessons,
        skillTree: FAC13_SKILL_TREE,
      }),
    [lesson, quizCorrectCount, exerciseAccuracyPercent, trackLessons]
  );

  const switchStage = (next: LessonStage) => {
    setStage(next);
    window.requestAnimationFrame(() => {
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleSubmitEndQuiz = () => {
    if (!canSubmitQuiz) return;
    setQuizSubmitted(true);
    // Record individual quiz answers into real progress
    for (const q of lesson.endQuiz) {
      const chosen = quizAnswers[q.id];
      const isCorrect = chosen === q.correctIndex;
      onExerciseOutcome(q, {
        isCorrect,
        userAnswerSummary: q.options[chosen] ?? '',
        correctAnswerSummary: q.options[q.correctIndex] ?? '',
      });
    }
    onCompleteLesson(lesson);
    switchStage('summary');
  };

  const stageItems: { id: LessonStage; fa: string; en: string }[] = [
    { id: 'study', fa: '۱. درس‌نامه و واژگان', en: '1. Lesson & Vocab' },
    {
      id: 'practice',
      fa: `۲. تمرین‌های تعاملی (${lesson.exercises.length})`,
      en: `2. Practice (${lesson.exercises.length})`,
    },
    {
      id: 'quiz',
      fa: `۳. آزمون پایان درس (${lesson.endQuiz.length})`,
      en: `3. End Quiz (${lesson.endQuiz.length})`,
    },
    { id: 'summary', fa: '۴. جمع‌بندی و گام بعدی', en: '4. Summary & Next' },
  ];

  return (
    <div ref={topRef} className="space-y-5 scroll-mt-24">
      {/* Lesson Top Bar & Progressive Stage Stepper */}
      <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div data-reader-chrome="hide" className="flex flex-wrap items-center justify-between gap-3">
          <button
 type="button"
 onClick={onBack}
 className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
 >
            {isEnOnly ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            <span>
              {lesson.track === 'esp_civil'
                ? isEnOnly
                  ? 'All 7 Civil ESP Domains'
                  : 'بازگشت به ۷ گرایش عمران'
                : isEnOnly
                  ? 'All General Lessons'
                  : 'بازگشت به فهرست دروس'}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ReaderModeToggleButton
              doc={{
                id: `english:${lesson.id}`,
                titleFa: lesson.titleFa,
                titleEn: lesson.titleEn,
                langMode,
              }}
            />
            <span dir="ltr" className="font-mono font-bold text-[#173B59] dark:text-[#64B5FF] whitespace-nowrap">
              {lesson.code} · CEFR {lesson.cefrLevel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {lesson.estimatedMinutes} {isEnOnly ? 'min' : 'دقیقه'}
            </span>
            {isCompleted && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isEnOnly ? 'Completed' : 'تکمیل‌شده'}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <h3 className="text-lg sm:text-xl font-bold text-[#173B59] dark:text-slate-100 leading-snug">
            {isEnOnly ? lesson.titleEn : lesson.titleFa}
          </h3>
          {!isEnOnly && (
            <p dir="ltr" className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 text-left">
              {lesson.titleEn}
            </p>
          )}
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <UniversityTabBar<LessonStage>
            ariaLabel={isEnOnly ? 'Lesson Stages' : 'مراحل درس'}
            isRtl={!isEnOnly}
            activeId={stage}
            onChange={switchStage}
            tabs={stageItems.map((st) => ({
              id: st.id,
              label: isEnOnly ? st.en : st.fa,
            }))}
          />
        </div>
      </div>

      {facultyPodcastForLesson(lesson.id) && (
        <React.Suspense fallback={null}>
          <FacultyLessonPodcastPlayer lessonId={lesson.id} isFa={!isEnOnly} />
        </React.Suspense>
      )}

      {/* ===================== STAGE 1: STUDY & VOCAB ===================== */}
      {stage === 'study' && (
        <div className="space-y-5">
          {/* Objectives & Soft Prerequisites */}
          <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#007AFF]" />
              <span>{isEnOnly ? 'Learning Objectives' : 'هدف‌های یادگیری این درس'}</span>
            </h4>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed list-disc pr-5 ltr:pl-5 ltr:pr-0">
              {(isEnOnly ? lesson.objectivesEn : lesson.objectivesFa).map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
            {prereqLessons.length > 0 && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="font-semibold">
                  {isEnOnly ? 'Recommended prerequisite (optional):' : 'پیش‌نیاز پیشنهادی (اختیاری):'}
                </span>
                {prereqLessons.map((pre) => (
                  <button
 key={pre.id}
 type="button"
 onClick={() => onSelectLesson(pre.id)}
 className="text-[#173B59] dark:text-[#7DB4DD] hover:underline font-medium cursor-pointer"
 >
                    {pre.code}: {isEnOnly ? pre.titleEn : pre.titleFa}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Step-by-Step Explanations */}
          <div className="space-y-4">
            {lesson.steps.map((step, sIdx) => (
              <section
                key={sIdx}
                className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3"
              >
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-[#173B59] dark:text-slate-100">
                    {isEnOnly ? step.titleEn : step.titleFa}
                  </h4>
                  {!isEnOnly && (
                    <p dir="ltr" className="text-xs font-medium text-slate-500 dark:text-slate-400 text-left">
                      {step.titleEn}
                    </p>
                  )}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {isEnOnly ? step.bodyEn : step.bodyFa}
                </p>
                {!isEnOnly && (
                  <p dir="ltr" className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-[#0D1C29] rounded-xl p-3.5 text-left leading-relaxed">
                    {step.bodyEn}
                  </p>
                )}
                {speechReady && step.bodyEn && (
                  <ReadEnglishButton en={isEnOnly} accent={accent} rate={speechRate} text={step.bodyEn}
                    label={isEnOnly ? 'Listen to this paragraph' : 'شنیدن متن انگلیسی'} />
                )}
                {step.formulaLatex && (
                  <div
                    dir="ltr"
                    className="rounded-xl bg-[#F2F8FF] dark:bg-[#1A2D3F] border border-[#007AFF]/35 px-4 py-3 text-[#173B59] dark:text-[#7CC4FF] text-left overflow-x-auto no-scrollbar"
                  >
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      {step.formulaLatex
                        .split(/\s*\\quad\s*\|\s*\\quad\s*/)
                        .map((clause) => clause.trim())
                        .filter(Boolean)
                        .map((clause, cIdx, arr) => (
                          <React.Fragment key={cIdx}>
                            <TextbookMath
                              expr={clause}
                              displayMode={false}
                              size="sm"
                              disableInteractive
                              className="text-[#173B59] dark:text-[#9FD3FF]"
                            />
                            {cIdx < arr.length - 1 && (
                              <span
                                aria-hidden="true"
                                className="hidden sm:inline-block h-4 w-px bg-[#007AFF]/30"
                              />
                            )}
                          </React.Fragment>
                        ))}
                    </div>
                  </div>
                )}
                {step.tipFa && !isEnOnly && (
                  <p className="text-xs sm:text-sm text-[#0066D6] dark:text-[#64B5FF] font-medium pt-1">
                    {step.tipFa}
                  </p>
                )}
              </section>
            ))}
          </div>

          {/* Listen-Enabled Bilingual Examples */}
          <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {isEnOnly ? 'Contextual Examples with Pronunciation' : 'مثال‌های واقعی با ترجمه و تلفظ'}
            </h4>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {lesson.examples.map((ex, idx) => (
                <div key={idx} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <p dir="ltr" className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 text-left leading-relaxed">
                      {ex.en}
                    </p>
                    {speechReady && (
                      <button
 type="button"
 onClick={() => speakEnglish(ex.en, { accent, rate: speechRate })}
 aria-label={`Listen to example ${idx + 1}`}
 className="shrink-0 min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-[#173B59] dark:text-[#7DB4DD] hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
 >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {!isEnOnly && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {ex.fa}
                    </p>
                  )}
                  {!isEnOnly && ex.noteFa && (
                    <p className="text-xs text-[#0066D6] dark:text-[#64B5FF]">{ex.noteFa}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Key Vocabulary Cards (IPA + Listen + Save to SM-2) */}
          <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {isEnOnly ? 'Key Vocabulary & IPA Pronunciation' : 'واژگان کلیدی، آوانگاری IPA و ذخیره در مرور هوشمند'}
              </h4>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {isEnOnly ? 'Save terms to build your SM-2 deck' : 'ذخیره هر واژه آن را به صف مرور فاصله‌دار SM-2 اضافه می‌کند'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {keyWords.map((kw, kwIdx) => {
                const isSaved = favoriteTermIds.includes(kw.id);
                const ipa = accent === 'en-GB' ? kw.ipaUk : kw.ipaUs;
                return (
                  <div
                    key={kw.id}
                    className={`rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1C29] p-4 space-y-2 ${getBalancedTwoColSpan(kwIdx, keyWords.length)}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div dir="ltr" className="text-left">
                        <div className="text-sm sm:text-base font-bold text-[#173B59] dark:text-slate-100">
                          {kw.term}
                        </div>
                        <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          {ipa} · {kw.collocation}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {speechReady && (
                          <button
 type="button"
 onClick={() => speakEnglish(kw.term, { accent, rate: speechRate })}
 aria-label={`Pronounce ${kw.term}`}
 className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-[#173B59] dark:text-[#7DB4DD] cursor-pointer"
 >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
 type="button"
 onClick={() =>
 onToggleSaveKeyWord(
 kw.id,
 `${kw.term} (${ipa})`,
 `${kw.persianMeaning} — ${kw.collocation}`
 )
 }
 aria-label={isSaved ? `Remove ${kw.term} from SRS` : `Save ${kw.term} to SRS`}
 className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
 isSaved
 ? 'bg-[#F2F8FF] dark:bg-[#1A2D3F] border-[#007AFF] text-[#0066D6] dark:text-[#64B5FF]'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
 }`}
 >
                          {isSaved ? (
                            <BookmarkCheck className="w-3.5 h-3.5" />
                          ) : (
                            <Bookmark className="w-3.5 h-3.5" />
                          )}
                          <span>{isSaved ? (isEnOnly ? 'In SRS' : 'در مرور') : isEnOnly ? 'Save' : 'ذخیره'}</span>
                        </button>
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {kw.persianMeaning}
                    </div>
                    <p dir="ltr" className="text-xs text-slate-600 dark:text-slate-400 text-left">
                      {kw.exampleEn}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Guided Speaking & Self-Check Module */}
          {speakingPrompt && (
            <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Mic className="w-4 h-4 text-[#007AFF]" />
                  <span>{isEnOnly ? speakingPrompt.titleEn : speakingPrompt.titleFa}</span>
                </h4>
                {speechReady && (
                  <button
 type="button"
 onClick={() =>
 speakEnglish(speakingPrompt.modelScriptEn, { accent, rate: speechRate })
 }
 className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#0D1C29] text-xs font-semibold text-[#173B59] dark:text-[#7DB4DD] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
 >
                    <Volume2 className="w-4 h-4" />
                    <span>{isEnOnly ? 'Listen to Model Speech' : 'شنیدن نمونه گفتار'}</span>
                  </button>
                )}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {isEnOnly ? speakingPrompt.scenarioEn : speakingPrompt.scenarioFa}
              </p>
              <div dir="ltr" className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/70 dark:border-slate-800 p-4 text-sm text-slate-800 dark:text-slate-200 leading-relaxed text-left">
                “{speakingPrompt.modelScriptEn}”
              </div>
              {!isEnOnly && (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {speakingPrompt.modelScriptFa}
                </p>
              )}
              <div className="space-y-2 pt-1">
                {(isEnOnly ? speakingPrompt.selfCheckItemsEn : speakingPrompt.selfCheckItemsFa).map(
                  (item, idx) => (
                    <label
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(speakingChecks[idx])}
                        onChange={(e) =>
                          setSpeakingChecks((prev) => ({ ...prev, [idx]: e.target.checked }))
                        }
                        className="mt-1 rounded border-slate-300 text-[#173B59] focus:ring-[#007AFF]"
                      />
                      <span>{item}</span>
                    </label>
                  )
                )}
              </div>
            </div>
          )}

          {/* Verified Bibliography & Cross-Faculty Links */}
          <div className="bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {isEnOnly ? 'Verified Academic References for Further Study' : 'منابع معتبر پیشنهادی برای مطالعه عمیق‌تر'}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              {bibEntries.map((bib) => (
                <span key={bib.id}>
                  <strong className="text-slate-800 dark:text-slate-200">{bib.title}</strong> ({bib.authorsOrOrg})
                </span>
              ))}
            </div>
            {lesson.crossFacultyLinks && lesson.crossFacultyLinks.length > 0 && onOpenCrossFaculty && (
              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap gap-3">
                {lesson.crossFacultyLinks.map((link) => (
                  <button
 key={link.facultyId}
 type="button"
 onClick={() => onOpenCrossFaculty(link.facultyId)}
 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#173B59] dark:text-[#7DB4DD] hover:underline cursor-pointer"
 >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>{isEnOnly ? link.labelEn : link.labelFa}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
 type="button"
 onClick={() => switchStage('practice')}
 className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
 >
              {isEnOnly
                ? `Continue to Interactive Drills (${lesson.exercises.length})`
                : `ادامه به تمرین‌های تعاملی (${lesson.exercises.length} تمرین)`}
            </button>
          </div>
        </div>
      )}

      {/* ===================== STAGE 2: INTERACTIVE DRILLS ===================== */}
      {stage === 'practice' && (
        <div className="space-y-5">
          <EnglishExerciseRunner
            key={lesson.id}
            exercises={lesson.exercises}
            langMode={langMode}
            accent={accent}
            speechRate={speechRate}
            onExerciseEvaluated={onExerciseOutcome}
            onAllCompleted={(stats) => setPracticeStats(stats)}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
 type="button"
 onClick={() => switchStage('study')}
 className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
 >
              {isEnOnly ? 'Review Lesson Notes' : 'مرور دوباره درس‌نامه'}
            </button>
            <button
 type="button"
 onClick={() => switchStage('quiz')}
 className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
 >
              {isEnOnly
                ? `Proceed to End-of-Lesson Quiz (${lesson.endQuiz.length})`
                : `رفتن به آزمون کوتاه پایان درس (${lesson.endQuiz.length} سؤال)`}
            </button>
          </div>
        </div>
      )}

      {/* ===================== STAGE 3: END-OF-LESSON QUIZ ===================== */}
      {stage === 'quiz' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                <ClipboardCheck className="w-4 h-4" />
                <span>{isEnOnly ? 'End-of-Lesson Check' : 'آزمون کوتاه ارزیابی پایان درس'}</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {isEnOnly
                  ? 'Answer all 3 questions to complete this lesson, earn +35 XP, and unlock your adaptive next-step recommendation.'
                  : 'به هر ۳ سؤال زیر پاسخ دهید تا درس تکمیل شود، امتیاز یادگیری (+۳۵ XP) ثبت گردد و پیشنهاد گام بعدی دریافت کنید.'}
              </p>
            </div>
            <span dir="ltr" className="font-mono text-sm font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">
              {Object.keys(quizAnswers).length}/{lesson.endQuiz.length}
            </span>
          </div>

          {lesson.endQuiz.map((q, idx) => {
            const chosen = quizAnswers[q.id];
            return (
              <fieldset
                key={q.id}
                className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3.5"
              >
                <legend dir="ltr" className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
                  Quiz #{idx + 1} · {q.cefrLevel}
                </legend>
                <p dir="ltr" className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 text-left">
                  {q.promptEn}
                </p>
                <div dir="ltr" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                  {q.options.map((opt, optIdx) => {
                    const isActive = chosen === optIdx;
                    return (
                      <button
 key={optIdx}
 type="button"
 aria-pressed={isActive}
 disabled={quizSubmitted}
 onClick={() =>
 setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
 }
 className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-sm text-left transition-colors ${
 isActive
 ? 'bg-[#173B59] text-white border-[#173B59] dark:bg-[#1F4E75] dark:text-white font-semibold'
 : 'bg-slate-50 dark:bg-[#0D1C29] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#007AFF]/65'
 } ${quizSubmitted ? 'cursor-default' : 'cursor-pointer'}`}
 >
                        <span className="font-mono text-xs opacity-75 mr-2">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}

          <div className="flex justify-end">
            <button
 type="button"
 disabled={!canSubmitQuiz || quizSubmitted}
 onClick={handleSubmitEndQuiz}
 className={`min-h-[44px] px-6 py-2.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
 canSubmitQuiz && !quizSubmitted
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white cursor-pointer'
 : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
 }`}
 >
              {isEnOnly ? 'Submit Quiz & Complete Lesson' : 'ثبت آزمون و تکمیل درس'}
            </button>
          </div>
        </div>
      )}

      {/* ===================== STAGE 4: SUMMARY & ADAPTIVE NEXT STEP ===================== */}
      {stage === 'summary' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                  <Compass className="w-4 h-4" />
                  <span>
                    {isEnOnly
                      ? 'Lesson Performance & Adaptive Next Step'
                      : 'گزارش عملکرد واقعی و پیشنهاد هوشمند گام بعدی'}
                  </span>
                </div>
                <h4 className="text-xl font-bold text-[#173B59] dark:text-slate-100">
                  {quizSubmitted
                    ? isEnOnly
                      ? `Lesson Completed — Quiz Score: ${quizCorrectCount}/${lesson.endQuiz.length}`
                      : `درس با موفقیت ثبت شد — نمره آزمون پایان درس: ${quizCorrectCount} از ${lesson.endQuiz.length}`
                    : isEnOnly
                      ? 'Complete the End-of-Lesson Quiz to Finalize Your Score'
                      : 'برای ثبت نهایی نمره و امتیاز درس، آزمون کوتاه پایان درس را تکمیل کنید'}
                </h4>
              </div>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {isEnOnly ? adaptiveRec.messageEn : adaptiveRec.messageFa}
            </p>

            {/* Quiz answer explanations when submitted */}
            {quizSubmitted && (
              <div className="space-y-3 pt-2">
                {lesson.endQuiz.map((q, idx) => {
                  const ok = quizAnswers[q.id] === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/70 dark:border-slate-800 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span dir="ltr" className="font-mono text-slate-500">
                          Quiz #{idx + 1}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            ok
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          {ok ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                          {ok ? (isEnOnly ? 'Correct' : 'صحیح') : isEnOnly ? 'Review' : 'نیازمند مرور'}
                        </span>
                      </div>
                      <p dir="ltr" className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 text-left">
                        {q.promptEn} → {q.options[q.correctIndex]}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {isEnOnly ? q.explanationEn : q.explanationFa}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {(() => {
                const currentIdx = trackLessons.findIndex((l) => l.id === lesson.id);
                const sequentialNext =
                  currentIdx >= 0 && currentIdx + 1 < trackLessons.length
                    ? trackLessons[currentIdx + 1]
                    : undefined;
                const targetNext =
                  adaptiveRec.nextLessonId && adaptiveRec.nextLessonId !== lesson.id
                    ? {
                        id: adaptiveRec.nextLessonId,
                        titleFa: adaptiveRec.nextLessonTitleFa ?? sequentialNext?.titleFa ?? '',
                        titleEn: adaptiveRec.nextLessonTitleEn ?? sequentialNext?.titleEn ?? '',
                        isPrimary: true,
                      }
                    : sequentialNext
                      ? {
                          id: sequentialNext.id,
                          titleFa: sequentialNext.titleFa,
                          titleEn: sequentialNext.titleEn,
                          isPrimary: false,
                        }
                      : null;

                if (!targetNext) return null;
                return (
                  <button
 type="button"
 onClick={() => onSelectLesson(targetNext.id)}
 className={`min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
 targetNext.isPrimary
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white'
 : 'border border-[#173B59] text-[#173B59] dark:border-[#64B5FF] dark:text-[#64B5FF] hover:bg-slate-50 dark:hover:bg-slate-800'
 }`}
 >
                    {isEnOnly
                      ? `Next Lesson: ${targetNext.titleEn}`
                      : `رفتن به درس بعدی: ${targetNext.titleFa}`}
                  </button>
                );
              })()}
              <button
 type="button"
 onClick={() => switchStage('practice')}
 className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
 >
                {isEnOnly ? 'Practice Drills Again' : 'تمرین دوباره این درس'}
              </button>
              <button
 type="button"
 onClick={onBack}
 className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium cursor-pointer whitespace-nowrap"
 >
                {isEnOnly ? 'Back to All Levels' : 'بازگشت به فهرست سطوح'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
