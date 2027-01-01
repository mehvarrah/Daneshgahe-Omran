import React from 'react';
import { ArrowLeft, ArrowRight, Presentation } from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import type { RelatedPresentationLink } from '../../lib/presentation/auto_presentation';

interface AutoPresentationCrossLinkCardProps {
  link: RelatedPresentationLink;
  langMode?: LangMode;
  onOpen: (link: RelatedPresentationLink) => void;
}

/**
 * Compact companion card shown on related lessons/chapters that share a 9-stage
 * interactive auto-presentation without duplicating conflicting routes.
 */
export const AutoPresentationCrossLinkCard: React.FC<AutoPresentationCrossLinkCardProps> = ({
  link,
  langMode = 'fa',
  onOpen,
}) => {
  const isFa = langMode !== 'en';
  return (
    <aside
      dir={isFa ? 'rtl' : 'ltr'}
      data-testid={`auto-presentation-crosslink-${link.sourceId}`}
      className="uni-panel rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#111D22] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="space-y-1 min-w-0">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#0066D6] dark:text-sky-400">
          <Presentation className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{isFa ? 'ارائهٔ خودکار تعاملی مرتبط (۹ مرحله)' : 'Related Interactive Presentation (9 stages)'}</span>
        </div>
        <h3 className="text-sm sm:text-[15px] font-extrabold text-[#173B59] dark:text-white text-start leading-snug">
          {isFa ? link.titleFa : link.titleEn}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300 text-start leading-relaxed">
          {isFa ? link.descriptionFa : link.descriptionEn}
        </p>
      </div>

      <a
        href={link.targetRoute}
        onClick={(e) => {
          e.preventDefault();
          onOpen(link);
        }}
        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors shrink-0 self-start sm:self-center"
      >
        <span>{isFa ? 'مشاهدهٔ ارائهٔ تعاملی' : 'Open presentation'}</span>
        {isFa ? (
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
        ) : (
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        )}
      </a>
    </aside>
  );
};

export default AutoPresentationCrossLinkCard;
