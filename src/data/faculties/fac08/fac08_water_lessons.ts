import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC08_GROUP_A_LESSONS } from './fac08_group_a_lessons';
import { FAC08_GROUP_B_LESSONS } from './fac08_group_b_lessons';
import { FAC08_GROUP_C_LESSONS } from './fac08_group_c_lessons';
import { FAC08_GROUP_D_LESSONS } from './fac08_group_d_lessons';
import { FAC08_GROUP_E_LESSONS } from './fac08_group_e_lessons';
import { FAC08_GROUP_F_LESSONS } from './fac08_group_f_lessons';
import { FAC08_GROUP_G_LESSONS } from './fac08_group_g_lessons';
import { FLUIDS_CH01_04_LESSONS } from '../../fluids_course/chapters_01_04_lessons';
import { FAC08_MSC_LESSONS } from './fac08_msc_lessons';

export const FAC08_WATER_LESSONS: Record<string, StandardUniversityLesson> = {
  ...FAC08_GROUP_A_LESSONS,
  ...FAC08_GROUP_B_LESSONS,
  ...FAC08_GROUP_C_LESSONS,
  ...FAC08_GROUP_D_LESSONS,
  ...FAC08_GROUP_E_LESSONS,
  ...FAC08_GROUP_F_LESSONS,
  ...FAC08_GROUP_G_LESSONS,
  ...FLUIDS_CH01_04_LESSONS,
  ...FAC08_MSC_LESSONS,
};
