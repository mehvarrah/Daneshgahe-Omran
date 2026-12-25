import {useMemo, useState} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  KONKOOR_SHORTCUTS,
  QUICK_APPROXIMATIONS,
  QUICK_UNIT_CONVERSIONS,
  SHORTCUT_CATEGORIES,
  SHORTCUT_KINDS,
} from '../../data/konkoor_reverse/shortcuts';
import {
  computeShortcutStats,
  filterShortcuts,
} from '../../lib/konkoor_reverse/shortcuts_filter';
import {toPersianDigits} from '../../lib/konkoor_reverse/scoring';
import {MathExpr, RichText} from './RichText';
import type {
  ShortcutCategory,
  ShortcutKind,
  SubjectId,
} from '../../contracts/konkoor_reverse';

interface ShortcutsViewProps {
  masteredIds: string[];
  onToggleMastered: (shortcutId: string) => void;
  onStartSubtopicQuiz: (subject: SubjectId, subtopicId: string) => void;
}

const KIND_META: Record<
  ShortcutKind,
  {label: string; textClass: string}
> = {
  trick: {
    label: 'راه سریع',
    textClass: 'text-[#0066D6] dark:text-[#64B5FF]',
  },
  formula: {
    label: 'فرمول طلایی',
    textClass: 'text-emerald-700 dark:text-emerald-300',
  },
  trap: {
    label: 'تله طراح',
    textClass: 'text-rose-700 dark:text-rose-300',
  },
  conversion: {
    label: 'تقریب و واحد',
    textClass: 'text-[#98500E] dark:text-[#FFD78B]',
  },
};

const FREQ_LABEL: Record<'her-sal' | 'por-tekrar' | 'zaman-saz', string> = {
  'her-sal': 'هر ساله',
  'por-tekrar': 'پرتکرار',
  'zaman-saz': 'زمان‌ساز',
};

const CATEGORY_MAP = Object.fromEntries(
  SHORTCUT_CATEGORIES.map((c) => [c.id, c]),
) as Record<ShortcutCategory, (typeof SHORTCUT_CATEGORIES)[number]>;

export function ShortcutsView({
  masteredIds,
  onToggleMastered,
  onStartSubtopicQuiz,
}: ShortcutsViewProps) {
  const [activeCategory, setActiveCategory] = useState<ShortcutCategory | 'all'>('all');
  const [activeKind, setActiveKind] = useState<ShortcutKind | 'all'>('all');
  const [query, setQuery] = useState('');
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [showRefSheet, setShowRefSheet] = useState(true);

  const masteredSet = useMemo(() => new Set(masteredIds), [masteredIds]);
  const stats = useMemo(
    () => computeShortcutStats(KONKOOR_SHORTCUTS, masteredSet),
    [masteredSet],
  );
  const filtered = useMemo(
    () =>
      filterShortcuts(
        KONKOOR_SHORTCUTS,
        {
          category: activeCategory,
          kind: activeKind,
          query,
          onlyUnmastered,
        },
        masteredSet,
      ),
    [activeCategory, activeKind, query, onlyUnmastered, masteredSet],
  );

  const masteryPct = stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0;
  const approxMinutesSaved = Math.round(stats.totalSecondsSaved / 60);

  const handleResetFilters = () => {
    setActiveCategory('all');
    setActiveKind('all');
    setQuery('');
    setOnlyUnmastered(false);
  };

  const hasActiveFilters =
    activeCategory !== 'all' ||
    activeKind !== 'all' ||
    query.trim() !== '' ||
    onlyUnmastered;

  return (
    <div className="space-y-6">
      {/* Operational Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-[26px] font-bold text-[#102B42] dark:text-[#E6EDF3] leading-9">
            نکات کنکوری و راه‌های سریع
          </h1>
          <p className="text-[15px] sm:text-sm text-[#516B7E] dark:text-[#9AC0DC] leading-7 max-w-2xl">
            تکنیک‌های حذف گزینه، محاسبات ذهنی بدون ماشین‌حساب، تبدیل واحدها و فرمول‌های پرتکرار ۶ درس. روی مواردی که حفظ شد «بلدم» بزن تا مرور شب آزمون ساده بماند.
          </p>
        </div>
      </div>

      {/* Hairline 3-Cell Summary Strip */}
      <section className="rounded-lg border border-[#D5E3EE] dark:border-[#244766] bg-[#E6EFF4] dark:bg-[#1E3A56] overflow-hidden grid grid-cols-3 gap-px">
        <div className="bg-white dark:bg-[#102B42] px-3 py-4 sm:p-4">
          <div className="text-xs sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">کل میانبرها</div>
          <div className="text-xl font-bold text-[#102B42] dark:text-[#E6EDF3] tabular-nums mt-1">
            {toPersianDigits(stats.total)}
          </div>
        </div>
        <div className="bg-white dark:bg-[#102B42] px-3 py-4 sm:p-4">
          <div className="text-xs sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">حفظ‌شده</div>
          <div className="flex flex-wrap items-baseline gap-x-2 mt-1">
            <span className="text-xl font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
              {toPersianDigits(masteryPct)}٪
            </span>
            <span className="text-xs text-[#516B7E] dark:text-[#9AC0DC] tabular-nums">
              {toPersianDigits(stats.mastered)}/{toPersianDigits(stats.total)}
            </span>
          </div>
        </div>
        <div className="bg-white dark:bg-[#102B42] px-3 py-4 sm:p-4">
          <div className="text-xs sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">ذخیره زمان</div>
          <div className="text-xl font-bold text-[#98500E] dark:text-[#FFD78B] tabular-nums mt-1">
            {toPersianDigits(approxMinutesSaved)}
            <span className="text-xs font-medium text-[#516B7E] dark:text-[#9AC0DC] mr-1">دقیقه</span>
          </div>
        </div>
      </section>

      {/* Collapsible Exam-Room Reference Sheet */}
      <section className="rounded-lg border border-[#D5E3EE] dark:border-[#244766] bg-white dark:bg-[#102B42] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowRefSheet((v) => !v)}
          aria-expanded={showRefSheet}
          className="w-full px-4 sm:px-5 py-4 sm:py-3.5 min-h-[54px] flex items-center justify-between gap-3 text-right hover:bg-[#F8FAFC] dark:hover:bg-[#173B59] transition-colors"
        >
          <div className="flex items-center gap-2 text-[15px] sm:text-sm font-bold text-[#102B42] dark:text-[#E6EDF3]">
            <Calculator className="w-4 h-4 text-[#0066D6] dark:text-[#64B5FF] shrink-0" />
            <span>برگه تقریب‌های بدون ماشین‌حساب و تبدیل واحدها</span>
          </div>
          {showRefSheet ? (
            <ChevronUp className="w-5 h-5 sm:w-4 sm:h-4 text-[#516B7E] dark:text-[#9AC0DC] shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 sm:w-4 sm:h-4 text-[#516B7E] dark:text-[#9AC0DC] shrink-0" />
          )}
        </button>

        {showRefSheet && (
          <div className="px-4 sm:px-5 pb-5 pt-4 border-t border-[#D5E3EE] dark:border-[#244766] grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Approximations List */}
            <div className="lg:col-span-6 space-y-2">
              <h2 className="text-sm sm:text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
                ثابت‌ها و رادیکال‌های طلایی
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y divide-[#EEF4F7] dark:divide-[#1E3952] sm:divide-y-0 border-t border-[#D5E3EE] dark:border-[#244766]">
                {QUICK_APPROXIMATIONS.map((item) => (
                  <div
                    key={item.expr}
                    className="py-2.5 sm:py-2 sm:border-b sm:border-[#F1F5F9] flex items-center justify-between gap-2 text-sm sm:text-xs"
                  >
                    <div className="flex items-center gap-1.5 shrink-0" dir="ltr">
                      <span className="text-[#102B42] dark:text-[#E6EDF3] font-semibold">
                        <MathExpr expr={item.expr} />
                      </span>
                      <span className="text-[#0066D6] dark:text-[#64B5FF] font-bold tabular-nums">
                        ≈ {item.value}
                      </span>
                    </div>
                    <span className="text-xs text-[#516B7E] dark:text-[#9AC0DC] truncate text-left">
                      <RichText text={item.note} />
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Unit Conversions List */}
            <div className="lg:col-span-6 space-y-2">
              <h2 className="text-sm sm:text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
                تبدیل واحدهای پرتکرار
              </h2>
              <div className="divide-y divide-[#EEF4F7] dark:divide-[#1E3952] border-t border-[#D5E3EE] dark:border-[#244766]">
                {QUICK_UNIT_CONVERSIONS.map((u) => (
                  <div
                    key={u.from}
                    className="py-2.5 sm:py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm sm:text-xs"
                  >
                    <div className="flex items-center gap-1.5 flex-wrap shrink-0" dir="ltr">
                      <MathExpr expr={u.from} className="font-semibold text-[#102B42] dark:text-[#E6EDF3]" />
                      <span className="text-[#516B7E] dark:text-[#9AC0DC]">=</span>
                      <MathExpr expr={u.to} className="text-[#0066D6] dark:text-[#64B5FF] font-semibold" />
                    </div>
                    <div className="text-[13px] sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] leading-6 sm:leading-5">
                      <RichText text={u.tip} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Search & Underline Filter Controls */}
      <section className="rounded-lg border border-[#D5E3EE] dark:border-[#244766] bg-white dark:bg-[#102B42] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-end justify-between">
          <div className="flex-1 max-w-md space-y-1.5">
            <label
              htmlFor="shortcuts-search"
              className="block text-sm sm:text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC]"
            >
              جستجو در میانبرها
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#516B7E] dark:text-[#9AC0DC] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="shortcuts-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="مارشال، مختلط، کمانش، تحکیم، درصد..."
                className="w-full rounded-md border border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] pr-9 pl-3 min-h-[44px] sm:min-h-0 sm:py-2 text-base sm:text-sm text-[#102B42] dark:text-[#E6EDF3] placeholder:text-[#6E889D] dark:placeholder:text-[#7DA4C4] focus:border-[#0066D6] dark:focus:border-[#64B5FF] transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 rounded-md border border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] px-3.5 min-h-[44px] sm:min-h-0 sm:py-2 text-sm sm:text-xs font-medium text-[#102B42] dark:text-[#E6EDF3] cursor-pointer hover:bg-[#F8FAFC] dark:hover:bg-[#173B59] transition-colors">
              <input
                type="checkbox"
                checked={onlyUnmastered}
                onChange={(e) => setOnlyUnmastered(e.target.checked)}
                className="accent-[#0066D6] w-4 h-4"
              />
              فقط حفظ‌نشده‌ها ({toPersianDigits(stats.remaining)})
            </label>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] px-3.5 min-h-[44px] sm:min-h-0 sm:py-2 text-sm sm:text-xs font-medium text-[#516B7E] dark:text-[#9AC0DC] hover:bg-[#F2F6FA] dark:hover:bg-[#173B59] hover:text-[#102B42] dark:hover:text-[#E6EDF3] transition-colors"
              >
                <RefreshCw className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                پاک‌کردن فیلتر
              </button>
            )}
          </div>
        </div>

        {/* Category Underline Tabs */}
        <div
          className="flex flex-wrap items-center gap-1 border-b border-[#D5E3EE] dark:border-[#244766] pb-1 sm:pb-0"
          role="tablist"
          aria-label="فیلتر دسته‌بندی میانبرها"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-2 min-h-[42px] sm:min-h-0 text-sm sm:text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 -mb-px transition-colors ${
              activeCategory === 'all'
                ? 'border-[#0066D6] dark:border-[#64B5FF] text-[#0066D6] dark:text-[#64B5FF]'
                : 'border-transparent text-[#516B7E] dark:text-[#9AC0DC] hover:text-[#102B42] dark:hover:text-[#E6EDF3]'
            }`}
          >
            همه
          </button>
          {SHORTCUT_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-2 min-h-[42px] sm:min-h-0 text-sm sm:text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 -mb-px transition-colors ${
                  isActive
                    ? 'border-[#0066D6] dark:border-[#64B5FF] text-[#0066D6] dark:text-[#64B5FF]'
                    : 'border-transparent text-[#516B7E] dark:text-[#9AC0DC] hover:text-[#102B42] dark:hover:text-[#E6EDF3]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Kind Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm sm:text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[#516B7E] dark:text-[#9AC0DC] ml-1">نوع نکته:</span>
            <button
              type="button"
              onClick={() => setActiveKind('all')}
              className={`px-3 py-1.5 min-h-[38px] sm:min-h-0 sm:py-1 rounded-md font-medium transition-colors ${
                activeKind === 'all'
                  ? 'bg-[#E5F2FF] dark:bg-[#173B59] text-[#0066D6] dark:text-[#64B5FF]'
                  : 'text-[#516B7E] dark:text-[#9AC0DC] hover:bg-[#F2F6FA] dark:hover:bg-[#173B59] hover:text-[#102B42] dark:hover:text-[#E6EDF3]'
              }`}
            >
              همه
            </button>
            {SHORTCUT_KINDS.map((k) => {
              const isActive = activeKind === k.id;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setActiveKind(k.id)}
                  className={`px-3 py-1.5 min-h-[38px] sm:min-h-0 sm:py-1 rounded-md font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E5F2FF] dark:bg-[#173B59] text-[#0066D6] dark:text-[#64B5FF]'
                      : 'text-[#516B7E] dark:text-[#9AC0DC] hover:bg-[#F2F6FA] dark:hover:bg-[#173B59] hover:text-[#102B42] dark:hover:text-[#E6EDF3]'
                  }`}
                >
                  {k.label}
                </button>
              );
            })}
          </div>
          <span className="text-[#516B7E] dark:text-[#9AC0DC] tabular-nums">
            {toPersianDigits(filtered.length)} مورد
          </span>
        </div>
      </section>

      {/* Shortcuts Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-[#D5E3EE] dark:border-[#244766] bg-white dark:bg-[#102B42] p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-[#102B42] dark:text-[#E6EDF3]">
            هیچ میانبری با این فیلتر پیدا نشد.
          </p>
          <p className="text-xs text-[#516B7E] dark:text-[#9AC0DC]">
            عبارت جستجو را کوتاه‌تر کن یا فیلترها را به حالت «همه» برگردان.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0066D6] dark:bg-[#1D67A0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#02458F] dark:hover:bg-[#02458F] transition-colors"
          >
            نمایش همه میانبرها
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const cat = CATEGORY_MAP[item.category];
            const kind = KIND_META[item.kind];
            const isMastered = masteredSet.has(item.id);

            return (
              <article
                key={item.id}
                className={`scroll-mt-20 rounded-lg border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isMastered
                    ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40'
                    : 'border-[#D5E3EE] dark:border-[#244766] bg-white dark:bg-[#102B42] hover:border-[#C5D6E0] dark:hover:border-[#395570]'
                }`}
              >
                <div className="space-y-3">
                  {/* Metadata row */}
                  <div className="flex items-center justify-between gap-2 text-[13px] sm:text-xs">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-semibold" style={{color: cat.color}}>
                        {cat.label}
                      </span>
                      <span className={`font-medium inline-flex items-center gap-1 ${kind.textClass}`}>
                        {item.kind === 'trap' && <AlertTriangle className="w-3.5 h-3.5" />}
                        {kind.label}
                      </span>
                      <span className="text-[#516B7E] dark:text-[#9AC0DC]">{FREQ_LABEL[item.frequencyTag]}</span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-[#516B7E] dark:text-[#9AC0DC] tabular-nums shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                      {toPersianDigits(item.timeSavedSeconds)} ثانیه
                    </span>
                  </div>

                  {/* Title */}
                  <h2 className="text-[17px] sm:text-[15px] font-bold text-[#102B42] dark:text-[#E6EDF3] leading-7">
                    <RichText text={item.title} />
                  </h2>

                  {/* Core LaTeX Formula Band */}
                  {item.formula && (
                    <div dir="ltr" className="rounded-md bg-[#F8FAFC] dark:bg-[#13314B] px-3 py-2.5 overflow-x-auto text-[15px] sm:text-base">
                      <MathExpr expr={item.formula} display className="text-[#102B42] dark:text-[#E6EDF3]" />
                    </div>
                  )}

                  {/* Summary */}
                  <p className="text-[15px] sm:text-[13px] leading-7 text-[#516B7E] dark:text-[#9AC0DC]">
                    <RichText text={item.summary} />
                  </p>

                  {/* 1-line Worked Example */}
                  {item.example && (
                    <div className="rounded-md bg-[#F8FAFC] dark:bg-[#13314B] px-3.5 py-2.5 text-sm sm:text-xs leading-7 sm:leading-6 text-[#173B59] dark:text-[#CFE1EE]">
                      <span className="font-semibold text-[#102B42] dark:text-[#E6EDF3] ml-1.5">مثال:</span>
                      <RichText text={item.example} />
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="pt-3 border-t border-[#D5E3EE] dark:border-[#244766] flex flex-wrap items-center justify-between gap-2.5 text-sm sm:text-xs">
                  <span className="text-[13px] sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] leading-6 sm:leading-5">
                    <strong className="text-[#516B7E] dark:text-[#9AC0DC] font-semibold">کاربرد:</strong>{' '}
                    <RichText text={item.whenToUse} />
                  </span>

                  <div className="flex items-center gap-3 shrink-0 mr-auto">
                    {item.subtopicId && item.category !== 'general' && (
                      <button
                        type="button"
                        onClick={() =>
                          onStartSubtopicQuiz(item.category as SubjectId, item.subtopicId!)
                        }
                        className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-0 text-sm sm:text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF] hover:underline whitespace-nowrap"
                      >
                        تمرین سریع
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleMastered(item.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3.5 min-h-[42px] sm:min-h-0 sm:px-2.5 sm:py-1.5 text-sm sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                        isMastered
                          ? 'bg-[#15803D] text-white hover:bg-[#166534]'
                          : 'border border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] text-[#516B7E] dark:text-[#9AC0DC] hover:bg-[#F2F6FA] dark:hover:bg-[#173B59] hover:text-[#102B42] dark:hover:text-[#E6EDF3]'
                      }`}
                    >
                      <Check className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                      {isMastered ? 'حفظ شد' : 'بلدم'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
