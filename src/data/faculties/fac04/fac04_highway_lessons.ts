import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC04_PART1_GEOMETRIC_LESSONS } from './fac04_part1_geometric_lessons';
import { FAC04_PART2_PAVEMENT_LESSONS } from './fac04_part2_pavement_lessons';
import { FAC04_PART3_TRAFFIC_LESSONS } from './fac04_part3_traffic_lessons';
import { FAC04_PART4_DRAINAGE_EARTHWORK_LESSONS } from './fac04_part4_drainage_earthwork_lessons';
import { FAC04_PART5_TRANSIT_CAPSTONE_LESSONS } from './fac04_part5_transit_capstone_lessons';
import { FAC04_MSC_LESSONS } from './fac04_msc_lessons';

export const FAC04_HIGHWAY_LESSONS: Record<string, StandardUniversityLesson> = {
  ...FAC04_PART1_GEOMETRIC_LESSONS,
  ...FAC04_PART2_PAVEMENT_LESSONS,
  ...FAC04_PART3_TRAFFIC_LESSONS,
  ...FAC04_PART4_DRAINAGE_EARTHWORK_LESSONS,
  ...FAC04_PART5_TRANSIT_CAPSTONE_LESSONS,
  ...FAC04_MSC_LESSONS,
};
