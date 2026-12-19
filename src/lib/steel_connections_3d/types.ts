import type * as THREE from 'three';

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

export interface BoltMeta {
  positions: THREE.Vector3[];
  normal: THREE.Vector3;
  quat: THREE.Quaternion;
  gripLen: number;
  headOff: number;
  capOff: number;
  shankOff: number;
  fwOff: number;
  rwOff: number;
  nutOff: number;
  headInst: THREE.InstancedMesh;
  capInst: THREE.InstancedMesh;
  shankInst: THREE.InstancedMesh;
  fwInst: THREE.InstancedMesh;
  rwInst: THREE.InstancedMesh;
  nutInst: THREE.InstancedMesh;
  holeFInst: THREE.InstancedMesh;
  holeRInst: THREE.InstancedMesh;
}

export interface RegisterPartConfig {
  id: string;
  category: PartCategory;
  nameFa: string;
  nameEn: string;
  std: string;
  roleFa: string;
  roleEn: string;
  noteFa: string;
  noteEn: string;
  group: THREE.Group;
  explode?: [number, number, number];
  startOffset?: [number, number, number];
  appearStep?: number;
  assembleStep?: number;
  deformProfile?: 'beam' | 'brace' | 'column';
  /** Separate paired covers in opposite directions, away from their bearing faces. */
  splitAxis?: 'y' | 'z' | 'xz';
  structuralRole?: StructuralRole;
}

export interface BuiltPartEntry extends RegisterPartConfig {
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  explodeVec: THREE.Vector3;
  startOffsetVec: THREE.Vector3;
  appearStep: number;
  assembleStep: number;
  sharesStep: boolean;
  boltSets: BoltMeta[];
  movingCovers: { mesh: THREE.Mesh; rest: THREE.Vector3; offset: THREE.Vector3 }[];
  edgeLines: THREE.LineSegments[];
  cadEdgesBuilt: boolean;
  meshes: THREE.Mesh[];
  materials: THREE.MeshStandardMaterial[];
  visibleUser: boolean;
}
