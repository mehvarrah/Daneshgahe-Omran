import {
  FrameMember,
  FrameModel,
  FrameNode,
  FrameSolveResult,
  LoadDirection,
  MemberDistLoad,
  MemberMomentLoad,
  MemberPointLoad,
  SECTION_PROFILES,
  SupportType,
  getMemberDistLoads,
  getMemberMomentLoads,
  getMemberPointLoads,
  syncMemberLegacyLoadFields,
} from './frame2d_engine';

export const FRAME2D_AUTOSAVE_KEY = 'civil_uni_frame2d_autosave_v1';
export const SELF_WEIGHT_ID_PREFIX = 'SW_AUTO_';

const VALID_SUPPORTS: ReadonlySet<SupportType> = new Set([
  'free',
  'pin',
  'roller_y',
  'roller_x',
  'fixed',
  'spring',
]);

const VALID_LOAD_DIRS: ReadonlySet<LoadDirection> = new Set([
  'gravity',
  'global_x',
  'local_n',
]);

export interface PortalFrameParams {
  bays: number;
  stories: number;
  bayWidth_m: number;
  storyHeight_m: number;
  baseSupport: 'fixed' | 'pin';
  floorUdl_kNm: number;
  roofUdl_kNm: number;
  lateralStoryForce_kN: number;
  beamSectionId: string;
  colSectionId: string;
}

export interface TrussParams {
  style: 'pratt' | 'warren' | 'howe';
  panels: number;
  span_m: number;
  height_m: number;
  jointLoad_kN: number;
  loadChord: 'top' | 'bottom';
  sectionId: string;
}

export interface ContinuousBeamParams {
  spans: number;
  spanLength_m: number;
  udl_kNm: number;
  midPointLoad_kN: number;
  leftSupport: 'pin' | 'fixed';
  sectionId: string;
}

function getProfileOrDefault(id: string) {
  return SECTION_PROFILES.find((p) => p.id === id) ?? SECTION_PROFILES[2]; // IPE240 default
}

function makeNodeLabel(index: number): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const cycle = Math.floor(index / 26);
  const letter = letters[index % 26];
  return cycle === 0 ? letter : `${letter}${cycle}`;
}

export function generatePortalFrameModel(params: PortalFrameParams): FrameModel {
  const bays = Math.max(1, Math.min(6, Math.round(params.bays)));
  const stories = Math.max(1, Math.min(6, Math.round(params.stories)));
  const bayW = Math.max(1, Math.min(20, Number(params.bayWidth_m) || 5));
  const storyH = Math.max(1, Math.min(12, Number(params.storyHeight_m) || 3.5));
  const floorW = Number.isFinite(params.floorUdl_kNm) ? params.floorUdl_kNm : 18;
  const roofW = Number.isFinite(params.roofUdl_kNm) ? params.roofUdl_kNm : 12;
  const latFx = Number.isFinite(params.lateralStoryForce_kN) ? params.lateralStoryForce_kN : 15;

  const beamSec = getProfileOrDefault(params.beamSectionId);
  const colSec = getProfileOrDefault(params.colSectionId);

  const nodes: FrameNode[] = [];
  const members: FrameMember[] = [];
  const gridId = (s: number, b: number) => `N_${s}_${b}`;

  let nIdx = 0;
  for (let s = 0; s <= stories; s++) {
    for (let b = 0; b <= bays; b++) {
      const x = Math.round(b * bayW * 100) / 100;
      const y = Math.round(s * storyH * 100) / 100;
      const isBase = s === 0;
      const isLeftWindNode = !isBase && b === 0;
      // Triangular seismic/wind distribution scaled by story level
      const fx = isLeftWindNode ? Math.round(latFx * (s / stories) * 10) / 10 : 0;
      nodes.push({
        id: gridId(s, b),
        label: makeNodeLabel(nIdx++),
        x,
        y,
        support: isBase ? params.baseSupport : 'free',
        fx_kN: fx,
        fy_kN: 0,
        mz_kNm: 0,
      });
    }
  }

  let colCount = 0;
  for (let s = 0; s < stories; s++) {
    for (let b = 0; b <= bays; b++) {
      colCount += 1;
      members.push(
        syncMemberLegacyLoadFields({
          id: `C${colCount}`,
          label: `C${colCount}`,
          startId: gridId(s, b),
          endId: gridId(s + 1, b),
          kind: 'frame',
          sectionName: colSec.id,
          E_GPa: colSec.E_GPa,
          A_cm2: colSec.A_cm2,
          I_cm4: colSec.I_cm4,
          h_mm: colSec.h_mm,
          fy_MPa: colSec.fy_MPa,
          materialClass: colSec.materialClass ?? 'homogeneous_isotropic',
          wGrav_kNm: 0,
          pGrav_kN: 0,
          pRatio: 0.5,
          distLoads: [],
          pointLoads: [],
          momentLoads: [],
          releaseStart: false,
          releaseEnd: false,
        })
      );
    }
  }

  let beamCount = 0;
  for (let s = 1; s <= stories; s++) {
    const w = s === stories ? roofW : floorW;
    for (let b = 0; b < bays; b++) {
      beamCount += 1;
      const distLoads: MemberDistLoad[] =
        Math.abs(w) > 1e-6
          ? [{ id: `DL_B${beamCount}`, w1_kNm: w, w2_kNm: w, dir: 'gravity', startRatio: 0, endRatio: 1 }]
          : [];
      members.push(
        syncMemberLegacyLoadFields({
          id: `B${beamCount}`,
          label: `B${beamCount}`,
          startId: gridId(s, b),
          endId: gridId(s, b + 1),
          kind: 'frame',
          sectionName: beamSec.id,
          E_GPa: beamSec.E_GPa,
          A_cm2: beamSec.A_cm2,
          I_cm4: beamSec.I_cm4,
          h_mm: beamSec.h_mm,
          fy_MPa: beamSec.fy_MPa,
          materialClass: beamSec.materialClass ?? 'homogeneous_isotropic',
          wGrav_kNm: w,
          pGrav_kN: 0,
          pRatio: 0.5,
          distLoads,
          pointLoads: [],
          momentLoads: [],
          releaseStart: false,
          releaseEnd: false,
        })
      );
    }
  }

  return {
    id: `gen_portal_${bays}x${stories}`,
    titleFa: `قاب خمشی ${bays} دهانه × ${stories} طبقه`,
    titleEn: `${bays}-Bay × ${stories}-Story Portal Frame`,
    descFa: `قاب تولیدشده با دهانه ${bayW}m، ارتفاع طبقه ${storyH}m و تکیه‌گاه پایه ${params.baseSupport === 'fixed' ? 'گیردار' : 'مفصلی'}.`,
    descEn: `Generated ${bays}×${stories} portal frame (bay ${bayW} m, story ${storyH} m, ${params.baseSupport} base).`,
    analysisMode: 'first_order',
    nodes,
    members,
  };
}

export function generateTrussModel(params: TrussParams): FrameModel {
  const rawPanels = Math.max(2, Math.min(12, Math.round(params.panels)));
  const panels = rawPanels % 2 === 0 ? rawPanels : rawPanels + 1; // keep symmetric
  const span = Math.max(2, Math.min(48, Number(params.span_m) || 12));
  const height = Math.max(0.8, Math.min(12, Number(params.height_m) || 2.5));
  const P = Number.isFinite(params.jointLoad_kN) ? params.jointLoad_kN : 25;
  const sec = getProfileOrDefault(params.sectionId);
  const dx = span / panels;

  const nodes: FrameNode[] = [];
  const members: FrameMember[] = [];
  let nIdx = 0;
  let mIdx = 0;

  const addBar = (startId: string, endId: string, prefix: string) => {
    mIdx += 1;
    members.push(
      syncMemberLegacyLoadFields({
        id: `${prefix}${mIdx}`,
        label: `${prefix}${mIdx}`,
        startId,
        endId,
        kind: 'truss',
        sectionName: sec.id,
        E_GPa: sec.E_GPa,
        A_cm2: sec.A_cm2,
        I_cm4: sec.I_cm4,
        h_mm: sec.h_mm,
        fy_MPa: sec.fy_MPa,
        materialClass: sec.materialClass ?? 'homogeneous_isotropic',
        wGrav_kNm: 0,
        pGrav_kN: 0,
        pRatio: 0.5,
        distLoads: [],
        pointLoads: [],
        momentLoads: [],
        releaseStart: true,
        releaseEnd: true,
      })
    );
  };

  if (params.style === 'warren') {
    // Bottom chord: panels + 1 nodes; Top chord: panels nodes offset by dx/2
    for (let i = 0; i <= panels; i++) {
      const isInterior = i > 0 && i < panels;
      nodes.push({
        id: `B_${i}`,
        label: makeNodeLabel(nIdx++),
        x: Math.round(i * dx * 100) / 100,
        y: 0,
        support: i === 0 ? 'pin' : i === panels ? 'roller_y' : 'free',
        fx_kN: 0,
        fy_kN: params.loadChord === 'bottom' && isInterior ? -Math.abs(P) : 0,
        mz_kNm: 0,
      });
    }
    for (let i = 0; i < panels; i++) {
      nodes.push({
        id: `T_${i}`,
        label: makeNodeLabel(nIdx++),
        x: Math.round((i + 0.5) * dx * 100) / 100,
        y: Math.round(height * 100) / 100,
        support: 'free',
        fx_kN: 0,
        fy_kN: params.loadChord === 'top' ? -Math.abs(P) : 0,
        mz_kNm: 0,
      });
    }
    // Bottom chord bars
    for (let i = 0; i < panels; i++) addBar(`B_${i}`, `B_${i + 1}`, 'T');
    // Top chord bars
    for (let i = 0; i < panels - 1; i++) addBar(`T_${i}`, `T_${i + 1}`, 'T');
    // Diagonals
    for (let i = 0; i < panels; i++) {
      addBar(`B_${i}`, `T_${i}`, 'T');
      addBar(`T_${i}`, `B_${i + 1}`, 'T');
    }
  } else {
    // Pratt or Howe truss: panels + 1 bottom nodes, panels - 1 interior top nodes (trapezoidal end diagonals)
    for (let i = 0; i <= panels; i++) {
      const isInterior = i > 0 && i < panels;
      nodes.push({
        id: `B_${i}`,
        label: makeNodeLabel(nIdx++),
        x: Math.round(i * dx * 100) / 100,
        y: 0,
        support: i === 0 ? 'pin' : i === panels ? 'roller_y' : 'free',
        fx_kN: 0,
        fy_kN: params.loadChord === 'bottom' && isInterior ? -Math.abs(P) : 0,
        mz_kNm: 0,
      });
    }
    for (let i = 1; i < panels; i++) {
      nodes.push({
        id: `T_${i}`,
        label: makeNodeLabel(nIdx++),
        x: Math.round(i * dx * 100) / 100,
        y: Math.round(height * 100) / 100,
        support: 'free',
        fx_kN: 0,
        fy_kN: params.loadChord === 'top' ? -Math.abs(P) : 0,
        mz_kNm: 0,
      });
    }
    // Bottom chord
    for (let i = 0; i < panels; i++) addBar(`B_${i}`, `B_${i + 1}`, 'T');
    // Top chord
    for (let i = 1; i < panels - 1; i++) addBar(`T_${i}`, `T_${i + 1}`, 'T');
    // End inclined chords
    addBar('B_0', 'T_1', 'T');
    addBar(`T_${panels - 1}`, `B_${panels}`, 'T');
    // Verticals
    for (let i = 1; i < panels; i++) addBar(`B_${i}`, `T_${i}`, 'T');
    // Interior diagonals
    const mid = panels / 2;
    for (let i = 1; i < panels - 1; i++) {
      const leftHalf = i < mid;
      if (params.style === 'pratt') {
        // Diagonals slope down toward center (tension under gravity)
        if (leftHalf) addBar(`T_${i}`, `B_${i + 1}`, 'T');
        else addBar(`B_${i}`, `T_${i + 1}`, 'T');
      } else {
        // Howe: diagonals slope up toward center (compression under gravity)
        if (leftHalf) addBar(`B_${i}`, `T_${i + 1}`, 'T');
        else addBar(`T_${i}`, `B_${i + 1}`, 'T');
      }
    }
  }

  const styleFa = params.style === 'warren' ? 'وارن' : params.style === 'pratt' ? 'پرات' : 'هاو';
  const styleEn = params.style === 'warren' ? 'Warren' : params.style === 'pratt' ? 'Pratt' : 'Howe';

  return {
    id: `gen_truss_${params.style}_${panels}`,
    titleFa: `خرپای ${styleFa} (${panels} پنل، دهانه ${span}m)`,
    titleEn: `${styleEn} Truss (${panels} Panels, L=${span}m)`,
    descFa: `خرپای دوبعدی ${styleFa} با دهانه ${span}m، ارتفاع ${height}m و بار گره‌ای ${P} kN.`,
    descEn: `Generated ${styleEn} 2D truss (span ${span} m, depth ${height} m, joint load ${P} kN).`,
    analysisMode: 'first_order',
    nodes,
    members,
  };
}

export function generateContinuousBeamModel(params: ContinuousBeamParams): FrameModel {
  const spans = Math.max(1, Math.min(6, Math.round(params.spans)));
  const spanL = Math.max(1, Math.min(20, Number(params.spanLength_m) || 5));
  const udl = Number.isFinite(params.udl_kNm) ? params.udl_kNm : 16;
  const midP = Number.isFinite(params.midPointLoad_kN) ? params.midPointLoad_kN : 0;
  const sec = getProfileOrDefault(params.sectionId);

  const nodes: FrameNode[] = [];
  const members: FrameMember[] = [];

  for (let i = 0; i <= spans; i++) {
    nodes.push({
      id: `N${i + 1}`,
      label: makeNodeLabel(i),
      x: Math.round(i * spanL * 100) / 100,
      y: 0,
      support: i === 0 ? params.leftSupport : 'roller_y',
      fx_kN: 0,
      fy_kN: 0,
      mz_kNm: 0,
    });
  }

  for (let i = 0; i < spans; i++) {
    const distLoads: MemberDistLoad[] =
      Math.abs(udl) > 1e-6
        ? [{ id: `DL_S${i + 1}`, w1_kNm: udl, w2_kNm: udl, dir: 'gravity', startRatio: 0, endRatio: 1 }]
        : [];
    const pointLoads: MemberPointLoad[] =
      Math.abs(midP) > 1e-6
        ? [{ id: `PL_S${i + 1}`, p_kN: midP, ratio: 0.5, dir: 'gravity' }]
        : [];

    members.push(
      syncMemberLegacyLoadFields({
        id: `M${i + 1}`,
        label: `B${i + 1}`,
        startId: `N${i + 1}`,
        endId: `N${i + 2}`,
        kind: 'frame',
        sectionName: sec.id,
        E_GPa: sec.E_GPa,
        A_cm2: sec.A_cm2,
        I_cm4: sec.I_cm4,
        h_mm: sec.h_mm,
        fy_MPa: sec.fy_MPa,
        materialClass: sec.materialClass ?? 'homogeneous_isotropic',
        wGrav_kNm: udl,
        pGrav_kN: midP,
        pRatio: 0.5,
        distLoads,
        pointLoads,
        momentLoads: [],
        releaseStart: false,
        releaseEnd: false,
      })
    );
  }

  return {
    id: `gen_beam_${spans}span`,
    titleFa: `تیر پیوسته ${spans} دهانه (${spanL}m)`,
    titleEn: `${spans}-Span Continuous Beam (${spanL}m each)`,
    descFa: `تیر پیوسته با ${spans} دهانه به طول ${spanL}m تحت بار گسترده ${udl} kN/m.`,
    descEn: `Generated ${spans}-span continuous beam (L=${spanL} m each, w=${udl} kN/m).`,
    analysisMode: 'first_order',
    nodes,
    members,
  };
}

/**
 * Split a member into two collinear segments at ratio t in (0.05, 0.95),
 * preserving section properties, thermal loads, releases, and remapping/splitting
 * all distributed, point, and moment loads so static equivalence is preserved.
 */
export function splitMemberAtRatio(
  model: FrameModel,
  memberId: string,
  tRaw: number,
  newNodeId: string,
  newNodeLabel: string,
  newMemberId1: string,
  newMemberId2: string
): { nextModel: FrameModel; createdNodeId: string; createdMemberIds: [string, string] } | null {
  const mem = model.members.find((m) => m.id === memberId);
  if (!mem) return null;
  const n1 = model.nodes.find((n) => n.id === mem.startId);
  const n2 = model.nodes.find((n) => n.id === mem.endId);
  if (!n1 || !n2) return null;

  const t = Math.min(0.95, Math.max(0.05, tRaw));
  const nx = Math.round((n1.x + (n2.x - n1.x) * t) * 100) / 100;
  const ny = Math.round((n1.y + (n2.y - n1.y) * t) * 100) / 100;

  if (Math.hypot(nx - n1.x, ny - n1.y) < 0.05 || Math.hypot(nx - n2.x, ny - n2.y) < 0.05) {
    return null;
  }

  const newNode: FrameNode = {
    id: newNodeId,
    label: newNodeLabel,
    x: nx,
    y: ny,
    support: 'free',
    fx_kN: 0,
    fy_kN: 0,
    mz_kNm: 0,
  };

  // Remap distributed loads
  const dist1: MemberDistLoad[] = [];
  const dist2: MemberDistLoad[] = [];
  for (const dl of getMemberDistLoads(mem)) {
    const a = dl.startRatio ?? 0;
    const b = dl.endRatio ?? 1;
    const w1 = dl.w1_kNm;
    const w2 = dl.w2_kNm ?? w1;
    const span = Math.max(1e-6, b - a);
    const wAt = (r: number) => w1 + ((r - a) / span) * (w2 - w1);

    if (a < t - 1e-4) {
      const b1 = Math.min(b, t);
      dist1.push({
        id: `${dl.id}_a`,
        w1_kNm: Math.round(wAt(a) * 1000) / 1000,
        w2_kNm: Math.round(wAt(b1) * 1000) / 1000,
        dir: dl.dir,
        startRatio: Math.round((a / t) * 1000) / 1000,
        endRatio: Math.round((b1 / t) * 1000) / 1000,
      });
    }
    if (b > t + 1e-4) {
      const a2 = Math.max(a, t);
      dist2.push({
        id: `${dl.id}_b`,
        w1_kNm: Math.round(wAt(a2) * 1000) / 1000,
        w2_kNm: Math.round(wAt(b) * 1000) / 1000,
        dir: dl.dir,
        startRatio: Math.round(((a2 - t) / (1 - t)) * 1000) / 1000,
        endRatio: Math.round(((b - t) / (1 - t)) * 1000) / 1000,
      });
    }
  }

  // Remap point loads (loads right at the split node become nodal or sit cleanly on segment)
  const pts1: MemberPointLoad[] = [];
  const pts2: MemberPointLoad[] = [];
  for (const pl of getMemberPointLoads(mem)) {
    if (Math.abs(pl.ratio - t) < 0.015) {
      // Transfer point load cleanly to the newly created split node in global coords
      const dx = n2.x - n1.x;
      const dy = n2.y - n1.y;
      const L = Math.hypot(dx, dy) || 1;
      const c = dx / L;
      const s = dy / L;
      if (pl.dir === 'global_x') {
        newNode.fx_kN = Math.round((newNode.fx_kN + pl.p_kN) * 1000) / 1000;
      } else if (pl.dir === 'local_n') {
        // Local downward normal (-local y)
        newNode.fx_kN = Math.round((newNode.fx_kN + pl.p_kN * s) * 1000) / 1000;
        newNode.fy_kN = Math.round((newNode.fy_kN - pl.p_kN * c) * 1000) / 1000;
      } else {
        // Gravity downward
        newNode.fy_kN = Math.round((newNode.fy_kN - pl.p_kN) * 1000) / 1000;
      }
    } else if (pl.ratio < t) {
      pts1.push({
        ...pl,
        id: `${pl.id}_a`,
        ratio: Math.min(0.98, Math.max(0.02, Math.round((pl.ratio / t) * 1000) / 1000)),
      });
    } else {
      pts2.push({
        ...pl,
        id: `${pl.id}_b`,
        ratio: Math.min(0.98, Math.max(0.02, Math.round(((pl.ratio - t) / (1 - t)) * 1000) / 1000)),
      });
    }
  }

  // Remap moment loads
  const moms1: MemberMomentLoad[] = [];
  const moms2: MemberMomentLoad[] = [];
  for (const ml of getMemberMomentLoads(mem)) {
    if (Math.abs(ml.ratio - t) < 0.015) {
      newNode.mz_kNm = Math.round((newNode.mz_kNm + ml.m0_kNm) * 1000) / 1000;
    } else if (ml.ratio < t) {
      moms1.push({
        ...ml,
        id: `${ml.id}_a`,
        ratio: Math.min(0.98, Math.max(0.02, Math.round((ml.ratio / t) * 1000) / 1000)),
      });
    } else {
      moms2.push({
        ...ml,
        id: `${ml.id}_b`,
        ratio: Math.min(0.98, Math.max(0.02, Math.round(((ml.ratio - t) / (1 - t)) * 1000) / 1000)),
      });
    }
  }

  const baseProps = {
    kind: mem.kind,
    sectionName: mem.sectionName,
    E_GPa: mem.E_GPa,
    A_cm2: mem.A_cm2,
    I_cm4: mem.I_cm4,
    h_mm: mem.h_mm,
    fy_MPa: mem.fy_MPa,
    materialClass: mem.materialClass,
    deltaT_C: mem.deltaT_C,
    tempGrad_C: mem.tempGrad_C,
    alpha_1e6: mem.alpha_1e6,
    wGrav_kNm: 0,
    pGrav_kN: 0,
    pRatio: 0.5,
  };

  const m1 = syncMemberLegacyLoadFields({
    ...baseProps,
    id: newMemberId1,
    label: `${mem.label}a`,
    startId: mem.startId,
    endId: newNode.id,
    releaseStart: mem.releaseStart,
    releaseEnd: mem.kind === 'truss',
    distLoads: dist1,
    pointLoads: pts1,
    momentLoads: moms1,
  });

  const m2 = syncMemberLegacyLoadFields({
    ...baseProps,
    id: newMemberId2,
    label: `${mem.label}b`,
    startId: newNode.id,
    endId: mem.endId,
    releaseStart: mem.kind === 'truss',
    releaseEnd: mem.releaseEnd,
    distLoads: dist2,
    pointLoads: pts2,
    momentLoads: moms2,
  });

  const nextMembers: FrameMember[] = [];
  for (const m of model.members) {
    if (m.id === memberId) {
      nextMembers.push(m1, m2);
    } else {
      nextMembers.push(m);
    }
  }

  return {
    nextModel: {
      ...model,
      nodes: [...model.nodes, newNode],
      members: nextMembers,
    },
    createdNodeId: newNode.id,
    createdMemberIds: [m1.id, m2.id],
  };
}

/**
 * Self-weight intensity w_sw (kN/m) = gamma (kN/m^3) * A (m^2).
 */
export function computeMemberSelfWeight_kNm(m: FrameMember): number {
  const gamma =
    m.materialClass === 'educational_rc_elastic'
      ? 25.0
      : m.sectionName === 'AL_RECT' || (m.E_GPa >= 60 && m.E_GPa <= 80)
      ? 27.0
      : 78.5;
  const A_m2 = Math.max(0, m.A_cm2) * 1e-4;
  return Math.round(gamma * A_m2 * 1000) / 1000;
}

export function hasSelfWeightLoads(model: FrameModel): boolean {
  return model.members.some((m) =>
    getMemberDistLoads(m).some((dl) => dl.id.startsWith(SELF_WEIGHT_ID_PREFIX))
  );
}

export function toggleSelfWeightOnModel(model: FrameModel, enable: boolean): FrameModel {
  return {
    ...model,
    members: model.members.map((m) => {
      const existing = getMemberDistLoads(m).filter((dl) => !dl.id.startsWith(SELF_WEIGHT_ID_PREFIX));
      if (!enable) {
        return syncMemberLegacyLoadFields({ ...m, distLoads: existing });
      }
      const sw = computeMemberSelfWeight_kNm(m);
      if (sw < 1e-4) {
        return syncMemberLegacyLoadFields({ ...m, distLoads: existing });
      }
      const swLoad: MemberDistLoad = {
        id: `${SELF_WEIGHT_ID_PREFIX}${m.id}`,
        w1_kNm: sw,
        w2_kNm: sw,
        dir: 'gravity',
        startRatio: 0,
        endRatio: 1,
      };
      return syncMemberLegacyLoadFields({ ...m, distLoads: [...existing, swLoad] });
    }),
  };
}

export function scaleAllModelLoads(model: FrameModel, factor: number): FrameModel {
  if (!Number.isFinite(factor) || Math.abs(factor) < 1e-6) return model;
  const r = (v: number) => Math.round(v * factor * 100) / 100;
  return {
    ...model,
    nodes: model.nodes.map((n) => ({
      ...n,
      fx_kN: r(n.fx_kN),
      fy_kN: r(n.fy_kN),
      mz_kNm: r(n.mz_kNm),
    })),
    members: model.members.map((m) =>
      syncMemberLegacyLoadFields({
        ...m,
        distLoads: getMemberDistLoads(m).map((dl) => ({
          ...dl,
          w1_kNm: r(dl.w1_kNm),
          w2_kNm: r(dl.w2_kNm ?? dl.w1_kNm),
        })),
        pointLoads: getMemberPointLoads(m).map((pl) => ({
          ...pl,
          p_kN: r(pl.p_kN),
        })),
        momentLoads: getMemberMomentLoads(m).map((ml) => ({
          ...ml,
          m0_kNm: r(ml.m0_kNm),
        })),
      })
    ),
  };
}

export function clearAllModelLoads(model: FrameModel): FrameModel {
  return {
    ...model,
    nodes: model.nodes.map((n) => ({
      ...n,
      fx_kN: 0,
      fy_kN: 0,
      mz_kNm: 0,
    })),
    members: model.members.map((m) =>
      syncMemberLegacyLoadFields({
        ...m,
        distLoads: [],
        pointLoads: [],
        momentLoads: [],
        deltaT_C: 0,
        tempGrad_C: 0,
      })
    ),
  };
}

/**
 * Safely parse and sanitize an imported JSON project (accepts either raw FrameModel
 * or the `{ model, solved }` envelope exported by Frame2DAnalyzer).
 */
export function parseAndValidateFrame2DJson(
  rawText: string
): { ok: true; model: FrameModel } | { ok: false; errorFa: string; errorEn: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      errorFa: 'فایل JSON معتبر نیست (خطای ساختار نحوی).',
      errorEn: 'Invalid JSON file (syntax error).',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return {
      ok: false,
      errorFa: 'ساختار فایل ورودی با فرمت مدل قاب دوبعدی سازگار نیست.',
      errorEn: 'Input JSON does not match a 2D Frame model object.',
    };
  }

  const candidate = ('model' in parsed && (parsed as Record<string, unknown>).model && typeof (parsed as Record<string, unknown>).model === 'object'
    ? (parsed as Record<string, unknown>).model
    : parsed) as Record<string, unknown>;

  if (!Array.isArray(candidate.nodes) || !Array.isArray(candidate.members)) {
    return {
      ok: false,
      errorFa: 'فایل JSON باید شامل آرایه‌های nodes و members باشد.',
      errorEn: 'JSON must include both "nodes" and "members" arrays.',
    };
  }

  if (candidate.nodes.length > 300 || candidate.members.length > 600) {
    return {
      ok: false,
      errorFa: 'تعداد گره‌ها یا اعضا بیش از حد مجاز ایستگاه وب (۳۰۰ گره / ۶۰۰ عضو) است.',
      errorEn: 'Model exceeds web workstation safety limit (300 nodes / 600 members).',
    };
  }

  const numOr = (v: unknown, fallback: number) => {
    const n = typeof v === 'number' ? v : Number(v);
    return Number.isFinite(n) ? n : fallback;
  };

  const nodeIds = new Set<string>();
  const nodes: FrameNode[] = [];
  for (let i = 0; i < candidate.nodes.length; i++) {
    const raw = candidate.nodes[i] as Record<string, unknown>;
    if (!raw || typeof raw !== 'object') continue;
    const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `N${i + 1}`;
    if (nodeIds.has(id)) continue;
    nodeIds.add(id);

    const x = numOr(raw.x, NaN);
    const y = numOr(raw.y, NaN);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      return {
        ok: false,
        errorFa: `مختصات گره ${id} عددی و معتبر نیست.`,
        errorEn: `Node ${id} has non-finite coordinates.`,
      };
    }

    const supportRaw = String(raw.support ?? 'free') as SupportType;
    const support: SupportType = VALID_SUPPORTS.has(supportRaw) ? supportRaw : 'free';

    nodes.push({
      id,
      label: typeof raw.label === 'string' && raw.label.trim() ? raw.label.trim().slice(0, 12) : makeNodeLabel(i),
      x,
      y,
      support,
      supportAngleDeg: raw.supportAngleDeg !== undefined ? numOr(raw.supportAngleDeg, 0) : undefined,
      fx_kN: numOr(raw.fx_kN, 0),
      fy_kN: numOr(raw.fy_kN, 0),
      mz_kNm: numOr(raw.mz_kNm, 0),
      springKx_kNm: raw.springKx_kNm !== undefined ? Math.max(0, numOr(raw.springKx_kNm, 0)) : undefined,
      springKy_kNm: raw.springKy_kNm !== undefined ? Math.max(0, numOr(raw.springKy_kNm, 0)) : undefined,
      springKrz_kNmRad: raw.springKrz_kNmRad !== undefined ? Math.max(0, numOr(raw.springKrz_kNmRad, 0)) : undefined,
      settleX_mm: raw.settleX_mm !== undefined ? numOr(raw.settleX_mm, 0) : undefined,
      settleY_mm: raw.settleY_mm !== undefined ? numOr(raw.settleY_mm, 0) : undefined,
      settleTheta_mrad: raw.settleTheta_mrad !== undefined ? numOr(raw.settleTheta_mrad, 0) : undefined,
    });
  }

  const members: FrameMember[] = [];
  const memberIds = new Set<string>();
  for (let i = 0; i < candidate.members.length; i++) {
    const raw = candidate.members[i] as Record<string, unknown>;
    if (!raw || typeof raw !== 'object') continue;
    const startId = String(raw.startId ?? '');
    const endId = String(raw.endId ?? '');
    if (!nodeIds.has(startId) || !nodeIds.has(endId) || startId === endId) continue;

    let id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `M${i + 1}`;
    if (memberIds.has(id)) id = `${id}_${i + 1}`;
    memberIds.add(id);

    const kind = raw.kind === 'truss' ? 'truss' : 'frame';
    const sanitizeDir = (d: unknown): LoadDirection | undefined => {
      const s = String(d ?? '') as LoadDirection;
      return VALID_LOAD_DIRS.has(s) ? s : undefined;
    };

    const distLoads: MemberDistLoad[] | undefined = Array.isArray(raw.distLoads)
      ? raw.distLoads
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item, j) => {
            const sr = Math.min(0.95, Math.max(0, numOr(item.startRatio, 0)));
            const er = Math.min(1, Math.max(sr + 0.02, numOr(item.endRatio, 1)));
            const w1 = numOr(item.w1_kNm, 0);
            return {
              id: typeof item.id === 'string' && item.id ? item.id : `DL_${id}_${j}`,
              w1_kNm: w1,
              w2_kNm: item.w2_kNm !== undefined ? numOr(item.w2_kNm, w1) : w1,
              dir: sanitizeDir(item.dir),
              startRatio: sr,
              endRatio: er,
            };
          })
      : undefined;

    const pointLoads: MemberPointLoad[] | undefined = Array.isArray(raw.pointLoads)
      ? raw.pointLoads
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item, j) => ({
            id: typeof item.id === 'string' && item.id ? item.id : `PL_${id}_${j}`,
            p_kN: numOr(item.p_kN, 0),
            ratio: Math.min(0.98, Math.max(0.02, numOr(item.ratio, 0.5))),
            dir: sanitizeDir(item.dir),
          }))
      : undefined;

    const momentLoads: MemberMomentLoad[] | undefined = Array.isArray(raw.momentLoads)
      ? raw.momentLoads
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item, j) => ({
            id: typeof item.id === 'string' && item.id ? item.id : `ML_${id}_${j}`,
            m0_kNm: numOr(item.m0_kNm, 0),
            ratio: Math.min(0.98, Math.max(0.02, numOr(item.ratio, 0.5))),
          }))
      : undefined;

    const memberBase: FrameMember = {
      id,
      label: typeof raw.label === 'string' && raw.label.trim() ? raw.label.trim().slice(0, 12) : `M${i + 1}`,
      startId,
      endId,
      kind,
      sectionName: typeof raw.sectionName === 'string' ? raw.sectionName : undefined,
      E_GPa: Math.max(0.1, numOr(raw.E_GPa, 200)),
      A_cm2: Math.max(0.1, numOr(raw.A_cm2, 39.1)),
      I_cm4: Math.max(0.1, numOr(raw.I_cm4, 3890)),
      h_mm: Math.max(1, numOr(raw.h_mm, 240)),
      fy_MPa: Math.max(0, numOr(raw.fy_MPa, 240)),
      materialClass: raw.materialClass === 'educational_rc_elastic' ? 'educational_rc_elastic' : 'homogeneous_isotropic',
      wGrav_kNm: numOr(raw.wGrav_kNm, 0),
      wEnd_kNm: raw.wEnd_kNm !== undefined ? numOr(raw.wEnd_kNm, 0) : undefined,
      wDir: sanitizeDir(raw.wDir),
      pGrav_kN: numOr(raw.pGrav_kN, 0),
      pRatio: Math.min(0.98, Math.max(0.02, numOr(raw.pRatio, 0.5))),
      pDir: sanitizeDir(raw.pDir),
      m0_kNm: raw.m0_kNm !== undefined ? numOr(raw.m0_kNm, 0) : undefined,
      mRatio: raw.mRatio !== undefined ? Math.min(0.98, Math.max(0.02, numOr(raw.mRatio, 0.5))) : undefined,
      distLoads,
      pointLoads,
      momentLoads,
      deltaT_C: raw.deltaT_C !== undefined ? numOr(raw.deltaT_C, 0) : undefined,
      tempGrad_C: raw.tempGrad_C !== undefined ? numOr(raw.tempGrad_C, 0) : undefined,
      alpha_1e6: raw.alpha_1e6 !== undefined ? Math.max(0, numOr(raw.alpha_1e6, 12)) : undefined,
      releaseStart: Boolean(raw.releaseStart),
      releaseEnd: Boolean(raw.releaseEnd),
    };

    members.push(syncMemberLegacyLoadFields(memberBase));
  }

  if (nodes.length === 0) {
    return {
      ok: false,
      errorFa: 'مدل ورودی هیچ گره معتبری ندارد.',
      errorEn: 'Imported model contains no valid nodes.',
    };
  }

  return {
    ok: true,
    model: {
      id: typeof candidate.id === 'string' && candidate.id.trim() ? candidate.id.trim().slice(0, 48) : 'imported_frame2d',
      titleFa: typeof candidate.titleFa === 'string' && candidate.titleFa.trim() ? candidate.titleFa.trim() : 'مدل بارگذاری‌شده (JSON)',
      titleEn: typeof candidate.titleEn === 'string' && candidate.titleEn.trim() ? candidate.titleEn.trim() : 'Imported 2D Frame Model',
      descFa: typeof candidate.descFa === 'string' ? candidate.descFa : 'مدل سازه بارگذاری‌شده از فایل JSON.',
      descEn: typeof candidate.descEn === 'string' ? candidate.descEn : '2D structural model imported from JSON file.',
      analysisMode: candidate.analysisMode === 'p_delta' ? 'p_delta' : 'first_order',
      nodes,
      members,
    },
  };
}

/**
 * Generates CSV content for Node Displacements & Reactions table.
 */
export function buildNodesTableCsv(model: FrameModel, solved: FrameSolveResult): string {
  const header = 'Node,X_m,Y_m,Support,ux_mm,uy_mm,theta_mrad,Rx_kN,Ry_kN,Rmz_kNm';
  const rows = model.nodes.map((n) => {
    const nr = solved.nodeResults[n.id];
    return [
      n.label,
      n.x.toFixed(3),
      n.y.toFixed(3),
      n.support,
      nr ? nr.ux_mm.toFixed(4) : '0',
      nr ? nr.uy_mm.toFixed(4) : '0',
      nr ? nr.theta_mrad.toFixed(4) : '0',
      nr ? nr.rx_kN.toFixed(3) : '0',
      nr ? nr.ry_kN.toFixed(3) : '0',
      nr ? nr.rmz_kNm.toFixed(3) : '0',
    ].join(',');
  });
  return [header, ...rows].join('\n');
}

/**
 * Generates CSV content for Member Internal Forces & Stress Utilization table.
 */
export function buildMembersTableCsv(model: FrameModel, solved: FrameSolveResult): string {
  const header = 'Member,Kind,Length_m,Mid_N_kN,MaxAbsV_kN,MaxAbsM_kNm,MaxLocalDefl_mm,Utilization_pct';
  const kindMap = new Map(model.members.map((m) => [m.id, m.kind]));
  const rows = solved.memberResults.map((mr) => {
    const midN = mr.stations[Math.floor(mr.stations.length / 2)]?.N_kN ?? 0;
    const util = mr.stressCheckKind === 'rc_elastic_only_unchecked' ? 'N/A_RC' : mr.utilizationPct.toFixed(1);
    return [
      mr.label,
      kindMap.get(mr.memberId) ?? 'frame',
      mr.length_m.toFixed(3),
      midN.toFixed(3),
      mr.maxAbsV_kN.toFixed(3),
      mr.maxAbsM_kNm.toFixed(3),
      mr.maxLocalDefl_mm.toFixed(4),
      util,
    ].join(',');
  });
  return [header, ...rows].join('\n');
}

/**
 * Clones an interactive SVG element and bakes all Tailwind/CSS computed styles
 * inline + prepends a solid background rect so the downloaded .svg opens cleanly
 * in browsers, Figma, Illustrator, and Inkscape.
 */
export function serializeStandaloneSvg(svgEl: SVGSVGElement): string {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  const isDark = document.documentElement.classList.contains('dark');
  const bgHex = isDark ? '#0B1216' : '#F8FAFC';

  const origNodes = svgEl.querySelectorAll('*');
  const cloneNodes = clone.querySelectorAll('*');
  const styleProps = [
    'fill',
    'fill-opacity',
    'stroke',
    'stroke-opacity',
    'stroke-width',
    'stroke-dasharray',
    'stroke-linecap',
    'stroke-linejoin',
    'opacity',
    'font-family',
    'font-size',
    'font-weight',
    'text-anchor',
    'dominant-baseline',
  ] as const;

  for (let i = 0; i < origNodes.length && i < cloneNodes.length; i++) {
    const orig = origNodes[i];
    const target = cloneNodes[i] as SVGElement;
    const cs = window.getComputedStyle(orig);
    const parts: string[] = [];
    for (const prop of styleProps) {
      const val = cs.getPropertyValue(prop);
      if (val && val !== 'normal' && val !== 'auto') {
        parts.push(`${prop}:${val}`);
      }
    }
    if (parts.length > 0) {
      const existing = target.getAttribute('style');
      target.setAttribute('style', existing ? `${existing};${parts.join(';')}` : parts.join(';'));
    }
    target.removeAttribute('class');
  }

  clone.removeAttribute('class');
  const vb = (clone.getAttribute('viewBox') || '0 0 800 500').split(/\s+/).map(Number);
  const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bgRect.setAttribute('x', String(vb[0] || 0));
  bgRect.setAttribute('y', String(vb[1] || 0));
  bgRect.setAttribute('width', String(vb[2] || 800));
  bgRect.setAttribute('height', String(vb[3] || 500));
  bgRect.setAttribute('fill', bgHex);
  clone.insertBefore(bgRect, clone.firstChild);

  return `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(clone)}`;
}

export function saveFrame2DDraft(model: FrameModel, presetId: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      FRAME2D_AUTOSAVE_KEY,
      JSON.stringify({ savedAt: Date.now(), presetId, model })
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function loadFrame2DDraft(): { model: FrameModel; presetId: string; savedAt: number } | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(FRAME2D_AUTOSAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { model?: unknown; presetId?: string; savedAt?: number };
    const validated = parseAndValidateFrame2DJson(JSON.stringify(parsed.model ?? {}));
    if (!validated.ok) return null;
    return {
      model: validated.model,
      presetId: typeof parsed.presetId === 'string' ? parsed.presetId : 'custom_draft',
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function clearFrame2DDraft(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(FRAME2D_AUTOSAVE_KEY);
  } catch {
    // Ignore
  }
}
