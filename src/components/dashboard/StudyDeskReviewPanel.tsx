import { useState } from 'react';
import { BookOpen, ClipboardCheck, History } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { ExamAttemptInput } from '../../lib/dashboard/dashboard_analytics';
import { findExamQuestionDescriptor, findFlashcardDescriptor, formatExamTitle } from '../../platform/preferences/study_preferences';
import type { ReviewRatingDto } from '../../platform/storage/account_api';
import { useAccountSession } from '../account/AccountSessionContext';

export interface StudyDeskReviewPanelProps {
  langMode: LangMode;
  exams: ExamAttemptInput[];
  due: number;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenAuthModal: () => void;
}

export function StudyDeskReviewPanel({ langMode, exams, due, onOpenFaculties, onOpenAuthModal }: StudyDeskReviewPanelProps) {
  const { status, todayReview, authEnabled, submitFlashcardReview, refreshLearningDetails } = useAccountSession();
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const fa = langMode !== 'en';
  const t = (a: string, b: string) => fa ? a : b;
  const locale = fa ? 'fa-IR' : 'en-US';
  const num = (n: number) => n.toLocaleString(locale);
  const rate = async (deck: string, card: string, rating: ReviewRatingDto) => {
    setSaving(true);
    setFeedback('');
    try {
      const result = await submitFlashcardReview(deck, card, rating);
      setFeedback(result.ok ? t('مرور ثبت شد.', 'Review saved.') : t('ثبت نشد. دوباره تلاش کن.', 'Could not save. Please retry.'));
    } finally {
      setSaving(false);
    }
  };

  return <>
    <section className="desk-paper desk-panel space-y-3">
      <div className="desk-panel-title">
        <h2 className="uni-h3"><ClipboardCheck />{t('مرور امروز', 'Due today')}</h2>
        <strong>{num(due)}</strong>
      </div>
      {status !== 'signed_in' ? <>
        <p>{t('تمرین را از دانشکده‌ها شروع کن. برای زمان‌بندی مرور فلش‌کارت‌ها و پیگیری پاسخ‌های نادرست، وارد حساب دانشگاه شو.',
          'Practice in any faculty. Sign in to your university account to schedule flashcards and revisit incorrect answers.')}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="desk-primary" onClick={() => onOpenFaculties(null)}><BookOpen size={18} />{t('انتخاب درس', 'Browse faculties')}</button>
          {authEnabled && <button type="button" className="desk-outline" onClick={onOpenAuthModal}>{t('ورود به حساب', 'Sign in')}</button>}
        </div>
      </> : !todayReview ? <button type="button" className="desk-soft" onClick={() => void refreshLearningDetails()}>{t('دریافت صف مرور', 'Load review queue')}</button>
        : !todayReview.items.length ? <p>{t('امروز موردی برای مرور نداری.', 'You’re all caught up today.')}</p>
        : todayReview.items.map(item => {
          const card = item.itemKind === 'flashcard' ? findFlashcardDescriptor(item.deckId, item.cardId) : null;
          const question = item.itemKind === 'wrong_answer' ? findExamQuestionDescriptor(item.examId, item.questionId) : null;
          const faculty = item.facultyId || card?.facultyId || question?.facultyId;
          const lesson = item.contentId || card?.contentId || question?.contentId;
          return <div key={item.key} className="desk-list-row">
            <div className="grow min-w-0">
              <div className="desk-caption">{t(item.reasonFa, item.reasonEn)}</div>
              {card ? <details>
                <summary className="cursor-pointer font-bold py-3">{t(card.promptFa, card.promptEn)}</summary>
                <p className="mb-3">{t(card.answerFa, card.answerEn)}</p>
                <div className="desk-options">
                  {([['again', 'تکرار', 'Again'], ['hard', 'سخت', 'Hard'], ['good', 'خوب', 'Good'], ['easy', 'آسان', 'Easy']] as const)
                    .map(([id, a, b]) => <button type="button" key={id} disabled={saving} onClick={() => void rate(card.deckId, card.cardId, id)}>{t(a, b)}</button>)}
                </div>
              </details> : <strong>{question ? t(question.labelFa, question.labelEn)
                : item.itemKind === 'wrong_answer' ? item.questionId : item.cardId}</strong>}
            </div>
            {faculty && <button type="button" className="desk-soft" onClick={() => onOpenFaculties(faculty, lesson)}>{t('باز کردن درس', 'Open lesson')}</button>}
          </div>;
        })}
      {feedback && <div role="status">{feedback}</div>}
    </section>
    <section className="desk-paper desk-panel space-y-3">
      <h2 className="uni-h3"><History />{t('آزمون‌های اخیر', 'Recent exams')}</h2>
      {exams.length === 0 && <p className="uni-muted">{t('هنوز آزمونی ثبت نشده است.', 'No exams recorded yet.')}</p>}
      {exams.map(a => <div key={a.id} className="desk-list-row">
        <div className="min-w-0"><strong>{formatExamTitle(a.examId, fa)}</strong>
          <div className="desk-caption">{new Date(a.attemptedAt).toLocaleDateString(locale)}</div></div>
        <bdi dir="ltr">{num(a.score)} / {num(a.total)}</bdi>
      </div>)}
    </section>
  </>;
}
