import { journeyKey } from '../../platform/storage/journey_sync_store';
import { z } from 'zod';
import {
  BRIDGE_CAPSTONE_SPEC,
  BRIDGE_CHORD_SECTIONS,
  BRIDGE_DECK_SECTIONS,
  BRIDGE_TOPOLOGY_OPTIONS,
  PERSONAL_CITY_LANDMARKS,
  type BridgeChordProfileId,
  type BridgeDeckProfileId,
  type BridgeDesignConfig,
  type BridgeSupportConfigId,
  type BridgeTopologyId,
  type CityLandmarkId,
  type CityLandmarkSpec,
} from '../../data/journey/journey_bridge_catalog';
import { INTERACTIVE_EXERCISE_MAP } from '../../data/journey/journey_interactive_exercises';
import { getSafe, setSafe } from '../../platform/storage/safe_storage';
import {
  solveFrame2D,
  syncMemberLegacyLoadFields,
  type FrameMember,
  type FrameModel,
  type FrameNode,
  type FrameSolveResult,
  type MemberDistLoad,
  type SupportType,
} from '../structural/frame2d_engine';
import type { MasteryNotebookStore } from './mastery_engine';
import type { Progress } from './progress';

export const CITY_STORAGE_KEY = 'omran_journey_city_v1';

const BridgeDesignConfigSchema = z.object({
  topology: z.enum(['beam_only', 'king_post', 'pratt_truss']),
  supportConfig: z.enum(['pin_roller', 'pin_pin', 'roller_roller', 'pin_free']),
  trussHeight_m: z.number().min(0.8).max(4.0),
  deckProfileId: z.enum(['IPE160', 'IPE200', 'IPE240', 'IPE300']),
  chordProfileId: z.enum(['BOX120', 'IPE160', 'IPE200']),
});

export const SavedBridgeSnapshotSchema = z.object({
  config: BridgeDesignConfigSchema,
  maxDisp_mm: z.number().finite().nonnegative(),
  maxStress_MPa: z.number().finite().nonnegative(),
  maxUtilizationPct: z.number().finite().nonnegative(),
  steelMass_kg: z.number().finite().positive(),
  reactionLeft_kN: z.number().finite(),
  reactionRight_kN: z.number().finite(),
  savedAt: z.string().min(1),
});

export type SavedBridgeSnapshot = z.infer<typeof SavedBridgeSnapshotSchema>;

export const CityStoreSchema = z.object({
  version: z.literal(1),
  savedBridge: SavedBridgeSnapshotSchema.nullable().default(null),
  unlockedLandmarkIds: z.array(z.string().min(1)).max(20).default([]),
  simpleMode: z.boolean().default(false),
});

export type CityStore = z.infer<typeof CityStoreSchema>;

export function emptyCityStore(): CityStore {
  return {
    version: 1,
    savedBridge: null,
    unlockedLandmarkIds: [],
    simpleMode: false,
  };
}

export function readCityStore(owner?: string | null): CityStore {
  try {
    const raw = getSafe(journeyKey(CITY_STORAGE_KEY, owner));
    if (!raw) return emptyCityStore();
    const parsed = CityStoreSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : emptyCityStore();
  } catch {
    return emptyCityStore();
  }
}

export function saveCityStore(store: CityStore, owner?: string | null): boolean {
  try {
    return setSafe(journeyKey(CITY_STORAGE_KEY, owner), JSON.stringify(store));
  } catch {
    return false;
  }
}

export function setCitySimpleMode(store: CityStore, simpleMode: boolean): CityStore {
  return { ...store, simpleMode };
}

function getDeckSection(id: BridgeDeckProfileId) {
  return BRIDGE_DECK_SECTIONS.find((s) => s.id === id) ?? BRIDGE_DECK_SECTIONS[0];
}

function getChordSection(id: BridgeChordProfileId) {
  return BRIDGE_CHORD_SECTIONS.find((s) => s.id === id) ?? BRIDGE_CHORD_SECTIONS[0];
}

function resolveSupports(cfg: BridgeSupportConfigId): { left: SupportType; right: SupportType } {
  switch (cfg) {
    case 'pin_roller':
      return { left: 'pin', right: 'roller_y' };
    case 'pin_pin':
      return { left: 'pin', right: 'pin' };
    case 'roller_roller':
      return { left: 'roller_y', right: 'roller_y' };
    case 'pin_free':
      return { left: 'pin', right: 'free' };
  }
}

function makeMember(
  id: string,
  label: string,
  startId: string,
  endId: string,
  kind: 'frame' | 'truss',
  section: { id: string; A_cm2: number; I_cm4: number; h_mm: number },
  wGrav_kNm = 0
): FrameMember {
  const distLoads: MemberDistLoad[] =
    Math.abs(wGrav_kNm) > 1e-6
      ? [{ id: `DL_${id}`, w1_kNm: wGrav_kNm, w2_kNm: wGrav_kNm, dir: 'gravity', startRatio: 0, endRatio: 1 }]
      : [];
  const isTruss = kind === 'truss';
  return syncMemberLegacyLoadFields({
    id,
    label,
    startId,
    endId,
    kind,
    releaseStart: isTruss,
    releaseEnd: isTruss,
    E_GPa: BRIDGE_CAPSTONE_SPEC.steelE_GPa,
    A_cm2: section.A_cm2,
    I_cm4: section.I_cm4,
    h_mm: section.h_mm,
    fy_MPa: BRIDGE_CAPSTONE_SPEC.steelFy_MPa,
    sectionName: section.id,
    materialClass: 'homogeneous_isotropic',
    wGrav_kNm,
    wEnd_kNm: Math.abs(wGrav_kNm) > 1e-6 ? wGrav_kNm : undefined,
    wDir: 'gravity',
    pGrav_kN: 0,
    pRatio: 0.5,
    distLoads,
    pointLoads: [],
    momentLoads: [],
  });
}

/**
 * Builds a genuine 2D Direct Stiffness Method (Frame2D) model for the 12 m pedestrian bridge
 * and calculates exact structural steel mass from member lengths and cross-sectional areas.
 * Fully compatible with Frame2DAnalyzer (nodes, supports, sections, distLoads, nodal point load).
 */
export function buildPedestrianBridgeModel(config: BridgeDesignConfig): {
  model: FrameModel;
  steelMass_kg: number;
  totalMemberLength_m: number;
} {
  const deckSec = getDeckSection(config.deckProfileId);
  const chordSec = getChordSection(config.chordProfileId);
  const { left, right } = resolveSupports(config.supportConfig);
  const w = BRIDGE_CAPSTONE_SPEC.pedestrianUdl_kNm;
  const P = BRIDGE_CAPSTONE_SPEC.midspanPointLoad_kN;
  const H = Math.max(0.8, Math.min(4.0, config.trussHeight_m));

  const nodes: FrameNode[] = [
    { id: 'B0', label: 'A', x: 0, y: 0, support: left, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    { id: 'B1', label: 'B1', x: 3, y: 0, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    { id: 'B2', label: 'M', x: 6, y: 0, support: 'free', fx_kN: 0, fy_kN: -P, mz_kNm: 0 },
    { id: 'B3', label: 'B3', x: 9, y: 0, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    { id: 'B4', label: 'B', x: 12, y: 0, support: right, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
  ];

  // Continuous deck beams carrying the uniform pedestrian live load w = 5 kN/m
  const members: FrameMember[] = [
    makeMember('D1', 'D1', 'B0', 'B1', 'frame', deckSec, w),
    makeMember('D2', 'D2', 'B1', 'B2', 'frame', deckSec, w),
    makeMember('D3', 'D3', 'B2', 'B3', 'frame', deckSec, w),
    makeMember('D4', 'D4', 'B3', 'B4', 'frame', deckSec, w),
  ];

  if (config.topology === 'king_post') {
    nodes.push({ id: 'K2', label: 'K2', x: 6, y: H, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 });
    members.push(
      makeMember('V_MID', 'VM', 'B2', 'K2', 'truss', chordSec, 0),
      makeMember('S_L', 'SL', 'B0', 'K2', 'truss', chordSec, 0),
      makeMember('S_R', 'SR', 'B4', 'K2', 'truss', chordSec, 0)
    );
  } else if (config.topology === 'pratt_truss') {
    nodes.push(
      { id: 'T1', label: 'T1', x: 3, y: H, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'T2', label: 'T2', x: 6, y: H, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'T3', label: 'T3', x: 9, y: H, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 }
    );
    members.push(
      // End portals / inclined end posts
      makeMember('E_L', 'EL', 'B0', 'T1', 'truss', chordSec, 0),
      makeMember('E_R', 'ER', 'T3', 'B4', 'truss', chordSec, 0),
      // Top chord
      makeMember('TC1', 'TC1', 'T1', 'T2', 'truss', chordSec, 0),
      makeMember('TC2', 'TC2', 'T2', 'T3', 'truss', chordSec, 0),
      // Verticals
      makeMember('V1', 'V1', 'B1', 'T1', 'truss', chordSec, 0),
      makeMember('V2', 'V2', 'B2', 'T2', 'truss', chordSec, 0),
      makeMember('V3', 'V3', 'B3', 'T3', 'truss', chordSec, 0),
      // Pratt tension diagonals sloping toward midspan bottom
      makeMember('DG1', 'DG1', 'T1', 'B2', 'truss', chordSec, 0),
      makeMember('DG2', 'DG2', 'T3', 'B2', 'truss', chordSec, 0)
    );
  }

  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  let totalLength = 0;
  let totalMass = 0;
  for (const m of members) {
    const a = nodeById.get(m.startId)!;
    const b = nodeById.get(m.endId)!;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    totalLength += len;
    const area_m2 = m.A_cm2 * 1e-4;
    totalMass += len * area_m2 * BRIDGE_CAPSTONE_SPEC.steelDensity_kgm3;
  }

  const topoMeta = BRIDGE_TOPOLOGY_OPTIONS.find((o) => o.id === config.topology);
  const sectionSuffix =
    config.topology === 'beam_only'
      ? deckSec.id
      : `${deckSec.id} / ${chordSec.id} · H=${H.toFixed(1)}m`;

  const model: FrameModel = {
    id: `capstone_bridge_${config.topology}_${config.supportConfig}_${config.deckProfileId}_${config.chordProfileId}_${H.toFixed(1)}`,
    titleFa: `پل عابر ۱۲ متری — ${topoMeta?.label[0] ?? config.topology} (${sectionSuffix})`,
    titleEn: `12 m Pedestrian Bridge — ${topoMeta?.label[1] ?? config.topology} (${sectionSuffix})`,
    descFa: BRIDGE_CAPSTONE_SPEC.brief[0],
    descEn: BRIDGE_CAPSTONE_SPEC.brief[1],
    analysisMode: 'first_order',
    nodes,
    members,
  };

  return {
    model,
    steelMass_kg: Math.round(totalMass * 10) / 10,
    totalMemberLength_m: Math.round(totalLength * 100) / 100,
  };
}

export type BridgeVerdictStatus = 'passed' | 'rejected' | 'unstable';

export interface BridgeEvaluationResult {
  config: BridgeDesignConfig;
  model: FrameModel;
  solve: FrameSolveResult;
  status: BridgeVerdictStatus;
  passed: boolean;
  stable: boolean;
  deflectionOk: boolean;
  massOk: boolean;
  stressOk: boolean;
  maxDisp_mm: number;
  maxStress_MPa: number;
  maxUtilizationPct: number;
  steelMass_kg: number;
  totalMemberLength_m: number;
  reactionLeft_kN: number;
  reactionRight_kN: number;
  reasonsFa: string[];
  reasonsEn: string[];
}

export function evaluatePedestrianBridgeDesign(config: BridgeDesignConfig): BridgeEvaluationResult {
  const { model, steelMass_kg, totalMemberLength_m } = buildPedestrianBridgeModel(config);
  const solve = solveFrame2D(model);

  // Detect unstable or mechanism structures explicitly (e.g. roller+roller, pin+free, singular stiffness, runaway disp)
  const supportUnstable =
    config.supportConfig === 'roller_roller' || config.supportConfig === 'pin_free';
  const solverDisp = solve.ok && Number.isFinite(solve.maxDisp_mm) ? solve.maxDisp_mm : Number.POSITIVE_INFINITY;
  const solverStress = solve.ok && Number.isFinite(solve.maxStress_MPa) ? solve.maxStress_MPa : Number.POSITIVE_INFINITY;
  const solverUtil = solve.ok && Number.isFinite(solve.maxUtilizationPct) ? solve.maxUtilizationPct : Number.POSITIVE_INFINITY;
  const runawayDisplacement = solverDisp > 2000;

  if (!solve.ok || supportUnstable || runawayDisplacement) {
    const unstableReasonFa =
      config.supportConfig === 'roller_roller'
        ? 'طرح ناپایدار است (مکانیزم حرکت افقی): دو تکیه‌گاه غلتکی هیچ قید افقی (Rx) ندارند و سازه در راستای محور X آزادانه سر می‌خورد. حداقل یک تکیه‌گاه را به مفصل تغییر بده.'
        : config.supportConfig === 'pin_free'
          ? 'طرح ناپایدار است (مکانیزم چرخش جسم صلب): انتهای راست پل هیچ تکیه‌گاهی ندارد و تیر حول مفصل چپ می‌چرخد. برای انتهای راست تکیه‌گاه غلتک یا مفصل انتخاب کن.'
          : `سازه از نظر ماتریس سختی ناپایدار است: ${solve.errorFa ?? 'قیود تکیه‌گاهی کافی نیستند.'}`;

    const unstableReasonEn =
      config.supportConfig === 'roller_roller'
        ? 'Unstable horizontal mechanism: two rollers provide zero horizontal restraint (Rx). Change at least one support to a pin.'
        : config.supportConfig === 'pin_free'
          ? 'Unstable rigid-body mechanism: the right end is unsupported so the deck rotates about the left pin. Add a roller or pin at the right end.'
          : `Structural stiffness matrix is unstable: ${solve.errorEn ?? 'insufficient support restraints.'}`;

    return {
      config,
      model,
      solve,
      status: 'unstable',
      passed: false,
      stable: false,
      deflectionOk: false,
      massOk: steelMass_kg <= BRIDGE_CAPSTONE_SPEC.maxSteelMass_kg,
      stressOk: false,
      maxDisp_mm: Number.isFinite(solverDisp) ? Math.round(solverDisp * 100) / 100 : 0,
      maxStress_MPa: Number.isFinite(solverStress) ? Math.round(solverStress * 10) / 10 : 0,
      maxUtilizationPct: Number.isFinite(solverUtil) ? Math.round(solverUtil * 10) / 10 : 0,
      steelMass_kg,
      totalMemberLength_m,
      reactionLeft_kN: 0,
      reactionRight_kN: 0,
      reasonsFa: [unstableReasonFa],
      reasonsEn: [unstableReasonEn],
    };
  }

  const maxDisp_mm = Math.round(solverDisp * 100) / 100;
  const maxStress_MPa = Math.round(solverStress * 10) / 10;
  const maxUtilizationPct = Math.round(solverUtil * 10) / 10;
  const reactionLeft_kN = Math.round((solve.nodeResults['B0']?.ry_kN ?? 0) * 10) / 10;
  const reactionRight_kN = Math.round((solve.nodeResults['B4']?.ry_kN ?? 0) * 10) / 10;

  const deflectionOk = maxDisp_mm <= BRIDGE_CAPSTONE_SPEC.maxDeflection_mm;
  const massOk = steelMass_kg <= BRIDGE_CAPSTONE_SPEC.maxSteelMass_kg;
  const stressOk = maxUtilizationPct <= BRIDGE_CAPSTONE_SPEC.maxStressUtilizationPct;
  const passed = deflectionOk && massOk && stressOk;

  const reasonsFa: string[] = [];
  const reasonsEn: string[] = [];

  if (deflectionOk) {
    reasonsFa.push(
      `کنترل تغییرمکان پذیرفته شد: بیشینه خیز ${maxDisp_mm} میلی‌متر (در محدودهٔ مجاز تا ${BRIDGE_CAPSTONE_SPEC.maxDeflection_mm} میلی‌متر برابر L/400).`
    );
    reasonsEn.push(
      `Deflection OK: max ${maxDisp_mm} mm <= limit ${BRIDGE_CAPSTONE_SPEC.maxDeflection_mm} mm (L/400).`
    );
  } else {
    reasonsFa.push(
      `رد به دلیل تغییرمکان بیش‌ازحد: بیشینه خیز ${maxDisp_mm} میلی‌متر از حد مجاز ${BRIDGE_CAPSTONE_SPEC.maxDeflection_mm} میلی‌متر بیشتر است. از «خرپای پرت» استفاده کن یا ارتفاع خرپا / مقطع عرشه را افزایش بده.`
    );
    reasonsEn.push(
      `Rejected on deflection: ${maxDisp_mm} mm exceeds ${BRIDGE_CAPSTONE_SPEC.maxDeflection_mm} mm limit. Switch to Pratt Truss or increase truss height / deck stiffness.`
    );
  }

  if (massOk) {
    reasonsFa.push(
      `کنترل محدودیت مصالح پذیرفته شد: جرم کل فولاد ${steelMass_kg} کیلوگرم (در سقف بودجهٔ ${BRIDGE_CAPSTONE_SPEC.maxSteelMass_kg} کیلوگرم).`
    );
    reasonsEn.push(
      `Material budget OK: steel mass ${steelMass_kg} kg <= budget ${BRIDGE_CAPSTONE_SPEC.maxSteelMass_kg} kg.`
    );
  } else {
    reasonsFa.push(
      `رد به دلیل عبور از سقف مصالح: جرم فولاد ${steelMass_kg} کیلوگرم از سقف ${BRIDGE_CAPSTONE_SPEC.maxSteelMass_kg} کیلوگرم بیشتر است. مقطع سبک‌تری انتخاب کن یا به‌جای تیر سنگین از خرپای کارآمد استفاده کن.`
    );
    reasonsEn.push(
      `Rejected on material budget: ${steelMass_kg} kg exceeds ${BRIDGE_CAPSTONE_SPEC.maxSteelMass_kg} kg limit. Choose lighter steel sections or a more efficient truss.`
    );
  }

  if (stressOk) {
    reasonsFa.push(
      `کنترل تنش الاستیک پذیرفته شد: بیشینه تنش ${maxStress_MPa} مگاپاسکال (${maxUtilizationPct}٪ تنش تسلیم، کمتر از سقف آموزشی ۷۵٪).`
    );
    reasonsEn.push(
      `Elastic stress OK: peak stress ${maxStress_MPa} MPa (${maxUtilizationPct}% of fy <= 75%).`
    );
  } else {
    reasonsFa.push(
      `رد به دلیل تنش بیش‌ازحد: بیشینه تنش ترکیبی ${maxStress_MPa} مگاپاسکال (${maxUtilizationPct}٪ تسلیم) از سقف آموزشی ۷۵٪ (۱۸۰ مگاپاسکال) بیشتر است.`
    );
    reasonsEn.push(
      `Rejected on elastic stress: ${maxStress_MPa} MPa (${maxUtilizationPct}% fy) exceeds the 75% (180 MPa) educational limit.`
    );
  }

  return {
    config,
    model,
    solve,
    status: passed ? 'passed' : 'rejected',
    passed,
    stable: true,
    deflectionOk,
    massOk,
    stressOk,
    maxDisp_mm,
    maxStress_MPa,
    maxUtilizationPct,
    steelMass_kg,
    totalMemberLength_m,
    reactionLeft_kN,
    reactionRight_kN,
    reasonsFa,
    reasonsEn,
  };
}

/**
 * Persists a passing Pedestrian Bridge design to the Personal City store
 * and unlocks the `city_bridge` landmark idempotently.
 */
export function savePassedBridgeToCity(
  store: CityStore,
  evaluation: BridgeEvaluationResult,
  nowIso: string = new Date().toISOString()
): { store: CityStore; saved: boolean } {
  if (!evaluation.passed) {
    return { store, saved: false };
  }
  const nextUnlocked = store.unlockedLandmarkIds.includes('city_bridge')
    ? store.unlockedLandmarkIds
    : [...store.unlockedLandmarkIds, 'city_bridge'];

  const nextStore: CityStore = {
    ...store,
    unlockedLandmarkIds: nextUnlocked,
    savedBridge: {
      config: evaluation.config,
      maxDisp_mm: evaluation.maxDisp_mm,
      maxStress_MPa: evaluation.maxStress_MPa,
      maxUtilizationPct: evaluation.maxUtilizationPct,
      steelMass_kg: evaluation.steelMass_kg,
      reactionLeft_kN: evaluation.reactionLeft_kN,
      reactionRight_kN: evaluation.reactionRight_kN,
      savedAt: nowIso,
    },
  };

  return { store: nextStore, saved: true };
}

export interface EvaluatedCityLandmark {
  spec: CityLandmarkSpec;
  unlocked: boolean;
  unlockedVia: 'capstone' | 'verified_skill' | 'locked';
}

export function evaluatePersonalCityLandmarks(
  p: Progress,
  masteryStore: MasteryNotebookStore,
  cityStore: CityStore
): EvaluatedCityLandmark[] {
  const passedRecordKeys = Object.entries(p.records)
    .filter(([, rec]) => rec.passed)
    .map(([key]) => key.split('.')[0]);

  const validEvidence = masteryStore.evidence.filter((e) => e.ok && !e.suspectedGuess);
  const passedEvidenceMissionIds = new Set(validEvidence.map((e) => e.missionId));
  const passedEvidenceSkillIds = new Set(validEvidence.map((e) => e.skillId));
  const passedEvidenceItemKeys = new Set(validEvidence.map((e) => e.itemKey));

  return PERSONAL_CITY_LANDMARKS.map((spec) => {
    if (spec.id === 'city_bridge') {
      const unlocked =
        Boolean(cityStore.savedBridge) || cityStore.unlockedLandmarkIds.includes('city_bridge');
      return {
        spec,
        unlocked,
        unlockedVia: unlocked ? 'capstone' : 'locked',
      };
    }

    const alreadyStored = cityStore.unlockedLandmarkIds.includes(spec.id);
    const matchedMission = spec.unlockMissionPrefixes.some(
      (prefix) =>
        passedRecordKeys.some((id) => id.startsWith(prefix)) ||
        Array.from(passedEvidenceMissionIds).some((id) => id.startsWith(prefix))
    );
    const matchedSkill = Boolean(spec.unlockSkillId && passedEvidenceSkillIds.has(spec.unlockSkillId));
    let matchedLab = false;
    if (spec.practiceAction.kind === 'interactive_lab') {
      const exId = spec.practiceAction.exerciseId;
      const exSpec = INTERACTIVE_EXERCISE_MAP[exId];
      const linkedRecKey = exSpec ? `${exSpec.linkedItem.id}.${exSpec.linkedItem.slot}` : null;
      matchedLab =
        passedEvidenceMissionIds.has(exId) ||
        passedEvidenceItemKeys.has(`ilab_${exId}`) ||
        Boolean(linkedRecKey && p.records[linkedRecKey]?.passed);
    }

    const unlocked = alreadyStored || matchedMission || matchedSkill || matchedLab;
    return {
      spec,
      unlocked,
      unlockedVia: unlocked ? 'verified_skill' : 'locked',
    };
  });
}

export function isBridgeTopology(value: string): value is BridgeTopologyId {
  return value === 'beam_only' || value === 'king_post' || value === 'pratt_truss';
}

export function getLandmarkById(id: CityLandmarkId): CityLandmarkSpec {
  return PERSONAL_CITY_LANDMARKS.find((l) => l.id === id) ?? PERSONAL_CITY_LANDMARKS[0];
}
