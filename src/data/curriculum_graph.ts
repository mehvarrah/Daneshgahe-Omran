import type { FacultyId } from './university_faculties';

/**
 * Canonical 14-Faculty Curriculum Progression DAG & 16-Chapter Bridge Registry
 * (Audit Stage 3 — Pedagogical Structure & Prerequisite Coherence).
 *
 * Pure data module (zero React/DOM dependencies) providing:
 * 1. Acyclic inter-faculty prerequisite graph (`FACULTY_CURRICULUM_GRAPH`)
 * 2. Derived downstream progression edges (`getNextFaculties`)
 * 3. Canonical distinction between full lesson banks, module hubs, and language hubs
 * 4. Bidirectional bridge for all 16 Mechanics of Materials chapters (`ch01`..`ch16`)
 */

export type FacultyContentDepthKind =
  | 'full_lessons_plus_modules'
  | 'full_lessons_plus_labs'
  | 'dedicated_language_hub';

export interface FacultyCurriculumNode {
  facultyId: FacultyId;
  prerequisiteFaculties: readonly FacultyId[];
  recommendedTermFa: string;
  recommendedTermEn: string;
  contentDepthKind: FacultyContentDepthKind;
}

export const FACULTY_CURRICULUM_GRAPH: Record<FacultyId, FacultyCurriculumNode> = {
  fac14: {
    facultyId: 'fac14',
    prerequisiteFaculties: ['fac12'],
    recommendedTermFa: 'ترم ۱ تا ۳ (علوم پایه و مکانیک مهندسی)',
    recommendedTermEn: 'Sem. 1–3 (Basic sciences & engineering mechanics)',
    contentDepthKind: 'full_lessons_plus_labs',
  },
  fac12: {
    facultyId: 'fac12',
    prerequisiteFaculties: [],
    recommendedTermFa: 'ترم ۱ تا ۴ (پایه و هم‌نیاز)',
    recommendedTermEn: 'Sem. 1–4 (Core Co-requisite)',
    contentDepthKind: 'full_lessons_plus_labs',
  },
  fac13: {
    facultyId: 'fac13',
    prerequisiteFaculties: [],
    recommendedTermFa: 'ترم ۱ تا ۸ (مسیر پیوسته)',
    recommendedTermEn: 'Sem. 1–8 (Continuous Track)',
    contentDepthKind: 'dedicated_language_hub',
  },
  fac01: {
    facultyId: 'fac01',
    prerequisiteFaculties: ['fac12', 'fac14'],
    recommendedTermFa: 'ترم ۲ تا ۳',
    recommendedTermEn: 'Sem. 2–3',
    contentDepthKind: 'full_lessons_plus_modules',
  },
  fac09: {
    facultyId: 'fac09',
    prerequisiteFaculties: ['fac12'],
    recommendedTermFa: 'ترم ۳ تا ۴',
    recommendedTermEn: 'Sem. 3–4',
    contentDepthKind: 'full_lessons_plus_labs',
  },
  fac08: {
    facultyId: 'fac08',
    prerequisiteFaculties: ['fac12', 'fac01'],
    recommendedTermFa: 'ترم ۴ تا ۵',
    recommendedTermEn: 'Sem. 4–5',
    contentDepthKind: 'full_lessons_plus_labs',
  },
  fac02: {
    facultyId: 'fac02',
    prerequisiteFaculties: ['fac12', 'fac01'],
    recommendedTermFa: 'ترم ۴ تا ۵',
    recommendedTermEn: 'Sem. 4–5',
    contentDepthKind: 'full_lessons_plus_labs',
  },
  fac03: {
    facultyId: 'fac03',
    prerequisiteFaculties: ['fac01', 'fac08'],
    recommendedTermFa: 'ترم ۴ تا ۶',
    recommendedTermEn: 'Sem. 4–6',
    contentDepthKind: 'full_lessons_plus_labs',
  },
  fac04: {
    facultyId: 'fac04',
    prerequisiteFaculties: ['fac09', 'fac03'],
    recommendedTermFa: 'ترم ۵ تا ۶',
    recommendedTermEn: 'Sem. 5–6',
    contentDepthKind: 'full_lessons_plus_labs',
  },
  fac05: {
    facultyId: 'fac05',
    prerequisiteFaculties: ['fac01', 'fac02'],
    recommendedTermFa: 'ترم ۵ تا ۷',
    recommendedTermEn: 'Sem. 5–7',
    contentDepthKind: 'full_lessons_plus_labs',
  },
  fac06: {
    facultyId: 'fac06',
    prerequisiteFaculties: ['fac01', 'fac02'],
    recommendedTermFa: 'ترم ۵ تا ۷',
    recommendedTermEn: 'Sem. 5–7',
    contentDepthKind: 'full_lessons_plus_labs',
  },
  fac07: {
    facultyId: 'fac07',
    prerequisiteFaculties: ['fac12', 'fac02', 'fac05', 'fac06'],
    recommendedTermFa: 'ترم ۷ تا ۸ و ارشد',
    recommendedTermEn: 'Sem. 7–8 & M.Sc.',
    contentDepthKind: 'full_lessons_plus_labs',
  },
  fac10: {
    facultyId: 'fac10',
    prerequisiteFaculties: ['fac05', 'fac06', 'fac09'],
    recommendedTermFa: 'ترم ۷ تا ۸',
    recommendedTermEn: 'Sem. 7–8',
    contentDepthKind: 'full_lessons_plus_labs',
  },
  fac11: {
    facultyId: 'fac11',
    prerequisiteFaculties: ['fac02', 'fac03', 'fac05', 'fac06', 'fac07'],
    recommendedTermFa: 'ترم ۸ و ارشد',
    recommendedTermEn: 'Sem. 8 & M.Sc.',
    contentDepthKind: 'full_lessons_plus_labs',
  },
};

/**
 * Derives downstream faculties that directly list `facultyId` as a prerequisite,
 * guaranteeing bidirectional consistency with zero manual duplication.
 */
export function getNextFaculties(facultyId: FacultyId): FacultyId[] {
  return (Object.values(FACULTY_CURRICULUM_GRAPH) as FacultyCurriculumNode[])
    .filter((node) => node.prerequisiteFaculties.includes(facultyId))
    .map((node) => node.facultyId);
}

/**
 * Detects any circular prerequisite dependency across the 14-faculty curriculum DAG.
 */
export function hasCurriculumCycle(): boolean {
  const visiting = new Set<FacultyId>();
  const visited = new Set<FacultyId>();

  const dfs = (id: FacultyId): boolean => {
    if (visiting.has(id)) return true;
    if (visited.has(id)) return false;
    visiting.add(id);
    for (const dep of FACULTY_CURRICULUM_GRAPH[id].prerequisiteFaculties) {
      if (dfs(dep)) return true;
    }
    visiting.delete(id);
    visited.add(id);
    return false;
  };

  for (const id of Object.keys(FACULTY_CURRICULUM_GRAPH) as FacultyId[]) {
    if (dfs(id)) return true;
  }
  return false;
}

export interface ChapterCurriculumBridge {
  chapterId: string;
  ownerFacultyId: FacultyId;
  fac01SubtopicId: string | null;
  downstreamFaculties: readonly FacultyId[];
}

/**
 * Canonical mapping of all 16 Mechanics of Materials chapters (`ch01`..`ch16`)
 * to their owner faculty (`fac01`) and downstream civil engineering applications.
 */
export const CHAPTER_CURRICULUM_LINKS: readonly ChapterCurriculumBridge[] = [
  { chapterId: 'ch01', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_stress_strain', downstreamFaculties: ['fac02', 'fac05', 'fac06'] },
  { chapterId: 'ch02', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_stress_strain', downstreamFaculties: ['fac02', 'fac05', 'fac06'] },
  { chapterId: 'ch03', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_hooke', downstreamFaculties: ['fac05', 'fac06'] },
  { chapterId: 'ch04', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_failure', downstreamFaculties: ['fac05', 'fac06'] },
  { chapterId: 'ch05', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_axial', downstreamFaculties: ['fac02', 'fac06'] },
  { chapterId: 'ch06', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_torsion', downstreamFaculties: ['fac05', 'fac06'] },
  { chapterId: 'ch07', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_vm', downstreamFaculties: ['fac02', 'fac05', 'fac06'] },
  { chapterId: 'ch08', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_bending', downstreamFaculties: ['fac02', 'fac05', 'fac06'] },
  { chapterId: 'ch09', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_vm', downstreamFaculties: ['fac05', 'fac06'] },
  { chapterId: 'ch10', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_deflection', downstreamFaculties: ['fac02', 'fac05', 'fac06'] },
  { chapterId: 'ch11', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_deflection', downstreamFaculties: ['fac02'] },
  { chapterId: 'ch12', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_mohr', downstreamFaculties: ['fac03', 'fac06'] },
  { chapterId: 'ch13', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_mohr', downstreamFaculties: ['fac02', 'fac03'] },
  { chapterId: 'ch14', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_stress_strain', downstreamFaculties: ['fac08', 'fac11'] },
  { chapterId: 'ch15', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_failure', downstreamFaculties: ['fac05', 'fac06', 'fac11'] },
  { chapterId: 'ch16', ownerFacultyId: 'fac01', fac01SubtopicId: 'f1_inertia', downstreamFaculties: ['fac02', 'fac05', 'fac06'] },
];
