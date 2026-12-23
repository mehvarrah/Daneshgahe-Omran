import {
  type FrameMember,
  type FrameModel,
  type FrameNode,
  type MemberDistLoad,
  type MemberMomentLoad,
  type MemberPointLoad,
} from './frame2d_engine';
import { parseAndValidateFrame2DJson } from './frame2d_utils';

export const FRAME2D_CLOUD_SCHEMA_VERSION = 1 as const;
export const FRAME2D_CLOUD_MAX_BYTES = 262_144; // 256 KiB

function optFinite(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function sanitizeNode(node: FrameNode): FrameNode {
  const clean: FrameNode = {
    id: String(node.id).trim().slice(0, 64),
    label: String(node.label || node.id).trim().slice(0, 32),
    x: Number.isFinite(node.x) ? node.x : 0,
    y: Number.isFinite(node.y) ? node.y : 0,
    support: node.support,
    fx_kN: Number.isFinite(node.fx_kN) ? node.fx_kN : 0,
    fy_kN: Number.isFinite(node.fy_kN) ? node.fy_kN : 0,
    mz_kNm: Number.isFinite(node.mz_kNm) ? node.mz_kNm : 0,
  };
  const angle = optFinite(node.supportAngleDeg);
  if (angle !== undefined) clean.supportAngleDeg = angle;
  const kx = optFinite(node.springKx_kNm);
  if (kx !== undefined && kx >= 0) clean.springKx_kNm = kx;
  const ky = optFinite(node.springKy_kNm);
  if (ky !== undefined && ky >= 0) clean.springKy_kNm = ky;
  const krz = optFinite(node.springKrz_kNmRad);
  if (krz !== undefined && krz >= 0) clean.springKrz_kNmRad = krz;
  const sx = optFinite(node.settleX_mm);
  if (sx !== undefined) clean.settleX_mm = sx;
  const sy = optFinite(node.settleY_mm);
  if (sy !== undefined) clean.settleY_mm = sy;
  const st = optFinite(node.settleTheta_mrad);
  if (st !== undefined) clean.settleTheta_mrad = st;
  return clean;
}

function sanitizePointLoad(l: MemberPointLoad): MemberPointLoad {
  const clean: MemberPointLoad = {
    id: String(l.id).trim().slice(0, 64),
    p_kN: Number.isFinite(l.p_kN) ? l.p_kN : 0,
    ratio: Number.isFinite(l.ratio) ? Math.max(0, Math.min(1, l.ratio)) : 0.5,
  };
  if (l.dir) clean.dir = l.dir;
  return clean;
}

function sanitizeMomentLoad(l: MemberMomentLoad): MemberMomentLoad {
  return {
    id: String(l.id).trim().slice(0, 64),
    m0_kNm: Number.isFinite(l.m0_kNm) ? l.m0_kNm : 0,
    ratio: Number.isFinite(l.ratio) ? Math.max(0, Math.min(1, l.ratio)) : 0.5,
  };
}

function sanitizeDistLoad(l: MemberDistLoad): MemberDistLoad {
  const clean: MemberDistLoad = {
    id: String(l.id).trim().slice(0, 64),
    w1_kNm: Number.isFinite(l.w1_kNm) ? l.w1_kNm : 0,
  };
  const w2 = optFinite(l.w2_kNm);
  if (w2 !== undefined) clean.w2_kNm = w2;
  if (l.dir) clean.dir = l.dir;
  const s = optFinite(l.startRatio);
  const e = optFinite(l.endRatio);
  if (s !== undefined) clean.startRatio = Math.max(0, Math.min(1, s));
  if (e !== undefined) {
    const clampedEnd = Math.max(0, Math.min(1, e));
    clean.endRatio = clean.startRatio !== undefined ? Math.max(clean.startRatio, clampedEnd) : clampedEnd;
  }
  return clean;
}

function sanitizeMember(member: FrameMember): FrameMember {
  const clean: FrameMember = {
    id: String(member.id).trim().slice(0, 64),
    label: String(member.label || member.id).trim().slice(0, 32),
    startId: String(member.startId).trim().slice(0, 64),
    endId: String(member.endId).trim().slice(0, 64),
    kind: member.kind === 'truss' ? 'truss' : 'frame',
    releaseStart: Boolean(member.releaseStart),
    releaseEnd: Boolean(member.releaseEnd),
    E_GPa: Number.isFinite(member.E_GPa) && member.E_GPa > 0 ? member.E_GPa : 200,
    A_cm2: Number.isFinite(member.A_cm2) && member.A_cm2 > 0 ? member.A_cm2 : 30,
    I_cm4: Number.isFinite(member.I_cm4) && member.I_cm4 > 0 ? member.I_cm4 : 2000,
    wGrav_kNm: Number.isFinite(member.wGrav_kNm) ? member.wGrav_kNm : 0,
    pGrav_kN: Number.isFinite(member.pGrav_kN) ? member.pGrav_kN : 0,
    pRatio: Number.isFinite(member.pRatio) ? Math.max(0, Math.min(1, member.pRatio)) : 0.5,
  };

  const wEnd = optFinite(member.wEnd_kNm);
  if (wEnd !== undefined) clean.wEnd_kNm = wEnd;
  if (member.wDir) clean.wDir = member.wDir;
  if (member.pDir) clean.pDir = member.pDir;
  const m0 = optFinite(member.m0_kNm);
  if (m0 !== undefined) clean.m0_kNm = m0;
  const mRatio = optFinite(member.mRatio);
  if (mRatio !== undefined) clean.mRatio = Math.max(0, Math.min(1, mRatio));
  if (Array.isArray(member.pointLoads)) {
    clean.pointLoads = member.pointLoads.slice(0, 50).map(sanitizePointLoad);
  }
  if (Array.isArray(member.momentLoads)) {
    clean.momentLoads = member.momentLoads.slice(0, 50).map(sanitizeMomentLoad);
  }
  if (Array.isArray(member.distLoads)) {
    clean.distLoads = member.distLoads.slice(0, 50).map(sanitizeDistLoad);
  }
  if (typeof member.sectionName === 'string' && member.sectionName.trim()) {
    clean.sectionName = member.sectionName.trim().slice(0, 120);
  }
  const h = optFinite(member.h_mm);
  if (h !== undefined && h >= 1) clean.h_mm = h;
  const fy = optFinite(member.fy_MPa);
  if (fy !== undefined && fy >= 0) clean.fy_MPa = fy;
  if (
    member.materialClass === 'homogeneous_isotropic' ||
    member.materialClass === 'educational_rc_elastic'
  ) {
    clean.materialClass = member.materialClass;
  }
  const alpha = optFinite(member.alpha_1e6);
  if (alpha !== undefined && alpha >= 0) clean.alpha_1e6 = alpha;
  const dT = optFinite(member.deltaT_C);
  if (dT !== undefined) clean.deltaT_C = dT;
  const tGrad = optFinite(member.tempGrad_C);
  if (tGrad !== undefined) clean.tempGrad_C = tGrad;

  return clean;
}

/**
 * Produce a strict, clean JSON payload matching backend frame2dProjectPayloadSchema (v1).
 * Strips any unknown/transient client properties so strict server validation succeeds cleanly.
 */
export function buildFrame2DCloudPayload(model: FrameModel): {
  payload: { model: FrameModel };
  sizeBytes: number;
  exceedsLimit: boolean;
} {
  const cleanModel: FrameModel = {
    id: String(model.id || 'frame2d_custom').trim().slice(0, 120) || 'frame2d_custom',
    titleFa: String(model.titleFa ?? '').slice(0, 200),
    titleEn: String(model.titleEn ?? '').slice(0, 200),
    descFa: String(model.descFa ?? '').slice(0, 1_000),
    descEn: String(model.descEn ?? '').slice(0, 1_000),
    analysisMode: model.analysisMode === 'p_delta' ? 'p_delta' : 'first_order',
    nodes: model.nodes.map(sanitizeNode),
    members: model.members.map(sanitizeMember),
  };

  const payload = { model: cleanModel };
  const serialized = JSON.stringify(payload);
  const sizeBytes = new TextEncoder().encode(serialized).length;
  return {
    payload,
    sizeBytes,
    exceedsLimit: sizeBytes > FRAME2D_CLOUD_MAX_BYTES,
  };
}

/**
 * Safely hydrate a FrameModel returned from GET /api/v1/projects/:id, reusing the canonical Frame 2D validator.
 */
export function hydrateFrame2DCloudPayload(
  payload: Record<string, unknown>
): { ok: true; model: FrameModel } | { ok: false; errorFa: string; errorEn: string } {
  const parsed = parseAndValidateFrame2DJson(JSON.stringify(payload));
  if (!parsed.ok) {
    return {
      ok: false,
      errorFa: parsed.errorFa,
      errorEn: parsed.errorEn,
    };
  }
  return { ok: true, model: parsed.model };
}

export function formatProjectSizeKb(bytes: number, isFa: boolean): string {
  const kb = Math.max(0.1, Math.round((bytes / 1024) * 10) / 10);
  return isFa ? `${kb.toLocaleString('fa-IR')} کیلوبایت` : `${kb.toFixed(1)} KB`;
}
