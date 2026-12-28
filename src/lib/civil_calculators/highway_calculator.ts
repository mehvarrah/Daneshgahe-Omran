/**
 * Highway & Transportation Engineering Solver Engine (Faculty 4 — Phase 5)
 * Pure TypeScript analytical engine (no React/DOM dependencies).
 *
 * Units: SI (m, cm, km/h, m/s², kPa, MPa, m³/s, veh/hr, veh/km).
 * Educational Analysis — Not a substitute for official AASHTO/HCM/National road design codes.
 */

import type { CalcOutput } from '../mechanics/mechanics_calculators';

import type { HighwayModeId } from '../../contracts/calculator_modes';
export type { HighwayModeId };

export interface HighwayLabInputs {
  // Horizontal Curve & Stage 2 Geometric Controls
  V_kmh?: number;
  e_pct?: number;
  fs?: number;
  R_m?: number;
  Delta_deg?: number;
  laneW_m?: number;
  jerk_mps3?: number;
  // Vertical Curve & SSD
  t_react_s?: number;
  decel_mps2?: number;
  G_grade_pct?: number;
  g1_pct?: number;
  g2_pct?: number;
  // Pavement SN (AASHTO 93 Flexible)
  W18_M?: number;
  ZR?: number;
  S0?: number;
  deltaPSI?: number;
  MR_MPa?: number;
  a1?: number;
  D1_cm?: number;
  a2?: number;
  D2_cm?: number;
  m2?: number;
  a3?: number;
  D3_cm?: number;
  m3?: number;
  P_axle_kN?: number;
  h_rigid_cm?: number;
  k_sub_MPam?: number;
  E_c_GPa?: number;
  // Traffic Flow (Greenshields + HCM Density + Signalized Timing)
  uf_kmh?: number;
  kj_vpkpl?: number;
  k_vpkpl?: number;
  PHF?: number;
  lanes?: number;
  V_hr?: number;
  HV_pct?: number;
  C_cycle_s?: number;
  g_eff_s?: number;
  sat_flow?: number;
  // Earthwork & Drainage
  Ac1_m2?: number;
  Ac2_m2?: number;
  Af1_m2?: number;
  Af2_m2?: number;
  L_st_m?: number;
  f_shrink?: number;
  C_runoff?: number;
  I_mmhr?: number;
  A_ha?: number;
  // Highway Materials & Mix Design Lab (Stage 5)
  mat_Gmb?: number;
  mat_Gmm?: number;
  mat_Gsb?: number;
  mat_Gb?: number;
  mat_Pb_pct?: number;
  mat_pen_dmm?: number;
  mat_TRB_C?: number;
  mat_p25_MPa?: number;
  mat_LA_pct?: number;
  // Transportation Planning & 4-Step Demand Model (Stage 6)
  plan_Pi?: number;
  plan_A1?: number;
  plan_A2?: number;
  plan_t1_min?: number;
  plan_t2_min?: number;
  plan_gamma?: number;
  plan_U_car?: number;
  plan_U_transit?: number;
  plan_Q_od?: number;
  plan_r1_t0?: number;
  plan_r1_cap?: number;
  plan_r2_t0?: number;
  plan_r2_cap?: number;
  // Road Safety Engineering & Crash Analytics (Stage 7)
  saf_L_km?: number;
  saf_AADT?: number;
  saf_years?: number;
  saf_obs_crashes?: number;
  saf_fatal_crashes?: number;
  saf_spf_per_yr?: number;
  saf_k_disp?: number;
  saf_cmf_counter?: number;
  saf_v_kmh?: number;
  saf_lane_w?: number;
  // Highway Hydrology, Roadside Ditch & Culvert Hydraulics (Stage 8)
  drn_A_ha?: number;
  drn_C_rational?: number;
  drn_I_mmhr?: number;
  drn_L_basin_m?: number;
  drn_S_basin_pct?: number;
  drn_CN?: number;
  drn_P24_mm?: number;
  drn_ditch_b_m?: number;
  drn_ditch_y_m?: number;
  drn_S0_pct?: number;
  drn_n_ditch?: number;
  drn_culv_D_m?: number;
  // Highway Construction, Mass Haul, Equipment Fleet, PCI & LCCA (Stage 9)
  con_Ac1_m2?: number;
  con_Ac2_m2?: number;
  con_Af1_m2?: number;
  con_Af2_m2?: number;
  con_L_st_m?: number;
  con_swell_pct?: number;
  con_shrink_pct?: number;
  con_haul_dist_m?: number;
  con_free_haul_m?: number;
  con_truck_cap_m3?: number;
  con_cycle_min?: number;
  con_exc_m3hr?: number;
  con_pci_now?: number;
  con_lcca_cap_k?: number;
  con_lcca_rate_pct?: number;
  con_lcca_life_yr?: number;
  // Public Transit, BRT, Railway Engineering & ITS (Stage 10)
  trn_demand_pphpd?: number;
  trn_veh_cap?: number;
  trn_load_factor?: number;
  trn_cycle_min?: number;
  trn_berths?: number;
  trn_dwell_s?: number;
  trn_gC_ratio?: number;
  trn_rail_v_kmh?: number;
  trn_rail_r_m?: number;
  trn_gauge_mm?: number;
  trn_rail_cant_mm?: number;
  trn_v2x_pen_pct?: number;
  trn_base_cap_vphpl?: number;
  // Transport Economics CBA, Traffic Noise, Green RAP & Climate Resilience (Stage 11)
  eco_capex_m?: number;
  eco_om_m_yr?: number;
  eco_aadt?: number;
  eco_tt_save_min?: number;
  eco_vott_hr?: number;
  eco_crash_red_yr?: number;
  eco_crash_cost_k?: number;
  eco_rate_pct?: number;
  eco_life_yr?: number;
  eco_noise_src_db?: number;
  eco_dist_m?: number;
  eco_barrier_atten_db?: number;
  eco_rap_pct?: number;
  eco_flood_return_yr?: number;
}

const G_GRAVITY = 9.81;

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

export function calcHighwayLab(mode: HighwayModeId, raw: HighwayLabInputs): CalcOutput {
  if (mode === 'horizontal_curve') {
    const V = raw.V_kmh ?? 90;
    const e_pct = raw.e_pct ?? 6.0;
    const fs = raw.fs ?? 0.12;
    const R = raw.R_m ?? 360;
    const Delta = raw.Delta_deg ?? 36;
    const laneW = raw.laneW_m ?? 3.65;
    const jerkC = raw.jerk_mps3 ?? 0.6;

    if (!allFinite([V, e_pct, fs, R, Delta, laneW, jerkC])) {
      return invalid('ورودی نامعتبر: مقادیر عددی قوس افقی را بررسی کنید.', 'Invalid numeric input for horizontal curve.');
    }
    if (
      V <= 0 ||
      R <= 0 ||
      fs <= 0 ||
      e_pct < 0 ||
      e_pct > 12 ||
      Delta <= 0 ||
      Delta >= 179 ||
      laneW <= 2.0 ||
      laneW > 6.0 ||
      jerkC <= 0.1 ||
      jerkC > 2.0
    ) {
      return invalid(
        'سرعت طرح و شعاع قوس > 0، ضریب اصطکاک جانبی > 0، دوربرگرد e بین ۰ تا ۱۲٪، زاویه انحراف بین ۰ تا ۱۷۹ درجه، عرض خط ۲ تا ۶ متر و نرخ تکانه C بین ۰.۱ تا ۲ m/s³ باشند.',
        'Valid ranges: V>0, R>0, fs>0, e in [0,12]%, Delta in (0,179)°, laneW in (2,6] m, C in (0.1,2.0] m/s³.'
      );
    }

    const e = e_pct / 100;
    const R_min = (V * V) / (127 * (e + fs));
    const ef_req = (V * V) / (127 * R);
    const f_mobilized = ef_req - e;
    const deltaRad = (Delta * Math.PI) / 180;
    const halfRad = deltaRad / 2;

    const T = R * Math.tan(halfRad);
    const Lc = R * deltaRad;
    const E = R * (1 / Math.cos(halfRad) - 1);
    const M = R * (1 - Math.cos(halfRad));
    const C = 2 * R * Math.sin(halfRad);

    // Stage 2 Clothoid spiral & Superelevation runoff + Horizontal Sightline Offset
    const Ls_spiral = (V * V * V) / (46.656 * jerkC * R);
    const p_shift = (Ls_spiral * Ls_spiral) / (24 * R);
    // Relative edge slope (%) interpolated from AASHTO Green Book guideline (~0.70% @ 40 km/h -> 0.35% @ 130 km/h)
    const relSlopePct = Math.max(0.35, Math.min(0.75, 0.88 - 0.004 * V));
    const Lr_runoff = (laneW * e_pct) / relSlopePct;
    const ssdEst = 0.278 * V * 2.5 + (V * V) / (254 * (3.4 / G_GRAVITY));
    const hsoAngleDeg = Math.min(89, (28.65 * Math.min(ssdEst, Lc)) / R);
    const HSO_M = R * (1 - Math.cos((hsoAngleDeg * Math.PI) / 180));

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (R < R_min) {
      warningsFa.push(
        `هشدار ایمنی هندسی: شعاع انتخابی R=${R.toFixed(1)} m کوچک‌تر از حداقل شعاع مجاز R_min=${R_min.toFixed(1)} m است (فراتر از اصطکاک جانبی مجاز).`
      );
      warningsEn.push(
        `Geometric safety alert: Selected radius R=${R.toFixed(1)} m is smaller than minimum radius R_min=${R_min.toFixed(1)} m.`
      );
    }
    if (f_mobilized < 0) {
      warningsFa.push('در این شعاع و سرعت، دوربرگرد e به‌تنهایی نیروی گریز از مرکز را خنثی کرده و اصطکاک به سمت داخل قوس عمل می‌کند.');
      warningsEn.push('At this radius and speed, superelevation alone balances centrifugal force (negative mobilized side friction).');
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'R_min', labelFa: 'حداقل شعاع مجاز قوس (R_min)', labelEn: 'Minimum Curve Radius R_min', value: R_min, unit: 'm', decimals: 1, highlight: true },
        { id: 'f_mob', labelFa: 'اصطکاک جانبی مصرفی (f_req)', labelEn: 'Mobilized Side Friction f_req', value: f_mobilized, unit: '', decimals: 3 },
        { id: 'T', labelFa: 'طول مماس قوس (T)', labelEn: 'Tangent Length T', value: T, unit: 'm', decimals: 2, highlight: true },
        { id: 'Lc', labelFa: 'طول قوس دایره‌ای (L_c)', labelEn: 'Circular Curve Length L_c', value: Lc, unit: 'm', decimals: 2, highlight: true },
        { id: 'C', labelFa: 'طول وتر طویل (C)', labelEn: 'Long Chord C', value: C, unit: 'm', decimals: 2 },
        { id: 'E', labelFa: 'فاصله خارجی از رأس (E)', labelEn: 'External Distance E', value: E, unit: 'm', decimals: 2 },
        { id: 'M', labelFa: 'سهم میانی قوس (M)', labelEn: 'Middle Ordinate M', value: M, unit: 'm', decimals: 2 },
        { id: 'Ls_spiral', labelFa: 'طول قوس انتقالی کلوتوئید (L_s)', labelEn: 'Clothoid Spiral Length L_s', value: Ls_spiral, unit: 'm', decimals: 1 },
        { id: 'p_shift', labelFa: 'جابه‌جایی شعاعی کلوتوئید (p)', labelEn: 'Spiral Lateral Shift p', value: p_shift, unit: 'm', decimals: 2 },
        { id: 'Lr_runoff', labelFa: 'طول روان‌سازی دوربرگرد تک‌خط (L_r)', labelEn: 'Superelevation Runoff L_r (1-lane)', value: Lr_runoff, unit: 'm', decimals: 1 },
        { id: 'HSO_M', labelFa: 'فاصله خط دید جانبی (HSO)', labelEn: 'Horizontal Sight Offset HSO', value: HSO_M, unit: 'm', decimals: 2 },
      ],
      steps: [
        {
          labelFa: '۱. حداقل شعاع مجاز قوس افقی (رابطه تعادل گریز از مرکز AASHTO)',
          labelEn: '1. Minimum Horizontal Radius (Centrifugal Equilibrium)',
          eqLatex: `R_{\\min} = \\frac{V^2}{127(e + f_s)} = \\frac{${V.toFixed(1)}^2}{127(${e.toFixed(3)} + ${fs.toFixed(3)})} = ${R_min.toFixed(2)}\\;\\text{m}`,
        },
        {
          labelFa: '۲. اصطکاک جانبی بسیج‌شده در شعاع انتخابی R',
          labelEn: '2. Mobilized Side Friction at Selected Radius R',
          eqLatex: `f_{\\text{req}} = \\frac{V^2}{127R} - e = ${ef_req.toFixed(4)} - ${e.toFixed(3)} = ${f_mobilized.toFixed(4)}`,
        },
        {
          labelFa: '۳. عناصر هندسی قوس دایره‌ای ساده (مماس، طول قوس، وتر، فاصله خارجی و سهم)',
          labelEn: '3. Simple Circular Curve Geometric Elements',
          eqLatex: `T = R\\tan\\frac{\\Delta}{2} = ${T.toFixed(2)}\\;\\text{m},\\quad L_c = R\\Delta_{\\text{rad}} = ${Lc.toFixed(2)}\\;\\text{m},\\quad M = R\\left(1-\\cos\\frac{\\Delta}{2}\\right) = ${M.toFixed(2)}\\;\\text{m}`,
        },
        {
          labelFa: '۴. قوس انتقالی کلوتوئید (L_s)، جابه‌جایی (p)، طول روان‌سازی (L_r) و حاشیه دید جانبی (HSO)',
          labelEn: '4. Clothoid Spiral Transition, Superelevation Runoff & Horizontal Sight Offset',
          eqLatex: `L_s = \\frac{V^3}{46.656\\,C\\,R} = ${Ls_spiral.toFixed(1)}\\;\\text{m},\\quad p = \\frac{L_s^2}{24R} = ${p_shift.toFixed(2)}\\;\\text{m},\\quad L_r = ${Lr_runoff.toFixed(1)}\\;\\text{m},\\quad M_{\\text{HSO}} = ${HSO_M.toFixed(2)}\\;\\text{m}`,
        },
      ],
    };
  }

  if (mode === 'vertical_sight') {
    const V = raw.V_kmh ?? 100;
    const tr = raw.t_react_s ?? 2.5;
    const decel = raw.decel_mps2 ?? 3.4;
    const G_pct = raw.G_grade_pct ?? -3.0;
    const g1 = raw.g1_pct ?? 3.5;
    const g2 = raw.g2_pct ?? -2.5;

    if (!allFinite([V, tr, decel, G_pct, g1, g2])) {
      return invalid('ورودی نامعتبر: مقادیر مسافت دید و قوس قائم را بررسی کنید.', 'Invalid numeric input for sight distance / vertical curve.');
    }
    if (V <= 0 || tr < 0 || decel <= 0 || Math.abs(G_pct) > 20 || Math.abs(g1) > 20 || Math.abs(g2) > 20) {
      return invalid('سرعت > 0، شتاب ترمز > 0، زمان واکنش >= 0 و شیب‌ها در بازه منطقی ±۲۰٪ باشند.', 'V > 0, deceleration > 0, reaction time >= 0, and grades within +/-20% required.');
    }

    const G = G_pct / 100;
    const effDecelRatio = decel / G_GRAVITY + G;
    if (effDecelRatio <= 0.02) {
      return invalid('شیب نزولی نسبت به شتاب ترمز بسیار تند است (ترمزگیری مؤثر نزدیک به صفر).', 'Downgrade is too steep relative to braking deceleration.');
    }

    const d_react = 0.278 * V * tr;
    const d_brake = (V * V) / (254 * effDecelRatio);
    const SSD = d_react + d_brake;

    const A = Math.abs(g1 - g2);
    const isCrest = g1 > g2;
    const isSag = g1 < g2;

    let L_min = 0;
    let K_val = 0;
    let regimeLabel = 'N/A';
    if (A > 1e-6) {
      if (isCrest) {
        const L_ge = (A * SSD * SSD) / 658;
        if (L_ge >= SSD) {
          L_min = L_ge;
          regimeLabel = 'S <= L';
        } else {
          L_min = 2 * SSD - 658 / A;
          regimeLabel = 'S > L';
        }
      } else {
        const denom = 120 + 3.5 * SSD;
        const L_ge = (A * SSD * SSD) / denom;
        if (L_ge >= SSD) {
          L_min = L_ge;
          regimeLabel = 'S <= L';
        } else {
          L_min = 2 * SSD - denom / A;
          regimeLabel = 'S > L';
        }
      }
      L_min = Math.max(0.6 * V, L_min); // AASHTO minimum length guideline L >= 0.6V
      K_val = L_min / A;
    }

    // Riding comfort minimum length for sag / general check (AASHTO comfort a_v ~ 0.30 m/s^2 => L_comfort = A*V^2 / 395)
    const L_comfort = A > 1e-6 ? (A * V * V) / 395 : 0;
    // Parabolic drainage high/low point when g1 and g2 have opposite signs
    const hasExtremum = g1 * g2 < 0 && Math.abs(g2 - g1) > 1e-6;
    const x_ext = hasExtremum ? (-g1 * L_min) / (g2 - g1) : 0;

    const curveTypeLabelFa = isCrest ? 'قوس قائم محدب (Crest Curve)' : isSag ? 'قوس قائم مقعر (Sag Curve)' : 'تغییر شیب صفر (بدون قوس)';
    const curveTypeLabelEn = isCrest ? 'Crest Vertical Curve' : isSag ? 'Sag Vertical Curve' : 'Zero Grade Break';

    return {
      ok: true,
      warningsFa: [
        `نوع قوس قائم تشخیص‌داده‌شده از g₁ به g₂: ${curveTypeLabelFa} (حالت حاکم: ${regimeLabel}). حداقل طول توصیه‌شده همچنین با قید راحتی L ≥ 0.6V = ${(0.6 * V).toFixed(0)} m کنترل شده است.`,
      ],
      warningsEn: [
        `Detected vertical curve type: ${curveTypeLabelEn} (controlling regime: ${regimeLabel}). Minimum length also honors the 0.6V (${(0.6 * V).toFixed(0)} m) comfort criterion.`,
      ],
      results: [
        { id: 'd_react', labelFa: 'مسافت واکنش راننده (d_r)', labelEn: 'Reaction Distance d_r', value: d_react, unit: 'm', decimals: 1 },
        { id: 'd_brake', labelFa: 'مسافت ترمز روی شیب (d_b)', labelEn: 'Braking Distance d_b', value: d_brake, unit: 'm', decimals: 1 },
        { id: 'SSD', labelFa: 'مسافت دید توقف (SSD)', labelEn: 'Stopping Sight Distance SSD', value: SSD, unit: 'm', decimals: 1, highlight: true },
        { id: 'A_diff', labelFa: 'تفاضل جبری شیب‌ها (A = |g₁−g₂|)', labelEn: 'Algebraic Grade Diff A', value: A, unit: '%', decimals: 2 },
        { id: 'L_min', labelFa: 'حداقل طول قوس قائم (L_min)', labelEn: 'Min Vertical Curve Length L_min', value: L_min, unit: 'm', decimals: 1, highlight: true },
        { id: 'K_val', labelFa: 'نرخ انحنای قائم (K = L_min / A)', labelEn: 'Curvature Rate K = L/A', value: K_val, unit: 'm/%', decimals: 1, highlight: true },
        { id: 'L_comfort', labelFa: 'حداقل طول راحتی شتاب عمودی', labelEn: 'Vertical Comfort Length L_c', value: L_comfort, unit: 'm', decimals: 1 },
        ...(hasExtremum
          ? [{ id: 'x_ext', labelFa: 'فاصله نقطه قله/گودال زهکشی از PVC', labelEn: 'High/Low Point Offset from PVC', value: x_ext, unit: 'm', decimals: 1 }]
          : []),
      ],
      steps: [
        {
          labelFa: '۱. مسافت دید توقف AASHTO شامل واکنش و ترمز روی شیب طولی G',
          labelEn: '1. AASHTO Stopping Sight Distance (Reaction + Grade Braking)',
          eqLatex: `SSD = 0.278\\,V\\,t_r + \\frac{V^2}{254\\left(\\frac{a}{9.81}+G\\right)} = ${d_react.toFixed(1)} + ${d_brake.toFixed(1)} = ${SSD.toFixed(1)}\\;\\text{m}`,
        },
        {
          labelFa: '۲. تفاضل جبری شیب‌ها و حداقل طول قوس قائم برای تأمین دید توقف',
          labelEn: '2. Grade Change A & Minimum Vertical Curve Length',
          eqLatex: `A = |${g1.toFixed(1)} - (${g2.toFixed(1)})| = ${A.toFixed(2)}\\%,\\qquad L_{\\min} = ${L_min.toFixed(1)}\\;\\text{m},\\qquad K = \\frac{L_{\\min}}{A} = ${K_val.toFixed(1)}\\;\\text{m}/\\%`,
        },
        {
          labelFa: '۳. کنترل راحتی شتاب قائم و موقعیت نقطه اکسترمم زهکشی روی قوس سهموی',
          labelEn: '3. Riding Comfort Check & Parabolic Drainage Extremum',
          eqLatex: hasExtremum
            ? `L_{\\text{comf}} = \\frac{A\\,V^2}{395} = ${L_comfort.toFixed(1)}\\;\\text{m},\\qquad x_{\\text{ext}} = \\frac{-g_1 L_{\\min}}{g_2 - g_1} = ${x_ext.toFixed(1)}\\;\\text{m}`
            : `L_{\\text{comf}} = \\frac{A\\,V^2}{395} = ${L_comfort.toFixed(1)}\\;\\text{m}\\;(\\text{No slope sign reversal})`,
        },
      ],
    };
  }

  if (mode === 'pavement_sn') {
    const W18_M = raw.W18_M ?? 5.0;
    const ZR = raw.ZR ?? -1.282;
    const S0 = raw.S0 ?? 0.45;
    const deltaPSI = raw.deltaPSI ?? 1.7;
    const MR_MPa = raw.MR_MPa ?? 55;
    const a1 = raw.a1 ?? 0.44;
    const D1_cm = raw.D1_cm ?? 12;
    const a2 = raw.a2 ?? 0.14;
    const D2_cm = raw.D2_cm ?? 20;
    const m2 = raw.m2 ?? 1.0;
    const a3 = raw.a3 ?? 0.11;
    const D3_cm = raw.D3_cm ?? 25;
    const m3 = raw.m3 ?? 1.0;
    const P_axle = raw.P_axle_kN ?? 100;
    const h_rigid_cm = raw.h_rigid_cm ?? 25;
    const k_sub_MPam = raw.k_sub_MPam ?? 50;
    const E_c_GPa = raw.E_c_GPa ?? 28;

    if (!allFinite([W18_M, ZR, S0, deltaPSI, MR_MPa, a1, D1_cm, a2, D2_cm, m2, a3, D3_cm, m3, P_axle, h_rigid_cm, k_sub_MPam, E_c_GPa])) {
      return invalid('ورودی نامعتبر: مقادیر روسازی را بررسی کنید.', 'Invalid numeric input for flexible pavement.');
    }
    if (
      W18_M <= 0 ||
      S0 <= 0 ||
      deltaPSI <= 0 ||
      deltaPSI >= 2.7 ||
      MR_MPa <= 0 ||
      D1_cm < 0 ||
      D2_cm < 0 ||
      D3_cm < 0 ||
      a1 <= 0 ||
      a2 <= 0 ||
      a3 <= 0 ||
      m2 <= 0 ||
      m3 <= 0 ||
      P_axle <= 0 ||
      h_rigid_cm <= 0 ||
      k_sub_MPam <= 0 ||
      E_c_GPa <= 0
    ) {
      return invalid(
        'بار محوری W18 > 0، مدول بستر M_R > 0، افت سرویس‌دهی ΔPSI در (0, 2.7)، ضرایب لایه > 0 و پارامترهای بار/دال صلب مثبت الزامی است.',
        'W18 > 0, M_R > 0, deltaPSI in (0, 2.7), positive layer coefficients, and positive axle/rigid slab parameters required.'
      );
    }

    const W18 = W18_M * 1e6;
    const targetLogW18 = Math.log10(W18);
    const MR_psi = MR_MPa * 145.0377377;

    const evalAashtoLogW18 = (SN: number): number => {
      const termPsi = Math.log10(deltaPSI / 2.7) / (0.4 + 1094 / Math.pow(SN + 1, 5.19));
      return ZR * S0 + 9.36 * Math.log10(SN + 1) - 0.2 + termPsi + 2.32 * Math.log10(MR_psi) - 8.07;
    };

    // Monotonically increasing in SN -> bisection in [0.1, 20]
    let lo = 0.1;
    let hi = 20.0;
    for (let iter = 0; iter < 60; iter++) {
      const mid = 0.5 * (lo + hi);
      if (evalAashtoLogW18(mid) < targetLogW18) lo = mid;
      else hi = mid;
    }
    const SN_req = 0.5 * (lo + hi);

    const D1_in = D1_cm / 2.54;
    const D2_in = D2_cm / 2.54;
    const D3_in = D3_cm / 2.54;
    const SN1 = a1 * D1_in;
    const SN23 = a2 * D2_in * m2 + a3 * D3_in * m3;
    const SN_prov = SN1 + SN23;
    const ratio = SN_prov / SN_req;

    // 4th-Power Load Equivalency Factor relative to 80 kN standard ESAL
    const LEF_axle = Math.pow(P_axle / 80, 4);

    // Educational Boussinesq/Odemark stress attenuation check on top of subgrade
    // Standard tire contact radius a_tire = 15 cm, pressure p0 = 550 kPa
    const D_tot_cm = D1_cm + D2_cm + D3_cm;
    const z_over_a = D_tot_cm / 15;
    const sigma_z_kPa = 550 * (1 - Math.pow(1 / (1 + Math.pow(1 / Math.max(0.1, z_over_a), 2)), 1.5));

    // Rigid PCC companion check: Westergaard Radius of Relative Stiffness l (m)
    const h_m = h_rigid_cm / 100;
    const Ec_kPa = E_c_GPa * 1e6;
    const k_kNm3 = k_sub_MPam * 1000;
    const nu_pcc = 0.15;
    const ell_m = Math.pow((Ec_kPa * Math.pow(h_m, 3)) / (12 * (1 - nu_pcc * nu_pcc) * k_kNm3), 0.25);
    const maxJoint_m = Math.min(5.0, 4.5 * ell_m);

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (SN_prov < SN_req) {
      warningsFa.push(`عدد سازه‌ای تأمین‌شده (SN_prov = ${SN_prov.toFixed(2)}) کمتر از مقدار موردنیاز (${SN_req.toFixed(2)}) است؛ ضخامت آسفالت یا اساس را افزایش دهید.`);
      warningsEn.push(`Provided Structural Number (${SN_prov.toFixed(2)}) is below required SN (${SN_req.toFixed(2)}); increase layer thicknesses.`);
    }
    if (LEF_axle > 2.5) {
      warningsFa.push(`بار محور ${P_axle.toFixed(0)} kN دارای ضریب تخریب توان چهارم LEF = ${LEF_axle.toFixed(2)} برابر محور استاندارد ۸۰ کیلونیوتنی است (اضافه‌بار بسیار مخرب).`);
      warningsEn.push(`Axle load ${P_axle.toFixed(0)} kN exerts LEF = ${LEF_axle.toFixed(2)}× the fatigue/rutting damage of a standard 80 kN ESAL.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'MR_psi', labelFa: 'مدول ارتجاعی بستر (M_R)', labelEn: 'Subgrade Modulus M_R (psi)', value: MR_psi, unit: 'psi', decimals: 0 },
        { id: 'SN_req', labelFa: 'عدد سازه‌ای موردنیاز AASHTO 93 (SN_req)', labelEn: 'Required Structural Number SN_req', value: SN_req, unit: '', decimals: 2, highlight: true },
        { id: 'SN_prov', labelFa: 'عدد سازه‌ای تأمین‌شده مقطع (SN_prov)', labelEn: 'Provided Structural Number SN_prov', value: SN_prov, unit: '', decimals: 2, highlight: true },
        { id: 'ratio', labelFa: 'نسبت کفایت سازه‌ای (SN_prov / SN_req)', labelEn: 'Structural Adequacy Ratio', value: ratio, unit: '', decimals: 2, highlight: true },
        { id: 'D_tot_cm', labelFa: 'ضخامت کل لایه‌های روسازی (D_total)', labelEn: 'Total Pavement Thickness', value: D_tot_cm, unit: 'cm', decimals: 1 },
        { id: 'LEF_axle', labelFa: 'ضریب هم‌ارزی بار محور (قانون توان ۴)', labelEn: '4th-Power Load Equivalency LEF', value: LEF_axle, unit: 'ESAL/pass', decimals: 2 },
        { id: 'sigma_sub', labelFa: 'برآورد تنش قائم بستر زیر تایر ۵۵۰ kPa', labelEn: 'Est. Vertical Subgrade Stress σ_z', value: sigma_z_kPa, unit: 'kPa', decimals: 1 },
        { id: 'ell_westergaard', labelFa: 'شعاع سختی نسبی دال صلب وسترگارد (ℓ)', labelEn: 'Rigid PCC Radius of Stiffness ℓ', value: ell_m, unit: 'm', decimals: 3, highlight: true },
        { id: 'joint_spacing', labelFa: 'حداکثر فاصله پیشنهادی درز انقباضی (≤ 4.5ℓ)', labelEn: 'Max Contraction Joint Spacing', value: maxJoint_m, unit: 'm', decimals: 2 },
      ],
      steps: [
        {
          labelFa: '۱. حل معادله عددی AASHTO 1993 برای عدد سازه‌ای موردنیاز SN_req',
          labelEn: '1. Numerical Bisection Solution of AASHTO 1993 Flexible Pavement Equation',
          eqLatex: `\\log_{10}(${W18.toExponential(2)}) = Z_R S_0 + 9.36\\log_{10}(SN+1)-0.20 + \\frac{\\log_{10}(\\Delta PSI/2.7)}{0.40+1094/(SN+1)^{5.19}} + 2.32\\log_{10}(${MR_psi.toFixed(0)}) - 8.07 \\implies SN_{\\text{req}} = ${SN_req.toFixed(2)}`,
        },
        {
          labelFa: '۲. محاسبه عدد سازه‌ای تأمین‌شده بر حسب اینچ و سهم لایه آسفالت در برابر لایه‌های دانه‌ای',
          labelEn: '2. Provided Structural Number Across HMA, Base, and Subbase Layers',
          eqLatex: `SN_{\\text{prov}} = SN_1 + SN_{2,3} = ${SN1.toFixed(2)} + ${SN23.toFixed(2)} = ${SN_prov.toFixed(2)}\\quad\\left(\\frac{SN_{\\text{prov}}}{SN_{\\text{req}}} = ${ratio.toFixed(2)}\\right)`,
        },
        {
          labelFa: '۳. حساسیت اضافه‌بار محور (قانون توان چهارم) و استهلاک تنش بوسینسک روی خاک بستر',
          labelEn: '3. Fourth-Power Axle Damage Factor (LEF) & Boussinesq Subgrade Stress Attenuation',
          eqLatex: `LEF \\approx \\left(\\frac{${P_axle.toFixed(0)}}{80}\\right)^4 = ${LEF_axle.toFixed(2)},\\qquad \\sigma_z \\approx 550\\left[1 - \\left(1 + \\left(\\frac{15}{${D_tot_cm.toFixed(1)}}\\right)^2\\right)^{-3/2}\\right] = ${sigma_z_kPa.toFixed(1)}\\;\\text{kPa}`,
        },
        {
          labelFa: '۴. کنترل هم‌زمان دال صلب بتنی وسترگارد (شعاع سختی نسبی ℓ و فاصله درزها)',
          labelEn: '4. Companion Rigid PCC Slab Check (Westergaard Relative Stiffness ℓ & Joint Limit)',
          eqLatex: `\\ell = \\left[\\frac{${E_c_GPa.toFixed(1)}\\times 10^6 (${h_m.toFixed(2)})^3}{12(1-0.15^2)(${k_kNm3.toFixed(0)})}\\right]^{1/4} = ${ell_m.toFixed(3)}\\;\\text{m},\\qquad L_{\\text{joint}} \\le \\min(5.0, 4.5\\ell) = ${maxJoint_m.toFixed(2)}\\;\\text{m}`,
        },
      ],
    };
  }

  if (mode === 'traffic_flow') {
    const uf = raw.uf_kmh ?? 100;
    const kj = raw.kj_vpkpl ?? 140;
    const k = raw.k_vpkpl ?? 42;
    const PHF = raw.PHF ?? 0.92;
    const lanes = raw.lanes ?? 2;
    const V_hr = raw.V_hr ?? 2800;
    const hvPct = raw.HV_pct ?? 5;
    const C_cycle = raw.C_cycle_s ?? 90;
    const g_eff = raw.g_eff_s ?? 40;
    const satFlow = raw.sat_flow ?? 1900;

    if (!allFinite([uf, kj, k, PHF, lanes, V_hr, hvPct, C_cycle, g_eff, satFlow])) {
      return invalid('ورودی نامعتبر: پارامترهای جریان ترافیک را بررسی کنید.', 'Invalid numeric input for traffic flow.');
    }
    if (
      uf <= 0 ||
      kj <= 0 ||
      k < 0 ||
      k > kj ||
      PHF <= 0 ||
      PHF > 1 ||
      lanes < 1 ||
      V_hr < 0 ||
      hvPct < 0 ||
      hvPct > 100 ||
      C_cycle < 20 ||
      C_cycle > 240 ||
      g_eff <= 0 ||
      g_eff > C_cycle ||
      satFlow < 500 ||
      satFlow > 2600
    ) {
      return invalid(
        'سرعت آزاد u_f > 0، چگالی انسداد k_j > 0، چگالی k در [0, k_j]، ضریب PHF در (0, 1]، تعداد خط >= 1، درصد خودروی سنگین ۰ تا ۱۰۰، چرخه چراغ ۲۰ تا ۲۴۰ ثانیه، سبز مؤثر <= چرخه و جریان اشباع ۵۰۰ تا ۲۶۰۰ الزامی است.',
        'Valid ranges: u_f > 0, k_j > 0, 0 <= k <= k_j, PHF in (0, 1], lanes >= 1, HV in [0, 100]%, Cycle in [20, 240]s, 0 < g_eff <= C, s in [500, 2600].'
      );
    }

    const u = uf * (1 - k / kj);
    const q_k = u * k;
    const km = kj / 2;
    const um = uf / 2;
    const q_max = (uf * kj) / 4;
    const headway_s = q_k > 1e-6 ? 3600 / q_k : 9999;
    const spacing_m = k > 1e-6 ? 1000 / k : 9999;
    // Kinematic wave / shockwave propagation speed dq/dk = u_f * (1 - 2k/k_j)
    const w_wave_kmh = uf * (1 - (2 * k) / kj);

    const nLanes = Math.round(lanes);
    const vp = V_hr / (PHF * nLanes);
    const vcRatio = vp / q_max;

    // HCM Heavy Vehicle Adjustment (General Terrain E_T = 2.0)
    const PT = hvPct / 100;
    const f_HV = 1 / (1 + PT * (2.0 - 1));
    const vp_hcm = vp / f_HV;

    // Signalized Intersection Approach Capacity & HCM Uniform Control Delay d1
    const gCRatio = g_eff / C_cycle;
    const c_signal = satFlow * gCRatio;
    const X_signal = vp / c_signal;
    const X_eff = Math.min(1.0, X_signal);
    const denomDelay = Math.max(0.05, 1 - X_eff * gCRatio);
    const d1_uniform = (0.5 * C_cycle * Math.pow(1 - gCRatio, 2)) / denomDelay;

    // Educational density-based LOS classification per HCM passenger-car density thresholds
    const los =
      k <= 7
        ? 'LOS A (Free Flow)'
        : k <= 11
        ? 'LOS B (Reasonably Free Flow)'
        : k <= 16
        ? 'LOS C (Stable Flow)'
        : k <= 22
        ? 'LOS D (Approaching Unstable)'
        : k <= 28
        ? 'LOS E (At/Near Capacity)'
        : 'LOS F (Breakdown / Forced Flow)';

    const signalLos =
      X_signal > 1.0
        ? 'LOS F (Oversaturated Approach)'
        : d1_uniform <= 10
        ? 'LOS A (<= 10 s)'
        : d1_uniform <= 20
        ? 'LOS B (10–20 s)'
        : d1_uniform <= 35
        ? 'LOS C (20–35 s)'
        : d1_uniform <= 55
        ? 'LOS D (35–55 s)'
        : d1_uniform <= 80
        ? 'LOS E (55–80 s)'
        : 'LOS F (> 80 s)';

    const warningsFa: string[] = [
      `وضعیت سطح سرویس آموزشی آزادراه بر مبنای چگالی k = ${k.toFixed(1)} veh/km/ln: ${los} | برآورد تأخیر یکنواخت تقاطع چراغ‌دار (d₁ = ${d1_uniform.toFixed(1)} s/veh): ${signalLos}.`,
    ];
    const warningsEn: string[] = [
      `Educational freeway LOS at density k = ${k.toFixed(1)} veh/km/ln: ${los} | Signal uniform delay check (d₁ = ${d1_uniform.toFixed(1)} s/veh): ${signalLos}.`,
    ];
    if (k > km) {
      warningsFa.push(
        `جریان در شاخه ناپایدار/متراکم (k > k_m) قرار دارد؛ سرعت موج ترافیکی منفی (${w_wave_kmh.toFixed(1)} km/h) به سمت بالادست عقب‌گرد می‌کند.`
      );
      warningsEn.push(
        `Stream sits on the congested branch (k > k_m); kinematic wave speed w = ${w_wave_kmh.toFixed(1)} km/h propagates backward upstream.`
      );
    }
    if (vcRatio > 1.0) {
      warningsFa.push(`نسبت تقاضای ۱۵دقیقه‌ای به ظرفیت بزرگراه (v_p / q_max = ${vcRatio.toFixed(2)}) از ۱.۰ فراتر رفته و صف‌زدگی رخ می‌دهد.`);
      warningsEn.push(`15-min peak demand exceeds freeway lane capacity (v_p / q_max = ${vcRatio.toFixed(2)} > 1.0); queueing expected.`);
    }
    if (X_signal >= 1.0) {
      warningsFa.push(`اشباع تقاطع چراغ‌دار X = v_p / c_sig = ${X_signal.toFixed(2)} >= 1.0 است (فراتر از ظرفیت سبز؛ صف افزایشی d₂ شکل می‌گیرد).`);
      warningsEn.push(`Signalized lane group is oversaturated (X = ${X_signal.toFixed(2)} >= 1.0); residual queue delay d₂ will accumulate.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'u_stream', labelFa: 'سرعت میانگین جریان (u)', labelEn: 'Stream Speed u(k)', value: u, unit: 'km/h', decimals: 1, highlight: true },
        { id: 'q_stream', labelFa: 'دبی جریان در خط (q)', labelEn: 'Lane Flow Rate q(k)', value: q_k, unit: 'veh/h/ln', decimals: 0, highlight: true },
        { id: 'q_max', labelFa: 'حداکثر ظرفیت تئوریک خط (q_max)', labelEn: 'Maximum Capacity q_max', value: q_max, unit: 'veh/h/ln', decimals: 0, highlight: true },
        { id: 'km', labelFa: 'چگالی بحرانی در ظرفیت (k_m = k_j/2)', labelEn: 'Optimal Density k_m', value: km, unit: 'veh/km/ln', decimals: 1 },
        { id: 'um', labelFa: 'سرعت بحرانی در ظرفیت (u_m = u_f/2)', labelEn: 'Speed at Capacity u_m', value: um, unit: 'km/h', decimals: 1 },
        { id: 'vp', labelFa: 'نرخ جریان اوج ۱۵ دقیقه‌ای (v_p)', labelEn: 'Peak 15-min Flow v_p', value: vp, unit: 'veh/h/ln', decimals: 0 },
        { id: 'vp_hcm', labelFa: 'جریان اوج تعدیل‌شده با خودروی سنگین (v_p,pc)', labelEn: 'HCM Heavy-Vehicle Flow v_p,pc', value: vp_hcm, unit: 'pc/h/ln', decimals: 0 },
        { id: 'vc_ratio', labelFa: 'نسبت تقاضا به ظرفیت بزرگراه (v_p / q_max)', labelEn: 'Demand-to-Capacity Ratio', value: vcRatio, unit: '', decimals: 2 },
        { id: 'headway', labelFa: 'سرفاصله زمانی متوسط (h_t)', labelEn: 'Mean Time Headway h_t', value: headway_s, unit: 's/veh', decimals: 2 },
        { id: 'spacing_m', labelFa: 'فاصله مکانی متوسط خودروها (h_s)', labelEn: 'Mean Spatial Spacing h_s', value: spacing_m, unit: 'm/veh', decimals: 1 },
        { id: 'w_wave', labelFa: 'سرعت موج سینماتیکی ترافیک (dq/dk)', labelEn: 'Kinematic Wave Speed dq/dk', value: w_wave_kmh, unit: 'km/h', decimals: 1 },
        { id: 'c_signal', labelFa: 'ظرفیت خط در تقاطع چراغ‌دار (c = s·g/C)', labelEn: 'Signal Approach Capacity c', value: c_signal, unit: 'veh/h/ln', decimals: 0 },
        { id: 'X_signal', labelFa: 'درجه اشباع تقاطع (X = v_p / c)', labelEn: 'Signal Degree of Saturation X', value: X_signal, unit: '', decimals: 2 },
        { id: 'd1_uniform', labelFa: 'تأخیر یکنواخت HCM تقاطع (d₁)', labelEn: 'HCM Uniform Control Delay d₁', value: d1_uniform, unit: 's/veh', decimals: 1, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. مدل خطی سرعت–چگالی گرین‌شیلدز، دبی جریان و سرعت موج سینماتیکی',
          labelEn: '1. Greenshields Speed-Density, Flow Rate & Kinematic Wave Speed',
          eqLatex: `u = u_f\\left(1 - \\frac{k}{k_j}\\right) = ${u.toFixed(1)}\\;\\text{km/h},\\qquad q = u\\cdot k = ${q_k.toFixed(0)}\\;\\text{veh/h/ln},\\qquad w = \\frac{dq}{dk} = ${w_wave_kmh.toFixed(1)}\\;\\text{km/h}`,
        },
        {
          labelFa: '۲. ظرفیت بیشینه خط و سرفاصله‌های زمانی و مکانی جریان',
          labelEn: '2. Theoretical Lane Capacity & Mean Time/Space Headways',
          eqLatex: `q_{\\max} = \\frac{u_f k_j}{4} = ${q_max.toFixed(0)}\\;\\text{veh/h/ln},\\qquad \\bar{h}_t = \\frac{3600}{q} = ${headway_s.toFixed(2)}\\;\\text{s},\\qquad \\bar{h}_s = \\frac{1000}{k} = ${spacing_m.toFixed(1)}\\;\\text{m}`,
        },
        {
          labelFa: '۳. نرخ جریان اوج ۱۵ دقیقه‌ای (PHF) و تعدیل خودروی سنگین HCM (E_T = 2.0)',
          labelEn: '3. 15-Min Peak Flow Rate (PHF) & HCM Heavy-Vehicle Factor (f_HV)',
          eqLatex: `f_{HV} = \\frac{1}{1+${PT.toFixed(2)}(2-1)} = ${f_HV.toFixed(3)},\\qquad v_p = \\frac{V}{PHF\\cdot N} = ${vp.toFixed(0)},\\qquad v_{p,\\text{pc}} = \\frac{v_p}{f_{HV}} = ${vp_hcm.toFixed(0)}\\;\\text{pc/h/ln}`,
        },
        {
          labelFa: '۴. ظرفیت تقاطع چراغ‌دار (c = s·g/C)، درجه اشباع (X) و تأخیر یکنواخت HCM (d₁)',
          labelEn: '4. Signalized Lane Capacity, Degree of Saturation & HCM Uniform Delay d₁',
          eqLatex: `c = s\\frac{g}{C} = ${satFlow}\\left(\\frac{${g_eff}}{${C_cycle}}\\right) = ${c_signal.toFixed(0)}\\;\\text{veh/h},\\quad X = ${X_signal.toFixed(2)},\\quad d_1 = \\frac{0.5C(1-g/C)^2}{1-[\\min(1,X)\\cdot g/C]} = ${d1_uniform.toFixed(1)}\\;\\text{s/veh}`,
        },
      ],
    };
  }

  if (mode === 'earthwork_drainage') {
    const Ac1 = raw.Ac1_m2 ?? 28;
    const Ac2 = raw.Ac2_m2 ?? 42;
    const Af1 = raw.Af1_m2 ?? 14;
    const Af2 = raw.Af2_m2 ?? 22;
    const L_st = raw.L_st_m ?? 50;
    const f_shrink = raw.f_shrink ?? 0.9;
    const C = raw.C_runoff ?? 0.72;
    const I = raw.I_mmhr ?? 65;
    const A_ha = raw.A_ha ?? 4.5;

    if (!allFinite([Ac1, Ac2, Af1, Af2, L_st, f_shrink, C, I, A_ha])) {
      return invalid('ورودی نامعتبر: مقادیر عملیات خاکی و زهکشی را بررسی کنید.', 'Invalid numeric input for earthwork & drainage.');
    }
    if (Ac1 < 0 || Ac2 < 0 || Af1 < 0 || Af2 < 0 || L_st <= 0 || f_shrink <= 0 || f_shrink > 1.5 || C <= 0 || C > 1 || I <= 0 || A_ha <= 0) {
      return invalid(
        'مساحت مقاطع >= 0، فاصله ایستگاه > 0، ضریب تبدیل تراکم در (0, 1.5]، ضریب رواناب C در (0, 1] و شدت بارش/مساحت حوضه > 0 الزامی است.',
        'Section areas >= 0, station length > 0, shrink factor in (0, 1.5], runoff C in (0, 1], and I, A_ha > 0 required.'
      );
    }

    const V_cut = 0.5 * (Ac1 + Ac2) * L_st;
    const V_fill = 0.5 * (Af1 + Af2) * L_st;
    const V_usable_fill = V_cut * f_shrink;
    const netBalance = V_usable_fill - V_fill;

    // Rational Method SI: Q (m^3/s) = C * I(mm/h) * A(ha) / 360
    const Q_runoff = (C * I * A_ha) / 360;
    const Q_lps = Q_runoff * 1000;

    return {
      ok: true,
      warningsFa: [
        netBalance >= 0
          ? `حجم خاک‌برداری پس از اعمال ضریب تبدیل تراکم (${f_shrink.toFixed(2)}) دارای مازاد ${netBalance.toFixed(1)} m³ است (انتقال به دپو یا بازه خاک‌ریزی مجاور).`
          : `در این بازه کسری خاک به میزان ${Math.abs(netBalance).toFixed(1)} m³ وجود دارد (نیاز به قرضه یا حمل از بازه خاک‌برداری).`,
      ],
      warningsEn: [
        netBalance >= 0
          ? `Compacted cut yields a surplus of ${netBalance.toFixed(1)} m³ (waste or overhaul forward).`
          : `Section experiences a fill deficit of ${Math.abs(netBalance).toFixed(1)} m³ (borrow or haul required).`,
      ],
      results: [
        { id: 'V_cut', labelFa: 'حجم خاک‌برداری طبیعی (V_cut)', labelEn: 'Bank Cut Volume V_cut', value: V_cut, unit: 'm³', decimals: 1 },
        { id: 'V_fill', labelFa: 'حجم خاک‌ریزی متراکم (V_fill)', labelEn: 'Compacted Fill Volume V_fill', value: V_fill, unit: 'm³', decimals: 1 },
        { id: 'netBalance', labelFa: 'تراز خالص دیاگرام جرم (ΔM)', labelEn: 'Net Mass-Haul Balance ΔM', value: netBalance, unit: 'm³', decimals: 1, highlight: true },
        { id: 'Q_runoff', labelFa: 'دبی اوج رواناب طراحی (روش منطقی Q)', labelEn: 'Rational Peak Runoff Q', value: Q_runoff, unit: 'm³/s', decimals: 3, highlight: true },
        { id: 'Q_lps', labelFa: 'دبی رواناب بر حسب لیتر بر ثانیه', labelEn: 'Peak Runoff (L/s)', value: Q_lps, unit: 'L/s', decimals: 1 },
      ],
      steps: [
        {
          labelFa: '۱. محاسبه حجم خاک‌برداری و خاک‌ریزی به روش میانگین سطوح انتهایی و تراز جرم',
          labelEn: '1. Average End-Area Earthwork Volumes & Shrinkage-Adjusted Balance',
          eqLatex: `V_{\\text{cut}} = \\frac{${Ac1}+${Ac2}}{2}\\times ${L_st} = ${V_cut.toFixed(1)}\\;\\text{m}^3,\\quad \\Delta M = ${f_shrink.toFixed(2)}\\,V_{\\text{cut}} - V_{\\text{fill}} = ${netBalance.toFixed(1)}\\;\\text{m}^3`,
        },
        {
          labelFa: '۲. دبی اوج رواناب حوضه روسازی و ترانشه به روش منطقی (Rational Method)',
          labelEn: '2. Rational Formula Peak Highway Stormwater Runoff',
          eqLatex: `Q = \\frac{C\\,I\\,A}{360} = \\frac{${C.toFixed(2)}\\times ${I.toFixed(1)}\\times ${A_ha.toFixed(2)}}{360} = ${Q_runoff.toFixed(3)}\\;\\text{m}^3/\\text{s} = ${Q_lps.toFixed(1)}\\;\\text{L/s}`,
        },
      ],
    };
  }

  if (mode === 'materials_lab') {
    const Gmb = raw.mat_Gmb ?? 2.357;
  const Gmm = raw.mat_Gmm ?? 2.455;
  const Gsb = raw.mat_Gsb ?? 2.620;
  const Gb = raw.mat_Gb ?? 1.030;
  const Pb = raw.mat_Pb_pct ?? 5.2;
  const pen = raw.mat_pen_dmm ?? 65;
  const TRB = raw.mat_TRB_C ?? 49.0;
  const p25 = raw.mat_p25_MPa ?? 0.55;
  const LA = raw.mat_LA_pct ?? 24.0;

  if (!allFinite([Gmb, Gmm, Gsb, Gb, Pb, pen, TRB, p25, LA])) {
    return invalid('ورودی نامعتبر: مقادیر عددی آزمایشگاه مصالح را بررسی کنید.', 'Invalid numeric input for materials testing lab.');
  }
  if (Gmb <= 0 || Gmm <= 0 || Gsb <= 0 || Gb <= 0 || Gmb > Gmm) {
    return invalid(
      'چگالی‌های ویژه (G_mb, G_mm, G_sb, G_b) باید مثبت بوده و حتماً G_mb ≤ G_mm باشد (چگالی نمونه متراکم نمی‌تواند بیشتر از چگالی تئوری بدون هوا باشد).',
      'Specific gravities (G_mb, G_mm, G_sb, G_b) must be positive with G_mb <= G_mm.'
    );
  }
  if (Pb <= 0 || Pb >= 20 || pen <= 0 || TRB <= 25.5 || TRB >= 150 || p25 < 0 || LA < 0 || LA > 100) {
    return invalid(
      'محدوده معتبر: 0 < P_b < 20%، درجه نفوذ > 0، نقطه نرمی T_R&B > 25.5°C، تنش پیستون CBR >= 0 و سایش لس‌آنجلس بین 0 تا 100%.',
      'Valid bounds: 0 < P_b < 20%, Pen > 0, T_R&B > 25.5°C, CBR stress >= 0, LA in [0, 100]%.'
    );
  }

  const Ps = 100 - Pb;
  const Va = 100 * (1 - Gmb / Gmm);
  const VMA = 100 - (Gmb * Ps) / Gsb;
  const VFA = VMA > 0 ? 100 * ((VMA - Va) / VMA) : 0;

  const denomGse = 100 / Gmm - Pb / Gb;
  if (denomGse <= 0) {
    return invalid('ترکیب G_mm و P_b/G_b منجر به مخرج نامعتبر برای محاسبه G_se شده است.', 'Invalid combination of G_mm and P_b/G_b for G_se.');
  }
  const Gse = Ps / denomGse;
  const Pba = 100 * ((Gse - Gsb) / (Gsb * Gse)) * Gb;
  const Pbe = Pb - (Pba / 100) * Ps;

  // Pfeiffer & Van Doormaal Penetration Index
  const tempSlopeA = (Math.log10(800) - Math.log10(pen)) / (TRB - 25);
  const denomPI = 1 + 50 * tempSlopeA;
  if (Math.abs(denomPI) < 0.05) {
    return invalid('رابطه نفوذ و نقطه نرمی به تکینگی شاخص PI نزدیک شده است.', 'Penetration/Softening point inputs approach PI singularity.');
  }
  const PI = (20 - 500 * tempSlopeA) / denomPI;

  // CBR @ 2.54 mm penetration (standard crushed limestone pressure = 6.9 MPa)
  const CBR = (p25 / 6.9) * 100;
  // Powell / TRL empirical resilient modulus estimate (educational correlation)
  const MR_est = CBR > 0 ? 17.6 * Math.pow(CBR, 0.64) : 0;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (Va < 3.0) {
    warningsFa.push(`فضای خالی هوا (V_a = ${Va.toFixed(2)}%) کمتر از ۳٪ است؛ ریسک شدید قیرزدگی (Bleeding) و شیارشدگی در گرمای تابستان!`);
    warningsEn.push(`Air voids Va = ${Va.toFixed(2)}% < 3.0%; high risk of rutting and asphalt bleeding in summer.`);
  } else if (Va > 5.0) {
    warningsFa.push(`فضای خالی هوا (V_a = ${Va.toFixed(2)}%) بیش از ۵٪ است؛ نفوذ آب/هوا، اکسیداسیون سریع قیر و جداشدگی تشدید می‌شود.`);
    warningsEn.push(`Air voids Va = ${Va.toFixed(2)}% > 5.0%; elevated permeability, oxidative aging, and stripping risk.`);
  }
  if (VMA < 13.0) {
    warningsFa.push(`VMA = ${VMA.toFixed(2)}% پایین‌تر از آستانه متداول مخلوط‌های رویه (حداقل ~۱۳–۱۴٪ بسته به NMAS) است؛ ضخامت فیلم قیر کافی نخواهد بود.`);
    warningsEn.push(`VMA = ${VMA.toFixed(2)}% is below typical surface-course minimum (~13–14% depending on NMAS); binder film may be too thin.`);
  }
  if (VFA < 65 || VFA > 78) {
    warningsFa.push(`درصد فضای خالی پرشده با قیر (VFA = ${VFA.toFixed(1)}%) خارج از بازه متداول طراحی (۶۵ تا ۷۵–۷۸ درصد) قرار دارد.`);
    warningsEn.push(`Voids Filled with Asphalt (VFA = ${VFA.toFixed(1)}%) falls outside typical 65–75% design envelope.`);
  }
  if (Gse < Gsb) {
    warningsFa.push(`مقدار محاسبه‌شده G_se (${Gse.toFixed(3)}) کوچک‌تر از G_sb (${Gsb.toFixed(3)}) است؛ در مصالح متخلخل همواره باید G_se ≥ G_sb باشد—نتایج آزمایش G_mm یا G_sb را بازبینی کنید.`);
    warningsEn.push(`Computed G_se (${Gse.toFixed(3)}) < G_sb (${Gsb.toFixed(3)}); verify G_mm or G_sb lab measurements.`);
  }
  if (PI < -2 || PI > 2) {
    warningsFa.push(`شاخص نفوذ قیر (PI = ${PI.toFixed(2)}) خارج از محدوده متداول قیرهای خالص جاده‌ای (-1 تا +1، یا تا +2 در اصلاح پلیمری) است.`);
    warningsEn.push(`Penetration Index (PI = ${PI.toFixed(2)}) lies outside typical unmodified paving bitumen range (-1 to +1).`);
  }
  if (LA > 30) {
    warningsFa.push(`سایش لس‌آنجلس (${LA.toFixed(1)}%) از سقف متداول ۳۰٪ برای آسفالت رویه سنگین فراتر است (کنترل مقاومت سنگدانه لازم است).`);
    warningsEn.push(`Los Angeles abrasion (${LA.toFixed(1)}%) exceeds typical 30% limit for heavy-duty surface HMA.`);
  }
  if (CBR < 5) {
    warningsFa.push(`خاک بستر با CBR = ${CBR.toFixed(1)}% ضعیف ارزیابی می‌شود (نیازمند لایه بهسازی/تثبیت یا افزایش ضخامت زیراساس).`);
    warningsEn.push(`Low subgrade CBR = ${CBR.toFixed(1)}% indicates weak foundation requiring stabilization or capping layer.`);
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'Va_pct', labelFa: 'فضای خالی هوا (V_a)', labelEn: 'Air Voids (V_a)', value: Va, unit: '%', decimals: 2, highlight: true },
      { id: 'VMA_pct', labelFa: 'فضای خالی بین سنگدانه‌ها (VMA)', labelEn: 'Voids in Mineral Aggregate (VMA)', value: VMA, unit: '%', decimals: 2, highlight: true },
      { id: 'VFA_pct', labelFa: 'درصد پرشدگی با قیر (VFA)', labelEn: 'Voids Filled with Asphalt (VFA)', value: VFA, unit: '%', decimals: 1 },
      { id: 'Gse', labelFa: 'چگالی ویژه مؤثر سنگدانه (G_se)', labelEn: 'Effective Aggregate Gravity (G_se)', value: Gse, unit: '', decimals: 3 },
      { id: 'Pba_pct', labelFa: 'درصد قیر جذب‌شده در خلل‌وفرج (P_ba)', labelEn: 'Absorbed Binder (P_ba)', value: Pba, unit: '% agg', decimals: 2 },
      { id: 'Pbe_pct', labelFa: 'درصد قیر مؤثر مخلوط (P_be)', labelEn: 'Effective Binder Content (P_be)', value: Pbe, unit: '% mix', decimals: 2, highlight: true },
      { id: 'PI', labelFa: 'شاخص نفوذ قیر (Pfeiffer PI)', labelEn: 'Bitumen Penetration Index (PI)', value: PI, unit: '', decimals: 2 },
      { id: 'CBR_pct', labelFa: 'نسبت باربری کالیفرنیا (CBR @ 2.54 mm)', labelEn: 'Subgrade CBR (@ 2.54 mm)', value: CBR, unit: '%', decimals: 2, highlight: true },
      { id: 'MR_est_MPa', labelFa: 'تخمین تجربی مدول برجهندگی بستر (Powell M_R)', labelEn: 'Est. Subgrade M_R (17.6·CBR^0.64)', value: MR_est, unit: 'MPa', decimals: 1 },
    ],
    steps: [
      {
        labelFa: '۱. کنترل حجمی آسفالت: درصد هوا (V_a)، فضای بین سنگدانه‌ها (VMA) و پرشدگی قیر (VFA)',
        labelEn: '1. HMA Volumetrics: Air Voids (V_a), VMA & VFA (Asphalt Institute MS-2)',
        eqLatex: `V_a = 100\\left(1-\\frac{${Gmb.toFixed(3)}}{${Gmm.toFixed(3)}}\\right) = ${Va.toFixed(2)}\\%,\\quad VMA = 100 - \\frac{${Gmb.toFixed(3)}\\times ${Ps.toFixed(1)}}{${Gsb.toFixed(3)}} = ${VMA.toFixed(2)}\\%,\\quad VFA = ${VFA.toFixed(1)}\\%`,
      },
      {
        labelFa: '۲. چگالی مؤثر سنگدانه (G_se)، قیر جذب‌شده (P_ba) و قیر مؤثر (P_be)',
        labelEn: '2. Effective Aggregate Gravity G_se, Absorbed Binder P_ba & Effective Binder P_be',
        eqLatex: `G_{se} = \\frac{${Ps.toFixed(1)}}{\\frac{100}{${Gmm.toFixed(3)}}-\\frac{${Pb.toFixed(1)}}{${Gb.toFixed(3)}}} = ${Gse.toFixed(3)},\\quad P_{ba} = ${Pba.toFixed(2)}\\%,\\quad P_{be} = ${Pbe.toFixed(2)}\\%`,
      },
      {
        labelFa: '۳. حساسیت حرارتی قیر با شاخص نفوذ پفیفر (Pen & T_R&B)',
        labelEn: '3. Bitumen Thermal Susceptibility via Penetration Index (PI)',
        eqLatex: `A = \\frac{\\log_{10}(800) - \\log_{10}(${pen})}{${TRB.toFixed(1)} - 25} = ${tempSlopeA.toFixed(4)},\\quad PI = \\frac{20 - 500A}{1 + 50A} = ${PI.toFixed(2)}`,
      },
      {
        labelFa: '۴. نسبت باربری کالیفرنیا (CBR) و برآورد مدول برجهندگی بستر (M_R)',
        labelEn: '4. California Bearing Ratio (CBR) & Empirical Subgrade Resilient Modulus M_R',
        eqLatex: `CBR = \\frac{${p25.toFixed(2)}}{6.90}\\times 100 = ${CBR.toFixed(2)}\\%,\\quad M_R \\approx 17.6\\,(CBR)^{0.64} = ${MR_est.toFixed(1)}\\;\\text{MPa}\\;(LA=${LA.toFixed(1)}\\%)`,
      },
    ],
  };
  }

  if (mode === 'planning_demand') {
  const Pi = raw.plan_Pi ?? 2400;
  const A1 = raw.plan_A1 ?? 1200;
  const A2 = raw.plan_A2 ?? 1800;
  const t1 = raw.plan_t1_min ?? 12;
  const t2 = raw.plan_t2_min ?? 18;
  const gamma = raw.plan_gamma ?? 2.0;
  const U_car = raw.plan_U_car ?? -1.20;
  const U_transit = raw.plan_U_transit ?? -1.55;
  const Q_od = raw.plan_Q_od ?? 3200;
  const r1_t0 = raw.plan_r1_t0 ?? 10.0;
  const r1_cap = raw.plan_r1_cap ?? 1800;
  const r2_t0 = raw.plan_r2_t0 ?? 14.0;
  const r2_cap = raw.plan_r2_cap ?? 2200;

  if (!allFinite([Pi, A1, A2, t1, t2, gamma, U_car, U_transit, Q_od, r1_t0, r1_cap, r2_t0, r2_cap])) {
    return invalid('ورودی نامعتبر: مقادیر عددی برنامه‌ریزی حمل‌ونقل را بررسی کنید.', 'Invalid numeric inputs for transportation planning solver.');
  }
  if (Pi <= 0 || A1 <= 0 || A2 <= 0 || t1 <= 0 || t2 <= 0 || gamma < 0 || gamma > 6) {
    return invalid(
      'تولید سفر (P_i)، جذابیت مقاصد (A₁, A₂) و زمان‌های سفر باید مثبت باشند و توان مقاومت گرانشی γ بین ۰ تا ۶ قرار گیرد.',
      'Trip productions P_i, attractions A₁/A₂, and zone travel times must be positive with gravity exponent γ in [0, 6].'
    );
  }
  if (Q_od <= 0 || r1_t0 <= 0 || r2_t0 <= 0 || r1_cap <= 0 || r2_cap <= 0) {
    return invalid(
      'جریان مبدأ–مقصد (Q_OD)، زمان آزاد مسیرها (t₀) و ظرفیت مسیرها (C₁, C₂) باید همگی مثبت باشند.',
      'Corridor O-D flow Q_OD, free-flow times t₀, and link capacities C₁/C₂ must all be strictly positive.'
    );
  }

  // Step 2: Gravity Trip Distribution
  const F1 = Math.pow(t1, -gamma);
  const F2 = Math.pow(t2, -gamma);
  const gravDenom = A1 * F1 + A2 * F2;
  if (gravDenom <= 0) {
    return invalid('مخرج مدل گرانشی نامعتبر است.', 'Gravity denominator is zero or invalid.');
  }
  const T_i1 = Pi * ((A1 * F1) / gravDenom);
  const T_i2 = Pi - T_i1;

  // Step 3: Multinomial Logit Mode Choice (numerically stabilized softmax)
  const maxU = Math.max(U_car, U_transit);
  const expCar = Math.exp(U_car - maxU);
  const expTr = Math.exp(U_transit - maxU);
  const P_car_pct = 100 * (expCar / (expCar + expTr));
  const P_tr_pct = 100 - P_car_pct;
  const V_car_trips = Pi * (P_car_pct / 100);
  const V_tr_trips = Pi - V_car_trips;

  // Step 4: Wardrop User Equilibrium (UE) & System Optimum (SO) via BPR (alpha = 0.15, beta = 4)
  const BPR_ALPHA = 0.15;
  const BPR_BETA = 4.0;
  const bprTime = (t0: number, cap: number, flow: number) =>
    t0 * (1 + BPR_ALPHA * Math.pow(Math.max(0, flow) / cap, BPR_BETA));
  const bprMarginal = (t0: number, cap: number, flow: number) =>
    t0 * (1 + BPR_ALPHA * (1 + BPR_BETA) * Math.pow(Math.max(0, flow) / cap, BPR_BETA));

  let V1_UE = 0;
  if (bprTime(r1_t0, r1_cap, Q_od) <= bprTime(r2_t0, r2_cap, 0)) {
    V1_UE = Q_od;
  } else if (bprTime(r2_t0, r2_cap, Q_od) <= bprTime(r1_t0, r1_cap, 0)) {
    V1_UE = 0;
  } else {
    let lo = 0;
    let hi = Q_od;
    for (let iter = 0; iter < 60; iter++) {
      const mid = 0.5 * (lo + hi);
      if (bprTime(r1_t0, r1_cap, mid) - bprTime(r2_t0, r2_cap, Q_od - mid) < 0) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    V1_UE = 0.5 * (lo + hi);
  }
  const V2_UE = Q_od - V1_UE;
  const t1_UE = bprTime(r1_t0, r1_cap, V1_UE);
  const t2_UE = bprTime(r2_t0, r2_cap, V2_UE);
  const TSTT_UE_vehhr = (V1_UE * t1_UE + V2_UE * t2_UE) / 60;

  let V1_SO = 0;
  if (bprMarginal(r1_t0, r1_cap, Q_od) <= bprMarginal(r2_t0, r2_cap, 0)) {
    V1_SO = Q_od;
  } else if (bprMarginal(r2_t0, r2_cap, Q_od) <= bprMarginal(r1_t0, r1_cap, 0)) {
    V1_SO = 0;
  } else {
    let lo = 0;
    let hi = Q_od;
    for (let iter = 0; iter < 60; iter++) {
      const mid = 0.5 * (lo + hi);
      if (bprMarginal(r1_t0, r1_cap, mid) - bprMarginal(r2_t0, r2_cap, Q_od - mid) < 0) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    V1_SO = 0.5 * (lo + hi);
  }
  const V2_SO = Q_od - V1_SO;
  const TSTT_SO_vehhr = (V1_SO * bprTime(r1_t0, r1_cap, V1_SO) + V2_SO * bprTime(r2_t0, r2_cap, V2_SO)) / 60;

  const warningsFa: string[] = [
    'یادآوری آموزشی: این ابزار یک شبکه ۲مسیره و ۲مقصدی آموزشی بر پایه تابع BPR استاندارد (α=0.15, β=4) است و جایگزین نرم‌افزارهای ماتریسی و شبیه‌سازی کامل شهری نیست.',
  ];
  const warningsEn: string[] = [
    'Educational scope note: This 2-zone/2-route BPR solver (α=0.15, β=4) illustrates four-step demand mechanics and is not a substitute for full-network macroscopic planning packages.',
  ];

  if (V1_UE / r1_cap > 1.0 || V2_UE / r2_cap > 1.0) {
    warningsFa.push(
      `فوق‌اشباع در تعادل شبکه: نسبت حجم به ظرفیت مسیر ۱ (${(V1_UE / r1_cap).toFixed(2)}) یا مسیر ۲ (${(V2_UE / r2_cap).toFixed(2)}) از ۱.۰ فراتر رفته است؛ سیاست مدیریت تقاضا (TDM) یا تقویت حمل‌ونقل همگانی بررسی شود.`
    );
    warningsEn.push(
      `Network oversaturation: V/C ratio exceeds 1.0 (Route 1 = ${(V1_UE / r1_cap).toFixed(2)}, Route 2 = ${(V2_UE / r2_cap).toFixed(2)}); evaluate TDM or transit mode-shift measures.`
    );
  }
  if (P_car_pct > 80) {
    warningsFa.push(
      `سهم خودروی شخصی به ${P_car_pct.toFixed(1)}% رسیده است؛ افزایش جذابیت/سرعت خط حمل‌ونقل عمومی (TOD / BRT) برای تعادل پایدار توصیه می‌شود.`
    );
    warningsEn.push(
      `Private auto share is ${P_car_pct.toFixed(1)}%; improving transit utility (BRT headway, park-and-ride, or TOD) is recommended.`
    );
  }
  const savingsMinPct = TSTT_UE_vehhr > 0 ? ((TSTT_UE_vehhr - TSTT_SO_vehhr) / TSTT_UE_vehhr) * 100 : 0;
  if (savingsMinPct > 0.2) {
    warningsFa.push(
      `شکاف تعادل کاربر و بهینه سیستم: خودخواهی رانندگان (${TSTT_UE_vehhr.toFixed(1)} veh·h) معادل ${savingsMinPct.toFixed(1)}٪ زمان سفر کل بیشتر از حالت بهینه سیستم (${TSTT_SO_vehhr.toFixed(1)} veh·h) ایجاد می‌کند.`
    );
    warningsEn.push(
      `Wardrop UE vs. SO gap: User equilibrium consumes ${savingsMinPct.toFixed(1)}% more total system travel time than System Optimum (${TSTT_UE_vehhr.toFixed(1)} vs. ${TSTT_SO_vehhr.toFixed(1)} veh·h).`
    );
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'T_i1', labelFa: 'توزیع سفر گرانشی به مقصد ۱ (T_i1)', labelEn: 'Gravity Trips to Zone 1 (T_i1)', value: T_i1, unit: 'trips/h', decimals: 0, highlight: true },
      { id: 'T_i2', labelFa: 'توزیع سفر گرانشی به مقصد ۲ (T_i2)', labelEn: 'Gravity Trips to Zone 2 (T_i2)', value: T_i2, unit: 'trips/h', decimals: 0 },
      { id: 'P_car_pct', labelFa: 'سهم شیوه خودروی شخصی (Logit P_auto)', labelEn: 'Auto Mode Share (Logit)', value: P_car_pct, unit: '%', decimals: 1, highlight: true },
      { id: 'P_tr_pct', labelFa: 'سهم شیوه حمل‌ونقل عمومی (P_transit)', labelEn: 'Transit / BRT Mode Share', value: P_tr_pct, unit: '%', decimals: 1 },
      { id: 'V1_UE', labelFa: 'جریان تعادل کاربر مسیر ۱ (V₁* UE)', labelEn: 'Route 1 Equilibrium Flow (V₁*)', value: V1_UE, unit: 'veh/h', decimals: 0, highlight: true },
      { id: 'V2_UE', labelFa: 'جریان تعادل کاربر مسیر ۲ (V₂* UE)', labelEn: 'Route 2 Equilibrium Flow (V₂*)', value: V2_UE, unit: 'veh/h', decimals: 0 },
      { id: 't_eq_min', labelFa: 'زمان سفر تعادلی مسیرهای فعال (t₁* , t₂*)', labelEn: 'Equilibrium Travel Time (t₁*)', value: t1_UE, unit: 'min', decimals: 2, highlight: true },
      { id: 'TSTT_UE', labelFa: 'کل زمان سفر سیستم در تعادل کاربر (TSTT_UE)', labelEn: 'Total System Travel Time (UE)', value: TSTT_UE_vehhr, unit: 'veh·h', decimals: 1 },
      { id: 'TSTT_SO', labelFa: 'کل زمان سفر بهینه سیستم (Wardrop 2nd SO)', labelEn: 'System Optimum Travel Time (SO)', value: TSTT_SO_vehhr, unit: 'veh·h', decimals: 1 },
    ],
    steps: [
      {
        labelFa: '۱. مدل گرانشی توزیع سفر: محاسبه ضرایب اصطکاک (F_ij = t_ij^-γ) و ماتریس T_ij',
        labelEn: '1. Gravity Trip Distribution: Friction Factors & Origin-Destination Split',
        eqLatex: `F_{i1}=${t1}^{-${gamma.toFixed(1)}},\\;F_{i2}=${t2}^{-${gamma.toFixed(1)}}\\implies T_{i1}=${Pi.toFixed(0)}\\times\\frac{${A1}F_{i1}}{${A1}F_{i1}+${A2}F_{i2}}=${T_i1.toFixed(0)}\\;\\text{trips/h},\\;T_{i2}=${T_i2.toFixed(0)}`,
      },
      {
        labelFa: '۲. مدل انتخاب شیوه لوجیت چندجمله‌ای (MNL) و تقسیم تقاضا',
        labelEn: '2. Multinomial Logit (MNL) Mode Choice Probabilities & Ridership',
        eqLatex: `P_{\\text{auto}}=\\frac{e^{${U_car.toFixed(2)}}}{e^{${U_car.toFixed(2)}}+e^{${U_transit.toFixed(2)}}}=${P_car_pct.toFixed(1)}\\%\\;(${V_car_trips.toFixed(0)}),\\quad P_{\\text{transit}}=${P_tr_pct.toFixed(1)}\\%\\;(${V_tr_trips.toFixed(0)})`,
      },
      {
        labelFa: '۳. تخصیص تعادل کاربر واردروپ (Wardrop UE) با تابع تأخیر–حجم BPR',
        labelEn: '3. Wardrop User Equilibrium Assignment via Standard BPR Volume-Delay',
        eqLatex: `t_1(V_1^*)=${r1_t0.toFixed(1)}\\!\\left[1+0.15\\!\\left(\\frac{${V1_UE.toFixed(0)}}{${r1_cap.toFixed(0)}}\\right)^4\\right]=${t1_UE.toFixed(2)}\\;\\text{min},\\quad t_2(${V2_UE.toFixed(0)})=${t2_UE.toFixed(2)}\\;\\text{min}`,
      },
      {
        labelFa: '۴. مقایسه زمان سفر کل تعادل کاربر (UE) با بهینه سیستم (Wardrop 2nd SO)',
        labelEn: '4. Total System Travel Time Comparison: User Equilibrium (UE) vs. System Optimum (SO)',
        eqLatex: `TSTT_{\\text{UE}}=${TSTT_UE_vehhr.toFixed(1)}\\;\\text{veh}\\!\\cdot\\!\\text{h}\\quad\\text{vs.}\\quad TSTT_{\\text{SO}}=${TSTT_SO_vehhr.toFixed(1)}\\;\\text{veh}\\!\\cdot\\!\\text{h}\\;(V_{1,\\text{SO}}=${V1_SO.toFixed(0)})`,
      },
    ],
  };
  }

  if (mode === 'safety_audit') {
  const L_km = raw.saf_L_km ?? 3.5;
  const AADT = raw.saf_AADT ?? 18500;
  const T_yr = raw.saf_years ?? 3.0;
  const N_obs = raw.saf_obs_crashes ?? 68;
  const N_KA = raw.saf_fatal_crashes ?? 12;
  const SPF_yr = raw.saf_spf_per_yr ?? 14.5;
  const k_disp = raw.saf_k_disp ?? 0.35;
  const CMF = raw.saf_cmf_counter ?? 0.68;
  const V_saf = raw.saf_v_kmh ?? 90;
  const W_saf = raw.saf_lane_w ?? 3.65;

  if (!allFinite([L_km, AADT, T_yr, N_obs, N_KA, SPF_yr, k_disp, CMF, V_saf, W_saf])) {
    return invalid('ورودی نامعتبر: مقادیر عددی ایمنی راه را بررسی کنید.', 'Invalid numeric inputs for road safety solver.');
  }
  if (L_km <= 0 || AADT <= 0 || T_yr <= 0 || N_obs < 0 || N_KA < 0 || N_KA > N_obs) {
    return invalid(
      'طول قطعه، AADT و مدت مطالعه باید مثبت باشند و تصادفات فوتی/شدید (K+A) باید بین ۰ تا کل تصادفات مشاهده‌شده باشد.',
      'Segment length, AADT, and study years must be > 0; severe crashes (K+A) must satisfy 0 <= K+A <= Observed Total.'
    );
  }
  if (SPF_yr <= 0 || k_disp < 0 || k_disp > 5 || CMF <= 0.05 || CMF > 2.0 || V_saf < 20 || V_saf > 140 || W_saf <= 0 || W_saf > 12) {
    return invalid(
      'SPF > 0، ضریب پراکندگی بیز k بین ۰ تا ۵، CMF بین ۰.۰۵ تا ۲.۰، سرعت بین ۲۰ تا ۱۴۰ km/h و عرض انحراف بین ۰ تا ۱۲ متر باشند.',
      'Valid ranges: SPF>0, k in [0,5], CMF in (0.05,2.0], Speed in [20,140] km/h, Lane Shift in (0,12] m.'
    );
  }

  // Segment Exposure Crash Rate (per million vehicle-km)
  const exposureMvk = (365 * T_yr * AADT * L_km) / 1e6;
  const R_seg = N_obs / exposureMvk;
  const R_severe = N_KA / exposureMvk;

  // Empirical Bayes (AASHTO HSM)
  const N_pred_tot = SPF_yr * T_yr;
  const EB_weight = 1 / (1 + k_disp * N_pred_tot);
  const N_EB_tot = EB_weight * N_pred_tot + (1 - EB_weight) * N_obs;
  const N_EB_yr = N_EB_tot / T_yr;
  const PSI_yr = N_EB_yr - SPF_yr;

  // Countermeasure Impact via CMF & CRF
  const CRF_pct = (1 - CMF) * 100;
  const N_after_yr = N_EB_yr * CMF;
  const crashes_saved_yr = N_EB_yr - N_after_yr;

  // Work-Zone Merging Taper Length (Metric adaptation of FHWA/MUTCD formula)
  const taper_m = V_saf <= 65 ? (W_saf * V_saf * V_saf) / 155 : 0.625 * W_saf * V_saf;

  const warningsFa: string[] = [
    'یادآوری آموزشی (داده فرضی): ارقام تصادف واردشده فرضی و آزمایشگاهی هستند؛ استفاده حرفه‌ای مطابق AASHTO HSM نیازمند کالیبراسیون توابع SPF و ضریب پراکندگی k با داده‌های بومی است.',
  ];
  const warningsEn: string[] = [
    'Educational scope note (hypothetical inputs): Crash counts here are hypothetical; official AASHTO HSM screening requires locally calibrated SPF models and Negative Binomial overdispersion k.',
  ];

  if (PSI_yr > 1.0) {
    warningsFa.push(
      `نقطه پرتصادف تأییدشده (PSI = +${PSI_yr.toFixed(2)} تصادف/سال): حتی پس از تصحیح رگرسیون به میانگین بیز تجربی، قطعه فراتر از میانگین شبکه قرار دارد و مستحق اولویت اصلاح ایمنی است.`
    );
    warningsEn.push(
      `Verified excess crash potential (PSI = +${PSI_yr.toFixed(2)} crashes/yr): After Empirical Bayes RTM adjustment, site exceeds reference SPF average and warrants priority treatment.`
    );
  }
  const severePct = N_obs > 0 ? (N_KA / N_obs) * 100 : 0;
  if (severePct >= 15) {
    warningsFa.push(
      `سهم بالای تصادفات منجر به فوت و جرح شدید (${severePct.toFixed(1)}٪): اعمال راهکارهای سیستم ایمن (Safe System) نظیر کنترل سرعت، حاشیه بخشنده و حفاظ ایمنی MASH در اولویت فوری است.`
    );
    warningsEn.push(
      `High fatal/severe share (${severePct.toFixed(1)}%): Immediate Safe System kinetic-energy controls (forgiving clear zones, barriers, speed management) are advised.`
    );
  }
  if (CMF >= 1.0) {
    warningsFa.push('ضریب CMF ≥ 1.0 نشان می‌دهد اقدام انتخاب‌شده کاهش‌دهنده تصادف نیست؛ اقدام اصلاحی جایگزین بررسی شود.');
    warningsEn.push('CMF >= 1.0 indicates no crash reduction benefit from the candidate countermeasure; select an alternative treatment.');
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'R_seg', labelFa: 'نرخ تصادف قطعه (در میلیون وسیله-کیلومتر)', labelEn: 'Segment Crash Rate (R_seg)', value: R_seg, unit: 'cr / M·veh·km', decimals: 2, highlight: true },
      { id: 'R_severe', labelFa: 'نرخ تصادفات شدید و فوتی (K+A)', labelEn: 'Severe & Fatal Rate (K+A)', value: R_severe, unit: 'cr / M·veh·km', decimals: 3 },
      { id: 'N_pred_tot', labelFa: 'پیش‌بینی پایه مدل SPF در دوره مطالعه', labelEn: 'Total SPF Predicted (N_pred)', value: N_pred_tot, unit: 'crashes', decimals: 1 },
      { id: 'EB_weight', labelFa: 'ضریب وزن‌دهی بیز تجربی (w)', labelEn: 'Empirical Bayes Weight (w)', value: EB_weight, unit: '', decimals: 3 },
      { id: 'N_EB_tot', labelFa: 'تخمین مورد انتظار بیز تجربی (N_EB)', labelEn: 'EB Expected Crashes (N_EB)', value: N_EB_tot, unit: 'crashes', decimals: 1, highlight: true },
      { id: 'PSI_yr', labelFa: 'پتانسیل بهبود ایمنی سالانه (PSI)', labelEn: 'Annual Safety Potential (PSI)', value: PSI_yr, unit: 'crashes/yr', decimals: 2, highlight: true },
      { id: 'CRF_pct', labelFa: 'ضریب کاهش تصادف اقدام اصلاحی (CRF)', labelEn: 'Crash Reduction Factor (CRF)', value: CRF_pct, unit: '%', decimals: 1 },
      { id: 'crashes_saved_yr', labelFa: 'تصادفات پیشگیری‌شده سالانه (ΔN)', labelEn: 'Annual Crashes Prevented (ΔN)', value: crashes_saved_yr, unit: 'crashes/yr', decimals: 2, highlight: true },
      { id: 'taper_m', labelFa: 'حداقل طول تیپر ادغام کارگاه جاده‌ای (L_taper)', labelEn: 'Work-Zone Merging Taper Length', value: taper_m, unit: 'm', decimals: 1 },
    ],
    steps: [
      {
        labelFa: '۱. محاسبه نرخ تصادف مبتنی بر تردد و طول قطعه (Exposure Rate)',
        labelEn: '1. Traffic-Exposure Crash Rate Calculation (Million Vehicle-Kilometers)',
        eqLatex: `R_{\\text{seg}} = \\frac{${N_obs}\\times 10^6}{365\\times ${T_yr}\\times ${AADT.toFixed(0)}\\times ${L_km.toFixed(2)}} = ${R_seg.toFixed(2)}\\;\\text{crashes / M}\\cdot\\text{veh}\\cdot\\text{km}`,
      },
      {
        labelFa: '۲. تعدیل رگرسیون به میانگین با روش بیز تجربی (AASHTO HSM EB)',
        labelEn: '2. Empirical Bayes (EB) Weight & Expected Crash Frequency',
        eqLatex: `w = \\frac{1}{1+${k_disp.toFixed(2)}(${N_pred_tot.toFixed(1)})}=${EB_weight.toFixed(3)},\\quad N_{\\text{EB}}=w(${N_pred_tot.toFixed(1)})+(1-w)(${N_obs})=${N_EB_tot.toFixed(1)}\\;\\text{crashes}`,
      },
      {
        labelFa: '۳. پتانسیل بهبود سالانه (PSI) و اثر اقدام اصلاحی با CMF',
        labelEn: '3. Safety Improvement Potential (PSI) & CMF Countermeasure Benefit',
        eqLatex: `PSI = \\frac{${N_EB_tot.toFixed(1)}-${N_pred_tot.toFixed(1)}}{${T_yr}}=${PSI_yr.toFixed(2)}\\;/\\text{yr},\\quad \\Delta N = ${N_EB_yr.toFixed(2)}(1-${CMF.toFixed(2)})=${crashes_saved_yr.toFixed(2)}\\;\\text{saved/yr}`,
      },
      {
        labelFa: '۴. کنترل طول تیپر انتقال خط کارگاه جاده‌ای بر اساس سرعت طرح و عرض انحراف',
        labelEn: '4. Work-Zone Merging Taper Length Check (SI MUTCD Metric Form)',
        eqLatex: V_saf <= 65
          ? `L_{\\text{taper}} = \\frac{W\\,V^2}{155} = \\frac{${W_saf.toFixed(2)}\\times ${V_saf.toFixed(0)}^2}{155} = ${taper_m.toFixed(1)}\\;\\text{m}`
          : `L_{\\text{taper}} = 0.625\\,W\\,V = 0.625\\times ${W_saf.toFixed(2)}\\times ${V_saf.toFixed(0)} = ${taper_m.toFixed(1)}\\;\\text{m}`,
      },
    ],
  };
  }

  if (mode === 'drainage_culvert') {
  const A_ha = raw.drn_A_ha ?? 6.5;
  const C_rat = raw.drn_C_rational ?? 0.62;
  const I_mmhr = raw.drn_I_mmhr ?? 78;
  const L_basin = raw.drn_L_basin_m ?? 420;
  const S_basin_pct = raw.drn_S_basin_pct ?? 3.5;
  const CN = raw.drn_CN ?? 78;
  const P24_mm = raw.drn_P24_mm ?? 85;
  const b_ditch = raw.drn_ditch_b_m ?? 0.8;
  const y_ditch = raw.drn_ditch_y_m ?? 0.55;
  const S0_pct = raw.drn_S0_pct ?? 1.2;
  const n_ditch = raw.drn_n_ditch ?? 0.02;
  const D_culv = raw.drn_culv_D_m ?? 0.9;

  if (!allFinite([A_ha, C_rat, I_mmhr, L_basin, S_basin_pct, CN, P24_mm, b_ditch, y_ditch, S0_pct, n_ditch, D_culv])) {
    return invalid('ورودی نامعتبر: مقادیر عددی هیدرولوژی و آبرو را بررسی کنید.', 'Invalid numeric inputs for drainage & culvert solver.');
  }
  if (A_ha <= 0 || A_ha > 500 || C_rat <= 0 || C_rat > 1.0 || I_mmhr <= 0 || I_mmhr > 400 || L_basin <= 0 || S_basin_pct <= 0 || S_basin_pct > 60) {
    return invalid(
      'مساحت حوضه در (0, 500] هکتار، ضریب رواناب در (0, 1]، شدت بارش در (0, 400] mm/h، طول آبراهه > 0 و شیب حوضه در (0, 60]% باشند.',
      'Valid basin bounds: 0 < A <= 500 ha, 0 < C <= 1.0, 0 < I <= 400 mm/h, L > 0, 0 < S_b <= 60%.'
    );
  }
  if (CN < 25 || CN > 99 || P24_mm <= 0 || P24_mm > 800 || b_ditch <= 0 || y_ditch <= 0 || S0_pct <= 0 || S0_pct > 25 || n_ditch < 0.01 || n_ditch > 0.15 || D_culv < 0.3 || D_culv > 5.0) {
    return invalid(
      'CN بین ۲۵ تا ۹۹، بارش ۲۴ساعته > 0، ابعاد قنو (b, y) > 0، شیب طولی در (0, 25]%، زبری مانینگ در [0.01, 0.15] و قطر کالورت بین ۰.۳ تا ۵ متر الزامی است.',
      'Valid hydraulic bounds: CN in [25,99], P24 in (0,800] mm, b,y > 0, S0 in (0,25]%, n in [0.01,0.15], D in [0.3,5.0] m.'
    );
  }

  // 1. Kirpich Time of Concentration (L in m, S_b dimensionless)
  const S_basin = S_basin_pct / 100;
  const tc_min = 0.0195 * Math.pow(L_basin, 0.77) * Math.pow(S_basin, -0.385);

  // 2. SI Rational Peak Runoff
  const Q_peak = (C_rat * I_mmhr * A_ha) / 360;
  const Q_lps = Q_peak * 1000;

  // 3. SCS Curve Number Runoff Depth (mm)
  const S_scs_mm = 25400 / CN - 254;
  const Ia_mm = 0.2 * S_scs_mm;
  const Q_scs_mm = P24_mm > Ia_mm ? Math.pow(P24_mm - Ia_mm, 2) / (P24_mm + 0.8 * S_scs_mm) : 0;

  // 4. Trapezoidal Roadside Ditch Hydraulics (1V:2H side slopes, z = 2.0)
  const z_side = 2.0;
  const S0 = S0_pct / 100;
  const A_ditch = (b_ditch + z_side * y_ditch) * y_ditch;
  const P_ditch = b_ditch + 2 * y_ditch * Math.sqrt(1 + z_side * z_side);
  const Rh_ditch = A_ditch / P_ditch;
  const Q_ditch_cap = (1 / n_ditch) * A_ditch * Math.pow(Rh_ditch, 2 / 3) * Math.sqrt(S0);
  const V_ditch = Q_ditch_cap / A_ditch;
  const ditchUtilPct = (Q_peak / Q_ditch_cap) * 100;

  // 5. Circular Reinforced Concrete Pipe Culvert (n = 0.013) + Educational Inlet-Control Check
  const n_pipe = 0.013;
  const A_pipe = (Math.PI * D_culv * D_culv) / 4;
  const Rh_pipe = D_culv / 4;
  const Q_culv_full = (1 / n_pipe) * A_pipe * Math.pow(Rh_pipe, 2 / 3) * Math.sqrt(S0);
  const V_culv_design = Q_peak / A_pipe;
  const culvUtilPct = (Q_peak / Q_culv_full) * 100;
  // Educational Submerged-Orifice Headwater Estimate (Cd = 0.62 square-edge headwall)
  const Cd_orifice = 0.62;
  const HW_est_m = 0.5 * D_culv + Math.pow(Q_peak / (Cd_orifice * A_pipe), 2) / (2 * G_GRAVITY);
  const HW_D_ratio = HW_est_m / D_culv;

  const warningsFa: string[] = [
    'یادآوری آموزشی (FHWA HEC-22 / HDS-5): نتایج بر پایه معادلات بسته هیدرولیک مقدماتی هستند؛ طراحی نهایی آبرو و پروفیل برگشت آب نیازمند تحلیل کامل کنترل ورودی/خروجی در HY-8 یا HEC-RAS است.',
  ];
  const warningsEn: string[] = [
    'Educational scope note (FHWA HEC-22 / HDS-5): Closed-form ditch and orifice-headwater screening is educational; final culvert barrels and backwater profiles must be verified in FHWA HY-8 or HEC-RAS.',
  ];

  if (A_ha > 80) {
    warningsFa.push(
      `مساحت حوضه (${A_ha.toFixed(1)} هکتار) از حد معمول روش منطقی (~۸۰ هکتار) فراتر رفته است؛ استفاده از هیدروگراف واحد SCS توصیه می‌شود.`
    );
    warningsEn.push(
      `Catchment area (${A_ha.toFixed(1)} ha) exceeds typical Rational Method applicability (~80 ha); verify peak flow with SCS unit hydrograph routing.`
    );
  }
  if (Q_peak > Q_ditch_cap) {
    warningsFa.push(
      `سرریز قنو کناری! دبی رواناب (${Q_peak.toFixed(2)} m³/s) از ظرفیت مانینگ قنو (${Q_ditch_cap.toFixed(2)} m³/s) بیشتر است؛ عرض کف یا عمق قنو را افزایش دهید.`
    );
    warningsEn.push(
      `Roadside ditch overtopping! Design runoff (${Q_peak.toFixed(2)} m³/s) exceeds ditch Manning capacity (${Q_ditch_cap.toFixed(2)} m³/s).`
    );
  }
  if (V_ditch > 2.2) {
    warningsFa.push(
      `سرعت جریان در قنو (${V_ditch.toFixed(2)} m/s) از آستانه خاک بدون پوشش فراتر است؛ اجرای پوشش سنگ‌چین (Riprap) یا لاینینگ بتنی الزامی است.`
    );
    warningsEn.push(
      `Ditch velocity (${V_ditch.toFixed(2)} m/s) exceeds unlined soil erosion limits; specify riprap or concrete channel lining.`
    );
  } else if (V_ditch < 0.6) {
    warningsFa.push(
      `سرعت کم جریان در قنو (${V_ditch.toFixed(2)} m/s < 0.6 m/s): احتمال ته‌نشینی گل‌ولای و کاهش مقطع مفید در طول زمان وجود دارد.`
    );
    warningsEn.push(
      `Low ditch velocity (${V_ditch.toFixed(2)} m/s < 0.6 m/s) risks sediment deposition.`
    );
  }
  if (Q_peak > Q_culv_full || HW_D_ratio > 1.2) {
    warningsFa.push(
      `هشدار بالاآب یا پرشدگی کالورت: نسبت HW/D = ${HW_D_ratio.toFixed(2)} یا نسبت بهره‌برداری ${culvUtilPct.toFixed(0)}٪ بالا است؛ قطر کالورت D را افزایش دهید یا از دهانه دوقلو استفاده کنید.`
    );
    warningsEn.push(
      `Elevated culvert headwater/utilization (HW/D = ${HW_D_ratio.toFixed(2)}, load = ${culvUtilPct.toFixed(0)}%): upsize culvert diameter D or use twin barrels to protect roadway embankment.`
    );
  }
  if (V_culv_design > 3.0) {
    warningsFa.push(
      `سرعت خروجی کالورت (${V_culv_design.toFixed(2)} m/s > 3.0 m/s) خطر آب‌شستگی شدید دارد؛ اجرای حوضچه آرامش یا بستر سنگ‌چین حفاظتی (Riprap Apron) در خروجی ضروری است.`
    );
    warningsEn.push(
      `High culvert outlet velocity (${V_culv_design.toFixed(2)} m/s > 3.0 m/s) requires downstream riprap scour apron or energy dissipator.`
    );
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'tc_min', labelFa: 'زمان تمرکز حوضه کیرپیچ (t_c)', labelEn: 'Kirpich Time of Concentration (t_c)', value: tc_min, unit: 'min', decimals: 1 },
      { id: 'Q_peak', labelFa: 'دبی اوج سیلاب روش منطقی (Q_peak)', labelEn: 'Rational Peak Discharge (Q_peak)', value: Q_peak, unit: 'm³/s', decimals: 3, highlight: true },
      { id: 'Q_lps', labelFa: 'دبی اوج بر حسب لیتر بر ثانیه', labelEn: 'Peak Discharge (L/s)', value: Q_lps, unit: 'L/s', decimals: 0 },
      { id: 'Q_scs_mm', labelFa: 'ارتفاع رواناب ۲۴ساعته SCS-CN', labelEn: 'SCS-CN Direct Runoff Depth', value: Q_scs_mm, unit: 'mm', decimals: 1 },
      { id: 'Q_ditch_cap', labelFa: 'ظرفیت هیدرولیکی قنو مانینگ (Q_ditch)', labelEn: 'Manning Ditch Capacity (Q_ditch)', value: Q_ditch_cap, unit: 'm³/s', decimals: 3, highlight: true },
      { id: 'V_ditch', labelFa: 'سرعت جریان تمام‌پر قنو (V_ditch)', labelEn: 'Ditch Flow Velocity (V_ditch)', value: V_ditch, unit: 'm/s', decimals: 2 },
      { id: 'ditchUtilPct', labelFa: 'درصد اشغال ظرفیت قنو (Q_peak / Q_ditch)', labelEn: 'Ditch Capacity Utilization', value: ditchUtilPct, unit: '%', decimals: 1 },
      { id: 'Q_culv_full', labelFa: 'ظرفیت تمام‌لوله کالورت بتنی (n=0.013)', labelEn: 'Full Concrete Culvert Capacity', value: Q_culv_full, unit: 'm³/s', decimals: 3, highlight: true },
      { id: 'V_culv_design', labelFa: 'سرعت متوسط خروجی کالورت در دبی طرح', labelEn: 'Culvert Design Flow Velocity', value: V_culv_design, unit: 'm/s', decimals: 2 },
      { id: 'HW_D_ratio', labelFa: 'نسبت تخمینی بالاآب ورودی به قطر (HW/D)', labelEn: 'Estimated Inlet Headwater Ratio (HW/D)', value: HW_D_ratio, unit: '', decimals: 2, highlight: true },
    ],
    steps: [
      {
        labelFa: '۱. زمان تمرکز کیرپیچ و دبی اوج سیلاب طرح (روش منطقی SI)',
        labelEn: '1. Kirpich Time of Concentration & Rational Peak Runoff',
        eqLatex: `t_c = 0.0195(${L_basin.toFixed(0)})^{0.77}(${S_basin.toFixed(4)})^{-0.385} = ${tc_min.toFixed(1)}\\;\\text{min},\\quad Q_{\\text{peak}} = \\frac{${C_rat.toFixed(2)}\\times ${I_mmhr.toFixed(1)}\\times ${A_ha.toFixed(2)}}{360} = ${Q_peak.toFixed(3)}\\;\\text{m}^3/\\text{s}`,
      },
      {
        labelFa: '۲. ارتفاع رواناب حوضه با شماره منحنی SCS-CN در بارش ۲۴ ساعته',
        labelEn: '2. SCS Curve Number Direct Runoff Depth Calculation',
        eqLatex:
          P24_mm <= 0.2 * S_scs_mm
            ? `S = \\frac{25400}{${CN.toFixed(0)}} - 254 = ${S_scs_mm.toFixed(1)}\\;\\text{mm},\\quad P_{24}=${P24_mm.toFixed(1)} \\le I_a=${(0.2 * S_scs_mm).toFixed(1)} \\implies Q_{\\text{SCS}} = 0.0\\;\\text{mm}`
            : `S = \\frac{25400}{${CN.toFixed(0)}} - 254 = ${S_scs_mm.toFixed(1)}\\;\\text{mm},\\quad Q_{\\text{SCS}} = \\frac{(${P24_mm.toFixed(1)} - 0.2S)^2}{${P24_mm.toFixed(1)} + 0.8S} = ${Q_scs_mm.toFixed(1)}\\;\\text{mm}`,
      },
      {
        labelFa: '۳. ظرفیت قنو ذوزنقه‌ای کنار راه با معادله مانینگ (شیب دیواره 1V:2H)',
        labelEn: '3. Trapezoidal Roadside Ditch Manning Capacity (1V:2H Side Slope)',
        eqLatex: `A_d = ${A_ditch.toFixed(2)}\\;\\text{m}^2,\\;R_h=${Rh_ditch.toFixed(3)}\\;\\text{m}\\implies Q_{\\text{ditch}} = \\frac{1}{${n_ditch.toFixed(3)}}A_d R_h^{2/3}\\sqrt{${S0.toFixed(4)}} = ${Q_ditch_cap.toFixed(3)}\\;\\text{m}^3/\\text{s}\\;(${V_ditch.toFixed(2)}\\;\\text{m/s})`,
      },
      {
        labelFa: '۴. کنترل ظرفیت تمام‌جریان کالورت بتنی و تخمین بالاآب ورودی (HW/D)',
        labelEn: '4. Circular RC Pipe Culvert Capacity & Educational Headwater Ratio (HW/D)',
        eqLatex: `Q_{\\text{full}}(D=${D_culv.toFixed(2)}\\text{m}) = ${Q_culv_full.toFixed(3)}\\;\\text{m}^3/\\text{s},\\quad HW \\approx \\frac{D}{2} + \\frac{(Q/0.62A)^2}{2g} = ${HW_est_m.toFixed(2)}\\;\\text{m}\\;\\left(\\frac{HW}{D}=${HW_D_ratio.toFixed(2)}\\right)`,
      },
    ],
  };
  }

  if (mode === 'construction_maintenance') {
    const Ac1_c = raw.con_Ac1_m2 ?? 28;
  const Ac2_c = raw.con_Ac2_m2 ?? 44;
  const Af1_c = raw.con_Af1_m2 ?? 14;
  const Af2_c = raw.con_Af2_m2 ?? 20;
  const L_st_c = raw.con_L_st_m ?? 100;
  const swell_pct = raw.con_swell_pct ?? 25;
  const shrink_pct = raw.con_shrink_pct ?? 12;
  const haul_dist = raw.con_haul_dist_m ?? 520;
  const free_haul = raw.con_free_haul_m ?? 300;
  const truck_cap = raw.con_truck_cap_m3 ?? 16;
  const cycle_min = raw.con_cycle_min ?? 18;
  const exc_rate = raw.con_exc_m3hr ?? 220;
  const pci_now = raw.con_pci_now ?? 68;
  const lcca_cap = raw.con_lcca_cap_k ?? 420;
  const lcca_rate_pct = raw.con_lcca_rate_pct ?? 5.0;
  const lcca_life = raw.con_lcca_life_yr ?? 12;

  if (
    !allFinite([
      Ac1_c,
      Ac2_c,
      Af1_c,
      Af2_c,
      L_st_c,
      swell_pct,
      shrink_pct,
      haul_dist,
      free_haul,
      truck_cap,
      cycle_min,
      exc_rate,
      pci_now,
      lcca_cap,
      lcca_rate_pct,
      lcca_life,
    ])
  ) {
    return invalid(
      'ورودی نامعتبر: مقادیر عددی عملیات خاکی، ناوگان و نگهداری راه را بررسی کنید.',
      'Invalid numeric inputs for construction & maintenance solver.'
    );
  }
  if (
    Ac1_c < 0 ||
    Ac2_c < 0 ||
    Af1_c < 0 ||
    Af2_c < 0 ||
    L_st_c <= 0 ||
    swell_pct < 0 ||
    swell_pct > 100 ||
    shrink_pct < 0 ||
    shrink_pct >= 50 ||
    haul_dist < 0 ||
    free_haul < 0
  ) {
    return invalid(
      'مساحت‌ها >= 0، طول بازه > 0، درصد تورم در [0, 100]، درصد انقباض در [0, 50) و فواصل حمل >= 0 الزامی است.',
      'Section areas >= 0, station spacing > 0, swell in [0, 100]%, shrinkage in [0, 50)%, and haul distances >= 0 required.'
    );
  }
  if (
    truck_cap <= 0 ||
    cycle_min <= 0 ||
    exc_rate <= 0 ||
    pci_now < 0 ||
    pci_now > 100 ||
    lcca_cap <= 0 ||
    lcca_rate_pct < 0 ||
    lcca_rate_pct > 25 ||
    lcca_life < 1 ||
    lcca_life > 60
  ) {
    return invalid(
      'ظرفیت کامیون، زمان چرخه و تولید بیل > 0؛ شاخص PCI در [0, 100]؛ هزینه LCCA > 0؛ نرخ تنزیل در [0, 25]% و عمر طرح بین ۱ تا ۶۰ سال باشد.',
      'Truck capacity, cycle time & loader rate > 0; PCI in [0, 100]; LCCA cost > 0; discount rate in [0, 25]%; analysis life in [1, 60] yr.'
    );
  }

  // 1. Earthwork Volume Conversions (BCM -> LCM -> CCM) & Mass-Haul Overhaul
  const V_cut_bank = 0.5 * (Ac1_c + Ac2_c) * L_st_c;
  const V_cut_loose = V_cut_bank * (1 + swell_pct / 100);
  const V_cut_comp = V_cut_bank * (1 - shrink_pct / 100);
  const V_fill_comp = 0.5 * (Af1_c + Af2_c) * L_st_c;
  const netBalance_ccm = V_cut_comp - V_fill_comp;
  const overhaulDist_m = Math.max(0, haul_dist - free_haul);
  const hauledCompVol = Math.min(V_cut_comp, V_fill_comp);
  const overhaul_m3km = (hauledCompVol * overhaulDist_m) / 1000;

  // 2. Excavator–Dump Truck Fleet Matching (50-min effective working hour)
  const truck_cycle_cap = truck_cap * (50 / cycle_min);
  const trucks_needed = Math.max(1, Math.ceil(exc_rate / truck_cycle_cap));
  const fleet_prod_lcm = Math.min(exc_rate, trucks_needed * truck_cycle_cap);
  const haul_hours = V_cut_loose > 0 ? V_cut_loose / fleet_prod_lcm : 0;

  // 3. Maintenance Trigger & FHWA LCCA Equivalent Uniform Annual Cost (EUAC)
  const r_disc = lcca_rate_pct / 100;
  const crf =
    r_disc === 0
      ? 1 / lcca_life
      : (r_disc * Math.pow(1 + r_disc, lcca_life)) / (Math.pow(1 + r_disc, lcca_life) - 1);
  const euac_cost_yr = lcca_cap * crf;

  const pciTierFa =
    pci_now >= 85
      ? 'وضعیت عالی (۸۵–۱۰۰): نگهداری عادی و درزگیری موضعی کافی است.'
      : pci_now >= 70
      ? 'بازه طلایی نگهداری پیشگیرانه (۷۰–۸۴): اجرای فوگ‌سیل، اسلاری‌سیل یا چیپ‌سیل عمر روسازی را با حداقل هزینه افزایش می‌دهد.'
      : pci_now >= 55
      ? 'وضعیت متوسط رو به افت (۵۵–۶۹): آستانه مداخله اصلاحی سبک (میکروسرفیسینگ یا تراش و روکش نازک) پیش از شکست سازه‌ای.'
      : pci_now >= 40
      ? 'وضعیت ضعیف (۴۰–۵۴): نیازمند روکش تقویتی سازه‌ای یا بازیافت سرد/گرم درجا (CIR / HIR).'
      : 'وضعیت بحرانی زیر ۴۰: آسیب سازه‌ای شدید؛ بازسازی کامل لایه‌ها یا بازیافت تمام‌عمق (FDR) ضروری است.';

  const pciTierEn =
    pci_now >= 85
      ? 'Good PCI (85–100): Routine crack sealing preserves surface integrity.'
      : pci_now >= 70
      ? 'Preventive Sweet-Spot (PCI 70–84): Fog seal, slurry seal, or chip seal maximizes life per cost unit.'
      : pci_now >= 55
      ? 'Fair/Declining PCI (55–69): Schedule microsurfacing or thin mill-and-overlay before rapid structural decay.'
      : pci_now >= 40
      ? 'Poor PCI (40–54): Structural strengthening overlay or in-place recycling (CIR / HIR) needed.'
      : 'Critical PCI (< 40): Severe structural distress; full-depth reclamation (FDR) or reconstruction required.';

  const warningsFa: string[] = [
    'یادآوری آموزشی (FHWA LCCA / ASTM D6433): مدل ناوگان با ساعت مؤثر ۵۰ دقیقه و تحلیل LCCA بدون هزینه‌های کاربر راه تنظیم شده است؛ صورت‌وضعیت و زمان‌بندی قطعی پروژه‌ها باید مطابق فهرست بهای مصوب و تحلیل شبکه انجام شود.',
    pciTierFa,
  ];
  const warningsEn: string[] = [
    'Educational scope note (FHWA LCCA / ASTM D6433): Fleet balancing uses a standard 50-min operating hour and agency-only EUAC; production bids must include user delay costs and official unit-price schedules.',
    pciTierEn,
  ];

  if (overhaulDist_m > 0 && hauledCompVol > 0) {
    warningsFa.push(
      `فاصله حمل (${haul_dist.toFixed(0)} m) از حد حمل رایگان (${free_haul.toFixed(0)} m) بیشتر است؛ اضافه حمل برابر ${overhaul_m3km.toFixed(2)} m³·km ثبت می‌شود.`
    );
    warningsEn.push(
      `Haul distance (${haul_dist.toFixed(0)} m) exceeds free-haul limit (${free_haul.toFixed(0)} m); payable overhaul = ${overhaul_m3km.toFixed(2)} m³·km.`
    );
  }
  if (netBalance_ccm < 0) {
    warningsFa.push(
      `کسری خاک متراکم به میزان ${Math.abs(netBalance_ccm).toFixed(1)} m³ (نیاز به قرضه یا انتقال از برش مجاور).`
    );
    warningsEn.push(
      `Compacted fill deficit of ${Math.abs(netBalance_ccm).toFixed(1)} m³ requires borrow pit or adjacent cut haul.`
    );
  }
  if (trucks_needed * truck_cycle_cap > exc_rate * 1.15) {
    warningsFa.push(
      `ظرفیت تجمعی ${trucks_needed} کامیون (${(trucks_needed * truck_cycle_cap).toFixed(0)} LCM/h) اندکی بالاتر از تولید بیل است؛ راندمان ناوگان توسط بیل محدود می‌شود.`
    );
    warningsEn.push(
      `Combined capacity of ${trucks_needed} trucks (${(trucks_needed * truck_cycle_cap).toFixed(0)} LCM/h) exceeds loader output; fleet production is loader-governed.`
    );
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'V_cut_bank', labelFa: 'حجم برش دست‌نخورده بکر (BCM)', labelEn: 'Bank Cut Volume (BCM)', value: V_cut_bank, unit: 'm³', decimals: 1 },
      { id: 'V_cut_loose', labelFa: 'حجم شل بارگیری کامیون‌ها (LCM)', labelEn: 'Loose Haul Cut Volume (LCM)', value: V_cut_loose, unit: 'm³', decimals: 1 },
      { id: 'V_cut_comp', labelFa: 'حجم متراکم حاصل از برش (CCM)', labelEn: 'Compacted Cut Volume (CCM)', value: V_cut_comp, unit: 'm³', decimals: 1 },
      { id: 'V_fill_comp', labelFa: 'نیاز خاکریز متراکم بازه (CCM)', labelEn: 'Compacted Fill Requirement (CCM)', value: V_fill_comp, unit: 'm³', decimals: 1 },
      { id: 'netBalance_ccm', labelFa: 'تراز خالص دیاگرام جرم (ΔM)', labelEn: 'Net Mass-Haul Balance (ΔM)', value: netBalance_ccm, unit: 'm³', decimals: 1, highlight: true },
      { id: 'overhaul_m3km', labelFa: 'اضافه حمل تجمعی (Overhaul)', labelEn: 'Payable Overhaul Volume-Distance', value: overhaul_m3km, unit: 'm³·km', decimals: 2 },
      { id: 'truck_cycle_cap', labelFa: 'بازده ساعتی هر کامیون (۵۰ دقیقه)', labelEn: 'Single-Truck Output (50-min hr)', value: truck_cycle_cap, unit: 'LCM/h', decimals: 1 },
      { id: 'trucks_needed', labelFa: 'تعداد کامیون متعادل با بیل (N)', labelEn: 'Balanced Dump-Truck Fleet Size (N)', value: trucks_needed, unit: 'trucks', decimals: 0, highlight: true },
      { id: 'fleet_prod_lcm', labelFa: 'تولید ساعتی ناوگان و زمان اتمام برش', labelEn: 'Fleet Production Rate (LCM/h)', value: fleet_prod_lcm, unit: 'LCM/h', decimals: 1 },
      { id: 'haul_hours', labelFa: 'مدت زمان تقریبی تخلیه برش', labelEn: 'Estimated Cut Haul Duration', value: haul_hours, unit: 'hr', decimals: 1 },
      { id: 'euac_cost_yr', labelFa: 'هزینه سالانه معادل نگهداری (LCCA EUAC)', labelEn: 'LCCA Equivalent Uniform Annual Cost (EUAC)', value: euac_cost_yr, unit: 'k/km/yr', decimals: 2, highlight: true },
    ],
    steps: [
      {
        labelFa: '۱. تبدیل حجم‌های خاک بکر، شل و متراکم (BCM / LCM / CCM) و تراز جرم',
        labelEn: '1. Earthwork Phase Conversions (BCM -> LCM -> CCM) & Mass Balance',
        eqLatex: `V_{\\text{bank}}=${V_cut_bank.toFixed(0)}\\;\\text{BCM},\\quad V_{\\text{loose}}=${V_cut_loose.toFixed(0)}\\;\\text{LCM},\\quad \\Delta M = ${V_cut_comp.toFixed(0)} - ${V_fill_comp.toFixed(0)} = ${netBalance_ccm.toFixed(0)}\\;\\text{CCM}`,
      },
      {
        labelFa: '۲. محاسبه اضافه حمل (Overhaul) فراتر از فاصله حمل رایگان پروژه',
        labelEn: '2. Overhaul Volume-Distance Beyond Free-Haul Limit',
        eqLatex: `OH = \\min(V_{c,\\text{comp}}, V_{\\text{fill}})\\cdot\\frac{\\max(0, L_{\\text{haul}}-L_{\\text{free}})}{1000} = ${hauledCompVol.toFixed(0)}\\times ${(overhaulDist_m / 1000).toFixed(3)} = ${overhaul_m3km.toFixed(2)}\\;\\text{m}^3\\cdot\\text{km}`,
      },
      {
        labelFa: '۳. بالانس ناوگان بیل/لودر و دامپتراک (با ساعت کار مؤثر ۵۰ دقیقه)',
        labelEn: '3. Loader-Truck Fleet Matching Using 50-Min Productive Hour',
        eqLatex: `Q_{\\text{truck}} = ${truck_cap.toFixed(1)}\\left(\\frac{50}{${cycle_min.toFixed(1)}}\\right) = ${truck_cycle_cap.toFixed(1)}\\;\\text{LCM/h} \\implies N = \\left\\lceil\\frac{${exc_rate.toFixed(0)}}{${truck_cycle_cap.toFixed(1)}}\\right\\rceil = ${trucks_needed}\\;\\text{trucks}`,
      },
        {
          labelFa: '۴. هزینه یکنواخت سالانه معادل چرخه عمر (FHWA LCCA EUAC)',
          labelEn: '4. FHWA LCCA Equivalent Uniform Annual Cost (Capital Recovery Factor)',
          eqLatex: `EUAC = C\\cdot CRF(${lcca_rate_pct.toFixed(1)}\\%, ${lcca_life.toFixed(0)}\\text{yr}) = ${lcca_cap.toFixed(0)}\\times ${crf.toFixed(4)} = ${euac_cost_yr.toFixed(2)}\\;\\text{k/km/yr}`,
        },
      ],
    };
  }

  if (mode === 'transit_rail_its') {
    const trn_demand = raw.trn_demand_pphpd ?? 9000;
  const trn_cap = raw.trn_veh_cap ?? 160;
  const trn_lf = raw.trn_load_factor ?? 0.85;
  const trn_cycle = raw.trn_cycle_min ?? 54;
  const trn_berths = raw.trn_berths ?? 1.6;
  const trn_dwell = raw.trn_dwell_s ?? 28;
  const trn_gC = raw.trn_gC_ratio ?? 1.0;
  const rail_v = raw.trn_rail_v_kmh ?? 100;
  const rail_r = raw.trn_rail_r_m ?? 750;
  const gauge_mm = raw.trn_gauge_mm ?? 1435;
  const cant_applied = raw.trn_rail_cant_mm ?? 95;
  const v2x_pen = raw.trn_v2x_pen_pct ?? 40;
  const base_cap = raw.trn_base_cap_vphpl ?? 2100;

  if (
    !allFinite([
      trn_demand,
      trn_cap,
      trn_lf,
      trn_cycle,
      trn_berths,
      trn_dwell,
      trn_gC,
      rail_v,
      rail_r,
      gauge_mm,
      cant_applied,
      v2x_pen,
      base_cap,
    ])
  ) {
    return invalid('ورودی نامعتبر در ماژول حمل‌ونقل عمومی، راه‌آهن و ITS.', 'Invalid numeric input for transit, railway & ITS module.');
  }

  if (
    trn_demand <= 0 ||
    trn_cap < 15 ||
    trn_lf <= 0.2 ||
    trn_lf > 1.0 ||
    trn_cycle <= 5 ||
    trn_berths < 1.0 ||
    trn_berths > 4.0 ||
    trn_dwell < 5 ||
    trn_gC <= 0.1 ||
    trn_gC > 1.0 ||
    rail_v <= 10 ||
    rail_v > 400 ||
    rail_r < 50 ||
    gauge_mm < 600 ||
    gauge_mm > 1700 ||
    cant_applied < 0 ||
    cant_applied > 200 ||
    v2x_pen < 0 ||
    v2x_pen > 100 ||
    base_cap < 500 ||
    base_cap > 2800
  ) {
    return invalid(
      'محدوده مجاز: تقاضا > 0، ظرفیت وسیله ≥ 15، ضریب اشغال (۰.۲ تا ۱.۰]، زمان دور > 5 min، سکو [۱ تا ۴]، توقف ایستگاه ≥ 5 s، نسبت سبز (۰.۱ تا ۱.۰]، سرعت ریلی (۱۰–۴۰۰ km/h)، شعاع قوس ≥ 50 m، عرض خط [۶۰۰–۱۷۰۰ mm]، بربلندی ریل [۰–۲۰۰ mm] و نفوذ V2X [۰–۱۰۰٪].',
      'Valid bounds: demand > 0, veh_cap >= 15, load_factor in (0.2,1.0], cycle > 5 min, berths [1,4], dwell >= 5 s, g/C in (0.1,1.0], rail speed (10,400] km/h, R >= 50 m, gauge [600,1700] mm, cant [0,200] mm, V2X [0,100]%, base_cap [500,2800].'
    );
  }

  // 1. TCQSM Transit / BRT Fleet & Station Capacity
  const effVehLoad = trn_cap * trn_lf;
  const trn_freq_vph = trn_demand / effVehLoad;
  const trn_headway_min = 60 / trn_freq_vph;
  const trn_fleet_size = Math.max(1, Math.ceil(trn_freq_vph * (trn_cycle / 60)));
  const tcClearance_s = 15;
  const berthVehPerHr = (trn_berths * 3600 * trn_gC) / (tcClearance_s + trn_dwell);
  const trn_line_cap_pphpd = berthVehPerHr * effVehLoad;
  const trn_vc_ratio = trn_demand / trn_line_cap_pphpd;

  // 2. Railway Equilibrium Cant & Cant Deficiency (UIC / AREMA track geometry)
  const railCenters_mm = gauge_mm + 65;
  const rail_cant_eq_mm = (railCenters_mm * rail_v * rail_v) / (127.14 * rail_r);
  const rail_cant_def_mm = rail_cant_eq_mm - cant_applied;
  const rail_lat_accel = (G_GRAVITY * rail_cant_def_mm) / railCenters_mm;
  const ed_allow_mm = 75;
  const rail_vmax_kmh = Math.sqrt((127.14 * rail_r * (cant_applied + ed_allow_mm)) / railCenters_mm);

  // 3. ITS Connected & Automated Vehicle (V2X / CACC) Macroscopic Stream Capacity
  const p_cav = v2x_pen / 100;
  const h_human_s = 3600 / base_cap;
  const h_cacc_s = 0.85;
  const h_mix_s = (1 - p_cav) * h_human_s + p_cav * h_cacc_s;
  const its_stream_cap_vphpl = 3600 / h_mix_s;
  const its_cap_gain_pct = ((its_stream_cap_vphpl - base_cap) / base_cap) * 100;

  const warningsFa: string[] = [
    'یادآوری آموزشی (TCQSM / AREMA / FHWA ITS): ظرفیت ایستگاه با زمان تخلیه استاندارد ۱۵ ثانیه، محدودیت کسری بربلندی مسافری ۷۵ میلی‌متر و سرفاصله تجمعی خطی خودروهای متصل CACC محاسبه شده و جایگزین شبیه‌سازی میکروسکوپیک و علائم الکتریکی ریلی نیست.',
  ];
  const warningsEn: string[] = [
    'Educational scope note (TCQSM / AREMA / FHWA ITS): Transit berth capacity assumes tc = 15 s, conventional rail comfort uses a 75 mm cant-deficiency benchmark, and V2X capacity uses analytical blended headways (h_CACC = 0.85 s) rather than microscopic simulation.',
  ];

  if (trn_vc_ratio > 1.0) {
    warningsFa.push(
      `تقاضای مسیر (${trn_demand.toFixed(0)} pphpd) از ظرفیت فیزیکی ایستگاه (${trn_line_cap_pphpd.toFixed(0)} pphpd) بیشتر است (v/c = ${trn_vc_ratio.toFixed(2)})؛ نیاز به ایستگاه چندسکویی با خط سبقت، اولویت چراغ (g/C بالاتر) یا ارتقا به مترو/LRT.`
    );
    warningsEn.push(
      `Transit demand (${trn_demand.toFixed(0)} pphpd) exceeds physical station capacity (${trn_line_cap_pphpd.toFixed(0)} pphpd, v/c = ${trn_vc_ratio.toFixed(2)}); add passing bays, raise g/C priority, or upgrade to metro/LRT.`
    );
  } else if (trn_vc_ratio > 0.85) {
    warningsFa.push(
      `اشباع ایستگاه حمل‌ونقل عمومی بالا است (v/c = ${trn_vc_ratio.toFixed(2)})؛ خطر صف‌کشی اتوبوس/قطار پشت ایستگاه (Bunching) وجود دارد.`
    );
    warningsEn.push(
      `Station saturation is near threshold (v/c = ${trn_vc_ratio.toFixed(2)}); risk of transit bunching and schedule instability.`
    );
  }

  if (rail_cant_def_mm > 100) {
    warningsFa.push(
      `کسری بربلندی ریل (${rail_cant_def_mm.toFixed(1)} mm) از آستانه قطارهای معمولی بالاتر است؛ سرعت ایمن این قوس با بربلندی فعلی به ${rail_vmax_kmh.toFixed(1)} km/h محدود می‌شود (یا نیاز به قطار کج‌شونده / افزایش شعاع R).`
    );
    warningsEn.push(
      `Cant deficiency (${rail_cant_def_mm.toFixed(1)} mm) exceeds typical conventional rolling-stock comfort limits; limit curve speed to ${rail_vmax_kmh.toFixed(1)} km/h or increase radius/cant.`
    );
  } else if (rail_cant_def_mm < -20) {
    warningsFa.push(
      `بربلندی اجراشده بیشتر از بربلندی تعادلی است (مازاد بربلندی ${Math.abs(rail_cant_def_mm).toFixed(1)} mm)؛ روی خطوط باری کند باعث سایش شدید ریل داخلی می‌شود.`
    );
    warningsEn.push(
      `Applied cant exceeds equilibrium cant (cant excess ${Math.abs(rail_cant_def_mm).toFixed(1)} mm); heavy freight trains will overload the low inner rail.`
    );
  }

  if (cant_applied > 150) {
    warningsFa.push(
      `بربلندی ریل (${cant_applied.toFixed(0)} mm) نزدیک یا بالاتر از سقف رایج ۱۵۰ میلی‌متر است؛ ریسک واژگونی/توقف ایمن قطار در قوس را کنترل کنید.`
    );
    warningsEn.push(
      `Applied track cant (${cant_applied.toFixed(0)} mm) exceeds typical 150 mm design ceilings; verify low-speed freight and stopped-train stability.`
    );
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'trn_freq_vph', labelFa: 'فرکانس سرویس مورد نیاز خط', labelEn: 'Required Service Frequency', value: trn_freq_vph, unit: 'veh/h', decimals: 1 },
      { id: 'trn_headway_min', labelFa: 'سرفاصله طراحی حرکت (Headway)', labelEn: 'Design Headway (min)', value: trn_headway_min, unit: 'min', decimals: 2 },
      { id: 'trn_fleet_size', labelFa: 'تعداد ناوگان فعال مورد نیاز (Fleet)', labelEn: 'Required Active Fleet Size', value: trn_fleet_size, unit: 'veh', decimals: 0, highlight: true },
      { id: 'trn_line_cap_pphpd', labelFa: 'ظرفیت ایستگاه/کریدور (TCQSM)', labelEn: 'Corridor Station Capacity (TCQSM)', value: trn_line_cap_pphpd, unit: 'pphpd', decimals: 0, highlight: true },
      { id: 'trn_vc_ratio', labelFa: 'نسبت تقاضا به ظرفیت کریدور (v/c)', labelEn: 'Transit Corridor v/c Ratio', value: trn_vc_ratio, unit: '', decimals: 2 },
      { id: 'rail_cant_eq_mm', labelFa: 'بربلندی تعادلی خط آهن (E_eq)', labelEn: 'Equilibrium Railway Cant (E_eq)', value: rail_cant_eq_mm, unit: 'mm', decimals: 1 },
      { id: 'rail_cant_def_mm', labelFa: 'کسری بربلندی ریل (Cant Deficiency)', labelEn: 'Railway Cant Deficiency (E_d)', value: rail_cant_def_mm, unit: 'mm', decimals: 1, highlight: true },
      { id: 'rail_lat_accel', labelFa: 'شتاب جانبی نامتعادل مسافر', labelEn: 'Unbalanced Lateral Acceleration', value: rail_lat_accel, unit: 'm/s²', decimals: 3 },
      { id: 'rail_vmax_kmh', labelFa: 'حداکثر سرعت مجاز در قوس (E_d=75mm)', labelEn: 'Allowable Curve Speed (at 75mm E_d)', value: rail_vmax_kmh, unit: 'km/h', decimals: 1 },
      { id: 'its_stream_cap_vphpl', labelFa: 'ظرفیت خط با نفوذ V2X / CACC', labelEn: 'Mixed V2X/CACC Stream Capacity', value: its_stream_cap_vphpl, unit: 'veh/h/ln', decimals: 0, highlight: true },
      { id: 'its_cap_gain_pct', labelFa: 'افزایش بهره‌وری ظرفیت هوشمند ITS', labelEn: 'ITS V2X Throughput Uplift', value: its_cap_gain_pct, unit: '%', decimals: 1 },
    ],
    steps: [
      {
        labelFa: '۱. فرکانس، سرفاصله و تعداد ناوگان حمل‌ونقل عمومی',
        labelEn: '1. Public Transit Frequency, Headway & Fleet Size',
        eqLatex: `f=\\frac{${trn_demand.toFixed(0)}}{${effVehLoad.toFixed(1)}}=${trn_freq_vph.toFixed(1)}\\;\\text{veh/h},\\quad h=${trn_headway_min.toFixed(2)}\\;\\text{min},\\quad N=\\left\\lceil ${trn_freq_vph.toFixed(1)}\\times\\frac{${trn_cycle.toFixed(0)}}{60}\\right\\rceil=${trn_fleet_size}\\;\\text{veh}`,
      },
      {
        labelFa: '۲. ظرفیت فیزیکی سکو و خط بر اساس زمان توقف و تعداد سکو (TCQSM)',
        labelEn: '2. TCQSM Station Berth & Corridor Passenger Capacity',
        eqLatex: `B_s = \\frac{${trn_berths.toFixed(1)}\\times 3600\\times ${trn_gC.toFixed(2)}}{15+${trn_dwell.toFixed(0)}}=${berthVehPerHr.toFixed(1)}\\;\\text{veh/h}\\implies C_{\\text{line}}=${trn_line_cap_pphpd.toFixed(0)}\\;\\text{pphpd}`,
      },
      {
        labelFa: '۳. بربلندی تعادلی ریل، کسری بربلندی و شتاب جانبی در قوس راه‌آهن',
        labelEn: '3. Railway Equilibrium Cant, Cant Deficiency & Unbalanced Acceleration',
        eqLatex: `E_{\\text{eq}}=\\frac{${railCenters_mm.toFixed(0)}\\cdot ${rail_v.toFixed(0)}^2}{127.14\\cdot ${rail_r.toFixed(0)}}=${rail_cant_eq_mm.toFixed(1)}\\;\\text{mm},\\quad E_d=${rail_cant_eq_mm.toFixed(1)}-${cant_applied.toFixed(0)}=${rail_cant_def_mm.toFixed(1)}\\;\\text{mm}`,
      },
      {
        labelFa: '۴. ظرفیت جریان مختلط در سامانه هوشمند ITS و ناوگان متصل (CACC/V2X)',
        labelEn: '4. ITS Mixed Human / CACC (V2X) Lane Capacity Model',
        eqLatex: `\\bar{h}=(1-${p_cav.toFixed(2)})(${h_human_s.toFixed(2)})+${p_cav.toFixed(2)}(0.85)=${h_mix_s.toFixed(2)}\\;\\text{s}\\implies C_{\\text{ITS}}=\\frac{3600}{${h_mix_s.toFixed(2)}}=${its_stream_cap_vphpl.toFixed(0)}\\;\\text{veh/h/ln}`,
      },
    ],
  };
  }

  if (mode === 'econ_env_resilience') {
  // Stage 11: Transport Economics CBA, Noise/CO2, Green RAP & Climate Resilience
  const eco_capex = raw.eco_capex_m ?? 45.0;
  const eco_om = raw.eco_om_m_yr ?? 1.2;
  const eco_aadt = raw.eco_aadt ?? 24000;
  const eco_tt_min = raw.eco_tt_save_min ?? 6.5;
  const eco_vott = raw.eco_vott_hr ?? 12.5;
  const eco_crash_red = raw.eco_crash_red_yr ?? 9.5;
  const eco_crash_cost_k = raw.eco_crash_cost_k ?? 180;
  const eco_r_pct = raw.eco_rate_pct ?? 5.0;
  const eco_life = raw.eco_life_yr ?? 25;
  const eco_noise_src = raw.eco_noise_src_db ?? 76.0;
  const eco_dist = raw.eco_dist_m ?? 45.0;
  const eco_bar_db = raw.eco_barrier_atten_db ?? 8.0;
  const eco_rap = raw.eco_rap_pct ?? 30.0;
  const eco_tr = raw.eco_flood_return_yr ?? 50.0;

  if (
    !allFinite([
      eco_capex,
      eco_om,
      eco_aadt,
      eco_tt_min,
      eco_vott,
      eco_crash_red,
      eco_crash_cost_k,
      eco_r_pct,
      eco_life,
      eco_noise_src,
      eco_dist,
      eco_bar_db,
      eco_rap,
      eco_tr,
    ])
  ) {
    return invalid('همه ورودی‌های اقتصاد حمل‌ونقل و محیط زیست باید اعداد حقیقی معتبر باشند.', 'All transport economics and environmental inputs must be finite numbers.');
  }
  if (
    eco_capex <= 0 ||
    eco_capex > 5000 ||
    eco_om < 0 ||
    eco_om > 500 ||
    eco_aadt < 100 ||
    eco_aadt > 300000 ||
    eco_tt_min < 0 ||
    eco_tt_min > 120 ||
    eco_vott <= 0 ||
    eco_vott > 500 ||
    eco_crash_red < 0 ||
    eco_crash_red > 500 ||
    eco_crash_cost_k < 1 ||
    eco_crash_cost_k > 10000 ||
    eco_r_pct < 0.5 ||
    eco_r_pct > 25 ||
    eco_life < 5 ||
    eco_life > 60 ||
    eco_noise_src < 45 ||
    eco_noise_src > 100 ||
    eco_dist < 15 ||
    eco_dist > 1000 ||
    eco_bar_db < 0 ||
    eco_bar_db > 25 ||
    eco_rap < 0 ||
    eco_rap > 60 ||
    eco_tr < 2 ||
    eco_tr > 500
  ) {
    return invalid(
      'محدوده مجاز ورودی‌های اقتصاد و محیط زیست رعایت نشده است (هزینه سرمایه > 0، AADT بین ۱۰۰ تا ۳۰۰٬۰۰۰، فاصله گیرنده >= ۱۵ متر، RAP بین ۰ تا ۶۰٪، دوره بازگشت سیل ۲ تا ۵۰۰ سال).',
      'Check economics & environmental bounds (CapEx > 0, AADT 100–300,000, noise distance >= 15 m, RAP 0–60%, flood T_r 2–500 yr).'
    );
  }

  const r_dec = eco_r_pct / 100;
  const pwf = (1 - Math.pow(1 + r_dec, -eco_life)) / r_dec; // Uniform Series Present Worth P/A(r, T)
  const annualVeh = eco_aadt * 365;
  const annualVehHoursSaved = annualVeh * (eco_tt_min / 60);
  const annualTimeBenefit_M = (annualVehHoursSaved * eco_vott) / 1e6;
  const annualSafetyBenefit_M = (eco_crash_red * eco_crash_cost_k) / 1000;
  const eco_annual_ben_m = annualTimeBenefit_M + annualSafetyBenefit_M;

  const eco_pv_ben_m = eco_annual_ben_m * pwf;
  const eco_pv_cost_m = eco_capex + eco_om * pwf;
  const eco_npv_m = eco_pv_ben_m - eco_pv_cost_m;
  const eco_bc_ratio = eco_pv_ben_m / Math.max(0.001, eco_pv_cost_m);
  const netAnnualCash = eco_annual_ben_m - eco_om;
  const eco_payback_yr = netAnnualCash > 0.01 ? eco_capex / netAnnualCash : 99.9;

  // FHWA soft-ground highway line-source spreading (15*log10(d/15)) minus acoustic barrier insertion loss
  const spreadingLoss_dB = 15 * Math.log10(eco_dist / 15);
  const eco_noise_rec_db = eco_noise_src - spreadingLoss_dB - eco_bar_db;

  // Congestion tailpipe CO2 saving (approx. 2.77 kg CO2 per veh-hr of stop-and-go delay eliminated) & RAP embodied carbon cut
  const eco_co2_cong_tpy = (annualVehHoursSaved * 2.77) / 1000;
  const eco_rap_emb_red_pct = 0.65 * eco_rap;

  // Non-stationary multi-year climate flood risk: P = 1 - (1 - 1/T_r)^T
  const eco_flood_risk_pct = (1 - Math.pow(1 - 1 / eco_tr, eco_life)) * 100;

  const warningsFa: string[] = [
    'دامنه آموزشی: این شبیه‌ساز بر پایه چارچوب تحلیل هزینه–فایده اقتصادی (FHWA CBA)، آستانه‌های صوتی FHWA NAC، صرفه‌جویی کربن راه سبز و احتمال سیلاب در طول عمر طرح است و جایگزین گزارش رسمی EIA یا مدل TNM نمی‌شود.',
  ];
  const warningsEn: string[] = [
    'Educational Scope: Preliminary evaluation using FHWA economic CBA discounting, soft-ground line-source noise spreading, RAP carbon reduction, and lifecycle flood-risk probability — not a substitute for official FHWA TNM or formal EIA reports.',
  ];

  if (eco_bc_ratio < 1.0) {
    warningsFa.push(
      `نسبت منفعت به هزینه (${eco_bc_ratio.toFixed(2)}) کمتر از ۱ و NPV منفی (${eco_npv_m.toFixed(1)} M) است؛ پروژه در نرخ تنزیل ${eco_r_pct.toFixed(1)}٪ توجیه اقتصادی ندارد.`
    );
    warningsEn.push(
      `Benefit-Cost Ratio (${eco_bc_ratio.toFixed(2)} < 1.0) and negative NPV (${eco_npv_m.toFixed(1)} M) indicate economic infeasibility at a ${eco_r_pct.toFixed(1)}% discount rate.`
    );
  }
  if (eco_noise_rec_db > 67.0) {
    warningsFa.push(
      `تراز صدای گیرنده (${eco_noise_rec_db.toFixed(1)} dBA) از آستانه مسکونی FHWA NAC (۶۷ dBA) فراتر است؛ افزایش ارتفاع دیوار صوتی یا روسازی متخلخل کم‌صدا ضروری است.`
    );
    warningsEn.push(
      `Receptor noise (${eco_noise_rec_db.toFixed(1)} dBA) exceeds the FHWA Category B residential abatement criterion (67 dBA); increase barrier height or specify low-noise porous/rubberized asphalt.`
    );
  }
  if (eco_flood_risk_pct > 30.0) {
    warningsFa.push(
      `احتمال وقوع سیلاب بحرانی طی ${eco_life.toFixed(0)} سال عمر راه برابر ${eco_flood_risk_pct.toFixed(1)}٪ (بیش از ۳۰٪) است؛ برای تاب‌آوری اقلیمی دوره بازگشت T_r >= ۱۰۰ سال و حاشیه آزاد ارتفاعی لحاظ کنید.`
    );
    warningsEn.push(
      `Hydrologic flood encounter risk over the ${eco_life.toFixed(0)}-yr horizon is high (${eco_flood_risk_pct.toFixed(1)}% > 30%); elevate culvert design return period to >= 100 yr with climate-change freeboard.`
    );
  }
  if (eco_rap > 40.0) {
    warningsFa.push(
      `سهم آسفالت بازیافتی RAP (${eco_rap.toFixed(0)}٪) بسیار بالاست؛ استفاده از احیاکننده قیر (Rejuvenator) یا فناوری آسفالت نیمه‌گرم (WMA) برای پیشگیری از ترک‌خوردگی حرارتی الزامی است.`
    );
    warningsEn.push(
      `High-RAP mix (${eco_rap.toFixed(0)}% > 40%) requires Warm-Mix Asphalt (WMA) additives or recycling rejuvenators to avoid brittle fatigue/thermal cracking.`
    );
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'eco_annual_ben_m', labelFa: 'منفعت اجتماعی سالانه (زمان + ایمنی)', labelEn: 'Annual Social Benefit (VTTS + Safety)', value: eco_annual_ben_m, unit: 'M/yr', decimals: 2 },
      { id: 'eco_pv_ben_m', labelFa: 'ارزش فعلی کل منافع (PV Benefits)', labelEn: 'Present Value of Benefits (PVB)', value: eco_pv_ben_m, unit: 'M', decimals: 2 },
      { id: 'eco_pv_cost_m', labelFa: 'ارزش فعلی کل هزینه‌ها (PV Costs)', labelEn: 'Present Value of Costs (PVC)', value: eco_pv_cost_m, unit: 'M', decimals: 2 },
      { id: 'eco_npv_m', labelFa: 'ارزش فعلی خالص اقتصادی (NPV)', labelEn: 'Economic Net Present Value (NPV)', value: eco_npv_m, unit: 'M', decimals: 2, highlight: true },
      { id: 'eco_bc_ratio', labelFa: 'نسبت منفعت به هزینه (B/C Ratio)', labelEn: 'Benefit-Cost Ratio (B/C)', value: eco_bc_ratio, unit: '', decimals: 2, highlight: true },
      { id: 'eco_payback_yr', labelFa: 'دوره بازگشت سرمایه ساده (Payback)', labelEn: 'Simple Economic Payback Period', value: eco_payback_yr, unit: 'yr', decimals: 2 },
      { id: 'eco_noise_rec_db', labelFa: 'تراز صوتی در گیرنده کنار راه (L_eq)', labelEn: 'Predicted Receptor Sound Level (L_eq)', value: eco_noise_rec_db, unit: 'dBA', decimals: 1, highlight: true },
      { id: 'eco_co2_cong_tpy', labelFa: 'کاهش سالانه CO₂ ناشی از رفع گره ترافیکی', labelEn: 'Annual Delay-Fuel CO₂ Abatement', value: eco_co2_cong_tpy, unit: 't CO₂/yr', decimals: 0 },
      { id: 'eco_rap_emb_red_pct', labelFa: 'کاهش کربن نهفته روسازی با مصالح RAP', labelEn: 'Pavement Embodied Carbon Cut via RAP', value: eco_rap_emb_red_pct, unit: '%', decimals: 1 },
      { id: 'eco_flood_risk_pct', labelFa: 'احتمال رخداد سیلاب طرح در طول عمر راه', labelEn: 'Lifecycle Flood Encounter Risk', value: eco_flood_risk_pct, unit: '%', decimals: 1, highlight: true },
    ],
    steps: [
      {
        labelFa: '۱. منافع سالانه صرفه‌جویی زمان سفر (VTTS) و کاهش تصادفات',
        labelEn: '1. Annual Travel-Time Savings & Crash Reduction Monetization',
        eqLatex: `B_{\\text{yr}}=\\frac{${annualVeh.toLocaleString('en-US').replace(/,/g, '{,}')}\\cdot(${eco_tt_min.toFixed(1)}/60)\\cdot ${eco_vott.toFixed(1)}}{10^6}+\\frac{${eco_crash_red.toFixed(1)}\\cdot ${eco_crash_cost_k.toFixed(0)}}{1000}=${eco_annual_ben_m.toFixed(2)}\\;\\text{M/yr}`,
      },
      {
        labelFa: '۲. تنزیل جریانات نقدی اقتصادی: ارزش فعلی خالص (NPV) و نسبت B/C',
        labelEn: '2. Economic Discounting: Net Present Value & B/C Ratio',
        eqLatex: `P/A=${pwf.toFixed(2)}\\implies NPV=${eco_pv_ben_m.toFixed(2)}-${eco_pv_cost_m.toFixed(2)}=${eco_npv_m.toFixed(2)}\\;\\text{M},\\quad B/C=${eco_bc_ratio.toFixed(2)}`,
      },
      {
        labelFa: '۳. تضعیف صوتی خطی کنار جاده و کاهش صدای دیوار آکوستیک',
        labelEn: '3. Line-Source Acoustic Attenuation & Barrier Insertion Loss',
        eqLatex: `L_{\\text{rec}}=${eco_noise_src.toFixed(1)}-15\\log_{10}\\!\\left(\\frac{${eco_dist.toFixed(0)}}{15}\\right)-${eco_bar_db.toFixed(1)}=${eco_noise_rec_db.toFixed(1)}\\;\\text{dBA}`,
      },
      {
        labelFa: '۴. ریسک هیدرولوژیک تاب‌آوری اقلیمی و کاهش کربن راه سبز',
        labelEn: '4. Lifecycle Climate Flood Risk & Green Highway Carbon Offset',
        eqLatex: `R_{\\text{flood}}=1-\\left(1-\\frac{1}{${eco_tr.toFixed(0)}}\\right)^{${eco_life.toFixed(0)}}=${eco_flood_risk_pct.toFixed(1)}\\%,\\quad \\Delta\\text{CO}_2=${eco_co2_cong_tpy.toFixed(0)}\\;\\text{t/yr}`,
      },
    ],
  };
  }

  return invalid(
    `حالت محاسباتی راه و ترابری نامعتبر است: ${String(mode)}`,
    `Unknown highway calculator mode: ${String(mode)}`
  );
}
