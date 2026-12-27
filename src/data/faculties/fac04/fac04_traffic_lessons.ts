import type { StandardUniversityLesson } from '../../university_lessons_types';

import { FAC04_TRAFFIC_LESSONS_PART1 } from './fac04_traffic_lessons_part1';
import { FAC04_TRAFFIC_LESSONS_PART2 } from './fac04_traffic_lessons_part2';
import { FAC04_TRAFFIC_LESSONS_PART3 } from './fac04_traffic_lessons_part3';

export const FAC04_TRAFFIC_LESSONS: Record<string, StandardUniversityLesson> = { ...FAC04_TRAFFIC_LESSONS_PART1, ...FAC04_TRAFFIC_LESSONS_PART2, ...FAC04_TRAFFIC_LESSONS_PART3 };
