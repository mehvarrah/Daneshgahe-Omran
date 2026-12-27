import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC05_RC_SHEAR_TORSION_LESSONS } from './fac05_rc_shear_torsion_lessons';
import { FAC05_RC_SHEAR_WALL_LESSONS } from './fac05_rc_shear_wall_lessons';
import { FAC05_RC_ETABS_PUSHOVER_LESSONS } from './fac05_rc_etabs_pushover_lessons';

import { FAC05_CONCRETE_LESSONS_PART1 } from './fac05_concrete_lessons_part1';
import { FAC05_CONCRETE_LESSONS_PART2 } from './fac05_concrete_lessons_part2';
import { FAC05_CONCRETE_LESSONS_PART3 } from './fac05_concrete_lessons_part3';

export const FAC05_CONCRETE_LESSONS: Record<string, StandardUniversityLesson> = { ...FAC05_CONCRETE_LESSONS_PART1, ...FAC05_CONCRETE_LESSONS_PART2, ...FAC05_CONCRETE_LESSONS_PART3 };
