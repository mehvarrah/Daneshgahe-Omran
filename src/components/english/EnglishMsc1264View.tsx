import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  History,
  Play,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import type { EnglishExamAttempt } from '../../data/faculties/fac13/fac13_english_types';
import {
  FAC13_MSC1264_EXAMS,
  MSC1264_OFFICIAL_NOTICE,
  MSC1264_STRATEGY_MODULES,
} from '../../data/faculties/fac13/fac13_msc1264_data';
import { FAC13_BIBLIOGRAPHY } from '../../data/faculties/fac13/fac13_bibliography';
import {
  evaluateMscExam,
  formatExamTimer,
  MSC_SECTION_META,
  type MscExamEvaluation,
  type MscMockExam,
} from '../../lib/english/english_msc_engine';
import { getBalancedTwoColSpan } from '../ui/UniversityUiPrimitives';
import { EnglishMsc1264BankPanel } from './EnglishMsc1264BankPanel';

interface EnglishMsc1264ViewProps {
  langMode: LangMode;
  accent: 'en-US' | 'en-GB';
  speechRate: number;
  examAttempts: EnglishExamAttempt[];
  onSubmitMockExam: (params: {
    exam: MscMockExam;
    evaluation: MscExamEvaluation;
    durationSeconds: number;
  }) => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenReviewStudio: () => void;
}

type MscSubTab = 'mock_exams' | 'arshad_bank' | 'strategies' | 'history';

export const EnglishMsc1264View: React.FC<EnglishMsc1264ViewProps> = ({
  langMode,
  accent,
  speechRate,
  examAttempts,
  onSubmitMockExam,
  onOpenLesson,
  onOpenReviewStudio,
}) => {
  const isEnOnly = langMode === 'en';
  const [subTab, setSubTab] = useState<MscSubTab>('mock_exams');
  const [activeExamId, setActiveExamId] = useState<string | null>(null);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number | undefined>>({});
  const [timerEnabled, setTimerEnabled] = useState<boolean>(true);
  const [secondsElapsed, setSecondsElapsed] = useState<number>(0);
  const [evaluation, setEvaluation] = useState<MscExamEvaluation | null>(null);

  const bibMap = useMemo(
    () => new Map(FAC13_BIBLIOGRAPHY.map((b) => [b.id, b])),
    []
  );

  const activeExam = useMemo(
    () => FAC13_MSC1264_EXAMS.find((e) => e.id === activeExamId) ?? null,
    [activeExamId]
  );

  useEffect(() => {
    if (!activeExam || evaluation || !timerEnabled) return undefined;
    const id = window.setInterval(() => {
      setSecondsElapsed((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeExam, evaluation, timerEnabled]);

  const startExam = (exam: MscMockExam) => {
    setActiveExamId(exam.id);
    setCurrentIdx(0);
    setAnswers({});
    setSecondsElapsed(0);
    setEvaluation(null);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (evaluation) return;
    setAnswers((prev) => ({
      ...prev,
      // Clicking the already selected option clears it so learners can practice blank-leaving strategy
      [questionId]: prev[questionId] === optionIdx ? undefined : optionIdx,
    }));
  };

  const handleFinishExam = () => {
    if (!activeExam || evaluation) return;
    const result = evaluateMscExam(activeExam.questions, answers);
    setEvaluation(result);
    onSubmitMockExam({
      exam: activeExam,
      evaluation: result,
      durationSeconds: Math.max(15, secondsElapsed),
    });
  };

  const answeredCount = useMemo(
    () =>
      activeExam
        ? activeExam.questions.filter((q) => typeof answers[q.id] === 'number').length
        : 0,
    [activeExam, answers]
  );

  return (
    <div className="space-y-5">
      {/* Official Sanjesh Transparency Banner (Strict Section 5 Compliance) */}
      <div className="bg-[#F2F8FF] dark:bg-[#1A2D3F] border border-[#007AFF]/50 rounded-2xl p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0066D6] dark:text-[#64B5FF]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              {isEnOnly ? MSC1264_OFFICIAL_NOTICE.titleEn : MSC1264_OFFICIAL_NOTICE.titleFa}
            </span>
          </div>
          <a
            href={MSC1264_OFFICIAL_NOTICE.officialPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#173B59] dark:text-[#7DB4DD] hover:underline inline-flex items-center gap-1"
          >
            <span dir="ltr">sanjesh.org</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          {isEnOnly ? MSC1264_OFFICIAL_NOTICE.bodyEn : MSC1264_OFFICIAL_NOTICE.bodyFa}
        </p>
        <p className="text-xs font-semibold text-[#173B59] dark:text-[#64B5FF]">
          {isEnOnly
            ? MSC1264_OFFICIAL_NOTICE.originalityEn
            : MSC1264_OFFICIAL_NOTICE.originalityFa}
        </p>
      </div>

      {/* Sub-navigation bar (only shown when not mid-exam or on result screen) */}
      <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 overflow-hidden min-w-0">
        <div className="flex items-center gap-2 text-sm font-bold text-[#173B59] dark:text-slate-100 min-w-0">
          <GraduationCap className="w-5 h-5 text-[#007AFF] shrink-0" />
          <span>
            {isEnOnly
              ? 'Civil Engineering M.Sc. English Prep (Code 1264)'
              : 'مسیر آمادگی زبان عمومی و تخصصی ارشد عمران (کد ۱۲۶۴)'}
          </span>
        </div>

        <div
          role="tablist"
          aria-label={isEnOnly ? 'M.Sc. 1264 Sections' : 'بخش‌های آمادگی ارشد ۱۲۶۴'}
          className="flex lg:inline-flex w-full lg:w-auto max-w-full overflow-x-auto no-scrollbar p-1 rounded-xl bg-slate-100 dark:bg-[#0D1C29] gap-1"
        >
          {(
            [
              {
                id: 'mock_exams' as const,
                fa: 'آزمون شبیه‌ساز',
                en: 'Timed Mock Exams',
                icon: <FileCheck2 className="w-3.5 h-3.5 shrink-0" />,
              },
              {
                id: 'arshad_bank' as const,
                fa: 'بانک لغات و دستور ۱۴۰۰–۱۴۰۵',
                en: '1400–1405 Bank',
                icon: <BookMarked className="w-3.5 h-3.5 shrink-0" />,
              },
              {
                id: 'strategies' as const,
                fa: 'راهنما و تکنیک‌ها',
                en: 'Exam Strategies',
                icon: <BookOpen className="w-3.5 h-3.5 shrink-0" />,
              },
              {
                id: 'history' as const,
                fa: `سوابق (${examAttempts.length})`,
                en: `History (${examAttempts.length})`,
                icon: <History className="w-3.5 h-3.5 shrink-0" />,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={subTab === tab.id}
              onClick={() => {
                setSubTab(tab.id);
                if (tab.id !== 'mock_exams') {
                  setActiveExamId(null);
                  setEvaluation(null);
                }
              }}
              className={`shrink-0 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                subTab === tab.id
                  ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {tab.icon}
              <span>{isEnOnly ? tab.en : tab.fa}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ===================== SUB-TAB 1: MOCK EXAMS ===================== */}
      {subTab === 'mock_exams' && !activeExam && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FAC13_MSC1264_EXAMS.map((exam, examIdx) => (
            <article
              key={exam.id}
              className={`bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 ${getBalancedTwoColSpan(examIdx, FAC13_MSC1264_EXAMS.length)}`}
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span
                    dir="ltr"
                    className="font-mono font-bold text-[#173B59] dark:text-[#64B5FF]"
                  >
                    {exam.code}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {exam.recommendedMinutes} {isEnOnly ? 'min' : 'دقیقه'} · {exam.questions.length}{' '}
                    {isEnOnly ? 'questions' : 'سؤال'}
                  </span>
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {isEnOnly ? exam.titleEn : exam.titleFa}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEnOnly ? exam.subtitleEn : exam.subtitleFa}
                </p>
                <div className="text-xs text-[#0066D6] dark:text-[#64B5FF] font-medium">
                  {isEnOnly
                    ? 'Original Exam-Style Practice · Blank-leaving supported · Auto-syncs mistakes to SM-2'
                    : 'سؤالات ۱۰۰٪ تألیفی هم‌سبک آزمون · امکان سفید گذاشتن · ثبت خودکار خطاها در دفترچه اشتباهات'}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={timerEnabled}
                    onChange={(e) => setTimerEnabled(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>{isEnOnly ? 'Enable Practice Timer' : 'فعال‌سازی تایمر تمرین'}</span>
                </label>
                <button
 type="button"
 onClick={() => startExam(exam)}
 className="min-h-[40px] px-4 py-2 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
 >
                  <Play className="w-3.5 h-3.5" />
                  <span>{isEnOnly ? 'Start Mock Exam' : 'شروع آزمون شبیه‌ساز'}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ===================== ACTIVE TIMED MOCK EXAM RUNNER ===================== */}
      {subTab === 'mock_exams' && activeExam && !evaluation && (
        <div className="space-y-4">
          {/* Exam Top Status Strip */}
          <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                {isEnOnly ? activeExam.titleEn : activeExam.titleFa}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {isEnOnly
                  ? `Answered ${answeredCount} / ${activeExam.questions.length} · Click a selected option again to leave blank`
                  : `پاسخ‌داده‌شده: ${answeredCount} از ${activeExam.questions.length} · برای سفید گذاشتن، دوباره روی گزینه انتخابی کلیک کنید`}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {timerEnabled && (
                <div
                  dir="ltr"
                  className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold tabular-nums inline-flex items-center gap-1.5 ${
                    secondsElapsed > activeExam.recommendedMinutes * 60
                      ? 'bg-amber-50 text-amber-800 border border-amber-300 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800'
                      : 'bg-slate-100 text-[#173B59] dark:bg-[#0D1C29] dark:text-[#64B5FF]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {formatExamTimer(
                      Math.max(0, activeExam.recommendedMinutes * 60 - secondsElapsed)
                    )}
                  </span>
                </div>
              )}

              <button
 type="button"
 onClick={() => setActiveExamId(null)}
 className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
 >
                {isEnOnly ? 'Exit' : 'خروج'}
              </button>

              <button
 type="button"
 onClick={handleFinishExam}
 className="min-h-[38px] px-4 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
 >
                {isEnOnly ? 'Submit & Grade' : 'پایان و تصحیح آزمون'}
              </button>
            </div>
          </div>

          {/* Question Palette */}
          <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {activeExam.questions.map((q, idx) => {
                const isAnswered = typeof answers[q.id] === 'number';
                const isCurrent = idx === currentIdx;
                return (
                  <button
 key={q.id}
 type="button"
 onClick={() => setCurrentIdx(idx)}
 className={`w-9 h-9 rounded-lg text-xs font-mono font-bold cursor-pointer transition-colors ${
 isCurrent
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : isAnswered
 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
 : 'bg-slate-100 dark:bg-[#0D1C29] text-slate-600 dark:text-slate-300'
 }`}
 >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Question Card */}
          {(() => {
            const q = activeExam.questions[currentIdx];
            const secMeta = MSC_SECTION_META[q.section];
            const selected = answers[q.id];
            return (
              <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                    {isEnOnly
                      ? `Question ${currentIdx + 1} of ${activeExam.questions.length} · ${secMeta.en}`
                      : `سؤال ${currentIdx + 1} از ${activeExam.questions.length} · ${secMeta.fa}`}
                  </span>
                  <span dir="ltr" className="font-mono text-slate-500 dark:text-slate-400">
                    CEFR {q.cefrLevel}
                  </span>
                </div>

                {q.passageEn && (
                  <div
                    dir="ltr"
                    className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2 text-left"
                  >
                    {q.passageTitleEn && (
                      <div className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                        {q.passageTitleEn}
                      </div>
                    )}
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-7">
                      {q.passageEn}
                    </p>
                  </div>
                )}

                <p
                  dir="ltr"
                  className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 text-left leading-relaxed"
                >
                  {q.promptEn}
                </p>

                <div className="grid grid-cols-1 gap-2.5">
                  {q.options.map((opt, oIdx) => {
                    const isPicked = selected === oIdx;
                    return (
                      <button
 key={oIdx}
 type="button"
 dir="ltr"
 onClick={() => handleSelectOption(q.id, oIdx)}
 className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer flex items-start gap-3 ${
 isPicked
 ? 'border-[#173B59] bg-[#173B59]/10 text-[#173B59] dark:border-[#64B5FF] dark:bg-[#1F4E75]/15 dark:text-[#64B5FF]'
 : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1C29] text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
 }`}
 >
                        <span className="font-mono font-bold shrink-0">
                          {String.fromCharCode(65 + oIdx)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
 type="button"
 disabled={currentIdx === 0}
 onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
 className="min-h-[38px] px-4 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
 >
                    {isEnOnly ? 'Previous' : 'سؤال قبلی'}
                  </button>

                  {currentIdx < activeExam.questions.length - 1 ? (
                    <button
 type="button"
 onClick={() =>
 setCurrentIdx((i) => Math.min(activeExam.questions.length - 1, i + 1))
 }
 className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs font-bold cursor-pointer"
 >
                      {isEnOnly ? 'Next Question' : 'سؤال بعدی'}
                    </button>
                  ) : (
                    <button
 type="button"
 onClick={handleFinishExam}
 className="min-h-[38px] px-5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
 >
                      {isEnOnly ? 'Submit & Grade Exam' : 'ثبت نهایی و دریافت کارنامه'}
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ===================== POST-EXAM DIAGNOSTIC REPORT ===================== */}
      {subTab === 'mock_exams' && activeExam && evaluation && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {isEnOnly
                    ? 'Original Exam-Style Report Card (Saved to History)'
                    : 'کارنامه تحلیلی آزمون شبیه‌ساز (در سوابق شما ثبت شد)'}
                </div>
                <h4 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-slate-100">
                  {isEnOnly ? activeExam.titleEn : activeExam.titleFa}
                </h4>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {evaluation.missedQuestions.length > 0 && (
                  <button
 type="button"
 onClick={onOpenReviewStudio}
 className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#F2F8FF] dark:bg-[#1A2D3F] border border-[#007AFF]/60 text-xs font-bold text-[#0066D6] dark:text-[#64B5FF] cursor-pointer"
 >
                    {isEnOnly
                      ? `Review ${evaluation.missedQuestions.length} Logged Mistakes`
                      : `مرور ${evaluation.missedQuestions.length} خطای ثبت‌شده در دفترچه`}
                  </button>
                )}
                <button
 type="button"
 onClick={() => startExam(activeExam)}
 className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
 >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isEnOnly ? 'Retake' : 'تکرار آزمون'}</span>
                </button>
                <button
 type="button"
 onClick={() => {
 setActiveExamId(null);
 setEvaluation(null);
 }}
 className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#173B59] text-white text-xs font-bold cursor-pointer"
 >
                  {isEnOnly ? 'All Mock Exams' : 'بازگشت به فهرست آزمون‌ها'}
                </button>
              </div>
            </div>

            {/* Score Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-4 space-y-1">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isEnOnly ? 'Raw Accuracy' : 'درصد خام (بدون نمره منفی)'}
                </div>
                <div className="text-2xl font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">
                  <span dir="ltr" className="inline-block">{evaluation.rawPercent}%</span>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-4 space-y-1">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isEnOnly ? 'Practice 3:1 Negative Score' : 'درصد تمرینی با نمره منفی (۳ به ۱)'}
                </div>
                <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  <span dir="ltr" className="inline-block">{evaluation.negativeMarkedPercent}%</span>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-4 space-y-1">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isEnOnly ? 'Correct / Wrong / Blank' : 'صحیح / غلط / نزده'}
                </div>
                <div className="text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  <span dir="ltr" className="inline-block">
                    {evaluation.correct} / {evaluation.wrong} / {evaluation.unanswered}
                  </span>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-4 space-y-1">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isEnOnly ? 'Elapsed Time' : 'زمان صرف‌شده'}
                </div>
                <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                  <span dir="ltr" className="inline-block">
                    {formatExamTimer(Math.max(1, secondsElapsed))}
                  </span>
                </div>
              </div>
            </div>

            {/* Section Breakdown */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {isEnOnly ? 'Performance by Exam Section' : 'عملکرد تفکیکی در ۴ بخش آزمون'}
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {evaluation.sectionScores.map((sec) => {
                  const meta = MSC_SECTION_META[sec.section];
                  return (
                    <div
                      key={sec.section}
                      className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {isEnOnly ? meta.en : meta.fa}
                        </span>
                        <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          {sec.correct}/{sec.total} ({sec.rawPercent}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            sec.rawPercent >= 75
                              ? 'bg-emerald-600'
                              : sec.rawPercent >= 50
                                ? 'bg-[#007AFF]'
                                : 'bg-rose-600'
                          }`}
                          style={{ width: `${sec.rawPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Detailed Answer Key & Explanations */}
          <div className="space-y-3">
            <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {isEnOnly
                ? 'Full Answer Key & Bilingual Explanations'
                : 'پاسخ‌نامه تشریحی کامل سؤالات'}
            </h5>
            {activeExam.questions.map((q, idx) => {
              const selected = answers[q.id];
              const isCorrect = selected === q.correctIndex;
              const isBlank = typeof selected !== 'number';
              const bib = bibMap.get(q.sourceBibId);

              return (
                <article
                  key={q.id}
                  className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      #{idx + 1} · {isEnOnly ? MSC_SECTION_META[q.section].en : MSC_SECTION_META[q.section].fa}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-bold ${
                        isCorrect
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : isBlank
                            ? 'text-slate-500 dark:text-slate-400'
                            : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {isEnOnly ? 'Correct' : 'صحیح'}
                        </>
                      ) : isBlank ? (
                        <>
                          <AlertCircle className="w-3.5 h-3.5" />
                          {isEnOnly ? 'Left Blank' : 'نزده (سفید)'}
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          {isEnOnly ? 'Incorrect' : 'نادرست'}
                        </>
                      )}
                    </span>
                  </div>

                  <p dir="ltr" className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 text-left">
                    {q.promptEn}
                  </p>

                  <div className="text-xs space-y-1">
                    {!isBlank && !isCorrect && (
                      <div dir="ltr" className="text-rose-700 dark:text-rose-300 text-left">
                        Your choice: {q.options[selected]}
                      </div>
                    )}
                    <div dir="ltr" className="text-emerald-700 dark:text-emerald-300 font-semibold text-left">
                      Correct answer: {q.options[q.correctIndex]}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#0D1C29] rounded-xl p-3 leading-relaxed">
                    {isEnOnly ? q.explanationEn : q.explanationFa}
                  </p>

                  {bib && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {isEnOnly ? 'Reference:' : 'مرجع پیشنهادی:'}{' '}
                      <span dir="ltr">{bib.title} ({bib.authorsOrOrg})</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================== SUB-TAB 2: EXAM STRATEGIES ===================== */}
      {subTab === 'strategies' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MSC1264_STRATEGY_MODULES.map((mod, modIdx) => {
            const bib = bibMap.get(mod.sourceBibId);
            return (
              <article
                key={mod.id}
                className={`bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 ${getBalancedTwoColSpan(modIdx, MSC1264_STRATEGY_MODULES.length)}`}
              >
                <div className="space-y-3">
                  <h4 className="text-base font-bold text-[#173B59] dark:text-slate-100">
                    {isEnOnly ? mod.titleEn : mod.titleFa}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isEnOnly ? mod.summaryEn : mod.summaryFa}
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pr-4 ltr:pl-4 ltr:pr-0 leading-relaxed">
                    {(isEnOnly ? mod.keyPatternsEn : mod.keyPatternsFa).map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                  <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/80 dark:border-slate-800 p-3 space-y-1.5">
                    <div dir="ltr" className="text-xs font-mono text-slate-800 dark:text-slate-200 text-left">
                      {mod.sampleEn}
                    </div>
                    {!isEnOnly && (
                      <div className="text-xs text-[#0066D6] dark:text-[#64B5FF]">
                        {mod.sampleNoteFa}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  {bib && (
                    <span className="text-slate-500 dark:text-slate-400 truncate max-w-[60%]">
                      {bib.title}
                    </span>
                  )}
                  <button
 type="button"
 onClick={() => onOpenLesson(mod.linkedLessonId)}
 className="text-[#173B59] dark:text-[#7DB4DD] font-bold hover:underline cursor-pointer"
 >
                    {isEnOnly ? 'Open Related Lesson' : 'مطالعه درس مرتبط'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ===================== SUB-TAB 2: KONKOOR 1400–1405 BANK ===================== */}
      {subTab === 'arshad_bank' && (
        <EnglishMsc1264BankPanel accent={accent} speechRate={speechRate} langMode={langMode} onOpenLesson={onOpenLesson} />
      )}

      {/* ===================== SUB-TAB 3: REAL EXAM HISTORY ===================== */}
      {subTab === 'history' && (
        <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {isEnOnly ? 'Recorded Mock Exam Attempts' : 'سوابق واقعی آزمون‌های شبیه‌ساز'}
          </h4>
          {examAttempts.length === 0 ? (
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {isEnOnly
                ? 'No mock exams completed yet. Take Mock Exam A or B to record your real baseline score.'
                : 'هنوز هیچ آزمون شبیه‌سازی ثبت نشده است. با شرکت در آزمون ۱ یا ۲، نخستین کارنامه واقعی خود را ثبت کنید.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {examAttempts.map((att) => (
                <div
                  key={att.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm"
                >
                  <div>
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      {att.titleFa}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {att.dateIso.slice(0, 10)} ·{' '}
                      {isEnOnly ? 'Original Exam-Style' : 'تألیفی هم‌سبک آزمون'}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 tabular-nums">
                    <span className="font-mono text-slate-600 dark:text-slate-300">
                      {att.correct}/{att.total}
                    </span>
                    <span className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                      {att.percent}%
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {formatExamTimer(att.durationSeconds)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
