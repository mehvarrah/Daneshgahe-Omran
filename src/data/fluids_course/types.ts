export type FluidTrackId = 'foundation' | 'standard' | 'extended';

export type FluidChapterDeliveryStatus = 'blueprint_ready' | 'live_lesson';

export type FluidTextbookRole =
  | 'primary'
  | 'problem_solving'
  | 'deep_theory'
  | 'hydraulics_continuation'
  | 'reference';

export interface FluidTrackDescriptor {
  id: FluidTrackId;
  code: string;
  titleFa: string;
  titleEn: string;
  audienceFa: string;
  audienceEn: string;
  guidanceFa: string;
  guidanceEn: string;
  estimatedHours: number;
}

export interface FluidTextbookReference {
  id: string;
  role: FluidTextbookRole;
  title: string;
  authors: string;
  publisher: string;
  edition: string;
  year: string;
  isbn13: string;
  secondaryIsbn13?: string;
  officialUrl: string;
  secondaryUrl?: string;
  siNative: boolean;
  mathLevelFa: string;
  mathLevelEn: string;
  strengthsFa: string;
  strengthsEn: string;
  limitationsFa: string;
  limitationsEn: string;
  civilCoreChaptersFa: string;
  civilCoreChaptersEn: string;
}

export interface FluidUniversitySyllabusRef {
  id: string;
  university: string;
  courseCode: string;
  courseTitle: string;
  creditsLabel: string;
  verifiedDate: string;
  officialUrl: string;
  scopeRole: 'core_fluids' | 'fluids_and_hydraulics' | 'downstream_hydraulics';
  coreTopicsFa: string;
  coreTopicsEn: string;
  labAndToolsFa: string;
  labAndToolsEn: string;
  boundaryNoteFa: string;
  boundaryNoteEn: string;
}

export interface FluidChapterTextbookMap {
  bookId: string;
  chaptersLabelFa: string;
  chaptersLabelEn: string;
  isPrimary: boolean;
}

export interface FluidChapterSpec {
  id: string;
  number: number;
  code: string;
  titleFa: string;
  titleEn: string;
  deliveryStatus: FluidChapterDeliveryStatus;
  /** Live lesson ID once chapter content is published (maps to f8_fluids initially) */
  linkedLessonId: string;
  estimatedStudyMinutes: number;
  prereqChapterIds: string[];
  realWorldProblemFa: string;
  realWorldProblemEn: string;
  learningOutcomesFa: string[];
  learningOutcomesEn: string[];
  coreTopicsFa: string[];
  coreTopicsEn: string[];
  optionalExtendedTopicsFa: string[];
  optionalExtendedTopicsEn: string[];
  deferredToHydraulicsFa?: string;
  deferredToHydraulicsEn?: string;
  textbookRefs: FluidChapterTextbookMap[];
  alignedUniversities: string[];
  linkedLabIds: string[];
  linkedSimIds: string[];
  keyFormulaPreviewLatex: string;
  searchKeywords: string[];
}

export type FluidWorkbenchTabId =
  | 'manometer_continuity'
  | 'gate_buoyancy'
  | 'venturi_cavitation'
  | 'momentum_bend'
  | 'pipe_egl_moody'
  | 'open_channel_jump'
  | 'drag_similitude';

export interface FluidVirtualLabBlueprint {
  id: string;
  number: number;
  titleFa: string;
  titleEn: string;
  chapterNumbers: number[];
  objectiveFa: string;
  objectiveEn: string;
  independentVarsFa: string;
  dependentVarsFa: string;
  expectedPlotFa: string;
  expectedPlotEn: string;
  errorSourcesFa: string;
  liveWorkbenchTab?: FluidWorkbenchTabId;
  status: 'live_interactive' | 'phase6_scheduled';
}

export interface FluidSimulationBlueprint {
  id: string;
  number: number;
  titleFa: string;
  titleEn: string;
  chapterNumbers: number[];
  learningGoalFa: string;
  learningGoalEn: string;
  adjustableVarsFa: string;
  observableOutputsFa: string;
  modelAssumptionsFa: string;
  modelLimitationsFa: string;
  studentPromptFa: string;
  liveWorkbenchTab?: FluidWorkbenchTabId;
  status: 'live_interactive' | 'phase6_scheduled';
}

export interface FluidDownstreamBoundary {
  id: string;
  targetLessonId: string;
  targetCode: string;
  targetTitleFa: string;
  targetTitleEn: string;
  handedOffFromFluidsFa: string;
  handedOffFromFluidsEn: string;
  belongsToTargetCourseFa: string;
  belongsToTargetCourseEn: string;
  softwareInTarget: string[];
}

export interface FluidPrereqRefresherItem {
  id: string;
  domain: 'math' | 'physics' | 'units';
  titleFa: string;
  titleEn: string;
  whyItMattersFa: string;
  whyItMattersEn: string;
  keyRelationLatex: string;
  quickCheckFa: string;
  quickCheckEn: string;
  crossFacultyLink?: {
    facultyId: string;
    lessonId: string;
    labelFa: string;
    labelEn: string;
  };
}

export interface FluidSoftwareRoleSpec {
  id: string;
  name: string;
  scope: 'core_support' | 'optional_intro';
  learningGoalFa: string;
  learningGoalEn: string;
  prerequisiteFa: string;
  prerequisiteEn: string;
  boundaryWarningFa: string;
  boundaryWarningEn: string;
  officialDocsUrl: string;
}

export interface FluidSevenPartSectionRule {
  partNumber: number;
  key:
    | 'metadata'
    | 'conceptual_intro'
    | 'scientific_derivation'
    | 'worked_examples'
    | 'common_mistakes'
    | 'exercises_assessment'
    | 'summary_glossary';
  titleFa: string;
  titleEn: string;
  mandatoryCriteriaFa: string[];
  mapsToStandardLessonFields: string[];
}
