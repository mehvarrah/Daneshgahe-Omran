/**
 * Faculty 12 — Track A: Prerequisites & Foundational Bridge (مسیر A: پیش‌نیازها و جبران پایه)
 * Covers the 4 Track A math lessons plus full basic-science coverage
 * (Physics I, Physics II and General Chemistry, 5 lessons each):
 * - f12_a1 (MATH-A1): Foundational Algebra, Exponents, Radicals & Logarithms
 * - f12_a2 (MATH-A2): Equations, Inequalities, Trigonometry & Analytic Geometry
 * - f12_a3 (MATH-A3): Vectors, Coordinate Systems & Function Concepts
 * - f12_a4 (MATH-A4): Unit Conversion, Scientific Notation, Dimensional Analysis & Estimation
 * - f12_physics1..f12_physics1_oscillation (SCI-P1..SCI-P1-5): Physics I
 * - f12_physics2..f12_physics2_magnetism_optics (SCI-P2..SCI-P2-5): Physics II
 * - f12_chemistry..f12_chemistry_cement_materials (SCI-C1..SCI-C1-5): General Chemistry
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC12_LAST_REVIEW_DATE } from './fac12_core_curriculum';

const STD_DISCLAIMER_FA =
  'اعداد به‌کاررفته در مثال‌ها و مطالعات موردی این درس «داده آموزشی فرضی» برای درک مفاهیم ریاضی و مهندسی هستند و جایگزین محاسبات اجرایی یا آیین‌نامه‌های رسمی پروژه نمی‌شوند.';
const STD_DISCLAIMER_EN =
  'Numerical values in worked examples and case studies are hypothetical educational data for mathematical mastery and do not replace official design codes or project calculations.';

import { FAC12_TRACK_A_LESSONS_PART1 } from './fac12_track_a_lessons_part1';
import { FAC12_TRACK_A_LESSONS_PART2 } from './fac12_track_a_lessons_part2';
import { FAC12_TRACK_A_LESSONS_PART3 } from './fac12_track_a_lessons_part3';

export const FAC12_TRACK_A_LESSONS: Record<string, StandardUniversityLesson> = { ...FAC12_TRACK_A_LESSONS_PART1, ...FAC12_TRACK_A_LESSONS_PART2, ...FAC12_TRACK_A_LESSONS_PART3 };
