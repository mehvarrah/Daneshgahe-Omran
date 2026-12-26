import { useJourneyOwner } from '../journey/useJourneyOwner';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Archive,
  ArrowLeft,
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
import { clearQuizDraft } from '../../lib/konkoor_reverse/quiz_session';
import { daysUntilDate, summarizeAttempts, toPersianDigits } from '../../lib/konkoor_reverse/scoring';
import { clearProgress, loadProgress, saveProgress } from '../../lib/konkoor_reverse/storage';
import { FormulasView } from './FormulasView';
import { OverviewView } from './OverviewView';
import { PatternsView } from './PatternsView';
import { QuizView, type QuizPreset } from './QuizView';
import { RepeatedQuestionsView } from './RepeatedQuestionsView';
import { ShortcutsView } from './ShortcutsView';
import { WeaknessView } from './WeaknessView';
import './reverse_glass.css';

type HubTab = Exclude<ViewTab, 'archive'>;

interface KonkoorReverseHubProps {
  langMode: LangMode;
  examDate?: string;
  onUpdateExamDate?: (date: string) => void;
  onOpenArchive?: () => void;
  onBackToRoadmap?: () => void;
}

const HUB_TABS: Array<{
  id: HubTab;
  fa: string;
  en: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', fa: 'نمای کلی', en: 'Overview', icon: LayoutDashboard },
  { id: 'repeats', fa: 'سؤالات تکراری', en: 'Repeats', icon: Repeat2 },
  { id: 'patterns', fa: 'الگوهای طراح', en: 'Patterns', icon: Compass },
  { id: 'formulas', fa: 'فرمول‌ها و لایتنر', en: 'Formulas', icon: Sigma },
  { id: 'shortcuts', fa: 'میانبرها و تله‌ها', en: 'Shortcuts', icon: Zap },
  { id: 'quiz', fa: 'آزمون هوشمند', en: 'Smart Quiz', icon: Target },
  { id: 'weakness', fa: 'تحلیل نقاط ضعف', en: 'Weakness', icon: Activity },
];

export function KonkoorReverseHub({
  langMode,
  examDate,
  onUpdateExamDate,
  onOpenArchive,
  onBackToRoadmap,
}: KonkoorReverseHubProps) {
  const owner = useJourneyOwner();
  const isEn = langMode === 'en';
  const [activeTab, setActiveTab] = useState<HubTab>('overview');
  const [progress, setProgress] = useState<PersistedProgress>(() => loadProgress(owner));
  const [quizPreset, setQuizPreset] = useState<QuizPreset | null>(null);
  const loadedOwnerRef = useRef<string | null>(owner);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Safely reload when authenticated owner changes so previous account data NEVER overwrites the new owner.
  useEffect(() => {
    if (loadedOwnerRef.current !== owner) {
      loadedOwnerRef.current = owner;
      setProgress(loadProgress(owner));
    }
  }, [owner]);

  useEffect(() => {
    if (loadedOwnerRef.current !== owner) return;
    saveProgress(progress, owner);
  }, [progress, owner]);

  // Keep active mobile tab smoothly centered in the horizontal rail.
  useEffect(() => {
    const el = tabRefs.current[activeTab];
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [activeTab]);

  // Canonical exam date: prefer /journey's examDate when wired; never invent a fake date if unset.
  const usesCanonicalExamDate = typeof onUpdateExamDate === 'function';
  const effectiveExamDate = usesCanonicalExamDate
    ? (examDate ?? '')
    : progress.targetExamDate;
  const daysLeft = useMemo(
    () => (effectiveExamDate.trim().length >= 8 ? daysUntilDate(effectiveExamDate) : null),
    [effectiveExamDate]
  );

  const summary = useMemo(() => summarizeAttempts(progress.attempts), [progress.attempts]);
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

  const handleRecordAttemptsBatch = useCallback((attempts: AttemptRecord[]) => {
    if (attempts.length === 0) return;
    setProgress((prev) => ({
      ...prev,
      attempts: [...prev.attempts, ...attempts],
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

  const handleUpdateTargetDate = useCallback(
    (date: string) => {
      onUpdateExamDate?.(date);
      setProgress((prev) => ({
        ...prev,
        targetExamDate: date,
      }));
    },
    [onUpdateExamDate]
  );

  const handleUpdateDailyMinutes = useCallback((minutes: 15 | 30 | 60) => {
    setProgress((prev) => ({
      ...prev,
      dailyStudyMinutes: minutes,
    }));
  }, []);

  const handleResetProgress = useCallback(() => {
    clearQuizDraft(owner);
    const fresh = clearProgress(owner);
    setProgress(
      usesCanonicalExamDate
        ? { ...fresh, targetExamDate: effectiveExamDate }
        : fresh
    );
  }, [owner, usesCanonicalExamDate, effectiveExamDate]);

  const BackIcon = isEn ? ArrowLeft : ArrowRight;

  return (
    <section
      className="kr-shell space-y-4 sm:space-y-5 min-w-0 pb-24 sm:pb-20"
      dir={isEn ? 'ltr' : 'rtl'}
      data-testid="konkoor-reverse-hub"
      aria-label={
        isEn
          ? 'Civil M.Sc. Konkoor Reverse Engineering Hub'
          : 'مهندس معکوس کنکور ارشد عمران'
      }
    >
      {/* Compact Liquid Glass Header */}
      <header className="kr-glass rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#0066D6]/20 bg-[#E5F2FF] text-[#0066D6] dark:border-[#64B5FF]/25 dark:bg-[#173B59] dark:text-[#64B5FF]">
              <FlaskConical className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-[#102B42] sm:text-xl dark:text-[#E6EDF3]">
                  {isEn
                    ? 'Konkoor Reverse Engineering'
                    : 'مهندس معکوس کنکور ارشد عمران'}
                </h1>
                <span className="rounded-md border border-[#C5D6E0] bg-[#F2F6FA] px-2 py-0.5 text-xs font-bold text-[#173B59] tabular-nums dark:border-[#395570] dark:bg-[#173B59] dark:text-[#9AC0DC]">
                  {isEn ? 'Code 1264 · 1394–1405' : 'کد ۱۲۶۴ · تحلیل ۱۳۹۴ تا ۱۴۰۵'}
                </span>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-[#516B7E] dark:text-[#9AC0DC]">
                {isEn
                  ? 'Statistical breakdown of 12 official Civil M.Sc. exams: recurring topics, Leitner formulas, shortcuts, adaptive drills, and weakness planner.'
                  : 'تحلیل ۱۲ دوره رسمی کنکور عمران: سؤالات پرتکرار، الگوهای طراح، فرمول‌نامه لایتنر، میانبرها و آزمون هوشمند تطبیقی.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenArchive && (
              <button
                type="button"
                onClick={onOpenArchive}
                data-testid="reverse-open-archive"
                className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl border border-[#0066D6]/30 bg-[#E5F2FF] px-3.5 py-2 text-xs sm:text-[13px] font-bold text-[#0066D6] transition-colors hover:bg-[#D4E8FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066D6] dark:border-[#64B5FF]/35 dark:bg-[#173B59] dark:text-[#64B5FF] dark:hover:bg-[#1F4E75]"
              >
                <Archive className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{isEn ? '12-Year Archive' : 'آرشیو ۱۲‌ساله'}</span>
              </button>
            )}
            {onBackToRoadmap && (
              <button
                type="button"
                onClick={onBackToRoadmap}
                className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl border border-[#C5D6E0] bg-white/80 px-3.5 py-2 text-xs sm:text-[13px] font-semibold text-[#516B7E] transition-colors hover:bg-[#F2F6FA] hover:text-[#102B42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066D6] dark:border-[#395570] dark:bg-[#13314B] dark:text-[#9AC0DC] dark:hover:bg-[#173B59] dark:hover:text-[#E6EDF3]"
              >
                <BackIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{isEn ? 'Roadmap' : 'نقشه مسیر'}</span>
              </button>
            )}
          </div>
        </div>

        {isEn && (
          <div
            dir="ltr"
            className="mt-3 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC]/80 px-3 py-2 text-xs text-[#516B7E] dark:border-[#244766] dark:bg-[#13314B]/80 dark:text-[#9AC0DC]"
          >
            Official Code 1264 exam breakdowns, question stems, and Leitner notes are authored in Persian to match the Sanjesh exam booklets.
          </div>
        )}
      </header>

      {/* Single-Row Scrollable Liquid Glass Tab Rail (Never a 4-row mobile wall) */}
      <nav
        role="tablist"
        aria-label={isEn ? 'Reverse Engineering Sections' : 'بخش‌های مهندس معکوس کنکور'}
        className="kr-glass kr-tab-rail gap-1.5 rounded-2xl p-1.5"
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
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-testid={`reverse-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-sm sm:text-[13px] font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066D6] ${
                isActive
                  ? 'bg-[#0066D6] text-white shadow-xs dark:bg-[#1D67A0]'
                  : 'text-[#516B7E] hover:bg-[#F2F6FA] hover:text-[#102B42] dark:text-[#9AC0DC] dark:hover:bg-[#173B59] dark:hover:text-[#E6EDF3]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{isEn ? tab.en : tab.fa}</span>
              {badge > 0 && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-[#E5F2FF] text-[#0066D6] dark:bg-[#173B59] dark:text-[#64B5FF]'
                  }`}
                >
                  {isEn ? badge : toPersianDigits(badge)}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active View Panel (Persian analytical views keep explicit RTL direction) */}
      <div className="min-w-0" dir="rtl">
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
            owner={owner}
            progress={progress}
            preset={quizPreset}
            onRecordAttempt={handleRecordAttempt}
            onRecordAttemptsBatch={handleRecordAttemptsBatch}
            onToggleBookmark={handleToggleBookmark}
            onOpenArchive={onOpenArchive}
            onClearPreset={() => setQuizPreset(null)}
          />
        )}

        {activeTab === 'weakness' && (
          <WeaknessView
            progress={progress}
            examDate={effectiveExamDate}
            daysLeft={daysLeft}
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
