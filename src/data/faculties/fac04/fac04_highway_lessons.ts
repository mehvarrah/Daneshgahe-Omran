import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC04_GEOMETRIC_DESIGN_LESSONS } from './fac04_geometric_design_lessons';
import { FAC04_PAVEMENT_LESSONS } from './fac04_pavement_lessons';
import { FAC04_TRAFFIC_LESSONS } from './fac04_traffic_lessons';
import { FAC04_DRAINAGE_EARTHWORK_LESSONS } from './fac04_drainage_earthwork_lessons';
import { FAC04_TRANSIT_CAPSTONE_LESSONS } from './fac04_transit_capstone_lessons';
import { FAC04_MSC_LESSONS } from './fac04_msc_lessons';

export const FAC04_HIGHWAY_LESSONS: Record<string, StandardUniversityLesson> = {
  ...FAC04_GEOMETRIC_DESIGN_LESSONS,
  ...FAC04_PAVEMENT_LESSONS,
  ...FAC04_TRAFFIC_LESSONS,
  ...FAC04_DRAINAGE_EARTHWORK_LESSONS,
  ...FAC04_TRANSIT_CAPSTONE_LESSONS,
  ...FAC04_MSC_LESSONS,
};
