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

export const FAC10_CONSTRUCTION_LESSONS: Record<string, StandardUniversityLesson> = {
  ...FAC10_PHASE3_LESSONS,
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
};
