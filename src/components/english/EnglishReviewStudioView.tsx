import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import type {
  EnglishSkillKind,
  MistakeEntry,
  SrsCardState,
  SrsRating,
} from '../../data/faculties/fac13/fac13_english_types';
import { FAC13_CIVIL_GLOSSARY } from '../../data/faculties/fac13/fac13_civil_glossary';
import { getDueSrsCards, getSrsDeckStats, reviewSrsCard } from '../../lib/english/english_srs';
import { SKILL_LABELS } from '../../lib/english/english_analytics_engine';
import { isSpeechSupported, speakEnglish } from '../../lib/english/english_speech';

interface EnglishReviewStudioViewProps {
  langMode: LangMode;
  srsCards: Record<string, SrsCardState>;
  mistakeNotebook: MistakeEntry[];
  accent: 'en-US' | 'en-GB';
  speechRate: number;
  onRateSrsCard: (cardId: string, rating: SrsRating) => void;
  onAddStarterDeck: (
    cards: {
      cardId: string;
      termOrPrompt: string;
      answer: string;
      sourceKind: 'glossary' | 'lesson' | 'mistake';
    }[]
  ) => void;
  onResolveMistake: (mistakeId: string) => void;
  onReopenMistake: (mistakeId: string) => void;
  onOpenGlossary: () => void;
}

type ReviewMode = 'srs_queue' | 'mistakes';
type SourceFilter = 'all' | 'glossary' | 'mistake' | 'lesson';
type MistakeStatusFilter = 'open' | 'resolved' | 'all';

function extractSpeakableText(prompt: string): string {
  // Strip parenthetical IPA like "buckling (/ˈbʌk.lɪŋ/)" before speaking
  return prompt.replace(/\s*\(\/[^)]+\/\)/g, '').trim();
}

export const EnglishReviewStudioView: React.FC<EnglishReviewStudioViewProps> = ({
  langMode,
  srsCards,
  mistakeNotebook,
  accent,
  speechRate,
  onRateSrsCard,
  onAddStarterDeck,
  onResolveMistake,
  onReopenMistake,
  onOpenGlossary,
}) => {
  const isEnOnly = langMode === 'en';
  const speechReady = useMemo(() => isSpeechSupported(), []);

  const [mode, setMode] = useState<ReviewMode>('srs_queue');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [practiceAllMode, setPracticeAllMode] = useState<boolean>(false);
  const [flipped, setFlipped] = useState<boolean>(false);
  const [sessionReviewedCount, setSessionReviewedCount] = useState<number>(0);
  const [practiceCursor, setPracticeCursor] = useState<number>(0);

  // Mistake notebook filters & active recall check
  const [mistakeFilter, setMistakeFilter] = useState<MistakeStatusFilter>('open');
  const [skillFilter, setSkillFilter] = useState<'all' | EnglishSkillKind>('all');
  const [checkingMistakeId, setCheckingMistakeId] = useState<string | null>(null);
  const [recallInput, setRecallInput] = useState<string>('');

  const deckStats = useMemo(() => getSrsDeckStats(srsCards), [srsCards]);
  const allCards = useMemo(
    () =>
      Object.values(srsCards).sort(
        (a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()
      ),
    [srsCards]
  );

  const dueCards = useMemo(() => {
    const due = getDueSrsCards(srsCards);
    return sourceFilter === 'all'
      ? due
      : due.filter((c) => c.sourceKind === sourceFilter);
  }, [srsCards, sourceFilter]);

  const filteredAllCards = useMemo(
    () =>
      sourceFilter === 'all'
        ? allCards
        : allCards.filter((c) => c.sourceKind === sourceFilter),
    [allCards, sourceFilter]
  );

  const activeQueue = practiceAllMode ? filteredAllCards : dueCards;
  const currentCard =
    activeQueue.length > 0
      ? activeQueue[practiceAllMode ? practiceCursor % activeQueue.length : 0]
      : undefined;

  const openMistakesCount = useMemo(
    () => mistakeNotebook.filter((m) => !m.resolved).length,
    [mistakeNotebook]
  );
  const resolvedMistakesCount = mistakeNotebook.length - openMistakesCount;

  const availableMistakeSkills = useMemo(() => {
    const set = new Set<EnglishSkillKind>(mistakeNotebook.map((m) => m.skill));
    return Array.from(set);
  }, [mistakeNotebook]);

  const filteredMistakes = useMemo(() => {
    return mistakeNotebook.filter((m) => {
      if (mistakeFilter === 'open' && m.resolved) return false;
      if (mistakeFilter === 'resolved' && !m.resolved) return false;
      if (skillFilter !== 'all' && m.skill !== skillFilter) return false;
      return true;
    });
  }, [mistakeNotebook, mistakeFilter, skillFilter]);

  const handleSeedStarterDeck = () => {
    // Pick 10 diverse high-frequency Civil terms across domains
    const picks = FAC13_CIVIL_GLOSSARY.filter((_, idx) => idx % 7 === 0).slice(0, 10);
    const cards = picks.map((t) => {
      const ipa = accent === 'en-GB' ? t.ipaUk : t.ipaUs;
      return {
        cardId: `term:${t.id}`,
        termOrPrompt: `${t.term} (${ipa})`,
        answer: `${t.persianEquivalent} — ${t.simpleDefEn}`,
        sourceKind: 'glossary' as const,
      };
    });
    onAddStarterDeck(cards);
  };

  const handleRate = (rating: SrsRating) => {
    if (!currentCard) return;
    onRateSrsCard(currentCard.cardId, rating);
    setFlipped(false);
    setSessionReviewedCount((c) => c + 1);
    if (practiceAllMode) {
      setPracticeCursor((c) => c + 1);
    }
  };

  const previewInterval = (card: SrsCardState, rating: SrsRating) => {
    const next = reviewSrsCard(card, rating);
    return next.intervalDays;
  };

  return (
    <div className="space-y-5">
      {/* Studio Header & Mode Switcher */}
      <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
              <RefreshCw className="w-4 h-4" />
              <span>
                {isEnOnly ? (
                  <>
                    Active Recall ·{' '}
                    <span dir="ltr" className="inline-block whitespace-nowrap">SM-2</span>{' '}
                    Spaced Repetition &amp; Mistake Review Studio
                  </>
                ) : (
                  <>
                    یادآوری فعال · استودیوی مرور فاصله‌دار{' '}
                    <span dir="ltr" className="inline-block whitespace-nowrap">SM-2</span>{' '}
                    و دفترچه اشتباهات
                  </>
                )}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-slate-100">
              {isEnOnly
                ? 'Retain Technical Terms & Eliminate Recurring Errors Systematically'
                : 'تثبیت بلندمدت واژگان تخصصی عمران و رفع هدفمند خطاهای تمرینی'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEnOnly
                ? 'Every saved glossary term and missed exercise automatically enters your SM-2 schedule. Practice anytime with zero lockouts.'
                : 'هر واژه ذخیره‌شده در واژه‌نامه و هر خطای شما در تمرین‌ها یا آزمون ارشد ۱۲۶۴ به‌صورت خودکار وارد صف مرور فاصله‌دار و دفترچه اشتباهات می‌شود.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={isEnOnly ? 'Smart Review Modes' : 'بخش‌های مرور هوشمند'}
            className="flex sm:inline-flex w-full sm:w-auto max-w-full overflow-x-auto no-scrollbar p-1 rounded-xl bg-slate-100 dark:bg-[#0D1C29] gap-1"
          >
            <button
 type="button"
 role="tab"
 aria-selected={mode === 'srs_queue'}
 onClick={() => setMode('srs_queue')}
 className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
 mode === 'srs_queue'
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
 }`}
 >
              <Layers className="w-3.5 h-3.5" />
              <span>
                {isEnOnly
                  ? `SM-2 Queue (${deckStats.dueCount})`
                  : `صف مرور SM-2 (${deckStats.dueCount})`}
              </span>
            </button>
            <button
 type="button"
 role="tab"
 aria-selected={mode === 'mistakes'}
 onClick={() => setMode('mistakes')}
 className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
 mode === 'mistakes'
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
 }`}
 >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>
                {isEnOnly
                  ? `Mistake Notebook (${openMistakesCount})`
                  : `دفترچه اشتباهات (${openMistakesCount})`}
              </span>
            </button>
          </div>
        </div>

        {/* 4 Real Deck Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {isEnOnly ? 'Total SRS Cards' : 'کل کارت‌های SM-2'}
            </div>
            <div className="text-lg font-bold text-[#173B59] dark:text-slate-100 tabular-nums">
              {deckStats.total}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {isEnOnly ? 'Due Today' : 'آماده مرور امروز'}
            </div>
            <div className="text-lg font-bold text-[#0066D6] dark:text-[#64B5FF] tabular-nums">
              {deckStats.dueCount}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {isEnOnly ? 'Mastered (>=14d)' : 'تسلط‌یافته (۱۴+ روز)'}
            </div>
            <div className="text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {deckStats.masteredCount}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#0D1C29] p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {isEnOnly ? 'Open / Resolved Mistakes' : 'اشتباهات باز / رفع‌شده'}
            </div>
            <div className="text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {openMistakesCount} / {resolvedMistakesCount}
            </div>
          </div>
        </div>
      </div>

      {/* ===================== MODE 1: SM-2 SPACED REPETITION ===================== */}
      {mode === 'srs_queue' && (
        <div className="space-y-5">
          {/* Source Filter & Starter Deck Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', fa: 'همه کارت‌ها', en: 'All Sources' },
                  { id: 'glossary', fa: 'واژه‌نامه عمران', en: 'Glossary' },
                  { id: 'mistake', fa: 'از اشتباهات', en: 'From Mistakes' },
                ] as const
              ).map((src) => (
                <button
 key={src.id}
 type="button"
 onClick={() => {
 setSourceFilter(src.id);
 setFlipped(false);
 setPracticeCursor(0);
 }}
 className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
 sourceFilter === src.id
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
 }`}
 >
                  {isEnOnly ? src.en : src.fa}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {deckStats.total > 0 && dueCards.length === 0 && (
                <button
 type="button"
 onClick={() => {
 setPracticeAllMode((v) => !v);
 setFlipped(false);
 }}
 className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
 >
                  {practiceAllMode
                    ? isEnOnly
                      ? 'Show Due Only'
                      : 'نمایش فقط سررسید امروز'
                    : isEnOnly
                      ? 'Practice Ahead (All Cards)'
                      : 'مرور اختیاری همه کارت‌ها'}
                </button>
              )}
              <button
 type="button"
 onClick={handleSeedStarterDeck}
 className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#007AFF]/60 bg-[#F2F8FF] dark:bg-[#1A2D3F] text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF] inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90"
 >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>
                  {isEnOnly
                    ? 'Add 10 Core Civil Terms'
                    : 'افزودن ۱۰ اصطلاح کلیدی عمران'}
                </span>
              </button>
            </div>
          </div>

          {/* Active Flashcard Stage */}
          {currentCard ? (
            <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-3 tabular-nums">
                  <span>
                    {practiceAllMode
                      ? isEnOnly
                        ? `Practice Ahead · Card ${(practiceCursor % activeQueue.length) + 1} of ${activeQueue.length}`
                        : `مرور اختیاری · کارت ${(practiceCursor % activeQueue.length) + 1} از ${activeQueue.length}`
                      : isEnOnly
                        ? `Due Queue: ${activeQueue.length} remaining`
                        : `صف امروز: ${activeQueue.length} کارت باقی‌مانده`}
                  </span>
                  {sessionReviewedCount > 0 && (
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      {isEnOnly
                        ? `Reviewed this session: ${sessionReviewedCount}`
                        : `مرورشده در این جلسه: ${sessionReviewedCount}`}
                    </span>
                  )}
                </div>
                <span dir="ltr" className="font-mono text-slate-500 dark:text-slate-400">
                  EF {currentCard.easeFactor.toFixed(2)} · Reps {currentCard.repetitions} · Lapses{' '}
                  {currentCard.lapses}
                </span>
              </div>

              <div className="rounded-2xl bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 text-center space-y-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-[#0066D6] dark:text-[#64B5FF]">
                  {currentCard.sourceKind === 'mistake'
                    ? isEnOnly
                      ? 'Mistake Recovery Card'
                      : 'کارت رفع اشتباه'
                    : isEnOnly
                      ? 'Civil Technical Glossary Card'
                      : 'کارت واژه‌نامه تخصصی عمران'}
                </div>

                <div
                  dir="ltr"
                  className="text-lg sm:text-xl font-bold text-[#173B59] dark:text-slate-100 leading-relaxed max-w-2xl mx-auto"
                >
                  {currentCard.termOrPrompt}
                </div>

                {speechReady && (
                  <div className="flex justify-center">
                    <button
 type="button"
 onClick={() =>
 speakEnglish(extractSpeakableText(currentCard.termOrPrompt), {
 accent,
 rate: speechRate,
 })
 }
 className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
 >
                      <Volume2 className="w-3.5 h-3.5 text-[#173B59] dark:text-[#64B5FF]" />
                      <span>{isEnOnly ? 'Listen' : 'شنیدن تلفظ'}</span>
                    </button>
                  </div>
                )}

                {flipped ? (
                  <div className="pt-4 border-t border-slate-200/80 dark:border-slate-700 space-y-4">
                    <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 max-w-2xl mx-auto leading-relaxed">
                      {currentCard.answer}
                    </p>
                    <div className="space-y-2">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {isEnOnly
                          ? 'Rate how easily you recalled this item (updates SM-2 schedule & awards XP):'
                          : 'کیفیت یادآوری خود را ثبت کنید (فاصله مرور SM-2 محاسبه و XP واقعی ثبت می‌شود):'}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-2xl mx-auto">
                        {(
                          [
                            {
                              rating: 1 as SrsRating,
                              fa: 'دوباره',
                              en: 'Again',
                              cls: 'border-rose-300 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200',
                            },
                            {
                              rating: 3 as SrsRating,
                              fa: 'سخت',
                              en: 'Hard',
                              cls: 'border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200',
                            },
                            {
                              rating: 4 as SrsRating,
                              fa: 'خوب',
                              en: 'Good',
                              cls: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200',
                            },
                            {
                              rating: 5 as SrsRating,
                              fa: 'آسان',
                              en: 'Easy',
                              cls: 'border-sky-300 bg-sky-50 text-sky-800 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-200',
                            },
                          ] as const
                        ).map((btn) => {
                          const days = previewInterval(currentCard, btn.rating);
                          return (
                            <button
 key={btn.rating}
 type="button"
 onClick={() => handleRate(btn.rating)}
 className={`min-h-[46px] px-3 py-2 rounded-xl border text-xs font-bold flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-opacity hover:opacity-90 ${btn.cls}`}
 >
                              <span>{isEnOnly ? btn.en : btn.fa}</span>
                              <span className="font-mono text-[11px] opacity-80">
                                {isEnOnly ? `${days}d` : `${days} روز`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2">
                    <button
 type="button"
 onClick={() => setFlipped(true)}
 className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-sm font-bold cursor-pointer transition-colors"
 >
                      {isEnOnly ? 'Reveal Answer' : 'نمایش پاسخ و ارزیابی حافظه'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {deckStats.total === 0
                  ? isEnOnly
                    ? 'Your SM-2 Deck Is Empty'
                    : 'صف مرور SM-2 شما هنوز خالی است'
                  : isEnOnly
                    ? 'All Scheduled SM-2 Reviews Completed for Today!'
                    : 'تمام کارت‌های سررسید امروز با موفقیت مرور شدند!'}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
                {deckStats.total === 0
                  ? isEnOnly
                    ? 'Add 10 core Civil Engineering terms right now or bookmark terms in the 70-term Technical Glossary.'
                    : 'می‌توانید همین الان ۱۰ اصطلاح کلیدی عمران را به صف اضافه کنید یا از واژه‌نامه ۷۰ اصطلاحی، واژگان دلخواهتان را ذخیره نمایید.'
                  : isEnOnly
                    ? 'Your cards are scheduled for optimal future intervals. You can still practice ahead freely anytime.'
                    : 'کارت‌های شما بر اساس الگوریتم SM-2 برای روزهای آینده زمان‌بندی شده‌اند. در صورت تمایل می‌توانید «مرور اختیاری همه کارت‌ها» را فعال کنید.'}
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                {deckStats.total === 0 ? (
                  <>
                    <button
 type="button"
 onClick={handleSeedStarterDeck}
 className="min-h-[40px] px-4 py-2 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs sm:text-sm font-bold cursor-pointer"
 >
                      {isEnOnly
                        ? 'Add 10 Starter Civil Terms'
                        : 'افزودن ۱۰ اصطلاح کلیدی عمران'}
                    </button>
                    <button
 type="button"
 onClick={onOpenGlossary}
 className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
 >
                      {isEnOnly ? 'Open Technical Glossary' : 'رفتن به واژه‌نامه فنی'}
                    </button>
                  </>
                ) : (
                  <button
 type="button"
 onClick={() => {
 setPracticeAllMode(true);
 setFlipped(false);
 }}
 className="min-h-[40px] px-4 py-2 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs sm:text-sm font-bold cursor-pointer"
 >
                    {isEnOnly ? 'Practice All Cards Anyway' : 'مرور اختیاری همه کارت‌ها'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Deck Schedule Overview */}
          {allCards.length > 0 && (
            <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#007AFF]" />
                  <span>
                    {isEnOnly
                      ? `Scheduled Deck Items (${allCards.length})`
                      : `برنامه مرور کارت‌های ذخیره‌شده (${allCards.length})`}
                  </span>
                </h4>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
                {allCards.slice(0, 15).map((card) => {
                  const isDue = new Date(card.dueAt).getTime() <= Date.now();
                  return (
                    <div
                      key={card.cardId}
                      className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div
                          dir="ltr"
                          className="font-semibold text-slate-900 dark:text-slate-100 truncate text-left"
                        >
                          {card.termOrPrompt}
                        </div>
                        <div className="text-slate-500 dark:text-slate-400 truncate">
                          {card.answer}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 tabular-nums">
                        <span className="text-slate-500 dark:text-slate-400 font-mono">
                          {isEnOnly ? `Int: ${card.intervalDays}d` : `فاصله: ${card.intervalDays} روز`}
                        </span>
                        <span
                          className={`font-semibold ${
                            isDue
                              ? 'text-[#0066D6] dark:text-[#64B5FF]'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {isDue
                            ? isEnOnly
                              ? 'Due Now'
                              : 'آماده مرور'
                            : card.dueAt.slice(0, 10)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== MODE 2: MISTAKE NOTEBOOK ===================== */}
      {mode === 'mistakes' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'open', fa: `اشتباهات باز (${openMistakesCount})`, en: `Open (${openMistakesCount})` },
                  { id: 'resolved', fa: `رفع‌شده (${resolvedMistakesCount})`, en: `Resolved (${resolvedMistakesCount})` },
                  { id: 'all', fa: `همه (${mistakeNotebook.length})`, en: `All (${mistakeNotebook.length})` },
                ] as const
              ).map((tab) => (
                <button
 key={tab.id}
 type="button"
 onClick={() => setMistakeFilter(tab.id)}
 className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
 mistakeFilter === tab.id
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] dark:text-white'
 : 'bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
 }`}
 >
                  {isEnOnly ? tab.en : tab.fa}
                </button>
              ))}
            </div>

            {availableMistakeSkills.length > 0 && (
              <select
                aria-label={isEnOnly ? 'Filter mistakes by skill' : 'فیلتر اشتباهات بر اساس مهارت'}
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value as 'all' | EnglishSkillKind)}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                <option value="all">{isEnOnly ? 'All Skills' : 'همه مهارت‌ها'}</option>
                {availableMistakeSkills.map((sk) => (
                  <option key={sk} value={sk}>
                    {isEnOnly ? SKILL_LABELS[sk].en : SKILL_LABELS[sk].fa}
                  </option>
                ))}
              </select>
            )}
          </div>

          {filteredMistakes.length === 0 ? (
            <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-8 text-center space-y-2.5">
              <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
              <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                {mistakeNotebook.length === 0
                  ? isEnOnly
                    ? 'No Mistakes Recorded Yet'
                    : 'هنوز هیچ اشتباهی ثبت نشده است'
                  : isEnOnly
                    ? 'No Mistakes Match This Filter'
                    : 'موردی با این فیلتر یافت نشد'}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                {isEnOnly
                  ? 'Whenever you miss a question in General Lessons, Civil ESP, Glossary Quizzes, or M.Sc. 1264 Mock Exams, it appears here automatically with full explanations.'
                  : 'هر زمان در درس‌های عمومی، تخصصی عمران، آزمون واژگان یا شبیه‌ساز ارشد ۱۲۶۴ پاسخی نادرست بدهید، به‌صورت خودکار همراه با توضیح آموزشی در اینجا ثبت می‌شود.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMistakes.map((entry) => {
                const isChecking = checkingMistakeId === entry.id;
                return (
                  <article
                    key={entry.id}
                    className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-[#173B59] dark:text-[#64B5FF]">
                          {isEnOnly ? SKILL_LABELS[entry.skill].en : SKILL_LABELS[entry.skill].fa}
                        </span>
                        <span>·</span>
                        <span className="tabular-nums">
                          {isEnOnly
                            ? `Missed ${entry.wrongCount}x`
                            : `تکرار خطا: ${entry.wrongCount} بار`}
                        </span>
                      </div>
                      <span
                        className={`font-semibold ${
                          entry.resolved
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {entry.resolved
                          ? isEnOnly
                            ? 'Resolved'
                            : 'رفع‌شده'
                          : isEnOnly
                            ? 'Needs Practice'
                            : 'نیازمند تمرین'}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <p
                        dir="ltr"
                        className="text-sm font-semibold text-slate-900 dark:text-slate-100 text-left leading-relaxed flex-1"
                      >
                        {entry.promptEn}
                      </p>
                      {speechReady && (
                        <button
 type="button"
 onClick={() =>
 speakEnglish(extractSpeakableText(entry.promptEn), {
 accent,
 rate: speechRate,
 })
 }
 aria-label={isEnOnly ? 'Play pronunciation' : 'پخش تلفظ'}
 className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
 >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-900/50 p-3">
                        <div className="text-rose-700 dark:text-rose-300 font-semibold mb-0.5">
                          {isEnOnly ? 'Your Previous Answer' : 'پاسخ قبلی شما'}
                        </div>
                        <div dir="ltr" className="text-slate-800 dark:text-slate-200 text-left">
                          {entry.userAnswer}
                        </div>
                      </div>
                      <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-900/50 p-3">
                        <div className="text-emerald-700 dark:text-emerald-300 font-semibold mb-0.5">
                          {isEnOnly ? 'Correct Answer' : 'پاسخ صحیح'}
                        </div>
                        <div dir="ltr" className="text-slate-900 dark:text-slate-100 font-semibold text-left">
                          {entry.correctAnswer}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-[#0D1C29] rounded-xl p-3">
                      {entry.explanationFa}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      {!entry.resolved ? (
                        isChecking ? (
                          <div className="w-full space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                              {isEnOnly
                                ? 'Active Recall Check — Type the key term or confirm you mastered the rule:'
                                : 'تمرین یادآوری فعال — پاسخ صحیح یا نکته کلیدی را یادداشت و تأیید کنید:'}
                            </label>
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="text"
                                dir="ltr"
                                value={recallInput}
                                onChange={(e) => setRecallInput(e.target.value)}
                                placeholder={entry.correctAnswer.slice(0, 48)}
                                className="flex-1 min-w-[200px] min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1C29] text-xs text-slate-900 dark:text-slate-100"
                              />
                              <button
 type="button"
 onClick={() => {
 onResolveMistake(entry.id);
 setCheckingMistakeId(null);
 setRecallInput('');
 }}
 className="min-h-[38px] px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
 >
                                {isEnOnly ? 'Mark Resolved (+4 XP)' : 'تأیید و رفع اشتباه (+۴ XP)'}
                              </button>
                              <button
 type="button"
 onClick={() => {
 setCheckingMistakeId(null);
 setRecallInput('');
 }}
 className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
 >
                                {isEnOnly ? 'Cancel' : 'انصراف'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
 type="button"
 onClick={() => {
 setCheckingMistakeId(entry.id);
 setRecallInput('');
 }}
 className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
 >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>
                              {isEnOnly ? 'Practice & Mark Resolved' : 'تمرین مجدد و رفع اشتباه'}
                            </span>
                          </button>
                        )
                      ) : (
                        <button
 type="button"
 onClick={() => onReopenMistake(entry.id)}
 className="min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
 >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{isEnOnly ? 'Return to Practice Queue' : 'بازگشت به صف تمرین'}</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
