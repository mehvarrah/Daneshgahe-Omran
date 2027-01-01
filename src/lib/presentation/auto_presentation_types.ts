export interface StageAudioUrls {
  primaryUrl: string;
  fallbackUrl: string;
}

export type AutoPresentationLessonId =
  | 'f12_b2'
  | 'f1_statics_basics'
  | 'f1_stress_strain'
  | 'f12_b1'
  | 'f12_b4'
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
  highlightMode: 'slope' | 'secant' | 'power_rule' | 'turning_point' | 'beam_slope';
}

export interface StaticsStagePreset {
  kind: 'statics_equilibrium';
  force1KN: number;
  angleDeg: number;
  force2KN: number;
  leverArmM: number;
  highlightMode: 'push_pull' | 'components' | 'fbd' | 'force_balance' | 'moment_balance';
}

export interface StressStrainStagePreset {
  kind: 'stress_strain';
  loadKN: number;
  areaCm2: number;
  modulusGPa: number;
  yieldMPa: number;
  highlightMode: 'load_area' | 'strain' | 'hooke' | 'yield_plastic' | 'safety_factor';
}

export type LimitMode = 'continuous' | 'removable' | 'jump' | 'infinite';

export interface LimitContinuityStagePreset {
  kind: 'limit_continuity';
  xApproach: number;
  mode: LimitMode;
  epsilon: number;
  showEpsilonDelta: boolean;
}

export type RiemannRule = 'left' | 'midpoint' | 'right';

export interface IntegralRiemannStagePreset {
  kind: 'integral_riemann';
  upperB: number;
  subdivisionsN: number;
  rule: RiemannRule;
  highlightFtc: boolean;
}

export interface ForceEquilibrium2DStagePreset {
  kind: 'force_equilibrium_2d';
  force1KN: number;
  angleDeg: number;
  loadPosM: number;
  haKN: number;
  vaKN: number;
  vbKN: number;
  focusMode: 'fbd' | 'fx' | 'fy' | 'moment' | 'full_balance';
}

export interface TrussJointsStagePreset {
  kind: 'truss_joints';
  bottomLoadKN: number;
  topCenterLoadKN: number;
  trussHeightM: number;
  focusJoint: 'A' | 'B' | 'D' | 'E' | 'all';
}

export interface BeamBendingStagePreset {
  kind: 'beam_bending';
  pointLoadKN: number;
  loadPosM: number;
  udlKNm: number;
  sectionHeightMm: number;
  focusDiagram: 'beam' | 'shear' | 'moment' | 'stress' | 'deflection';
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
  /** Short cue shown on older 5-stage decks. */
  narrationCueFa: string;
  narrationCueEn: string;
  /** Full colloquial Persian/English spoken narration script synced to this stage. */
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
