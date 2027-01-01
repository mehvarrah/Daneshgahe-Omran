import { answerFeedback } from './answerFeedback';
import type { BankPosition } from '../../lib/journey/session_draft';
import { bankItem } from '../../lib/journey/question_practice';
import type { Item } from '../../lib/journey/missions';
import { SaveQuestion, type BookmarkProps } from './QuestionBookmarks';
import { useJourneyOwner } from './useJourneyOwner';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  BookOpen,
  Check,
  Grid3X3,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  FlaskConical,
  Gamepad2,
  History,
  Languages,
  Lightbulb,
  Map as MapIcon,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  ARSHAD_1264_EXAMS,
  ARSHAD_1264_SUBDISCIPLINES,
  ARSHAD_1264_SUBJECTS,
  ARSHAD_1264_SUBJECT_MAP,
  type ArshadChoice,
  type ArshadExamYear,
  type ArshadSubjectId,
} from '../../data/arshad/arshad_1264_exams';
import {
  getArshadQuestionsByYear,
  type ArshadExtractedQuestion,
} from '../../data/arshad/arshad_1264_questions';
import {
  formatCountdown,
  getArshadSolutionPresentation,
  getBestAttemptByYear,
  getRecommendedDurationSeconds,
  toLocaleDigits,
  type ArshadAttemptRecord,
  type ArshadExtractedExamReport,
} from '../../lib/journey/arshad_1264_engine';
import {
  resolveOfficialEnglishTranslationFa,
  resolveOfficialPassageTranslationFa,
} from '../../lib/journey/arshad_english_translations';
import {
  getExamSubjectBridgeCards,
  getKeyAlignmentLabel,
  getScientificAuditStatusForQuestion,
  getScientificStatusLabel,
  readArshadBridgeStore,
  recordPdfBookletJourneySession,
  type ArshadBridgeStore,
} from '../../lib/journey/arshad_scientific_audit';
import { buildArshadQuestionLessonUrl } from '../../lib/journey/missions';
import { RichMathText } from '../lesson/TextbookMath';
import type { ExamController } from './useTimedExam';
import { secondsLeft } from '../../lib/journey/timed_exam';
import { ArshadPdfBookletExamPanel } from './ArshadPdfBookletExamPanel';
import { ArshadPdfCrop } from './ArshadPdfCrop';
import { ArshadMockSimulator, type MockExamCompletionPayload } from './ArshadMockSimulator';
import type { MockHistoryRecord } from '../../lib/journey/arshad_mock_simulator';
import { ArshadScientificAuditHub } from './ArshadScientificAuditHub';
import { NativeEnglishExamCard } from './NativeEnglishExamCard';
import { NativeTechnicalExamCard } from './NativeTechnicalExamCard';
import {
  mapArshadSubjectToReverse,
  type ReverseDeepLink,
} from '../../lib/journey/journey_links';
import { optionDiagram } from './bookletDiagrams';
import { ExamHeader, ExamSubjects, type ExamCenterMode } from './ExamNavigation';

interface Arshad1264ExamCenterProps {
  practice?: BookmarkProps & { returnTo?: BankPosition; open: (item: Item, bank: BankPosition) => void };
  langMode: LangMode;
  history: ArshadAttemptRecord[];
  mockHistory?: readonly MockHistoryRecord[];
  mockSeenIds?: readonly string[];
  onMockComplete?: (payload: MockExamCompletionPayload) => void;
  controller: ExamController;
  initialYear?: ArshadExamYear['year'];
  initialSubject?: ArshadSubjectId | 'all';
  onBackToRoadmap?: () => void;
  onOpenSubjectRoadmap?: (subject: ArshadSubjectId) => void;
  onOpenReverse?: (target: ReverseDeepLink) => void;
  onOpenMistakes?: () => void;
  onOpenCustomExam?: (subject?: ArshadSubjectId) => void;
  onStartMission?: (missionId: string) => void;
}

const CHOICES: readonly ArshadChoice[] = [1, 2, 3, 4];

export const Arshad1264ExamCenter: React.FC<Arshad1264ExamCenterProps> = ({
  langMode,
  history,
  mockHistory,
  mockSeenIds,
  onMockComplete,
  controller,
  practice,
  initialYear = 1405,
  initialSubject = 'all',
  onBackToRoadmap,
  onOpenSubjectRoadmap,
  onOpenReverse,
  onOpenMistakes,
  onOpenCustomExam,
  onStartMission,
}) => {
  const owner = useJourneyOwner();
  const fa = langMode !== 'en';
  const t = useCallback((faText: string, enText: string) => (fa ? faText : enText), [fa]);
  const num = useCallback((val: number | string) => toLocaleDigits(val, fa), [fa]);

  const { draft, graded, act } = controller;
  const inProgress = !!draft && !draft.finishedAt;
  const reportRef = useRef<HTMLElement | null>(null);
  const listTopRef = useRef<HTMLDivElement | null>(null);
  const submitConfirmRef = useRef<HTMLDialogElement>(null);

  const [returnTo] = useState(inProgress ? undefined : practice?.returnTo);
  const [selectedYear, setSelectedYear] = useState<ArshadExamYear['year']>(inProgress ? draft.year : returnTo?.year ?? initialYear);
  const [mode, setMode] = useState<ExamCenterMode>(inProgress ? 'timed' : 'bank');
  const [subjectFilter, setSubjectFilter] = useState<ArshadSubjectId | 'all'>(inProgress ? draft.scope : returnTo?.subject ?? initialSubject);
  const [page, setPage] = useState<number>(inProgress ? draft.page : returnTo?.page ?? 1);

  useEffect(() => {
    // Keep the submitted year and subject selected when the timer stops.
    if (inProgress || returnTo || draft?.finishedAt) return;
    setSelectedYear(initialYear);
    setSubjectFilter(initialSubject);
  }, [initialYear, initialSubject, inProgress, returnTo]);
  const [jumpOpen, setJumpOpen] = useState<boolean>(false);

  // Mode 1: Descriptive Question Bank interactive state (keyed by question.id)
  const [bankSelections, setBankSelections] = useState<Record<string, ArshadChoice>>({});
  const [bankChecked, setBankChecked] = useState<Record<string, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!draft || draft.finishedAt) return;
    setSelectedYear(draft.year);
    setSubjectFilter(draft.scope);
    setMode('timed');
  }, [draft?.id, draft?.year, draft?.scope, draft?.finishedAt]);

  const selectedDraft = draft?.year === selectedYear && draft.scope === subjectFilter ? draft : null;
  const report = selectedDraft ? graded?.report : null;
  const timedAnswers = selectedDraft?.answers ?? {};
  const pdfTimedAnswers = timedAnswers;
  const timedReport = report && 'items' in report ? report : null;
  const pdfTimedReport = report && 'questions' in report ? report : null;
  const timerRunning = !!selectedDraft && !selectedDraft.pausedAt && !selectedDraft.finishedAt;
  const [now, setNow] = useState(Date.now);
  const [bridgeStore, setBridgeStore] = useState<ArshadBridgeStore>(() => readArshadBridgeStore(owner));
  const accountSyncNote = controller.synced
    ? t('کارنامه در حساب کاربری شما نیز ثبت شد.', 'Score synced to your account.') : null;

  const exam = useMemo(
    () => ARSHAD_1264_EXAMS.find((item) => item.year === selectedYear) ?? ARSHAD_1264_EXAMS[0],
    [selectedYear]
  );

  const yearQuestions = useMemo(() => getArshadQuestionsByYear(exam.year), [exam.year]);
  const isPdfOnly = yearQuestions.length === 0;
  const activeTimedReport = isPdfOnly ? pdfTimedReport : timedReport;
  const subjectBridgeById = useMemo(
    () => new Map(getExamSubjectBridgeCards(exam).map((c) => [c.subjectId, c])),
    [exam]
  );

  const filteredQuestions = useMemo(
    () =>
      subjectFilter === 'all'
        ? yearQuestions
        : yearQuestions.filter((q) => q.subjectId === subjectFilter),
    [yearQuestions, subjectFilter]
  );

  const pageSize = mode === 'bank' ? 1 : 10;
  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * pageSize;
  const visibleQuestions = useMemo(
    () => filteredQuestions.slice(pageStart, pageStart + pageSize),
    [filteredQuestions, pageStart, pageSize]
  );

  useEffect(() => {
    const restore = mode === 'bank' && returnTo?.year === exam.year && returnTo.subject === subjectFilter;
    setPage(mode === 'timed' ? selectedDraft?.page ?? 1 : restore ? returnTo.page : 1);
  }, [exam.year, subjectFilter, mode, selectedDraft?.id]);

  useEffect(() => {
    if (!timerRunning || mode !== 'timed') return;
    const refresh = () => setNow(Date.now());
    refresh();
    const timer = window.setInterval(refresh, 1000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [timerRunning, mode]);

  const totalBudgetSeconds = getRecommendedDurationSeconds(exam, subjectFilter);
  const remainingSeconds = selectedDraft ? Math.min(totalBudgetSeconds, secondsLeft(selectedDraft, now)) : totalBudgetSeconds;
  // Before the timer is started there is no draft for this year/scope yet:
  // timed options stay locked so a first click cannot silently start the clock.
  const examNotStarted = !selectedDraft;
  const locked = !!selectedDraft?.pausedAt || !!report || remainingSeconds === 0
    || (mode === 'timed' && examNotStarted);
  useEffect(() => {
    if (report && mode === 'timed') reportRef.current?.scrollIntoView({ block: 'start' });
  }, [report, mode]);
  useEffect(() => {
    // Time may expire while the submit confirmation is open; the exam is
    // already graded then, so the stale dialog must not stay over the report.
    if (report) submitConfirmRef.current?.close();
  }, [report]);

  const bestByYear = useMemo(() => getBestAttemptByYear(history), [history]);

  const yearHistory = useMemo(
    () => history.filter((item) => item.year === exam.year).slice(0, 4),
    [history, exam.year]
  );

  // Bank statistics for current filtered set
  const bankStats = useMemo(() => {
    let checked = 0;
    let correct = 0;
    for (const q of filteredQuestions) {
      if (bankChecked[q.id]) {
        checked += 1;
        if (bankSelections[q.id] === q.correctChoice) correct += 1;
      }
    }
    return {
      total: filteredQuestions.length,
      checked,
      correct,
    };
  }, [filteredQuestions, bankChecked, bankSelections]);

  const pdfScopeCounts = useMemo(() => {
    const activeSlices =
      subjectFilter === 'all'
        ? exam.subjects
        : exam.subjects.filter((s) => s.subjectId === subjectFilter);
    let keyed = 0;
    let answered = 0;
    for (const slice of activeSlices) {
      for (let q = slice.from; q <= slice.to; q += 1) {
        if (exam.answerKey[q - 1] !== null) {
          keyed += 1;
          if (pdfTimedAnswers[q] !== undefined) answered += 1;
        }
      }
    }
    return { keyed, answered };
  }, [exam, subjectFilter, pdfTimedAnswers]);

  const timedAnsweredCount = useMemo(() => {
    if (isPdfOnly) return pdfScopeCounts.answered;
    let count = 0;
    for (const q of filteredQuestions) {
      if (timedAnswers[q.id] !== undefined) count += 1;
    }
    return count;
  }, [isPdfOnly, pdfScopeCounts.answered, filteredQuestions, timedAnswers]);

  const timedTargetTotal = isPdfOnly ? pdfScopeCounts.keyed : filteredQuestions.length;
  const timedBlankCount = Math.max(0, timedTargetTotal - timedAnsweredCount);

  const timedResultById = useMemo(() => {
    const map = new Map<string, ArshadExtractedExamReport['items'][number]>();
    if (timedReport) {
      for (const item of timedReport.items) {
        map.set(item.id, item);
      }
    }
    return map;
  }, [timedReport]);

  const jumpToQuestion = (qIndex: number, qId: string) => {
    const targetPage = Math.floor(qIndex / pageSize) + 1;
    setJumpOpen(false);
    if (mode === 'timed' && inProgress) act({ type: 'page', page: targetPage });
    setPage(targetPage);
    window.setTimeout(() => {
      const el = document.querySelector(`[data-q-anchor="${qId}"]`);
      if (el instanceof HTMLElement) el.focus({ preventScroll: true });
      el?.scrollIntoView({ block: 'start' });
    }, 60);
  };

  const changePage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    if (mode === 'timed' && inProgress) act({ type: 'page', page: clamped });
    setPage(clamped);
    window.setTimeout(() => {
      listTopRef.current?.scrollIntoView({ block: 'start' });
    }, 30);
  };

  const handleBankSelect = (q: ArshadExtractedQuestion, choice: ArshadChoice) => {
    if (bankChecked[q.id]) return;
    setBankSelections((prev) => ({ ...prev, [q.id]: choice }));
  };

  const handleBankCheck = (q: ArshadExtractedQuestion) => {
    if (!bankSelections[q.id] || bankChecked[q.id]) return;
    answerFeedback(bankSelections[q.id] === q.correctChoice);
    setBankChecked((prev) => ({ ...prev, [q.id]: true }));
    setOpenSolutions((prev) => ({ ...prev, [q.id]: true }));
  };

  const handleBankResetQuestion = (qId: string) => {
    setBankSelections((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
    setBankChecked((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
    setOpenSolutions((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  };

  const handleToggleSolution = (qId: string) => {
    setOpenSolutions((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const handleTimedSelect = (key: string, choice: ArshadChoice) => {
    if (!locked) act({ type: 'select', key, choice }, exam, subjectFilter, safePage);
  };
  const handlePdfTimedSelect = (questionNumber: number, choice: ArshadChoice) => {
    if (exam.answerKey[questionNumber - 1] != null) handleTimedSelect(String(questionNumber), choice);
  };

  useEffect(() => {
    if (!pdfTimedReport) return;
    setBridgeStore(prev => {
      let next = prev;
      for (const s of pdfTimedReport.subjects) {
        if (!s.keyedTotal || (!s.correct && !s.wrong && subjectFilter === 'all')) continue;
        next = recordPdfBookletJourneySession(next, {
          year: exam.year, subjectId: s.subjectId, mode: 'timed_exam', percent: s.percent,
        }, owner);
      }
      return next;
    });
  }, [pdfTimedReport, exam.year, subjectFilter, owner]);

  const handleMarkPdfSubjectPracticed = useCallback(
    (year: number, subjectId: ArshadSubjectId) => {
      setBridgeStore((prev) =>
        recordPdfBookletJourneySession(prev, {
          year,
          subjectId,
          mode: 'pdf_study',
        }, owner)
      );
    },
    []
  );

  const PrevIcon = fa ? ChevronRight : ChevronLeft;
  const NextIcon = fa ? ChevronLeft : ChevronRight;
  const elapsedSeconds = Math.max(0, totalBudgetSeconds - remainingSeconds);
  const isLowTime = remainingSeconds > 0 && remainingSeconds <= 300 && !activeTimedReport;

  const renderPassageAndFigure = (q: ArshadExtractedQuestion) => (
    <>
      {q.passageCrop && (
        <details className="mt-3 rounded-2xl border border-[#D5E3EE] bg-[#F8FAFC] p-3 dark:border-[#244766] dark:bg-[#13314B]">
          <summary className="flex cursor-pointer items-center gap-2 text-xs font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
            <BookOpen className="h-3.5 w-3.5 shrink-0" />
            <span>
              {fa
                ? `نمایش متن رسمی دفترچه: ${q.passageTitleFa ?? 'درک مطلب / کلوزتست'}`
                : `Show Official Booklet Passage: ${q.passageTitleEn ?? 'Reading / Cloze'}`}
            </span>
          </summary>
          {q.passageSummaryFa && (
            <p className="mt-2 text-xs font-medium leading-6 text-[#516b7e] dark:text-[#9AC0DC]">
              {q.passageSummaryFa}
            </p>
          )}
          <ArshadPdfCrop
            pdfUrl={exam.bookletPdfUrl}
            pdfPage={q.passageCrop.pdfPage}
            figureBand={q.passageCrop.band}
            caption={t(
              `${q.passageTitleFa ?? 'متن رسمی'} · صفحه ${num(q.passageCrop.pdfPage)}`,
              `${q.passageTitleEn ?? 'Passage'} · Page ${q.passageCrop.pdfPage}`
            )}
            fa={fa}
          />
          {q.passageCrop.pdfPage2 && q.passageCrop.band2 && (
            <ArshadPdfCrop
              pdfUrl={exam.bookletPdfUrl}
              pdfPage={q.passageCrop.pdfPage2}
              figureBand={q.passageCrop.band2}
              caption={t(
                `ادامهٔ متن رسمی · صفحه ${num(q.passageCrop.pdfPage2)}`,
                `Passage continued · Page ${q.passageCrop.pdfPage2}`
              )}
              fa={fa}
            />
          )}
        </details>
      )}
      {q.figureBand && (
        <ArshadPdfCrop
          pdfUrl={exam.bookletPdfUrl}
          pdfPage={q.pdfPage}
          figureBand={q.figureBand}
          caption={t(
            `شکل رسمی دفترچه ${q.bookletCode} · سؤال ${num(q.questionNumber)} (صفحه ${num(q.pdfPage)})`,
            `Official Booklet ${q.bookletCode} Diagram · Q${q.questionNumber} (Page ${q.pdfPage})`
          )}
          fa={fa}
        />
      )}
    </>
  );

  const renderPaginationBar = (position: 'top' | 'bottom') => {
    if (totalPages <= 1 && position === 'bottom') return null;
    const fromItem = pageStart + 1;
    const toItem = Math.min(pageStart + pageSize, filteredQuestions.length);
    return (
      <div className="ex-pages" data-testid={`arshad-pagination-${position}`}>
        <strong aria-live="polite">
          {mode === 'bank' ? t(`سؤال ${num(fromItem)} از ${num(filteredQuestions.length)}`, `Question ${fromItem} of ${filteredQuestions.length}`)
            : t(`سؤال ${num(fromItem)} تا ${num(toItem)} از ${num(filteredQuestions.length)}`, `Questions ${fromItem}–${toItem} of ${filteredQuestions.length}`)}
        </strong>
        <div>
          <button type="button" disabled={safePage <= 1} aria-label={t('قبلی','Previous')} onClick={() => changePage(safePage - 1)}>
            <PrevIcon size={18}/><span>{t('قبلی', 'Previous')}</span>
          </button>
          <button type="button" disabled={safePage >= totalPages} aria-label={t('بعدی','Next')} onClick={() => changePage(safePage + 1)}>
            <span>{t('بعدی', 'Next')}</span><NextIcon size={18}/>
          </button>
        </div>
      </div>
    );
  };

  const renderQuickJumpStrip = () => (
    <div className="ex-navigation jy-panel" data-testid="arshad-jump-strip" ref={listTopRef}>
      <div className="ex-line">
        {renderPaginationBar('top')}
        <button className="ex-numbers" type="button" aria-expanded={jumpOpen}
          aria-label={t('انتخاب شمارهٔ سؤال', 'Jump to question')} onClick={() => setJumpOpen(v => !v)}>
          <Grid3X3 size={19}/><span>{t('شماره‌ها', 'Numbers')}</span>
        </button>
      </div>
      {mode === 'bank' && <div className="ex-progress" role="status">
        <progress value={bankStats.checked} max={bankStats.total || 1} aria-label={t('پاسخ‌های بررسی‌شده', 'Checked answers')}/>
        <span>{t(`${num(bankStats.checked)} پاسخ بررسی‌شده`, `${bankStats.checked} checked`)}</span>
        {bankStats.checked > 0 && <strong><CheckCircle2 size={16}/>{t(`${num(bankStats.correct)} درست`, `${bankStats.correct} correct`)}</strong>}
      </div>}
      {jumpOpen && (
        <div className="ex-grid">
          {filteredQuestions.map((q, idx) => {
            const onCurrentPage = idx >= pageStart && idx < pageStart + pageSize;
            let tone =
              'border-[#D5E3EE] bg-[#F8FAFC] text-[#516b7e] hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#9AC0DC]';

            if (mode === 'bank') {
              if (bankChecked[q.id]) {
                tone =
                  bankSelections[q.id] === q.correctChoice
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300';
              } else if (bankSelections[q.id]) {
                tone =
                  'border-[#0066D6] bg-[#E5F2FF] text-[#0066D6] dark:bg-[#173B59] dark:text-[#64B5FF]';
              }
            } else {
              const graded = timedResultById.get(q.id);
              if (graded) {
                tone =
                  graded.status === 'correct'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : graded.status === 'wrong'
                      ? 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
                      : 'border-slate-400 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
              } else if (timedAnswers[q.id]) {
                tone =
                  'border-[#0066D6] bg-[#173B59] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75]';
              }
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => jumpToQuestion(idx, q.id)}
                aria-current={onCurrentPage ? 'step' : undefined}
                aria-label={t(`سؤال ${num(q.questionNumber)}`, `Question ${q.questionNumber}`)}
                className={`h-7 min-w-[2.1rem] rounded-lg border px-1 text-[11px] font-extrabold tabular-nums transition-colors ${tone} ${
                  onCurrentPage ? 'ring-1 ring-[#0066D6]/50 dark:ring-[#64B5FF]/50' : ''
                }`}
              >
                {num(q.questionNumber)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  const showSubjects = (mode === 'bank' || mode === 'timed') && !inProgress;

  return (
    <div className="ex-center" dir={fa ? 'rtl' : 'ltr'} data-testid="arshad-1264-exam-center">
      <ExamHeader lang={langMode} exam={exam} mode={mode} inProgress={inProgress} isPdfOnly={isPdfOnly}
        bestByYear={bestByYear} bridgeStore={bridgeStore} onMode={setMode} onYear={setSelectedYear} onBack={onBackToRoadmap}/>
      <div className={showSubjects ? 'ex-workspace' : 'ex-single'}>
        {showSubjects && <ExamSubjects exam={exam} active={subjectFilter} fa={fa} onSelect={setSubjectFilter}/>}
        <div className="ex-content">
      {/* ============================================================
          MODE 4: RANDOMIZED COMBINED MOCK KONKOOR SIMULATOR (3,120 Qs)
         ============================================================ */}
      {mode === 'mock' && (
        <ArshadMockSimulator
          langMode={langMode}
          initialSubject={subjectFilter}
          syncedHistory={mockHistory}
          syncedSeenIds={mockSeenIds}
          onMockComplete={onMockComplete}
          onOpenSubjectRoadmap={onOpenSubjectRoadmap}
          onOpenReverse={onOpenReverse}
        />
      )}

      {/* ============================================================
          MODE 3: PHASE 7 SCIENTIFIC VALIDITY AUDIT LEDGER
         ============================================================ */}
      {mode === 'audit' && (
        <ArshadScientificAuditHub
          fa={fa}
          onSelectYear={(year) => {
            setSelectedYear(year);
            setMode('bank');
            requestAnimationFrame(() => {
              document.querySelector<HTMLButtonElement>('[data-testid="arshad-mode-bank"]')?.focus({ preventScroll: true });
              window.scrollTo({ top: 0, behavior: 'instant' });
            });
          }}
        />
      )}

      {/* ============================================================
          MODE 1: PDF BOOKLET VIEWER (1394–1399) OR DESCRIPTIVE BANK (1400–1405)
         ============================================================ */}
      {mode === 'bank' && isPdfOnly && (
        <>
        {examNotStarted && !report && (
          <p
            data-testid="arshad-bank-first-answer-warning"
            className="flex items-start gap-2 rounded-2xl border border-[#f59e0b]/60 bg-[#fff5df] px-3.5 py-2.5 text-xs font-bold leading-6 text-[#92400e] dark:border-[#b45309] dark:bg-[#45351c] dark:text-[#ffd78b]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#b45309] dark:text-[#fbbf24]" />
            <span>
              {t(
                'توجه: اولین پاسخ در پاسخبرگ، آزمون زمان‌دار را شروع می‌کند و زمان‌سنج از همان لحظه به کار می‌افتد.',
                'Note: your first answer on the answer sheet starts the timed exam and its timer.'
              )}
            </span>
          </p>
        )}
        <ArshadPdfBookletExamPanel
          exam={exam}
          mode="bank"
          subjectFilter={subjectFilter}
          fa={fa}
          answers={pdfTimedAnswers}
          gradedReport={pdfTimedReport}
          onSelectAnswer={handlePdfTimedSelect}
          onStartMission={onStartMission}
          bridgeStore={bridgeStore}
          onMarkSubjectPracticed={handleMarkPdfSubjectPracticed}
        />
        </>
      )}

      {mode === 'bank' && !isPdfOnly && (
        <div className="jy-bank space-y-4">
          {renderQuickJumpStrip()}

          {/* Paginated Question Cards */}
          <div className="grid grid-cols-1 gap-4">
            {visibleQuestions.map((q) => {
              const subjMeta = ARSHAD_1264_SUBJECT_MAP[q.subjectId];
              const item = bankItem(q.id);
              const selected = bankSelections[q.id];
              const isChecked = !!bankChecked[q.id];
              const isCorrect = isChecked && selected === q.correctChoice;
              const solutionOpen = !!openSolutions[q.id];
              const options = fa ? q.optionsFa : q.optionsEn;
              const lessonUrl = buildArshadQuestionLessonUrl(q);
              const { scientificStatus, auditItem } = getScientificAuditStatusForQuestion(q.id);
              const keyAlignmentStatus =
                q.keyAlignmentStatus ??
                (exam.keyStatus === 'final'
                  ? 'matched_final'
                  : exam.keyStatus === 'solved_from_booklet'
                    ? 'solved_from_booklet'
                    : 'matched_preliminary');

              return (
                <article
                  key={q.id}
                  data-testid={`arshad-qcard-${q.id}`}
                  tabIndex={-1}
                  data-q-anchor={q.id}
                  data-ifi-faculty={q.facultyId}
                  className="scroll-mt-20 rounded-[22px] border border-[#D5E3EE] bg-white p-4 shadow-[0_5px_18px_rgba(20,50,75,0.03)] dark:border-[#244766] dark:bg-[#102B42] sm:p-5"
                >
                  <div className="ex-card-heading">
                    <strong>{fa ? subjMeta.shortFa : subjMeta.shortEn} <span>· {t(`سؤال ${num(q.questionNumber)}`, `Q${q.questionNumber}`)}</span></strong>
                    {item && practice && <>
                      <button className="ex-tutor" type="button" onClick={() => practice.open(item, { year: exam.year, subject: subjectFilter, page: safePage })} data-testid="practice-question">
                        <img src="/images/omran-c/avatar.webp" alt="" width="32" height="32"/>
                        {t('حل با عمران‌سی', 'Omran-C tutor')}
                      </button>
                      <SaveQuestion {...practice} item={item}/>
                    </>}
                  </div>
                  {isChecked && <div className="ex-result" role="status">
                      <span
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                          isCorrect
                            ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                            : 'bg-rose-500/15 text-rose-800 dark:text-rose-300'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{t('پاسخ درست', 'Correct')}</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" />
                            <span>
                              {t(
                                `پاسخ صحیح: گزینه ${num(q.correctChoice)}`,
                                `Correct: Option ${q.correctChoice}`
                              )}
                            </span>
                          </>
                        )}
                      </span>
                  </div>}

                  {auditItem?.scientificStatus === 'discrepancy_flagged' && auditItem.discrepancyReasonFa && (
                    <div
                      data-testid={`arshad-discrepancy-banner-${q.id}`}
                      className="mt-3 flex items-start gap-2 rounded-2xl border border-[#f59e0b]/60 bg-[#fff5df] px-3.5 py-2.5 text-xs font-bold leading-6 text-[#92400e] dark:border-[#b45309] dark:bg-[#45351c] dark:text-[#ffd78b]"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#b45309] dark:text-[#fbbf24]" />
                      <div>
                        <span className="font-extrabold">
                          {t('یادداشت پایش علمی (مغایرت ثبت‌شده): ', 'Scientific Audit Flag: ')}
                        </span>
                        <span>{fa ? auditItem.discrepancyReasonFa : auditItem.discrepancyReasonEn}</span>
                      </div>
                    </div>
                  )}

                  {/* Prompt + Inline Passage / Official Figure */}
                  {q.englishStemEn ? (
                    <NativeEnglishExamCard q={q} pdfUrl={exam.bookletPdfUrl} fa={fa} />
                  ) : q.nativeCard ? (
                    <NativeTechnicalExamCard q={q} pdfUrl={exam.bookletPdfUrl} fa={fa} />
                  ) : (
                    <>
                      <div
                        className="uni-prose mt-3.5 font-bold text-[#102B42] dark:text-white"
                        dir={q.english ? 'ltr' : 'rtl'}
                      >
                        <RichMathText text={fa ? q.promptFa : q.english ? q.promptEn : q.promptFa} />
                      </div>

                      {q.english && (() => {
                        const trFa = resolveOfficialEnglishTranslationFa(q);
                        const trPassageFa = resolveOfficialPassageTranslationFa(q);
                        if (!trFa && !trPassageFa?.length) return null;
                        return (
                          <details
                            dir="rtl"
                            data-testid={`arshad-en-translation-${q.id}`}
                            className="mt-2.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3 py-2 text-right dark:border-[#244766] dark:bg-[#13314B]"
                          >
                            <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#355269] dark:text-[#B8D2E8]">
                              <Languages className="h-3.5 w-3.5 shrink-0 text-[#0066D6] dark:text-[#64B5FF]" />
                              <span>{t('نمایش ترجمه فارسی سؤال', 'Show Persian Translation')}</span>
                            </summary>
                            <div className="mt-2 space-y-2 text-xs font-medium leading-7 text-[#102B42] dark:text-[#E6EDF3]">
                              {trFa && <p>{trFa}</p>}
                              {trPassageFa && trPassageFa.length > 0 && (
                                <div className="space-y-1 border-t border-[#E5EFF6] pt-2 text-[11px] leading-6 text-[#355269] dark:border-[#1E3B56] dark:text-[#CFE1EF]">
                                  {trPassageFa.map((p, idx) => (
                                    <p key={idx}>{p}</p>
                                  ))}
                                </div>
                              )}
                            </div>
                          </details>
                        );
                      })()}

                      {renderPassageAndFigure(q)}
                    </>
                  )}

                  {/* 4 Interactive Options */}
                  <div
                    className="ex-options mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                    dir={q.english ? 'ltr' : 'rtl'}
                  >
                    {CHOICES.map((choiceNum, idx) => {
                      const isSelected = selected === choiceNum;
                      const isRightOption = choiceNum === q.correctChoice;

                      let tone =
                        'border-[#D5E3EE] bg-[#F8FAFC] text-[#102B42] hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF]';

                      if (isChecked) {
                        if (isRightOption) {
                          tone =
                            'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-400 dark:bg-emerald-950/40 dark:text-emerald-100';
                        } else if (isSelected && !isRightOption) {
                          tone =
                            'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-400 dark:bg-rose-950/40 dark:text-rose-100';
                        } else {
                          tone =
                            'border-[#D5E3EE] bg-white/60 text-[#516b7e] opacity-75 dark:border-[#244766] dark:bg-[#102B42] dark:text-[#9AC0DC]';
                        }
                      } else if (isSelected) {
                        tone =
                          'border-[#0066D6] bg-[#E5F2FF] text-[#02458F] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#E5F2FF]';
                      }

                      return (
                        <button
                          key={choiceNum}
                          type="button"
                          disabled={isChecked}
                          aria-pressed={isSelected}
                          onClick={() => handleBankSelect(q, choiceNum)}
                          className={`flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-start text-sm font-semibold leading-7 transition-colors ${tone}`}
                        >
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold tabular-nums ${
                              isChecked && isRightOption
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : isChecked && isSelected && !isRightOption
                                  ? 'border-rose-600 bg-rose-600 text-white'
                                  : isSelected
                                    ? 'border-[#0066D6] bg-[#0066D6] text-white dark:border-[#64B5FF] dark:bg-[#64B5FF] dark:text-[#0C2133]'
                                    : 'border-[#c5d6e0] bg-white text-[#516b7e] dark:border-[#395570] dark:bg-[#102B42] dark:text-[#9AC0DC]'
                            }`}
                          >
                            {isChecked && isRightOption ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : q.english || q.englishStemEn ? (
                              choiceNum
                            ) : (
                              num(choiceNum)
                            )}
                          </span>
                          <span
                            className={`flex min-w-0 flex-1 items-center justify-between gap-2 ${
                              q.english || q.englishStemEn ? 'text-base' : ''
                            }`}
                          >
                            <span>
                              <RichMathText text={options[idx]} disableInteractive />
                            </span>
                            {optionDiagram(q.id, choiceNum)}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Action Toolbar */}
                  <div className="ex-answer-actions mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#eef4f7] pt-3.5 dark:border-[#1e3952]">
                    <div className="flex flex-wrap items-center gap-2">
                      {!isChecked ? (
                        <button
                          type="button"
                          disabled={!selected}
                          onClick={() => handleBankCheck(q)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066D6] px-3.5 py-2 text-xs font-extrabold text-white transition-colors hover:bg-[#02458F] disabled:opacity-45"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{t('بررسی پاسخ', 'Check Answer')}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleBankResetQuestion(q.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F2F6FA] px-3 py-2 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#173B59] dark:text-[#E6EDF3]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>{t('تلاش مجدد', 'Try Again')}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        aria-expanded={solutionOpen}
                        onClick={() => handleToggleSolution(q.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-white px-3 py-2 text-xs font-bold text-[#155caf] transition-colors hover:border-[#155caf] dark:border-[#244766] dark:bg-[#173B59] dark:text-[#9acaff]"
                      >
                        {solutionOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {solutionOpen
                            ? t('بستن پاسخ تشریحی', 'Hide Solution')
                            : t('پاسخ تشریحی', 'View solution')}
                        </span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {onStartMission && (
                        <button
                          type="button"
                          onClick={() => onStartMission(q.missionId)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#ffcf60] bg-[#fff5df] px-3 py-2 text-xs font-extrabold text-[#98500e] transition-colors hover:bg-[#ffebbd] dark:border-[#805d23] dark:bg-[#45351c] dark:text-[#ffd78b]"
                        >
                          <Play className="h-3.5 w-3.5" />
                          <span>{t('شروع گام یادگیری مرتبط', 'Start Learning Mission')}</span>
                        </button>
                      )}

                      <a
                        href={lessonUrl}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#0066D6]/35 bg-[#E5F2FF] px-3 py-2 text-xs font-extrabold text-[#0066D6] transition-colors hover:bg-[#D0E7FF] dark:border-[#64B5FF]/35 dark:bg-[#173B59] dark:text-[#64B5FF]"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>
                          {fa
                            ? `آموزش در ${q.facultyNameFa}: ${q.lessonTitleFa}`
                            : `Study in ${q.facultyNameEn}: ${q.lessonTitleEn}`}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Expandable Descriptive Solution & Exam Tip */}
                  {solutionOpen && (() => {
                    const sol = getArshadSolutionPresentation(q, fa);
                    return (
                      <div className="mt-4 space-y-3 rounded-2xl border border-[#D5E3EE] bg-[#F8FAFC] p-4 dark:border-[#244766] dark:bg-[#13314B]">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
                          <span>
                            {t(
                              `پاسخ تشریحی کامل (${getKeyAlignmentLabel(keyAlignmentStatus, true)}: گزینه ${num(q.correctChoice)})`,
                              `Full Step-by-Step Solution (${getKeyAlignmentLabel(keyAlignmentStatus, false)}: Option ${q.correctChoice})`
                            )}
                          </span>
                          {sol.isPersianFallback && (
                            <span
                              data-testid={`arshad-fa-fallback-badge-${q.id}`}
                              className="rounded-lg bg-slate-500/10 px-2 py-0.5 text-[10px] font-bold text-[#516b7e] dark:text-[#9AC0DC]"
                            >
                              Persian Explanation · پاسخ تشریحی فارسی
                            </span>
                          )}
                        </div>

                        <div
                          className="uni-prose whitespace-pre-line text-[#102B42] dark:text-[#E6EDF3]"
                          dir={sol.dir}
                        >
                          <RichMathText text={sol.solutionText} />
                        </div>

                        <div
                          dir={sol.dir}
                          className="flex items-start gap-2 rounded-xl bg-[#fff5df] px-3.5 py-2.5 text-xs font-bold leading-7 text-[#98500e] dark:bg-[#45351c] dark:text-[#ffd78b]"
                        >
                          <Lightbulb className="mt-1 h-4 w-4 shrink-0" />
                          <span>
                            <strong className="me-1">{t('نکته کنکوری:', 'Exam Tip:')}</strong>
                            <RichMathText text={sol.tipText} />
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                  <div className="ex-provenance">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#516b7e] dark:text-[#9AC0DC]">
                        {t(`کد ${q.bookletCode} · ص ${num(q.pdfPage)}`, `${q.bookletCode} · p.${q.pdfPage}`)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-sky-500/10 px-2 py-0.5 text-[10px] font-bold text-sky-900 dark:text-sky-200">
                        <ShieldCheck className="h-3 w-3" />
                        <span>{getKeyAlignmentLabel(keyAlignmentStatus, fa)}</span>
                      </span>
                      <span
                        data-testid={`arshad-scientific-badge-${q.id}`}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-extrabold ${
                          scientificStatus === 'verified'
                            ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                            : scientificStatus === 'discrepancy_flagged'
                              ? 'border border-[#f59e0b]/60 bg-[#fff5df] text-[#98500e] dark:border-[#b45309] dark:bg-[#45351c] dark:text-[#ffd78b]'
                              : 'bg-slate-500/10 text-[#516b7e] dark:text-[#9AC0DC]'
                        }`}
                      >
                        {scientificStatus === 'discrepancy_flagged' ? (
                          <ShieldAlert className="h-3 w-3" />
                        ) : scientificStatus === 'verified' ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : null}
                        <span>{getScientificStatusLabel(scientificStatus, fa)}</span>
                      </span>
                      {q.curriculumAdded && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#E5F2FF] px-2.5 py-1 text-[11px] font-extrabold text-[#0066D6] dark:bg-[#173B59] dark:text-[#64B5FF]">
                          <Sparkles className="h-3 w-3" />
                          <span>{t('مبحث تکمیل‌شده در دروس دانشگاه', 'Added to Curriculum')}</span>
                        </span>
                      )}
                    </div>

                  </div>
                </article>
              );
            })}
          </div>

          {renderPaginationBar('bottom')}
        </div>
      )}

      {/* ============================================================
          MODE 2: TIMED 3:1 NEGATIVE-MARKING EXAM SIMULATOR
         ============================================================ */}
      {mode === 'timed' && (
        <div className="space-y-5">
          {controller.saveError && <p role="alert">{t('ذخیرهٔ آزمون انجام نشد. فضای مرورگر را بررسی کن.', 'Exam not saved. Check browser storage.')}</p>}
          {controller.syncError && <button className="min-h-11" onClick={controller.retry}>{t('تلاش دوباره برای ثبت کارنامه', 'Retry score sync')}</button>}
          {/* Sticky Exam Control Bar */}
          <div className="ex-clock jy-panel" data-running={timerRunning} data-started={!examNotStarted} data-graded={!!activeTimedReport}>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Clock
                  className={`h-5 w-5 ${
                    isLowTime
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-[#0066D6] dark:text-[#64B5FF]'
                  }`}
                />
                <span
                  dir="ltr"
                  data-testid="arshad-timer-display"
                  className={`text-xl font-black tabular-nums ${
                    isLowTime ? 'text-rose-600 dark:text-rose-400' : 'text-[#102B42] dark:text-white'
                  }`}
                >
                  {formatCountdown(remainingSeconds, fa)}
                </span>
              </div>

              <div className="ex-clock-count">
                {inProgress && subjectFilter !== 'all' && <strong>
                  {fa ? ARSHAD_1264_SUBJECT_MAP[subjectFilter].shortFa : ARSHAD_1264_SUBJECT_MAP[subjectFilter].shortEn}
                </strong>}
                <span>{t(`${num(timedAnsweredCount)} از ${num(timedTargetTotal)} پاسخ`, `${timedAnsweredCount}/${timedTargetTotal} answered`)}</span>
                <progress value={timedAnsweredCount} max={timedTargetTotal || 1} aria-label={t('پاسخ‌ها','Answered')}/>
              </div>

              {examNotStarted && !activeTimedReport && (
                <span
                  data-testid="arshad-timer-not-started"
                  className="text-xs font-bold text-[#98500e] dark:text-[#ffd78b]"
                >
                  {t(
                    'با شروع زمان‌سنج، گزینه‌ها فعال می‌شوند. هر سه پاسخ غلط، امتیاز یک پاسخ درست را کم می‌کند.',
                    'Start the timer to unlock answers. Three wrong answers cancel one correct answer.'
                  )}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 [&>button]:min-h-11">
              {!activeTimedReport && (
                <>
                  <button
                    type="button"
                    data-testid="arshad-toggle-timer"
                    onClick={() => { setNow(Date.now()); act({ type: 'toggle' }, exam, subjectFilter, safePage); }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F2F6FA] px-3 py-2 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#173B59] dark:text-[#E6EDF3]"
                  >
                    {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{timerRunning ? t('توقف زمان', 'Pause') : selectedDraft?.pausedAt ? t('ادامه', 'Resume') : t('شروع زمان‌سنج', 'Start Timer')}</span>
                  </button>

                  <button
                    type="button"
                    disabled={timedTargetTotal === 0 || examNotStarted}
                    data-testid="arshad-grade-submit"
                    onClick={() => submitConfirmRef.current?.showModal()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066D6] px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-[#02458F] disabled:opacity-45"
                  >
                    <Award className="h-4 w-4" />
                    <span>{t('ثبت و تصحیح', 'Submit & grade')}</span>
                  </button>
                </>
              )}

              {activeTimedReport && (
                <button
                  type="button"
                  data-testid="arshad-retake"
                  onClick={controller.retake}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#0066D6] px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-[#02458F]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t('آزمون مجدد', 'Retake Timed Exam')}</span>
                </button>
              )}
            </div>
          </div>

          <dialog
            ref={submitConfirmRef}
            className="jy-dialog"
            aria-label={t('تأیید ثبت و تصحیح آزمون', 'Confirm submit and grade')}
            data-testid="arshad-submit-confirm-dialog"
          >
            <form method="dialog">
              <h2>{t('آزمون را ثبت و تصحیح می‌کنی؟', 'Submit and grade this exam?')}</h2>
              <p>
                {timedBlankCount > 0
                  ? t(
                      `هنوز ${num(timedBlankCount)} سؤال نزده داری. `,
                      `You still have ${timedBlankCount} blank question(s). `
                    )
                  : t('همهٔ سؤال‌ها پاسخ داده شده‌اند. ', 'All questions are answered. ')}
                {t(
                  'بعد از ثبت، امکان تغییر پاسخ‌ها نیست.',
                  'Answers cannot be changed after submitting.'
                )}
                {timerRunning &&
                  t(
                    ' زمان‌سنج در این فاصله همچنان در حال شمارش است.',
                    ' The timer keeps running meanwhile.'
                  )}
              </p>
              <div>
                <button type="submit" data-testid="arshad-submit-cancel">
                  {t('ادامهٔ آزمون', 'Keep answering')}
                </button>
                <button
                  className="jy-save"
                  type="button"
                  data-testid="arshad-submit-confirm"
                  onClick={() => {
                    submitConfirmRef.current?.close();
                    act({ type: 'submit' }, exam, subjectFilter, safePage);
                  }}
                >
                  {t('ثبت و تصحیح', 'Submit & grade')}
                </button>
              </div>
            </form>
          </dialog>

          {/* Analytical Score Report */}
          {activeTimedReport && (
            <section
              ref={reportRef}
              data-testid="arshad-grade-report"
              aria-label={t('کارنامه تحلیلی آزمون', 'Analytical Exam Score Report')}
              className="ex-report scroll-mt-56 rounded-[24px] border-2 border-[#0066D6]/40 bg-white p-5 shadow-[0_10px_28px_rgba(0,102,214,0.10)] dark:border-[#64B5FF]/40 dark:bg-[#102B42]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5E3EE] pb-4 dark:border-[#244766]">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0066D6] dark:text-[#64B5FF]">
                    <Award className="h-4 w-4" />
                    <span>
                      {t(
                        `کارنامه تحلیلی کنکور ${num(exam.year)} · دفترچه ${exam.bookletCode}`,
                        `${exam.year} Konkoor Score Report · Booklet ${exam.bookletCode}`
                      )}
                    </span>
                  </div>
                  <h3 className="mt-1 text-lg font-extrabold sm:text-xl">
                    {subjectFilter === 'all'
                      ? t('درصدهای تفکیکی ۶ درس و میانگین وزنی ۷ گرایش ارشد عمران', '6-Subject Breakdown & 7 M.Sc. Track Weighted Averages')
                      : t(
                          `کارنامه تک‌درس: ${ARSHAD_1264_SUBJECT_MAP[subjectFilter].titleFa}`,
                          `Single-Subject Report: ${ARSHAD_1264_SUBJECT_MAP[subjectFilter].titleEn}`
                        )}
                  </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span
                        data-testid="arshad-report-key-provenance"
                        className="inline-flex items-center gap-1 rounded-lg bg-sky-500/10 px-2.5 py-1 text-[11px] font-extrabold text-sky-900 dark:text-sky-200"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>
                          {getKeyAlignmentLabel(
                            exam.keyStatus === 'final'
                              ? 'matched_final'
                              : exam.keyStatus === 'solved_from_booklet'
                                ? 'solved_from_booklet'
                                : 'matched_preliminary',
                            fa
                          )}
                        </span>
                      </span>
                    </div>
                  {accountSyncNote && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>{accountSyncNote}</span>
                    </p>
                  )}
                </div>

                <div className="text-xs font-semibold text-[#516b7e] tabular-nums dark:text-[#9AC0DC]">
                  {t('زمان صرف‌شده:', 'Elapsed:')}{' '}
                  <span dir="ltr" className="font-extrabold text-[#102B42] dark:text-white">
                    {formatCountdown(elapsedSeconds, fa)} / {formatCountdown(totalBudgetSeconds, fa)}
                  </span>
                </div>
              </div>

              {timedReport && timedReport.disputedCount > 0 && (
                <div
                  data-testid="arshad-report-disputed-notice"
                  className="mt-4 flex items-start gap-2 rounded-2xl border border-[#f59e0b]/60 bg-[#fff5df] px-4 py-3 text-xs font-bold leading-6 text-[#92400e] dark:border-[#b45309] dark:bg-[#45351c] dark:text-[#ffd78b]"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#b45309] dark:text-[#fbbf24]" />
                  <span>
                    {t(
                      `${num(timedReport.disputedCount)} سؤال دارای مغایرت چاپی/علمی ثبت‌شده در پایش علمی (مانند خطای چاپی دفترچه) از نمره منفی و مخرج درصد حذف شد تا امتیاز شما ناعادلانه کسر نشود.`,
                      `${timedReport.disputedCount} scientifically disputed/errata-flagged item(s) were excluded from negative marking and the score denominator.`
                    )}
                  </span>
                </div>
              )}

              <div className="ex-score-grid mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#D5E3EE] bg-[#F2F6FA] p-4 dark:border-[#244766] dark:bg-[#173B59]">
                  <span className="text-xs font-bold text-[#516b7e] dark:text-[#9AC0DC]">
                    {t('درصد کل (با نمره منفی ۳:۱)', 'Overall Score (3:1 Negative Marking)')}
                  </span>
                  <div
                    className={`mt-1 text-3xl font-black tabular-nums ${
                      activeTimedReport.overallPercent >= 40
                        ? 'text-[#0066D6] dark:text-[#64B5FF]'
                        : activeTimedReport.overallPercent >= 0
                          ? 'text-[#155caf] dark:text-[#9acaff]'
                          : 'text-rose-600 dark:text-rose-400'
                    }`}
                    dir="ltr"
                    data-testid="arshad-overall-percent"
                  >
                    {num(activeTimedReport.overallPercent.toFixed(2))}%
                  </div>
                  <span className="mt-1 block text-[11px] text-[#516b7e] dark:text-[#9AC0DC]">
                    {t(
                      `مبنای محاسبه: ${num(activeTimedReport.total)} سؤال دارای کلید · (۳×درست − غلط) ÷ (۳×کل)`,
                      `Graded on ${activeTimedReport.total} keyed Qs · (3×Correct − Wrong) ÷ (3×Total)`
                    )}
                  </span>
                </div>

                <div className="rounded-2xl border border-[#D5E3EE] bg-[#F2F6FA] p-4 dark:border-[#244766] dark:bg-[#173B59]">
                  <span className="text-xs font-bold text-[#516b7e] dark:text-[#9AC0DC]">
                    {t('تفکیک پاسخ‌ها', 'Answer Breakdown')}
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-emerald-500/10 py-1.5">
                      <div className="text-lg font-extrabold text-emerald-700 tabular-nums dark:text-emerald-300">
                        {num(activeTimedReport.correct)}
                      </div>
                      <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        {t('درست', 'Correct')}
                      </div>
                    </div>
                    <div className="rounded-xl bg-rose-500/10 py-1.5">
                      <div className="text-lg font-extrabold text-rose-700 tabular-nums dark:text-rose-300">
                        {num(activeTimedReport.wrong)}
                      </div>
                      <div className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                        {t('غلط', 'Wrong')}
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-500/10 py-1.5">
                      <div className="text-lg font-extrabold text-slate-700 tabular-nums dark:text-slate-300">
                        {num(activeTimedReport.blank)}
                      </div>
                      <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        {t('نزده', 'Blank')}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#D5E3EE] bg-[#F2F6FA] p-4 dark:border-[#244766] dark:bg-[#173B59]">
                  <span className="text-xs font-bold text-[#516b7e] dark:text-[#9AC0DC]">
                    {t('سوابق همین سال', 'Recent Attempts (This Year)')}
                  </span>
                  {yearHistory.length > 0 ? (
                    <ul className="mt-2 space-y-1 text-xs font-semibold tabular-nums">
                      {yearHistory.map((item) => (
                        <li key={item.id} className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1 text-[#516b7e] dark:text-[#9AC0DC]">
                            <History className="h-3 w-3" />
                            {item.scopeSubjectId === 'all'
                              ? t('کل آزمون', 'Full')
                              : fa
                                ? ARSHAD_1264_SUBJECT_MAP[item.scopeSubjectId].shortFa
                                : ARSHAD_1264_SUBJECT_MAP[item.scopeSubjectId].shortEn}
                          </span>
                          <span dir="ltr" className="font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
                            {num(item.overallPercent.toFixed(1))}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs text-[#516b7e] dark:text-[#9AC0DC]">
                      {t('اولین ثبت کارنامه در این سال.', 'First recorded attempt for this year.')}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="space-y-2.5 lg:col-span-7">
                  <h4 className="text-sm font-extrabold text-[#102B42] dark:text-white">
                    {t('درصد تفکیکی دروس امتحانی', 'Subject-by-Subject Scores')}
                  </h4>
                  <div className="divide-y divide-[#D5E3EE] overflow-hidden rounded-2xl border border-[#D5E3EE] dark:divide-[#244766] dark:border-[#244766]">
                    {activeTimedReport.subjects.map((sub) => {
                      const meta = ARSHAD_1264_SUBJECT_MAP[sub.subjectId];
                      const noKey = sub.keyedTotal === 0;
                      const barWidth = noKey ? 0 : Math.max(0, Math.min(100, sub.percent));
                      const bridgeCard = subjectBridgeById.get(sub.subjectId);
                      return (
                        <div key={sub.subjectId} className="bg-white p-3.5 dark:bg-[#102B42]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold">
                              {fa ? meta.shortFa : meta.shortEn}
                            </span>
                            {noKey ? (
                              <span className="text-xs font-bold text-[#516b7e] dark:text-[#9AC0DC]">
                                {t('بدون کلید در فایل PDF', 'No key in PDF')}
                              </span>
                            ) : (
                              <span
                                dir="ltr"
                                className={`text-sm font-extrabold tabular-nums ${
                                  sub.percent >= 40
                                    ? 'text-[#0066D6] dark:text-[#64B5FF]'
                                    : sub.percent >= 0
                                      ? 'text-[#102B42] dark:text-[#E6EDF3]'
                                      : 'text-rose-600 dark:text-rose-400'
                                }`}
                              >
                                {num(sub.percent.toFixed(1))}%
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#e6eff4] dark:bg-[#1e3a56]">
                            <div
                              className={`h-full rounded-full ${
                                sub.percent >= 40
                                  ? 'bg-[#007AFF]'
                                  : sub.percent >= 0
                                    ? 'bg-[#155caf]'
                                    : 'bg-rose-500'
                              }`}
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[#516b7e] tabular-nums dark:text-[#9AC0DC]">
                            <span className="text-emerald-700 dark:text-emerald-300">
                              {t(`درست: ${num(sub.correct)}`, `Right: ${sub.correct}`)}
                            </span>
                            <span className="text-rose-700 dark:text-rose-300">
                              {t(`غلط: ${num(sub.wrong)}`, `Wrong: ${sub.wrong}`)}
                            </span>
                            <span>{t(`نزده: ${num(sub.blank)}`, `Blank: ${sub.blank}`)}</span>
                            {(sub.unkeyedCount ?? 0) > 0 && (
                              <span>
                                {t(
                                  `بدون کلید: ${num(sub.unkeyedCount ?? 0)}`,
                                  `Unkeyed: ${sub.unkeyedCount ?? 0}`
                                )}
                              </span>
                            )}
                          </div>
                          {bridgeCard && (
                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              <a
                                href={bridgeCard.primaryLessonUrl}
                                data-testid={`report-faculty-link-${sub.subjectId}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#0066D6]/35 bg-[#E5F2FF] px-2 py-1 text-[11px] font-extrabold text-[#0066D6] transition-colors hover:bg-[#D0E7FF] dark:border-[#64B5FF]/35 dark:bg-[#173B59] dark:text-[#64B5FF]"
                              >
                                <BookOpen className="h-3 w-3" />
                                <span>
                                  {fa
                                    ? `درس دانشکده (${bridgeCard.primaryFacultyCode})`
                                    : `Faculty Lesson (${bridgeCard.primaryFacultyCode})`}
                                </span>
                                <ArrowUpRight className="h-3 w-3" />
                              </a>
                              {onStartMission && (
                                <button
                                  type="button"
                                  data-testid={`report-journey-btn-${sub.subjectId}`}
                                  onClick={() => onStartMission(bridgeCard.coreJourneyMissionId)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#ffcf60] bg-[#fff5df] px-2 py-1 text-[11px] font-extrabold text-[#98500e] transition-colors hover:bg-[#ffebbd] dark:border-[#805d23] dark:bg-[#45351c] dark:text-[#ffd78b]"
                                >
                                  <Play className="h-3 w-3" />
                                  <span>{t('تمرین در مسیر یادگیری', 'Remedial Journey Mission')}</span>
                                </button>
                              )}
                              {onOpenSubjectRoadmap && (
                                <button
                                  type="button"
                                  data-testid={`report-roadmap-btn-${sub.subjectId}`}
                                  onClick={() => onOpenSubjectRoadmap(sub.subjectId)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#D5E3EE] bg-[#F2F6FA] px-2 py-1 text-[11px] font-extrabold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#173B59] dark:text-[#E6EDF3]"
                                >
                                  <MapIcon className="h-3 w-3" />
                                  <span>{t('مسیر این درس', 'Subject steps')}</span>
                                </button>
                              )}
                              {onOpenReverse && (
                                <button
                                  type="button"
                                  data-testid={`report-reverse-btn-${sub.subjectId}`}
                                  onClick={() => onOpenReverse(mapArshadSubjectToReverse(sub.subjectId).gamesLink)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2 py-1 text-[11px] font-extrabold text-emerald-800 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                                >
                                  <Gamepad2 className="h-3 w-3" />
                                  <span>{t('بازی بی‌قلم', 'Memory game')}</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5 lg:col-span-5">
                  <h4 className="text-sm font-extrabold text-[#102B42] dark:text-white">
                    {t('میانگین وزنی ۷ گرایش ارشد (کد ۱۲۶۴)', 'Weighted 7 M.Sc. Track Averages')}
                  </h4>
                  <div className="divide-y divide-[#D5E3EE] overflow-hidden rounded-2xl border border-[#D5E3EE] dark:divide-[#244766] dark:border-[#244766]">
                    {[...activeTimedReport.subdisciplines]
                      .sort((a, b) => b.weightedPercent - a.weightedPercent)
                      .map((track) => {
                        const spec = ARSHAD_1264_SUBDISCIPLINES.find((s) => s.id === track.id);
                        const weightSummary = spec
                          ? ARSHAD_1264_SUBJECTS.filter((subj) => spec.weights[subj.id] > 0)
                              .map((subj) => `${fa ? subj.shortFa : subj.shortEn} ×${num(spec.weights[subj.id])}`)
                              .join(' · ')
                          : '';
                        return (
                          <div
                            key={track.id}
                            className="flex items-center justify-between gap-3 bg-white px-3.5 py-2.5 dark:bg-[#102B42]"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold sm:text-sm">
                                {fa ? track.titleFa : track.titleEn}
                              </div>
                              <div className="truncate text-[10px] text-[#516b7e] dark:text-[#9AC0DC]">
                                {weightSummary}
                              </div>
                            </div>
                            <span
                              dir="ltr"
                              className={`shrink-0 text-sm font-black tabular-nums ${
                                track.weightedPercent >= 40
                                  ? 'text-[#0066D6] dark:text-[#64B5FF]'
                                  : track.weightedPercent >= 0
                                    ? 'text-[#155caf] dark:text-[#9acaff]'
                                    : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {num(track.weightedPercent.toFixed(1))}%
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            </section>
          )}

          {isPdfOnly ? (
            <ArshadPdfBookletExamPanel
              exam={exam}
              mode="timed"
              subjectFilter={subjectFilter}
              fa={fa}
              answers={pdfTimedAnswers}
              locked={locked}
              gradedReport={pdfTimedReport}
              onSelectAnswer={handlePdfTimedSelect}
              onStartMission={onStartMission}
              bridgeStore={bridgeStore}
              onMarkSubjectPracticed={handleMarkPdfSubjectPracticed}
            />
          ) : (
            <>
              {renderQuickJumpStrip()}

              {/* Paginated Timed Exam Question Sheet */}
              <div className="grid grid-cols-1 gap-4">
            {visibleQuestions.map((q, localIdx) => {
              const globalIdx = pageStart + localIdx;
              const subjMeta = ARSHAD_1264_SUBJECT_MAP[q.subjectId];
              const selected = timedAnswers[q.id];
              const graded = timedResultById.get(q.id);
              const options = fa ? q.optionsFa : q.optionsEn;
              const lessonUrl = buildArshadQuestionLessonUrl(q);

              return (
                <article
                  key={q.id}
                  data-testid={`arshad-timed-q-${q.id}`}
                  tabIndex={-1}
                  data-q-anchor={q.id}
                  data-ifi-faculty={q.facultyId}
                  className="scroll-mt-24 rounded-[22px] border border-[#D5E3EE] bg-white p-4 shadow-[0_5px_18px_rgba(20,50,75,0.03)] dark:border-[#244766] dark:bg-[#102B42] sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef4f7] pb-3 dark:border-[#1e3952]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-[#173B59] px-2.5 py-1 text-xs font-extrabold text-white tabular-nums dark:bg-[#1F4E75]">
                        {t(
                          `سؤال ${num(globalIdx + 1)} از ${num(filteredQuestions.length)} (شماره ${num(q.questionNumber)} دفترچه)`,
                          `Item ${globalIdx + 1}/${filteredQuestions.length} (Booklet Q${q.questionNumber})`
                        )}
                      </span>
                      <span className="rounded-lg border border-[#D5E3EE] bg-[#F2F6FA] px-2.5 py-1 text-xs font-bold text-[#102B42] dark:border-[#244766] dark:bg-[#173B59] dark:text-[#E6EDF3]">
                        {fa ? subjMeta.shortFa : subjMeta.shortEn}
                      </span>
                    </div>

                      {graded && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                            graded.status === 'correct'
                              ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                              : graded.status === 'wrong'
                                ? 'bg-rose-500/15 text-rose-800 dark:text-rose-300'
                                : graded.status === 'disputed' || graded.status === 'cancelled'
                                  ? 'border border-[#f59e0b]/60 bg-[#fff5df] text-[#92400e] dark:border-[#b45309] dark:bg-[#45351c] dark:text-[#ffd78b]'
                                  : 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {graded.status === 'correct'
                            ? t('درست (+۳)', 'Correct')
                            : graded.status === 'wrong'
                              ? t(`غلط (−۱) · صحیح: ${num(q.correctChoice)}`, `Wrong · Key: ${q.correctChoice}`)
                              : graded.status === 'disputed' || graded.status === 'cancelled'
                                ? t('مغایرت علمی (حذف از نمره منفی)', 'Disputed (Excluded from Penalty)')
                                : t(`نزده (۰) · صحیح: ${num(q.correctChoice)}`, `Blank · Key: ${q.correctChoice}`)}
                        </span>
                      )}
                  </div>

                  {q.englishStemEn ? (
                    <NativeEnglishExamCard q={q} pdfUrl={exam.bookletPdfUrl} fa={fa} />
                  ) : q.nativeCard ? (
                    <NativeTechnicalExamCard q={q} pdfUrl={exam.bookletPdfUrl} fa={fa} />
                  ) : (
                    <>
                      <div
                        className="uni-prose mt-3.5 font-bold text-[#102B42] dark:text-white"
                        dir={q.english ? 'ltr' : 'rtl'}
                      >
                        <RichMathText text={fa ? q.promptFa : q.english ? q.promptEn : q.promptFa} />
                      </div>

                      {q.english && (() => {
                        const trFa = resolveOfficialEnglishTranslationFa(q);
                        const trPassageFa = resolveOfficialPassageTranslationFa(q);
                        if (!trFa && !trPassageFa?.length) return null;
                        return (
                          <details
                            dir="rtl"
                            data-testid={`arshad-en-translation-${q.id}`}
                            className="mt-2.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3 py-2 text-right dark:border-[#244766] dark:bg-[#13314B]"
                          >
                            <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#355269] dark:text-[#B8D2E8]">
                              <Languages className="h-3.5 w-3.5 shrink-0 text-[#0066D6] dark:text-[#64B5FF]" />
                              <span>{t('نمایش ترجمه فارسی سؤال', 'Show Persian Translation')}</span>
                            </summary>
                            <div className="mt-2 space-y-2 text-xs font-medium leading-7 text-[#102B42] dark:text-[#E6EDF3]">
                              {trFa && <p>{trFa}</p>}
                              {trPassageFa && trPassageFa.length > 0 && (
                                <div className="space-y-1 border-t border-[#E5EFF6] pt-2 text-[11px] leading-6 text-[#355269] dark:border-[#1E3B56] dark:text-[#CFE1EF]">
                                  {trPassageFa.map((p, idx) => (
                                    <p key={idx}>{p}</p>
                                  ))}
                                </div>
                              )}
                            </div>
                          </details>
                        );
                      })()}

                      {renderPassageAndFigure(q)}
                    </>
                  )}

                  <div
                    className="ex-options mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                    dir={q.english ? 'ltr' : 'rtl'}
                  >
                    {CHOICES.map((choiceNum, idx) => {
                      const isSelected = selected === choiceNum;
                      const isRight = choiceNum === q.correctChoice;

                      let tone =
                        'border-[#D5E3EE] bg-[#F8FAFC] text-[#102B42] hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#E6EDF3]';

                      if (graded) {
                        if (isRight) {
                          tone =
                            'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-400 dark:bg-emerald-950/40 dark:text-emerald-100';
                        } else if (isSelected && !isRight) {
                          tone =
                            'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-400 dark:bg-rose-950/40 dark:text-rose-100';
                        } else {
                          tone =
                            'border-[#D5E3EE] bg-white/60 text-[#516b7e] opacity-75 dark:border-[#244766] dark:bg-[#102B42] dark:text-[#9AC0DC]';
                        }
                      } else if (isSelected) {
                        tone =
                          'border-[#0066D6] bg-[#E5F2FF] text-[#02458F] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#E5F2FF]';
                      }
                      if (examNotStarted && !graded) tone += ' opacity-60';

                      return (
                        <button
                          key={choiceNum}
                          type="button"
                          disabled={locked}
                          aria-pressed={isSelected}
                          onClick={() => handleTimedSelect(q.id, choiceNum)}
                          className={`flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-start text-sm font-semibold leading-7 transition-colors ${tone}`}
                        >
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold tabular-nums ${
                              graded && isRight
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : graded && isSelected && !isRight
                                  ? 'border-rose-600 bg-rose-600 text-white'
                                  : isSelected
                                    ? 'border-[#0066D6] bg-[#0066D6] text-white dark:border-[#64B5FF] dark:bg-[#64B5FF] dark:text-[#0C2133]'
                                    : 'border-[#c5d6e0] bg-white text-[#516b7e] dark:border-[#395570] dark:bg-[#102B42] dark:text-[#9AC0DC]'
                            }`}
                          >
                            {q.english || q.englishStemEn ? choiceNum : num(choiceNum)}
                          </span>
                          <span
                            className={`flex min-w-0 flex-1 items-center justify-between gap-2 ${
                              q.english || q.englishStemEn ? 'text-base' : ''
                            }`}
                          >
                            <span>
                              <RichMathText text={options[idx]} disableInteractive />
                            </span>
                            {optionDiagram(q.id, choiceNum)}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {graded && (() => {
                    const sol = getArshadSolutionPresentation(q, fa);
                    const { auditItem: timedAudit } = getScientificAuditStatusForQuestion(q.id);
                    return (
                      <div className="mt-4 space-y-3 rounded-2xl border border-[#D5E3EE] bg-[#F8FAFC] p-4 dark:border-[#244766] dark:bg-[#13314B]">
                        {timedAudit?.scientificStatus === 'discrepancy_flagged' && timedAudit.discrepancyReasonFa && (
                          <div className="flex items-start gap-2 rounded-xl border border-[#f59e0b]/60 bg-[#fff5df] px-3 py-2 text-xs font-bold leading-6 text-[#92400e] dark:border-[#b45309] dark:bg-[#45351c] dark:text-[#ffd78b]">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{fa ? timedAudit.discrepancyReasonFa : timedAudit.discrepancyReasonEn}</span>
                          </div>
                        )}
                        {sol.isPersianFallback && (
                          <div className="flex justify-end">
                            <span className="rounded-lg bg-slate-500/10 px-2 py-0.5 text-[10px] font-bold text-[#516b7e] dark:text-[#9AC0DC]">
                              Persian Explanation · پاسخ تشریحی فارسی
                            </span>
                          </div>
                        )}
                        <div
                          className="uni-prose whitespace-pre-line text-[#102B42] dark:text-[#E6EDF3]"
                          dir={sol.dir}
                        >
                          <RichMathText text={sol.solutionText} />
                        </div>
                        <div
                          dir={sol.dir}
                          className="flex items-start gap-2 rounded-xl bg-[#fff5df] px-3.5 py-2.5 text-xs font-bold leading-7 text-[#98500e] dark:bg-[#45351c] dark:text-[#ffd78b]"
                        >
                          <Lightbulb className="mt-1 h-4 w-4 shrink-0" />
                          <span>
                            <RichMathText text={sol.tipText} />
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {onStartMission && (
                            <button
                              type="button"
                              onClick={() => onStartMission(q.missionId)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#ffcf60] bg-[#fff5df] px-3 py-1.5 text-xs font-extrabold text-[#98500e] transition-colors hover:bg-[#ffebbd] dark:border-[#805d23] dark:bg-[#45351c] dark:text-[#ffd78b]"
                            >
                              <Play className="h-3.5 w-3.5" />
                              <span>{t('تمرین در گام یادگیری', 'Practice Mission')}</span>
                            </button>
                          )}
                          <a
                            href={lessonUrl}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0066D6]/35 bg-[#E5F2FF] px-3 py-1.5 text-xs font-extrabold text-[#0066D6] transition-colors hover:bg-[#D0E7FF] dark:border-[#64B5FF]/35 dark:bg-[#173B59] dark:text-[#64B5FF]"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>
                              {fa
                                ? `آموزش در ${q.facultyNameFa}: ${q.lessonTitleFa}`
                                : `Study in ${q.facultyNameEn}: ${q.lessonTitleEn}`}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    );
                  })()}
                </article>
              );
            })}
          </div>

              {renderPaginationBar('bottom')}
            </>
          )}
        </div>
      )}
        </div>
      {showSubjects && (onOpenSubjectRoadmap || onOpenReverse || onOpenCustomExam || onOpenMistakes) && (() => {
        const activeMeta = subjectFilter !== 'all' ? ARSHAD_1264_SUBJECT_MAP[subjectFilter] : null;
        const rev = subjectFilter !== 'all' ? mapArshadSubjectToReverse(subjectFilter) : null;
        return (
          <div
            className="ex-tools jy-panel"
            data-testid="arshad-companion-links"
          >
            {activeMeta && onOpenSubjectRoadmap && (
              <button
                type="button"
                data-testid="arshad-open-subject-roadmap"
                onClick={() => onOpenSubjectRoadmap(activeMeta.id)}
              >
                <MapIcon className="h-3.5 w-3.5 text-[#0066D6] dark:text-[#64B5FF]" />
                <span>{t(`گام‌های ${activeMeta.shortFa} در مسیر کنکور`, `${activeMeta.shortEn} roadmap steps`)}</span>
              </button>
            )}
            {onOpenReverse && (
              <button
                type="button"
                data-testid="arshad-open-reverse"
                onClick={() => onOpenReverse(rev ? rev.gamesLink : { tab: 'patterns' })}
              >
                {rev ? <Gamepad2 className="h-3.5 w-3.5 text-[#059669] dark:text-[#34D399]" /> : <FlaskConical className="h-3.5 w-3.5 text-[#059669] dark:text-[#34D399]" />}
                <span>
                  {rev
                    ? t(rev.gamesLabelFa, rev.gamesLabelEn)
                    : t('مهندسی معکوس و الگوها', 'Reverse hub & patterns')}
                </span>
              </button>
            )}
            {onOpenCustomExam && (
              <button
                type="button"
                data-testid="arshad-open-custom-exam"
                onClick={() => onOpenCustomExam(subjectFilter === 'all' ? undefined : subjectFilter)}
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#516B7E] dark:text-[#9AC0DC]" />
                <span>
                  {activeMeta
                    ? t(`آزمون‌ساز ${activeMeta.shortFa}`, `${activeMeta.shortEn} custom test`)
                    : t('آزمون‌ساز شخصی', 'Custom exam builder')}
                </span>
              </button>
            )}
            {onOpenMistakes && (
              <button
                type="button"
                data-testid="arshad-open-mistakes"
                onClick={onOpenMistakes}
              >
                <Wrench className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                <span>{t('دفترچهٔ اشتباهات', 'Mistake notebook')}</span>
              </button>
            )}
          </div>
        );
      })()}
      </div>
    </div>
  );
};
