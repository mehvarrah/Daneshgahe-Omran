import React from 'react';
import type { LangMode } from '../../contracts/app';
import { resolveLocalizedText } from '../../platform/i18n/bilingual';

export interface BilingualSubtitleProps {
  langMode: LangMode;
  fa: string;
  en: string;
  as?: 'p' | 'div' | 'span';
  className?: string;
}

/**
 * Standardized secondary English technical subtitle for Bilingual (`bi`) display mode (RM-07).
 * Renders nothing in `fa` or `en` modes (or when `en` duplicates `fa`), and always stamps
 * `dir="ltr" lang="en"` for clean bidirectional typography and screen-reader pronunciation.
 */
export const BilingualSubtitle: React.FC<BilingualSubtitleProps> = ({
  langMode,
  fa,
  en,
  as = 'p',
  className = 'text-xs font-medium text-[#52697A] dark:text-[#9AB1C2]',
}) => {
  const { secondary, secondaryDir, secondaryLang } = resolveLocalizedText(langMode, fa, en);
  if (!secondary) return null;

  const Tag = as;
  return (
    <Tag
      dir={secondaryDir ?? 'ltr'}
      lang={secondaryLang ?? 'en'}
      className={`text-right ${className}`}
    >
      {secondary}
    </Tag>
  );
};
