export type AutoPresentationLessonId =
  | 'f12_b2'
  | 'f1_statics_basics'
  | 'f1_stress_strain'
  | 'f12_b1'
  | 'f12_b5'
  | 'f1_equilibrium'
  | 'f1_trusses'
  | 'f1_bending';

export type AutoPresentationSimulatorKind =
  | 'derivative'
  | 'statics_equilibrium'
  | 'stress_strain'
  | 'limit_continuity'
  | 'integral_riemann'
  | 'force_equilibrium_2d'
  | 'truss_joints'
  | 'beam_bending';

export interface DerivativeStagePreset {
  kind: 'derivative';
  x0: number;
  dx: number;
  highlightMode:
    | 'slope'
    | 'secant'
    | 'tangent'
    | 'turning_point'
    | 'engineering'
    | 'power_rule'
    | 'beam_slope';
}

export interface StaticsStagePreset {
  kind: 'statics_equilibrium';
  force1KN: number;
  angleDeg: number;
  force2KN: number;
  leverArmM: number;
  highlightMode:
    | 'intro'
    | 'push_pull'
    | 'fbd'
    | 'components'
    | 'force_balance'
    | 'moment'
    | 'moment_balance'
    | 'equilibrium';
}

export interface StressStrainStagePreset {
  kind: 'stress_strain';
  loadKN: number;
  areaCm2: number;
  modulusGPa: number;
  yieldMPa: number;
  highlightMode:
    | 'load_area'
    | 'strain'
    | 'hooke'
    | 'yield_plastic'
    | 'design_safety'
    | 'safety_factor';
}

export type LimitMode = 'continuous' | 'removable' | 'jump' | 'infinite';

export interface LimitContinuityStagePreset {
  kind: 'limit_continuity';
  xApproach: number;
  targetC: number;
  gap: number;
  epsilon: number;
  pwK: number;
  mode: LimitMode;
  highlightMode:
    | 'approach'
    | 'one_sided'
    | 'removable_hole'
    | 'jump_gap'
    | 'infinite_asymptote'
    | 'continuity_check'
    | 'epsilon_delta'
    | 'ivt'
    | 'engineering';
}

export type IntegralLoadType = 'linear' | 'parabolic' | 'sinusoidal';
export type RiemannRule = 'left' | 'midpoint' | 'right';

export interface IntegralRiemannStagePreset {
  kind: 'integral_riemann';
  loadType: IntegralLoadType;
  upperB: number;
  subdivisionsN: number;
  rule: RiemannRule;
  highlightMode:
    | 'accumulation'
    | 'left_right'
    | 'midpoint'
    | 'limit_exact'
    | 'area_function'
    | 'ftc_slope'
    | 'antiderivative'
    | 'techniques'
    | 'civil_apps';
}

export interface ForceEquilibrium2DStagePreset {
  kind: 'force_equilibrium_2d';
  force1KN: number;
  angleDeg: number;
  loadPosM: number;
  horizHKN: number;
  haKN: number;
  vaKN: number;
  vbKN: number;
  manualCheck: boolean;
  highlightMode:
    | 'intro'
    | 'fbd'
    | 'components'
    | 'sum_fx'
    | 'sum_fy'
    | 'sum_m'
    | 'couple_trap'
    | 'resultant_check'
    | 'workflow';
}

export type TrussLoadCase = 'C' | 'B' | 'D' | 'BD';

export interface TrussJointsStagePreset {
  kind: 'truss_joints';
  loadKN: number;
  loadCase: TrussLoadCase;
  detM: number;
  detR: number;
  detJ: number;
  focusJoint: 'A' | 'B' | 'C' | 'D' | 'E' | null;
  highlightMode:
    | 'triangles'
    | 'axial_tc'
    | 'reactions'
    | 'joint_a'
    | 'joint_d'
    | 'zero_force'
    | 'wake_member'
    | 'sections_depth'
    | 'synthesis';
}

export type BeamLoadType = 'udl' | 'point' | 'cantilever';

export interface BeamBendingStagePreset {
  kind: 'beam_bending';
  loadType: BeamLoadType;
  spanM: number;
  udlKNm: number;
  pointLoadKN: number;
  sectionWidthMm: number;
  sectionHeightMm: number;
  highlightMode:
    | 'bending_fibers'
    | 'reactions'
    | 'shear_diagram'
    | 'moment_diagram'
    | 'superposition'
    | 'flexure_stress'
    | 'section_depth'
    | 'deflection'
    | 'design_check';
}

export type StageSimulatorPreset =
  | DerivativeStagePreset
  | StaticsStagePreset
  | StressStrainStagePreset
  | LimitContinuityStagePreset
  | IntegralRiemannStagePreset
  | ForceEquilibrium2DStagePreset
  | TrussJointsStagePreset
  | BeamBendingStagePreset;

export interface AutoPresentationStage {
  id: string;
  index: number;
  titleFa: string;
  shortTitleFa?: string;
  titleEn: string;
  analogyFa: string;
  analogyEn: string;
  formulaLatex: string;
  formulaCaptionFa: string;
  formulaCaptionEn: string;
  takeawayFa: string;
  takeawayEn: string;
  /** Optional common student misconception or exam trap. */
  commonTrapFa?: string;
  commonTrapEn?: string;
  /** Short cue shown on pilot 5-stage decks. */
  narrationCueFa: string;
  narrationCueEn: string;
  /** Exact full Persian/English spoken narration script synced to this stage. */
  narrationScriptFa?: string;
  narrationScriptEn?: string;
  audioPath: string;
  estimatedDurationSec: number;
  preset: StageSimulatorPreset;
}

export interface AutoPresentationDeck {
  lessonId: AutoPresentationLessonId;
  facultyId: 'fac12' | 'fac01';
  chapterId?: 'ch01' | 'ch08';
  simulatorKind: AutoPresentationSimulatorKind;
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  stages: readonly AutoPresentationStage[];
}

export interface RelatedPresentationLink {
  sourceKind: 'lesson' | 'chapter';
  sourceId: string;
  targetDeckId: AutoPresentationLessonId;
  targetKind: 'lesson' | 'chapter';
  targetFacultyId: 'fac12' | 'fac01';
  targetId: string;
  targetRoute: string;
  titleFa: string;
  titleEn: string;
  descriptionFa: string;
  descriptionEn: string;
  stageCount: number;
}

export interface StageAudioUrls {
  primaryUrl: string;
  fallbackUrl: string;
}
