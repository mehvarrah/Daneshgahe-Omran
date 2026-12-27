import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC10_CM_PLANNING_QUALITY_LESSONS } from './fac10_cm_planning_quality_lessons';
import { FAC10_CM_QUANTITY_TAKEOFF_LESSONS } from './fac10_cm_quantity_takeoff_lessons';
import { FAC10_CM_COST_ESTIMATION_LESSONS } from './fac10_cm_cost_estimation_lessons';
import { FAC10_CM_CONTRACTS_BILLING_LESSONS } from './fac10_cm_contracts_billing_lessons';
import { FAC10_CM_STATEMENTS_LESSONS } from './fac10_cm_statements_lessons';
import { FAC10_CM_STATEMENTS_CORRECTIONS_LESSONS } from './fac10_cm_statements_corrections_lessons';
import { FAC10_CM_RISK_DOCUMENTS_LESSONS } from './fac10_cm_risk_documents_lessons';
import { FAC10_CM_SCHEDULING_CPM_LESSONS } from './fac10_cm_scheduling_cpm_lessons';
import { FAC10_CM_EARTHWORK_EQUIPMENT_LESSONS } from './fac10_cm_earthwork_equipment_lessons';
import { FAC10_CM_FINANCE_CASHFLOW_LESSONS } from './fac10_cm_finance_cashflow_lessons';
import { FAC10_CM_BIM_QUANTITY_LESSONS } from './fac10_cm_bim_quantity_lessons';
import { FAC10_DRAWING_MASONRY_LESSONS } from './fac10_drawing_masonry_lessons';
import { FAC10_INTERNSHIP_GENERAL_LESSONS } from './fac10_internship_general_lessons';
import { FAC10_MSC_LESSONS } from './fac10_msc_lessons';

const pick = (map: Record<string, StandardUniversityLesson>, prefix: string) =>
  Object.fromEntries(Object.entries(map).filter(([id]) => id.startsWith(prefix)));
const omit = (map: Record<string, StandardUniversityLesson>, prefixes: string[]) =>
  Object.fromEntries(Object.entries(map).filter(([id]) => !prefixes.some((pre) => id.startsWith(pre))));

export const FAC10_CONSTRUCTION_LESSONS: Record<string, StandardUniversityLesson> = {
  ...omit(FAC10_CM_PLANNING_QUALITY_LESSONS, ['f10_technical_drawing', 'f10_general_courses']),
  ...FAC10_CM_QUANTITY_TAKEOFF_LESSONS,
  ...FAC10_CM_COST_ESTIMATION_LESSONS,
  ...FAC10_CM_CONTRACTS_BILLING_LESSONS,
  ...FAC10_CM_STATEMENTS_LESSONS,
  ...FAC10_CM_STATEMENTS_CORRECTIONS_LESSONS,
  ...FAC10_CM_RISK_DOCUMENTS_LESSONS,
  ...FAC10_CM_SCHEDULING_CPM_LESSONS,
  ...FAC10_CM_EARTHWORK_EQUIPMENT_LESSONS,
  ...FAC10_CM_FINANCE_CASHFLOW_LESSONS,
  ...FAC10_CM_BIM_QUANTITY_LESSONS,
  ...pick(FAC10_DRAWING_MASONRY_LESSONS, 'f10_masonry'),
  ...pick(FAC10_INTERNSHIP_GENERAL_LESSONS, 'f10_internship'),
  ...FAC10_MSC_LESSONS,
};
