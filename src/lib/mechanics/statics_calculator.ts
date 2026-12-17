/**
 * Pure TypeScript Engineering Statics Calculator Engine (Phase 2 — Faculty 1)
 *
 * Covers the missing Statics fundamentals toolset without touching React/DOM:
 *  1. resultant     — Planar 2D Force Resultant & Equilibrant (up to 3 forces)
 *  2. moment_couple — 2D Cross-Product Moment M_O = x*Fy - y*Fx + Couple Moment
 *  3. rigid_eq      — Planar Rigid Body Static Equilibrium (Pin A + Roller B)
 *  4. friction      — Coulomb Dry Friction on Inclined Plane (Static/Kinetic/Repose)
 */

import type { CalcOutput, CalcStep } from './mechanics_calculators';

import type { StaticsModeId } from '../../contracts/calculator_modes';
export type { StaticsModeId };

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const G_ACCEL = 9.81;

function allFinite(...vals: number[]): boolean {
  return vals.every((v) => typeof v === 'number' && Number.isFinite(v));
}

function failNonFinite(): CalcOutput {
  return {
    ok: false,
    errorFa: 'تمام ورودی‌های عددی باید متناهی و معتبر باشند (مقدار نامعتبر یا NaN مجاز نیست).',
    errorEn: 'All numeric inputs must be finite valid numbers (NaN/Infinity rejected).',
    results: [],
    steps: [],
    warningsFa: [],
    warningsEn: [],
  };
}

function fail(fa: string, en: string): CalcOutput {
  return { ok: false, errorFa: fa, errorEn: en, results: [], steps: [], warningsFa: [], warningsEn: [] };
}

function wrapDeg(deg: number): number {
  let a = ((deg + 180) % 360 + 360) % 360 - 180;
  if (a <= -180) a += 360;
  return a;
}

export function calcStaticsLab(
  mode: StaticsModeId,
  params: Record<string, number>
): CalcOutput {
  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  const steps: CalcStep[] = [];

  if (mode === 'resultant') {
    const F1 = params.F1_kN ?? 40;
    const t1 = params.theta1_deg ?? 30;
    const F2 = params.F2_kN ?? 30;
    const t2 = params.theta2_deg ?? 120;
    const F3 = params.F3_kN ?? 25;
    const t3 = params.theta3_deg ?? -60;

    if (!allFinite(F1, t1, F2, t2, F3, t3)) return failNonFinite();
    if (F1 < 0 || F2 < 0 || F3 < 0) {
      return fail(
        'اندازه بردار نیروهای F₁، F₂ و F₃ باید نامنفی باشد (جهت از طریق زاویه θ تعیین می‌شود).',
        'Force magnitudes F₁, F₂, and F₃ must be non-negative (use angle θ for direction).'
      );
    }

    const Fx1 = F1 * Math.cos(t1 * DEG2RAD);
    const Fy1 = F1 * Math.sin(t1 * DEG2RAD);
    const Fx2 = F2 * Math.cos(t2 * DEG2RAD);
    const Fy2 = F2 * Math.sin(t2 * DEG2RAD);
    const Fx3 = F3 * Math.cos(t3 * DEG2RAD);
    const Fy3 = F3 * Math.sin(t3 * DEG2RAD);

    const Rx = Fx1 + Fx2 + Fx3;
    const Ry = Fy1 + Fy2 + Fy3;
    const R = Math.hypot(Rx, Ry);
    const thetaR = R > 1e-12 ? Math.atan2(Ry, Rx) * RAD2DEG : 0;
    const thetaEq = R > 1e-12 ? wrapDeg(thetaR + 180) : 0;

    if (R < 1e-6) {
      warningsFa.push('مجموع نیروها عملاً صفر است (R ≈ 0)؛ سیستم هم‌رس در تعادل است.');
      warningsEn.push('Net resultant magnitude is essentially zero (R ≈ 0); concurrent system is in equilibrium.');
    }
    warningsFa.push('فرضیات: سیستم نیروهای هم‌صفحه و هم‌رس (Concurrent Coplanar Forces)؛ محاسبات آموزشی استاتیک.');
    warningsEn.push('Assumptions: Coplanar concurrent force system; educational statics calculation only.');

    steps.push({
      labelFa: 'گام ۱: تجزیه هر نیرو به مؤلفه‌های افقی (x) و عمودی (y)',
      labelEn: 'Step 1: Rectangular Force Decomposition',
      eqLatex: `R_x = \\sum F_i\\cos\\theta_i = ${Fx1.toFixed(2)} + (${Fx2.toFixed(2)}) + (${Fx3.toFixed(2)}) = ${Rx.toFixed(3)}\\text{ kN}`,
    });
    steps.push({
      labelFa: 'گام ۲: جمع جبری مؤلفه‌های قائم',
      labelEn: 'Step 2: Sum of Vertical Components',
      eqLatex: `R_y = \\sum F_i\\sin\\theta_i = ${Fy1.toFixed(2)} + (${Fy2.toFixed(2)}) + (${Fy3.toFixed(2)}) = ${Ry.toFixed(3)}\\text{ kN}`,
    });
    steps.push({
      labelFa: 'گام ۳: اندازه و زاویه برآیند R و نیروی متعادل‌کننده (Equilibrant)',
      labelEn: 'Step 3: Resultant Magnitude, Angle & Equilibrant',
      eqLatex: `R = \\sqrt{R_x^2 + R_y^2} = ${R.toFixed(3)}\\text{ kN},\\quad \\theta_R = \\operatorname{atan2}(R_y, R_x) = ${thetaR.toFixed(2)}^\\circ`,
    });

    return {
      ok: true,
      results: [
        { id: 'Rx', labelFa: 'برآیند افقی R_x', labelEn: 'Horizontal Sum R_x', value: Rx, unit: 'kN', decimals: 2 },
        { id: 'Ry', labelFa: 'برآیند عمودی R_y', labelEn: 'Vertical Sum R_y', value: Ry, unit: 'kN', decimals: 2 },
        { id: 'R', labelFa: 'اندازه نیروی برآیند R', labelEn: 'Resultant Magnitude R', value: R, unit: 'kN', decimals: 2, highlight: true },
        { id: 'thetaR', labelFa: 'زاویه برآیند θ_R (نسبت به +x)', labelEn: 'Resultant Angle θ_R (CCW from +x)', value: thetaR, unit: '°', decimals: 2, highlight: true },
        { id: 'thetaEq', labelFa: 'زاویه نیروی متعادل‌کننده θ_E', labelEn: 'Equilibrant Angle θ_E', value: thetaEq, unit: '°', decimals: 2 },
      ],
      steps,
      warningsFa,
      warningsEn,
    };
  }

  if (mode === 'moment_couple') {
    const Fx = params.Fx_kN ?? 12;
    const Fy = params.Fy_kN ?? -20;
    const x = params.x_m ?? 3.0;
    const y = params.y_m ?? 1.5;
    const Fc = params.Fc_kN ?? 15;
    const dc = params.dCouple_m ?? 0.8;

    if (!allFinite(Fx, Fy, x, y, Fc, dc)) return failNonFinite();
    if (dc < 0) {
      return fail('فاصله بازوی زوج نیرو d باید نامنفی باشد.', 'Couple arm distance d must be non-negative.');
    }

    const MO = x * Fy - y * Fx;
    const Fmag = Math.hypot(Fx, Fy);
    const dPerp = Fmag > 1e-12 ? Math.abs(MO) / Fmag : 0;
    const Mc = Fc * dc;
    const Mtotal = MO + Mc;

    warningsFa.push('قرارداد علامت: لنگر پادساعتگرد (+CCW) مثبت و ساعتگرد (-CW) منفی است. M_c = F_c · d_couple با علامت نیروی زوج اعمال می‌شود.');
    warningsEn.push('Sign convention: Counter-clockwise (+CCW) moments are positive. Couple M_c = F_c · d_couple.');

    steps.push({
      labelFa: 'گام ۱: قضیه وارینیون (ضرب خارجی صفحه‌ای r × F)',
      labelEn: "Step 1: Varignon's Theorem (2D Cross Product r × F)",
      eqLatex: `M_O = x F_y - y F_x = (${x.toFixed(2)})(${Fy.toFixed(2)}) - (${y.toFixed(2)})(${Fx.toFixed(2)}) = ${MO.toFixed(3)}\\text{ kN}\\cdot\\text{m}`,
    });
    steps.push({
      labelFa: 'گام ۲: بازوی عمودی مؤثر d_⊥ و لنگر زوج آزاد M_c',
      labelEn: 'Step 2: Perpendicular Arm d_⊥ and Free Couple Moment M_c',
      eqLatex: `d_\\perp = \\frac{|M_O|}{\\|F\\|} = ${dPerp.toFixed(3)}\\text{ m},\\quad M_c = F_c\\,d = ${Mc.toFixed(3)}\\text{ kN}\\cdot\\text{m}`,
    });
    steps.push({
      labelFa: 'گام ۳: لنگر برآیند حول نقطه O',
      labelEn: 'Step 3: Total Combined Moment About O',
      eqLatex: `M_{\\text{total}} = M_O + M_c = ${Mtotal.toFixed(3)}\\text{ kN}\\cdot\\text{m}`,
    });

    return {
      ok: true,
      results: [
        { id: 'MO', labelFa: 'لنگر نیرو حول مبدأ M_O (+CCW)', labelEn: 'Force Moment M_O (+CCW)', value: MO, unit: 'kN·m', decimals: 2, highlight: true },
        { id: 'Fmag', labelFa: 'اندازه بردار نیرو |F|', labelEn: 'Force Magnitude |F|', value: Fmag, unit: 'kN', decimals: 2 },
        { id: 'dPerp', labelFa: 'بازوی عمودی d_⊥', labelEn: 'Perpendicular Arm d_⊥', value: dPerp, unit: 'm', decimals: 3 },
        { id: 'Mc', labelFa: 'گشتاور زوج نیرو M_c', labelEn: 'Couple Moment M_c', value: Mc, unit: 'kN·m', decimals: 2 },
        { id: 'Mtotal', labelFa: 'گشتاور کل معادل M_total', labelEn: 'Total Moment M_total', value: Mtotal, unit: 'kN·m', decimals: 2, highlight: true },
      ],
      steps,
      warningsFa,
      warningsEn,
    };
  }

  if (mode === 'rigid_eq') {
    const L = params.L_m ?? 6.0;
    const a = params.a_m ?? 2.0;
    const P = params.P_kN ?? 30;
    const alphaDeg = params.alpha_deg ?? -60;
    const w = params.w_kNm ?? 8;

    if (!allFinite(L, a, P, alphaDeg, w)) return failNonFinite();
    if (L <= 0) return fail('طول دهانه L باید بزرگ‌تر از صفر باشد.', 'Span L must be greater than zero.');
    if (a < 0 || a > L) return fail('موقعیت بار متمرکز a باید بین ۰ تا L باشد.', 'Load position a must lie between 0 and L.');
    if (w < 0) return fail('بار گسترده گرانشی رو به پایین w نباید منفی باشد.', 'Downward uniform load w must be non-negative.');

    const Px = P * Math.cos(alphaDeg * DEG2RAD);
    const Py = P * Math.sin(alphaDeg * DEG2RAD); // +y upward
    const Wtot = w * L; // downward magnitude

    // ∑Fx = Ax + Px = 0 => Ax = -Px
    // ∑M_A = By*L + Py*a - Wtot*(L/2) = 0 => By = (Wtot*L/2 - Py*a)/L
    // ∑Fy = Ay + By + Py - Wtot = 0 => Ay = Wtot - Py - By
    const Ax = -Px;
    const By = Wtot * 0.5 - (Py * a) / L;
    const Ay = Wtot - Py - By;
    const RA = Math.hypot(Ax, Ay);
    const resFx = Ax + Px;
    const resFy = Ay + By + Py - Wtot;
    const resMa = By * L + Py * a - Wtot * (L * 0.5);

    if (Math.abs(resFx) > 1e-8 || Math.abs(resFy) > 1e-8 || Math.abs(resMa) > 1e-8) {
      warningsFa.push('هشدار عددی: مانده معادلات تعادل از آستانه معمول بیشتر است.');
      warningsEn.push('Numerical warning: static equilibrium residual exceeded tolerance.');
    }
    if (By < 0) {
      warningsFa.push('توجه: واکنش غلتک B منفی (کششی/رو به پایین) است؛ غلتک باید مهار بالازدگی (Hold-down) داشته باشد.');
      warningsEn.push('Note: Roller reaction By is negative (downward uplift tie-down required).');
    }
    warningsFa.push('تکیه‌گاه A مفصلی ثابت (۲ مجهول A_x, A_y) و تکیه‌گاه B غلتک قائم (۱ مجهول B_y)؛ تحلیل صلب معین استاتیکی.');
    warningsEn.push('Statical determinacy: Pin at A (Ax, Ay) + Vertical Roller at B (By) = 3 equations, 3 unknowns.');

    steps.push({
      labelFa: 'گام ۱: تعادل افقی (∑F_x = 0) برای یافتن واکنش مفصل A_x',
      labelEn: 'Step 1: Horizontal Equilibrium (∑F_x = 0)',
      eqLatex: `P_x = P\\cos(${alphaDeg}^\\circ) = ${Px.toFixed(2)}\\text{ kN} \\implies A_x = -P_x = ${Ax.toFixed(2)}\\text{ kN}`,
    });
    steps.push({
      labelFa: 'گام ۲: تعادل لنگر حول مفصل A (∑M_A = 0) برای یافتن واکنش غلتک B_y',
      labelEn: 'Step 2: Moment Equilibrium About Pin A (∑M_A = 0)',
      eqLatex: `B_y\\cdot L + P_y\\cdot a - \\frac{w L^2}{2} = 0 \\implies B_y = ${By.toFixed(2)}\\text{ kN}`,
    });
    steps.push({
      labelFa: 'گام ۳: تعادل قائم (∑F_y = 0) برای یافتن A_y و برآیند پین A',
      labelEn: 'Step 3: Vertical Equilibrium (∑F_y = 0) & Pin Resultant R_A',
      eqLatex: `A_y = wL - P_y - B_y = ${Ay.toFixed(2)}\\text{ kN},\\quad R_A = \\sqrt{A_x^2 + A_y^2} = ${RA.toFixed(2)}\\text{ kN}`,
    });

    return {
      ok: true,
      results: [
        { id: 'Ax', labelFa: 'واکنش افقی مفصل A_x', labelEn: 'Pin Horizontal Reaction A_x', value: Ax, unit: 'kN', decimals: 2 },
        { id: 'Ay', labelFa: 'واکنش قائم مفصل A_y', labelEn: 'Pin Vertical Reaction A_y', value: Ay, unit: 'kN', decimals: 2, highlight: true },
        { id: 'By', labelFa: 'واکنش قائم غلتک B_y', labelEn: 'Roller Reaction B_y', value: By, unit: 'kN', decimals: 2, highlight: true },
        { id: 'RA', labelFa: 'برآیند کل پین R_A', labelEn: 'Total Pin Force R_A', value: RA, unit: 'kN', decimals: 2 },
      ],
      steps,
      warningsFa,
      warningsEn,
    };
  }

  // mode === 'friction'
  const mass = params.mass_kg ?? 50;
  const thetaDeg = params.theta_slope_deg ?? 25;
  const mus = params.mu_s ?? 0.35;
  const muk = params.mu_k ?? 0.25;
  const Ppull = params.P_pull_kN ?? 0.1;

  if (!allFinite(mass, thetaDeg, mus, muk, Ppull)) return failNonFinite();
  if (mass <= 0) return fail('جرم جسم باید بزرگ‌تر از صفر باشد.', 'Body mass must be greater than zero.');
  if (thetaDeg < 0 || thetaDeg > 85) {
    return fail('زاویه سطح شیب‌دار باید بین ۰ تا ۸۵ درجه باشد.', 'Incline angle must be between 0° and 85°.');
  }
  if (mus < 0 || muk < 0) {
    return fail('ضرایب اصطکاک ایستایی و جنبشی نمی‌توانند منفی باشند.', 'Friction coefficients cannot be negative.');
  }
  if (muk > mus) {
    warningsFa.push('هشدار فیزیکی: معمولاً ضریب اصطکاک جنبشی μ_k کوچک‌تر یا مساوی ضریب ایستایی μ_s است.');
    warningsEn.push('Physical note: Kinetic coefficient μ_k is normally less than or equal to static μ_s.');
  }

  const W_kN = (mass * G_ACCEL) / 1000;
  const N_kN = W_kN * Math.cos(thetaDeg * DEG2RAD);
  const Wpar_kN = W_kN * Math.sin(thetaDeg * DEG2RAD);
  const FsMax = mus * N_kN;
  const Fk = muk * N_kN;
  const angleReposeDeg = Math.atan(mus) * RAD2DEG;

  // Required friction acting UPHILL for equilibrium: f_req = W_parallel - P_pull
  const freq = Wpar_kN - Ppull;
  let actualF = freq;
  let accel = 0;

  if (freq > FsMax + 1e-9) {
    // Slipping downhill -> kinetic friction acts uphill (+Fk)
    actualF = Fk;
    accel = ((freq - Fk) * 1000) / mass; // downhill (+)
    warningsFa.push(`وضعیت حرکت: لغزش به سمت پایین سطح شیب‌دار (|f_req| > F_s,max) با شتاب تقریبی ${accel.toFixed(2)} m/s².`);
    warningsEn.push(`Motion State: Sliding DOWN the incline (f_req > F_s,max), net acceleration ${accel.toFixed(2)} m/s².`);
  } else if (freq < -FsMax - 1e-9) {
    // Slipping uphill -> kinetic friction acts downhill (-Fk)
    actualF = -Fk;
    accel = ((Math.abs(freq) - Fk) * 1000) / mass; // uphill (+)
    warningsFa.push(`وضعیت حرکت: کشیده شدن به سمت بالای سطح شیب‌دار (|f_req| > F_s,max) با شتاب ${accel.toFixed(2)} m/s².`);
    warningsEn.push(`Motion State: Sliding UP the incline (|f_req| > F_s,max), net acceleration ${accel.toFixed(2)} m/s².`);
  } else {
    warningsFa.push('وضعیت تعادل: جسم روی سطح شیب‌دار در تعادل ایستایی پایدار است (|f_req| ≤ F_s,max).');
    warningsEn.push('Motion State: Static equilibrium holds (|f_req| ≤ F_s,max).');
  }

  const safetyRatio = Math.abs(freq) > 1e-9 ? FsMax / Math.abs(freq) : 99.9;

  steps.push({
    labelFa: 'گام ۱: وزن و نیروی عمود بر تکیه‌گاه N',
    labelEn: 'Step 1: Gravity Weight & Normal Force N',
    eqLatex: `W = \\frac{mg}{1000} = ${W_kN.toFixed(3)}\\text{ kN},\\quad N = W\\cos\\theta = ${N_kN.toFixed(3)}\\text{ kN}`,
  });
  steps.push({
    labelFa: 'گام ۲: آستانه اصطکاک ایستایی کولمب F_s,max و اصطکاک مورد نیاز تعادل',
    labelEn: 'Step 2: Coulomb Max Static Friction & Required Friction',
    eqLatex: `F_{s,\\max} = \\mu_s N = ${FsMax.toFixed(3)}\\text{ kN},\\quad f_{\\text{req}} = W\\sin\\theta - P = ${freq.toFixed(3)}\\text{ kN}`,
  });
  steps.push({
    labelFa: 'گام ۳: زاویه سکون (آستانه لغزش) φ_s',
    labelEn: 'Step 3: Angle of Repose φ_s',
    eqLatex: `\\phi_s = \\arctan(\\mu_s) = ${angleReposeDeg.toFixed(2)}^\\circ`,
  });

  return {
    ok: true,
    results: [
      { id: 'N_kN', labelFa: 'نیروی عمود بر سطح N', labelEn: 'Normal Force N', value: N_kN, unit: 'kN', decimals: 3 },
      { id: 'FsMax', labelFa: 'حداکثر اصطکاک ایستایی F_s,max', labelEn: 'Max Static Friction F_s,max', value: FsMax, unit: 'kN', decimals: 3, highlight: true },
      { id: 'actualF', labelFa: 'نیروی اصطکاک واقعی f (+رو به بالا)', labelEn: 'Actual Friction f (+Uphill)', value: actualF, unit: 'kN', decimals: 3, highlight: true },
      { id: 'angleRepose', labelFa: 'زاویه سکون φ_s', labelEn: 'Angle of Repose φ_s', value: angleReposeDeg, unit: '°', decimals: 2 },
      { id: 'safetyRatio', labelFa: 'نسبت اطمینان لغزش F_s,max/|f_req|', labelEn: 'Slip Margin F_s,max/|f_req|', value: Math.min(safetyRatio, 99.9), unit: '×', decimals: 2 },
    ],
    steps,
    warningsFa,
    warningsEn,
  };
}
