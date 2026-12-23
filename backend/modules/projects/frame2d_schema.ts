import { z } from 'zod';
import type { SavedProjectSummaryMetadata } from './types.ts';

/**
 * Strict server-side payload limit for Frame 2D models.
 * Kept strictly <= PostgreSQL saved_projects.size_bytes CHECK (<= 524288 bytes).
 */
export const MAX_FRAME2D_PAYLOAD_BYTES = 262_144; // 256 KiB
export const MAX_FRAME2D_NODES = 200;
export const MAX_FRAME2D_MEMBERS = 400;
export const MAX_MEMBER_LOAD_ITEMS = 50;
export const MAX_PROJECTS_PER_USER = 100;

const finiteNum = (min: number, max: number) =>
  z
    .number()
    .refine((v) => Number.isFinite(v), { message: 'Must be a finite number' })
    .min(min)
    .max(max);

const supportTypeSchema = z.enum(['free', 'pin', 'roller_y', 'roller_x', 'fixed', 'spring']);
const loadDirectionSchema = z.enum(['gravity', 'global_x', 'local_n']);
const analysisModeSchema = z.enum(['first_order', 'p_delta']);
const memberKindSchema = z.enum(['frame', 'truss']);
const materialClassSchema = z.enum(['homogeneous_isotropic', 'educational_rc_elastic']);

const frameNodeSchema = z
  .object({
    id: z.string().trim().min(1).max(64),
    label: z.string().trim().min(1).max(32),
    x: finiteNum(-10_000, 10_000),
    y: finiteNum(-10_000, 10_000),
    support: supportTypeSchema,
    supportAngleDeg: finiteNum(-360, 360).optional(),
    springKx_kNm: finiteNum(0, 1e12).optional(),
    springKy_kNm: finiteNum(0, 1e12).optional(),
    springKrz_kNmRad: finiteNum(0, 1e12).optional(),
    settleX_mm: finiteNum(-10_000, 10_000).optional(),
    settleY_mm: finiteNum(-10_000, 10_000).optional(),
    settleTheta_mrad: finiteNum(-10_000, 10_000).optional(),
    fx_kN: finiteNum(-1e8, 1e8),
    fy_kN: finiteNum(-1e8, 1e8),
    mz_kNm: finiteNum(-1e8, 1e8),
  })
  .strict();

const memberPointLoadSchema = z
  .object({
    id: z.string().trim().min(1).max(64),
    p_kN: finiteNum(-1e8, 1e8),
    ratio: finiteNum(0, 1),
    dir: loadDirectionSchema.optional(),
  })
  .strict();

const memberMomentLoadSchema = z
  .object({
    id: z.string().trim().min(1).max(64),
    m0_kNm: finiteNum(-1e8, 1e8),
    ratio: finiteNum(0, 1),
  })
  .strict();

const memberDistLoadSchema = z
  .object({
    id: z.string().trim().min(1).max(64),
    w1_kNm: finiteNum(-1e7, 1e7),
    w2_kNm: finiteNum(-1e7, 1e7).optional(),
    dir: loadDirectionSchema.optional(),
    startRatio: finiteNum(0, 1).optional(),
    endRatio: finiteNum(0, 1).optional(),
  })
  .strict()
  .refine(
    (d) =>
      d.startRatio === undefined ||
      d.endRatio === undefined ||
      d.endRatio >= d.startRatio,
    { message: 'Distributed load endRatio must be >= startRatio' }
  );

const frameMemberSchema = z
  .object({
    id: z.string().trim().min(1).max(64),
    label: z.string().trim().min(1).max(32),
    startId: z.string().trim().min(1).max(64),
    endId: z.string().trim().min(1).max(64),
    kind: memberKindSchema,
    releaseStart: z.boolean(),
    releaseEnd: z.boolean(),
    E_GPa: finiteNum(0.001, 1e6),
    A_cm2: finiteNum(0.001, 1e7),
    I_cm4: finiteNum(0.001, 1e10),
    wGrav_kNm: finiteNum(-1e7, 1e7),
    wEnd_kNm: finiteNum(-1e7, 1e7).optional(),
    wDir: loadDirectionSchema.optional(),
    pGrav_kN: finiteNum(-1e8, 1e8),
    pRatio: finiteNum(0, 1),
    pDir: loadDirectionSchema.optional(),
    m0_kNm: finiteNum(-1e8, 1e8).optional(),
    mRatio: finiteNum(0, 1).optional(),
    pointLoads: z.array(memberPointLoadSchema).max(MAX_MEMBER_LOAD_ITEMS).optional(),
    momentLoads: z.array(memberMomentLoadSchema).max(MAX_MEMBER_LOAD_ITEMS).optional(),
    distLoads: z.array(memberDistLoadSchema).max(MAX_MEMBER_LOAD_ITEMS).optional(),
    sectionName: z.string().max(120).optional(),
    h_mm: finiteNum(1, 20_000).optional(),
    fy_MPa: finiteNum(0, 5_000).optional(),
    materialClass: materialClassSchema.optional(),
    alpha_1e6: finiteNum(0, 1000).optional(),
    deltaT_C: finiteNum(-500, 1500).optional(),
    tempGrad_C: finiteNum(-500, 1500).optional(),
  })
  .strict()
  .refine((m) => m.startId !== m.endId, {
    message: 'Member startId and endId must reference distinct nodes',
  });

export const frame2dModelSchema = z
  .object({
    id: z.string().trim().min(1).max(120),
    titleFa: z.string().max(200),
    titleEn: z.string().max(200),
    descFa: z.string().max(1_000),
    descEn: z.string().max(1_000),
    analysisMode: analysisModeSchema.optional(),
    nodes: z.array(frameNodeSchema).max(MAX_FRAME2D_NODES),
    members: z.array(frameMemberSchema).max(MAX_FRAME2D_MEMBERS),
  })
  .strict()
  .superRefine((model, ctx) => {
    const nodeIds = new Set<string>();
    for (let i = 0; i < model.nodes.length; i += 1) {
      const id = model.nodes[i].id;
      if (nodeIds.has(id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['nodes', i, 'id'],
          message: `Duplicate node id: ${id}`,
        });
      }
      nodeIds.add(id);
    }

    const memberIds = new Set<string>();
    for (let i = 0; i < model.members.length; i += 1) {
      const m = model.members[i];
      if (memberIds.has(m.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['members', i, 'id'],
          message: `Duplicate member id: ${m.id}`,
        });
      }
      memberIds.add(m.id);

      if (!nodeIds.has(m.startId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['members', i, 'startId'],
          message: `Member ${m.id} references unknown startId: ${m.startId}`,
        });
      }
      if (!nodeIds.has(m.endId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['members', i, 'endId'],
          message: `Member ${m.id} references unknown endId: ${m.endId}`,
        });
      }
    }
  });

export const frame2dProjectPayloadSchema = z
  .object({
    model: frame2dModelSchema,
  })
  .strict();

export type ValidatedFrame2DProjectPayload = z.infer<typeof frame2dProjectPayloadSchema>;

export function extractFrame2DSummaryMetadata(
  payload: Record<string, unknown>
): SavedProjectSummaryMetadata {
  const model = payload.model as
    | {
        nodes?: Array<{ fx_kN?: number; fy_kN?: number; mz_kNm?: number }>;
        members?: Array<{
          wGrav_kNm?: number;
          pGrav_kN?: number;
          m0_kNm?: number;
          distLoads?: unknown[];
          pointLoads?: unknown[];
          momentLoads?: unknown[];
        }>;
        analysisMode?: 'first_order' | 'p_delta';
      }
    | undefined;
  if (!model || !Array.isArray(model.nodes) || !Array.isArray(model.members)) {
    return {};
  }

  let loadCount = 0;
  for (const n of model.nodes) {
    if (
      Math.abs(Number(n.fx_kN ?? 0)) > 1e-6 ||
      Math.abs(Number(n.fy_kN ?? 0)) > 1e-6 ||
      Math.abs(Number(n.mz_kNm ?? 0)) > 1e-6
    ) {
      loadCount += 1;
    }
  }
  for (const m of model.members) {
    const distCount = Array.isArray(m.distLoads)
      ? m.distLoads.length
      : Math.abs(Number(m.wGrav_kNm ?? 0)) > 1e-6
        ? 1
        : 0;
    const pointCount = Array.isArray(m.pointLoads)
      ? m.pointLoads.length
      : Math.abs(Number(m.pGrav_kN ?? 0)) > 1e-6
        ? 1
        : 0;
    const momCount = Array.isArray(m.momentLoads)
      ? m.momentLoads.length
      : Math.abs(Number(m.m0_kNm ?? 0)) > 1e-6
        ? 1
        : 0;
    loadCount += distCount + pointCount + momCount;
  }

  return {
    nodeCount: model.nodes.length,
    memberCount: model.members.length,
    analysisMode: model.analysisMode === 'p_delta' ? 'p_delta' : 'first_order',
    loadCount,
  };
}

export function measureJsonPayloadBytes(payload: unknown): number {
  return Buffer.byteLength(JSON.stringify(payload), 'utf8');
}
