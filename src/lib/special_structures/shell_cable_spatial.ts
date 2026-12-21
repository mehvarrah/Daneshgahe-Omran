/**
 * Phase 6 — Thin Shells, Spherical Domes & Suspended Cables Pure SI Engine
 * Pure TypeScript analytical engine (no React/DOM dependencies).
 *
 * Parity: Matches `calcSpecialStructuresLab('shell_cable_spatial', ...)` in
 * `src/lib/civil_calculators/special_structures_calculator.ts` to < 1e-6 while adding:
 * - Classical Zoelly elastic buckling vs. imperfection knockdown comparison
 * - Golden-ratio hoop stress transition angle (phi* = 51.827 deg)
 * - Geckeler edge-disturbance bending decay length l_b
 * - Exact catenary vs. parabolic cable comparison for uniform arc vs. horizontal load
 * - Same-span fixed-geometry dome vs. cable head-to-head comparison
 *
 * Units: SI (m, mm, deg, kPa, GPa, MPa, kN, kN/m, mm²).
 * Educational analysis only — not a substitute for nonlinear FE shell/cable design.
 */

export interface ShellCableInput {
  // Spherical concrete/metal dome
  R_dome_m: number;
  phi_edge_deg: number;
  t_shell_mm: number;
  q_surf_kPa: number;
  E_shell_GPa: number;
  // Parabolic suspended cable
  L_cable_m: number;
  sag_f_m: number;
  w_cable_kNm: number;
  A_cable_mm2: number;
}

export const DEFAULT_SHELL_CABLE_INPUT: ShellCableInput = {
  R_dome_m: 28,
  phi_edge_deg: 38,
  t_shell_mm: 120,
  q_surf_kPa: 4.5,
  E_shell_GPa: 28,
  L_cable_m: 80,
  sag_f_m: 7.5,
  w_cable_kNm: 18.0,
  A_cable_mm2: 2400,
};

/** Exact golden-ratio hoop-stress zero angle: cos(phi*) = (sqrt(5)-1)/2 => 51.8273 deg */
export const DOME_HOOP_TRANSITION_DEG =
  (Math.acos((Math.sqrt(5) - 1) / 2) * 180) / Math.PI;

export interface ShellCablePreset {
  id: 'baseline' | 'half_sag' | 'deep_dome' | 'thin_buckling';
  labelFa: string;
  labelEn: string;
  noteFa: string;
  noteEn: string;
  input: ShellCableInput;
}

export const SHELL_CABLE_PRESETS: readonly ShellCablePreset[] = [
  {
    id: 'baseline',
    labelFa: 'مبنا (ابزار ۲۸: گنبد ۲۸m · کابل ۸۰m)',
    labelEn: 'Baseline (Tool #28: 28 m Dome · 80 m Cable)',
    noteFa: 'حالت مرجع ابزار ۲۸: گنبد کاملاً فشاری (φ=۳۸°<۵۱.۸°) با کمانش امن و کابل با f/L=۰.۰۹۴.',
    noteEn: 'Tool #28 reference: all-compression dome (φ=38°<51.8°) and shallow cable (f/L=0.094).',
    input: { ...DEFAULT_SHELL_CABLE_INPUT },
  },
  {
    id: 'half_sag',
    labelFa: 'نصف‌کردن افتادگی کابل (f=۳.۷۵m)',
    labelEn: 'Half Cable Sag (f=3.75 m)',
    noteFa: 'نصف شدن خیز f مؤلفه افقی H را دقیقاً ۲ برابر (۳۸۴۰ kN) و کشش تکیه‌گاه را به ۳۹۰۶.۹ kN می‌رساند.',
    noteEn: 'Halving sag f exactly doubles H (1920 → 3840 kN) and drives T_max to 3906.9 kN.',
    input: { ...DEFAULT_SHELL_CABLE_INPUT, sag_f_m: 3.75 },
  },
  {
    id: 'deep_dome',
    labelFa: 'گنبد عمیق (φ=۶۵° > ۵۱.۸° · کشش حلقوی)',
    labelEn: 'Deep Dome (φ=65° > 51.8° · Hoop Tension)',
    noteFa: 'فراتر از ۵۱.۸۳° نیروی حلقوی N_θ کششی (+۳۵.۳ kN/m) می‌شود و آرماتور/پس‌کشیدگی محیطی لازم است.',
    noteEn: 'Past 51.83°, hoop force N_θ flips into tension (+35.3 kN/m), requiring circumferential steel.',
    input: { ...DEFAULT_SHELL_CABLE_INPUT, phi_edge_deg: 65 },
  },
  {
    id: 'thin_buckling',
    labelFa: 'پوسته بسیار نازک (t=۴۰mm · خطر کمانش)',
    labelEn: 'Ultra-Thin Shell (t=40 mm · Buckling Risk)',
    noteFa: 'کاهش ضخامت به ۴۰ mm ضریب اطمینان کمانش را از ۲۸.۶ به ۳.۲ (<۴.۰) می‌رساند هرچند تنش فشاری فقط ۱.۷۶ MPa است!',
    noteEn: 'Thinning to 40 mm drops FS_buck from 28.6 to 3.2 (<4.0) even though σ_φ is only 1.76 MPa!',
    input: { ...DEFAULT_SHELL_CABLE_INPUT, t_shell_mm: 40 },
  },
] as const;

export interface DomeMembraneProfilePoint {
  phiDeg: number;
  N_phi_kNm: number;
  N_theta_kNm: number;
}

export interface CatenaryComparison {
  catenaryParam_a_m: number;
  H_catenary_kN: number;
  T_max_catenary_kN: number;
  L_arc_catenary_m: number;
  H_diffPct: number;
  T_max_diffPct: number;
  isShallowApproxClose: boolean;
}

export interface ShellCableAnalysis {
  input: ShellCableInput;
  // Spherical Dome (exact Tool #28 parity)
  domeBaseSpan_m: number;
  domeRise_m: number;
  riseToSpan: number;
  R_over_t: number;
  N_phi_edge_kNm: number; // negative = compression
  N_theta_edge_kNm: number; // negative = compression, positive = tension
  sigma_phi_MPa: number;
  T_ring_kN: number;
  q_cr_knockdown_kPa: number; // 0.25 * E * (t/R)^2
  q_cr_zoelly_kPa: number; // classical elastic ~ 1.1785 * E * (t/R)^2 (nu = 0.2)
  knockdownRatio: number;
  fs_buckling: number;
  edgeDecayLength_m: number; // Geckeler l_b ≈ 0.76 * sqrt(R * t) for nu = 0.2
  hasHoopTensionZone: boolean;
  isBucklingAdequate: boolean;
  // Parabolic Cable (exact Tool #28 parity)
  sagToSpan: number;
  H_cable_kN: number;
  V_support_kN: number;
  T_cable_max_kN: number;
  supportSlopeDeg: number;
  sigma_cable_MPa: number;
  L_arc_series_m: number; // L*(1 + (8/3)*(f/L)^2) matching Tool #28
  L_arc_exact_parabola_m: number;
  catenary: CatenaryComparison;
  // Sensitivity checkpoint: halving sag f
  halfSag_H_kN: number;
  halfSag_T_max_kN: number;
  halfSag_H_ratio: number;
  halfSag_T_ratio: number;
}

/**
 * Solve exact catenary parameter `a` for horizontal span `L` and midspan sag `f`:
 *   f = a * (cosh(L / (2a)) - 1)
 * Uses safeguarded Newton-Raphson iteration.
 */
export function solveCatenaryParameter(L_m: number, f_m: number): number {
  const halfL = L_m / 2;
  // Initial guess from parabolic limit: a ≈ L^2 / (8 f)
  let a = (L_m * L_m) / (8 * f_m);
  for (let i = 0; i < 40; i++) {
    const u = halfL / a;
    const ch = Math.cosh(u);
    const sh = Math.sinh(u);
    const g = a * (ch - 1) - f_m;
    const dgda = ch - 1 - u * sh;
    if (Math.abs(g) < 1e-12 || Math.abs(dgda) < 1e-14) break;
    const next = a - g / dgda;
    a = next > 1e-4 ? next : a * 0.5;
  }
  return a;
}

/**
 * Evaluate exact parabolic arc length integral:
 *   L_exact = (L/2)*sqrt(1 + (4f/L)^2) + (L^2/(8f))*asinh(4f/L)
 */
export function exactParabolicArcLength(L_m: number, f_m: number): number {
  const s = (4 * f_m) / L_m;
  return (L_m / 2) * Math.sqrt(1 + s * s) + ((L_m * L_m) / (8 * f_m)) * Math.asinh(s);
}

/**
 * Core SI evaluation achieving < 1e-6 parity with `calcSpecialStructuresLab('shell_cable_spatial', ...)`.
 */
export function evaluateShellCableSpatial(raw: ShellCableInput): ShellCableAnalysis {
  const R = Math.max(2, raw.R_dome_m);
  const phiDeg = Math.min(89, Math.max(5, raw.phi_edge_deg));
  const tMm = Math.max(15, raw.t_shell_mm);
  const q = Math.max(0.1, raw.q_surf_kPa);
  const E_GPa = Math.max(1, raw.E_shell_GPa);
  const L = Math.max(4, raw.L_cable_m);
  const f = Math.max(0.3, raw.sag_f_m);
  const w = Math.max(0.1, raw.w_cable_kNm);
  const A_mm2 = Math.max(50, raw.A_cable_mm2);

  const input: ShellCableInput = {
    R_dome_m: R,
    phi_edge_deg: phiDeg,
    t_shell_mm: tMm,
    q_surf_kPa: q,
    E_shell_GPa: E_GPa,
    L_cable_m: L,
    sag_f_m: f,
    w_cable_kNm: w,
    A_cable_mm2: A_mm2,
  };

  // --- 1. Spherical Dome Membrane & Buckling ---
  const phiRad = (phiDeg * Math.PI) / 180;
  const cosPhi = Math.cos(phiRad);
  const sinPhi = Math.sin(phiRad);
  const tM = tMm / 1000;

  const domeBaseSpan_m = 2 * R * sinPhi;
  const domeRise_m = R * (1 - cosPhi);
  const riseToSpan = domeRise_m / domeBaseSpan_m;
  const R_over_t = R / tM;

  const N_phi_edge_kNm = (-q * R) / (1 + cosPhi);
  const N_theta_edge_kNm = -q * R * (cosPhi - 1 / (1 + cosPhi));
  const sigma_phi_MPa = Math.abs(N_phi_edge_kNm) / tMm;
  const T_ring_kN = Math.abs(N_phi_edge_kNm) * R * sinPhi * cosPhi;

  // Knockdown buckling (exact Tool #28 formula) vs. classical Zoelly elastic buckling (nu = 0.2)
  const E_kPa = E_GPa * 1e6;
  const q_cr_knockdown_kPa = 0.25 * E_kPa * Math.pow(tM / R, 2);
  const nu = 0.2;
  const zoellyCoeff = 2 / Math.sqrt(3 * (1 - nu * nu));
  const q_cr_zoelly_kPa = zoellyCoeff * E_kPa * Math.pow(tM / R, 2);
  const knockdownRatio = q_cr_knockdown_kPa / q_cr_zoelly_kPa;
  const fs_buckling = q_cr_knockdown_kPa / q;

  // Geckeler boundary-layer bending decay length: l_b = (R*t / sqrt(3*(1-nu^2)))^0.5
  const edgeDecayLength_m = Math.sqrt((R * tM) / Math.sqrt(3 * (1 - nu * nu)));
  const hasHoopTensionZone = phiDeg > DOME_HOOP_TRANSITION_DEG;
  const isBucklingAdequate = fs_buckling >= 4.0;

  // --- 2. Parabolic Cable (exact Tool #28 formula) ---
  const sagToSpan = f / L;
  const H_cable_kN = (w * L * L) / (8 * f);
  const V_support_kN = (w * L) / 2;
  const T_cable_max_kN = H_cable_kN * Math.sqrt(1 + Math.pow((4 * f) / L, 2));
  const supportSlopeDeg = (Math.atan((4 * f) / L) * 180) / Math.PI;
  const sigma_cable_MPa = (T_cable_max_kN * 1000) / A_mm2;
  const L_arc_series_m = L * (1 + (8 / 3) * Math.pow(f / L, 2));
  const L_arc_exact_parabola_m = exactParabolicArcLength(L, f);

  // --- 3. Exact Catenary Comparison (same w per unit arc length) ---
  const aCat = solveCatenaryParameter(L, f);
  const H_catenary_kN = w * aCat;
  const T_max_catenary_kN = H_catenary_kN + w * f;
  const L_arc_catenary_m = 2 * aCat * Math.sinh(L / (2 * aCat));
  const H_diffPct = ((H_catenary_kN - H_cable_kN) / H_cable_kN) * 100;
  const T_max_diffPct = ((T_max_catenary_kN - T_cable_max_kN) / T_cable_max_kN) * 100;
  const isShallowApproxClose = Math.abs(H_diffPct) <= 3.0;

  // --- 4. Halving Sag Sensitivity Check ---
  const halfF = f / 2;
  const halfSag_H_kN = (w * L * L) / (8 * halfF);
  const halfSag_T_max_kN = halfSag_H_kN * Math.sqrt(1 + Math.pow((4 * halfF) / L, 2));

  return {
    input,
    domeBaseSpan_m,
    domeRise_m,
    riseToSpan,
    R_over_t,
    N_phi_edge_kNm,
    N_theta_edge_kNm,
    sigma_phi_MPa,
    T_ring_kN,
    q_cr_knockdown_kPa,
    q_cr_zoelly_kPa,
    knockdownRatio,
    fs_buckling,
    edgeDecayLength_m,
    hasHoopTensionZone,
    isBucklingAdequate,
    sagToSpan,
    H_cable_kN,
    V_support_kN,
    T_cable_max_kN,
    supportSlopeDeg,
    sigma_cable_MPa,
    L_arc_series_m,
    L_arc_exact_parabola_m,
    catenary: {
      catenaryParam_a_m: aCat,
      H_catenary_kN,
      T_max_catenary_kN,
      L_arc_catenary_m,
      H_diffPct,
      T_max_diffPct,
      isShallowApproxClose,
    },
    halfSag_H_kN,
    halfSag_T_max_kN,
    halfSag_H_ratio: halfSag_H_kN / H_cable_kN,
    halfSag_T_ratio: halfSag_T_max_kN / T_cable_max_kN,
  };
}

/** Build meridional & hoop force sweep from apex (0 deg) to edge angle `phiEdgeDeg`. */
export function buildDomeForceProfile(
  R_dome_m: number,
  phiEdgeDeg: number,
  q_surf_kPa: number,
  steps = 12
): DomeMembraneProfilePoint[] {
  const pts: DomeMembraneProfilePoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const phiDeg = (phiEdgeDeg * i) / steps;
    const rad = (phiDeg * Math.PI) / 180;
    const c = Math.cos(rad);
    pts.push({
      phiDeg,
      N_phi_kNm: (-q_surf_kPa * R_dome_m) / (1 + c),
      N_theta_kNm: -q_surf_kPa * R_dome_m * (c - 1 / (1 + c)),
    });
  }
  return pts;
}

export interface SameSpanComparison {
  span_m: number;
  riseOrSag_m: number;
  q_kPa: number;
  tributaryStrip_m: number;
  // Compressive Spherical Dome covering span L with rise h
  dome_R_m: number;
  dome_phi_deg: number;
  dome_N_phi_kNm: number;
  dome_T_ring_kN: number;
  dome_q_cr_kPa: number;
  dome_fs_buck: number;
  // Tensile Parabolic Cable Strip covering same span L with sag f = h
  cable_w_kNm: number;
  cable_H_kN: number;
  cable_T_max_kN: number;
  cable_V_kN: number;
}

/**
 * Head-to-head comparison of a Compressive Spherical Concrete Dome vs. a Tensile Suspended
 * Cable Roof spanning the EXACT SAME horizontal clear span `L` with matched rise/sag `h = f`.
 */
export function compareDomeVsCableSameSpan(
  span_m = 60,
  riseToSpan = 1 / 6,
  q_kPa = 4.5,
  tShell_mm = 120,
  E_GPa = 28,
  cableTributaryWidth_m = 4.0
): SameSpanComparison {
  const halfSpan = span_m / 2;
  const h = span_m * riseToSpan;
  // Sphere passing through (halfSpan, h) and apex (0, 0): R = (halfSpan^2 + h^2) / (2h)
  const R = (halfSpan * halfSpan + h * h) / (2 * h);
  const phiRad = Math.asin(Math.min(0.999, halfSpan / R));
  const phiDeg = (phiRad * 180) / Math.PI;

  const wCable = q_kPa * cableTributaryWidth_m;
  const analysis = evaluateShellCableSpatial({
    R_dome_m: R,
    phi_edge_deg: phiDeg,
    t_shell_mm: tShell_mm,
    q_surf_kPa: q_kPa,
    E_shell_GPa: E_GPa,
    L_cable_m: span_m,
    sag_f_m: h,
    w_cable_kNm: wCable,
    A_cable_mm2: 2400,
  });

  return {
    span_m,
    riseOrSag_m: h,
    q_kPa,
    tributaryStrip_m: cableTributaryWidth_m,
    dome_R_m: R,
    dome_phi_deg: phiDeg,
    dome_N_phi_kNm: analysis.N_phi_edge_kNm,
    dome_T_ring_kN: analysis.T_ring_kN,
    dome_q_cr_kPa: analysis.q_cr_knockdown_kPa,
    dome_fs_buck: analysis.fs_buckling,
    cable_w_kNm: wCable,
    cable_H_kN: analysis.H_cable_kN,
    cable_T_max_kN: analysis.T_cable_max_kN,
    cable_V_kN: analysis.V_support_kN,
  };
}
