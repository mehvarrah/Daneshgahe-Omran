/**
 * Water Resources & Environmental Engineering Solver Engine (Faculty 8 — Phase 9)
 * Pure TypeScript analytical engine (no React/DOM dependencies).
 *
 * Units: SI (m, mm, L/s, m³/s, m³/day, kPa, kW, mg/L, day).
 * Educational Analysis — Not a substitute for official hydraulic/environmental codes.
 */

import type { CalcOutput } from './mechanics_calculators';

export type WaterEnvModeId =
  | 'pipe_hydraulics'
  | 'open_channel'
  | 'hydrology_structures'
  | 'water_treatment'
  | 'wastewater_bod'
  | 'gvf_specific_energy'
  | 'hardy_cross_network';

export interface WaterEnvLabInputs {
  // 1. Closed-conduit pipe flow
  D_mm?: number;
  L_m?: number;
  Q_Ls?: number;
  eps_mm?: number;
  nu_1e6m2s?: number;
  C_hw?: number;
  sumK_minor?: number;
  // 2. Open channel Manning
  b_m?: number;
  y_m?: number;
  z_side?: number;
  S0_slope?: number;
  n_manning?: number;
  // 3. Hydrology & Hydraulic Structures
  C_runoff?: number;
  i_mmhr?: number;
  A_ha?: number;
  L_watershed_m?: number;
  S_basin?: number;
  y1_jump_m?: number;
  v1_jump_mps?: number;
  // 4. Water Treatment Sedimentation & Mixing
  Q_m3d?: number;
  L_tank_m?: number;
  W_tank_m?: number;
  H_tank_m?: number;
  P_mix_W?: number;
  V_rapid_m3?: number;
  mu_mPas?: number;
  // 5. Wastewater BOD & Streeter-Phelps DO Sag
  BOD5_mgL?: number;
  k_bod_d?: number;
  k_d_d?: number;
  k_r_d?: number;
  DO_sat_mgL?: number;
  DO0_mgL?: number;
  t_travel_d?: number;
  BOD_out_mgL?: number;
  // 6. Specific Energy, Critical/Normal Depth & GVF Profile
  Q_gvf_m3s?: number;
  y_ctrl_m?: number;
  // 7. Hardy-Cross 2-Loop Network & Water Hammer Surge
  Q_in_Ls?: number;
  D_main_mm?: number;
  D_branch_mm?: number;
  L_loop_m?: number;
  c_wave_mps?: number;
  t_close_s?: number;
}

export interface GvfSpecificEnergyAnalysis {
  yc: number;
  yn: number | null;
  Emin: number;
  E_curr: number;
  Fr_curr: number;
  Sf_curr: number;
  Sc: number;
  yAlt: number | null;
  dyDx: number;
  slopeClass: 'M' | 'S' | 'C' | 'H' | 'A';
  profileCode: string;
  regimeFa: string;
  regimeEn: string;
  curvePoints: Array<{ y: number; E: number }>;
}

export interface HardyCrossPipeResult {
  id: string;
  loop: 'L1' | 'L2' | 'Shared';
  D_mm: number;
  L_m: number;
  Q_Ls: number;
  V_mps: number;
  hf_m: number;
}

export interface HardyCrossTwoLoopAnalysis {
  iterations: number;
  converged: boolean;
  pipes: HardyCrossPipeResult[];
  loop1ClosureM: number;
  loop2ClosureM: number;
  maxVelocityMps: number;
  totalPathHeadLossM: number;
  tCritS: number;
  deltaH_surge_m: number;
  deltaP_surge_kPa: number;
  isRapidClosure: boolean;
}

function trapGeom(b: number, z: number, y: number) {
  const A = (b + z * y) * y;
  const P = b + 2 * y * Math.sqrt(1 + z * z);
  const T = b + 2 * z * y;
  const R = A / P;
  const Dh = A / T;
  return { A, P, T, R, Dh };
}

/**
 * Pure analytical + bisection solver for Open-Channel Specific Energy E(y),
 * Critical Depth y_c, Normal Depth y_n, Alternate Depth, and GVF Profile Classification.
 */
export function solveSpecificEnergyAndGvf(params: {
  Q_m3s: number;
  b_m: number;
  z_side: number;
  S0_slope: number;
  n_manning: number;
  y_ctrl_m: number;
}): GvfSpecificEnergyAnalysis {
  const { Q_m3s: Q, b_m: b, z_side: z, S0_slope: S0, n_manning: n, y_ctrl_m: yCurr } = params;

  const fr2Minus1 = (y: number) => {
    const { A, T } = trapGeom(b, z, y);
    return (Q * Q * T) / (G * A * A * A) - 1;
  };
  let lo = 1e-4;
  let hi = Math.max(2, Math.cbrt((Q * Q) / (G * Math.max(b * b, 0.25))) * 4);
  while (fr2Minus1(hi) > 0 && hi < 500) hi *= 2;
  for (let iter = 0; iter < 65; iter++) {
    const mid = 0.5 * (lo + hi);
    if (fr2Minus1(mid) > 0) lo = mid;
    else hi = mid;
  }
  const yc = 0.5 * (lo + hi);
  const gc = trapGeom(b, z, yc);
  const Vc = Q / gc.A;
  const Emin = yc + (Vc * Vc) / (2 * G);
  const Sc = (n * n * Q * Q) / (gc.A * gc.A * Math.pow(gc.R, 4 / 3));

  let yn: number | null = null;
  if (S0 > 1e-9) {
    const manningErr = (y: number) => {
      const { A, R } = trapGeom(b, z, y);
      return (1 / n) * A * Math.pow(R, 2 / 3) * Math.sqrt(S0) - Q;
    };
    let nLo = 1e-4;
    let nHi = Math.max(yc * 4, 2);
    while (manningErr(nHi) < 0 && nHi < 500) nHi *= 2;
    for (let iter = 0; iter < 65; iter++) {
      const mid = 0.5 * (nLo + nHi);
      if (manningErr(mid) < 0) nLo = mid;
      else nHi = mid;
    }
    yn = 0.5 * (nLo + nHi);
  }

  const gCurr = trapGeom(b, z, yCurr);
  const VCurr = Q / gCurr.A;
  const E_curr = yCurr + (VCurr * VCurr) / (2 * G);
  const Fr_curr = VCurr / Math.sqrt(G * gCurr.Dh);
  const Sf_curr = (n * n * Q * Q) / (gCurr.A * gCurr.A * Math.pow(gCurr.R, 4 / 3));
  const denom = 1 - Fr_curr * Fr_curr;
  const dyDx = Math.abs(denom) < 1e-4 ? (denom >= 0 ? 1e3 : -1e3) : (S0 - Sf_curr) / denom;

  let yAlt: number | null = null;
  if (E_curr > Emin * 1.0005) {
    const eDiff = (y: number) => {
      const { A } = trapGeom(b, z, y);
      const V = Q / A;
      return y + (V * V) / (2 * G) - E_curr;
    };
    if (yCurr > yc) {
      let aLo = 1e-4;
      let aHi = yc;
      for (let i = 0; i < 60; i++) {
        const mid = 0.5 * (aLo + aHi);
        if (eDiff(mid) > 0) aLo = mid;
        else aHi = mid;
      }
      yAlt = 0.5 * (aLo + aHi);
    } else if (yCurr < yc) {
      let aLo = yc;
      let aHi = Math.max(E_curr, yc * 1.1);
      for (let i = 0; i < 60; i++) {
        const mid = 0.5 * (aLo + aHi);
        if (eDiff(mid) < 0) aLo = mid;
        else aHi = mid;
      }
      yAlt = 0.5 * (aLo + aHi);
    }
  }

  let slopeClass: 'M' | 'S' | 'C' | 'H' | 'A' = 'M';
  if (S0 < -1e-9) slopeClass = 'A';
  else if (Math.abs(S0) <= 1e-9) slopeClass = 'H';
  else if (yn !== null) {
    if (Math.abs(yn - yc) / yc < 0.02) slopeClass = 'C';
    else if (yn > yc) slopeClass = 'M';
    else slopeClass = 'S';
  }

  let profileCode = 'Uniform';
  let regimeFa = 'جریان یکنواخت (y ≈ y_n)';
  let regimeEn = 'Uniform Flow (y ≈ y_n)';

  if (slopeClass === 'M' && yn !== null) {
    if (Math.abs(yCurr - yn) / yn < 0.02) {
      profileCode = 'Uniform (M)';
      regimeFa = 'جریان یکنواخت زیربحرانی روی شیب ملایم (M)';
      regimeEn = 'Uniform Subcritical Flow on Mild Slope';
    } else if (yCurr > yn) {
      profileCode = 'M1';
      regimeFa = 'منحنی پس‌زدگی M1 (بالادست سد/سرریز؛ عمق رو به افزایش)';
      regimeEn = 'M1 Backwater Curve (upstream of weir/dam; depth rising)';
    } else if (yCurr > yc) {
      profileCode = 'M2';
      regimeFa = 'منحنی افت سطح M2 (نزولی به سمت سقوط آزاد یا تغییر شیب)';
      regimeEn = 'M2 Drawdown Curve (falling toward free overfall / break)';
    } else {
      profileCode = 'M3';
      regimeFa = 'منحنی فوق‌بحرانی M3 (پایین‌دست دریچه؛ منتهی به جهش هیدرولیکی)';
      regimeEn = 'M3 Supercritical Curve (below sluice gate; terminates in jump)';
    }
  } else if (slopeClass === 'S' && yn !== null) {
    if (Math.abs(yCurr - yn) / yn < 0.02) {
      profileCode = 'Uniform (S)';
      regimeFa = 'جریان یکنواخت فوق‌بحرانی روی شیب تند (S)';
      regimeEn = 'Uniform Supercritical Flow on Steep Slope';
    } else if (yCurr > yc) {
      profileCode = 'S1';
      regimeFa = 'منحنی پس‌زدگی S1 (زیربحرانی پشت سد روی کانال شیب تند)';
      regimeEn = 'S1 Backwater Curve (subcritical behind dam on steep chute)';
    } else if (yCurr > yn) {
      profileCode = 'S2';
      regimeFa = 'منحنی شتاب‌گیرنده S2 (گذر از عمق بحرانی روی تندآب)';
      regimeEn = 'S2 Drawdown Curve (accelerating supercritical on steep chute)';
    } else {
      profileCode = 'S3';
      regimeFa = 'منحنی S3 (جریان بسیار تند زیر دریچه با عمق کمتر از y_n)';
      regimeEn = 'S3 Supercritical Curve (below gate with y < y_n)';
    }
  } else if (slopeClass === 'H') {
    profileCode = yCurr >= yc ? 'H2' : 'H3';
    regimeFa = yCurr >= yc ? 'منحنی افت H2 روی بستر افقی (زیربحرانی)' : 'منحنی H3 روی بستر افقی (فوق‌بحرانی)';
    regimeEn = yCurr >= yc ? 'H2 Drawdown Curve on Horizontal Bed' : 'H3 Supercritical Curve on Horizontal Bed';
  } else if (slopeClass === 'A') {
    profileCode = yCurr >= yc ? 'A2' : 'A3';
    regimeFa = yCurr >= yc ? 'منحنی A2 روی بستر با شیب معکوس' : 'منحنی A3 روی بستر با شیب معکوس';
    regimeEn = yCurr >= yc ? 'A2 Curve on Adverse Slope' : 'A3 Curve on Adverse Slope';
  } else {
    profileCode = yCurr >= yc ? 'C1' : 'C3';
    regimeFa = yCurr >= yc ? 'منحنی C1 روی شیب بحرانی' : 'منحنی C3 روی شیب بحرانی';
    regimeEn = yCurr >= yc ? 'C1 Curve on Critical Slope' : 'C3 Curve on Critical Slope';
  }

  const curvePoints: Array<{ y: number; E: number }> = [];
  const yMinPlot = Math.max(0.18 * yc, 0.05);
  const yMaxPlot = Math.max(yc * 3.0, (yn ?? yc) * 1.45, yCurr * 1.35);
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const yy = yMinPlot + ((yMaxPlot - yMinPlot) * i) / steps;
    const { A } = trapGeom(b, z, yy);
    const VV = Q / A;
    const EE = yy + (VV * VV) / (2 * G);
    if (EE <= Math.max(E_curr * 1.7, Emin * 2.8)) {
      curvePoints.push({ y: yy, E: EE });
    }
  }

  return {
    yc,
    yn,
    Emin,
    E_curr,
    Fr_curr,
    Sf_curr,
    Sc,
    yAlt,
    dyDx,
    slopeClass,
    profileCode,
    regimeFa,
    regimeEn,
    curvePoints,
  };
}

/**
 * Pure iterative Hardy-Cross 2-Loop Pipe Network Solver (7 pipes, Hazen-Williams n=1.852)
 * paired with Joukowsky Water Hammer transient surge check.
 */
export function solveHardyCrossTwoLoop(params: {
  Q_in_Ls: number;
  D_main_mm: number;
  D_branch_mm: number;
  L_loop_m: number;
  C_hw: number;
  c_wave_mps: number;
  t_close_s: number;
}): HardyCrossTwoLoopAnalysis {
  const { Q_in_Ls: Qin, D_main_mm: Dmain, D_branch_mm: Dbr, L_loop_m: Lbase, C_hw: Chw, c_wave_mps: cWave, t_close_s: tClose } = params;
  const hwN = 1.852;

  const pipeSpecs = [
    { id: 'P1 (A→B)', loop: 'L1' as const, D_mm: Dmain, L_m: Lbase },
    { id: 'P2 (A→D)', loop: 'L1' as const, D_mm: Dmain, L_m: Lbase * 0.85 },
    { id: 'P3 (B→C)', loop: 'Shared' as const, D_mm: Dbr, L_m: Lbase * 0.85 },
    { id: 'P4 (D→C)', loop: 'L1' as const, D_mm: Dbr, L_m: Lbase },
    { id: 'P5 (B→E)', loop: 'L2' as const, D_mm: Dbr, L_m: Lbase * 1.1 },
    { id: 'P6 (E→F)', loop: 'L2' as const, D_mm: Dbr, L_m: Lbase * 0.85 },
    { id: 'P7 (C→F)', loop: 'L2' as const, D_mm: Dbr, L_m: Lbase * 1.1 },
  ];

  const K = pipeSpecs.map((p) => {
    const D = p.D_mm / 1000;
    return (10.67 * p.L_m) / (Math.pow(Chw, hwN) * Math.pow(D, 4.87));
  });

  const Q_m3s_in = Qin / 1000;
  const q = [
    0.62 * Q_m3s_in,
    0.38 * Q_m3s_in,
    0.07 * Q_m3s_in,
    0.18 * Q_m3s_in,
    0.30 * Q_m3s_in,
    0.00 * Q_m3s_in,
    0.25 * Q_m3s_in,
  ];

  const loop1 = [
    { idx: 0, s: 1 },
    { idx: 2, s: 1 },
    { idx: 3, s: -1 },
    { idx: 1, s: -1 },
  ];
  const loop2 = [
    { idx: 4, s: 1 },
    { idx: 5, s: 1 },
    { idx: 6, s: -1 },
    { idx: 2, s: -1 },
  ];

  const hfSigned = (idx: number, sign: number) => {
    const qLoop = sign * q[idx];
    return K[idx] * qLoop * Math.pow(Math.abs(qLoop), hwN - 1);
  };
  const dHfDq = (idx: number) => hwN * K[idx] * Math.pow(Math.max(Math.abs(q[idx]), 1e-9), hwN - 1);

  let iterations = 0;
  let converged = false;
  let loop1ClosureM = 0;
  let loop2ClosureM = 0;

  for (let it = 1; it <= 30; it++) {
    iterations = it;
    let sumHf1 = 0;
    let sumDen1 = 0;
    for (const m of loop1) {
      sumHf1 += hfSigned(m.idx, m.s);
      sumDen1 += dHfDq(m.idx);
    }
    const dQ1 = -sumHf1 / Math.max(sumDen1, 1e-12);
    for (const m of loop1) q[m.idx] += m.s * dQ1;

    let sumHf2 = 0;
    let sumDen2 = 0;
    for (const m of loop2) {
      sumHf2 += hfSigned(m.idx, m.s);
      sumDen2 += dHfDq(m.idx);
    }
    const dQ2 = -sumHf2 / Math.max(sumDen2, 1e-12);
    for (const m of loop2) q[m.idx] += m.s * dQ2;

    loop1ClosureM = loop1.reduce((acc, m) => acc + hfSigned(m.idx, m.s), 0);
    loop2ClosureM = loop2.reduce((acc, m) => acc + hfSigned(m.idx, m.s), 0);

    if (Math.abs(dQ1) < 1e-8 && Math.abs(dQ2) < 1e-8 && Math.abs(loop1ClosureM) < 1e-4 && Math.abs(loop2ClosureM) < 1e-4) {
      converged = true;
      break;
    }
  }

  const pipes: HardyCrossPipeResult[] = pipeSpecs.map((spec, idx) => {
    const D = spec.D_mm / 1000;
    const A = (Math.PI * D * D) / 4;
    const qVal = q[idx];
    const V = Math.abs(qVal) / A;
    const hf = K[idx] * Math.pow(Math.abs(qVal), hwN);
    return {
      id: spec.id,
      loop: spec.loop,
      D_mm: spec.D_mm,
      L_m: spec.L_m,
      Q_Ls: qVal * 1000,
      V_mps: V,
      hf_m: hf,
    };
  });

  const maxVelocityMps = Math.max(...pipes.map((p) => p.V_mps));
  const totalPathHeadLossM =
    Math.abs(pipes[0].hf_m) + Math.abs(pipes[4].hf_m) + Math.abs(pipes[5].hf_m);

  const L_surge = Lbase * 2.1;
  const tCritS = (2 * L_surge) / cWave;
  const isRapidClosure = tClose <= tCritS;
  const vMain = pipes[0].V_mps;
  const deltaH_full = (cWave * vMain) / G;
  const deltaH_surge_m = isRapidClosure ? deltaH_full : deltaH_full * (tCritS / Math.max(tClose, 1e-6));
  const deltaP_surge_kPa = (998 * G * deltaH_surge_m) / 1000;

  return {
    iterations,
    converged,
    pipes,
    loop1ClosureM,
    loop2ClosureM,
    maxVelocityMps,
    totalPathHeadLossM,
    tCritS,
    deltaH_surge_m,
    deltaP_surge_kPa,
    isRapidClosure,
  };
}

const G = 9.81;

function invalid(fa: string, en: string): CalcOutput {
  return {
    ok: false,
    errorFa: fa,
    errorEn: en,
    results: [],
    steps: [],
    warningsFa: [],
    warningsEn: [],
  };
}

function allFinite(vals: number[]): boolean {
  return vals.every((v) => typeof v === 'number' && Number.isFinite(v));
}

export function calcWaterEnvLab(mode: WaterEnvModeId, raw: WaterEnvLabInputs): CalcOutput {
  if (mode === 'pipe_hydraulics') {
    const Dmm = raw.D_mm ?? 300;
    const L = raw.L_m ?? 450;
    const QLs = raw.Q_Ls ?? 110;
    const epsMm = raw.eps_mm ?? 0.15;
    const nu = (raw.nu_1e6m2s ?? 1.004) * 1e-6;
    const Chw = raw.C_hw ?? 120;
    const sumK = raw.sumK_minor ?? 3.5;

    if (!allFinite([Dmm, L, QLs, epsMm, nu, Chw, sumK]) || Dmm <= 0 || L <= 0 || QLs <= 0 || epsMm < 0 || nu <= 0 || Chw <= 0 || sumK < 0) {
      return invalid('قطر لوله، طول، دبی، ویسکوزیته و ضریب هیزن–ویلیامز باید مثبت باشند.', 'Positive diameter, length, discharge, viscosity, and Hazen-Williams C required.');
    }

    const D = Dmm / 1000;
    const Q = QLs / 1000;
    const A = (Math.PI * D * D) / 4;
    const V = Q / A;
    const Re = (V * D) / nu;
    const epsD = epsMm / Dmm;

    let f = 0.02;
    let regimeFa = 'آشفته انتقالی/زبر';
    let regimeEn = 'Turbulent';
    if (Re < 2100) {
      f = 64 / Math.max(1, Re);
      regimeFa = 'جریان آرام (لایه ای)';
      regimeEn = 'Laminar (Re < 2100)';
    } else {
      // Explicit Swamee-Jain approximation to Colebrook-White (clamp extreme relative roughness to prevent log10 collapse)
      const epsDEff = Math.min(0.15, epsD);
      const term = Math.min(0.95, epsDEff / 3.7 + 5.74 / Math.pow(Re, 0.9));
      f = 0.25 / Math.pow(Math.log10(term), 2);
      if (Re <= 4000) {
        regimeFa = 'ناحیه بحرانی/انتقالی';
        regimeEn = 'Transitional (2100 <= Re <= 4000)';
      }
    }

    const hf = f * (L / D) * ((V * V) / (2 * G));
    const hm = sumK * ((V * V) / (2 * G));
    const hTotal = hf + hm;
    // Hazen-Williams: h_hw = 10.67 * L * Q^1.852 / (C^1.852 * D^4.87)
    const hHw = (10.67 * L * Math.pow(Q, 1.852)) / (Math.pow(Chw, 1.852) * Math.pow(D, 4.87));
    // Shaft pumping power at eta = 0.75: P = rho * g * Q * h / eta
    const pShaftKw = (9.81 * Q * hTotal) / 0.75;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (V > 3.0) {
      warningsFa.push(`سرعت جریان (${V.toFixed(2)} m/s) بالای ۳.۰ متر بر ثانیه است؛ خطر فرسایش پوشش لوله و ضربه قوچ وجود دارد.`);
      warningsEn.push(`Velocity (${V.toFixed(2)} m/s) exceeds 3.0 m/s; check erosion and water-hammer surge.`);
    } else if (V < 0.6) {
      warningsFa.push(`سرعت جریان (${V.toFixed(2)} m/s) کمتر از ۰.۶ متر بر ثانیه است؛ احتمال ته‌نشینی رسوبات در لوله وجود دارد.`);
      warningsEn.push(`Velocity (${V.toFixed(2)} m/s) is below 0.6 m/s self-cleansing threshold.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'V', labelFa: 'سرعت متوسط جریان در لوله (V)', labelEn: 'Mean Pipe Velocity V', value: V, unit: 'm/s', decimals: 2, highlight: true },
        { id: 'Re', labelFa: `عدد رینولدز (${regimeFa})`, labelEn: `Reynolds Number (${regimeEn})`, value: Re, unit: '', decimals: 0 },
        { id: 'f', labelFa: 'ضریب اصطکاک دارسی (f)', labelEn: 'Darcy Friction Factor f', value: f, unit: '', decimals: 4 },
        { id: 'hTotal', labelFa: 'کل افت هد دارسی + موضعی (h_L)', labelEn: 'Total Head Loss (Darcy + Minor)', value: hTotal, unit: 'm', decimals: 2, highlight: true },
        { id: 'hHw', labelFa: 'افت اصطکاکی هیزن–ویلیامز (h_HW)', labelEn: 'Hazen-Williams Friction Loss', value: hHw, unit: 'm', decimals: 2 },
        { id: 'Ppump', labelFa: 'توان شفت پمپ جبران افت (η=۷۵٪)', labelEn: 'Pump Shaft Power (eta=75%)', value: pShaftKw, unit: 'kW', decimals: 2, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. سرعت جریان، عدد رینولدز و ضریب اصطکاک سوامی–جین (معادل کولبروک)',
          labelEn: '1. Pipe Velocity, Reynolds Number & Swamee-Jain Friction Factor',
          eqLatex: `V = \\frac{${Q.toFixed(3)}}{\\pi(${D.toFixed(2)})^2/4} = ${V.toFixed(2)}\\;\\text{m/s},\\quad Re = ${Re.toFixed(0)},\\quad f = ${f.toFixed(4)}`,
        },
        {
          labelFa: '۲. افت هد کل دارسی–ویسباخ و توان پمپاژ معادل',
          labelEn: '2. Total Darcy-Weisbach Head Loss & Pump Power',
          eqLatex: `h_L = \\left(f\\frac{L}{D} + \\sum K\\right)\\frac{V^2}{2g} = ${hf.toFixed(2)} + ${hm.toFixed(2)} = ${hTotal.toFixed(2)}\\;\\text{m},\\quad P = ${pShaftKw.toFixed(2)}\\;\\text{kW}`,
        },
      ],
    };
  }

  if (mode === 'open_channel') {
    const b = raw.b_m ?? 3.5;
    const y = raw.y_m ?? 1.4;
    const z = raw.z_side ?? 1.5;
    const S0 = raw.S0_slope ?? 0.0012;
    const n = raw.n_manning ?? 0.015;

    if (!allFinite([b, y, z, S0, n]) || b <= 0 || y <= 0 || z < 0 || S0 <= 0 || n <= 0) {
      return invalid('عرض کف، عمق آب، شیب طولی و زبری مانینگ باید مثبت و شیب دیواره غیرمنفی باشند.', 'Positive bottom width, depth, bed slope, Manning n, and z >= 0 required.');
    }

    const A = (b + z * y) * y;
    const P = b + 2 * y * Math.sqrt(1 + z * z);
    const R = A / P;
    const T = b + 2 * z * y;
    const Dh = A / T;
    const Q = (1 / n) * A * Math.pow(R, 2 / 3) * Math.sqrt(S0);
    const V = Q / A;
    const Fr = V / Math.sqrt(G * Dh);
    const E = y + (V * V) / (2 * G);

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (Math.abs(Fr - 1.0) <= 0.15) {
      warningsFa.push(`عدد فرود (Fr = ${Fr.toFixed(2)}) نزدیک حالت بحرانی است؛ سطح آب ناپایدار و موج‌دار خواهد بود.`);
      warningsEn.push(`Froude number (${Fr.toFixed(2)}) is near critical (0.85–1.15); undulating surface waves expected.`);
    } else if (Fr > 1.0) {
      warningsFa.push(`جریان فوق‌بحرانی (Fr = ${Fr.toFixed(2)} > 1) است؛ در پایین‌دست با کاهش شیب احتمال جهش هیدرولیکی وجود دارد.`);
      warningsEn.push(`Supercritical flow (Fr = ${Fr.toFixed(2)} > 1); downstream hydraulic jump possible.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'Q', labelFa: 'دبی عبوری کانال (Q مانینگ)', labelEn: 'Manning Discharge Q', value: Q, unit: 'm³/s', decimals: 2, highlight: true },
        { id: 'V', labelFa: 'سرعت متوسط جریان (V)', labelEn: 'Mean Channel Velocity V', value: V, unit: 'm/s', decimals: 2 },
        { id: 'R', labelFa: 'شعاع هیدرولیکی (R = A/P)', labelEn: 'Hydraulic Radius R', value: R, unit: 'm', decimals: 3 },
        { id: 'Fr', labelFa: `عدد فرود (${Fr < 1 ? 'زیربحرانی' : Fr > 1 ? 'فوق‌بحرانی' : 'بحرانی'})`, labelEn: `Froude Number (${Fr < 1 ? 'Subcritical' : Fr > 1 ? 'Supercritical' : 'Critical'})`, value: Fr, unit: '', decimals: 3, highlight: true },
        { id: 'E', labelFa: 'انرژی مخصوص جریان (E = y + V²/2g)', labelEn: 'Specific Energy E', value: E, unit: 'm', decimals: 3 },
        { id: 'A', labelFa: 'مساحت خیس‌شده مقطع (A)', labelEn: 'Wetted Flow Area A', value: A, unit: 'm²', decimals: 2 },
      ],
      steps: [
        {
          labelFa: '۱. هندسه مقطع ذوزنقه‌ای و شعاع هیدرولیکی R',
          labelEn: '1. Trapezoidal Section Geometry & Hydraulic Radius R',
          eqLatex: `A = (${b} + ${z}\\times${y})${y} = ${A.toFixed(2)}\\;\\text{m}^2,\\quad P = ${P.toFixed(2)}\\;\\text{m},\\quad R = \\frac{A}{P} = ${R.toFixed(3)}\\;\\text{m}`,
        },
        {
          labelFa: '۲. معادله مانینگ، عدد فرود و انرژی مخصوص',
          labelEn: '2. Manning Discharge, Froude Number & Specific Energy',
          eqLatex: `Q = \\frac{1}{${n}}(${A.toFixed(2)})(${R.toFixed(3)})^{2/3}\\sqrt{${S0}} = ${Q.toFixed(2)}\\;\\text{m}^3/\\text{s},\\quad Fr = ${Fr.toFixed(3)},\\quad E = ${E.toFixed(3)}\\;\\text{m}`,
        },
      ],
    };
  }

  if (mode === 'hydrology_structures') {
    const C = raw.C_runoff ?? 0.65;
    const iMmHr = raw.i_mmhr ?? 55;
    const AHa = raw.A_ha ?? 32;
    const Lbasin = raw.L_watershed_m ?? 950;
    const Sbasin = raw.S_basin ?? 0.025;
    const y1 = raw.y1_jump_m ?? 0.42;
    const v1 = raw.v1_jump_mps ?? 7.8;

    if (!allFinite([C, iMmHr, AHa, Lbasin, Sbasin, y1, v1]) || C <= 0 || C > 1 || iMmHr <= 0 || AHa <= 0 || Lbasin <= 0 || Sbasin <= 0 || y1 <= 0 || v1 <= 0) {
      return invalid('ضریب رواناب (0 < C ≤ 1)، شدت بارش، مساحت حوضه و مشخصات جهش هیدرولیکی باید معتبر باشند.', 'Valid 0 < C <= 1, positive rainfall intensity, area, slope, y1, and v1 required.');
    }

    const Qpeak = (C * iMmHr * AHa) / 360; // Exact SI conversion: C * i(mm/hr) * A(ha) / 360 = m3/s
    // Kirpich Time of Concentration (min): tc = 0.0195 * L^0.77 * S^-0.385
    const tcMin = 0.0195 * Math.pow(Lbasin, 0.77) * Math.pow(Sbasin, -0.385);
    const Fr1 = v1 / Math.sqrt(G * y1);
    const hasJump = Fr1 > 1.0;
    const y2 = hasJump ? 0.5 * y1 * (Math.sqrt(1 + 8 * Fr1 * Fr1) - 1) : y1;
    const dE = hasJump ? Math.pow(y2 - y1, 3) / (4 * y1 * y2) : 0;
    const E1 = y1 + (v1 * v1) / (2 * G);
    const effJumpPct = hasJump ? (dE / E1) * 100 : 0;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (Fr1 <= 1.0) {
      warningsFa.push(`عدد فرود بالادست (${Fr1.toFixed(2)}) کوچکتر یا مساوی ۱ است؛ جهش هیدرولیکی رخ نمی‌دهد (جریان فوق‌بحرانی لازم است).`);
      warningsEn.push(`Upstream Froude number (${Fr1.toFixed(2)}) <= 1.0; supercritical entry required for a hydraulic jump.`);
    } else if (Fr1 >= 4.5 && Fr1 <= 9.0) {
      warningsFa.push(`جهش پایدار (Fr₁ = ${Fr1.toFixed(2)}) با استهلاک انرژی ${effJumpPct.toFixed(1)}٪ برای حوضچه آرامش تیپ II/III ایده‌آل است.`);
      warningsEn.push(`Steady hydraulic jump (Fr1 = ${Fr1.toFixed(2)}) ideal for stilling basin design (${effJumpPct.toFixed(1)}% energy loss).`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'Qp', labelFa: 'دبی اوج سیلاب (روش منطقی Q_p)', labelEn: 'Rational Peak Runoff Q_p', value: Qpeak, unit: 'm³/s', decimals: 2, highlight: true },
        { id: 'tc', labelFa: 'زمان تمرکز حوضه (کرپیچ t_c)', labelEn: 'Kirpich Concentration Time t_c', value: tcMin, unit: 'min', decimals: 1 },
        { id: 'Fr1', labelFa: 'عدد فرود پای سرریز (Fr₁)', labelEn: 'Upstream Froude Number Fr₁', value: Fr1, unit: '', decimals: 2 },
        { id: 'y2', labelFa: 'عمق مزدوج پایین‌دست جهش (y₂)', labelEn: 'Sequent Depth After Jump y₂', value: y2, unit: 'm', decimals: 2, highlight: true },
        { id: 'dE', labelFa: 'افت انرژی در جهش هیدرولیکی (ΔE)', labelEn: 'Jump Energy Dissipation ΔE', value: dE, unit: 'm', decimals: 2, highlight: true },
        { id: 'effJ', labelFa: 'درصد استهلاک انرژی حوضچه آرامش', labelEn: 'Energy Loss Efficiency', value: effJumpPct, unit: '%', decimals: 1 },
      ],
      steps: [
        {
          labelFa: '۱. دبی اوج روش منطقی (A بر حسب هکتار) و زمان تمرکز کرپیچ',
          labelEn: '1. Rational Peak Discharge & Kirpich Time of Concentration',
          eqLatex: `Q_p = \\frac{C\\,i\\,A_{\\text{ha}}}{360} = \\frac{${C}(${iMmHr})(${AHa})}{360} = ${Qpeak.toFixed(2)}\\;\\text{m}^3/\\text{s},\\qquad t_c = 0.0195\\,L^{0.77}S^{-0.385} = ${tcMin.toFixed(1)}\\;\\text{min}`,
        },
        {
          labelFa: '۲. معادله بلانژه برای عمق مزدوج y₂ و افت انرژی جهش هیدرولیکی',
          labelEn: '2. Belanger Sequent Depth & Hydraulic Jump Head Loss',
          eqLatex: `y_2 = \\frac{${y1}}{2}\\left(\\sqrt{1+8(${Fr1.toFixed(2)})^2}-1\\right) = ${y2.toFixed(2)}\\;\\text{m},\\qquad \\Delta E = \\frac{(y_2-y_1)^3}{4y_1 y_2} = ${dE.toFixed(2)}\\;\\text{m}`,
        },
      ],
    };
  }

  if (mode === 'water_treatment') {
    const Qday = raw.Q_m3d ?? 12000;
    const Lt = raw.L_tank_m ?? 32;
    const Wt = raw.W_tank_m ?? 8;
    const Ht = raw.H_tank_m ?? 3.6;
    const Pmix = raw.P_mix_W ?? 1800;
    const Vrap = raw.V_rapid_m3 ?? 6.5;
    const mu = (raw.mu_mPas ?? 1.002) * 1e-3;

    if (!allFinite([Qday, Lt, Wt, Ht, Pmix, Vrap, mu]) || Qday <= 0 || Lt <= 0 || Wt <= 0 || Ht <= 0 || Pmix <= 0 || Vrap <= 0 || mu <= 0) {
      return invalid('تمامی ابعاد حوضچه ته‌نشینی، دبی روزانه و توان اختلاط باید مثبت باشند.', 'Positive plant flow, basin dimensions, mixing power, and viscosity required.');
    }

    const Vol = Lt * Wt * Ht;
    const Asurf = Lt * Wt;
    const SOR = Qday / Asurf; // m³/m²/day = m/day
    const tdHr = (Vol / Qday) * 24;
    const Q_m3s = Qday / 86400;
    const vh = Q_m3s / (Wt * Ht); // horizontal flow-through velocity m/s
    const G_grad = Math.sqrt(Pmix / (mu * Vrap));
    const tauRap = Vrap / Q_m3s; // seconds
    const Gt = G_grad * tauRap;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (SOR > 45 || tdHr < 1.5) {
      warningsFa.push(`نرخ سرریز سطحی (${SOR.toFixed(1)} m/day) بالا یا زمان ماند (${tdHr.toFixed(2)} hr) کوتاه است؛ راندمان ته‌نشینی کاهش می‌یابد.`);
      warningsEn.push(`SOR (${SOR.toFixed(1)} m/day) is high or detention (${tdHr.toFixed(2)} hr) is short (< 1.5 hr).`);
    }
    if (G_grad < 500 || G_grad > 1200) {
      warningsFa.push(`گرادیان سرعت اختلاط سریع G = ${G_grad.toFixed(0)} s⁻¹ خارج از بازه متعارف انعقاد (500 تا 1000 s⁻¹) است.`);
      warningsEn.push(`Rapid-mix G = ${G_grad.toFixed(0)} s^-1 lies outside standard coagulation range (500–1000 s^-1).`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'SOR', labelFa: 'نرخ بارگذاری سطحی حوضچه ته‌نشینی (SOR)', labelEn: 'Surface Overflow Rate (SOR)', value: SOR, unit: 'm/day', decimals: 1, highlight: true },
        { id: 'td', labelFa: 'زمان ماند هیدرولیکی ته‌نشینی (t_d)', labelEn: 'Sedimentation Detention Time t_d', value: tdHr, unit: 'hr', decimals: 2, highlight: true },
        { id: 'vh', labelFa: 'سرعت افقی عبور آب در حوضچه (v_h)', labelEn: 'Horizontal Basin Velocity', value: vh * 1000, unit: 'mm/s', decimals: 2 },
        { id: 'G', labelFa: 'گرادیان سرعت اختلاط سریع (G)', labelEn: 'Rapid-Mix Velocity Gradient G', value: G_grad, unit: 's⁻¹', decimals: 0, highlight: true },
        { id: 'Gt', labelFa: 'عدد بی‌بعد انعقاد (Camp Number G·τ)', labelEn: 'Dimensionless Camp Number G·τ', value: Gt, unit: '', decimals: 0 },
        { id: 'Vol', labelFa: 'حجم مفید حوضچه ته‌نشینی', labelEn: 'Effective Sedimentation Volume', value: Vol, unit: 'm³', decimals: 1 },
      ],
      steps: [
        {
          labelFa: '۱. نرخ بارگذاری سطحی SOR = Q / A_s و زمان ماند هیدرولیکی t_d',
          labelEn: '1. Surface Overflow Rate & Hydraulic Detention Time',
          eqLatex: `\\text{SOR} = \\frac{${Qday}}{${Lt}\\times${Wt}} = ${SOR.toFixed(1)}\\;\\text{m/day},\\qquad t_d = \\frac{24(${Vol.toFixed(1)})}{${Qday}} = ${tdHr.toFixed(2)}\\;\\text{hr}`,
        },
        {
          labelFa: '۲. گرادیان سرعت اختلاط سریع G و عدد کمپ G·τ',
          labelEn: '2. Coagulation Rapid-Mix Gradient G & G·tau',
          eqLatex: `G = \\sqrt{\\frac{${Pmix}}{(${mu.toExponential(2)})(${Vrap})}} = ${G_grad.toFixed(0)}\\;\\text{s}^{-1},\\qquad G\\tau = ${Gt.toFixed(0)}`,
        },
      ],
    };
  }

  if (mode === 'wastewater_bod') {
  const bod5 = raw.BOD5_mgL ?? 240;
  const kBod = raw.k_bod_d ?? 0.23;
  const kd = raw.k_d_d ?? 0.28;
  const kr = raw.k_r_d ?? 0.65;
  const DOsat = raw.DO_sat_mgL ?? 9.1;
  const DO0 = raw.DO0_mgL ?? 6.8;
  const tTrav = raw.t_travel_d ?? 2.2;
  const bodOut = raw.BOD_out_mgL ?? 22;

  if (!allFinite([bod5, kBod, kd, kr, DOsat, DO0, tTrav, bodOut]) || bod5 <= 0 || kBod <= 0 || kd <= 0 || kr <= 0 || DOsat <= 0 || DO0 < 0 || DO0 > DOsat || tTrav < 0 || bodOut < 0) {
    return invalid('پارامترهای BOD، ثابت‌های کینماتیک (k_d, k_r > 0) و اکسیژن محلول (0 ≤ DO₀ ≤ DO_sat) باید معتبر باشند.', 'Valid BOD, rate constants > 0, and 0 <= DO0 <= DO_sat required.');
  }

  // Note: allow kr != kd cleanly; if equal, handle L'Hopital limit!
  const L0 = bod5 / (1 - Math.exp(-kBod * 5));
  const D0 = DOsat - DO0;
  const removalPct = ((bod5 - bodOut) / bod5) * 100;

  let tc = 0;
  let Dc = 0;
  let Dt = 0;
  if (Math.abs(kr - kd) < 1e-6) {
    tc = Math.max(0, 1 / kr - D0 / (kd * L0));
    Dc = (kd * L0 * tc + D0) * Math.exp(-kr * tc);
    Dt = (kd * L0 * tTrav + D0) * Math.exp(-kr * tTrav);
  } else {
    const numLog = (kr / kd) * (1 - (D0 * (kr - kd)) / (kd * L0));
    tc = numLog > 0 ? Math.max(0, Math.log(numLog) / (kr - kd)) : 0;
    Dc = ((kd * L0) / (kr - kd)) * (Math.exp(-kd * tc) - Math.exp(-kr * tc)) + D0 * Math.exp(-kr * tc);
    Dt = ((kd * L0) / (kr - kd)) * (Math.exp(-kd * tTrav) - Math.exp(-kr * tTrav)) + D0 * Math.exp(-kr * tTrav);
  }

  const DOmin = Math.max(0, DOsat - Dc);
  const DO_at_t = Math.max(0, DOsat - Dt);

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (Dc >= DOsat) {
    warningsFa.push(`کمبود اکسیژن بحرانی (D_c = ${Dc.toFixed(2)} mg/L ≥ DO_sat) منجر به شرایط بی‌هوازی/سپتیک کامل در رودخانه (DO_min = 0 mg/L) می‌شود.`);
    warningsEn.push(`Critical deficit (D_c = ${Dc.toFixed(2)} mg/L >= DO_sat) depletes dissolved oxygen completely (anaerobic/septic reach, DO_min = 0 mg/L).`);
  } else if (DOmin < 4.0) {
    warningsFa.push(`اکسیژن محلول بحرانی رودخانه (DO_min = ${DOmin.toFixed(2)} mg/L) زیر حد استاندارد حیات آبزیان (۴.۰ mg/L) افت می‌کند.`);
    warningsEn.push(`Critical river DO (${DOmin.toFixed(2)} mg/L) drops below 4.0 mg/L aquatic life threshold.`);
  }
  if (removalPct < 85) {
    warningsFa.push(`راندمان تصفیه BOD (${removalPct.toFixed(1)}٪) کمتر از حداقل ۸۵٪ استاندارد تصفیه بیولوژیکی ثانویه است.`);
    warningsEn.push(`BOD removal efficiency (${removalPct.toFixed(1)}%) is below 85% secondary treatment standard.`);
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'L0', labelFa: 'BOD نهایی مخلوط اولیه (L₀)', labelEn: 'Ultimate BOD (L₀)', value: L0, unit: 'mg/L', decimals: 1 },
      { id: 'eff', labelFa: 'راندمان حذف BOD تصفیه‌خانه', labelEn: 'BOD₅ Removal Efficiency', value: removalPct, unit: '%', decimals: 1 },
      { id: 'tc', labelFa: 'زمان رسیدن به افت اکسیژن بحرانی (t_c)', labelEn: 'Critical DO Sag Time t_c', value: tc, unit: 'day', decimals: 2 },
      { id: 'Dc', labelFa: 'کمبود بحرانی اکسیژن (D_c)', labelEn: 'Critical Oxygen Deficit D_c', value: Dc, unit: 'mg/L', decimals: 2 },
      { id: 'DOmin', labelFa: 'حداقل اکسیژن محلول بحرانی رودخانه (DO_min)', labelEn: 'Minimum Critical Dissolved Oxygen', value: DOmin, unit: 'mg/L', decimals: 2, highlight: true },
      { id: 'DOt', labelFa: 'اکسیژن محلول در زمان t مفروض', labelEn: 'Dissolved Oxygen at Travel Time t', value: DO_at_t, unit: 'mg/L', decimals: 2, highlight: true },
    ],
    steps: [
      {
        labelFa: '۱. تبدیل BOD₅ به اکسیژن‌خواهی نهایی L₀ و کمبود اولیه D₀',
        labelEn: '1. Ultimate BOD L₀ & Initial Oxygen Deficit D₀',
        eqLatex: `L_0 = \\frac{${bod5}}{1 - e^{-5(${kBod})}} = ${L0.toFixed(1)}\\;\\text{mg/L},\\qquad D_0 = ${DOsat} - ${DO0} = ${D0.toFixed(2)}\\;\\text{mg/L}`,
      },
      {
        labelFa: '۲. معادله استریتر–فلپس: زمان بحرانی t_c و حداقل اکسیژن محلول DO_min',
        labelEn: '2. Streeter-Phelps Critical Time t_c & Minimum DO',
        eqLatex: `t_c = ${tc.toFixed(2)}\\;\\text{day},\\quad D_c = ${Dc.toFixed(2)}\\;\\text{mg/L} \\implies \\text{DO}_{\\min} = ${DOsat} - ${Dc.toFixed(2)} = ${DOmin.toFixed(2)}\\;\\text{mg/L}`,
      },
    ],
  };
  }

  if (mode === 'gvf_specific_energy') {
    const Q = raw.Q_gvf_m3s ?? 12.0;
    const b = raw.b_m ?? 3.5;
    const z = raw.z_side ?? 1.5;
    const S0 = raw.S0_slope ?? 0.0012;
    const n = raw.n_manning ?? 0.015;
    const yCtrl = raw.y_ctrl_m ?? 2.1;

    if (!allFinite([Q, b, z, S0, n, yCtrl]) || Q <= 0 || b < 0 || z < 0 || (b === 0 && z === 0) || n <= 0 || yCtrl <= 0) {
      return invalid('دبی، ضریب زبری مانینگ، عمق کنترلی و هندسه مقطع باید معتبر و مثبت باشند.', 'Valid positive discharge, Manning n, control depth, and channel section required.');
    }

    const gvf = solveSpecificEnergyAndGvf({
      Q_m3s: Q,
      b_m: b,
      z_side: z,
      S0_slope: S0,
      n_manning: n,
      y_ctrl_m: yCtrl,
    });

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (Math.abs(gvf.Fr_curr - 1) <= 0.12) {
      warningsFa.push(`عدد فرود (Fr = ${gvf.Fr_curr.toFixed(2)}) نزدیک به رژیم بحرانی ناپایدار (0.88 تا 1.12) است؛ احتمال موج‌دار شدن سطح آب وجود دارد.`);
      warningsEn.push(`Froude number (${gvf.Fr_curr.toFixed(2)}) is near unstable critical flow (0.88–1.12); wavy free surface likely.`);
    }
    if (gvf.profileCode === 'M3' || gvf.profileCode === 'S1') {
      warningsFa.push(`پروفیل ${gvf.profileCode} مستعد تشکیل جهش هیدرولیکی در برخورد با پایاب است؛ ارتفاع دیواره کانال و حوضچه آرامش را کنترل کنید.`);
      warningsEn.push(`Profile ${gvf.profileCode} typically transitions via a hydraulic jump; check freeboard and stilling basin apron.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'yc', labelFa: 'عمق بحرانی جریان (y_c)', labelEn: 'Critical Depth (y_c)', value: gvf.yc, unit: 'm', decimals: 3, highlight: true },
        { id: 'yn', labelFa: 'عمق نرمال یکنواخت (y_n)', labelEn: 'Normal Depth (y_n)', value: gvf.yn ?? 0, unit: gvf.yn !== null ? 'm' : '—', decimals: 3, highlight: true },
        { id: 'Emin', labelFa: 'حداقل انرژی مخصوص (E_min)', labelEn: 'Minimum Specific Energy (E_min)', value: gvf.Emin, unit: 'm', decimals: 3 },
        { id: 'Ecurr', labelFa: 'انرژی مخصوص در عمق y', labelEn: 'Specific Energy at y (E)', value: gvf.E_curr, unit: 'm', decimals: 3 },
        { id: 'yAlt', labelFa: 'عمق متناوب هم‌انرژی (y_alt)', labelEn: 'Alternate Depth (y_alt)', value: gvf.yAlt ?? gvf.yc, unit: 'm', decimals: 3 },
        { id: 'Fr', labelFa: `عدد فرود (پروفیل ${gvf.profileCode})`, labelEn: `Froude Number (${gvf.profileCode})`, value: gvf.Fr_curr, unit: '—', decimals: 2, highlight: true },
        { id: 'Sc', labelFa: 'شیب بحرانی کانال (S_c)', labelEn: 'Critical Slope (S_c)', value: gvf.Sc, unit: 'm/m', decimals: 5 },
        { id: 'dyDx', labelFa: 'شیب سطح آب (dy/dx)', labelEn: 'Water Surface Slope (dy/dx)', value: gvf.dyDx, unit: 'm/m', decimals: 5 },
      ],
      steps: [
        {
          labelFa: `۱. تعیین عمق بحرانی y_c (شرط Fr = 1) و عمق نرمال y_n (مانینگ) → رده شیب ${gvf.slopeClass}`,
          labelEn: `1. Critical Depth y_c (Fr = 1) & Normal Depth y_n (Manning) → Slope Class ${gvf.slopeClass}`,
          eqLatex: `y_c = ${gvf.yc.toFixed(3)}\\;\\text{m},\\quad y_n = ${gvf.yn !== null ? gvf.yn.toFixed(3) + '\\;\\text{m}' : '\\infty'},\\quad E_{\\min} = ${gvf.Emin.toFixed(3)}\\;\\text{m},\\quad S_c = ${gvf.Sc.toFixed(5)}`,
        },
        {
          labelFa: `۲. معادله جریان متغیر تدریجی (GVF) و طبقه‌بندی پروفیل: ${gvf.regimeFa}`,
          labelEn: `2. Gradually Varied Flow (GVF) & Classification: ${gvf.regimeEn}`,
          eqLatex: `\\frac{dy}{dx} = \\frac{S_0 - S_f}{1 - Fr^2} = \\frac{${S0.toFixed(5)} - ${gvf.Sf_curr.toFixed(5)}}{1 - (${gvf.Fr_curr.toFixed(2)})^2} = ${gvf.dyDx.toFixed(5)} \\implies \\text{Profile } ${gvf.profileCode}`,
        },
      ],
    };
  }

  // mode === 'hardy_cross_network'
  const Qin = raw.Q_in_Ls ?? 160;
  const Dmain = raw.D_main_mm ?? 300;
  const Dbr = raw.D_branch_mm ?? 200;
  const Lloop = raw.L_loop_m ?? 400;
  const Chw = raw.C_hw ?? 120;
  const cWave = raw.c_wave_mps ?? 1050;
  const tClose = raw.t_close_s ?? 1.2;

  if (!allFinite([Qin, Dmain, Dbr, Lloop, Chw, cWave, tClose]) || Qin <= 0 || Dmain <= 0 || Dbr <= 0 || Lloop <= 0 || Chw <= 0 || cWave <= 0 || tClose <= 0) {
    return invalid('پارامترهای شبکه حلقوی هاردی‌کراس (دبی، اقطار، طول، C و سرعت موج) باید مثبت باشند.', 'All Hardy-Cross network and water-hammer parameters must be strictly positive.');
  }

  const hc = solveHardyCrossTwoLoop({
    Q_in_Ls: Qin,
    D_main_mm: Dmain,
    D_branch_mm: Dbr,
    L_loop_m: Lloop,
    C_hw: Chw,
    c_wave_mps: cWave,
    t_close_s: tClose,
  });

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (hc.maxVelocityMps > 2.5) {
    warningsFa.push(`بیشینه سرعت در شبکه (${hc.maxVelocityMps.toFixed(2)} m/s) از حد توصیه‌شده ۲.۵ m/s (نشریه ۳-۱۱۷) فراتر رفته است؛ قطر لوله اصلی را افزایش دهید.`);
    warningsEn.push(`Peak network velocity (${hc.maxVelocityMps.toFixed(2)} m/s) exceeds 2.5 m/s design limit; upsize primary mains.`);
  }
  if (hc.isRapidClosure) {
    warningsFa.push(`بستن شیر (${tClose.toFixed(2)} s ≤ t_crit = ${hc.tCritS.toFixed(2)} s) از نوع «بستن سریع» است و تمام موج ضربه قوچ ژوکوفسکی (ΔH = ${hc.deltaH_surge_m.toFixed(1)} m) رخ می‌دهد! زمان بستن شیر یا مخزن ضربه‌گیر را افزایش دهید.`);
    warningsEn.push(`Rapid valve closure (${tClose.toFixed(2)} s <= t_crit = ${hc.tCritS.toFixed(2)} s) triggers full Joukowsky surge (ΔH = ${hc.deltaH_surge_m.toFixed(1)} m)! Slow closure or add surge tank.`);
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'q1', labelFa: 'دبی متعادل لوله اصلی P1 (A→B)', labelEn: 'Balanced Main Pipe P1 (A→B)', value: hc.pipes[0].Q_Ls, unit: 'L/s', decimals: 2, highlight: true },
      { id: 'q2', labelFa: 'دبی متعادل لوله اصلی P2 (A→D)', labelEn: 'Balanced Main Pipe P2 (A→D)', value: hc.pipes[1].Q_Ls, unit: 'L/s', decimals: 2 },
      { id: 'q3', labelFa: 'دبی لوله مشترک دو حلقه P3 (B→C)', labelEn: 'Shared Loop Pipe P3 (B→C)', value: hc.pipes[2].Q_Ls, unit: 'L/s', decimals: 2, highlight: true },
      { id: 'vmax', labelFa: 'بیشینه سرعت در شبکه حلقوی', labelEn: 'Peak Network Velocity', value: hc.maxVelocityMps, unit: 'm/s', decimals: 2 },
      { id: 'hfPath', labelFa: 'افت هد کل تا گره بحرانی انتهایی F', labelEn: 'Critical Path Head Loss (A→F)', value: hc.totalPathHeadLossM, unit: 'm', decimals: 2, highlight: true },
      { id: 'iter', labelFa: 'تعداد تکرار همگرایی هاردی‌کراس', labelEn: 'Hardy-Cross Iterations', value: hc.iterations, unit: 'تکرار', decimals: 0 },
      { id: 'tcrit', labelFa: 'زمان بحرانی ضربه قوچ (2L/c)', labelEn: 'Critical Closure Time (2L/c)', value: hc.tCritS, unit: 's', decimals: 2 },
      { id: 'dH', labelFa: 'افزایش هد ضربه قوچ ژوکوفسکی (ΔH)', labelEn: 'Joukowsky Surge Head (ΔH)', value: hc.deltaH_surge_m, unit: 'm', decimals: 1, highlight: true },
    ],
    steps: [
      {
        labelFa: `۱. همگرایی شبکه ۲حلقه‌ای هاردی‌کراس در ${hc.iterations} تکرار (باقیمانده بسته شدن حلقه‌ها < 0.001 m)`,
        labelEn: `1. 2-Loop Hardy-Cross Convergence in ${hc.iterations} Iterations (Loop Closure < 0.001 m)`,
        eqLatex: `\\Delta Q = -\\frac{\\sum K Q|Q|^{0.852}}{1.852\\sum K |Q|^{0.852}},\\quad \\sum h_{f,1} = ${hc.loop1ClosureM.toFixed(4)}\\;\\text{m},\\quad \\sum h_{f,2} = ${hc.loop2ClosureM.toFixed(4)}\\;\\text{m}`,
      },
      {
        labelFa: `۲. کنترل ضربه قوچ ژوکوفسکی (${hc.isRapidClosure ? 'بستن سریع' : 'بستن آهسته'})`,
        labelEn: `2. Joukowsky Water Hammer Surge Check (${hc.isRapidClosure ? 'Rapid Closure' : 'Gradual Closure'})`,
        eqLatex: `t_{\\text{crit}} = \\frac{2L}{c} = ${hc.tCritS.toFixed(2)}\\;\\text{s},\\qquad \\Delta H = ${hc.deltaH_surge_m.toFixed(1)}\\;\\text{m}\\;(\\Delta P = ${hc.deltaP_surge_kPa.toFixed(0)}\\;\\text{kPa})`,
      },
    ],
  };
}
