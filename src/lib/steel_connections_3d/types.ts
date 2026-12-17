export type ConnectionCategoryId = 'moment' | 'shear' | 'bracing' | 'splice' | 'base';

export type MaterialMode = 'realistic' | 'colorcoded' | 'cad';
export type BoltFinish = 'zinc' | 'oxide';
export type EndPlateVariant = '4e' | '8es';
export type CameraPreset = 'iso' | 'front' | 'side' | 'top';
export type PartCategory = 'column' | 'beam' | 'plate' | 'stiffener' | 'bolt' | 'weld' | 'hole' | 'concrete';
export type StructuralRole = 'tension' | 'compression' | 'shear';

export interface ConnectionCategoryDef {
  id: ConnectionCategoryId;
  titleFa: string;
  titleEn: string;
  badgeClass: string;
}

export interface ConnectionStepDef {
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
}

export interface ConnectionBehaviorDef {
  boltsFa: string;
  boltsEn: string;
  platesFa: string;
  platesEn: string;
  weldsFa: string;
  weldsEn: string;
}

export interface ConnectionGuideDef {
  componentsFa: string;
  componentsEn: string;
  applicationFa: string;
  applicationEn: string;
  seismicFa: string;
  seismicEn: string;
  loadPathFa: string;
  loadPathEn: string;
  prosConsFa: string;
  prosConsEn: string;
  comparisonFa: string;
  comparisonEn: string;
  executionFa: string;
  executionEn: string;
  mistakesFa: string;
  mistakesEn: string;
}

export interface SteelConnectionDef {
  id: string;
  cat: ConnectionCategoryId;
  codeRef: string;
  nameFa: string;
  nameEn: string;
  hasVariantToggle?: boolean;
  steps: ConnectionStepDef[];
  behavior: ConnectionBehaviorDef;
  guide: ConnectionGuideDef;
}

export interface PartSummary {
  id: string;
  category: PartCategory;
  nameFa: string;
  nameEn: string;
  std: string;
  roleFa: string;
  roleEn: string;
  noteFa: string;
  noteEn: string;
  visibleUser: boolean;
  structuralRole?: StructuralRole;
}

export interface ExplodeStages {
  fasteners: number;
  plates: number;
  members: number;
}

export interface BoltDisassemblyOffsets {
  bodyTravel: number;
  frontWasherTravel: number;
  rearWasherTravel: number;
  nutTravel: number;
  nutSpinRad: number;
}

export interface EngineSnapshot {
  connectionId: string;
  parts: PartSummary[];
  selectedPartId: string | null;
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  explodePct: number;
  autoExplode: boolean;
  showCadLines: boolean;
  showGrid: boolean;
  materialMode: MaterialMode;
  boltFinish: BoltFinish;
  endPlateVariant: EndPlateVariant;
  isOrtho: boolean;
  showForceFlow: boolean;
  showStressZones: boolean;
  reverseLoad: boolean;
  deformPct: number;
  arrowsActive: boolean;
  hasBolts: boolean;
  isSoftwareGl: boolean;
  contextLost: boolean;
}
