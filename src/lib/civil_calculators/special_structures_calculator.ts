/**
 * Special & Advanced Structures Solver Engine (Faculty 11 — Phase 10)
 * Pure TypeScript analytical engine (no React/DOM dependencies).
 *
 * Units: SI (m, mm, kN, kN·m, MN, MPa, kPa, kg/m³, s).
 * Educational Analysis — Not a substitute for certified bridge/tunnel/offshore code checks.
 */

import type { CalcOutput } from '../mechanics/mechanics_calculators';

import type { SpecialStructuresModeId } from '../../contracts/calculator_modes';
export type { SpecialStructuresModeId };

export interface SpecialStructuresLabInputs {
  // 1. Bridge Girder (AASHTO HL-93 & Girder Distribution)
  L_span_m?: number;
  S_girder_m?: number;
  w_dead_kNm?: number;
  w_lane_kNm?: number;
  P_axle_heavy_kN?: number;
  IM_pct?: number;
  df_moment?: number;
  // 2. Tunnel Rock Mass Q-System & Liner Support
  RQD_pct?: number;
  Jn?: number;
  Jr?: number;
  Ja?: number;
  Jw?: number;
  SRF?: number;
  B_span_m?: number;
  ESR?: number;
  t_liner_mm?: number;
  fc_liner_MPa?: number;
  // 3. Tall Building Wind Drift & P-Delta Stability
  H_bldg_m?: number;
  B_plan_m?: number;
  D_plan_m?: number;
  w_wind_kPa?: number;
  EI_eff_GNm2?: number;
  GA_shear_GN?: number;
  W_gravity_MN?: number;
  // 4. Offshore & Coastal Wave Mechanics (Airy + Morison)
  H_wave_m?: number;
  T_wave_s?: number;
  d_water_m?: number;
  D_pile_m?: number;
  Cd_drag?: number;
  Cm_inertia?: number;
  rho_sea_kgm3?: number;
  // 5. Thin Shells, Domes & Parabolic Cables
  R_dome_m?: number;
  phi_edge_deg?: number;
  t_shell_mm?: number;
  q_surf_kPa?: number;
  E_shell_GPa?: number;
  L_cable_m?: number;
  sag_f_m?: number;
  w_cable_kNm?: number;
  A_cable_mm2?: number;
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

export function calcSpecialStructuresLab(
  mode: SpecialStructuresModeId,
  raw: SpecialStructuresLabInputs
): CalcOutput {
  if (mode === 'bridge_girder') {
    const L = raw.L_span_m ?? 30;
    const S = raw.S_girder_m ?? 2.6;
    const wDead = raw.w_dead_kNm ?? 22.0;
    const wLane = raw.w_lane_kNm ?? 9.3;
    const Pheavy = raw.P_axle_heavy_kN ?? 145;
    const IM = raw.IM_pct ?? 33;
    const df = raw.df_moment ?? 0.72;

    if (
      !allFinite([L, S, wDead, wLane, Pheavy, IM, df]) ||
      L <= 2 ||
      S <= 0.5 ||
      wDead < 0 ||
      wLane < 0 ||
      Pheavy <= 0 ||
      IM < 0 ||
      df <= 0 ||
      df > 2.0
    ) {
      return invalid(
        'طول دهانه (> 2m)، فاصله شاه‌تیرها، بار محوری مثبت و ضریب توزیع بین ۰ تا ۲ الزامی است.',
        'Valid bridge span (> 2 m), girder spacing, positive axle load, and distribution factor (0–2) required.'
      );
    }

    // HL-93 proportionate truck axles: 0.241*Pheavy (~35 kN), Pheavy (145 kN), Pheavy (145 kN) at 4.3 m + 4.3 m spacing
    const Pfront = (35 / 145) * Pheavy;
    const Ptot = Pfront + 2 * Pheavy;
    // Maximum single-span HL-93 truck moment across valid 1-, 2-, and 3-axle on-span configurations
    const M_single = (Pheavy * L) / 4;
    let M_truck = M_single;

    // 2 heavy axles (145 + 145 kN) spaced 4.3 m apart: critical axle at xMid2 = L/2 - 4.3/4
    const xMid2 = L / 2 - 4.3 / 4;
    if (xMid2 > 0 && xMid2 + 4.3 <= L) {
      const M_two = ((2 * Pheavy * (L - (xMid2 + 4.3 / 2))) / L) * xMid2;
      if (M_two > M_truck) M_truck = M_two;
    }

    // 3 axles (35 + 145 + 145 kN) at 4.3 m + 4.3 m spacing: resultant offset dMid toward rear heavy axle
    const dMid = (4.3 * (Pheavy - Pfront)) / Ptot; // offset of resultant from middle axle (~0.715 m)
    const xMiddleFromLeft = L / 2 - dMid / 2;
    if (xMiddleFromLeft >= 4.3 && xMiddleFromLeft + 4.3 <= L) {
      const xR = L / 2 + dMid / 2; // distance of resultant from LEFT support
      const R_left = (Ptot * (L - xR)) / L;
      const M_three = R_left * xMiddleFromLeft - Pfront * 4.3;
      if (M_three > M_truck) M_truck = M_three;
    }

    const M_lane = (wLane * L * L) / 8;
    const M_LL_IM_lane = M_truck * (1 + IM / 100) + M_lane;
    const M_LL_girder = df * M_LL_IM_lane;
    const M_DC_girder = (wDead * L * L) / 8;
    const Mu_girder = 1.25 * M_DC_girder + 1.75 * M_LL_girder;
    const V_dead_end = (wDead * L) / 2;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (S > 4.2) {
      warningsFa.push('فاصله شاه‌تیرها بیش از ۴.۲ متر است؛ برای عرشه بتنی پیش‌تنیدگی عرضی یا دیافراگم میانی بررسی شود.');
      warningsEn.push('Girder spacing exceeds 4.2 m; verify deck overhang/transverse slab capacity.');
    }
    if (L < 11.74) {
      warningsFa.push('در دهانه‌های کوتاه‌تر از ~۱۱.۷ متر، بار تاندم ۲محوره (۱۱۰+۱۱۰ kN با فاصله ۱.۲ متر) از کامیون ۳محوره بحرانی‌تر است؛ این حالت تنها کامیون ۳محوره را محاسبه می‌کند.');
      warningsEn.push('For simple spans under ~11.7 m, the 2-axle Design Tandem (110+110 kN @ 1.2 m) governs over the 3-axle truck; this mode evaluates the 3-axle truck only.');
    }

    return {
      ok: true,
      results: [
        { id: 'm_truck', labelFa: 'بیشینه لنگر کامیون طراحی تک‌خط', labelEn: 'Unfactored Single-Lane Truck Moment', value: M_truck, unit: 'kN·m', decimals: 1 },
        { id: 'm_ll_im', labelFa: 'لنگر زنده + ضربه در هر شاه‌تیر (DF·M_LL+IM)', labelEn: 'Girder Live + Impact Moment (DF·M_LL+IM)', value: M_LL_girder, unit: 'kN·m', decimals: 1, highlight: true },
        { id: 'm_dc', labelFa: 'لنگر بار مرده روی یک شاه‌تیر (M_DC)', labelEn: 'Girder Dead Load Moment (M_DC)', value: M_DC_girder, unit: 'kN·m', decimals: 1 },
        { id: 'm_u', labelFa: 'لنگر خمشی طراحی نهایی Strength I (M_u)', labelEn: 'Factored Strength I Moment (M_u)', value: Mu_girder, unit: 'kN·m', decimals: 1, highlight: true },
        { id: 'v_dc', labelFa: 'برش تکیه‌گاهی بار مرده شاه‌تیر', labelEn: 'Girder Dead-Load End Shear', value: V_dead_end, unit: 'kN', decimals: 1 },
      ],
      steps: [
        {
          labelFa: '۱. بیشینه لنگر مطلق کامیون HL-93 روی دهانه ساده',
          labelEn: '1. Absolute Maximum HL-93 Truck Moment on Simple Span',
          eqLatex: `M_{\\text{truck}} = ${M_truck.toFixed(1)}\\;\\text{kN}\\cdot\\text{m},\\qquad M_{\\text{lane}} = \\frac{${wLane.toFixed(1)}(${L.toFixed(1)})^2}{8} = ${M_lane.toFixed(1)}\\;\\text{kN}\\cdot\\text{m}`,
        },
        {
          labelFa: '۲. اعمال ضریب ضربه دینامیکی (IM) و توزیع عرضی (DF)',
          labelEn: '2. Dynamic Load Allowance (IM) & Lateral Distribution Factor (DF)',
          eqLatex: `M_{\\text{LL+IM,girder}} = ${df.toFixed(2)}\\left[${M_truck.toFixed(1)}\\left(1 + ${IM / 100}\\right) + ${M_lane.toFixed(1)}\\right] = ${M_LL_girder.toFixed(1)}\\;\\text{kN}\\cdot\\text{m}`,
        },
        {
          labelFa: '۳. ترکیب بار Strength I (AASHTO LRFD)',
          labelEn: '3. AASHTO LRFD Strength I Factored Design Moment',
          eqLatex: `M_u = 1.25(${M_DC_girder.toFixed(1)}) + 1.75(${M_LL_girder.toFixed(1)}) = ${Mu_girder.toFixed(1)}\\;\\text{kN}\\cdot\\text{m}`,
        },
      ],
      warningsFa,
      warningsEn,
    };
  }

  if (mode === 'tunnel_rock_support') {
    const rqd = raw.RQD_pct ?? 72;
    const jn = raw.Jn ?? 9;
    const jr = raw.Jr ?? 2.0;
    const ja = raw.Ja ?? 2.0;
    const jw = raw.Jw ?? 0.66;
    const srf = raw.SRF ?? 2.5;
    const B = raw.B_span_m ?? 10.5;
    const esr = raw.ESR ?? 1.0;
    const tLinerMm = raw.t_liner_mm ?? 250;
    const fcLiner = raw.fc_liner_MPa ?? 30;

    if (
      !allFinite([rqd, jn, jr, ja, jw, srf, B, esr, tLinerMm, fcLiner]) ||
      rqd <= 0 ||
      rqd > 100 ||
      jn <= 0 ||
      jr <= 0 ||
      ja <= 0 ||
      jw <= 0 ||
      srf <= 0 ||
      B <= 0 ||
      esr <= 0 ||
      tLinerMm <= 0 ||
      fcLiner <= 0
    ) {
      return invalid(
        'تمامی شاخص‌های طبقه‌بندی بارتون (RQD ≤ 100، پارامترهای مثبت)، دهانه تونل و ضخامت آستر باید معتبر باشند.',
        'Valid Q-system parameters (0 < RQD <= 100, positive Jn/Jr/Ja/Jw/SRF), span B, and liner dimensions required.'
      );
    }

    const Q = (rqd / jn) * (jr / ja) * (jw / srf);
    const De = B / esr;
    // Barton et al. (1974) roof support pressure: P_roof (kg/cm²) = (2 * Jn^0.5 * Q^(-1/3)) / (3 * Jr)
    const pRoof_kgcm2 = (2 * Math.sqrt(jn) * Math.pow(Q, -1 / 3)) / (3 * jr);
    const pRoof_kPa = pRoof_kgcm2 * 98.0665;
    const T_hoop_kNm = pRoof_kPa * (B / 2);
    const tLinerM = tLinerMm / 1000;
    const sigmaLiner_MPa = T_hoop_kNm / (1000 * tLinerM);
    const FS_liner = (0.85 * fcLiner) / sigmaLiner_MPa;

    let qClassEn = 'Fair Rock';
    if (Q >= 40) qClassEn = 'Very Good to Extremely Good';
    else if (Q >= 10) qClassEn = 'Good Rock';
    else if (Q >= 4) qClassEn = 'Fair Rock';
    else if (Q >= 1) qClassEn = 'Poor Rock';
    else qClassEn = 'Very / Extremely Poor Rock';

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (Q < 1.0) {
      warningsFa.push('کیفیت توده سنگ ضعیف است ($Q < 1$)؛ اجرای شاتکریت الیافی، قاب فولادی مشبک و راک‌بولت سیستماتیک بلافاصله پس از حفاری الزامی است.');
      warningsEn.push('Poor rock mass (Q < 1.0); immediate fiber-reinforced shotcrete, lattice girders, and systematic rock bolting required.');
    }
    if (FS_liner < 1.8) {
      warningsFa.push(`ضریب اطمینان فشاری آستر بتنی (${FS_liner.toFixed(2)}) کمتر از ۱.۸ است؛ ضخامت یا رده بتن آستر را افزایش دهید.`);
      warningsEn.push(`Liner compressive safety factor (${FS_liner.toFixed(2)}) is below 1.8; thicken liner or increase f′c.`);
    }

    return {
      ok: true,
      results: [
        { id: 'q_val', labelFa: `شاخص کیفیت توده سنگ بارتون (Q · ${qClassEn})`, labelEn: `Barton Rock Mass Quality (Q · ${qClassEn})`, value: Q, unit: '—', decimals: 2, highlight: true },
        { id: 'de', labelFa: 'بعد معادل دهانه تونل (D_e = B/ESR)', labelEn: 'Equivalent Excavation Dimension (D_e)', value: De, unit: 'm', decimals: 2 },
        { id: 'p_roof', labelFa: 'فشار سنگ تخمینی سقف روی نگهداری (P_roof)', labelEn: 'Estimated Roof Support Pressure (P_roof)', value: pRoof_kPa, unit: 'kPa', decimals: 1, highlight: true },
        { id: 't_hoop', labelFa: 'نیروی فشاری حلقوی در آستر (T_hoop)', labelEn: 'Circular Liner Hoop Thrust (T_hoop)', value: T_hoop_kNm, unit: 'kN/m', decimals: 1 },
        { id: 'sigma_l', labelFa: 'تنش فشاری آستر شاتکریت/بتنی', labelEn: 'Liner Compressive Stress', value: sigmaLiner_MPa, unit: 'MPa', decimals: 2 },
        { id: 'fs_l', labelFa: 'ضریب اطمینان فشاری آستر بتنی', labelEn: 'Liner Compressive Safety Factor', value: FS_liner, unit: 'FS', decimals: 2 },
      ],
      steps: [
        {
          labelFa: '۱. محاسبه شاخص Q توده سنگ (Barton, 1974)',
          labelEn: '1. Barton Q-System Rock Mass Classification',
          eqLatex: `Q = \\left(\\frac{${rqd}}{${jn}}\\right)\\left(\\frac{${jr}}{${ja}}\\right)\\left(\\frac{${jw}}{${srf}}\\right) = ${Q.toFixed(2)},\\qquad D_e = \\frac{${B.toFixed(1)}}{${esr.toFixed(2)}} = ${De.toFixed(2)}\\;\\text{m}`,
        },
        {
          labelFa: '۲. تخمین فشار نگهداری سقف و نیروی حلقوی آستر',
          labelEn: '2. Support Roof Pressure & Ring Hoop Thrust',
          eqLatex: `P_{\\text{roof}} = \\frac{2\\sqrt{${jn}}\\,Q^{-1/3}}{3(${jr})}\\times 98.07 = ${pRoof_kPa.toFixed(1)}\\;\\text{kPa},\\qquad T_{\\text{hoop}} = P_{\\text{roof}}\\left(\\frac{B}{2}\\right) = ${T_hoop_kNm.toFixed(1)}\\;\\text{kN/m}`,
        },
        {
          labelFa: '۳. کنترل تنش و ضریب اطمینان آستر بتنی',
          labelEn: '3. Liner Compressive Stress & Safety Factor Check',
          eqLatex: `\\sigma_{\\text{liner}} = \\frac{${T_hoop_kNm.toFixed(1)}}{1000(${tLinerM.toFixed(3)})} = ${sigmaLiner_MPa.toFixed(2)}\\;\\text{MPa},\\qquad FS = \\frac{0.85(${fcLiner})}{${sigmaLiner_MPa.toFixed(2)}} = ${FS_liner.toFixed(2)}`,
        },
      ],
      warningsFa,
      warningsEn,
    };
  }

  if (mode === 'tall_building_wind') {
    const H = raw.H_bldg_m ?? 160;
    const B = raw.B_plan_m ?? 32;
    const D = raw.D_plan_m ?? 28;
    const wWind = raw.w_wind_kPa ?? 1.85;
    const EI_GNm2 = raw.EI_eff_GNm2 ?? 18000;
    const GA_GN = raw.GA_shear_GN ?? 8.5;
    const Wgrav_MN = raw.W_gravity_MN ?? 420;

    if (
      !allFinite([H, B, D, wWind, EI_GNm2, GA_GN, Wgrav_MN]) ||
      H <= 5 ||
      B <= 2 ||
      D <= 2 ||
      wWind <= 0 ||
      EI_GNm2 <= 0 ||
      GA_GN <= 0 ||
      Wgrav_MN <= 0
    ) {
      return invalid(
        'ارتفاع برج (> 5m)، ابعاد پلان، فشار باد و سختی‌های خمشی/برشی سازه باید مثبت باشند.',
        'Positive building height (> 5 m), plan dimensions, wind pressure, EI, GA, and gravity weight required.'
      );
    }

    const wLine_MNm = (wWind * D) / 1000; // kPa * m = kN/m -> /1000 = MN/m
    const Vbase_MN = wLine_MNm * H;
    const Mot_MNm = 0.5 * wLine_MNm * H * H;
    const deltaFlex_m = (wLine_MNm * Math.pow(H, 4)) / (8 * (EI_GNm2 * 1000)); // GN*m2 = 1000 MN*m2
    const deltaShear_m = (wLine_MNm * H * H) / (2 * (GA_GN * 1000)); // GN = 1000 MN
    const deltaTop_mm = (deltaFlex_m + deltaShear_m) * 1000;
    const driftRatioInv = H / (deltaTop_mm / 1000);
    const thetaPdelta = (Wgrav_MN * (deltaTop_mm / 1000)) / (Vbase_MN * H);
    const B2 = thetaPdelta < 0.99 ? 1 / (1 - thetaPdelta) : 99;
    const aspectRatio = H / B;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (driftRatioInv < 500) {
      warningsFa.push(`نسبت تغییرمکان بام (H/${driftRatioInv.toFixed(0)}) از معیار رایج آسایش باد H/500 بزرگ‌تر است؛ سیستم کمربند خرپایی (Outrigger) یا ضخامت لوله پیرامونی را تقویت کنید.`);
      warningsEn.push(`Top drift (H/${driftRatioInv.toFixed(0)}) exceeds typical H/500 serviceability limit; add outriggers or stiffen core/tube.`);
    }
    if (thetaPdelta > 0.1) {
      warningsFa.push(`ضریب پایداری P-Delta برابر ${thetaPdelta.toFixed(3)} (> 0.10) است؛ اثرات مرتبه دوم و کمانش کلی برج حاکم است.`);
      warningsEn.push(`Stability coefficient θ = ${thetaPdelta.toFixed(3)} exceeds 0.10; second-order P-Delta effects are significant.`);
    }

    return {
      ok: true,
      results: [
        { id: 'v_base', labelFa: 'برش پایه باد (V_base)', labelEn: 'Base Wind Shear (V_base)', value: Vbase_MN * 1000, unit: 'kN', decimals: 0 },
        { id: 'm_ot', labelFa: 'لنگر واژگونی پایه (M_OT)', labelEn: 'Base Overturning Moment (M_OT)', value: Mot_MNm, unit: 'MN·m', decimals: 1 },
        { id: 'delta_top', labelFa: 'خیز کل بام تحت باد (خمشی + برشی)', labelEn: 'Total Roof Wind Drift (Flex + Shear)', value: deltaTop_mm, unit: 'mm', decimals: 1, highlight: true },
        { id: 'drift_inv', labelFa: 'مخرج نسبت خیز بام (H / Δ_top)', labelEn: 'Drift Ratio Denominator (H / Δ)', value: driftRatioInv, unit: 'H/x', decimals: 0, highlight: true },
        { id: 'theta_pd', labelFa: 'شاخص پایداری P-Delta (θ) / ضریب B2', labelEn: 'P-Delta Stability Index (θ)', value: thetaPdelta, unit: '—', decimals: 4 },
        { id: 'b2', labelFa: 'ضریب بزرگنمایی مرتبه دوم (B2)', labelEn: 'Second-Order Amplification (B2)', value: B2, unit: '—', decimals: 3 },
      ],
      steps: [
        {
          labelFa: `۱. برش پایه و لنگر واژگونی معادل باد (H/B = ${aspectRatio.toFixed(2)})`,
          labelEn: `1. Resultant Wind Base Shear & Overturning Moment (H/B = ${aspectRatio.toFixed(2)})`,
          eqLatex: `w = ${wWind.toFixed(2)}\\times ${D.toFixed(1)}\\times 10^{-3} = ${wLine_MNm.toFixed(4)}\\;\\text{MN/m},\\qquad V = ${Vbase_MN.toFixed(2)}\\;\\text{MN},\\quad M_{\\text{OT}} = ${Mot_MNm.toFixed(1)}\\;\\text{MN}\\cdot\\text{m}`,
        },
        {
          labelFa: '۲. تحلیل تغییرمکان جانبی خمشی + برشی سازه بلند',
          labelEn: '2. Coupled Cantilever Flexural + Shear Racking Roof Drift',
          eqLatex: `\\Delta_{\\text{top}} = \\frac{wH^4}{8EI_{\\text{eff}}} + \\frac{wH^2}{2GA_{\\text{shear}}} = ${(deltaFlex_m * 1000).toFixed(1)} + ${(deltaShear_m * 1000).toFixed(1)} = ${deltaTop_mm.toFixed(1)}\\;\\text{mm}\\;\\left(\\frac{H}{${driftRatioInv.toFixed(0)}}\\right)`,
        },
        {
          labelFa: '۳. کنترل پایداری مرتبه دوم P-Delta',
          labelEn: '3. Second-Order P-Delta Stability & Amplification Factor',
          eqLatex: `\\theta = \\frac{W_{\\text{grav}}\\,\\Delta_{\\text{top}}}{V_{\\text{base}}\\,H} = ${thetaPdelta.toFixed(4)},\\qquad B_2 = \\frac{1}{1 - \\theta} = ${B2.toFixed(3)}`,
        },
      ],
      warningsFa,
      warningsEn,
    };
  }

  if (mode === 'offshore_coastal') {
    const Hw = raw.H_wave_m ?? 4.5;
    const Tw = raw.T_wave_s ?? 9.0;
    const d = raw.d_water_m ?? 18.0;
    const Dpile = raw.D_pile_m ?? 1.4;
    const Cd = raw.Cd_drag ?? 1.05;
    const Cm = raw.Cm_inertia ?? 2.0;
    const rho = raw.rho_sea_kgm3 ?? 1025;

    if (
      !allFinite([Hw, Tw, d, Dpile, Cd, Cm, rho]) ||
      Hw <= 0 ||
      Tw <= 0.5 ||
      d <= 0.5 ||
      Dpile <= 0.05 ||
      Cd < 0 ||
      Cm < 0 ||
      rho <= 0
    ) {
      return invalid(
        'ارتفاع موج، پریود (> 0.5s)، عمق آب، قطر شمع و ضرایب هیدرودینامیکی باید معتبر باشند.',
        'Positive wave height, period (> 0.5 s), water depth, pile diameter, and density required.'
      );
    }

    // Solve Airy linear wave dispersion: omega^2 = g * k * tanh(k * d)
    const omega = (2 * Math.PI) / Tw;
    let k = (omega * omega) / G; // deep-water initial guess
    for (let iter = 0; iter < 30; iter++) {
      const th = Math.tanh(k * d);
      const sech2 = 1 - th * th;
      const f = G * k * th - omega * omega;
      const dfdk = G * (th + k * d * sech2);
      k = Math.max(1e-6, k - f / dfdk);
    }
    const Lwave = (2 * Math.PI) / k;
    const cWave = Lwave / Tw;
    const kd = k * d;
    const cothKd = 1 / Math.tanh(kd);
    const uMax = ((Math.PI * Hw) / Tw) * cothKd;
    const aMax = ((2 * Math.PI * Math.PI * Hw) / (Tw * Tw)) * cothKd;
    const KC = (uMax * Tw) / Dpile;

    // Peak surface intensity (kN/m)
    const fD_surf_kNm = (0.5 * rho * Cd * Dpile * uMax * uMax) / 1000;
    const A_pile = (Math.PI * Dpile * Dpile) / 4;
    const fI_surf_kNm = (rho * Cm * A_pile * aMax) / 1000;

    // Exact overflow-free depth-integrated total Morison force over z in [-d, 0]:
    // (2kd + sinh(2kd)) / sinh^2(kd) = 2*coth(kd) + 2*kd / sinh^2(kd)
    // and sinh(kd) / sinh(kd) = 1 identically in inertia integral
    const dragDepthFactor =
      2 * cothKd + (kd < 150 ? (2 * kd) / (Math.sinh(kd) * Math.sinh(kd)) : 0);
    const kD_coeff =
      (0.5 * rho * Cd * Dpile * Math.pow((Math.PI * Hw) / Tw, 2) * dragDepthFactor) / (4 * k) / 1000;
    const kI_coeff =
      (rho * Cm * A_pile * ((2 * Math.PI * Math.PI * Hw) / (Tw * Tw))) / k / 1000;

    // Max over phase theta in [0, pi/2] of F(theta) = kD*cos(theta)^2 + kI*sin(theta)
    let F_total_max_kN = Math.max(kD_coeff, kI_coeff);
    for (let step = 0; step <= 180; step++) {
      const th = (step * Math.PI) / 360;
      const fval = kD_coeff * Math.cos(th) * Math.cos(th) + kI_coeff * Math.sin(th);
      if (fval > F_total_max_kN) F_total_max_kN = fval;
    }

    const regimeEn = d / Lwave >= 0.5 ? 'Deep Water' : d / Lwave <= 0.05 ? 'Shallow Water' : 'Intermediate Depth';
    const H_break_approx = 0.78 * d;
    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (Hw >= H_break_approx) {
      warningsFa.push(`ارتفاع موج (${Hw.toFixed(1)} m) از حد شکست موج عمق کم (${H_break_approx.toFixed(1)} m) فراتر رفته است؛ امواج شکسته نیروی ضربه‌ای اضافی ایجاد می‌کنند.`);
      warningsEn.push(`Wave height (${Hw.toFixed(1)} m) exceeds depth-limited breaking wave height (~${H_break_approx.toFixed(1)} m).`);
    }

    return {
      ok: true,
      results: [
        { id: 'l_wave', labelFa: `طول موج خطی (${regimeEn})`, labelEn: `Linear Wavelength (${regimeEn})`, value: Lwave, unit: 'm', decimals: 2 },
        { id: 'u_max', labelFa: 'بیشینه سرعت مداری افقی در تراز آب', labelEn: 'Max Orbital Horizontal Velocity (z=0)', value: uMax, unit: 'm/s', decimals: 2 },
        { id: 'fd_surf', labelFa: 'شدت بیشینه نیروی پسار سطح (f_D,max)', labelEn: 'Peak Drag Intensity at SWL (f_D)', value: fD_surf_kNm, unit: 'kN/m', decimals: 2 },
        { id: 'fi_surf', labelFa: 'شدت بیشینه نیروی لختی سطح (f_I,max)', labelEn: 'Peak Inertia Intensity at SWL (f_I)', value: fI_surf_kNm, unit: 'kN/m', decimals: 2 },
        { id: 'f_tot', labelFa: 'کل نیروی افقی هم‌فاز موریسون روی شمع', labelEn: 'Peak Total Morison Force on Pile', value: F_total_max_kN, unit: 'kN', decimals: 1, highlight: true },
        { id: 'kc', labelFa: 'عدد کولگان–کارپنتر (KC = u_max·T/D)', labelEn: 'Keulegan-Carpenter Number (KC)', value: KC, unit: '—', decimals: 1 },
      ],
      steps: [
        {
          labelFa: `۱. حل عددی رابطه پراکندگی موج خطی (d/L = ${(d / Lwave).toFixed(3)})`,
          labelEn: `1. Airy Linear Wave Dispersion Solution (d/L = ${(d / Lwave).toFixed(3)})`,
          eqLatex: `\\omega^2 = gk\\tanh(kd) \\implies L = \\frac{2\\pi}{k} = ${Lwave.toFixed(2)}\\;\\text{m},\\qquad c = \\frac{L}{T} = ${cWave.toFixed(2)}\\;\\text{m/s}`,
        },
        {
          labelFa: '۲. سینماتیک ذرات آب و مؤلفه‌های موریسون در تراز آب',
          labelEn: '2. Surface Kinematics & Morison Drag/Inertia Components',
          eqLatex: `u_{\\max} = ${uMax.toFixed(2)}\\;\\text{m/s},\\quad a_{\\max} = ${aMax.toFixed(2)}\\;\\text{m/s}^2,\\qquad f_{D,\\max}=${fD_surf_kNm.toFixed(2)},\\;f_{I,\\max}=${fI_surf_kNm.toFixed(2)}\\;\\text{kN/m}`,
        },
        {
          labelFa: '۳. انتگرال عمقی نیروی کل موریسون در ارتفاع مستغرق شمع',
          labelEn: '3. Depth-Integrated Maximum Pile Horizontal Force',
          eqLatex: `F_{\\text{max}} = \\max_{\\theta}\\left(${kD_coeff.toFixed(1)}\\cos^2\\theta + ${kI_coeff.toFixed(1)}\\sin\\theta\\right) = ${F_total_max_kN.toFixed(1)}\\;\\text{kN}`,
        },
      ],
      warningsFa,
      warningsEn,
    };
  }

  if (mode === 'shell_cable_spatial') {
  // 5. Thin Shells, Domes & Suspended Parabolic Cables
  const R = raw.R_dome_m ?? 28;
  const phiDeg = raw.phi_edge_deg ?? 38;
  const tShellMm = raw.t_shell_mm ?? 120;
  const qSurf = raw.q_surf_kPa ?? 4.5;
  const EshellGPa = raw.E_shell_GPa ?? 28;
  const Lcab = raw.L_cable_m ?? 80;
  const sagF = raw.sag_f_m ?? 7.5;
  const wCab = raw.w_cable_kNm ?? 18.0;
  const AcabMm2 = raw.A_cable_mm2 ?? 2400;

  if (
    !allFinite([R, phiDeg, tShellMm, qSurf, EshellGPa, Lcab, sagF, wCab, AcabMm2]) ||
    R <= 1 ||
    phiDeg <= 1 ||
    phiDeg > 89 ||
    tShellMm <= 10 ||
    qSurf <= 0 ||
    EshellGPa <= 0 ||
    Lcab <= 2 ||
    sagF <= 0.2 ||
    wCab <= 0 ||
    AcabMm2 <= 10
  ) {
    return invalid(
      'شعاع گنبد، زاویه حاشیه (۱ تا ۸۹ درجه)، ضخامت پوسته، دهانه و خیز کابل باید مثبت و معتبر باشند.',
      'Valid dome radius, opening angle (1–89 deg), thickness, cable span, and positive sag required.'
    );
  }

  const phiRad = (phiDeg * Math.PI) / 180;
  const cosPhi = Math.cos(phiRad);
  const sinPhi = Math.sin(phiRad);
  // Uniform gravity pressure q per unit surface area on spherical dome:
  const N_phi_kNm = (-qSurf * R) / (1 + cosPhi); // negative = compression
  const N_theta_kNm = -qSurf * R * (cosPhi - 1 / (1 + cosPhi));
  const sigma_phi_MPa = Math.abs(N_phi_kNm) / tShellMm; // kN/m / mm = N/mm2 = MPa
  const T_ring_kN = Math.abs(N_phi_kNm) * R * sinPhi * cosPhi;
  // Knockdown shell buckling ~ 0.25 * E * (t/R)^2 (in kPa)
  const tM = tShellMm / 1000;
  const q_cr_kPa = 0.25 * (EshellGPa * 1e6) * Math.pow(tM / R, 2);
  const fs_buckling = q_cr_kPa / qSurf;

  // Parabolic cable
  const H_cab_kN = (wCab * Lcab * Lcab) / (8 * sagF);
  const T_cab_max_kN = H_cab_kN * Math.sqrt(1 + Math.pow((4 * sagF) / Lcab, 2));
  const sigma_cab_MPa = (T_cab_max_kN * 1000) / AcabMm2;
  const L_arc_m = Lcab * (1 + (8 / 3) * Math.pow(sagF / Lcab, 2));

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (phiDeg > 51.82) {
    warningsFa.push('زاویه گنبد از ۵۱.۸۲ درجه بیشتر است؛ در ناحیه پایینی گنبد تنش حلقوی ($N_\\theta$) از فشار به کشش تغییر علامت می‌دهد و آرماتور یا رینگ کششی ضروری است.');
    warningsEn.push('Dome angle exceeds 51.82 deg; hoop membrane force turns tensile near base, requiring circumferential reinforcement.');
  }
  if (fs_buckling < 4.0) {
    warningsFa.push(`ضریب اطمینان کمانش پوسته (${fs_buckling.toFixed(1)}) از حداقل پیشنهادی ۴.۰ کمتر است؛ ضخامت پوسته یا دنده‌ها را افزایش دهید.`);
    warningsEn.push(`Shell buckling factor (${fs_buckling.toFixed(1)}) is below recommended 4.0 for imperfection-sensitive domes.`);
  }

  return {
    ok: true,
    results: [
      { id: 'n_phi', labelFa: 'تنش/نیروی نصف‌النهاری لبه گنبد (N_φ)', labelEn: 'Dome Edge Meridional Thrust (N_φ)', value: Math.abs(N_phi_kNm), unit: 'kN/m', decimals: 1, highlight: true },
      { id: 't_ring', labelFa: 'نیروی کششی رینگ محیطی پای گنبد (T_ring)', labelEn: 'Base Ring-Beam Hoop Tension (T_ring)', value: T_ring_kN, unit: 'kN', decimals: 1 },
      { id: 'q_cr', labelFa: 'فشار بحرانی کمانش پوسته کروی (q_cr)', labelEn: 'Knockdown Shell Buckling Pressure (q_cr)', value: q_cr_kPa, unit: 'kPa', decimals: 1 },
      { id: 'h_cab', labelFa: 'مؤلفه افقی کشش کابل معلق (H)', labelEn: 'Cable Horizontal Tension (H)', value: H_cab_kN, unit: 'kN', decimals: 1 },
      { id: 't_cab', labelFa: 'بیشینه کشش تکیه‌گاهی کابل (T_max)', labelEn: 'Max Cable Support Tension (T_max)', value: T_cab_max_kN, unit: 'kN', decimals: 1, highlight: true },
      { id: 'sig_cab', labelFa: 'تنش محوری کابل / طول قوس', labelEn: 'Cable Axial Stress', value: sigma_cab_MPa, unit: 'MPa', decimals: 1 },
    ],
    steps: [
      {
        labelFa: `۱. تحلیل غشایی پوسته گنبدی کروی (N_θ = ${N_theta_kNm.toFixed(1)} kN/m · σ_φ = ${sigma_phi_MPa.toFixed(2)} MPa)`,
        labelEn: `1. Spherical Dome Membrane Equilibrium (N_θ = ${N_theta_kNm.toFixed(1)} kN/m · σ_φ = ${sigma_phi_MPa.toFixed(2)} MPa)`,
        eqLatex: `N_\\phi = \\frac{-qR}{1+\\cos\\phi} = ${N_phi_kNm.toFixed(1)}\\;\\text{kN/m},\\qquad T_{\\text{ring}} = |N_\\phi|R\\sin\\phi\\cos\\phi = ${T_ring_kN.toFixed(1)}\\;\\text{kN}`,
      },
      {
        labelFa: '۲. کنترل کمانش غیرخطی پوسته جدارنازک با ضریب نقص ۰.۲۵',
        labelEn: '2. Imperfection-Adjusted Thin Shell Buckling Capacity',
        eqLatex: `q_{\\text{cr}} \\approx 0.25\\,E\\left(\\frac{t}{R}\\right)^2 = ${q_cr_kPa.toFixed(1)}\\;\\text{kPa}\\implies FS_{\\text{buck}} = ${fs_buckling.toFixed(1)}`,
      },
      {
        labelFa: '۳. تحلیل کابل سهموی معلق با بار گسترده افقی',
        labelEn: '3. Parabolic Suspended Cable Tension & Arc Length',
        eqLatex: `H = \\frac{wL^2}{8f} = ${H_cab_kN.toFixed(1)}\\;\\text{kN},\\qquad T_{\\max} = H\\sqrt{1 + \\left(\\frac{4f}{L}\\right)^2} = ${T_cab_max_kN.toFixed(1)}\\;\\text{kN},\\qquad L_{\\text{arc}} = ${L_arc_m.toFixed(2)}\\;\\text{m}`,
      },
    ],
    warningsFa,
    warningsEn,
  };
  }

  return invalid(
    `حالت محاسباتی سازه‌های خاص نامعتبر است: ${String(mode)}`,
    `Unknown special structures calculator mode: ${String(mode)}`
  );
}
