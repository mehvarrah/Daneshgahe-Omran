import React, { useEffect, useRef } from 'react';
import { BookOpenText } from 'lucide-react';
import { useAcademicReader, type ReaderDocumentMeta } from './AcademicReaderContext';

interface ReaderModeToggleButtonProps {
  doc: ReaderDocumentMeta;
  className?: string;
  compact?: boolean;
}

export const ReaderModeToggleButton: React.FC<ReaderModeToggleButtonProps> = ({
  doc,
  className = '',
  compact = false,
}) => {
  const { isReaderActive, activeDoc, enterReader, exitReader, syncActiveDoc } = useAcademicReader();
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const isEn = doc.langMode === 'en';
  const isActiveForThisDoc = isReaderActive && activeDoc?.id === doc.id;

  // Keep active document metadata synced if the user moves between chapters/lessons while in Reader Mode
  useEffect(() => {
    if (isReaderActive) {
      syncActiveDoc(doc);
    }
  }, [isReaderActive, doc.id, doc.titleFa, doc.titleEn, doc.langMode, syncActiveDoc]);

  const handleClick = () => {
    if (isReaderActive) {
      exitReader();
    } else {
      enterReader(doc, btnRef.current);
    }
  };

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={handleClick}
      aria-pressed={isActiveForThisDoc}
      aria-label={
        isActiveForThisDoc
          ? isEn
            ? 'Exit Academic Reader Mode'
            : 'خروج از حالت مطالعه کتابی'
          : isEn
            ? 'Open Academic Reader Mode'
            : 'ورود به حالت مطالعه کتابی'
      }
      className={`min-h-[34px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
        isActiveForThisDoc
          ? 'bg-[#173B59] text-white border-[#173B59] dark:bg-[#0A84FF] dark:border-[#0A84FF]'
          : 'bg-[#F2F6FA] hover:bg-[#E6EFF8] text-[#173B59] border-[#173B59]/25 dark:bg-[#16293B] dark:hover:bg-[#1E354B] dark:text-[#7CC4FF] dark:border-[#7CC4FF]/30'
      } ${className}`}
    >
      <BookOpenText className="w-3.5 h-3.5 shrink-0" />
      <span className={compact ? 'hidden sm:inline' : ''}>
        {isActiveForThisDoc
          ? isEn
            ? 'Exit Reader'
            : 'خروج از مطالعه'
          : isEn
            ? 'Reader Mode'
            : 'حالت مطالعه'}
      </span>
    </button>
  );
};
