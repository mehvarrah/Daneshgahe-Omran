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

  if (mode === 'moment_3d') {
    const r = { x: params.rx_m ?? 2, y: params.ry_m ?? 3, z: params.rz_m ?? 1 };
    const F = { x: params.Fx3_kN ?? 10, y: params.Fy3_kN ?? -20, z: params.Fz3_kN ?? 15 };
    const ax = { x: params.ax_u ?? 0, y: params.ay_u ?? 0, z: params.az_u ?? 1 };
    const out = solve3DMomentAndAxis(r, F, ax);
    if (!out.ok) return fail(out.errorFa, out.errorEn);
    steps.push({
      labelFa: 'گام ۱: محاسبه ضرب خارجی برداری M_O = r × F',
      labelEn: 'Step 1: Compute 3D Cross Product M_O = r × F',
      eqLatex: `\\mathbf{M}_O = (${out.momentVec.x.toFixed(2)})\\hat{\\mathbf{i}} + (${out.momentVec.y.toFixed(2)})\\hat{\\mathbf{j}} + (${out.momentVec.z.toFixed(2)})\\hat{\\mathbf{k}}\\text{ kN}\\cdot\\text{m}`,
    });
    steps.push({
      labelFa: 'گام ۲: تصویر گشتاور روی محور دلخواه u_a (ضرب مختلط سه‌گانه)',
      labelEn: 'Step 2: Scalar Moment About Axis M_a = u_a · (r × F)',
      eqLatex: `M_a = \\hat{\\mathbf{u}}_a \\cdot \\mathbf{M}_O = ${out.axisProjection.toFixed(3)}\\text{ kN}\\cdot\\text{m}`,
    });
    warningsFa.push('قرارداد علامت: دستگاه مختصات سه‌بعدی راست‌دست (قانون دست راست).');
    warningsEn.push('Sign convention: Right-handed 3D Cartesian coordinate system.');
    return {
      ok: true,
      results: [
        { id: 'Mx', labelFa: 'مؤلفه M_x', labelEn: 'Component M_x', value: out.momentVec.x, unit: 'kN·m', decimals: 2 },
        { id: 'My', labelFa: 'مؤلفه M_y', labelEn: 'Component M_y', value: out.momentVec.y, unit: 'kN·m', decimals: 2 },
        { id: 'Mz', labelFa: 'مؤلفه M_z', labelEn: 'Component M_z', value: out.momentVec.z, unit: 'kN·m', decimals: 2 },
        { id: 'Mmag', labelFa: 'اندازه کل گشتاور |M_O|', labelEn: 'Resultant |M_O|', value: out.momentMag, unit: 'kN·m', decimals: 2, highlight: true },
        { id: 'Ma', labelFa: 'گشتاور حول محور M_a', labelEn: 'Moment About Axis M_a', value: out.axisProjection, unit: 'kN·m', decimals: 2, highlight: true },
      ],
      steps,
      warningsFa,
      warningsEn,
    };
  }

  if (mode === 'composite_inertia') {
    const bw = params.webW_mm ?? 20;
    const hw = params.webH_mm ?? 100;
    const bf = params.flangeW_mm ?? 120;
    const tf = params.flangeT_mm ?? 20;
    if (!allFinite(bw, hw, bf, tf) || bw <= 0 || hw <= 0 || bf <= 0 || tf <= 0) {
      return fail('تمام ابعاد جان و بال مقطع T باید مثبت و معتبر باشند.', 'All web and flange dimensions must be positive numbers.');
    }
    const out = solveCompositeSectionCentroidInertia([
      { width: bw, height: hw, cx: 0, cy: hw / 2 },
      { width: bf, height: tf, cx: 0, cy: hw + tf / 2 },
    ]);
    if (!out.ok) return fail(out.errorFa, out.errorEn);
    const totalH = hw + tf;
    const yTop = totalH - out.yBar;
    steps.push({
      labelFa: 'گام ۱: مرکز سطح عمودی ȳ از لبه پایینی جان (ST-108)',
      labelEn: 'Step 1: Composite Vertical Centroid ȳ from Web Bottom (ST-108)',
      eqLatex: `A = ${out.totalArea.toFixed(0)}\\text{ mm}^2, \\qquad \\bar{y} = \\frac{\\sum \\tilde{y}_i A_i}{\\sum A_i} = ${out.yBar.toFixed(2)}\\text{ mm}`,
    });
    steps.push({
      labelFa: 'گام ۲: ممان اینرسی مرکزسطحی با قضیه محورهای موازی اشتاینر (ST-109)',
      labelEn: 'Step 2: Centroidal Moment of Inertia via Parallel-Axis Theorem (ST-109)',
      eqLatex: `I_x = \\sum(\\bar{I}_{x,i} + A_i d_{y,i}^2) = ${(out.Ix / 1e6).toFixed(3)} \\times 10^6\\text{ mm}^4, \\quad r_x = \\sqrt{\\frac{I_x}{A}} = ${out.rx.toFixed(2)}\\text{ mm}`,
    });
    warningsFa.push('مقطع T متقارن نسبت به محور y فرض شده است (I_xy = 0)؛ نتایج مستقیماً ورودی فصل ۸ خمش و فصل ۹ برش هستند.');
    warningsEn.push('Symmetric T-section about y-axis (I_xy = 0); outputs feed directly into Ch. 8 Bending and Ch. 9 Shear.');
    return {
      ok: true,
      results: [
        { id: 'area', labelFa: 'مساحت کل A', labelEn: 'Total Area A', value: out.totalArea, unit: 'mm²', decimals: 0 },
        { id: 'yBar', labelFa: 'مرکز سطح از پایین ȳ', labelEn: 'Centroid from Bottom ȳ', value: out.yBar, unit: 'mm', decimals: 2, highlight: true },
        { id: 'yTop', labelFa: 'فاصله تار خنثی تا بالای بال', labelEn: 'Distance NA to Top', value: yTop, unit: 'mm', decimals: 2 },
        { id: 'Ix', labelFa: 'ممان اینرسی قوی I_x', labelEn: 'Strong-Axis I_x', value: out.Ix / 1e6, unit: '×10⁶ mm⁴', decimals: 3, highlight: true },
        { id: 'Iy', labelFa: 'ممان اینرسی ضعیف I_y', labelEn: 'Weak-Axis I_y', value: out.Iy / 1e6, unit: '×10⁶ mm⁴', decimals: 3 },
        { id: 'rx', labelFa: 'شعاع ژیراسیون r_x', labelEn: 'Radius of Gyration r_x', value: out.rx, unit: 'mm', decimals: 2 },
      ],
      steps,
      warningsFa,
      warningsEn,
    };
  }

  if (mode === 'truss_determinacy') {
    const m = Math.round(params.trussM ?? 11);
    const r = Math.round(params.trussR ?? 3);
    const j = Math.round(params.trussJ ?? 7);
    const out = solveTrussDeterminacy(m, r, j);
    if (!out.ok) return fail(out.errorFa, out.errorEn);
    const lhs = out.m + out.r;
    const rhs = 2 * out.j;
    steps.push({
      labelFa: 'گام ۱: مقایسه مجموع مجهولات (m + r) با معادلات تعادل گره‌ها (2j)',
      labelEn: 'Step 1: Compare Unknowns (m + r) Against Joint Equilibrium Equations (2j)',
      eqLatex: `m + r = ${out.m} + ${out.r} = ${lhs}, \\qquad 2j = 2(${out.j}) = ${rhs}, \\qquad \\text{DSI} = ${out.degree}`,
    });
    warningsFa.push(out.labelFa);
    warningsEn.push(out.labelEn);
    return {
      ok: true,
      results: [
        { id: 'lhs', labelFa: 'کل مجهولات (m + r)', labelEn: 'Total Unknowns (m + r)', value: lhs, unit: '', decimals: 0 },
        { id: 'rhs', labelFa: 'معادلات تعادل (2j)', labelEn: 'Equilibrium Equations (2j)', value: rhs, unit: '', decimals: 0 },
        { id: 'dsi', labelFa: 'درجه نامعینی (m + r − 2j)', labelEn: 'Degree of Indeterminacy', value: out.degree, unit: '', decimals: 0, highlight: true },
      ],
      steps,
      warningsFa,
      warningsEn,
    };
  }

  if (mode === 'belt_friction') {
    const T1 = params.T1_kN ?? 10;
    const mu = params.muBelt ?? 0.3;
    const betaDeg = params.beta_deg ?? 180;
    const out = solveBeltFriction(T1, mu, betaDeg);
    if (!out.ok) return fail(out.errorFa, out.errorEn);
    steps.push({
      labelFa: 'گام ۱: تبدیل زاویه تماس β به رادیان و اعمال فرمول اویلر–ایتلواین',
      labelEn: 'Step 1: Convert Contact Angle β to Radians and Apply Capstan Formula',
      eqLatex: `\\beta = ${out.betaRad.toFixed(3)}\\text{ rad}, \\qquad T_2 = T_1 e^{\\mu_s \\beta} = ${T1.toFixed(2)} \\cdot e^{${mu.toFixed(2)} \\times ${out.betaRad.toFixed(3)}} = ${out.T2Max.toFixed(3)}\\text{ kN}`,
    });
    warningsFa.push('فرضیات: تسمه تخت انعطاف‌پذیر، بدون وزن و در آستانه لغزش (ST-107).');
    warningsEn.push('Assumptions: Flat flexible belt, negligible belt weight, impending slip (ST-107).');
    return {
      ok: true,
      results: [
        { id: 'T2', labelFa: 'کشش سمت سفت T₂ (آستانه لغزش)', labelEn: 'Tight-Side Tension T₂', value: out.T2Max, unit: 'kN', decimals: 3, highlight: true },
        { id: 'ratio', labelFa: 'ضریب تقویت اصطکاکی e^(μβ)', labelEn: 'Amplification Factor e^(μβ)', value: out.maxTensionRatio, unit: '×', decimals: 3, highlight: true },
        { id: 'betaRad', labelFa: 'زاویه تماس β', labelEn: 'Contact Angle β', value: out.betaRad, unit: 'rad', decimals: 3 },
      ],
      steps,
      warningsFa,
      warningsEn,
    };
  }

  if (mode === 'virtual_work') {
    const W = params.W_vw_kN ?? 20;
    const L = params.L_vw_m ?? 4;
    const thetaDeg = params.theta_vw_deg ?? 45;
    const kRot = params.k_rot_kNm ?? 50;
    const out = solveVirtualWorkMechanism(W, thetaDeg, kRot, L);
    if (!out.ok) return fail(out.errorFa, out.errorEn);
    steps.push({
      labelFa: 'گام ۱: اعمال اصل کار مجازی δU = 0 روی میله همگن (ST-110)',
      labelEn: 'Step 1: Principle of Virtual Work δU = 0 for Leaning Uniform Bar (ST-110)',
      eqLatex: `P = \\frac{W}{2}\\cot\\theta = \\frac{${W.toFixed(1)}}{2}\\cot(${thetaDeg.toFixed(1)}^\\circ) = ${out.requiredHorizontalForce_kN.toFixed(3)}\\text{ kN}`,
    });
    steps.push({
      labelFa: 'گام ۲: کنترل پایداری تعادل با مشتق دوم انرژی پتانسیل d²V/dθ²',
      labelEn: 'Step 2: Stability Criterion via Second Derivative of Potential Energy',
      eqLatex: `\\frac{d^2 V}{d\\theta^2} = k_\\theta - \\frac{W L}{2} = ${kRot.toFixed(1)} - ${((W * L) / 2).toFixed(1)} = ${out.potentialEnergySecondDeriv.toFixed(2)}\\text{ kN}\\cdot\\text{m}`,
    });
    warningsFa.push(
      out.stability === 'stable'
        ? 'وضعیت تعادل: پایدار (d²V/dθ² > 0) — سختی فنر از لنگر واژگون‌کننده وزن بیشتر است.'
        : out.stability === 'neutral'
        ? 'وضعیت تعادل: خنثی (آستانه بحرانی کمانش صلب؛ d²V/dθ² ≈ 0).'
        : 'وضعیت تعادل: ناپایدار (d²V/dθ² < 0) — با کوچک‌ترین اغتشاش سازه واژگون/کمانش می‌کند!'
    );
    warningsEn.push(
      out.stability === 'stable'
        ? 'Equilibrium: STABLE (d²V/dθ² > 0) — rotational spring stiffness exceeds gravity destabilization.'
        : out.stability === 'neutral'
        ? 'Equilibrium: NEUTRAL (critical buckling threshold; d²V/dθ² ≈ 0).'
        : 'Equilibrium: UNSTABLE (d²V/dθ² < 0) — system diverges under infinitesimal disturbance!'
    );
    return {
      ok: true,
      results: [
        { id: 'P_vw', labelFa: 'نیروی افقی تعادل P (کار مجازی)', labelEn: 'Equilibrium Force P', value: out.requiredHorizontalForce_kN, unit: 'kN', decimals: 3, highlight: true },
        { id: 'd2V', labelFa: 'معیار پایداری d²V/dθ²', labelEn: 'Stability d²V/dθ²', value: out.potentialEnergySecondDeriv, unit: 'kN·m', decimals: 2, highlight: true },
        { id: 'kCrit', labelFa: 'سختی بحرانی فنر k_cr = WL/2', labelEn: 'Critical Stiffness WL/2', value: (W * L) / 2, unit: 'kN·m/rad', decimals: 2 },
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

/* ========================================================================= */
/* Phase 4 Pure Statics Engines (3D Moments, Composite Inertia, Truss, VW)   */
/* ========================================================================= */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Moment3DResult {
  ok: true;
  momentVec: Vec3;
  momentMag: number;
  axisProjection: number;
  unitAxis: Vec3;
}

export interface PureCalcError {
  ok: false;
  errorFa: string;
  errorEn: string;
}

/**
 * Computes 3D moment M_O = r × F and scalar moment about an arbitrary axis u_a: M_a = u_a · (r × F).
 */
export function solve3DMomentAndAxis(
  r: Vec3,
  F: Vec3,
  axisDir: Vec3 = { x: 0, y: 0, z: 1 }
): Moment3DResult | PureCalcError {
  if (!allFinite(r.x, r.y, r.z, F.x, F.y, F.z, axisDir.x, axisDir.y, axisDir.z)) {
    return {
      ok: false,
      errorFa: 'تمام مؤلفه‌های بردارهای سه‌بعدی باید اعداد متناهی باشند.',
      errorEn: 'All 3D vector components must be finite numbers.',
    };
  }
  const axisNorm = Math.hypot(axisDir.x, axisDir.y, axisDir.z);
  if (axisNorm <= 1e-12) {
    return {
      ok: false,
      errorFa: 'بردار جهت محور نمی‌تواند صفر باشد.',
      errorEn: 'Axis direction vector cannot be zero.',
    };
  }
  const unitAxis: Vec3 = {
    x: axisDir.x / axisNorm,
    y: axisDir.y / axisNorm,
    z: axisDir.z / axisNorm,
  };
  const momentVec: Vec3 = {
    x: r.y * F.z - r.z * F.y,
    y: r.z * F.x - r.x * F.z,
    z: r.x * F.y - r.y * F.x,
  };
  const momentMag = Math.hypot(momentVec.x, momentVec.y, momentVec.z);
  const axisProjection =
    unitAxis.x * momentVec.x + unitAxis.y * momentVec.y + unitAxis.z * momentVec.z;

  return {
    ok: true,
    momentVec,
    momentMag,
    axisProjection,
    unitAxis,
  };
}

export interface CompositeRectPart {
  /** Width along x (mm) */
  width: number;
  /** Height along y (mm) */
  height: number;
  /** Local centroid x coordinate (mm) */
  cx: number;
  /** Local centroid y coordinate (mm) */
  cy: number;
  /** Set true for cutouts/holes (negative area & inertia contribution) */
  isHole?: boolean;
}

export interface CompositeSectionResult {
  ok: true;
  totalArea: number;
  xBar: number;
  yBar: number;
  Ix: number;
  Iy: number;
  Ixy: number;
  rx: number;
  ry: number;
}

/**
 * Computes composite cross-section area, centroid (xBar, yBar), centroidal moments of inertia
 * (Ix, Iy, Ixy) via the Parallel-Axis Theorem, and radii of gyration (rx, ry).
 */
export function solveCompositeSectionCentroidInertia(
  parts: readonly CompositeRectPart[]
): CompositeSectionResult | PureCalcError {
  if (!parts.length) {
    return {
      ok: false,
      errorFa: 'حداقل یک زیرسطح مستطیلی برای محاسبه مقطع مرکب لازم است.',
      errorEn: 'At least one rectangular sub-area is required.',
    };
  }
  let totalArea = 0;
  let sumAx = 0;
  let sumAy = 0;

  for (const p of parts) {
    if (!allFinite(p.width, p.height, p.cx, p.cy) || p.width <= 0 || p.height <= 0) {
      return {
        ok: false,
        errorFa: 'ابعاد هر زیرسطح باید مثبت و متناهی باشد.',
        errorEn: 'Every sub-area must have positive finite dimensions.',
      };
    }
    const sign = p.isHole ? -1 : 1;
    const area = sign * p.width * p.height;
    totalArea += area;
    sumAx += area * p.cx;
    sumAy += area * p.cy;
  }

  if (totalArea <= 1e-9) {
    return {
      ok: false,
      errorFa: 'مساحت خالص مقطع پس از کسر حفره‌ها باید بزرگ‌تر از صفر باشد.',
      errorEn: 'Net section area after subtracting holes must be positive.',
    };
  }

  const xBar = sumAx / totalArea;
  const yBar = sumAy / totalArea;

  let Ix = 0;
  let Iy = 0;
  let Ixy = 0;

  for (const p of parts) {
    const sign = p.isHole ? -1 : 1;
    const area = sign * p.width * p.height;
    const IxLocal = sign * ((p.width * Math.pow(p.height, 3)) / 12);
    const IyLocal = sign * ((p.height * Math.pow(p.width, 3)) / 12);
    const dx = p.cx - xBar;
    const dy = p.cy - yBar;
    Ix += IxLocal + area * dy * dy;
    Iy += IyLocal + area * dx * dx;
    Ixy += area * dx * dy;
  }

  if (Ix <= 0 || Iy <= 0) {
    return {
      ok: false,
      errorFa: 'ممان اینرسی خالص مقطع معتبر نیست (حفره از مرز مقطع بزرگ‌تر است).',
      errorEn: 'Net moment of inertia is non-positive (cutout exceeds solid section).',
    };
  }

  return {
    ok: true,
    totalArea,
    xBar,
    yBar,
    Ix,
    Iy,
    Ixy,
    rx: Math.sqrt(Ix / totalArea),
    ry: Math.sqrt(Iy / totalArea),
  };
}

export interface TrussDeterminacyResult {
  ok: true;
  m: number;
  r: number;
  j: number;
  degree: number;
  classification: 'unstable' | 'determinate' | 'indeterminate';
  labelFa: string;
  labelEn: string;
}

/**
 * Checks 2D planar truss static determinacy using m + r vs. 2j.
 */
export function solveTrussDeterminacy(
  members: number,
  reactions: number,
  joints: number
): TrussDeterminacyResult | PureCalcError {
  if (
    !allFinite(members, reactions, joints) ||
    !Number.isInteger(members) ||
    !Number.isInteger(reactions) ||
    !Number.isInteger(joints) ||
    members < 1 ||
    reactions < 1 ||
    joints < 2
  ) {
    return {
      ok: false,
      errorFa: 'تعداد اعضا (m)، واکنش‌ها (r) و گره‌ها (j) باید اعداد صحیح مثبت معتبر باشند.',
      errorEn: 'Members (m), reactions (r), and joints (j) must be valid positive integers.',
    };
  }
  const degree = members + reactions - 2 * joints;
  if (degree < 0) {
    return {
      ok: true,
      m: members,
      r: reactions,
      j: joints,
      degree,
      classification: 'unstable',
      labelFa: `ناپایدار استاتیکی (کمبود ${Math.abs(degree)} عضو یا قید)`,
      labelEn: `Statically unstable (deficient by ${Math.abs(degree)} member/constraint)`,
    };
  }
  if (degree === 0) {
    return {
      ok: true,
      m: members,
      r: reactions,
      j: joints,
      degree: 0,
      classification: 'determinate',
      labelFa: 'معین استاتیکی (مشروط به پایداری هندسی گره‌ها و تکیه‌گاه‌ها)',
      labelEn: 'Statically determinate (subject to geometric stability check)',
    };
  }
  return {
    ok: true,
    m: members,
    r: reactions,
    j: joints,
    degree,
    classification: 'indeterminate',
    labelFa: `نامعین استاتیکی از درجه ${degree}`,
    labelEn: `Statically indeterminate to degree ${degree}`,
  };
}

export interface BeltFrictionResult {
  ok: true;
  betaRad: number;
  maxTensionRatio: number;
  T2Max: number;
  T1Min: number;
}

/**
 * Evaluates flat-belt / capstan impending slip friction: T2 = T1 * exp(mu_s * beta).
 */
export function solveBeltFriction(
  T1_kN: number,
  mu_s: number,
  contactAngleDeg: number
): BeltFrictionResult | PureCalcError {
  if (!allFinite(T1_kN, mu_s, contactAngleDeg) || T1_kN <= 0 || mu_s < 0 || contactAngleDeg <= 0) {
    return {
      ok: false,
      errorFa: 'کشش پایه T1 و زاویه تماس باید مثبت و ضریب اصطکاک نامنفی باشد.',
      errorEn: 'Slack-side tension T1 and wrap angle must be positive, with non-negative μ_s.',
    };
  }
  const betaRad = contactAngleDeg * DEG2RAD;
  const maxTensionRatio = Math.exp(mu_s * betaRad);
  return {
    ok: true,
    betaRad,
    maxTensionRatio,
    T2Max: T1_kN * maxTensionRatio,
    T1Min: T1_kN / maxTensionRatio,
  };
}

export interface VirtualWorkLeverResult {
  ok: true;
  requiredHorizontalForce_kN: number;
  potentialEnergySecondDeriv: number;
  stability: 'stable' | 'neutral' | 'unstable';
}

/**
 * Virtual work equilibrium for a pinned-slider link mechanism of length L supporting vertical load W
 * at midpoint (or tip) at angle theta from horizontal, plus inverted pendulum spring stability check.
 * For a uniform bar of length L, weight W at midpoint, held by horizontal force P at the roller end:
 *   y_G = (L/2) sin(theta), x_B = L cos(theta)
 *   delta U = -W * (L/2) cos(theta) dtheta - P * (-L sin(theta) dtheta) = 0
 *   => P = (W / 2) * cot(theta)
 */
export function solveVirtualWorkMechanism(
  weight_kN: number,
  angleDeg: number,
  springStiffness_kNm?: number,
  length_m?: number
): VirtualWorkLeverResult | PureCalcError {
  if (!allFinite(weight_kN, angleDeg) || weight_kN <= 0 || angleDeg <= 1 || angleDeg >= 89) {
    return {
      ok: false,
      errorFa: 'وزن باید مثبت و زاویه مکانیزم بین ۱ تا ۸۹ درجه باشد.',
      errorEn: 'Weight must be positive and mechanism angle must lie between 1° and 89°.',
    };
  }
  const rad = angleDeg * DEG2RAD;
  const requiredHorizontalForce_kN = (weight_kN / 2) / Math.tan(rad);

  // Inverted rod stability with rotational spring k_theta: d2V/dtheta2 = k_theta - W * (L / 2)
  let d2V = 0;
  let stability: 'stable' | 'neutral' | 'unstable' = 'neutral';
  if (
    springStiffness_kNm !== undefined &&
    length_m !== undefined &&
    allFinite(springStiffness_kNm, length_m) &&
    length_m > 0
  ) {
    d2V = springStiffness_kNm - weight_kN * (length_m / 2);
    if (d2V > 1e-9) stability = 'stable';
    else if (d2V < -1e-9) stability = 'unstable';
  }

  return {
    ok: true,
    requiredHorizontalForce_kN,
    potentialEnergySecondDeriv: d2V,
    stability,
  };
}

