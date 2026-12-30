import {ResultsPage} from './ResultsPage';
import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Gamepad2,
  HelpCircle,
  Layers,
  Play,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import {SUBJECT_MAP} from '../../data/konkoor_reverse/exam_meta';
import {FORMULA_IMPORTANCE_META, KONKOOR_FORMULAS} from '../../data/konkoor_reverse/formulas';
import {
  buildMemorizationDeck,
  computeFormulaStats,
  filterFormulas,
  formatNextReviewLabel,
  getFormulaStatus,
  LEITNER_INTERVAL_DAYS,
  type FormulaDeckScope,
  type FormulaImportanceFilter,
  type FormulaStatusFilter,
  type FormulaSubjectFilter,
} from '../../lib/konkoor_reverse/formula_engine';
import {toPersianDigits} from '../../lib/konkoor_reverse/scoring';
import {MathExpr, RichText} from './RichText';
import {
  FORMULA_IMPORTANCE_TEXT_CLASS,
  FORMULA_STATUS_TEXT_CLASS,
  SUBJECT_DOT_CLASS,
  SUBJECT_TEXT_CLASS,
} from './theme_tokens';
import type {FormulaMemoryState, FormulaRating, SubjectId} from '../../contracts/konkoor_reverse';

interface FormulasViewProps {
  formulaProgress: Record<string, FormulaMemoryState>;
  onReviewFormula: (formulaId: string, rating: FormulaRating) => void;
  onResetFormulaProgress: () => void;
  onStartQuiz: (subject: SubjectId, subtopicId?: string) => void;
  onOpenFormulaGames?: () => void;
}

const FORMULA_SUBJECTS: Array<Exclude<SubjectId, 'english'>> = [
  'math',
  'solids',
  'geotech',
  'fluids',
  'design',
];

const STATUS_LABELS: Record<'new' | 'due' | 'learning' | 'mastered', string> = {
  new: 'جدید',
  due: 'نیاز به مرور',
  learning: 'در حال تثبیت',
  mastered: 'حفظ‌شده',
};

const RATING_OPTIONS: Array<{
  rating: FormulaRating;
  label: string;
  sub: string;
  bg: string;
  border: string;
  text: string;
}> = [
  {
    rating: 'again',
    label: 'فراموش کردم',
    sub: 'مرور فوری',
    bg: 'bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/60',
    border: 'border-rose-300 dark:border-rose-700',
    text: 'text-rose-700 dark:text-rose-300',
  },
  {
    rating: 'hard',
    label: 'سخت بود',
    sub: 'تثبیت نزدیک',
    bg: 'bg-[#FFF5DF] dark:bg-[#45351C] hover:bg-[#FFEBBD] dark:hover:bg-[#4F3B1B]',
    border: 'border-[#FFCF60] dark:border-[#805D23]',
    text: 'text-[#98500E] dark:text-[#FFD78B]',
  },
  {
    rating: 'good',
    label: 'یادم بود',
    sub: 'جعبه بعدی',
    bg: 'bg-[#E5F2FF] dark:bg-[#173B59] hover:bg-[#D0E7FF] dark:hover:bg-[#1F4E75]',
    border: 'border-[#0066D6]/35 dark:border-[#64B5FF]/35',
    text: 'text-[#0066D6] dark:text-[#64B5FF]',
  },
  {
    rating: 'easy',
    label: 'خیلی ساده!',
    sub: 'پرش ۲ جعبه',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-950/60',
    border: 'border-emerald-300 dark:border-emerald-700',
    text: 'text-emerald-700 dark:text-emerald-300',
  },
];

export function FormulasView({
  formulaProgress,
  onReviewFormula,
  onResetFormulaProgress,
  onStartQuiz,
  onOpenFormulaGames,
}: FormulasViewProps) {
  const [mode, setMode] = useState<'library' | 'flashcards'>('library');

  // Library filters
  const [selectedImportance, setSelectedImportance] = useState<FormulaImportanceFilter>('all');
  const [selectedSubject, setSelectedSubject] = useState<FormulaSubjectFilter>('all');
  const [selectedStatus, setSelectedStatus] = useState<FormulaStatusFilter>('all');
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => ({
    [KONKOOR_FORMULAS[0].id]: true,
  }));

  // Flashcard state
  const [deckScope, setDeckScope] = useState<FormulaDeckScope>('due');
  const [deckSubject, setDeckSubject] = useState<FormulaSubjectFilter>('math');
  const [deckIds, setDeckIds] = useState<string[]>([]);
  const [deckIndex, setDeckIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);

  const now = useMemo(() => Date.now(), [formulaProgress, mode]);
  const stats = useMemo(
    () => computeFormulaStats(KONKOOR_FORMULAS, formulaProgress, now),
    [formulaProgress, now],
  );

  const filtered = useMemo(
    () =>
      filterFormulas(
        KONKOOR_FORMULAS,
        {
          subject: selectedSubject,
          importance: selectedImportance,
          status: selectedStatus,
          query,
        },
        formulaProgress,
        now,
      ),
    [selectedSubject, selectedImportance, selectedStatus, query, formulaProgress, now],
  );

  const startDeck = useCallback(
    (scope: FormulaDeckScope, subject: FormulaSubjectFilter = deckSubject) => {
      const built = buildMemorizationDeck(KONKOOR_FORMULAS, formulaProgress, scope, subject, Date.now());
      setDeckScope(scope);
      setDeckSubject(subject);
      setDeckIds(built.map((item) => item.id));
      setDeckIndex(0);
      setRevealed(false);
      setShowHint(false);
      setSessionReviewed(0);
    },
    [deckSubject, formulaProgress],
  );

  const handleEnterFlashcards = useCallback(() => {
    setMode('flashcards');
    const built = buildMemorizationDeck(KONKOOR_FORMULAS, formulaProgress, deckScope, deckSubject, Date.now());
    setDeckIds(built.map((item) => item.id));
    setDeckIndex(0);
    setRevealed(false);
    setShowHint(false);
    setSessionReviewed(0);
  }, [deckScope, deckSubject, formulaProgress]);

  const activeCard = useMemo(() => {
    if (deckIndex >= deckIds.length) return null;
    return KONKOOR_FORMULAS.find((f) => f.id === deckIds[deckIndex]) ?? null;
  }, [deckIds, deckIndex]);

  const handleRateCard = useCallback(
    (rating: FormulaRating) => {
      if (!activeCard) return;
      onReviewFormula(activeCard.id, rating);
      setSessionReviewed((c) => c + 1);
      setRevealed(false);
      setShowHint(false);
      setDeckIndex((idx) => idx + 1);
    },
    [activeCard, onReviewFormula],
  );

  // Keyboard shortcuts for fast desktop memorization
  useEffect(() => {
    if (mode !== 'flashcards' || !activeCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || target?.closest('input,textarea,select,dialog,[contenteditable]')) return;
      if ((e.key === 'Enter' || e.key === ' ') && target?.closest('button,a,summary')) return;
      if (!revealed && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed) {
        if (e.key === '1') handleRateCard('again');
        else if (e.key === '2') handleRateCard('hard');
        else if (e.key === '3') handleRateCard('good');
        else if (e.key === '4') handleRateCard('easy');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, activeCard, revealed, handleRateCard]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({...prev, [id]: !prev[id]}));
  };

  const resetFilters = () => {
    setSelectedImportance('all');
    setSelectedSubject('all');
    setSelectedStatus('all');
    setQuery('');
  };

  const masteredPct = stats.total > 0 ? Math.round((stats.masteredCount / stats.total) * 100) : 0;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4">
        <h2>فرمول‌نامه و جعبهٔ لایتنر</h2>

        {/* Mode Switcher */}
        <div className="kr-glass grid grid-cols-2 sm:inline-flex rounded-xl p-1 shrink-0 gap-1">
          <button
            type="button"
            onClick={() => setMode('library')}
            className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 min-h-[44px] text-sm sm:text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'library'
                ? 'bg-[#0066D6] dark:bg-[#1D67A0] text-white'
                : 'text-[#516B7E] dark:text-[#9AC0DC] hover:bg-[#F8FAFC] dark:hover:bg-[#173B59] hover:text-[#102B42] dark:hover:text-[#E6EDF3]'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            آموزش و کتابخانه
          </button>
          <button
            type="button"
            onClick={handleEnterFlashcards}
            className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 min-h-[44px] text-sm sm:text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'flashcards'
                ? 'bg-[#0066D6] dark:bg-[#1D67A0] text-white'
                : 'text-[#516B7E] dark:text-[#9AC0DC] hover:bg-[#F8FAFC] dark:hover:bg-[#173B59] hover:text-[#102B42] dark:hover:text-[#E6EDF3]'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            حفظ (لایتنر)
            {stats.dueCount > 0 && (
              <span
                className={`tabular-nums text-[11px] font-bold ${
                  mode === 'flashcards' ? 'text-[#CCFBF1]' : 'text-rose-700 dark:text-rose-300'
                }`}
              >
                {toPersianDigits(stats.dueCount)}
              </span>
            )}
          </button>
          {onOpenFormulaGames && (
            <button
              type="button"
              onClick={onOpenFormulaGames}
              className="inline-flex items-center justify-center gap-2 rounded-lg px-4 min-h-[44px] text-sm sm:text-xs font-semibold transition-colors whitespace-nowrap text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
              data-testid="formulas-open-games"
            >
              <Gamepad2 className="w-4 h-4 shrink-0" />
              حفظ با بازی
            </button>
          )}
        </div>
      </div>

      {/* Uniform 1px Hairline KPI Strip */}
      {mode === 'library' && (
        <section className="kr-glass rounded-2xl bg-[#D5E3EE]/70 dark:bg-[#244766]/70 overflow-hidden grid grid-cols-2 lg:grid-cols-4 gap-px">
          <div className="bg-white dark:bg-[#102B42] px-3.5 py-2.5 sm:p-4">
            <div className="text-xs text-[#516B7E] dark:text-[#9AC0DC]">کل فرمول‌ها</div>
            <div className="text-lg font-bold text-[#102B42] dark:text-[#E6EDF3] tabular-nums mt-0.5">
              {toPersianDigits(stats.total)} فرمول
            </div>
          </div>
          <div className="bg-white dark:bg-[#102B42] px-3.5 py-2.5 sm:p-4">
            <div className="text-xs text-[#516B7E] dark:text-[#9AC0DC]">طلایی / فوق‌مهم</div>
            <div className="text-lg font-bold text-[#98500E] dark:text-[#FFD78B] tabular-nums mt-0.5">
              {toPersianDigits(stats.criticalCount)} مورد
            </div>
          </div>
          <div className="bg-white dark:bg-[#102B42] px-3.5 py-2.5 sm:p-4">
            <div className="text-xs text-[#516B7E] dark:text-[#9AC0DC]">نیاز به مرور امروز</div>
            <div
              className={`text-lg font-bold tabular-nums mt-0.5 ${
                stats.dueCount > 0 ? 'text-rose-700 dark:text-rose-300' : 'text-[#102B42] dark:text-[#E6EDF3]'
              }`}
            >
              {toPersianDigits(stats.dueCount)} مورد
            </div>
          </div>
          <div className="bg-white dark:bg-[#102B42] px-3.5 py-2.5 sm:p-4">
            <div className="text-xs text-[#516B7E] dark:text-[#9AC0DC]">حفظ‌شده (جعبه ۴ و ۵)</div>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-lg font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                {toPersianDigits(masteredPct)}٪
              </span>
              <span className="text-xs text-[#516B7E] dark:text-[#9AC0DC] tabular-nums">
                ({toPersianDigits(stats.masteredCount)}/{toPersianDigits(stats.total)})
              </span>
            </div>
          </div>
        </section>
      )}

      {/* ===================== MODE 1: LIBRARY & LEARN ===================== */}
      {mode === 'library' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <section className="kr-glass rounded-2xl p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              {/* Importance Tabs */}
              <div
                role="tablist"
                aria-label="فیلتر اهمیت فرمول"
                className="kr-tab-rail items-center gap-x-1 border-b border-[#D5E3EE] dark:border-[#244766] md:border-b-0"
              >
                {(
                  [
                    {id: 'all', label: `همه (${toPersianDigits(stats.total)})`},
                    {id: 'critical', label: `طلایی (${toPersianDigits(stats.criticalCount)})`},
                    {id: 'high', label: `مهم (${toPersianDigits(stats.highCount)})`},
                    {id: 'medium', label: `مکمل (${toPersianDigits(stats.mediumCount)})`},
                  ] as Array<{id: FormulaImportanceFilter; label: string}>
                ).map((tab) => {
                  const active = selectedImportance === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedImportance(tab.id)}
                      className={`px-3 py-2 min-h-[44px] text-sm sm:text-xs font-medium text-center sm:text-right whitespace-nowrap border-b-2 transition-colors ${
                        active
                          ? 'border-[#0066D6] dark:border-[#64B5FF] text-[#102B42] dark:text-[#E6EDF3] font-bold'
                          : 'border-transparent text-[#516B7E] dark:text-[#9AC0DC] hover:text-[#102B42] dark:hover:text-[#E6EDF3]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Search */}
              <div className="relative w-full md:w-72 shrink-0">
                <Search className="w-4 h-4 text-[#516B7E] dark:text-[#9AC0DC] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="جستجو در نام، پارامتر یا مبحث..."
                  aria-label="جستجو در فرمول‌ها"
                  className="w-full rounded-xl border border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] pr-9 pl-3 min-h-[44px] text-base sm:text-xs text-[#102B42] dark:text-[#E6EDF3] placeholder:text-[#6E889D] dark:placeholder:text-[#7DA4C4] focus:outline-none focus:border-[#0066D6] dark:focus:border-[#64B5FF]"
                />
              </div>
            </div>

            {/* Subject Pills + Status Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2.5 border-t border-[#EEF4F7] dark:border-[#1E3952]">
              <div className="kr-tab-rail sm:flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedSubject('all')}
                  className={`px-3 py-2 min-h-[44px] text-sm sm:text-xs font-medium rounded-xl transition-colors whitespace-nowrap ${
                    selectedSubject === 'all'
                      ? 'bg-[#E5F2FF] dark:bg-[#173B59] text-[#0066D6] dark:text-[#64B5FF] font-semibold'
                      : 'text-[#516B7E] dark:text-[#9AC0DC] hover:text-[#102B42] dark:hover:text-[#E6EDF3] hover:bg-[#F8FAFC] dark:hover:bg-[#173B59]'
                  }`}
                >
                  همه دروس
                </button>
                {FORMULA_SUBJECTS.map((subId) => {
                  const meta = SUBJECT_MAP[subId];
                  const active = selectedSubject === subId;
                  return (
                    <button
                      key={subId}
                      type="button"
                      onClick={() => setSelectedSubject(subId)}
                      className={`px-3 py-2 min-h-[44px] text-sm sm:text-xs font-medium rounded-xl transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#E5F2FF] dark:bg-[#173B59] text-[#0066D6] dark:text-[#64B5FF] font-semibold'
                          : 'text-[#516B7E] dark:text-[#9AC0DC] hover:text-[#102B42] dark:hover:text-[#E6EDF3] hover:bg-[#F8FAFC] dark:hover:bg-[#173B59]'
                      }`}
                    >
                      <span
                        className={`inline-block w-2 h-2 rounded-full ml-1.5 align-middle ${SUBJECT_DOT_CLASS[subId]}`}
                      />
                      {meta.shortName}
                    </button>
                  );
                })}
              </div>

              <select
                aria-label="فیلتر وضعیت یادگیری"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as FormulaStatusFilter)}
                className="rounded-xl border border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] px-3 min-h-[44px] text-base sm:text-xs text-[#102B42] dark:text-[#E6EDF3] shrink-0 focus:outline-none focus:border-[#0066D6] dark:focus:border-[#64B5FF]"
              >
                <option value="all">همه وضعیت‌ها</option>
                <option value="due">نیاز به مرور امروز ({toPersianDigits(stats.dueCount)})</option>
                <option value="new">جدید ({toPersianDigits(stats.newCount)})</option>
                <option value="learning">در حال تثبیت ({toPersianDigits(stats.learningCount)})</option>
                <option value="mastered">حفظ‌شده ({toPersianDigits(stats.masteredCount)})</option>
              </select>
            </div>
          </section>

          {/* Count + Quick CTA */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">
            <span className="tabular-nums">
              نمایش {toPersianDigits(filtered.length)} فرمول از {toPersianDigits(stats.total)}
            </span>
            <div className="flex items-center gap-3">
              {(selectedImportance !== 'all' ||
                selectedSubject !== 'all' ||
                selectedStatus !== 'all' ||
                query.trim() !== '') && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center min-h-[44px] text-[#0066D6] dark:text-[#64B5FF] font-semibold hover:underline"
                >
                  پاک کردن فیلترها
                </button>
              )}
              <button
                type="button"
                onClick={handleEnterFlashcards}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-[#0066D6] dark:text-[#64B5FF] font-semibold hover:underline"
              >
                <Sparkles className="w-3.5 h-3.5" />
                شروع فلش‌کارت
              </button>
            </div>
          </div>

          {/* Empty State */}
          {filtered.length === 0 ? (
            <div className="kr-glass rounded-2xl p-8 text-center space-y-3">
              <p className="text-base sm:text-sm text-[#516B7E] dark:text-[#9AC0DC]">فرمولی با این فیلترها پیدا نشد.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl bg-[#0066D6] dark:bg-[#1D67A0] px-4 py-2 min-h-[44px] text-sm font-semibold text-white hover:bg-[#02458F] dark:hover:bg-[#02458F]"
              >
                نمایش همه فرمول‌ها
              </button>
            </div>
          ) : (
            <ResultsPage key={JSON.stringify([selectedSubject,selectedImportance,selectedStatus,query])} items={filtered} size={6}>
              {(item) => {
                const subj = SUBJECT_MAP[item.subject];
                const imp = FORMULA_IMPORTANCE_META[item.importance];
                const state = formulaProgress[item.id];
                const statusKey = getFormulaStatus(state, now);
                const statusLabel = STATUS_LABELS[statusKey];
                const isExpanded = Boolean(expandedIds[item.id]);

                return (
                  <article
                    key={item.id}
                    className="kr-glass rounded-2xl overflow-hidden"
                  >
                    <div className="p-4 sm:p-5 space-y-3.5">
                      {/* Meta Line */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`font-semibold ${SUBJECT_TEXT_CLASS[item.subject]}`}>
                            {subj.shortName}
                          </span>
                          <span className="text-[#CBD5E1] dark:text-[#395570]" aria-hidden="true">·</span>
                          <span className="text-[#516B7E] dark:text-[#9AC0DC]">{item.category}</span>
                          <span className="text-[#CBD5E1] dark:text-[#395570]" aria-hidden="true">·</span>
                          <span className={`font-bold ${FORMULA_IMPORTANCE_TEXT_CLASS[item.importance]}`}>
                            {imp.shortLabel}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 tabular-nums">
                          <span className="text-[#516B7E] dark:text-[#9AC0DC]">
                            {toPersianDigits(item.seenYears.length)} سال
                          </span>
                          <span className={`font-semibold ${FORMULA_STATUS_TEXT_CLASS[statusKey]}`}>
                            {state?.box ? `جعبه ${toPersianDigits(state.box)} · ` : ''}
                            {statusLabel}
                          </span>
                        </div>
                      </div>

                      {/* Title */}
                      <h3 className="text-[17px] sm:text-base font-bold text-[#102B42] dark:text-[#E6EDF3] leading-7">
                        <RichText text={item.title} />
                      </h3>

                      {/* Display KaTeX Formula Box */}
                      <div
                        dir="ltr"
                        className="rounded-xl border border-[#D5E3EE] dark:border-[#244766] bg-[#F8FAFC] dark:bg-[#0D2235] px-2.5 sm:px-3 py-3.5 overflow-x-auto text-[13px] sm:text-base"
                      >
                        <MathExpr expr={item.latex} display />
                      </div>

                      {/* Simple intuition teaser */}
                      <p className="text-base sm:text-sm leading-7 text-[#173B59] dark:text-[#CFE1EE]">
                        <RichText text={item.eli5} />
                      </p>

                      {/* Action Footer */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => toggleExpand(item.id)}
                          aria-expanded={isExpanded}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] px-3.5 min-h-[44px] text-sm sm:text-xs font-semibold text-[#102B42] dark:text-[#E6EDF3] hover:bg-[#F8FAFC] dark:hover:bg-[#173B59] transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-[#516B7E] dark:text-[#9AC0DC]" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-[#516B7E] dark:text-[#9AC0DC]" />
                          )}
                          {isExpanded ? 'بستن جزئیات' : 'پارامترها و روش حفظ'}
                        </button>

                        <button
                          type="button"
                          onClick={() => onStartQuiz(item.subject, item.subtopicId)}
                          className="inline-flex items-center gap-1.5 text-sm sm:text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF] hover:underline min-h-[44px]"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          تمرین تست
                        </button>
                      </div>
                    </div>

                    {/* Expanded Learning & Memorization Panel */}
                    {isExpanded && (
                      <div className="border-t border-[#D5E3EE] dark:border-[#244766] bg-[#F8FAFC] dark:bg-[#13314B] p-4 sm:p-5 space-y-4">
                        {/* Parameter Breakdown */}
                        <div className="space-y-2.5">
                          <h4 className="text-sm font-bold text-[#102B42] dark:text-[#E6EDF3]">
                            توضیح ساده پارامترهای فرمول
                          </h4>
                          <div className="rounded-xl border border-[#D5E3EE] dark:border-[#244766] bg-white dark:bg-[#102B42] divide-y divide-[#EEF4F7] dark:divide-[#1E3952]">
                            {item.parameters.map((p, idx) => (
                              <div
                                key={`${item.id}-p-${idx}`}
                                className="p-3 sm:px-4 sm:py-2.5 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4"
                              >
                                <div className="flex items-center justify-between sm:justify-start gap-2.5 sm:w-44 shrink-0">
                                  <span
                                    dir="ltr"
                                    className="rounded bg-[#F2F6FA] dark:bg-[#173B59] px-2 py-0.5 text-sm text-[#102B42] dark:text-[#E6EDF3] font-semibold"
                                  >
                                    <MathExpr expr={p.symbol} />
                                  </span>
                                  {p.unit && (
                                    <span dir="ltr" className="font-mono text-xs text-[#516B7E] dark:text-[#9AC0DC]">
                                      {p.unit}
                                    </span>
                                  )}
                                </div>
                                <div className="text-sm leading-6 text-[#173B59] dark:text-[#CFE1EE] flex-1">
                                  <strong className="text-[#102B42] dark:text-[#E6EDF3] font-semibold">{p.name}:</strong>{' '}
                                  <RichText text={p.plainMeaning} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Memory Hook & Trap */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="rounded-xl border border-[#0066D6]/20 dark:border-[#64B5FF]/25 bg-[#E5F2FF] dark:bg-[#173B59] p-3.5 space-y-1">
                            <div className="text-xs font-bold text-[#0066D6] dark:text-[#64B5FF]">رمز حفظ کردن (۲ ثانیه‌ای)</div>
                            <p className="text-sm leading-7 text-[#102B42] dark:text-[#E5F2FF]">
                              <RichText text={item.memoryHook} />
                            </p>
                          </div>
                          <div className="rounded-md border border-[#FFCF60] dark:border-[#805D23] bg-[#FFF5DF] dark:bg-[#45351C] p-3.5 space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#98500E] dark:text-[#FFD78B]">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              تله طراح
                            </div>
                            <p className="text-sm leading-7 text-[#7A400B] dark:text-[#FFE09E]">
                              <RichText text={item.trap} />
                            </p>
                          </div>
                        </div>

                        {/* Quick Worked Example */}
                        {item.quickExample && (
                          <div className="rounded-md border border-[#D5E3EE] dark:border-[#244766] bg-white dark:bg-[#102B42] p-3.5 space-y-1">
                            <div className="text-xs font-bold text-[#516B7E] dark:text-[#9AC0DC]">مثال سریع کنکوری</div>
                            <p className="text-sm leading-7 text-[#102B42] dark:text-[#E6EDF3]">
                              <RichText text={item.quickExample} />
                            </p>
                          </div>
                        )}

                        {/* Years Seen */}
                        <div className="text-xs text-[#516B7E] dark:text-[#9AC0DC] flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-[#516B7E] dark:text-[#9AC0DC]">سال‌های دیده‌شده:</span>
                          <span className="tabular-nums leading-6">
                            {item.seenYears.map((y) => toPersianDigits(y)).join('، ')}
                          </span>
                        </div>

                        {/* Inline Leitner Rating */}
                        <div className="pt-2 border-t border-[#D5E3EE] dark:border-[#244766] space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#516B7E] dark:text-[#9AC0DC]">
                            <span className="font-semibold">چقدر این فرمول رو حفظی؟</span>
                            {state && (
                              <span className="tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
                                مرور بعدی: {toPersianDigits(formatNextReviewLabel(state, now))}
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {RATING_OPTIONS.map((opt) => (
                              <button
                                key={opt.rating}
                                type="button"
                                onClick={() => onReviewFormula(item.id, opt.rating)}
                                className={`rounded-md border px-2.5 py-2 min-h-[44px] text-center transition-colors ${opt.bg} ${opt.border} ${opt.text}`}
                              >
                                <div className="text-sm sm:text-xs font-bold">{opt.label}</div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              }}
          </ResultsPage>
          )}
        </div>
      )}

      {/* ===================== MODE 2: LEITNER FLASHCARD TRAINER ===================== */}
      {mode === 'flashcards' && (
        <div className="space-y-4">
          {/* Compact 5-Box Leitner Progress Bar */}
          <section className="kr-glass rounded-2xl p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#102B42] dark:text-[#E6EDF3]">
                جعبه لایتنر فرمول‌ها <span className="font-normal text-[#516B7E] dark:text-[#9AC0DC]">(تکرار هوشمند)</span>
              </h3>
              {Object.keys(formulaProgress).length > 0 && !confirmReset && (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="min-h-[44px] px-2 text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC] hover:text-rose-700 dark:hover:text-rose-300 transition-colors"
                >
                  ریست پیشرفت
                </button>
              )}
              {confirmReset && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-rose-700 dark:text-rose-300 font-semibold">مطمئنی؟</span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetFormulaProgress();
                      setConfirmReset(false);
                      const rebuilt = buildMemorizationDeck(
                        KONKOOR_FORMULAS,
                        {},
                        deckScope,
                        deckSubject,
                        Date.now(),
                      );
                      setDeckIds(rebuilt.map((item) => item.id));
                      setDeckIndex(0);
                      setRevealed(false);
                      setShowHint(false);
                      setSessionReviewed(0);
                    }}
                    className="rounded-xl bg-[#B91C1C] text-white px-3 min-h-[44px] font-semibold"
                  >
                    بله، پاک کن
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-xl border border-[#C5D6E0] dark:border-[#395570] px-3 min-h-[44px] text-[#516B7E] dark:text-[#9AC0DC]"
                  >
                    انصراف
                  </button>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#D5E3EE] dark:border-[#244766] bg-[#D5E3EE]/70 dark:bg-[#244766]/70 overflow-hidden grid grid-cols-3 sm:grid-cols-6 gap-px">
              {[
                {idx: 0, label: 'جدید', sub: 'شروع نشده', bar: '#64748B', textClass: 'text-[#475569] dark:text-[#CBD5E1]'},
                {idx: 1, label: 'جعبه ۱', sub: 'امروز', bar: '#DC2626', textClass: 'text-rose-700 dark:text-rose-300'},
                {idx: 2, label: 'جعبه ۲', sub: `${toPersianDigits(LEITNER_INTERVAL_DAYS[2])} روز`, bar: '#D97706', textClass: 'text-[#98500E] dark:text-[#FFD78B]'},
                {idx: 3, label: 'جعبه ۳', sub: `${toPersianDigits(LEITNER_INTERVAL_DAYS[3])} روز`, bar: '#B45309', textClass: 'text-[#98500E] dark:text-[#FCD34D]'},
                {idx: 4, label: 'جعبه ۴', sub: `${toPersianDigits(LEITNER_INTERVAL_DAYS[4])} روز`, bar: '#0066D6', textClass: 'text-[#0066D6] dark:text-[#64B5FF]'},
                {idx: 5, label: 'جعبه ۵', sub: `${toPersianDigits(LEITNER_INTERVAL_DAYS[5])} روز`, bar: '#15803D', textClass: 'text-emerald-700 dark:text-emerald-300'},
              ].map((b) => {
                const count = stats.boxCounts[b.idx];
                return (
                  <div
                    key={b.idx}
                    className="bg-white dark:bg-[#102B42] px-2 py-2 sm:py-2.5 text-center"
                    style={count > 0 ? {boxShadow: `inset 0 2px 0 0 ${b.bar}`} : undefined}
                  >
                    <div className="text-[11px] font-semibold text-[#516B7E] dark:text-[#9AC0DC]">{b.label}</div>
                    <div
                      className={`text-lg font-bold tabular-nums leading-7 ${
                        count > 0 ? b.textClass : 'text-[#94A3B8] dark:text-[#5B7B99]'
                      }`}
                    >
                      {toPersianDigits(count)} <span className="text-[11px] font-normal">عدد</span>
                    </div>
                    <div className="text-[11px] text-[#6E889D] dark:text-[#7DA4C4]">{b.sub}</div>
                  </div>
                );
              })}
            </div>

            {/* Deck Scope Picker */}
            <div className="pt-2 border-t border-[#EEF4F7] dark:border-[#1E3952] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="kr-tab-rail sm:flex-wrap gap-1.5">
                {(
                  [
                    {id: 'due', label: 'اولویت‌دار'},
                    {id: 'critical', label: 'فقط طلایی‌ها'},
                    {id: 'new', label: 'فرمول‌های جدید'},
                    {id: 'subject', label: 'یک درس خاص'},
                    {id: 'all', label: 'همه'},
                  ] as Array<{id: FormulaDeckScope; label: string}>
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => startDeck(s.id, deckSubject)}
                    className={`px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      deckScope === s.id
                        ? 'bg-[#0066D6] dark:bg-[#1D67A0] text-white font-semibold'
                        : 'bg-[#F2F6FA] dark:bg-[#173B59] text-[#516B7E] dark:text-[#9AC0DC] hover:text-[#102B42] dark:hover:text-[#E6EDF3]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {deckScope === 'subject' && (
                <select
                  aria-label="انتخاب درس برای فلش‌کارت"
                  value={deckSubject}
                  onChange={(e) => startDeck('subject', e.target.value as FormulaSubjectFilter)}
                  className="rounded-xl border border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] px-3 min-h-[44px] text-base sm:text-xs text-[#102B42] dark:text-[#E6EDF3]"
                >
                  {FORMULA_SUBJECTS.map((id) => (
                    <option key={id} value={id}>
                      {SUBJECT_MAP[id].name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </section>

          {/* Active Flashcard OR Completion Screen */}
          {activeCard ? (
            <section className="kr-glass rounded-2xl p-4 sm:p-6 space-y-4 max-w-3xl mx-auto">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] tabular-nums">
                  <span>
                    کارت {toPersianDigits(deckIndex + 1)} از {toPersianDigits(deckIds.length)}
                  </span>
                  <span>مرورشده در این نشست: {toPersianDigits(sessionReviewed)}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#F2F6FA] dark:bg-[#173B59] overflow-hidden">
                  <div
                    className="h-full bg-[#0066D6] dark:bg-[#64B5FF] transition-transform"
                    style={{
                      width: `${Math.min(100, Math.round((deckIndex / Math.max(1, deckIds.length)) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              {/* Card Meta */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                <div className="flex items-center gap-2">
                  <span className={`font-semibold ${SUBJECT_TEXT_CLASS[activeCard.subject]}`}>
                    {SUBJECT_MAP[activeCard.subject].shortName}
                  </span>
                  <span className="text-[#CBD5E1] dark:text-[#395570]">·</span>
                  <span className="text-[#516B7E] dark:text-[#9AC0DC]">{activeCard.category}</span>
                  <span className="text-[#CBD5E1] dark:text-[#395570]">·</span>
                  <span className={`font-bold ${FORMULA_IMPORTANCE_TEXT_CLASS[activeCard.importance]}`}>
                    {FORMULA_IMPORTANCE_META[activeCard.importance].shortLabel}
                  </span>
                </div>
                <span className="text-[#516B7E] dark:text-[#9AC0DC] tabular-nums">
                  تکرار در {toPersianDigits(activeCard.seenYears.length)} سال
                </span>
              </div>

              {/* Question Prompt */}
              <div className="space-y-2.5 text-center sm:text-right py-2">
                <div className="text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                  سعی کن قبل از باز کردن جواب، فرمول را در ذهنت بسازی:
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#102B42] dark:text-[#E6EDF3] leading-9">
                  <RichText text={activeCard.title} />
                </h3>
                <p className="text-[15px] leading-7 text-[#516B7E] dark:text-[#9AC0DC]">
                  <RichText text={activeCard.eli5} />
                </p>
              </div>

              {/* Optional Hint Before Reveal */}
              {!revealed && (
                <div className="space-y-3">
                  {showHint && (
                    <div className="rounded-md border border-[#D5E3EE] dark:border-[#244766] bg-[#F8FAFC] dark:bg-[#13314B] p-3.5 space-y-2">
                      <div className="text-xs font-bold text-[#516B7E] dark:text-[#9AC0DC]">
                        راهنما: پارامترهایی که در این فرمول هستند
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {activeCard.parameters.map((p, idx) => (
                          <span
                            key={`hint-${idx}`}
                            className="inline-flex items-center gap-1.5 rounded border border-[#D5E3EE] dark:border-[#244766] bg-white dark:bg-[#102B42] px-2.5 py-1 text-sm text-[#102B42] dark:text-[#E6EDF3]"
                          >
                            <span dir="ltr"><MathExpr expr={p.symbol} /></span>
                            <span className="text-xs text-[#516B7E] dark:text-[#9AC0DC]">({p.name})</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setRevealed(true)}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-[#0066D6] dark:bg-[#1D67A0] px-5 min-h-[50px] text-base font-semibold text-white hover:bg-[#02458F] dark:hover:bg-[#02458F] transition-colors"
                    >
                      <Eye className="w-5 h-5" />
                      نمایش فرمول و پاسخ
                    </button>
                    {!showHint && (
                      <button
                        type="button"
                        onClick={() => setShowHint(true)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] px-4 min-h-[48px] text-sm font-semibold text-[#516B7E] dark:text-[#9AC0DC] hover:bg-[#F8FAFC] dark:hover:bg-[#173B59] transition-colors"
                      >
                        <HelpCircle className="w-4 h-4" />
                        راهنمای پارامترها
                      </button>
                    )}
                  </div>
                  <p className="hidden sm:block text-center text-xs text-[#6E889D] dark:text-[#7DA4C4]">
                    میانبر صفحه‌کلید: کلید Space برای نمایش پاسخ، کلیدهای ۱ تا ۴ برای امتیازدهی
                  </p>
                </div>
              )}

              {/* Revealed Answer + Leitner Rating Buttons */}
              {revealed && (
                <div className="space-y-4 pt-3 border-t border-[#D5E3EE] dark:border-[#244766]">
                  <div
                    dir="ltr"
                    className="rounded-md border border-[#0066D6] dark:border-[#64B5FF]/30 bg-[#E5F2FF] dark:bg-[#173B59] px-2.5 sm:px-4 py-4 sm:py-5 overflow-x-auto text-[12.5px] sm:text-lg"
                  >
                    <MathExpr expr={activeCard.latex} display />
                  </div>

                  {/* Parameter list */}
                  <div className="rounded-md border border-[#D5E3EE] dark:border-[#244766] bg-[#F8FAFC] dark:bg-[#13314B] divide-y divide-[#D5E3EE] dark:divide-[#244766]">
                    {activeCard.parameters.map((p, idx) => (
                      <div
                        key={`rev-p-${idx}`}
                        className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-sm"
                      >
                        <span dir="ltr" className="font-semibold text-[#102B42] dark:text-[#E6EDF3] sm:w-36 shrink-0">
                          <MathExpr expr={p.symbol} />
                        </span>
                        <span className="text-[#173B59] dark:text-[#CFE1EE]">
                          <strong className="text-[#102B42] dark:text-[#E6EDF3]">{p.name}:</strong>{' '}
                          <RichText text={p.plainMeaning} />
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl border border-[#0066D6]/20 dark:border-[#64B5FF]/25 bg-[#E5F2FF] dark:bg-[#173B59] p-3">
                      <div className="text-xs font-bold text-[#0066D6] dark:text-[#64B5FF] mb-1">رمز حفظ کردن</div>
                      <RichText text={activeCard.memoryHook} />
                    </div>
                    <div className="rounded-xl border border-[#FFCF60] dark:border-[#805D23] bg-[#FFF5DF] dark:bg-[#45351C] p-3">
                      <div className="text-xs font-bold text-[#98500E] dark:text-[#FFD78B] mb-1">تله طراح</div>
                      <RichText text={activeCard.trap} />
                    </div>
                  </div>

                  {activeCard.quickExample && (
                    <div className="rounded-md border border-[#D5E3EE] dark:border-[#244766] bg-white dark:bg-[#102B42] p-3 text-sm">
                      <div className="text-xs font-bold text-[#516B7E] dark:text-[#9AC0DC] mb-1">مثال سریع</div>
                      <RichText text={activeCard.quickExample} />
                    </div>
                  )}

                  {/* Rating Buttons */}
                  <div className="space-y-2 pt-2">
                    <div className="text-sm font-bold text-[#102B42] dark:text-[#E6EDF3] text-center sm:text-right">
                      چقدر راحت یادت آمد؟
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {RATING_OPTIONS.map((opt, idx) => (
                        <button
                          key={opt.rating}
                          type="button"
                          onClick={() => handleRateCard(opt.rating)}
                          className={`rounded-lg border px-3 py-3 min-h-[60px] text-center transition-colors ${opt.bg} ${opt.border} ${opt.text}`}
                        >
                          <div className="text-sm font-bold">{opt.label}</div>
                          <div className="text-xs opacity-85 mt-0.5 tabular-nums">
                            {opt.sub} ({toPersianDigits(idx + 1)})
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>
          ) : (
            <section className="rounded-lg border border-[#D5E3EE] dark:border-[#244766] bg-white dark:bg-[#102B42] p-8 text-center space-y-4 max-w-xl mx-auto">
              <CheckCircle2 className="w-10 h-10 text-emerald-700 dark:text-emerald-300 mx-auto" />
              <div className="space-y-1.5">
                <h3 className="text-xl font-bold text-[#102B42] dark:text-[#E6EDF3]">عالی! این دسته مرور شد</h3>
                <p className="text-[15px] text-[#516B7E] dark:text-[#9AC0DC]">
                  {sessionReviewed > 0
                    ? `در این نشست ${toPersianDigits(sessionReviewed)} فرمول را مرور کردی و زمان مرور بعدی‌شان ثبت شد.`
                    : 'هم‌اکنون فرمول معوقی در این دسته نیست. می‌توانی دسته دیگری انتخاب کنی.'}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => startDeck('critical')}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0066D6] dark:bg-[#1D67A0] px-5 min-h-[46px] text-sm font-semibold text-white hover:bg-[#02458F] dark:hover:bg-[#02458F]"
                >
                  <RotateCcw className="w-4 h-4" />
                  مرور دوباره طلایی‌ها
                </button>
                <button
                  type="button"
                  onClick={() => setMode('library')}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] px-5 min-h-[46px] text-sm font-semibold text-[#102B42] dark:text-[#E6EDF3] hover:bg-[#F8FAFC] dark:hover:bg-[#173B59]"
                >
                  بازگشت به کتابخانه
                </button>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
