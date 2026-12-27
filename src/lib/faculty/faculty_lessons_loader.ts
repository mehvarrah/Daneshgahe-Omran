import { useCallback, useEffect, useState } from 'react';
import type { StandardUniversityLesson } from '../../data/university_lessons_types';

export type FacultyLessonsMap = Record<string, StandardUniversityLesson>;

/**
 * Lightweight constant matching FAC12_VIRTUAL_LABS.filter(l => l.status === 'active').length.
 * Verified by unit test so UniversityHomeView never pulls the 1.1 MB fac12 chunk on initial load.
 */
export const FAC12_ACTIVE_VIRTUAL_LABS_COUNT = 15;

type ChunkLoader = () => Promise<FacultyLessonsMap>;

/** Keep only lessons whose id starts with one of the prefixes (fac14 basic-sciences picks). */
function pickByPrefix(map: FacultyLessonsMap, prefixes: readonly string[]): FacultyLessonsMap {
  const out: FacultyLessonsMap = {};
  for (const [id, lesson] of Object.entries(map)) {
    if (prefixes.some((pre) => id.startsWith(pre))) out[id] = lesson;
  }
  return out;
}

/** Drop lessons whose id starts with one of the prefixes (moved to fac14). */
function omitByPrefix(map: FacultyLessonsMap, prefixes: readonly string[]): FacultyLessonsMap {
  const out: FacultyLessonsMap = {};
  for (const [id, lesson] of Object.entries(map)) {
    if (!prefixes.some((pre) => id.startsWith(pre))) out[id] = lesson;
  }
  return out;
}

const FAC14_FROM_FAC01 = ['f1_dynamics'] as const;
const FAC14_FROM_FAC12 = ['f12_physics', 'f12_chemistry'] as const;
const FAC14_FROM_FAC10_CM_PLANNING = ['f10_technical_drawing', 'f10_general_courses'] as const;
const FAC14_FROM_DRAWING = ['f10_drawing'] as const;
const FAC14_FROM_GENERAL = ['f10_general'] as const;

/**
 * Modular chunk loaders for the two largest faculty lesson banks (`fac04` and `fac10`).
 * Each sub-module emits its own Vite chunk (~85–415 KB raw / ~20–75 KB Brotli) instead
 * of a single monolithic 1.5 MB JS file, enabling:
 *  1) Priority single-chunk loading when deep-linking straight into a specific lesson.
 *  2) Parallel HTTP/2 fetching and smaller JS parse units when opening the faculty hub.
 */
const FAC04_CHUNK_LOADERS: Record<string, ChunkLoader> = {
  part1: () => import('../../data/faculties/fac04/fac04_geometric_design_lessons').then((m) => m.FAC04_GEOMETRIC_DESIGN_LESSONS),
  part2: () => import('../../data/faculties/fac04/fac04_pavement_lessons').then((m) => m.FAC04_PAVEMENT_LESSONS),
  part3: () => import('../../data/faculties/fac04/fac04_traffic_lessons').then((m) => m.FAC04_TRAFFIC_LESSONS),
  part4: () =>
    import('../../data/faculties/fac04/fac04_drainage_earthwork_lessons').then((m) => m.FAC04_DRAINAGE_EARTHWORK_LESSONS),
  part5: () =>
    import('../../data/faculties/fac04/fac04_transit_capstone_lessons').then((m) => m.FAC04_TRANSIT_CAPSTONE_LESSONS),
  msc: () => import('../../data/faculties/fac04/fac04_msc_lessons').then((m) => m.FAC04_MSC_LESSONS),
};

const FAC04_LESSON_TO_CHUNK: Record<string, keyof typeof FAC04_CHUNK_LOADERS> = {
  f4_intro: 'part1',
  f4_geometric: 'part1',
  f4_curves: 'part1',
  f4_sight: 'part1',
  f4_intersections: 'part1',
  f4_flex_pave: 'part2',
  f4_rigid_pave: 'part2',
  f4_pave_eval: 'part2',
  f4_materials: 'part2',
  f4_mix_lab: 'part2',
  f4_traffic: 'part3',
  f4_capacity: 'part3',
  f4_signals: 'part3',
  f4_planning: 'part3',
  f4_sustainable_plan: 'part3',
  f4_safety: 'part3',
  f4_roadside_rsa: 'part3',
  f4_drainage: 'part4',
  f4_culvert_hydrology: 'part4',
  f4_earthwork: 'part4',
  f4_machinery: 'part4',
  f4_maintenance: 'part4',
  f4_transit_brt: 'part5',
  f4_railway_eng: 'part5',
  f4_its_smart: 'part5',
  f4_econ_cba: 'part5',
  f4_env_green: 'part5',
  f4_software_bim: 'part5',
  f4_capstone_labs: 'part5',
  f4_msc_airport_pavement: 'msc',
  f4_msc_fwd_pavement_mgmt: 'msc',
  f4_msc_travel_demand: 'msc',
  f4_msc_traffic_simulation: 'msc',
  f4_msc_freight_logistics: 'msc',
  f4_msc_road_safety: 'msc',
};

const FAC10_CHUNK_LOADERS: Record<string, ChunkLoader> = {
  phase3: () =>
    import('../../data/faculties/fac10/fac10_cm_planning_quality_lessons').then((m) => omitByPrefix(m.FAC10_CM_PLANNING_QUALITY_LESSONS, FAC14_FROM_FAC10_CM_PLANNING)),
  phase4: () => import('../../data/faculties/fac10/fac10_cm_quantity_takeoff_lessons').then((m) => m.FAC10_CM_QUANTITY_TAKEOFF_LESSONS),
  phase5: () => import('../../data/faculties/fac10/fac10_cm_cost_estimation_lessons').then((m) => m.FAC10_CM_COST_ESTIMATION_LESSONS),
  phase6: () => import('../../data/faculties/fac10/fac10_cm_contracts_billing_lessons').then((m) => m.FAC10_CM_CONTRACTS_BILLING_LESSONS),
  phase7: () => import('../../data/faculties/fac10/fac10_cm_statements_lessons').then((m) => m.FAC10_CM_STATEMENTS_LESSONS),
  phase8: () => import('../../data/faculties/fac10/fac10_cm_statements_corrections_lessons').then((m) => m.FAC10_CM_STATEMENTS_CORRECTIONS_LESSONS),
  phase9: () => import('../../data/faculties/fac10/fac10_cm_risk_documents_lessons').then((m) => m.FAC10_CM_RISK_DOCUMENTS_LESSONS),
  phase10: () => import('../../data/faculties/fac10/fac10_cm_scheduling_cpm_lessons').then((m) => m.FAC10_CM_SCHEDULING_CPM_LESSONS),
  phase11: () => import('../../data/faculties/fac10/fac10_cm_earthwork_equipment_lessons').then((m) => m.FAC10_CM_EARTHWORK_EQUIPMENT_LESSONS),
  phase12: () => import('../../data/faculties/fac10/fac10_cm_finance_cashflow_lessons').then((m) => m.FAC10_CM_FINANCE_CASHFLOW_LESSONS),
  phase13: () => import('../../data/faculties/fac10/fac10_cm_bim_quantity_lessons').then((m) => m.FAC10_CM_BIM_QUANTITY_LESSONS),
  masonry: () =>
    import('../../data/faculties/fac10/fac10_drawing_masonry_lessons').then((m) =>
      pickByPrefix(m.FAC10_DRAWING_MASONRY_LESSONS, ['f10_masonry'])
    ),
  internship: () =>
    import('../../data/faculties/fac10/fac10_internship_general_lessons').then((m) =>
      pickByPrefix(m.FAC10_INTERNSHIP_GENERAL_LESSONS, ['f10_internship'])
    ),
  msc: () => import('../../data/faculties/fac10/fac10_msc_lessons').then((m) => m.FAC10_MSC_LESSONS),
};

const FAC10_LESSON_TO_CHUNK: Record<string, keyof typeof FAC10_CHUNK_LOADERS> = {
  f10_execution: 'phase3',
  f10_pm: 'phase3',
  f10_masonry: 'phase3',
  f10_internship: 'phase3',
  f10_blueprints: 'phase4',
  f10_takeoff: 'phase4',
  f10_qto_steel: 'phase4',
  f10_qto_infra: 'phase4',
  f10_est_types: 'phase5',
  f10_unit_rate: 'phase5',
  f10_overhead_risk: 'phase5',
  f10_pricelist_core: 'phase6',
  f10_pricelist_1404: 'phase6',
  f10_pricelist_water: 'phase6',
  f10_escalation_core: 'phase7',
  f10_escalation_worksheet: 'phase7',
  f10_billing: 'phase8',
  f10_billing_final: 'phase8',
  f10_tender_delivery: 'phase9',
  f10_contracts_4311: 'phase9',
  f10_fidic_claims: 'phase9',
  f10_planning: 'phase10',
  f10_scheduling_baseline: 'phase10',
  f10_control: 'phase10',
  f10_resources: 'phase11',
  f10_execution_methods: 'phase11',
  f10_equipment: 'phase11',
  f10_commissioning: 'phase11',
  f10_handover_dl: 'phase11',
  f10_cost: 'phase12',
  f10_value_lcca: 'phase12',
  f10_risk_mgmt: 'phase12',
  f10_qc: 'phase12',
  f10_hse: 'phase12',
  f10_modern: 'phase13',
  f10_bim_4d5d: 'phase13',
  f10_masonry_materials: 'masonry',
  f10_masonry_confined_details: 'masonry',
  f10_masonry_geometry_limits: 'masonry',
  f10_masonry_seismic_retrofit: 'masonry',
  f10_masonry_design_execution: 'masonry',
  f10_internship_safety: 'internship',
  f10_internship_drawings_logs: 'internship',
  f10_internship_takeoff_billing: 'internship',
  f10_internship_qc_tests: 'internship',
  f10_internship_report_ethics: 'internship',
  f10_msc_decision_risk: 'msc',
  f10_msc_supply_chain: 'msc',
  f10_msc_project_finance: 'msc',
  f10_msc_construction_simulation: 'msc',
  f10_msc_bim_digital: 'msc',
};

const FAC08_CHUNK_LOADERS: Record<string, ChunkLoader> = {
  group_a: () => import('../../data/faculties/fac08/fac08_group_a_lessons').then((m) => m.FAC08_GROUP_A_LESSONS),
  group_b: () => import('../../data/faculties/fac08/fac08_group_b_lessons').then((m) => m.FAC08_GROUP_B_LESSONS),
  group_c: () => import('../../data/faculties/fac08/fac08_group_c_lessons').then((m) => m.FAC08_GROUP_C_LESSONS),
  group_d: () => import('../../data/faculties/fac08/fac08_group_d_lessons').then((m) => m.FAC08_GROUP_D_LESSONS),
  group_e: () => import('../../data/faculties/fac08/fac08_group_e_lessons').then((m) => m.FAC08_GROUP_E_LESSONS),
  group_f: () => import('../../data/faculties/fac08/fac08_group_f_lessons').then((m) => m.FAC08_GROUP_F_LESSONS),
  group_g: () => import('../../data/faculties/fac08/fac08_group_g_lessons').then((m) => m.FAC08_GROUP_G_LESSONS),
  fluids_ch01_04: () => import('../../data/fluids_course/chapters_01_04_lessons').then((m) => m.FLUIDS_CH01_04_LESSONS),
  msc: () => import('../../data/faculties/fac08/fac08_msc_lessons').then((m) => m.FAC08_MSC_LESSONS),
};

const FAC08_LESSON_TO_CHUNK: Record<string, keyof typeof FAC08_CHUNK_LOADERS> = {
  f8_water_zero: 'group_a',
  f8_fluids: 'group_a',
  fm_ch01: 'fluids_ch01_04',
  fm_ch02: 'fluids_ch01_04',
  fm_ch03: 'fluids_ch01_04',
  fm_ch04: 'fluids_ch01_04',
  f8_hydraulics: 'group_b',
  f8_open_channel: 'group_b',
  f8_structures: 'group_b',
  f8_sediment_river: 'group_b',
  f8_hydrology: 'group_c',
  f8_groundwater_iwrm: 'group_c',
  f8_water_treat: 'group_d',
  f8_ww_treat: 'group_e',
  f8_env_eco: 'group_f',
  f8_software_capstone: 'group_g',
  f8_msc_solid_waste: 'msc',
  f8_msc_air_pollution: 'msc',
  f8_msc_advanced_treatment: 'msc',
  f8_msc_water_quality_model: 'msc',
  f8_msc_eia: 'msc',
  f8_msc_unsteady_hydraulics: 'msc',
  f8_msc_turbulence_cfd: 'msc',
  f8_msc_stochastic_hydrology: 'msc',
  f8_msc_dam_eng: 'msc',
  f8_msc_water_optimization: 'msc',
  f8_msc_river_eng: 'msc',
};

const FAC12_CHUNK_LOADERS: Record<string, ChunkLoader> = {
  track_a: () =>
    import('../../data/faculties/fac12/fac12_track_a_lessons').then((m) => omitByPrefix(m.FAC12_TRACK_A_LESSONS, FAC14_FROM_FAC12)),
  track_b: () => import('../../data/faculties/fac12/fac12_track_b_lessons').then((m) => m.FAC12_TRACK_B_LESSONS),
  track_c: () => import('../../data/faculties/fac12/fac12_track_c_lessons').then((m) => m.FAC12_TRACK_C_LESSONS),
  track_d: () => import('../../data/faculties/fac12/fac12_track_d_lessons').then((m) => m.FAC12_TRACK_D_LESSONS),
  track_e: () => import('../../data/faculties/fac12/fac12_track_e_lessons').then((m) => m.FAC12_TRACK_E_LESSONS),
  track_f: () => import('../../data/faculties/fac12/fac12_track_f_lessons').then((m) => m.FAC12_TRACK_F_LESSONS),
  track_g: () => import('../../data/faculties/fac12/fac12_track_g_lessons').then((m) => m.FAC12_TRACK_G_LESSONS),
  track_h: () => import('../../data/faculties/fac12/fac12_track_h_lessons').then((m) => m.FAC12_TRACK_H_LESSONS),
  track_i: () => import('../../data/faculties/fac12/fac12_track_i_lessons').then((m) => m.FAC12_TRACK_I_LESSONS),
  track_j: () => import('../../data/faculties/fac12/fac12_track_j_lessons').then((m) => m.FAC12_TRACK_J_LESSONS),
  track_k: () => import('../../data/faculties/fac12/fac12_track_k_lessons').then((m) => m.FAC12_TRACK_K_LESSONS),
  msc: () => import('../../data/faculties/fac12/fac12_msc_lessons').then((m) => m.FAC12_MSC_LESSONS),
};

const FAC12_LESSON_TO_CHUNK: Record<string, keyof typeof FAC12_CHUNK_LOADERS> = {
  f12_a1: 'track_a', f12_a2: 'track_a', f12_a3: 'track_a', f12_a4: 'track_a',
  f12_b1: 'track_b', f12_b2: 'track_b', f12_b3: 'track_b', f12_b4: 'track_b', f12_b5: 'track_b',
  f12_c1: 'track_c', f12_c2: 'track_c', f12_c3: 'track_c', f12_c4: 'track_c', f12_c5: 'track_c',
  f12_d1: 'track_d', f12_d2: 'track_d', f12_d3: 'track_d', f12_d4: 'track_d', f12_d5: 'track_d', f12_d6: 'track_d',
  f12_e1: 'track_e', f12_e2: 'track_e', f12_e3: 'track_e', f12_e4: 'track_e', f12_e5: 'track_e', f12_e6: 'track_e',
  f12_f1: 'track_f', f12_f2: 'track_f', f12_f3: 'track_f', f12_f4: 'track_f', f12_f5: 'track_f', f12_f6: 'track_f',
  f12_g1: 'track_g', f12_g2: 'track_g', f12_g3: 'track_g', f12_g4: 'track_g', f12_g5: 'track_g', f12_g6: 'track_g',
  f12_h1: 'track_h', f12_h2: 'track_h', f12_h3: 'track_h', f12_h4: 'track_h', f12_h5: 'track_h', f12_h6: 'track_h',
  f12_i1: 'track_i', f12_i2: 'track_i', f12_i3: 'track_i', f12_i4: 'track_i', f12_i5: 'track_i',
  f12_j1: 'track_j', f12_j2: 'track_j', f12_j3: 'track_j', f12_j4: 'track_j',
  f12_k1: 'track_k', f12_k2: 'track_k', f12_k3: 'track_k', f12_k4: 'track_k', f12_k5: 'track_k',
  f12_msc_probabilistic_uncertainty: 'msc',
  f12_msc_ml_civil: 'msc',
  f12_msc_optimization: 'msc',
  f12_msc_resilience_climate: 'msc',
  f12_msc_research_methods: 'msc',
};

const CHUNKED_FACULTIES: Record<
  string,
  {
    chunks: Record<string, ChunkLoader>;
    lessonToChunk: Record<string, string>;
  }
> = {
  fac04: { chunks: FAC04_CHUNK_LOADERS, lessonToChunk: FAC04_LESSON_TO_CHUNK },
  fac08: { chunks: FAC08_CHUNK_LOADERS, lessonToChunk: FAC08_LESSON_TO_CHUNK },
  fac10: { chunks: FAC10_CHUNK_LOADERS, lessonToChunk: FAC10_LESSON_TO_CHUNK },
  fac12: { chunks: FAC12_CHUNK_LOADERS, lessonToChunk: FAC12_LESSON_TO_CHUNK },
};

const chunkCache = new Map<string, FacultyLessonsMap>();
const inflightChunks = new Map<string, Promise<FacultyLessonsMap>>();

function loadSingleChunk(facultyId: string, chunkKey: string): Promise<FacultyLessonsMap> {
  const spec = CHUNKED_FACULTIES[facultyId];
  const loader = spec?.chunks[chunkKey];
  if (!loader) return Promise.resolve(EMPTY_LESSONS);

  const cacheId = `${facultyId}:${chunkKey}`;
  const cached = chunkCache.get(cacheId);
  if (cached) return Promise.resolve(cached);

  const existing = inflightChunks.get(cacheId);
  if (existing) return existing;

  const promise = loader()
    .then((map) => {
      chunkCache.set(cacheId, map);
      inflightChunks.delete(cacheId);
      return map;
    })
    .catch((err) => {
      inflightChunks.delete(cacheId);
      throw err;
    });

  inflightChunks.set(cacheId, promise);
  return promise;
}

function loadChunkedFacultyParallel(facultyId: string): Promise<FacultyLessonsMap> {
  const spec = CHUNKED_FACULTIES[facultyId];
  if (!spec) return Promise.resolve(EMPTY_LESSONS);
  const chunkKeys = Object.keys(spec.chunks);
  return Promise.all(chunkKeys.map((key) => loadSingleChunk(facultyId, key))).then((parts) => {
    const merged: FacultyLessonsMap = {};
    for (const part of parts) {
      Object.assign(merged, part);
    }
    return merged;
  });
}

const FACULTY_LESSON_LOADERS: Record<string, () => Promise<FacultyLessonsMap>> = {
  fac01: () =>
    import('../../data/faculties/fac01/fac01_statics_lessons').then((m) => omitByPrefix(m.FAC01_STATICS_LESSONS, FAC14_FROM_FAC01)),
  fac02: () => import('../../data/faculties/fac02/fac02_structural_lessons').then((m) => m.FAC02_STRUCTURAL_LESSONS),
  fac03: () => import('../../data/faculties/fac03/fac03_geotech_lessons').then((m) => m.FAC03_GEOTECH_LESSONS),
  fac04: () => loadChunkedFacultyParallel('fac04'),
  fac05: () => import('../../data/faculties/fac05/fac05_concrete_lessons').then((m) => m.FAC05_CONCRETE_LESSONS),
  fac06: () => import('../../data/faculties/fac06/fac06_steel_lessons').then((m) => m.FAC06_STEEL_LESSONS),
  fac07: () => import('../../data/faculties/fac07/fac07_seismic_lessons').then((m) => m.FAC07_SEISMIC_LESSONS),
  fac08: () => loadChunkedFacultyParallel('fac08'),
  fac09: () => import('../../data/faculties/fac09/fac09_surveying_lessons').then((m) => m.FAC09_SURVEYING_LESSONS),
  fac10: () => loadChunkedFacultyParallel('fac10'),
  fac11: () => import('../../data/faculties/fac11/fac11_special_lessons').then((m) => m.FAC11_SPECIAL_LESSONS),
  fac12: () => loadChunkedFacultyParallel('fac12'),
  fac14: () =>
    Promise.all([
      import('../../data/faculties/fac01/fac01_statics_lessons').then((m) => pickByPrefix(m.FAC01_STATICS_LESSONS, FAC14_FROM_FAC01)),
      import('../../data/faculties/fac12/fac12_track_a_lessons').then((m) => pickByPrefix(m.FAC12_TRACK_A_LESSONS, FAC14_FROM_FAC12)),
      import('../../data/faculties/fac10/fac10_cm_planning_quality_lessons').then((m) => pickByPrefix(m.FAC10_CM_PLANNING_QUALITY_LESSONS, FAC14_FROM_FAC10_CM_PLANNING)),
      import('../../data/faculties/fac10/fac10_drawing_masonry_lessons').then((m) => pickByPrefix(m.FAC10_DRAWING_MASONRY_LESSONS, FAC14_FROM_DRAWING)),
      import('../../data/faculties/fac10/fac10_internship_general_lessons').then((m) => pickByPrefix(m.FAC10_INTERNSHIP_GENERAL_LESSONS, FAC14_FROM_GENERAL)),
    ]).then((parts) => Object.assign({}, ...parts)),
};

const EMPTY_LESSONS: FacultyLessonsMap = {};
const lessonsCache = new Map<string, FacultyLessonsMap>();
const inflightLoads = new Map<string, Promise<FacultyLessonsMap>>();

export function hasFacultyLessonsLoader(facultyId: string | null | undefined): boolean {
  return Boolean(facultyId && facultyId in FACULTY_LESSON_LOADERS);
}

export function resolveLessonChunkKey(
  facultyId: string | null | undefined,
  lessonId: string | null | undefined
): string | null {
  if (!facultyId || !lessonId) return null;
  const spec = CHUNKED_FACULTIES[facultyId];
  if (!spec) return null;
  return spec.lessonToChunk[lessonId] ?? null;
}

/**
 * Loads ONLY the sub-chunk containing `lessonId` when the faculty is chunk-split
 * (`fac04`, `fac10`), allowing immediate rendering of deep-linked lessons without
 * waiting for the remaining sub-chunks. Falls back to `loadFacultyLessons` otherwise.
 */
export function loadFacultyLessonChunk(
  facultyId: string | null | undefined,
  lessonId: string | null | undefined
): Promise<FacultyLessonsMap> {
  if (!facultyId) return Promise.resolve(EMPTY_LESSONS);
  const fullCached = lessonsCache.get(facultyId);
  if (fullCached) return Promise.resolve(fullCached);

  const chunkKey = resolveLessonChunkKey(facultyId, lessonId);
  if (chunkKey) {
    return loadSingleChunk(facultyId, chunkKey);
  }
  return loadFacultyLessons(facultyId);
}

export function getCachedFacultyLessons(facultyId: string | null | undefined): FacultyLessonsMap | null {
  if (!facultyId) return null;
  return lessonsCache.get(facultyId) ?? null;
}

function getPartialCachedFacultyLessons(facultyId: string | null | undefined): FacultyLessonsMap | null {
  if (!facultyId) return null;
  const full = lessonsCache.get(facultyId);
  if (full) return full;
  const spec = CHUNKED_FACULTIES[facultyId];
  if (!spec) return null;
  let found = false;
  const partial: FacultyLessonsMap = {};
  for (const key of Object.keys(spec.chunks)) {
    const chunk = chunkCache.get(`${facultyId}:${key}`);
    if (chunk) {
      found = true;
      Object.assign(partial, chunk);
    }
  }
  return found ? partial : null;
}

export function getMergedCachedLessons(): FacultyLessonsMap {
  if (lessonsCache.size === 0 && chunkCache.size === 0) return EMPTY_LESSONS;
  const merged: FacultyLessonsMap = {};
  for (const chunk of chunkCache.values()) {
    Object.assign(merged, chunk);
  }
  for (const map of lessonsCache.values()) {
    Object.assign(merged, map);
  }
  return merged;
}

export function loadFacultyLessons(facultyId: string | null | undefined): Promise<FacultyLessonsMap> {
  if (!facultyId) return Promise.resolve(EMPTY_LESSONS);
  const cached = lessonsCache.get(facultyId);
  if (cached) return Promise.resolve(cached);

  const loader = FACULTY_LESSON_LOADERS[facultyId];
  if (!loader) return Promise.resolve(EMPTY_LESSONS);

  const existing = inflightLoads.get(facultyId);
  if (existing) return existing;

  const promise = loader()
    .then((map) => {
      lessonsCache.set(facultyId, map);
      inflightLoads.delete(facultyId);
      return map;
    })
    .catch((err) => {
      inflightLoads.delete(facultyId);
      throw err;
    });

  inflightLoads.set(facultyId, promise);
  return promise;
}

export function prefetchFacultyLessons(facultyId: string | null | undefined): void {
  if (!facultyId || !hasFacultyLessonsLoader(facultyId) || lessonsCache.has(facultyId)) return;
  loadFacultyLessons(facultyId).catch(() => {
    // Non-fatal hover/intent prefetch failure
  });
}

export function useFacultyLessons(
  facultyId: string | null | undefined,
  priorityLessonId?: string | null
): {
  lessons: FacultyLessonsMap;
  allCachedLessons: FacultyLessonsMap;
  loading: boolean;
  /** True when the full lesson-bank load failed (distinct from "lesson not found"). */
  error: boolean;
  /** Re-attempt loading the lesson bank after a failure. */
  retry: () => void;
} {
  const needsLoad = Boolean(facultyId && hasFacultyLessonsLoader(facultyId));
  const [retryNonce, setRetryNonce] = useState(0);
  const [state, setState] = useState<{
    loadedFor: string | null;
    lessons: FacultyLessonsMap;
    allCachedLessons: FacultyLessonsMap;
    isComplete: boolean;
    loadError: boolean;
  }>(() => {
    const cached = getCachedFacultyLessons(facultyId);
    if (cached && facultyId) {
      return {
        loadedFor: facultyId,
        lessons: cached,
        allCachedLessons: getMergedCachedLessons(),
        isComplete: true,
        loadError: false,
      };
    }
    const partial = getPartialCachedFacultyLessons(facultyId);
    return {
      loadedFor: partial && facultyId ? facultyId : null,
      lessons: partial ?? EMPTY_LESSONS,
      allCachedLessons: partial ? getMergedCachedLessons() : EMPTY_LESSONS,
      isComplete: false,
      loadError: false,
    };
  });

  useEffect(() => {
    if (!facultyId || !hasFacultyLessonsLoader(facultyId)) {
      return;
    }

    const cached = getCachedFacultyLessons(facultyId);
    if (cached) {
      setState({
        loadedFor: facultyId,
        lessons: cached,
        allCachedLessons: getMergedCachedLessons(),
        isComplete: true,
        loadError: false,
      });
      return;
    }

    let cancelled = false;
    const priorityChunkKey = resolveLessonChunkKey(facultyId, priorityLessonId);

    const hydrateFullFaculty = () => {
      loadFacultyLessons(facultyId)
        .then((map) => {
          if (cancelled) return;
          setState({
            loadedFor: facultyId,
            lessons: map,
            allCachedLessons: getMergedCachedLessons(),
            isComplete: true,
            loadError: false,
          });
        })
        .catch(() => {
          if (cancelled) return;
          setState((prev) =>
            prev.loadedFor === facultyId
              ? { ...prev, isComplete: true, loadError: true }
              : {
                  loadedFor: facultyId,
                  lessons: getPartialCachedFacultyLessons(facultyId) ?? EMPTY_LESSONS,
                  allCachedLessons: getMergedCachedLessons(),
                  isComplete: true,
                  loadError: true,
                }
          );
        });
    };

    if (priorityChunkKey) {
      // Load the requested lesson's small chunk first so deep-linked lessons paint immediately,
      // then hydrate the remaining sub-chunks in parallel for sidebar & hub search.
      loadSingleChunk(facultyId, priorityChunkKey)
        .then(() => {
          if (cancelled) return;
          const partial = getPartialCachedFacultyLessons(facultyId) ?? EMPTY_LESSONS;
          setState({
            loadedFor: facultyId,
            lessons: partial,
            allCachedLessons: getMergedCachedLessons(),
            isComplete: Boolean(getCachedFacultyLessons(facultyId)),
            loadError: false,
          });
          hydrateFullFaculty();
        })
        .catch(() => {
          if (!cancelled) hydrateFullFaculty();
        });
    } else {
      hydrateFullFaculty();
    }

    return () => {
      cancelled = true;
    };
  }, [facultyId, priorityLessonId, retryNonce]);

  const retry = useCallback(() => {
    setState((prev) => ({ ...prev, isComplete: false, loadError: false }));
    setRetryNonce((n) => n + 1);
  }, []);

  const cachedSync = getCachedFacultyLessons(facultyId);
  if (cachedSync) {
    return {
      lessons: cachedSync,
      allCachedLessons: state.loadedFor === facultyId ? state.allCachedLessons : getMergedCachedLessons(),
      loading: false,
      error: false,
      retry,
    };
  }

  const activeLessons = state.loadedFor === facultyId ? state.lessons : EMPTY_LESSONS;
  const hasPriorityLessonReady = Boolean(priorityLessonId && activeLessons[priorityLessonId]);

  return {
    lessons: activeLessons,
    allCachedLessons: state.loadedFor === facultyId ? state.allCachedLessons : EMPTY_LESSONS,
    loading: needsLoad && !hasPriorityLessonReady && !(state.loadedFor === facultyId && state.isComplete),
    error: state.loadedFor === facultyId && state.loadError,
    retry,
  };
}
