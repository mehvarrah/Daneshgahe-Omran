import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  FlaskConical,
  Gamepad2,
  Grid,
  Languages,
  Lightbulb,
  Map as MapIcon,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  ARSHAD_1264_SUBJECTS,
  ARSHAD_1264_SUBJECT_MAP,
  type ArshadChoice,
  type ArshadSubjectId,
} from '../../data/arshad/arshad_1264_exams';
import { formatCountdown, toLocaleDigits } from '../../lib/journey/arshad_1264_engine';
import {
  MOCK_BLUEPRINTS,
  MOCK_SOURCE_MIXES,
  appendMockHistory,
  clearSeenMockIds,
  createRandomSeed,
  generateMockExam,
  getUnifiedPoolStats,
  gradeMockExam,
  readMockHistory,
  readSeenMockIds,
  recordSeenMockIds,
  type GeneratedMockPaper,
  type MockBlueprintId,
  type MockExamGradeReport,
  type MockHistoryRecord,
  type MockSourceMix,
} from '../../lib/journey/arshad_mock_simulator';
import { mapArshadSubjectToReverse, type ReverseDeepLink } from '../../lib/journey/journey_links';
import { buildArshadQuestionLessonUrl } from '../../lib/journey/missions';
import { RichMathText } from '../lesson/TextbookMath';
import { ArshadPdfCrop } from './ArshadPdfCrop';
import { DiagramZoom } from './DiagramZoom';
import { SyntheticDiagramFigure } from './SyntheticDiagramFigure';
import { technicalDiagram } from './bookletDiagrams';

import { useJourneyOwner } from './useJourneyOwner';

export interface MockExamCompletionPayload {
  record: MockHistoryRecord;
  seenIds: string[];
  wrongOfficialIds: string[];
}

interface ArshadMockSimulatorProps {
  langMode: LangMode;
  initialSubject?: ArshadSubjectId | 'all';
  syncedHistory?: readonly MockHistoryRecord[];
  syncedSeenIds?: readonly string[];
  onMockComplete?: (payload: MockExamCompletionPayload) => void;
  onOpenSubjectRoadmap?: (subject: ArshadSubjectId) => void;
  onOpenReverse?: (target: ReverseDeepLink) => void;
}

type SimulatorPhase = 'setup' | 'exam' | 'report';
type ReviewFilter = 'all' | 'wrong' | 'blank' | 'official' | 'synthetic';

const CHOICES: readonly ArshadChoice[] = [1, 2, 3, 4];

export const ArshadMockSimulator: React.FC<ArshadMockSimulatorProps> = ({
  langMode,
  initialSubject = 'all',
  syncedHistory,
  syncedSeenIds,
  onMockComplete,
  onOpenSubjectRoadmap,
  onOpenReverse,
}) => {
  const owner = useJourneyOwner();
  const fa = langMode !== 'en';
  const t = useCallback((faText: string, enText: string) => (fa ? faText : enText), [fa]);
  const num = useCallback((v: number | string) => toLocaleDigits(v, fa), [fa]);

  const poolStats = useMemo(() => getUnifiedPoolStats(), []);

  // Setup state
  const [blueprintId, setBlueprintId] = useState<MockBlueprintId>(
    initialSubject !== 'all' ? 'subject_focus' : 'modern_110'
  );
  const [focusSubjectId, setFocusSubjectId] = useState<ArshadSubjectId>(
    initialSubject !== 'all' ? initialSubject : 'solids'
  );
  const [sourceMix, setSourceMix] = useState<MockSourceMix>('balanced_50_50');
  const [prioritizeUnseen, setPrioritizeUnseen] = useState<boolean>(true);
  const [seenIds, setSeenIds] = useState<Set<string>>(() => {
    const merged = new Set<string>(readSeenMockIds(owner));
    for (const id of syncedSeenIds ?? []) merged.add(id);
    return merged;
  });
  const [history, setHistory] = useState<MockHistoryRecord[]>(() => {
    const byId = new Map<string, MockHistoryRecord>();
    for (const rec of readMockHistory(owner)) byId.set(rec.id, rec);
    for (const rec of syncedHistory ?? []) byId.set(rec.id, rec);
    return [...byId.values()].sort((a, b) => b.completedAt.localeCompare(a.completedAt)).slice(0, 60);
  });

  useEffect(() => {
    if (!syncedSeenIds?.length) return;
    setSeenIds((prev) => {
      let changed = false;
      const next = new Set(prev);
      for (const id of syncedSeenIds) {
        if (!next.has(id)) {
          next.add(id);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [syncedSeenIds]);

  useEffect(() => {
    if (!syncedHistory?.length) return;
    setHistory((prev) => {
      const byId = new Map<string, MockHistoryRecord>(prev.map((r) => [r.id, r]));
      let changed = false;
      for (const rec of syncedHistory) {
        if (!byId.has(rec.id)) {
          byId.set(rec.id, rec);
          changed = true;
        }
      }
      return changed
        ? [...byId.values()].sort((a, b) => b.completedAt.localeCompare(a.completedAt)).slice(0, 60)
        : prev;
    });
  }, [syncedHistory]);

  // Active exam state
  const [phase, setPhase] = useState<SimulatorPhase>('setup');
  const [paper, setPaper] = useState<GeneratedMockPaper | null>(null);
  const [answers, setAnswers] = useState<Record<string, ArshadChoice | undefined>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [paused, setPaused] = useState<boolean>(false);
  const [showSheetMobile, setShowSheetMobile] = useState<boolean>(false);
  const [showFinishConfirm, setShowFinishConfirm] = useState<boolean>(false);
  const [showFaTranslation, setShowFaTranslation] = useState<boolean>(false);

  // Report state
  const [report, setReport] = useState<MockExamGradeReport | null>(null);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');
  const [reviewLimit, setReviewLimit] = useState<number>(20);

  const startFreshMock = useCallback(
    (overrideBlueprint?: MockBlueprintId) => {
      const bp = overrideBlueprint ?? blueprintId;
      const freshSeed = createRandomSeed();
      const generated = generateMockExam({
        blueprintId: bp,
        sourceMix,
        focusSubjectId: bp === 'subject_focus' ? focusSubjectId : undefined,
        seed: freshSeed,
        prioritizeUnseen,
        seenIds,
      });
      setPaper(generated);
      setAnswers({});
      setFlagged({});
      setCurrentIdx(0);
      setRemainingSeconds(generated.durationMinutes * 60);
      setPaused(false);
      setShowFinishConfirm(false);
      setShowSheetMobile(false);
      setReport(null);
      setReviewFilter('all');
      setReviewLimit(20);
      setPhase('exam');
    },
    [blueprintId, sourceMix, focusSubjectId, prioritizeUnseen, seenIds]
  );

  const finalizeMock = useCallback(() => {
    if (!paper) return;
    const graded = gradeMockExam(paper, answers);
    setReport(graded);
    setPhase('report');
    setPaused(false);
    setShowFinishConfirm(false);

    const newQuestionIds = paper.questions.map((q) => q.id);
    const updatedSeen = recordSeenMockIds(newQuestionIds, owner);
    setSeenIds((prev) => new Set([...prev, ...updatedSeen]));

    const elapsedSeconds = Math.max(1, paper.durationMinutes * 60 - remainingSeconds);
    const subjectPercents: Partial<Record<ArshadSubjectId, number>> = {};
    for (const s of graded.subjects) {
      subjectPercents[s.subjectId] = s.percent;
    }
    const rec: MockHistoryRecord = {
      id: paper.id,
      bookletCode: paper.bookletCode,
      blueprintId: paper.blueprintId,
      sourceMix: paper.sourceMix,
      focusSubjectId: paper.focusSubjectId,
      completedAt: new Date().toISOString(),
      elapsedSeconds,
      total: graded.total,
      officialCount: graded.officialStats.total,
      syntheticCount: graded.syntheticStats.total,
      correct: graded.correct,
      wrong: graded.wrong,
      blank: graded.blank,
      overallPercent: graded.overallPercent,
      officialPercent: graded.officialStats.percent,
      syntheticPercent: graded.syntheticStats.percent,
      subjectPercents,
    };
    const nextLocal = appendMockHistory(rec, owner);
    setHistory((prev) => {
      const byId = new Map<string, MockHistoryRecord>(prev.map((r) => [r.id, r]));
      for (const item of nextLocal) byId.set(item.id, item);
      byId.set(rec.id, rec);
      return [...byId.values()].sort((a, b) => b.completedAt.localeCompare(a.completedAt)).slice(0, 60);
    });
    const wrongOfficialIds = graded.items
      .filter((it) => it.status === 'wrong' && it.question.source === 'official')
      .map((it) => it.question.id);
    onMockComplete?.({
      record: rec,
      seenIds: newQuestionIds,
      wrongOfficialIds,
    });
  }, [paper, answers, remainingSeconds, owner, onMockComplete]);

  // Countdown timer
  useEffect(() => {
    if (phase !== 'exam' || paused || !paper) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, paused, paper]);

  // Auto-submit on timer expiration
  useEffect(() => {
    if (phase === 'exam' && paper && remainingSeconds === 0) {
      finalizeMock();
    }
  }, [phase, paper, remainingSeconds, finalizeMock]);

  // Collapse on-demand Persian translation whenever moving to another question or paper
  useEffect(() => {
    setShowFaTranslation(false);
  }, [currentIdx, paper?.id]);

  // Keyboard shortcuts during exam
  useEffect(() => {
    if (phase !== 'exam' || !paper || paused) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      const q = paper.questions[currentIdx];
      if (!q) return;
      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        const c = Number(e.key) as ArshadChoice;
        setAnswers((prev) => ({ ...prev, [q.id]: prev[q.id] === c ? undefined : c }));
      } else if (e.key === 'ArrowRight') {
        setCurrentIdx((i) => (fa ? Math.max(0, i - 1) : Math.min(paper.questions.length - 1, i + 1)));
      } else if (e.key === 'ArrowLeft') {
        setCurrentIdx((i) => (fa ? Math.min(paper.questions.length - 1, i + 1) : Math.max(0, i - 1)));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, paper, paused, currentIdx, fa]);

  const answeredCount = useMemo(() => {
    if (!paper) return 0;
    let c = 0;
    for (const q of paper.questions) {
      if (answers[q.id] !== undefined) c += 1;
    }
    return c;
  }, [paper, answers]);

  const filteredReviewItems = useMemo(() => {
    if (!report) return [];
    return report.items.filter((item) => {
      if (reviewFilter === 'wrong') return item.status === 'wrong';
      if (reviewFilter === 'blank') return item.status === 'blank';
      if (reviewFilter === 'official') return item.question.source === 'official';
      if (reviewFilter === 'synthetic') return item.question.source === 'synthetic';
      return true;
    });
  }, [report, reviewFilter]);

  const NextIcon = fa ? ChevronLeft : ChevronRight;
  const PrevIcon = fa ? ChevronRight : ChevronLeft;

  // =========================================================================
  // VIEW 1: SETUP DECK
  // =========================================================================
  if (phase === 'setup') {
    const selectedBp = MOCK_BLUEPRINTS.find((b) => b.id === blueprintId) ?? MOCK_BLUEPRINTS[0];
    const previewQCount =
      blueprintId === 'subject_focus' ? selectedBp.quotas[focusSubjectId] : selectedBp.totalQuestions;
    const previewMinutes =
      blueprintId === 'subject_focus' ? previewQCount * 2 : selectedBp.durationMinutes;

    return (
      <section
        dir={fa ? 'rtl' : 'ltr'}
        data-testid="arshad-mock-setup"
        className="space-y-5"
      >
        {/* Hero Summary Panel */}
        <div className="rounded-3xl border border-[#D5E3EE] bg-white p-5 shadow-sm dark:border-[#244766] dark:bg-[#102B42] sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
                <Shuffle className="h-4 w-4 shrink-0" />
                <span>
                  {t(
                    'شبیه‌ساز کنکور آزمایشی رندوم · کد ۱۲۶۴ مهندسی عمران',
                    'Randomized Arshad Code 1264 Mock Konkoor Simulator'
                  )}
                </span>
              </div>
              <h3 className="text-xl font-extrabold tracking-tight text-[#102B42] dark:text-white sm:text-2xl">
                {t(
                  `بانک جامع ${num(poolStats.totalPool)} سؤالی (۱٬۵۶۰ رسمی + ۱٬۵۶۰ تألیفی هم‌الگوی طراحان)`,
                  `Unified ${poolStats.totalPool.toLocaleString()}-Question Pool (1,560 Official + 1,560 Designer-Pattern)`
                )}
              </h3>
              <p className="text-xs font-medium leading-6 text-[#516B7E] dark:text-[#9AC0DC] sm:text-sm">
                {t(
                  `هر بار اجرای آزمون، دفترچه‌ای کاملاً رندوم با بودجه‌بندی واقعی سنجش، نمره منفی ۳:۱ و کارنامهٔ وزنی ۷ گرایش ساخته می‌شود. شامل ${num(poolStats.illustratedSyntheticCount)} سؤال مهندسی تألیفی با دیاگرام برداری زنده و ترجمهٔ فارسی اختیاری برای هر ${num(poolStats.translatedEnglishCount)} سؤال زبان انگلیسی.`,
                  `Every run generates a fresh randomized exam following exact Sanjesh quotas, 3:1 negative marking, and 7-track weighted scoring — featuring ${poolStats.illustratedSyntheticCount} CAD-illustrated designer items and on-demand Persian translation for all ${poolStats.translatedEnglishCount} English questions.`
                )}
              </p>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                data-testid="mock-start-btn"
                onClick={() => startFreshMock()}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#0066D6] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#0052AD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066D6] dark:bg-[#2F8CF7] dark:hover:bg-[#1E79E3] sm:w-auto"
              >
                <Shuffle className="h-4 w-4 shrink-0" />
                <span>
                  {t(
                    `شروع کنکور رندوم (${num(previewQCount)} سؤال · ${num(previewMinutes)} دقیقه)`,
                    `Start Random Mock (${previewQCount} Qs · ${previewMinutes} min)`
                  )}
                </span>
              </button>
            </div>
          </div>

          {/* 6-Subject Exact Parity Pool Ledger */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#E5EFF6] pt-4 dark:border-[#1E3B56] sm:grid-cols-3 lg:grid-cols-6">
            {ARSHAD_1264_SUBJECTS.map((subj) => {
              const s = poolStats.bySubject[subj.id];
              return (
                <div
                  key={subj.id}
                  className="rounded-2xl border border-[#E5EFF6] bg-[#F8FAFC] px-3 py-2.5 dark:border-[#1E3B56] dark:bg-[#13314B]"
                >
                  <div className="truncate text-xs font-extrabold text-[#102B42] dark:text-white">
                    {fa ? subj.shortFa : subj.shortEn}
                  </div>
                  <div className="mt-1 text-base font-extrabold tabular-nums text-[#0066D6] dark:text-[#64B5FF]">
                    {num(s.total)}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
                    {t(
                      `${num(s.official)} رسمی + ${num(s.synthetic)} تألیفی`,
                      `${s.official} off + ${s.synthetic} syn`
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Configuration Grid */}
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Blueprint Selection */}
          <div className="rounded-3xl border border-[#D5E3EE] bg-white p-5 dark:border-[#244766] dark:bg-[#102B42]">
            <div className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#102B42] dark:text-white">
              <Clock className="h-4 w-4 text-[#0066D6] dark:text-[#64B5FF]" />
              <span>{t('۱. قالب و بودجه‌بندی آزمون', '1. Exam Blueprint & Timing')}</span>
            </div>
            <div className="space-y-2">
              {MOCK_BLUEPRINTS.map((bp) => {
                const active = blueprintId === bp.id;
                return (
                  <button
                    key={bp.id}
                    type="button"
                    data-testid={`mock-blueprint-${bp.id}`}
                    aria-pressed={active}
                    onClick={() => setBlueprintId(bp.id)}
                    className={`flex min-h-[54px] w-full items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-start transition-colors ${
                      active
                        ? 'border-[#0066D6] bg-[#EBF4FF] dark:border-[#64B5FF] dark:bg-[#173B59]'
                        : 'border-[#E5EFF6] bg-[#F8FAFC] hover:border-[#0066D6]/50 dark:border-[#1E3B56] dark:bg-[#13314B]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#102B42] dark:text-white sm:text-sm">
                        {fa ? bp.titleFa : bp.titleEn}
                      </div>
                      <div className="mt-0.5 text-[11px] font-medium text-[#516B7E] dark:text-[#9AC0DC]">
                        {fa ? bp.subtitleFa : bp.subtitleEn}
                      </div>
                    </div>
                    <span
                      className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        active
                          ? 'border-[#0066D6] bg-[#0066D6] text-white dark:border-[#64B5FF] dark:bg-[#64B5FF] dark:text-[#0B1E30]'
                          : 'border-[#B6CBD9] dark:border-[#3A6080]'
                      }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })}
            </div>

            {blueprintId === 'subject_focus' && (
              <div className="mt-3 border-t border-[#E5EFF6] pt-3 dark:border-[#1E3B56]">
                <div className="mb-2 text-xs font-bold text-[#516B7E] dark:text-[#9AC0DC]">
                  {t('انتخاب درس برای آزمون تک‌درس:', 'Select subject for focused mock:')}
                </div>
                <div className="flex flex-wrap gap-2">
                  {ARSHAD_1264_SUBJECTS.map((subj) => {
                    const active = focusSubjectId === subj.id;
                    const qCount = selectedBp.quotas[subj.id];
                    return (
                      <button
                        key={subj.id}
                        type="button"
                        data-testid={`mock-focus-${subj.id}`}
                        aria-pressed={active}
                        onClick={() => setFocusSubjectId(subj.id)}
                        className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                          active
                            ? 'border-[#0066D6] bg-[#E5F2FF] text-[#0066D6] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#64B5FF]'
                            : 'border-[#D5E3EE] bg-white text-[#516B7E] hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#9AC0DC]'
                        }`}
                      >
                        {fa ? subj.shortFa : subj.shortEn} ({num(qCount)})
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Source Mix Selection + Anti-Repeat Controls */}
          <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#D5E3EE] bg-white p-5 dark:border-[#244766] dark:bg-[#102B42]">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#102B42] dark:text-white">
                <SlidersHorizontal className="h-4 w-4 text-[#0066D6] dark:text-[#64B5FF]" />
                <span>{t('۲. نسبت ترکیب سؤالات رسمی و تألیفی', '2. Official vs. Designer Question Mix')}</span>
              </div>
              <div className="space-y-2">
                {MOCK_SOURCE_MIXES.map((mix) => {
                  const active = sourceMix === mix.id;
                  return (
                    <button
                      key={mix.id}
                      type="button"
                      data-testid={`mock-mix-${mix.id}`}
                      aria-pressed={active}
                      onClick={() => setSourceMix(mix.id)}
                      className={`flex min-h-[54px] w-full items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-start transition-colors ${
                        active
                          ? 'border-[#0066D6] bg-[#EBF4FF] dark:border-[#64B5FF] dark:bg-[#173B59]'
                          : 'border-[#E5EFF6] bg-[#F8FAFC] hover:border-[#0066D6]/50 dark:border-[#1E3B56] dark:bg-[#13314B]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[#102B42] dark:text-white sm:text-sm">
                          {fa ? mix.titleFa : mix.titleEn}
                        </div>
                        <div className="mt-0.5 text-[11px] font-medium text-[#516B7E] dark:text-[#9AC0DC]">
                          {fa ? mix.descFa : mix.descEn}
                        </div>
                      </div>
                      <span
                        className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          active
                            ? 'border-[#0066D6] bg-[#0066D6] text-white dark:border-[#64B5FF] dark:bg-[#64B5FF] dark:text-[#0B1E30]'
                            : 'border-[#B6CBD9] dark:border-[#3A6080]'
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Anti-Repeat Unseen Priority Control */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5EFF6] bg-[#F8FAFC] px-4 py-3 dark:border-[#1E3B56] dark:bg-[#13314B]">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-[#102B42] dark:text-white">
                <input
                  type="checkbox"
                  checked={prioritizeUnseen}
                  onChange={(e) => setPrioritizeUnseen(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0066D6]"
                />
                <span>
                  {t(
                    `اولویت با سؤالات دیده‌نشده · دیده‌شده: ${num(seenIds.size)} از ${num(poolStats.totalPool)}`,
                    `Prioritize unseen questions · Seen: ${seenIds.size}/${poolStats.totalPool}`
                  )}
                </span>
              </label>
              {seenIds.size > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearSeenMockIds(owner);
                    setSeenIds(new Set());
                  }}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold text-[#516B7E] transition-colors hover:text-[#0066D6] dark:text-[#9AC0DC] dark:hover:text-[#64B5FF]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t('ریست حافظهٔ تکرار', 'Reset seen memory')}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Recent Mock History */}
        {history.length > 0 && (
          <div className="rounded-3xl border border-[#D5E3EE] bg-white p-5 dark:border-[#244766] dark:bg-[#102B42]">
            <h4 className="mb-3 text-sm font-extrabold text-[#102B42] dark:text-white">
              {t(`سوابق آزمون‌های آزمایشی اخیر (${num(history.length)})`, `Recent Mock Attempts (${history.length})`)}
            </h4>
            <div className="divide-y divide-[#E5EFF6] dark:divide-[#1E3B56]">
              {history.slice(0, 6).map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-bold text-[#102B42] dark:text-white">
                    <span className="font-mono text-[#0066D6] dark:text-[#64B5FF]">{rec.bookletCode}</span>
                    <span className="opacity-40">·</span>
                    <span>{num(rec.total)} {t('سؤال', 'Qs')}</span>
                    <span className="opacity-40">·</span>
                    <span className="font-medium text-[#516B7E] dark:text-[#9AC0DC]">
                      {t(
                        `درست ${num(rec.correct)} · غلط ${num(rec.wrong)} · نزده ${num(rec.blank)}`,
                        `C ${rec.correct} · W ${rec.wrong} · B ${rec.blank}`
                      )}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="text-[11px] font-medium text-[#516B7E] dark:text-[#9AC0DC]">
                      {t(
                        `رسمی ${num(rec.officialPercent)}٪ · تألیفی ${num(rec.syntheticPercent)}٪`,
                        `Off ${rec.officialPercent}% · Syn ${rec.syntheticPercent}%`
                      )}
                    </span>
                    <span className="font-extrabold text-[#102B42] dark:text-white">
                      {num(rec.overallPercent)}٪
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  // =========================================================================
  // VIEW 2: ACTIVE TIMED MOCK EXAM ARENA (BLIND SOURCE MODE)
  // =========================================================================
  if (phase === 'exam' && paper) {
    const q = paper.questions[currentIdx];
    const subjMeta = ARSHAD_1264_SUBJECT_MAP[q.subjectId];
    const selectedChoice = answers[q.id];
    const isFlagged = Boolean(flagged[q.id]);
    const isEnglishItem = q.subjectId === 'english' || Boolean(q.english);
    const options = fa ? q.optionsFa : q.optionsEn;
    const promptText = fa ? q.promptFa : q.promptEn;
    const customDiagram = technicalDiagram(q.nativeDiagramId, fa);
    const hasFaTranslation = Boolean(
      isEnglishItem &&
        ((q.translationFa && q.translationFa.trim().length > 0) ||
          (q.passageTranslationFa && q.passageTranslationFa.length > 0))
    );
    const urgent = remainingSeconds <= 300;

    return (
      <section
        dir={fa ? 'rtl' : 'ltr'}
        data-testid="arshad-mock-arena"
        className="space-y-4"
      >
        {/* Sticky Compact Exam Control Bar */}
        <div
          data-testid="mock-exam-bar"
          className="sticky top-2 z-20 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#D5E3EE] bg-white/95 px-4 py-3 shadow-sm backdrop-blur dark:border-[#244766] dark:bg-[#102B42]/95"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-[#102B42] dark:text-white">
            <span data-testid="mock-booklet-code" className="font-mono text-sm font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
              {paper.bookletCode}
            </span>
            <span className="opacity-35">·</span>
            <span className="tabular-nums">
              {t(
                `سؤال ${num(q.examNumber)} از ${num(paper.totalQuestions)}`,
                `Q ${q.examNumber} / ${paper.totalQuestions}`
              )}
            </span>
            <span className="opacity-35">·</span>
            <span className="tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
              {t(
                `پاسخ‌داده‌شده: ${num(answeredCount)} از ${num(paper.totalQuestions)}`,
                `Answered: ${answeredCount}/${paper.totalQuestions}`
              )}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              data-testid="mock-timer"
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-sm font-extrabold tabular-nums ${
                urgent
                  ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                  : 'border-[#D5E3EE] bg-[#F2F6FA] text-[#102B42] dark:border-[#244766] dark:bg-[#173B59] dark:text-white'
              }`}
            >
              <Clock className="h-4 w-4 shrink-0" />
              <span>{formatCountdown(remainingSeconds, fa)}</span>
            </div>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? t('ادامه زمان', 'Resume timer') : t('توقف موقت', 'Pause timer')}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#D5E3EE] bg-white px-2.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#173B59] dark:text-white"
            >
              {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setShowSheetMobile((s) => !s)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-white px-3 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#173B59] dark:text-white lg:hidden"
            >
              <Grid className="h-4 w-4" />
              <span>{t('پاسخبرگ', 'Sheet')}</span>
            </button>

            <button
              type="button"
              data-testid="mock-finish-btn"
              onClick={() => setShowFinishConfirm(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0066D6] px-3.5 text-xs font-extrabold text-white transition-colors hover:bg-[#0052AD] dark:bg-[#2F8CF7] dark:hover:bg-[#1E79E3]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{t('پایان و تصحیح', 'Finish & Grade')}</span>
            </button>
          </div>
        </div>

        {/* Inline Finish Confirmation Banner */}
        {showFinishConfirm && (
          <div
            data-testid="mock-finish-confirm"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-950 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200"
          >
            <span>
              {t(
                `شما به ${num(answeredCount)} سؤال از ${num(paper.totalQuestions)} سؤال پاسخ داده‌اید (${num(paper.totalQuestions - answeredCount)} نزده). آیا آزمون را پایان می‌دهید؟`,
                `You answered ${answeredCount} of ${paper.totalQuestions} questions (${paper.totalQuestions - answeredCount} blank). Submit and grade now?`
              )}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowFinishConfirm(false)}
                className="min-h-[38px] rounded-xl border border-amber-400 bg-white px-3 text-xs font-bold text-amber-950 dark:border-amber-600 dark:bg-[#102B42] dark:text-amber-100"
              >
                {t('ادامه آزمون', 'Continue')}
              </button>
              <button
                type="button"
                data-testid="mock-confirm-grade-btn"
                onClick={finalizeMock}
                className="min-h-[38px] rounded-xl bg-[#0066D6] px-4 text-xs font-extrabold text-white hover:bg-[#0052AD]"
              >
                {t('تأیید و صدور کارنامه ۳:۱', 'Confirm & Grade 3:1')}
              </button>
            </div>
          </div>
        )}

        {/* Main Workspace + Side Bubble Answer Sheet */}
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_310px]">
          {/* Active Question Card (Blind Source!) */}
          <div className="rounded-3xl border border-[#D5E3EE] bg-white p-5 shadow-sm dark:border-[#244766] dark:bg-[#102B42] sm:p-6">
            {paused ? (
              <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 text-center">
                <Pause className="h-10 w-10 text-[#0066D6] dark:text-[#64B5FF]" />
                <p className="text-base font-extrabold text-[#102B42] dark:text-white">
                  {t('آزمون موقتاً متوقف شده است', 'Mock exam paused')}
                </p>
                <button
                  type="button"
                  onClick={() => setPaused(false)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#0066D6] px-5 text-sm font-extrabold text-white"
                >
                  <Play className="h-4 w-4" />
                  <span>{t('ادامه آزمون', 'Resume Exam')}</span>
                </button>
              </div>
            ) : (
              <>
                {/* Question Header (No source shown — true blind exam mode!) */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#E5EFF6] pb-3 dark:border-[#1E3B56]">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
                    <span>
                      {t(`سؤال ${num(q.examNumber)}`, `Question ${q.examNumber}`)}
                    </span>
                    <span className="opacity-35">·</span>
                    <span>{fa ? subjMeta.titleFa : subjMeta.titleEn}</span>
                    {q.englishPartLabel && (
                      <>
                        <span className="opacity-35">·</span>
                        <span dir="ltr" className="font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
                          {q.englishPartLabel}
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-pressed={isFlagged}
                    onClick={() =>
                      setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                      isFlagged
                        ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-500 dark:bg-amber-950/50 dark:text-amber-300'
                        : 'border-[#D5E3EE] bg-[#F8FAFC] text-[#516B7E] hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#9AC0DC]'
                    }`}
                  >
                    <Flag className="h-3.5 w-3.5" />
                    <span>{isFlagged ? t('نشان‌دار شد', 'Flagged') : t('نشان‌دار برای مرور', 'Flag')}</span>
                  </button>
                </div>

                {/* Optional English Passage (Native text OR Official PDF crop) */}
                {q.passageBodyEn && q.passageBodyEn.length > 0 && (
                  <div
                    dir="ltr"
                    className="mb-4 rounded-2xl border border-[#D5E3EE] bg-[#F8FAFC] p-4 text-left dark:border-[#244766] dark:bg-[#0D2236]"
                  >
                    {q.passageTitleEn && (
                      <div className="mb-2 text-xs font-extrabold uppercase tracking-wide text-[#0066D6] dark:text-[#64B5FF]">
                        {q.passageTitleEn}
                      </div>
                    )}
                    {q.passageDirectionsEn && (
                      <p className="mb-2 text-xs italic text-[#516B7E] dark:text-[#9AC0DC]">
                        {q.passageDirectionsEn}
                      </p>
                    )}
                    <div className="space-y-2.5 text-sm leading-7 text-[#1B3347] dark:text-[#DCE8F2]">
                      {q.passageBodyEn.map((para, pIdx) => (
                        <p key={pIdx}>{para}</p>
                      ))}
                    </div>
                  </div>
                )}

                {!q.passageBodyEn && q.passageCrop && q.bookletPdfUrl && (
                  <div className="mb-4 space-y-2 overflow-hidden rounded-2xl border border-[#D5E3EE] bg-[#F8FAFC] p-2 dark:border-[#244766] dark:bg-[#0D2236]">
                    <ArshadPdfCrop
                      pdfUrl={q.bookletPdfUrl}
                      pdfPage={q.passageCrop.pdfPage}
                      figureBand={q.passageCrop.band}
                      caption={fa ? (q.passageTitleFa ?? 'متن درک مطلب') : (q.passageTitleEn ?? 'Exam Passage')}
                      fa={fa}
                      variant="paper"
                    />
                    {q.passageCrop.pdfPage2 && q.passageCrop.band2 && (
                      <ArshadPdfCrop
                        pdfUrl={q.bookletPdfUrl}
                        pdfPage={q.passageCrop.pdfPage2}
                        figureBand={q.passageCrop.band2}
                        caption={fa ? 'ادامهٔ متن درک مطلب' : 'Exam Passage (continued)'}
                        fa={fa}
                        variant="paper"
                      />
                    )}
                  </div>
                )}

                {/* Crisp Vector Technical Diagram (Official archive OR Synthetic parametric CAD) */}
                {customDiagram && (
                  <figure className="mb-4 overflow-hidden rounded-2xl border border-[#D5E3EE] bg-white p-3 dark:border-[#244766] dark:bg-[#0B1F30] sm:p-4">
                    <DiagramZoom fa={fa}>{customDiagram}</DiagramZoom>
                  </figure>
                )}

                {!customDiagram && q.syntheticDiagram && (
                  <SyntheticDiagramFigure spec={q.syntheticDiagram} fa={fa} />
                )}

                {/* Fallback Official Figure Diagram Crop when no vector diagram exists */}
                {!customDiagram && !q.syntheticDiagram && q.figureBand && q.bookletPdfUrl && q.pdfPage && (
                  <div className="mb-4 overflow-hidden rounded-2xl border border-[#D5E3EE] bg-[#F8FAFC] p-2 dark:border-[#244766] dark:bg-[#0D2236]">
                    <ArshadPdfCrop
                      pdfUrl={q.bookletPdfUrl}
                      pdfPage={q.pdfPage}
                      figureBand={q.figureBand}
                      caption={t(`شکل سؤال ${num(q.examNumber)}`, `Question ${q.examNumber} figure`)}
                      fa={fa}
                      variant="paper"
                    />
                  </div>
                )}

                {/* Question Prompt (supports native English stem + directions when present) */}
                {q.englishStemEn ? (
                  <div
                    dir="ltr"
                    data-testid="mock-question-prompt"
                    className="mb-4 space-y-2 text-left"
                  >
                    {q.englishDirectionsEn && (
                      <p className="text-xs italic leading-6 text-[#516B7E] dark:text-[#9AC0DC]">
                        {q.englishDirectionsEn}
                      </p>
                    )}
                    <div className="rounded-2xl border border-[#E5EFF6] bg-[#F8FAFC] px-4 py-3.5 text-sm font-bold leading-8 text-[#102B42] dark:border-[#1E3B56] dark:bg-[#0D2236] dark:text-white sm:text-base">
                      {q.englishStemEn}
                    </div>
                  </div>
                ) : (
                  <div
                    dir={isEnglishItem ? 'ltr' : fa ? 'rtl' : 'ltr'}
                    data-testid="mock-question-prompt"
                    className={`mb-4 text-sm font-bold leading-8 text-[#102B42] dark:text-white sm:text-base ${
                      isEnglishItem ? 'text-left' : ''
                    }`}
                  >
                    <RichMathText text={promptText} />
                  </div>
                )}

                {/* On-demand Persian Translation Toggle for All 680 English Questions */}
                {hasFaTranslation && (
                  <div className="mb-5 space-y-2.5">
                    <button
                      type="button"
                      data-testid="mock-toggle-translation"
                      aria-expanded={showFaTranslation}
                      onClick={() => setShowFaTranslation((prev) => !prev)}
                      className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 text-xs font-extrabold transition-colors ${
                        showFaTranslation
                          ? 'border-[#0066D6] bg-[#E5F2FF] text-[#0052AD] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#9ACFFF]'
                          : 'border-[#D5E3EE] bg-[#F8FAFC] text-[#355269] hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#B8D2E8]'
                      }`}
                    >
                      <Languages className="h-4 w-4 shrink-0 text-[#0066D6] dark:text-[#64B5FF]" />
                      <span>
                        {showFaTranslation
                          ? t('پنهان کردن ترجمه فارسی', 'Hide Persian Translation')
                          : t('نمایش ترجمه فارسی', 'Show Persian Translation')}
                      </span>
                    </button>

                    {showFaTranslation && (
                      <div
                        dir="rtl"
                        data-testid="mock-fa-translation-box"
                        className="space-y-3 rounded-2xl border border-[#BBD6EE] bg-[#F3F8FD] p-4 text-right dark:border-[#285174] dark:bg-[#0D253A]"
                      >
                        {q.translationFa && (
                          <div>
                            <div className="mb-1 text-[11px] font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
                              ترجمه فارسی صورت سؤال
                            </div>
                            <p className="text-xs font-semibold leading-7 text-[#102B42] dark:text-[#E6EDF3] sm:text-sm">
                              {q.translationFa}
                            </p>
                          </div>
                        )}
                        {q.passageTranslationFa && q.passageTranslationFa.length > 0 && (
                          <div className={q.translationFa ? 'border-t border-[#D5E3EE] pt-3 dark:border-[#1E3B56]' : ''}>
                            <div className="mb-1 text-[11px] font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
                              {q.passageTitleFa ? `ترجمه فارسی متن: ${q.passageTitleFa}` : 'ترجمه فارسی متن'}
                            </div>
                            <div className="space-y-2 text-xs font-medium leading-7 text-[#1B3347] dark:text-[#CFE1EF] sm:text-sm">
                              {q.passageTranslationFa.map((para, idx) => (
                                <p key={idx}>{para}</p>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 4 Options (click selected again to clear to blank for 3:1 strategy) */}
                <div
                  dir={isEnglishItem ? 'ltr' : fa ? 'rtl' : 'ltr'}
                  className="grid gap-2.5 sm:grid-cols-2"
                >
                  {CHOICES.map((choice) => {
                    const isSelected = selectedChoice === choice;
                    return (
                      <button
                        key={choice}
                        type="button"
                        data-testid={`mock-option-${choice}`}
                        aria-pressed={isSelected}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [q.id]: prev[q.id] === choice ? undefined : choice,
                          }))
                        }
                        className={`flex min-h-[52px] items-start gap-3 rounded-2xl border px-4 py-3 text-start text-sm font-semibold transition-colors ${
                          isSelected
                            ? 'border-[#0066D6] bg-[#E5F2FF] text-[#102B42] ring-1 ring-[#0066D6] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-white dark:ring-[#64B5FF]'
                            : 'border-[#D5E3EE] bg-[#F8FAFC] text-[#102B42] hover:border-[#0066D6]/60 dark:border-[#244766] dark:bg-[#13314B] dark:text-[#E6EDF3]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold tabular-nums ${
                            isSelected
                              ? 'bg-[#0066D6] text-white dark:bg-[#64B5FF] dark:text-[#0B1E30]'
                              : 'bg-white text-[#516B7E] ring-1 ring-[#CBD8E4] dark:bg-[#102B42] dark:text-[#9AC0DC] dark:ring-[#2A4F70]'
                          }`}
                        >
                          {num(choice)}
                        </span>
                        <span className="min-w-0 flex-1 leading-7">
                          <RichMathText text={options[choice - 1]} />
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Bottom Navigation */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5EFF6] pt-4 dark:border-[#1E3B56]">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-white px-4 text-xs font-extrabold text-[#102B42] transition-colors hover:border-[#0066D6] disabled:opacity-40 dark:border-[#244766] dark:bg-[#173B59] dark:text-white"
                  >
                    <PrevIcon className="h-4 w-4" />
                    <span>{t('سؤال قبلی', 'Previous')}</span>
                  </button>

                  <span className="text-[11px] font-medium text-[#516B7E] dark:text-[#9AC0DC]">
                    {t(
                      'کلیک مجدد روی گزینه انتخاب‌شده، پاسخ را پاک (نزده) می‌کند',
                      'Click a selected option again to leave blank'
                    )}
                  </span>

                  {currentIdx < paper.questions.length - 1 ? (
                    <button
                      type="button"
                      data-testid="mock-next-btn"
                      onClick={() =>
                        setCurrentIdx((i) => Math.min(paper.questions.length - 1, i + 1))
                      }
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0066D6] px-5 text-xs font-extrabold text-white transition-colors hover:bg-[#0052AD] dark:bg-[#2F8CF7]"
                    >
                      <span>{t('سؤال بعدی', 'Next')}</span>
                      <NextIcon className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowFinishConfirm(true)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-5 text-xs font-extrabold text-white transition-colors hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{t('پایان آزمون و کارنامه', 'Finish Exam')}</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Bubble Answer Sheet Navigator */}
          <aside
            className={`rounded-3xl border border-[#D5E3EE] bg-white p-4 dark:border-[#244766] dark:bg-[#102B42] ${
              showSheetMobile ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="mb-3 flex items-center justify-between border-b border-[#E5EFF6] pb-2.5 dark:border-[#1E3B56]">
              <h4 className="text-xs font-extrabold text-[#102B42] dark:text-white">
                {t('پاسخبرگ تعاملی', 'Bubble Answer Sheet')}
              </h4>
              <span className="text-[11px] font-bold tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
                {num(answeredCount)} / {num(paper.totalQuestions)}
              </span>
            </div>

            <div className="max-h-[520px] space-y-4 overflow-y-auto pe-1">
              {paper.slices.map((slice) => {
                const sMeta = ARSHAD_1264_SUBJECT_MAP[slice.subjectId];
                const sliceQuestions = paper.questions.slice(slice.from - 1, slice.to);
                return (
                  <div key={slice.subjectId}>
                    <div className="mb-1.5 flex items-center justify-between text-[11px] font-extrabold text-[#516B7E] dark:text-[#9AC0DC]">
                      <span>{fa ? sMeta.shortFa : sMeta.shortEn}</span>
                      <span className="tabular-nums">
                        {num(slice.from)}–{num(slice.to)}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {sliceQuestions.map((sq) => {
                        const qIdx = sq.examNumber - 1;
                        const isCurrent = qIdx === currentIdx;
                        const hasAns = answers[sq.id] !== undefined;
                        const isFl = Boolean(flagged[sq.id]);
                        return (
                          <button
                            key={sq.id}
                            type="button"
                            onClick={() => {
                              setCurrentIdx(qIdx);
                              setShowSheetMobile(false);
                            }}
                            className={`relative flex h-9 items-center justify-center rounded-lg text-xs font-extrabold tabular-nums transition-colors ${
                              isCurrent
                                ? 'bg-[#0066D6] text-white ring-2 ring-[#0066D6]/35 dark:bg-[#64B5FF] dark:text-[#0B1E30]'
                                : hasAns
                                  ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-700'
                                  : 'bg-[#F2F6FA] text-[#516B7E] hover:bg-[#E5EFF6] dark:bg-[#173B59] dark:text-[#9AC0DC]'
                            }`}
                          >
                            {num(sq.examNumber)}
                            {isFl && (
                              <span className="absolute -top-1 -end-1 h-2.5 w-2.5 rounded-full bg-amber-500 ring-2 ring-white dark:ring-[#102B42]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </section>
    );
  }

  // =========================================================================
  // VIEW 3: POST-EXAM SANJESH 3:1 REPORT + OFFICIAL VS SYNTHETIC BREAKDOWN
  // =========================================================================
  if (phase === 'report' && report && paper) {
    return (
      <section
        dir={fa ? 'rtl' : 'ltr'}
        data-testid="arshad-mock-report"
        className="space-y-5"
      >
        {/* Top Score Summary Card */}
        <div className="rounded-3xl border border-[#D5E3EE] bg-white p-5 shadow-sm dark:border-[#244766] dark:bg-[#102B42] sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
                <Award className="h-4 w-4 shrink-0" />
                <span>
                  {t(
                    `کارنامهٔ رسمی ۳:۱ آزمون آزمایشی · دفترچه ${report.bookletCode}`,
                    `Official 3:1 Mock Report · Booklet ${report.bookletCode}`
                  )}
                </span>
              </div>
              <div className="flex flex-wrap items-baseline gap-3">
                <span
                  data-testid="mock-overall-percent"
                  className="text-3xl font-black tabular-nums text-[#102B42] dark:text-white sm:text-4xl"
                >
                  {num(report.overallPercent)}٪
                </span>
                <span className="text-xs font-bold text-[#516B7E] dark:text-[#9AC0DC] sm:text-sm">
                  {t(
                    `درست: ${num(report.correct)} · غلط: ${num(report.wrong)} · نزده: ${num(report.blank)} از ${num(report.total)} سؤال`,
                    `Correct: ${report.correct} · Wrong: ${report.wrong} · Blank: ${report.blank} / ${report.total}`
                  )}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="mock-new-random-btn"
                onClick={() => startFreshMock()}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#0066D6] px-5 text-xs font-extrabold text-white transition-colors hover:bg-[#0052AD] dark:bg-[#2F8CF7] sm:text-sm"
              >
                <Shuffle className="h-4 w-4" />
                <span>{t('آزمون آزمایشی جدید (سؤالات رندوم)', 'New Randomized Mock')}</span>
              </button>
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border border-[#D5E3EE] bg-[#F8FAFC] px-4 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#13314B] dark:text-white"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>{t('تغییر تنظیمات', 'Change Setup')}</span>
              </button>
            </div>
          </div>

          {/* Official vs Synthetic Split Comparison */}
          <div
            data-testid="mock-source-split"
            className="mt-5 grid gap-3 border-t border-[#E5EFF6] pt-4 dark:border-[#1E3B56] sm:grid-cols-2"
          >
            <div className="rounded-2xl border border-[#D5E3EE] bg-[#F8FAFC] p-4 dark:border-[#244766] dark:bg-[#13314B]">
              <div className="text-xs font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
                {t('عملکرد در سؤالات رسمی ۱۲ ساله سنجش', 'Official 12-Year Sanjesh Questions')}
              </div>
              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <span className="text-2xl font-black tabular-nums text-[#102B42] dark:text-white">
                  {report.officialStats.total > 0 ? `${num(report.officialStats.percent)}٪` : '—'}
                </span>
                <span className="text-xs font-medium tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
                  {t(
                    `${num(report.officialStats.total)} سؤال · درست ${num(report.officialStats.correct)} · غلط ${num(report.officialStats.wrong)} · نزده ${num(report.officialStats.blank)}`,
                    `${report.officialStats.total} Qs · C ${report.officialStats.correct} · W ${report.officialStats.wrong} · B ${report.officialStats.blank}`
                  )}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#D5E3EE] bg-[#F8FAFC] p-4 dark:border-[#244766] dark:bg-[#13314B]">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t('عملکرد در سؤالات تألیفی هم‌الگوی طراحان', 'Algorithmic Designer-Pattern Questions')}</span>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <span className="text-2xl font-black tabular-nums text-[#102B42] dark:text-white">
                  {report.syntheticStats.total > 0 ? `${num(report.syntheticStats.percent)}٪` : '—'}
                </span>
                <span className="text-xs font-medium tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
                  {t(
                    `${num(report.syntheticStats.total)} سؤال · درست ${num(report.syntheticStats.correct)} · غلط ${num(report.syntheticStats.wrong)} · نزده ${num(report.syntheticStats.blank)}`,
                    `${report.syntheticStats.total} Qs · C ${report.syntheticStats.correct} · W ${report.syntheticStats.wrong} · B ${report.syntheticStats.blank}`
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 6-Subject Breakdown + 7 M.Sc. Track Weighted Scores */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-[#D5E3EE] bg-white p-5 dark:border-[#244766] dark:bg-[#102B42]">
            <h4 className="mb-3 text-sm font-extrabold text-[#102B42] dark:text-white">
              {t('کارنامهٔ تفکیکی دروس (نمره منفی ۳:۱)', 'Per-Subject 3:1 Breakdown')}
            </h4>
            <div className="space-y-2.5">
              {report.subjects.map((sub) => {
                const meta = ARSHAD_1264_SUBJECT_MAP[sub.subjectId];
                const rev = mapArshadSubjectToReverse(sub.subjectId);
                return (
                  <div
                    key={sub.subjectId}
                    className="rounded-2xl border border-[#E5EFF6] bg-[#F8FAFC] p-3.5 dark:border-[#1E3B56] dark:bg-[#13314B]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#102B42] dark:text-white sm:text-sm">
                        {fa ? meta.shortFa : meta.shortEn}
                      </span>
                      <span className="text-sm font-black tabular-nums text-[#0066D6] dark:text-[#64B5FF]">
                        {num(sub.percent)}٪
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
                      <span>
                        {t(
                          `درست ${num(sub.correct)} · غلط ${num(sub.wrong)} · نزده ${num(sub.blank)} (از ${num(sub.total)})`,
                          `C ${sub.correct} · W ${sub.wrong} · B ${sub.blank} (of ${sub.total})`
                        )}
                      </span>
                      <div className="flex items-center gap-2">
                        {onOpenSubjectRoadmap && (
                          <button
                            type="button"
                            onClick={() => onOpenSubjectRoadmap(sub.subjectId)}
                            className="inline-flex items-center gap-1 font-bold text-[#0066D6] hover:underline dark:text-[#64B5FF]"
                          >
                            <MapIcon className="h-3 w-3" />
                            <span>{t('مسیر درس', 'Roadmap')}</span>
                          </button>
                        )}
                        {onOpenReverse && rev && (
                          <button
                            type="button"
                            onClick={() => onOpenReverse(rev.gamesLink)}
                            className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline dark:text-emerald-400"
                          >
                            <Gamepad2 className="h-3 w-3" />
                            <span>{t('تمرین معکوس', 'Reverse')}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-[#D5E3EE] bg-white p-5 dark:border-[#244766] dark:bg-[#102B42]">
            <h4 className="mb-3 text-sm font-extrabold text-[#102B42] dark:text-white">
              {t('درصد وزنی در ۷ گرایش کارشناسی ارشد عمران (کد ۱۲۶۴)', 'Weighted Scores Across 7 M.Sc. Sub-Disciplines')}
            </h4>
            <div className="space-y-3">
              {report.subdisciplines.map((track) => {
                const barWidth = Math.max(0, Math.min(100, track.weightedPercent));
                return (
                  <div key={track.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#102B42] dark:text-white">
                        {fa ? track.titleFa : track.titleEn}
                      </span>
                      <span className="tabular-nums text-[#0066D6] dark:text-[#64B5FF]">
                        {num(track.weightedPercent)}٪
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#E5EFF6] dark:bg-[#1E3B56]">
                      <div
                        className="h-full rounded-full bg-[#0066D6] dark:bg-[#64B5FF]"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Full Worked Solutions with Revealed Origin & Designer Pattern */}
        <div className="rounded-3xl border border-[#D5E3EE] bg-white p-5 dark:border-[#244766] dark:bg-[#102B42]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EFF6] pb-3 dark:border-[#1E3B56]">
            <div>
              <h4 className="text-sm font-extrabold text-[#102B42] dark:text-white sm:text-base">
                {t('پاسخنامه تشریحی و افشای منبع سؤالات', 'Step-by-Step Solutions & Source Reveal')}
              </h4>
              <p className="mt-0.5 text-xs font-medium text-[#516B7E] dark:text-[#9AC0DC]">
                {t(
                  'منبع دقیق هر سؤال (سراسری رسمی یا تألیفی هم‌الگو) به همراه پاسخ تشریحی و لینک درس دانشگاه',
                  'Reveals whether each question came from the 12-year official archive or the 1,560 designer bank'
                )}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', t(`همه (${num(report.total)})`, `All (${report.total})`)],
                  ['wrong', t(`غلط (${num(report.wrong)})`, `Wrong (${report.wrong})`)],
                  ['blank', t(`نزده (${num(report.blank)})`, `Blank (${report.blank})`)],
                  ['official', t(`رسمی (${num(report.officialStats.total)})`, `Official (${report.officialStats.total})`)],
                  ['synthetic', t(`تألیفی (${num(report.syntheticStats.total)})`, `Designer (${report.syntheticStats.total})`)],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setReviewFilter(key);
                    setReviewLimit(20);
                  }}
                  className={`min-h-[36px] rounded-xl border px-3 text-xs font-bold transition-colors ${
                    reviewFilter === key
                      ? 'border-[#0066D6] bg-[#E5F2FF] text-[#0066D6] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#64B5FF]'
                      : 'border-[#D5E3EE] bg-[#F8FAFC] text-[#516B7E] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#9AC0DC]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredReviewItems.slice(0, reviewLimit).map(({ question, selected, status }) => {
              const sMeta = ARSHAD_1264_SUBJECT_MAP[question.subjectId];
              const isEn = Boolean(question.english);
              const opts = fa ? question.optionsFa : question.optionsEn;
              const lessonUrl = buildArshadQuestionLessonUrl({
                facultyId: question.facultyId,
                lessonId: question.lessonId,
              });
              return (
                <article
                  key={question.id}
                  data-testid={`mock-review-item-${question.examNumber}`}
                  className="rounded-2xl border border-[#E5EFF6] bg-[#F8FAFC] p-4 dark:border-[#1E3B56] dark:bg-[#13314B]"
                >
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-extrabold">
                      <span className="text-[#102B42] dark:text-white">
                        {t(`سؤال ${num(question.examNumber)}`, `Q${question.examNumber}`)}
                      </span>
                      <span className="opacity-35">·</span>
                      <span className="text-[#516B7E] dark:text-[#9AC0DC]">
                        {fa ? sMeta.shortFa : sMeta.shortEn}
                      </span>
                      <span className="opacity-35">·</span>
                      <span
                        data-testid={`mock-origin-${question.examNumber}`}
                        className={
                          question.source === 'synthetic'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-[#0066D6] dark:text-[#64B5FF]'
                        }
                      >
                        {fa ? question.originLabelFa : question.originLabelEn}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 font-extrabold ${
                        status === 'correct'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : status === 'wrong'
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-[#516B7E] dark:text-[#9AC0DC]'
                      }`}
                    >
                      {status === 'correct' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : status === 'wrong' ? (
                        <XCircle className="h-3.5 w-3.5" />
                      ) : null}
                      <span>
                        {status === 'correct'
                          ? t('پاسخ درست', 'Correct')
                          : status === 'wrong'
                            ? t(`غلط (انتخاب شما: ${num(selected ?? 0)})`, `Wrong (Selected: ${selected})`)
                            : t('نزده', 'Blank')}
                      </span>
                    </span>
                  </div>

                  {question.syntheticDiagram && (
                    <SyntheticDiagramFigure spec={question.syntheticDiagram} fa={fa} />
                  )}

                  {question.englishStemEn ? (
                    <div
                      dir="ltr"
                      className="mb-3 rounded-xl border border-[#E5EFF6] bg-white px-3.5 py-2.5 text-left text-xs font-bold leading-7 text-[#102B42] dark:border-[#1E3B56] dark:bg-[#0D2236] dark:text-white sm:text-sm"
                    >
                      {question.englishStemEn}
                    </div>
                  ) : (
                    <div
                      dir={isEn ? 'ltr' : fa ? 'rtl' : 'ltr'}
                      className={`mb-3 text-xs font-bold leading-7 text-[#102B42] dark:text-white sm:text-sm ${
                        isEn ? 'text-left' : ''
                      }`}
                    >
                      <RichMathText text={fa ? question.promptFa : question.promptEn} />
                    </div>
                  )}

                  {(question.subjectId === 'english' || isEn) &&
                    (question.translationFa ||
                      (question.passageTranslationFa && question.passageTranslationFa.length > 0)) && (
                      <details
                        dir="rtl"
                        className="mb-3 rounded-xl border border-[#D5E3EE] bg-white px-3.5 py-2.5 text-right dark:border-[#244766] dark:bg-[#102B42]"
                      >
                        <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
                          <Languages className="h-3.5 w-3.5 shrink-0" />
                          <span>{t('ترجمه فارسی سؤال و متن', 'Persian Translation')}</span>
                        </summary>
                        <div className="mt-2 space-y-2 text-xs font-medium leading-7 text-[#102B42] dark:text-[#E6EDF3]">
                          {question.translationFa && <p>{question.translationFa}</p>}
                          {question.passageTranslationFa && question.passageTranslationFa.length > 0 && (
                            <div className="space-y-1.5 border-t border-[#E5EFF6] pt-2 text-[#355269] dark:border-[#1E3B56] dark:text-[#CFE1EF]">
                              {question.passageTranslationFa.map((para, pIdx) => (
                                <p key={pIdx}>{para}</p>
                              ))}
                            </div>
                          )}
                        </div>
                      </details>
                    )}

                  <div
                    dir={isEn ? 'ltr' : fa ? 'rtl' : 'ltr'}
                    className="mb-3 grid gap-1.5 text-xs sm:grid-cols-2"
                  >
                    {CHOICES.map((c) => {
                      const isCorrect = c === question.correctChoice;
                      const isPickedWrong = selected === c && !isCorrect;
                      return (
                        <div
                          key={c}
                          className={`rounded-xl border px-3 py-2 ${
                            isCorrect
                              ? 'border-emerald-400 bg-emerald-50/80 font-bold text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-200'
                              : isPickedWrong
                                ? 'border-rose-400 bg-rose-50/80 font-bold text-rose-950 dark:border-rose-600 dark:bg-rose-950/50 dark:text-rose-200'
                                : 'border-transparent bg-white/70 text-[#516B7E] dark:bg-[#102B42]/70 dark:text-[#9AC0DC]'
                          }`}
                        >
                          <span className="me-1.5 font-extrabold tabular-nums">{num(c)})</span>
                          <RichMathText text={opts[c - 1]} />
                        </div>
                      );
                    })}
                  </div>

                  {/* Step-by-Step Solution + Exam Tip */}
                  <div className="space-y-2 rounded-xl border border-[#D5E3EE] bg-white p-3.5 text-xs leading-6 dark:border-[#244766] dark:bg-[#102B42]">
                    <div className="font-semibold text-[#102B42] dark:text-[#E6EDF3]">
                      <span className="me-1.5 font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
                        {t('پاسخ تشریحی:', 'Solution:')}
                      </span>
                      <RichMathText text={fa ? question.solutionFa : question.solutionEn} />
                    </div>
                    <div className="flex items-start gap-1.5 text-[#516B7E] dark:text-[#9AC0DC]">
                      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                      <span>
                        <RichMathText text={fa ? question.examTipFa : question.examTipEn} />
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5EFF6] pt-2 dark:border-[#1E3B56]">
                      <a
                        href={lessonUrl}
                        className="inline-flex items-center gap-1.5 font-bold text-[#0066D6] hover:underline dark:text-[#64B5FF]"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>
                          {fa
                            ? `${question.facultyNameFa} · ${question.lessonTitleFa}`
                            : `${question.facultyNameEn} · ${question.lessonTitleEn}`}
                        </span>
                      </a>
                      {onOpenReverse && (
                        <button
                          type="button"
                          onClick={() => {
                            const rev = mapArshadSubjectToReverse(question.subjectId);
                            onOpenReverse(rev ? rev.gamesLink : { tab: 'patterns' });
                          }}
                          className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline dark:text-emerald-400"
                        >
                          <FlaskConical className="h-3.5 w-3.5" />
                          <span>{t('مرور الگو در مهندسی معکوس', 'Study pattern in Reverse')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredReviewItems.length > reviewLimit && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => setReviewLimit((l) => l + 25)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-5 text-xs font-extrabold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#13314B] dark:text-white"
              >
                <span>
                  {t(
                    `نمایش سؤالات بیشتر (${num(filteredReviewItems.length - reviewLimit)} باقی‌مانده)`,
                    `Load more (${filteredReviewItems.length - reviewLimit} remaining)`
                  )}
                </span>
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  return null;
};
