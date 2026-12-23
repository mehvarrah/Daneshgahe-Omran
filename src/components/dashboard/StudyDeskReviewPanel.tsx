import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  RotateCcw,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type {
  ExamAttemptDto,
  ReviewRatingDto,
  TodayReviewFlashcardItemDto,
  TodayReviewWrongAnswerItemDto,
} from '../../platform/account_api';
import {
  CHOPRA_CH08_FLASHCARDS,
  findExamQuestionDescriptor,
  findFlashcardDescriptor,
  formatExamTitle,
} from '../../platform/study_preferences';
import { useAccountSession } from '../account/AccountSessionContext';

export interface StudyDeskReviewPanelProps {
  langMode: LangMode;
  isSepia: boolean;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenAuthModal: () => void;
}

type ExamSourceFilter = 'all' | 'live_attempt' | 'local_import';

const RATING_BUTTONS: ReadonlyArray<{
  rating: ReviewRatingDto;
  fa: string;
  en: string;
  hintFa: string;
  hintEn: string;
}> = [
  { rating: 'again', fa: 'دوباره', en: 'Again', hintFa: 'امروز', hintEn: 'Today' },
  { rating: 'hard', fa: 'سخت', en: 'Hard', hintFa: 'فاصلهٔ کوتاه', hintEn: 'Shorter' },
  { rating: 'good', fa: 'خوب', en: 'Good', hintFa: 'استاندارد', hintEn: 'Standard' },
  { rating: 'easy', fa: 'آسان', en: 'Easy', hintFa: 'فاصلهٔ بلند', hintEn: 'Longer' },
];

export const StudyDeskReviewPanel: React.FC<StudyDeskReviewPanelProps> = ({
  langMode,
  isSepia,
  onOpenFaculties,
  onOpenAuthModal,
}) => {
  const {
    status,
    authEnabled,
    todayReview,
    examAttempts,
    submitFlashcardReview,
  } = useAccountSession();

  const isFa = langMode !== 'en';
  const locale = isFa ? 'fa-IR' : 'en-US';
  const fmtNum = (n: number) => n.toLocaleString(locale);
  const DirArrow = isFa ? ArrowLeft : ArrowRight;

  const isSignedIn = status === 'signed_in';

  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [submittingKey, setSubmittingKey] = useState<string | null>(null);
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);
  const [showCh08Starter, setShowCh08Starter] = useState<boolean>(false);
  const [examFilter, setExamFilter] = useState<ExamSourceFilter>('all');
  const [expandedExamId, setExpandedExamId] = useState<string | null>(null);

  const surfaceClass = isSepia
    ? 'bg-[#FBF6EB] border-[#D8C9AE] text-[#2C2217]'
    : 'bg-white dark:bg-[#13293D] border-[#173B59]/12 dark:border-white/12 text-[#0F273B] dark:text-[#EDF4FA]';
  const mutedClass = isSepia ? 'text-[#66543E]' : 'text-[#4B6170] dark:text-[#9DB4C7]';
  const subtleBtnClass = isSepia
    ? 'border-[#CBB896] hover:bg-[#EFE6D2] text-[#2C2217]'
    : 'border-[#173B59]/16 dark:border-white/16 hover:bg-current/5 text-current';

  const wrongItems = useMemo(
    () =>
      (todayReview?.items ?? []).filter(
        (i): i is TodayReviewWrongAnswerItemDto => i.itemKind === 'wrong_answer'
      ),
    [todayReview?.items]
  );

  const dueFlashcards = useMemo(
    () =>
      (todayReview?.items ?? []).filter(
        (i): i is TodayReviewFlashcardItemDto => i.itemKind === 'flashcard'
      ),
    [todayReview?.items]
  );

  const trackedCardIds = useMemo(() => {
    const map = new Map<string, { intervalDays: number; nextReviewAt: string }>();
    for (const c of todayReview?.trackedCards ?? []) {
      map.set(`${c.deckId}:${c.cardId}`, {
        intervalDays: c.intervalDays,
        nextReviewAt: c.nextReviewAt,
      });
    }
    return map;
  }, [todayReview?.trackedCards]);

  const filteredAttempts: ExamAttemptDto[] = useMemo(() => {
    const items = examAttempts?.items ?? [];
    if (examFilter === 'all') return items;
    return items.filter((a) => a.source === examFilter);
  }, [examAttempts?.items, examFilter]);

  const handleRateCard = async (deckId: string, cardId: string, rating: ReviewRatingDto) => {
    const key = `${deckId}:${cardId}`;
    setSubmittingKey(key);
    setReviewNotice(null);
    const res = await submitFlashcardReview(deckId, cardId, rating);
    setSubmittingKey(null);
    if (res.ok) {
      setRevealedKeys((prev) => ({ ...prev, [key]: false }));
      setReviewNotice(
        isFa
          ? 'برنامهٔ مرور این کارت در پایگاه‌داده به‌روزرسانی شد.'
          : 'Card review schedule updated in PostgreSQL.'
      );
    }
  };

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(locale, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  if (!isSignedIn) {
    return (
      <div
        data-testid="today-review-guest"
        className={`rounded-2xl border p-6 space-y-4 ${surfaceClass}`}
      >
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="text-lg font-extrabold">
            {isFa ? 'مرور امروز و تاریخچهٔ آزمون‌ها' : "Today's Review & Exam History"}
          </h2>
          <p className={`text-sm leading-relaxed ${mutedClass}`}>
            {isFa
              ? 'صف مرور زمان‌بندی‌شده (فلش‌کارت‌های سررسید و پرسش‌های اشتباه آزمون‌ها) و تاریخچهٔ تفکیک‌شدهٔ آزمون‌های زنده در حساب کاربری شما ذخیره می‌شود.'
              : 'Spaced-repetition flashcards, recorded wrong-answer review, and live vs imported exam history sync with your student account.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {authEnabled && (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="min-h-[44px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-sm font-bold transition-colors cursor-pointer"
            >
              {isFa ? 'ورود / ساخت حساب' : 'Sign in / Sign up'}
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenFaculties('fac07', 'f7_ch08')}
            className={`min-h-[44px] px-4 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${subtleBtnClass}`}
          >
            <BookOpen className="w-4 h-4" />
            <span>{isFa ? 'تمرین فصل ۸ چوپرا' : 'Study Chopra Ch. 8'}</span>
          </button>
        </div>
      </div>
    );
  }

  const totalDue = todayReview?.counts.totalDue ?? 0;

  return (
    <div className="space-y-6">
      {/* Section 1: Today's Review Queue */}
      <section
        data-testid="today-review-panel"
        aria-labelledby="today-review-heading"
        className={`rounded-2xl border p-5 sm:p-6 space-y-5 ${surfaceClass}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-current/10 pb-4">
          <div className="space-y-1">
            <h2 id="today-review-heading" className="text-lg font-extrabold">
              {isFa ? 'مرور امروز' : "Today's Review"}
            </h2>
            <p className={`text-xs leading-relaxed ${mutedClass}`}>
              {isFa
                ? todayReview?.transparency.formulaFa ??
                  'فقط فلش‌کارت‌های سررسید و پرسش‌های اشتباه آخرین آزمون ثبت‌شده نمایش داده می‌شوند.'
                : todayReview?.transparency.formulaEn ??
                  'Only flashcards due today and wrong questions from your latest exam attempts appear here.'}
            </p>
          </div>
          <div className={`text-xs font-semibold tabular-nums shrink-0 ${mutedClass}`}>
            {isFa
              ? `${fmtNum(dueFlashcards.length)} کارت سررسید · ${fmtNum(wrongItems.length)} خطای آزمون`
              : `${fmtNum(dueFlashcards.length)} due card(s) · ${fmtNum(wrongItems.length)} wrong answer(s)`}
          </div>
        </div>

        {reviewNotice && (
          <div
            role="status"
            data-testid="review-action-notice"
            className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{reviewNotice}</span>
          </div>
        )}

        {/* Wrong-Answer Review Items (from real exam_attempts.wrong_question_ids) */}
        {wrongItems.length > 0 && (
          <div className="space-y-3">
            <h3 className={`text-xs font-bold uppercase tracking-wide ${mutedClass}`}>
              {isFa ? 'پرسش‌های اشتباه برای رفع اشکال' : 'Wrong answers to revisit'}
            </h3>
            <div className="divide-y divide-current/10 border-t border-b border-current/10">
              {wrongItems.map((item) => {
                const desc = findExamQuestionDescriptor(item.examId, item.questionId);
                return (
                  <div
                    key={item.key}
                    data-testid="review-wrong-item"
                    data-question-id={item.questionId}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-sm font-bold leading-snug">
                        {desc
                          ? isFa
                            ? desc.labelFa
                            : desc.labelEn
                          : `${formatExamTitle(item.examId, isFa)} · ${item.questionId}`}
                      </p>
                      <p className={`text-xs ${mutedClass}`}>
                        <span>{isFa ? item.reasonFa : item.reasonEn}</span>
                        <span aria-hidden="true"> · </span>
                        <span>
                          {item.attemptSource === 'local_import'
                            ? isFa
                              ? 'منبع: پشتیبان منتقل‌شده'
                              : 'Source: imported'
                            : isFa
                              ? 'منبع: آزمون زنده'
                              : 'Source: live attempt'}
                        </span>
                        {desc?.sectionKey && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <bdi dir="ltr" className="font-mono">
                              {desc.sectionKey}
                            </bdi>
                          </>
                        )}
                      </p>
                    </div>
                    {item.facultyId && item.contentId && (
                      <button
                        type="button"
                        onClick={() => onOpenFaculties(item.facultyId, item.contentId)}
                        className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer whitespace-nowrap ${subtleBtnClass}`}
                      >
                        <span>{isFa ? 'بازگشت به مبحث' : 'Open topic'}</span>
                        <DirArrow className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Due Flashcards Queue */}
        {dueFlashcards.length > 0 && (
          <div className="space-y-3">
            <h3 className={`text-xs font-bold uppercase tracking-wide ${mutedClass}`}>
              {isFa ? 'فلش‌کارت‌های سررسید امروز' : 'Due flashcards'}
            </h3>
            <div className="divide-y divide-current/10 border-t border-b border-current/10">
              {dueFlashcards.map((card) => {
                const key = `${card.deckId}:${card.cardId}`;
                const desc = findFlashcardDescriptor(card.deckId, card.cardId);
                const revealed = Boolean(revealedKeys[key]);
                const busy = submittingKey === key;

                return (
                  <div
                    key={card.key}
                    data-testid="review-flashcard-item"
                    data-card-id={card.cardId}
                    className="py-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className={`text-xs ${mutedClass}`}>
                        <span>{isFa ? card.reasonFa : card.reasonEn}</span>
                        {desc?.sectionKey && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <bdi dir="ltr" className="font-mono">
                              {desc.sectionKey}
                            </bdi>
                          </>
                        )}
                      </p>
                      <span className={`text-xs tabular-nums ${mutedClass}`}>
                        {isFa
                          ? `تکرار: ${fmtNum(card.repetitions)} · فاصله: ${fmtNum(card.intervalDays)} روز`
                          : `Reps: ${fmtNum(card.repetitions)} · Interval: ${fmtNum(card.intervalDays)}d`}
                      </span>
                    </div>

                    <p className="text-base font-bold leading-relaxed">
                      {desc
                        ? isFa
                          ? desc.promptFa
                          : desc.promptEn
                        : `${card.deckId} / ${card.cardId}`}
                    </p>

                    {revealed ? (
                      <div className="space-y-3 pt-1">
                        <p className={`text-sm leading-relaxed border-s-2 border-[#0066D6] ps-3 ${mutedClass}`}>
                          {desc
                            ? isFa
                              ? desc.answerFa
                              : desc.answerEn
                            : isFa
                              ? 'پاسخ را در ذهن مرور کردید؛ میزان تسلط خود را ثبت کنید.'
                              : 'Rate how well you recalled this card.'}
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {RATING_BUTTONS.map((btn) => (
                            <button
                              key={btn.rating}
                              type="button"
                              disabled={busy}
                              data-testid={`rate-card-${card.cardId}-${btn.rating}`}
                              onClick={() => void handleRateCard(card.deckId, card.cardId, btn.rating)}
                              className={`min-h-[44px] px-3 rounded-xl border text-sm font-bold flex flex-col items-center justify-center transition-colors cursor-pointer disabled:opacity-50 ${
                                btn.rating === 'good'
                                  ? 'bg-[#0066D6] hover:bg-[#0055B3] border-[#0066D6] text-white'
                                  : subtleBtnClass
                              }`}
                            >
                              <span>{isFa ? btn.fa : btn.en}</span>
                              <span className="text-[11px] font-normal opacity-80">
                                {isFa ? btn.hintFa : btn.hintEn}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          data-testid={`reveal-card-${card.cardId}`}
                          onClick={() => setRevealedKeys((prev) => ({ ...prev, [key]: true }))}
                          className={`min-h-[44px] px-4 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${subtleBtnClass}`}
                        >
                          <Eye className="w-4 h-4" />
                          <span>{isFa ? 'نمایش پاسخ و ثبت مرور' : 'Show answer & rate'}</span>
                        </button>
                        {card.facultyId && card.contentId && (
                          <button
                            type="button"
                            onClick={() => onOpenFaculties(card.facultyId, card.contentId)}
                            className="min-h-[44px] px-3 text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline cursor-pointer"
                          >
                            {isFa ? 'مشاهده در فصل' : 'Open chapter'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Calm Empty State + Chopra Ch. 8 Core Flashcard Practice Starter */}
        {totalDue === 0 && (
          <div className="py-2 space-y-3">
            <p className="text-sm font-semibold">
              {isFa
                ? 'صف مرور امروز شما پاک است — هیچ کارت سررسید یا خطای رفع‌نشده‌ای ندارید.'
                : 'Your review queue is clear — no overdue cards or unresolved wrong answers.'}
            </p>
            <p className={`text-xs ${mutedClass}`}>
              {isFa
                ? 'می‌توانید مرور مفهومی فصل ۸ چوپرا را همین‌جا شروع کنید یا خودآزمایی فصل را انجام دهید.'
                : 'You can start spaced-repetition practice on Chopra Chapter 8 cards right here or take the chapter checkpoint.'}
            </p>
          </div>
        )}

        {/* Expandable Chopra Ch. 8 Spaced-Repetition Deck */}
        <div className="pt-2 border-t border-current/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold">
                {isFa ? 'بستهٔ مرور مفاهیم کلیدی فصل ۸ چوپرا' : 'Chopra Ch. 8 Core Flashcard Deck'}
              </h3>
              <p className={`text-xs ${mutedClass}`}>
                {isFa
                  ? '۴ کارت مفهومی با زمان‌بندی SM-2 و همگام‌سازی مستقیم در PostgreSQL'
                  : '4 conceptual cards scheduled with bounded SM-2 in PostgreSQL'}
              </p>
            </div>
            <button
              type="button"
              data-testid="toggle-ch08-deck-btn"
              onClick={() => setShowCh08Starter((v) => !v)}
              className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${subtleBtnClass}`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>
                {showCh08Starter
                  ? isFa
                    ? 'بستن کارت‌ها'
                    : 'Hide cards'
                  : isFa
                    ? 'تمرین کارت‌های فصل ۸'
                    : 'Practice Ch. 8 cards'}
              </span>
            </button>
          </div>

          {showCh08Starter && (
            <div className="divide-y divide-current/10 border-t border-current/10">
              {CHOPRA_CH08_FLASHCARDS.map((card) => {
                const key = `${card.deckId}:${card.cardId}`;
                const tracked = trackedCardIds.get(key);
                const revealed = Boolean(revealedKeys[key]);
                const busy = submittingKey === key;
                return (
                  <div
                    key={key}
                    data-testid={`ch08-deck-card-${card.cardId}`}
                    className="py-3.5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className={`text-xs font-mono ${mutedClass}`}>
                        <bdi dir="ltr">{card.sectionKey}</bdi>
                      </span>
                      <span className={`text-xs tabular-nums ${mutedClass}`}>
                        {tracked
                          ? isFa
                            ? `زمان‌بندی‌شده · فاصله ${fmtNum(tracked.intervalDays)} روز`
                            : `Scheduled · ${fmtNum(tracked.intervalDays)}d interval`
                          : isFa
                            ? 'کارت جدید'
                            : 'New card'}
                      </span>
                    </div>
                    <p className="text-sm font-bold leading-relaxed">
                      {isFa ? card.promptFa : card.promptEn}
                    </p>
                    {revealed ? (
                      <div className="space-y-2.5">
                        <p className={`text-sm leading-relaxed border-s-2 border-[#0066D6] ps-3 ${mutedClass}`}>
                          {isFa ? card.answerFa : card.answerEn}
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {RATING_BUTTONS.map((btn) => (
                            <button
                              key={btn.rating}
                              type="button"
                              disabled={busy}
                              data-testid={`starter-rate-${card.cardId}-${btn.rating}`}
                              onClick={() => void handleRateCard(card.deckId, card.cardId, btn.rating)}
                              className={`min-h-[40px] px-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                                btn.rating === 'good'
                                  ? 'bg-[#0066D6] hover:bg-[#0055B3] border-[#0066D6] text-white'
                                  : subtleBtnClass
                              }`}
                            >
                              {isFa ? btn.fa : btn.en}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        data-testid={`starter-reveal-${card.cardId}`}
                        onClick={() => setRevealedKeys((prev) => ({ ...prev, [key]: true }))}
                        className="min-h-[38px] text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline cursor-pointer"
                      >
                        {isFa ? 'نمایش پاسخ' : 'Reveal answer'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Exam Attempt History (Live vs Imported strictly separated) */}
      <section
        data-testid="exam-history-panel"
        aria-labelledby="exam-history-heading"
        className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${surfaceClass}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-current/10 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF]" />
              <h2 id="exam-history-heading" className="text-lg font-extrabold">
                {isFa ? 'تاریخچهٔ آزمون‌ها' : 'Exam Attempt History'}
              </h2>
            </div>
            <p className={`text-xs ${mutedClass}`}>
              {isFa
                ? 'نتایج آزمون‌های زنده با سوابق منتقل‌شده از مرورگر یا فایل پشتیبان کاملاً تفکیک شده‌اند.'
                : 'Live recorded attempts remain structurally separate from imported browser/backup history.'}
            </p>
          </div>

          {/* Interactive Filter Segmented Control */}
          <div
            role="group"
            aria-label={isFa ? 'فیلتر منبع آزمون‌ها' : 'Filter exam attempt source'}
            className="inline-flex items-center gap-1 p-1 rounded-xl border border-current/12 self-start"
          >
            {(
              [
                ['all', isFa ? 'همه' : 'All', examAttempts?.counts.total ?? 0],
                ['live_attempt', isFa ? 'آزمون زنده' : 'Live', examAttempts?.counts.liveAttempts ?? 0],
                ['local_import', isFa ? 'منتقل‌شده' : 'Imported', examAttempts?.counts.localImports ?? 0],
              ] as const
            ).map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                data-testid={`exam-filter-${key}`}
                aria-pressed={examFilter === key}
                onClick={() => setExamFilter(key)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                  examFilter === key
                    ? 'bg-[#0066D6] text-white'
                    : mutedClass
                }`}
              >
                {label} ({fmtNum(count)})
              </button>
            ))}
          </div>
        </div>

        {filteredAttempts.length === 0 ? (
          <div className="py-4 space-y-2">
            <p className={`text-sm ${mutedClass}`}>
              {isFa
                ? 'هنوز هیچ آزمونی در این بخش ثبت نشده است. با تکمیل خودآزمایی پایان فصل ۸ چوپرا، نتیجه و خطاهای احتمالی به‌صورت خودکار اینجا ثبت می‌شوند.'
                : 'No exam attempts recorded in this view yet. Complete the Chopra Ch. 8 checkpoint to record your first live attempt.'}
            </p>
            <button
              type="button"
              onClick={() => onOpenFaculties('fac07', 'f7_ch08')}
              className="min-h-[40px] text-xs font-bold text-[#0066D6] dark:text-[#7CC4FF] hover:underline cursor-pointer"
            >
              {isFa ? 'رفتن به فصل ۸ چوپرا' : 'Go to Chopra Ch. 8'}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-current/10">
            {filteredAttempts.map((attempt) => {
              const isImported = attempt.source === 'local_import';
              const isExpanded = expandedExamId === attempt.id;
              return (
                <div
                  key={attempt.id}
                  data-testid="exam-attempt-row"
                  data-attempt-source={attempt.source}
                  className="py-3.5 space-y-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-sm font-bold truncate">
                        {formatExamTitle(attempt.examId, isFa)}
                      </p>
                      <p className={`text-xs flex flex-wrap items-center gap-x-2 gap-y-0.5 ${mutedClass}`}>
                        <span
                          data-testid="exam-source-label"
                          className={
                            isImported
                              ? 'font-semibold text-amber-800 dark:text-amber-300'
                              : 'font-semibold text-emerald-700 dark:text-emerald-300'
                          }
                        >
                          {isImported
                            ? isFa
                              ? 'منتقل‌شده از پشتیبان / مرورگر'
                              : 'Imported from backup'
                            : isFa
                              ? 'آزمون زنده (ثبت مستقیم)'
                              : 'Live attempt'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(attempt.attemptedAt)}</span>
                        {attempt.wrongQuestionIds.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {isFa
                                ? `${fmtNum(attempt.wrongQuestionIds.length)} پاسخ اشتباه`
                                : `${fmtNum(attempt.wrongQuestionIds.length)} wrong`}
                            </span>
                          </>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 tabular-nums">
                      <div className="text-end">
                        <div className="text-base font-extrabold">
                          {fmtNum(attempt.score)} / {fmtNum(attempt.total)}
                        </div>
                        <div className={`text-xs ${mutedClass}`}>
                          {fmtNum(attempt.percent)}
                          {isFa ? '٪' : '%'}
                        </div>
                      </div>
                      {attempt.wrongQuestionIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setExpandedExamId(isExpanded ? null : attempt.id)}
                          className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${subtleBtnClass}`}
                        >
                          {isExpanded
                            ? isFa
                              ? 'بستن خطاها'
                              : 'Hide'
                            : isFa
                              ? 'بررسی خطاها'
                              : 'Review errors'}
                        </button>
                      )}
                    </div>
                  </div>

                  {isExpanded && attempt.wrongQuestionIds.length > 0 && (
                    <div className="pt-2 ps-3 border-s-2 border-current/15 space-y-1.5 text-xs">
                      {attempt.wrongQuestionIds.map((qid) => {
                        const qDesc = findExamQuestionDescriptor(attempt.examId, qid);
                        return (
                          <div key={qid} className="flex flex-wrap items-center justify-between gap-2">
                            <span className={mutedClass}>
                              {qDesc ? (isFa ? qDesc.labelFa : qDesc.labelEn) : qid}
                            </span>
                            {qDesc && (
                              <button
                                type="button"
                                onClick={() => onOpenFaculties(qDesc.facultyId, qDesc.contentId)}
                                className="font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline cursor-pointer"
                              >
                                {isFa ? 'باز کردن درس' : 'Open lesson'}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
