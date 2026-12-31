import { daysToExam } from '../../lib/journey/today';
import { useJourneyOwner } from '../journey/useJourneyOwner';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { ReverseNavigation, useReverseSection } from './ReverseNavigation';
import type { Item } from '../../lib/journey/missions';
import { bankItem } from '../../lib/journey/question_practice';
import type { LangMode } from '../../contracts/app';
import type {
  AttemptRecord,
  FormulaRating,
  MemoryArcadeProgress,
  MemoryDomain,
  PersistedProgress,
  QuizMode,
  SubjectId,
  ViewTab,
} from '../../contracts/konkoor_reverse';
import { QUESTION_BANK } from '../../data/konkoor_reverse/question_bank';
import { KONKOOR_FORMULAS } from '../../data/konkoor_reverse/formulas';
import { getMissedQuestionIds } from '../../lib/konkoor_reverse/adaptive_engine';
import { computeFormulaStats, reviewFormula } from '../../lib/konkoor_reverse/formula_engine';
import { loadQuizDraft } from '../../lib/konkoor_reverse/quiz_session';
import { summarizeAttempts } from '../../lib/konkoor_reverse/scoring';
import { createEmptyMemoryArcade, withoutAttemptHistory, loadProgress, saveProgress } from '../../lib/konkoor_reverse/storage';
import { FormulasView } from './FormulasView';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import { OverviewView } from './OverviewView';
import { PatternsView } from './PatternsView';
import { QuizView, type QuizPreset } from './QuizView';
import { RepeatedQuestionsView } from './RepeatedQuestionsView';
import { ShortcutsView } from './ShortcutsView';
import { WeaknessView } from './WeaknessView';
import { ZeroPaperToolbox } from './ZeroPaperToolbox';
import './reverse_glass.css';
import './reverse_dashboard.css';


const MemoryGamesView = lazyWithRetry(() =>
  import('./MemoryGamesView').then(module => ({default: module.MemoryGamesView}))
);

interface KonkoorReverseHubProps {
  langMode: LangMode;
  examDate?: string;
  onUpdateExamDate?: (date: string) => void;
  onOpenArchive?: () => void;
  onPractice: (item: Item) => void;
  onArcadeXp: (xp: number) => void;
}

export function KonkoorReverseHub(props: KonkoorReverseHubProps) {
  const owner = useJourneyOwner() ?? null;
  return <StudentHub key={owner ? 'user:' + owner : 'guest'} {...props} owner={owner}/>;
}

const VALID_GAME_DOMAINS = new Set<MemoryDomain>([
  'english',
  'math',
  'mental',
  'formulas',
  'shortcuts',
  'concepts',
]);

function readHistoryGameDomain(): MemoryDomain {
  if (typeof window === 'undefined') return 'english';
  const candidate = window.history.state?.reverseGameDomain;
  return typeof candidate === 'string' && VALID_GAME_DOMAINS.has(candidate as MemoryDomain)
    ? (candidate as MemoryDomain)
    : 'english';
}

function StudentHub({
  langMode, examDate, onUpdateExamDate, onOpenArchive, onPractice, onArcadeXp, owner,
}: KonkoorReverseHubProps & { owner: string | null }) {
  const isEn = langMode === 'en';
  const {tab: activeTab, subject, go: setActiveTab} = useReverseSection();
  const [progress, setProgress] = useState<PersistedProgress>(() => loadProgress(owner));
  const [quizPreset, setQuizPreset] = useState<QuizPreset | null>(null);
  const [gameDomain, setGameDomain] = useState<MemoryDomain>(readHistoryGameDomain);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    const syncDomain = () => {
      if (window.history.state?.journeyPage === 'reverse_engineering') {
        const nextDomain = readHistoryGameDomain();
        setGameDomain(nextDomain);
      }
    };
    window.addEventListener('popstate', syncDomain);
    return () => window.removeEventListener('popstate', syncDomain);
  }, []);

  useEffect(() => {
    const saved = saveProgress(progress, owner);
    setSaveFailed(!saved);
    if (saved && owner) onArcadeXp(progress.memoryArcade?.xp ?? 0);
  }, [progress, owner, onArcadeXp]);

  const practice = (id: string) => {
    const item = bankItem(id);
    if (item) onPractice(item);
  };

  // Canonical exam date: prefer /journey's examDate when wired; never invent a fake date if unset.
  const usesCanonicalExamDate = typeof onUpdateExamDate === 'function';
  const effectiveExamDate = usesCanonicalExamDate
    ? (examDate ?? '')
    : progress.targetExamDate;
  const daysLeft = daysToExam(effectiveExamDate, new Date());

  const summary = useMemo(() => summarizeAttempts(progress.attempts), [progress.attempts]);
  const missedCount = useMemo(
    () => {
      const missed = new Set(getMissedQuestionIds(progress.attempts));
      return QUESTION_BANK.filter(q => missed.has(q.id)).length;
    },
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
    [onOpenArchive, setActiveTab]
  );

  const handleLaunchQuiz = useCallback(
    (
      mode: QuizMode,
      subject: SubjectId | 'all' = 'all',
      subtopicId: string | 'all' = 'all',
      options?: Pick<QuizPreset, 'limit' | 'missedOnly'>
    ) => {
      setQuizPreset({
        mode,
        subject,
        subtopicId,
        autoStart: true,
        ...options,
      });
      setActiveTab('quiz');
    },
    [setActiveTab]
  );

  const handleSubtopicQuiz = (subject: SubjectId, subtopicId?: string) =>
    handleLaunchQuiz('custom', subject, subtopicId);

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

  const handleUpdateMemoryArcade = useCallback(
    (updater: (prev: MemoryArcadeProgress) => MemoryArcadeProgress) => {
      setProgress((prev) => ({
        ...prev,
        memoryArcade: updater(prev.memoryArcade ?? createEmptyMemoryArcade()),
      }));
    },
    []
  );

  const handleOpenMemoryDomain = useCallback(
    (domain: MemoryDomain) => {
      setGameDomain(domain);
      setActiveTab('games');
    },
    [setActiveTab]
  );

  const handleOpenFormulaGames = useCallback(
    () => handleOpenMemoryDomain('formulas'),
    [handleOpenMemoryDomain]
  );

  const handleOpenShortcutGames = useCallback(
    () => handleOpenMemoryDomain('shortcuts'),
    [handleOpenMemoryDomain]
  );

  const handleOpenConceptGames = useCallback(
    () => handleOpenMemoryDomain('concepts'),
    [handleOpenMemoryDomain]
  );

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

  const handleResetProgress = useCallback(() => setProgress(withoutAttemptHistory), []);

  return (
    <section className="kr-shell" dir={isEn ? 'ltr' : 'rtl'} data-testid="konkoor-reverse-hub">
      <ReverseNavigation lang={langMode} active={activeTab} go={setActiveTab}
        archive={onOpenArchive} due={formulaStats.dueCount} missed={missedCount}/>
      {saveFailed && <p role="alert">{isEn ? 'Unable to save on this device.' : 'پیشرفت در این دستگاه ذخیره نشد.'}</p>}
      <div key={activeTab} role="tabpanel" id="kr-pane" aria-labelledby={'kr-' + activeTab}
        className="kr-pane" dir={isEn && activeTab === 'overview' ? 'ltr' : 'rtl'} data-section={activeTab}>
        {activeTab === 'overview' && (
          <OverviewView
            lang={langMode}
            start={() => loadQuizDraft(owner) ? setActiveTab('quiz') : handleLaunchQuiz('adaptive', 'all', 'all', {missedOnly: missedCount > 0})}
            openReport={() => setActiveTab('weakness')}
            openPatterns={id => setActiveTab('patterns', id)}
            practice={practice}
            summary={summary}
            missedCount={missedCount}
            onLaunchQuiz={handleLaunchQuiz}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'repeats' && (
          <RepeatedQuestionsView
            practice={practice}
            onOpenConceptGames={handleOpenConceptGames}
          />
        )}

        {activeTab === 'patterns' && (
          <PatternsView initialSubject={subject}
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
            onOpenFormulaGames={handleOpenFormulaGames}
          />
        )}

        {activeTab === 'games' && (
          <Suspense fallback={<p role="status">{isEn ? 'Loading games…' : 'در حال بارگذاری بازی‌ها…'}</p>}>
            <MemoryGamesView
              arcade={progress.memoryArcade ?? createEmptyMemoryArcade()}
              formulaProgress={progress.formulaProgress}
              domain={gameDomain}
              onChangeDomain={setGameDomain}
              onUpdateArcade={handleUpdateMemoryArcade}
              onReviewFormula={handleReviewFormula}
            />
          </Suspense>
        )}

        {activeTab === 'shortcuts' && (
          <ShortcutsView
            masteredIds={progress.masteredShortcutIds ?? []}
            onToggleMastered={handleToggleMasteredShortcut}
            onStartSubtopicQuiz={(subject, subtopicId) =>
              handleSubtopicQuiz(subject, subtopicId)
            }
            onOpenShortcutGames={handleOpenShortcutGames}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizView
            owner={owner}
            progress={progress}
            preset={quizPreset}
            onLeave={() => setActiveTab('overview')}
            onRecordAttempt={handleRecordAttempt}
            onRecordAttemptsBatch={handleRecordAttemptsBatch}
            onToggleBookmark={handleToggleBookmark}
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
            onStudyDay={day => handleLaunchQuiz(
              day.actionType === 'sprint' ? 'sprint' : day.subject === 'all' ? 'adaptive' : 'custom',
              day.subject, day.subtopicId, {limit: day.targetQuestions, missedOnly: day.actionType === 'review'}
            )}
            onReview={() => handleLaunchQuiz('adaptive', 'all', 'all', {missedOnly: true})}
            onOpenPatterns={() => setActiveTab('patterns')}
          />
        )}
      </div>
      <ZeroPaperToolbox />
    </section>
  );
}

export default KonkoorReverseHub;
