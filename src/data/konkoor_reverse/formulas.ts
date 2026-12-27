import {FORMULAS_PART_1} from './formulas_core';
import {FORMULAS_PART_2} from './formulas_advanced';
import type {FormulaImportance, FormulaItem} from '../../contracts/konkoor_reverse';

export const FORMULA_IMPORTANCE_META: Record<
  FormulaImportance,
  {label: string; shortLabel: string; description: string; color: string; softBg: string}
> = {
  critical: {
    label: 'طلایی / فوق‌مهم',
    shortLabel: 'طلایی',
    description: 'تکرار همیشگی در اکثر یا تمام ۱۱ سال اخیر — اول این‌ها را حفظ کن',
    color: '#B45309',
    softBg: '#FEF3C7',
  },
  high: {
    label: 'پرتکرار / مهم',
    shortLabel: 'مهم',
    description: '۳ تا ۵ بار تکرار در دفترچه‌های ۱۳۹۴ تا ۱۴۰۵ — ستون فقرات درصد خوب',
    color: '#0F766E',
    softBg: '#CCFBF1',
  },
  medium: {
    label: 'مکمل / هدفمند',
    shortLabel: 'مکمل',
    description: '۱ تا ۲ بار یا ویژه رتبه‌سازی — بعد از تسلط بر طلایی و مهم',
    color: '#475569',
    softBg: '#F1F5F9',
  },
};

export const KONKOOR_FORMULAS: FormulaItem[] = [...FORMULAS_PART_1, ...FORMULAS_PART_2];
