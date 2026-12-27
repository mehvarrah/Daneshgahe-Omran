import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { FacultyCurriculumNode } from '../../lib/learning/study_progress';
import { RichMathText } from './TextbookMath';

interface LessonNavigationProps {
  fa: boolean;
  prevNode?: FacultyCurriculumNode | null;
  nextNode?: FacultyCurriculumNode | null;
  onNavigateNode?: (node: FacultyCurriculumNode) => void;
  onBackToFaculty: () => void;
  compact?: boolean;
}

export function LessonNavigation({
  fa, prevNode, nextNode, onNavigateNode, onBackToFaculty, compact,
}: LessonNavigationProps) {
  if (compact && (!onNavigateNode || (!prevNode && !nextNode))) return null;

  function link(node: FacultyCurriculumNode | null | undefined, next: boolean) {
    const target = onNavigateNode ? node : null;
    const Arrow = fa === next ? ChevronLeft : ChevronRight;
    const title = target
      ? (fa ? target.titleFa : target.titleEn)
      : (fa ? 'بازگشت به دانشکده' : 'Back to faculty');
    const label = !target && !compact
      ? (next ? (fa ? 'پایان سرفصل‌ها' : 'End of syllabus') : (fa ? 'آغاز سرفصل‌ها' : 'Start of syllabus'))
      : next
        ? (target?.kind === 'chapter' ? (fa ? 'فصل بعدی' : 'Next chapter') : (fa ? 'درس بعدی' : 'Next lesson'))
        : (target?.kind === 'chapter' ? (fa ? 'فصل قبلی' : 'Previous chapter') : (fa ? 'درس قبلی' : 'Previous lesson'));

    return (
      <button
        type="button"
        onClick={() => target && onNavigateNode ? onNavigateNode(target) : onBackToFaculty()}
        disabled={compact && !target}
        aria-label={target || !compact ? `${label} · ${title}` : label}
        title={compact && target ? title : undefined}
        className={`flex items-center cursor-pointer disabled:opacity-40 disabled:cursor-default
          ${compact ? 'min-h-11 min-w-11 rounded-full px-2 sm:px-3 text-xs font-bold gap-1 justify-center' : 'min-w-0 p-4 rounded-2xl gap-2.5 text-start'}
          ${next ? 'flex-row-reverse lg-btn-tinted bg-[#0065cf] text-white hover:bg-[#0054b5]' : 'lg-btn-clear'}`}
      >
        <Arrow size={compact ? 16 : 20} className="shrink-0" aria-hidden="true" />
        {compact ? (
          <span className="hidden min-[380px]:inline">{next ? (fa ? 'بعدی' : 'Next') : (fa ? 'قبلی' : 'Prev')}</span>
        ) : (
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-medium">
              {label}{target && <> · <bdi dir="ltr">{target.code}</bdi></>}
            </span>
            <span className="block mt-1 text-sm leading-6 font-bold [overflow-wrap:anywhere]">
              <RichMathText text={title} />
            </span>
          </span>
        )}
      </button>
    );
  }

  return (
    <div className={compact ? 'flex gap-1 sm:gap-2' : 'grid grid-cols-1 sm:grid-cols-2 gap-3'}>
      {link(prevNode, false)}
      {link(nextNode, true)}
    </div>
  );
}
