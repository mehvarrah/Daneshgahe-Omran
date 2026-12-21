import { elCentroNS, EL_CENTRO_DT, sampleAcceleration } from './chopra_el_centro_record';

/**
 * Pure Physics & Verified Textbook Data Engine for Chopra 4th Ed. Chapter 1
 * ("Equations of Motion, Problem Statement, and Solution Methods", pp. 3–38 + Appendix 1 & 6)
 *
 * - Authentic El Centro 1940 NS ground motion (Appendix 6, Table A6.1, 551 pts, dt = 0.02 s, 0–11.00 s)
 * - Exact Newmark Constant Average Acceleration integrator (beta = 1/4, gamma = 1/2, dt = 4 ms)
 * - Linear-detrended ground velocity & displacement for kinematic identity u^t(t) = u(t) + u_g(t)
 * - Elastoplastic pushover & hysteresis stepping kernel
 * - 10 interactive Chapter 1 educational episodes (E01–E10)
 */

export const GRAVITY_IN_S2 = 386.0;
export { EL_CENTRO_DT };
export const SIM_DT = 0.004;
export const EL_CENTRO_PGA_INDEX = 102; // t = 2.04 s, |ag| = 0.31882 g ≈ 0.319 g

export type ExcitationMode = 'eq' | 'step' | 'free';
export type UnitSystem = 'us' | 'si';
export type StructureKind = 'tank' | 'frame' | 'braced';
export type PresetId = 'empty' | 'full' | 'bldgNS' | 'bldgEW' | 'custom';

export interface ChopraPresetDef {
  id: Exclude<PresetId, 'custom'>;
  w: number; // kips
  Tn: number; // seconds
  zeta: number; // percent (e.g. 2.76)
  struct: StructureKind;
  water: number; // 0..1 fill ratio
  labelFa: string;
  labelEn: string;
  shortFa: string;
  shortEn: string;
  refTag: string;
}

export interface SimulationParams {
  sc: ExcitationMode;
  preset: PresetId;
  w: number;
  Tn: number;
  zeta: number;
  p0: number;
  u0: number;
}

export interface SimulationResult {
  dt: number;
  n: number;
  dur: number;
  t: Float64Array;
  ag: Float64Array; // in/s^2
  ug: Float64Array; // in
  u: Float64Array; // in
  v: Float64Array; // in/s
  a: Float64Array; // in/s^2
  ut: Float64Array; // in
  fS: Float64Array; // kips
  fD: Float64Array; // kips
  fI: Float64Array; // kips
  pe: Float64Array; // kips
  k: number; // kips/in
  c: number; // kips*s/in
  m: number; // kips*s^2/in
  wn: number; // rad/s
  uo: number; // max |u| in
  ip: number; // peak index
  tp: number; // peak time s
  fSmax: number; // kips
  pmax: number; // kips
  bal: number; // max |fI + fD + fS - pe|
  fmax: number; // max force magnitude for vector scaling
  dispPeak: number; // max(|u|+|ug|) for stage auto-fit
  struct: StructureKind;
  water: number;
}

export interface SampledFrame {
  u: number;
  v: number;
  a: number;
  ag: number;
  ug: number;
  ut: number;
  fS: number;
  fD: number;
  fI: number;
  pe: number;
}

export interface PushoverState {
  u: number;
  f: number;
  up: number;
  eD: number;
  path: Array<[number, number]>;
}

export interface EpisodeLabConfig {
  sc?: ExcitationMode;
  preset?: Exclude<PresetId, 'custom'>;
  zeta?: number;
  ghost?: boolean;
  grid?: boolean;
  trail?: boolean;
  vS?: boolean;
  vD?: boolean;
  vI?: boolean;
  vP?: boolean;
  atPeak?: boolean;
}

export interface ChopraEpisodeDef {
  id: string;
  sectionTag: string;
  accent: 'blue' | 'cyan' | 'indigo' | 'emerald' | 'rose';
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
  formulaLatex: string;
  actionFa: string;
  actionEn: string;
  cfg?: EpisodeLabConfig;
  scrollTarget?: 'pushover' | 'data' | 'roadmap';
}

// First 11 s, including the zero-time sample, for the opening lab and chapter 6.
export const EL_CENTRO_1940_NS_G: readonly number[] = elCentroNS.slice(0, 551);

export const CHOPRA_CH01_PRESETS: Record<Exclude<PresetId, 'custom'>, ChopraPresetDef> = {
  empty: {
    id: 'empty',
    w: 20.03,
    Tn: 0.50,
    zeta: 2.76,
    struct: 'tank',
    water: 0.06,
    labelFa: 'مخزن آب خالی',
    labelEn: 'Elevated Water Tank (Empty)',
    shortFa: 'مخزن آب خالی',
    shortEn: 'Tank Empty',
    refTag: 'Ex 2.6 · 0.50s',
  },
  full: {
    id: 'full',
    w: 100.03,
    Tn: 1.12,
    zeta: 1.23,
    struct: 'tank',
    water: 0.82,
    labelFa: 'مخزن آب پر',
    labelEn: 'Elevated Water Tank (Full)',
    shortFa: 'مخزن آب پر',
    shortEn: 'Tank Full',
    refTag: 'Ex 2.7 · 1.12s',
  },
  bldgNS: {
    id: 'bldgNS',
    w: 18.0,
    Tn: 0.219,
    zeta: 5.0,
    struct: 'frame',
    water: 0,
    labelFa: 'ساختمان صنعتی N–S (قاب خمشی)',
    labelEn: 'Industrial Bldg N–S (Moment Frame)',
    shortFa: 'ساختمان صنعتی N–S',
    shortEn: 'Bldg N–S Frame',
    refTag: 'Ex 1.2 · 0.219s',
  },
  bldgEW: {
    id: 'bldgEW',
    w: 18.0,
    Tn: 0.124,
    zeta: 5.0,
    struct: 'braced',
    water: 0,
    labelFa: 'ساختمان صنعتی E–W (مهاربند کششی)',
    labelEn: 'Industrial Bldg E–W (Tension Braced)',
    shortFa: 'ساختمان صنعتی E–W',
    shortEn: 'Bldg E–W Braced',
    refTag: 'Ex 1.2 · 0.124s',
  },
};

export const CHOPRA_CH01_EPISODES: readonly ChopraEpisodeDef[] = [
  {
    id: 'E01',
    sectionTag: '§1.1 + Ex 1.8',
    accent: 'blue',
    titleFa: 'چرا تحلیل دینامیکی؟ تولد نیروی اینرسی',
    titleEn: 'Why Dynamics? The Birth of Inertia Forces',
    descFa:
      'اگر نیروی ثابت $p_0$ به‌جای اعمال تدریجی، به‌صورت ناگهانی وارد شود، در سیستم بی‌میرا ($\\zeta = 0$) سازه حول تغییرمکان استاتیکی $u_{\\text{st}} = p_0/k$ نوسان کرده و پیک پاسخ در لحظه $t = T_n/2$ دقیقاً ۲ برابر پاسخ استاتیکی می‌شود.',
    descEn:
      'When a constant force $p_0$ is applied suddenly to an undamped system ($\\zeta = 0$), the structure oscillates around $u_{\\text{st}} = p_0/k$ and peaks at exactly $2\\times$ the static deflection at $t = T_n/2$.',
    formulaLatex: 'u(t) = \\frac{p_0}{k}(1 - \\cos\\omega_n t)',
    actionFa: 'اجرا در آزمایشگاه',
    actionEn: 'Run in Lab',
    cfg: { sc: 'step', preset: 'empty', zeta: 0, ghost: true, grid: true, vS: true, vD: false, vI: true, vP: true },
  },
  {
    id: 'E02',
    sectionTag: '§1.1–1.3 + App. 1',
    accent: 'cyan',
    titleFa: 'از سازه واقعی تا مدل یک‌درجه‌آزاد (SDOF)',
    titleEn: 'From Real Structure to SDOF Model',
    descFa:
      'در مدل SDOF جرم در تراز بام متمرکز و ستون‌ها بدون جرم فرض می‌شوند. سختی قاب یک‌دهانه با تیر صلب $24EI_c/h^3$، با تیر بسیار نرم $6EI_c/h^3$ و در مثال ۱.۱ چوپرا ($\\rho = 1/4$) برابر $\\frac{96}{7}EI_c/h^3$ است.',
    descEn:
      'SDOF idealization lumps mass at roof level. Portal-frame lateral stiffness spans from $6EI_c/h^3$ (flexible beam) to $24EI_c/h^3$ (rigid beam), yielding $\\frac{96}{7}EI_c/h^3$ for Chopra Ex. 1.1 ($\\rho = 1/4$).',
    formulaLatex: 'k = \\frac{24EI_c}{h^3}\\cdot\\frac{12\\rho + 1}{12\\rho + 4}',
    actionFa: 'اجرا روی قاب خمشی',
    actionEn: 'Run on Moment Frame',
    cfg: { sc: 'eq', preset: 'bldgNS', ghost: true, grid: true, vS: true, vD: true, vI: true, vP: true },
  },
  {
    id: 'E03',
    sectionTag: '§1.3',
    accent: 'indigo',
    titleFa: 'رابطه نیرو–تغییرشکل: از الاستیک تا هیسترزیس',
    titleEn: 'Force–Deformation: Elastic to Hysteresis',
    descFa:
      'در تغییرمکان‌های بزرگ، سازه تسلیم می‌شود؛ باربرداری موازی شیب اولیه الاستیک $k$ بازمی‌گردد، تغییرشکل ماندگار $u_p$ بر جای می‌ماند و مساحت حلقه پسماند برابر انرژی اتلاف‌شده پلاستیک $E_D$ است.',
    descEn:
      'Beyond yield, unloading stays parallel to initial stiffness $k$, leaving permanent set $u_p$ while the enclosed hysteresis loop area equals dissipated plastic energy $E_D$.',
    formulaLatex: 'f_S = ku \\;\\longrightarrow\\; f_S(u, \\dot{u})',
    actionFa: 'آزمایش در ویجت پسماند',
    actionEn: 'Open Hysteresis Widget',
    scrollTarget: 'pushover',
  },
  {
    id: 'E04',
    sectionTag: '§1.4',
    accent: 'emerald',
    titleFa: 'میرایی: نیروی مقاوم وابسته به سرعت',
    titleEn: 'Damping: Velocity-Dependent Resistance',
    descFa:
      'میراگر ویسکوز نیرویی برابر $f_D = c\\dot{u}$ تولید می‌کند که در عبور از مبدأ بیشینه و در اوج تغییرمکان صفر است. ضریب $c$ از هندسه قابل محاسبه نیست و از آزمایش ارتعاش آزاد (مثال ۲.۶) تعیین می‌شود.',
    descEn:
      'Viscous damping $f_D = c\\dot{u}$ peaks when passing equilibrium and vanishes at displacement reversals. Coefficient $c$ cannot be computed from geometry alone—it comes from free-vibration tests (Ex. 2.6).',
    formulaLatex: 'f_D = c\\dot{u}, \\quad \\zeta = \\frac{c}{2\\sqrt{km}}',
    actionFa: 'اجرا در ارتعاش آزاد',
    actionEn: 'Run Free Vibration',
    cfg: { sc: 'free', preset: 'empty', ghost: true, grid: true, vS: false, vD: true, vI: false, vP: false },
  },
  {
    id: 'E05',
    sectionTag: '§1.5.1',
    accent: 'rose',
    titleFa: 'معادله حرکت بر پایه قانون دوم نیوتن',
    titleEn: "Newton's Second Law of Motion",
    descFa:
      'در نمودار جسم آزاد (FBD)، برآیند نیروی خارجی و نیروهای مقاوم برابر حاصل‌ضرب جرم در شتاب است: $p - f_S - f_D = m\\ddot{u}$. در لحظه اوج جابه‌جایی سرعت صفر و نیروی میرایی ناپدید می‌شود.',
    descEn:
      'On the free-body diagram, net horizontal force drives mass acceleration: $p - f_S - f_D = m\\ddot{u}$. At peak displacement, velocity vanishes and damping force drops to zero.',
    formulaLatex: 'm\\ddot{u} + c\\dot{u} + ku = p(t)',
    actionFa: 'مشاهده نمودار جسم آزاد',
    actionEn: 'Inspect FBD Vectors',
    cfg: { sc: 'step', preset: 'empty', ghost: true, grid: true, vS: true, vD: true, vI: false, vP: true },
  },
  {
    id: 'E06',
    sectionTag: '§1.5.2',
    accent: 'blue',
    titleFa: 'اصل دالامبر: تعادل دینامیکی در هر لحظه',
    titleEn: "D'Alembert's Dynamic Equilibrium",
    descFa:
      'با افزودن نیروی اینرسی موهومی $f_I = m\\ddot{u}$ در خلاف جهت شتاب به FBD، مسئله دینامیکی در هر گام زمانی مانند یک مسئله استاتیکی در تعادل دقیق خواهد بود: $f_I + f_D + f_S = p(t)$.',
    descEn:
      'Adding the inertial force $f_I = m\\ddot{u}$ opposite to acceleration transforms dynamics into instantaneous static equilibrium at every millisecond: $f_I + f_D + f_S = p(t)$.',
    formulaLatex: 'f_I + f_D + f_S = p(t)',
    actionFa: 'مشاهده تعادل دالامبر',
    actionEn: "View D'Alembert Balance",
    cfg: { sc: 'step', preset: 'empty', ghost: true, grid: true, vS: true, vD: true, vI: true, vP: true },
  },
  {
    id: 'E07',
    sectionTag: '§1.7 ★',
    accent: 'cyan',
    titleFa: 'تحریک زلزله و مفهوم نیروی مؤثر زلزله',
    titleEn: 'Earthquake Excitation & Effective Force',
    descFa:
      'هنگام زلزله تکیه‌گاه حرکت می‌کند ($u^t = u + u_g$) و اینرسی جرم، نیروی مؤثر $p_{\\text{eff}} = -m\\ddot{u}_g$ را پدید می‌آورد. سازه روی زمین لرزان دقیقاً هم‌ارز سازه پایه‌ثابت تحت بار افقی $-m\\ddot{u}_g(t)$ است.',
    descEn:
      'Ground shaking shifts the base ($u^t = u + u_g$), mobilizing effective seismic force $p_{\\text{eff}} = -m\\ddot{u}_g$. A shaking base produces the exact same drift $u(t)$ as a fixed base pushed by $-m\\ddot{u}_g(t)$.',
    formulaLatex: 'm\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t)',
    actionFa: 'اجرای زلزله El Centro',
    actionEn: 'Run El Centro 1940 NS',
    cfg: { sc: 'eq', preset: 'empty', ghost: true, grid: true, vS: true, vD: true, vI: true, vP: true },
  },
  {
    id: 'E08',
    sectionTag: '§1.8',
    accent: 'indigo',
    titleFa: 'نیروهای داخلی اعضا و نیروی استاتیکی معادل',
    titleEn: 'Element Forces & Equivalent Static Force',
    descFa:
      'برای طراحی اعضا در لحظه پیک $t^*$، نیروی استاتیکی معادل $f_S = ku_o$ را به سازه اعمال کرده و برش و لنگر را به‌روش استاتیکی محاسبه می‌کنیم (نیروی میرایی در طراحی تنش اعضا وارد نمی‌شود).',
    descEn:
      'At peak response $t^*$, applying the equivalent static force $f_S = ku_o$ statically recovers exact column shear and bending moments without including damping force.',
    formulaLatex: 'f_S(t) = k\\,u(t)',
    actionFa: 'اجرا و توقف در لحظه پیک',
    actionEn: 'Jump & Pause at Peak',
    cfg: { sc: 'eq', preset: 'full', ghost: true, grid: true, vS: true, vD: false, vI: false, vP: false, atPeak: true },
  },
  {
    id: 'E09',
    sectionTag: '§1.9',
    accent: 'emerald',
    titleFa: 'ترکیب پاسخ استاتیکی و دینامیکی (برهم‌نهی)',
    titleEn: 'Superposition — Linear Systems Only',
    descFa:
      'جمع جبری نیروهای ناشی از بارهای ثقلی و پاسخ دینامیکی تنها در سیستم‌های خطی الاستیک معتبر است. در تحلیل غیرخطی باید بارهای ثقلی پیش از شروع زلزله ($t = 0$) در مدل موجود باشند.',
    descEn:
      'Superposing static gravity forces onto dynamic seismic forces holds strictly for linear elastic systems. Inelastic analyses must carry gravity loads from $t = 0$.',
    formulaLatex: 'r_{\\text{total}} = r_{\\text{static}} + r_{\\text{dynamic}} \\;\\;(\\text{linear})',
    actionFa: 'مشاهده جدول راستی‌آزمایی',
    actionEn: 'View Verification QC',
    scrollTarget: 'data',
  },
  {
    id: 'E10',
    sectionTag: '§1.10–1.11',
    accent: 'blue',
    titleFa: 'چهار روش حل معادله دیفرانسیل حرکت',
    titleEn: 'Four Solution Families & Part I Map',
    descFa:
      'حل کلاسیک ODE، انتگرال دوهامل، روش‌های عددی گام‌به‌گام (موتور همین آزمایشگاه) و تحلیل حوزه فرکانس (تبدیل فوریه). در طراحی سازه بیشینه مطلق پاسخ $r_o = \\max|r(t)|$ ملاک عمل است.',
    descEn:
      'Classical ODEs, Duhamel integral, step-by-step numerical integration (powering this lab), and Fourier frequency-domain analysis anchor Part I of Chopra; design uses $r_o = \\max|r(t)|$.',
    formulaLatex: 'u(t) = \\frac{1}{m\\omega_n}\\int_0^t p(\\tau)\\sin[\\omega_n(t-\\tau)]\\,d\\tau',
    actionFa: 'نقشه راه فصول کتاب',
    actionEn: 'View Book Roadmap',
    scrollTarget: 'roadmap',
  },
];

export const CHOPRA_PART1_ROADMAP = [
  { ch: 'CH.2', fa: 'ارتعاش آزاد', en: 'Free Vibration' },
  { ch: 'CH.3', fa: 'تحریک هارمونیک و تناوبی', en: 'Harmonic & Periodic' },
  { ch: 'CH.4', fa: 'بارگذاری پله و پالس', en: 'Arbitrary, Step & Pulse' },
  { ch: 'CH.5', fa: 'حل عددی (نیومارک)', en: 'Numerical Evaluation' },
  { ch: 'CH.6', fa: 'پاسخ خطی زلزله و طیف', en: 'Earthquake Response' },
  { ch: 'CH.7', fa: 'پاسخ غیرخطی و شکل‌پذیری', en: 'Inelastic Systems' },
  { ch: 'CH.8', fa: 'سیستم‌های SDOF تعمیم‌یافته', en: 'Generalized SDOF' },
] as const;

export function clampNumber(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function convertDisp(vInches: number, units: UnitSystem): number {
  return units === 'us' ? vInches : vInches * 2.54;
}

export function convertForce(vKips: number, units: UnitSystem): number {
  return units === 'us' ? vKips : vKips * 4.44822;
}

export function convertStiffness(vKipsPerIn: number, units: UnitSystem): number {
  return units === 'us' ? vKipsPerIn : vKipsPerIn * 1.751268;
}

export function getUnitLabels(units: UnitSystem) {
  return units === 'us'
    ? { disp: 'in', force: 'kips', forceShort: 'k', stiff: 'k/in', damp: 'k·s/in', mass: 'k·s²/in' }
    : { disp: 'cm', force: 'kN', forceShort: 'kN', stiff: 'kN/cm', damp: 'kN·s/cm', mass: 'Mg' };
}

export function elCentroAgAt(tSeconds: number): number {
  return sampleAcceleration(tSeconds, EL_CENTRO_1940_NS_G);
}

function detrendLinearInPlace(y: Float64Array, t: Float64Array): void {
  const n = y.length;
  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    sx += t[i];
    sy += y[i];
    sxx += t[i] * t[i];
    sxy += t[i] * y[i];
  }
  const denom = n * sxx - sx * sx || 1;
  const slope = (n * sxy - sx * sy) / denom;
  const intercept = (sy - slope * sx) / n;
  for (let i = 0; i < n; i++) {
    y[i] -= intercept + slope * t[i];
  }
}

export function solveNewmarkAverageAcceleration(
  p: Float64Array,
  dt: number,
  wn: number,
  z: number,
  m: number,
  u0: number,
  v0: number
): { u: Float64Array; v: Float64Array; a: Float64Array; k: number; c: number } {
  const k = wn * wn * m;
  const c = 2 * z * wn * m;
  const n = p.length;
  const u = new Float64Array(n);
  const v = new Float64Array(n);
  const a = new Float64Array(n);

  u[0] = u0;
  v[0] = v0;
  a[0] = (p[0] - c * v0 - k * u0) / m;

  const beta = 0.25;
  const gamma = 0.5;
  const a0 = 1 / (beta * dt * dt);
  const a1 = gamma / (beta * dt);
  const a2 = 1 / (beta * dt);
  const a3 = 1 / (2 * beta) - 1;
  const a4 = gamma / beta - 1;
  const a5 = (dt / 2) * (gamma / beta - 2);
  const kHat = k + a0 * m + a1 * c;

  for (let i = 0; i < n - 1; i++) {
    const dp =
      p[i + 1] +
      m * (a0 * u[i] + a2 * v[i] + a3 * a[i]) +
      c * (a1 * u[i] + a4 * v[i] + a5 * a[i]);
    u[i + 1] = dp / kHat;
    a[i + 1] = a0 * (u[i + 1] - u[i]) - a2 * v[i] - a3 * a[i];
    v[i + 1] = v[i] + dt * ((1 - gamma) * a[i] + gamma * a[i + 1]);
  }

  return { u, v, a, k, c };
}

export function computeChopraCh01Simulation(params: SimulationParams): SimulationResult {
  const w = clampNumber(params.w, 1, 500);
  const Tn = clampNumber(params.Tn, 0.05, 5.0);
  const zeta = clampNumber(params.zeta, 0, 50);

  const m = w / GRAVITY_IN_S2;
  const wn = (2 * Math.PI) / Tn;
  const z = zeta / 100;
  const dur = params.sc === 'eq' ? 11.0 : clampNumber(6 * Tn, 2.5, 6.0);
  const n = Math.round(dur / SIM_DT) + 1;
  const dt = dur / (n - 1);

  const t = new Float64Array(n);
  const ag = new Float64Array(n);
  const ug = new Float64Array(n);
  const vg = new Float64Array(n);
  const pe = new Float64Array(n);

  for (let i = 0; i < n; i++) {
    t[i] = i * dt;
    ag[i] = params.sc === 'eq' ? elCentroAgAt(t[i]) * GRAVITY_IN_S2 : 0;
    pe[i] = params.sc === 'eq' ? -m * ag[i] : params.sc === 'step' ? params.p0 : 0;
  }

  if (params.sc === 'eq') {
    for (let i = 1; i < n; i++) {
      vg[i] = vg[i - 1] + 0.5 * (ag[i] + ag[i - 1]) * dt;
    }
    detrendLinearInPlace(vg, t);
    for (let i = 1; i < n; i++) {
      ug[i] = ug[i - 1] + 0.5 * (vg[i] + vg[i - 1]) * dt;
    }
    detrendLinearInPlace(ug, t);
  }

  const r = solveNewmarkAverageAcceleration(pe, dt, wn, z, m, params.sc === 'free' ? params.u0 : 0, 0);

  const ut = new Float64Array(n);
  const fS = new Float64Array(n);
  const fD = new Float64Array(n);
  const fI = new Float64Array(n);

  let uo = 0;
  let ip = 0;
  let bal = 0;
  let fmax = 1e-9;
  let pmax = 0;
  let dispPeak = 1e-6;

  for (let i = 0; i < n; i++) {
    ut[i] = r.u[i] + ug[i];
    fS[i] = r.k * r.u[i];
    fD[i] = r.c * r.v[i];
    fI[i] = m * r.a[i];
    const err = Math.abs(fI[i] + fD[i] + fS[i] - pe[i]);
    if (err > bal) bal = err;
    if (Math.abs(r.u[i]) > uo) {
      uo = Math.abs(r.u[i]);
      ip = i;
    }
    const ape = Math.abs(pe[i]);
    if (ape > pmax) pmax = ape;
    fmax = Math.max(fmax, Math.abs(fS[i]), Math.abs(fD[i]), Math.abs(fI[i]), ape);
    dispPeak = Math.max(dispPeak, Math.abs(r.u[i]) + Math.abs(ug[i]));
  }

  const presetDef = params.preset !== 'custom' ? CHOPRA_CH01_PRESETS[params.preset] : undefined;

  return {
    dt,
    n,
    dur,
    t,
    ag,
    ug,
    u: r.u,
    v: r.v,
    a: r.a,
    ut,
    fS,
    fD,
    fI,
    pe,
    k: r.k,
    c: r.c,
    m,
    wn,
    uo,
    ip,
    tp: t[ip],
    fSmax: r.k * uo,
    pmax,
    bal,
    fmax,
    dispPeak,
    struct: presetDef?.struct ?? 'tank',
    water: presetDef ? presetDef.water : w > 60 ? 0.82 : 0.06,
  };
}

export function sampleSimulationAt(sim: SimulationResult, tSeconds: number): SampledFrame {
  const clampedT = clampNumber(tSeconds, 0, sim.dur);
  const i = clampNumber(Math.floor(clampedT / sim.dt), 0, sim.n - 2);
  const f = (clampedT - sim.t[i]) / sim.dt;
  const lerp = (arr: Float64Array) => arr[i] + (arr[i + 1] - arr[i]) * f;
  return {
    u: lerp(sim.u),
    v: lerp(sim.v),
    a: lerp(sim.a),
    ag: lerp(sim.ag),
    ug: lerp(sim.ug),
    ut: lerp(sim.ut),
    fS: lerp(sim.fS),
    fD: lerp(sim.fD),
    fI: lerp(sim.fI),
    pe: lerp(sim.pe),
  };
}

export function createInitialPushoverState(): PushoverState {
  return { u: 0, f: 0, up: 0, eD: 0, path: [[0, 0]] };
}

export function stepPushoverTowards(state: PushoverState, targetU: number): PushoverState {
  const clampedTarget = clampNumber(targetU, -3, 3);
  const dir = Math.sign(clampedTarget - state.u);
  let remain = Math.abs(clampedTarget - state.u);
  if (remain <= 1e-9) return state;

  let u = state.u;
  let f = state.f;
  let up = state.up;
  let eD = state.eD;
  const path = state.path.slice();

  while (remain > 1e-9) {
    const du = dir * Math.min(0.025, remain);
    const un = u + du;
    let fn = un - up;
    const prevUp = up;
    if (fn > 1) {
      up = un - 1;
      eD += Math.abs(up - prevUp);
      fn = 1;
    } else if (fn < -1) {
      up = un + 1;
      eD += Math.abs(up - prevUp);
      fn = -1;
    }
    u = un;
    f = fn;
    path.push([un, fn]);
    if (path.length > 2200) path.shift();
    remain -= Math.abs(du);
  }

  return { u, f, up, eD, path };
}

export function buildResponseCsv(sim: SimulationResult, units: UnitSystem): string {
  const u = getUnitLabels(units);
  const lines = [
    `\uFEFFt_s,ug_${u.disp},u_${u.disp},ut_${u.disp},fS_${u.force},fD_${u.force},fI_${u.force},peff_${u.force}`,
  ];
  for (let i = 0; i < sim.n; i += 5) {
    lines.push(
      [
        sim.t[i].toFixed(3),
        convertDisp(sim.ug[i], units).toFixed(4),
        convertDisp(sim.u[i], units).toFixed(4),
        convertDisp(sim.ut[i], units).toFixed(4),
        convertForce(sim.fS[i], units).toFixed(4),
        convertForce(sim.fD[i], units).toFixed(4),
        convertForce(sim.fI[i], units).toFixed(4),
        convertForce(sim.pe[i], units).toFixed(4),
      ].join(',')
    );
  }
  return `${lines.join('\n')}\n`;
}

export function buildElCentroCsv(): string {
  const lines = ['\uFEFFt_s,ag_g'];
  for (let i = 0; i < EL_CENTRO_1940_NS_G.length; i++) {
    lines.push(`${(i * EL_CENTRO_DT).toFixed(2)},${EL_CENTRO_1940_NS_G[i].toFixed(6)}`);
  }
  return `${lines.join('\n')}\n`;
}
