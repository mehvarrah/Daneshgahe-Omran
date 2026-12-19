import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  HelpCircle,
  Layers,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import type {
  BeforeYouStartPrereq,
  InteractiveWalkthroughProblem,
  InteractiveWalkthroughStep,
} from '../data/university_lessons_types';
import { RichMathText, TextbookMath } from './TextbookMath';

function normalizeNumericInput(raw: string): number | null {
  const converted = raw
    .trim()
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[−–—]/g, '-')
    .replace(/٫/g, '.')
    .replace(/,/g, '.');
  if (!converted) return null;
  const num = Number(converted);
  return Number.isFinite(num) ? num : null;
}

export function evaluateWalkthroughAnswer(
  step: InteractiveWalkthroughStep,
  rawNumeric: string,
  selectedChoice: number | undefined
): {
  status: 'empty' | 'invalid' | 'correct' | 'misconception' | 'wrong';
  feedbackFa: string;
  feedbackEn: string;
} {
  if (step.inputType === 'choice') {
    if (selectedChoice === undefined) {
      return {
        status: 'empty',
        feedbackFa: 'لطفاً ابتدا یکی از گزینه‌ها را انتخاب کنید و سپس دکمه «بررسی پاسخ» را بزنید.',
        feedbackEn: 'Please select an option before checking your answer.',
      };
    }
    if (selectedChoice === step.correctIndex) {
      return {
        status: 'correct',
        feedbackFa: 'درست است! منطق مهندسی این گام را به‌درستی تشخیص دادید.',
        feedbackEn: 'Correct! You identified the right structural reasoning for this step.',
      };
    }
    const rule = step.misconceptions.find((m) => m.matchOptionIndex === selectedChoice);
    if (rule) {
      return {
        status: 'misconception',
        feedbackFa: rule.feedbackFa,
        feedbackEn: rule.feedbackEn,
      };
    }
    return {
      status: 'wrong',
      feedbackFa: 'این گزینه دقیق نیست؛ از دکمه «راهنمایی» یا «مرور پیش‌نیاز» کمک بگیرید و دوباره امتحان کنید.',
      feedbackEn: 'Not quite right yet. Try using Hint or Prerequisite Review before revealing the full solution.',
    };
  }

  if (!rawNumeric.trim()) {
    return {
      status: 'empty',
      feedbackFa: 'ابتدا عدد محاسبه‌شده خود را وارد کنید (ارقام فارسی یا انگلیسی مجاز است).',
      feedbackEn: 'Enter your calculated number first.',
    };
  }
  const parsed = normalizeNumericInput(rawNumeric);
  if (parsed === null) {
    return {
      status: 'invalid',
      feedbackFa: 'ورودی عددی نامعتبر است؛ فقط عدد معتبر (مانند 24 یا -12.5) وارد کنید.',
      feedbackEn: 'Invalid number format. Enter a valid numeric value such as 24 or -12.5.',
    };
  }
  const target = step.expectedNumber ?? 0;
  const tol = step.tolerance ?? Math.max(0.05, Math.abs(target) * 0.03);
  if (Math.abs(parsed - target) <= tol) {
    return {
      status: 'correct',
      feedbackFa: 'آفرین! مقدار عددی شما در بازه دقت مهندسی درست است.',
      feedbackEn: 'Well done! Your numerical value is within engineering tolerance.',
    };
  }

  for (const rule of step.misconceptions) {
    if (rule.matchValue !== undefined && Math.abs(parsed - rule.matchValue) <= tol + 0.05) {
      return { status: 'misconception', feedbackFa: rule.feedbackFa, feedbackEn: rule.feedbackEn };
    }
    if (rule.matchRange && parsed >= rule.matchRange[0] && parsed <= rule.matchRange[1]) {
      return { status: 'misconception', feedbackFa: rule.feedbackFa, feedbackEn: rule.feedbackEn };
    }
  }

  return {
    status: 'wrong',
    feedbackFa:
      'عدد واردشده با تعادل یا فرمول این گام هم‌خوان نیست. واحدها، قرارداد علامت و بازوی گشتاور را بازبینی کنید یا از «راهنمایی» استفاده نمایید.',
    feedbackEn:
      'This value does not match equilibrium/formulas for this step. Check units, sign convention, and lever arms, or open Hint.',
  };
}

interface BeforeYouStartDiagnosticsProps {
  items: BeforeYouStartPrereq[];
  langMode: LangMode;
}

export const BeforeYouStartDiagnostics: React.FC<BeforeYouStartDiagnosticsProps> = ({
  items,
  langMode,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [statusById, setStatusById] = useState<Record<string, 'confident' | 'need_review'>>({});

  if (!items || items.length === 0) return null;

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  return (
    <section className="bg-white dark:bg-[#122333] border border-amber-200 dark:border-amber-900/50 rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Compass className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>
            {t(
              'قبل از شروع این فصل چه چیزهایی باید بدانم؟ (تشخیص و جبران فوری)',
              'What Should I Know Before Starting? (Self-Check & Remedial Guide)'
            )}
          </span>
        </h2>
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {uiLang === 'fa' ? 'بدون قضاوت؛ اگر موردی را فراموش کرده‌اید مرور فوری را باز کنید' : 'No pressure — open instant refresher on any topic'}
        </span>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => {
          const st = statusById[item.id];
          return (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 flex-1 min-w-[200px]">
                  <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    <RichMathText text={langMode === 'en' ? item.conceptEn : item.conceptFa} />
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    <RichMathText text={langMode === 'en' ? item.quickCheckEn : item.quickCheckFa} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
 type="button"
 onClick={() => setStatusById((p) => ({ ...p, [item.id]: 'confident' }))}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
 st === 'confident'
 ? 'bg-emerald-600 border-emerald-600 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-600'
 }`}
 >
                    {uiLang === 'fa' ? 'بلدم ✓' : 'I Know This ✓'}
                  </button>
                  <button
 type="button"
 onClick={() =>
 setStatusById((p) => ({
 ...p,
 [item.id]: p[item.id] === 'need_review' ? 'confident' : 'need_review',
 }))
 }
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
 st === 'need_review'
 ? 'bg-[#173B59] hover:bg-[#1F4E75] border-amber-600 text-white'
 : 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-300 hover:bg-[#173B59] hover:bg-[#1F4E75] hover:text-white'
 }`}
 >
                    {uiLang === 'fa' ? 'نیاز به مرور جبرانی' : 'Need Quick Refresher'}
                  </button>
                </div>
              </div>

              {st === 'need_review' && (
                <div className="rounded-xl border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/20 p-3.5 space-y-2 text-xs">
                  <div className="font-bold text-amber-900 dark:text-amber-200">
                    <RichMathText text={langMode === 'en' ? item.remedialTitleEn : item.remedialTitleFa} />
                  </div>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    <RichMathText text={langMode === 'en' ? item.remedialBodyEn : item.remedialBodyFa} />
                  </p>
                  {item.remedialLatex && (
                    <div dir="ltr" className="bg-white dark:bg-[#122333] border border-amber-200 dark:border-amber-900/60 rounded-lg px-3 py-2 flex justify-center overflow-x-auto text-teal-800 dark:text-teal-300">
                      <TextbookMath expr={item.remedialLatex} displayMode size="sm" />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

interface InteractiveStepTutorProps {
  problems: InteractiveWalkthroughProblem[];
  langMode: LangMode;
}

export const InteractiveStepTutor: React.FC<InteractiveStepTutorProps> = ({
  problems,
  langMode,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const [studyMode, setStudyMode] = useState<'solve_first' | 'walkthrough'>('solve_first');
  const [levelFilter, setLevelFilter] = useState<'all' | 'basic' | 'intermediate' | 'advanced'>('all');
  const [activeProbId, setActiveProbId] = useState<string>(problems[0]?.id ?? '');
  const [stepIndexByProb, setStepIndexByProb] = useState<Record<string, number>>({});
  const [numericInputs, setNumericInputs] = useState<Record<string, string>>({});
  const [choiceInputs, setChoiceInputs] = useState<Record<string, number>>({});
  const [checkedFeedback, setCheckedFeedback] = useState<
    Record<string, ReturnType<typeof evaluateWalkthroughAnswer>>
  >({});
  const [openAux, setOpenAux] = useState<
    Record<string, { hint?: boolean; simpler?: boolean; deeper?: boolean; remedial?: boolean; full?: boolean }>
  >({});

  const visibleProblems = useMemo(() => {
    const filtered = levelFilter === 'all' ? problems : problems.filter((p) => p.level === levelFilter);
    return filtered.length > 0 ? filtered : problems;
  }, [problems, levelFilter]);

  const currentProblem =
    visibleProblems.find((p) => p.id === activeProbId) || visibleProblems[0];

  const accuracyStats = useMemo(() => {
    const entries = Object.values(checkedFeedback).filter(
      (f) => f.status !== 'empty' && f.status !== 'invalid'
    );
    const total = entries.length;
    const correct = entries.filter((f) => f.status === 'correct').length;
    return { total, correct, pct: total > 0 ? Math.round((correct / total) * 100) : null };
  }, [checkedFeedback]);

  if (!problems || problems.length === 0 || !currentProblem) return null;

  const currentStepIdx = Math.min(
    currentProblem.steps.length - 1,
    Math.max(0, stepIndexByProb[currentProblem.id] ?? 0)
  );
  const currentStep = currentProblem.steps[currentStepIdx];
  const currentAux = openAux[currentStep.id] || {};
  const currentFb = checkedFeedback[currentStep.id];

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const toggleAux = (stepId: string, key: 'hint' | 'simpler' | 'deeper' | 'remedial' | 'full') => {
    setOpenAux((prev) => ({
      ...prev,
      [stepId]: {
        ...prev[stepId],
        [key]: !prev[stepId]?.[key],
      },
    }));
  };

  const handleCheckStep = () => {
    const result = evaluateWalkthroughAnswer(
      currentStep,
      numericInputs[currentStep.id] ?? '',
      choiceInputs[currentStep.id]
    );
    setCheckedFeedback((prev) => ({ ...prev, [currentStep.id]: result }));
  };

  const handleResetProblem = () => {
    const stepIds = new Set(currentProblem.steps.map((s) => s.id));
    setStepIndexByProb((p) => ({ ...p, [currentProblem.id]: 0 }));
    setNumericInputs((p) => {
      const next = { ...p };
      stepIds.forEach((id) => delete next[id]);
      return next;
    });
    setChoiceInputs((p) => {
      const next = { ...p };
      stepIds.forEach((id) => delete next[id]);
      return next;
    });
    setCheckedFeedback((p) => {
      const next = { ...p };
      stepIds.forEach((id) => delete next[id]);
      return next;
    });
    setOpenAux((p) => {
      const next = { ...p };
      stepIds.forEach((id) => delete next[id]);
      return next;
    });
  };

  return (
    <section className="bg-white dark:bg-[#122333] border border-teal-200 dark:border-teal-900/60 rounded-2xl p-5 sm:p-6 space-y-5">
      {/* Header + Solve-First vs Walkthrough Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex flex-1 basis-96 items-center gap-3">
          <img
            src="/images/omran-c/tutor.webp"
            alt=""
            width={252}
            height={336}
            loading="lazy"
            decoding="async"
            className="w-14 sm:w-20 h-auto shrink-0 rtl:-scale-x-100"
          />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t(
                'تمرین تعاملی گام‌به‌گام با مربی هوشمند تشخیص خطا',
                'Interactive Step-by-Step Guided Problem Tutor'
              )}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {t(
                'ابتدا روش مطالعه دلخواه خود را انتخاب کنید؛ در حالت حل تعاملی پاسخ نهایی پیش از درخواست شما لو نمی‌رود.',
                'Choose Solve Yourself First or Direct Walkthrough; answers stay hidden until requested.'
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
 type="button"
 onClick={() => setStudyMode('solve_first')}
 className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer whitespace-nowrap shrink-0 ${
 studyMode === 'solve_first'
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
            {uiLang === 'fa' ? 'ابتدا خودم حل کنم' : 'Solve Myself First'}
          </button>
          <button
 type="button"
 onClick={() => setStudyMode('walkthrough')}
 className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer whitespace-nowrap shrink-0 ${
 studyMode === 'walkthrough'
 ? 'bg-sky-700 border-sky-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
            {uiLang === 'fa' ? 'نمایش حل تشریحی' : 'Show Full Walkthrough'}
          </button>
        </div>
      </div>

      {/* Difficulty Filter & Problem Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {([
            { id: 'all', fa: 'همه سطوح', en: 'All Levels' },
            { id: 'basic', fa: 'مقدماتی', en: 'Basic' },
            { id: 'intermediate', fa: 'متوسط', en: 'Intermediate' },
            { id: 'advanced', fa: 'پیشرفته', en: 'Advanced' },
          ] as const).map((lv) => (
            <button
 key={lv.id}
 type="button"
 onClick={() => setLevelFilter(lv.id)}
 className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
 levelFilter === lv.id
 ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300'
 : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
 }`}
 >
              {uiLang === 'fa' ? lv.fa : lv.en}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {visibleProblems.map((prob, idx) => (
            <button
 key={prob.id}
 type="button"
 onClick={() => setActiveProbId(prob.id)}
 className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
 currentProblem.id === prob.id
 ? 'bg-slate-900 dark:bg-teal-800 border-slate-900 dark:border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
              {uiLang === 'fa' ? `مسئله ${idx + 1}` : `Problem ${idx + 1}`}
            </button>
          ))}
        </div>
      </div>

      {/* Current Problem Box */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B1722] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            <RichMathText text={langMode === 'en' ? currentProblem.titleEn : currentProblem.titleFa} />
          </h3>
          <button
 type="button"
 onClick={handleResetProblem}
 className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-teal-700 cursor-pointer"
 >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{uiLang === 'fa' ? 'شروع مجدد مسئله' : 'Restart Problem'}</span>
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
          <RichMathText text={langMode === 'en' ? currentProblem.contextEn : currentProblem.contextFa} />
        </p>

        {studyMode === 'walkthrough' ? (
          <div className="space-y-3">
            {currentProblem.steps.map((st, idx) => (
              <div key={st.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-3.5 space-y-2">
                <div className="text-xs font-bold text-teal-800 dark:text-teal-300">
                  {uiLang === 'fa' ? `گام ${idx + 1}: ` : `Step ${idx + 1}: `}
                  <RichMathText text={langMode === 'en' ? st.promptEn : st.promptFa} />
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <RichMathText text={langMode === 'en' ? st.solutionEn : st.solutionFa} />
                </p>
                {st.solutionLatex && (
                  <div dir="ltr" className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 flex justify-center overflow-x-auto text-teal-800 dark:text-teal-300">
                    <TextbookMath expr={st.solutionLatex} displayMode size="sm" />
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3.5">
            {/* Step Progress Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-teal-800 dark:text-teal-300 font-mono-tabular">
                {uiLang === 'fa'
                  ? `گام ${currentStepIdx + 1} از ${currentProblem.steps.length}`
                  : `Step ${currentStepIdx + 1} of ${currentProblem.steps.length}`}
              </span>
              <div className="flex items-center gap-1.5">
                <button
 type="button"
 disabled={currentStepIdx === 0}
 onClick={() =>
 setStepIndexByProb((p) => ({ ...p, [currentProblem.id]: Math.max(0, currentStepIdx - 1) }))
 }
 className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
 >
                  {isRtl ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
                  <span>{uiLang === 'fa' ? 'مرحله قبل' : 'Prev Step'}</span>
                </button>
                <button
 type="button"
 disabled={currentStepIdx >= currentProblem.steps.length - 1}
 onClick={() =>
 setStepIndexByProb((p) => ({
 ...p,
 [currentProblem.id]: Math.min(currentProblem.steps.length - 1, currentStepIdx + 1),
 }))
 }
 className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-700 hover:bg-teal-800 text-white disabled:opacity-40 cursor-pointer"
 >
                  <span>{uiLang === 'fa' ? 'مرحله بعد' : 'Next Step'}</span>
                  {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Active Step Question Card */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-4 space-y-3">
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                <RichMathText text={langMode === 'en' ? currentStep.promptEn : currentStep.promptFa} />
              </div>

              {currentStep.inputType === 'number' ? (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      inputMode="decimal"
                      dir="ltr"
                      value={numericInputs[currentStep.id] ?? ''}
                      onChange={(e) =>
                        setNumericInputs((p) => ({ ...p, [currentStep.id]: e.target.value }))
                      }
                      placeholder={uiLang === 'fa' ? 'پاسخ عددی...' : 'Numeric answer...'}
                      className="w-44 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] px-3 py-1.5 text-sm font-mono-tabular text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                    />
                    {currentStep.unit && (
                      <span dir="ltr" className="text-xs font-mono-tabular font-bold text-slate-500 dark:text-slate-400">
                        {currentStep.unit}
                      </span>
                    )}
                  </div>
                  <button
 type="button"
 onClick={handleCheckStep}
 className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white cursor-pointer whitespace-nowrap shrink-0"
 >
                    {uiLang === 'fa' ? 'بررسی پاسخ' : 'Check Answer'}
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(langMode === 'en'
                      ? currentStep.optionsEn || currentStep.optionsFa || []
                      : currentStep.optionsFa || []
                    ).map((opt, idx) => {
                      const selected = choiceInputs[currentStep.id] === idx;
                      return (
                        <button
 key={idx}
 type="button"
 onClick={() => setChoiceInputs((p) => ({ ...p, [currentStep.id]: idx }))}
 className={`text-start px-3 py-2 rounded-lg border text-xs cursor-pointer ${
 selected
 ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200 font-semibold'
 : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300'
 }`}
 >
                          <RichMathText text={opt} />
                        </button>
                      );
                    })}
                  </div>
                  <button
 type="button"
 onClick={handleCheckStep}
 className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white cursor-pointer"
 >
                    {uiLang === 'fa' ? 'بررسی پاسخ' : 'Check Answer'}
                  </button>
                </div>
              )}

              {/* Feedback Box */}
              {currentFb && (
                <div
                  className={`rounded-xl border p-3 text-xs leading-relaxed flex items-start gap-2 ${
                    currentFb.status === 'correct'
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-200'
                      : currentFb.status === 'misconception'
                      ? 'border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/25 text-amber-950 dark:text-amber-200'
                      : 'border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/25 text-rose-950 dark:text-rose-200'
                  }`}
                >
                  {currentFb.status === 'correct' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <RichMathText text={langMode === 'en' ? currentFb.feedbackEn : currentFb.feedbackFa} />
                  </div>
                </div>
              )}

              {/* 6 Interactive Tutoring Controls */}
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
 type="button"
 onClick={() => toggleAux(currentStep.id, 'hint')}
 className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
 currentAux.hint
 ? 'bg-sky-600 border-sky-600 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
 }`}
 >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{uiLang === 'fa' ? 'راهنمایی' : 'Hint'}</span>
                </button>
                <button
 type="button"
 onClick={() => toggleAux(currentStep.id, 'simpler')}
 className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
 currentAux.simpler
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
 }`}
 >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>{uiLang === 'fa' ? 'مثال ساده‌تر' : 'Simpler Example'}</span>
                </button>
                <button
 type="button"
 onClick={() => toggleAux(currentStep.id, 'deeper')}
 className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
 currentAux.deeper
 ? 'bg-violet-700 border-violet-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
 }`}
 >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{uiLang === 'fa' ? 'توضیح عمیق‌تر' : 'Deeper Theory'}</span>
                </button>
                <button
 type="button"
 onClick={() => toggleAux(currentStep.id, 'remedial')}
 className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
 currentAux.remedial
 ? 'bg-[#173B59] hover:bg-[#1F4E75] border-amber-600 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
 }`}
 >
                  <Compass className="w-3.5 h-3.5" />
                  <span>{uiLang === 'fa' ? 'مرور پیش‌نیاز' : 'Prerequisite Review'}</span>
                </button>
                <button
 type="button"
 onClick={() => toggleAux(currentStep.id, 'full')}
 className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
 currentAux.full
 ? 'bg-emerald-700 border-emerald-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
 }`}
 >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{uiLang === 'fa' ? 'حل کامل' : 'Full Solution'}</span>
                </button>
              </div>

              {/* Auxiliary Drawers */}
              {currentAux.hint && (
                <div className="rounded-lg border border-sky-200 dark:border-sky-900/60 bg-sky-50/70 dark:bg-sky-950/20 p-3 text-xs text-slate-800 dark:text-slate-200">
                  <strong className="text-sky-800 dark:text-sky-300">{uiLang === 'fa' ? 'راهنمایی: ' : 'Hint: '}</strong>
                  <RichMathText text={langMode === 'en' ? currentStep.hintEn : currentStep.hintFa} />
                </div>
              )}
              {currentAux.simpler && (
                <div className="rounded-lg border border-teal-200 dark:border-teal-900/60 bg-teal-50/70 dark:bg-teal-950/20 p-3 text-xs text-slate-800 dark:text-slate-200">
                  <strong className="text-teal-800 dark:text-teal-300">{uiLang === 'fa' ? 'قیاس ساده‌تر: ' : 'Simpler Analogy: '}</strong>
                  <RichMathText text={langMode === 'en' ? currentStep.simplerExampleEn : currentStep.simplerExampleFa} />
                </div>
              )}
              {currentAux.deeper && (
                <div className="rounded-lg border border-violet-200 dark:border-violet-900/60 bg-violet-50/70 dark:bg-violet-950/20 p-3 text-xs text-slate-800 dark:text-slate-200">
                  <strong className="text-violet-800 dark:text-violet-300">{uiLang === 'fa' ? 'نگاه عمیق‌تر: ' : 'Deeper Insight: '}</strong>
                  <RichMathText text={langMode === 'en' ? currentStep.deeperNoteEn : currentStep.deeperNoteFa} />
                </div>
              )}
              {currentAux.remedial && (
                <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-3 text-xs text-slate-800 dark:text-slate-200">
                  <strong className="text-amber-800 dark:text-amber-300">{uiLang === 'fa' ? 'مرور پیش‌نیاز: ' : 'Prerequisite Note: '}</strong>
                  <RichMathText text={langMode === 'en' ? currentStep.remedialNoteEn : currentStep.remedialNoteFa} />
                </div>
              )}
              {(currentAux.full || currentFb?.status === 'correct') && (
                <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/25 p-3 text-xs space-y-2 text-emerald-950 dark:text-emerald-200">
                  <div>
                    <strong>{uiLang === 'fa' ? 'پاسخ تشریحی گام: ' : 'Step Solution: '}</strong>
                    <RichMathText text={langMode === 'en' ? currentStep.solutionEn : currentStep.solutionFa} />
                  </div>
                  {currentStep.solutionLatex && (
                    <div dir="ltr" className="bg-white dark:bg-[#122333] border border-emerald-200 dark:border-emerald-800 rounded-lg px-3 py-2 flex justify-center overflow-x-auto text-teal-800 dark:text-teal-300">
                      <TextbookMath expr={currentStep.solutionLatex} displayMode size="sm" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Adaptive End-of-Session Recommendation */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
          <Sparkles className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
          <span>
            {accuracyStats.pct === null
              ? t(
                  'پس از بررسی گام‌ها، پیشنهاد تطبیقی مسیر مطالعه اینجا نمایش داده می‌شود.',
                  'Check steps above to get adaptive difficulty recommendations.'
                )
              : accuracyStats.pct >= 80
              ? t(
                  `عملکرد عالی (${accuracyStats.correct}/${accuracyStats.total} درست · ${accuracyStats.pct}%): آماده ورود به سطح «پیشرفته» یا درس بعدی هستید.`,
                  `Strong mastery (${accuracyStats.correct}/${accuracyStats.total} · ${accuracyStats.pct}%): ready for Advanced level or next lesson.`
                )
              : t(
                  `دقت فعلی ${accuracyStats.pct}% (${accuracyStats.correct}/${accuracyStats.total}): پیشنهاد می‌شود دکمه «مرور پیش‌نیاز» و سطح «مقدماتی» را یک بار مرور کنید.`,
                  `Current accuracy ${accuracyStats.pct}% (${accuracyStats.correct}/${accuracyStats.total}): review Prerequisite Notes and Basic level first.`
                )}
          </span>
        </div>
      </div>
    </section>
  );
};
