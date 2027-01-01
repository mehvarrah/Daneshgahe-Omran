export type AutoPresentationLessonId =
  | 'f12_b2'
  | 'f1_statics_basics'
  | 'f1_stress_strain'
  | 'f12_b1'
  | 'f12_b5'
  | 'f1_equilibrium'
  | 'f1_trusses'
  | 'f1_bending'
  | 'f12_e1'
  | 'f1_centroid'
  | 'f1_torsion'
  | 'f3_compaction'
  | 'f4_flex_pave';

export type AutoPresentationSimulatorKind =
  | 'derivative'
  | 'statics_equilibrium'
  | 'stress_strain'
  | 'limit_continuity'
  | 'integral_riemann'
  | 'force_equilibrium_2d'
  | 'truss_joints'
  | 'beam_bending'
  | 'differential_equations'
  | 'centroid_inertia'
  | 'shear_torsion'
  | 'soil_compaction'
  | 'road_pavement';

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

export interface DifferentialEquationsStagePreset {
  kind: 'differential_equations';
  sepLambda: number;
  massTon: number;
  stiffnessKNm: number;
  dampingZeta: number;
  highlightMode:
    | 'hook'
    | 'order_degree'
    | 'separable'
    | 'integrating_factor'
    | 'characteristic'
    | 'sdof_sim'
    | 'frame_example'
    | 'common_traps'
    | 'quiz';
}

export interface CentroidInertiaStagePreset {
  kind: 'centroid_inertia';
  bfMm: number;
  tfMm: number;
  twMm: number;
  hwMm: number;
  momentKNm: number;
  highlightMode:
    | 'ibeam_hook'
    | 'centroid_concept'
    | 't_section_example'
    | 'parallel_axis'
    | 'gyration_modulus'
    | 'section_sim'
    | 'bending_stress_example'
    | 'common_traps'
    | 'quiz';
}

export type ShaftSectionType = 'solid' | 'hollow';

export interface ShearTorsionStagePreset {
  kind: 'shear_torsion';
  spacingMm: number;
  shearVKN: number;
  beamBMm: number;
  beamHMm: number;
  torqueKNm: number;
  shaftDoMm: number;
  shaftDiMm: number;
  shaftLM: number;
  modulusGGPa: number;
  shaftType: ShaftSectionType;
  highlightMode:
    | 'sliding_layers'
    | 'avg_vs_parabolic'
    | 'beam_shear_formula'
    | 'shear_flow'
    | 'shaft_torsion'
    | 'dual_sim'
    | 'worked_examples'
    | 'common_traps'
    | 'quiz';
}

export type ProctorEnergyMode = 'standard' | 'modified';

export interface SoilCompactionStagePreset {
  kind: 'soil_compaction';
  voidRatioE: number;
  saturationPct: number;
  waterContentPct: number;
  gs: number;
  attW: number;
  attPL: number;
  attLL: number;
  proctorW: number;
  proctorMode: ProctorEnergyMode;
  fieldGamma: number;
  fieldW: number;
  proctorMax: number;
  highlightMode:
    | 'road_settlement_hook'
    | 'three_phase_diagram'
    | 'phase_relations'
    | 'atterberg_limits'
    | 'compaction_intuition'
    | 'proctor_sim'
    | 'relative_compaction'
    | 'common_traps'
    | 'quiz';
}

export interface RoadPavementStagePreset {
  kind: 'road_pavement';
  axleLoadS4KN: number;
  asphaltHaCm: number;
  baseHbCm: number;
  axleLoadSimKN: number;
  subgradeCbr: number;
  highlightMode:
    | 'asphalt_hook'
    | 'four_functions'
    | 'pavement_layers'
    | 'esal_fourth_power'
    | 'cbr_mr'
    | 'stress_bulb_sim'
    | 'case_comparison'
    | 'distress_types'
    | 'quiz';
}

export type StageSimulatorPreset =
  | DerivativeStagePreset
  | StaticsStagePreset
  | StressStrainStagePreset
  | LimitContinuityStagePreset
  | IntegralRiemannStagePreset
  | ForceEquilibrium2DStagePreset
  | TrussJointsStagePreset
  | BeamBendingStagePreset
  | DifferentialEquationsStagePreset
  | CentroidInertiaStagePreset
  | ShearTorsionStagePreset
  | SoilCompactionStagePreset
  | RoadPavementStagePreset;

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
  facultyId: 'fac12' | 'fac01' | 'fac03' | 'fac04';
  chapterId?: 'ch01' | 'ch06' | 'ch08';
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
  targetFacultyId: 'fac12' | 'fac01' | 'fac03' | 'fac04';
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
