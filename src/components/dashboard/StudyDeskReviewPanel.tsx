import React from 'react';
import { BookOpen, Clock, RotateCcw } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { useAccountSession } from '../account/AccountSessionContext';

export interface StudyDeskReviewPanelProps {
  langMode: LangMode;
  isSepia?: boolean;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenAuthModal: () => void;
}

export const StudyDeskReviewPanel: React.FC<StudyDeskReviewPanelProps> = ({
  langMode,
  isSepia = false,
  onOpenFaculties,
  onOpenAuthModal,
}) => {
  const { status, todayReview, examAttempts } = useAccountSession();
  const isFa = langMode !== 'en';
  const card = isSepia
    ? 'bg-[#FBF7EE] border-[#DFD2B8] text-[#3B2E1E]'
    : 'bg-white dark:bg-[#102B42] border-[#D5E3EE] dark:border-[#244766] text-[#0F273B] dark:text-[#E6EDF3]';

  if (status !== 'signed_in') {
    return (
      <div className={`rounded-2xl border p-6 space-y-3 ${card}`}>
        <div className="flex items-center gap-2 font-extrabold">
          <RotateCcw className="w-5 h-5 text-[#0066D6] dark:text-[#7CC4FF]" />
          <span>{isFa ? 'مرور فاصله‌دار و سابقهٔ آزمون‌ها' : 'Spaced Review & Exam History'}</span>
        </div>
        <p className="text-sm opacity-80 leading-relaxed">
          {isFa
            ? 'برای همگام‌سازی صف مرور و نتایج آزمون‌های خود وارد حساب کاربری شوید، یا مستقیماً از دانشکده‌ها تمرین را شروع کنید.'
            : 'Sign in to sync your review queue and exam attempts, or jump straight into faculty lessons.'}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="min-h-[40px] px-4 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-xs font-bold cursor-pointer"
          >
            {isFa ? 'ورود / ثبت‌نام' : 'Sign in'}
          </button>
          <button
            type="button"
            onClick={() => onOpenFaculties(null, null)}
            className="min-h-[40px] px-4 rounded-xl border border-current/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>{isFa ? 'باز کردن دانشکده‌ها' : 'Browse faculties'}</span>
          </button>
        </div>
      </div>
    );
  }

  const dueCount = todayReview?.items?.length ?? 0;

  return (
    <div className="space-y-4">
      <div className={`rounded-2xl border p-5 space-y-3 ${card}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF]" />
            <span>{isFa ? 'مرور امروز' : 'Due Today'}</span>
          </h3>
          <span className="text-xs font-bold tabular-nums opacity-75">
            {isFa ? dueCount.toLocaleString('fa-IR') : dueCount}
          </span>
        </div>
        {dueCount === 0 ? (
          <p className="text-sm opacity-75">
            {isFa ? 'امروز موردی برای مرور ثبت نشده است.' : 'No items due for review today.'}
          </p>
        ) : (
          <ul className="divide-y divide-current/10">
            {todayReview!.items.slice(0, 10).map((item, idx) => (
              <li key={idx} className="py-2.5 text-sm flex items-center justify-between gap-2">
                <span className="truncate font-semibold">
                  {isFa ? item.reasonFa : item.reasonEn}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={`rounded-2xl border p-5 space-y-3 ${card}`}>
        <h3 className="text-sm sm:text-base font-extrabold">
          {isFa ? 'تاریخچهٔ آزمون‌ها' : 'Recent Exam Attempts'}
        </h3>
        {(examAttempts?.items.length ?? 0) === 0 ? (
          <p className="text-sm opacity-75">
            {isFa ? 'هنوز آزمونی ثبت نشده است.' : 'No exam attempts recorded yet.'}
          </p>
        ) : (
          <ul className="divide-y divide-current/10">
            {(examAttempts?.items ?? []).slice(0, 10).map((attempt) => (
              <li key={attempt.id} className="py-2.5 text-sm flex items-center justify-between gap-2">
                <span className="font-semibold truncate">{attempt.examId}</span>
                <span className="text-xs font-mono tabular-nums opacity-80">
                  {attempt.score}/{attempt.total}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
