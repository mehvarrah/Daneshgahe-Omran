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
export const EL_CENTRO_DT = 0.02;
export const SIM_DT = 0.004;
export const EL_CENTRO_PGA_INDEX = 101; // t = 2.02 s, |ag| = 0.31882 g ≈ 0.319 g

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

/* El Centro 1940 NS, authentic Appendix 6 Table A6.1, units g, dt = 0.02 s, 0–11.00 s (551 pts) */
export const EL_CENTRO_1940_NS_G: readonly number[] = [
  0.006300,0.003640,0.000990,0.004280,0.007580,0.010870,0.006820,0.002770,-0.001280,0.003680,
  0.008640,0.013600,0.007270,0.000940,0.004200,0.002210,0.000210,0.004440,0.008670,0.012900,0.017130,-0.003430,
  -0.024000,-0.009920,0.004160,0.005280,0.016530,0.027790,0.039040,0.024490,0.009950,0.009610,0.009260,0.008920,
  -0.004860,-0.018640,-0.032420,-0.033650,-0.057230,-0.045340,-0.033460,-0.032010,-0.030560,-0.029110,-0.027660,
  -0.041160,-0.054660,-0.068160,-0.081660,-0.068460,-0.055270,-0.042080,-0.042590,-0.043110,-0.024280,-0.005450,
  0.013380,0.032210,0.051040,0.069870,0.088700,0.045240,0.001790,-0.041670,-0.085130,-0.128580,-0.172040,-0.129080,
  -0.086130,-0.089020,-0.091920,-0.094820,-0.093240,-0.091660,-0.094780,-0.097890,-0.129020,-0.076520,-0.024010,
  0.028490,0.080990,0.133500,0.186000,0.238500,0.219930,0.201350,0.182770,0.164200,0.145620,0.161430,0.177250,
  0.132150,0.087050,0.041960,-0.003140,-0.048240,-0.093340,-0.138430,-0.183530,-0.228630,-0.273720,-0.318820,
  -0.250240,-0.181660,-0.113090,-0.044510,0.024070,0.092650,0.161230,0.229810,0.298390,0.231970,0.165540,0.099120,
  0.032700,-0.033720,-0.100140,-0.166560,-0.232990,-0.299410,-0.004210,0.290990,0.223800,0.156620,0.089430,0.022240,
  -0.044950,0.018340,0.081630,0.144910,0.208200,0.189730,0.171250,0.137590,0.103930,0.070270,0.036610,0.002950,
  -0.030710,-0.005610,0.019480,0.044580,0.064680,0.084780,0.104870,0.058950,0.013030,-0.032890,-0.078820,-0.035560,
  0.007710,0.050970,0.010130,-0.030710,-0.071560,-0.112400,-0.153240,-0.113140,-0.073040,-0.032940,0.007150,
  -0.063500,-0.134150,-0.204800,-0.124820,-0.044850,0.035130,0.115100,0.195080,0.123010,0.050940,-0.021130,-0.093200,
  -0.026630,0.039950,0.106530,0.173110,0.112830,0.052550,-0.007720,0.010640,0.029000,0.047370,0.065730,0.020210,
  -0.025300,-0.070810,-0.041070,-0.011330,0.002880,0.017090,0.031310,-0.022780,-0.076860,-0.130950,-0.185040,
  -0.143470,-0.101900,-0.060340,-0.018770,0.022800,-0.009960,-0.042720,-0.021470,-0.000210,0.021040,-0.014590,
  -0.050220,-0.085850,-0.121480,-0.157110,-0.192740,-0.228370,-0.181450,-0.134530,-0.087610,-0.040690,0.006230,
  0.053160,0.100080,0.147000,0.097540,0.048080,-0.001380,0.051410,0.104200,0.156990,0.209790,0.262580,0.169960,
  0.077340,-0.015270,-0.107890,-0.200510,-0.067860,0.064790,0.016710,-0.031370,-0.079450,-0.127530,-0.175610,
  -0.223690,-0.271770,-0.158510,-0.045250,0.068020,0.181280,0.144640,0.108000,0.071370,0.034730,0.096660,0.158600,
  0.220530,0.182960,0.145380,0.107800,0.070230,0.032650,0.066490,0.100330,0.134170,0.103370,0.072570,0.041770,
  0.010970,-0.019830,0.044380,0.108600,0.172810,0.104160,0.035510,-0.033150,-0.101800,-0.072620,-0.043440,-0.014260,
  0.014920,-0.020250,-0.055430,-0.090600,-0.125780,-0.160950,-0.196130,-0.147840,-0.099550,-0.051270,-0.002980,
  -0.019520,-0.036050,-0.052590,-0.041820,-0.031060,-0.029030,-0.026990,0.025150,0.017700,0.022130,0.026560,0.004190,
  -0.018190,-0.040570,-0.062940,-0.024170,0.014600,0.053370,0.024280,-0.004800,-0.033890,-0.005570,0.022740,0.006790,
  -0.009150,-0.025090,-0.041030,-0.056980,-0.018260,0.020460,0.004540,-0.011380,-0.002150,0.007080,0.004960,0.002850,
  0.000740,-0.005340,-0.011410,0.003610,0.018630,0.033650,0.048670,0.030400,0.012130,-0.006140,-0.024410,0.013750,
  0.010990,0.008230,0.005470,0.008120,0.010770,-0.006920,-0.024610,-0.042300,-0.059990,-0.077680,-0.095380,-0.062090,
  -0.028800,0.004480,0.037770,0.017730,-0.002310,-0.022350,0.017910,0.058160,0.037380,0.016600,-0.004180,-0.024960,
  -0.045740,-0.020710,0.004320,0.029350,0.015260,0.018060,0.020860,0.007930,-0.005010,-0.017950,-0.030890,-0.018410,
  -0.005930,0.006550,-0.025190,-0.056930,-0.040450,-0.023980,-0.007500,0.008970,0.003840,-0.001290,-0.006420,-0.011560,
  -0.026190,-0.040820,-0.055450,-0.043660,-0.031880,-0.069640,-0.056340,-0.043030,-0.029720,-0.016420,-0.003110,
  0.010200,0.023500,0.036810,0.050110,0.024360,-0.001390,-0.027140,-0.003090,0.020960,0.045010,0.069060,0.057730,
  0.046400,0.035070,0.033570,0.032070,0.030570,0.032500,0.034440,0.036370,0.013480,-0.009420,-0.032310,-0.029970,
  -0.030950,-0.031920,-0.025880,-0.019840,-0.013790,-0.007750,-0.014490,-0.021230,0.015230,0.051700,0.088160,0.124630,
  0.161090,0.129870,0.098640,0.067410,0.036180,0.004950,0.004200,0.003450,0.002690,-0.059220,-0.121120,-0.183030,
  -0.120430,-0.057820,0.004790,0.067400,0.130010,0.083730,0.037450,0.069790,0.102130,-0.035170,-0.172470,-0.137630,
  -0.102780,-0.067940,-0.033100,-0.036470,-0.039840,-0.005170,0.029500,0.064170,0.098830,0.133500,0.059240,-0.015030,
  -0.089290,-0.163550,-0.060960,0.041640,0.015510,-0.010610,-0.036740,-0.062870,-0.088990,-0.054300,-0.019610,0.015080,
  0.049770,0.084460,0.050230,0.016000,-0.018230,-0.052460,-0.086690,-0.067690,-0.048700,-0.029700,-0.010710,0.008290,
  -0.003140,0.029660,0.062460,-0.002340,-0.067140,-0.040510,-0.013880,0.012740,0.008050,0.030240,0.052430,0.023510,
  -0.005410,-0.034320,-0.063240,-0.092150,-0.121070,-0.084500,-0.047940,-0.011370,0.025200,0.061770,0.040280,0.018800,
  0.044560,0.070320,0.096080,0.121840,0.063500,0.005170,-0.053170,-0.031240,-0.009300,0.012630,0.034570,0.032830,
  0.031090,0.029350,0.045110,0.060870,0.076630,0.092390,0.057420,0.022450,-0.012520,0.006800,0.026110,0.045430,
  0.015710,-0.014020,-0.043740,-0.073470,-0.039900,-0.006330,0.027240,0.060800,0.036690,0.012580,-0.011530,-0.035640,
];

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
  const x = tSeconds / EL_CENTRO_DT;
  const i = Math.floor(x);
  if (i >= EL_CENTRO_1940_NS_G.length - 1) {
    return EL_CENTRO_1940_NS_G[EL_CENTRO_1940_NS_G.length - 1];
  }
  if (i < 0) return EL_CENTRO_1940_NS_G[0];
  const f = x - i;
  return EL_CENTRO_1940_NS_G[i] + (EL_CENTRO_1940_NS_G[i + 1] - EL_CENTRO_1940_NS_G[i]) * f;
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
