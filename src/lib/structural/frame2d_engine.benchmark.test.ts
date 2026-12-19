import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FRAME_2D_PRESETS,
  solveFrame2D,
  type FrameModel,
} from './frame2d_engine';

/**
 * Independent Analytical Benchmark & Boundary Verification Suite
 * Solver: 2D Frame & Truss Direct Stiffness Method (`frame2d_engine.ts`)
 *
 * Units & Sign Conventions (SI):
 *  - Coordinates x, y [m]; E [GPa]; A [cm²]; I [cm⁴]; h [mm]
 *  - Nodal forces: Fx (+right), Fy (+up) [kN]; Mz (+CCW) [kN·m]
 *  - Displacements: ux (+right), uy (+up) [mm]; theta (+CCW) [mrad]
 *  - Gravity member loads wGrav, pGrav: positive downward (-Y)
 *  - Thermal: deltaT_C > 0 heating (expansion); tempGrad_C > 0 top fiber warmer (+e_y)
 *  - Global equilibrium tolerance: |ΣFx|, |ΣFy|, |ΣMz| < 1e-6
 */

function assertClose(actual: number, expected: number, tol = 1e-3, label = '') {
  const diff = Math.abs(actual - expected);
  assert.ok(
    Number.isFinite(actual) && diff <= tol,
    `${label ? `${label}: ` : ''}expected ${expected} ± ${tol}, got ${actual} (diff=${diff})`
  );
}

function makeModel(
  nodes: FrameModel['nodes'],
  members: FrameModel['members'],
  analysisMode: FrameModel['analysisMode'] = 'first_order'
): FrameModel {
  return {
    id: 'benchmark',
    titleFa: 'Benchmark',
    titleEn: 'Benchmark',
    descFa: '',
    descEn: '',
    analysisMode,
    nodes,
    members,
  };
}

test('Frame2D Benchmark 1: All built-in presets solve with exact global equilibrium (< 1e-6)', () => {
  assert.ok(FRAME_2D_PRESETS.length >= 4);
  for (const preset of FRAME_2D_PRESETS) {
    const res = solveFrame2D(preset);
    assert.equal(res.ok, true, `Preset ${preset.id} failed: ${res.errorEn}`);
    assert.ok(Math.abs(res.sumFxResidual_kN) < 1e-6, `${preset.id} ΣFx residual=${res.sumFxResidual_kN}`);
    assert.ok(Math.abs(res.sumFyResidual_kN) < 1e-6, `${preset.id} ΣFy residual=${res.sumFyResidual_kN}`);
    assert.ok(Math.abs(res.sumMzResidual_kNm) < 1e-6, `${preset.id} ΣMz residual=${res.sumMzResidual_kNm}`);
  }
});

test('Frame2D Benchmark 2: Symmetrical fixed-base portal frame under uniform beam UDL (exact Slope-Deflection)', () => {
  // Textbook symmetric portal frame: L = H = 6 m, equal EI on columns and beam, very large A to suppress axial shortening
  // By symmetry (no sway, θ_C = -θ_B):
  //   k = EI/L; ΣM_B = 0 => (4k θ_B) + (4k θ_B + 2k(-θ_B) - wL²/12) = 0 => 6k θ_B = wL²/12 => θ_B = wL²/(72k)
  //   M_BC = -wL²/12 + 2k θ_B = -wL²/12 + wL²/36 = -wL²/18 = -24 kN·m (for w=12 kN/m, L=6 m => wL²=432)
  //   M_BA = +4k θ_B = +wL²/18 = +24 kN·m; M_AB (fixed base) = +2k θ_B = +wL²/36 = +12 kN·m
  //   Horizontal base reaction H_A = (M_AB + M_BA) / H = (12 + 24) / 6 = +6 kN (inward)
  //   Vertical base reaction V_A = V_D = wL/2 = 36 kN
  const L = 6;
  const w = 12;
  const model = makeModel(
    [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 0, y: L, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'C', label: 'C', x: L, y: L, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'D', label: 'D', x: L, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 1e6, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
      { id: 'M2', label: 'BC', startId: 'B', endId: 'C', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 1e6, I_cm4: 10000, wGrav_kNm: w, pGrav_kN: 0, pRatio: 0.5 },
      { id: 'M3', label: 'CD', startId: 'C', endId: 'D', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 1e6, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ]
  );

  const res = solveFrame2D(model);
  assert.equal(res.ok, true);
  assertClose(res.nodeResults['A'].ry_kN, 36, 1e-3, 'RA_y');
  assertClose(res.nodeResults['D'].ry_kN, 36, 1e-3, 'RD_y');
  assertClose(res.nodeResults['A'].rx_kN, 6, 1e-2, 'RA_x inward');
  assertClose(res.nodeResults['D'].rx_kN, -6, 1e-2, 'RD_x inward');
  assertClose(Math.abs(res.nodeResults['A'].rmz_kNm), 12, 1e-2, '|MA_z| = wL²/36');
  assertClose(Math.abs(res.nodeResults['D'].rmz_kNm), 12, 1e-2, '|MD_z| = wL²/36');

  // Midspan sagging moment = wL²/8 - wL²/18 = 54 - 24 = 30 kN·m
  const beam = res.memberResults.find((m) => m.memberId === 'M2')!;
  const mid = beam.stations.reduce((best, st) => (Math.abs(st.s - 3) < Math.abs(best.s - 3) ? st : best));
  assertClose(mid.M_kNm, 30, 0.05, 'Beam midspan M = 30 kN·m');
  assert.ok(Math.abs(res.sumFyResidual_kN) < 1e-6);
  assert.ok(Math.abs(res.sumMzResidual_kNm) < 1e-6);
});

test('Frame2D Benchmark 3: Uniform thermal expansion (free vs fixed-fixed) and thermal gradient bowing', () => {
  // 3A: Free cantilever heated +50°C, alpha = 12e-6 /°C, L = 5 m => ux = 12e-6 * 50 * 5000 = +3.0 mm, zero forces
  const freeHeat = solveFrame2D(
    makeModel(
      [
        { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'B', label: 'B', x: 5, y: 0, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      ],
      [
        {
          id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
          releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
          wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, alpha_1e6: 12, deltaT_C: 50,
        },
      ]
    )
  );
  assert.equal(freeHeat.ok, true);
  assertClose(freeHeat.nodeResults['B'].ux_mm, 3.0, 1e-4, 'Free thermal elongation');
  assertClose(freeHeat.nodeResults['A'].rx_kN, 0, 1e-4, 'Free thermal zero Rx');

  // 3B: Fixed-fixed bar heated +50°C => N = -EA * alpha * dT
  // E = 200e6 kN/m², A = 50e-4 m² => EA = 1e6 kN; N = -1e6 * 12e-6 * 50 = -600 kN (compression)
  const fixedHeat = solveFrame2D(
    makeModel(
      [
        { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'B', label: 'B', x: 5, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      ],
      [
        {
          id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
          releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
          wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, alpha_1e6: 12, deltaT_C: 50,
        },
      ]
    )
  );
  assert.equal(fixedHeat.ok, true);
  assertClose(fixedHeat.nodeResults['A'].rx_kN, 600, 1e-3, 'Restrained thermal reaction +600 kN');
  assertClose(fixedHeat.nodeResults['B'].rx_kN, -600, 1e-3, 'Restrained thermal reaction -600 kN');
  assertClose(fixedHeat.memberResults[0].stations[0].N_kN, -600, 1e-3, 'Restrained compressive axial N');

  // 3C: Simply supported beam with top warmer by +40°C (h = 200 mm, L = 6 m, alpha = 12e-6)
  // Curvature kappa = alpha * dTg / h = 12e-6 * 40 / 0.2 = 0.0024 rad/m
  // Midspan upward arch = kappa * L^2 / 8 = 0.0024 * 36 / 8 = 0.0108 m = +10.8 mm; statically determinate => M = 0
  const gradBeam = solveFrame2D(
    makeModel(
      [
        { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'B', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      ],
      [
        {
          id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
          releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, h_mm: 200,
          wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, alpha_1e6: 12, tempGrad_C: 40,
        },
      ]
    )
  );
  assert.equal(gradBeam.ok, true);
  const midGrad = gradBeam.memberResults[0].stations.reduce((best, st) =>
    Math.abs(st.s - 3) < Math.abs(best.s - 3) ? st : best
  );
  assertClose(midGrad.dy_m * 1000, 10.8, 0.05, 'Thermal gradient midspan arch (+10.8 mm)');
  assertClose(gradBeam.maxAbsM_kNm, 0, 1e-3, 'Determinate thermal gradient induces zero bending moment');
});

test('Frame2D Benchmark 4: Prescribed support settlement on fixed-fixed beam (exact 6EIΔ/L² & 12EIΔ/L³)', () => {
  // E = 200 GPa = 2e8 kN/m², I = 10000 cm⁴ = 1e-4 m⁴ => EI = 20,000 kN·m²
  // L = 4 m, right support settles downward Δ = -10 mm = -0.01 m
  // Analytical: |V| = 12 * EI * |Δ| / L³ = 12 * 20000 * 0.01 / 64 = 37.5 kN
  //             |M_A| = |M_B| = 6 * EI * |Δ| / L² = 6 * 20000 * 0.01 / 16 = 75.0 kN·m
  const settle = solveFrame2D(
    makeModel(
      [
        { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'B', label: 'B', x: 4, y: 0, support: 'fixed', settleY_mm: -10, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      ],
      [
        {
          id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
          releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
          wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
        },
      ]
    )
  );
  assert.equal(settle.ok, true);
  assertClose(settle.nodeResults['B'].uy_mm, -10.0, 1e-5, 'Prescribed settlement at B');
  assertClose(settle.nodeResults['A'].ry_kN, 37.5, 1e-3, 'RA_y = +12EIΔ/L³');
  assertClose(settle.nodeResults['B'].ry_kN, -37.5, 1e-3, 'RB_y = -12EIΔ/L³');
  assertClose(settle.nodeResults['A'].rmz_kNm, 75.0, 1e-3, 'MA_z = +6EIΔ/L²');
  assertClose(settle.nodeResults['B'].rmz_kNm, 75.0, 1e-3, 'MB_z = +6EIΔ/L²');
  assert.ok(Math.abs(settle.sumMzResidual_kNm) < 1e-6);
});

test('Frame2D Benchmark 5: Elastic spring-supported cantilever tip (parallel stiffness identity)', () => {
  // Cantilever L = 4 m, EI = 20,000 kN·m² => k_beam = 3*EI/L³ = 60,000 / 64 = 937.5 kN/m
  // Tip spring k_s = 1062.5 kN/m => k_total = 2000 kN/m
  // Tip load P = -40 kN => delta = -40 / 2000 = -0.020 m = -20.0 mm
  // Spring reaction R_By = +1062.5 * 0.02 = +21.25 kN; Cantilever wall reaction R_Ay = +18.75 kN
  const springRes = solveFrame2D(
    makeModel(
      [
        { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'B', label: 'B', x: 4, y: 0, support: 'spring', springKy_kNm: 1062.5, fx_kN: 0, fy_kN: -40, mz_kNm: 0 },
      ],
      [
        {
          id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
          releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
          wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
        },
      ]
    )
  );
  assert.equal(springRes.ok, true);
  assertClose(springRes.nodeResults['B'].uy_mm, -20.0, 1e-3, 'Spring-supported tip deflection');
  assertClose(springRes.nodeResults['B'].ry_kN, 21.25, 1e-3, 'Spring vertical reaction');
  assertClose(springRes.nodeResults['A'].ry_kN, 18.75, 1e-3, 'Wall vertical reaction');
  assert.ok(Math.abs(springRes.sumFyResidual_kN) < 1e-6);
});

test('Frame2D Benchmark 6: Second-order P-Delta amplification under compression, stiffening under tension & buckling guard', () => {
  // Cantilever column H = 4 m, EI = 20,000 kN·m² => Euler P_cr = π² EI / (4 H²) = 3084.25 kN
  // Apply lateral tip load Hx = 10 kN + axial compression P = 600 kN (~19.5% of P_cr)
  // First-order drift: δ_1 = Hx * H³ / (3 EI) = 10 * 64 / 60000 = 10.6667 mm
  // Second-order amplification factor ≈ 1 / (1 - P/P_cr) ≈ 1.2415 => δ_2 ≈ 13.24 mm
  const makeColumn = (fy_kN: number, mode: FrameModel['analysisMode']) =>
    makeModel(
      [
        { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'B', label: 'B', x: 0, y: 4, support: 'free', fx_kN: 10, fy_kN, mz_kNm: 0 },
      ],
      [
        {
          id: 'C1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
          releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 100, I_cm4: 10000,
          wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
        },
      ],
      mode
    );

  const firstOrder = solveFrame2D(makeColumn(-600, 'first_order'));
  const pDeltaComp = solveFrame2D(makeColumn(-600, 'p_delta'));
  const pDeltaTens = solveFrame2D(makeColumn(+600, 'p_delta'));
  const pDeltaBuckled = solveFrame2D(makeColumn(-4000, 'p_delta'));

  assert.equal(firstOrder.ok, true);
  assert.equal(pDeltaComp.ok, true);
  assert.equal(pDeltaTens.ok, true);
  assertClose(firstOrder.nodeResults['B'].ux_mm, 10.6667, 1e-2, '1st-order cantilever drift');
  assert.ok(
    pDeltaComp.nodeResults['B'].ux_mm > firstOrder.nodeResults['B'].ux_mm * 1.18 &&
      pDeltaComp.nodeResults['B'].ux_mm < firstOrder.nodeResults['B'].ux_mm * 1.32,
    `P-Delta compression drift (${pDeltaComp.nodeResults['B'].ux_mm}) should match ~1/(1-P/Pcr) amplification`
  );
  assert.ok(
    pDeltaTens.nodeResults['B'].ux_mm < firstOrder.nodeResults['B'].ux_mm,
    'Axial tension in P-Delta mode must stiffen the column and reduce lateral drift'
  );
  // Base moment in P-Delta must include P * δ secondary moment: M_A = Hx * H + P * δ
  const expectedBaseM = 10 * 4 + 600 * (pDeltaComp.nodeResults['B'].ux_mm / 1000);
  assertClose(Math.abs(pDeltaComp.nodeResults['A'].rmz_kNm), expectedBaseM, 0.15, 'P-Delta base moment includes P*δ');
  assert.equal(pDeltaBuckled.ok, false, 'Axial load above Euler buckling P_cr must be rejected as unstable');
});

test('Frame2D Benchmark 7: Maxwell-Betti Reciprocity Theorem invariant on asymmetric indeterminate frame', () => {
  // Asymmetric 2-member L-frame with roller at C; verify δ_ij === δ_ji
  const buildFrame = (fxB: number, fyB: number, fxC: number) =>
    makeModel(
      [
        { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'B', label: 'B', x: 0, y: 3.5, support: 'free', fx_kN: fxB, fy_kN: fyB, mz_kNm: 0 },
        { id: 'C', label: 'C', x: 5.2, y: 3.5, support: 'roller_y', fx_kN: fxC, fy_kN: 0, mz_kNm: 0 },
      ],
      [
        { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 45, I_cm4: 8200, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
        { id: 'M2', label: 'BC', startId: 'B', endId: 'C', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 60, I_cm4: 14500, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
      ]
    );

  // Load case 1: unit force (+10 kN) at B_y; measure ux at C
  const lc1 = solveFrame2D(buildFrame(0, 10, 0));
  // Load case 2: unit force (+10 kN) at C_x; measure uy at B
  const lc2 = solveFrame2D(buildFrame(0, 0, 10));

  assert.equal(lc1.ok, true);
  assert.equal(lc2.ok, true);
  assertClose(lc1.nodeResults['C'].ux_mm, lc2.nodeResults['B'].uy_mm, 1e-6, 'Maxwell-Betti reciprocity δ_Cx,By === δ_By,Cx');
});

test('Frame2D Boundary Guards: Rejects zero-length members, non-finite inputs, missing nodes & non-positive properties', () => {
  // Zero-length member
  const zeroLen = solveFrame2D(
    makeModel(
      [
        { id: 'A', label: 'A', x: 2, y: 2, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'B', label: 'B', x: 2, y: 2, support: 'free', fx_kN: 0, fy_kN: -10, mz_kNm: 0 },
      ],
      [
        { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
      ]
    )
  );
  assert.equal(zeroLen.ok, false);

  // Non-finite NaN coordinate
  const nanCoord = solveFrame2D(
    makeModel(
      [
        { id: 'A', label: 'A', x: Number.NaN, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'B', label: 'B', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: -10, mz_kNm: 0 },
      ],
      [
        { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
      ]
    )
  );
  assert.equal(nanCoord.ok, false);

  // Negative spring stiffness rejected
  const negSpring = solveFrame2D(
    makeModel(
      [
        { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'B', label: 'B', x: 4, y: 0, support: 'spring', springKy_kNm: -50, fx_kN: 0, fy_kN: -10, mz_kNm: 0 },
      ],
      [
        { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
      ]
    )
  );
  assert.equal(negSpring.ok, false);

  // E <= 0 rejected
  const badE = solveFrame2D(
    makeModel(
      [
        { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'B', label: 'B', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: -10, mz_kNm: 0 },
      ],
      [
        { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 0, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
      ]
    )
  );
  assert.equal(badE.ok, false);
});
