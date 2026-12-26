import { useJourneyOwner } from '../journey/useJourneyOwner';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Archive,
  ArrowRight,
  Compass,
  FlaskConical,
  LayoutDashboard,
  Repeat2,
  Sigma,
  Target,
  Zap,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type {
  AttemptRecord,
  FormulaRating,
  PersistedProgress,
  QuizMode,
  SubjectId,
  ViewTab,
} from '../../contracts/konkoor_reverse';
import { KONKOOR_FORMULAS } from '../../data/konkoor_reverse/formulas';
import { getMissedQuestionIds } from '../../lib/konkoor_reverse/adaptive_engine';
import { computeFormulaStats, reviewFormula } from '../../lib/konkoor_reverse/formula_engine';
import { daysUntilDate, summarizeAttempts, toPersianDigits } from '../../lib/konkoor_reverse/scoring';
import { clearProgress, loadProgress, saveProgress } from '../../lib/konkoor_reverse/storage';
import { FormulasView } from './FormulasView';
import { OverviewView } from './OverviewView';
import { PatternsView } from './PatternsView';
import { QuizView, type QuizPreset } from './QuizView';
import { RepeatedQuestionsView } from './RepeatedQuestionsView';
import { ShortcutsView } from './ShortcutsView';
import { WeaknessView } from './WeaknessView';

type HubTab = Exclude<ViewTab, 'archive'>;

interface KonkoorReverseHubProps {
  langMode: LangMode;
  onOpenArchive?: () => void;
  onBackToRoadmap?: () => void;
}

const HUB_TABS: Array<{
  id: HubTab;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'نمای کلی', icon: LayoutDashboard },
  { id: 'repeats', label: 'سؤالات تکراری', icon: Repeat2 },
  { id: 'patterns', label: 'الگوهای طراح', icon: Compass },
  { id: 'formulas', label: 'فرمول‌ها و لایتنر', icon: Sigma },
  { id: 'shortcuts', label: 'میانبرها و تله‌ها', icon: Zap },
  { id: 'quiz', label: 'آزمون هوشمند', icon: Target },
  { id: 'weakness', label: 'تحلیل نقاط ضعف', icon: Activity },
];

export function KonkoorReverseHub({
  langMode,
  onOpenArchive,
  onBackToRoadmap,
}: KonkoorReverseHubProps) {
  const owner = useJourneyOwner();
  const [activeTab, setActiveTab] = useState<HubTab>('overview');
  const [progress, setProgress] = useState<PersistedProgress>(() => loadProgress(owner));
  const [quizPreset, setQuizPreset] = useState<QuizPreset | null>(null);

  useEffect(() => {
    saveProgress(progress, owner);
  }, [progress, owner]);

  const summary = useMemo(() => summarizeAttempts(progress.attempts), [progress.attempts]);
  const daysLeft = useMemo(
    () => daysUntilDate(progress.targetExamDate),
    [progress.targetExamDate]
  );
  const missedCount = useMemo(
    () => getMissedQuestionIds(progress.attempts).length,
    [progress.attempts]
  );
  const formulaStats = useMemo(
    () => computeFormulaStats(KONKOOR_FORMULAS, progress.formulaProgress ?? {}),
    [progress.formulaProgress]
  );

  const handleNavigate = useCallback(
    (tab: ViewTab) => {
      if (tab === 'archive') {
        onOpenArchive?.();
        return;
      }
      setActiveTab(tab);
    },
    [onOpenArchive]
  );

  const handleLaunchQuiz = useCallback(
    (
      mode: QuizMode,
      subject: SubjectId | 'all' = 'all',
      subtopicId: string | 'all' = 'all'
    ) => {
      setQuizPreset({
        mode,
        subject,
        subtopicId,
        autoStart: true,
        stamp: Date.now(),
      });
      setActiveTab('quiz');
    },
    []
  );

  const handleSubtopicQuiz = useCallback(
    (subject: SubjectId, subtopicId?: string) => {
      setQuizPreset({
        mode: 'custom',
        subject,
        subtopicId: subtopicId ?? 'all',
        autoStart: true,
        stamp: Date.now(),
      });
      setActiveTab('quiz');
    },
    []
  );

  const handleRecordAttempt = useCallback((attempt: AttemptRecord) => {
    setProgress((prev) => ({
      ...prev,
      attempts: [...prev.attempts, attempt],
    }));
  }, []);

  const handleToggleBookmark = useCallback((questionId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(questionId);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((id) => id !== questionId)
          : [...prev.bookmarkedIds, questionId],
      };
    });
  }, []);

  const handleToggleMasteredShortcut = useCallback((shortcutId: string) => {
    setProgress((prev) => {
      const list = prev.masteredShortcutIds ?? [];
      const exists = list.includes(shortcutId);
      return {
        ...prev,
        masteredShortcutIds: exists
          ? list.filter((id) => id !== shortcutId)
          : [...list, shortcutId],
      };
    });
  }, []);

  const handleReviewFormula = useCallback((formulaId: string, rating: FormulaRating) => {
    setProgress((prev) => {
      const currentMap = prev.formulaProgress ?? {};
      const nextState = reviewFormula(currentMap[formulaId], rating);
      return {
        ...prev,
        formulaProgress: {
          ...currentMap,
          [formulaId]: nextState,
        },
      };
    });
  }, []);

  const handleResetFormulaProgress = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      formulaProgress: {},
    }));
  }, []);

  const handleUpdateTargetDate = useCallback((date: string) => {
    setProgress((prev) => ({
      ...prev,
      targetExamDate: date,
    }));
  }, []);

  const handleUpdateDailyMinutes = useCallback((minutes: 15 | 30 | 60) => {
    setProgress((prev) => ({
      ...prev,
      dailyStudyMinutes: minutes,
    }));
  }, []);

  const handleResetProgress = useCallback(() => {
    setProgress(clearProgress(owner));
  }, [owner]);

  return (
    <section
      className="space-y-4 sm:space-y-5"
      dir="rtl"
      data-testid="konkoor-reverse-hub"
      aria-label="مهندس معکوس کنکور ارشد عمران"
    >
      {/* Unified Header Card */}
      <header className="rounded-2xl border border-[#D5E3EE] bg-white p-4 sm:p-5 dark:border-[#244766] dark:bg-[#102B42]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#E5F2FF] text-[#0066D6] dark:border-[#2C5A82] dark:bg-[#173B59] dark:text-[#64B5FF]">
              <FlaskConical className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-[#102B42] sm:text-xl dark:text-[#E6EDF3]">
                  مهندس معکوس کنکور ارشد عمران
                </h1>
                <span className="rounded-md border border-[#C5D6E0] bg-[#F2F6FA] px-2 py-0.5 text-[11px] font-bold text-[#173B59] tabular-nums dark:border-[#395570] dark:bg-[#173B59] dark:text-[#9AC0DC]">
                  کد ۱۲۶۴ · تحلیل ۱۳۹۴ تا ۱۴۰۵
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#516B7E] sm:text-sm dark:text-[#9AC0DC]">
                تحلیل آماری الگوهای طراح، سؤالات پرتکرار، بانک فرمول‌ها با جعبه لایتنر، میانبرها، آزمون هوشمند تطبیقی و تحلیل نقاط ضعف متصل به آرشیو رسمی ۱۲‌ساله دانشگاه عمران.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenArchive && (
              <button
                type="button"
                onClick={onOpenArchive}
                data-testid="reverse-open-archive"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#0066D6]/30 bg-[#E5F2FF] px-3.5 py-2 text-xs font-bold text-[#0066D6] transition-colors hover:bg-[#D4E8FF] dark:border-[#64B5FF]/35 dark:bg-[#173B59] dark:text-[#64B5FF] dark:hover:bg-[#1F4E75]"
              >
                <Archive className="h-4 w-4" aria-hidden="true" />
                <span>آرشیو ۱۲‌ساله و پاسخبرگ</span>
              </button>
            )}
            {onBackToRoadmap && (
              <button
                type="button"
                onClick={onBackToRoadmap}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#C5D6E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#516B7E] transition-colors hover:bg-[#F2F6FA] hover:text-[#102B42] dark:border-[#395570] dark:bg-[#13314B] dark:text-[#9AC0DC] dark:hover:bg-[#173B59] dark:hover:text-[#E6EDF3]"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                <span>بازگشت به نقشه مسیر</span>
              </button>
            )}
          </div>
        </div>

        {langMode === 'en' && (
          <div
            dir="ltr"
            className="mt-3 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3 py-2 text-xs text-[#516B7E] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#9AC0DC]"
          >
            Note: Reverse-engineered Civil M.Sc. Konkoor (Code 1264) analytics, repeated questions, Leitner formulas, shortcuts, and adaptive drills are currently presented in Persian.
          </div>
        )}
      </header>

      {/* Segmented Navigation Bar */}
      <nav
        role="tablist"
        aria-label="بخش‌های مهندس معکوس کنکور"
        className="flex flex-wrap gap-1.5 rounded-2xl border border-[#D5E3EE] bg-white p-1.5 dark:border-[#244766] dark:bg-[#102B42]"
      >
        {HUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const badge =
            tab.id === 'formulas' && formulaStats.dueCount > 0
              ? formulaStats.dueCount
              : tab.id === 'weakness' && missedCount > 0
                ? missedCount
                : 0;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-testid={`reverse-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[40px] flex-1 basis-[calc(50%-0.25rem)] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold whitespace-nowrap transition-colors sm:basis-auto sm:flex-initial sm:text-[13px] ${
                isActive
                  ? 'bg-[#173B59] text-white dark:bg-[#1F4E75]'
                  : 'text-[#516B7E] hover:bg-[#F2F6FA] hover:text-[#102B42] dark:text-[#9AC0DC] dark:hover:bg-[#173B59] dark:hover:text-[#E6EDF3]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
              {badge > 0 && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-[#E5F2FF] text-[#0066D6] dark:bg-[#173B59] dark:text-[#64B5FF]'
                  }`}
                >
                  {toPersianDigits(badge)}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active View Panel */}
      <div className="min-w-0">
        {activeTab === 'overview' && (
          <OverviewView
            daysLeft={daysLeft}
            summary={summary}
            missedCount={missedCount}
            onLaunchQuiz={handleLaunchQuiz}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'repeats' && <RepeatedQuestionsView />}

        {activeTab === 'patterns' && (
          <PatternsView
            onStartSubtopicQuiz={(subject, subtopicId) =>
              handleSubtopicQuiz(subject, subtopicId)
            }
          />
        )}

        {activeTab === 'formulas' && (
          <FormulasView
            formulaProgress={progress.formulaProgress ?? {}}
            onReviewFormula={handleReviewFormula}
            onResetFormulaProgress={handleResetFormulaProgress}
            onStartQuiz={(subject, subtopicId) => handleSubtopicQuiz(subject, subtopicId)}
          />
        )}

        {activeTab === 'shortcuts' && (
          <ShortcutsView
            masteredIds={progress.masteredShortcutIds ?? []}
            onToggleMastered={handleToggleMasteredShortcut}
            onStartSubtopicQuiz={(subject, subtopicId) =>
              handleSubtopicQuiz(subject, subtopicId)
            }
          />
        )}

        {activeTab === 'quiz' && (
          <QuizView
            progress={progress}
            preset={quizPreset}
            onRecordAttempt={handleRecordAttempt}
            onToggleBookmark={handleToggleBookmark}
            onClearPreset={() => setQuizPreset(null)}
          />
        )}

        {activeTab === 'weakness' && (
          <WeaknessView
            progress={progress}
            onUpdateTargetDate={handleUpdateTargetDate}
            onUpdateDailyMinutes={handleUpdateDailyMinutes}
            onResetProgress={handleResetProgress}
            onDrillSubtopic={(subject, subtopicId) =>
              handleSubtopicQuiz(subject, subtopicId)
            }
            onStartAdaptive={() => handleLaunchQuiz('adaptive')}
            onStartSprint={() => handleLaunchQuiz('sprint')}
            onOpenPatterns={() => setActiveTab('patterns')}
          />
        )}
      </div>
    </section>
  );
}

export default KonkoorReverseHub;
