import {useMemo, useState} from 'react';
import {ExternalLink, Search} from 'lucide-react';
import {ARCHIVE_BOOKLETS, SUBJECTS, SUBJECT_MAP} from '../../data/konkoor_reverse/exam_meta';
import {REPEATED_QUESTIONS} from '../../data/konkoor_reverse/repeated_questions';
import {computeRepeatedStats, filterRepeatedGroups} from '../../lib/konkoor_reverse/repeated_filter';
import {toPersianDigits} from '../../lib/konkoor_reverse/scoring';
import {MathExpr, RichText} from './RichText';
import {SUBJECT_TEXT_CLASS} from './theme_tokens';
import type {RepeatMatchType, SubjectId} from '../../contracts/konkoor_reverse';

const MATCH_TYPE_META: Record<
  RepeatMatchType,
  {label: string; shortLabel: string; colorClass: string; borderClass: string}
> = {
  exact: {
    label: 'تکرار عیناً (کلمه‌به‌کلمه)',
    shortLabel: 'عیناً',
    colorClass: 'text-emerald-700 dark:text-emerald-300',
    borderClass: 'border-emerald-600 dark:border-emerald-500',
  },
  'near-exact': {
    label: 'تقریباً عیناً (تغییر جزئی یا عدد)',
    shortLabel: 'تغییر جزئی',
    colorClass: 'text-[#98500E] dark:text-[#FFD78B]',
    borderClass: 'border-[#D97706] dark:border-[#F59E0B]',
  },
  template: {
    label: 'قالب تکراری طراحان',
    shortLabel: 'قالب تکراری',
    colorClass: 'text-[#0066D6] dark:text-[#64B5FF]',
    borderClass: 'border-[#0066D6] dark:border-[#64B5FF]',
  },
};

export function RepeatedQuestionsView() {
  const [selectedMatch, setSelectedMatch] = useState<RepeatMatchType | 'all'>('all');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');
  const [query, setQuery] = useState('');

  const bookletByYear = useMemo(
    () => new Map(ARCHIVE_BOOKLETS.map((b) => [b.year, b])),
    [],
  );

  const stats = useMemo(() => computeRepeatedStats(REPEATED_QUESTIONS), []);

  const filtered = useMemo(
    () =>
      filterRepeatedGroups(REPEATED_QUESTIONS, {
        subject: selectedSubject,
        matchType: selectedMatch,
        query,
      }),
    [selectedSubject, selectedMatch, query],
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <header className="space-y-1">
        <h2 className="text-xl sm:text-2xl font-bold text-[#102B42] dark:text-[#E6EDF3] tracking-tight leading-8 sm:leading-9">
          سؤالات تکراری ۱۲ دوره کنکور (۱۳۹۴ تا ۱۴۰۵)
        </h2>
        <p className="text-base sm:text-sm leading-7 text-[#516B7E] dark:text-[#9AC0DC]">
          نتیجه بررسی مستقیم هر ۱۲ دفترچه رسمی و تفکیک صادقانه بین تکرار عینی، تغییر عدد و قالب پرتکرار
        </p>
      </header>

      {/* Single-Strip Summary Bar */}
      <section
        aria-label="آمار سؤالات تکراری"
        className="kr-glass rounded-2xl bg-[#D5E3EE]/70 dark:bg-[#244766]/70 overflow-hidden grid grid-cols-2 lg:grid-cols-4 gap-px"
      >
        <div className="bg-white/95 dark:bg-[#102B42]/95 px-4 py-3.5">
          <div className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">تکرار عیناً</div>
          <div className="text-xl sm:text-lg font-bold text-emerald-700 dark:text-emerald-300 tabular-nums mt-1">
            {toPersianDigits(stats.exactCount)} گروه
          </div>
        </div>
        <div className="bg-white/95 dark:bg-[#102B42]/95 px-4 py-3.5">
          <div className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">تقریباً عیناً</div>
          <div className="text-xl sm:text-lg font-bold text-[#98500E] dark:text-[#FFD78B] tabular-nums mt-1">
            {toPersianDigits(stats.nearExactCount)} گروه
          </div>
        </div>
        <div className="bg-white/95 dark:bg-[#102B42]/95 px-4 py-3.5">
          <div className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">قالب تکراری</div>
          <div className="text-xl sm:text-lg font-bold text-[#0066D6] dark:text-[#64B5FF] tabular-nums mt-1">
            {toPersianDigits(stats.templateCount)} گروه
          </div>
        </div>
        <div className="bg-white/95 dark:bg-[#102B42]/95 px-4 py-3.5">
          <div className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">شماره سؤال ثابت</div>
          <div className="text-xl sm:text-lg font-bold text-[#102B42] dark:text-[#E6EDF3] tabular-nums mt-1">
            {toPersianDigits(stats.sameQuestionNumberCount)} مورد
          </div>
        </div>
      </section>

      {/* Filter Bar (Underline Tabs + Search) */}
      <section className="kr-glass rounded-2xl p-4 space-y-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Match Type Tabs */}
          <div
            role="tablist"
            aria-label="فیلتر نوع تکرار"
            className="kr-tab-rail items-center gap-x-1 border-b border-[#D5E3EE] dark:border-[#244766] md:border-b-0"
          >
            {(
              [
                {id: 'all', label: `همه (${toPersianDigits(stats.totalGroups)})`},
                {id: 'exact', label: `عیناً (${toPersianDigits(stats.exactCount)})`},
                {id: 'near-exact', label: `تغییر جزئی (${toPersianDigits(stats.nearExactCount)})`},
                {id: 'template', label: `قالب تکراری (${toPersianDigits(stats.templateCount)})`},
              ] as Array<{id: RepeatMatchType | 'all'; label: string}>
            ).map((tab) => {
              const active = selectedMatch === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedMatch(tab.id)}
                  className={`px-3 py-2 min-h-[44px] text-sm sm:text-xs font-medium text-center sm:text-right whitespace-nowrap shrink-0 border-b-2 transition-colors ${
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

          {/* Search Input */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#516B7E] dark:text-[#9AC0DC] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در سال، فرمول یا مبحث..."
              aria-label="جستجو در سؤالات تکراری"
              className="w-full rounded-xl border border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] pr-9 pl-3 min-h-[44px] text-base sm:text-xs text-[#102B42] dark:text-[#E6EDF3] placeholder:text-[#6E889D] dark:placeholder:text-[#7DA4C4] focus:outline-none focus:border-[#0066D6] dark:focus:border-[#64B5FF]"
            />
          </div>
        </div>

        {/* Subject Filter Tabs */}
        <div className="kr-tab-rail sm:flex-wrap items-center gap-1.5 pt-2.5 border-t border-[#EEF4F7] dark:border-[#1E3952]">
          <button
            type="button"
            onClick={() => setSelectedSubject('all')}
            className={`px-3 py-2 min-h-[44px] text-sm sm:text-xs font-medium whitespace-nowrap shrink-0 rounded-xl transition-colors ${
              selectedSubject === 'all'
                ? 'bg-[#E5F2FF] dark:bg-[#173B59] text-[#0066D6] dark:text-[#64B5FF] font-semibold'
                : 'text-[#516B7E] dark:text-[#9AC0DC] hover:text-[#102B42] dark:hover:text-[#E6EDF3] hover:bg-[#F8FAFC] dark:hover:bg-[#173B59]'
            }`}
          >
            همه درس‌ها
          </button>
          {SUBJECTS.map((subj) => {
            const active = selectedSubject === subj.id;
            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => setSelectedSubject(subj.id)}
                className={`px-3 py-2 min-h-[44px] text-sm sm:text-xs font-medium whitespace-nowrap shrink-0 rounded-xl transition-colors ${
                  active
                    ? 'bg-[#E5F2FF] dark:bg-[#173B59] text-[#0066D6] dark:text-[#64B5FF] font-semibold'
                    : 'text-[#516B7E] dark:text-[#9AC0DC] hover:text-[#102B42] dark:hover:text-[#E6EDF3] hover:bg-[#F8FAFC] dark:hover:bg-[#173B59]'
                }`}
              >
                {subj.shortName}
              </button>
            );
          })}
        </div>
      </section>

      {/* Results Count */}
      <div className="flex items-center justify-between text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">
        <span className="tabular-nums">
          نمایش {toPersianDigits(filtered.length)} گروه از {toPersianDigits(stats.totalGroups)} گروه
        </span>
        {(selectedMatch !== 'all' || selectedSubject !== 'all' || query.trim() !== '') && (
          <button
            type="button"
            onClick={() => {
              setSelectedMatch('all');
              setSelectedSubject('all');
              setQuery('');
            }}
            className="inline-flex items-center min-h-[44px] text-[#0066D6] dark:text-[#64B5FF] font-semibold hover:underline"
          >
            پاک کردن فیلترها
          </button>
        )}
      </div>

      {/* Repeated Question Groups */}
      {filtered.length === 0 ? (
        <div className="kr-glass rounded-2xl p-8 text-center text-base sm:text-sm text-[#516B7E] dark:text-[#9AC0DC]">
          موردی با این فیلتر پیدا نشد. عبارت جستجو یا درس را تغییر دهید.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((group) => {
            const subj = SUBJECT_MAP[group.subject];
            const meta = MATCH_TYPE_META[group.matchType];

            return (
              <article
                key={group.id}
                className="kr-glass rounded-2xl p-4 sm:p-5 space-y-4"
              >
                {/* Card Top Meta */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 pb-3 border-b border-[#D5E3EE] dark:border-[#244766]">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:text-xs">
                      <span className={`font-semibold ${SUBJECT_TEXT_CLASS[group.subject]}`}>
                        {subj.shortName}
                      </span>
                      <span className={`font-semibold ${meta.colorClass}`}>
                        {meta.label}
                      </span>
                      {group.sameQuestionNumber && (
                        <span className="text-[#516B7E] dark:text-[#9AC0DC]">
                          شماره سؤال ثابت
                        </span>
                      )}
                    </div>
                    <h3 className="text-[17px] sm:text-base font-bold text-[#102B42] dark:text-[#E6EDF3] leading-7">
                      <RichText text={group.title} />
                    </h3>
                    <p className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] leading-7 sm:leading-6">
                      <RichText text={group.shortComparison} />
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 shrink-0">
                    {group.occurrences.map((occ) => (
                      <span
                        key={`${group.id}-tag-${occ.year}-${occ.questionNumber}`}
                        className="text-xs font-semibold text-[#102B42] dark:text-[#E6EDF3] bg-[#F2F6FA] dark:bg-[#173B59] px-2.5 py-1 rounded-sm tabular-nums whitespace-nowrap"
                      >
                        {toPersianDigits(occ.year)} س{toPersianDigits(occ.questionNumber)}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Formula strip (optional) */}
                {group.formula && (
                  <div
                    dir="ltr"
                    className="bg-[#F8FAFC] dark:bg-[#13314B] border border-[#D5E3EE] dark:border-[#244766] rounded-md px-3 py-2.5 sm:px-4 overflow-x-auto text-center text-[15px] sm:text-base"
                  >
                    <MathExpr
                      expr={group.formula.replace(/^\$|\$$/g, '')}
                      display
                    />
                  </div>
                )}

                {/* Occurrences Comparison Rows (Hairline Divided) */}
                <div className="divide-y divide-[#EEF4F7] dark:divide-[#1E3952]">
                  {group.occurrences.map((occ) => {
                    const booklet = bookletByYear.get(occ.year);
                    return (
                      <div
                        key={`${group.id}-${occ.year}-${occ.questionNumber}`}
                        className="py-3.5 sm:py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3"
                      >
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:text-xs">
                            <span className="font-bold text-[#102B42] dark:text-[#E6EDF3] tabular-nums">
                              کنکور {toPersianDigits(occ.year)}، سوال {toPersianDigits(occ.questionNumber)}
                            </span>
                            {occ.verifiedAnswer && (
                              <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                                پاسخ: <RichText text={occ.verifiedAnswer} />
                              </span>
                            )}
                            {!occ.verifiedAnswer && occ.officialOption !== undefined && (
                              <span className="font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
                                کلید رسمی: گزینه {toPersianDigits(occ.officialOption)}
                              </span>
                            )}
                          </div>
                          <p
                            dir={occ.excerptLtr ? 'ltr' : 'rtl'}
                            className={`text-[15px] sm:text-[13px] leading-7 sm:leading-6 text-[#173B59] dark:text-[#CFE1EE] ${
                              occ.excerptLtr ? 'text-left font-mono' : 'text-right'
                            }`}
                          >
                            <RichText text={occ.excerpt} />
                          </p>
                          {occ.note && (
                            <p
                              dir={occ.excerptLtr ? 'ltr' : 'rtl'}
                              className={`text-[13px] sm:text-xs leading-6 sm:leading-5 text-[#516B7E] dark:text-[#9AC0DC] ${
                                occ.excerptLtr ? 'text-left' : 'text-right'
                              }`}
                            >
                              <RichText text={occ.note} />
                            </p>
                          )}
                        </div>

                        {booklet && (
                          <a
                            href={booklet.bookletFile}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 self-start min-h-[44px] px-3 rounded-xl border border-[#C5D6E0] dark:border-[#395570] sm:border-0 text-sm sm:text-xs font-semibold sm:font-medium text-[#0066D6] dark:text-[#64B5FF] hover:underline whitespace-nowrap shrink-0 mt-0.5"
                          >
                            دفترچه {toPersianDigits(occ.year)}
                            <ExternalLink className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Takeaway */}
                <div className="pt-3 border-t border-[#D5E3EE] dark:border-[#244766] text-sm sm:text-xs leading-7 sm:leading-6 text-[#102B42] dark:text-[#E6EDF3]">
                  <span className="font-bold text-[#0066D6] dark:text-[#64B5FF] ml-1.5">نکته کنکوری:</span>
                  <RichText text={group.takeaway} />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Honest Methodology Note */}
      <footer className="kr-glass rounded-2xl px-4 py-3.5 text-sm sm:text-xs leading-7 sm:leading-6 text-[#516B7E] dark:text-[#9AC0DC]">
        تمام موارد بخش «تکرار عیناً» و «تقریباً عیناً» مستقیماً از روی ۱۲ دفترچه PDF پیوست‌شده (۱۳۹۴ تا ۱۴۰۵) استخراج شده‌اند و لینک دفترچه هر سال مستقیماً به فایل اصلی همان آزمون باز می‌شود.
      </footer>
    </div>
  );
}
