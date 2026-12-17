import type { StandardUniversityLesson } from '../university_lessons_types';
import { FLUIDS_CH01_02_LESSONS } from './chapters_01_02_lessons';
import { FLUIDS_CH03_04_LESSONS } from './chapters_03_04_lessons';

/**
 * Published Phase 5 Fluid Mechanics chapter lessons (FM-01 .. FM-04).
 * Loaded as a dedicated lazy chunk (`fluids_ch01_04`) inside Faculty 8.
 */
export const FLUIDS_CH01_04_LESSONS: Record<string, StandardUniversityLesson> = {
  ...FLUIDS_CH01_02_LESSONS,
  ...FLUIDS_CH03_04_LESSONS,
};
