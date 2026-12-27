import React, { useMemo, useState } from 'react';
import { balanceBilingualQuiz } from '../../lib/learning/quiz_options';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Compass,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { TextbookMath } from '../lesson/TextbookMath';
import { UniversityFilterStrip } from '../ui/UniversityUiPrimitives';
import {
  FLUID_PROBLEM_BANK,
  FLUID_SELF_ASSESSMENT_EXAMS,
  type FluidProblemCategory,
  type FluidProblemDifficulty,
  type FluidSelfAssessmentExam,
} from '../../data/fluids_course/assessment_and_resources';
import type { FluidTrackId, FluidWorkbenchTabId } from '../../data/fluids_course/types';
import {
  evaluateNumericExerciseAnswer,
  gradeFluidExam,
  saveFluidExamAttempt,
  setFluidSelectedTrack,
  toggleFluidProblemSolved,
  type FluidAssessmentState,
  type NumericAnswerEvaluation,
} from '../../lib/fluids/fluid_assessment_engine';

export interface FluidPracticeAndExamCenterProps {
  langMode: LangMode;
  assessmentState: FluidAssessmentState;
  onAssessmentStateChange: (next: FluidAssessmentState) => void;
  onJumpToChapter?: (chapterNumber: number) => void;
  onOpenLiveWorkbench?: (tab?: FluidWorkbenchTabId) => void;
}

const CATEGORY_LABELS: Record<FluidProblemCategory, { fa: string; en: string }> = {
  conceptual: { fa: 'مفهومی', en: 'Conceptual' },
  numerical: { fa: 'محاسباتی SI', en: 'SI Numerical' },
  combined: { fa: 'ترکیبی', en: 'Combined' },
  diagram_sketch: { fa: 'ترسیم نمودار', en: 'Diagram Sketch' },
  civil_applied: { fa: 'کاربردی عمران', en: 'Civil Applied' },
};

const DIFFICULTY_LABELS: Record<FluidProblemDifficulty, { fa: string; en: string }> = {
  foundation: { fa: 'پایه', en: 'Foundation' },
  standard: { fa: 'استاندارد', en: 'Standard' },
  challenge: { fa: 'چالشی', en: 'Challenge' },
};

const TRACK_LABELS: Record<FluidTrackId, { fa: string; en: string }> = {
  foundation: { fa: 'مسیر پایه (با مرور پیش‌نیازها)', en: 'Foundation Track' },
  standard: { fa: 'مسیر استاندارد کارشناسی عمران', en: 'Standard Civil B.Sc. Track' },
  extended: { fa: 'مسیر تکمیلی و پژوهشی هیدرولیک', en: 'Extended / Research Track' },
};

export const FluidPracticeAndExamCenter: React.FC<FluidPracticeAndExamCenterProps> = ({
  langMode,
  assessmentState,
  onAssessmentStateChange,
  onJumpToChapter,
  onOpenLiveWorkbench,
}) => {
  const isFa = langMode !== 'en';
  const t = (fa: string, en: string) => (isFa ? fa : en);

  const [mode, setMode] = useState<'problems' | 'exams'>('problems');

  // Problem Bank filters & interactive state
  const [catFilter, setCatFilter] = useState<'all' | FluidProblemCategory>('all');
  const [chapterFilter, setChapterFilter] = useState<number | 'all'>('all');
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});
  const [numericInputs, setNumericInputs] = useState<Record<string, string>>({});
  const [numericFeedback, setNumericFeedback] = useState<Record<string, NumericAnswerEvaluation>>({});

  // Exam runner state
  const [activeExamId, setActiveExamId] = useState<FluidSelfAssessmentExam['id']>('diag_prereq');
  const [examDraftAnswers, setExamDraftAnswers] = useState<Record<string, Record<string, number>>>({});
  const [examSubmitted, setExamSubmitted] = useState<Record<string, boolean>>({});
  const [submitWarning, setSubmitWarning] = useState<string | null>(null);

  const solvedSet = useMemo(
    () => new Set(assessmentState.solvedProblemIds),
    [assessmentState.solvedProblemIds]
  );

  const filteredProblems = useMemo(() => {
    return FLUID_PROBLEM_BANK.filter((p) => {
      if (catFilter !== 'all' && p.category !== catFilter) return false;
      if (chapterFilter !== 'all' && p.chapterNumber !== chapterFilter) return false;
      return true;
    });
  }, [catFilter, chapterFilter]);

  const activeExam = useMemo(
    () => FLUID_SELF_ASSESSMENT_EXAMS.find((e) => e.id === activeExamId) ?? FLUID_SELF_ASSESSMENT_EXAMS[0],
    [activeExamId]
  );
  // Shuffled for display; answers are stored as authored indices.
  const displayQuestions = useMemo(
    () => balanceBilingualQuiz(activeExam.questions),
    [activeExam]
  );

  const savedAttempt = assessmentState.examAttempts[activeExam.id];
  const currentAnswers =
    examDraftAnswers[activeExam.id] ?? (examSubmitted[activeExam.id] ? savedAttempt?.answers ?? {} : {});
  const isCurrentSubmitted = Boolean(examSubmitted[activeExam.id]);

  const currentGrade = useMemo(() => {
    if (!isCurrentSubmitted) return null;
    return gradeFluidExam(activeExam, currentAnswers);
  }, [isCurrentSubmitted, activeExam, currentAnswers]);

  const handleCheckNumeric = (problemId: string, expectedValue: number, tolerancePct: number) => {
    const raw = numericInputs[problemId] ?? '';
    const evaluation = evaluateNumericExerciseAnswer(raw, expectedValue, tolerancePct);
    setNumericFeedback((prev) => ({ ...prev, [problemId]: evaluation }));
    if (evaluation.status === 'correct') {
      const next = toggleFluidProblemSolved(problemId, true);
      onAssessmentStateChange(next);
    }
  };

  const handleToggleSolved = (problemId: string) => {
    const next = toggleFluidProblemSolved(problemId);
    onAssessmentStateChange(next);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (isCurrentSubmitted) return;
    setSubmitWarning(null);
    setExamDraftAnswers((prev) => ({
      ...prev,
      [activeExam.id]: {
        ...(prev[activeExam.id] ?? {}),
        [questionId]: optionIdx,
      },
    }));
  };

  const handleSubmitExam = () => {
    const answered = Object.keys(currentAnswers).length;
    if (answered === 0) {
      setSubmitWarning(
        t(
          'پیش از تصحیح آزمون، حداقل به یک پرسش پاسخ دهید.',
          'Please select at least one answer before grading the exam.'
        )
      );
      return;
    }
    const grade = gradeFluidExam(activeExam, currentAnswers);
    const nextState = saveFluidExamAttempt(grade, currentAnswers);
    onAssessmentStateChange(nextState);
    setExamSubmitted((prev) => ({ ...prev, [activeExam.id]: true }));
    setSubmitWarning(null);
  };

  const handleRetakeExam = () => {
    setExamDraftAnswers((prev) => ({ ...prev, [activeExam.id]: {} }));
    setExamSubmitted((prev) => ({ ...prev, [activeExam.id]: false }));
    setSubmitWarning(null);
  };

  return (
    <div className="space-y-5">
      {/* Top Mode Switcher + Progress Readout */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-[#173B59] dark:text-white">
            {t(
              'مرکز تمرین‌های طبقه‌بندی‌شده SI و آزمون‌های خودسنجی',
              'Categorized SI Problem Bank & Self-Assessment Exams'
            )}
          </h3>
          <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] mt-0.5 leading-relaxed">
            {t(
              'پاسخ تشریحی از صورت مسئله جدا نگه داشته شده است؛ مسائل عددی از ارقام فارسی و انگلیسی پشتیبانی می‌کنند و برچسب «داده آموزشی فرضی» دارند.',
              'Step-by-step solutions stay hidden until requested; numerical checkers accept SI inputs and explicitly label synthetic educational data.'
            )}
          </p>
        </div>

        <div className="shrink-0 max-w-full overflow-x-auto pb-0.5">
          <UniversityFilterStrip
            options={[
              {
                id: 'problems',
                label: t(
                  `بانک مسائل (${assessmentState.solvedProblemIds.length}/${FLUID_PROBLEM_BANK.length})`,
                  `Problem Bank (${assessmentState.solvedProblemIds.length}/${FLUID_PROBLEM_BANK.length})`
                ),
              },
              {
                id: 'exams',
                label: t(
                  `آزمون‌های خودسنجی (${Object.keys(assessmentState.examAttempts).length}/${FLUID_SELF_ASSESSMENT_EXAMS.length})`,
                  `Self-Exams (${Object.keys(assessmentState.examAttempts).length}/${FLUID_SELF_ASSESSMENT_EXAMS.length})`
                ),
              },
            ]}
            activeId={mode}
            onChange={setMode}
            ariaLabel={t('انتخاب بین بانک مسائل و آزمون‌های خودسنجی', 'Switch between problem bank and exams')}
          />
        </div>
      </div>

      {/* =================================================================== */}
      {/* MODE A: CATEGORIZED SI PROBLEM BANK (20 PROBLEMS ACROSS CH. 1–14)   */}
      {/* =================================================================== */}
      {mode === 'problems' && (
        <div className="space-y-4">
          {/* Filter Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b uni-divider">
            <div className="overflow-x-auto pb-0.5">
              <div
                role="group"
                aria-label={t('فیلتر نوع مسئله', 'Filter problem category')}
                className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E]"
              >
                {(
                  [
                    { id: 'all', label: t('همه (۲۰)', 'All (20)') },
                    { id: 'conceptual', label: t('مفهومی', 'Conceptual') },
                    { id: 'numerical', label: t('محاسباتی', 'Numerical') },
                    { id: 'combined', label: t('ترکیبی', 'Combined') },
                    { id: 'diagram_sketch', label: t('ترسیم نمودار', 'Diagram') },
                    { id: 'civil_applied', label: t('کاربردی عمران', 'Civil Applied') },
                  ] as const
                ).map((item) => {
                  const active = catFilter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCatFilter(item.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white dark:bg-[#173046] text-[#173B59] dark:text-white shadow-sm'
                          : 'text-[#4A6170] dark:text-[#9CB0BF] hover:text-[#173B59] dark:hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <label
                htmlFor="fm-problem-chapter-filter"
                className="text-[#4A6170] dark:text-[#9CB0BF] whitespace-nowrap"
              >
                {t('فصل:', 'Chapter:')}
              </label>
              <select
                id="fm-problem-chapter-filter"
                value={chapterFilter === 'all' ? 'all' : String(chapterFilter)}
                onChange={(e) =>
                  setChapterFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className="rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] px-2.5 py-1.5 text-xs text-[#173B59] dark:text-white"
              >
                <option value="all">{t('همه ۱۴ فصل', 'All 14 Chapters')}</option>
                {Array.from({ length: 14 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {t(`فصل ${n}`, `Chapter ${n}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredProblems.length === 0 ? (
            <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722]/60 p-6 text-center text-xs text-[#4A6170] dark:text-[#9CB0BF]">
              {t(
                'مسئله‌ای با این ترکیب فیلتر یافت نشد. فیلتر فصل یا دسته‌بندی را بازنشانی کنید.',
                'No problems match this filter combination. Reset the chapter or category filter.'
              )}
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredProblems.map((prob) => {
                const isSolved = solvedSet.has(prob.id);
                const isOpen = Boolean(expandedSolutions[prob.id]);
                const evalRes = numericFeedback[prob.id];

                return (
                  <article
                    key={prob.id}
                    className={`rounded-xl border p-4 space-y-3 transition-colors ${
                      isSolved
                        ? 'border-emerald-300/80 dark:border-emerald-800/70 bg-emerald-50/25 dark:bg-emerald-950/15'
                        : 'border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/45 dark:bg-[#0B1722]/55'
                    }`}
                  >
                    {/* Quiet Inline Metadata Row (Zero Static Pills) */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                        <span dir="ltr" className="font-mono-tabular font-bold text-[#007AFF]">
                          {prob.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{t(`فصل ${prob.chapterNumber}`, `Ch. ${prob.chapterNumber}`)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {t(CATEGORY_LABELS[prob.category].fa, CATEGORY_LABELS[prob.category].en)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {t(
                            DIFFICULTY_LABELS[prob.difficulty].fa,
                            DIFFICULTY_LABELS[prob.difficulty].en
                          )}
                        </span>
                        {prob.isHypotheticalData && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#92400E] dark:text-[#FCD34D] font-medium">
                              {t('داده آموزشی فرضی', 'Synthetic SI Data')}
                            </span>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleSolved(prob.id)}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isSolved
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-[#4A6170] dark:text-[#9CB0BF] hover:text-[#173B59] dark:hover:text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                          {isSolved
                            ? t('حل‌شده (ثبت در پیشرفت)', 'Solved')
                            : t('ثبت به‌عنوان حل‌شده', 'Mark Solved')}
                        </span>
                      </button>
                    </div>

                    {/* Title & Problem Statement */}
                    <div className="space-y-1.5">
                      <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
                        {t(prob.titleFa, prob.titleEn)}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#334E5E] dark:text-[#CBD7E0] leading-relaxed">
                        {t(prob.promptFa, prob.promptEn)}
                      </p>
                    </div>

                    {/* Interactive SI Numerical Checker (if numerical problem) */}
                    {prob.numericCheck && (
                      <div className="pt-2 border-t uni-divider space-y-2">
                        <div className="flex flex-wrap items-end gap-2.5">
                          <div className="flex-1 min-w-[190px] max-w-xs space-y-1">
                            <label
                              htmlFor={`input-${prob.id}`}
                              className="block text-[11px] font-semibold text-[#173B59] dark:text-[#E6EDF3]"
                            >
                              {t(
                                `پاسخ عددی شما — ${prob.numericCheck.targetLabelFa} (${prob.numericCheck.unit}):`,
                                `Your SI answer — ${prob.numericCheck.targetLabelEn} (${prob.numericCheck.unit}):`
                              )}
                            </label>
                            <div className="flex items-center gap-2">
                              <input
                                id={`input-${prob.id}`}
                                type="text"
                                inputMode="decimal"
                                dir="ltr"
                                value={numericInputs[prob.id] ?? ''}
                                onChange={(e) =>
                                  setNumericInputs((prev) => ({
                                    ...prev,
                                    [prob.id]: e.target.value,
                                  }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && prob.numericCheck) {
                                    handleCheckNumeric(
                                      prob.id,
                                      prob.numericCheck.expectedValue,
                                      prob.numericCheck.tolerancePct
                                    );
                                  }
                                }}
                                placeholder={t('مثلاً 88.3 یا ۸۸.۳', 'e.g. 88.3')}
                                className="w-full rounded-lg border border-[#647783]/30 dark:border-[#2B465C] bg-white dark:bg-[#0D1C2A] px-3 py-1.5 text-xs font-mono-tabular text-[#173B59] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
                              />
                              <span
                                dir="ltr"
                                className="text-xs font-mono-tabular font-semibold text-[#4A6170] dark:text-[#9CB0BF] shrink-0"
                              >
                                {prob.numericCheck.unit}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              prob.numericCheck &&
                              handleCheckNumeric(
                                prob.id,
                                prob.numericCheck.expectedValue,
                                prob.numericCheck.tolerancePct
                              )
                            }
                            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#007AFF] text-white hover:bg-[#0066D6] transition-colors whitespace-nowrap shrink-0"
                          >
                            {t('بررسی پاسخ عددی', 'Check SI Answer')}
                          </button>
                        </div>

                        {evalRes && (
                          <div
                            role="status"
                            className={`flex items-center gap-2 text-xs font-medium rounded-lg px-3 py-2 border ${
                              evalRes.status === 'correct'
                                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-200'
                                : evalRes.status === 'close'
                                  ? 'border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/35 text-amber-900 dark:text-amber-200'
                                  : 'border-red-300 dark:border-red-800 bg-red-50/80 dark:bg-red-950/35 text-red-800 dark:text-red-200'
                            }`}
                          >
                            {evalRes.status === 'correct' ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                            ) : evalRes.status === 'close' ? (
                              <AlertTriangle className="w-4 h-4 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 shrink-0" />
                            )}
                            <span>
                              {evalRes.status === 'empty' &&
                                t('ابتدا یک عدد وارد کنید.', 'Enter a numeric value first.')}
                              {evalRes.status === 'invalid' &&
                                t(
                                  'فقط عدد وارد کنید (بدون نوشتن واحد؛ ارقام فارسی یا انگلیسی مجاز است).',
                                  'Enter a valid plain number without units.'
                                )}
                              {evalRes.status === 'correct' &&
                                t(
                                  `پاسخ دقیق است! (خطای نسبی ${evalRes.relativeErrorPct?.toFixed(2)}% ≤ ±${prob.numericCheck.tolerancePct}% — به‌طور خودکار در پیشرفت ثبت شد)`,
                                  `Accurate! (${evalRes.relativeErrorPct?.toFixed(2)}% error ≤ ±${prob.numericCheck.tolerancePct}% — marked solved)`
                                )}
                              {evalRes.status === 'close' &&
                                t(
                                  `نزدیک به جواب دقیق هستید (خطای نسبی ${evalRes.relativeErrorPct?.toFixed(1)}%). گردکردن میانی یا مقدار g = 9.81 را بررسی کنید.`,
                                  `Close (${evalRes.relativeErrorPct?.toFixed(1)}% off). Check intermediate rounding or g = 9.81 m/s².`
                                )}
                              {evalRes.status === 'incorrect' &&
                                t(
                                  'پاسخ خارج از بازه مجاز است. تبدیل واحد SI (مثلاً mm به m یا L/s به m³/s) و فرمول حاکم را دوباره بررسی کنید.',
                                  'Outside tolerance. Recheck SI unit conversions (mm→m, L/s→m³/s) and the governing equation.'
                                )}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Action Row: Separate Solution Toggle + Studio Verification Link */}
                    <div className="pt-2 border-t uni-divider flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setExpandedSolutions((prev) => ({
                            ...prev,
                            [prob.id]: !prev[prob.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#173B59] dark:text-[#E6EDF3] hover:text-[#007AFF] transition-colors whitespace-nowrap"
                      >
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 shrink-0" />
                        )}
                        <span>
                          {isOpen
                            ? t('بستن حل تشریحی', 'Hide Step-by-Step Solution')
                            : t('نمایش حل تشریحی و کنترل مهندسی', 'Reveal Solution & Sanity Check')}
                        </span>
                      </button>

                      <div className="flex flex-wrap items-center gap-3">
                        {onJumpToChapter && (
                          <button
                            type="button"
                            onClick={() => onJumpToChapter(prob.chapterNumber)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#4A6170] dark:text-[#9CB0BF] hover:text-[#007AFF] whitespace-nowrap"
                          >
                            <BookOpen className="w-3.5 h-3.5 shrink-0" />
                            <span>{t(`مرور فصل ${prob.chapterNumber}`, `Review Ch. ${prob.chapterNumber}`)}</span>
                          </button>
                        )}
                        {prob.liveWorkbenchTab && onOpenLiveWorkbench && (
                          <button
                            type="button"
                            onClick={() => onOpenLiveWorkbench(prob.liveWorkbenchTab)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#007AFF] hover:underline whitespace-nowrap"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                            <span>{t('راستی‌آزمایی در استودیوی زنده', 'Verify in Live Studio')}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Strictly Separated Step-by-Step Solution Panel */}
                    {isOpen && (
                      <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#0D1C2A] p-4 space-y-3">
                        <div className="overflow-x-auto py-1" dir="ltr">
                          <TextbookMath expr={prob.formulaLatex} displayMode />
                        </div>
                        <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#334E5E] dark:text-[#CBD7E0] leading-relaxed">
                          {prob.solutionStepsFa.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ol>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t uni-divider text-xs">
                          <div>
                            <span className="font-bold text-emerald-700 dark:text-emerald-300">
                              {t('کنترل معقول بودن مهندسی: ', 'Engineering Sanity Check: ')}
                            </span>
                            <span className="text-[#4A6170] dark:text-[#B9C8D3]">{prob.sanityCheckFa}</span>
                          </div>
                          <div>
                            <span className="font-bold text-[#92400E] dark:text-[#FCD34D]">
                              {t('خطای رایج دانشجویی: ', 'Common Pitfall: ')}
                            </span>
                            <span className="text-[#4A6170] dark:text-[#B9C8D3]">{prob.commonTrapFa}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* MODE B: INTERACTIVE SELF-ASSESSMENT EXAMS (3 EXAMS, 24 QUESTIONS)   */}
      {/* =================================================================== */}
      {mode === 'exams' && (
        <div className="space-y-4">
          {/* Exam Selector Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {FLUID_SELF_ASSESSMENT_EXAMS.map((exam) => {
              const active = exam.id === activeExam.id;
              const attempt = assessmentState.examAttempts[exam.id];
              return (
                <button
                  key={exam.id}
                  type="button"
                  onClick={() => {
                    setActiveExamId(exam.id);
                    setSubmitWarning(null);
                  }}
                  className={`text-start rounded-xl border p-3.5 transition-colors space-y-1.5 ${
                    active
                      ? 'border-[#007AFF] bg-[#007AFF]/8 dark:bg-[#007AFF]/15'
                      : 'border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/55 dark:bg-[#0B1722]/60 hover:border-[#007AFF]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                    <span dir="ltr" className="font-mono-tabular font-bold text-[#007AFF]">
                      {exam.code}
                    </span>
                    <span className="font-mono-tabular">
                      {attempt
                        ? t(`آخرین نمره: ${attempt.pct}%`, `Latest: ${attempt.pct}%`)
                        : t(`${exam.questions.length} پرسش · ${exam.recommendedMinutes} دقیقه`, `${exam.questions.length} Qs · ${exam.recommendedMinutes} min`)}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#173B59] dark:text-white">
                    {t(exam.titleFa, exam.titleEn)}
                  </div>
                  <p className="text-[11px] text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                    {t(exam.subtitleFa, exam.subtitleEn)}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Exam Header + Result Summary (if submitted) */}
          {currentGrade && (
            <div
              role="region"
              aria-label={t('کارنامه آزمون خودسنجی', 'Self-Assessment Exam Report')}
              className={`rounded-xl border p-4 space-y-3 ${
                currentGrade.passed
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/25'
                  : 'border-amber-300 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/25'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Award
                    className={`w-5 h-5 shrink-0 ${
                      currentGrade.passed
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-amber-700 dark:text-amber-300'
                    }`}
                  />
                  <div>
                    <div className="text-sm font-bold text-[#173B59] dark:text-white">
                      {currentGrade.passed
                        ? t(
                            `تسلط قابل قبول — نمره ${currentGrade.score} از ${currentGrade.total} (${currentGrade.pct}%)`,
                            `Passed — Score ${currentGrade.score}/${currentGrade.total} (${currentGrade.pct}%)`
                          )
                        : t(
                            `نیاز به مرور هدفمند — نمره ${currentGrade.score} از ${currentGrade.total} (${currentGrade.pct}%)`,
                            `Needs Targeted Review — Score ${currentGrade.score}/${currentGrade.total} (${currentGrade.pct}%)`
                          )}
                    </div>
                    <div className="text-xs text-[#4A6170] dark:text-[#B9C8D3]">
                      {t('مسیر پیشنهادی بر اساس عملکرد شما: ', 'Recommended study track: ')}
                      <strong className="text-[#173B59] dark:text-white">
                        {t(
                          TRACK_LABELS[currentGrade.recommendedTrackId].fa,
                          TRACK_LABELS[currentGrade.recommendedTrackId].en
                        )}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = setFluidSelectedTrack(currentGrade.recommendedTrackId);
                      onAssessmentStateChange(next);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#007AFF] text-white hover:bg-[#0066D6] whitespace-nowrap"
                  >
                    <Compass className="w-3.5 h-3.5 shrink-0" />
                    <span>{t('اعمال مسیر پیشنهادی', 'Apply Track')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRetakeExam}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#647783]/30 dark:border-[#2B465C] bg-white dark:bg-[#0D1C2A] text-[#173B59] dark:text-white hover:border-[#007AFF] whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                    <span>{t('آزمون مجدد', 'Retake Exam')}</span>
                  </button>
                </div>
              </div>

              {/* Per-Chapter Accuracy Bar */}
              <div className="pt-2 border-t uni-divider flex flex-wrap items-center gap-3 text-xs">
                <span className="font-semibold text-[#173B59] dark:text-white">
                  {t('تحلیل به تفکیک فصل:', 'By Chapter:')}
                </span>
                {currentGrade.chapterBreakdown.map((ch) => (
                  <button
                    key={ch.chapterNumber}
                    type="button"
                    onClick={() => onJumpToChapter?.(ch.chapterNumber)}
                    className={`inline-flex items-center gap-1 font-mono-tabular hover:underline ${
                      ch.pct >= 70
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-red-700 dark:text-red-300 font-semibold'
                    }`}
                  >
                    <span>
                      {t(`فصل ${ch.chapterNumber}`, `Ch.${ch.chapterNumber}`)}: {ch.correct}/{ch.total} ({ch.pct}%)
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Questions List */}
          <div className="space-y-3.5">
            {displayQuestions.map((q, qIdx) => {
              const picked = currentAnswers[q.id];
              const isCorrect = isCurrentSubmitted && picked === q.optionOrder[q.correctIndex];
              const isWrong = isCurrentSubmitted && picked !== q.optionOrder[q.correctIndex];

              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/45 dark:bg-[#0B1722]/55 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                    <span className="font-mono-tabular font-semibold text-[#007AFF]">
                      {t(`پرسش ${qIdx + 1} از ${activeExam.questions.length}`, `Question ${qIdx + 1} of ${activeExam.questions.length}`)}
                    </span>
                    <span>
                      {t(`فصل ${q.chapterNumber}`, `Ch. ${q.chapterNumber}`)}
                      {' · '}
                      {q.misconceptionTagFa}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-[#173B59] dark:text-white leading-relaxed">
                    {t(q.questionFa, q.questionEn)}
                  </p>

                  {q.formulaLatex && (
                    <div className="overflow-x-auto" dir="ltr">
                      <TextbookMath expr={q.formulaLatex} displayMode />
                    </div>
                  )}

                  <div
                    role="radiogroup"
                    aria-label={t(`گزینه‌های پرسش ${qIdx + 1}`, `Choices for question ${qIdx + 1}`)}
                    className="grid grid-cols-1 md:grid-cols-2 gap-2"
                  >
                    {q.optionsFa.map((optFa, optIdx) => {
                      const selected = picked === q.optionOrder[optIdx];
                      const showAsRight = isCurrentSubmitted && optIdx === q.correctIndex;
                      const showAsWrong = isCurrentSubmitted && selected && optIdx !== q.correctIndex;

                      let cls =
                        'border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#0D1C2A] text-[#334E5E] dark:text-[#CBD7E0] hover:border-[#007AFF]/60';
                      if (showAsRight) {
                        cls =
                          'border-emerald-500 bg-emerald-50/90 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                      } else if (showAsWrong) {
                        cls =
                          'border-red-500 bg-red-50/90 dark:bg-red-950/40 text-red-900 dark:text-red-200 font-semibold';
                      } else if (selected) {
                        cls =
                          'border-[#007AFF] bg-[#007AFF]/10 dark:bg-[#007AFF]/20 text-[#173B59] dark:text-white font-semibold';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          disabled={isCurrentSubmitted}
                          onClick={() => handleSelectOption(q.id, q.optionOrder[optIdx])}
                          className={`text-start rounded-lg border px-3 py-2.5 text-xs leading-relaxed transition-colors flex items-start gap-2 ${cls}`}
                        >
                          <span dir="ltr" className="font-mono-tabular font-bold shrink-0">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <span>{t(optFa, q.optionsEn[optIdx])}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isCurrentSubmitted && (
                    <div
                      className={`rounded-lg border p-3 text-xs leading-relaxed flex items-start gap-2 ${
                        isCorrect
                          ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                          : isWrong
                            ? 'border-red-300 dark:border-red-800 bg-red-50/70 dark:bg-red-950/30 text-red-900 dark:text-red-200'
                            : 'border-[#647783]/25 bg-white dark:bg-[#0D1C2A]'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <strong className="me-1">
                          {isCorrect ? t('پاسخ صحیح:', 'Correct:') : t('پاسخ تشریحی:', 'Explanation:')}
                        </strong>
                        {t(q.explanationFa, q.explanationEn)}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Submit / Status Footer */}
          {!isCurrentSubmitted && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t uni-divider">
              <div className="text-xs text-[#4A6170] dark:text-[#9CB0BF] font-mono-tabular">
                {t(
                  `پاسخ داده‌شده: ${Object.keys(currentAnswers).length} از ${activeExam.questions.length} پرسش`,
                  `Answered: ${Object.keys(currentAnswers).length} of ${activeExam.questions.length} questions`
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {submitWarning && (
                  <span role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                    {submitWarning}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#007AFF] text-white hover:bg-[#0066D6] transition-colors whitespace-nowrap"
                >
                  <ClipboardCheck className="w-4 h-4 shrink-0" />
                  <span>{t('تصحیح و ثبت کارنامه آزمون', 'Grade & Save Exam Report')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
