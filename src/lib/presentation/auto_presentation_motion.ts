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
  { zone: 'readout', labelFa: 'خروجی و روایت', labelEn: 'Readout & Script', cueIndex: 3 },
];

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
    return { ...preset, angleDeg: Math.round(sampleKeyframes([[0, 15], [0.5, 45], [1, 60]], t)) };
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
    return { ...preset, areaCm2: Number(sampleKeyframes([[0, 6], [0.5, 10], [1, 16]], t).toFixed(1)) };
  }
  if (preset.highlightMode === 'yield_plastic') {
    return { ...preset, loadKN: Math.round(sampleKeyframes([[0, 160], [0.45, 245], [0.85, 310], [1, 310]], t)) };
  }
  return {
    ...preset,
    loadKN: Math.round(sampleKeyframes([[0, Math.max(30, preset.loadKN - 60)], [0.7, preset.loadKN], [1, Math.min(320, preset.loadKN + 35)]], t)),
  };
}

function animateLimitContinuity(preset: LimitContinuityStagePreset, t: number): LimitContinuityStagePreset {
  const c = preset.targetC;
  if (preset.highlightMode === 'continuity_check') {
    // Stage 6 piecewise k sliding toward k = 2 to lock the two branches smoothly!
    return {
      ...preset,
      pwK: Number(sampleKeyframes([[0, 0], [0.65, 2.0], [1, 2.0]], t).toFixed(2)),
      xApproach: Number(sampleKeyframes([[0, c - 1.5], [0.5, c - 0.15], [1, c + 0.15]], t).toFixed(2)),
    };
  }
  if (preset.highlightMode === 'epsilon_delta') {
    return {
      ...preset,
      epsilon: Number(sampleKeyframes([[0, 1.2], [0.55, 0.5], [0.95, 0.25], [1, 0.25]], t).toFixed(2)),
      xApproach: Number(sampleKeyframes([[0, c - 1.3], [0.55, c - 0.35], [1, c + 0.2]], t).toFixed(2)),
    };
  }
  return {
    ...preset,
    xApproach: Number(
      sampleKeyframes(
        [
          [0, Math.max(-3.6, c - 1.8)],
          [0.42, c - 0.12],
          [0.52, Math.min(3.6, c + 1.8)],
          [0.92, c + 0.12],
          [1, c + 0.12],
        ],
        t
      ).toFixed(2)
    ),
  };
}

function animateIntegralRiemann(preset: IntegralRiemannStagePreset, t: number): IntegralRiemannStagePreset {
  if (preset.highlightMode === 'area_function' || preset.highlightMode === 'ftc_slope') {
    return {
      ...preset,
      upperB: Number(sampleKeyframes([[0, 0.8], [0.5, 2.4], [0.95, 4.0], [1, 4.0]], t).toFixed(2)),
    };
  }
  return {
    ...preset,
    subdivisionsN: Math.round(sampleKeyframes([[0, 4], [0.45, 12], [0.85, 36], [1, 48]], t)),
    upperB: Number(sampleKeyframes([[0, Math.max(1.2, preset.upperB - 1.2)], [0.7, preset.upperB], [1, preset.upperB]], t).toFixed(2)),
  };
}

function animateForceEquilibrium2D(preset: ForceEquilibrium2DStagePreset, t: number): ForceEquilibrium2DStagePreset {
  if (preset.manualCheck) {
    return {
      ...preset,
      vaKN: Number(sampleKeyframes([[0, 12], [0.5, 26.7], [1, 26.7]], t).toFixed(1)),
      vbKN: Number(sampleKeyframes([[0, 28], [0.5, 13.3], [1, 13.3]], t).toFixed(1)),
      haKN: Number(sampleKeyframes([[0, -10], [0.6, -30], [1, -30]], t).toFixed(1)),
    };
  }
  if (preset.highlightMode === 'components') {
    return {
      ...preset,
      angleDeg: Math.round(sampleKeyframes([[0, 20], [0.5, 53], [1, 75]], t)),
    };
  }
  return {
    ...preset,
    loadPosM: Number(sampleKeyframes([[0, 1.2], [0.5, preset.loadPosM], [1, Math.min(5.0, preset.loadPosM + 1.8)]], t).toFixed(2)),
    force1KN: Math.round(sampleKeyframes([[0, Math.max(20, preset.force1KN - 20)], [0.6, preset.force1KN], [1, Math.min(110, preset.force1KN + 15)]], t)),
  };
}

function animateTrussJoints(preset: TrussJointsStagePreset, _t: number): TrussJointsStagePreset {
  // Truss simulator controls are strictly user-controlled; never drift or animate sliders during narration.
  return { ...preset };
}

function animateBeamBending(preset: BeamBendingStagePreset, t: number): BeamBendingStagePreset {
  if (preset.highlightMode === 'section_depth') {
    return {
      ...preset,
      sectionHeightMm: Math.round(sampleKeyframes([[0, 220], [0.55, 400], [0.95, 560], [1, 560]], t)),
    };
  }
  if (preset.loadType === 'udl') {
    return {
      ...preset,
      udlKNm: Math.round(sampleKeyframes([[0, 6], [0.55, preset.udlKNm], [0.9, Math.min(36, preset.udlKNm + 10)], [1, preset.udlKNm]], t)),
    };
  }
  return {
    ...preset,
    pointLoadKN: Math.round(sampleKeyframes([[0, 16], [0.55, preset.pointLoadKN], [0.9, Math.min(100, preset.pointLoadKN + 24)], [1, preset.pointLoadKN]], t)),
  };
}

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
    case 'differential_equations':
    case 'centroid_inertia':
    case 'shear_torsion':
    case 'soil_compaction':
    case 'road_pavement':
      // All 5 new single-card presentation simulators are strictly user-controlled; never drift sliders.
      return { ...preset };
  }
}
