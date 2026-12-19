/**
 * Validated Engineering Calculators Engine (Mechanics of Materials — v4.1).
 * Pure, framework-independent mathematical functions for all 15 engineering calculators.
 * Returns structured results, KaTeX-ready derivation steps, explicit unit/model assumptions,
 * strict Number.isFinite / domain validation, and educational scope notices.
 */

export interface CalcStep {
  labelFa: string;
  labelEn: string;
  eqLatex: string;
}

export interface CalcResultItem {
  id: string;
  labelFa: string;
  labelEn: string;
  value: number;
  unit: string;
  decimals?: number;
  highlight?: boolean;
}

export interface CalcOutput {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  warningsFa: string[];
  warningsEn: string[];
  results: CalcResultItem[];
  steps: CalcStep[];
}

function fail(errorFa: string, errorEn: string): CalcOutput {
  return { ok: false, errorFa, errorEn, warningsFa: [], warningsEn: [], results: [], steps: [] };
}

function allFinite(...values: number[]): boolean {
  return values.every((v) => typeof v === 'number' && Number.isFinite(v));
}

function failNonFinite(): CalcOutput {
  return fail(
    'تمام ورودی‌های عددی باید کامل و متناهی باشند (فیلد خالی یا مقدار عددی نامعتبر مجاز نیست).',
    'All numeric inputs must be complete and finite (empty or invalid values are not permitted).'
  );
}

function fmt(v: number, d = 2): string {
  if (!Number.isFinite(v)) return '—';
  const abs = Math.abs(v);
  if (abs > 0 && abs < 0.001) return v.toExponential(3);
  return v.toFixed(d);
}

// 1. Axial Stress Calculator
// Inputs: P (kN), A (mm²), dHole (mm), t (mm) -> Outputs: MPa, mm²
export function calcAxialStress(P_kN: number, A_mm2: number, dHole_mm: number, t_mm: number): CalcOutput {
  if (!allFinite(P_kN, A_mm2, dHole_mm, t_mm)) return failNonFinite();
  if (A_mm2 <= 0) return fail('مساحت مقطع A باید بزرگ‌تر از صفر باشد.', 'Cross-sectional area A must be > 0.');
  if (t_mm <= 0) return fail('ضخامت قطعه t باید مثبت باشد.', 'Thickness t must be > 0.');
  if (dHole_mm < 0) return fail('قطر سوراخ نمی‌تواند منفی باشد.', 'Hole diameter cannot be negative.');

  const widthEquiv = A_mm2 / t_mm;
  if (dHole_mm >= widthEquiv) {
    return fail('قطر سوراخ از عرض معادل مقطع بزرگ‌تر است (مقطع خالص وجود ندارد).', 'Hole diameter exceeds effective section width (A_net ≤ 0).');
  }

  const sigmaGross = (P_kN * 1000) / A_mm2; // MPa
  const netArea = A_mm2 - dHole_mm * t_mm;
  const sigmaNet = (P_kN * 1000) / netArea;
  const bearingStress = dHole_mm > 0 ? (P_kN * 1000) / (dHole_mm * t_mm) : 0;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (dHole_mm > 0) {
    warningsFa.push('این محاسبه تنش میانگین خالص را می‌دهد؛ تمرکز تنش موضعی (K_t) و ناپایداری فشاری/پاره شدن بلوکی در آیین‌نامه لحاظ نشده است.');
    warningsEn.push('Nominal average net stress shown; local hole stress concentration (K_t) and code limit states are not applied.');
  }

  const steps: CalcStep[] = [
    {
      labelFa: 'تنش نرمال ناخالص',
      labelEn: 'Gross Normal Stress',
      eqLatex: `\\sigma_{\\text{gross}} = \\frac{P}{A} = \\frac{${fmt(P_kN, 2)} \\times 10^3\\text{ N}}{${fmt(A_mm2, 1)}\\text{ mm}^2} = ${fmt(sigmaGross, 2)}\\text{ MPa}`,
    },
    {
      labelFa: 'سطح مقطع خالص و تنش خالص',
      labelEn: 'Net Area & Net Stress',
      eqLatex: `A_{\\text{net}} = A - d\\cdot t = ${fmt(netArea, 1)}\\text{ mm}^2 \\;\\Rightarrow\\; \\sigma_{\\text{net}} = ${fmt(sigmaNet, 2)}\\text{ MPa}`,
    },
  ];
  if (dHole_mm > 0) {
    steps.push({
      labelFa: 'تنش اتکایی (تماسی) تصویرشده',
      labelEn: 'Projected Bearing Stress',
      eqLatex: `\\sigma_b = \\frac{P}{d\\cdot t} = \\frac{${fmt(P_kN, 2)} \\times 10^3}{${fmt(dHole_mm, 1)} \\times ${fmt(t_mm, 1)}} = ${fmt(bearingStress, 2)}\\text{ MPa}`,
    });
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'sigma_gross', labelFa: 'تنش نرمال ناخالص σ_gross', labelEn: 'Gross Stress σ_gross', value: sigmaGross, unit: 'MPa', highlight: true },
      { id: 'sigma_net', labelFa: 'تنش نرمال خالص σ_net', labelEn: 'Net Stress σ_net', value: sigmaNet, unit: 'MPa' },
      { id: 'A_net', labelFa: 'مساحت خالص A_net', labelEn: 'Net Area A_net', value: netArea, unit: 'mm²', decimals: 1 },
      ...(dHole_mm > 0 ? [{ id: 'sigma_b', labelFa: 'تنش اتکایی σ_b', labelEn: 'Bearing Stress σ_b', value: bearingStress, unit: 'MPa' }] : []),
    ],
    steps,
  };
}

// 2. Normal & Shear Strain Calculator
// Inputs: deltaL (mm), L0 (mm), nu (-), deltaS (mm), h (mm) -> Outputs: με, μrad
export function calcStrain(deltaL_mm: number, L0_mm: number, nu: number, deltaS_mm: number, h_mm: number): CalcOutput {
  if (!allFinite(deltaL_mm, L0_mm, nu, deltaS_mm, h_mm)) return failNonFinite();
  if (L0_mm <= 0 || h_mm <= 0) return fail('طول اولیه L₀ و ارتفاع برشی h باید بزرگ‌تر از صفر باشند.', 'Initial length L₀ and shear height h must be > 0.');
  if (nu < 0 || nu >= 0.5) return fail('ضریب پواسون همسانگرد باید در بازه [0, 0.5) باشد.', 'Isotropic Poisson ratio ν must satisfy 0 ≤ ν < 0.5.');

  const eps = deltaL_mm / L0_mm;
  const microStrain = eps * 1e6;
  const epsLat = -nu * eps;
  const gammaRad = deltaS_mm / h_mm;
  const gammaMicro = gammaRad * 1e6;

  return {
    ok: true,
    warningsFa: Math.abs(eps) > 0.02 || Math.abs(gammaRad) > 0.02 ? ['کرنش بیش از ۲٪ است؛ تقریب کرنش مهندسی کوچک باید با احتیاط تفسیر شود.'] : [],
    warningsEn: Math.abs(eps) > 0.02 || Math.abs(gammaRad) > 0.02 ? ['Strain exceeds 2%; verify small-strain linear assumption applicability.'] : [],
    results: [
      { id: 'eps_micro', labelFa: 'کرنش نرمال ε (میکروکرنش)', labelEn: 'Normal Strain ε', value: microStrain, unit: 'με', decimals: 1, highlight: true },
      { id: 'eps_lat', labelFa: 'کرنش عرضی ε_lat', labelEn: 'Lateral Strain ε_lat', value: epsLat * 1e6, unit: 'με', decimals: 1 },
      { id: 'gamma_rad', labelFa: 'کرنش برشی مهندسی γ', labelEn: 'Shear Strain γ', value: gammaMicro, unit: 'μrad', decimals: 1 },
    ],
    steps: [
      {
        labelFa: 'تعریف کرنش نرمال مهندسی',
        labelEn: 'Engineering Normal Strain',
        eqLatex: `\\varepsilon = \\frac{\\Delta L}{L_0} = \\frac{${fmt(deltaL_mm, 3)}}{${fmt(L0_mm, 1)}} = ${fmt(eps, 6)} = ${fmt(microStrain, 1)}\\,\\mu\\varepsilon`,
      },
      {
        labelFa: 'کرنش عرضی پواسون',
        labelEn: 'Lateral Poisson Strain',
        eqLatex: `\\varepsilon_{\\text{lat}} = -\\nu\\,\\varepsilon = -(${fmt(nu, 2)})(${fmt(microStrain, 1)}\\,\\mu\\varepsilon) = ${fmt(epsLat * 1e6, 1)}\\,\\mu\\varepsilon`,
      },
      {
        labelFa: 'کرنش برشی مهندسی',
        labelEn: 'Engineering Shear Strain',
        eqLatex: `\\gamma = \\frac{\\delta_s}{h} = \\frac{${fmt(deltaS_mm, 3)}}{${fmt(h_mm, 1)}} = ${fmt(gammaRad, 6)}\\text{ rad} = ${fmt(gammaMicro, 1)}\\,\\mu\\text{rad}`,
      },
    ],
  };
}

// 3. Axial Deformation Calculator (2-Segment + Thermal, Free OR Fixed-Fixed Restrained)
// Inputs: N_i (kN), L_i (m), A_i (mm²), E (GPa), alpha (10^-6 /°C), dT (°C) -> Outputs: mm, MPa, kN
export interface AxialDeformationOptions {
  mode?: 'free' | 'restrained';
  E2_GPa?: number;
  alpha2_1e6?: number;
  dT2_C?: number;
}

export function calcAxialDeformation(
  N1_kN: number, L1_m: number, A1_mm2: number,
  N2_kN: number, L2_m: number, A2_mm2: number,
  E_GPa: number, alpha_1e6: number, dT_C: number,
  opts?: AxialDeformationOptions
): CalcOutput {
  const mode = opts?.mode ?? 'free';
  const E1_GPa = E_GPa;
  const E2_GPa = opts?.E2_GPa ?? E_GPa;
  const a1_1e6 = alpha_1e6;
  const a2_1e6 = opts?.alpha2_1e6 ?? alpha_1e6;
  const dT1_C = dT_C;
  const dT2_C = opts?.dT2_C ?? dT_C;

  if (!allFinite(N1_kN, L1_m, A1_mm2, N2_kN, L2_m, A2_mm2, E1_GPa, E2_GPa, a1_1e6, a2_1e6, dT1_C, dT2_C)) {
    return failNonFinite();
  }
  if (A1_mm2 <= 0 || A2_mm2 <= 0 || E1_GPa <= 0 || E2_GPa <= 0) {
    return fail('مساحت‌های مقطع (A₁, A₂) و مدول‌های یانگ (E₁, E₂) باید بزرگ‌تر از صفر باشند.', 'Cross-sectional areas (A₁, A₂) and Elastic Moduli (E₁, E₂) must be > 0.');
  }
  if (L1_m < 0 || L2_m < 0) return fail('طول قطعات نمی‌تواند منفی باشد.', 'Segment lengths cannot be negative.');
  if (mode === 'restrained' && L1_m + L2_m <= 0) {
    return fail('در حالت میله مقید (نامعین استاتیکی)، مجموع طول قطعات (L₁ + L₂) باید بزرگ‌تر از صفر باشد.', 'In fixed-fixed restrained mode, total length L₁ + L₂ must be > 0.');
  }

  const E1_MPa = E1_GPa * 1000;
  const E2_MPa = E2_GPa * 1000;
  const L1_mm = L1_m * 1000;
  const L2_mm = L2_m * 1000;

  // Axial flexibilities f_i = L_i / (E_i * A_i) [mm / N]
  const f1 = L1_mm / (E1_MPa * A1_mm2);
  const f2 = L2_mm / (E2_MPa * A2_mm2);

  // Free elongations if right support were released
  const dMech1_free = N1_kN * 1000 * f1;
  const dMech2_free = N2_kN * 1000 * f2;
  const dTherm1 = a1_1e6 * 1e-6 * dT1_C * L1_mm;
  const dTherm2 = a2_1e6 * 1e-6 * dT2_C * L2_mm;
  const dMechFree = dMech1_free + dMech2_free;
  const dThermFree = dTherm1 + dTherm2;
  const dTotalFree = dMechFree + dThermFree;

  if (mode === 'restrained') {
    // Compatibility with fixed ends u(0) = u(L1+L2) = 0:
    // delta_free + R_B_N * (f1 + f2) = 0 => redundant internal axial force adjustment R_N
    const flexTotal = f1 + f2;
    const R_N = -dTotalFree / flexTotal;
    const R_kN = R_N / 1000;
    const N1_eff_kN = N1_kN + R_kN;
    const N2_eff_kN = N2_kN + R_kN;
    const sigma1 = (N1_eff_kN * 1000) / A1_mm2;
    const sigma2 = (N2_eff_kN * 1000) / A2_mm2;
    const deltaMid_mm = N1_eff_kN * 1000 * f1 + dTherm1;
    // Wall reactions acting on the bar (+ right along axis): R_left_wall = -N1_eff, R_right_wall = +N2_eff
    const Rleft_kN = -N1_eff_kN;

    return {
      ok: true,
      warningsFa: [
        'حالت عضو مقید دو سر صلب: هر دو انتها مهار شده‌اند (δ_total = 0)؛ افزایش دما بدون اجازه انبساط باعث ایجاد نیروی محوری و تنش فشاری واقعی می‌شود.',
      ],
      warningsEn: [
        'Fixed-fixed restrained member: ends are rigid (δ_total = 0); constrained thermal expansion induces real axial force and thermal stress via compatibility.',
      ],
      results: [
        { id: 'R_axial', labelFa: 'نیروی قید اضافی R (مقدار اصلاحی محوری)', labelEn: 'Compatibility Force R', value: R_kN, unit: 'kN', decimals: 2, highlight: true },
        { id: 's1', labelFa: 'تنش واقعی قطعه ۱ (σ₁)', labelEn: 'Restrained Stress σ₁', value: sigma1, unit: 'MPa', decimals: 2, highlight: true },
        { id: 's2', labelFa: 'تنش واقعی قطعه ۲ (σ₂)', labelEn: 'Restrained Stress σ₂', value: sigma2, unit: 'MPa', decimals: 2 },
        { id: 'd_mid', labelFa: 'جابجایی گره میانی δ_mid', labelEn: 'Junction Disp. δ_mid', value: deltaMid_mm, unit: 'mm', decimals: 3 },
        { id: 'd_total', labelFa: 'تغییرطول کل انتها δ_total', labelEn: 'Total End Disp. δ_total', value: 0, unit: 'mm', decimals: 3 },
      ],
      steps: [
        {
          labelFa: 'آزادسازی قید انتهایی و محاسبه انبساط آزاد',
          labelEn: 'Release Right Support: Free Deformation',
          eqLatex: `\\delta_{\\text{free}} = \\delta_{\\text{mech}} + \\delta_T = ${fmt(dMechFree, 3)} + (${fmt(dThermFree, 3)}) = ${fmt(dTotalFree, 3)}\\text{ mm}`,
        },
        {
          labelFa: 'معادله سازگاری تغییرشکل و تنش قطعات مقید',
          labelEn: 'Compatibility & Restrained Axial Stresses',
          eqLatex: `R = -\\frac{\\delta_{\\text{free}}}{\\frac{L_1}{E_1 A_1}+\\frac{L_2}{E_2 A_2}} = ${fmt(R_kN, 2)}\\text{ kN} \\;\\Rightarrow\\; \\sigma_1 = ${fmt(sigma1, 2)}\\text{ MPa},\\; \\sigma_2 = ${fmt(sigma2, 2)}\\text{ MPa}\\; (R_L=${fmt(Rleft_kN, 2)}\\text{ kN})`,
        },
      ],
    };
  }

  // Free mode
  const sigma1 = (N1_kN * 1000) / A1_mm2;
  const sigma2 = (N2_kN * 1000) / A2_mm2;

  return {
    ok: true,
    warningsFa: ['حالت انبساط آزاد (یک انتها آزاد): تغییر دمای ΔT تغییرطول آزاد ایجاد می‌کند و به‌تنهایی تنش حرارتی القا نمی‌کند.'],
    warningsEn: ['Free axial expansion mode: ΔT produces unrestrained elongation/contraction and induces zero thermal stress by itself.'],
    results: [
      { id: 'd_total', labelFa: 'تغییرطول کل δ_total', labelEn: 'Total Elongation δ_total', value: dTotalFree, unit: 'mm', decimals: 3, highlight: true },
      { id: 'd_mech', labelFa: 'تغییرطول مکانیکی δ_mech', labelEn: 'Mechanical δ_mech', value: dMechFree, unit: 'mm', decimals: 3 },
      { id: 'd_therm', labelFa: 'تغییرطول حرارتی δ_T', labelEn: 'Thermal δ_T', value: dThermFree, unit: 'mm', decimals: 3 },
      { id: 's1', labelFa: 'تنش قطعه ۱ (σ₁)', labelEn: 'Segment 1 Stress σ₁', value: sigma1, unit: 'MPa', decimals: 2 },
      { id: 's2', labelFa: 'تنش قطعه ۲ (σ₂)', labelEn: 'Segment 2 Stress σ₂', value: sigma2, unit: 'MPa', decimals: 2 },
    ],
    steps: [
      {
        labelFa: 'تغییرشکل الاستیک قطعات با خواص مستقل',
        labelEn: 'Segment Elastic Elongations',
        eqLatex: `\\delta_{\\text{mech}} = \\frac{N_1 L_1}{A_1 E_1} + \\frac{N_2 L_2}{A_2 E_2} = ${fmt(dMech1_free, 3)} + (${fmt(dMech2_free, 3)}) = ${fmt(dMechFree, 3)}\\text{ mm}`,
      },
      {
        labelFa: 'انبساط حرارتی آزاد و برهم‌نهی کل',
        labelEn: 'Thermal Expansion & Total Superposition',
        eqLatex: `\\delta_T = \\alpha_1\\Delta T_1 L_1 + \\alpha_2\\Delta T_2 L_2 = ${fmt(dThermFree, 3)}\\text{ mm} \\;\\Rightarrow\\; \\delta_{\\text{total}} = ${fmt(dTotalFree, 3)}\\text{ mm}`,
      },
    ],
  };
}

// 4. Shaft Torsion Angle Calculator
// Inputs: T (N.m), L (m), dOut (mm), dIn (mm), G (GPa) -> Outputs: deg, rad, MPa
export function calcTorsionAngle(T_Nm: number, L_m: number, dOut_mm: number, dIn_mm: number, G_GPa: number): CalcOutput {
  if (!allFinite(T_Nm, L_m, dOut_mm, dIn_mm, G_GPa)) return failNonFinite();
  if (dOut_mm <= 0 || L_m <= 0 || G_GPa <= 0) return fail('قطر خارجی، طول شفت و مدول برشی باید بزرگ‌تر از صفر باشند.', 'Outer diameter, shaft length, and shear modulus G must be > 0.');
  if (dIn_mm < 0 || dIn_mm >= dOut_mm) return fail('قطر داخلی باید کوچک‌تر از قطر خارجی و غیرمنفی باشد.', 'Inner diameter must satisfy 0 ≤ d_in < d_out.');

  const rOut = dOut_mm / 2;
  const rIn = dIn_mm / 2;
  const J = (Math.PI / 2) * (rOut ** 4 - rIn ** 4); // mm^4
  const G_MPa = G_GPa * 1000;
  const T_Nmm = T_Nm * 1000;
  const L_mm = L_m * 1000;
  const phiRad = (T_Nmm * L_mm) / (G_MPa * J);
  const phiDeg = (phiRad * 180) / Math.PI;
  const tauMax = (T_Nmm * rOut) / J;

  return {
    ok: true,
    warningsFa: ['روابط پیچش فقط برای مقاطع دایره‌ای توپر یا حلقوی هم‌مرکز در محدوده الاستیک خطی معتبر است.'],
    warningsEn: ['Valid strictly for linearly elastic circular solid or concentric hollow shafts.'],
    results: [
      { id: 'phi_deg', labelFa: 'زاویه پیچش φ (درجه)', labelEn: 'Angle of Twist φ (deg)', value: phiDeg, unit: '°', decimals: 3, highlight: true },
      { id: 'phi_rad', labelFa: 'زاویه پیچش φ (رادیان)', labelEn: 'Angle of Twist φ (rad)', value: phiRad, unit: 'rad', decimals: 5 },
      { id: 'tau_max', labelFa: 'تنش برشی بیشینه τ_max', labelEn: 'Max Shear Stress τ_max', value: tauMax, unit: 'MPa', decimals: 2 },
      { id: 'J', labelFa: 'ممان اینرسی قطبی J', labelEn: 'Polar Inertia J', value: J / 1e4, unit: '×10⁴ mm⁴', decimals: 2 },
    ],
    steps: [
      {
        labelFa: 'ممان اینرسی قطبی مقطع',
        labelEn: 'Polar Moment of Inertia J',
        eqLatex: `J = \\frac{\\pi}{32}\\left(d_o^4 - d_i^4\\right) = ${fmt(J, 0)}\\text{ mm}^4`,
      },
      {
        labelFa: 'زاویه پیچش کل',
        labelEn: 'Total Angle of Twist',
        eqLatex: `\\varphi = \\frac{T\\,L}{G\\,J} = \\frac{(${fmt(T_Nm, 1)}\\times 10^3)(${fmt(L_mm, 0)})}{(${fmt(G_MPa, 0)})(${fmt(J, 0)})} = ${fmt(phiRad, 5)}\\text{ rad} = ${fmt(phiDeg, 3)}^\\circ`,
      },
    ],
  };
}

// 5. Torsional Shear Stress Calculator (including Power P -> Torque T)
export function calcTorsionShear(
  inputMode: 'torque' | 'power',
  T_Nm: number,
  power_kW: number,
  rpm: number,
  dOut_mm: number,
  dIn_mm: number,
  rho_mm: number
): CalcOutput {
  if (!allFinite(T_Nm, power_kW, rpm, dOut_mm, dIn_mm, rho_mm)) return failNonFinite();
  if (dOut_mm <= 0) return fail('قطر خارجی شفت باید مثبت باشد.', 'Outer diameter must be > 0.');
  if (dIn_mm < 0 || dIn_mm >= dOut_mm) return fail('قطر داخلی نامعتبر است.', 'Inner diameter must satisfy 0 ≤ d_in < d_out.');
  if (inputMode === 'power' && rpm <= 0) return fail('سرعت دورانی (rpm) باید بزرگ‌تر از صفر باشد.', 'Rotational speed (rpm) must be > 0.');

  const rOut = dOut_mm / 2;
  const rIn = dIn_mm / 2;
  if (rho_mm < rIn || rho_mm > rOut) {
    return fail(`شعاع بررسی ρ باید داخل جداره مقطع (${fmt(rIn, 1)} تا ${fmt(rOut, 1)} mm) باشد.`, `Inspection radius ρ must lie within wall [${fmt(rIn, 1)}, ${fmt(rOut, 1)}] mm.`);
  }

  const effectiveT = inputMode === 'power' ? (power_kW * 1000) / ((2 * Math.PI * rpm) / 60) : T_Nm;
  const J = (Math.PI / 2) * (rOut ** 4 - rIn ** 4);
  const tauRho = (effectiveT * 1000 * rho_mm) / J;
  const tauMax = (effectiveT * 1000 * rOut) / J;
  const tauInner = (effectiveT * 1000 * rIn) / J;

  const steps: CalcStep[] = [];
  if (inputMode === 'power') {
    steps.push({
      labelFa: 'تبدیل توان و دور موتور به گشتاور پیچشی',
      labelEn: 'Power-to-Torque Conversion',
      eqLatex: `T = \\frac{P}{\\omega} = \\frac{${fmt(power_kW, 1)}\\times 10^3}{2\\pi(${fmt(rpm, 0)})/60} = ${fmt(effectiveT, 2)}\\text{ N}\\!\\cdot\\!\\text{m}`,
    });
  }
  steps.push({
    labelFa: 'تنش برشی بیشینه و در شعاع ρ',
    labelEn: 'Maximum & Radial Shear Stress',
    eqLatex: `\\tau_{\\max} = \\frac{T\\,c}{J} = ${fmt(tauMax, 2)}\\text{ MPa} \\;,\\quad \\tau(\\rho) = \\frac{T\\,\\rho}{J} = ${fmt(tauRho, 2)}\\text{ MPa}`,
  });

  return {
    ok: true,
    warningsFa: ['تحلیل پیچش الاستیک خطی برای مقطع دایره‌ای هم‌مرکز بدون اثر تمرکز تنش پله‌ای شفت.'],
    warningsEn: ['Linear elastic torsion for circular concentric cross-section; stress concentrations at steps/keyways omitted.'],
    results: [
      { id: 'tau_max', labelFa: 'تنش برشی بیشینه (سطح بیرونی)', labelEn: 'Max Shear Stress τ_max', value: tauMax, unit: 'MPa', highlight: true },
      { id: 'tau_rho', labelFa: 'تنش برشی در شعاع ρ', labelEn: 'Shear at Radius ρ', value: tauRho, unit: 'MPa' },
      { id: 'tau_in', labelFa: 'تنش برشی دیواره داخلی', labelEn: 'Inner Wall Shear', value: tauInner, unit: 'MPa' },
      { id: 'T_eff', labelFa: 'گشتاور پیچشی مؤثر T', labelEn: 'Effective Torque T', value: effectiveT, unit: 'N·m', decimals: 1 },
    ],
    steps,
  };
}

// 6. Area Moment of Inertia Calculator (via unified Parallel-Axis Theorem & asymmetric Top/Bot moduli)
// Inputs: dimensions in mm -> Outputs: Ix/Iy (10^6 mm^4), A (mm^2), yBar/c_top/c_bot/rx (mm), S_top/S_bot (10^3 mm^3)
export type InertiaShapeType = 'rect' | 'hollow_rect' | 'circle' | 'hollow_circle' | 'triangle' | 'tee' | 'ibeam';

interface RectPart {
  A: number;
  xBar: number;
  yBar: number;
  Ix0: number;
  Iy0: number;
}

function solveCompositeRects(parts: RectPart[]) {
  const A = parts.reduce((acc, p) => acc + p.A, 0);
  const xBar = parts.reduce((acc, p) => acc + p.A * p.xBar, 0) / A;
  const yBar = parts.reduce((acc, p) => acc + p.A * p.yBar, 0) / A;
  const Ix = parts.reduce((acc, p) => acc + p.Ix0 + p.A * (p.yBar - yBar) ** 2, 0);
  const Iy = parts.reduce((acc, p) => acc + p.Iy0 + p.A * (p.xBar - xBar) ** 2, 0);
  return { A, xBar, yBar, Ix, Iy };
}

export function calcSectionInertia(
  shape: InertiaShapeType,
  b_mm: number,
  h_mm: number,
  t1_mm: number,
  t2_mm: number
): CalcOutput {
  if (!allFinite(b_mm, h_mm, t1_mm, t2_mm)) return failNonFinite();
  if (b_mm <= 0 || h_mm <= 0) return fail('عرض و ارتفاع (یا قطر خارجی) باید مثبت باشند.', 'Primary dimensions must be > 0.');

  let A = 0;
  let yBar = 0;
  let totalDepth = h_mm;
  let Ix = 0;
  let Iy = 0;
  let formulaStr = '';
  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (shape === 'rect') {
    const res = solveCompositeRects([{ A: b_mm * h_mm, xBar: 0, yBar: h_mm / 2, Ix0: (b_mm * h_mm ** 3) / 12, Iy0: (h_mm * b_mm ** 3) / 12 }]);
    A = res.A; yBar = res.yBar; Ix = res.Ix; Iy = res.Iy; totalDepth = h_mm;
    formulaStr = `I_x = \\frac{b h^3}{12}`;
  } else if (shape === 'hollow_rect') {
    if (t1_mm <= 0 || 2 * t1_mm >= b_mm || 2 * t1_mm >= h_mm) {
      return fail('ضخامت دیواره t باید مثبت و اکیداً کوچک‌تر از نصف عرض و ارتفاع باشد (0 < 2t < min(b,h)).', 'Wall thickness must satisfy 0 < 2t < min(b, h).');
    }
    const bi = b_mm - 2 * t1_mm;
    const hi = h_mm - 2 * t1_mm;
    // Split into 2 horizontal flanges (b_mm x t1_mm) + 2 vertical webs (t1_mm x hi) — zero overlapping area!
    const parts: RectPart[] = [
      { A: b_mm * t1_mm, xBar: 0, yBar: t1_mm / 2, Ix0: (b_mm * t1_mm ** 3) / 12, Iy0: (t1_mm * b_mm ** 3) / 12 },
      { A: b_mm * t1_mm, xBar: 0, yBar: h_mm - t1_mm / 2, Ix0: (b_mm * t1_mm ** 3) / 12, Iy0: (t1_mm * b_mm ** 3) / 12 },
      { A: t1_mm * hi, xBar: -(bi + t1_mm) / 2, yBar: h_mm / 2, Ix0: (t1_mm * hi ** 3) / 12, Iy0: (hi * t1_mm ** 3) / 12 },
      { A: t1_mm * hi, xBar: (bi + t1_mm) / 2, yBar: h_mm / 2, Ix0: (t1_mm * hi ** 3) / 12, Iy0: (hi * t1_mm ** 3) / 12 },
    ];
    const res = solveCompositeRects(parts);
    A = res.A; yBar = res.yBar; Ix = res.Ix; Iy = res.Iy; totalDepth = h_mm;
    formulaStr = `I_x = \\frac{B H^3 - b_i h_i^3}{12}`;
  } else if (shape === 'circle') {
    const r = b_mm / 2;
    A = Math.PI * r ** 2;
    yBar = r;
    totalDepth = b_mm;
    Ix = (Math.PI * r ** 4) / 4;
    Iy = Ix;
    formulaStr = `I_x = \\frac{\\pi d^4}{64}`;
  } else if (shape === 'hollow_circle') {
    if (h_mm < 0 || h_mm >= b_mm) return fail('قطر داخلی d_i باید غیرمنفی و کوچک‌تر از قطر خارجی d_o باشد.', 'Inner diameter d_i must satisfy 0 ≤ d_i < d_o.');
    const ro = b_mm / 2;
    const ri = h_mm / 2;
    A = Math.PI * (ro ** 2 - ri ** 2);
    yBar = ro;
    totalDepth = b_mm;
    Ix = (Math.PI / 4) * (ro ** 4 - ri ** 4);
    Iy = Ix;
    formulaStr = `I_x = \\frac{\\pi}{64}\\left(d_o^4 - d_i^4\\right)`;
  } else if (shape === 'triangle') {
    A = 0.5 * b_mm * h_mm;
    yBar = h_mm / 3;
    totalDepth = h_mm;
    Ix = (b_mm * h_mm ** 3) / 36;
    Iy = (h_mm * b_mm ** 3) / 48; // Isosceles triangle centered on y-axis
    formulaStr = `\\bar{I}_x = \\frac{b h^3}{36} \\;,\\quad \\bar{I}_y = \\frac{h b^3}{48}\\;(\\text{Isosceles})`;
    warningsFa.push('فرمول I_y = h·b³/48 صرفاً برای مثلث متساوی‌الساقین متقارن نسبت به محور قائم معتبر است. مقطع نامتقارن دارای c_top ≠ c_bot می‌باشد.');
    warningsEn.push('Formula I_y = h·b³/48 applies strictly to a symmetric isosceles triangle centered about the y-axis. Note c_top ≠ c_bot.');
  } else if (shape === 'tee') {
    // Non-overlapping components: web (t_w x h_w) at bottom + top flange (b_f x t_f)
    if (t1_mm <= 0 || t2_mm <= 0 || t2_mm > b_mm) {
      return fail('ابعاد بال و جان سپری نامعتبرند (باید t_f > 0 و 0 < t_w ≤ b_f باشد).', 'Invalid T-section dimensions: require t_f > 0 and 0 < t_w ≤ b_f.');
    }
    const parts: RectPart[] = [
      { A: t2_mm * h_mm, xBar: 0, yBar: h_mm / 2, Ix0: (t2_mm * h_mm ** 3) / 12, Iy0: (h_mm * t2_mm ** 3) / 12 },
      { A: b_mm * t1_mm, xBar: 0, yBar: h_mm + t1_mm / 2, Ix0: (b_mm * t1_mm ** 3) / 12, Iy0: (t1_mm * b_mm ** 3) / 12 },
    ];
    const res = solveCompositeRects(parts);
    A = res.A; yBar = res.yBar; Ix = res.Ix; Iy = res.Iy;
    totalDepth = h_mm + t1_mm;
    formulaStr = `I_x = \\sum\\left(\\bar{I}_{x,i} + A_i d_{y,i}^2\\right)`;
    warningsFa.push(`توجه: h_w = ${fmt(h_mm, 1)} mm ارتفاع آزاد جان (بدون ضخامت بال t_f) است؛ ارتفاع کل مقطع H = ${fmt(totalDepth, 1)} mm و مقطع نامتقارن است (S_top ≠ S_bot).`);
    warningsEn.push(`Note: h_w = ${fmt(h_mm, 1)} mm is clear web height below flange (total H = ${fmt(totalDepth, 1)} mm). Asymmetric section: S_top ≠ S_bot.`);
  } else {
    // Symmetric I-beam: clear web height h_w = h_mm between two equal flanges (bf x tf), zero overlap!
    if (t1_mm <= 0 || t2_mm <= 0 || t2_mm > b_mm) {
      return fail('ابعاد بال و جان تیرآهن نامعتبرند (باید t_f > 0 و 0 < t_w ≤ b_f باشد).', 'Invalid I-beam dimensions: require t_f > 0 and 0 < t_w ≤ b_f.');
    }
    totalDepth = h_mm + 2 * t1_mm;
    const parts: RectPart[] = [
      { A: b_mm * t1_mm, xBar: 0, yBar: t1_mm / 2, Ix0: (b_mm * t1_mm ** 3) / 12, Iy0: (t1_mm * b_mm ** 3) / 12 },
      { A: t2_mm * h_mm, xBar: 0, yBar: t1_mm + h_mm / 2, Ix0: (t2_mm * h_mm ** 3) / 12, Iy0: (h_mm * t2_mm ** 3) / 12 },
      { A: b_mm * t1_mm, xBar: 0, yBar: totalDepth - t1_mm / 2, Ix0: (b_mm * t1_mm ** 3) / 12, Iy0: (t1_mm * b_mm ** 3) / 12 },
    ];
    const res = solveCompositeRects(parts);
    A = res.A; yBar = res.yBar; Ix = res.Ix; Iy = res.Iy;
    formulaStr = `I_x = \\frac{t_w h_w^3}{12} + 2\\left(\\frac{b_f t_f^3}{12} + b_f t_f d_y^2\\right)`;
    warningsFa.push(`ارتفاع آزاد جان h_w = ${fmt(h_mm, 1)} mm بین دو بال؛ ارتفاع کل مقطع H = h_w + 2t_f = ${fmt(totalDepth, 1)} mm (بدون دوباره‌شماری ناحیه اتصال).`);
    warningsEn.push(`Clear web height h_w = ${fmt(h_mm, 1)} mm between flanges; total depth H = h_w + 2t_f = ${fmt(totalDepth, 1)} mm (no overlapping areas).`);
  }

  const cBot = yBar;
  const cTop = totalDepth - yBar;
  const cMax = Math.max(cBot, cTop);
  const Sx = Ix / cMax; // Minimum governing elastic section modulus
  const STop = Ix / cTop;
  const SBot = Ix / cBot;
  const rx = Math.sqrt(Ix / A);
  const ry = Math.sqrt(Iy / A);

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'Ix', labelFa: 'ممان اینرسی I_x', labelEn: 'Inertia I_x', value: Ix / 1e6, unit: '×10⁶ mm⁴', decimals: 3, highlight: true },
      { id: 'Iy', labelFa: 'ممان اینرسی I_y', labelEn: 'Inertia I_y', value: Iy / 1e6, unit: '×10⁶ mm⁴', decimals: 3 },
      { id: 'A', labelFa: 'مساحت مقطع A', labelEn: 'Area A', value: A, unit: 'mm²', decimals: 1 },
      { id: 'yBar', labelFa: 'مرکز سطح از کف ȳ (c_bot)', labelEn: 'Centroid ȳ (c_bot)', value: cBot, unit: 'mm', decimals: 2 },
      { id: 'cTop', labelFa: 'فاصله تا تار بالا c_top', labelEn: 'Top Fiber Distance c_top', value: cTop, unit: 'mm', decimals: 2 },
      { id: 'Sx', labelFa: 'مدول مقطع بحرانی min(S_top, S_bot)', labelEn: 'Min Section Modulus S_x', value: Sx / 1e3, unit: '×10³ mm³', decimals: 2 },
      { id: 'S_top', labelFa: 'مدول مقطع تار بالا S_top = I_x/c_top', labelEn: 'Top Modulus S_top', value: STop / 1e3, unit: '×10³ mm³', decimals: 2 },
      { id: 'S_bot', labelFa: 'مدول مقطع تار پایین S_bot = I_x/c_bot', labelEn: 'Bottom Modulus S_bot', value: SBot / 1e3, unit: '×10³ mm³', decimals: 2 },
      { id: 'rx', labelFa: 'شعاع ژیراسیون r_x', labelEn: 'Radius of Gyration r_x', value: rx, unit: 'mm', decimals: 2 },
      { id: 'ry', labelFa: 'شعاع ژیراسیون r_y', labelEn: 'Radius of Gyration r_y', value: ry, unit: 'mm', decimals: 2 },
    ],
    steps: [
      {
        labelFa: 'قضیه محورهای موازی / ممان اینرسی مرکزسطحی (حاصل‌ضرب اینرسی I_xy = 0 به‌دلیل تقارن قائم)',
        labelEn: 'Centroidal Moment of Inertia (I_xy = 0 by Vertical Symmetry)',
        eqLatex: `${formulaStr} = ${fmt(Ix / 1e6, 3)}\\times 10^6\\text{ mm}^4 \\;,\\quad \\bar{y} = ${fmt(yBar, 2)}\\text{ mm}`,
      },
      {
        labelFa: 'مدول مقطع بالا و پایین و شعاع ژیراسیون',
        labelEn: 'Top/Bottom Section Moduli & Radii of Gyration',
        eqLatex: `S_{\\text{top}} = ${fmt(STop / 1e3, 2)},\\; S_{\\text{bot}} = ${fmt(SBot / 1e3, 2)}\\times 10^3\\text{ mm}^3 \\;,\\quad r_x = ${fmt(rx, 2)}\\text{ mm},\\; r_y = ${fmt(ry, 2)}\\text{ mm}`,
      },
    ],
  };
}

// 7. Bending Stress Calculator
// Inputs: M (kN.m), I (10^6 mm^4), c (mm), y (mm) -> Outputs: MPa, 10^3 mm^3
export function calcBendingStress(M_kNm: number, I_1e6mm4: number, c_mm: number, y_mm: number): CalcOutput {
  if (!allFinite(M_kNm, I_1e6mm4, c_mm, y_mm)) return failNonFinite();
  if (I_1e6mm4 <= 0 || c_mm <= 0) return fail('ممان اینرسی I و فاصله دورترین تار c باید بزرگ‌تر از صفر باشند.', 'I and outer distance c must be > 0.');
  if (Math.abs(y_mm) > c_mm) return fail('فاصله y نباید از فاصله دورترین تار مقطع c بزرگ‌تر باشد.', '|y| cannot exceed outer fiber distance c.');

  const M_Nmm = M_kNm * 1e6;
  const I_mm4 = I_1e6mm4 * 1e6;
  const sigmaMax = (Math.abs(M_Nmm) * c_mm) / I_mm4;
  const sigmaAtY = -(M_Nmm * y_mm) / I_mm4; // Flexure sign convention: positive M puts +y in compression
  const S_1e3mm3 = (I_mm4 / c_mm) / 1e3;

  return {
    ok: true,
    warningsFa: ['تئوری خمش اویلر-برنولی (تیر منشوری خطی الاستیک، مقاطع تخت پیش از خمش تخت می‌مانند). قرارداد: برای +M، +y فشاری (−σ) و −y کششی (+σ) است.'],
    warningsEn: ['Euler-Bernoulli linear-elastic flexure (plane sections remain plane). Convention: +M compresses +y (−σ) and tensions −y (+σ).'],
    results: [
      { id: 'sigma_max', labelFa: 'تنش خمشی بیشینه |σ_max|', labelEn: 'Max Bending Stress |σ_max|', value: sigmaMax, unit: 'MPa', decimals: 2, highlight: true },
      { id: 'sigma_y', labelFa: 'تنش در ارتفاع y (با علامت)', labelEn: 'Signed Stress at y', value: sigmaAtY, unit: 'MPa', decimals: 2 },
      { id: 'S', labelFa: 'مدول مقطع S = I/c', labelEn: 'Section Modulus S', value: S_1e3mm3, unit: '×10³ mm³', decimals: 2 },
    ],
    steps: [
      {
        labelFa: 'رابطه خمش اويلر-برنولی در تار y',
        labelEn: 'Flexure Formula at Fiber y',
        eqLatex: `\\sigma(y) = -\\frac{M\\,y}{I} = -\\frac{(${fmt(M_kNm, 2)}\\times 10^6)(${fmt(y_mm, 1)})}{${fmt(I_1e6mm4, 2)}\\times 10^6} = ${fmt(sigmaAtY, 2)}\\text{ MPa}`,
      },
      {
        labelFa: 'تنش بیشینه در دورترین تار c',
        labelEn: 'Maximum Outer Fiber Stress',
        eqLatex: `\\sigma_{\\max} = \\frac{|M|\\,c}{I} = \\frac{|M|}{S} = ${fmt(sigmaMax, 2)}\\text{ MPa}`,
      },
    ],
  };
}

// 8. Transverse Shear Stress in Beams (Manual Q/I/t OR Automatic Exact Section Geometry)
export interface TransverseShearGeomOptions {
  mode: 'manual' | 'rect' | 'circle';
  b_mm?: number;
  h_mm?: number;
  d_mm?: number;
  y_mm?: number;
}

export function calcTransverseShear(
  V_kN: number,
  Q_1e3mm3: number,
  I_1e6mm4: number,
  t_mm: number,
  geomOpts?: TransverseShearGeomOptions
): CalcOutput {
  const mode = geomOpts?.mode ?? 'manual';
  if (!allFinite(V_kN)) return failNonFinite();

  const V_N = Math.abs(V_kN) * 1000;
  let Q_used_mm3 = 0;
  let I_used_mm4 = 0;
  let t_used_mm = 0;
  let tauMaxRef_MPa = 0;
  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (mode === 'rect') {
    const b = geomOpts?.b_mm ?? 0;
    const h = geomOpts?.h_mm ?? 0;
    const y = geomOpts?.y_mm ?? 0;
    if (!allFinite(b, h, y)) return failNonFinite();
    if (b <= 0 || h <= 0) return fail('عرض b و ارتفاع h مقطع مستطیلی باید بزرگ‌تر از صفر باشند.', 'Width b and height h must be > 0.');
    if (Math.abs(y) > h / 2) return fail(`تراز بررسی y باید در بازه [-h/2, +h/2] = [-${fmt(h / 2, 1)}, +${fmt(h / 2, 1)}] mm باشد.`, `Fiber position y must lie in [-h/2, +h/2].`);
    I_used_mm4 = (b * h ** 3) / 12;
    Q_used_mm3 = (b / 2) * ((h / 2) ** 2 - y ** 2);
    t_used_mm = b;
    tauMaxRef_MPa = (1.5 * V_N) / (b * h);
    warningsFa.push('محاسبه خودکار Q، I و عرض برش t از هندسه مستطیل؛ رابطه ژورافسکی برای تیر منشوری با تکیه‌گاه دور از بار متمرکز معتبر است.');
    warningsEn.push('Q, I, and width t derived automatically from rectangular geometry under Jourawski slender-beam assumptions.');
  } else if (mode === 'circle') {
    const d = geomOpts?.d_mm ?? 0;
    const y = geomOpts?.y_mm ?? 0;
    if (!allFinite(d, y)) return failNonFinite();
    if (d <= 0) return fail('قطر دایره d باید بزرگ‌تر از صفر باشد.', 'Diameter d must be > 0.');
    const r = d / 2;
    if (Math.abs(y) > r) return fail(`تراز بررسی y باید در بازه [-r, +r] = [-${fmt(r, 1)}, +${fmt(r, 1)}] mm باشد.`, `Fiber position y must lie in [-r, +r].`);
    I_used_mm4 = (Math.PI * r ** 4) / 4;
    const A = Math.PI * r ** 2;
    tauMaxRef_MPa = (4 * V_N) / (3 * A);
    if (Math.abs(y) >= r - 1e-9) {
      Q_used_mm3 = 0;
      t_used_mm = 1e-6; // At extreme tangent y=±r, chord t -> 0 and Q -> 0 quicker => tau = 0
    } else {
      Q_used_mm3 = (2 / 3) * (r ** 2 - y ** 2) ** 1.5;
      t_used_mm = 2 * Math.sqrt(r ** 2 - y ** 2);
    }
    warningsFa.push('مدل ژورافسکی برای دایره توپر: میانگین برش عرضی روی وتر افقی t(y)؛ در محور خنثی τ = 4V/(3A) است (در تئوری الاستیسیته دقیق تفاوت مختصری حدود ۵٪ در لبه‌ها وجود دارد).');
    warningsEn.push('Jourawski circular model evaluates chord-average shear; at Neutral Axis τ = 4V/(3A) (exact 3D elasticity differs slightly along the circular rim).');
  } else {
    if (!allFinite(Q_1e3mm3, I_1e6mm4, t_mm)) return failNonFinite();
    if (I_1e6mm4 <= 0 || t_mm <= 0) return fail('ممان اینرسی I و ضخامت مقطع در تراز برش t باید بزرگ‌تر از صفر باشند.', 'I and shear width t must be > 0.');
    if (Q_1e3mm3 < 0) return fail('گشتاور اول سطح Q نمی‌تواند منفی باشد.', 'First moment of area Q cannot be negative.');
    Q_used_mm3 = Q_1e3mm3 * 1e3;
    I_used_mm4 = I_1e6mm4 * 1e6;
    t_used_mm = t_mm;
    tauMaxRef_MPa = (V_N * Q_used_mm3) / (I_used_mm4 * t_used_mm);
    warningsFa.push('در حالت ورودی دستی، کاربر باید اطمینان حاصل کند که مقادیر Q، I و t همگی متعلق به یک هندسه واحد و یک تراز برش افقی مشترک هستند (پیشنهاد: از حالت مستطیل یا دایره خودکار استفاده کنید).');
    warningsEn.push('Manual mode: Q, I, and t are independent user inputs — ensure all three come from the exact same cross-section and horizontal cut level.');
  }

  const shearFlow_Nmm = (V_N * Q_used_mm3) / I_used_mm4; // N/mm = kN/m
  const tau_MPa = mode === 'circle' && Q_used_mm3 === 0 ? 0 : shearFlow_Nmm / t_used_mm;

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'tau', labelFa: 'تنش برشی عرضی τ', labelEn: 'Transverse Shear Stress τ', value: tau_MPa, unit: 'MPa', decimals: 2, highlight: true },
      { id: 'q', labelFa: 'شار برشی q = VQ/I', labelEn: 'Shear Flow q', value: shearFlow_Nmm, unit: 'kN/m (N/mm)', decimals: 2 },
      ...(mode !== 'manual'
        ? [
            { id: 'Q_calc', labelFa: 'گشتاور اول سطح Q محاسبه‌شده', labelEn: 'Derived First Moment Q', value: Q_used_mm3 / 1e3, unit: '×10³ mm³', decimals: 2 },
            { id: 'I_calc', labelFa: 'ممان اینرسی I محاسبه‌شده', labelEn: 'Derived Inertia I', value: I_used_mm4 / 1e6, unit: '×10⁶ mm⁴', decimals: 2 },
            { id: 'tau_na', labelFa: 'بیشینه برش در محور خنثی τ_max', labelEn: 'Peak NA Shear τ_max', value: tauMaxRef_MPa, unit: 'MPa', decimals: 2 },
          ]
        : []),
    ],
    steps: [
      {
        labelFa: 'محاسبه شار برشی (نیروی برشی در واحد طول)',
        labelEn: 'Shear Flow q = VQ / I',
        eqLatex: `q = \\frac{V\\,Q}{I} = \\frac{(${fmt(Math.abs(V_kN), 1)}\\times 10^3)(${fmt(Q_used_mm3 / 1e3, 1)}\\times 10^3)}{${fmt(I_used_mm4 / 1e6, 2)}\\times 10^6} = ${fmt(shearFlow_Nmm, 2)}\\text{ N/mm}`,
      },
      {
        labelFa: 'تنش برشی ژورافسکی',
        labelEn: 'Jourawski Shear Stress Formula',
        eqLatex: `\\tau = \\frac{V\\,Q}{I\\,t} = \\frac{${fmt(shearFlow_Nmm, 2)}}{${fmt(t_used_mm, 1)}} = ${fmt(tau_MPa, 2)}\\text{ MPa}`,
      },
    ],
  };
}

// 9. Beam Support Reactions & Max V/M
export type BeamReactionType = 'ss_point_udl' | 'cantilever_point_udl' | 'overhang_end_load';
export function calcBeamReactions(
  beamType: BeamReactionType,
  L_m: number,
  a_m: number,
  P_kN: number,
  w_kNm: number
): CalcOutput {
  if (!allFinite(L_m, a_m, P_kN, w_kNm)) return failNonFinite();
  if (L_m <= 0) return fail('طول دهانه L باید بزرگ‌تر از صفر باشد.', 'Beam span L must be > 0.');
  if (a_m < 0 || (beamType !== 'overhang_end_load' && a_m > L_m)) {
    return fail('موقعیت بار a باید بین 0 و L باشد.', 'Load position a must satisfy 0 ≤ a ≤ L.');
  }

  let RA = 0;
  let RB = 0;
  let MA = 0;
  let Vmax = 0;
  let Mmax = 0;
  let eq1 = '';
  let eq2 = '';

  if (beamType === 'ss_point_udl') {
    const b = L_m - a_m;
    RA = (P_kN * b) / L_m + (w_kNm * L_m) / 2;
    RB = (P_kN * a_m) / L_m + (w_kNm * L_m) / 2;
    const vLeftA = RA - w_kNm * a_m;
    const vRightA = vLeftA - P_kN;
    Vmax = Math.max(Math.abs(RA), Math.abs(RB), Math.abs(vLeftA), Math.abs(vRightA));
    const xZeroLeft = Math.abs(w_kNm) > 1e-9 ? Math.min(a_m, Math.max(0, RA / w_kNm)) : a_m;
    const M1 = RA * xZeroLeft - 0.5 * w_kNm * xZeroLeft ** 2;
    const M_at_a = RA * a_m - 0.5 * w_kNm * a_m ** 2;
    const xZeroRight = Math.abs(w_kNm) > 1e-9 ? Math.min(b, Math.max(0, RB / w_kNm)) : b;
    const M2 = RB * xZeroRight - 0.5 * w_kNm * xZeroRight ** 2;
    Mmax = Math.max(Math.abs(M1), Math.abs(M_at_a), Math.abs(M2));
    eq1 = `R_A = \\frac{P(L-a)}{L} + \\frac{wL}{2} = ${fmt(RA, 2)}\\text{ kN} \\;,\\quad R_B = ${fmt(RB, 2)}\\text{ kN}`;
    eq2 = `V_{\\max} = ${fmt(Vmax, 2)}\\text{ kN} \\;,\\quad M_{\\max} = ${fmt(Mmax, 2)}\\text{ kN}\\!\\cdot\\!\\text{m}`;
  } else if (beamType === 'cantilever_point_udl') {
    RA = P_kN + w_kNm * L_m;
    MA = -(P_kN * a_m + (w_kNm * L_m ** 2) / 2);
    const vLeftA = RA - w_kNm * a_m;
    const vRightA = w_kNm * (L_m - a_m);
    Vmax = Math.max(Math.abs(RA), Math.abs(vLeftA), Math.abs(vRightA));
    const xZeroCant = Math.abs(w_kNm) > 1e-9 ? Math.max(0, Math.min(a_m, RA / w_kNm)) : 0;
    const M_zero = MA + RA * xZeroCant - 0.5 * w_kNm * xZeroCant ** 2;
    const M_at_a = MA + RA * a_m - 0.5 * w_kNm * a_m ** 2;
    Mmax = Math.max(Math.abs(MA), Math.abs(M_zero), Math.abs(M_at_a));
    eq1 = `R_A = P + wL = ${fmt(RA, 2)}\\text{ kN} \\;,\\quad M_A = -\\left(Pa + \\frac{wL^2}{2}\\right) = ${fmt(MA, 2)}\\text{ kN}\\!\\cdot\\!\\text{m}`;
    eq2 = `V_{\\max} = ${fmt(Vmax, 2)}\\text{ kN} \\;,\\quad |M_{\\max}| = ${fmt(Mmax, 2)}\\text{ kN}\\!\\cdot\\!\\text{m}`;
  } else {
    const Ltot = L_m + a_m;
    RB = (P_kN * Ltot + 0.5 * w_kNm * Ltot ** 2) / L_m;
    RA = P_kN + w_kNm * Ltot - RB;
    const M_over_B = -(P_kN * a_m + 0.5 * w_kNm * a_m ** 2);
    const xPos = Math.abs(w_kNm) > 1e-9 ? Math.max(0, Math.min(L_m, RA / w_kNm)) : 0;
    const M_span_cand = RA * xPos - 0.5 * w_kNm * xPos ** 2;
    const sOver = Math.abs(w_kNm) > 1e-9 ? Math.max(0, Math.min(a_m, -P_kN / w_kNm)) : 0;
    const M_over_cand = -(P_kN * sOver + 0.5 * w_kNm * sOver ** 2);
    Vmax = Math.max(
      Math.abs(RA),
      Math.abs(RA - w_kNm * L_m),
      Math.abs(P_kN + w_kNm * a_m),
      Math.abs(P_kN)
    );
    Mmax = Math.max(Math.abs(M_over_B), Math.abs(M_span_cand), Math.abs(M_over_cand));
    eq1 = `\\Sigma M_A = 0 \\Rightarrow R_B = ${fmt(RB, 2)}\\text{ kN} \\;,\\quad R_A = ${fmt(RA, 2)}\\text{ kN}`;
    eq2 = `M_B = ${fmt(M_over_B, 2)}\\text{ kN}\\!\\cdot\\!\\text{m} \\;,\\quad |M|_{\\max} = ${fmt(Mmax, 2)}\\text{ kN}\\!\\cdot\\!\\text{m}`;
  }

  return {
    ok: true,
    warningsFa: [],
    warningsEn: [],
    results: [
      { id: 'RA', labelFa: 'واکنش تکیه‌گاه چپ R_A', labelEn: 'Reaction R_A', value: RA, unit: 'kN', decimals: 2, highlight: true },
      ...(beamType === 'cantilever_point_udl'
        ? [{ id: 'MA', labelFa: 'لنگر گیردار M_A', labelEn: 'Fixed Moment M_A', value: MA, unit: 'kN·m', decimals: 2 }]
        : [{ id: 'RB', labelFa: 'واکنش تکیه‌گاه دوم R_B', labelEn: 'Reaction R_B', value: RB, unit: 'kN', decimals: 2, highlight: true }]),
      { id: 'Vmax', labelFa: 'بیشینه برش |V_max|', labelEn: 'Max Shear |V_max|', value: Vmax, unit: 'kN', decimals: 2 },
      { id: 'Mmax', labelFa: 'بیشینه لنگر |M_max|', labelEn: 'Max Moment |M_max|', value: Mmax, unit: 'kN·m', decimals: 2 },
    ],
    steps: [
      { labelFa: 'معادلات تعادل استاتیکی', labelEn: 'Global Equilibrium Equations', eqLatex: eq1 },
      { labelFa: 'مقادیر بحرانی برش و لنگر خمشی', labelEn: 'Peak Internal Shear & Moment', eqLatex: eq2 },
    ],
  };
}

// 10. Beam Deflection Calculator
// Units: loadVal (kN or kN/m = N/mm), L (m), E (GPa), I (10^6 mm^4) -> vMax (mm), thetaMax (mrad = 10^-3 rad)
export type DeflectionCaseId = 'ss_center_P' | 'ss_udl' | 'cant_end_P' | 'cant_udl' | 'fixed_udl';
export function calcBeamDeflection(
  caseId: DeflectionCaseId,
  loadVal: number,
  L_m: number,
  E_GPa: number,
  I_1e6mm4: number
): CalcOutput {
  if (!allFinite(loadVal, L_m, E_GPa, I_1e6mm4)) return failNonFinite();
  if (L_m <= 0 || E_GPa <= 0 || I_1e6mm4 <= 0) {
    return fail('طول دهانه L، مدول E و ممان اینرسی I باید بزرگ‌تر از صفر باشند.', 'Span L, Modulus E, and Inertia I must be > 0.');
  }

  const EI = E_GPa * I_1e6mm4 * 1e9; // N·mm²
  const Lmm = L_m * 1000;
  let vMaxMm = 0;
  let thetaMaxMrad = 0;
  let formula = '';
  let locFa = '';
  let locEn = '';

  if (caseId === 'ss_center_P') {
    const PN = loadVal * 1000;
    vMaxMm = (PN * Lmm ** 3) / (48 * EI);
    thetaMaxMrad = ((PN * Lmm ** 2) / (16 * EI)) * 1000;
    formula = `|v_{\\max}| = \\frac{P L^3}{48 E I} \\;,\\quad |\\theta|_{\\max} = \\frac{P L^2}{16 E I}`;
    locFa = 'بیشینه خیز در وسط دهانه (x = L/2) و بیشینه شیب در دو تکیه‌گاه (x = 0, L).';
    locEn = 'Max deflection at midspan (x = L/2); max slope at supports (x = 0, L).';
  } else if (caseId === 'ss_udl') {
    vMaxMm = (5 * loadVal * Lmm ** 4) / (384 * EI);
    thetaMaxMrad = ((loadVal * Lmm ** 3) / (24 * EI)) * 1000;
    formula = `|v_{\\max}| = \\frac{5 w L^4}{384 E I} \\;,\\quad |\\theta|_{\\max} = \\frac{w L^3}{24 E I}`;
    locFa = 'بیشینه خیز در وسط دهانه (x = L/2) و بیشینه شیب در دو تکیه‌گاه (x = 0, L).';
    locEn = 'Max deflection at midspan (x = L/2); max slope at supports (x = 0, L).';
  } else if (caseId === 'cant_end_P') {
    const PN = loadVal * 1000;
    vMaxMm = (PN * Lmm ** 3) / (3 * EI);
    thetaMaxMrad = ((PN * Lmm ** 2) / (2 * EI)) * 1000;
    formula = `|v_{\\max}| = \\frac{P L^3}{3 E I} \\;,\\quad |\\theta|_{\\max} = \\frac{P L^2}{2 E I}`;
    locFa = 'بیشینه خیز و شیب هر دو در انتهای آزاد طره (x = L) رخ می‌دهند.';
    locEn = 'Both max deflection and max slope occur at the free tip (x = L).';
  } else if (caseId === 'cant_udl') {
    vMaxMm = (loadVal * Lmm ** 4) / (8 * EI);
    thetaMaxMrad = ((loadVal * Lmm ** 3) / (6 * EI)) * 1000;
    formula = `|v_{\\max}| = \\frac{w L^4}{8 E I} \\;,\\quad |\\theta|_{\\max} = \\frac{w L^3}{6 E I}`;
    locFa = 'بیشینه خیز و شیب هر دو در انتهای آزاد طره (x = L) رخ می‌دهند.';
    locEn = 'Both max deflection and max slope occur at the free tip (x = L).';
  } else {
    // Fixed-Fixed UDL: v(x) = w x^2 (L - x)^2 / (24 EI), theta(x) = w x (L - x)(L - 2x) / (12 EI)
    // Interior inflection/max-slope points where v''(x) = 0 => x/L = (1 +- 1/sqrt(3))/2 ~= 0.211325, 0.788675
    // |theta|_max = w L^3 / (72 sqrt(3) EI)
    vMaxMm = (loadVal * Lmm ** 4) / (384 * EI);
    thetaMaxMrad = ((loadVal * Lmm ** 3) / (72 * Math.sqrt(3) * EI)) * 1000;
    formula = `|v_{\\max}| = \\frac{w L^4}{384 E I} \\;,\\quad |\\theta|_{\\max} = \\frac{w L^3}{72\\sqrt{3}\\,E I}`;
    locFa = 'در تیر دوسرگیردار، شیب در تکیه‌گاه‌ها (x=0,L) و وسط دهانه (x=L/2) صفر است، اما بیشینه قدرمطلق شیب درون دهانه در نقاط عطف x/L = (1 ± 1/√3)/2 ≈ 0.2113 و 0.7887 رخ می‌دهد.';
    locEn = 'Slope vanishes at walls (x=0, L) and midspan (x=L/2), reaching interior peak |θ|_max at inflection points x/L = (1 ± 1/√3)/2 ≈ 0.2113 & 0.7887.';
  }

  const absVMaxMm = Math.abs(vMaxMm);
  const ratio = absVMaxMm > 1e-12 ? Lmm / absVMaxMm : Infinity;
  const warningsFa: string[] = [
    locFa,
    `تحلیل خمش الاستیک اویلر-برنولی (صرف‌نظر از تغییرشکل برشی). نسبت هندسی محاسبه‌شده L/|v| = ${Number.isFinite(ratio) ? fmt(ratio, 0) : '∞'} صرفاً جهت مقایسه است؛ حد مجاز بهره‌برداری (مثلاً L/180 تا L/480) تابع نوع عضو، ترکیب بار (مرده/زنده) و نازک‌کاری آیین‌نامه است.`,
  ];
  const warningsEn: string[] = [
    locEn,
    `Euler-Bernoulli elastic bending (shear deformation neglected). Span ratio L/|v| = ${Number.isFinite(ratio) ? fmt(ratio, 0) : '∞'} is reported for educational comparison only; code serviceability limits (L/180–L/480) depend on load type, member role, and finishes.`,
  ];

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'vMax', labelFa: 'خیز بیشینه |v_max|', labelEn: 'Max Deflection |v_max|', value: vMaxMm, unit: 'mm', decimals: 3, highlight: true },
      { id: 'thetaMax', labelFa: 'بیشینه قدرمطلق شیب θ_max', labelEn: 'Max Slope |θ_max|', value: thetaMaxMrad, unit: 'mrad', decimals: 4, highlight: true },
      { id: 'L_ratio', labelFa: 'نسبت هندسی دهانه به خیز (L / |v|)', labelEn: 'Span/Deflection Ratio L/|v|', value: Number.isFinite(ratio) ? ratio : 0, unit: '', decimals: 0 },
    ],
    steps: [
      {
        labelFa: 'سختی خمشی مقطع EI',
        labelEn: 'Flexural Rigidity EI',
        eqLatex: `EI = (${fmt(E_GPa, 1)}\\text{ GPa})(${fmt(I_1e6mm4, 1)}\\times 10^6\\text{ mm}^4) = ${fmt(EI / 1e12, 3)}\\text{ MN}\\!\\cdot\\!\\text{m}^2`,
      },
      {
        labelFa: 'خیز و بیشینه قدرمطلق شیب تیر',
        labelEn: 'Max Beam Deflection & Peak Slope',
        eqLatex: `${formula} \\;\\Rightarrow\\; v_{\\max} = ${fmt(vMaxMm, 4)}\\text{ mm},\\; \\theta_{\\max} = ${fmt(thetaMaxMrad, 4)}\\text{ mrad}`,
      },
    ],
  };
}

// 11. Stress Transformation & Mohr's Circle
export function calcStressTransformation(sx_MPa: number, sy_MPa: number, txy_MPa: number, theta_deg: number): CalcOutput {
  if (!allFinite(sx_MPa, sy_MPa, txy_MPa, theta_deg)) return failNonFinite();

  const rad2 = (2 * theta_deg * Math.PI) / 180;
  const sAvg = (sx_MPa + sy_MPa) / 2;
  const halfDiff = (sx_MPa - sy_MPa) / 2;
  const R = Math.sqrt(halfDiff ** 2 + txy_MPa ** 2);

  const sxPrime = sAvg + halfDiff * Math.cos(rad2) + txy_MPa * Math.sin(rad2);
  const syPrime = sAvg - halfDiff * Math.cos(rad2) - txy_MPa * Math.sin(rad2);
  const txyPrime = -halfDiff * Math.sin(rad2) + txy_MPa * Math.cos(rad2);

  const sigma1 = sAvg + R;
  const sigma2 = sAvg - R;
  const thetaP_deg = (Math.atan2(txy_MPa, halfDiff) * 180) / (2 * Math.PI);
  const tauMaxAbs = Math.max(R, Math.abs(sigma1) / 2, Math.abs(sigma2) / 2);

  return {
    ok: true,
    warningsFa: ['تبدیل تنش صفحه‌ای (σ_z = 0، زاویه θ پادساعتگرد مثبت) همراه با کنترل برش سه‌بعدی با σ₃ = 0.'],
    warningsEn: ['Plane-stress transformation (σ_z = 0, θ positive CCW) with 3D absolute max shear considering σ₃ = 0.'],
    results: [
      { id: 'sx_p', labelFa: "تنش نرمال صفحه چرخیده σ_x'", labelEn: "Transformed Normal σ_x'", value: sxPrime, unit: 'MPa', decimals: 2, highlight: true },
      { id: 'sy_p', labelFa: "تنش عمود بر آن σ_y'", labelEn: "Orthogonal Normal σ_y'", value: syPrime, unit: 'MPa', decimals: 2 },
      { id: 'txy_p', labelFa: "تنش برشی صفحه چرخیده τ_x'y'", labelEn: "Transformed Shear τ_x'y'", value: txyPrime, unit: 'MPa', decimals: 2 },
      { id: 's1', labelFa: 'تنش اصلی ماکزیمم σ₁', labelEn: 'Principal Stress σ₁', value: sigma1, unit: 'MPa', decimals: 2, highlight: true },
      { id: 's2', labelFa: 'تنش اصلی مینیمم σ₂', labelEn: 'Principal Stress σ₂', value: sigma2, unit: 'MPa', decimals: 2 },
      { id: 'theta_p', labelFa: 'زاویه صفحه اصلی θ_p', labelEn: 'Principal Angle θ_p', value: thetaP_deg, unit: '°', decimals: 2 },
      { id: 'tau_in', labelFa: 'بیشینه برش درون‌صفحه R', labelEn: 'In-Plane Max Shear', value: R, unit: 'MPa', decimals: 2 },
      { id: 'tau_abs', labelFa: 'بیشینه برش مطلق (سه‌بعدی)', labelEn: 'Absolute Max Shear (3D)', value: tauMaxAbs, unit: 'MPa', decimals: 2 },
    ],
    steps: [
      {
        labelFa: 'مرکز و شعاع دایره مور',
        labelEn: "Mohr's Circle Center & Radius",
        eqLatex: `\\sigma_{\\text{avg}} = \\frac{\\sigma_x+\\sigma_y}{2} = ${fmt(sAvg, 2)}\\text{ MPa} \\;,\\quad R = \\sqrt{\\left(\\frac{\\sigma_x-\\sigma_y}{2}\\right)^2 + \\tau_{xy}^2} = ${fmt(R, 2)}\\text{ MPa}`,
      },
      {
        labelFa: 'تنش‌های اصلی و زاویه صفحه اصلی',
        labelEn: 'Principal Stresses & Orientation',
        eqLatex: `\\sigma_{1,2} = \\sigma_{\\text{avg}} \\pm R = (${fmt(sigma1, 2)},\\,${fmt(sigma2, 2)})\\text{ MPa} \\;,\\quad \\theta_p = ${fmt(thetaP_deg, 2)}^\\circ`,
      },
      {
        labelFa: `تنش روی صفحه با زاویه θ = ${fmt(theta_deg, 1)}°`,
        labelEn: `Stresses on Plane θ = ${fmt(theta_deg, 1)}°`,
        eqLatex: `\\sigma_{x'} = ${fmt(sxPrime, 2)}\\text{ MPa} \\;,\\quad \\tau_{x'y'} = ${fmt(txyPrime, 2)}\\text{ MPa} \\;,\\quad \\sigma_{x'}+\\sigma_{y'}=${fmt(sxPrime + syPrime, 2)}`,
      },
    ],
  };
}

// 12. Pressure Vessels (Closed Cylinder, Open-Ended Cylinder, Sphere + Lamé Thick-Wall Check + External Pressure Guard)
export type VesselType = 'cylinder' | 'cylinder_closed' | 'cylinder_open' | 'sphere';

export function calcPressureVessel(
  vesselType: VesselType,
  p_MPa: number,
  rIn_mm: number,
  t_mm: number,
  weldBeta_deg: number
): CalcOutput {
  if (!allFinite(p_MPa, rIn_mm, t_mm, weldBeta_deg)) return failNonFinite();
  if (rIn_mm <= 0 || t_mm <= 0) return fail('شعاع داخلی r و ضخامت دیواره t باید بزرگ‌تر از صفر باشند.', 'Inner radius r and thickness t must be > 0.');
  if (p_MPa < 0) {
    return fail(
      'فشار منفی نشان‌دهنده فشار خارجی یا خلأ نسبی است که تحت کنترل کمانش ناپایداری پوسته قرار می‌گیرد و نباید با فرمول‌های کششی فشار داخلی محاسبه شود.',
      'Negative (external/vacuum) pressure causes shell buckling instability; internal-pressure membrane yield equations do not govern and cannot be applied safely.'
    );
  }

  const ratio = rIn_mm / t_mm;
  const warningsFa: string[] = [
    'مدل غشایی جدارنازک فرض می‌کند تنش شعاعی ناچیز (σ_r ≈ 0 در سطح بیرونی، و −p در دیواره داخلی) و توزیع تنش در ضخامت یکنواخت است؛ بدون اثرات ناپیوستگی کلاهک.',
  ];
  const warningsEn: string[] = [
    'Thin-walled membrane assumption treats radial stress σ_r as small compared to hoop stress (0 outer, −p inner) and uniform across wall thickness.',
  ];

  const isSphere = vesselType === 'sphere';
  const isOpenCyl = vesselType === 'cylinder_open';

  const hoop = isSphere ? (p_MPa * rIn_mm) / (2 * t_mm) : (p_MPa * rIn_mm) / t_mm;
  const axial = isOpenCyl ? 0 : (p_MPa * rIn_mm) / (2 * t_mm);
  const tauInPlane = isSphere ? 0 : (hoop - axial) / 2;
  const tauAbsMax = hoop / 2;

  // Lamé thick-walled check (closed/open inner surface hoop & axial)
  const rOut = rIn_mm + t_mm;
  const kSq = (rOut / rIn_mm) ** 2;
  const sigmaHoopLameInner = isSphere
    ? p_MPa * ((rOut ** 3 + 2 * rIn_mm ** 3) / (2 * (rOut ** 3 - rIn_mm ** 3)))
    : p_MPa * ((kSq + 1) / (kSq - 1));

  if (ratio < 10) {
    warningsFa.push(
      `نسبت r/t = ${fmt(ratio, 1)} کمتر از ۱۰ است (خارج از محدوده جدارنازک)! تنش محیطی دقیق لامه در سطح داخلی دیواره σ_θ,in ≈ ${fmt(sigmaHoopLameInner, 2)} MPa (با σ_r,in = -${fmt(p_MPa, 2)} MPa) خواهد بود.`
    );
    warningsEn.push(
      `Ratio r/t = ${fmt(ratio, 1)} < 10 (thick-walled regime)! Exact Lamé inner-wall hoop stress is σ_θ,in ≈ ${fmt(sigmaHoopLameInner, 2)} MPa (with σ_r,in = -${fmt(p_MPa, 2)} MPa).`
    );
  }

  const rad = (weldBeta_deg * Math.PI) / 180;
  const sigmaWeldN = axial * Math.sin(rad) ** 2 + hoop * Math.cos(rad) ** 2;
  const tauWeld = Math.abs((hoop - axial) * Math.sin(rad) * Math.cos(rad));

  const results: CalcResultItem[] = isSphere
    ? [
        { id: 'hoop', labelFa: 'تنش غشایی کروی σ₁ = σ₂', labelEn: 'Spherical Membrane Stress σ₁ = σ₂', value: hoop, unit: 'MPa', decimals: 2, highlight: true },
        { id: 'tau_abs', labelFa: 'بیشینه برش مطلق دیواره', labelEn: 'Max Absolute Shear τ_max,abs', value: tauAbsMax, unit: 'MPa', decimals: 2 },
        { id: 'tau_in', labelFa: 'برش درون‌صفحه مماسی', labelEn: 'In-Plane Shear (0 in sphere)', value: 0, unit: 'MPa', decimals: 2 },
        { id: 'r_t', labelFa: 'نسبت هندسی r / t', labelEn: 'Thin-Wall Ratio r/t', value: ratio, unit: '', decimals: 1 },
      ]
    : [
        { id: 'hoop', labelFa: 'تنش محیطی (حلقوی) σ₁', labelEn: 'Hoop Stress σ₁', value: hoop, unit: 'MPa', decimals: 2, highlight: true },
        { id: 'axial', labelFa: isOpenCyl ? 'تنش محوری (انتهای باز = ۰) σ₂' : 'تنش طولی (محوری) σ₂', labelEn: isOpenCyl ? 'Axial Stress (Open Ends = 0)' : 'Axial Stress σ₂', value: axial, unit: 'MPa', decimals: 2 },
        { id: 'tau_abs', labelFa: 'بیشینه برش مطلق (سطح بیرون)', labelEn: 'Absolute Max Shear (Outer)', value: tauAbsMax, unit: 'MPa', decimals: 2 },
        { id: 'tau_in', labelFa: 'برش بیشینه درون‌صفحه', labelEn: 'In-Plane Max Shear', value: tauInPlane, unit: 'MPa', decimals: 2 },
        { id: 'r_t', labelFa: 'نسبت هندسی r / t', labelEn: 'Thin-Wall Ratio r/t', value: ratio, unit: '', decimals: 1 },
        { id: 'weld_n', labelFa: 'تنش عمود بر درز جوش σ_n', labelEn: 'Weld Normal Stress σ_n', value: sigmaWeldN, unit: 'MPa', decimals: 2 },
        { id: 'weld_t', labelFa: 'تنش برشی روی درز جوش τ_weld', labelEn: 'Weld Shear Stress τ_weld', value: tauWeld, unit: 'MPa', decimals: 2 },
      ];

  if (ratio < 10) {
    results.push({
      id: 'sigma_lame_in',
      labelFa: 'تنش محیطی جدارضخیم لامه (سطح داخلی)',
      labelEn: 'Lamé Thick-Wall Inner Hoop σ_θ,in',
      value: sigmaHoopLameInner,
      unit: 'MPa',
      decimals: 2,
    });
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results,
    steps: [
      {
        labelFa: isSphere ? 'تنش غشایی متقارن در پوسته کروی' : isOpenCyl ? 'تنش محیطی استوانه باز (بدون نیروی محوری)' : 'تنش‌های غشایی استوانه با انتهای بسته',
        labelEn: isSphere ? 'Isotropic Spherical Membrane Stress' : isOpenCyl ? 'Open-Ended Cylinder Hoop Stress' : 'Closed Cylinder Principal Membrane Stresses',
        eqLatex: isSphere
          ? `\\sigma_1 = \\sigma_2 = \\frac{p\\,r}{2t} = ${fmt(hoop, 2)}\\text{ MPa}`
          : isOpenCyl
          ? `\\sigma_1 = \\frac{p\\,r}{t} = ${fmt(hoop, 2)}\\text{ MPa} \\;,\\quad \\sigma_2 = 0\\text{ MPa}`
          : `\\sigma_1 = \\frac{p\\,r}{t} = ${fmt(hoop, 2)}\\text{ MPa} \\;,\\quad \\sigma_2 = \\frac{p\\,r}{2t} = ${fmt(axial, 2)}\\text{ MPa}`,
      },
      {
        labelFa: 'بیشینه تنش برشی سه‌بعدی (نقطه سطح بیرونی σ₃ = 0)',
        labelEn: 'Absolute Max Shear (Outer Surface σ₃ = 0)',
        eqLatex: `\\tau_{\\max,\\text{abs}} = \\frac{\\sigma_1 - 0}{2} = ${fmt(tauAbsMax, 2)}\\text{ MPa}`,
      },
    ],
  };
}

// 13. Combined Loading (Spatial Cross-Section Field over Solid Circular Shaft: P + M + T + V)
// Evaluates shared physical coordinates (y, z) across the solid disk y^2 + z^2 <= r^2
// and strictly checks vector shear superposition + zero torsional stress at center (0, 0).
export function calcCombinedLoading(
  N_kN: number,
  M_kNm: number,
  T_Nm: number,
  V_kN: number,
  d_mm: number
): CalcOutput {
  if (!allFinite(N_kN, M_kNm, T_Nm, V_kN, d_mm)) return failNonFinite();
  if (d_mm <= 0) return fail('قطر شفت d باید بزرگ‌تر از صفر باشد.', 'Shaft diameter d must be > 0.');

  const r = d_mm / 2;
  const A = Math.PI * r ** 2;
  const I = (Math.PI * r ** 4) / 4;
  const J = 2 * I;

  const sigmaAxial = (N_kN * 1000) / A;
  const sigmaBendAmp = (Math.abs(M_kNm) * 1e6 * r) / I;
  const tauT_max = (Math.abs(T_Nm) * 1000 * r) / J;
  const tauV_center = (4 * Math.abs(V_kN) * 1000) / (3 * A);

  // Spatial field evaluator at any physical point (y, z) with y^2 + z^2 <= r^2:
  // Normal: sigma_x(y) = sigmaAxial - M_signed * y / I  (choosing M sign aligned with worst axial side or both y=+r/-r)
  // Using signed M_kNm: sigma_x(y) = N/A - M*y/I
  // Torsional shear field for T: tau_T(y,z) = (T/J)*(-y k_hat + z j_hat)
  // Jourawski transverse shear field: tau_V(y) = (4V / 3A)*(1 - y^2/r^2) along y
  const M_Nmm = M_kNm * 1e6;
  const T_Nmm = T_Nm * 1000;
  const V_N = V_kN * 1000;

  interface PointState {
    tagFa: string;
    tagEn: string;
    y: number;
    z: number;
    sigmaX: number;
    tauXY: number;
    tauXZ: number;
    tauMag: number;
    s1: number;
    s2: number;
    tauMax: number;
    vm: number;
  }

  const evalPoint = (y: number, z: number, tagFa: string, tagEn: string): PointState => {
    const sigmaX = sigmaAxial - (M_Nmm * y) / I;
    const tauT_z = -(T_Nmm * y) / J;
    const tauT_y = (T_Nmm * z) / J;
    const tauV_y = (4 * V_N / (3 * A)) * Math.max(0, 1 - (y * y) / (r * r));
    const tauXY = tauV_y + tauT_y;
    const tauXZ = tauT_z;
    const tauMag = Math.hypot(tauXY, tauXZ);
    const sAvg = sigmaX / 2;
    const R = Math.sqrt(sAvg ** 2 + tauMag ** 2);
    const s1 = sAvg + R;
    const s2 = sAvg - R;
    const vm = Math.sqrt(sigmaX ** 2 + 3 * tauMag ** 2);
    return { tagFa, tagEn, y, z, sigmaX, tauXY, tauXZ, tauMag, s1, s2, tauMax: R, vm };
  };

  // Canonical inspection points
  const pCenter = evalPoint(0, 0, 'مرکز O(0,0)', 'Center O(0,0)');
  const pTop = evalPoint(r, 0, 'تار بالایی K₁⁺(+r,0)', 'Top Fiber K₁⁺(+r,0)');
  const pBot = evalPoint(-r, 0, 'تار پایینی K₁⁻(−r,0)', 'Bottom Fiber K₁⁻(−r,0)');
  const pK1 = Math.abs(pTop.vm) >= Math.abs(pBot.vm) ? pTop : pBot;
  const pRight = evalPoint(0, r, 'لبه محور خنثی K₂⁺(0,+r)', 'Neutral Axis Edge K₂⁺(0,+r)');
  const pLeft = evalPoint(0, -r, 'لبه مقابل خنثی K₂⁻(0,−r)', 'Opposite NA Edge K₂⁻(0,−r)');
  const pK2Edge = pRight.vm >= pLeft.vm ? pRight : pLeft;

  // Full cross-section physical domain scan over boundary & interior disk to locate true spatial peak
  let best: PointState = pK1;
  for (const cand of [pCenter, pTop, pBot, pRight, pLeft]) {
    if (cand.vm > best.vm) best = cand;
  }
  const nTheta = 72;
  const nRho = 10;
  for (let ir = 1; ir <= nRho; ir++) {
    const rho = (ir / nRho) * r;
    for (let it = 0; it < nTheta; it++) {
      const phi = (2 * Math.PI * it) / nTheta;
      const y = rho * Math.sin(phi);
      const z = rho * Math.cos(phi);
      const st = evalPoint(
        y,
        z,
        `نقطه مقطعی K*(y=${fmt(y, 1)}, z=${fmt(z, 1)} mm)`,
        `Section Point K*(y=${fmt(y, 1)}, z=${fmt(z, 1)} mm)`
      );
      if (st.vm > best.vm + 1e-6) {
        best = st;
      }
    }
  }

  // Pick named label if essentially identical to one of the canonical points
  let govTag = 'K*';
  let govExplainFa = best.tagFa;
  let govExplainEn = best.tagEn;
  if (Math.hypot(best.y, best.z) < 1e-3 * r) {
    govTag = 'O';
    govExplainFa = 'مرکز مقطع O(0,0) (تنش پیچشی دقیقاً صفر؛ برش عرضی خالص حاکم است)';
    govExplainEn = 'Centroid Center O(0,0) (torsional shear = 0; transverse shear governs)';
  } else if (Math.abs(best.z) < 0.05 * r && Math.abs(Math.abs(best.y) - r) < 0.05 * r) {
    govTag = 'K₁';
    govExplainFa = `دورترین تار خمشی K₁ (${best.y >= 0 ? '+r' : '−r'}, 0) با برهم‌نهی محوری + خمش + بیشینه پیچش`;
    govExplainEn = `Extreme bending fiber K₁ (${best.y >= 0 ? '+r' : '−r'}, 0) with axial + flexure + max torsion`;
  } else if (Math.abs(best.y) < 0.05 * r && Math.abs(Math.abs(best.z) - r) < 0.05 * r) {
    govTag = 'K₂';
    govExplainFa = `لبه جانبی محور خنثی K₂ (0, ${best.z >= 0 ? '+r' : '−r'}) محل هم‌راستایی برداری برش عرضی و پیچش`;
    govExplainEn = `Neutral Axis side edge K₂ (0, ${best.z >= 0 ? '+r' : '−r'}) where transverse & torsional shear align`;
  }

  const sigmaX_worstFiber = sigmaAxial >= 0 ? sigmaAxial + sigmaBendAmp : sigmaAxial - sigmaBendAmp;

  return {
    ok: true,
    warningsFa: [
      `میدان تنش نقطه‌به‌نقطه روی مقطع دایره‌ای توپر (مدل ژورافسکی + پیچش سن‌ونان خطی). نقطه بحرانی حاکم: ${govExplainFa}. در مرکز O(0,0) تنش پیچشی τ_T(0)=0 است.`,
    ],
    warningsEn: [
      `Evaluated as a spatial stress field over the solid circular cross-section (Jourawski shear + linear Saint-Venant torsion). Governing critical point: ${govExplainEn}. Torsional shear strictly vanishes at Center O(0,0).`,
    ],
    results: [
      { id: 'sigma_x', labelFa: 'بیشینه تنش نرمال در تار خمشی (K₁)', labelEn: 'Peak Normal Stress at K₁', value: sigmaX_worstFiber, unit: 'MPa', decimals: 2, highlight: true },
      { id: 'tau_T', labelFa: 'حداکثر برش پیچشی سطحی τ_T (در r)', labelEn: 'Outer Torsional Shear τ_T(r)', value: tauT_max, unit: 'MPa', decimals: 2 },
      { id: 'tau_V', labelFa: 'بیشینه برش عرضی در محور خنثی τ_V', labelEn: 'Peak Transverse Shear τ_V(0)', value: tauV_center, unit: 'MPa', decimals: 2 },
      { id: 'tau_center_T', labelFa: 'تنش پیچشی در مرکز O(0,0)', labelEn: 'Torsional Shear at Center O', value: 0, unit: 'MPa', decimals: 2 },
      { id: 's1', labelFa: `تنش اصلی ماکزیمم σ₁ (${govTag})`, labelEn: `Principal Stress σ₁ (${govTag})`, value: best.s1, unit: 'MPa', decimals: 2, highlight: true },
      { id: 's2', labelFa: `تنش اصلی مینیمم σ₂ (${govTag})`, labelEn: `Principal Stress σ₂ (${govTag})`, value: best.s2, unit: 'MPa', decimals: 2 },
      { id: 'tau_max', labelFa: `بیشینه برش درون‌صفحه τ_max (${govTag})`, labelEn: `Max In-Plane Shear τ_max (${govTag})`, value: best.tauMax, unit: 'MPa', decimals: 2 },
      { id: 'vm', labelFa: `تنش فون‌میسز حاکم σ_vM (${govTag})`, labelEn: `Governing von Mises σ_vM (${govTag})`, value: best.vm, unit: 'MPa', decimals: 2, highlight: true },
    ],
    steps: [
      {
        labelFa: 'مقایسه نقاط فیزیکی مجزا روی مقطع (مرکز O، تار خمشی K₁ و لبه‌های محور خنثی K₂±)',
        labelEn: 'Cross-Section Spatial Points (Center O, Fiber K₁, NA Edges K₂±)',
        eqLatex: `O(0,0): \\tau_T=0,\\;\\tau_V=${fmt(tauV_center, 2)} \\;|\\; K_1: \\sigma=${fmt(pK1.sigmaX, 2)},\\;\\tau=${fmt(pK1.tauMag, 2)} \\;|\\; K_2^+: \\tau=${fmt(pK2Edge.tauMag, 2)}\\text{ MPa}`,
      },
      {
        labelFa: `تنش‌های اصلی و معیار فون‌میسز در نقطه فیزیکی مشترک حاکم (${govTag}: y=${fmt(best.y, 1)}, z=${fmt(best.z, 1)} mm)`,
        labelEn: `Principal Stresses & von Mises at Shared Critical Point (${govTag}: y=${fmt(best.y, 1)}, z=${fmt(best.z, 1)} mm)`,
        eqLatex: `\\sigma_x=${fmt(best.sigmaX, 2)},\\; \\tau_{\\text{vec}}=${fmt(best.tauMag, 2)}\\text{ MPa} \\;\\Rightarrow\\; \\sigma_{1,2}=(${fmt(best.s1, 2)},\\,${fmt(best.s2, 2)}),\\; \\sigma_{\\text{vM}}=${fmt(best.vm, 2)}\\text{ MPa}`,
      },
    ],
  };
}

// 14. Factor of Safety & Required Sizing
export function calcFactorOfSafety(
  P_kN: number,
  sigmaFail_MPa: number,
  targetFS: number,
  actualArea_mm2: number
): CalcOutput {
  if (!allFinite(P_kN, sigmaFail_MPa, targetFS, actualArea_mm2)) return failNonFinite();
  if (sigmaFail_MPa <= 0 || targetFS <= 0 || actualArea_mm2 <= 0) {
    return fail('تنش گسیختگی/تسلیم، ضریب اطمینان هدف و مساحت مقطع باید بزرگ‌تر از صفر باشند.', 'Failure strength, target FS, and area must be > 0.');
  }

  const sigmaAllow = sigmaFail_MPa / targetFS;
  const reqArea = (Math.abs(P_kN) * 1000) / sigmaAllow;
  const reqDiam = Math.sqrt((4 * reqArea) / Math.PI);
  const actualStress = (Math.abs(P_kN) * 1000) / actualArea_mm2;
  const actualFS = actualStress > 0 ? sigmaFail_MPa / actualStress : Infinity;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (actualFS < targetFS) {
    warningsFa.push(`نسبت مقاومت به تنش محوری میانگین (${fmt(actualFS, 2)}) کمتر از ضریب هدف (${fmt(targetFS, 2)}) است! (محاسبه آموزشی، بدون کنترل کمانش و ضرایب آیین‌نامه‌ای).`);
    warningsEn.push(`Axial strength-to-stress ratio (${fmt(actualFS, 2)}) is below target (${fmt(targetFS, 2)})! Educational check only; excludes buckling & code load factors.`);
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'sigma_allow', labelFa: 'تنش مجاز σ_allow', labelEn: 'Allowable Stress σ_allow', value: sigmaAllow, unit: 'MPa', decimals: 2, highlight: true },
      { id: 'req_A', labelFa: 'حداقل مساحت موردنیاز A_req', labelEn: 'Required Area A_req', value: reqArea, unit: 'mm²', decimals: 1 },
      { id: 'req_d', labelFa: 'حداقل قطر میلگرد d_req', labelEn: 'Required Solid Dia d_req', value: reqDiam, unit: 'mm', decimals: 2 },
      { id: 'act_FS', labelFa: 'ضریب اطمینان واقعی فعلی FS_act', labelEn: 'Actual Factor of Safety', value: Number.isFinite(actualFS) ? actualFS : 999, unit: '', decimals: 2, highlight: true },
    ],
    steps: [
      {
        labelFa: 'تنش مجاز طراحی و سطح مقطع موردنیاز',
        labelEn: 'Allowable Stress & Required Area',
        eqLatex: `\\sigma_{\\text{allow}} = \\frac{\\sigma_{\\text{fail}}}{FS_{\\text{req}}} = \\frac{${fmt(sigmaFail_MPa, 1)}}{${fmt(targetFS, 2)}} = ${fmt(sigmaAllow, 2)}\\text{ MPa} \\;\\Rightarrow\\; A_{\\text{req}} = \\frac{P}{\\sigma_{\\text{allow}}} = ${fmt(reqArea, 1)}\\text{ mm}^2`,
      },
      {
        labelFa: 'ارزیابی مقطع موجود',
        labelEn: 'Actual Section Verification',
        eqLatex: `\\sigma_{\\text{actual}} = ${fmt(actualStress, 2)}\\text{ MPa} \\;\\Rightarrow\\; FS_{\\text{actual}} = \\frac{\\sigma_{\\text{fail}}}{\\sigma_{\\text{actual}}} = ${fmt(actualFS, 2)}`,
      },
    ],
  };
}

// 15. Column Buckling: Elastic Euler (lambda >= Cc) & Inelastic Johnson Parabolic Transition (lambda < Cc)
// Note: Transition slenderness Cc = sqrt(2 * pi^2 * E / sigmaY) corresponds to sigma_Euler = sigma_Y / 2
export function calcColumnBuckling(
  E_GPa: number,
  Imin_1e6mm4: number,
  A_mm2: number,
  L_m: number,
  K: number,
  sigmaY_MPa: number
): CalcOutput {
  if (!allFinite(E_GPa, Imin_1e6mm4, A_mm2, L_m, K, sigmaY_MPa)) return failNonFinite();
  if (E_GPa <= 0 || Imin_1e6mm4 <= 0 || A_mm2 <= 0 || L_m <= 0 || K <= 0 || sigmaY_MPa <= 0) {
    return fail('تمام پارامترهای ستون (E, I_min, A, L, K, σ_Y) باید بزرگ‌تر از صفر باشند.', 'All column parameters must be > 0.');
  }

  const E_MPa = E_GPa * 1000;
  const I_mm4 = Imin_1e6mm4 * 1e6;
  const Le_mm = K * L_m * 1000;
  const rMin = Math.sqrt(I_mm4 / A_mm2); // mm
  const slenderness = Le_mm / rMin;
  const ccSlenderness = Math.sqrt((2 * Math.PI ** 2 * E_MPa) / sigmaY_MPa);

  const sigmaEuler_MPa = (Math.PI ** 2 * E_MPa) / slenderness ** 2;
  const PEuler_kN = (sigmaEuler_MPa * A_mm2) / 1000;

  const isInelastic = slenderness < ccSlenderness;
  const sigmaJohnson_MPa = sigmaY_MPa * (1 - (sigmaY_MPa * slenderness ** 2) / (4 * Math.PI ** 2 * E_MPa));
  const PJohnson_kN = (sigmaJohnson_MPa * A_mm2) / 1000;

  const sigmaGov_MPa = isInelastic ? sigmaJohnson_MPa : sigmaEuler_MPa;
  const PGov_kN = isInelastic ? PJohnson_kN : PEuler_kN;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (isInelastic) {
    warningsFa.push(
      `ناحیه غیرالاستیک / میانی (λ = ${fmt(slenderness, 1)} < C_c = ${fmt(ccSlenderness, 1)}): رابطه اویلر (${fmt(sigmaEuler_MPa, 1)} MPa) بیش‌تخمینی ناایمن دارد؛ ظرفیت بر اساس سهمی جانسون σ_cr,J = ${fmt(sigmaJohnson_MPa, 1)} MPa محاسبه شد. (خروجی آموزشی بدون ضرایب آیین‌نامه‌ای و نقص اولیه).`
    );
    warningsEn.push(
      `Inelastic / intermediate column (λ = ${fmt(slenderness, 1)} < C_c = ${fmt(ccSlenderness, 1)}): Euler stress (${fmt(sigmaEuler_MPa, 1)} MPa) is invalid; J.B. Johnson parabolic capacity σ_cr,J = ${fmt(sigmaJohnson_MPa, 1)} MPa governs. (Educational model, not code-certified capacity).`
    );
  } else {
    warningsFa.push(
      `ناحیه کمانش الاستیک اویلر (λ = ${fmt(slenderness, 1)} ≥ C_c = ${fmt(ccSlenderness, 1)}) پیرامون محور ضعیف (r_min). خروجی آموزشی بوده و جایگزین ضوابط آیین‌نامه‌ای (AISC/EC3 با نقص اولیه و کمانش موضعی) نیست.`
    );
    warningsEn.push(
      `Elastic Euler regime (λ = ${fmt(slenderness, 1)} ≥ C_c = ${fmt(ccSlenderness, 1)}) about weak axis r_min. Educational capacity only; excludes code imperfections & local buckling.`
    );
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'Pcr', labelFa: isInelastic ? 'بار بحرانی حاکم جانسون P_cr,J' : 'بار بحرانی اویلر P_cr', labelEn: isInelastic ? 'Governing Johnson Load P_cr,J' : 'Euler Critical Load P_cr', value: PGov_kN, unit: 'kN', decimals: 2, highlight: true },
      { id: 'sigma_cr', labelFa: isInelastic ? 'تنش بحرانی جانسون σ_cr,J' : 'تنش بحرانی اویلر σ_cr', labelEn: isInelastic ? 'Governing Johnson Stress σ_cr,J' : 'Euler Critical Stress σ_cr', value: sigmaGov_MPa, unit: 'MPa', decimals: 2, highlight: true },
      { id: 'slender', labelFa: 'ضریب لاغری مؤثر KL/r_min', labelEn: 'Effective Slenderness KL/r_min', value: slenderness, unit: '', decimals: 2 },
      { id: 'slend_limit', labelFa: 'حد انتقال غیرالاستیک C_c = √(2π²E/σ_Y)', labelEn: 'Transition Slenderness C_c', value: ccSlenderness, unit: '', decimals: 2 },
      { id: 'r_min', labelFa: 'حداقل شعاع ژیراسیون r_min', labelEn: 'Min Radius of Gyration r_min', value: rMin, unit: 'mm', decimals: 2 },
      { id: 'sigma_euler_ref', labelFa: 'تنش تئوری اویلر (مرجع)', labelEn: 'Theoretical Euler Stress (Ref)', value: sigmaEuler_MPa, unit: 'MPa', decimals: 2 },
    ],
    steps: [
      {
        labelFa: 'طول مؤثر، حداقل شعاع ژیراسیون و مرز انتقال C_c',
        labelEn: 'Slenderness λ & Transition Limit C_c',
        eqLatex: `\\lambda = \\frac{K\\,L}{r_{\\min}} = ${fmt(slenderness, 2)} \\;,\\quad C_c = \\sqrt{\\frac{2\\pi^2 E}{\\sigma_Y}} = ${fmt(ccSlenderness, 2)}\\;\\left(${isInelastic ? '\\lambda < C_c:\\text{ Johnson}' : '\\lambda \\ge C_c:\\text{ Euler}'}\\right)`,
      },
      {
        labelFa: isInelastic ? 'تنش و بار کمانش غیرالاستیک جانسون (C_c > λ)' : 'بار بحرانی و تنش کمانش الاستیک اویلر',
        labelEn: isInelastic ? 'Johnson Parabolic Inelastic Buckling Capacity' : 'Elastic Euler Buckling Load & Stress',
        eqLatex: isInelastic
          ? `\\sigma_{\\text{cr},J} = \\sigma_Y\\left(1 - \\frac{\\sigma_Y\\lambda^2}{4\\pi^2 E}\\right) = ${fmt(sigmaJohnson_MPa, 2)}\\text{ MPa} \\;\\Rightarrow\\; P_{\\text{cr}} = ${fmt(PJohnson_kN, 2)}\\text{ kN}`
          : `\\sigma_{\\text{cr},E} = \\frac{\\pi^2 E}{\\lambda^2} = ${fmt(sigmaEuler_MPa, 2)}\\text{ MPa} \\;\\Rightarrow\\; P_{\\text{cr}} = ${fmt(PEuler_kN, 2)}\\text{ kN}`,
      },
    ],
  };
}
