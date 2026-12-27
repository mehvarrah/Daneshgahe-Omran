import type { StandardUniversityLesson } from '../../university_lessons_types';

/**
 * Faculty 10 — Technical Drawing & Masonry Deep Expansion (DR-101…MS-106)
 * Companion to CM-090 (`f10_technical_drawing`) and CM-091 (`f10_masonry`) in
 * fac10_cm_planning_quality_lessons.ts. New lessons live in this file to avoid parallel-edit
 * conflicts; registry/loader/journey wiring is done by the coordinator.
 * Codes CM-101/CM-102 are already taken (execution/PM), hence the jump
 * MS-103 -> MS-104 in the masonry sequence.
 *
 * Drawing: DR-101 standards, DR-102 projection/sections, DR-103 architectural,
 * DR-104 structural, DR-105 practical checking + AutoCAD.
 * Masonry: MS-102 materials/mortar, MS-103 confined ties (Chapter 8),
 * MS-104 geometry limits, MS-105 seismic/retrofit, MS-106 design + execution.
 *
 * References: Iranian National Building Code Chapters 2/4/5/8/9/12,
 * Publication 55 (general building specs), Publication 360 (seismic retrofit),
 * Standard 2800, Ching Architectural Graphics / Building Construction Illustrated.
 * All worked numbers are hypothetical teaching values, independently recomputed;
 * numeric code limits must be read from the current code edition before design.
 */
import { FAC10_DRAWING_MASONRY_LESSONS_PART1 } from './fac10_drawing_masonry_lessons_part1';
import { FAC10_DRAWING_MASONRY_LESSONS_PART2 } from './fac10_drawing_masonry_lessons_part2';
import { FAC10_DRAWING_MASONRY_LESSONS_PART3 } from './fac10_drawing_masonry_lessons_part3';

export const FAC10_DRAWING_MASONRY_LESSONS: Record<string, StandardUniversityLesson> = { ...FAC10_DRAWING_MASONRY_LESSONS_PART1, ...FAC10_DRAWING_MASONRY_LESSONS_PART2, ...FAC10_DRAWING_MASONRY_LESSONS_PART3 };
