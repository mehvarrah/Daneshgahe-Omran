import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { FAC13_PLACEMENT_QUESTIONS } from '../../data/faculties/fac13/fac13_placement_and_skills';
import type { PlacementResult } from '../../data/faculties/fac13/fac13_english_types';
import { evaluateEnglishPlacement } from '../../lib/english/english_placement';
import { balanceMcqSet } from '../../lib/learning/quiz_options';
import { isSpeechSupported, speakEnglish } from '../../lib/english/english_speech';

interface EnglishPlacementViewProps {
  langMode: LangMode;
  existingResult?: PlacementResult;
  accent: 'en-US' | 'en-GB';
  speechRate: number;
  onCompletePlacement: (result: PlacementResult) => void;
  onJumpToSkillTree: () => void;
}

// Shuffled for display; answers stay authored indices via optionOrder.
const PLACEMENT_QUESTIONS = balanceMcqSet(FAC13_PLACEMENT_QUESTIONS);

const SECTION_LABELS: Record<
  'grammar' | 'vocabulary' | 'reading' | 'esp_civil',
  { fa: string; en: string }
> = {
  grammar: { fa: 'گرامر', en: 'Grammar' },
  vocabulary: { fa: 'واژگان', en: 'Vocabulary' },
  reading: { fa: 'درک مطلب', en: 'Reading' },
  esp_civil: { fa: 'تخصصی عمران (ESP)', en: 'Civil ESP' },
};

export const EnglishPlacementView: React.FC<EnglishPlacementViewProps> = ({
  langMode,
  existingResult,
  accent,
  speechRate,
  onCompletePlacement,
  onJumpToSkillTree,
}) => {
  const isEnOnly = langMode === 'en';
  const [answers, setAnswers] = useState<Record<string, number>>(
    () => existingResult?.answers ?? {}
  );
  const [showReview, setShowReview] = useState<boolean>(false);
  const [isRetaking, setIsRetaking] = useState<boolean>(!existingResult);
  const speechReady = useMemo(() => isSpeechSupported(), []);
  const resultTopRef = useRef<HTMLDivElement | null>(null);

  const answeredCount = Object.keys(answers).length;
  const totalCount = FAC13_PLACEMENT_QUESTIONS.length;
  const canSubmit = answeredCount === totalCount;

  const activeResult = !isRetaking && existingResult ? existingResult : null;

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    const evaluated = evaluateEnglishPlacement(FAC13_PLACEMENT_QUESTIONS, answers);
    onCompletePlacement(evaluated);
    setIsRetaking(false);
    setShowReview(true);
    window.requestAnimationFrame(() => {
      resultTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleStartRetake = () => {
    setAnswers({});
    setShowReview(false);
    setIsRetaking(true);
  };

  if (activeResult) {
    return (
      <div ref={resultTopRef} className="space-y-6 scroll-mt-24">
        <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#0066D6] dark:text-[#64B5FF]">
                {isEnOnly
                  ? 'Calibrated CEFR & Civil ESP Placement Result'
                  : 'نتیجه آزمون تعیین سطح استاندارد CEFR و آمادگی انگلیسی عمران'}
              </p>
              <div className="flex flex-wrap items-baseline gap-3">
                <h3 dir="ltr" className="text-2xl sm:text-3xl font-bold text-[#173B59] dark:text-slate-100 tabular-nums whitespace-nowrap">
                  CEFR {activeResult.overallLevel}
                </h3>
                <span dir="ltr" className="text-sm text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                  {activeResult.score} / {activeResult.total} ({activeResult.weightedPercent}%)
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 max-w-2xl leading-relaxed">
                {isEnOnly ? activeResult.recommendedSummaryEn : activeResult.recommendedSummaryFa}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
 type="button"
 onClick={onJumpToSkillTree}
 className="min-h-[42px] px-4 py-2 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
 >
                {isEnOnly ? 'Open Skill Tree' : 'مشاهده مسیر در نقشه مهارت‌ها'}
              </button>
              <button
 type="button"
 onClick={() => setShowReview((v) => !v)}
 className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
 >
                {showReview
                  ? isEnOnly
                    ? 'Hide Answer Explanations'
                    : 'بستن پاسخ‌نامه تشریحی'
                  : isEnOnly
                    ? 'Review Explanations'
                    : 'مشاهده پاسخ‌نامه تشریحی'}
              </button>
              <button
 type="button"
 onClick={handleStartRetake}
 className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
 >
                <RotateCcw className="w-4 h-4" />
                <span>{isEnOnly ? 'Retake' : 'آزمون مجدد'}</span>
              </button>
            </div>
          </div>

          {/* 4-Section Breakdown */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {(['grammar', 'vocabulary', 'reading', 'esp_civil'] as const).map((sec) => {
              const s = activeResult.sectionScores[sec];
              const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
              return (
                <div
                  key={sec}
                  className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/70 dark:border-slate-800 p-4 space-y-2"
                >
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {isEnOnly ? SECTION_LABELS[sec].en : SECTION_LABELS[sec].fa}
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-bold text-[#173B59] dark:text-slate-100 tabular-nums">
                      {s.correct}/{s.total}
                    </span>
                    <span className="text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF] tabular-nums">
                      {pct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-[#173B59] dark:bg-[#0A84FF] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {showReview && (
          <div className="space-y-4">
            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {isEnOnly ? 'Detailed Diagnostic Explanations' : 'تحلیل آموزشی پاسخ‌های تعیین سطح'}
            </h4>
            {FAC13_PLACEMENT_QUESTIONS.map((q, idx) => {
              const chosen = activeResult.answers[q.id];
              const isCorrect = chosen === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span dir="ltr" className="tabular-nums whitespace-nowrap">
                      #{idx + 1} · {q.targetLevel} · {SECTION_LABELS[q.section].en}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isCorrect
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                      {isCorrect
                        ? isEnOnly
                          ? 'Correct'
                          : 'پاسخ درست'
                        : isEnOnly
                          ? 'Needs Review'
                          : 'نیازمند مرور'}
                    </span>
                  </div>
                  {q.passageEn && (
                    <p
                      dir="ltr"
                      className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#0D1C29] rounded-xl p-3.5 leading-relaxed text-left"
                    >
                      {q.passageEn}
                    </p>
                  )}
                  <p dir="ltr" className="text-sm font-semibold text-slate-900 dark:text-slate-100 text-left">
                    {q.promptEn}
                  </p>
                  <div dir="ltr" className="text-xs space-y-1 text-left">
                    <p className="text-emerald-700 dark:text-emerald-400 font-medium">
                      Correct answer: {q.options[q.correctIndex]}
                    </p>
                    {!isCorrect && typeof chosen === 'number' && (
                      <p className="text-rose-700 dark:text-rose-400">
                        Your choice: {q.options[chosen]}
                      </p>
                    )}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-2.5">
                    {isEnOnly ? q.explanationEn : q.explanationFa}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
            <Compass className="w-4 h-4" />
            <span>
              {isEnOnly
                ? 'Adaptive CEFR (Pre-A1 to C2) + Civil ESP Diagnostic'
                : 'آزمون تعیین سطح چندسطحی CEFR (از Pre-A1 تا C2) و آمادگی تخصصی عمران'}
            </span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {isEnOnly
              ? 'Answer all 16 calibrated questions without time pressure to receive your CEFR estimate, skill breakdown, and personalized path.'
              : 'به هر ۱۶ سؤال سطح‌بندی‌شده بدون فشار زمانی پاسخ دهید تا سطح CEFR، تحلیل چهاربخش و مسیر پیشنهادی شما ثبت شود.'}
          </p>
        </div>
        <div className="text-sm font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">
          {answeredCount} / {totalCount}
        </div>
      </div>

      <div className="space-y-4">
        {PLACEMENT_QUESTIONS.map((q, idx) => {
          const selected = answers[q.id];
          return (
            <fieldset
              key={q.id}
              className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <legend className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  {isEnOnly ? `Question ${idx + 1}` : `سؤال ${idx + 1}`} · {q.targetLevel} ·{' '}
                  {isEnOnly ? SECTION_LABELS[q.section].en : SECTION_LABELS[q.section].fa}
                </legend>
                {speechReady && (
                  <button
 type="button"
 onClick={() =>
 speakEnglish(
 q.passageEn ? `${q.passageEn} ${q.promptEn}` : q.promptEn,
 { accent, rate: speechRate }
 )
 }
 aria-label={`Listen to question ${idx + 1}`}
 className="inline-flex items-center gap-1.5 text-xs font-medium text-[#173B59] dark:text-[#7DB4DD] hover:underline cursor-pointer"
 >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{isEnOnly ? 'Listen' : 'شنیدن متن'}</span>
                  </button>
                )}
              </div>

              {q.passageEn && (
                <p
                  dir="ltr"
                  className="text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/70 dark:border-slate-800 rounded-xl p-4 leading-relaxed text-left"
                >
                  {q.passageEn}
                </p>
              )}

              <p
                dir="ltr"
                className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 leading-relaxed text-left"
              >
                {q.promptEn}
              </p>

              <div dir="ltr" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                {q.options.map((opt, optIdx) => {
                  const isActive = selected === q.optionOrder[optIdx];
                  return (
                    <button
 key={optIdx}
 type="button"
 onClick={() => handleSelectOption(q.id, q.optionOrder[optIdx])}
 aria-pressed={isActive}
 className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-sm text-left transition-colors cursor-pointer ${
 isActive
 ? 'bg-[#173B59] text-white border-[#173B59] dark:bg-[#1F4E75] dark:text-white dark:border-[#64B5FF] font-semibold'
 : 'bg-slate-50/70 dark:bg-[#0D1C29] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#007AFF]/65'
 }`}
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
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5">
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          {canSubmit
            ? isEnOnly
              ? 'All 16 questions answered. Submit to calculate your CEFR profile and unlock +50 XP.'
              : 'همه ۱۶ سؤال پاسخ داده شدند. برای محاسبه سطح CEFR و ثبت مسیر پیشنهادی (+۵۰ XP) ثبت کنید.'
            : isEnOnly
              ? `Please answer the remaining ${totalCount - answeredCount} question(s) before submitting.`
              : `لطفاً پیش از ثبت نهایی، به ${totalCount - answeredCount} سؤال باقی‌مانده پاسخ دهید.`}
        </p>
        <button
 type="button"
 disabled={!canSubmit}
 onClick={handleSubmit}
 className={`min-h-[44px] px-6 py-2.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
 canSubmit
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white cursor-pointer'
 : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
 }`}
 >
          {isEnOnly ? 'Calculate CEFR Level' : 'ثبت و محاسبه سطح CEFR'}
        </button>
      </div>
    </div>
  );
};
