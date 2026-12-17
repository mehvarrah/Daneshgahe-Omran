export type BeamSupportKind =
  | 'simple'
  | 'cantilever_left'
  | 'cantilever_right'
  | 'overhang_right'
  | 'overhang_left'
  | 'double_overhang'
  | 'gerber_cantilever'
  | 'gerber_overhang';

export type BeamFamilyId =
  | 'all'
  | 'simple_point'
  | 'simple_dist'
  | 'cantilever_left'
  | 'cantilever_right'
  | 'overhang'
  | 'compound';

export interface BeamPointLoad {
  x: number; // m from left end
  P: number; // kN (+ downward, - upward)
  label?: string;
}

export interface BeamDistLoad {
  x1: number;
  x2: number;
  w1: number; // kN/m (+ downward) at x1
  w2: number; // kN/m (+ downward) at x2
}

export interface BeamCoupleLoad {
  x: number;
  M: number; // kN·m magnitude (>0)
  dir: 'cw' | 'ccw';
}

export interface Beam48Case {
  id: number; // 1..48
  code: string; // e.g., "B01".."B48"
  family: Exclude<BeamFamilyId, 'all'>;
  supportKind: BeamSupportKind;
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
  L: number;
  xA?: number; // primary left support / wall
  xB?: number; // secondary roller support
  xC?: number; // third roller support (for gerber_overhang)
  xHinge?: number; // internal hinge position
  pointLoads: BeamPointLoad[];
  distLoads: BeamDistLoad[];
  couples: BeamCoupleLoad[];
}

export interface BeamKeyPoint {
  index: number;
  x: number;
  tagFa: string;
  tagEn: string;
  vLeft: number;
  vRight: number;
  mLeft: number;
  mRight: number;
  explainFa: string;
  explainEn: string;
  formulaStr: string;
}

export interface BeamSolvedResult {
  beam: Beam48Case;
  scale: number;
  reactions: {
    label: string;
    x: number;
    value: number;
    unit: string;
    kind: 'force' | 'moment';
  }[];
  samples: { x: number; V: number; M: number; w: number }[];
  keyPoints: BeamKeyPoint[];
  vMaxAbs: number;
  mMaxPos: number;
  mMinNeg: number;
  mMaxAbs: number;
  equilibriumSummaryFa: string;
  equilibriumSummaryEn: string;
}

// ============================================================================
// CATALOG OF ALL 48 BEAMS (6 FAMILIES × 8 CONFIGURATIONS = 48 BEAMS)
// ============================================================================
export const BEAM_48_FAMILIES: { id: BeamFamilyId; labelFa: string; labelEn: string; range: string }[] = [
  { id: 'all', labelFa: 'همه ۴۸ تیر', labelEn: 'All 48 Beams', range: '1–48' },
  { id: 'simple_point', labelFa: 'دوسر ساده · بار متمرکز و کوپل', labelEn: 'Simple · Point & Couple', range: '1–8' },
  { id: 'simple_dist', labelFa: 'دوسر ساده · بار گسترده و مثلثی', labelEn: 'Simple · Distributed', range: '9–16' },
  { id: 'cantilever_left', labelFa: 'طره گیردار چپ', labelEn: 'Cantilever (Left Fixed)', range: '17–24' },
  { id: 'cantilever_right', labelFa: 'طره گیردار راست و ترکیبی', labelEn: 'Cantilever (Right Fixed)', range: '25–32' },
  { id: 'overhang', labelFa: 'تیر یک‌سر بالکنی', labelEn: 'Single Overhang', range: '33–40' },
  { id: 'compound', labelFa: 'دوسر بالکنی و تیر مرکب مفصلی', labelEn: 'Double Overhang & Gerber', range: '41–48' },
];

export const BEAM_48_CATALOG: Beam48Case[] = [
  // ---------------- FAMILY 1 (1–8): Simply Supported · Point & Couple ----------------
  {
    id: 1,
    code: 'B01',
    family: 'simple_point',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · بار متمرکز در وسط دهانه',
    titleEn: 'Simply Supported · Center Point Load',
    descFa: 'متقارن: برش پله‌ای ثابت ±P/2 و لنگر مثلثی بیشینه در وسط دهانه (PL/4).',
    descEn: 'Symmetric loading produces constant ±P/2 shear and triangular moment peaking at PL/4.',
    L: 8,
    xA: 0,
    xB: 8,
    pointLoads: [{ x: 4, P: 40, label: 'P' }],
    distLoads: [],
    couples: [],
  },
  {
    id: 2,
    code: 'B02',
    family: 'simple_point',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · بار متمرکز نامتقارن',
    titleEn: 'Simply Supported · Eccentric Point Load',
    descFa: 'عکس‌العمل تکیه‌گاه نزدیک‌تر به بار بزرگ‌تر است و نمودار لنگر شیب تندتری در سمت چپ دارد.',
    descEn: 'Closer support carries larger share of P; steeper moment slope on the shorter segment.',
    L: 9,
    xA: 0,
    xB: 9,
    pointLoads: [{ x: 3, P: 45, label: 'P' }],
    distLoads: [],
    couples: [],
  },
  {
    id: 3,
    code: 'B03',
    family: 'simple_point',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · دو بار متمرکز مساوی (خمش خالص میانی)',
    titleEn: 'Simply Supported · Symmetric Two-Point Loads',
    descFa: 'در دهانه میانی نیروی برشی صفر (V=0) و لنگر خمشی ثابت است (خمش خالص).',
    descEn: 'Zero shear between the two equal loads creates a pure bending plateau in the middle span.',
    L: 9,
    xA: 0,
    xB: 9,
    pointLoads: [
      { x: 3, P: 30, label: 'P₁' },
      { x: 6, P: 30, label: 'P₂' },
    ],
    distLoads: [],
    couples: [],
  },
  {
    id: 4,
    code: 'B04',
    family: 'simple_point',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · دو بار متمرکز نامتقارن',
    titleEn: 'Simply Supported · Two Asymmetric Point Loads',
    descFa: 'تغییر علامت برش در محل یکی از بارهای متمرکز، مکان بیشینه لنگر خمشی را تعیین می‌کند.',
    descEn: 'Shear crosses zero beneath the governing load, locating the absolute peak moment.',
    L: 10,
    xA: 0,
    xB: 10,
    pointLoads: [
      { x: 3, P: 50, label: 'P₁' },
      { x: 7, P: 25, label: 'P₂' },
    ],
    distLoads: [],
    couples: [],
  },
  {
    id: 5,
    code: 'B05',
    family: 'simple_point',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · دو بار متضاد (بالا و پایین)',
    titleEn: 'Simply Supported · Opposing Down & Up Loads',
    descFa: 'لنگر خمشی در طول دهانه تغییر علامت می‌دهد و یک نقطه عطف (M=0) ظاهر می‌شود.',
    descEn: 'Opposing loads produce reverse curvature and an interior inflection point where M = 0.',
    L: 8,
    xA: 0,
    xB: 8,
    pointLoads: [
      { x: 2, P: 40, label: 'P₁' },
      { x: 6, P: -24, label: 'P₂' },
    ],
    distLoads: [],
    couples: [],
  },
  {
    id: 6,
    code: 'B06',
    family: 'simple_point',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · کوپل متمرکز ساعتگرد در وسط',
    titleEn: 'Simply Supported · Center CW Couple M₀',
    descFa: 'برش در کل تیر ثابت و برابر -M₀/L است اما نمودار لنگر در محل کوپل پرش عمودی +M₀ دارد.',
    descEn: 'Constant shear -M₀/L across the span with a vertical jump +M₀ in bending moment at midspan.',
    L: 8,
    xA: 0,
    xB: 8,
    pointLoads: [],
    distLoads: [],
    couples: [{ x: 4, M: 48, dir: 'cw' }],
  },
  {
    id: 7,
    code: 'B07',
    family: 'simple_point',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · کوپل متمرکز پادساعتگرد نامتقارن',
    titleEn: 'Simply Supported · Eccentric CCW Couple',
    descFa: 'کوپل پادساعتگرد در نقطه a=L/3 موجب جهش رو به پایین (-M₀) در نمودار لنگر می‌شود.',
    descEn: 'Counter-clockwise couple causes a downward moment jump (-M₀) at x = 3 m.',
    L: 9,
    xA: 0,
    xB: 9,
    pointLoads: [],
    distLoads: [],
    couples: [{ x: 3, M: 54, dir: 'ccw' }],
  },
  {
    id: 8,
    code: 'B08',
    family: 'simple_point',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · ترکیب بار متمرکز و کوپل خمشی',
    titleEn: 'Simply Supported · Point Load + Applied Couple',
    descFa: 'تلفیق جهش برش در x=2.5 m و جهش لنگر در x=6 m.',
    descEn: 'Combines a shear jump at x = 2.5 m with a concentrated moment jump at x = 6 m.',
    L: 8,
    xA: 0,
    xB: 8,
    pointLoads: [{ x: 2.5, P: 32, label: 'P' }],
    distLoads: [],
    couples: [{ x: 6, M: 36, dir: 'cw' }],
  },

  // ---------------- FAMILY 2 (9–16): Simply Supported · Distributed ----------------
  {
    id: 9,
    code: 'B09',
    family: 'simple_dist',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · بار گسترده یکنواخت سراسری (UDL)',
    titleEn: 'Simply Supported · Full-Span UDL',
    descFa: 'برش خطی از +wL/2 تا -wL/2 و لنگر سهمی درجه دو با ماکزیمم wL²/8 در وسط دهانه.',
    descEn: 'Linear shear crossing zero at midspan and parabolic moment peaking at wL²/8.',
    L: 8,
    xA: 0,
    xB: 8,
    pointLoads: [],
    distLoads: [{ x1: 0, x2: 8, w1: 12, w2: 12 }],
    couples: [],
  },
  {
    id: 10,
    code: 'B10',
    family: 'simple_dist',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · بار گسترده یکنواخت در نیمه چپ',
    titleEn: 'Simply Supported · Left-Half Partial UDL',
    descFa: 'در نیمه چپ برش خطی و لنگر سهمی است؛ در نیمه راست برش ثابت و لنگر خطی می‌شود.',
    descEn: 'Linear V & parabolic M on left half; constant V & straight-line M on unloaded right half.',
    L: 8,
    xA: 0,
    xB: 8,
    pointLoads: [],
    distLoads: [{ x1: 0, x2: 4, w1: 16, w2: 16 }],
    couples: [],
  },
  {
    id: 11,
    code: 'B11',
    family: 'simple_dist',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · بار گسترده جزئی در دهانه میانی',
    titleEn: 'Simply Supported · Central Patch UDL',
    descFa: 'نواحی بدون بار در طرفین خطی و ناحیه میانی تحت سهمی درجه دو است.',
    descEn: 'Unloaded side segments have constant shear; central loaded patch forms a smooth parabola.',
    L: 10,
    xA: 0,
    xB: 10,
    pointLoads: [],
    distLoads: [{ x1: 3, x2: 7, w1: 18, w2: 18 }],
    couples: [],
  },
  {
    id: 12,
    code: 'B12',
    family: 'simple_dist',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · بار گسترده سراسری + بار متمرکز',
    titleEn: 'Simply Supported · Full UDL + Point Load',
    descFa: 'برش دارای شیب ثابت (-w) به همراه یک پله سقوط ناگهانی در محل بار متمرکز است.',
    descEn: 'Sloped shear line drops abruptly by P at x = 3 m; zero-crossing locates M_max.',
    L: 8,
    xA: 0,
    xB: 8,
    pointLoads: [{ x: 3, P: 36, label: 'P' }],
    distLoads: [{ x1: 0, x2: 8, w1: 10, w2: 10 }],
    couples: [],
  },
  {
    id: 13,
    code: 'B13',
    family: 'simple_dist',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · بار گسترده دوپله‌ای نامتقارن',
    titleEn: 'Simply Supported · Two-Tier Stepped UDL',
    descFa: 'شدت بار در نیمه چپ ۲۰ و در نیمه راست ۸ کیلونیوتن بر متر است (تغییر شیب برش در وسط).',
    descEn: 'Shear slope changes from -20 kN/m to -8 kN/m at midspan while M remains C¹ continuous.',
    L: 8,
    xA: 0,
    xB: 8,
    pointLoads: [],
    distLoads: [
      { x1: 0, x2: 4, w1: 20, w2: 20 },
      { x1: 4, x2: 8, w1: 8, w2: 8 },
    ],
    couples: [],
  },
  {
    id: 14,
    code: 'B14',
    family: 'simple_dist',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · بار مثلثی (صفر تا w₀ در راست)',
    titleEn: 'Simply Supported · Triangular Load (0 → w₀)',
    descFa: 'برش منحنی درجه دو و لنگر منحنی درجه سه (کوبیک) با بیشینه در x = L/√3.',
    descEn: 'Quadratic shear curve and cubic moment curve peaking at x = L/√3 ≈ 0.577L.',
    L: 9,
    xA: 0,
    xB: 9,
    pointLoads: [],
    distLoads: [{ x1: 0, x2: 9, w1: 0, w2: 18 }],
    couples: [],
  },
  {
    id: 15,
    code: 'B15',
    family: 'simple_dist',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · بار مثلثی سقفی متقارن',
    titleEn: 'Simply Supported · Symmetric Roof Triangular Load',
    descFa: 'شدت بار از صفر در تکیه‌گاه‌ها به قله ۲۴ در وسط دهانه می‌رسد.',
    descEn: 'Symmetric triangular intensity peaks at midspan; M_max = w₀L²/12.',
    L: 8,
    xA: 0,
    xB: 8,
    pointLoads: [],
    distLoads: [
      { x1: 0, x2: 4, w1: 0, w2: 24 },
      { x1: 4, x2: 8, w1: 24, w2: 0 },
    ],
    couples: [],
  },
  {
    id: 16,
    code: 'B16',
    family: 'simple_dist',
    supportKind: 'simple',
    titleFa: 'دوسر ساده · بار گسترده + کوپل انتهایی در تکیه‌گاه',
    titleEn: 'Simply Supported · UDL + Right-End Couple',
    descFa: 'وجود کوپل در تکیه‌گاه راست، لنگر انتهایی تیر را غیرصفر (-M₀) می‌کند.',
    descEn: 'End couple at support B shifts the closing moment at x = L to a non-zero value.',
    L: 8,
    xA: 0,
    xB: 8,
    pointLoads: [],
    distLoads: [{ x1: 0, x2: 8, w1: 12, w2: 12 }],
    couples: [{ x: 7.99, M: 40, dir: 'ccw' }],
  },

  // ---------------- FAMILY 3 (17–24): Cantilever (Left Fixed) ----------------
  {
    id: 17,
    code: 'B17',
    family: 'cantilever_left',
    supportKind: 'cantilever_left',
    titleFa: 'طره گیردار چپ · بار متمرکز در نوک آزاد',
    titleEn: 'Cantilever (Left Fixed) · Tip Point Load',
    descFa: 'برش ثابت +P در کل طول و لنگر منفی خطی با بیشینه مقدار -PL در تکیه‌گاه گیردار.',
    descEn: 'Constant positive shear +P and linear negative hogging moment reaching -PL at wall.',
    L: 6,
    xA: 0,
    pointLoads: [{ x: 6, P: 30, label: 'P' }],
    distLoads: [],
    couples: [],
  },
  {
    id: 18,
    code: 'B18',
    family: 'cantilever_left',
    supportKind: 'cantilever_left',
    titleFa: 'طره گیردار چپ · بار متمرکز میانی',
    titleEn: 'Cantilever (Left Fixed) · Interior Point Load',
    descFa: 'بخش آزاد بیرونی [a, L] بدون تنش (V=0, M=0) و بخش داخلی تحت برش و لنگر است.',
    descEn: 'Outer unloaded overhang stays stress-free (V=0, M=0) while inner span carries P.',
    L: 6,
    xA: 0,
    pointLoads: [{ x: 4, P: 35, label: 'P' }],
    distLoads: [],
    couples: [],
  },
  {
    id: 19,
    code: 'B19',
    family: 'cantilever_left',
    supportKind: 'cantilever_left',
    titleFa: 'طره گیردار چپ · دو بار متمرکز هم‌جهت',
    titleEn: 'Cantilever (Left Fixed) · Two Downward Loads',
    descFa: 'نمودار برش دوپله‌ای و لنگر منفی دوشکسته با بیشینه شیب در کنار تکیه‌گاه گیردار.',
    descEn: 'Two-step shear plateau produces steeper negative moment slope near the fixed wall.',
    L: 6,
    xA: 0,
    pointLoads: [
      { x: 3, P: 25, label: 'P₁' },
      { x: 6, P: 20, label: 'P₂' },
    ],
    distLoads: [],
    couples: [],
  },
  {
    id: 20,
    code: 'B20',
    family: 'cantilever_left',
    supportKind: 'cantilever_left',
    titleFa: 'طره گیردار چپ · بار پایین‌رو میانی + بالا‌رو در نوک',
    titleEn: 'Cantilever (Left Fixed) · Opposing Loads',
    descFa: 'لنگر در نوک مثبت می‌شود و در طول طره تغییر علامت داده در ریشه منفی یا مثبت می‌گردد.',
    descEn: 'Upward tip load creates positive sagging near tip and reverses sign across the span.',
    L: 6,
    xA: 0,
    pointLoads: [
      { x: 3, P: 48, label: 'P₁' },
      { x: 6, P: -18, label: 'P₂' },
    ],
    distLoads: [],
    couples: [],
  },
  {
    id: 21,
    code: 'B21',
    family: 'cantilever_left',
    supportKind: 'cantilever_left',
    titleFa: 'طره گیردار چپ · کوپل خالص در انتهای آزاد',
    titleEn: 'Cantilever (Left Fixed) · Tip Couple M₀',
    descFa: 'برش در تمام تیر صفر (V=0) و لنگر خمشی در کل طول ثابت (-M₀) است (خمش خالص).',
    descEn: 'Zero shear everywhere along the cantilever with uniform bending moment across L.',
    L: 6,
    xA: 0,
    pointLoads: [],
    distLoads: [],
    couples: [{ x: 6, M: 45, dir: 'cw' }],
  },
  {
    id: 22,
    code: 'B22',
    family: 'cantilever_left',
    supportKind: 'cantilever_left',
    titleFa: 'طره گیردار چپ · بار گسترده یکنواخت سراسری',
    titleEn: 'Cantilever (Left Fixed) · Full-Span UDL',
    descFa: 'برش خطی از +wL در دیوار تا صفر در نوک؛ لنگر سهمی با بیشینه -wL²/2 در تکیه‌گاه.',
    descEn: 'Linear shear drops from +wL to 0 at tip; quadratic moment peaks at -wL²/2 at the wall.',
    L: 6,
    xA: 0,
    pointLoads: [],
    distLoads: [{ x1: 0, x2: 6, w1: 14, w2: 14 }],
    couples: [],
  },
  {
    id: 23,
    code: 'B23',
    family: 'cantilever_left',
    supportKind: 'cantilever_left',
    titleFa: 'طره گیردار چپ · بار گسترده در نیمه بیرونی',
    titleEn: 'Cantilever (Left Fixed) · Outer-Half UDL',
    descFa: 'در نیمه داخلی بدون بار، برش ثابت و لنگر خطی است؛ در نیمه بیرونی لنگر سهمی می‌شود.',
    descEn: 'Constant shear and straight-line moment near wall, transitioning to parabolic near tip.',
    L: 6,
    xA: 0,
    pointLoads: [],
    distLoads: [{ x1: 3, x2: 6, w1: 18, w2: 18 }],
    couples: [],
  },
  {
    id: 24,
    code: 'B24',
    family: 'cantilever_left',
    supportKind: 'cantilever_left',
    titleFa: 'طره گیردار چپ · بار مثلثی (بیشینه در دیوار)',
    titleEn: 'Cantilever (Left Fixed) · Triangular Load (Max at Wall)',
    descFa: 'فشار خاک/آب: شدت w₀ در ریشه و صفر در نوک؛ بیشینه لنگر در دیوار برابر -w₀L²/6 است.',
    descEn: 'Hydrostatic-style load peaking at wall yields quadratic shear and cubic moment -w₀L²/6.',
    L: 6,
    xA: 0,
    pointLoads: [],
    distLoads: [{ x1: 0, x2: 6, w1: 24, w2: 0 }],
    couples: [],
  },

  // ---------------- FAMILY 4 (25–32): Cantilever (Right Fixed & Combined) ----------------
  {
    id: 25,
    code: 'B25',
    family: 'cantilever_right',
    supportKind: 'cantilever_right',
    titleFa: 'طره گیردار راست · بار متمرکز در نوک چپ',
    titleEn: 'Cantilever (Right Fixed) · Left-Tip Load P',
    descFa: 'برش منفی ثابت -P و لنگر منفی خطی با بیشینه در تکیه‌گاه گیردار راست.',
    descEn: 'Constant negative shear -P and linear negative moment reaching -PL at right support.',
    L: 6,
    xA: 6,
    pointLoads: [{ x: 0, P: 30, label: 'P' }],
    distLoads: [],
    couples: [],
  },
  {
    id: 26,
    code: 'B26',
    family: 'cantilever_right',
    supportKind: 'cantilever_right',
    titleFa: 'طره گیردار راست · بار گسترده یکنواخت سراسری',
    titleEn: 'Cantilever (Right Fixed) · Full-Span UDL',
    descFa: 'برش از صفر در نوک چپ خطی به -wL در دیوار راست می‌رسد و لنگر سهمی است.',
    descEn: 'Shear starts at 0 at left tip and decreases linearly to -wL at right wall.',
    L: 6,
    xA: 6,
    pointLoads: [],
    distLoads: [{ x1: 0, x2: 6, w1: 12, w2: 12 }],
    couples: [],
  },
  {
    id: 27,
    code: 'B27',
    family: 'cantilever_right',
    supportKind: 'cantilever_right',
    titleFa: 'طره گیردار راست · بار گسترده نیمه چپ + کوپل میانی',
    titleEn: 'Cantilever (Right Fixed) · Left UDL + Mid Couple',
    descFa: 'برهم‌نهی بار گسترده روی بازه [0, 3] و کوپل خمشی متمرکز در x=4.5 m.',
    descEn: 'Partial UDL on [0, 3] combined with an interior concentrated couple at x = 4.5 m.',
    L: 6,
    xA: 6,
    pointLoads: [],
    distLoads: [{ x1: 0, x2: 3, w1: 16, w2: 16 }],
    couples: [{ x: 4.5, M: 30, dir: 'ccw' }],
  },
  {
    id: 28,
    code: 'B28',
    family: 'cantilever_right',
    supportKind: 'cantilever_right',
    titleFa: 'طره گیردار راست · بار مثلثی (صفر تا w₀ در دیوار راست)',
    titleEn: 'Cantilever (Right Fixed) · Triangular Load (0 → w₀)',
    descFa: 'برش سهمی منفی و لنگر درجه سه کوبیک در دیوار راست.',
    descEn: 'Triangular load tapering to zero at left tip produces cubic moment peaking at right wall.',
    L: 6,
    xA: 6,
    pointLoads: [],
    distLoads: [{ x1: 0, x2: 6, w1: 0, w2: 24 }],
    couples: [],
  },
  {
    id: 29,
    code: 'B29',
    family: 'cantilever_left',
    supportKind: 'cantilever_left',
    titleFa: 'طره گیردار چپ · بار گسترده سراسری + نیروی بالا‌رو در نوک',
    titleEn: 'Cantilever (Left Fixed) · Full UDL + Upward Tip Force',
    descFa: 'نیروی بالا‌رو در نوک علامت برش را برمی‌گرداند و در بخشی از تیر لنگر مثبت ایجاد می‌کند.',
    descEn: 'Upward tip force creates an interior V=0 point and reverses moment sign along the beam.',
    L: 6,
    xA: 0,
    pointLoads: [{ x: 6, P: -24, label: 'P' }],
    distLoads: [{ x1: 0, x2: 6, w1: 10, w2: 10 }],
    couples: [],
  },
  {
    id: 30,
    code: 'B30',
    family: 'cantilever_left',
    supportKind: 'cantilever_left',
    titleFa: 'طره گیردار چپ · بار گسترده جزئی + کوپل خمشی در نوک',
    titleEn: 'Cantilever (Left Fixed) · Inner UDL + Tip Couple',
    descFa: 'در انتهای آزاد فقط کوپل خالص وجود دارد؛ در نیمه داخلی بار گسترده به آن افزوده می‌شود.',
    descEn: 'Outer half experiences pure constant moment before parabolic drop across loaded inner half.',
    L: 6,
    xA: 0,
    pointLoads: [],
    distLoads: [{ x1: 0, x2: 3, w1: 16, w2: 16 }],
    couples: [{ x: 6, M: 36, dir: 'ccw' }],
  },
  {
    id: 31,
    code: 'B31',
    family: 'cantilever_left',
    supportKind: 'cantilever_left',
    titleFa: 'طره گیردار چپ · بار متمرکز + کوپل خنثی‌کننده',
    titleEn: 'Cantilever (Left Fixed) · Point Load + Opposing Couple',
    descFa: 'کوپل پادساعتگرد در نوک، لنگر منفی ناشی از بار متمرکز P را تا حدی خنثی می‌کند.',
    descEn: 'CCW tip couple partially offsets hogging moment from the interior downward load.',
    L: 6,
    xA: 0,
    pointLoads: [{ x: 4, P: 30, label: 'P' }],
    distLoads: [],
    couples: [{ x: 6, M: 50, dir: 'ccw' }],
  },
  {
    id: 32,
    code: 'B32',
    family: 'cantilever_right',
    supportKind: 'cantilever_right',
    titleFa: 'طره گیردار راست · دو بار متمرکز + کوپل در نوک چپ',
    titleEn: 'Cantilever (Right Fixed) · Two Point Loads + Tip Couple',
    descFa: 'ترکیب دو پله برشی و پرش اولیه لنگر در نوک چپ طره.',
    descEn: 'Left tip couple initiates non-zero moment followed by two linear slope segments.',
    L: 7,
    xA: 7,
    pointLoads: [
      { x: 0, P: 15, label: 'P₁' },
      { x: 3.5, P: 25, label: 'P₂' },
    ],
    distLoads: [],
    couples: [{ x: 0, M: 25, dir: 'ccw' }],
  },

  // ---------------- FAMILY 5 (33–40): Single Overhang Beams ----------------
  {
    id: 33,
    code: 'B33',
    family: 'overhang',
    supportKind: 'overhang_right',
    titleFa: 'تیر بالکنی راست · بار متمرکز در انتهای بالکن',
    titleEn: 'Overhanging Beam · Point Load at Overhang Tip',
    descFa: 'تکیه‌گاه چپ A تحت کشش (واکنش رو به پایین) و کل تیر در حالت تقعر منفی قرار می‌گیرد.',
    descEn: 'Overhang tip load pulls left pin A downward; maximum negative moment occurs over roller B.',
    L: 9,
    xA: 0,
    xB: 6,
    pointLoads: [{ x: 9, P: 24, label: 'P' }],
    distLoads: [],
    couples: [],
  },
  {
    id: 34,
    code: 'B34',
    family: 'overhang',
    supportKind: 'overhang_right',
    titleFa: 'تیر بالکنی راست · بار در دهانه اصلی و نوک بالکن',
    titleEn: 'Overhanging Beam · Span Load + Overhang Load',
    descFa: 'مقایسه لنگر مثبت وسط دهانه اصلی و لنگر منفی روی تکیه‌گاه B + نقطه عطف.',
    descEn: 'Creates positive moment inside span AB, inflection point (M=0), and negative peak at B.',
    L: 9,
    xA: 0,
    xB: 6,
    pointLoads: [
      { x: 3, P: 40, label: 'P₁' },
      { x: 9, P: 20, label: 'P₂' },
    ],
    distLoads: [],
    couples: [],
  },
  {
    id: 35,
    code: 'B35',
    family: 'overhang',
    supportKind: 'overhang_right',
    titleFa: 'تیر بالکنی راست · بار گسترده سراسری روی کل تیر',
    titleEn: 'Overhanging Beam · Full-Length UDL',
    descFa: 'دو نقطه V=0: یکی داخل دهانه اصلی (قله مثبت) و دیگری روی تکیه‌گاه B (قله منفی).',
    descEn: 'Two local moment extrema: positive peak inside AB where V=0, and negative peak over B.',
    L: 9,
    xA: 0,
    xB: 6,
    pointLoads: [],
    distLoads: [{ x1: 0, x2: 9, w1: 12, w2: 12 }],
    couples: [],
  },
  {
    id: 36,
    code: 'B36',
    family: 'overhang',
    supportKind: 'overhang_right',
    titleFa: 'تیر بالکنی راست · بار گسترده فقط روی بالکن',
    titleEn: 'Overhanging Beam · UDL on Overhang Only',
    descFa: 'در دهانه اصلی برش ثابت منفی و لنگر خطی است؛ روی بالکن برش خطی و لنگر سهمی می‌شود.',
    descEn: 'Loaded overhang curves parabolically into B while main span carries linear negative moment.',
    L: 9,
    xA: 0,
    xB: 6,
    pointLoads: [],
    distLoads: [{ x1: 6, x2: 9, w1: 16, w2: 16 }],
    couples: [],
  },
  {
    id: 37,
    code: 'B37',
    family: 'overhang',
    supportKind: 'overhang_right',
    titleFa: 'تیر بالکنی راست · بار گسترده روی دهانه اصلی + بار نوک بالکن',
    titleEn: 'Overhanging Beam · Span UDL + Overhang Tip Load',
    descFa: 'بار نوک بالکن لنگر مثبت دهانه را کاهش داده و لنگر منفی تکیه‌گاه B را پدید می‌آورد.',
    descEn: 'Overhang tip load induces hogging over B while span UDL forms a positive parabola.',
    L: 9,
    xA: 0,
    xB: 6,
    pointLoads: [{ x: 9, P: 18, label: 'P' }],
    distLoads: [{ x1: 0, x2: 6, w1: 14, w2: 14 }],
    couples: [],
  },
  {
    id: 38,
    code: 'B38',
    family: 'overhang',
    supportKind: 'overhang_right',
    titleFa: 'تیر بالکنی راست · کوپل در نوک بالکن + بار میانی',
    titleEn: 'Overhanging Beam · Overhang Couple + Span Load',
    descFa: 'کوپل در نوک بالکن باعث شروع غیرصفر نمودار لنگر در انتهای راست می‌شود.',
    descEn: 'Tip couple maintains constant bending moment along the overhang up to roller B.',
    L: 9,
    xA: 0,
    xB: 6,
    pointLoads: [{ x: 3, P: 36, label: 'P' }],
    distLoads: [],
    couples: [{ x: 9, M: 30, dir: 'cw' }],
  },
  {
    id: 39,
    code: 'B39',
    family: 'overhang',
    supportKind: 'overhang_left',
    titleFa: 'تیر بالکنی چپ · بار نوک چپ + بار گسترده دهانه',
    titleEn: 'Left-Overhanging Beam · Left Tip Load + Span UDL',
    descFa: 'بالکن در سمت چپ (0 تا 3m) و تکیه‌گاه‌ها در 3m و 9m قرار دارند.',
    descEn: 'Left overhang [0, 3] produces negative moment at pin A before positive UDL parabola.',
    L: 9,
    xA: 3,
    xB: 9,
    pointLoads: [{ x: 0, P: 20, label: 'P' }],
    distLoads: [{ x1: 3, x2: 9, w1: 12, w2: 12 }],
    couples: [],
  },
  {
    id: 40,
    code: 'B40',
    family: 'overhang',
    supportKind: 'overhang_left',
    titleFa: 'تیر بالکنی چپ · بار مثلثی روی بالکن چپ + بار میانی',
    titleEn: 'Left-Overhanging Beam · Overhang Triangle + Span Load',
    descFa: 'بار مثلثی روی بالکن چپ با ماکزیمم در تکیه‌گاه A و بار متمرکز در دهانه AB.',
    descEn: 'Triangular load on left overhang tapers from 0 to w₀ at support A.',
    L: 9,
    xA: 3,
    xB: 9,
    pointLoads: [{ x: 6, P: 40, label: 'P' }],
    distLoads: [{ x1: 0, x2: 3, w1: 0, w2: 20 }],
    couples: [],
  },

  // ---------------- FAMILY 6 (41–48): Double Overhang & Gerber Hinged ----------------
  {
    id: 41,
    code: 'B41',
    family: 'compound',
    supportKind: 'double_overhang',
    titleFa: 'تیر دوسر بالکنی · دو بار مساوی در انتهاها',
    titleEn: 'Double Overhang · Equal Tip Loads (Pure Negative Bending)',
    descFa: 'در تمام دهانه میانی [a, b] نیروی برشی صفر و لنگر منفی یکنواخت برابر -Pa برقرار است!',
    descEn: 'Symmetric tip loads generate zero shear and uniform negative bending -Pa across AB.',
    L: 10,
    xA: 2.5,
    xB: 7.5,
    pointLoads: [
      { x: 0, P: 24, label: 'P₁' },
      { x: 10, P: 24, label: 'P₂' },
    ],
    distLoads: [],
    couples: [],
  },
  {
    id: 42,
    code: 'B42',
    family: 'compound',
    supportKind: 'double_overhang',
    titleFa: 'تیر دوسر بالکنی · بار گسترده سراسری متقارن',
    titleEn: 'Double Overhang · Full-Span Uniform UDL',
    descFa: 'موازنه لنگر منفی روی تکیه‌گاه‌ها و لنگر مثبت وسط دهانه (طراحی بهینه تیر).',
    descEn: 'Classic balanced design comparing hogging peaks at A & B with midspan sagging.',
    L: 10,
    xA: 2,
    xB: 8,
    pointLoads: [],
    distLoads: [{ x1: 0, x2: 10, w1: 12, w2: 12 }],
    couples: [],
  },
  {
    id: 43,
    code: 'B43',
    family: 'compound',
    supportKind: 'double_overhang',
    titleFa: 'تیر دوسر بالکنی · دو بار انتهایی نامتقارن + بار وسط دهانه',
    titleEn: 'Double Overhang · Asymmetric Tips + Midspan Load',
    descFa: 'سه نقطه شکست در نمودار برش و دو نقطه عطف تغییر علامت لنگر.',
    descEn: 'Three load discontinuities produce distinct shear steps and two inflection points.',
    L: 10,
    xA: 2,
    xB: 8,
    pointLoads: [
      { x: 0, P: 15, label: 'P₁' },
      { x: 5, P: 48, label: 'P₂' },
      { x: 10, P: 25, label: 'P₃' },
    ],
    distLoads: [],
    couples: [],
  },
  {
    id: 44,
    code: 'B44',
    family: 'compound',
    supportKind: 'double_overhang',
    titleFa: 'تیر دوسر بالکنی · کوپل چپ + بار راست + گسترده میانی',
    titleEn: 'Double Overhang · Left Couple + Center UDL + Right Tip',
    descFa: 'نمایش دقیق پرش لنگر در انتهای بالکن چپ و بیشینه سهمی در وسط.',
    descEn: 'Demonstrates constant moment on left overhang, parabolic span, and right tip drop.',
    L: 10,
    xA: 2,
    xB: 8,
    pointLoads: [{ x: 10, P: 20, label: 'P' }],
    distLoads: [{ x1: 2, x2: 8, w1: 10, w2: 10 }],
    couples: [{ x: 0, M: 30, dir: 'ccw' }],
  },
  {
    id: 45,
    code: 'B45',
    family: 'compound',
    supportKind: 'double_overhang',
    titleFa: 'تیر دوسر بالکنی · بارهای گسترده دوطرفه روی بالکن‌ها',
    titleEn: 'Double Overhang · UDLs on Both Overhangs + Span Load',
    descFa: 'بارهای گسترده روی هر دو بالکن همراه با بار متمرکز میانی.',
    descEn: 'Parabolic cantilever moments over both A & B framing a triangular peak inside span AB.',
    L: 10,
    xA: 2.5,
    xB: 7.5,
    pointLoads: [{ x: 5, P: 40, label: 'P' }],
    distLoads: [
      { x1: 0, x2: 2.5, w1: 16, w2: 16 },
      { x1: 7.5, x2: 10, w1: 16, w2: 16 },
    ],
    couples: [],
  },
  {
    id: 46,
    code: 'B46',
    family: 'compound',
    supportKind: 'gerber_cantilever',
    titleFa: 'تیر مرکب گربر · گیردار چپ + مفصل داخلی + غلتک راست',
    titleEn: 'Compound Gerber Beam · Fixed Wall + Internal Hinge + Roller',
    descFa: 'وجود مفصل داخلی شرط M(x_h) = 0 را تحمیل کرده و تیر را معین استاتیکی می‌کند.',
    descEn: 'Internal hinge at x = 4 m enforces M(x_h) = 0, decoupling the suspended span to B.',
    L: 10,
    xA: 0,
    xB: 10,
    xHinge: 4,
    pointLoads: [{ x: 7, P: 30, label: 'P' }],
    distLoads: [{ x1: 0, x2: 10, w1: 8, w2: 8 }],
    couples: [],
  },
  {
    id: 47,
    code: 'B47',
    family: 'compound',
    supportKind: 'gerber_overhang',
    titleFa: 'تیر مرکب گربر · دو دهانه با مفصل میانی و سه تکیه‌گاه',
    titleEn: 'Compound Gerber Beam · Two-Span with Hinge at x = 6 m',
    descFa: 'سه تکیه‌گاه (A, B, C) با یک مفصل داخلی در x=6 m؛ لنگر دقیقاً در مفصل صفر می‌شود.',
    descEn: 'Three supports (A, B, C) rendered determinate by an internal hinge at x = 6 m (M = 0).',
    L: 12,
    xA: 0,
    xB: 4,
    xC: 12,
    xHinge: 6,
    pointLoads: [
      { x: 2, P: 32, label: 'P₁' },
      { x: 9, P: 40, label: 'P₂' },
    ],
    distLoads: [{ x1: 6, x2: 12, w1: 6, w2: 6 }],
    couples: [],
  },
  {
    id: 48,
    code: 'B48',
    family: 'compound',
    supportKind: 'simple',
    titleFa: 'تیر جامع ترکیبی · گسترده جزئی + دو بار متمرکز + کوپل',
    titleEn: 'Comprehensive Beam · Partial UDL + Two Point Loads + Couple',
    descFa: 'مسئله جامع پایانی: تلفیق هم‌زمان تمام قواعد شیب، مساحت، جهش برش و جهش لنگر.',
    descEn: 'Master synthesis combining partial UDL, two point loads, and a concentrated couple.',
    L: 12,
    xA: 0,
    xB: 12,
    pointLoads: [
      { x: 3, P: 30, label: 'P₁' },
      { x: 9, P: 24, label: 'P₂' },
    ],
    distLoads: [{ x1: 2, x2: 7, w1: 12, w2: 12 }],
    couples: [{ x: 10, M: 36, dir: 'cw' }],
  },
];

// ============================================================================
// EXACT ANALYTICAL PIECEWISE SOLVER FOR ALL 48 BEAMS
// ============================================================================

function distLoadResultant(d: BeamDistLoad, scale: number) {
  const len = Math.max(0, d.x2 - d.x1);
  if (len <= 0) return { F: 0, xc: d.x1 };
  const w1 = d.w1 * scale;
  const w2 = d.w2 * scale;
  const F = ((w1 + w2) / 2) * len;
  if (Math.abs(w1 + w2) < 1e-12) return { F: 0, xc: d.x1 + len / 2 };
  const xc = d.x1 + (len / 3) * ((w1 + 2 * w2) / (w1 + w2));
  return { F, xc };
}

/** Total external CCW moment of loads on [fromX, L] about pivotXp */
function loadsMomentAbout(
  beam: Beam48Case,
  scale: number,
  pivotX: number,
  minX = -Infinity,
  maxX = Infinity
): { Fdown: number; Mccw: number } {
  let Fdown = 0;
  let Mccw = 0;

  for (const pt of beam.pointLoads) {
    if (pt.x >= minX - 1e-9 && pt.x <= maxX + 1e-9) {
      const P = pt.P * scale;
      Fdown += P;
      Mccw += -P * (pt.x - pivotX);
    }
  }

  for (const cp of beam.couples) {
    if (cp.x >= minX - 1e-9 && cp.x <= maxX + 1e-9) {
      const m = cp.M * scale;
      Mccw += cp.dir === 'ccw' ? m : -m;
    }
  }

  for (const d of beam.distLoads) {
    const a = Math.max(d.x1, minX);
    const b = Math.min(d.x2, maxX);
    if (b <= a + 1e-9) continue;
    const span = d.x2 - d.x1;
    const wa = d.w1 + ((d.w2 - d.w1) * (a - d.x1)) / span;
    const wb = d.w1 + ((d.w2 - d.w1) * (b - d.x1)) / span;
    const res = distLoadResultant({ x1: a, x2: b, w1: wa, w2: wb }, scale);
    Fdown += res.F;
    Mccw += -res.F * (res.xc - pivotX);
  }

  return { Fdown, Mccw };
}

export function solveBeam48(beam: Beam48Case, loadScale = 1): BeamSolvedResult {
  const L = beam.L;
  const pointForces: { x: number; FyUp: number; label: string }[] = [];
  const wallMoments: { x: number; Mccw: number; label: string }[] = [];
  const reactions: BeamSolvedResult['reactions'] = [];

  const extAll = loadsMomentAbout(beam, loadScale, 0);

  if (beam.supportKind === 'cantilever_left') {
    const xA = beam.xA ?? 0;
    const { Fdown, Mccw } = loadsMomentAbout(beam, loadScale, xA);
    const Ra = Fdown;
    const Ma = -Mccw; // CCW reaction moment required at wall
    pointForces.push({ x: xA, FyUp: Ra, label: 'R_A' });
    wallMoments.push({ x: xA, Mccw: Ma, label: 'M_A' });
    reactions.push(
      { label: 'R_A', x: xA, value: Ra, unit: 'kN', kind: 'force' },
      { label: 'M_A', x: xA, value: Ma, unit: 'kN·m', kind: 'moment' }
    );
  } else if (beam.supportKind === 'cantilever_right') {
    const xA = beam.xA ?? L;
    const { Fdown, Mccw } = loadsMomentAbout(beam, loadScale, xA);
    const Ra = Fdown;
    const Ma = -Mccw;
    pointForces.push({ x: xA, FyUp: Ra, label: 'R_B' });
    wallMoments.push({ x: xA, Mccw: Ma, label: 'M_B' });
    reactions.push(
      { label: 'R_B', x: xA, value: Ra, unit: 'kN', kind: 'force' },
      { label: 'M_B', x: xA, value: Ma, unit: 'kN·m', kind: 'moment' }
    );
  } else if (beam.supportKind === 'gerber_cantilever') {
    const xA = beam.xA ?? 0;
    const xB = beam.xB ?? L;
    const xH = beam.xHinge ?? L * 0.4;
    const rightSeg = loadsMomentAbout(beam, loadScale, xH, xH, L + 1e-6);
    const Rb = -rightSeg.Mccw / (xB - xH);
    const Ra = extAll.Fdown - Rb;
    const globalAboutA = loadsMomentAbout(beam, loadScale, xA);
    const Ma = -(globalAboutA.Mccw + Rb * (xB - xA));
    pointForces.push({ x: xA, FyUp: Ra, label: 'R_A' }, { x: xB, FyUp: Rb, label: 'R_B' });
    wallMoments.push({ x: xA, Mccw: Ma, label: 'M_A' });
    reactions.push(
      { label: 'R_A', x: xA, value: Ra, unit: 'kN', kind: 'force' },
      { label: 'M_A', x: xA, value: Ma, unit: 'kN·m', kind: 'moment' },
      { label: 'R_B', x: xB, value: Rb, unit: 'kN', kind: 'force' }
    );
  } else if (beam.supportKind === 'gerber_overhang') {
    const xA = beam.xA ?? 0;
    const xB = beam.xB ?? 4;
    const xC = beam.xC ?? L;
    const xH = beam.xHinge ?? 6;
    const rightSeg = loadsMomentAbout(beam, loadScale, xH, xH, L + 1e-6);
    const Rc = -rightSeg.Mccw / (xC - xH);
    const globalAboutA = loadsMomentAbout(beam, loadScale, xA);
    const Rb = -(globalAboutA.Mccw + Rc * (xC - xA)) / (xB - xA);
    const Ra = extAll.Fdown - Rb - Rc;
    pointForces.push(
      { x: xA, FyUp: Ra, label: 'R_A' },
      { x: xB, FyUp: Rb, label: 'R_B' },
      { x: xC, FyUp: Rc, label: 'R_C' }
    );
    reactions.push(
      { label: 'R_A', x: xA, value: Ra, unit: 'kN', kind: 'force' },
      { label: 'R_B', x: xB, value: Rb, unit: 'kN', kind: 'force' },
      { label: 'R_C', x: xC, value: Rc, unit: 'kN', kind: 'force' }
    );
  } else {
    // simple, overhang_right, overhang_left, double_overhang
    const xA = beam.xA ?? 0;
    const xB = beam.xB ?? L;
    const aboutA = loadsMomentAbout(beam, loadScale, xA);
    const Rb = -aboutA.Mccw / (xB - xA);
    const Ra = aboutA.Fdown - Rb;
    pointForces.push({ x: xA, FyUp: Ra, label: 'R_A' }, { x: xB, FyUp: Rb, label: 'R_B' });
    reactions.push(
      { label: 'R_A', x: xA, value: Ra, unit: 'kN', kind: 'force' },
      { label: 'R_B', x: xB, value: Rb, unit: 'kN', kind: 'force' }
    );
  }

  // Build evaluation helper with side = 'left' (x^-) or 'right' (x^+)
  const evalAt = (xRaw: number, side: 'left' | 'right' = 'right') => {
    const x = Math.max(0, Math.min(L, xRaw));
    let V = 0;
    let M = 0;
    let w = 0;

    const includes = (pos: number) => {
      if (side === 'left') return pos < x - 1e-7;
      return pos <= x + 1e-7;
    };

    for (const rf of pointForces) {
      if (includes(rf.x)) {
        V += rf.FyUp;
        M += rf.FyUp * (x - rf.x);
      }
    }

    for (const wm of wallMoments) {
      if (includes(wm.x)) {
        // CCW wall moment Ma produces negative internal moment M = -Ma
        M += -wm.Mccw;
      }
    }

    for (const pt of beam.pointLoads) {
      if (includes(pt.x)) {
        const P = pt.P * loadScale;
        V -= P;
        M -= P * (x - pt.x);
      }
    }

    for (const cp of beam.couples) {
      if (includes(cp.x)) {
        const m = cp.M * loadScale;
        // CW external couple jumps internal moment UP (+M); CCW jumps DOWN (-M)
        M += cp.dir === 'cw' ? m : -m;
      }
    }

    for (const d of beam.distLoads) {
      const w1 = d.w1 * loadScale;
      const w2 = d.w2 * loadScale;
      if (x >= d.x1 - 1e-7 && x <= d.x2 + 1e-7) {
        const frac = (x - d.x1) / Math.max(1e-9, d.x2 - d.x1);
        w += w1 + (w2 - w1) * frac;
      }
      if (x > d.x1 + 1e-9) {
        if (x < d.x2 - 1e-9) {
          const u = x - d.x1;
          const s = (w2 - w1) / Math.max(1e-9, d.x2 - d.x1);
          V -= w1 * u + 0.5 * s * u * u;
          M -= 0.5 * w1 * u * u + (1 / 6) * s * u * u * u;
        } else {
          const res = distLoadResultant(d, loadScale);
          V -= res.F;
          M -= res.F * (x - res.xc);
        }
      }
    }

    return { V, M, w };
  };

  const safeScale = Number.isFinite(loadScale) ? loadScale : 1;

  // Collect discontinuity breakpoints (supports, hinges, point loads, couples, dist load starts/ends)
  const discontXs = new Set<number>([0, L]);
  reactions.forEach((r) => discontXs.add(Number(r.x.toFixed(6))));
  if (beam.xHinge !== undefined) discontXs.add(Number(beam.xHinge.toFixed(6)));
  beam.pointLoads.forEach((pt) => discontXs.add(Number(pt.x.toFixed(6))));
  beam.couples.forEach((cp) => discontXs.add(Number(cp.x.toFixed(6))));
  beam.distLoads.forEach((d) => {
    discontXs.add(Number(d.x1.toFixed(6)));
    discontXs.add(Number(d.x2.toFixed(6)));
  });

  const sortedDisconts = Array.from(discontXs).sort((a, b) => a - b);
  const rawXs = new Set<number>(sortedDisconts);

  // Exact analytical piecewise quadratic root finding for V(x) = 0 inside EVERY smooth sub-interval [xA, xB]
  for (let idx = 0; idx < sortedDisconts.length - 1; idx++) {
    const xA = sortedDisconts[idx];
    const xB = sortedDisconts[idx + 1];
    const h = xB - xA;
    if (h <= 1e-6) continue;
    const epsShift = Math.min(1e-7, h * 0.01);
    const V0 = evalAt(xA + epsShift, 'right').V;
    const Vm = evalAt(xA + 0.5 * h, 'right').V;
    const V1 = evalAt(xB - epsShift, 'left').V;
    const sShift = xB - xA - 2 * epsShift;
    if (sShift <= 0) continue;

    // Fit exact quadratic V(t) = c0 + c1*t + c2*t^2 over t in [0, sShift] where t = x - (xA + epsShift)
    const c0 = V0;
    const c1 = (-3 * V0 + 4 * Vm - V1) / sShift;
    const c2 = (2 * V0 - 4 * Vm + 2 * V1) / (sShift * sShift);
    const scaleRef = Math.max(1e-6, Math.abs(V0), Math.abs(Vm), Math.abs(V1));

    const candRoots: number[] = [];
    if (Math.abs(c2) * sShift * sShift < 1e-9 * scaleRef) {
      if (Math.abs(c1) * sShift > 1e-9 * scaleRef) {
        candRoots.push(-c0 / c1);
      }
    } else {
      const disc = c1 * c1 - 4 * c2 * c0;
      if (disc >= 0) {
        const sq = Math.sqrt(disc);
        candRoots.push((-c1 - sq) / (2 * c2), (-c1 + sq) / (2 * c2));
      }
    }
    for (const tRoot of candRoots) {
      if (tRoot > 1e-5 && tRoot < sShift - 1e-5) {
        const xRoot = Number((xA + epsShift + tRoot).toFixed(4));
        const nearDiscont = sortedDisconts.some((d) => Math.abs(d - xRoot) < 0.015);
        if (!nearDiscont && xRoot > 0.01 && xRoot < L - 0.01) {
          rawXs.add(xRoot);
        }
      }
    }
  }

  const sortedXs = Array.from(rawXs).sort((a, b) => a - b);

  // Build adaptive sub-interval sampling + discontinuity left/right brackets
  const sampleXs = new Set<number>();
  for (let i = 0; i < sortedXs.length - 1; i++) {
    const a = sortedXs[i];
    const b = sortedXs[i + 1];
    const span = b - a;
    const steps = Math.max(10, Math.ceil((span / Math.max(1e-6, L)) * 120));
    for (let k = 0; k <= steps; k++) {
      sampleXs.add(Number((a + (k / steps) * span).toFixed(5)));
    }
  }
  sortedXs.forEach((kx) => {
    if (kx > 1e-4) sampleXs.add(Number((kx - 1e-4).toFixed(5)));
    sampleXs.add(kx);
    if (kx < L - 1e-4) sampleXs.add(Number((kx + 1e-4).toFixed(5)));
  });

  const samples = Array.from(sampleXs)
    .sort((a, b) => a - b)
    .map((x) => {
      const side: 'left' | 'right' = x >= L - 5e-4 ? 'left' : 'right';
      const val = evalAt(x, side);
      return { x, V: val.V, M: val.M, w: val.w };
    });
  void safeScale;

  let vMaxAbs = 1;
  let mMaxPos = 0;
  let mMinNeg = 0;
  let mMaxAbs = 1;
  for (const s of samples) {
    vMaxAbs = Math.max(vMaxAbs, Math.abs(s.V));
    mMaxPos = Math.max(mMaxPos, s.M);
    mMinNeg = Math.min(mMinNeg, s.M);
    mMaxAbs = Math.max(mMaxAbs, Math.abs(s.M));
  }

  // Generate bilingual explanations for every key point
  const keyPoints: BeamKeyPoint[] = sortedXs.map((x, idx) => {
    const leftVal = x <= 1e-4 ? { V: 0, M: 0 } : evalAt(x, 'left');
    const rightVal = x >= L - 1e-4 ? evalAt(x, 'left') : evalAt(x, 'right');

    const supHere = reactions.filter((r) => Math.abs(r.x - x) < 0.02);
    const ptHere = beam.pointLoads.find((pt) => Math.abs(pt.x - x) < 0.02);
    const cpHere = beam.couples.find((cp) => Math.abs(cp.x - x) < 0.02);
    const isHinge = beam.xHinge !== undefined && Math.abs(beam.xHinge - x) < 0.02;
    const isVZero = !supHere.length && !ptHere && !cpHere && !isHinge && Math.abs(rightVal.V) < 0.25 && x > 0.02 && x < L - 0.02;

    let tagFa = `نقطه x = ${x.toFixed(2)} m`;
    let tagEn = `Station x = ${x.toFixed(2)} m`;
    let explainFa = '';
    let explainEn = '';
    let formulaStr = `V = ${rightVal.V.toFixed(1)} kN , M = ${rightVal.M.toFixed(1)} kN·m`;

    if (supHere.length > 0) {
      const fReact = supHere.find((r) => r.kind === 'force');
      const mReact = supHere.find((r) => r.kind === 'moment');
      tagFa = `تکیه‌گاه ${fReact?.label || 'A'} (x = ${x.toFixed(2)} m)`;
      tagEn = `Support ${fReact?.label || 'A'} (x = ${x.toFixed(2)} m)`;
      const partsFa: string[] = [];
      const partsEn: string[] = [];
      if (fReact) {
        partsFa.push(`واکنش ${fReact.label} = ${fReact.value.toFixed(2)} kN باعث جهش برش از ${leftVal.V.toFixed(1)} به ${rightVal.V.toFixed(1)} kN می‌شود.`);
        partsEn.push(`Reaction ${fReact.label} = ${fReact.value.toFixed(2)} kN jumps shear from ${leftVal.V.toFixed(1)} to ${rightVal.V.toFixed(1)} kN.`);
      }
      if (mReact) {
        partsFa.push(`لنگر گیردار ${mReact.label} = ${mReact.value.toFixed(2)} kN·m مقدار لنگر داخلی را در دیوار ایجاد می‌کند.`);
        partsEn.push(`Fixed wall moment ${mReact.label} = ${mReact.value.toFixed(2)} kN·m sets wall bending moment.`);
      }
      explainFa = partsFa.join(' ');
      explainEn = partsEn.join(' ');
      formulaStr = `ΔV = ${fReact ? fReact.value.toFixed(1) : '0'} kN  ⇒  M = ${rightVal.M.toFixed(1)} kN·m`;
    } else if (isHinge) {
      tagFa = `مفصل داخلی (x = ${x.toFixed(2)} m)`;
      tagEn = `Internal Hinge (x = ${x.toFixed(2)} m)`;
      explainFa = 'در مفصل داخلی هیچ لنگر خمشی منتقل نمی‌شود؛ بنابراین M دقیقاً برابر صفر (M = 0) است.';
      explainEn = 'Internal pin cannot transmit bending moment, enforcing M(x_h) = 0.';
      formulaStr = `M(x_h) = 0.0 kN·m`;
    } else if (ptHere) {
      const P = ptHere.P * loadScale;
      tagFa = `بار متمرکز ${ptHere.label || 'P'} (x = ${x.toFixed(2)} m)`;
      tagEn = `Point Load ${ptHere.label || 'P'} (x = ${x.toFixed(2)} m)`;
      explainFa = `نیروی متمرکز P = ${P.toFixed(1)} kN سبب پرش عمودی برش به اندازه ${(-P).toFixed(1)} kN و شکست شیب نمودار لنگر می‌شود.`;
      explainEn = `Concentrated load P = ${P.toFixed(1)} kN causes an abrupt ΔV = ${(-P).toFixed(1)} kN jump and slope kink in M.`;
      formulaStr = `ΔV = ${(-P).toFixed(1)} kN  ·  V⁺ = ${rightVal.V.toFixed(1)} kN`;
    } else if (cpHere) {
      const Mc = cpHere.M * loadScale;
      const dM = cpHere.dir === 'cw' ? Mc : -Mc;
      tagFa = `کوپل متمرکز ${cpHere.dir === 'cw' ? 'ساعتگرد' : 'پادساعتگرد'} (x = ${x.toFixed(2)} m)`;
      tagEn = `Concentrated ${cpHere.dir.toUpperCase()} Couple (x = ${x.toFixed(2)} m)`;
      explainFa = `کوپل متمرکز باعث جهش لحظه‌ای لنگر به اندازه ${dM >= 0 ? '+' : ''}${dM.toFixed(1)} kN·m می‌شود بدون آنکه برش تغییر کند.`;
      explainEn = `Applied couple jumps bending moment by ${dM >= 0 ? '+' : ''}${dM.toFixed(1)} kN·m while shear V remains continuous.`;
      formulaStr = `ΔM = ${dM >= 0 ? '+' : ''}${dM.toFixed(1)} kN·m  ⇒  M⁺ = ${rightVal.M.toFixed(1)} kN·m`;
    } else if (isVZero) {
      tagFa = `نقطه برش صفر V = 0 (x = ${x.toFixed(2)} m)`;
      tagEn = `Zero-Shear Extremum (x = ${x.toFixed(2)} m)`;
      explainFa = `چون dM/dx = V = 0 است، نمودار لنگر در x = ${x.toFixed(2)} m به مقدار اکسترمم محلی ${rightVal.M.toFixed(2)} kN·m می‌رسد.`;
      explainEn = `Since dM/dx = V = 0 here, the bending moment achieves a local extremum M = ${rightVal.M.toFixed(2)} kN·m.`;
      formulaStr = `V(${x.toFixed(2)}) = 0  ⇒  M_ext = ${rightVal.M.toFixed(2)} kN·m`;
    } else if (x <= 1e-4) {
      tagFa = `انتهای آزاد چپ (x = 0 m)`;
      tagEn = `Left Free End (x = 0 m)`;
      explainFa = 'در انتهای آزاد بدون تکیه‌گاه، برش و لنگر برابر صفر هستند.';
      explainEn = 'Unloaded left free boundary starts at V = 0 and M = 0.';
    } else if (x >= L - 1e-4) {
      tagFa = `انتهای آزاد راست (x = ${L} m)`;
      tagEn = `Right Free End (x = ${L} m)`;
      explainFa = 'مساحت کل نمودار برش، لنگر را در انتهای آزاد به صفر می‌رساند (بسته‌شدن نمودار).';
      explainEn = 'Total area under V(x) closes the bending-moment diagram cleanly back to M = 0.';
    } else {
      tagFa = `تغییر بار گسترده (x = ${x.toFixed(2)} m)`;
      tagEn = `Distributed Load Breakpoint (x = ${x.toFixed(2)} m)`;
      explainFa = `شیب نمودار برش (dV/dx = -w) در این مرز تغییر می‌کند و انتگرال برش برابر ΔM است.`;
      explainEn = `Shear slope dV/dx = -w transitions at x = ${x.toFixed(2)} m; M remains smooth.`;
    }

    return {
      index: idx,
      x,
      tagFa,
      tagEn,
      vLeft: leftVal.V,
      vRight: rightVal.V,
      mLeft: leftVal.M,
      mRight: rightVal.M,
      explainFa,
      explainEn,
      formulaStr,
    };
  });

  const reactPairs = reactions.map((r) => `${r.label} = ${r.value.toFixed(2)} ${r.unit}`).join(' · ');

  return {
    beam,
    scale: loadScale,
    reactions,
    samples,
    keyPoints,
    vMaxAbs,
    mMaxPos,
    mMinNeg,
    mMaxAbs,
    equilibriumSummaryFa: `تعادل استاتیکی (ΣF_y = 0, ΣM = 0): ${reactPairs}`,
    equilibriumSummaryEn: `Static Equilibrium (ΣF_y = 0, ΣM = 0): ${reactPairs}`,
  };
}
