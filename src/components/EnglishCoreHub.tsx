import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Compass,
  FileCheck2,
  Flame,
  GraduationCap,
  Layers,
  Library,
  RefreshCw,
  Sparkles,
  Target,
  Volume2,
  Wrench,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import {
  UniversityHubHeader,
  UniversityHubShell,
  UniversityTabBar,
} from './UniversityUiPrimitives';
import { UniversityGlassButton } from './university-glass';
import { FAC13_SKILL_TREE } from '../data/faculties/fac13/fac13_placement_and_skills';
import type {
  CivilDomainId,
  CivilEnglishTerm,
  EnglishExercise,
  EnglishLearnerState,
  EnglishLesson,
  PlacementResult,
  SrsRating,
} from '../data/faculties/fac13/fac13_english_types';
import {
  addSrsCardsBatch,
  awardMeaningfulXp,
  ENGLISH_ACHIEVEMENT_CATALOG,
  computeEnglishDashboardSummary,
  readEnglishLearnerState,
  recordExamAttempt,
  recordExerciseOutcome,
  recordLessonCompletion,
  recordPlacementCompletion,
  recordSrsReviewOutcome,
  reopenMistakeEntry,
  resolveMistakeEntry,
  saveEnglishLearnerState,
  setEnglishSpeechPreferences,
  toggleFavoriteEnglishTerm,
} from '../lib/english/english_progress';
import { createSrsCard } from '../lib/english/english_srs';
import type { ExerciseEvaluationResult } from '../lib/english/english_exercise_engine';
import type { GlossaryQuizEvaluation } from '../lib/english/english_glossary_engine';
import {
  MSC_SECTION_META,
  type MscExamEvaluation,
  type MscMockExam,
} from '../lib/english/english_msc_engine';
import { getRecommendedSkillNode } from '../lib/english/english_placement';
import { STUDY_PROGRESS_EVENT } from '../lib/study_progress';
import { EnglishPlacementView } from './english/EnglishPlacementView';
import { EnglishSkillTreeView } from './english/EnglishSkillTreeView';
import { EnglishBibliographyView } from './english/EnglishBibliographyView';
import { EnglishGeneralTrackView } from './english/EnglishGeneralTrackView';
import { EnglishEspTrackView } from './english/EnglishEspTrackView';
import { EnglishGlossaryView } from './english/EnglishGlossaryView';
import { EnglishReviewStudioView } from './english/EnglishReviewStudioView';
import { EnglishMsc1264View } from './english/EnglishMsc1264View';
import { EnglishAnalyticsPanel } from './english/EnglishAnalyticsPanel';
import { EnglishSmartCoachView } from './english/EnglishSmartCoachView';

export type EnglishHubTab =
  | 'dashboard'
  | 'general_lessons'
  | 'esp_civil'
  | 'glossary'
  | 'review_studio'
  | 'msc_1264'
  | 'smart_coach'
  | 'placement'
  | 'skill_tree'
  | 'library';

export interface EnglishExternalNavRequest {
  tab: EnglishHubTab;
  lessonId?: string;
  nonce: number;
}

interface EnglishCoreHubProps {
  langMode: LangMode;
  externalNavRequest?: EnglishExternalNavRequest | null;
  onOpenCrossFaculty?: (facultyId: string) => void;
  onNavigationChange?: (state: {
    tab: EnglishHubTab;
    generalLessonId: string | null;
    espLessonId: string | null;
  }) => void;
}

export const EnglishCoreHub: React.FC<EnglishCoreHubProps> = ({
  langMode,
  externalNavRequest,
  onOpenCrossFaculty,
  onNavigationChange,
}) => {
  const isEnOnly = langMode === 'en';
  const [activeTab, setActiveTab] = useState<EnglishHubTab>('dashboard');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeEspLessonId, setActiveEspLessonId] = useState<string | null>(null);
  const [glossaryDomainRequest, setGlossaryDomainRequest] = useState<{
    domain: 'all' | CivilDomainId;
    nonce: number;
  }>({ domain: 'all', nonce: 0 });
  const [learner, setLearner] = useState<EnglishLearnerState>(() => readEnglishLearnerState());
  const learnerRef = useRef<EnglishLearnerState>(learner);
  learnerRef.current = learner;

  const commitLearnerUpdate = (
    updater: (current: EnglishLearnerState) => EnglishLearnerState
  ) => {
    const updated = updater(learnerRef.current);
    learnerRef.current = updated;
    setLearner(updated);
    saveEnglishLearnerState(updated);
  };

  useEffect(() => {
    const sync = () => {
      const fresh = readEnglishLearnerState();
      learnerRef.current = fresh;
      setLearner(fresh);
    };
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, sync);
      return () => window.removeEventListener(STUDY_PROGRESS_EVENT, sync);
    }
    return undefined;
  }, []);

  useEffect(() => {
    if (!externalNavRequest || externalNavRequest.nonce <= 0) return;
    setActiveTab(externalNavRequest.tab);
    if (externalNavRequest.tab === 'general_lessons') {
      setActiveLessonId(externalNavRequest.lessonId ?? null);
    } else if (externalNavRequest.tab === 'esp_civil') {
      setActiveEspLessonId(externalNavRequest.lessonId ?? null);
    }
  }, [externalNavRequest]);

  useEffect(() => {
    onNavigationChange?.({
      tab: activeTab,
      generalLessonId: activeLessonId,
      espLessonId: activeEspLessonId,
    });
  }, [activeTab, activeLessonId, activeEspLessonId, onNavigationChange]);

  const summary = useMemo(() => computeEnglishDashboardSummary(learner), [learner]);
  const recommendedNode = useMemo(
    () =>
      getRecommendedSkillNode(
        FAC13_SKILL_TREE,
        learner.completedNodeIds,
        learner.placementResult
      ),
    [learner.completedNodeIds, learner.placementResult]
  );

  const openLesson = (lessonId: string) => {
    if (lessonId.startsWith('eng_msc_')) {
      setActiveTab('msc_1264');
    } else if (lessonId.startsWith('eng_esp_')) {
      setActiveEspLessonId(lessonId);
      setActiveTab('esp_civil');
    } else {
      setActiveLessonId(lessonId);
      setActiveTab('general_lessons');
    }
  };

  const openGlossaryForDomain = (domain: CivilDomainId) => {
    setGlossaryDomainRequest((prev) => ({ domain, nonce: prev.nonce + 1 }));
    setActiveTab('glossary');
  };

  const handleCompletePlacement = (result: PlacementResult) => {
    commitLearnerUpdate((prev) => recordPlacementCompletion(prev, result));
  };

  const handleSpeechPrefChange = (prefs: {
    accentPreference?: 'en-US' | 'en-GB';
    speechRate?: 0.75 | 1 | 1.15;
  }) => {
    commitLearnerUpdate((prev) => setEnglishSpeechPreferences(prev, prefs));
  };

  const handleExerciseOutcome = (
    exercise: EnglishExercise,
    result: ExerciseEvaluationResult
  ) => {
    commitLearnerUpdate((prev) =>
      recordExerciseOutcome(prev, {
        exerciseId: exercise.id,
        lessonId: exercise.lessonId || activeLessonId || activeEspLessonId || 'eng_general',
        skill: exercise.skill,
        isCorrect: result.isCorrect,
        xpReward: exercise.xpReward,
        promptEn: exercise.promptEn,
        userAnswer: result.userAnswerSummary,
        correctAnswer: result.correctAnswerSummary,
        explanationFa: exercise.explanationFa,
      })
    );
  };

  const handleToggleSaveKeyWord = (termId: string, label: string, answer: string) => {
    commitLearnerUpdate((prev) => toggleFavoriteEnglishTerm(prev, termId, label, answer));
  };

  const handleToggleGlossaryTerm = (term: CivilEnglishTerm) => {
    const ipa = learnerRef.current.accentPreference === 'en-GB' ? term.ipaUk : term.ipaUs;
    commitLearnerUpdate((prev) =>
      toggleFavoriteEnglishTerm(
        prev,
        term.id,
        `${term.term} (${ipa})`,
        `${term.persianEquivalent} — ${term.simpleDefEn}`
      )
    );
  };

  const handleRateFlashcard = (term: CivilEnglishTerm, rating: SrsRating) => {
    commitLearnerUpdate((prev) => {
      const cardId = `term:${term.id}`;
      let nextState = prev;
      if (!prev.srsCards[cardId]) {
        const ipa = prev.accentPreference === 'en-GB' ? term.ipaUk : term.ipaUs;
        nextState = {
          ...prev,
          srsCards: {
            ...prev.srsCards,
            [cardId]: createSrsCard({
              cardId,
              termOrPrompt: `${term.term} (${ipa})`,
              answer: `${term.persianEquivalent} — ${term.simpleDefEn}`,
              sourceKind: 'glossary',
            }),
          },
        };
      }
      return recordSrsReviewOutcome(nextState, cardId, rating);
    });
  };

  const handleCompleteVocabQuiz = (
    result: GlossaryQuizEvaluation,
    missedTerms: CivilEnglishTerm[]
  ) => {
    commitLearnerUpdate((prev) => {
      let next = awardMeaningfulXp(prev, result.correct * 5 + 5, 3);
      for (const term of missedTerms) {
        next = recordExerciseOutcome(next, {
          exerciseId: `vocab_${term.id}`,
          lessonId: `glossary_${term.civilDomain}`,
          skill: 'esp',
          isCorrect: false,
          xpReward: 5,
          promptEn: `Civil ESP Glossary: ${term.term} (${term.ipaUs})`,
          userAnswer: 'Needs review',
          correctAnswer: `${term.persianEquivalent} — ${term.simpleDefEn}`,
          explanationFa: term.simpleExplFa,
        });
      }
      return next;
    });
  };

  const handleCompleteLesson = (lesson: EnglishLesson) => {
    const node = FAC13_SKILL_TREE.find((n) => n.id === lesson.skillNodeId);
    commitLearnerUpdate((prev) =>
      recordLessonCompletion(prev, {
        lessonId: lesson.id,
        skillNodeId: lesson.skillNodeId,
        nodeLessonIds: node ? node.lessonIds : [lesson.id],
        studyMinutes: Math.max(6, Math.round(lesson.estimatedMinutes / 3)),
      })
    );
  };

  const handleRateSrsCard = (cardId: string, rating: SrsRating) => {
    commitLearnerUpdate((prev) => recordSrsReviewOutcome(prev, cardId, rating));
  };

  const handleAddStarterDeck = (
    cards: {
      cardId: string;
      termOrPrompt: string;
      answer: string;
      sourceKind: 'glossary' | 'lesson' | 'mistake';
    }[]
  ) => {
    commitLearnerUpdate((prev) => addSrsCardsBatch(prev, cards));
  };

  const handleResolveMistake = (mistakeId: string) => {
    commitLearnerUpdate((prev) => resolveMistakeEntry(prev, mistakeId));
  };

  const handleReopenMistake = (mistakeId: string) => {
    commitLearnerUpdate((prev) => reopenMistakeEntry(prev, mistakeId));
  };

  const handleChangeDailyGoalXp = (dailyGoalXp: number) => {
    commitLearnerUpdate((prev) => setEnglishSpeechPreferences(prev, { dailyGoalXp }));
  };

  const handleSubmitMockExam = (params: {
    exam: MscMockExam;
    evaluation: MscExamEvaluation;
    durationSeconds: number;
  }) => {
    commitLearnerUpdate((prev) =>
      recordExamAttempt(prev, {
        examId: params.exam.id,
        titleFa: params.exam.titleFa,
        correct: params.evaluation.correct,
        total: params.evaluation.total,
        percent: params.evaluation.rawPercent,
        durationSeconds: params.durationSeconds,
        sectionMetrics: params.evaluation.sectionScores
          .filter((s) => s.correct + s.wrong > 0)
          .map((s) => ({
            skill: MSC_SECTION_META[s.section].mappedSkill,
            correct: s.correct,
            total: s.correct + s.wrong,
          })),
        missedItems: params.evaluation.missedQuestions.map(({ question, selectedIndex }) => ({
          exerciseId: question.id,
          skill: MSC_SECTION_META[question.section].mappedSkill,
          promptEn: question.promptEn,
          userAnswer:
            typeof selectedIndex === 'number'
              ? question.options[selectedIndex]
              : 'Left blank',
          correctAnswer: question.options[question.correctIndex],
          explanationFa: question.explanationFa,
        })),
      })
    );
  };

  const tabs: { id: EnglishHubTab; fa: string; en: string; icon: React.ReactNode }[] = [
    {
      id: 'dashboard',
      fa: 'داشبورد',
      en: 'Hub',
      icon: <GraduationCap className="w-3.5 h-3.5" />,
    },
    {
      id: 'general_lessons',
      fa: 'عمومی',
      en: 'General',
      icon: <BookOpen className="w-3.5 h-3.5" />,
    },
    {
      id: 'esp_civil',
      fa: 'تخصصی',
      en: 'ESP',
      icon: <Wrench className="w-3.5 h-3.5" />,
    },
    {
      id: 'glossary',
      fa: 'واژه‌نامه',
      en: 'Glossary',
      icon: <BookMarked className="w-3.5 h-3.5" />,
    },
    {
      id: 'review_studio',
      fa: summary.dueSrsCount > 0 ? `مرور (${summary.dueSrsCount})` : 'مرور SM-2',
      en: summary.dueSrsCount > 0 ? `Review (${summary.dueSrsCount})` : 'Review',
      icon: <RefreshCw className="w-3.5 h-3.5" />,
    },
    {
      id: 'msc_1264',
      fa: 'ارشد ۱۲۶۴',
      en: 'M.Sc. 1264',
      icon: <FileCheck2 className="w-3.5 h-3.5" />,
    },
    {
      id: 'smart_coach',
      fa: 'مربی هوشمند',
      en: 'Coach',
      icon: <Sparkles className="w-3.5 h-3.5" />,
    },
    {
      id: 'placement',
      fa: 'تعیین سطح',
      en: 'Placement',
      icon: <Compass className="w-3.5 h-3.5" />,
    },
    {
      id: 'skill_tree',
      fa: 'نقشه مسیر',
      en: 'Path',
      icon: <Layers className="w-3.5 h-3.5" />,
    },
    {
      id: 'library',
      fa: 'کتاب‌نامه',
      en: 'Library',
      icon: <Library className="w-3.5 h-3.5" />,
    },
  ];

  const unlockedSet = useMemo(
    () => new Set(learner.unlockedAchievementIds),
    [learner.unlockedAchievementIds]
  );

  return (
    <UniversityHubShell
      id="english-core-hub-workspace"
      ariaLabel={
        isEnOnly
          ? 'Faculty of General and Civil Engineering English Hub'
          : 'هاب دانشکده زبان انگلیسی عمومی و تخصصی عمران'
      }
      className="scroll-mt-24"
    >
      {/* Unified Studio Header + Speech Preferences */}
      <UniversityHubHeader
        code="ENG-000"
        kickerLabel={
          isEnOnly
            ? 'CEFR Pre-A1–C2 · 7 Civil ESP Domains · M.Sc. 1264'
            : 'میز کار تعاملی زبان انگلیسی · Pre-A1 تا C2 · ۷ گرایش عمران · ارشد ۱۲۶۴'
        }
        title={
          isEnOnly
            ? 'General & Civil English Learning Studio (SM-2 Spaced Repetition)'
            : (
              <>
                استودیوی یادگیری زبان انگلیسی و مرور فاصله‌دار{' '}
                <span dir="ltr" className="inline-block whitespace-nowrap">SM-2</span>
              </>
            )
        }
        description={
          isEnOnly
            ? 'Master General English (Pre-A1 to C2), 7 Civil Engineering ESP domains, interactive listening/speaking drills, and M.Sc. 1264 exam passages with SM-2 spaced repetition.'
            : 'آموزش یکپارچه انگلیسی عمومی (از پایه تا C2)، زبان تخصصی ۷ گرایش مهندسی عمران، تمرین شنیداری و تلفظ با مرور فاصله‌دار علمی SM-2 و آمادگی آزمون ارشد ۱۲۶۴.'
        }
        actions={
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-[#647783] dark:text-[#94A8B6]">
              <Volume2 className="w-3.5 h-3.5 text-[#007AFF]" />
              {isEnOnly ? 'Voice:' : 'لهجه تلفظ:'}
            </span>
            <div className="inline-flex p-1 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E]">
              {(['en-US', 'en-GB'] as const).map((acc) => (
                <button
 key={acc}
 type="button"
 onClick={() => handleSpeechPrefChange({ accentPreference: acc })}
 className={`ios-tab-press min-h-[34px] px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
 learner.accentPreference === acc
 ? 'bg-[#173B59] text-white'
 : 'text-[#647783] dark:text-[#CBD6DF] hover:text-[#173B59] dark:hover:text-white'
 }`}
 >
                  {acc === 'en-US' ? 'US' : 'UK'}
                </button>
              ))}
            </div>
            <div className="inline-flex p-1 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E]">
              {([0.75, 1, 1.15] as const).map((rate) => (
                <button
 key={rate}
 type="button"
 onClick={() => handleSpeechPrefChange({ speechRate: rate })}
 className={`ios-tab-press min-h-[34px] px-2 py-1 rounded-lg font-mono-tabular font-semibold transition-colors cursor-pointer whitespace-nowrap ${
 learner.speechRate === rate
 ? 'bg-[#173B59] text-white'
 : 'text-[#647783] dark:text-[#CBD6DF] hover:text-[#173B59] dark:hover:text-white'
 }`}
 >
                  {rate}x
                </button>
              ))}
            </div>
          </div>
        }
      />

      {/* Unified Single-Row Scrollable Navigation Tabs (WAI-ARIA Keyboard Accessible) */}
      <UniversityTabBar
        idPrefix="fac13-tab"
        ariaLabel={isEnOnly ? 'English Faculty Sections' : 'بخش‌های دانشکده زبان'}
        isRtl={!isEnOnly}
        activeId={activeTab}
        onChange={setActiveTab}
        tabs={tabs.map((tab) => ({
          id: tab.id,
          icon: tab.icon,
          label: isEnOnly ? tab.en : tab.fa,
        }))}
      />

      {/* ===================== TAB 1: DASHBOARD ===================== */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* 4 Real Metric Cards (Zero Fabricated Numbers) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-5 space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {isEnOnly ? 'Estimated CEFR Level' : 'سطح فعلی CEFR'}
              </div>
              <div className="text-2xl font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">
                {learner.placementResult
                  ? learner.placementResult.overallLevel
                  : isEnOnly
                    ? 'Not Tested'
                    : 'تعیین‌سطح نشده'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {learner.placementResult
                  ? `${learner.placementResult.score}/${learner.placementResult.total} (${learner.placementResult.weightedPercent}%)`
                  : isEnOnly
                    ? 'Take the 16-item diagnostic'
                    : 'با آزمون ۱۶سؤالی شروع کنید'}
              </div>
            </div>

            <div className="bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-5 space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {isEnOnly ? 'Meaningful XP & Daily Goal' : 'امتیاز یادگیری (XP) و هدف روزانه'}
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                <span dir="ltr" className="inline-block">{learner.xpTotal} XP</span>
              </div>
              <div className="space-y-1">
                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {isEnOnly ? 'Today:' : 'امروز:'} {summary.todayXp} / {learner.dailyGoalXp} XP
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-[#007AFF] rounded-full"
                    style={{ width: `${summary.dailyGoalPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-5 space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#007AFF]" />
                <span>{isEnOnly ? 'Active Study Streak' : 'استمرار روزانه (Streak)'}</span>
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {learner.currentStreak} {isEnOnly ? 'days' : 'روز'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {isEnOnly
                  ? `Best: ${learner.longestStreak}d · Study: ${summary.totalMinutes} min`
                  : `رکورد: ${learner.longestStreak} روز · زمان مطالعه: ${summary.totalMinutes} دقیقه`}
              </div>
            </div>

            <div className="bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-5 space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {isEnOnly ? 'Accuracy & Smart Review' : 'دقت واقعی و مرور هوشمند'}
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {summary.accuracyPercent !== null
                  ? `${summary.accuracyPercent}%`
                  : isEnOnly
                    ? '—'
                    : '—'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {isEnOnly
                  ? `SRS Due: ${summary.dueSrsCount} · Mistakes: ${summary.unresolvedMistakes}`
                  : `کارت‌های آماده مرور: ${summary.dueSrsCount} · اشتباهات باز: ${summary.unresolvedMistakes}`}
              </div>
            </div>
          </div>

          {/* Primary Action & Daily Quests Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                  <Target className="w-4 h-4" />
                  <span>
                    {learner.placementResult
                      ? isEnOnly
                        ? 'Your Personalized Next Step'
                        : 'گام پیشنهادی بعدی بر اساس عملکرد شما'
                      : isEnOnly
                        ? 'Step 1 · Start With CEFR Placement'
                        : 'گام اول · تعیین سطح استاندارد CEFR'}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {learner.placementResult && recommendedNode
                    ? isEnOnly
                      ? `${recommendedNode.code}: ${recommendedNode.titleEn}`
                      : `${recommendedNode.code}: ${recommendedNode.titleFa}`
                    : isEnOnly
                      ? 'Calibrate Your General & Civil Engineering English Level'
                      : 'سطح انگلیسی عمومی و آمادگی متون عمران خود را بسنجید'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {learner.placementResult
                    ? isEnOnly
                      ? learner.placementResult.recommendedSummaryEn
                      : learner.placementResult.recommendedSummaryFa
                    : isEnOnly
                      ? 'Complete the 16-question diagnostic covering Grammar, Vocabulary, Reading, and Civil ESP to calibrate your starting node on the Skill Tree.'
                      : 'با پاسخ به ۱۶ سؤال کوتاه در گرامر، واژگان، درک مطلب و اصطلاحات عمران، نقطه شروع دقیق خود را در نقشه مهارت‌ها مشخص کنید.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 [&_button]:max-w-full [&_button]:whitespace-normal [&_button]:h-auto [&_button]:min-h-12 [&_button]:py-2">
                {learner.placementResult &&
                recommendedNode?.status === 'active' &&
                recommendedNode.lessonIds[0] ? (
                  <UniversityGlassButton
 size="lg"
 material="tinted"
 onClick={() => openLesson(recommendedNode.lessonIds[0])}
 className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]"
 >
                    {isEnOnly ? 'Start Recommended Lesson' : 'شروع درس پیشنهادی شما'}
                  </UniversityGlassButton>
                ) : (
                  <UniversityGlassButton
 size="lg"
 material="tinted"
 onClick={() =>
 setActiveTab(learner.placementResult ? 'skill_tree' : 'placement')
 }
 className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]"
 >
                    {learner.placementResult
                      ? isEnOnly
                        ? 'Open Recommended Skill Tree'
                        : 'ورود به نقشه مهارت‌ها'
                      : isEnOnly
                        ? 'Start CEFR Placement Test'
                        : 'شروع آزمون تعیین سطح CEFR'}
                  </UniversityGlassButton>
                )}
                <UniversityGlassButton
 size="lg"
 material="clear"
 tint={0.35}
 onClick={() => setActiveTab('general_lessons')}
 >
                  {isEnOnly ? 'Browse General Lessons (Pre-A1–C2)' : 'مشاهده دروس انگلیسی عمومی'}
                </UniversityGlassButton>
              </div>
            </div>

            {/* Daily Quests */}
            <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#007AFF]" />
                  <span>{isEnOnly ? 'Daily Quests' : 'مأموریت‌های روزانه'}</span>
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {isEnOnly ? 'Real study only' : 'مبتنی بر مطالعه واقعی'}
                </span>
              </div>

              <div className="space-y-3.5">
                {summary.quests.map((quest) => {
                  const pct = Math.min(100, Math.round((quest.current / quest.target) * 100));
                  return (
                    <div key={quest.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <span className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          {quest.completed && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          )}
                          {isEnOnly ? quest.titleEn : quest.titleFa}
                        </span>
                        <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                          {quest.current}/{quest.target}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            quest.completed ? 'bg-emerald-600' : 'bg-[#173B59] dark:bg-[#0A84FF]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Real Section 8 Performance Analytics & Realistic Study Plan */}
          <EnglishAnalyticsPanel
            langMode={langMode}
            learner={learner}
            skillTree={FAC13_SKILL_TREE}
            onChangeDailyGoalXp={handleChangeDailyGoalXp}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />

          {/* Achievements + Phased Rollout Transparency */}
          <div className="bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Award className="w-4 h-4 text-[#007AFF]" />
                <span>{isEnOnly ? 'Progress Achievements' : 'نشان‌های پیشرفت واقعی'}</span>
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {learner.unlockedAchievementIds.length} / {ENGLISH_ACHIEVEMENT_CATALOG.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {ENGLISH_ACHIEVEMENT_CATALOG.map((ach) => {
                const isUnlocked = unlockedSet.has(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`rounded-xl border p-3.5 space-y-1 ${
                      isUnlocked
                        ? 'border-[#007AFF]/70 bg-[#F2F8FF] dark:bg-[#1A2D3F]'
                        : 'border-[#647783]/22 dark:border-[#243B4E] bg-slate-50/60 dark:bg-[#0D1C29] opacity-75'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between gap-1">
                      <span>{isEnOnly ? ach.titleEn : ach.titleFa}</span>
                      {isUnlocked && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {isEnOnly ? ach.descriptionEn : ach.descriptionFa}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* All 7 Phases Complete Status Note */}
          <div className="bg-slate-50 dark:bg-[#0D1C29] border border-[#647783]/22 dark:border-[#243B4E] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              <BookOpen className="w-4 h-4 text-[#173B59] dark:text-[#64B5FF] mt-0.5 shrink-0" />
              <span>
                {isEnOnly
                  ? 'All 7 Phases Complete (100% Static-Host & Offline Ready): General English (Pre-A1–C2), 7 Civil ESP Domains, 70-Term Technical Glossary, SM-2 Smart Review & Mistake Notebook, Civil M.Sc. (1264) Timed Mock Exams, Real Analytics, and the Zero-API Smart Coach are fully active.'
                  : 'تمامی ۷ فاز دانشکده زبان تکمیل شد (۱۰۰٪ مستقل، رایگان و بدون نیاز به API روی هر هاست استاتیک): انگلیسی عمومی (Pre-A1 تا C2)، ۷ گرایش تخصصی عمران، واژه‌نامه ۷۰ اصطلاحی، مرور SM-2 و دفترچه اشتباهات، شبیه‌ساز ارشد ۱۲۶۴، تحلیل عملکرد واقعی و مربی هوشمند آفلاین همگی فعال هستند.'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ===================== TAB 2: GENERAL ENGLISH LESSONS (Pre-A1–C2) ===================== */}
      {activeTab === 'general_lessons' && (
        <EnglishGeneralTrackView
          langMode={langMode}
          activeLessonId={activeLessonId}
          completedLessonIds={learner.completedLessonIds}
          recommendedLessonId={
            recommendedNode?.track === 'general' ? recommendedNode.lessonIds[0] : undefined
          }
          favoriteTermIds={learner.favoriteTermIds}
          accent={learner.accentPreference}
          speechRate={learner.speechRate}
          onSelectLesson={setActiveLessonId}
          onExerciseOutcome={handleExerciseOutcome}
          onToggleSaveKeyWord={handleToggleSaveKeyWord}
          onCompleteLesson={handleCompleteLesson}
          onOpenCrossFaculty={onOpenCrossFaculty}
        />
      )}

      {/* ===================== TAB 3: 7-DOMAIN CIVIL ESP TRACK ===================== */}
      {activeTab === 'esp_civil' && (
        <EnglishEspTrackView
          langMode={langMode}
          activeLessonId={activeEspLessonId}
          completedLessonIds={learner.completedLessonIds}
          favoriteTermIds={learner.favoriteTermIds}
          accent={learner.accentPreference}
          speechRate={learner.speechRate}
          onSelectLesson={setActiveEspLessonId}
          onOpenGlossaryForDomain={openGlossaryForDomain}
          onExerciseOutcome={handleExerciseOutcome}
          onToggleSaveKeyWord={handleToggleSaveKeyWord}
          onCompleteLesson={handleCompleteLesson}
          onOpenCrossFaculty={onOpenCrossFaculty}
        />
      )}

      {/* ===================== TAB 4: CIVIL ENGINEERING TECHNICAL GLOSSARY ===================== */}
      {activeTab === 'glossary' && (
        <EnglishGlossaryView
          key={`${glossaryDomainRequest.domain}-${glossaryDomainRequest.nonce}`}
          langMode={langMode}
          initialDomain={glossaryDomainRequest.domain}
          favoriteTermIds={learner.favoriteTermIds}
          accent={learner.accentPreference}
          speechRate={learner.speechRate}
          onToggleFavoriteTerm={handleToggleGlossaryTerm}
          onRateFlashcard={handleRateFlashcard}
          onCompleteVocabQuiz={handleCompleteVocabQuiz}
          onOpenCrossFaculty={onOpenCrossFaculty}
        />
      )}

      {/* ===================== TAB 5: SMART REVIEW SM-2 & MISTAKE NOTEBOOK ===================== */}
      {activeTab === 'review_studio' && (
        <EnglishReviewStudioView
          langMode={langMode}
          srsCards={learner.srsCards}
          mistakeNotebook={learner.mistakeNotebook}
          accent={learner.accentPreference}
          speechRate={learner.speechRate}
          onRateSrsCard={handleRateSrsCard}
          onAddStarterDeck={handleAddStarterDeck}
          onResolveMistake={handleResolveMistake}
          onReopenMistake={handleReopenMistake}
          onOpenGlossary={() => setActiveTab('glossary')}
        />
      )}

      {/* ===================== TAB 6: CIVIL M.SC. 1264 PREP STUDIO ===================== */}
      {activeTab === 'msc_1264' && (
        <EnglishMsc1264View
          langMode={langMode}
          examAttempts={learner.examAttempts}
          onSubmitMockExam={handleSubmitMockExam}
          onOpenLesson={openLesson}
          onOpenReviewStudio={() => setActiveTab('review_studio')}
        />
      )}

      {/* ===================== TAB 7: OFFLINE SMART COACH (ZERO API) ===================== */}
      {activeTab === 'smart_coach' && (
        <EnglishSmartCoachView
          langMode={langMode}
          favoriteTermIds={learner.favoriteTermIds}
          accent={learner.accentPreference}
          speechRate={learner.speechRate}
          onToggleFavoriteTerm={handleToggleGlossaryTerm}
          onOpenLesson={openLesson}
        />
      )}

      {/* ===================== TAB 8: PLACEMENT ===================== */}
      {activeTab === 'placement' && (
        <EnglishPlacementView
          langMode={langMode}
          existingResult={learner.placementResult}
          accent={learner.accentPreference}
          speechRate={learner.speechRate}
          onCompletePlacement={handleCompletePlacement}
          onJumpToSkillTree={() => setActiveTab('skill_tree')}
        />
      )}

      {/* ===================== TAB 8: SKILL TREE ===================== */}
      {activeTab === 'skill_tree' && (
        <EnglishSkillTreeView
          langMode={langMode}
          completedNodeIds={learner.completedNodeIds}
          recommendedNodeId={recommendedNode?.id}
          onOpenLesson={openLesson}
          onOpenCrossFaculty={onOpenCrossFaculty}
        />
      )}

      {/* ===================== TAB 9: VERIFIED LIBRARY ===================== */}
      {activeTab === 'library' && <EnglishBibliographyView langMode={langMode} />}
    </UniversityHubShell>
  );
};
