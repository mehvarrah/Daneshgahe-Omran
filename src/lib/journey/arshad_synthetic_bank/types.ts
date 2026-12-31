import {
  ARSHAD_1264_SUBJECT_MAP,
  type ArshadChoice,
  type ArshadSubjectId,
} from '../../../data/arshad/arshad_1264_exams';
import { UNIVERSITY_FACULTIES } from '../../../data/university_faculties';

export type SyntheticDiagramKind =
  | 'beam_simple'
  | 'beam_propped_fixed'
  | 'axial_rod'
  | 'section_rect'
  | 'torsion_tube'
  | 'mohr_element'
  | 'euler_column'
  | 'truss_panel'
  | 'frame_portal'
  | 'three_hinged_arch'
  | 'soil_profile'
  | 'soil_phase_box'
  | 'flownet_dam'
  | 'retaining_wall'
  | 'footing_bearing'
  | 'slope_infinite'
  | 'pile_foundation'
  | 'mohr_coulomb_env'
  | 'manometer_u'
  | 'hydrostatic_gate'
  | 'venturi_pipe'
  | 'jet_vane'
  | 'hydraulic_jump'
  | 'open_channel'
  | 'rc_section'
  | 'steel_connection'
  | 'highway_curve'
  | 'math_geometry';

export interface SyntheticDiagramSpec {
  readonly kind: SyntheticDiagramKind;
  readonly captionFa: string;
  readonly captionEn: string;
  /** Compact live parameter callouts extracted directly from the question (rendered inside SVG) */
  readonly callouts: readonly string[];
  /** Optional sub-variant hint for the SVG renderer (e.g., 'tbeam', 'vertical', 'weld', 'arch') */
  readonly variant?: string;
}

export interface SyntheticArshadQuestion {
  readonly id: string;
  readonly subjectId: ArshadSubjectId;
  readonly source: 'synthetic';
  readonly patternId: string;
  readonly patternFa: string;
  readonly patternEn: string;
  readonly difficulty: 1 | 2 | 3;
  readonly promptFa: string;
  readonly promptEn: string;
  readonly english?: boolean;
  readonly englishPartLabel?: string;
  readonly translationFa?: string;
  readonly passageId?: string;
  readonly passageTitleFa?: string;
  readonly passageTitleEn?: string;
  readonly passageBodyEn?: readonly string[];
  readonly passageTranslationFa?: readonly string[];
  readonly syntheticDiagram?: SyntheticDiagramSpec;
  readonly optionsFa: readonly [string, string, string, string];
  readonly optionsEn: readonly [string, string, string, string];
  readonly correctChoice: ArshadChoice;
  readonly solutionFa: string;
  readonly solutionEn: string;
  readonly examTipFa: string;
  readonly examTipEn: string;
  readonly facultyId: string;
  readonly lessonId: string;
  readonly facultyNameFa: string;
  readonly facultyNameEn: string;
  readonly lessonTitleFa: string;
  readonly lessonTitleEn: string;
}

interface LessonMeta {
  readonly facultyId: string;
  readonly facultyNameFa: string;
  readonly facultyNameEn: string;
  readonly lessonId: string;
  readonly lessonTitleFa: string;
  readonly lessonTitleEn: string;
}

const LESSON_LOOKUP = new Map<string, LessonMeta>();
const FACULTY_FIRST = new Map<string, LessonMeta>();

for (const fac of UNIVERSITY_FACULTIES) {
  for (const sub of fac.subtopics) {
    const meta: LessonMeta = {
      facultyId: fac.id,
      facultyNameFa: fac.titleFa,
      facultyNameEn: fac.titleEn,
      lessonId: sub.id,
      lessonTitleFa: sub.titleFa,
      lessonTitleEn: sub.titleEn,
    };
    LESSON_LOOKUP.set(sub.id, meta);
    if (!FACULTY_FIRST.has(fac.id)) {
      FACULTY_FIRST.set(fac.id, meta);
    }
  }
}

export function resolveSyntheticLessonMeta(
  lessonId: string,
  subjectId: ArshadSubjectId
): LessonMeta {
  const direct = LESSON_LOOKUP.get(lessonId);
  if (direct) return direct;
  const subMeta = ARSHAD_1264_SUBJECT_MAP[subjectId];
  const facFallback = FACULTY_FIRST.get(subMeta.primaryFacultyId);
  if (facFallback) return facFallback;
  return {
    facultyId: subMeta.primaryFacultyId,
    facultyNameFa: subMeta.shortFa,
    facultyNameEn: subMeta.shortEn,
    lessonId,
    lessonTitleFa: subMeta.titleFa,
    lessonTitleEn: subMeta.titleEn,
  };
}

/** Deterministic fast PRNG (Mulberry32) */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function fmt(n: number, decimals = 2): string {
  const factor = Math.pow(10, decimals);
  const rounded = Math.round((n + Number.EPSILON) * factor) / factor;
  if (Object.is(rounded, -0) || Math.abs(rounded) < 1e-12) return '0';
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function texFrac(num: number, den: number): string {
  if (den === 0) return '0';
  const sign = num * den < 0 ? '-' : '';
  const an = Math.abs(Math.round(num));
  const ad = Math.abs(Math.round(den));
  if (an === 0) return '0';
  const g = gcd(an, ad);
  const rn = an / g;
  const rd = ad / g;
  if (rd === 1) return `${sign}${rn}`;
  return `${sign}\\frac{${rn}}{${rd}}`;
}

export interface ShuffledOptionsResult {
  readonly optionsFa: readonly [string, string, string, string];
  readonly optionsEn: readonly [string, string, string, string];
  readonly correctChoice: ArshadChoice;
}

/**
 * Deterministic shuffle of 1 correct + 3 distractor bilingual option pairs.
 * Ensures all 4 options are strictly distinct and distributes correctChoice evenly across 1..4.
 */
export function buildShuffledOptions(
  seedKey: string,
  correct: readonly [string, string],
  distractors: readonly [
    readonly [string, string],
    readonly [string, string],
    readonly [string, string],
  ]
): ShuffledOptionsResult {
  const items: Array<{ fa: string; en: string; isCorrect: boolean }> = [
    { fa: correct[0], en: correct[1], isCorrect: true },
    { fa: distractors[0][0], en: distractors[0][1], isCorrect: false },
    { fa: distractors[1][0], en: distractors[1][1], isCorrect: false },
    { fa: distractors[2][0], en: distractors[2][1], isCorrect: false },
  ];

  // Guarantee uniqueness defensively
  const seenFa = new Set<string>();
  for (let idx = 0; idx < items.length; idx += 1) {
    if (seenFa.has(items[idx].fa)) {
      items[idx].fa = `${items[idx].fa} (${idx + 1})`;
      items[idx].en = `${items[idx].en} (${idx + 1})`;
    }
    seenFa.add(items[idx].fa);
  }

  const rng = mulberry32(hashString(seedKey));
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }

  const correctIndex = items.findIndex((it) => it.isCorrect);
  return {
    optionsFa: [items[0].fa, items[1].fa, items[2].fa, items[3].fa],
    optionsEn: [items[0].en, items[1].en, items[2].en, items[3].en],
    correctChoice: (correctIndex + 1) as ArshadChoice,
  };
}

/**
 * Helper to build 3 strictly distinct numeric distractors with a given unit suffix.
 */
export function buildNumericOptions(
  seedKey: string,
  correctVal: number,
  candidateDistractors: readonly number[],
  unit: string,
  decimals = 2
): ShuffledOptionsResult {
  const unitSuffix = unit ? ` \\,\\text{${unit}}` : '';
  const formatVal = (v: number) => `$${fmt(v, decimals)}${unitSuffix}$`;
  const correctStr = formatVal(correctVal);
  const picked: number[] = [];
  const used = new Set<string>([correctStr]);

  const tryAdd = (v: number) => {
    if (!Number.isFinite(v)) return;
    const s = formatVal(v);
    if (!used.has(s) && picked.length < 3) {
      used.add(s);
      picked.push(v);
    }
  };

  for (const cand of candidateDistractors) {
    tryAdd(cand);
  }
  const fallbackMultipliers = [0.5, 2, 1.5, 0.75, 1.25, -1, 0.25, 3];
  for (const m of fallbackMultipliers) {
    if (picked.length >= 3) break;
    tryAdd(correctVal === 0 ? m * 2 : correctVal * m);
  }
  let bump = 1;
  while (picked.length < 3) {
    tryAdd(correctVal + bump);
    bump += 1;
  }

  return buildShuffledOptions(
    seedKey,
    [correctStr, correctStr],
    [
      [formatVal(picked[0]), formatVal(picked[0])],
      [formatVal(picked[1]), formatVal(picked[1])],
      [formatVal(picked[2]), formatVal(picked[2])],
    ]
  );
}

export function createSyntheticQuestion(
  params: Omit<
    SyntheticArshadQuestion,
    'source' | 'facultyId' | 'facultyNameFa' | 'facultyNameEn' | 'lessonTitleFa' | 'lessonTitleEn'
  >
): SyntheticArshadQuestion {
  const meta = resolveSyntheticLessonMeta(params.lessonId, params.subjectId);
  return {
    ...params,
    source: 'synthetic',
    facultyId: meta.facultyId,
    facultyNameFa: meta.facultyNameFa,
    facultyNameEn: meta.facultyNameEn,
    lessonTitleFa: meta.lessonTitleFa,
    lessonTitleEn: meta.lessonTitleEn,
  };
}
