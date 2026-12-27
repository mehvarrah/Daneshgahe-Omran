import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC10_PHASE3_LESSONS } from './fac10_phase3_lessons';
import { FAC10_PHASE4_LESSONS } from './fac10_phase4_lessons';
import { FAC10_PHASE5_LESSONS } from './fac10_phase5_lessons';
import { FAC10_PHASE6_LESSONS } from './fac10_phase6_lessons';
import { FAC10_PHASE7_LESSONS } from './fac10_phase7_lessons';
import { FAC10_PHASE8_LESSONS } from './fac10_phase8_lessons';
import { FAC10_PHASE9_LESSONS } from './fac10_phase9_lessons';
import { FAC10_PHASE10_LESSONS } from './fac10_phase10_lessons';
import { FAC10_PHASE11_LESSONS } from './fac10_phase11_lessons';
import { FAC10_PHASE12_LESSONS } from './fac10_phase12_lessons';
import { FAC10_PHASE13_LESSONS } from './fac10_phase13_lessons';
import { FAC10_DRAWING_MASONRY_LESSONS } from './fac10_drawing_masonry_lessons';
import { FAC10_INTERNSHIP_GENERAL_LESSONS } from './fac10_internship_general_lessons';
import { FAC10_MSC_LESSONS } from './fac10_msc_lessons';

const pick = (map: Record<string, StandardUniversityLesson>, prefix: string) =>
  Object.fromEntries(Object.entries(map).filter(([id]) => id.startsWith(prefix)));
const omit = (map: Record<string, StandardUniversityLesson>, prefixes: string[]) =>
  Object.fromEntries(Object.entries(map).filter(([id]) => !prefixes.some((pre) => id.startsWith(pre))));

export const FAC10_CONSTRUCTION_LESSONS: Record<string, StandardUniversityLesson> = {
  ...omit(FAC10_PHASE3_LESSONS, ['f10_technical_drawing', 'f10_general_courses']),
  ...FAC10_PHASE4_LESSONS,
  ...FAC10_PHASE5_LESSONS,
  ...FAC10_PHASE6_LESSONS,
  ...FAC10_PHASE7_LESSONS,
  ...FAC10_PHASE8_LESSONS,
  ...FAC10_PHASE9_LESSONS,
  ...FAC10_PHASE10_LESSONS,
  ...FAC10_PHASE11_LESSONS,
  ...FAC10_PHASE12_LESSONS,
  ...FAC10_PHASE13_LESSONS,
  ...pick(FAC10_DRAWING_MASONRY_LESSONS, 'f10_masonry'),
  ...pick(FAC10_INTERNSHIP_GENERAL_LESSONS, 'f10_internship'),
  ...FAC10_MSC_LESSONS,
};
