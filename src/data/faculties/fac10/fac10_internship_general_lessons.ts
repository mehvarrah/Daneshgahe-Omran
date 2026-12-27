import type { StandardUniversityLesson } from '../../university_lessons_types';

/**
 * Faculty 10 — Internship & General/Professional completion lessons.
 * Extends the existing CM-092 (`f10_internship`) and CM-093
 * (`f10_general_courses`) lessons in fac10_cm_planning_quality_lessons.ts:
 * - Internship (CM-094..CM-098): placement & site safety (Code Ch. 12),
 *   drawings/minutes/daily report, site takeoff & introductory interim
 *   billing, materials QC site tests, technical report/defense, supervisor
 *   vs executor ethics and site correspondence.
 * - General & professional (GN-101, GN-102, GN-103..GN-105; CM-101/CM-102
 *   are already taken by f10_execution/f10_pm): BSc curriculum planning,
 *   engineering ethics, engineering law/contracts/license orientation,
 *   professional skills, technical English.
 * General-course content (religious studies, Persian, physical education)
 * is intentionally NOT covered here; those courses are taken at the
 * student's home university and are only planned in GN-101.
 * All worked-example numbers are teaching-hypothetical and were recomputed
 * independently with Python. Registry/loader/journey wiring is done by the
 * coordinator; this file only exports the lesson record.
 */
import { FAC10_INTERNSHIP_GENERAL_LESSONS_PART1 } from './fac10_internship_general_lessons_part1';
import { FAC10_INTERNSHIP_GENERAL_LESSONS_PART2 } from './fac10_internship_general_lessons_part2';
import { FAC10_INTERNSHIP_GENERAL_LESSONS_PART3 } from './fac10_internship_general_lessons_part3';

export const FAC10_INTERNSHIP_GENERAL_LESSONS: Record<string, StandardUniversityLesson> = { ...FAC10_INTERNSHIP_GENERAL_LESSONS_PART1, ...FAC10_INTERNSHIP_GENERAL_LESSONS_PART2, ...FAC10_INTERNSHIP_GENERAL_LESSONS_PART3 };
