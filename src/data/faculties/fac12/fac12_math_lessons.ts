/**
 * Faculty 12: Mathematics & Computational Civil Engineering (fac12 / CE-000)
 * Aggregator for modular track lesson files (populated incrementally in Phases 3–8).
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC12_TRACK_A_LESSONS } from './fac12_track_a_lessons';
import { FAC12_TRACK_B_LESSONS } from './fac12_track_b_lessons';
import { FAC12_TRACK_C_LESSONS } from './fac12_track_c_lessons';
import { FAC12_TRACK_D_LESSONS } from './fac12_track_d_lessons';
import { FAC12_TRACK_E_LESSONS } from './fac12_track_e_lessons';
import { FAC12_TRACK_F_LESSONS } from './fac12_track_f_lessons';
import { FAC12_TRACK_G_LESSONS } from './fac12_track_g_lessons';
import { FAC12_TRACK_H_LESSONS } from './fac12_track_h_lessons';
import { FAC12_TRACK_I_LESSONS } from './fac12_track_i_lessons';
import { FAC12_TRACK_J_LESSONS } from './fac12_track_j_lessons';
import { FAC12_TRACK_K_LESSONS } from './fac12_track_k_lessons';
import { FAC12_MSC_LESSONS } from './fac12_msc_lessons';

export const FAC12_MATH_LESSONS: Record<string, StandardUniversityLesson> = {
  // Phase 3: Track A (Prerequisites), Track B (Calculus I), Track C (Calculus II)
  ...Object.fromEntries(Object.entries(FAC12_TRACK_A_LESSONS).filter(([id]) => !id.startsWith('f12_physics') && !id.startsWith('f12_chemistry'))),
  ...FAC12_TRACK_B_LESSONS,
  ...FAC12_TRACK_C_LESSONS,
  // Phase 4: Track D (Linear Algebra & Matrices)
  ...FAC12_TRACK_D_LESSONS,
  // Phase 5: Track E (ODEs) & Track F (Engineering Mathematics)
  ...FAC12_TRACK_E_LESSONS,
  ...FAC12_TRACK_F_LESSONS,
  // Phase 6: Track G (Numerical Methods) & Track J (Scientific Computing)
  ...FAC12_TRACK_G_LESSONS,
  ...FAC12_TRACK_J_LESSONS,
  // Phase 7: Track H (Engineering Probability & Statistics)
  ...FAC12_TRACK_H_LESSONS,
  // Phase 8: Track I (Optimization) & Track K (Advanced Civil Math)
  ...FAC12_TRACK_I_LESSONS,
  ...FAC12_TRACK_K_LESSONS,
  // MSc shared graduate core (CORE-501..505)
  ...FAC12_MSC_LESSONS,
};
