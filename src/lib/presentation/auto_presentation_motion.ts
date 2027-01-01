import type {
  BeamBendingStagePreset,
  DerivativeStagePreset,
  ForceEquilibrium2DStagePreset,
  IntegralRiemannStagePreset,
  LimitContinuityStagePreset,
  StageSimulatorPreset,
  StaticsStagePreset,
  StressStrainStagePreset,
  TrussJointsStagePreset,
} from './auto_presentation_types';

export type StageCueZone = 'analogy' | 'formula' | 'simulator' | 'readout';

export interface StageCueInfo {
  zone: StageCueZone;
  labelFa: string;
  labelEn: string;
  cueIndex: number; // 0..3
}

export const STAGE_CUE_SEQUENCE: readonly StageCueInfo[] = [
  { zone: 'analogy', labelFa: 'مثال شهودی', labelEn: 'Intuition', cueIndex: 0 },
  { zone: 'formula', labelFa: 'فرمول کلیدی', labelEn: 'Key Formula', cueIndex: 1 },
  { zone: 'simulator', labelFa: 'شبیه‌ساز زنده', labelEn: 'Live Simulation', cueIndex: 2 },
  { zone: 'readout', labelFa: 'خروجی و دام رایج', labelEn: 'Readout & Trap', cueIndex: 3 },
];

/**
 * Maps normalized stage progress t ∈ [0, 1] to the active within-stage
 * highlight & camera-focus cue zone synced to narration progression.
 */
export function resolveStageCue(progress01: number): StageCueInfo {
  const t = Math.max(0, Math.min(1, Number.isFinite(progress01) ? progress01 : 0));
  if (t < 0.24) return STAGE_CUE_SEQUENCE[0];
  if (t < 0.48) return STAGE_CUE_SEQUENCE[1];
  if (t < 0.82) return STAGE_CUE_SEQUENCE[2];
  return STAGE_CUE_SEQUENCE[3];
}

function clamp01(t: number): number {
  if (!Number.isFinite(t)) return 0;
  return Math.max(0, Math.min(1, t));
}

function smoothstep(t: number): number {
  const u = clamp01(t);
  return u * u * (3 - 2 * u);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * smoothstep(t);
}

function sampleKeyframes(points: readonly [number, number][], tRaw: number): number {
  const t = clamp01(tRaw);
  if (points.length === 0) return 0;
  if (t <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [t0, v0] = points[i - 1];
    const [t1, v1] = points[i];
    if (t <= t1) {
      const span = Math.max(1e-6, t1 - t0);
      return lerp(v0, v1, (t - t0) / span);
    }
  }
  return points[points.length - 1][1];
}

function animateDerivative(preset: DerivativeStagePreset, t: number): DerivativeStagePreset {
  if (preset.highlightMode === 'secant') {
    return {
      ...preset,
      x0: Number(sampleKeyframes([[0, 1.0], [0.5, 1.2], [1, 1.2]], t).toFixed(2)),
      dx: Number(sampleKeyframes([[0, 1.25], [0.55, 0.55], [0.95, 0.08], [1, 0.08]], t).toFixed(2)),
    };
  }
  if (preset.highlightMode === 'turning_point') {
    return {
      ...preset,
      x0: Number(sampleKeyframes([[0, -1.3], [0.5, 0.0], [0.8, 0.0], [1, 0.6]], t).toFixed(2)),
      dx: 0.15,
    };
  }
  return {
    ...preset,
    x0: Number(sampleKeyframes([[0, -1.6], [0.5, preset.x0], [1, Math.min(2.0, preset.x0 + 0.7)]], t).toFixed(2)),
    dx: Number(sampleKeyframes([[0, Math.min(1.2, preset.dx + 0.3)], [1, Math.max(0.08, preset.dx * 0.5)]], t).toFixed(2)),
  };
}

function animateStatics(preset: StaticsStagePreset, t: number): StaticsStagePreset {
  if (preset.highlightMode === 'components') {
    return {
      ...preset,
      angleDeg: Math.round(sampleKeyframes([[0, 15], [0.5, 45], [1, 60]], t)),
    };
  }
  if (preset.highlightMode === 'force_balance') {
    const targetF2 = Math.round(preset.force1KN * Math.cos((preset.angleDeg * Math.PI) / 180));
    return {
      ...preset,
      force2KN: Math.round(sampleKeyframes([[0, Math.max(10, targetF2 - 30)], [0.65, targetF2], [1, targetF2]], t)),
    };
  }
  return {
    ...preset,
    force1KN: Math.round(sampleKeyframes([[0, Math.max(20, preset.force1KN - 20)], [0.6, preset.force1KN], [1, Math.min(100, preset.force1KN + 15)]], t)),
  };
}

function animateStressStrain(preset: StressStrainStagePreset, t: number): StressStrainStagePreset {
  if (preset.highlightMode === 'load_area') {
    return {
      ...preset,
      areaCm2: Number(sampleKeyframes([[0, 6], [0.5, 10], [1, 16]], t).toFixed(1)),
    };
  }
  if (preset.highlightMode === 'yield_plastic') {
    return {
      ...preset,
      loadKN: Math.round(sampleKeyframes([[0, 140], [0.45, 240], [0.9, 290], [1, 290]], t)),
    };
  }
  return {
    ...preset,
    loadKN: Math.round(sampleKeyframes([[0, 60], [0.65, preset.loadKN], [1, Math.min(280, preset.loadKN + 30)]], t)),
  };
}

function animateLimitContinuity(
  preset: LimitContinuityStagePreset,
  t: number
): LimitContinuityStagePreset {
  if (preset.showEpsilonDelta) {
    const eps = Number(sampleKeyframes([[0, 0.95], [0.55, 0.45], [0.95, 0.25], [1, 0.25]], t).toFixed(2));
    // Keep x oscillating gently inside approaching corridor
    const xApproach = Number(sampleKeyframes([[0, 1.35], [0.48, 1.92], [0.52, 2.08], [1, 2.03]], t).toFixed(2));
    return { ...preset, epsilon: eps, xApproach };
  }
  if (preset.mode === 'jump') {
    // Sweep cleanly across x = 2 to visualize the sudden step jump
    const xApproach = Number(sampleKeyframes([[0, 1.0], [0.44, 1.94], [0.56, 2.06], [1, 3.0]], t).toFixed(2));
    return { ...preset, xApproach };
  }
  if (preset.mode === 'infinite') {
    // Approach vertical asymptote from left, then from right
    const xApproach = Number(sampleKeyframes([[0, 0.85], [0.45, 1.68], [0.55, 2.32], [1, 3.1]], t).toFixed(2));
    return { ...preset, xApproach };
  }
  if (preset.mode === 'removable') {
    // Approach hole at x = 2 from both sides
    const xApproach = Number(sampleKeyframes([[0, 1.0], [0.46, 1.96], [0.54, 2.04], [1, 2.9]], t).toFixed(2));
    return { ...preset, xApproach };
  }
  // Continuous: approach x -> 2 from left, then from right
  const xApproach = Number(sampleKeyframes([[0, 0.9], [0.46, 1.96], [0.54, 2.04], [1, 2.85]], t).toFixed(2));
  return { ...preset, xApproach };
}

function animateIntegralRiemann(
  preset: IntegralRiemannStagePreset,
  t: number
): IntegralRiemannStagePreset {
  if (preset.highlightFtc) {
    // Sweep accumulation curtain upperB smoothly rightward while watching A(b) and f(b)
    const upperB = Number(sampleKeyframes([[0, 0.8], [0.7, preset.upperB], [1, Math.min(3.0, preset.upperB + 0.35)]], t).toFixed(2));
    return { ...preset, upperB };
  }
  // Ramp subdivision count n smoothly so Riemann rectangles converge visually to exact area
  const startN = Math.max(2, Math.min(4, preset.subdivisionsN));
  const endN = Math.max(preset.subdivisionsN, 24);
  const subdivisionsN = Math.round(sampleKeyframes([[0, startN], [0.5, Math.round((startN + endN) / 2)], [0.95, endN], [1, endN]], t));
  return { ...preset, subdivisionsN };
}

function animateForceEquilibrium2D(
  preset: ForceEquilibrium2DStagePreset,
  t: number
): ForceEquilibrium2DStagePreset {
  const rad = (preset.angleDeg * Math.PI) / 180;
  const fx = preset.force1KN * Math.cos(rad);
  const fy = preset.force1KN * Math.sin(rad);
  const exactVb = (fy * preset.loadPosM) / 4.0;
  const exactVa = fy - exactVb;

  if (preset.focusMode === 'fx') {
    const haKN = Number(sampleKeyframes([[0, Math.max(0, fx - 24)], [0.72, fx], [1, fx]], t).toFixed(1));
    return { ...preset, haKN, vaKN: Number(exactVa.toFixed(1)), vbKN: Number(exactVb.toFixed(1)) };
  }
  if (preset.focusMode === 'fy') {
    const factor = sampleKeyframes([[0, 0.45], [0.75, 1.0], [1, 1.0]], t);
    return {
      ...preset,
      haKN: Number(fx.toFixed(1)),
      vaKN: Number((exactVa * factor).toFixed(1)),
      vbKN: Number((exactVb * factor).toFixed(1)),
    };
  }
  if (preset.focusMode === 'moment') {
    // Sweep load position and balance reactions from wrong 50/50 split into exact moment balance
    const vaKN = Number(sampleKeyframes([[0, fy * 0.5], [0.35, fy * 0.5], [0.85, exactVa], [1, exactVa]], t).toFixed(1));
    const vbKN = Number(sampleKeyframes([[0, fy * 0.5], [0.35, fy * 0.5], [0.85, exactVb], [1, exactVb]], t).toFixed(1));
    return { ...preset, haKN: Number(fx.toFixed(1)), vaKN, vbKN };
  }
  // fbd / full_balance: gently sweep angle & load position while tracking exact reactions
  const angleDeg = Math.round(sampleKeyframes([[0, Math.max(20, preset.angleDeg - 20)], [0.6, preset.angleDeg], [1, Math.min(85, preset.angleDeg + 12)]], t));
  const loadPosM = Number(sampleKeyframes([[0, 1.2], [0.6, preset.loadPosM], [1, Math.min(3.4, preset.loadPosM + 0.6)]], t).toFixed(2));
  const r2 = (angleDeg * Math.PI) / 180;
  const fx2 = preset.force1KN * Math.cos(r2);
  const fy2 = preset.force1KN * Math.sin(r2);
  const vb2 = (fy2 * loadPosM) / 4.0;
  const va2 = fy2 - vb2;
  return {
    ...preset,
    angleDeg,
    loadPosM,
    haKN: Number(fx2.toFixed(1)),
    vaKN: Number(va2.toFixed(1)),
    vbKN: Number(vb2.toFixed(1)),
  };
}

function animateTrussJoints(preset: TrussJointsStagePreset, t: number): TrussJointsStagePreset {
  if (preset.focusJoint === 'E') {
    // Zero-force member wake-up demonstration: keep PE=0 first, then ramp up when stage preset has top load or cycle gently
    const targetTop = preset.topCenterLoadKN > 0 ? preset.topCenterLoadKN : 30;
    const topCenterLoadKN =
      preset.topCenterLoadKN === 0
        ? Math.round(sampleKeyframes([[0, 0], [0.65, 0], [0.82, 0], [1, 0]], t))
        : Math.round(sampleKeyframes([[0, 0], [0.35, 0], [0.75, targetTop], [1, targetTop]], t));
    const bottomLoadKN = Math.round(sampleKeyframes([[0, 35], [0.6, preset.bottomLoadKN], [1, Math.min(100, preset.bottomLoadKN + 20)]], t));
    return { ...preset, bottomLoadKN, topCenterLoadKN };
  }
  if (preset.trussHeightM >= 3.2) {
    // Depth effect (1/H) stage: smoothly vary height H from 1.6 m to 3.8 m
    const trussHeightM = Number(sampleKeyframes([[0, 1.6], [0.55, 2.8], [0.95, 3.8], [1, 3.8]], t).toFixed(2));
    return { ...preset, trussHeightM };
  }
  // Ramp main bridge deck load smoothly so member forces & colors visibly intensify
  const bottomLoadKN = Math.round(sampleKeyframes([[0, 20], [0.55, preset.bottomLoadKN], [0.95, Math.min(110, preset.bottomLoadKN + 35)], [1, Math.min(110, preset.bottomLoadKN + 35)]], t));
  return { ...preset, bottomLoadKN };
}

function animateBeamBending(preset: BeamBendingStagePreset, t: number): BeamBendingStagePreset {
  if (preset.focusDiagram === 'stress') {
    // Sweep beam depth h to showcase cubic inertia (I = bh^3/12) impact on σ and δ
    const sectionHeightMm = Math.round(sampleKeyframes([[0, 200], [0.55, 300], [0.95, 420], [1, 420]], t));
    return { ...preset, sectionHeightMm };
  }
  if (preset.focusDiagram === 'deflection') {
    // Ramp distributed load w to show deflection & parabolic moment growing
    const udlKNm = Number(sampleKeyframes([[0, 2], [0.6, preset.udlKNm], [0.95, Math.min(18, preset.udlKNm + 6)], [1, Math.min(18, preset.udlKNm + 6)]], t).toFixed(1));
    return { ...preset, udlKNm };
  }
  if (preset.focusDiagram === 'shear' || preset.focusDiagram === 'beam') {
    // Move point load across span while ramping load slightly so V(x), M(x), and deflection sweep smoothly
    const loadPosM = Number(sampleKeyframes([[0, 1.4], [0.5, preset.loadPosM], [0.95, 4.6], [1, 4.6]], t).toFixed(2));
    const pointLoadKN = Math.round(sampleKeyframes([[0, Math.max(10, preset.pointLoadKN - 10)], [0.5, Math.max(12, preset.pointLoadKN)], [1, Math.min(54, Math.max(18, preset.pointLoadKN + 12))]], t));
    return { ...preset, loadPosM, pointLoadKN };
  }
  // moment focus: ramp UDL + point load smoothly
  const udlKNm = Number(sampleKeyframes([[0, 2], [0.65, Math.max(6, preset.udlKNm)], [1, Math.min(18, Math.max(10, preset.udlKNm + 4))]], t).toFixed(1));
  return { ...preset, udlKNm };
}

/**
 * Evaluates scripted keyframe animation for any simulator preset at normalized progress t ∈ [0, 1].
 * Pure and deterministic so it can be driven by requestAnimationFrame AND verified in unit tests.
 */
export function evaluateStageKeyframes(
  preset: StageSimulatorPreset,
  progress01: number
): StageSimulatorPreset {
  const t = clamp01(progress01);
  switch (preset.kind) {
    case 'derivative':
      return animateDerivative(preset, t);
    case 'statics_equilibrium':
      return animateStatics(preset, t);
    case 'stress_strain':
      return animateStressStrain(preset, t);
    case 'limit_continuity':
      return animateLimitContinuity(preset, t);
    case 'integral_riemann':
      return animateIntegralRiemann(preset, t);
    case 'force_equilibrium_2d':
      return animateForceEquilibrium2D(preset, t);
    case 'truss_joints':
      return animateTrussJoints(preset, t);
    case 'beam_bending':
      return animateBeamBending(preset, t);
  }
}
