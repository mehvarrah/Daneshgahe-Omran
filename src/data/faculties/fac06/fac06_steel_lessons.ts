import type { StandardUniversityLesson } from '../../university_lessons_types';

import { FAC06_STEEL_LESSONS_PART1 } from './fac06_steel_lessons_part1';
import { FAC06_STEEL_LESSONS_PART2 } from './fac06_steel_lessons_part2';
import { FAC06_STEEL_LESSONS_PART3 } from './fac06_steel_lessons_part3';

export const FAC06_STEEL_LESSONS: Record<string, StandardUniversityLesson> = { ...FAC06_STEEL_LESSONS_PART1, ...FAC06_STEEL_LESSONS_PART2, ...FAC06_STEEL_LESSONS_PART3 };
