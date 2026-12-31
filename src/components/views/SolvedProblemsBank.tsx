import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Box,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Layers,
  RotateCcw,
  Search,
  Sliders,
  XCircle,
} from 'lucide-react';
import {
  SOLVED_CATEGORIES,
  SOLVED_PROBLEMS_BANK,
  SolvedCategory,
  SolvedProblemItem,
} from '../../data/solved_problems_bank';
import { FA_CHAPTERS } from '../../data/translations_fa';
import type { LangMode } from './ChapterSandbox';
import { EngineeringDiagram } from '../diagrams/EngineeringDiagram';
import { mapDiagramTo3DMode } from '../../lib/mechanics/mechanics_3d_mode';
const Mechanics3DViewer = lazy(() =>
  import('../mechanics/Mechanics3DViewer').then((m) => ({ default: m.Mechanics3DViewer }))
);
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import { UniversityFilterStrip } from '../ui/UniversityUiPrimitives';
import { loadValidatedStringArray, saveValidatedJson } from '../../platform/storage/safe_storage';

interface SolvedProblemsBankProps {
  langMode: LangMode;
  theme?: 'light' | 'dark';
  onOpenChapter?: (chId: string) => void;
}

const STORAGE_SOLVED_KEY = 'mecmovies_solved_bank_v1';

const buildDefaults = (prob: SolvedProblemItem): Record<string, number> => {
  const out: Record<string, number> = {};
  prob.params.forEach((p) => {
    out[p.key] = p.defaultVal;
  });
  return out;
};

const formatNum = (val: number): string => {
  if (!Number.isFinite(val)) return '0';
  if (Math.abs(val) >= 10000 || (Math.abs(val) > 0 && Math.abs(val) < 0.005)) {
    return val.toExponential(3);
  }
  return Number(val.toFixed(2)).toString();
};

export const SolvedProblemsBank: React.FC<SolvedProblemsBankProps> = ({
  langMode,
  theme = 'light',
  onOpenChapter,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [categoryFilter, setCategoryFilter] = useState<'all' | SolvedCategory>('all');
  const [query, setQuery] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string>(SOLVED_PROBLEMS_BANK[0]?.id || '1.1');
  const [visualMode, setVisualMode] = useState<'2d' | '3d'>('2d');
  const [showSolution, setShowSolution] = useState<boolean>(true);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [checkState, setCheckState] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const [completedProblems, setCompletedProblems] = useState<string[]>(() =>
    loadValidatedStringArray(STORAGE_SOLVED_KEY, 200)
  );

  useEffect(() => {
    saveValidatedJson(STORAGE_SOLVED_KEY, completedProblems);
  }, [completedProblems]);

  useEffect(() => {
    const onCloudRestored = () => {
      setCompletedProblems(loadValidatedStringArray(STORAGE_SOLVED_KEY, 200));
    };
    window.addEventListener('omran:cloud-state-restored', onCloudRestored);
    return () => window.removeEventListener('omran:cloud-state-restored', onCloudRestored);
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: SOLVED_PROBLEMS_BANK.length };
    SOLVED_PROBLEMS_BANK.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, []);

  const filteredProblems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SOLVED_PROBLEMS_BANK.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.titleFa.toLowerCase().includes(q) ||
        p.titleEn.toLowerCase().includes(q) ||
        p.statementFa.toLowerCase().includes(q) ||
        p.statementEn.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, query]);

  const selectedProblem = useMemo(
    () =>
      SOLVED_PROBLEMS_BANK.find((p) => p.id === selectedId) ||
      filteredProblems[0] ||
      SOLVED_PROBLEMS_BANK[0],
    [selectedId, filteredProblems]
  );

  const [paramValues, setParamValues] = useState<Record<string, number>>(() =>
    selectedProblem ? buildDefaults(selectedProblem) : {}
  );

  useEffect(() => {
    if (!selectedProblem) return;
    setParamValues(buildDefaults(selectedProblem));
    setUserAnswer('');
    setCheckState('idle');
  }, [selectedProblem?.id]);

  const solvedOutput = useMemo(() => {
    if (!selectedProblem) return null;
    const safeParams = { ...buildDefaults(selectedProblem), ...paramValues };
    return selectedProblem.solve(safeParams);
  }, [selectedProblem, paramValues]);

  const isProblemSolved = selectedProblem ? completedProblems.includes(selectedProblem.id) : false;

  const toggleSolved = (probId: string) => {
    setCompletedProblems((prev) =>
      prev.includes(probId) ? prev.filter((id) => id !== probId) : [...prev, probId]
    );
  };

  const handleCheckAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!solvedOutput || !selectedProblem) return;
    const val = parseFloat(userAnswer.trim());
    if (Number.isNaN(val)) {
      setCheckState('wrong');
      return;
    }
    const target = solvedOutput.answerValue;
    const tol = Math.max(Math.abs(target) * 0.03, Math.abs(target) < 1 ? 0.02 : 0.2);
    const ok = Math.abs(val - target) <= tol;
    setCheckState(ok ? 'correct' : 'wrong');
    if (ok && !completedProblems.includes(selectedProblem.id)) {
      setCompletedProblems((prev) => [...prev, selectedProblem.id]);
    }
  };

  const progressPct = Math.round(
    (completedProblems.length / Math.max(1, SOLVED_PROBLEMS_BANK.length)) * 100
  );

  if (!selectedProblem || !solvedOutput) return null;

  const catMeta = SOLVED_CATEGORIES.find((c) => c.id === selectedProblem.category);
  const mode3D = mapDiagramTo3DMode(selectedProblem.diagram, selectedProblem.modKey);

  return (
    <div className="space-y-5">
      {/* Top Filter & Progress Bar */}
      <section className="uni-panel p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="uni-kicker flex items-center gap-2 font-bold text-[#173B59] dark:text-[#64B5FF]">
              <BookOpenCheck className="w-4 h-4 text-[#007AFF]" />
              <span>
                {t(
                  'بانک مسائل حل‌شده استاندارد مقاومت مصالح',
                  'Standard Mechanics of Materials Solved Problems Bank'
                )}
              </span>
            </div>
            <h2 className="uni-h2">
              {t(
                '۳۴ مسئله طبقه‌بندی‌شده با حل تشریحی گام‌به‌گام و تغییر زنده پارامترها',
                '34 Interactive Solved Problems with Live Step-by-Step Solutions'
              )}
            </h2>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="min-w-[170px] space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono-tabular">
                <span className="text-[#647783] dark:text-[#94A8B6]">
                  {uiLang === 'fa' ? 'پیشرفت حل' : 'Solved'}
                </span>
                <span className="font-bold text-[#173B59] dark:text-[#64B5FF]" dir="ltr">
                  {completedProblems.length} / {SOLVED_PROBLEMS_BANK.length} ({progressPct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#E8EEF2] dark:bg-[#182C3F] overflow-hidden">
                <div
                  className="h-full bg-[#007AFF] transition-[width] duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter Strip + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
          <UniversityFilterStrip
            options={SOLVED_CATEGORIES.map((cat) => ({
              id: cat.id,
              label: `${langMode === 'en' ? cat.en : cat.fa} (${categoryCounts[cat.id] || 0})`,
            }))}
            activeId={categoryFilter}
            onChange={setCategoryFilter}
            ariaLabel={uiLang === 'fa' ? 'دسته‌بندی مسائل حل‌شده' : 'Solved problems categories'}
          />

          <div className="relative w-full md:w-64 shrink-0">
            <Search className="w-4 h-4 text-[#647783] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('جستجو (مثلاً 2.9 یا پیچش)...', 'Search (e.g. 2.9, beam)...')}
              className="uni-input !ps-9"
            />
          </div>
        </div>
      </section>

      {/* Main 2-Column Interactive Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Problems List */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span>{t('فهرست مسائل', 'Problem Directory')}</span>
            <span className="font-mono-tabular text-slate-400">
              {filteredProblems.length} {uiLang === 'fa' ? 'مسئله' : 'items'}
            </span>
          </div>

          {filteredProblems.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              {t('مسئله‌ای با این فیلتر پیدا نشد.', 'No problems match this filter.')}
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[780px] overflow-y-auto">
              {filteredProblems.map((prob) => {
                const isSelected = prob.id === selectedProblem.id;
                const done = completedProblems.includes(prob.id);
                const cLabel = SOLVED_CATEGORIES.find((c) => c.id === prob.category);
                return (
                  <li key={prob.id}>
                    <button
 type="button"
 onClick={() => setSelectedId(prob.id)}
 className={`w-full text-start px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer ${
 isSelected
 ? 'bg-teal-50 dark:bg-teal-950/35 border-s-4 border-teal-600'
 : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
 }`}
 >
                      <span
                        className={`font-mono-tabular text-xs font-bold px-2 py-0.5 rounded-md shrink-0 mt-0.5 ${
                          isSelected
                            ? 'bg-teal-700 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {prob.id}
                      </span>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                          <RichMathText text={langMode === 'en' ? prob.titleEn : prob.titleFa} />
                        </div>
                        {langMode === 'bi' && (
                          <div className="text-[11px] text-teal-700/85 dark:text-teal-400/85 leading-snug" dir="ltr">
                            <RichMathText text={prob.titleEn} />
                          </div>
                        )}
                        <div className="text-[10px] text-slate-400 dark:text-slate-500">
                          {langMode === 'en' ? cLabel?.en : cLabel?.fa}
                        </div>
                      </div>

                      {done && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Right: Active Problem Solver Stage */}
        <div className="lg:col-span-8 space-y-5">
          {/* Header & Bilingual Problem Statement */}
          <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono-tabular font-extrabold px-2.5 py-0.5 rounded-md bg-teal-700 text-white">
                    {uiLang === 'fa' ? `مسئله ${selectedProblem.id}` : `Problem ${selectedProblem.id}`}
                  </span>
                  {catMeta && (
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                      {langMode === 'en' ? catMeta.en : catMeta.fa}
                    </span>
                  )}
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white pt-1 leading-snug">
                  <RichMathText text={langMode === 'en' ? selectedProblem.titleEn : selectedProblem.titleFa} />
                </h3>
                {langMode === 'bi' && (
                  <div className="text-xs font-medium text-teal-700 dark:text-teal-400 leading-snug" dir="ltr">
                    <RichMathText text={selectedProblem.titleEn} />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onOpenChapter && (
                  <button
 type="button"
 onClick={() => onOpenChapter(selectedProblem.chapterLink)}
 className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:border-teal-600 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
 >
                    {uiLang === 'fa'
                      ? `فصل مرتبط (${FA_CHAPTERS[selectedProblem.chapterLink] || selectedProblem.chapterLink})`
                      : `Related Chapter (${selectedProblem.chapterLink.toUpperCase()})`}
                  </button>
                )}

                <button
 type="button"
 onClick={() => toggleSolved(selectedProblem.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
 isProblemSolved
 ? 'bg-emerald-600 text-white'
 : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-600'
 }`}
 >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {isProblemSolved
                      ? uiLang === 'fa'
                        ? 'حل شد'
                        : 'Solved'
                      : uiLang === 'fa'
                      ? 'علامت‌گذاری حل‌شده'
                      : 'Mark Solved'}
                  </span>
                </button>
              </div>
            </div>

            {/* Problem Statement Box */}
            <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {langMode !== 'en' && (
                <div>
                  <RichMathText text={selectedProblem.statementFa} />
                </div>
              )}
              {langMode !== 'fa' && (
                <div
                  dir="ltr"
                  className={
                    langMode === 'bi'
                      ? 'text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800'
                      : ''
                  }
                >
                  <RichMathText text={selectedProblem.statementEn} />
                </div>
              )}
            </div>

            {/* Visual Stage: 2D Schematic / 3D Model Toggle */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                  <span>{t('شماتیک مهندسی و مدل سه‌بعدی تعاملی', 'Engineering Schematic & Interactive 3D')}</span>
                </span>
                <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                  <button
 type="button"
 onClick={() => setVisualMode('2d')}
 className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
 visualMode === '2d'
 ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
 : 'text-slate-600 dark:text-slate-400'
 }`}
 >
                    {uiLang === 'fa' ? 'نمودار ۲بعدی' : '2D Diagram'}
                  </button>
                  <button
 type="button"
 onClick={() => setVisualMode('3d')}
 className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
 visualMode === '3d'
 ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
 : 'text-slate-600 dark:text-slate-400'
 }`}
 >
                    <Box className="w-3 h-3" />
                    <span>{uiLang === 'fa' ? 'مدل ۳بعدی' : '3D Model'}</span>
                  </button>
                </div>
              </div>

              {visualMode === '2d' ? (
                <div className="aspect-[380/220] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0C161A]">
                  <EngineeringDiagram
                    diagram={selectedProblem.diagram}
                    modKey={selectedProblem.modKey}
                    params={paramValues}
                    animPhase={0.65}
                    mode="stage"
                    langMode={langMode}
                  />
                </div>
              ) : (
                <div className="h-[360px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                  <Suspense
                    fallback={
                      <div className="h-full bg-slate-100/80 dark:bg-slate-900/60 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                        {langMode === 'en' ? 'Loading 3D model...' : 'در حال بارگذاری مدل سه‌بعدی...'}
                      </div>
                    }
                  >
                    <Mechanics3DViewer
                      mode={mode3D}
                      diagram={selectedProblem.diagram}
                      modKey={selectedProblem.modKey}
                      params={paramValues}
                      langMode={langMode}
                      isDarkTheme={theme === 'dark'}
                    />
                  </Suspense>
                </div>
              )}
            </div>
          </section>

          {/* Interactive Parameters Workbench */}
          <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Sliders className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <span>
                  {t('پارامترهای مسئله (تغییر زنده اعداد و فرمول‌ها)', 'Given Parameters (Live Recalculation)')}
                </span>
              </div>
              <button
 type="button"
 onClick={() => {
 setParamValues(buildDefaults(selectedProblem));
 setCheckState('idle');
 }}
 className="px-3 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer"
 >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{uiLang === 'fa' ? 'مقادیر اصلی کتاب' : 'Reset Defaults'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {selectedProblem.params.map((p) => {
                const curVal = paramValues[p.key] ?? p.defaultVal;
                return (
                  <div
                    key={p.key}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                        <span dir="ltr" className="text-teal-700 dark:text-teal-400">
                          <TextbookMath expr={p.sym} size="sm" />
                        </span>
                        <RichMathText text={langMode === 'en' ? p.labelEn : p.labelFa} />
                      </span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-slate-900 dark:text-white shrink-0">
                        {curVal} {p.unit}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={p.min}
                      max={p.max}
                      step={p.step}
                      value={curVal}
                      onChange={(e) => {
                        const nextVal = parseFloat(e.target.value);
                        setParamValues((prev) => ({ ...prev, [p.key]: nextVal }));
                        setCheckState('idle');
                      }}
                      className="w-full accent-teal-700 dark:accent-teal-400 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] font-mono-tabular text-slate-400" dir="ltr">
                      <span>{p.min}</span>
                      <span>{p.max} {p.unit}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Self-Check Input Bar */}
          <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>{t('خودآزمایی عددی پاسخ نهایی', 'Self-Check Final Answer')}</span>
              </div>
              <button
 type="button"
 onClick={() => setShowSolution((s) => !s)}
 className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
 >
                {showSolution ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>
                  {showSolution
                    ? uiLang === 'fa'
                      ? 'مخفی کردن راه‌حل (تمرین)'
                      : 'Hide Solution'
                    : uiLang === 'fa'
                    ? 'نمایش راه‌حل گام‌به‌گام'
                    : 'Show Step-by-Step Solution'}
                </span>
              </button>
            </div>

            <form onSubmit={handleCheckAnswer} className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>
                  <RichMathText text={langMode === 'en' ? solvedOutput.answerLabelEn : solvedOutput.answerLabelFa} />:
                </span>
                <span dir="ltr" className="text-teal-700 dark:text-teal-400">
                  <TextbookMath expr={solvedOutput.answerSym} size="sm" />
                </span>
              </div>

              <input
                type="number"
                step="any"
                dir="ltr"
                value={userAnswer}
                onChange={(e) => {
                  setUserAnswer(e.target.value);
                  setCheckState('idle');
                }}
                placeholder="0.00"
                className={`w-40 px-3 py-1.5 rounded-lg border font-mono-tabular text-sm bg-slate-50 dark:bg-[#0B1722] focus:outline-none ${
                  checkState === 'correct'
                    ? 'border-emerald-500 text-emerald-700 dark:text-emerald-300'
                    : checkState === 'wrong'
                    ? 'border-rose-500 text-rose-700 dark:text-rose-300'
                    : 'border-slate-200 dark:border-slate-700 focus:border-teal-600'
                }`}
              />

              <span dir="ltr" className="font-mono-tabular text-xs font-bold text-slate-600 dark:text-slate-300">
                {solvedOutput.answerUnit}
              </span>

              <button
 type="submit"
 className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white transition-colors cursor-pointer"
 >
                {uiLang === 'fa' ? 'بررسی پاسخ (±۳٪)' : 'Check (±3%)'}
              </button>

              {checkState === 'correct' && (
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t('کاملاً صحیح!', 'Correct!')}</span>
                </span>
              )}

              {checkState === 'wrong' && (
                <span className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                  <XCircle className="w-4 h-4" />
                  <span>
                    {t('دقت کنید — یکا و علامت را بررسی نمایید.', 'Check units or intermediate steps.')}
                  </span>
                </span>
              )}
            </form>
          </section>

          {/* Step-by-Step KaTeX Worked Solution */}
          {showSolution && (
            <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
                <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  {t('راه‌حل تشریحی گام‌به‌گام (محاسبه زنده فرمول‌ها)', 'Step-by-Step Worked Solution')}
                </h4>
                <div className="px-3.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  <span>{uiLang === 'fa' ? 'جواب نهایی:' : 'Final:'}</span>
                  <span dir="ltr">
                    <TextbookMath expr={solvedOutput.answerSym} size="sm" />
                  </span>
                  <span>=</span>
                  <span dir="ltr" className="font-mono-tabular">
                    {formatNum(solvedOutput.answerValue)} {solvedOutput.answerUnit}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {solvedOutput.steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-4 space-y-2"
                  >
                    <div className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                      <span className="w-5 h-5 rounded-md bg-teal-700 text-white font-mono-tabular text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="space-y-0.5 flex-1">
                        {langMode !== 'en' && (
                          <div>
                            <RichMathText text={step.titleFa} />
                          </div>
                        )}
                        {langMode !== 'fa' && (
                          <div
                            dir="ltr"
                            className={
                              langMode === 'bi' ? 'text-[11px] font-normal text-slate-500 dark:text-slate-400' : ''
                            }
                          >
                            <RichMathText text={step.titleEn} />
                          </div>
                        )}
                      </div>
                    </div>

                    <div
                      dir="ltr"
                      className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 flex justify-center text-teal-800 dark:text-teal-300 overflow-x-auto"
                    >
                      <TextbookMath expr={step.eq} displayMode size="md" />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
