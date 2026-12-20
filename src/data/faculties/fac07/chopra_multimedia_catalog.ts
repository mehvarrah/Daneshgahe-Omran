/**
 * Complete Multimedia Catalog for ALL 26 Chopra (4th Ed.) Chapters & Appendices
 * Maps every lesson ID (f7_ch01..f7_ch23, f7_app_a..f7_app_c) to:
 *  - Tailored 3D + 2D + Live Chart simulation scenario & chapter-specific defaults
 *  - 3 interactive student presets
 *  - Chapter-specific interactive student challenge prompt
 *  - High-resolution generated studio engineering artwork + bilingual technical callouts
 */

import { DEFAULT_SIM_PARAMS, type ChopraScenarioId, type SimParams } from '../../../contracts/chopra_sim';

// Vite-safe bundled asset URLs for all 6 museum-grade generated images
export const CHOPRA_ARTWORK = {
  sdofShaketable: new URL('../../../assets/images/chopra_sdof_shaketable_1796377533124.webp', import.meta.url).href,
  responseSpectra: new URL('../../../assets/images/chopra_response_spectra_1796377535017.webp', import.meta.url).href,
  mdofModes3d: new URL('../../../assets/images/chopra_mdof_modes_3d_1796377535968.webp', import.meta.url).href,
  dampersIsolation: new URL('../../../assets/images/chopra_dampers_isolation_1796377536834.webp', import.meta.url).href,
  femContinuousTower: new URL('../../../assets/images/chopra_fem_continuous_tower_1796377540124.webp', import.meta.url).href,
  pushoverFftStudio: new URL('../../../assets/images/chopra_pushover_fft_studio_1796377537765.webp', import.meta.url).href,
  ch01Idealization: new URL('../../../assets/images/ch01_sdof_idealization_1796384733338.webp', import.meta.url).href,
  ch01Dalembert: new URL('../../../assets/images/ch01_dalembert_equilibrium_1796384734317.webp', import.meta.url).href,
  ch01EarthquakePeff: new URL('../../../assets/images/ch01_earthquake_effective_force_1796384735676.webp', import.meta.url).href,
  ch01FlexuralApp1: new URL('../../../assets/images/ch01_flexural_stiffness_app1_1796384739344.webp', import.meta.url).href,
} as const;

export interface SimPreset {
  id: string;
  labelFa: string;
  labelEn: string;
  patch: Partial<SimParams>;
}

export interface SliderControlSpec {
  key: keyof SimParams;
  labelFa: string;
  labelEn: string;
  min: number;
  max: number;
  step: number;
  unit: string;
}

export interface VisualPlate {
  src: string;
  titleFa: string;
  titleEn: string;
  captionFa: string;
  captionEn: string;
  altFa: string;
  altEn: string;
  calloutsFa: string[];
  calloutsEn: string[];
}

export interface ChopraMultimediaConfig {
  lessonId: string;
  chapterBadgeFa: string;
  chapterBadgeEn: string;
  scenarioId: ChopraScenarioId;
  labTitleFa: string;
  labTitleEn: string;
  labSubtitleFa: string;
  labSubtitleEn: string;
  defaultParams: Partial<SimParams>;
  controls: SliderControlSpec[];
  presets: SimPreset[];
  challengeFa: string;
  challengeEn: string;
  primaryPlate: VisualPlate;
  secondaryPlate: VisualPlate;
}

const SLIDERS = {
  Tn: { key: 'Tn', labelFa: 'دوره تناوب طبیعی Tn', labelEn: 'Natural Period Tn', min: 0.2, max: 3.0, step: 0.05, unit: 's' },
  zeta: { key: 'zeta', labelFa: 'نسبت میرایی ζ', labelEn: 'Damping Ratio ζ', min: 0.0, max: 0.35, step: 0.01, unit: '' },
  zetaWide: { key: 'zeta', labelFa: 'نسبت میرایی ζ (زیر/فوق بحرانی)', labelEn: 'Damping Ratio ζ', min: 0.0, max: 1.3, step: 0.02, unit: '' },
  u0: { key: 'u0', labelFa: 'تغییرمکان اولیه u₀', labelEn: 'Initial Disp. u₀', min: 1.0, max: 12.0, step: 0.5, unit: 'cm' },
  beta: { key: 'beta', labelFa: 'نسبت فرکانس β = ω/ωn', labelEn: 'Freq. Ratio β = ω/ωn', min: 0.15, max: 2.8, step: 0.05, unit: '' },
  pulseRatio: { key: 'pulseRatio', labelFa: 'نسبت مدت پالس td/Tn', labelEn: 'Pulse Ratio td/Tn', min: 0.15, max: 2.5, step: 0.05, unit: '' },
  Ry: { key: 'Ry', labelFa: 'ضریب کاهش مقاومت Ry', labelEn: 'Strength Reduction Ry', min: 1.0, max: 7.0, step: 0.25, unit: '' },
  alpha: { key: 'alpha', labelFa: 'سختی پس از تسلیم α', labelEn: 'Post-Yield Ratio α', min: 0.0, max: 0.2, step: 0.01, unit: '' },
  pga: { key: 'pga', labelFa: 'شتاب بیشینه زمین PGA', labelEn: 'Peak Ground Accel. PGA', min: 0.1, max: 0.8, step: 0.05, unit: 'g' },
  modeIdx: { key: 'modeIdx', labelFa: 'شماره مود ارتعاشی (۱ تا ۳)', labelEn: 'Vibration Mode (1–3)', min: 1, max: 3, step: 1, unit: '' },
  eccRatio: { key: 'eccRatio', labelFa: 'خروج از مرکزیت پلان e/r', labelEn: 'Plan Eccentricity e/r', min: 0.0, max: 0.55, step: 0.05, unit: '' },
  omegaRatio: { key: 'omegaRatio', labelFa: 'نسبت فرکانس پیچشی Ω', labelEn: 'Torsional Freq Ratio Ω', min: 0.6, max: 1.8, step: 0.05, unit: '' },
  damperStory1: { key: 'damperStory1', labelFa: 'شدت میراگر موضعی طبقه ۱', labelEn: 'Story-1 Damper ζ_add', min: 0.0, max: 0.45, step: 0.02, unit: '' },
  dtRatio: { key: 'dtRatio', labelFa: 'نسبت گام زمانی Δt/TN', labelEn: 'Step Ratio Δt/TN', min: 0.05, max: 0.45, step: 0.01, unit: '' },
  ritzCount: { key: 'ritzCount', labelFa: 'تعداد بردار ریتز (LDR)', labelEn: 'Ritz Vectors Count J', min: 1, max: 5, step: 1, unit: '' },
  beamMode: { key: 'beamMode', labelFa: 'شماره مود تیر پیوسته', labelEn: 'Continuous Beam Mode', min: 1, max: 3, step: 1, unit: '' },
  femElements: { key: 'femElements', labelFa: 'تعداد المان محدود (Ne)', labelEn: 'FEM Beam Elements Ne', min: 1, max: 8, step: 1, unit: '' },
  rho: { key: 'rho', labelFa: 'نسبت سختی تیر به ستون ρ', labelEn: 'Beam-to-Col Ratio ρ', min: 0.0, max: 5.0, step: 0.1, unit: '' },
  targetDrift: { key: 'targetDrift', labelFa: 'دریفت هدف بام (Pushover)', labelEn: 'Target Roof Drift', min: 0.4, max: 3.5, step: 0.1, unit: '%' },
  Tb: { key: 'Tb', labelFa: 'دوره تناوب جداساز Tb', labelEn: 'Isolation Period Tb', min: 1.4, max: 3.8, step: 0.1, unit: 's' },
  zetaB: { key: 'zetaB', labelFa: 'میرایی مؤثر جداساز ζb', labelEn: 'Isolator Damping ζb', min: 0.05, max: 0.30, step: 0.01, unit: '' },
  zeroPadRatio: { key: 'zeroPadRatio', labelFa: 'ناحیه سکوت FFT (Tquiet/Tn)', labelEn: 'Zero-Padding Tquiet/Tn', min: 0.0, max: 3.5, step: 0.1, unit: '' },
} satisfies Record<string, SliderControlSpec>;

const PLATES: Record<string, VisualPlate> = {
  sdof: {
    src: CHOPRA_ARTWORK.sdofShaketable,
    titleFa: 'قاب یک‌درجه‌آزادی (SDOF) روی میز لرزان آزمایشگاهی',
    titleEn: 'Single-Degree-of-Freedom (SDOF) Portal Frame on Seismic Shaking Table',
    captionFa: 'مدل فیزیکی معادله حرکت m ü + c u̇ + k u = p(t) با جرم متمرکز عرشه، فنر سختی جانبی، میراگر ویسکوز هیدرولیکی و سنسورهای لیزری جابه‌جایی.',
    captionEn: 'Physical realization of m ü + c u̇ + k u = p(t) showing lumped deck mass, helical stiffness spring, fluid viscous damper, and laser displacement telemetry.',
    altFa: 'مدل سه‌بعدی قاب فولادی تک‌درجه‌آزادی روی میز لرزان همراه با فنر و میراگر ویسکوز',
    altEn: 'Brushed steel SDOF portal frame on a laboratory hydraulic shaking table with coil spring and hydraulic damper',
    calloutsFa: ['جرم متمرکز سقف (m) ایجادکننده نیروی اینرسی', 'میراگر ویسکوز مورب مستهلک‌کننده انرژی جنبشی', 'سنسور لیزری ثبت تاریخچه تغییرمکان نسبی u(t)'],
    calloutsEn: ['Lumped deck mass generating inertial force m·ü', 'Diagonal viscous damper dissipating kinetic energy', 'Laser telemetry capturing relative displacement u(t)'],
  },
  spectra: {
    src: CHOPRA_ARTWORK.responseSpectra,
    titleFa: 'آرایه نوسانگرهای چنددوره‌ای و مفهوم فیزیکی طیف پاسخ زلزله',
    titleEn: 'Multi-Period Oscillator Array — Physical Concept of Earthquake Response Spectra',
    captionFa: 'سه سازه با دوره‌های تناوب کوتاه، میانی و بلند تحت یک رکورد زلزله یکسان: بیشینه پاسخ هر نوسانگر یک نقطه از منحنی طیف پاسخ D، V و A را می‌سازد.',
    captionEn: 'Short-, medium-, and long-period oscillators excited by the same ground motion: each peak deflection defines one point on the D–V–A Response Spectrum.',
    altFa: 'سه نوسانگر سازه‌ای کوتاه، متوسط و بلند روی ریل لرزه‌ای با پوش تغییرمکان نورانی',
    altEn: 'Three cantilever oscillators of short, medium, and tall periods mounted on a seismic actuator rail with glowing deflection envelopes',
    calloutsFa: ['سازه کوتاه (Tn کوچک): حساس به شتاب بیشینه زمین (PGA)', 'سازه میانی: در ناحیه تشدید سرعت طیفی و بزرگنمایی حداکثر', 'سازه بلند (Tn بزرگ): کنترل‌شده توسط تغییرمکان زمین (PGD)'],
    calloutsEn: ['Short-period oscillator: acceleration-sensitive (PGA region)', 'Medium-period oscillator: peak spectral velocity amplification', 'Long-period oscillator: displacement-sensitive (PGD region)'],
  },
  mdof: {
    src: CHOPRA_ARTWORK.mdofModes3d,
    titleFa: 'سازه پنج‌طبقه با هسته برشی نامتقارن و کوپلینگ جانبی–پیچشی سه‌بعدی',
    titleEn: 'Five-Story Frame with Eccentric Shear Core & 3D Lateral–Torsional Mode Shapes',
    captionFa: 'برش معماری–سازه‌ای نمایش‌دهنده دیافراگم‌های صلب، ستون‌های خمشی و هسته بتنی خارج از مرکز که سبب ایجاد مودهای مرکب انتقالی–پیچشی می‌شود.',
    captionEn: 'Architectural cutaway highlighting rigid floor diaphragms, moment columns, and an eccentric concrete core producing coupled lateral–torsional vibration modes.',
    altFa: 'ماکت مهندسی پنج‌طبقه با هسته بتنی خارج از مرکز و خطوط شکل مود ارتعاشی',
    altEn: 'Five-story structural engineering cutaway model with eccentric concrete shear core and illuminated modal guide curves',
    calloutsFa: ['خروج از مرکزیت e میان مرکز جرم (CM) و مرکز سختی (CR)', 'مود اول هم‌فاز در ارتفاع؛ مودهای بالاتر با نقاط عطف', 'ضرورت ترکیب مودال CQC هنگام نزدیکی فرکانس‌های جانبی و پیچشی'],
    calloutsEn: ['Eccentricity e between Center of Mass (CM) and Rigidity (CR)', 'Fundamental mode in-phase; higher modes exhibit nodal points', 'CQC modal combination required for closely spaced torsional modes'],
  },
  isolation: {
    src: CHOPRA_ARTWORK.dampersIsolation,
    titleFa: 'برش دقیق جداساز لرزه‌ای هسته‌سربی (LRB)، آونگ اصطکاکی (FPS) و میراگر ویسکوز',
    titleEn: 'Macro Cutaway: Lead–Rubber Bearing (LRB), Friction Pendulum (FPS) & Viscous Damper',
    captionFa: 'جداکردن روسازه از حرکات شدید زمین با افزایش دوره تناوب به ۲ تا ۳.۵ ثانیه و استهلاک متمرکز انرژی در هسته سربی و میراگرهای هیدرولیکی تراز پایه.',
    captionEn: 'Decoupling the superstructure by lengthening the fundamental period to 2–3.5 s while concentrating hysteretic and viscous energy dissipation at the isolation plane.',
    altFa: 'برش مهندسی جداساز الاستومری هسته‌سربی در کنار تکیه‌گاه آونگ اصطکاکی و میراگر هیدرولیکی',
    altEn: 'Isometric macro cutaway of laminated lead-rubber bearing with steel shims and lead core alongside a friction pendulum bearing and hydraulic damper',
    calloutsFa: ['لایه‌های متناوب لاستیک نئوپرن و ورق‌های فولادی در جداساز LRB', 'هسته سربی مرکزی برای تأمین میرایی هیسترتیک و سختی اولیه باد', 'سطح کروی صیقلی FPS با دوره تناوب مستقل از جرم روسازه'],
    calloutsEn: ['Alternating elastomeric rubber and steel shim layers in LRB', 'Central lead core supplying hysteretic damping and wind rigidity', 'Concave stainless FPS surface yielding mass-independent period'],
  },
  femTower: {
    src: CHOPRA_ARTWORK.femContinuousTower,
    titleFa: 'برج بتنی پیوسته و مش سه‌بعدی اجزای محدود (Continuous & FEM Dynamics)',
    titleEn: 'Tapered Continuous Concrete Tower & 3D Finite-Element Modal Mesh',
    captionFa: 'گذار از سیستم‌های با جرم و سختی گسترده پیوسته (معادله دیفرانسیل جزئی اویلر–برنولی) به گسسته‌سازی اجزای محدود با ماتریس جرم سازگار (Consistent Mass).',
    captionEn: 'Bridging distributed-parameter PDE mechanics (Euler–Bernoulli beam) with finite-element discretization using Hermitian shape functions and consistent mass matrices.',
    altFa: 'برج بتنی طره‌ای پیوسته با گذار به شبکه مش اجزای محدود در حالت خمش مودال',
    altEn: 'Tapered cantilever concrete tower transitioning into an illuminated cyan and gold 3D finite-element structural mesh',
    calloutsFa: ['سیستم پیوسته دارای بی‌نهایت فرکانس و شکل مود طبیعی است', 'ماتریس جرم سازگار (Consistent) همواره کران بالای دقیق ارائه می‌دهد', 'تمرکز انحنا و لنگر خمشی بیشینه در پای برج طره‌ای'],
    calloutsEn: ['Continuous system possesses infinitely many natural modes', 'Consistent mass matrix guarantees monotonic upper-bound convergence', 'Maximum flexural curvature and bending moment concentrate at the fixed base'],
  },
  pushover: {
    src: CHOPRA_ARTWORK.pushoverFftStudio,
    titleFa: 'مکانیزم تشکیل مفاصل پلاستیک در تحلیل بارافزون (Pushover / MPA) و تحلیل طیفی',
    titleEn: 'Plastic Hinge Formation Mechanism in Nonlinear Pushover (MPA) & Spectral Analysis',
    captionFa: 'تشکیل کنترل‌شده مفاصل پلاستیک در انتهای تیرها و پای ستون‌ها (مفهوم تیر ضعیف–ستون قوی) برای تبدیل انرژی زلزله به تغییرشکل شکل‌پذیر پایدار.',
    captionEn: 'Controlled plastic hinge formation at beam ends and column bases (strong-column/weak-beam mechanism) providing ductile seismic energy dissipation.',
    altFa: 'قاب خمشی فولادی شش‌طبقه تحت بار جانبی بارافزون با مفاصل پلاستیک درخشان در گره‌ها',
    altEn: 'Six-story steel moment-resisting frame under lateral pushover showing glowing amber plastic hinge zones at beam-column joints and column bases',
    calloutsFa: ['مفاصل پلاستیک درخشان در دهانه تیرها و پای ستون‌های طبقه اول', 'توزیع غیرخطی دریفت با پیشرفت تسلیم و کاهش سختی مماسی', 'تعیین نقطه عملکرد از تقاطع منحنی ظرفیت و طیف تقاضای ADRS'],
    calloutsEn: ['Illuminated plastic hinges at beam ends and ground-story bases', 'Drift concentration evolves as tangent stiffness softens', 'Performance point located at ADRS capacity–demand intersection'],
  },
};

export const CHOPRA_MULTIMEDIA_CATALOG: Record<string, ChopraMultimediaConfig> = {
  f7_ch01: {
    lessonId: 'f7_ch01',
    chapterBadgeFa: 'فصل ۱ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 1',
    scenarioId: 'sdof_free_eq',
    labTitleFa: 'آزمایشگاه معادله حرکت، اینرسی و نیروی زلزله مؤثر (SDOF)',
    labTitleEn: 'Equation of Motion, Inertial Balance & Effective Earthquake Force Lab',
    labSubtitleFa: 'مدل سه‌بعدی قاب یک‌طبقه را بچرخانید و تعادل نیروهای اینرسی، میرایی و الاستیک را زنده مشاهده کنید.',
    labSubtitleEn: 'Orbit the 3D one-story portal frame and inspect live equilibrium among inertial, damping, and restoring forces.',
    defaultParams: { Tn: 0.85, zeta: 0.05, u0: 6.0, v0: 0 },
    controls: [SLIDERS.Tn, SLIDERS.zeta, SLIDERS.u0],
    presets: [
      { id: 'stiff', labelFa: 'سازه صلب (Tn=0.35s)', labelEn: 'Stiff Frame (0.35s)', patch: { Tn: 0.35, zeta: 0.05, u0: 4.5 } },
      { id: 'med', labelFa: 'قاب متعارف (Tn=0.85s)', labelEn: 'Standard Frame (0.85s)', patch: { Tn: 0.85, zeta: 0.05, u0: 6.0 } },
      { id: 'flex', labelFa: 'قاب نرم (Tn=2.0s)', labelEn: 'Flexible Frame (2.0s)', patch: { Tn: 2.0, zeta: 0.03, u0: 9.0 } },
    ],
    challengeFa: 'دوره تناوب Tn را دو برابر کنید: ببینید فرکانس طبیعی ωn چگونه نصف و نوسان قاب سه‌بعدی چگونه آهسته‌تر می‌شود.',
    challengeEn: 'Double the natural period Tn and observe how ωn halves while the 3D frame oscillates at half the pace.',
    primaryPlate: {
      src: CHOPRA_ARTWORK.ch01Idealization,
      titleFa: 'ایده‌آل‌سازی سازه‌های واقعی (سوله و برج آب) به مدل جرم–فنر–میراگر SDOF (فصل ۱)',
      titleEn: 'Idealizing Real Structures (Portal Frame & Water Tower) to SDOF Model (Ch. 1)',
      captionFa: 'نگاشت دقیق قاب یک‌طبقه و برج مخزن آب هوایی به سیستم تک‌درجه آزادی با جرم متمرکز m، فنر معادل k و میراگر ویسکوز c.',
      captionEn: 'Direct structural mapping from one-story frame and elevated water tank to lumped mass m, equivalent spring k, and viscous dashpot c.',
      altFa: 'نگاره اختصاصی ایده‌آل‌سازی قاب یک‌طبقه و برج آب به سیستم جرم فنر میراگر چوپرا فصل ۱',
      altEn: 'Bespoke studio visualization comparing one-story portal frame and elevated water tower with equivalent mass-spring-damper model',
      calloutsFa: ['تمرکز جرم سقف و مخزن در تراز فوقانی', 'سختی خمشی ستون‌ها معادل فنر خطی بدون جرم', 'اتلاف انرژی در قالب میراگر ویسکوز معادل c u̇'],
      calloutsEn: ['Mass lumped at roof and tank elevation', 'Column bending modeled as linear spring ku', 'Energy dissipation captured by viscous dashpot c u̇'],
    },
    secondaryPlate: {
      src: CHOPRA_ARTWORK.ch01EarthquakePeff,
      titleFa: 'تحریک زلزله روی میز لرزه، دریفت نسبی u(t) و نیروی زلزله مؤثر p_eff = −mü_g (بخش ۱.۷)',
      titleEn: 'Shake-Table Earthquake Excitation, Relative Drift u(t) & Effective Force p_eff = −mü_g (Sec. 1.7)',
      captionFa: 'تمایز حرکت زمین u_g، جابه‌جایی نسبی u و جابه‌جایی کل u^t در قاب یک‌طبقه روی میز لرزه هیدرولیک.',
      captionEn: 'Distinguishing ground motion u_g, relative column drift u, and total displacement u^t on a hydraulic seismic shake table.',
      altFa: 'قاب فولادی یک‌طبقه روی میز لرزه هیدرولیک تحت تحریک افقی زلزله در فصل اول چوپرا',
      altEn: 'One-story steel portal frame undergoing horizontal seismic shake-table excitation showing relative column curvature',
      calloutsFa: ['اینرسی سقف تابع شتاب کل ü^t = ü + ü_g', 'نیروی داخلی ستون‌ها فقط تابع تغییرشکل نسبی u', 'نیروی زلزله مؤثر معادل p_eff(t) = −m ü_g(t)'],
      calloutsEn: ['Inertia depends on total acceleration ü^t = ü + ü_g', 'Column internal forces depend only on relative drift u', 'Equivalent seismic force p_eff(t) = −m ü_g(t)'],
    },
  },

  f7_ch02: {
    lessonId: 'f7_ch02',
    chapterBadgeFa: 'فصل ۲ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 2',
    scenarioId: 'sdof_free_eq',
    labTitleFa: 'شبیه‌ساز ارتعاش آزاد میرا، کاهش لگاریتمی (δ) و صفحه فاز',
    labTitleEn: 'Damped Free Vibration, Logarithmic Decrement & Phase Plane Lab',
    labSubtitleFa: 'گذار از سیستم نامیرا به زیربحرانی، بحرانی (ζ=1) و فوق‌بحرانی را هم‌زمان در مدل 3D و نمودار صفحه فاز ببینید.',
    labSubtitleEn: 'Sweep damping from undamped through underdamped to critical (ζ=1) and watch both the 3D oscillator and spiral phase portrait.',
    defaultParams: { Tn: 1.0, zeta: 0.08, u0: 8.0, v0: 0 },
    controls: [SLIDERS.zetaWide, SLIDERS.Tn, SLIDERS.u0],
    presets: [
      { id: 'undamped', labelFa: 'نامیرا (ζ=0%)', labelEn: 'Undamped (ζ=0)', patch: { zeta: 0.0, Tn: 1.0, u0: 7.0 } },
      { id: 'under', labelFa: 'میرایی سازه‌ای (ζ=5%)', labelEn: 'Structural (ζ=5%)', patch: { zeta: 0.05, Tn: 1.0, u0: 8.0 } },
      { id: 'crit', labelFa: 'میرایی بحرانی (ζ=100%)', labelEn: 'Critically Damped', patch: { zeta: 1.0, Tn: 1.0, u0: 8.0 } },
    ],
    challengeFa: 'میرایی ζ را به 1.00 برسانید: مشاهده کنید که نوسان کاملاً حذف شده و مسیر صفحه فاز بدون چرخش مستقیم به مبدأ می‌رسد.',
    challengeEn: 'Push ζ to 1.00 and verify that oscillation vanishes completely as the phase trajectory converges without crossing zero.',
    primaryPlate: PLATES.sdof,
    secondaryPlate: PLATES.isolation,
  },

  f7_ch03: {
    lessonId: 'f7_ch03',
    chapterBadgeFa: 'فصل ۳ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 3',
    scenarioId: 'sdof_harmonic_pulse',
    labTitleFa: 'آزمایشگاه تحریک هارمونیک، پدیده تشدید (Resonance) و ایزولاسیون ارتعاش',
    labTitleEn: 'Harmonic Excitation, Resonance & Vibration Isolation Transmissibility Lab',
    labSubtitleFa: 'نسبت فرکانس β = ω/ωn را از ناحیه شبه‌استاتیک تا تشدید (β=1) و ناحیه ایزولاسیون (β>√2) جابه‌جا کنید.',
    labSubtitleEn: 'Sweep β = ω/ωn across quasi-static, resonant (β=1), and isolation (β>√2) zones with live 3D shaking-table animation.',
    defaultParams: { Tn: 0.9, zeta: 0.05, beta: 0.98, pulseRatio: 0.5 },
    controls: [SLIDERS.beta, SLIDERS.zeta, SLIDERS.Tn],
    presets: [
      { id: 'res', labelFa: 'تشدید بحرانی (β=1.0)', labelEn: 'Critical Resonance', patch: { beta: 1.0, zeta: 0.04 } },
      { id: 'iso', labelFa: 'ایزولاسیون لرزش (β=2.2)', labelEn: 'Isolation (β=2.2)', patch: { beta: 2.2, zeta: 0.08 } },
      { id: 'halfp', labelFa: 'پهنای نیم‌توان (ζ=10%)', labelEn: 'Half-Power (ζ=10%)', patch: { beta: 1.0, zeta: 0.10 } },
    ],
    challengeFa: 'روی β=1.0 قرار بگیرید و سپس ζ را از 0.02 به 0.15 افزایش دهید تا ببینید میرایی چگونه پیک تشدید (1/2ζ) را مهار می‌کند.',
    challengeEn: 'Hold β=1.0 and raise ζ from 0.02 to 0.15 to watch the resonant peak 1/(2ζ) drop dramatically.',
    primaryPlate: PLATES.sdof,
    secondaryPlate: PLATES.isolation,
  },

  f7_ch04: {
    lessonId: 'f7_ch04',
    chapterBadgeFa: 'فصل ۴ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 4',
    scenarioId: 'sdof_harmonic_pulse',
    labTitleFa: 'شبیه‌ساز بارهای پالسی، ضربه‌ای و طیف ضربه (Shock Spectrum)',
    labTitleEn: 'Arbitrary Pulse Excitation, Duhamel Integral & Shock Spectrum Lab',
    labSubtitleFa: 'نسبت مدت پالس td/Tn را تغییر دهید و اثر شکل پالس (مستطیلی، نیم‌سینوسی، مثلثی) را بر بزرگنمایی Rd ببینید.',
    labSubtitleEn: 'Vary pulse duration td/Tn and compare dynamic amplification Rd across rectangular, half-sine, and triangular pulses.',
    defaultParams: { Tn: 1.0, zeta: 0.03, beta: 0.75, pulseRatio: 0.5, pulseType: 0 },
    controls: [SLIDERS.pulseRatio, SLIDERS.Tn, SLIDERS.zeta],
    presets: [
      { id: 'imp', labelFa: 'ناحیه ضربه‌ای (td/Tn=0.2)', labelEn: 'Impulsive (0.2)', patch: { pulseRatio: 0.2, pulseType: 0 } },
      { id: 'peak', labelFa: 'پیک نیم‌سینوسی (td/Tn=0.8)', labelEn: 'Half-Sine Peak (0.8)', patch: { pulseRatio: 0.8, pulseType: 0 } },
      { id: 'step', labelFa: 'پالس پله‌ای بلند (td/Tn=2.0)', labelEn: 'Long Step (2.0)', patch: { pulseRatio: 2.0, pulseType: 1 } },
    ],
    challengeFa: 'نسبت td/Tn را به زیر 0.25 بیاورید: توجه کنید در ناحیه ضربه‌ای، پاسخ بیشینه تقریباً مستقل از شکل پالس و فقط تابع مساحت ایمپالس است.',
    challengeEn: 'Lower td/Tn below 0.25 and notice how peak response becomes governed by pure impulse area rather than pulse shape.',
    primaryPlate: PLATES.sdof,
    secondaryPlate: PLATES.spectra,
  },

  f7_ch05: {
    lessonId: 'f7_ch05',
    chapterBadgeFa: 'فصل ۵ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 5',
    scenarioId: 'newmark_spectra_inelastic',
    labTitleFa: 'آزمایشگاه انتگرال‌گیری عددی نیومارک–بتا (Newmark-β) تحت شتاب‌نگاشت زلزله',
    labTitleEn: 'Step-by-Step Newmark-β Numerical Integration under Earthquake Motion',
    labSubtitleFa: 'پاسخ گام‌به‌گام قاب SDOF تحت رکورد زلزله مصنوعی را با حلگر نیومارک شتاب متوسط به صورت زنده اجرا کنید.',
    labSubtitleEn: 'Run a real-time Average Acceleration Newmark-β time-stepper under synthetic earthquake acceleration.',
    defaultParams: { Tn: 0.8, zeta: 0.05, Ry: 1.0, alpha: 0.05, pga: 0.35 },
    controls: [SLIDERS.Tn, SLIDERS.pga, SLIDERS.zeta],
    presets: [
      { id: 'el_lin', labelFa: 'پاسخ خطی (Ry=1)', labelEn: 'Linear Elastic (Ry=1)', patch: { Ry: 1.0, Tn: 0.8, pga: 0.35 } },
      { id: 'el_high', labelFa: 'زلزله شدید (0.6g)', labelEn: 'Strong Motion (0.6g)', patch: { Ry: 1.0, Tn: 0.55, pga: 0.60 } },
      { id: 'el_soft', labelFa: 'سازه نرم (Tn=1.8s)', labelEn: 'Flexible (1.8s)', patch: { Ry: 1.0, Tn: 1.8, pga: 0.35 } },
    ],
    challengeFa: 'شتاب PGA را دو برابر کنید در حالی که Ry=1 ثابت است: ببینید بیشینه تغییرمکان الاستیک uo دقیقاً دو برابر می‌شود (خاصیت خطی).',
    challengeEn: 'Double PGA while keeping Ry=1 and verify that peak elastic displacement uo scales linearly by exactly 2×.',
    primaryPlate: PLATES.spectra,
    secondaryPlate: PLATES.sdof,
  },

  f7_ch06: {
    lessonId: 'f7_ch06',
    chapterBadgeFa: 'فصل ۶ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 6',
    scenarioId: 'newmark_spectra_inelastic',
    labTitleFa: 'آزمایشگاه طیف پاسخ زلزله (D–V–A) و طیف طراحی نیومارک–هال',
    labTitleEn: 'Earthquake Response Spectra (D–V–A) & Newmark–Hall Design Spectrum Lab',
    labSubtitleFa: 'با جابه‌جایی دوره تناوب Tn، نقطه کارکرد سازه را روی سه ناحیه شتاب‌حساس، سرعت‌حساس و تغییرمکان‌حساس طیف ببینید.',
    labSubtitleEn: 'Slide Tn across acceleration-, velocity-, and displacement-sensitive spectral bands and observe peak demand.',
    defaultParams: { Tn: 0.45, zeta: 0.05, Ry: 1.0, alpha: 0.05, pga: 0.40 },
    controls: [SLIDERS.Tn, SLIDERS.zeta, SLIDERS.pga],
    presets: [
      { id: 'acc_zone', labelFa: 'ناحیه شتاب‌حساس (0.3s)', labelEn: 'Accel-Sensitive (0.3s)', patch: { Tn: 0.30, zeta: 0.05, Ry: 1.0 } },
      { id: 'vel_zone', labelFa: 'ناحیه سرعت‌حساس (1.0s)', labelEn: 'Velocity-Sensitive (1.0s)', patch: { Tn: 1.0, zeta: 0.05, Ry: 1.0 } },
      { id: 'disp_zone', labelFa: 'ناحیه تغییرمکان‌حساس (2.4s)', labelEn: 'Disp-Sensitive (2.4s)', patch: { Tn: 2.4, zeta: 0.05, Ry: 1.0 } },
    ],
    challengeFa: 'در دوره تناوب Tn=0.4s، میرایی ζ را از 2% به 15% افزایش دهید و کاهش چشمگیر شتاب طیفی Sa را در نمودار طیف ببینید.',
    challengeEn: 'At Tn=0.4s, raise damping ζ from 2% to 15% and measure the spectral plateau reduction on the Sa(Tn) curve.',
    primaryPlate: PLATES.spectra,
    secondaryPlate: PLATES.sdof,
  },

  f7_ch07: {
    lessonId: 'f7_ch07',
    chapterBadgeFa: 'فصل ۷ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 7',
    scenarioId: 'newmark_spectra_inelastic',
    labTitleFa: 'آزمایشگاه سیستم‌های غیرالاستیک، حلقه هیسترزیس و قاعده تغییرمکان برابر (Ry–μ–Tn)',
    labTitleEn: 'Inelastic Elastoplastic Hysteresis Loop & Equal-Displacement Rule Lab',
    labSubtitleFa: 'تسلیم ستون‌های قاب سه‌بعدی (مفاصل پلاستیک درخشان) و باز شدن حلقه هیسترزیس را هنگام افزایش Ry ببینید.',
    labSubtitleEn: 'Watch plastic hinges glow on the 3D frame and see the elastoplastic hysteresis loop widen as strength reduction Ry increases.',
    defaultParams: { Tn: 1.1, zeta: 0.05, Ry: 4.0, alpha: 0.05, pga: 0.45 },
    controls: [SLIDERS.Ry, SLIDERS.Tn, SLIDERS.alpha, SLIDERS.pga],
    presets: [
      { id: 'eq_disp', labelFa: 'قانون تغییرمکان برابر (Tn=1.2s)', labelEn: 'Equal Disp. (Tn=1.2s)', patch: { Tn: 1.2, Ry: 4.0, alpha: 0.05 } },
      { id: 'short_t', labelFa: 'سازه کوتاه‌دوره (Tn=0.25s)', labelEn: 'Short Period (0.25s)', patch: { Tn: 0.25, Ry: 4.0, alpha: 0.02 } },
      { id: 'epp', labelFa: 'الاستوپلاستیک کامل (α=0)', labelEn: 'Pure EPP (α=0)', patch: { Tn: 0.9, Ry: 5.0, alpha: 0.0 } },
    ],
    challengeFa: 'نسبت um/uo را در Tn=1.2s و Tn=0.25s برای Ry=4 مقایسه کنید: چرا سازه‌های کوتاه‌دوره تقاضای شکل‌پذیری بسیار بزرگ‌تری دارند؟',
    challengeEn: 'Compare um/uo at Tn=1.2s vs. Tn=0.25s for Ry=4 to witness why short-period structures suffer amplified ductility demand.',
    primaryPlate: PLATES.pushover,
    secondaryPlate: PLATES.spectra,
  },

  f7_ch08: {
    lessonId: 'f7_ch08',
    chapterBadgeFa: 'فصل ۸ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 8',
    scenarioId: 'sdof_free_eq',
    labTitleFa: 'آزمایشگاه سیستم‌های تک‌درجه‌آزادی تعمیم‌یافته و خارج‌قسمت رایلی (Rayleigh)',
    labTitleEn: 'Generalized SDOF Systems & Rayleigh Quotient Natural Frequency Lab',
    labSubtitleFa: 'تحلیل سیستم‌های با جرم گسترده و برج‌ها با فرض یک تابع شکل ψ(x) و محاسبه جرم و سختی تعمیم‌یافته.',
    labSubtitleEn: 'Model distributed-mass frames and towers via an assumed shape function ψ(x) to estimate fundamental frequency.',
    defaultParams: { Tn: 1.25, zeta: 0.04, u0: 6.5, v0: 0 },
    controls: [SLIDERS.Tn, SLIDERS.zeta, SLIDERS.u0],
    presets: [
      { id: 'tower', labelFa: 'برج بتنی بلند (Tn=1.6s)', labelEn: 'Tall Tower (1.6s)', patch: { Tn: 1.6, zeta: 0.03, u0: 7.5 } },
      { id: 'rigid_bar', labelFa: 'مجموعه صلب–فنری (Tn=0.7s)', labelEn: 'Rigid-Bar System (0.7s)', patch: { Tn: 0.7, zeta: 0.05, u0: 5.0 } },
      { id: 'damped_g', labelFa: 'با میراگر موضعی (ζ=12%)', labelEn: 'Damped Generalized', patch: { Tn: 1.2, zeta: 0.12, u0: 6.5 } },
    ],
    challengeFa: 'توجه کنید که در روش رایلی، هر تابع شکل تقریبی ψ(x) که شرایط مرزی را ارضا کند همواره کران بالای فرکانس طبیعی ω1 را می‌دهد.',
    challengeEn: 'Recall Rayleigh’s theorem: any admissible shape ψ(x) always yields an upper bound on the exact fundamental frequency ω1.',
    primaryPlate: PLATES.femTower,
    secondaryPlate: PLATES.sdof,
  },

  f7_ch09: {
    lessonId: 'f7_ch09',
    chapterBadgeFa: 'فصل ۹ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 9',
    scenarioId: 'mdof_torsion_modes',
    labTitleFa: 'آزمایشگاه معادلات حرکت MDOF، چگالش استاتیکی و کوپلینگ پلان سه‌بعدی',
    labTitleEn: 'MDOF Equations of Motion, Static Condensation & 3D Plan Coupling Lab',
    labSubtitleFa: 'ساختمان سه‌بعدی چندطبقه را با درجات آزادی جانبی و پیچشی بررسی کنید و اثر خروج از مرکزیت e/r را ببینید.',
    labSubtitleEn: 'Explore the 3D multistory building model with lateral and torsional DOFs as plan eccentricity e/r varies.',
    defaultParams: { Tn: 0.9, zeta: 0.05, modeIdx: 1, eccRatio: 0.25, omegaRatio: 1.15 },
    controls: [SLIDERS.modeIdx, SLIDERS.eccRatio, SLIDERS.Tn],
    presets: [
      { id: 'sym', labelFa: 'پلان متقارن (e/r=0)', labelEn: 'Symmetric Plan (e/r=0)', patch: { eccRatio: 0.0, modeIdx: 1 } },
      { id: 'asym', labelFa: 'پلان نامتقارن (e/r=0.35)', labelEn: 'Unsymmetric (e/r=0.35)', patch: { eccRatio: 0.35, modeIdx: 1 } },
      { id: 'mode2', labelFa: 'ارتعاش در مود دوم', labelEn: 'Second Mode Shape', patch: { eccRatio: 0.20, modeIdx: 2 } },
    ],
    challengeFa: 'خروج از مرکزیت e/r را از 0 به 0.45 افزایش دهید و پیچش آنی دیافراگم‌های ساختمان سه‌بعدی را مشاهده کنید.',
    challengeEn: 'Raise eccentricity e/r from 0 to 0.45 and observe the immediate torsional twisting of the 3D floor diaphragms.',
    primaryPlate: PLATES.mdof,
    secondaryPlate: PLATES.pushover,
  },

  f7_ch10: {
    lessonId: 'f7_ch10',
    chapterBadgeFa: 'فصل ۱۰ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 10',
    scenarioId: 'mdof_torsion_modes',
    labTitleFa: 'آزمایشگاه ارتعاش آزاد MDOF، شکل مودهای متعامد و کوپلینگ پیچشی',
    labTitleEn: 'MDOF Free Vibration, Orthogonal Mode Shapes & Torsional Eigenmodes Lab',
    labSubtitleFa: 'بین مودهای ۱، ۲ و ۳ جابه‌جا شوید تا نقاط عطف، تعامد مودها و نسبت دوره‌های تناوب T1/T2/T3 را به صورت سه‌بعدی ببینید.',
    labSubtitleEn: 'Switch between Modes 1, 2, and 3 to inspect nodal points, orthogonality, and coupled lateral–torsional shapes in 3D.',
    defaultParams: { Tn: 1.0, zeta: 0.05, modeIdx: 2, eccRatio: 0.30, omegaRatio: 1.05 },
    controls: [SLIDERS.modeIdx, SLIDERS.eccRatio, SLIDERS.omegaRatio],
    presets: [
      { id: 'm1', labelFa: 'مود اول (هم‌فاز)', labelEn: 'Mode 1 (In-Phase)', patch: { modeIdx: 1, eccRatio: 0.1 } },
      { id: 'm2', labelFa: 'مود دوم (۱ نقطه عطف)', labelEn: 'Mode 2 (1 Node)', patch: { modeIdx: 2, eccRatio: 0.1 } },
      { id: 'm3', labelFa: 'مود سوم (۲ نقطه عطف)', labelEn: 'Mode 3 (2 Nodes)', patch: { modeIdx: 3, eccRatio: 0.1 } },
    ],
    challengeFa: 'نسبت فرکانس پیچشی Ω را نزدیک 1.0 بگذارید و e/r=0.3 تنظیم کنید: ببینید چگونه فرکانس‌های مود ۱ و ۲ به هم نزدیک می‌شوند.',
    challengeEn: 'Set Ω near 1.0 with e/r=0.3 and notice how the two coupled modal frequencies approach each other tightly.',
    primaryPlate: PLATES.mdof,
    secondaryPlate: PLATES.femTower,
  },

  f7_ch11: {
    lessonId: 'f7_ch11',
    chapterBadgeFa: 'فصل ۱۱ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 11',
    scenarioId: 'mdof_torsion_modes',
    labTitleFa: 'آزمایشگاه میرایی کلاسیک در سازه‌ها، منحنی رایلی (Rayleigh) و کافمن/کاگی',
    labTitleEn: 'Classical Damping, Rayleigh ζ(ω) Curve & Caughey Series Lab',
    labSubtitleFa: 'مجموع میرایی متناسب با جرم (a0/2ω) و متناسب با سختی (a1ω/2) را روی نمودار زنده بررسی کنید.',
    labSubtitleEn: 'Inspect how mass-proportional (a0/2ω) and stiffness-proportional (a1ω/2) terms combine to form Rayleigh damping.',
    defaultParams: { Tn: 0.85, zeta: 0.05, modeIdx: 1, eccRatio: 0.0, omegaRatio: 1.2 },
    controls: [SLIDERS.zeta, SLIDERS.Tn, SLIDERS.modeIdx],
    presets: [
      { id: 'z2', labelFa: 'قاب فولادی جوش (ζ=2%)', labelEn: 'Steel Frame (ζ=2%)', patch: { zeta: 0.02, Tn: 1.1 } },
      { id: 'z5', labelFa: 'سازه بتنی استاندارد (ζ=5%)', labelEn: 'RC Building (ζ=5%)', patch: { zeta: 0.05, Tn: 0.85 } },
      { id: 'z10', labelFa: 'میرایی بالا (ζ=10%)', labelEn: 'High Damping (ζ=10%)', patch: { zeta: 0.10, Tn: 0.7 } },
    ],
    challengeFa: 'روی نمودار میرایی رایلی دقت کنید: میرایی در مود میانی ω2 همواره کمی کمتر از ζ هدف، و در مودهای خیلی بالا بسیار بزرگ می‌شود.',
    challengeEn: 'Notice on the Rayleigh curve that intermediate mode ω2 sits slightly below target ζ, while very high modes become overdamped.',
    primaryPlate: PLATES.isolation,
    secondaryPlate: PLATES.mdof,
  },

  f7_ch12: {
    lessonId: 'f7_ch12',
    chapterBadgeFa: 'فصل ۱۲ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 12',
    scenarioId: 'mdof_torsion_modes',
    labTitleFa: 'آزمایشگاه تحلیل مودال پاسخ دینامیکی، میراگر جرمی تنظیم‌شده (TMD) و همپوشانی مودها',
    labTitleEn: 'Modal Dynamic Analysis, Superposition & Tuned Mass Damper (TMD) Lab',
    labSubtitleFa: 'سهم هر مود در جرم مؤثر (M*n/M) و پاسخ کل ساختمان چندطبقه را در فضای سه‌بعدی مقایسه کنید.',
    labSubtitleEn: 'Compare each mode’s effective modal mass participation M*n/M and its dynamic contribution in 3D.',
    defaultParams: { Tn: 1.0, zeta: 0.05, modeIdx: 1, eccRatio: 0.1, omegaRatio: 1.2, tmdMassRatio: 0.04 },
    controls: [SLIDERS.modeIdx, SLIDERS.Tn, SLIDERS.zeta],
    presets: [
      { id: 'm1_dom', labelFa: 'غلبه مود ۱ (88% جرم)', labelEn: 'Mode 1 Dominant', patch: { modeIdx: 1, Tn: 1.0 } },
      { id: 'm2_high', labelFa: 'سهم مود ۲ در برش بالا', labelEn: 'Mode 2 Higher Shear', patch: { modeIdx: 2, Tn: 1.4 } },
      { id: 'm3_whip', labelFa: 'مود ۳ و تنش‌های موضعی', labelEn: 'Mode 3 Local Effect', patch: { modeIdx: 3, Tn: 1.8 } },
    ],
    challengeFa: 'ببینید که در ساختمان سه‌طبقه یکنواخت، مود اول به تنهایی حدود ۹۱٪ کل جرم سازه را جذب می‌کند.',
    challengeEn: 'Check the effective modal mass readout: Mode 1 alone captures ~91% of the total mass of a uniform 3-story shear building.',
    primaryPlate: PLATES.mdof,
    secondaryPlate: PLATES.isolation,
  },

  f7_ch13: {
    lessonId: 'f7_ch13',
    chapterBadgeFa: 'فصل ۱۳ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 13',
    scenarioId: 'mdof_torsion_modes',
    labTitleFa: 'آزمایشگاه تحلیل طیفی (RSA)، ترکیب مودال SRSS در برابر CQC و پلان نامتقارن',
    labTitleEn: 'Response Spectrum Analysis (RSA): SRSS vs. CQC Modal Combination Lab',
    labSubtitleFa: 'ضریب همبستگی مودال CQC (ρij) را هنگام نزدیک‌شدن فرکانس‌های جانبی و پیچشی به صورت زنده بررسی کنید.',
    labSubtitleEn: 'Watch the CQC cross-modal correlation coefficient ρij surge when lateral and torsional frequencies cluster together.',
    defaultParams: { Tn: 0.95, zeta: 0.05, modeIdx: 1, eccRatio: 0.25, omegaRatio: 1.02 },
    controls: [SLIDERS.omegaRatio, SLIDERS.eccRatio, SLIDERS.zeta],
    presets: [
      { id: 'well_sep', labelFa: 'مودهای جدا (SRSS معتبر)', labelEn: 'Well-Separated (SRSS OK)', patch: { omegaRatio: 1.65, eccRatio: 0.15, zeta: 0.05 } },
      { id: 'close_cqc', labelFa: 'مودهای نزدیک (ضرورت CQC)', labelEn: 'Closely Spaced (Need CQC)', patch: { omegaRatio: 1.02, eccRatio: 0.20, zeta: 0.05 } },
      { id: 'high_damp', labelFa: 'میرایی بالا (ρ₁₂ بزرگ)', labelEn: 'Higher Damping', patch: { omegaRatio: 1.08, eccRatio: 0.25, zeta: 0.12 } },
    ],
    challengeFa: 'نسبت Ω را روی 1.02 بگذارید: ببینید ضریب همبستگی CQC از 0.02 به بیش از 0.50 می‌رسد؛ جایی که SRSS خطای شدید دارد.',
    challengeEn: 'Set Ω near 1.02 and watch CQC correlation ρ12 jump above 0.50 — demonstrating why SRSS fails for closely spaced modes.',
    primaryPlate: PLATES.mdof,
    secondaryPlate: PLATES.spectra,
  },

  f7_ch14: {
    lessonId: 'f7_ch14',
    chapterBadgeFa: 'فصل ۱۴ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 14',
    scenarioId: 'nonclassical_state_space',
    labTitleFa: 'آزمایشگاه میرایی غیرکلاسیک، فضای حالت (2N) و امواج پیش‌رونده با اختلاف فاز',
    labTitleEn: 'Nonclassical Damping, 2N State-Space Eigenvalues & Traveling-Wave Phase Lag Lab',
    labSubtitleFa: 'با افزودن میراگر هیدرولیکی متمرکز در طبقه اول، تبدیل موج ایستا به موج پیش‌رونده و حرکت قطب‌های مختلط را ببینید.',
    labSubtitleEn: 'Add a localized viscous damper at Story 1 to turn standing modes into phase-lagged traveling waves on the 3D frame and Argand plane.',
    defaultParams: { Tn: 0.85, zeta: 0.03, damperStory1: 0.28 },
    controls: [SLIDERS.damperStory1, SLIDERS.Tn, SLIDERS.zeta],
    presets: [
      { id: 'classical', labelFa: 'کلاسیک بدون میراگر موضعی', labelEn: 'Classical (No Extra Damper)', patch: { damperStory1: 0.0, zeta: 0.04 } },
      { id: 'mod_damper', labelFa: 'میراگر طبقه ۱ متوسط (24%)', labelEn: 'Moderate Story-1 Damper', patch: { damperStory1: 0.24, zeta: 0.03 } },
      { id: 'heavy_damper', labelFa: 'میراگر سنگین (اختلاف فاز شدید)', labelEn: 'Heavy Localized Damper', patch: { damperStory1: 0.42, zeta: 0.02 } },
    ],
    challengeFa: 'شدت میراگر طبقه ۱ را از 0 به 0.40 برسانید: ببینید طبقات دیگر هم‌زمان از صفر عبور نمی‌کنند (اختلاف فاز Δθ > 30°).',
    challengeEn: 'Increase Story-1 damper intensity from 0 to 0.40 and watch floors stop crossing zero simultaneously (Δθ > 30°).',
    primaryPlate: PLATES.isolation,
    secondaryPlate: PLATES.mdof,
  },

  f7_ch15: {
    lessonId: 'f7_ch15',
    chapterBadgeFa: 'فصل ۱۵ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 15',
    scenarioId: 'ritz_newmark_mdof',
    labTitleFa: 'آزمایشگاه کاهش درجات آزادی، بردارهای ریتز وابسته به بار (LDR) و چگالش گویان',
    labTitleEn: 'DOF Reduction, Load-Dependent Ritz (LDR) Vectors & Static Condensation Lab',
    labSubtitleFa: 'سرعت خارق‌العاده بردارهای LDR را در جذب جرم مؤثر زلزله در مقایسه با مودهای ویژه کلاسیک بررسی کنید.',
    labSubtitleEn: 'Compare how rapidly Load-Dependent Ritz (LDR) vectors capture effective seismic mass versus classical eigenmodes.',
    defaultParams: { Tn: 1.0, ritzCount: 2, dtRatio: 0.12 },
    controls: [SLIDERS.ritzCount, SLIDERS.Tn, SLIDERS.dtRatio],
    presets: [
      { id: 'j1', labelFa: '۱ بردار ریتز (88% جرم)', labelEn: '1 Ritz Vector (88%)', patch: { ritzCount: 1 } },
      { id: 'j2', labelFa: '۲ بردار ریتز (97.6% جرم!)', labelEn: '2 Ritz Vectors (97.6%!)', patch: { ritzCount: 2 } },
      { id: 'j3', labelFa: '۳ بردار ریتز (99.6% جرم)', labelEn: '3 Ritz Vectors (99.6%)', patch: { ritzCount: 3 } },
    ],
    challengeFa: 'با انتخاب تنها J=2 بردار ریتز، ببینید بیش از ۹۷.۶٪ جرم مؤثر جذب می‌شود؛ معادل دقت ۴ مود ویژه کلاسیک!',
    challengeEn: 'Select just J=2 Ritz vectors and verify 97.6% mass capture — rivaling 4 full classical eigenmodes.',
    primaryPlate: PLATES.mdof,
    secondaryPlate: PLATES.femTower,
  },

  f7_ch16: {
    lessonId: 'f7_ch16',
    chapterBadgeFa: 'فصل ۱۶ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 16',
    scenarioId: 'ritz_newmark_mdof',
    labTitleFa: 'آزمایشگاه پایداری عددی MDOF: تفاضل مرکزی صریح در برابر نیومارک–رافسون ضمنی',
    labTitleEn: 'MDOF Numerical Stability: Explicit Central Difference vs. Implicit Newmark',
    labSubtitleFa: 'نسبت گام زمانی Δt/TN را از حد بحرانی 1/π = 0.318 عبور دهید و واگرایی صریح در برابر پایداری مطلق ضمنی را ببینید.',
    labSubtitleEn: 'Push Δt/TN past the critical threshold 1/π = 0.318 to contrast explicit blow-up against implicit unconditional stability.',
    defaultParams: { Tn: 0.9, dtRatio: 0.22, ritzCount: 2 },
    controls: [SLIDERS.dtRatio, SLIDERS.Tn, SLIDERS.ritzCount],
    presets: [
      { id: 'accurate', labelFa: 'گام دقیق (Δt/T=0.08)', labelEn: 'Accurate Step (0.08)', patch: { dtRatio: 0.08 } },
      { id: 'border', labelFa: 'مرز پایداری صریح (0.31)', labelEn: 'Stability Limit (0.31)', patch: { dtRatio: 0.31 } },
      { id: 'blowup', labelFa: 'واگرایی صریح (Δt/T=0.38!)', labelEn: 'Explicit Blow-Up (0.38!)', patch: { dtRatio: 0.38 } },
    ],
    challengeFa: 'اسلایدر Δt/TN را از 0.31 به 0.36 ببرید: تفاضل مرکزی فوراً ناپایدار (واگرا) می‌شود اما نیومارک شتاب متوسط پایدار می‌ماند.',
    challengeEn: 'Cross Δt/TN from 0.31 to 0.36: Central Difference diverges immediately while Average Acceleration Newmark stays bounded.',
    primaryPlate: PLATES.femTower,
    secondaryPlate: PLATES.pushover,
  },

  f7_ch17: {
    lessonId: 'f7_ch17',
    chapterBadgeFa: 'فصل ۱۷ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 17',
    scenarioId: 'continuous_fem_tower',
    labTitleFa: 'آزمایشگاه سیستم‌های با جرم و سختی گسترده پیوسته (تیر طره‌ای و برج بلند)',
    labTitleEn: 'Distributed-Parameter Continuous Systems (Euler–Bernoulli Cantilever Tower)',
    labSubtitleFa: 'ارتعاش سه‌بعدی برج طره‌ای پیوسته را در مودهای ۱، ۲ و ۳ با ریشه‌های دقیق βnL = 1.875, 4.694, 7.855 تماشا کنید.',
    labSubtitleEn: 'Animate the 3D continuous cantilever tower across exact analytical Modes 1, 2, and 3 (βnL = 1.875, 4.694, 7.855).',
    defaultParams: { beamMode: 1, femElements: 4, Tn: 1.2 },
    controls: [SLIDERS.beamMode, SLIDERS.Tn, SLIDERS.femElements],
    presets: [
      { id: 'c_m1', labelFa: 'مود اول (ω₁ پایه)', labelEn: 'Mode 1 (Fundamental)', patch: { beamMode: 1 } },
      { id: 'c_m2', labelFa: 'مود دوم (ω₂ = 6.27 ω₁)', labelEn: 'Mode 2 (6.27× ω₁)', patch: { beamMode: 2 } },
      { id: 'c_m3', labelFa: 'مود سوم (ω₃ = 17.55 ω₁)', labelEn: 'Mode 3 (17.55× ω₁)', patch: { beamMode: 3 } },
    ],
    challengeFa: 'به مود ۲ بروید: مشاهده کنید که فرکانس دوم تیر خمشی پیوسته ۶.۲۷ برابر فرکانس اول است (برخلاف ۳ برابر در ساختمان برشی!).',
    challengeEn: 'Switch to Mode 2 and note ω2 = 6.27·ω1 for a flexural cantilever — far wider spacing than a shear building’s 3× ratio.',
    primaryPlate: PLATES.femTower,
    secondaryPlate: PLATES.mdof,
  },

  f7_ch18: {
    lessonId: 'f7_ch18',
    chapterBadgeFa: 'فصل ۱۸ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 18',
    scenarioId: 'continuous_fem_tower',
    labTitleFa: 'آزمایشگاه اجزای محدود دینامیکی (FEM): ماتریس جرم سازگار در برابر متمرکز',
    labTitleEn: 'Dynamic Finite Element Method (FEM): Consistent vs. Lumped Mass Convergence',
    labSubtitleFa: 'تعداد المان‌های تیر (Ne) را از ۱ تا ۸ تغییر دهید و همگرایی فوق‌سریع جرم سازگار را روی نمودار مقایسه کنید.',
    labSubtitleEn: 'Refine mesh elements Ne from 1 to 8 and compare monotonic upper-bound Consistent Mass convergence against Lumped Mass.',
    defaultParams: { beamMode: 1, femElements: 2, Tn: 1.0 },
    controls: [SLIDERS.femElements, SLIDERS.beamMode, SLIDERS.Tn],
    presets: [
      { id: 'n1', labelFa: '۱ المان (جرم سازگار فقط 0.48% خطا!)', labelEn: '1 Element (0.48% Cons. Err!)', patch: { femElements: 1, beamMode: 1 } },
      { id: 'n2', labelFa: '۲ المان (مقایسه مود ۲)', labelEn: '2 Elements (Mode 2)', patch: { femElements: 2, beamMode: 2 } },
      { id: 'n8', labelFa: 'مش ریز ۸ المان', labelEn: 'Refined 8-Element Mesh', patch: { femElements: 8, beamMode: 2 } },
    ],
    challengeFa: 'روی Ne=1 و مود ۱ قرار بگیرید: جرم سازگار تنها 0.48% خطا دارد در حالی که جرم متمرکز حدود 30% خطا ایجاد می‌کند!',
    challengeEn: 'At Ne=1 (Mode 1), Consistent Mass achieves 0.48% accuracy while Lumped Mass errs by over 30%.',
    primaryPlate: PLATES.femTower,
    secondaryPlate: PLATES.pushover,
  },

  f7_ch19: {
    lessonId: 'f7_ch19',
    chapterBadgeFa: 'فصل ۱۹ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 19',
    scenarioId: 'elastic_inelastic_mpa',
    labTitleFa: 'آزمایشگاه پاسخ الاستیک ساختمان‌ها، نسبت سختی ρ و اثر شلاقی مودهای بالاتر',
    labTitleEn: 'Elastic Building Response, Stiffness Ratio ρ & Higher-Mode Whiplash Lab',
    labSubtitleFa: 'پارامتر ρ چوپرا را از دیوار خمشی (ρ=0) تا قاب برشی (ρ=5) تغییر دهید و توزیع ارتفاعی دریفت را زنده ببینید.',
    labSubtitleEn: 'Sweep Chopra’s beam-to-column stiffness parameter ρ from flexural wall (0) to shear frame (5) and inspect heightwise drift.',
    defaultParams: { rho: 0.15, Tn: 1.8, targetDrift: 1.2, pga: 0.35 },
    controls: [SLIDERS.rho, SLIDERS.Tn, SLIDERS.targetDrift],
    presets: [
      { id: 'wall', labelFa: 'دیوار برشی خمشی (ρ=0)', labelEn: 'Flexural Wall (ρ=0)', patch: { rho: 0.0, Tn: 1.5, targetDrift: 1.1 } },
      { id: 'frame', labelFa: 'قاب خمشی واقعی (ρ=0.125)', labelEn: 'Moment Frame (ρ=0.125)', patch: { rho: 0.125, Tn: 1.8, targetDrift: 1.2 } },
      { id: 'shear', labelFa: 'ساختمان برشی ایده‌آل (ρ=5)', labelEn: 'Shear Building (ρ=5)', patch: { rho: 5.0, Tn: 1.2, targetDrift: 1.2 } },
    ],
    challengeFa: 'دوره تناوب Tn را به 2.4s ببرید و ρ=0 انتخاب کنید: اثر شلاقی (Whiplash) دریفت طبقات بالایی را روی پروفیل ببینید.',
    challengeEn: 'Set Tn=2.4s with ρ=0 to trigger upper-story higher-mode whiplash on the heightwise drift profile.',
    primaryPlate: PLATES.mdof,
    secondaryPlate: PLATES.pushover,
  },

  f7_ch20: {
    lessonId: 'f7_ch20',
    chapterBadgeFa: 'فصل ۲۰ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 20',
    scenarioId: 'elastic_inelastic_mpa',
    labTitleFa: 'آزمایشگاه تحلیل تاریخچه زمانی غیرخطی (NRHA) و بارافزون مودال (MPA)',
    labTitleEn: 'Nonlinear Response History (NRHA) & Modal Pushover Analysis (MPA) Lab',
    labSubtitleFa: 'دریفت هدف بام را افزایش دهید تا تشکیل تدریجی مفاصل پلاستیک درخشان روی طبقات مدل سه‌بعدی فعال شود.',
    labSubtitleEn: 'Push the roof drift slider higher to watch plastic hinges ignite across stories of the 3D frame and trace the ADRS curve.',
    defaultParams: { rho: 0.25, Tn: 1.4, targetDrift: 2.2, pga: 0.45 },
    controls: [SLIDERS.targetDrift, SLIDERS.rho, SLIDERS.pga],
    presets: [
      { id: 'io', labelFa: 'استفاده بی‌وقفه (IO — 0.7%)', labelEn: 'Immediate Occupancy (0.7%)', patch: { targetDrift: 0.7, rho: 0.25 } },
      { id: 'ls', labelFa: 'ایمنی جانی (LS — 1.8%)', labelEn: 'Life Safety (1.8%)', patch: { targetDrift: 1.8, rho: 0.25 } },
      { id: 'cp', labelFa: 'آستانه فروریزش (CP — 3.2%)', labelEn: 'Collapse Prevention (3.2%)', patch: { targetDrift: 3.2, rho: 0.15 } },
    ],
    challengeFa: 'دریفت بام را از 0.6% به 2.8% افزایش دهید و گسترش مفاصل پلاستیک درخشان را در مدل 3D و نقطه عملکرد ADRS دنبال کنید.',
    challengeEn: 'Increase roof drift from 0.6% to 2.8% and track plastic hinge propagation in 3D alongside the ADRS performance point.',
    primaryPlate: PLATES.pushover,
    secondaryPlate: PLATES.mdof,
  },

  f7_ch21: {
    lessonId: 'f7_ch21',
    chapterBadgeFa: 'فصل ۲۱ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 21',
    scenarioId: 'base_isolation_3d',
    labTitleFa: 'آزمایشگاه جداسازی لرزه‌ای پایه (LRB / FPS) — مقایسه زنده با سازه پایه‌ثابت',
    labTitleEn: 'Seismic Base Isolation (LRB / FPS) — Live Side-by-Side Fixed-Base Comparison',
    labSubtitleFa: 'در نمای سه‌بعدی، حرکت تقریباً صلب ساختمان جداسازی‌شده را در کنار لرزش شدید ساختمان پایه‌ثابت همسان مقایسه کنید!',
    labSubtitleEn: 'Watch the base-isolated 3D building glide nearly rigidly on bearings right beside an identical violently swaying fixed-base twin!',
    defaultParams: { Tn: 0.55, Tb: 2.6, zetaB: 0.16, pga: 0.45 },
    controls: [SLIDERS.Tb, SLIDERS.zetaB, SLIDERS.Tn, SLIDERS.pga],
    presets: [
      { id: 'lrb_std', labelFa: 'جداساز LRB متعارف (Tb=2.5s)', labelEn: 'Standard LRB (Tb=2.5s)', patch: { Tb: 2.5, zetaB: 0.16, Tn: 0.50 } },
      { id: 'fps_long', labelFa: 'آونگ اصطکاکی بلند (Tb=3.4s)', labelEn: 'Long-Period FPS (3.4s)', patch: { Tb: 3.4, zetaB: 0.18, Tn: 0.50 } },
      { id: 'poor_iso', labelFa: 'سازه بلند (جداسازی نامناسب!)', labelEn: 'Tall Bldg (Poor Isolation)', patch: { Tb: 2.0, zetaB: 0.10, Tn: 1.4 } },
    ],
    challengeFa: 'نسبت Tb/Ts را بالای 4 نگه دارید و کاهش بالای 75% برش پایه را ببینید؛ سپس Ts را به 1.4s برسانید تا محدودیت جداسازی در برج‌های بلند آشکار شود.',
    challengeEn: 'Keep Tb/Ts > 4 for >75% base shear reduction, then raise Ts to 1.4s to reveal why tall flexible towers benefit far less.',
    primaryPlate: PLATES.isolation,
    secondaryPlate: PLATES.mdof,
  },

  f7_ch22: {
    lessonId: 'f7_ch22',
    chapterBadgeFa: 'فصل ۲۲ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 22',
    scenarioId: 'base_isolation_3d',
    labTitleFa: 'آزمایشگاه آیین‌نامه‌های زلزله جهان (IBC/ASCE 7، NBCC و Eurocode 8)',
    labTitleEn: 'International Building Codes Lab (ASCE 7 k-Exponent, NBCC Ft & Eurocode 8)',
    labSubtitleFa: 'توزیع ارتفاعی نیروی جانبی معادل استاتیکی (ELF) را در سه آیین‌نامه معتبر بین‌المللی بر حسب دوره تناوب مقایسه کنید.',
    labSubtitleEn: 'Compare Equivalent Lateral Force (ELF) heightwise profiles across ASCE 7, NBCC, and Eurocode 8 as period varies.',
    defaultParams: { Tn: 1.6, Tb: 2.5, zetaB: 0.15, pga: 0.40 },
    controls: [SLIDERS.Tn, SLIDERS.pga, SLIDERS.Tb],
    presets: [
      { id: 'short_c', labelFa: 'سازه کوتاه (k=1.0 خطی)', labelEn: 'Short Bldg (k=1.0 Linear)', patch: { Tn: 0.45 } },
      { id: 'mid_c', labelFa: 'سازه میانی (k=1.55)', labelEn: 'Mid-Rise (k=1.55)', patch: { Tn: 1.6 } },
      { id: 'tall_c', labelFa: 'سازه بلند (k=2.0 سهمی)', labelEn: 'Tall Bldg (k=2.0 Parabolic)', patch: { Tn: 2.6 } },
    ],
    challengeFa: 'دوره تناوب Tn را از 0.45s به 2.6s افزایش دهید و ببینید چگونه ASCE 7 (توان k=2) و NBCC (نیروی متمرکز Ft) نیروی بام را برای پوشش مودهای بالاتر افزایش می‌دهند.',
    challengeEn: 'Sweep Tn from 0.45s to 2.6s and observe ASCE 7 (k=2) and NBCC (top force Ft) shifting lateral force upward to cover higher modes.',
    primaryPlate: PLATES.mdof,
    secondaryPlate: PLATES.spectra,
  },

  f7_ch23: {
    lessonId: 'f7_ch23',
    chapterBadgeFa: 'فصل ۲۳ چوپرا',
    chapterBadgeEn: 'Chopra Ch. 23',
    scenarioId: 'elastic_inelastic_mpa',
    labTitleFa: 'آزمایشگاه ارزیابی و بهسازی لرزه‌ای (ATC-40 CSM و ASCE 41 DCM)',
    labTitleEn: 'Seismic Evaluation & Retrofit Lab: ATC-40 Capacity Spectrum & ASCE 41 DCM',
    labSubtitleFa: 'تقاطع منحنی ظرفیت بارافزون و طیف تقاضای زلزله در مختصات ADRS را برای یافتن نقطه عملکرد به صورت تعاملی بررسی کنید.',
    labSubtitleEn: 'Interact with the ADRS capacity–demand intersection to locate the target displacement and evaluate retrofit options.',
    defaultParams: { rho: 0.25, Tn: 1.1, targetDrift: 1.6, pga: 0.40 },
    controls: [SLIDERS.pga, SLIDERS.targetDrift, SLIDERS.rho],
    presets: [
      { id: 'dbe', labelFa: 'زلزله طرح (DBE — 0.40g)', labelEn: 'Design Basis EQ (0.40g)', patch: { pga: 0.40, targetDrift: 1.6 } },
      { id: 'mce', labelFa: 'زلزله بیشینه محتمل (MCE — 0.65g)', labelEn: 'Max Considered EQ (0.65g)', patch: { pga: 0.65, targetDrift: 2.7 } },
      { id: 'retro', labelFa: 'پس از مقاوم‌سازی با دیوار (ρ=0.05)', labelEn: 'Retrofitted Wall (ρ=0.05)', patch: { pga: 0.40, rho: 0.05, targetDrift: 0.9 } },
    ],
    challengeFa: 'شتاب تقاضا PGA را به 0.65g افزایش دهید: مشاهده کنید که تقاضای تغییرمکان Sd و تعداد طبقات دارای مفصل پلاستیک چگونه جهش می‌کند.',
    challengeEn: 'Raise PGA to 0.65g (MCE) and watch spectral demand Sd and plastic hinge count jump sharply on the ADRS plot.',
    primaryPlate: PLATES.pushover,
    secondaryPlate: PLATES.isolation,
  },

  f7_app_a: {
    lessonId: 'f7_app_a',
    chapterBadgeFa: 'پیوست A چوپرا',
    chapterBadgeEn: 'Chopra App. A',
    scenarioId: 'frequency_domain_fft',
    labTitleFa: 'آزمایشگاه حوزه فرکانس، تابع FRF و حذف خطای پیچش دوره‌ای FFT (Zero-Padding)',
    labTitleEn: 'Frequency-Domain FRF, Real DFT/FFT & Zero-Padding Wrap-Around Lab',
    labSubtitleFa: 'طول ناحیه سکوت (Tquiet/Tn) را از صفر افزایش دهید و محو شدن زنده خطای پیچش دوره‌ای DFT را مشاهده کنید!',
    labSubtitleEn: 'Drag the zero-padding quiet zone Tquiet/Tn from 0 upward and watch DFT periodic wrap-around error vanish in real time!',
    defaultParams: { Tn: 0.85, zeta: 0.05, zeroPadRatio: 0.4 },
    controls: [SLIDERS.zeroPadRatio, SLIDERS.zeta, SLIDERS.Tn],
    presets: [
      { id: 'no_pad', labelFa: 'بدون ناحیه سکوت (خطای شدید!)', labelEn: 'No Zero-Padding (Severe Err)', patch: { zeroPadRatio: 0.0, zeta: 0.04 } },
      { id: 'mid_pad', labelFa: 'ناحیه سکوت متوسط (1.2 Tn)', labelEn: 'Partial Pad (1.2 Tn)', patch: { zeroPadRatio: 1.2, zeta: 0.05 } },
      { id: 'clean_pad', labelFa: 'ناحیه سکوت استاندارد (3.0 Tn)', labelEn: 'Clean Zero-Pad (3.0 Tn)', patch: { zeroPadRatio: 3.0, zeta: 0.05 } },
    ],
    challengeFa: 'ناحیه سکوت را روی 0.0 بگذارید تا پاسخ غیرواقعی در t=0 را ببینید؛ سپس به 3.0 برسانید تا منحنی قرمز DFT دقیقاً روی پاسخ آبی بنشیند!',
    challengeEn: 'Set zero-padding to 0.0 to expose wrap-around error at t=0, then raise it to 3.0 until the red DFT curve locks onto the exact solution!',
    primaryPlate: PLATES.pushover,
    secondaryPlate: PLATES.spectra,
  },

  f7_app_b: {
    lessonId: 'f7_app_b',
    chapterBadgeFa: 'پیوست B چوپرا',
    chapterBadgeEn: 'Chopra App. B',
    scenarioId: 'sdof_free_eq',
    labTitleFa: 'مرکز تعاملی نمادهای استاندارد چوپرا، تبدیل واحدهای SI و پیوست‌های پنج‌گانه',
    labTitleEn: 'Interactive Chopra Notation, SI Units Consistency & Oscillator Sandbox',
    labSubtitleFa: 'ارتباط عددی دقیق میان دوره تناوب Tn (ثانیه)، فرکانس زاویه‌ای ωn (rad/s) و کاهش لگاریتمی δ را آزمایش کنید.',
    labSubtitleEn: 'Verify dimensional consistency across natural period Tn (s), circular frequency ωn (rad/s), and damping parameters.',
    defaultParams: { Tn: 1.0, zeta: 0.05, u0: 5.0, v0: 0 },
    controls: [SLIDERS.Tn, SLIDERS.zeta, SLIDERS.u0],
    presets: [
      { id: 'one_hz', labelFa: 'مرجع 1 Hz (Tn=1.0s, ωn=2π)', labelEn: '1 Hz Reference', patch: { Tn: 1.0, zeta: 0.05 } },
      { id: 'two_hz', labelFa: 'سازه 2 Hz (Tn=0.5s)', labelEn: '2 Hz Frame (0.5s)', patch: { Tn: 0.5, zeta: 0.05 } },
      { id: 'half_hz', labelFa: 'سازه 0.5 Hz (Tn=2.0s)', labelEn: '0.5 Hz Frame (2.0s)', patch: { Tn: 2.0, zeta: 0.05 } },
    ],
    challengeFa: 'روی Tn=1.0s بررسی کنید که ωn = 6.28 rad/s است و با تغییر ζ به 0.05، دوره میرا TD تقریباً با Tn برابر می‌ماند.',
    challengeEn: 'At Tn=1.0s, confirm ωn = 6.28 rad/s and observe how small damping (ζ=5%) barely alters the damped period TD.',
    primaryPlate: PLATES.sdof,
    secondaryPlate: PLATES.femTower,
  },

  f7_app_c: {
    lessonId: 'f7_app_c',
    chapterBadgeFa: 'پیوست C چوپرا',
    chapterBadgeEn: 'Chopra App. C',
    scenarioId: 'frequency_domain_fft',
    labTitleFa: 'آزمایشگاه جامع خودارزیابی مسائل کلیدی و مرجع یکپارچه فصول ۱ تا ۲۳',
    labTitleEn: 'Comprehensive Self-Assessment Verification & Cross-Chapter Dynamics Lab',
    labSubtitleFa: 'پاسخ حوزه زمان و حوزه فرکانس را در کنار معیارهای عددی کلیدی برای راستی‌آزمایی مسائل خودارزیابی آزمایش کنید.',
    labSubtitleEn: 'Cross-check time-domain and frequency-domain responses alongside key numerical benchmarks from Chapters 1–23.',
    defaultParams: { Tn: 1.0, zeta: 0.05, zeroPadRatio: 2.5 },
    controls: [SLIDERS.Tn, SLIDERS.zeta, SLIDERS.zeroPadRatio],
    presets: [
      { id: 'bench_a', labelFa: 'مسئله مرجع ۵٪ میرایی', labelEn: '5% Damping Benchmark', patch: { Tn: 1.0, zeta: 0.05, zeroPadRatio: 2.5 } },
      { id: 'bench_b', labelFa: 'تشدید با میرایی ۲٪ (پیک ۲۵×)', labelEn: '2% Resonance (25× Peak)', patch: { Tn: 0.6, zeta: 0.02, zeroPadRatio: 3.5 } },
      { id: 'bench_c', labelFa: 'پاسخ با میرایی ۱۵٪', labelEn: '15% High-Damping Case', patch: { Tn: 1.4, zeta: 0.15, zeroPadRatio: 1.5 } },
    ],
    challengeFa: 'فرمول پیک تشدید 1/(2ζ) را با تغییر ζ به 0.02 (پیک 25×) و 0.10 (پیک 5×) روی خروجی عددی راستی‌آزمایی کنید.',
    challengeEn: 'Verify the exact resonant peak formula 1/(2ζ) by testing ζ=0.02 (25× peak) and ζ=0.10 (5× peak) live.',
    primaryPlate: PLATES.spectra,
    secondaryPlate: PLATES.pushover,
  },
};

export function getChopraMultimediaConfig(lessonId: string): ChopraMultimediaConfig | null {
  return CHOPRA_MULTIMEDIA_CATALOG[lessonId] ?? null;
}

export function resolveSimParams(config: ChopraMultimediaConfig, overrides: Partial<SimParams>): SimParams {
  return {
    ...DEFAULT_SIM_PARAMS,
    ...config.defaultParams,
    ...overrides,
  };
}
