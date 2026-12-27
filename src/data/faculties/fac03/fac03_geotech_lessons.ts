import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC03_MSC_LESSONS } from './fac03_msc_lessons';

import { FAC03_GEOTECH_LESSONS_PART1 } from './fac03_geotech_lessons_part1';
import { FAC03_GEOTECH_LESSONS_PART2 } from './fac03_geotech_lessons_part2';
import { FAC03_GEOTECH_LESSONS_PART3 } from './fac03_geotech_lessons_part3';

export const FAC03_GEOTECH_LESSONS: Record<string, StandardUniversityLesson> = {
  ...FAC03_GEOTECH_LESSONS_PART1,
  ...FAC03_GEOTECH_LESSONS_PART2,
  ...FAC03_GEOTECH_LESSONS_PART3,
  ...FAC03_MSC_LESSONS,
};
