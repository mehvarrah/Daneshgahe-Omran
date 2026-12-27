import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  BookMarked,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  Link2,
  RotateCw,
  Search,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import type {
  CivilDomainId,
  CivilEnglishTerm,
  SrsRating,
} from '../../data/faculties/fac13/fac13_english_types';
import { FAC13_CIVIL_GLOSSARY } from '../../data/faculties/fac13/fac13_civil_glossary';
import { FAC13_BIBLIOGRAPHY } from '../../data/faculties/fac13/fac13_bibliography';
import {
  buildVocabularyQuizItems,
  CIVIL_DOMAIN_META,
  CIVIL_DOMAIN_ORDER,
  evaluateVocabularyQuiz,
  extractTopicTagsForDomain,
  filterCivilGlossaryTerms,
  type GlossaryQuizEvaluation,
} from '../../lib/english/english_glossary_engine';
import { isSpeechSupported, speakEnglish } from '../../lib/english/english_speech';
import { getBalancedLgTwoColSpan } from '../ui/UniversityUiPrimitives';

interface EnglishGlossaryViewProps {
  langMode: LangMode;
  initialDomain?: 'all' | CivilDomainId;
  favoriteTermIds: string[];
  accent: 'en-US' | 'en-GB';
  speechRate: number;
  onToggleFavoriteTerm: (term: CivilEnglishTerm) => void;
  onRateFlashcard: (term: CivilEnglishTerm, rating: SrsRating) => void;
  onCompleteVocabQuiz: (result: GlossaryQuizEvaluation, missedTerms: CivilEnglishTerm[]) => void;
  onOpenCrossFaculty?: (facultyId: string) => void;
}

type GlossarySubMode = 'browse' | 'flashcards' | 'quiz';

function formatCleanFormula(latex: string): string {
  return latex
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1) / ($2)')
    .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
    .replace(/\\int_\{([^}]+)\}\^\{([^}]+)\}/g, '∫[$1..$2]')
    .replace(/\\sum/g, 'Σ')
    .replace(/\\sigma/g, 'σ')
    .replace(/\\tau/g, 'τ')
    .replace(/\\phi/g, 'φ')
    .replace(/\\pi/g, 'π')
    .replace(/\\rho/g, 'ρ')
    .replace(/\\mu/g, 'μ')
    .replace(/\\omega/g, 'ω')
    .replace(/\\kappa/g, 'κ')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\tan/g, 'tan')
    .replace(/\\propto/g, '∝')
    .replace(/\\cdot/g, '·')
    .replace(/\\mathbf\{([^}]+)\}/g, '$1')
    .replace(/\\boldsymbol\{([^}]+)\}/g, '$1')
    .replace(/\\bar\{x\}/g, 'x̄')
    .replace(/\\,/g, ' ')
    .replace(/\\max/g, 'max');
}

export const EnglishGlossaryView: React.FC<EnglishGlossaryViewProps> = ({
  langMode,
  initialDomain = 'all',
  favoriteTermIds,
  accent,
  speechRate,
  onToggleFavoriteTerm,
  onRateFlashcard,
  onCompleteVocabQuiz,
  onOpenCrossFaculty,
}) => {
  const isEnOnly = langMode === 'en';
  const speechReady = useMemo(() => isSpeechSupported(), []);

  const [subMode, setSubMode] = useState<GlossarySubMode>('browse');
  const [domain, setDomain] = useState<'all' | CivilDomainId>(initialDomain);
  const [topicTag, setTopicTag] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const [favoritesOnly, setFavoritesOnly] = useState<boolean>(false);
  const [confusableOnly, setConfusableOnly] = useState<boolean>(false);

  // Flashcard state
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [cardFlipped, setCardFlipped] = useState<boolean>(false);
  const [ratedCount, setRatedCount] = useState<number>(0);

  // Quiz state
  const [quizSeed, setQuizSeed] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<GlossaryQuizEvaluation | null>(null);

  const favSet = useMemo(() => new Set(favoriteTermIds), [favoriteTermIds]);
  const bibTitleMap = useMemo(
    () => new Map(FAC13_BIBLIOGRAPHY.map((b) => [b.id, b.title])),
    []
  );

  const topicTags = useMemo(
    () => extractTopicTagsForDomain(FAC13_CIVIL_GLOSSARY, domain),
    [domain]
  );

  const filteredTerms = useMemo(
    () =>
      filterCivilGlossaryTerms(FAC13_CIVIL_GLOSSARY, {
        query,
        domain,
        topicTag,
        favoritesOnly,
        confusableOnly,
        favoriteTermIds,
      }),
    [query, domain, topicTag, favoritesOnly, confusableOnly, favoriteTermIds]
  );

  const handleDomainChange = (next: 'all' | CivilDomainId) => {
    setDomain(next);
    setTopicTag('all');
    setCardIndex(0);
    setCardFlipped(false);
    setQuizAnswers({});
    setQuizResult(null);
  };

  // Flashcard active deck
  const deck = filteredTerms.length > 0 ? filteredTerms : FAC13_CIVIL_GLOSSARY;
  const safeCardIdx = deck.length > 0 ? cardIndex % deck.length : 0;
  const currentCard = deck[safeCardIdx];

  const handleRateCurrentCard = (rating: SrsRating) => {
    if (!currentCard) return;
    onRateFlashcard(currentCard, rating);
    setRatedCount((c) => c + 1);
    setCardFlipped(false);
    setCardIndex((prev) => (prev + 1) % deck.length);
  };

  // Vocabulary Quiz items
  const quizItems = useMemo(
    () =>
      buildVocabularyQuizItems(filteredTerms, FAC13_CIVIL_GLOSSARY, {
        count: 6,
        seedOffset: quizSeed,
      }),
    [filteredTerms, quizSeed]
  );

  const canSubmitQuiz =
    quizItems.length > 0 && Object.keys(quizAnswers).length === quizItems.length;

  const handleSubmitQuiz = () => {
    if (!canSubmitQuiz) return;
    const evaluation = evaluateVocabularyQuiz(quizItems, quizAnswers);
    setQuizResult(evaluation);
    const missedTerms = evaluation.missedTermIds
      .map((id) => FAC13_CIVIL_GLOSSARY.find((t) => t.id === id))
      .filter((t): t is CivilEnglishTerm => Boolean(t));
    onCompleteVocabQuiz(evaluation, missedTerms);
  };

  const handleNewQuiz = () => {
    setQuizSeed((s) => s + 2);
    setQuizAnswers({});
    setQuizResult(null);
  };

  const modeTabs: { id: GlossarySubMode; fa: string; en: string; icon: React.ReactNode }[] = [
    { id: 'browse', fa: 'مرور و جست‌وجو', en: 'Browse & Search', icon: <BookMarked className="w-4 h-4" /> },
    { id: 'flashcards', fa: 'فلش‌کارت SM-2', en: 'SM-2 Flashcards', icon: <Layers className="w-4 h-4" /> },
    { id: 'quiz', fa: 'آزمون واژگان', en: 'Vocabulary Quiz', icon: <ClipboardCheck className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-5">
      {/* Top Glossary Controls & Mode Switcher */}
      <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-slate-100">
              {isEnOnly
                ? `Civil Engineering Technical Glossary (${FAC13_CIVIL_GLOSSARY.length} Terms · 7 Domains)`
                : `پایگاه واژگان تخصصی مهندسی عمران (${FAC13_CIVIL_GLOSSARY.length} اصطلاح ساختاریافته در ۷ گرایش)`}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEnOnly ? (
                'Search in English or Persian, compare confusable terms, practice SM-2 flashcards, or take an instant domain quiz.'
              ) : (
                <>
                  جست‌وجوی دوزبانه فارسی و انگلیسی، آوانگاری{' '}
                  <span dir="ltr" className="inline-block whitespace-nowrap">IPA</span>
                  ، هم‌آیی‌ها، تفکیک اصطلاحات مشابه، فلش‌کارت{' '}
                  <span dir="ltr" className="inline-block whitespace-nowrap">SM-2</span>
                  {' و آزمون فوری واژگان.'}
                </>
              )}
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0D1C29]">
            {modeTabs.map((m) => {
              const active = subMode === m.id;
              return (
                <button
 key={m.id}
 type="button"
 onClick={() => setSubMode(m.id)}
 className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
 active
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
                  {m.icon}
                  <span>{isEnOnly ? m.en : m.fa}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 7-Domain Selector */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
 type="button"
 onClick={() => handleDomainChange('all')}
 className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
 domain === 'all'
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'bg-slate-100 dark:bg-[#0D1C29] text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
 }`}
 >
            {isEnOnly ? 'All 7 Domains (70)' : 'همه ۷ گرایش (۷۰)'}
          </button>
          {CIVIL_DOMAIN_ORDER.map((domId) => {
            const meta = CIVIL_DOMAIN_META[domId];
            const active = domain === domId;
            return (
              <button
 key={domId}
 type="button"
 onClick={() => handleDomainChange(domId)}
 className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
 active
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'bg-slate-100 dark:bg-[#0D1C29] text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
 }`}
 >
                {isEnOnly ? meta.shortEn : meta.shortFa}
              </button>
            );
          })}
        </div>

        {/* Search, Topic Filter & Quick Toggles */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 right-3 rtl:right-3 ltr:left-3 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCardIndex(0);
              }}
              aria-label={isEnOnly ? 'Search Civil Engineering Glossary' : 'جست‌وجو در واژه‌نامه تخصصی عمران'}
              placeholder={
                isEnOnly
                  ? 'Search English/Persian term, collocation, or topic...'
                  : 'جست‌وجوی فارسی یا انگلیسی (مثلاً buckling، تحکیم، شیارافتادگی)...'
              }
              className="w-full min-h-[40px] pr-9 pl-3 ltr:pl-9 ltr:pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1C29] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#007AFF]"
            />
          </div>

          <select
            value={topicTag}
            onChange={(e) => {
              setTopicTag(e.target.value);
              setCardIndex(0);
            }}
            aria-label={isEnOnly ? 'Filter by topic' : 'فیلتر موضوعی'}
            className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1C29] text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#007AFF]"
          >
            <option value="all">{isEnOnly ? 'All Topics' : 'همه موضوعات'}</option>
            {topicTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>

          <button
 type="button"
 aria-pressed={confusableOnly}
 onClick={() => {
 setConfusableOnly((v) => !v);
 setCardIndex(0);
 }}
 className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
 confusableOnly
 ? 'bg-[#F2F8FF] dark:bg-[#1A2D3F] border-[#007AFF] text-[#0066D6] dark:text-[#64B5FF]'
 : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
 }`}
 >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{isEnOnly ? 'Confusable Pairs' : 'اصطلاحات مشابه'}</span>
          </button>

          <button
 type="button"
 aria-pressed={favoritesOnly}
 onClick={() => {
 setFavoritesOnly((v) => !v);
 setCardIndex(0);
 }}
 className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
 favoritesOnly
 ? 'bg-[#F2F8FF] dark:bg-[#1A2D3F] border-[#007AFF] text-[#0066D6] dark:text-[#64B5FF]'
 : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
 }`}
 >
            <BookmarkCheck className="w-3.5 h-3.5" />
            <span>
              {isEnOnly
                ? `Saved (${favoriteTermIds.length})`
                : `ذخیره‌شده (${favoriteTermIds.length})`}
            </span>
          </button>

          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
            {isEnOnly ? `${filteredTerms.length} matches` : `${filteredTerms.length} اصطلاح`}
          </span>
        </div>
      </div>

      {/* ===================== SUBMODE 1: BROWSE & SEARCH ===================== */}
      {subMode === 'browse' && (
        <>
          {filteredTerms.length === 0 ? (
            <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {isEnOnly
                ? 'No terms match your current filters. Clear the search or toggle filters to view all 70 terms.'
                : 'هیچ اصطلاحی با فیلترهای فعلی یافت نشد. عبارت جست‌وجو یا فیلترها را بازنشانی کنید.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredTerms.map((item, termIdx) => {
                const isSaved = favSet.has(item.id);
                const ipa = accent === 'en-GB' ? item.ipaUk : item.ipaUs;
                const domainMeta = CIVIL_DOMAIN_META[item.civilDomain];
                const sourceTitle = bibTitleMap.get(item.sourceBibId) ?? item.sourceBibId;

                return (
                  <article
                    key={item.id}
                    className={`bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 ${getBalancedLgTwoColSpan(termIdx, filteredTerms.length)}`}
                  >
                    <div className="space-y-3">
                      {/* Header: Term, IPA, Audio, Save */}
                      <div className="flex items-start justify-between gap-3">
                        <div dir="ltr" className="text-left space-y-0.5">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <h4 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-slate-100">
                              {item.term}
                            </h4>
                            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                              ({item.partOfSpeech})
                            </span>
                          </div>
                          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                            {ipa} · {domainMeta.code} · {item.cefrLevel} · {item.topicTag}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {speechReady && (
                            <button
 type="button"
 onClick={() => speakEnglish(item.term, { accent, rate: speechRate })}
 aria-label={`Pronounce ${item.term}`}
 className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-[#173B59] dark:text-[#7DB4DD] hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
 >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          )}
                          <button
 type="button"
 onClick={() => onToggleFavoriteTerm(item)}
 aria-label={isSaved ? `Remove ${item.term} from saved` : `Save ${item.term} to SRS`}
 className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
 isSaved
 ? 'bg-[#F2F8FF] dark:bg-[#1A2D3F] border-[#007AFF] text-[#0066D6] dark:text-[#64B5FF]'
 : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
 }`}
 >
                            {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                            <span>{isSaved ? (isEnOnly ? 'Saved' : 'در مرور') : isEnOnly ? 'Save' : 'ذخیره'}</span>
                          </button>
                        </div>
                      </div>

                      {/* Persian Equivalent & Simple Persian Explanation */}
                      <div className="space-y-1">
                        <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                          {item.persianEquivalent}
                        </div>
                        {!isEnOnly && (
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {item.simpleExplFa}
                          </p>
                        )}
                      </div>

                      {/* Simple & Technical English Definitions */}
                      <div
                        dir="ltr"
                        className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/70 dark:border-slate-800 p-3.5 text-left space-y-1.5 text-xs sm:text-sm"
                      >
                        <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                          <span className="font-semibold text-[#173B59] dark:text-[#64B5FF]">Plain: </span>
                          {item.simpleDefEn}
                        </p>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">Technical: </span>
                          {item.technicalDefEn}
                        </p>
                      </div>

                      {/* Formula strip when physically applicable */}
                      {item.formulaLatex && (
                        <div
                          dir="ltr"
                          className="rounded-lg bg-[#F2F8FF] dark:bg-[#1A2D3F] border border-[#007AFF]/35 px-3 py-1.5 text-xs font-mono text-[#173B59] dark:text-[#64B5FF] text-left"
                        >
                          {formatCleanFormula(item.formulaLatex)}
                        </div>
                      )}

                      {/* Authentic Engineering Sentence */}
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p dir="ltr" className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 text-left leading-relaxed italic">
                            “{item.exampleEn}”
                          </p>
                          {speechReady && (
                            <button
 type="button"
 onClick={() => speakEnglish(item.exampleEn, { accent, rate: speechRate })}
 aria-label={`Listen to example for ${item.term}`}
 className="shrink-0 p-1.5 rounded-lg text-slate-500 hover:text-[#173B59] dark:hover:text-[#7DB4DD] cursor-pointer"
 >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        {!isEnOnly && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                            {item.exampleFa}
                          </p>
                        )}
                      </div>

                      {/* Collocations & Related */}
                      <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                        <div>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {isEnOnly ? 'Collocations: ' : 'هم‌آیی‌های رایج: '}
                          </span>
                          <span dir="ltr" className="inline-block">
                            {item.collocations.join(' · ')}
                          </span>
                        </div>
                        {item.relatedTerms.length > 0 && (
                          <div>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {isEnOnly ? 'Related: ' : 'واژگان مرتبط: '}
                            </span>
                            <span dir="ltr" className="inline-block">
                              {item.relatedTerms.join(', ')}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Confusable Terms Contrast Box */}
                      {item.confusableWith && item.confusableWith.length > 0 && (
                        <div className="rounded-xl border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/25 p-3 space-y-1 text-xs">
                          {item.confusableWith.map((conf, cIdx) => (
                            <div key={cIdx} className="space-y-0.5">
                              <div className="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                  {isEnOnly
                                    ? `Do not confuse with "${conf.term}"`
                                    : `تفاوت کلیدی با «${conf.term}»:`}
                                </span>
                              </div>
                              <p className="text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
                                {isEnOnly ? conf.differenceEn : conf.differenceFa}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Footer: Verified Reference & Cross-Faculty Link */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                      <span className="truncate max-w-[260px]" title={sourceTitle}>
                        {isEnOnly ? 'Ref: ' : 'مرجع: '}
                        {sourceTitle}
                      </span>
                      {item.crossFacultyId && onOpenCrossFaculty && (
                        <button
 type="button"
 onClick={() => onOpenCrossFaculty(item.crossFacultyId!)}
 className="inline-flex items-center gap-1 text-[#173B59] dark:text-[#7DB4DD] hover:underline font-medium cursor-pointer whitespace-nowrap"
 >
                          <Link2 className="w-3.5 h-3.5" />
                          <span>
                            {isEnOnly
                              ? `Open ${item.crossFacultyId}`
                              : `دانشکده (${item.crossFacultyId})`}
                          </span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ===================== SUBMODE 2: SM-2 FLASHCARDS ===================== */}
      {subMode === 'flashcards' && currentCard && (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">
              {isEnOnly
                ? `Card ${safeCardIdx + 1} of ${deck.length}`
                : `کارت ${safeCardIdx + 1} از ${deck.length}`}
            </span>
            <span className="tabular-nums">
              {isEnOnly ? `Reviewed this session: ${ratedCount}` : `مرور شده در این نشست: ${ratedCount}`}
            </span>
          </div>

          <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5 text-center">
            <div dir="ltr" className="text-xs font-mono font-semibold text-[#0066D6] dark:text-[#64B5FF]">
              {CIVIL_DOMAIN_META[currentCard.civilDomain].code} · {currentCard.cefrLevel} · {currentCard.topicTag}
            </div>

            <div className="space-y-2">
              <h4 dir="ltr" className="text-2xl sm:text-3xl font-bold text-[#173B59] dark:text-slate-100">
                {currentCard.term}
              </h4>
              <div dir="ltr" className="text-sm font-mono text-slate-500 dark:text-slate-400">
                {accent === 'en-GB' ? currentCard.ipaUk : currentCard.ipaUs}
              </div>
              {speechReady && (
                <button
 type="button"
 onClick={() => speakEnglish(currentCard.term, { accent, rate: speechRate })}
 className="mt-2 min-h-[38px] px-4 py-1.5 rounded-xl bg-slate-100 dark:bg-[#0D1C29] text-xs font-semibold text-[#173B59] dark:text-[#7DB4DD] inline-flex items-center gap-1.5 cursor-pointer"
 >
                  <Volume2 className="w-4 h-4" />
                  <span>{isEnOnly ? 'Listen' : 'شنیدن تلفظ'}</span>
                </button>
              )}
            </div>

            {!cardFlipped ? (
              <div className="pt-4">
                <button
 type="button"
 onClick={() => setCardFlipped(true)}
 className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
 >
                  <RotateCw className="w-4 h-4" />
                  <span>{isEnOnly ? 'Reveal Meaning & Example' : 'نمایش معادل فارسی و مثال تخصصی'}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-right rtl:text-right ltr:text-left">
                <div className="text-lg font-bold text-slate-900 dark:text-slate-100 text-center">
                  {currentCard.persianEquivalent}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed text-center">
                  {isEnOnly ? currentCard.simpleDefEn : currentCard.simpleExplFa}
                </p>
                <div dir="ltr" className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 text-left">
                  “{currentCard.exampleEn}”
                </div>

                {/* SM-2 Quality Rating Buttons */}
                <div className="space-y-2 pt-2">
                  <div className="text-xs text-center text-slate-500 dark:text-slate-400">
                    {isEnOnly
                      ? 'Rate recall quality to schedule next SM-2 review & earn XP:'
                      : 'کیفیت یادآوری خود را ثبت کنید (زمان‌بندی SM-2 و امتیاز واقعی XP):'}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { rating: 1 as SrsRating, fa: 'دوباره (فراموش)', en: 'Again', tone: 'border-rose-300 text-rose-700 dark:border-rose-700 dark:text-rose-300' },
                      { rating: 3 as SrsRating, fa: 'سخت', en: 'Hard', tone: 'border-amber-300 text-amber-800 dark:border-amber-700 dark:text-amber-300' },
                      { rating: 4 as SrsRating, fa: 'خوب', en: 'Good', tone: 'border-emerald-300 text-emerald-700 dark:border-emerald-700 dark:text-emerald-300' },
                      { rating: 5 as SrsRating, fa: 'آسان', en: 'Easy', tone: 'border-[#173B59] text-[#173B59] dark:border-[#7DB4DD] dark:text-[#7DB4DD]' },
                    ].map((btn) => (
                      <button
 key={btn.rating}
 type="button"
 onClick={() => handleRateCurrentCard(btn.rating)}
 className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer ${btn.tone}`}
 >
                        {isEnOnly ? btn.en : btn.fa}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================== SUBMODE 3: VOCABULARY QUIZ ===================== */}
      {subMode === 'quiz' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h4 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-slate-100">
                {isEnOnly
                  ? `Civil Engineering Vocabulary Quiz (${quizItems.length} Questions)`
                  : `آزمون تخصصی واژگان مهندسی عمران (${quizItems.length} سؤال)`}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isEnOnly
                  ? 'Tests definitions, Persian equivalents, and authentic collocations. Missed terms are automatically queued in SM-2.'
                  : 'سنجش تعریف، معادل تخصصی فارسی و کاربرد در جمله مهندسی. هر اشتباه به‌صورت خودکار وارد صف مرور SM-2 می‌شود.'}
              </p>
            </div>
            <button
 type="button"
 onClick={handleNewQuiz}
 className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
 >
              {isEnOnly ? 'New Question Set' : 'مجموعه سؤالات جدید'}
            </button>
          </div>

          {quizResult && (
            <div className="bg-[#F2F8FF] dark:bg-[#1A2D3F] border border-[#007AFF]/60 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-base font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {isEnOnly
                    ? `Quiz Score: ${quizResult.correct}/${quizResult.total} (${quizResult.percent}%)`
                    : `نتیجه آزمون واژگان: ${quizResult.correct} از ${quizResult.total} (${quizResult.percent}٪)`}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  {quizResult.missedTermIds.length > 0
                    ? isEnOnly
                      ? `${quizResult.missedTermIds.length} missed term(s) were added to your Mistake Notebook and SM-2 deck.`
                      : `${quizResult.missedTermIds.length} اصطلاح نیازمند مرور به دفترچه اشتباهات و صف SM-2 اضافه شد.`
                    : isEnOnly
                      ? 'Excellent accuracy across all selected Civil Engineering terms.'
                      : 'عملکرد بسیار دقیق روی همه اصطلاحات تخصصی انتخاب‌شده.'}
                </p>
              </div>
              <button
 type="button"
 onClick={handleNewQuiz}
 className="min-h-[40px] px-4 py-2 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
 >
                {isEnOnly ? 'Try Another Set' : 'آزمون بعدی'}
              </button>
            </div>
          )}

          {quizItems.map((q, idx) => {
            const chosen = quizAnswers[q.id];
            const isChecked = quizResult !== null;
            const isCorrect = isChecked && chosen === q.correctIndex;

            return (
              <fieldset
                key={q.id}
                className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span dir="ltr" className="font-mono font-semibold text-slate-500 dark:text-slate-400">
                    Q{idx + 1} · {CIVIL_DOMAIN_META[q.civilDomain].code}
                  </span>
                  {isChecked && (
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isCorrect
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      {isCorrect ? (isEnOnly ? 'Correct' : 'صحیح') : isEnOnly ? 'Review' : 'نیازمند مرور'}
                    </span>
                  )}
                </div>

                {!isEnOnly && (
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {q.promptFa}
                  </p>
                )}
                <p dir="ltr" className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 text-left leading-relaxed">
                  {q.promptEn}
                </p>

                <div
                  dir={q.questionMode === 'term_to_persian' ? 'rtl' : 'ltr'}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                >
                  {q.options.map((opt, optIdx) => {
                    const active = chosen === optIdx;
                    const showGreen = isChecked && optIdx === q.correctIndex;
                    const showRed = isChecked && active && optIdx !== q.correctIndex;
                    return (
                      <button
 key={optIdx}
 type="button"
 disabled={isChecked}
 aria-pressed={active}
 onClick={() =>
 setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
 }
 className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm transition-colors ${
 q.questionMode === 'term_to_persian' ? 'text-right' : 'text-left'
 } ${
 showGreen
 ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold'
 : showRed
 ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200'
 : active
 ? 'bg-[#173B59] text-white border-[#173B59] dark:bg-[#1F4E75] dark:text-white font-semibold'
 : 'bg-slate-50 dark:bg-[#0D1C29] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#007AFF]/65'
 } ${isChecked ? 'cursor-default' : 'cursor-pointer'}`}
 >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {isChecked && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 pt-1 leading-relaxed">
                    {isEnOnly ? q.explanationEn : q.explanationFa}
                  </p>
                )}
              </fieldset>
            );
          })}

          {!quizResult && (
            <div className="flex justify-end">
              <button
 type="button"
 disabled={!canSubmitQuiz}
 onClick={handleSubmitQuiz}
 className={`min-h-[44px] px-6 py-2.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
 canSubmitQuiz
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white cursor-pointer'
 : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
 }`}
 >
                {isEnOnly ? 'Grade Vocabulary Quiz' : 'ثبت و تصحیح آزمون واژگان'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
