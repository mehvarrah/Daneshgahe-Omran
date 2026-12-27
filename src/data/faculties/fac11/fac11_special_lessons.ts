import type { StandardUniversityLesson } from '../../university_lessons_types';
import { F11_BRIDGES_LESSON } from './f11_bridges_lesson';
import { F11_BRIDGE_DESIGN_LESSON } from './f11_bridge_design_lesson';
import { F11_TUNNELS_LESSON } from './f11_tunnels_lesson';
import { F11_UNDERGROUND_LESSON } from './f11_underground_lesson';
import { F11_TALL_LESSON } from './f11_tall_lesson';
import { F11_INDUSTRIAL_LESSON } from './f11_industrial_lesson';
import { F11_OFFSHORE_LESSON } from './f11_offshore_lesson';
import { F11_COASTAL_LESSON } from './f11_coastal_lesson';
import { F11_SPECIAL_LESSON } from './f11_special_lesson';
import { FAC11_MSC_MARINE_LESSONS } from './fac11_msc_marine_lessons';

export const FAC11_SPECIAL_LESSONS: Record<string, StandardUniversityLesson> = {
  f11_bridges: F11_BRIDGES_LESSON,

  f11_bridge_design: F11_BRIDGE_DESIGN_LESSON,

  f11_tunnels: F11_TUNNELS_LESSON,

  f11_underground: F11_UNDERGROUND_LESSON,

  f11_tall: F11_TALL_LESSON,

  f11_industrial: F11_INDUSTRIAL_LESSON,

  f11_offshore: F11_OFFSHORE_LESSON,

  f11_coastal: F11_COASTAL_LESSON,

  f11_special: F11_SPECIAL_LESSON,

  ...FAC11_MSC_MARINE_LESSONS,
};
