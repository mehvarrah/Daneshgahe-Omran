export type BeamSupportKind =
  | 'cantilever_end_load'
  | 'cantilever_mid_load'
  | 'cantilever_udl'
  | 'cantilever_triangular'
  | 'cantilever_moment'
  | 'simple_center_load'
  | 'simple_eccentric_load'
  | 'simple_udl'
  | 'simple_triangular'
  | 'simple_moment'
  | 'simple_two_loads'
  | 'propped_udl'
  | 'fixed_udl'
  | 'fixed_center_load';

export interface BeamDeflectionCase {
  id: BeamSupportKind;
  category: 'cantilever' | 'simple' | 'indeterminate';
  titleFa: string;
  titleEn: string;
  loadType: 'P' | 'w' | 'M';
  loadSymbol: string;
  loadUnit: string;
  elasticCurveEq: string;
  slopeEq: string;
  maxDeflectionEq: string;
  locationFa: string;
  locationEn: string;
  reactionsEq?: string;
  /** Compute numeric deflection magnitude in mm given L (m), E (GPa), I (10^6 mm^4), loadVal (kN | kN/m | kN·m), aRatio (0.1..0.9) */
  compute: (L: number, E: number, I: number, loadVal: number, aRatio?: number) => {
    vMaxMm: number;
    thetaMaxMrad: number;
    mMaxKnm: number;
  };
}

// Unit conversion helper:
// E in GPa = 10^3 N/mm^2 ; I in 10^6 mm^4 => EI in N·mm^2 = E * I * 10^9
// L in m => L_mm = L * 1000
// P in kN => P_N = P * 1000
// w in kN/m => w_Nmm = w (since 1 kN/m = 1 N/mm)
// M0 in kN·m => M_Nmm = M0 * 10^6

export const BEAM_DEFLECTION_CASES: BeamDeflectionCase[] = [
  {
    id: 'cantilever_end_load',
    category: 'cantilever',
    titleFa: 'تیر طره‌ای با بار متمرکز P در انتهای آزاد',
    titleEn: 'Cantilever Beam · Concentrated Load P at Free End',
    loadType: 'P',
    loadSymbol: 'P',
    loadUnit: 'kN',
    elasticCurveEq: 'v(x) = -\\dfrac{P x^2}{6 E I}\\left(3L - x\\right)',
    slopeEq: '\\theta_{\\max} = \\dfrac{P L^2}{2 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{P L^3}{3 E I}',
    locationFa: 'انتهای آزاد (x = L)',
    locationEn: 'At free end (x = L)',
    reactionsEq: 'R_A = P , M_A = P \\cdot L',
    compute: (L, E, I, P) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const PN = P * 1000;
      return {
        vMaxMm: (PN * Lmm ** 3) / (3 * EI),
        thetaMaxMrad: ((PN * Lmm ** 2) / (2 * EI)) * 1000,
        mMaxKnm: P * L,
      };
    },
  },
  {
    id: 'cantilever_mid_load',
    category: 'cantilever',
    titleFa: 'تیر طره‌ای با بار متمرکز P در فاصله a از تکیه‌گاه',
    titleEn: 'Cantilever Beam · Load P at Distance a from Fixed Wall',
    loadType: 'P',
    loadSymbol: 'P',
    loadUnit: 'kN',
    elasticCurveEq: 'v(x) = -\\dfrac{P x^2}{6 E I}\\left(3a - x\\right) \\;\\; (x \\le a)',
    slopeEq: '\\theta_{\\max} = \\dfrac{P a^2}{2 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{P a^2}{6 E I}\\left(3L - a\\right)',
    locationFa: 'انتهای آزاد (x = L)',
    locationEn: 'At free end (x = L)',
    reactionsEq: 'R_A = P , M_A = P \\cdot a',
    compute: (L, E, I, P, aRatio = 0.6) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const a = L * aRatio;
      const amm = a * 1000;
      const PN = P * 1000;
      return {
        vMaxMm: (PN * amm ** 2 * (3 * Lmm - amm)) / (6 * EI),
        thetaMaxMrad: ((PN * amm ** 2) / (2 * EI)) * 1000,
        mMaxKnm: P * a,
      };
    },
  },
  {
    id: 'cantilever_udl',
    category: 'cantilever',
    titleFa: 'تیر طره‌ای با بار گسترده یکنواخت w در کل طول',
    titleEn: 'Cantilever Beam · Uniformly Distributed Load w',
    loadType: 'w',
    loadSymbol: 'w',
    loadUnit: 'kN/m',
    elasticCurveEq: 'v(x) = -\\dfrac{w x^2}{24 E I}\\left(x^2 - 4 L x + 6 L^2\\right)',
    slopeEq: '\\theta_{\\max} = \\dfrac{w L^3}{6 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{w L^4}{8 E I}',
    locationFa: 'انتهای آزاد (x = L)',
    locationEn: 'At free end (x = L)',
    reactionsEq: 'R_A = w \\cdot L , M_A = \\dfrac{w L^2}{2}',
    compute: (L, E, I, w) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const wNmm = w;
      return {
        vMaxMm: (wNmm * Lmm ** 4) / (8 * EI),
        thetaMaxMrad: ((wNmm * Lmm ** 3) / (6 * EI)) * 1000,
        mMaxKnm: (w * L * L) / 2,
      };
    },
  },
  {
    id: 'cantilever_triangular',
    category: 'cantilever',
    titleFa: 'تیر طره‌ای با بار مثلثی (حداکثر w₀ در تکیه‌گاه، صفر در نوک)',
    titleEn: 'Cantilever Beam · Triangular Load (w₀ at Wall to 0 at Tip)',
    loadType: 'w',
    loadSymbol: 'w_0',
    loadUnit: 'kN/m',
    elasticCurveEq: 'v(x) = -\\dfrac{w_0 x^2}{120 L E I}\\left(10 L^3 - 10 L^2 x + 5 L x^2 - x^3\\right)',
    slopeEq: '\\theta_{\\max} = \\dfrac{w_0 L^3}{24 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{w_0 L^4}{30 E I}',
    locationFa: 'انتهای آزاد (x = L)',
    locationEn: 'At free end (x = L)',
    reactionsEq: 'R_A = \\dfrac{w_0 L}{2} , M_A = \\dfrac{w_0 L^2}{6}',
    compute: (L, E, I, w0) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      return {
        vMaxMm: (w0 * Lmm ** 4) / (30 * EI),
        thetaMaxMrad: ((w0 * Lmm ** 3) / (24 * EI)) * 1000,
        mMaxKnm: (w0 * L * L) / 6,
      };
    },
  },
  {
    id: 'cantilever_moment',
    category: 'cantilever',
    titleFa: 'تیر طره‌ای تحت لنگر متمرکز M₀ در انتهای آزاد',
    titleEn: 'Cantilever Beam · Couple Moment M₀ at Free End',
    loadType: 'M',
    loadSymbol: 'M_0',
    loadUnit: 'kN·m',
    elasticCurveEq: 'v(x) = \\dfrac{M_0 x^2}{2 E I}',
    slopeEq: '\\theta_{\\max} = \\dfrac{M_0 L}{E I}',
    maxDeflectionEq: 'v_{\\max} = \\dfrac{M_0 L^2}{2 E I}',
    locationFa: 'انتهای آزاد (x = L)',
    locationEn: 'At free end (x = L)',
    reactionsEq: 'R_A = 0 , M_A = M_0',
    compute: (L, E, I, M0) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const MNmm = M0 * 1e6;
      return {
        vMaxMm: (MNmm * Lmm ** 2) / (2 * EI),
        thetaMaxMrad: ((MNmm * Lmm) / EI) * 1000,
        mMaxKnm: M0,
      };
    },
  },
  {
    id: 'simple_center_load',
    category: 'simple',
    titleFa: 'تیر دوسر ساده با بار متمرکز P در وسط دهانه',
    titleEn: 'Simply Supported Beam · Concentrated Load P at Midspan',
    loadType: 'P',
    loadSymbol: 'P',
    loadUnit: 'kN',
    elasticCurveEq: 'v(x) = -\\dfrac{P x}{48 E I}\\left(3 L^2 - 4 x^2\\right) \\;\\; (x \\le L/2)',
    slopeEq: '\\theta_{\\max} = \\dfrac{P L^2}{16 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{P L^3}{48 E I}',
    locationFa: 'وسط دهانه (x = L/2)',
    locationEn: 'At midspan (x = L/2)',
    reactionsEq: 'R_A = R_B = \\dfrac{P}{2} , M_{\\max} = \\dfrac{P L}{4}',
    compute: (L, E, I, P) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const PN = P * 1000;
      return {
        vMaxMm: (PN * Lmm ** 3) / (48 * EI),
        thetaMaxMrad: ((PN * Lmm ** 2) / (16 * EI)) * 1000,
        mMaxKnm: (P * L) / 4,
      };
    },
  },
  {
    id: 'simple_eccentric_load',
    category: 'simple',
    titleFa: 'تیر دوسر ساده با بار متمرکز غیرمرکزی P در (a, b)',
    titleEn: 'Simply Supported Beam · Off-Center Load P at (a, b)',
    loadType: 'P',
    loadSymbol: 'P',
    loadUnit: 'kN',
    elasticCurveEq: 'v(x) = -\\dfrac{P b x}{6 E I L}\\left(L^2 - b^2 - x^2\\right) \\;\\; (x \\le a)',
    slopeEq: '\\theta_1 = \\dfrac{P b (L^2 - b^2)}{6 E I L} , \\theta_2 = \\dfrac{P a (L^2 - a^2)}{6 E I L}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{P b (L^2 - b^2)^{3/2}}{9\\sqrt{3}\\, E I L} \\;\\; (a \\ge b)',
    locationFa: 'در x = √[(L² - b²)/3] و زیر بار: v(a) = −Pa²b²/(3EIL)',
    locationEn: 'At x = √[(L²−b²)/3]; under load v(a) = −Pa²b²/(3EIL)',
    reactionsEq: 'R_A = \\dfrac{P b}{L} , R_B = \\dfrac{P a}{L} , M_{\\max} = \\dfrac{P a b}{L}',
    compute: (L, E, I, P, aRatio = 0.65) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const a = Math.max(0.5, aRatio) * L;
      const b = L - a;
      const big = Math.max(a, b) * 1000;
      const small = Math.min(a, b) * 1000;
      const PN = P * 1000;
      return {
        vMaxMm: (PN * small * (Lmm ** 2 - small ** 2) ** 1.5) / (9 * Math.sqrt(3) * EI * Lmm),
        thetaMaxMrad: ((PN * big * (Lmm ** 2 - big ** 2)) / (6 * EI * Lmm)) * 1000,
        mMaxKnm: (P * a * b) / L,
      };
    },
  },
  {
    id: 'simple_udl',
    category: 'simple',
    titleFa: 'تیر دوسر ساده با بار گسترده یکنواخت w',
    titleEn: 'Simply Supported Beam · Uniformly Distributed Load w',
    loadType: 'w',
    loadSymbol: 'w',
    loadUnit: 'kN/m',
    elasticCurveEq: 'v(x) = -\\dfrac{w x}{24 E I}\\left(L^3 - 2 L x^2 + x^3\\right)',
    slopeEq: '\\theta_{\\max} = \\dfrac{w L^3}{24 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{5 w L^4}{384 E I}',
    locationFa: 'وسط دهانه (x = L/2)',
    locationEn: 'At midspan (x = L/2)',
    reactionsEq: 'R_A = R_B = \\dfrac{w L}{2} , M_{\\max} = \\dfrac{w L^2}{8}',
    compute: (L, E, I, w) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      return {
        vMaxMm: (5 * w * Lmm ** 4) / (384 * EI),
        thetaMaxMrad: ((w * Lmm ** 3) / (24 * EI)) * 1000,
        mMaxKnm: (w * L * L) / 8,
      };
    },
  },
  {
    id: 'simple_triangular',
    category: 'simple',
    titleFa: 'تیر دوسر ساده با بار مثلثی (۰ در چپ تا w₀ در راست)',
    titleEn: 'Simply Supported Beam · Triangular Load (0 at A to w₀ at B)',
    loadType: 'w',
    loadSymbol: 'w_0',
    loadUnit: 'kN/m',
    elasticCurveEq: 'v(x) = -\\dfrac{w_0 x}{360 L E I}\\left(7 L^4 - 10 L^2 x^2 + 3 x^4\\right)',
    slopeEq: '\\theta_A = \\dfrac{7 w_0 L^3}{360 E I} , \\theta_B = \\dfrac{w_0 L^3}{45 E I}',
    maxDeflectionEq: 'v_{\\max} = -0.00652\\,\\dfrac{w_0 L^4}{E I}',
    locationFa: 'در x = 0.5193 L از تکیه‌گاه چپ',
    locationEn: 'At x = 0.5193 L from left support',
    reactionsEq: 'R_A = \\dfrac{w_0 L}{6} , R_B = \\dfrac{w_0 L}{3} , M_{\\max} = \\dfrac{w_0 L^2}{9\\sqrt{3}}',
    compute: (L, E, I, w0) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      return {
        vMaxMm: (0.00652 * w0 * Lmm ** 4) / EI,
        thetaMaxMrad: ((w0 * Lmm ** 3) / (45 * EI)) * 1000,
        mMaxKnm: (w0 * L * L) / (9 * Math.sqrt(3)),
      };
    },
  },
  {
    id: 'simple_moment',
    category: 'simple',
    titleFa: 'تیر دوسر ساده با لنگر متمرکز انتهایی M₀ در تکیه‌گاه B',
    titleEn: 'Simply Supported Beam · Couple Moment M₀ at Right Support',
    loadType: 'M',
    loadSymbol: 'M_0',
    loadUnit: 'kN·m',
    elasticCurveEq: 'v(x) = -\\dfrac{M_0 L x}{6 E I}\\left(1 - \\dfrac{x^2}{L^2}\\right)',
    slopeEq: '\\theta_A = \\dfrac{M_0 L}{6 E I} , \\theta_B = \\dfrac{M_0 L}{3 E I}',
    maxDeflectionEq: 'v_{\\max} = \\dfrac{M_0 L^2}{9\\sqrt{3}\\, E I}',
    locationFa: 'در x = L / √3 ≈ 0.5774 L',
    locationEn: 'At x = L / √3 ≈ 0.5774 L',
    reactionsEq: 'R_A = -R_B = -\\dfrac{M_0}{L}',
    compute: (L, E, I, M0) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const MNmm = M0 * 1e6;
      return {
        vMaxMm: (MNmm * Lmm ** 2) / (9 * Math.sqrt(3) * EI),
        thetaMaxMrad: ((MNmm * Lmm) / (3 * EI)) * 1000,
        mMaxKnm: M0,
      };
    },
  },
  {
    id: 'simple_two_loads',
    category: 'simple',
    titleFa: 'تیر دوسر ساده با دو بار متقارن P در فاصله a از تکیه‌گاه‌ها (خمش خالص میانی)',
    titleEn: 'Simply Supported Beam · Symmetric Two-Point Loads P at Distance a',
    loadType: 'P',
    loadSymbol: 'P',
    loadUnit: 'kN',
    elasticCurveEq: 'v(x) = -\\dfrac{P a}{6 E I}\\left(3 L x - 3 x^2 - a^2\\right) \\;\\; (a \\le x \\le L - a)',
    slopeEq: '\\theta_{\\max} = \\dfrac{P a (L - a)}{2 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{P a}{24 E I}\\left(3 L^2 - 4 a^2\\right)',
    locationFa: 'وسط دهانه (x = L/2)',
    locationEn: 'At midspan (x = L/2)',
    reactionsEq: 'R_A = R_B = P , M_{\\max} = P \\cdot a',
    compute: (L, E, I, P, aRatio = 0.25) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const r = Math.min(0.45, Math.max(0.1, aRatio));
      const a = L * r;
      const amm = a * 1000;
      const PN = P * 1000;
      return {
        vMaxMm: (PN * amm * (3 * Lmm ** 2 - 4 * amm ** 2)) / (24 * EI),
        thetaMaxMrad: ((PN * amm * (Lmm - amm)) / (2 * EI)) * 1000,
        mMaxKnm: P * a,
      };
    },
  },
  {
    id: 'propped_udl',
    category: 'indeterminate',
    titleFa: 'تیر نامعین یک‌سر گیردار و یک‌سر غلتکی با بار گسترده w',
    titleEn: 'Propped Cantilever (Indeterminate) · Uniformly Distributed Load w',
    loadType: 'w',
    loadSymbol: 'w',
    loadUnit: 'kN/m',
    elasticCurveEq: 'v(x) = -\\dfrac{w x^2}{48 E I}\\left(3 L^2 - 5 L x + 2 x^2\\right)',
    slopeEq: '\\theta_B = \\dfrac{w L^3}{48 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{w L^4}{185 E I} \\approx -0.005416\\,\\dfrac{w L^4}{E I}',
    locationFa: 'در x = 0.5785 L از تکیه‌گاه گیردار',
    locationEn: 'At x = 0.5785 L from fixed end',
    reactionsEq: 'R_A = \\dfrac{5}{8}wL , R_B = \\dfrac{3}{8}wL , M_A = \\dfrac{w L^2}{8}',
    compute: (L, E, I, w) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      return {
        vMaxMm: (0.005416 * w * Lmm ** 4) / EI,
        thetaMaxMrad: ((w * Lmm ** 3) / (48 * EI)) * 1000,
        mMaxKnm: (w * L * L) / 8,
      };
    },
  },
  {
    id: 'fixed_udl',
    category: 'indeterminate',
    titleFa: 'تیر نامعین دوسر گیردار با بار گسترده یکنواخت w',
    titleEn: 'Fixed-Fixed Beam (Indeterminate) · Uniformly Distributed Load w',
    loadType: 'w',
    loadSymbol: 'w',
    loadUnit: 'kN/m',
    elasticCurveEq: 'v(x) = -\\dfrac{w x^2}{24 E I}\\left(L - x\\right)^2',
    slopeEq: '\\theta(L/2) = 0',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{w L^4}{384 E I}',
    locationFa: 'وسط دهانه (x = L/2)',
    locationEn: 'At midspan (x = L/2)',
    reactionsEq: 'R_A = R_B = \\dfrac{w L}{2} , M_A = M_B = \\dfrac{w L^2}{12}',
    compute: (L, E, I, w) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      return {
        vMaxMm: (w * Lmm ** 4) / (384 * EI),
        thetaMaxMrad: 0,
        mMaxKnm: (w * L * L) / 12,
      };
    },
  },
  {
    id: 'fixed_center_load',
    category: 'indeterminate',
    titleFa: 'تیر نامعین دوسر گیردار با بار متمرکز P در وسط دهانه',
    titleEn: 'Fixed-Fixed Beam (Indeterminate) · Center Point Load P',
    loadType: 'P',
    loadSymbol: 'P',
    loadUnit: 'kN',
    elasticCurveEq: 'v(x) = -\\dfrac{P x^2}{48 E I}\\left(3L - 4x\\right) \\;\\; (x \\le L/2)',
    slopeEq: '\\theta(L/2) = 0',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{P L^3}{192 E I}',
    locationFa: 'وسط دهانه (x = L/2)',
    locationEn: 'At midspan (x = L/2)',
    reactionsEq: 'R_A = R_B = \\dfrac{P}{2} , M_A = M_B = \\dfrac{P L}{8}',
    compute: (L, E, I, P) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const PN = P * 1000;
      return {
        vMaxMm: (PN * Lmm ** 3) / (192 * EI),
        thetaMaxMrad: 0,
        mMaxKnm: (P * L) / 8,
      };
    },
  },
];

export interface CentroidShapeEntry {
  id: string;
  nameFa: string;
  nameEn: string;
  kind: 'area' | 'line';
  measureEq: string; // Area A or Length L
  xBarEq: string;
  yBarEq: string;
  notesFa: string;
  notesEn: string;
}

export const CENTROID_SHAPES: CentroidShapeEntry[] = [
  {
    id: 'rectangle',
    nameFa: 'مستطیل',
    nameEn: 'Rectangle',
    kind: 'area',
    measureEq: 'A = b \\cdot h',
    xBarEq: '\\bar{x} = \\dfrac{b}{2}',
    yBarEq: '\\bar{y} = \\dfrac{h}{2}',
    notesFa: 'مبدا مختصات در گوشه پایین-چپ مستطیل قرار دارد.',
    notesEn: 'Origin at bottom-left corner of rectangle.',
  },
  {
    id: 'right_triangle',
    nameFa: 'مثلث قائم‌الزاویه',
    nameEn: 'Right Triangle',
    kind: 'area',
    measureEq: 'A = \\dfrac{1}{2} b \\cdot h',
    xBarEq: '\\bar{x} = \\dfrac{b}{3}',
    yBarEq: '\\bar{y} = \\dfrac{h}{3}',
    notesFa: 'اندازه‌گیری شده از ضلع قائم چپ و قاعده پایینی.',
    notesEn: 'Measured from the vertical leg and bottom base.',
  },
  {
    id: 'general_triangle',
    nameFa: 'مثلث عمومی (با قاعده b و ارتفاع h)',
    nameEn: 'General Triangle',
    kind: 'area',
    measureEq: 'A = \\dfrac{1}{2} b \\cdot h',
    xBarEq: '\\bar{x} = \\dfrac{a + b}{3}',
    yBarEq: '\\bar{y} = \\dfrac{h}{3}',
    notesFa: 'a فاصله افقی راس بالایی از گوشه چپ قاعده است.',
    notesEn: 'a is horizontal offset of the apex from the left vertex.',
  },
  {
    id: 'semicircle',
    nameFa: 'نیم‌دایره توپر',
    nameEn: 'Semicircular Area',
    kind: 'area',
    measureEq: 'A = \\dfrac{\\pi r^2}{2}',
    xBarEq: '\\bar{x} = 0',
    yBarEq: '\\bar{y} = \\dfrac{4r}{3\\pi} \\approx 0.4244\\, r',
    notesFa: 'مرکز سطح روی محور تقارن عمودی و بالاتر از قطر است.',
    notesEn: 'Lies on axis of symmetry above the flat diameter.',
  },
  {
    id: 'quarter_circle',
    nameFa: 'ربع‌دایره توپر',
    nameEn: 'Quarter-Circular Area',
    kind: 'area',
    measureEq: 'A = \\dfrac{\\pi r^2}{4}',
    xBarEq: '\\bar{x} = \\dfrac{4r}{3\\pi}',
    yBarEq: '\\bar{y} = \\dfrac{4r}{3\\pi}',
    notesFa: 'نسبت به دو شعاع عمود بر هم (مبدا در مرکز دایره).',
    notesEn: 'Measured from orthogonal radii intersecting at center.',
  },
  {
    id: 'circular_sector',
    nameFa: 'قطاع دایره (با زاویه کل 2α)',
    nameEn: 'Circular Sector (Total Angle 2α)',
    kind: 'area',
    measureEq: 'A = \\alpha\\, r^2',
    xBarEq: '\\bar{x} = \\dfrac{2 r \\sin\\alpha}{3\\alpha}',
    yBarEq: '\\bar{y} = 0',
    notesFa: 'زاویه α باید به رادیان جایگذاری شود (محور x نیمساز قطاع).',
    notesEn: 'α in radians; x-axis bisects the sector symmetrically.',
  },
  {
    id: 'semi_ellipse',
    nameFa: 'نیم‌بیضی',
    nameEn: 'Semi-Elliptical Area',
    kind: 'area',
    measureEq: 'A = \\dfrac{\\pi a b}{2}',
    xBarEq: '\\bar{x} = 0',
    yBarEq: '\\bar{y} = \\dfrac{4b}{3\\pi}',
    notesFa: 'نصف محور افقی a و ارتفاع b روی محور تقارن.',
    notesEn: 'Semi-major/horizontal radius a and vertical height b.',
  },
  {
    id: 'quarter_ellipse',
    nameFa: 'ربع‌بیضی',
    nameEn: 'Quarter-Elliptical Area',
    kind: 'area',
    measureEq: 'A = \\dfrac{\\pi a b}{4}',
    xBarEq: '\\bar{x} = \\dfrac{4a}{3\\pi}',
    yBarEq: '\\bar{y} = \\dfrac{4b}{3\\pi}',
    notesFa: 'تعاملی با دو محور مختصات اصلی بیضی.',
    notesEn: 'Origin at ellipse center along semi-axes a and b.',
  },
  {
    id: 'parabolic_spandrel',
    nameFa: 'لچکی سهموی (زیر منحنی y = k x²)',
    nameEn: 'Parabolic Spandrel (y = h·x²/b²)',
    kind: 'area',
    measureEq: 'A = \\dfrac{b h}{3}',
    xBarEq: '\\bar{x} = \\dfrac{3b}{4}',
    yBarEq: '\\bar{y} = \\dfrac{3h}{10}',
    notesFa: 'مبدا در راس سهمی (گوشه چپ) و ضلع قائم در x = b.',
    notesEn: 'Vertex at origin (0,0); vertical side at x = b.',
  },
  {
    id: 'parabolic_area',
    nameFa: 'ناحیه سهمی (بالای منحنی y = k x²)',
    nameEn: 'Exparabolic / Parabolic Half Area',
    kind: 'area',
    measureEq: 'A = \\dfrac{2 b h}{3}',
    xBarEq: '\\bar{x} = \\dfrac{3b}{8}',
    yBarEq: '\\bar{y} = \\dfrac{3h}{5}',
    notesFa: 'ناحیه محصور بین محور y، خط y=h و سهمی y=h(x/b)².',
    notesEn: 'Area bounded by y-axis, top line y=h, and parabola.',
  },
  {
    id: 'semicircular_arc',
    nameFa: 'قوس نیم‌دایره (خط / سیم خمیده)',
    nameEn: 'Semicircular Arc (Line)',
    kind: 'line',
    measureEq: 'L = \\pi r',
    xBarEq: '\\bar{x} = 0',
    yBarEq: '\\bar{y} = \\dfrac{2r}{\\pi} \\approx 0.6366\\, r',
    notesFa: 'کاربرد در مرکز ثقل میلگردهای قوسی یا جداره بسیار نازک.',
    notesEn: 'Used for curved wire/rod or ultra-thin semicircular shell.',
  },
  {
    id: 'circular_arc',
    nameFa: 'قوس دایره با زاویه کل 2α',
    nameEn: 'Circular Arc (Angle 2α)',
    kind: 'line',
    measureEq: 'L = 2\\alpha\\, r',
    xBarEq: '\\bar{x} = \\dfrac{r\\sin\\alpha}{\\alpha}',
    yBarEq: '\\bar{y} = 0',
    notesFa: 'برای ربع‌دایره α = π/4 است؛ پس x̄ = ȳ = 2r/π.',
    notesEn: 'For quarter arc α = π/4, giving x̄ = ȳ = 2r/π.',
  },
];

export interface InertiaShapeEntry {
  id: string;
  nameFa: string;
  nameEn: string;
  areaEq: string;
  ixCentroidEq: string;
  iyCentroidEq: string;
  baseOrPolarEq: string;
  radiusGyrationEq: string;
}

export const INERTIA_SHAPES: InertiaShapeEntry[] = [
  {
    id: 'rect',
    nameFa: 'مستطیل (عرض b، ارتفاع h)',
    nameEn: 'Rectangle (b × h)',
    areaEq: 'A = b \\cdot h',
    ixCentroidEq: '\\bar{I}_x = \\dfrac{b h^3}{12}',
    iyCentroidEq: '\\bar{I}_y = \\dfrac{h b^3}{12}',
    baseOrPolarEq: 'I_{x,\\text{base}} = \\dfrac{b h^3}{3} , J_C = \\dfrac{b h}{12}\\left(b^2 + h^2\\right)',
    radiusGyrationEq: 'r_x = \\dfrac{h}{\\sqrt{12}}',
  },
  {
    id: 'hollow_rect',
    nameFa: 'مقطع مستطیل توخالی / جعبه‌ای',
    nameEn: 'Hollow Rectangle / Box Section',
    areaEq: 'A = B H - b h',
    ixCentroidEq: '\\bar{I}_x = \\dfrac{B H^3 - b h^3}{12}',
    iyCentroidEq: '\\bar{I}_y = \\dfrac{H B^3 - h b^3}{12}',
    baseOrPolarEq: 'S_x = \\dfrac{\\bar{I}_x}{H/2} = \\dfrac{B H^3 - b h^3}{6 H}',
    radiusGyrationEq: 'r_x = \\sqrt{\\dfrac{\\bar{I}_x}{A}}',
  },
  {
    id: 'triangle',
    nameFa: 'مثلث (قاعده b، ارتفاع h)',
    nameEn: 'Triangle (Base b, Height h)',
    areaEq: 'A = \\dfrac{1}{2} b \\cdot h',
    ixCentroidEq: '\\bar{I}_x = \\dfrac{b h^3}{36}',
    iyCentroidEq: '\\bar{I}_y = \\dfrac{b h}{36}\\left(b^2 - a b + a^2\\right)',
    baseOrPolarEq: 'I_{x,\\text{base}} = \\dfrac{b h^3}{12}',
    radiusGyrationEq: 'r_x = \\dfrac{h}{3\\sqrt{2}}',
  },
  {
    id: 'circle',
    nameFa: 'دایره توپر (شعاع r، قطر d)',
    nameEn: 'Solid Circle (Radius r, Diameter d)',
    areaEq: 'A = \\pi r^2 = \\dfrac{\\pi d^2}{4}',
    ixCentroidEq: '\\bar{I}_x = \\dfrac{\\pi r^4}{4} = \\dfrac{\\pi d^4}{64}',
    iyCentroidEq: '\\bar{I}_y = \\dfrac{\\pi r^4}{4} = \\dfrac{\\pi d^4}{64}',
    baseOrPolarEq: 'J_O = \\dfrac{\\pi r^4}{2} = \\dfrac{\\pi d^4}{32}',
    radiusGyrationEq: 'r_x = \\dfrac{r}{2} = \\dfrac{d}{4}',
  },
  {
    id: 'hollow_circle',
    nameFa: 'حلقه دایره‌ای توخالی (r_o, r_i یا d_o, d_i)',
    nameEn: 'Hollow Circular Tube (r_o, r_i)',
    areaEq: 'A = \\pi\\left(r_o^2 - r_i^2\\right)',
    ixCentroidEq: '\\bar{I}_x = \\dfrac{\\pi}{4}\\left(r_o^4 - r_i^4\\right)',
    iyCentroidEq: '\\bar{I}_y = \\dfrac{\\pi}{64}\\left(d_o^4 - d_i^4\\right)',
    baseOrPolarEq: 'J_O = \\dfrac{\\pi}{2}\\left(r_o^4 - r_i^4\\right)',
    radiusGyrationEq: 'r_x = \\dfrac{1}{2}\\sqrt{r_o^2 + r_i^2}',
  },
  {
    id: 'thin_ring',
    nameFa: 'لوله جدارنازک دایره‌ای (شعاع متوسط r، ضخامت t)',
    nameEn: 'Thin-Walled Circular Ring (r, t ≪ r)',
    areaEq: 'A \\approx 2\\pi r \\cdot t',
    ixCentroidEq: '\\bar{I}_x \\approx \\pi r^3 t',
    iyCentroidEq: '\\bar{I}_y \\approx \\pi r^3 t',
    baseOrPolarEq: 'J_O \\approx 2\\pi r^3 t',
    radiusGyrationEq: 'r_x \\approx \\dfrac{r}{\\sqrt{2}}',
  },
  {
    id: 'semicircle',
    nameFa: 'نیم‌دایره توپر (شعاع r)',
    nameEn: 'Semicircle (Radius r)',
    areaEq: 'A = \\dfrac{\\pi r^2}{2}',
    ixCentroidEq: '\\bar{I}_x = \\left(\\dfrac{\\pi}{8} - \\dfrac{8}{9\\pi}\\right) r^4 \\approx 0.1098\\, r^4',
    iyCentroidEq: '\\bar{I}_y = \\dfrac{\\pi r^4}{8}',
    baseOrPolarEq: 'I_{x,\\text{base}} = \\dfrac{\\pi r^4}{8}',
    radiusGyrationEq: 'r_x \\approx 0.2643\\, r',
  },
  {
    id: 'quarter_circle',
    nameFa: 'ربع‌دایره توپر (شعاع r)',
    nameEn: 'Quarter-Circle (Radius r)',
    areaEq: 'A = \\dfrac{\\pi r^2}{4}',
    ixCentroidEq: '\\bar{I}_x = \\left(\\dfrac{\\pi}{16} - \\dfrac{4}{9\\pi}\\right) r^4 \\approx 0.0549\\, r^4',
    iyCentroidEq: '\\bar{I}_y = \\bar{I}_x \\approx 0.0549\\, r^4',
    baseOrPolarEq: 'I_{x,\\text{base}} = \\dfrac{\\pi r^4}{16} , \\bar{I}_{xy} = \\left(\\dfrac{1}{8} - \\dfrac{4}{9\\pi}\\right) r^4',
    radiusGyrationEq: 'r_x \\approx 0.2643\\, r',
  },
  {
    id: 'ellipse',
    nameFa: 'بیضی توپر (نیم‌قطر افقی a، نیم‌قطر عمودی b)',
    nameEn: 'Ellipse (Semi-Axes a, b)',
    areaEq: 'A = \\pi a b',
    ixCentroidEq: '\\bar{I}_x = \\dfrac{\\pi a b^3}{4}',
    iyCentroidEq: '\\bar{I}_y = \\dfrac{\\pi b a^3}{4}',
    baseOrPolarEq: 'J_O = \\dfrac{\\pi a b}{4}\\left(a^2 + b^2\\right)',
    radiusGyrationEq: 'r_x = \\dfrac{b}{2} , r_y = \\dfrac{a}{2}',
  },
];

export const GENERAL_SECTION_LAWS = [
  {
    titleFa: 'قضیه محورهای موازی (اشتاینر)',
    titleEn: 'Parallel-Axis Theorem (Steiner)',
    eq: 'I_x = \\sum\\left(\\bar{I}_{x,i} + A_i\\, d_{y,i}^2\\right) , I_y = \\sum\\left(\\bar{I}_{y,i} + A_i\\, d_{x,i}^2\\right)',
    descFa: 'فاصله عمودی d_y بین محور مرکزسطحی کل مقطع و مرکز سطح هر جزء است (همیشه به توان ۲ رسیده و مثبت اضافه می‌شود).',
    descEn: 'd_y is the perpendicular distance between the composite centroidal axis and the sub-shape centroid.',
  },
  {
    titleFa: 'حاصل‌ضرب اینرسی و محورهای موازی',
    titleEn: 'Product of Inertia & Transfer Rule',
    eq: 'I_{xy} = \\sum\\left(\\bar{I}_{xy,i} + A_i\\, d_{x,i}\\, d_{y,i}\\right)',
    descFa: 'در مقاطع دارای محور تقارن $I_{xy}=0$ است. دقت کنید علامت ($+$ یا $-$) فاصله‌های $d_x$ و $d_y$ در این رابطه حفظ می‌شود.',
    descEn: '$I_{xy}=0$ if the section has any axis of symmetry. Preserve exact signs of offsets $d_x$ and $d_y$.',
  },
  {
    titleFa: 'ممان‌های اینرسی اصلی (دایره مور اینرسی)',
    titleEn: 'Principal Moments of Inertia (Mohr’s Circle)',
    eq: 'I_{1,2} = \\dfrac{I_x + I_y}{2} \\pm \\sqrt{\\left(\\dfrac{I_x - I_y}{2}\\right)^2 + I_{xy}^2} , \\tan 2\\theta_p = \\dfrac{-2 I_{xy}}{I_x - I_y}',
    descFa: 'I_1 بیشترین و I_2 کمترین ممان اینرسی مقطع است (حول محور ضعیف I_2 بیشترین خطر کمانش وجود دارد).',
    descEn: 'I_1 is the maximum and I_2 is the minimum moment of inertia (governing Euler column buckling).',
  },
];

// =============================================================================
// APPENDIX B: GEOMETRIC PROPERTIES OF STRUCTURAL STEEL SHAPES (SI METRIC)
// Representative standard AISC W, S, C, and L rolled steel profiles
// =============================================================================
export interface SteelShapeRow {
  designation: string;
  family: 'W' | 'S' | 'C' | 'L';
  massKgM: number;
  areaMm2: number;
  depthMm: number;
  flangeWidthMm: number;
  webThickMm: number;
  flangeThickMm: number;
  Ix_1e6mm4: number;
  Sx_1e3mm3: number;
  rx_mm: number;
  Iy_1e6mm4: number;
  Sy_1e3mm3: number;
  ry_mm: number;
}

export const STEEL_SHAPES_TABLE: SteelShapeRow[] = [
  { designation: 'W360 × 122', family: 'W', massKgM: 122, areaMm2: 15500, depthMm: 363, flangeWidthMm: 257, webThickMm: 13.0, flangeThickMm: 21.7, Ix_1e6mm4: 365, Sx_1e3mm3: 2010, rx_mm: 153, Iy_1e6mm4: 61.5, Sy_1e3mm3: 478, ry_mm: 63.0 },
  { designation: 'W310 × 97', family: 'W', massKgM: 97, areaMm2: 12300, depthMm: 308, flangeWidthMm: 305, webThickMm: 9.9, flangeThickMm: 15.4, Ix_1e6mm4: 222, Sx_1e3mm3: 1440, rx_mm: 134, Iy_1e6mm4: 72.9, Sy_1e3mm3: 478, ry_mm: 76.9 },
  { designation: 'W250 × 73', family: 'W', massKgM: 73, areaMm2: 9290, depthMm: 253, flangeWidthMm: 254, webThickMm: 8.6, flangeThickMm: 14.2, Ix_1e6mm4: 113, Sx_1e3mm3: 893, rx_mm: 110, Iy_1e6mm4: 38.8, Sy_1e3mm3: 306, ry_mm: 64.6 },
  { designation: 'W200 × 46.1', family: 'W', massKgM: 46.1, areaMm2: 5860, depthMm: 203, flangeWidthMm: 203, webThickMm: 7.2, flangeThickMm: 11.0, Ix_1e6mm4: 45.5, Sx_1e3mm3: 448, rx_mm: 88.1, Iy_1e6mm4: 15.3, Sy_1e3mm3: 151, ry_mm: 51.1 },
  { designation: 'W150 × 24', family: 'W', massKgM: 24, areaMm2: 3060, depthMm: 160, flangeWidthMm: 102, webThickMm: 6.6, flangeThickMm: 10.3, Ix_1e6mm4: 13.4, Sx_1e3mm3: 168, rx_mm: 66.2, Iy_1e6mm4: 1.83, Sy_1e3mm3: 35.9, ry_mm: 24.5 },
  { designation: 'S310 × 74', family: 'S', massKgM: 74, areaMm2: 9480, depthMm: 305, flangeWidthMm: 139, webThickMm: 17.4, flangeThickMm: 16.7, Ix_1e6mm4: 127, Sx_1e3mm3: 833, rx_mm: 116, Iy_1e6mm4: 6.53, Sy_1e3mm3: 94.0, ry_mm: 26.2 },
  { designation: 'S200 × 34', family: 'S', massKgM: 34, areaMm2: 4370, depthMm: 203, flangeWidthMm: 106, webThickMm: 11.2, flangeThickMm: 10.8, Ix_1e6mm4: 27.0, Sx_1e3mm3: 266, rx_mm: 78.6, Iy_1e6mm4: 1.80, Sy_1e3mm3: 34.0, ry_mm: 20.3 },
  { designation: 'C250 × 45', family: 'C', massKgM: 45, areaMm2: 5690, depthMm: 254, flangeWidthMm: 77, webThickMm: 17.1, flangeThickMm: 11.1, Ix_1e6mm4: 42.9, Sx_1e3mm3: 338, rx_mm: 86.8, Iy_1e6mm4: 1.61, Sy_1e3mm3: 27.9, ry_mm: 16.8 },
  { designation: 'C200 × 27.9', family: 'C', massKgM: 27.9, areaMm2: 3560, depthMm: 203, flangeWidthMm: 64, webThickMm: 12.4, flangeThickMm: 9.9, Ix_1e6mm4: 18.3, Sx_1e3mm3: 180, rx_mm: 71.7, Iy_1e6mm4: 0.82, Sy_1e3mm3: 16.6, ry_mm: 15.2 },
  { designation: 'L152 × 152 × 12.7', family: 'L', massKgM: 29.2, areaMm2: 3710, depthMm: 152, flangeWidthMm: 152, webThickMm: 12.7, flangeThickMm: 12.7, Ix_1e6mm4: 8.28, Sx_1e3mm3: 75.7, rx_mm: 47.2, Iy_1e6mm4: 8.28, Sy_1e3mm3: 75.7, ry_mm: 47.2 },
  { designation: 'L102 × 102 × 9.5', family: 'L', massKgM: 14.6, areaMm2: 1850, depthMm: 102, flangeWidthMm: 102, webThickMm: 9.5, flangeThickMm: 9.5, Ix_1e6mm4: 1.80, Sx_1e3mm3: 24.7, rx_mm: 31.2, Iy_1e6mm4: 1.80, Sy_1e3mm3: 24.7, ry_mm: 31.2 },
];

// =============================================================================
// APPENDIX D: AVERAGE MECHANICAL PROPERTIES OF SELECTED ENGINEERING MATERIALS
// Standard textbook reference values (SI units)
// =============================================================================
export interface MaterialPropertyRow {
  id: string;
  nameFa: string;
  nameEn: string;
  densityKgM3: number;
  E_GPa: number;
  G_GPa: number;
  nu: number;
  sigmaY_MPa: number | null;
  sigmaU_MPa: number;
  alpha_1e6C: number;
  elongPct: number | null;
}

export const MATERIAL_PROPERTIES_TABLE: MaterialPropertyRow[] = [
  { id: 'a36', nameFa: 'فولاد سازه‌ای ASTM A36', nameEn: 'Structural Steel (A36)', densityKgM3: 7850, E_GPa: 200, G_GPa: 75, nu: 0.26, sigmaY_MPa: 250, sigmaU_MPa: 400, alpha_1e6C: 11.7, elongPct: 30 },
  { id: 'hsla', nameFa: 'فولاد کم‌آلیاژ پرمقاومت A992', nameEn: 'Structural Steel (A992 / HSLA)', densityKgM3: 7850, E_GPa: 200, G_GPa: 77, nu: 0.29, sigmaY_MPa: 345, sigmaU_MPa: 450, alpha_1e6C: 11.7, elongPct: 21 },
  { id: 'ss304', nameFa: 'فولاد زنگ‌نزن ۳۰۴ (آنیل)', nameEn: 'Stainless Steel 304 (Annealed)', densityKgM3: 7900, E_GPa: 193, G_GPa: 75, nu: 0.27, sigmaY_MPa: 207, sigmaU_MPa: 517, alpha_1e6C: 17.3, elongPct: 40 },
  { id: 'al6061', nameFa: 'آلومینیوم 6061-T6', nameEn: 'Aluminum Alloy 6061-T6', densityKgM3: 2700, E_GPa: 68.9, G_GPa: 26, nu: 0.33, sigmaY_MPa: 276, sigmaU_MPa: 310, alpha_1e6C: 23.6, elongPct: 12 },
  { id: 'al2014', nameFa: 'آلومینیوم 2014-T6', nameEn: 'Aluminum Alloy 2014-T6', densityKgM3: 2800, E_GPa: 73.1, G_GPa: 28, nu: 0.33, sigmaY_MPa: 414, sigmaU_MPa: 483, alpha_1e6C: 23.0, elongPct: 13 },
  { id: 'brass', nameFa: 'برنج قرمز C83400', nameEn: 'Red Brass (C83400)', densityKgM3: 8740, E_GPa: 101, G_GPa: 37, nu: 0.35, sigmaY_MPa: 70, sigmaU_MPa: 241, alpha_1e6C: 18.0, elongPct: 35 },
  { id: 'copper', nameFa: 'مس خالص آنیل‌شده', nameEn: 'Copper (Annealed)', densityKgM3: 8910, E_GPa: 117, G_GPa: 44, nu: 0.34, sigmaY_MPa: 69, sigmaU_MPa: 221, alpha_1e6C: 17.0, elongPct: 45 },
  { id: 'ti64', nameFa: 'آلیاژ تیتانیوم Ti-6Al-4V', nameEn: 'Titanium Alloy (Ti-6Al-4V)', densityKgM3: 4430, E_GPa: 114, G_GPa: 44, nu: 0.34, sigmaY_MPa: 828, sigmaU_MPa: 897, alpha_1e6C: 8.6, elongPct: 10 },
  { id: 'cast_iron', nameFa: 'چدن خاکستری ASTM 20 (ترد)', nameEn: 'Gray Cast Iron (ASTM 20)', densityKgM3: 7200, E_GPa: 100, G_GPa: 39, nu: 0.26, sigmaY_MPa: null, sigmaU_MPa: 179, alpha_1e6C: 11.9, elongPct: 0.6 },
  { id: 'concrete', nameFa: 'بتن معمولی سازه‌ای (در فشار)', nameEn: 'Structural Concrete (Compression)', densityKgM3: 2380, E_GPa: 25, G_GPa: 10.4, nu: 0.20, sigmaY_MPa: null, sigmaU_MPa: 28, alpha_1e6C: 11.0, elongPct: null },
  { id: 'timber', nameFa: 'چوب صنوبر سازه‌ای (موازی الیاف)', nameEn: 'Douglas Fir Timber (Parallel)', densityKgM3: 470, E_GPa: 13.1, G_GPa: 0.9, nu: 0.29, sigmaY_MPa: null, sigmaU_MPa: 50, alpha_1e6C: 4.5, elongPct: null },
];

// =============================================================================
// APPENDIX E: FUNDAMENTAL MECHANICS OF MATERIALS EQUATIONS
// =============================================================================
export interface FundamentalEqGroup {
  id: string;
  titleFa: string;
  titleEn: string;
  equations: {
    nameFa: string;
    nameEn: string;
    latex: string;
    noteFa: string;
    noteEn: string;
  }[];
}

export const FUNDAMENTAL_EQUATIONS_SUMMARY: FundamentalEqGroup[] = [
  {
    id: 'axial_mat',
    titleFa: '۱. تنش، کرنش، خواص مکانیکی و تغییرشکل محوری (فصل ۱ تا ۵)',
    titleEn: '1. Stress, Strain, Material Law & Axial Deformation (Ch. 1–5)',
    equations: [
      { nameFa: 'تنش نرمال و برشی میانگین', nameEn: 'Average Normal & Shear Stress', latex: '\\sigma = \\dfrac{N}{A} \\;,\\quad \\tau_{\\text{avg}} = \\dfrac{V}{A_v} \\;,\\quad \\sigma_b = \\dfrac{P}{d\\,t}', noteFa: 'در اتصالات دوبرشی سطح برش برابر 2A_pin است.', noteEn: 'Use 2A_pin for double-shear clevis joints.' },
      { nameFa: 'قانون هوک و رابطه ثوابت کشسان', nameEn: "Hooke's Law & Isotropic Constants", latex: '\\sigma = E\\,\\varepsilon \\;,\\quad \\varepsilon_{\\text{lat}} = -\\nu\\,\\varepsilon_{\\text{long}} \\;,\\quad G = \\dfrac{E}{2(1+\\nu)}', noteFa: 'معتبر تا حد تناسب و برای مواد همسانگرد خطی.', noteEn: 'Valid below proportional limit for isotropic materials.' },
      { nameFa: 'تغییرطول محوری و حرارتی', nameEn: 'Axial & Thermal Deformation', latex: '\\delta = \\sum \\dfrac{N_i L_i}{A_i E_i} + \\alpha\\,\\Delta T\\,L', noteFa: 'برای میله مهارشده دمایی، شرط سازگاری δ = 0 است.', noteEn: 'Apply δ = 0 compatibility for constrained thermal bars.' },
    ],
  },
  {
    id: 'torsion_bend',
    titleFa: '۲. پیچش شفت‌ها و خمش و برش تیرها (فصل ۶ تا ۱۱)',
    titleEn: '2. Torsion, Beam Bending, Shear & Deflections (Ch. 6–11)',
    equations: [
      { nameFa: 'فرمول پیچش و زاویه پیچش', nameEn: 'Torsion Stress & Twist Angle', latex: '\\tau = \\dfrac{T\\,\\rho}{J} \\;,\\quad \\varphi = \\sum \\dfrac{T_i L_i}{G_i J_i} \\;,\\quad P = T\\,\\omega', noteFa: 'فقط برای مقاطع دایره‌ای توپر یا حلقوی؛ ω = 2πN/60.', noteEn: 'Valid for circular solid/hollow shafts; ω = 2πf.' },
      { nameFa: 'فرمول خمش اويلر-برنولی و نامتقارن', nameEn: 'Flexure Formula', latex: '\\sigma(y) = -\\dfrac{M\\,y}{I} \\;,\\quad \\sigma_{\\max} = \\dfrac{|M|\\,c}{I} = \\dfrac{|M|}{S}', noteFa: 'تنش در محور خنثی صفر و در دورترین تار بیشینه است.', noteEn: 'Zero at neutral axis; linear variation to outer fiber c.' },
      { nameFa: 'تنش برشی ژورافسکی و شار برشی', nameEn: 'Transverse Shear & Shear Flow', latex: '\\tau = \\dfrac{V\\,Q}{I\\,t} \\;,\\quad q = \\dfrac{V\\,Q}{I} \\;,\\quad Q = \\bar{y}\\,\'\\,A\'', noteFa: 'فاصله میخ/پیچ: s ≤ n·F_nail / q.', noteEn: 'Fastener spacing s ≤ (n·V_fastener) / q.' },
      { nameFa: 'معادله خط الاستیک تیر', nameEn: 'Elastic Beam Deflection', latex: 'E\\,I\\,\\dfrac{d^4 v}{d x^4} = q(x) \\;,\\quad E\\,I\\,\\dfrac{d^2 v}{d x^2} = M(x)', noteFa: 'در تکیه‌گاه ساده v=0 و در گیردار v=0 و θ=0 است.', noteEn: 'Pin/roller gives v=0; fixed support gives v=0 and v′=0.' },
    ],
  },
  {
    id: 'transform_comb',
    titleFa: '۳. تبدیل تنش/کرنش، مخازن جدارنازک و کمانش (فصل ۱۲ تا ۱۵)',
    titleEn: '3. Transformations, Pressure Vessels, Combined Loads & Buckling',
    equations: [
      { nameFa: 'تبدیل تنش و دایره مور', nameEn: "Stress Transformation & Mohr's Circle", latex: '\\sigma_{x\'} = \\dfrac{\\sigma_x+\\sigma_y}{2} + \\dfrac{\\sigma_x-\\sigma_y}{2}\\cos 2\\theta + \\tau_{xy}\\sin 2\\theta \\;,\\quad \\sigma_{1,2} = \\sigma_{\\text{avg}} \\pm R', noteFa: 'تنش برشی روی صفحات اصلی صفر است.', noteEn: 'Shear stress vanishes on principal planes.' },
      { nameFa: 'مخازن جدارنازک (r/t ≥ 10)', nameEn: 'Thin-Walled Pressure Vessels', latex: '\\sigma_{\\text{hoop}} = \\dfrac{p\\,r}{t} \\;,\\quad \\sigma_{\\text{axial}} = \\dfrac{p\\,r}{2t} \\;,\\quad \\sigma_{\\text{sphere}} = \\dfrac{p\\,r}{2t}', noteFa: 'بیشینه برش مطلق در سطح بیرونی مخزن برابر σ_1/2 است.', noteEn: 'Absolute 3D max shear is p·r/(2t) in cylinder & p·r/(4t) in sphere.' },
      { nameFa: 'کمانش الاستیک اویلر', nameEn: 'Euler Column Buckling', latex: 'P_{\\text{cr}} = \\dfrac{\\pi^2 E\\,I_{\\min}}{(K\\,L)^2} \\;,\\quad \\sigma_{\\text{cr}} = \\dfrac{\\pi^2 E}{(K L / r)^2}', noteFa: 'معتبر مشروط بر اینکه σ_cr ≤ σ_PL (کمانش الاستیک).', noteEn: 'Valid strictly when σ_cr ≤ σ_PL.' },
    ],
  },
  {
    id: 'geom_deflect',
    titleFa: '۴. خواص هندسی مقطع، محورهای موازی و تغییرشکل تیرها (پیوست A تا C)',
    titleEn: '4. Cross-Sectional Properties & Beam Deflection Tables (App. A–C)',
    equations: [
      { nameFa: 'مرکز سطح مرکب و قضیه محورهای موازی', nameEn: 'Composite Centroid & Parallel-Axis Theorem', latex: '\\bar{y} = \\dfrac{\\sum \\tilde{y}_i A_i}{\\sum A_i} \\;,\\quad I_x = \\sum (\\bar{I}_{x_i} + A_i d_{y_i}^2)', noteFa: 'فاصله d_y از مرکز سطح کل تا مرکز جزء اندازه‌گیری می‌شود.', noteEn: 'Transfer distance d_y connects each part centroid to composite centroid.' },
      { nameFa: 'ممان‌های اینرسی اصلی و دایره مور اینرسی', nameEn: 'Principal Moments of Inertia', latex: 'I_{1,2} = \\dfrac{I_x+I_y}{2} \\pm \\sqrt{\\left(\\dfrac{I_x-I_y}{2}\\right)^2 + I_{xy}^2}', noteFa: 'حداکثر و حداقل مقاومت خمشی حول محورهای اصلی است.', noteEn: 'Extremal bending stiffness occurs along principal centroidal axes.' },
      { nameFa: 'تغییرمکان تیرهای متعارف (برآیند خطی)', nameEn: 'Standard Elastic Deflection Superposition', latex: '\\delta_{\\max,\\text{SS}} = \\dfrac{P\\,L^3}{48\\,E\\,I} \\;,\\quad \\delta_{\\text{cant}} = \\dfrac{P\\,L^3}{3\\,E\\,I} + \\dfrac{w\\,L^4}{8\\,E\\,I}', noteFa: 'برای بارهای ترکیبی تا حد الاستیک، برآیند خطی معتبر است.', noteEn: 'Linear superposition sums slope and deflection for combined beam loads.' },
    ],
  },
];

