import type { FormulaImportance, ShortcutCategory, SubjectId } from '../../contracts/konkoor_reverse';

/**
 * WCAG AA Light + Dark mode semantic color classes for Reverse Engineering Hub.
 * Avoids low-contrast hardcoded hex colors on dark #102B42 cards.
 */
export const SUBJECT_TEXT_CLASS: Record<SubjectId, string> = {
  english: 'text-[#0066D6] dark:text-[#64B5FF]',
  math: 'text-[#155CAF] dark:text-[#7CC4FF]',
  solids: 'text-[#334E68] dark:text-[#B8CEE2]',
  geotech: 'text-[#9A5B13] dark:text-[#FCD34D]',
  fluids: 'text-[#0D6E7A] dark:text-[#5EEAD4]',
  design: 'text-[#7C4D3A] dark:text-[#FDBA74]',
};

export const SUBJECT_DOT_CLASS: Record<SubjectId, string> = {
  english: 'bg-[#0066D6] dark:bg-[#64B5FF]',
  math: 'bg-[#155CAF] dark:bg-[#7CC4FF]',
  solids: 'bg-[#3B556E] dark:bg-[#93B4D1]',
  geotech: 'bg-[#9A5B13] dark:bg-[#F59E0B]',
  fluids: 'bg-[#0D6E7A] dark:bg-[#2DD4BF]',
  design: 'bg-[#7C4D3A] dark:bg-[#FB923C]',
};

export const SHORTCUT_CATEGORY_TEXT_CLASS: Record<ShortcutCategory, string> = {
  ...SUBJECT_TEXT_CLASS,
  general: 'text-[#475569] dark:text-[#9AC0DC]',
};

export const FORMULA_IMPORTANCE_TEXT_CLASS: Record<FormulaImportance, string> = {
  critical: 'text-[#98500E] dark:text-[#FFD78B]',
  high: 'text-[#0066D6] dark:text-[#64B5FF]',
  medium: 'text-[#516B7E] dark:text-[#9AC0DC]',
};

export const FORMULA_STATUS_TEXT_CLASS: Record<'new' | 'due' | 'learning' | 'mastered', string> = {
  new: 'text-[#516B7E] dark:text-[#9AC0DC]',
  due: 'text-rose-700 dark:text-rose-300',
  learning: 'text-[#98500E] dark:text-[#FFD78B]',
  mastered: 'text-emerald-700 dark:text-emerald-300',
};
