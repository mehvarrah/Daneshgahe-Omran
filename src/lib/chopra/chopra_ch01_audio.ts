import { resolveMediaRepoUrls } from '../../platform/media/media_resolver';

export interface ChopraAudioChapter {
  id: string;
  index: number;
  timeSec: number;
  sectionRef: string;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
}

export interface ChopraAudioEpisode {
  id: string;
  chapterBadge: string;
  gradientId: string;
  testId: string;
  audioUrl: string;
  fallbackAudioUrl?: string;
  localAudioUrl?: string;
  downloadName: string;
  defaultDurationSec: number;
  kickerFa: string;
  kickerEn: string;
  titleFa: string;
  titleEn: string;
  subtitleFaPrefix: string;
  subtitleFaCode: string;
  subtitleFaSuffix: string;
  subtitleEn: string;
  downloadAriaFa: string;
  downloadAriaEn: string;
  scrubberAriaFa: string;
  scrubberAriaEn: string;
  playAriaFa: string;
  playAriaEn: string;
  /** True when chapter jump timestamps are estimated proportionally across duration instead of manually transcribed. */
  approximateChapters?: boolean;
  chapters: readonly ChopraAudioChapter[];
}

const CHOPRA_CH01_AUDIO_FILE = '____1___________________________________d61e389f.m4a';
const CHOPRA_CH01_URLS = resolveMediaRepoUrls('audio/fac07/chopra/ch01.m4a');
export const CHOPRA_CH01_AUDIO_URL = CHOPRA_CH01_URLS.primaryUrl;
export const CHOPRA_CH01_AUDIO_FALLBACK_URL = CHOPRA_CH01_URLS.fallbackUrl;

export const CHOPRA_CH01_AUDIO_DOWNLOAD_NAME =
  'chopra-ch01-dalembert-equation-of-motion.m4a';

export const CHOPRA_CH01_AUDIO_DEFAULT_DURATION_SEC = 1014; // 16:54

const CHOPRA_CH02_AUDIO_FILE = '____2____________________________________679a7677.m4a';
const CHOPRA_CH02_URLS = resolveMediaRepoUrls('audio/fac07/chopra/ch02.m4a');
export const CHOPRA_CH02_AUDIO_URL = CHOPRA_CH02_URLS.primaryUrl;
export const CHOPRA_CH02_AUDIO_FALLBACK_URL = CHOPRA_CH02_URLS.fallbackUrl;

export const CHOPRA_CH02_AUDIO_DOWNLOAD_NAME =
  'chopra-ch02-free-vibration-damping-pdelta.m4a';

export const CHOPRA_CH02_AUDIO_DEFAULT_DURATION_SEC = 1089; // 18:09

const CHOPRA_CH03_AUDIO_FILE = '____3___________________________________________cea1f9ff.m4a';
const CHOPRA_CH03_URLS = resolveMediaRepoUrls('audio/fac07/chopra/ch03.m4a');
export const CHOPRA_CH03_AUDIO_URL = CHOPRA_CH03_URLS.primaryUrl;
export const CHOPRA_CH03_AUDIO_FALLBACK_URL = CHOPRA_CH03_URLS.fallbackUrl;

export const CHOPRA_CH03_AUDIO_DOWNLOAD_NAME =
  'chopra-ch03-harmonic-periodic-fourier.m4a';

export const CHOPRA_CH03_AUDIO_DEFAULT_DURATION_SEC = 1070; // 17:50

const CHOPRA_CH04_AUDIO_FILE = '____4_______________________________________ba6062b9.m4a';
const CHOPRA_CH04_URLS = resolveMediaRepoUrls('audio/fac07/chopra/ch04.m4a');
export const CHOPRA_CH04_AUDIO_URL = CHOPRA_CH04_URLS.primaryUrl;
export const CHOPRA_CH04_AUDIO_FALLBACK_URL = CHOPRA_CH04_URLS.fallbackUrl;

export const CHOPRA_CH04_AUDIO_DOWNLOAD_NAME =
  'chopra-ch04-duhamel-step-pulse-shock.m4a';

export const CHOPRA_CH04_AUDIO_DEFAULT_DURATION_SEC = 868; // 14:28

const CHOPRA_CH05_AUDIO_FILE = '____5___________________________________________cf17bcdc.m4a';
const CHOPRA_CH05_URLS = resolveMediaRepoUrls('audio/fac07/chopra/ch05.m4a');
export const CHOPRA_CH05_AUDIO_URL = CHOPRA_CH05_URLS.primaryUrl;
export const CHOPRA_CH05_AUDIO_FALLBACK_URL = CHOPRA_CH05_URLS.fallbackUrl;

export const CHOPRA_CH05_AUDIO_DOWNLOAD_NAME =
  'chopra-ch05-numerical-time-stepping-newmark-nonlinear.m4a';

export const CHOPRA_CH05_AUDIO_DEFAULT_DURATION_SEC = 1178; // 19:38

const CHOPRA_CH06_AUDIO_FILE = '____6_______________________________________a4a9565e.m4a';
const CHOPRA_CH06_URLS = resolveMediaRepoUrls('audio/fac07/chopra/ch06.m4a');
export const CHOPRA_CH06_AUDIO_URL = CHOPRA_CH06_URLS.primaryUrl;
export const CHOPRA_CH06_AUDIO_FALLBACK_URL = CHOPRA_CH06_URLS.fallbackUrl;

export const CHOPRA_CH06_AUDIO_DOWNLOAD_NAME =
  'chopra-ch06-earthquake-response-spectrum-equivalent-static.m4a';

export const CHOPRA_CH06_AUDIO_DEFAULT_DURATION_SEC = 1190; // 19:50

const CHOPRA_CH07_AUDIO_FILE = '____7___________________________________94434066.m4a';
const CHOPRA_CH07_URLS = resolveMediaRepoUrls('audio/fac07/chopra/ch07.m4a');
export const CHOPRA_CH07_AUDIO_URL = CHOPRA_CH07_URLS.primaryUrl;
export const CHOPRA_CH07_AUDIO_FALLBACK_URL = CHOPRA_CH07_URLS.fallbackUrl;

export const CHOPRA_CH07_AUDIO_DOWNLOAD_NAME =
  'chopra-ch07-inelastic-systems-ductility-hysteresis.m4a';

export const CHOPRA_CH07_AUDIO_DEFAULT_DURATION_SEC = 1416; // 23:36

const CHOPRA_CH08_AUDIO_FILE = '____8________________________________________________________b1b7af91.m4a';
const CHOPRA_CH08_URLS = resolveMediaRepoUrls('audio/fac07/chopra/ch08.m4a');
export const CHOPRA_CH08_AUDIO_URL = CHOPRA_CH08_URLS.primaryUrl;
export const CHOPRA_CH08_AUDIO_FALLBACK_URL = CHOPRA_CH08_URLS.fallbackUrl;

export const CHOPRA_CH08_AUDIO_DOWNLOAD_NAME =
  'chopra-ch08-generalized-sdof-rayleigh.m4a';

export const CHOPRA_CH08_AUDIO_DEFAULT_DURATION_SEC = 1322; // 22:02

export const CHOPRA_CH01_PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2] as const;

export const CHOPRA_CH01_AUDIO_CHAPTERS: readonly ChopraAudioChapter[] = [
  {
    id: 'ch1',
    index: 1,
    timeSec: 0,
    sectionRef: 'Sec. 1.1',
    titleFa: 'مقدمه: هرم ترنس‌آمریکا و دنیای استاتیک در برابر دینامیک',
    titleEn: 'Intro: Transamerica Pyramid — Static vs. Dynamic Worlds',
    summaryFa:
      'تفاوت بنیادین بارهای ثابت استاتیکی با بارهای زمان‌متغیر باد و زلزله و نقش حیاتی اینرسی در پاسخ سازه.',
    summaryEn:
      'Why time-varying wind and earthquake loads awaken inertia and transform structural analysis beyond statics.',
  },
  {
    id: 'ch2',
    index: 2,
    timeSec: 153,
    sectionRef: 'Sec. 1.2',
    titleFa: 'ایده‌آل‌سازی سازه به سیستم یک‌درجه‌آزاد (SDOF)',
    titleEn: 'Idealizing Real Structures into an SDOF System',
    summaryFa:
      'چگونه یک برج ۴۰ طبقه یا مخزن آب هوایی به یک جرم متمرکز روی فنر بدون جرم با یک مختصات جانبی $u(t)$ ساده می‌شود.',
    summaryEn:
      'Reducing a multi-story tower or elevated water tank to a lumped roof mass on massless elastic columns along $u(t)$.',
  },
  {
    id: 'ch3',
    index: 3,
    timeSec: 264,
    sectionRef: 'Sec. 1.3–1.4',
    titleFa: 'سه رکن اصلی: جرم ($m$)، سختی ($k$) و میرایی لزج معادل ($c$)',
    titleEn: 'Three Pillars: Mass ($m$), Stiffness ($k$) & Equivalent Viscous Damping ($c$)',
    summaryFa:
      'قانون هوک در سختی جانبی ($f_S = ku$) و دلیل مهندسی مدل‌سازی اصطکاک خشک و ترک‌خوردگی با میرایی لزج معادل ($f_D = c\\dot{u}$).',
    summaryEn:
      'Hooke’s law for lateral stiffness ($f_S = ku$) and why dry friction and micro-cracking are modeled as viscous damping ($f_D = c\\dot{u}$).',
  },
  {
    id: 'ch4',
    index: 4,
    timeSec: 461,
    sectionRef: 'Sec. 1.5',
    titleFa: 'معادله حرکت، قانون نیوتن و اصل تعادل دینامیکی دالامبر',
    titleEn: "Equation of Motion, Newton's Law & d'Alembert Equilibrium",
    summaryFa:
      'تبدیل مسئله دینامیکی به تعادل لحظه‌ای نیروها با افزودن نیروی اینرسی و استخراج معادله $m\\ddot{u} + c\\dot{u} + ku = p(t)$.',
    summaryEn:
      'Turning dynamics into instantaneous equilibrium via inertial resistance to derive $m\\ddot{u} + c\\dot{u} + ku = p(t)$.',
  },
  {
    id: 'ch5',
    index: 5,
    timeSec: 606,
    sectionRef: 'Sec. 1.7',
    titleFa: 'تحریک زلزله، جابه‌جایی نسبی و نیروی مؤثر زلزله ($-m\\ddot{u}_g$)',
    titleEn: 'Earthquake Excitation, Relative Drift & Effective Force ($-m\\ddot{u}_g$)',
    summaryFa:
      'مثال کشیدن فرش از زیر پا، تفاوت شتاب کل و نسبی و علت نیروی زلزله بیشتر در سازه‌های بتنی سنگین‌تر.',
    summaryEn:
      'The pulled-carpet analogy, total vs. relative acceleration, and why heavier concrete structures draw higher seismic force.',
  },
  {
    id: 'ch6',
    index: 6,
    timeSec: 777,
    sectionRef: 'Sec. 1.8–1.9',
    titleFa: 'نیروی استاتیکی معادل ($f_S = ku_o$) و اصل برهم‌نهی',
    titleEn: 'Equivalent Static Force ($f_S = ku_o$) & Superposition',
    summaryFa:
      'پل میان پاسخ دینامیکی و طراحی استاتیکی اعضا و مرز اعتبار اصل برهم‌نهی در برابر رفتار غیرخطی و ترک‌خوردگی.',
    summaryEn:
      'Bridging peak dynamic drift to static member design and knowing where linear superposition breaks down.',
  },
  {
    id: 'ch7',
    index: 7,
    timeSec: 920,
    sectionRef: 'Sec. 1.10 → Ch. 2',
    titleFa: 'جمع‌بندی، پارادوکس جرم و مقاومت و پیش‌نمایش فصل ۲',
    titleEn: 'Recap, Mass–Strength Paradox & Preview of Chapter 2',
    summaryFa:
      'مرور جامع فصل اول، پارادوکس افزودن جرم برای افزایش مقاومت در برابر زلزله و ورود به ارتعاش آزاد فصل ۲.',
    summaryEn:
      'Chapter 1 recap, the seismic paradox of adding mass for strength, and stepping into Chapter 2 free vibration.',
  },
] as const;

export const CHOPRA_CH02_AUDIO_CHAPTERS: readonly ChopraAudioChapter[] = [
  {
    id: 'ch1',
    index: 1,
    timeSec: 0,
    sectionRef: 'Sec. 2.1',
    titleFa: 'مقدمه: تضاد فیزیکی زلزله؛ جرم، سختی و اینرسی',
    titleEn: 'Intro: Seismic Physics Paradox — Mass, Stiffness & Inertia',
    summaryFa:
      'چرا حرکت زمین زیر پی ساختمان مانند دستی نامرئی سقف سازه ۱۰ طبقه را پرتاب می‌کند و نقش جرم، سختی و اینرسی چیست.',
    summaryEn:
      'Why base shaking hurls a 10-story roof like an invisible hand and how mass, stiffness, and inertia govern response.',
  },
  {
    id: 'ch2',
    index: 2,
    timeSec: 88,
    sectionRef: 'Sec. 2.1',
    titleFa: 'مدل آبنبات‌چوبی (SDOF) و مخزن آب شیلی ۱۹۶۰',
    titleEn: 'The Lollipop SDOF Model & 1960 Chile Water Tank',
    summaryFa:
      'آشنایی با مدل آبنبات‌چوبی برای سایه‌بان و مخزن آب زلزله ۹.۵ ریشتری شیلی ۱۹۶۰ و تفکیک سیستم به $m$، $k$ و $c$.',
    summaryEn:
      'Idealizing a pergola and the 1960 M9.5 Valdivia water tank into a single lumped mass $m$, elastic stem $k$, and damper $c$.',
  },
  {
    id: 'ch3',
    index: 3,
    timeSec: 277,
    sectionRef: 'Sec. 2.1',
    titleFa: 'نمودار جسم آزاد، اصل دالامبر و واحدهای مهندسی ($m, c, k$)',
    titleEn: "Free-Body Diagram, d'Alembert Inertia & SI Units ($m, c, k$)",
    summaryFa:
      'تعادل نیروهای اینرسی، میرایی و فنر با تشبیه میراگر شیشه عسل و تدقیق واحدهای مهندسی SI برای $m$، $c$ و $k$.',
    summaryEn:
      'Dynamic free-body equilibrium, the honey-jar dashpot analogy, and verifying SI units ($\\text{kg}$, $\\text{N/m}$, $\\text{N}\\cdot\\text{s/m}$).',
  },
  {
    id: 'ch4',
    index: 4,
    timeSec: 508,
    sectionRef: 'Sec. 2.1–2.2',
    titleFa: 'ارتعاش آزاد، فرکانس طبیعی ($\\omega_n$) و میرایی ویسکوز ($\\zeta$)',
    titleEn: 'Free Vibration, Natural Frequency ($\\omega_n$) & Viscous Damping ($\\zeta$)',
    summaryFa:
      'کشیدن و رها کردن سازه در ارتعاش آزاد، رابطه $\\omega_n = \\sqrt{k/m}$، پرهیز از تشدید و میرایی نمایی دامنه با $\\zeta < 5\\%$.',
    summaryEn:
      'Pull-and-release free vibration, natural frequency $\\omega_n = \\sqrt{k/m}$, avoiding resonance, and exponential decay for $\\zeta < 5\\%$.',
  },
  {
    id: 'ch5',
    index: 5,
    timeSec: 617,
    sectionRef: 'Sec. 1.7 / 2.2',
    titleFa: 'تحریک زلزله، شتاب کل در برابر نسبی و نیروی مؤثر ($-m\\ddot{u}_g$)',
    titleEn: 'Earthquake Excitation, Total vs. Relative Acceleration & $-m\\ddot{u}_g$',
    summaryFa:
      'تفکیک شتاب کل و شتاب نسبی، انتقال $-m\\ddot{u}_g$ به سمت راست معادله حرکت و علت جذب نیروی زلزله بیشتر در سازه‌های سنگین.',
    summaryEn:
      'Separating total from relative acceleration, shifting $-m\\ddot{u}_g$ to the RHS, and why heavier buildings draw higher seismic forces.',
  },
  {
    id: 'ch6',
    index: 6,
    timeSec: 764,
    sectionRef: 'Sec. 2.2',
    titleFa: 'نیروی استاتیکی معادل (مثال عددی مخزن ۱۰۰ تنی) و مثال قطار',
    titleEn: 'Equivalent Static Force (100-Ton Tank Example) & Train Analogy',
    summaryFa:
      'حل عددی مخزن ۱۰۰ تنی ($k = 4000\\,\\text{kN/m}$، $H = 10\\,\\text{m}$، $u_0 = 5\\,\\text{cm}$ ← برش $200\\,\\text{kN}$ و لنگر $2000\\,\\text{kN}\\cdot\\text{m}$) و شهود مثال قطار.',
    summaryEn:
      'Worked 100-ton elevated tank example ($F_S = 200\\,\\text{kN}$, $M = 2000\\,\\text{kN}\\cdot\\text{m}$) plus the train analogy for relative vs. total drift.',
  },
  {
    id: 'ch7',
    index: 7,
    timeSec: 935,
    sectionRef: 'Sec. 2.4–2.5',
    titleFa: 'اثر گرانش پی–دلتا ($P\\text{–}\\Delta$) و چالش اصطکاک کولمب',
    titleEn: 'Gravity $P\\text{–}\\Delta$ Stiffness Reduction & Coulomb Friction Challenge',
    summaryFa:
      'کاهش سختی جانبی مؤثر بر اثر لنگر ثانویه گرانش تا مرز کمانش و طرح پرسش ماندگاری جابه‌جایی در اصطکاک خشک کولمب.',
    summaryEn:
      'How eccentric gravity loads reduce effective lateral stiffness toward buckling, plus permanent offset under dry Coulomb friction.',
  },
] as const;

export const CHOPRA_CH03_AUDIO_CHAPTERS: readonly ChopraAudioChapter[] = [
  {
    id: 'ch1',
    index: 1,
    timeSec: 0,
    sectionRef: 'Sec. 3.1',
    titleFa: 'مقدمه: نوسان آسمان‌خراش ۸۰ طبقه در باد و تحریک هارمونیک',
    titleEn: 'Intro: 80-Story Skyscraper in Wind & Harmonic Excitations',
    summaryFa:
      'چرا بارهای کوچک اما تکرارشونده مانند باد، ماشین‌آلات دوّار و گرداب‌ها انرژی را انباشته کرده و سازه‌های عظیم را به نوسان وامی‌دارند.',
    summaryEn:
      'Why modest repeating loads from wind vortices or rotating machinery accumulate energy and drive massive skyscrapers into oscillation.',
  },
  {
    id: 'ch2',
    index: 2,
    timeSec: 112,
    sectionRef: 'Sec. 3.1–3.2',
    titleFa: 'معادله پاسخ هارمونیک، ضریب بزرگنمایی ($R_d$) و تشدید',
    titleEn: 'Harmonic Response, Dynamic Magnification Factor ($R_d$) & Resonance',
    summaryFa:
      'رابطه $u(t) = u_{\\text{st},0} R_d \\sin(\\omega t - \\varphi)$، نسبت فرکانسی $\\omega/\\omega_n$ و شهود تشدید در تاب بازی و رژه سربازان روی پل.',
    summaryEn:
      'Steady-state response $u(t) = u_{\\text{st},0} R_d \\sin(\\omega t - \\varphi)$, frequency ratio $\\omega/\\omega_n$, and resonance intuition from swings to marching bridges.',
  },
  {
    id: 'ch3',
    index: 3,
    timeSec: 230,
    sectionRef: 'Sec. 3.2',
    titleFa: 'نقش میرایی ($\\zeta$) در مهار تشدید و راز اختلاف فاز $90^\\circ$ ($\\varphi$)',
    titleEn: 'Damping ($\\zeta$) Bounding Resonance & the $90^\\circ$ Phase-Lag Secret ($\\varphi$)',
    summaryFa:
      'محدود شدن قله تشدید با میرایی (مثلاً $\\zeta = 20\\% \\Rightarrow R_d = 2.5$ در شکل 3.2.5) و هم‌فازی نیرو با سرعت در $\\varphi = 90^\\circ$ برای حداکثر توان $F\\cdot v$.',
    summaryEn:
      'How damping caps resonance ($\\zeta = 20\\% \\Rightarrow R_d = 2.5$) and why a $90^\\circ$ phase lag aligns force with velocity to pump peak power $F\\cdot v$.',
  },
  {
    id: 'ch4',
    index: 4,
    timeSec: 408,
    sectionRef: 'Sec. 3.2',
    titleFa: 'سه ضریب پاسخ ($R_d, R_v, R_a$) و نمودار لگاریتمی چهارگانه (شکل 3.2.8)',
    titleEn: 'Response Factors ($R_d, R_v, R_a$) & Four-Way Log Plot (Fig. 3.2.8)',
    summaryFa:
      'رابطه $R_v = (\\omega/\\omega_n)R_d$ و $R_a = (\\omega/\\omega_n)^2 R_d$، جهش شتاب در فرکانس‌های بالا و خوانش یکپارچه نمودار لگاریتمی چهارگانه.',
    summaryEn:
      'Scaling $R_v = (\\omega/\\omega_n)R_d$ and $R_a = (\\omega/\\omega_n)^2 R_d$ across frequency ratios and reading Chopra’s unified four-way log plot.',
  },
  {
    id: 'ch5',
    index: 5,
    timeSec: 545,
    sectionRef: 'Sec. 3.2–3.4',
    titleFa: 'ناحیه کنترل‌شده با جرم ($\\omega \\gg \\omega_n$) و حل عددی مثال ۳.۱ (اندازه‌گیری $\\zeta$)',
    titleEn: 'Mass-Controlled Regime ($\\omega \\gg \\omega_n$) & Worked Example 3.1 (Measuring $\\zeta$)',
    summaryFa:
      'تسلط اینرسی در فرکانس‌های خیلی بالا، آزمایش لرزاننده بام و حل مثال ۳.۱ ($u = 5\\,\\text{in}$ در تشدید و $u = 0.02\\,\\text{in}$ در $\\omega = 5\\omega_n \\Rightarrow \\zeta = 5\\%$).',
    summaryEn:
      'Inertia-dominated high-frequency response, roof shaker testing, and Example 3.1 yielding $u_{\\text{st},0} = 0.5\\,\\text{in}$, $R_d = 10$, and $\\zeta = 5\\%$.',
  },
  {
    id: 'ch6',
    index: 6,
    timeSec: 756,
    sectionRef: 'Sec. 3.8–3.9',
    titleFa: 'میرایی لزج معادل (برابرسازی انرژی) و سری فوریه برای نیروهای تناوبی',
    titleEn: 'Equivalent Viscous Damping (Energy Matching) & Fourier Series',
    summaryFa:
      'خطی‌سازی میرایی غیرخطی با برابرسازی انرژی تلف‌شده در یک چرخه و تجزیه نیروهای تناوبی دلخواه به مجموع امواج سینوسی فوریه.',
    summaryEn:
      'Matching cyclic energy dissipation to keep the ODE linear so superposition and Fourier series decompose any arbitrary periodic load.',
  },
  {
    id: 'ch7',
    index: 7,
    timeSec: 886,
    sectionRef: 'Sec. 3.9 → Ch. 4',
    titleFa: 'مثال ۳.۸ (موج مربعی و انفجار شتاب در هارمونیک‌های بالا) و پل به فصل ۴',
    titleEn: 'Example 3.8 (Square Wave High-Harmonic Acceleration Trap) & Bridge to Ch. 4',
    summaryFa:
      'دام ضریب $n^2$ در شتاب هارمونیک‌های فرد موج مربعی برای تجهیزات حساس غیرسازه‌ای و گذار به زلزله تصادفی و انتگرال دوهامل در فصل ۴.',
    summaryEn:
      'The $n^2$ acceleration spike from higher odd harmonics threatening sensitive equipment, and transitioning to Chapter 4 Duhamel’s integral.',
  },
] as const;

export const CHOPRA_CH04_AUDIO_CHAPTERS: readonly ChopraAudioChapter[] = [
  {
    id: 'ch1',
    index: 1,
    timeSec: 0,
    sectionRef: 'Sec. 4.1',
    titleFa: 'مقدمه: گذار از بارهای منظم هارمونیک به آشوب زلزله و انفجار',
    titleEn: 'Intro: Beyond Predictable Harmonics to Earthquake & Blast Chaos',
    summaryFa:
      'تفاوت بارهای منظم فصل‌های ۱ تا ۳ با تحریک‌های ناگهانی و آشوبناک زلزله، باد تند و موج انفجار و ورود به فصل ۴ چوپرا.',
    summaryEn:
      'Moving from predictable harmonic loads in Chapters 1–3 to chaotic real-world earthquake and blast excitations in Chapter 4.',
  },
  {
    id: 'ch2',
    index: 2,
    timeSec: 96,
    sectionRef: 'Sec. 4.1–4.2',
    titleFa: 'تابع دلتای دیراک ($\\delta(t)$)، ضربه واحد و تشبیه رگبار باران',
    titleEn: 'Dirac Delta Function ($\\delta(t)$), Unit Impulse & the Rainstorm Analogy',
    summaryFa:
      'تعریف تابع دلتای دیراک با مساحت واحد (ضربه ۱) و تجزیه شتاب‌نگاشت آشوبناک زلزله به میلیاردها قطره ریز باران پیاپی.',
    summaryEn:
      'Defining the unit-area Dirac delta impulse and decomposing any chaotic earthquake record into infinitesimal raindrop impulses.',
  },
  {
    id: 'ch3',
    index: 3,
    timeSec: 205,
    sectionRef: 'Sec. 4.2',
    titleFa: 'انتگرال دوهامل (ماشین زمان ریاضی) و پاشنه‌آشیل رفتار خطی',
    titleEn: "Duhamel's Integral (Math Time Machine) & the Linearity Limit",
    summaryFa:
      'جمع‌بندی اثر تمام ضربه‌های گذشته تا لحظه $t$ در انتگرال کانولوشن دوهامل و شکست اصل برهم‌نهی پس از تسلیم و پلاستیک شدن ستون.',
    summaryEn:
      'Summing past impulse responses via convolution up to time $t$, and why superposition fails once a steel column yields plastically.',
  },
  {
    id: 'ch4',
    index: 4,
    timeSec: 328,
    sectionRef: 'Sec. 4.3–4.4',
    titleFa: 'بار پله‌ای ناگهانی ($R_d = 2$) و اثر زمان صعود محدود ($t_r / T_n$)',
    titleEn: 'Sudden Step Force ($R_d = 2$) & Finite Rise-Time Effect ($t_r / T_n$)',
    summaryFa:
      'چرا افتادن ناگهانی گاوصندوق ۱۰ تنی روی تیر خیز را دو برابر استاتیک می‌کند ($R_d = 2$) و چگونه افزایش زمان صعود $R_d$ را به $1$ نزدیک می‌سازد.',
    summaryEn:
      'Why a sudden step load doubles static deflection ($R_d = 2$) via inertia symmetry, and how slow finite rise time $t_r / T_n$ drives $R_d \\to 1$.',
  },
  {
    id: 'ch5',
    index: 5,
    timeSec: 518,
    sectionRef: 'Sec. 4.5–4.7',
    titleFa: 'طیف شوک پالس‌ها، تقریب ضربه خالص ($t_d / T_n < 0.25$) و مثال ۴.۲',
    titleEn: 'Shock Spectra, Pure-Impulse Rule ($t_d / T_n < 0.25$) & Example 4.2',
    summaryFa:
      'ناپدید شدن شکل پالس برای بارهای کوتاه‌تر از یک‌چهارم پریود سازه و حل مثال ۴.۲ مخزن آب هوایی ($T_n = 1.12\\,\\text{s}$ در برابر انفجار $0.08\\,\\text{s}$).',
    summaryEn:
      'How pulse shape vanishes for short blasts under $T_n/4$ so only total impulse area governs, illustrated by Example 4.2 water tank ($T_n = 1.12\\,\\text{s}$ vs. $0.08\\,\\text{s}$).',
  },
  {
    id: 'ch6',
    index: 6,
    timeSec: 639,
    sectionRef: 'Sec. 4.10',
    titleFa: 'تحریک پایه، مثال ۴.۳ (خودرو روی سرعت‌گیر) و تله شتاب $1/t_d^2$',
    titleEn: 'Base Excitation, Example 4.3 (Car Speed Bump) & $1/t_d^2$ Trap',
    summaryFa:
      'هم‌ارزی تحریک پایه و حل مثال ۴.۳ عبور خودرو با ۵ مایل (حدود $1g$) در برابر ۱۰ مایل (بیش از $2.3g$) به‌دلیل چهار برابر شدن شتاب پایه با نصف شدن $t_d$.',
    summaryEn:
      'Base-excitation equivalence and Example 4.3 showing why doubling car speed over a bump ($\\approx 1g \\to >2.3g$) quadruples base acceleration via $1/t_d^2$.',
  },
  {
    id: 'ch7',
    index: 7,
    timeSec: 789,
    sectionRef: 'Sec. 4.10 → Ch. 5',
    titleFa: 'جمع‌بندی، ۳ چالش مهندسی و گذار به تحلیل غیرخطی و روش‌های عددی',
    titleEn: 'Recap, 3 Engineering Challenges & Bridge to Chapter 5 Numerical Methods',
    summaryFa:
      'مرور فصل ۴، سه پرسش کلیدی شامل پل قطار سریع‌السیر و پالس‌های نزدیک گسل، و ضرورت روش‌های عددی گام‌به‌گام فصل ۵ برای رفتار غیرخطی.',
    summaryEn:
      'Chapter 4 synthesis, conceptual challenges on high-speed rail bridges and near-fault pulses, and stepping into Chapter 5 numerical methods.',
  },
] as const;

export const CHOPRA_CH05_AUDIO_CHAPTERS: readonly ChopraAudioChapter[] = [
  {
    id: 'ch1',
    index: 1,
    timeSec: 0,
    sectionRef: 'Sec. 5.1',
    titleFa: 'مقدمه: زلزله $7.5$ ریشتری، فروپاشی حل تحلیلی و منطق گام‌به‌گام زمانی',
    titleEn: 'Intro: Magnitude $7.5$ Quake, Breakdown of Closed-Form Solutions & Time-Stepping',
    summaryFa:
      'برج ۴۰ طبقه در زلزله ال‌سنترو، تغییر لحظه‌ای سختی پس از تسلیم، معادله $m\\ddot{u} + c\\dot{u} + ku = p(t)$ و ضرورت انتگرال‌گیری عددی گام‌به‌گام.',
    summaryEn:
      'A 40-story steel tower under El Centro shaking, stiffness changing at every yielding instant, $m\\ddot{u} + c\\dot{u} + ku = p(t)$, and step-by-step numerical integration.',
  },
  {
    id: 'ch2',
    index: 2,
    timeSec: 135,
    sectionRef: 'Sec. 5.1–5.2',
    titleFa: 'درون‌یابی خطی تحریک، رابطه بازگشتی ($A,\\;B,\\;C,\\;D$) و محدودیت غیرخطی',
    titleEn: 'Piecewise-Linear Excitation, Recurrence ($A,\\;B,\\;C,\\;D$) & Nonlinear Limit',
    summaryFa:
      'تکه‌خطی‌سازی تحریک در هر گام $\\Delta t$، حل تحلیلی دقیق با ضرایب بازگشتی $A,\\;B,\\;C,\\;D$ (مثال ۵.۱ با $\\Delta t = 0.1\\,\\text{s}$) و شکست آن پس از تسلیم ستون‌ها.',
    summaryEn:
      'Piecewise-linear force interpolation over $\\Delta t$, exact step recurrence $A,\\;B,\\;C,\\;D$ (Example 5.1, $\\Delta t = 0.1\\,\\text{s}$), and why constant-stiffness formulas fail under yielding.',
  },
  {
    id: 'ch3',
    index: 3,
    timeSec: 295,
    sectionRef: 'Sec. 5.3',
    titleFa: 'روش تفاضل مرکزی (صریح)، پارادوکس زمان منفی ($u_{-1}$) و $\\hat{k}u_{i+1} = \\hat{p}_i$',
    titleEn: 'Explicit Central Difference, Negative-Time Paradox ($u_{-1}$) & $\\hat{k}u_{i+1} = \\hat{p}_i$',
    summaryFa:
      'تقریب بسط تیلور سرعت و شتاب، حل نقطه مجازی $u_{-1}$ (تشبیه فریم منفی ویدیو) و به‌روزرسانی سریع صریح $\\hat{k}u_{i+1} = \\hat{p}_i$ تنها از حالت گذشته و حال.',
    summaryEn:
      'Taylor-series velocity and acceleration finite differences, resolving fictitious $u_{-1}$ (video frame $-1$ analogy), and fast explicit updates $\\hat{k}u_{i+1} = \\hat{p}_i$.',
  },
  {
    id: 'ch4',
    index: 4,
    timeSec: 495,
    sectionRef: 'Sec. 5.3–5.4',
    titleFa: 'پایداری مشروط ($\\Delta t / T_n < 1/\\pi$)، زوال دامنه و کشیدگی زمان تناوب',
    titleEn: 'Conditional Stability ($\\Delta t / T_n < 1/\\pi$), Amplitude Decay & Period Elongation',
    summaryFa:
      'واگرایی انفجاری در گام‌های بزرگ و دام پنهان پیش از واگرایی (شکل ۵.۲.۲): میرایی مصنوعی و کشیدگی مصنوعی پریود که سازه را به‌دروغ انعطاف‌پذیر و ایمن نشان می‌دهد.',
    summaryEn:
      'Explosive instability vs. the hidden pre-divergence trap (Fig. 5.2.2): artificial amplitude decay and period elongation making a structure look artificially flexible and safe.',
  },
  {
    id: 'ch5',
    index: 5,
    timeSec: 657,
    sectionRef: 'Sec. 5.4',
    titleFa: 'خانواده ضمنی نیومارک ($\\gamma = 1/2$): شتاب خطی ($\\beta = 1/6$) در برابر متوسط ($\\beta = 1/4$)',
    titleEn: 'Newmark Implicit Family ($\\gamma = 1/2$): Linear ($\\beta = 1/6$) vs. Average Acceleration ($\\beta = 1/4$)',
    summaryFa:
      'قفل کردن $\\gamma = 1/2$ برای حذف میرایی مصنوعی، مقایسه شتاب خطی ($\\beta = 1/6$) با شتاب متوسط ثابت پایدار بدون شرط ($\\beta = 1/4$) و جفت‌شدگی ضمنی گام آینده.',
    summaryEn:
      'Locking $\\gamma = 1/2$ to avoid artificial damping, comparing linear acceleration ($\\beta = 1/6$) against unconditionally stable average acceleration ($\\beta = 1/4$).',
  },
  {
    id: 'ch6',
    index: 6,
    timeSec: 810,
    sectionRef: 'Sec. 5.6–5.7',
    titleFa: 'تحلیل غیرخطی، تکرار نیوتن–رافسون، سختی مماس ($k_T$) و نیروی باقی‌مانده',
    titleEn: 'Nonlinear Analysis, Newton–Raphson Iteration, Tangent Stiffness ($k_T$) & Residual Force',
    summaryFa:
      'پارادوکس سختی و جابه‌جایی هنگام تسلیم، حل تکراری نیوتن–رافسون با سختی مماس $k_T$، محاسبه نیروی بازگرداننده داخلی و نیروی باقی‌مانده تا همگرایی در OpenSees و SAP2000.',
    summaryEn:
      'Solving the stiffness–displacement yielding paradox via Newton–Raphson with tangent stiffness $k_T$, computing internal restoring and residual forces to convergence in OpenSees/SAP2000.',
  },
  {
    id: 'ch7',
    index: 7,
    timeSec: 1020,
    sectionRef: 'Sec. 5.7',
    titleFa: 'اخلاق مهندسی، دام $\\Delta t$ بزرگ و تفاوت مهندس واقعی با اپراتور نرم‌افزار',
    titleEn: 'Engineering Ethics, the Large-$\\Delta t$ Trap & True Engineer vs. Software Operator',
    summaryFa:
      'موتور تحلیل تاریخچه زمانی غیرخطی پشت بیمارستان‌ها و پل‌ها، نقد نمودارهای صیقلی نرم‌افزار، خطر اخلاقی بزرگ‌کردن عمدی $\\Delta t$ برای کاهش برش پایه و ضرورت بازبینی همتا.',
    summaryEn:
      'The nonlinear time-history engine behind hospitals and bridges, questioning smooth software plots, the ethical hazard of inflating $\\Delta t$ to cut base shear, and vital peer review.',
  },
] as const;

export const CHOPRA_CH06_AUDIO_CHAPTERS: readonly ChopraAudioChapter[] = [
  {
    id: 'ch1',
    index: 1,
    timeSec: 0,
    sectionRef: 'Sec. 6.1',
    titleFa: 'مقدمه: بار آرام ثقل در برابر تهاجم ناگهانی زلزله و ورود به فصل ۶ چوپرا',
    titleEn: 'Intro: Predictable Gravity vs. Sudden Seismic Attack & Entering Chopra Ch. 6',
    summaryFa:
      'گذار از تحریک‌های منظم و هارمونیک فصل‌های ۱ تا ۵ به تحریک آشوبناک زلزله که زمین را از تکیه‌گاه امن به منبع تزریق انرژی مخرب تبدیل می‌کند.',
    summaryEn:
      'Moving from regular harmonic excitations of Chapters 1–5 to chaotic earthquake shaking that turns the supporting ground into a destructive energy source.',
  },
  {
    id: 'ch2',
    index: 2,
    timeSec: 167,
    sectionRef: 'Sec. 6.2',
    titleFa: 'معادله حرکت لرزه‌ای ($-m\\ddot{u}_g$)، تمثیل کشیدن فرش و فرم استاندارد ($\\omega_n,\\;\\zeta$)',
    titleEn: 'Seismic Equation of Motion ($-m\\ddot{u}_g$), Pulled-Carpet Analogy & Standard Form',
    summaryFa:
      'رابطه $m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t)$ و فرم استاندارد $\\ddot{u} + 2\\zeta\\omega_n\\dot{u} + \\omega_n^2 u = -\\ddot{u}_g(t)$؛ اثبات وابستگی تغییرشکل نسبی تنها به $T_n$ و $\\zeta$ در سوله سبک و ساختمان بتنی سنگین.',
    summaryEn:
      'Deriving $m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t)$ and $\\ddot{u} + 2\\zeta\\omega_n\\dot{u} + \\omega_n^2 u = -\\ddot{u}_g(t)$, proving relative drift $u(t)$ depends solely on $T_n$ and $\\zeta$.',
  },
  {
    id: 'ch3',
    index: 3,
    timeSec: 382,
    sectionRef: 'Sec. 6.3–6.4',
    titleFa: 'تغییرشکل نسبی ($u$) در برابر جابه‌جایی کل ($u^t$)، پدیده کوبش و تاریخچه پاسخ ال‌سنترو',
    titleEn: 'Relative Drift ($u$) vs. Total Displacement ($u^t$), Pounding & El Centro History',
    summaryFa:
      'نقش $u(t)$ در خمش ستون‌ها و $u^t(t)$ در درز انقطاع و پیشگیری از کوبش (مکزیکوسیتی ۱۹۸۵)، همراه با فیلتر کردن فرکانسی زلزله ال‌سنترو ۱۹۴۰ برای $T_n = 0.5,\\; 1,\\; 2\\,\\text{s}$.',
    summaryEn:
      'Contrasting $u(t)$ for column forces against $u^t(t)$ for seismic pounding (1985 Mexico City), plus El Centro 1940 response histories for $T_n = 0.5,\\; 1,\\; 2\\,\\text{s}$.',
  },
  {
    id: 'ch4',
    index: 4,
    timeSec: 554,
    sectionRef: 'Sec. 6.3–6.4',
    titleFa: 'نیروی استاتیکی معادل ($f_S = mA$) و راز شبه‌شتاب ($A = \\omega_n^2 u$) در سیستم‌های میرا',
    titleEn: 'Equivalent Static Force ($f_S = mA$) & Pseudo-Acceleration ($A = \\omega_n^2 u$) Secret',
    summaryFa:
      'تبدیل بیشینه تغییرشکل به نیروی استاتیکی معادل $f_S(t) = ku(t) = mA(t)$ و تبیین تفاوت مفهومی شبه‌شتاب $A$ با شتاب واقعی کل $\\ddot{u}^t$ به‌جز در میرایی صفر ($\\zeta = 0$).',
    summaryEn:
      'Mapping dynamic deformation to equivalent static force $f_S(t) = ku(t) = mA(t)$ and explaining why pseudo-acceleration $A$ differs from total acceleration $\\ddot{u}^t$ whenever $\\zeta > 0$.',
  },
  {
    id: 'ch5',
    index: 5,
    timeSec: 709,
    sectionRef: 'Sec. 6.5–6.6',
    titleFa: 'تولد طیف پاسخ، روابط $D,\\;V,\\;A$ و نمودار لگاریتمی سه‌گانه (Tripartite)',
    titleEn: 'Birth of the Response Spectrum, $D\\text{–}V\\text{–}A$ Relations & Tripartite Log Plot',
    summaryFa:
      'خلاصه‌سازی تاریخچه زمانی در طیف پاسخ با روابط $V = (2\\pi/T_n)D$ و $A = (2\\pi/T_n)^2 D$، مجاز بودن حذف زمان در رفتار خطی و خوانش هم‌زمان سه‌کمیت روی نمودار لگاریتمی سه‌گانه.',
    summaryEn:
      'Condensing full time histories into peak response spectra via $V = (2\\pi/T_n)D$ and $A = (2\\pi/T_n)^2 D$, why dropping time holds in linear systems, and reading the tripartite log plot.',
  },
  {
    id: 'ch6',
    index: 6,
    timeSec: 885,
    sectionRef: 'Sec. 6.7',
    titleFa: 'مثال عددی ۶.۴: قرائت طیف ال‌سنترو، برش پایه ($V_b = 7.6\\,\\text{kips}$) و لنگر واژگونی',
    titleEn: 'Worked Example 6.4: El Centro Spectrum Lookup, Base Shear ($V_b = 7.6\\,\\text{kips}$) & Moment',
    summaryFa:
      'تحلیل قاب یک‌طبقه با وزن سقف $w = 10\\,\\text{kips}$، $T_n = 0.3\\,\\text{s}$ و $\\zeta = 5\\%$؛ قرائت $A = 0.76g$ از طیف پاسخ ال‌سنترو و محاسبه سریع برش پایه $V_b = 7.6\\,\\text{kips}$ و لنگر پایه.',
    summaryEn:
      'Solving Example 6.4 for a one-story frame ($w = 10\\,\\text{kips}$, $T_n = 0.3\\,\\text{s}$, $\\zeta = 5\\%$), reading $A = 0.76g$ from El Centro to find $V_b = 7.6\\,\\text{kips}$ and overturning moment.',
  },
  {
    id: 'ch7',
    index: 7,
    timeSec: 992,
    sectionRef: 'Sec. 6.7 → Ch. 7',
    titleFa: 'مثال ۶.۵ (تله اثر ستون کوتاه $k \\propto 1/L^3$) و دروازه رفتار غیرخطی فصل ۷',
    titleEn: 'Example 6.5 (Short Column Trap $k \\propto 1/L^3$) & Bridge to Chapter 7 Nonlinearity',
    summaryFa:
      'سوله روی زمین شیب‌دار با ستون‌های ۱۲ و ۲۴ فوتی که ستون نصف‌طول $2^3 = 8$ برابر صلب‌تر است و بخش عمده برش $7.6\\,\\text{kips}$ را می‌بلعد، همراه با گذار به ترک‌خوردگی و تسلیم فصل ۷.',
    summaryEn:
      'Sloped-ground frame with $12\\,\\text{ft}$ vs. $24\\,\\text{ft}$ columns where $k \\propto 1/L^3$ makes the shorter column $8\\times$ stiffer, absorbing most shear, before stepping into Ch. 7 inelasticity.',
  },
] as const;

export const CHOPRA_CH07_AUDIO_CHAPTERS: readonly ChopraAudioChapter[] = [
  {
    id: 'ch1',
    index: 1,
    timeSec: 0,
    sectionRef: 'Sec. 7.1',
    titleFa: 'مقدمه: افسانه گاوصندوق فولادی صلب و هنر تسلیم کنترل‌شده (مدیریت آسیب)',
    titleEn: 'Intro: The Rigid Steel-Vault Myth & the Art of Controlled Yielding',
    summaryFa:
      'چرا ساختن ساختمانِ شکست‌ناپذیر و صلب از نظر اقتصادی و فیزیکی ناممکن است و چرا مهندسی لرزه‌ای مدرن در فصل ۷ چوپرا بر «مدیریت آسیب» و تسلیم برنامه‌ریزی‌شده استوار است.',
    summaryEn:
      'Why an indestructible rigid steel vault is economically and physically unrealistic, establishing Chopra Ch. 7’s paradigm of seismic damage management and controlled yielding.',
  },
  {
    id: 'ch2',
    index: 2,
    timeSec: 146,
    sectionRef: 'Sec. 7.1',
    titleFa: 'آزمایش چرخه‌ای ستون، حلقه‌های هیسترزیس و مدل ایده‌آل الاستوپلاستیک (گیره کاغذ)',
    titleEn: 'Cyclic Column Tests, Hysteresis Loops & Idealized Elastoplastic Model (Paperclip)',
    summaryFa:
      'گذار از رفتار فنر الاستیک به تسلیم ماندگار در آزمایش جک هیدرولیکی، شکل‌گیری حلقه‌های پیچیده هیسترزیس در فولاد و بتن، و ساده‌سازی به مدل الاستوپلاستیک با تشبیه گیره کاغذ فلزی.',
    summaryEn:
      'Hydraulic-jack cyclic column testing, elastic spring-back vs. permanent yielding forming hysteresis loops, and simplifying behavior into the idealized elastoplastic paperclip model.',
  },
  {
    id: 'ch3',
    index: 3,
    timeSec: 345,
    sectionRef: 'Sec. 7.2',
    titleFa: 'پارامترهای کلیدی طراحی لرزه‌ای: $f_y$، $u_y$، شکل‌پذیری ($\\mu$) و ضریب کاهش مقاومت ($R_y$)',
    titleEn: 'Core Seismic Parameters: Yield ($f_y,\\; u_y$), Ductility ($\\mu$) & Strength Reduction ($R_y$)',
    summaryFa:
      'تعریف نیروی تسلیم $f_y$، تغییرشکل تسلیم $u_y$، ضریب شکل‌پذیری $\\mu = u_m / u_y$ (مثلاً $\\mu = 5$) و ضریب کاهش مقاومت $R_y$ برای طراحی با نیروی ۴ تا ۶ برابر کمتر از تقاضای الاستیک ($R_y = 1$ معادل گاوصندوق صلب).',
    summaryEn:
      'Defining yield force $f_y$, yield drift $u_y$, ductility factor $\\mu = u_m / u_y$ (e.g. $\\mu = 5$), and yield-strength reduction factor $R_y$ cutting design forces $4\\times$–$6\\times$ below elastic demand.',
  },
  {
    id: 'ch4',
    index: 4,
    timeSec: 505,
    sectionRef: 'Sec. 7.3–7.4',
    titleFa: 'معادله حرکت غیرخطی (مسابقه طناب‌کشی)، حافظه تغییرشکل و بی‌بعدسازی ظرفیت و تقاضا',
    titleEn: 'Nonlinear Equation of Motion, Deformation History & Normalized Capacity–Demand',
    summaryFa:
      'نیروی بازگرداننده به مسیر قبلی تغییرشکل وابسته است. برای مدل ایده‌آل با شروع از سکون، دو برابر کردن شتاب زمین همان اثر نصف کردن مقاومت تسلیم را بر پاسخ نرمال‌شدهٔ $\\mu(t)$ دارد.',
    summaryEn:
      'Restoring force depends on deformation history. For a perfectly plastic system starting from rest, doubling ground acceleration has the same effect on normalized $\\mu(t)$ as halving yield strength.',
  },
  {
    id: 'ch5',
    index: 5,
    timeSec: 662,
    sectionRef: 'Sec. 7.5–7.6 & 7.9',
    titleFa: 'بقای انرژی، استهلاک انرژی هیسترتیک (داغ شدن گیره) و طیف پاسخ غیرالاستیک',
    titleEn: 'Energy Balance, Hysteretic Dissipation & Inelastic Response Spectra (Crumple Zone)',
    summaryFa:
      'انرژی ورودی در حرکت نسبی به انرژی جنبشی، انرژی کرنشی برگشت‌پذیر و اتلاف از راه میرایی ویسکوز و تسلیم تقسیم می‌شود. در طیف غیرالاستیک، برای شکل‌پذیری هدف مقاومت لازم را پیدا می‌کنیم.',
    summaryEn:
      'The energy balance includes kinetic and recoverable strain energy, viscous losses and plastic work. The inelastic spectrum gives the strength required for a target ductility.',
  },
  {
    id: 'ch6',
    index: 6,
    timeSec: 884,
    sectionRef: 'Sec. 7.11–7.12',
    titleFa: 'ارزیابی قاب کوتاه‌دوره با $R_y\\approx 2.65$ و نقش محصورشدگی بتن',
    titleEn: 'Assessing a short-period frame with $R_y\\approx 2.65$ and concrete confinement',
    summaryFa:
      'در مثال ۷٫۲ با تقاضای الاستیک $1.355W$ و مقاومت تسلیم $0.512W$، ضریب کاهش حدود ۲٫۶۵ و تقاضای شکل‌پذیری حدود ۴ است. جزئیات محصورشدگی بتن بر ظرفیت تغییرشکل اثر می‌گذارد.',
    summaryEn:
      'Example 7.2 uses elastic demand $1.355W$ and yield strength $0.512W$. The reduction factor is about 2.65 and ductility demand about 4. Confinement details influence available ductility.',
  },
  {
    id: 'ch7',
    index: 7,
    timeSec: 1120,
    sectionRef: 'Sec. 7.11–7.12',
    titleFa: 'طراحی بر اساس تغییرمکان (پایه پل)، قواعد جابه‌جایی مساوی در برابر انرژی مساوی و جمع‌بندی',
    titleEn: 'Displacement-Based Design (Bridge Pier), Equal-Displacement vs. Equal-Energy & Wrap-Up',
    summaryFa:
      'در طراحی بر پایهٔ تغییرمکان، حد حرکت قابل‌قبول پایهٔ پل را تعیین می‌کنیم. تقریب‌های انرژی برابر و تغییرمکان برابر هر کدام در شاخهٔ مشخصی از طیف طرح کاربرد دارند.',
    summaryEn:
      'Displacement-based design starts from an acceptable pier displacement. Equal energy and equal displacement apply to specific branches of the design spectrum.',
  },
] as const;

export const CHOPRA_CH08_AUDIO_CHAPTERS: readonly ChopraAudioChapter[] = [
  {
    id: 'ch1',
    index: 1,
    timeSec: 0,
    sectionRef: 'Sec. 8.1',
    titleFa: 'مقدمه: تقلیل آسمان‌خراش با بی‌نهایت درجه آزادی به یک نقطه متحرک و پل ورود به فصل ۹',
    titleEn: 'Intro: Reducing an Infinite-DOF Skyscraper to One Point & Bridge to Ch. 9',
    summaryFa:
      'نوسان آسمان‌خراش و سازه‌های پیوسته مانند دودکش بلند و سد بتنی با بی‌نهایت درجه آزادی در زلزله؛ چرایی تبدیل کل سیستم به یک دستگاه یک‌درجه‌آزادی تعمیم‌یافته به‌عنوان پل ورود به فصل ۹ (MDOF).',
    summaryEn:
      'How an infinite-DOF skyscraper, tall chimney, or concrete dam sways in an earthquake—and how Chapter 8 compresses it into a generalized SDOF system bridging Chapters 1–7 to MDOF (Ch. 9).',
  },
  {
    id: 'ch2',
    index: 2,
    timeSec: 125,
    sectionRef: 'Sec. 8.1',
    titleFa: 'جداسازی مکان و زمان ($u(x,t) = \\psi(x)z(t)$)، تمثیل گروه رقصندگان و پارامترهای تعمیم‌یافته',
    titleEn: 'Space–Time Separation ($u(x,t) = \\psi(x)z(t)$), Dance-Troupe Analogy & Generalized Parameters',
    summaryFa:
      'فرض جداسازی شکل تغییرشکل مکانی $\\psi(x)$ از مختصه تعمیم‌یافته زمانی $z(t)$ (تمثیل رهبر گروه رقصندگان) و فشرده‌سازی معادله حرکت در قالب $\\tilde{m}\\ddot{z} + \\tilde{c}\\dot{z} + \\tilde{k}z = \\tilde{p}(t)$.',
    summaryEn:
      'Separating spatial shape $\\psi(x)$ from temporal coordinate $z(t)$ (dance-troupe leader analogy) to compress full structural dynamics into $\\tilde{m}\\ddot{z} + \\tilde{c}\\dot{z} + \\tilde{k}z = \\tilde{p}(t)$.',
  },
  {
    id: 'ch3',
    index: 3,
    timeSec: 308,
    sectionRef: 'Sec. 8.2 & App. 8',
    titleFa: 'مثال ۸.۱ (الاکلنگ میله صلب)، اصل دالامبر، ضمیمه ۸ ($I_G = mR^2/2$) و بار کمانش بحرانی ($Q_{\\text{cr}}$)',
    titleEn: 'Example 8.1 Rigid Bar, d’Alembert & App. 8 ($I_G = mR^2/2$) + Critical Buckling Load ($Q_{\\text{cr}}$)',
    summaryFa:
      'حذف نیروهای داخلی لولا در میله صلب با جرم گسترده و دیسک انتهایی از طریق لنگرگیری و لختی دورانی دیسک حول مرکز جرم $I_G = mR^2/2$؛ اثر نیروی محوری فشاری $Q$ در کاهش سختی و صفر شدن $\\omega_n$ در $Q_{\\text{cr}} = \\frac{9}{16}kL$.',
    summaryEn:
      'Bypassing internal hinge reactions on a rigid bar with end disk via moment equilibrium and the disk’s centroidal inertia $I_G = mR^2/2$; showing how axial load $Q$ softens stiffness until $\\omega_n \\to 0$ at $Q_{\\text{cr}} = \\frac{9}{16}kL$.',
  },
  {
    id: 'ch4',
    index: 4,
    timeSec: 546,
    sectionRef: 'Sec. 8.3',
    titleFa: 'سازه‌های پیوسته منعطف، اصل کار مجازی ($\\delta W_E = \\delta W_I$) و شرایط مرزی پایه گیردار',
    titleEn: 'Flexible Continuous Structures, Virtual Work ($\\delta W_E = \\delta W_I$) & Fixed-Base Boundary Conditions',
    summaryFa:
      'استخراج انتگرال‌های تعمیم‌یافته $\\tilde{m} = \\int_0^L m(x)\\psi^2(x)\\,dx$، $\\tilde{k} = \\int_0^L EI[\\psi\'\'(x)]^2\\,dx$ و نیروی لرزه‌ای مؤثر $-\\tilde{L}\\ddot{u}_g(t)$ با رعایت اجباری $\\psi(0)=0$ و $\\psi\'(0)=0$.',
    summaryEn:
      'Deriving $\\tilde{m} = \\int_0^L m(x)\\psi^2(x)\\,dx$, $\\tilde{k} = \\int_0^L EI[\\psi\'\'(x)]^2\\,dx$, and seismic forcing $-\\tilde{L}\\ddot{u}_g(t)$ via virtual work while enforcing fixed-base $\\psi(0) = \\psi\'(0) = 0$.',
  },
  {
    id: 'ch5',
    index: 5,
    timeSec: 750,
    sectionRef: 'Sec. 8.3 & Der. 8.1',
    titleFa: 'تله مشتق‌گیری در مثال ۸.۳ دودکش ($\\psi = 1 - \\cos\\frac{\\pi x}{2L}$) و نجات با نیروهای استاتیکی معادل',
    titleEn: 'Example 8.3 Chimney Differentiation Trap ($\\psi = 1 - \\cos\\frac{\\pi x}{2L}$) & Equivalent Static Rescue',
    summaryFa:
      'هشدار چوپرا درباره تشدید خطای مشتق دوم و سوم تابع شکل تقریبی برای لنگر و برش؛ راهکار اثبات ۸.۱ با نیروی اینرسی استاتیکی معادل $f_S(x,t) = \\omega_n^2 m(x)\\psi(x)z(t)$ و برآورد برش پایه $V_b = 2518\\,\\text{kips}$ ($7.49\\%$ وزن).',
    summaryEn:
      'Chopra’s warning against differentiating an approximate shape twice/thrice for moment and shear; Derivation 8.1 rescues accuracy via equivalent static forces $f_S(x,t) = \\omega_n^2 m(x)\\psi(x)z(t)$ yielding $V_b = 2518\\,\\text{kips}$ ($7.49\\%W$).',
  },
  {
    id: 'ch6',
    index: 6,
    timeSec: 934,
    sectionRef: 'Sec. 8.4',
    titleFa: 'ساختمان‌های چندطبقه برشی (جرم متمرکز) و گذار از انتگرال به جبر ماتریسی ($\\tilde{m} = \\boldsymbol{\\psi}^T\\mathbf{m}\\boldsymbol{\\psi}$)',
    titleEn: 'Lumped-Mass Multistory Shear Buildings & Matrix Algebra ($\\tilde{m} = \\boldsymbol{\\psi}^T\\mathbf{m}\\boldsymbol{\\psi}$)',
    summaryFa:
      'مدل‌سازی ساختمان ۵۰ طبقه با سختی طبقه $\\sum 12EI/h^3$؛ جایگزینی انتگرال‌های پیوسته با بردار شکل $\\boldsymbol{\\psi}$ و ماتریس‌های $\\mathbf{m}$ و $\\mathbf{k}$ برای تقلیل کل برج به مقادیر اسکالر $\\tilde{m}$ و $\\tilde{k}$.',
    summaryEn:
      'Modeling a 50-story lumped-mass shear frame ($\\sum 12EI/h^3$) by replacing continuous integrals with shape vector $\\boldsymbol{\\psi}$ and matrices $\\mathbf{m}, \\mathbf{k}$ to form scalar $\\tilde{m}$ and $\\tilde{k}$.',
  },
  {
    id: 'ch7',
    index: 7,
    timeSec: 1073,
    sectionRef: 'Sec. 8.5–8.6 → Ch. 9',
    titleFa: 'روش ریلی (تغییرشکل استاتیکی وزن طبقات)، پل ورود به فصل ۹ (MDOF) و چالش اخلاق مهندسی',
    titleEn: 'Rayleigh’s Method (Static Gravity-Load Shape), Bridge to Ch. 9 (MDOF) & Modeling Ethics',
    summaryFa:
      'انتخاب تابع شکل دقیق در بخش ۸.۶ با اعمال بارهای جانبی متناسب با وزن طبقات (روش ریلی)؛ گذار به فصل ۹ (سیستم‌های چنددرجه‌آزادی) و تأمل نهایی درباره خطر تحریک مودهای بالاتر نادیده‌گرفته‌شده در زلزله واقعی.',
    summaryEn:
      'Choosing an accurate shape function via Section 8.6 Rayleigh’s Method (lateral loads proportional to floor weights), stepping into Chapter 9 MDOF analysis, and reflecting on the danger of unmodeled higher earthquake modes.',
  },
] as const;

export const CHOPRA_CH01_AUDIO_EPISODE: ChopraAudioEpisode = {
  id: 'chopra-ch01',
  chapterBadge: 'CH. 1',
  gradientId: 'ch01-audio-wave',
  testId: 'chopra-ch01-audio-player',
  audioUrl: CHOPRA_CH01_AUDIO_URL,
  fallbackAudioUrl: CHOPRA_CH01_AUDIO_FALLBACK_URL,
  localAudioUrl: `/assets/aistudio/${CHOPRA_CH01_AUDIO_FILE}`,
  downloadName: CHOPRA_CH01_AUDIO_DOWNLOAD_NAME,
  defaultDurationSec: CHOPRA_CH01_AUDIO_DEFAULT_DURATION_SEC,
  kickerFa: 'پادکست صوتی جامع · فصل ۱ چوپرا (ویرایش چهارم)',
  kickerEn: 'Deep-Dive Audio Lecture · Chopra 4e Chapter 1',
  titleFa: 'اصل دالامبر، معادله حرکت سازه‌ها و نیروی مؤثر زلزله',
  titleEn: "d'Alembert's Principle, Equations of Motion & Effective Earthquake Force",
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق و شهودی فصل اول — از ایده‌آل‌سازی',
  subtitleFaCode: 'SDOF',
  subtitleFaSuffix: 'تا نیروی استاتیکی معادل ($f_S = ku_o$) و اصل برهم‌نهی.',
  subtitleEn:
    'Interactive two-host educational podcast walking through SDOF idealization, damping, dynamic equilibrium, seismic drift ($-m\\ddot{u}_g$), and superposition.',
  downloadAriaFa: 'دانلود فایل صوتی فصل ۱',
  downloadAriaEn: 'Download Chapter 1 audio',
  scrubberAriaFa: 'نوار زمان پادکست فصل ۱ چوپرا',
  scrubberAriaEn: 'Chopra Chapter 1 podcast timeline',
  playAriaFa: 'پخش پادکست فصل ۱',
  playAriaEn: 'Play Chapter 1 podcast',
  chapters: CHOPRA_CH01_AUDIO_CHAPTERS,
};

export const CHOPRA_CH02_AUDIO_EPISODE: ChopraAudioEpisode = {
  id: 'chopra-ch02',
  chapterBadge: 'CH. 2',
  gradientId: 'ch02-audio-wave',
  testId: 'chopra-ch02-audio-player',
  audioUrl: CHOPRA_CH02_AUDIO_URL,
  fallbackAudioUrl: CHOPRA_CH02_AUDIO_FALLBACK_URL,
  localAudioUrl: `/assets/aistudio/${CHOPRA_CH02_AUDIO_FILE}`,
  downloadName: CHOPRA_CH02_AUDIO_DOWNLOAD_NAME,
  defaultDurationSec: CHOPRA_CH02_AUDIO_DEFAULT_DURATION_SEC,
  kickerFa: 'پادکست صوتی جامع · فصل ۲ چوپرا (ویرایش چهارم)',
  kickerEn: 'Deep-Dive Audio Lecture · Chopra 4e Chapter 2',
  titleFa: 'فیزیک سیستم یک‌درجه‌آزادی در زلزله، ارتعاش آزاد و اثر پی–دلتا',
  titleEn: 'SDOF Seismic Physics, Free Vibration, Damping & Gravity $P\\text{–}\\Delta$ Effect',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل دوم — از مدل آبنبات‌چوبی',
  subtitleFaCode: '$\\text{SDOF} / \\omega_n$',
  subtitleFaSuffix: 'و مثال عددی مخزن ۱۰۰ تنی تا میرایی ویسکوز ($\\zeta$)، اثر $P\\text{–}\\Delta$ و اصطکاک کولمب.',
  subtitleEn:
    'Two-host educational deep dive into free vibration, natural frequency ($\\omega_n$), viscous damping ($\\zeta$), the 100-ton water tank seismic example, $P\\text{–}\\Delta$ effects, and Coulomb friction.',
  downloadAriaFa: 'دانلود فایل صوتی فصل ۲',
  downloadAriaEn: 'Download Chapter 2 audio',
  scrubberAriaFa: 'نوار زمان پادکست فصل ۲ چوپرا',
  scrubberAriaEn: 'Chopra Chapter 2 podcast timeline',
  playAriaFa: 'پخش پادکست فصل ۲',
  playAriaEn: 'Play Chapter 2 podcast',
  chapters: CHOPRA_CH02_AUDIO_CHAPTERS,
};

export const CHOPRA_CH03_AUDIO_EPISODE: ChopraAudioEpisode = {
  id: 'chopra-ch03',
  chapterBadge: 'CH. 3',
  gradientId: 'ch03-audio-wave',
  testId: 'chopra-ch03-audio-player',
  audioUrl: CHOPRA_CH03_AUDIO_URL,
  fallbackAudioUrl: CHOPRA_CH03_AUDIO_FALLBACK_URL,
  localAudioUrl: `/assets/aistudio/${CHOPRA_CH03_AUDIO_FILE}`,
  downloadName: CHOPRA_CH03_AUDIO_DOWNLOAD_NAME,
  defaultDurationSec: CHOPRA_CH03_AUDIO_DEFAULT_DURATION_SEC,
  kickerFa: 'پادکست صوتی جامع · فصل ۳ چوپرا (ویرایش چهارم)',
  kickerEn: 'Deep-Dive Audio Lecture · Chopra 4e Chapter 3',
  titleFa: 'پاسخ سازه‌ها به نیروهای هارمونیک و تناوبی، تشدید و سری فوریه',
  titleEn: 'Harmonic & Periodic Excitations, Resonance, Four-Way Log Plot & Fourier Series',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل سوم — از ضریب بزرگنمایی',
  subtitleFaCode: '$R_d / R_v / R_a$',
  subtitleFaSuffix: 'و راز فاز $90^\\circ$ تا مثال ۳.۱، میرایی لزج معادل و دام شتاب هارمونیک‌های بالا.',
  subtitleEn:
    'Two-host educational deep dive into dynamic magnification factors ($R_d, R_v, R_a$), $90^\\circ$ phase lag, four-way log plots, Example 3.1 shaker testing, equivalent viscous damping, and Fourier series.',
  downloadAriaFa: 'دانلود فایل صوتی فصل ۳',
  downloadAriaEn: 'Download Chapter 3 audio',
  scrubberAriaFa: 'نوار زمان پادکست فصل ۳ چوپرا',
  scrubberAriaEn: 'Chopra Chapter 3 podcast timeline',
  playAriaFa: 'پخش پادکست فصل ۳',
  playAriaEn: 'Play Chapter 3 podcast',
  chapters: CHOPRA_CH03_AUDIO_CHAPTERS,
};

export const CHOPRA_CH04_AUDIO_EPISODE: ChopraAudioEpisode = {
  id: 'chopra-ch04',
  chapterBadge: 'CH. 4',
  gradientId: 'ch04-audio-wave',
  testId: 'chopra-ch04-audio-player',
  audioUrl: CHOPRA_CH04_AUDIO_URL,
  fallbackAudioUrl: CHOPRA_CH04_AUDIO_FALLBACK_URL,
  localAudioUrl: `/assets/aistudio/${CHOPRA_CH04_AUDIO_FILE}`,
  downloadName: CHOPRA_CH04_AUDIO_DOWNLOAD_NAME,
  defaultDurationSec: CHOPRA_CH04_AUDIO_DEFAULT_DURATION_SEC,
  kickerFa: 'پادکست صوتی جامع · فصل ۴ چوپرا (ویرایش چهارم)',
  kickerEn: 'Deep-Dive Audio Lecture · Chopra 4e Chapter 4',
  titleFa: 'انتگرال دوهامل، پاسخ ضربه‌ای و پالسی، طیف شوک و تحریک پایه',
  titleEn: "Duhamel's Integral, Step & Pulse Response, Shock Spectra & Base Excitation",
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل چهارم — از تابع دلتای دیراک و',
  subtitleFaCode: '$\\text{Duhamel} \\;/\\; t_d / T_n$',
  subtitleFaSuffix: 'تا بار پله‌ای ($R_d = 2$)، مثال ۴.۲ مخزن آب و تله شتاب سرعت‌گیر در مثال ۴.۳.',
  subtitleEn:
    "Two-host educational deep dive into Dirac delta impulse, Duhamel's integral, step loads ($R_d = 2$), shock spectra ($t_d / T_n$), Example 4.2 blast tank, and Example 4.3 speed-bump acceleration.",
  downloadAriaFa: 'دانلود فایل صوتی فصل ۴',
  downloadAriaEn: 'Download Chapter 4 audio',
  scrubberAriaFa: 'نوار زمان پادکست فصل ۴ چوپرا',
  scrubberAriaEn: 'Chopra Chapter 4 podcast timeline',
  playAriaFa: 'پخش پادکست فصل ۴',
  playAriaEn: 'Play Chapter 4 podcast',
  chapters: CHOPRA_CH04_AUDIO_CHAPTERS,
};

export const CHOPRA_CH05_AUDIO_EPISODE: ChopraAudioEpisode = {
  id: 'chopra-ch05',
  chapterBadge: 'CH. 5',
  gradientId: 'ch05-audio-wave',
  testId: 'chopra-ch05-audio-player',
  audioUrl: CHOPRA_CH05_AUDIO_URL,
  fallbackAudioUrl: CHOPRA_CH05_AUDIO_FALLBACK_URL,
  localAudioUrl: `/assets/aistudio/${CHOPRA_CH05_AUDIO_FILE}`,
  downloadName: CHOPRA_CH05_AUDIO_DOWNLOAD_NAME,
  defaultDurationSec: CHOPRA_CH05_AUDIO_DEFAULT_DURATION_SEC,
  kickerFa: 'پادکست صوتی جامع · فصل ۵ چوپرا (ویرایش چهارم)',
  kickerEn: 'Deep-Dive Audio Lecture · Chopra 4e Chapter 5',
  titleFa: 'تحلیل گام‌به‌گام زمانی، تفاضل مرکزی، نیومارک و تکرار غیرخطی نیوتن–رافسون',
  titleEn: 'Time-Stepping Numerical Analysis, Central Difference, Newmark & Nonlinear Newton–Raphson',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل پنجم — از انتگرال‌گیری عددی',
  subtitleFaCode: '$\\Delta t \\;/\\; \\text{Newmark}$',
  subtitleFaSuffix:
    'تا روش تفاضل مرکزی ($\\hat{k}u_{i+1} = \\hat{p}_i$)، خانواده ضمنی نیومارک و تکرار نیوتن–رافسون ($k_T$).',
  subtitleEn:
    'Two-host educational deep dive into time-stepping numerical integration, central difference ($\\Delta t / T_n < 1/\\pi$), Newmark’s family ($\\gamma = 1/2, \\beta = 1/6, 1/4$), and nonlinear Newton–Raphson ($k_T$).',
  downloadAriaFa: 'دانلود فایل صوتی فصل ۵',
  downloadAriaEn: 'Download Chapter 5 audio',
  scrubberAriaFa: 'نوار زمان پادکست فصل ۵ چوپرا',
  scrubberAriaEn: 'Chopra Chapter 5 podcast timeline',
  playAriaFa: 'پخش پادکست فصل ۵',
  playAriaEn: 'Play Chapter 5 podcast',
  chapters: CHOPRA_CH05_AUDIO_CHAPTERS,
};

export const CHOPRA_CH06_AUDIO_EPISODE: ChopraAudioEpisode = {
  id: 'chopra-ch06',
  chapterBadge: 'CH. 6',
  gradientId: 'ch06-audio-wave',
  testId: 'chopra-ch06-audio-player',
  audioUrl: CHOPRA_CH06_AUDIO_URL,
  fallbackAudioUrl: CHOPRA_CH06_AUDIO_FALLBACK_URL,
  localAudioUrl: `/assets/aistudio/${CHOPRA_CH06_AUDIO_FILE}`,
  downloadName: CHOPRA_CH06_AUDIO_DOWNLOAD_NAME,
  defaultDurationSec: CHOPRA_CH06_AUDIO_DEFAULT_DURATION_SEC,
  kickerFa: 'پادکست صوتی جامع · فصل ۶ چوپرا (ویرایش چهارم)',
  kickerEn: 'Deep-Dive Audio Lecture · Chopra 4e Chapter 6',
  titleFa: 'پاسخ لرزه‌ای سیستم‌های خطی، طیف پاسخ و نیروی استاتیکی معادل زلزله',
  titleEn: 'Earthquake Response of Linear Systems, Response Spectra & Equivalent Static Force',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل ششم — از معادله حرکت لرزه‌ای و',
  subtitleFaCode: '$D\\text{–}V\\text{–}A$',
  subtitleFaSuffix:
    'تا نیروی استاتیکی معادل ($f_S = mA$)، نمودار سه‌گانه ال‌سنترو، مثال ۶.۴ و تله اثر ستون کوتاه (مثال ۶.۵).',
  subtitleEn:
    'Two-host educational deep dive into seismic response ($-m\\ddot{u}_g$), pounding, equivalent static force ($f_S = mA$), $D\\text{–}V\\text{–}A$ tripartite spectra, Example 6.4 base shear, and Example 6.5 short-column trap.',
  downloadAriaFa: 'دانلود فایل صوتی فصل ۶',
  downloadAriaEn: 'Download Chapter 6 audio',
  scrubberAriaFa: 'نوار زمان پادکست فصل ۶ چوپرا',
  scrubberAriaEn: 'Chopra Chapter 6 podcast timeline',
  playAriaFa: 'پخش پادکست فصل ۶',
  playAriaEn: 'Play Chapter 6 podcast',
  chapters: CHOPRA_CH06_AUDIO_CHAPTERS,
};

export const CHOPRA_CH07_AUDIO_EPISODE: ChopraAudioEpisode = {
  id: 'chopra-ch07',
  chapterBadge: 'CH. 7',
  gradientId: 'ch07-audio-wave',
  testId: 'chopra-ch07-audio-player',
  audioUrl: CHOPRA_CH07_AUDIO_URL,
  fallbackAudioUrl: CHOPRA_CH07_AUDIO_FALLBACK_URL,
  localAudioUrl: `/assets/aistudio/${CHOPRA_CH07_AUDIO_FILE}`,
  downloadName: CHOPRA_CH07_AUDIO_DOWNLOAD_NAME,
  defaultDurationSec: CHOPRA_CH07_AUDIO_DEFAULT_DURATION_SEC,
  kickerFa: 'پادکست صوتی جامع · فصل ۷ چوپرا (ویرایش چهارم)',
  kickerEn: 'Deep-Dive Audio Lecture · Chopra 4e Chapter 7',
  titleFa: 'پاسخ لرزه‌ای سیستم‌های غیرالاستیک، شکل‌پذیری و هنر تسلیم کنترل‌شده',
  titleEn: 'Earthquake Response of Inelastic Systems, Ductility & Controlled Yielding',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل هفتم — از حلقه‌های هیسترزیس و',
  subtitleFaCode: '$\\mu \\;/\\; R_y$',
  subtitleFaSuffix:
    'تا نیروی تسلیم ($f_y$)، تغییرشکل تسلیم ($u_y$)، استهلاک انرژی هیسترتیک و قواعد جابه‌جایی و انرژی مساوی.',
  subtitleEn:
    'Two-host educational deep dive into controlled yielding, hysteresis loops, elastoplastic modeling ($f_y,\\; u_y$), ductility ($\\mu = u_m / u_y$), strength reduction ($R_y$), concrete confinement, and equal-displacement vs. equal-energy rules.',
  downloadAriaFa: 'دانلود فایل صوتی فصل ۷',
  downloadAriaEn: 'Download Chapter 7 audio',
  scrubberAriaFa: 'نوار زمان پادکست فصل ۷ چوپرا',
  scrubberAriaEn: 'Chopra Chapter 7 podcast timeline',
  playAriaFa: 'پخش پادکست فصل ۷',
  playAriaEn: 'Play Chapter 7 podcast',
  chapters: CHOPRA_CH07_AUDIO_CHAPTERS,
};

export const CHOPRA_CH08_AUDIO_EPISODE: ChopraAudioEpisode = {
  id: 'chopra-ch08',
  chapterBadge: 'CH. 8',
  gradientId: 'ch08-audio-wave',
  testId: 'chopra-ch08-audio-player',
  audioUrl: CHOPRA_CH08_AUDIO_URL,
  fallbackAudioUrl: CHOPRA_CH08_AUDIO_FALLBACK_URL,
  localAudioUrl: `/assets/aistudio/${CHOPRA_CH08_AUDIO_FILE}`,
  downloadName: CHOPRA_CH08_AUDIO_DOWNLOAD_NAME,
  defaultDurationSec: CHOPRA_CH08_AUDIO_DEFAULT_DURATION_SEC,
  kickerFa: 'پادکست صوتی جامع · فصل ۸ چوپرا (ویرایش چهارم)',
  kickerEn: 'Deep-Dive Audio Lecture · Chopra 4e Chapter 8',
  titleFa: 'سیستم‌های یک‌درجه‌آزادی تعمیم‌یافته، کار مجازی و روش ریلی',
  titleEn: 'Generalized SDOF Systems, Virtual Work & Rayleigh’s Method',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل هشتم — از جداسازی',
  subtitleFaCode: '$u(x,t) = \\psi(x)z(t)$',
  subtitleFaSuffix:
    'و بار کمانش ($Q_{\\text{cr}}$) تا اصل کار مجازی، تله مشتق‌گیری دودکش، جبر ماتریسی و روش ریلی.',
  subtitleEn:
    'Two-host educational deep dive into space–time separation ($u(x,t) = \\psi(x)z(t)$), rigid-bar buckling ($Q_{\\text{cr}}$), virtual work, equivalent static forces, matrix algebra ($\\tilde{m} = \\boldsymbol{\\psi}^T\\mathbf{m}\\boldsymbol{\\psi}$), and Rayleigh’s Method.',
  downloadAriaFa: 'دانلود فایل صوتی فصل ۸',
  downloadAriaEn: 'Download Chapter 8 audio',
  scrubberAriaFa: 'نوار زمان پادکست فصل ۸ چوپرا',
  scrubberAriaEn: 'Chopra Chapter 8 podcast timeline',
  playAriaFa: 'پخش پادکست فصل ۸',
  playAriaEn: 'Play Chapter 8 podcast',
  chapters: CHOPRA_CH08_AUDIO_CHAPTERS,
};

interface ChopraSectionSeed {
  sectionRef: string;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
}

interface ChopraRepoAudioSpec {
  chapterNum: number;
  slug: string;
  durationSec: number;
  titleFa: string;
  titleEn: string;
  subtitleFaPrefix: string;
  subtitleFaCode: string;
  subtitleFaSuffix: string;
  subtitleEn: string;
  sections: readonly ChopraSectionSeed[];
}

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;
const toFaNum = (n: number) => String(n).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);

function buildSectionChapters(
  durationSec: number,
  sections: readonly ChopraSectionSeed[]
): readonly ChopraAudioChapter[] {
  const total = sections.length;
  return sections.map((sec, idx) => ({
    id: `ch${idx + 1}`,
    index: idx + 1,
    timeSec: idx === 0 ? 0 : Math.floor((durationSec * idx) / total),
    sectionRef: sec.sectionRef,
    titleFa: sec.titleFa,
    titleEn: sec.titleEn,
    summaryFa: sec.summaryFa,
    summaryEn: sec.summaryEn,
  }));
}

function createChopraRepoAudioEpisode(spec: ChopraRepoAudioSpec): ChopraAudioEpisode {
  const padded = String(spec.chapterNum).padStart(2, '0');
  const faNum = toFaNum(spec.chapterNum);
  const urls = resolveMediaRepoUrls(`audio/fac07/chopra/ch${padded}.m4a`);
  return {
    id: `chopra-ch${padded}`,
    chapterBadge: `CH. ${spec.chapterNum}`,
    gradientId: `ch${padded}-audio-wave`,
    testId: `chopra-ch${padded}-audio-player`,
    audioUrl: urls.primaryUrl,
    fallbackAudioUrl: urls.fallbackUrl,
    downloadName: `chopra-ch${padded}-${spec.slug}.m4a`,
    defaultDurationSec: spec.durationSec,
    kickerFa: `پادکست صوتی جامع · فصل ${faNum} چوپرا (ویرایش چهارم)`,
    kickerEn: `Deep-Dive Audio Lecture · Chopra 4e Chapter ${spec.chapterNum}`,
    titleFa: spec.titleFa,
    titleEn: spec.titleEn,
    subtitleFaPrefix: spec.subtitleFaPrefix,
    subtitleFaCode: spec.subtitleFaCode,
    subtitleFaSuffix: spec.subtitleFaSuffix,
    subtitleEn: spec.subtitleEn,
    downloadAriaFa: `دانلود فایل صوتی فصل ${faNum}`,
    downloadAriaEn: `Download Chapter ${spec.chapterNum} audio`,
    scrubberAriaFa: `نوار زمان پادکست فصل ${faNum} چوپرا`,
    scrubberAriaEn: `Chopra Chapter ${spec.chapterNum} podcast timeline`,
    playAriaFa: `پخش پادکست فصل ${faNum}`,
    playAriaEn: `Play Chapter ${spec.chapterNum} podcast`,
    approximateChapters: true,
    chapters: buildSectionChapters(spec.durationSec, spec.sections),
  };
}

export const CHOPRA_CH09_AUDIO_EPISODE = createChopraRepoAudioEpisode({
  chapterNum: 9,
  slug: 'mdof-equations-of-motion',
  durationSec: 1703, // 28:23
  titleFa: 'معادلات حرکت MDOF، تراکم استاتیکی، پلان نامتقارن و تحریک چندتکیه‌گاهی',
  titleEn: 'MDOF Equations of Motion, Static Condensation, Torsion & Multi-Support Excitation',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل نهم — از ماتریس جرم و سختی',
  subtitleFaCode: '$\\mathbf{m}\\ddot{\\mathbf{u}} + \\mathbf{c}\\dot{\\mathbf{u}} + \\mathbf{k}\\mathbf{u} = \\mathbf{p}(t)$',
  subtitleFaSuffix: 'تا تراکم استاتیکی، پیچش پلان نامتقارن و تحریک چندتکیه‌گاهی.',
  subtitleEn:
    'Two-host educational deep dive into MDOF mass/stiffness matrices, static condensation, torsional coupling, and multi-support seismic excitation.',
  sections: [
    {
      sectionRef: 'Sec. 9.1',
      titleFa: 'ساختمان برشی دوطبقه و تشکیل ماتریس‌های جرم، میرایی و سختی',
      titleEn: 'Two-Story Shear Building & $\\mathbf{m}, \\mathbf{c}, \\mathbf{k}$ Matrices',
      summaryFa: 'تعریف درجات آزادی جانبی و تشکیل معادله ماتریسی تعادل دینامیکی برای قاب برشی ساده.',
      summaryEn: 'Defining lateral DOFs and assembling the matrix equation of motion for a simple shear frame.',
    },
    {
      sectionRef: 'Sec. 9.2',
      titleFa: 'رویکرد کلی سیستم‌های خطی و ماتریس جرم متمرکز و سازگار',
      titleEn: 'General Linear Systems & Stiffness / Mass Formulations',
      summaryFa: 'تعیین ضرایب سختی و انعطاف‌پذیری و مقایسه جرم متمرکز با ماتریس جرم سازگار.',
      summaryEn: 'Deriving stiffness and flexibility influence coefficients alongside lumped and consistent mass.',
    },
    {
      sectionRef: 'Sec. 9.3',
      titleFa: 'تراکم استاتیکی و حذف درجات آزادی بدون جرم',
      titleEn: 'Static Condensation of Massless DOFs',
      summaryFa: 'حذف دوران گره‌ها و مختصات فاقد اینرسی برای کاهش ابعاد ماتریس سختی ($\\hat{\\mathbf{k}}_{tt}$).',
      summaryEn: 'Eliminating rotational and massless DOFs to obtain the condensed stiffness matrix ($\\hat{\\mathbf{k}}_{tt}$).',
    },
    {
      sectionRef: 'Sec. 9.4',
      titleFa: 'سیستم‌های متقارن تحت حرکت زمین و بردار نفوذ',
      titleEn: 'Symmetric-Plan Systems Under Ground Motion',
      summaryFa: 'معادله حرکت لرزه‌ای با بردار نفوذ $\\boldsymbol{\\iota}$ و نیروی مؤثر زلزله $-\\mathbf{m}\\boldsymbol{\\iota}\\ddot{u}_g(t)$.',
      summaryEn: 'Seismic equation of motion with influence vector $\\boldsymbol{\\iota}$ and effective force $-\\mathbf{m}\\boldsymbol{\\iota}\\ddot{u}_g(t)$.',
    },
    {
      sectionRef: 'Sec. 9.5–9.6',
      titleFa: 'ساختمان‌های با پلان نامتقارن و کوپلینگ انتقالی–پیچشی',
      titleEn: 'Unsymmetric-Plan Buildings & Torsional Coupling',
      summaryFa: 'تشکیل مدل سه‌درجه‌آزادی به ازای هر طبقه صلب در سازه‌های دارای برون‌محوری جرم و سختی.',
      summaryEn: 'Formulating $3N$-DOF rigid-diaphragm models for eccentric one-story and multistory buildings.',
    },
    {
      sectionRef: 'Sec. 9.7–9.8',
      titleFa: 'تحریک چندتکیه‌گاهی در پل‌ها و معادلات غیرالاستیک',
      titleEn: 'Multiple Support Excitation & Inelastic Systems',
      summaryFa: 'مدل‌سازی حرکت متفاوت تکیه‌گاه‌های پل‌های طویل و جایگزینی $\\mathbf{k}\\mathbf{u}$ با نیروی مقاوم غیرخطی $\\mathbf{f}_S(\\mathbf{u})$.',
      summaryEn: 'Multi-support seismic input for long bridges and nonlinear resisting forces $\\mathbf{f}_S(\\mathbf{u})$.',
    },
    {
      sectionRef: 'Sec. 9.9–9.11',
      titleFa: 'صورت‌بندی مسئله، نیروهای داخلی و مرور روش‌های حل',
      titleEn: 'Problem Statement, Element Forces & Solution Overview',
      summaryFa: 'استخراج نیروهای اعضا پس از حل تغییرمکان‌ها و نقشه راه تحلیل مودال و عددی در فصل‌های بعدی.',
      summaryEn: 'Recovering element forces from nodal displacements and previewing modal and numerical solvers.',
    },
  ],
});

export const CHOPRA_CH10_AUDIO_EPISODE = createChopraRepoAudioEpisode({
  chapterNum: 10,
  slug: 'mdof-free-vibration-eigenvalues',
  durationSec: 1481, // 24:41
  titleFa: 'ارتعاش آزاد سیستم‌های چنددرجه‌آزادی، مودهای طبیعی و محاسبه مقادیر ویژه',
  titleEn: 'Free Vibration of MDOF Systems, Natural Modes & Eigenvalue Computation',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل دهم — از مسئله مقادیر ویژه',
  subtitleFaCode: '$(\\mathbf{k} - \\omega_n^2\\mathbf{m})\\boldsymbol{\\phi}_n = \\mathbf{0}$',
  subtitleFaSuffix: 'تا تعامد مودها و حل عددی بردارهای ویژه.',
  subtitleEn:
    'Two-host educational deep dive into the generalized eigenvalue problem, natural frequencies, modal orthogonality, and eigensolvers.',
  sections: [
    {
      sectionRef: 'Sec. 10.1–10.2',
      titleFa: 'مسئله مقدار ویژه تعمیم‌یافته و فرکانس‌های طبیعی',
      titleEn: 'Generalized Eigenvalue Problem & Natural Modes',
      summaryFa: 'تعیین فرکانس‌ها ($\\omega_n$)، دوره‌های تناوب ($T_n$) و شکل مودهای طبیعی سیستم‌های نامیرا.',
      summaryEn: 'Solving for natural frequencies ($\\omega_n$), periods ($T_n$), and undamped mode shapes.',
    },
    {
      sectionRef: 'Sec. 10.3',
      titleFa: 'ماتریس مودال $\\boldsymbol{\\Phi}$ و ماتریس طیفی $\\boldsymbol{\\Omega}^2$',
      titleEn: 'Modal Matrix $\\boldsymbol{\\Phi}$ & Spectral Matrix $\\boldsymbol{\\Omega}^2$',
      summaryFa: 'تجمیع کل مودهای سازه در رابطه فشرده ماتریسی $\\mathbf{k}\\boldsymbol{\\Phi} = \\mathbf{m}\\boldsymbol{\\Phi}\\boldsymbol{\\Omega}^2$.',
      summaryEn: 'Collecting all natural modes into the compact matrix identity $\\mathbf{k}\\boldsymbol{\\Phi} = \\mathbf{m}\\boldsymbol{\\Phi}\\boldsymbol{\\Omega}^2$.',
    },
    {
      sectionRef: 'Sec. 10.4–10.5',
      titleFa: 'تعامد مودهای طبیعی و تفسیر فیزیکی با قضیه بتی',
      titleEn: 'Modal Orthogonality & Betti’s Reciprocal Theorem',
      summaryFa: 'اثبات تعامد شکل مودها نسبت به ماتریس‌های $\\mathbf{m}$ و $\\mathbf{k}$ و معنای انرژی کار متقابل.',
      summaryEn: 'Proving orthogonality with respect to $\\mathbf{m}$ and $\\mathbf{k}$ via Betti’s theorem.',
    },
    {
      sectionRef: 'Sec. 10.6–10.7',
      titleFa: 'نرمال‌سازی مودها و بسط مودال تغییرمکان‌ها',
      titleEn: 'Mode Normalization & Modal Expansion',
      summaryFa: 'نرمال‌سازی جرمی ($\\boldsymbol{\\Phi}^T\\mathbf{m}\\boldsymbol{\\Phi} = \\mathbf{I}$) و نمایش هر حرکت به‌صورت $\\mathbf{u} = \\sum \\boldsymbol{\\phi}_n q_n$.',
      summaryEn: 'Mass-normalizing modes ($\\boldsymbol{\\Phi}^T\\mathbf{m}\\boldsymbol{\\Phi} = \\mathbf{I}$) and expanding $\\mathbf{u} = \\sum \\boldsymbol{\\phi}_n q_n$.',
    },
    {
      sectionRef: 'Sec. 10.8–10.10',
      titleFa: 'حل ارتعاش آزاد نامیرا و سیستم‌های با میرایی کلاسیک',
      titleEn: 'Free Vibration: Undamped & Classically Damped',
      summaryFa: 'یافتن پاسخ زمانی از شرایط اولیه $\\mathbf{u}(0)$ و $\\dot{\\mathbf{u}}(0)$ در حضور میرایی کلاسیک و غیرکلاسیک.',
      summaryEn: 'Solving free-vibration histories from initial conditions for undamped and classically damped systems.',
    },
    {
      sectionRef: 'Sec. 10.11–10.12',
      titleFa: 'مرور روش‌های عددی مقدار ویژه و خارج‌قسمت ریلی',
      titleEn: 'Numerical Eigensolvers & Rayleigh’s Quotient',
      summaryFa: 'آشنایی با روش‌های زیرفضا، لانچوس، QR و خاصیت ایستایی خارج‌قسمت ریلی در سیستم‌های MDOF.',
      summaryEn: 'Overview of subspace iteration, Lanczos, QR, and stationarity of the MDOF Rayleigh quotient.',
    },
    {
      sectionRef: 'Sec. 10.13–10.15',
      titleFa: 'تکرار بردار معکوس، انتقال فرکانس و تجزیه چولسکی',
      titleEn: 'Inverse Iteration, Shifts & Cholesky Standard Form',
      summaryFa: 'تکنیک‌های عملی همگرایی سریع مودهای بالا و تبدیل مسئله تعمیم‌یافته به فرم استاندارد.',
      summaryEn: 'Accelerating eigensolutions with frequency shifts and transforming via Cholesky factorization.',
    },
  ],
});

export const CHOPRA_CH11_AUDIO_EPISODE = createChopraRepoAudioEpisode({
  chapterNum: 11,
  slug: 'damping-in-structures',
  durationSec: 1158, // 19:18
  titleFa: 'میرایی در سازه‌ها، داده‌های آزمایشگاهی و ماتریس‌های ریلی و کاگی',
  titleEn: 'Damping in Structures, Experimental Data, Rayleigh & Caughey Matrices',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل یازدهم — از ساخت ماتریس میرایی کلاسیک',
  subtitleFaCode: '$\\mathbf{c} = a_0\\mathbf{m} + a_1\\mathbf{k}$',
  subtitleFaSuffix: 'و سری کاگی تا میرایی غیرکلاسیک.',
  subtitleEn:
    'Two-host educational deep dive into experimental damping ratios, classical Rayleigh and Caughey damping matrices, and nonclassical damping.',
  sections: [
    {
      sectionRef: 'Sec. 11.1',
      titleFa: 'خواص ارتعاشی آزمایشگاهی ساختمان کتابخانه میلیکان',
      titleEn: 'Vibration Properties of Millikan Library Building',
      summaryFa: 'مقایسه نسبت میرایی اندازه‌گیری‌شده در آزمایش ارتعاش اجباری با پاسخ در زلزله واقعی.',
      summaryEn: 'Comparing forced-vibration test damping ratios against real earthquake recordings.',
    },
    {
      sectionRef: 'Sec. 11.2',
      titleFa: 'برآورد نسبت‌های میرایی مودال توصیه‌شده',
      titleEn: 'Estimating Modal Damping Ratios',
      summaryFa: 'انتخاب مقادیر مهندسی $\\zeta_n$ برای سازه‌های فولادی و بتنی در سطوح تنش کاری و نزدیک تسلیم.',
      summaryEn: 'Selecting practical modal damping ratios ($\\zeta_n$) for steel and concrete buildings.',
    },
    {
      sectionRef: 'Sec. 11.3',
      titleFa: 'چرایی و اصول تشکیل ماتریس میرایی $\\mathbf{c}$',
      titleEn: 'Why & How the Damping Matrix $\\mathbf{c}$ Is Formed',
      summaryFa: 'تفاوت ساخت ماتریس میرایی نسبت به $\\mathbf{m}$ و $\\mathbf{k}$ به‌دلیل تنوع منابع اتلاف انرژی.',
      summaryEn: 'Why $\\mathbf{c}$ is constructed from modal damping ratios rather than element properties alone.',
    },
    {
      sectionRef: 'Sec. 11.4',
      titleFa: 'ماتریس میرایی کلاسیک: ریلی، سری کاگی و برهم‌نهی مودال',
      titleEn: 'Classical Damping: Rayleigh, Caughey & Modal Superposition',
      summaryFa: 'محاسبه ضرایب $a_0$ و $a_1$ در میرایی ریلی ($\\mathbf{c} = a_0\\mathbf{m} + a_1\\mathbf{k}$) و تعمیم آن به کاگی.',
      summaryEn: 'Calibrating Rayleigh coefficients ($a_0, a_1$), Caughey series, and modal damping superposition.',
    },
    {
      sectionRef: 'Sec. 11.5',
      titleFa: 'ماتریس میرایی غیرکلاسیک در سیستم‌های ترکیبی',
      titleEn: 'Nonclassical Damping Matrix',
      summaryFa: 'شرایط بروز میرایی غیرکلاسیک در اندرکنش خاک–سازه، میراگرهای تکمیلی و ساختمان‌های جداسازی‌شده.',
      summaryEn: 'When damping becomes nonclassical: soil-structure interaction, dampers, and base isolation.',
    },
  ],
});

export const CHOPRA_CH12_AUDIO_EPISODE = createChopraRepoAudioEpisode({
  chapterNum: 12,
  slug: 'modal-analysis-linear-systems',
  durationSec: 1277, // 21:17
  titleFa: 'تحلیل مودال سیستم‌های خطی، میراگر جرمی تنظیم‌شده (TMD) و روش شتاب مود',
  titleEn: 'Modal Analysis of Linear Systems, Tuned Mass Dampers & Mode Acceleration',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل دوازدهم — از جداسازی معادلات با',
  subtitleFaCode: '$\\mathbf{u}(t) = \\sum_{n=1}^N \\boldsymbol{\\phi}_n q_n(t)$',
  subtitleFaSuffix: 'تا TMD، ضریب مشارکت مودال و روش شتاب مود.',
  subtitleEn:
    'Two-host educational deep dive into modal decoupling, tuned mass dampers (TMD), modal contribution factors, and the mode-acceleration method.',
  sections: [
    {
      sectionRef: 'Sec. 12.1–12.2',
      titleFa: 'سیستم ۲-DOF نامیرا و میراگر جرمی تنظیم‌شده (TMD)',
      titleEn: 'Two-DOF Harmonic Response & Tuned Mass Dampers',
      summaryFa: 'تحلیل پاسخ هارمونیک دو جرم کوپل‌شده و اصول طراحی جاذب ارتعاش (TMD) در برج‌ها.',
      summaryEn: 'Coupled two-DOF harmonic motion and the physics of tuned mass dampers in tall buildings.',
    },
    {
      sectionRef: 'Sec. 12.3–12.4',
      titleFa: 'معادلات مودال نامتداخل برای سیستم‌های نامیرا و میرا',
      titleEn: 'Uncoupled Modal Equations (Undamped & Damped)',
      summaryFa: 'تبدیل سیستم $N$-معادله‌ای کوپل‌شده به $N$ معادله مستقل یک‌درجه‌آزادی با کمک تعامد مودها.',
      summaryEn: 'Decoupling $N$ coupled equations into independent SDOF modal oscillators.',
    },
    {
      sectionRef: 'Sec. 12.5–12.7',
      titleFa: 'پاسخ تغییرمکان، نیروهای اعضا و خلاصه روند تحلیل مودال',
      titleEn: 'Displacement Response, Element Forces & Modal Summary',
      summaryFa: 'ترکیب سهم مودها در جابه‌جایی ($\\mathbf{u} = \\sum \\boldsymbol{\\phi}_n q_n$) و استخراج دقیق لنگر و برش اعضا.',
      summaryEn: 'Superposing modal displacements and recovering accurate internal member forces.',
    },
    {
      sectionRef: 'Sec. 12.8–12.9',
      titleFa: 'بسط مودال بردار فضایی نیرو $\\mathbf{s} = \\sum \\mathbf{s}_n$',
      titleEn: 'Modal Expansion of Spatial Force Vector $\\mathbf{s}$',
      summaryFa: 'تجزیه توزیع فضایی بار به مؤلفه‌های مودال برای بارهای تفکیک‌پذیر فضایی–زمانی $\\mathbf{p}(t) = \\mathbf{s}\\,p(t)$.',
      summaryEn: 'Decomposing separable loads $\\mathbf{p}(t) = \\mathbf{s}\\,p(t)$ into modal force distributions.',
    },
    {
      sectionRef: 'Sec. 12.10–12.11',
      titleFa: 'ضرایب مشارکت مودال و تعیین تعداد مود لازم',
      titleEn: 'Modal Contribution Factors & Required Modes',
      summaryFa: 'چرا تعداد مود لازم برای برش پایه با تغییرمکان بام فرق دارد و تعریف $\\bar{r}_n$.',
      summaryEn: 'Using response-dependent contribution factors $\\bar{r}_n$ to choose how many modes to retain.',
    },
    {
      sectionRef: 'Sec. 12.12–12.14',
      titleFa: 'تصحیح استاتیکی و روش برهم‌نهی شتاب مود',
      titleEn: 'Static Correction & Mode Acceleration Method',
      summaryFa: 'جبران سریع خطای مودهای بالای حذف‌شده در نیروهای داخلی و بارگذاری دلخواه سازه‌ها.',
      summaryEn: 'Recovering missing higher-mode flexibility via static correction and mode acceleration.',
    },
  ],
});

export const CHOPRA_CH13_AUDIO_EPISODE = createChopraRepoAudioEpisode({
  chapterNum: 13,
  slug: 'earthquake-analysis-srss-cqc',
  durationSec: 963, // 16:03
  titleFa: 'تحلیل زلزله‌ای سیستم‌های خطی، طیف پاسخ مودال و قواعد SRSS و CQC',
  titleEn: 'Earthquake Analysis of Linear Systems, Modal RSA & SRSS/CQC Combination Rules',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل سیزدهم — از تحلیل طیفی و ترکیب',
  subtitleFaCode: '$r_o \\approx \\sqrt{\\sum_i \\sum_n \\rho_{in}\\,r_{io}r_{no}}$',
  subtitleFaSuffix: 'تا تحریک چندمؤلفه‌ای زلزله و خطای مودهای نزدیک.',
  subtitleEn:
    'Two-host educational deep dive into modal response history and response spectrum analysis, SRSS and CQC rules, and multicomponent excitation.',
  sections: [
    {
      sectionRef: 'Sec. 13.1',
      titleFa: 'تحلیل تاریخچه پاسخ زلزله به روش مودال (RHA)',
      titleEn: 'Modal Earthquake Response History Analysis',
      summaryFa: 'تعریف پارامترهای کلیدی $\\Gamma_n$، $L_n$، جرم مؤثر مودال $M_n^*$ و ارتفاع مؤثر $h_n^*$.',
      summaryEn: 'Defining modal participation $\\Gamma_n$, effective modal mass $M_n^*$, and effective height $h_n^*$.',
    },
    {
      sectionRef: 'Sec. 13.2–13.3',
      titleFa: 'تاریخچه پاسخ ساختمان‌های متقارن و نامتقارن',
      titleEn: 'Symmetric vs. Unsymmetric-Plan Buildings (RHA)',
      summaryFa: 'بررسی دریفت، برش و لنگر طبقات و رفتار کوپل‌شده انتقالی–پیچشی در پلان‌های نامتقارن.',
      summaryEn: 'Evaluating drifts, shears, moments, and coupled translational–torsional response.',
    },
    {
      sectionRef: 'Sec. 13.4–13.6',
      titleFa: 'تحریک چرخشی، چندتکیه‌گاهی و اثر فرضیات مدل‌سازی',
      titleEn: 'Multiple Support Input & Idealization Effects',
      summaryFa: 'تحلیل پل‌ها تحت حرکت متفاوت پایه‌ها و اثر صلبیت تیرها و تغییرشکل محوری و برشی.',
      summaryEn: 'Multi-support excitation in bridges and sensitivity to beam rigidity and axial/shear deformations.',
    },
    {
      sectionRef: 'Sec. 13.7',
      titleFa: 'تحلیل طیف پاسخ (RSA) و قواعد ABSSUM، SRSS و CQC',
      titleEn: 'Modal Combination Rules: ABSSUM, SRSS & CQC',
      summaryFa: 'مقایسه ترکیب‌های بیشینه مودال و نقش ضریب همبستگی درکیورقیان ($\\rho_{in}$) در مودهای نزدیک.',
      summaryEn: 'Comparing peak modal combination rules and Der Kiureghian correlation factors ($\\rho_{in}$).',
    },
    {
      sectionRef: 'Sec. 13.8–13.9',
      titleFa: 'تحلیل طیف پاسخ ساختمان‌های متقارن و نامتقارن',
      titleEn: 'RSA for Symmetric & Unsymmetric Buildings',
      summaryFa: 'هشدار درباره خطای ترکیب مستقیم نیروهای مودال و ضرورت قاعده CQC در سازه‌های پیچشی.',
      summaryEn: 'Avoiding errors when combining modal forces and why CQC is essential for torsional modes.',
    },
    {
      sectionRef: 'Sec. 13.10–13.11',
      titleFa: 'پوش پاسخ‌های هم‌زمان و زلزله چندمؤلفه‌ای',
      titleEn: 'Simultaneous Response Envelopes & Multicomponent Input',
      summaryFa: 'بیضی برهم‌کنش $P\\text{–}M$ و قواعد SRSS، ۳۰٪/۴۰٪ و CQC3 برای زلزله در چند جهت.',
      summaryEn: 'Elliptical interaction envelopes and SRSS, 30%/40%, and CQC3 rules for multicomponent shaking.',
    },
  ],
});

export const CHOPRA_CH14_AUDIO_EPISODE = createChopraRepoAudioEpisode({
  chapterNum: 14,
  slug: 'nonclassical-damping-state-space',
  durationSec: 991, // 16:31
  titleFa: 'تحلیل سیستم‌های خطی با میرایی غیرکلاسیک و فضای حالت',
  titleEn: 'Analysis of Nonclassically Damped Linear Systems & State-Space Methods',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل چهاردهم — از نمایش فضای حالت',
  subtitleFaCode: '$\\dot{\\mathbf{z}} = \\mathbf{A}\\mathbf{z} + \\mathbf{B}\\mathbf{p}(t)$',
  subtitleFaSuffix: 'تا مودهای مختلط در میراگرهای تکمیلی و اندرکنش خاک و سازه.',
  subtitleEn:
    'Two-host educational deep dive into state-space formulation, complex eigenvalues and modes, supplemental dampers, and soil-structure interaction.',
  sections: [
    {
      sectionRef: 'Sec. 14.1–14.4',
      titleFa: 'بازفرمول‌بندی سیستم‌های با میرایی کلاسیک',
      titleEn: 'Reformulation of Classically Damped Systems',
      summaryFa: 'آماده‌سازی روابط فرکانس، ارتعاش آزاد، ضربه واحد و زلزله برای ورود به نمایش فضای حالت.',
      summaryEn: 'Recasting classical modal solutions as a bridge into first-order state-space form.',
    },
    {
      sectionRef: 'Sec. 14.5',
      titleFa: 'معادله فضای حالت $2N \\times 2N$ و مودهای مختلط',
      titleEn: 'State-Space Eigenproblem & Complex Modes',
      summaryFa: 'تولید مقادیر ویژه ($\\lambda_n$) و بردارهای ویژه مختلط ($\\boldsymbol{\\psi}_n$) و معنای اختلاف فاز بین طبقات.',
      summaryEn: 'Complex eigenvalues ($\\lambda_n$) and eigenvectors ($\\boldsymbol{\\psi}_n$) introducing inter-floor phase lags.',
    },
    {
      sectionRef: 'Sec. 14.6–14.7',
      titleFa: 'تعامد مودهای مختلط و ارتعاش آزاد غیرکلاسیک',
      titleEn: 'State-Space Orthogonality & Free Vibration',
      summaryFa: 'تعامد نسبت به ماتریس‌های $\\mathbf{A}$ و $\\mathbf{B}$ و رفتار امواج رونده در مودهای غیرایستا.',
      summaryEn: 'Orthogonality with respect to $\\mathbf{A}, \\mathbf{B}$ and traveling-wave free vibration.',
    },
    {
      sectionRef: 'Sec. 14.8–14.9',
      titleFa: 'پاسخ به ضربه واحد و تاریخچه زمانی زلزله (RHA)',
      titleEn: 'Unit Impulse & Earthquake Response History',
      summaryFa: 'محاسبه دقیق پاسخ زلزله در سیستم‌های دارای میراگر ویسکوز با ضرایب مودال $D_n$ و $V_n$.',
      summaryEn: 'Exact seismic response history using complex modal factors $D_n$ and $V_n$.',
    },
    {
      sectionRef: 'Sec. 14.10–14.11',
      titleFa: 'مقادیر ویژه حقیقی و تحلیل طیفی غیرکلاسیک (CCQC)',
      titleEn: 'Real Eigenvalues & Nonclassical RSA (CCQC)',
      summaryFa: 'حالت فوق‌بحرانی در میراگرهای سنگین و تعمیم قاعده ترکیب طیفی برای مودهای مختلط.',
      summaryEn: 'Overdamped real eigenvalues and complex CQC response-spectrum combination.',
    },
    {
      sectionRef: 'Sec. 14.12 & App. 14',
      titleFa: 'مقایسه میرایی کلاسیک و غیرکلاسیک و اثبات‌های ریاضی',
      titleEn: 'Classical vs. Nonclassical Summary & Proofs',
      summaryFa: 'جمع‌بندی مهندسی کاربرد روش و مرور اثبات‌های تحلیلی ضمیمه ۱۴ (A14.1 تا A14.7).',
      summaryEn: 'Practical comparison summary and analytical derivations A14.1–A14.7.',
    },
  ],
});

export const CHOPRA_CH15_AUDIO_EPISODE = createChopraRepoAudioEpisode({
  chapterNum: 15,
  slug: 'reduction-of-degrees-of-freedom',
  durationSec: 857, // 14:17
  titleFa: 'کاهش درجات آزادی، قیود سینماتیکی، روش ریلی–ریتز و بردارهای ریتز',
  titleEn: 'Reduction of Degrees of Freedom, Rayleigh–Ritz & Load-Dependent Ritz Vectors',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل پانزدهم — از تقلیل مختصات با',
  subtitleFaCode: '$\\mathbf{u} = \\boldsymbol{\\Psi}\\mathbf{z}$',
  subtitleFaSuffix: 'تا قیود سینماتیکی، روش ریلی–ریتز و بردارهای ریتز وابسته به بار.',
  subtitleEn:
    'Two-host educational deep dive into kinematic constraints, Rayleigh–Ritz reduction, and load-dependent Ritz vectors.',
  sections: [
    {
      sectionRef: 'Sec. 15.1',
      titleFa: 'قیود سینماتیکی (دیافراگم صلب، ستون محوری صلب و برشی)',
      titleEn: 'Kinematic Constraints in Structural Models',
      summaryFa: 'کاهش سریع متغیرهای مسئله با فرض صلبیت درون‌صفحه دیافراگم و بی‌تغییرطول بودن اعضای محوری.',
      summaryEn: 'Eliminating redundant DOFs via rigid-diaphragm and inextensible-column constraints.',
    },
    {
      sectionRef: 'Sec. 15.2',
      titleFa: 'تمرکز جرم در درجات آزادی منتخب و تراکم استاتیکی',
      titleEn: 'Mass Lumping & Static Condensation',
      summaryFa: 'انتقال جرم به درجات آزادی اصلی و حفظ تعادل سختی سازه بدون افت محسوس دقت.',
      summaryEn: 'Lumping mass at master DOFs while preserving static stiffness behavior.',
    },
    {
      sectionRef: 'Sec. 15.3',
      titleFa: 'روش ریلی–ریتز و تقلیل مسئله $N \\times N$ به $J \\times J$',
      titleEn: 'Rayleigh–Ritz Method ($\\mathbf{u} = \\boldsymbol{\\Psi}\\mathbf{z}$)',
      summaryFa: 'تصویر کردن ماتریس‌های جرم و سختی روی زیرفضای کوچک بردارهای ریتز برای یافتن سریع‌ترین مودها.',
      summaryEn: 'Projecting $\\mathbf{m}$ and $\\mathbf{k}$ onto a compact Ritz basis of size $J \\ll N$.',
    },
    {
      sectionRef: 'Sec. 15.4',
      titleFa: 'انتخاب بردارهای ریتز وابسته به بار (LDR)',
      titleEn: 'Load-Dependent Ritz (LDR) Vectors',
      summaryFa: 'الگوریتم هوشمند تولید بردارهای متعامد با الهام از الگوی فضایی بار اعمالی.',
      summaryEn: 'Generating orthogonal Ritz vectors directly seeded by the spatial loading pattern.',
    },
    {
      sectionRef: 'Sec. 15.5',
      titleFa: 'تحلیل دینامیکی با بردارهای ریتز و تصحیح استاتیکی خودکار',
      titleEn: 'Dynamic Analysis Using Ritz Vectors',
      summaryFa: 'چرا بردارهای LDR در نرم‌افزارهای سازه‌ای با تعداد بردار کمتر دقت بالاتری از مودهای ویژه می‌دهند.',
      summaryEn: 'Why LDR vectors capture static flexibility and higher-mode effects with fewer vectors.',
    },
  ],
});

export const CHOPRA_CH16_AUDIO_EPISODE = createChopraRepoAudioEpisode({
  chapterNum: 16,
  slug: 'mdof-numerical-evaluation',
  durationSec: 1005, // 16:45
  titleFa: 'ارزیابی عددی پاسخ دینامیکی MDOF برای سازه‌های غیرکلاسیک و غیرخطی',
  titleEn: 'Numerical Evaluation of MDOF Dynamic Response (Nonclassical & Nonlinear)',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل شانزدهم — از انتگرال‌گیری مستقیم',
  subtitleFaCode: '$\\mathbf{m}\\ddot{\\mathbf{u}} + \\mathbf{c}\\dot{\\mathbf{u}} + \\mathbf{f}_S(\\mathbf{u}) = \\mathbf{p}(t)$',
  subtitleFaSuffix: 'تا الگوریتم‌های عددی سیستم‌های چنددرجه‌آزادی غیرالاستیک.',
  subtitleEn:
    'Two-host educational deep dive into direct time-stepping integration for nonclassically damped and inelastic MDOF systems.',
  sections: [
    {
      sectionRef: 'Sec. 16.1',
      titleFa: 'تعمیم روش‌های گام‌زمانی به سیستم‌های MDOF',
      titleEn: 'Extending Time-Stepping Methods to MDOF',
      summaryFa: 'ضرورت انتگرال‌گیری مستقیم زمانی در حضور میرایی غیرکلاسیک، تغییر هندسه یا رفتار غیرخطی مصالح.',
      summaryEn: 'When direct matrix integration replaces modal superposition in practical dynamic analysis.',
    },
    {
      sectionRef: 'Sec. 16.2',
      titleFa: 'تفاضل مرکزی و نیومارک ماتریسی (میرایی غیرکلاسیک خطی)',
      titleEn: 'Central Difference & Newmark for Linear MDOF',
      summaryFa: 'شرط پایداری بر اساس کوتاه‌ترین دوره تناوب ($T_N$) و تشکیل ماتریس سختی مؤثر $\\hat{\\mathbf{k}}$.',
      summaryEn: 'Stability limits controlled by the highest mode ($T_N$) and forming $\\hat{\\mathbf{k}}$.',
    },
    {
      sectionRef: 'Sec. 16.3a',
      titleFa: 'سیستم‌های MDOF غیرخطی: تفاضل مرکزی و نیومارک–نیوتن رافسون',
      titleEn: 'Nonlinear MDOF: Explicit CD & Newmark–Newton–Raphson',
      summaryFa: 'حفظ تعادل درون هر گام زمانی با ماتریس سختی مماسی $\\mathbf{k}_T$ و بردار نیروی نامتعادل.',
      summaryEn: 'Iterating to equilibrium within each time step using tangent stiffness $\\mathbf{k}_T$.',
    },
    {
      sectionRef: 'Sec. 16.3b',
      titleFa: 'تحلیل استاتیکی غیرخطی (پوش‌آور) و انتخاب گام زمانی',
      titleEn: 'Pushover Analysis & Practical Step-Size Selection',
      summaryFa: 'ارتباط رفتار چرخه‌ای تاریخچه زمانی با منحنی ظرفیت استاتیکی و توصیه‌های پایداری عددی.',
      summaryEn: 'Linking incremental nonlinear history analysis to pushover curves and numerical stability.',
    },
  ],
});

export const CHOPRA_CH17_AUDIO_EPISODE = createChopraRepoAudioEpisode({
  chapterNum: 17,
  slug: 'distributed-mass-elasticity',
  durationSec: 1462, // 24:22
  titleFa: 'سیستم‌های با جرم و الاستیسیته توزیع‌شده (تیرها و ستون‌های پیوسته)',
  titleEn: 'Systems with Distributed Mass & Elasticity (Continuous Beams & Columns)',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل هفدهم — از معادله تیر پیوسته',
  subtitleFaCode: '$m\\frac{\\partial^2 u}{\\partial t^2} + EI\\frac{\\partial^4 u}{\\partial x^4} = p(x,t)$',
  subtitleFaSuffix: 'تا بی‌نهایت مود طبیعی و پاسخ دینامیکی المان‌های پیوسته.',
  subtitleEn:
    'Two-host educational deep dive into Euler–Bernoulli continuous beams, distributed mass and stiffness, and infinite natural modes.',
  sections: [
    {
      sectionRef: 'Sec. 17.1–17.2',
      titleFa: 'معادله دیفرانسیل جزئی (PDE) حرکت تیر پیوسته',
      titleEn: 'PDE of Motion: Applied Load & Support Excitation',
      summaryFa: 'استخراج معادله اویلر–برنولی با جرم و سختی توزیع‌شده تحت بار خارجی و حرکت زمین.',
      summaryEn: 'Deriving the Euler–Bernoulli PDE under external loads and seismic base motion.',
    },
    {
      sectionRef: 'Sec. 17.3',
      titleFa: 'فرکانس‌ها و مودهای طبیعی تیرهای یکنواخت',
      titleEn: 'Natural Frequencies & Modes of Uniform Beams',
      summaryFa: 'حل تحلیلی معادله مشخصه برای تیرهای دوسرمفصل، طره‌ای و دوسرگیردار و بی‌نهایت مود طبیعی.',
      summaryEn: 'Closed-form frequencies and mode shapes for simply supported, cantilever, and fixed beams.',
    },
    {
      sectionRef: 'Sec. 17.4',
      titleFa: 'تعامد انتگرالی مودهای پیوسته',
      titleEn: 'Integral Orthogonality of Continuous Modes',
      summaryFa: 'جایگزینی جمع‌های ماتریسی با انتگرال $\\int m\\,\\phi_n(x)\\phi_r(x)\\,dx = 0$ در امتداد دهانه.',
      summaryEn: 'Replacing matrix orthogonality with integral identities $\\int m\\,\\phi_n\\phi_r\\,dx = 0$.',
    },
    {
      sectionRef: 'Sec. 17.5',
      titleFa: 'تحلیل مودال پاسخ اجباری تیرهای پیوسته',
      titleEn: 'Modal Analysis of Forced Continuous Response',
      summaryFa: 'محاسبه سری زمانی تغییرمکان، لنگر خمشی و برش از ترکیب بی‌نهایت مود مستقل.',
      summaryEn: 'Superposing continuous modal coordinates for deflection, bending moment, and shear.',
    },
    {
      sectionRef: 'Sec. 17.6–17.7',
      titleFa: 'تحلیل تاریخچه پاسخ و طیف پاسخ سازه‌های پیوسته',
      titleEn: 'Earthquake RHA & RSA of Distributed Systems',
      summaryFa: 'کاربرد عملی در دودکش‌های صنعتی بلند و برج‌های طره‌ای با جرم توزیع‌شده.',
      summaryEn: 'Earthquake response history and spectrum analysis of chimneys and cantilever towers.',
    },
    {
      sectionRef: 'Sec. 17.8',
      titleFa: 'محدودیت حل تحلیلی PDE و پل ورود به اجزای محدود',
      titleEn: 'Limits of Analytical PDEs & Bridge to FEM (Ch. 18)',
      summaryFa: 'چرا سازه‌های واقعی با مقطع متغیر نیازمند گسسته‌سازی اجزای محدود در فصل ۱۸ هستند.',
      summaryEn: 'Why non-uniform real structures demand finite element discretization in Chapter 18.',
    },
  ],
});

export const CHOPRA_CH18_AUDIO_EPISODE = createChopraRepoAudioEpisode({
  chapterNum: 18,
  slug: 'finite-element-method-dynamics',
  durationSec: 997, // 16:37
  titleFa: 'مقدمه روش اجزای محدود در دینامیک سازه و ماتریس جرم سازگار',
  titleEn: 'Introduction to the Finite Element Method in Structural Dynamics',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل هجدهم — از ماتریس جرم سازگار',
  subtitleFaCode: '$\\mathbf{m}_e = \\int_0^L \\bar{m}\\,\\mathbf{N}^T\\mathbf{N}\\,dx$',
  subtitleFaSuffix: 'در برابر جرم متمرکز و همگرایی مش اجزای محدود.',
  subtitleEn:
    'Two-host educational deep dive into dynamic FEM discretization, consistent versus lumped mass matrices, and mesh convergence.',
  sections: [
    {
      sectionRef: 'Sec. 18.1–18.3',
      titleFa: 'روش ریلی–ریتز با پایستگی انرژی و محدودیت توابع سراسری',
      titleEn: 'Rayleigh–Ritz Energy Form & Global-Shape Limits',
      summaryFa: 'بررسی کار مجازی در سازه‌های پیوسته و چرایی دشواری انتخاب یک تابع شکل برای هندسه‌های پیچیده.',
      summaryEn: 'Virtual work in continua and why piecewise element shapes outperform global trial functions.',
    },
    {
      sectionRef: 'Sec. 18.4–18.5',
      titleFa: 'تقریب اجزای محدود و روند تحلیل دینامیکی FEM',
      titleEn: 'Finite Element Approximation & Workflow',
      summaryFa: 'گسسته‌سازی سازه به المان‌های محلی، مونتاژ ماتریس‌های سراسری و اعمال شرایط مرزی.',
      summaryEn: 'Discretizing into local elements, assembling global matrices, and applying boundary conditions.',
    },
    {
      sectionRef: 'Sec. 18.6–18.7',
      titleFa: 'توابع شکل هرمیت و ماتریس سختی المان تیر',
      titleEn: 'Hermite Shape Functions & Beam Stiffness Matrix',
      summaryFa: 'استخراج دقیق سختی خمشی المان تیر با چهار درجه آزادی انتهایی (جابه‌جایی و دوران).',
      summaryEn: 'Deriving the cubic Hermite interpolation functions and $4 \\times 4$ beam stiffness matrix.',
    },
    {
      sectionRef: 'Sec. 18.8',
      titleFa: 'ماتریس جرم سازگار در برابر جرم متمرکز',
      titleEn: 'Consistent vs. Lumped Element Mass Matrix',
      summaryFa: 'مقایسه دقت فرکانسی ماتریس جرم سازگار ($\\mathbf{m}_e$) با سادگی محاسباتی ماتریس قطری متمرکز.',
      summaryEn: 'Comparing consistent mass accuracy against diagonal lumped mass computational efficiency.',
    },
    {
      sectionRef: 'Sec. 18.9',
      titleFa: 'بردار نیروی گره‌ای سازگار و تحریک زلزله',
      titleEn: 'Consistent Nodal Force Vector & Seismic Input',
      summaryFa: 'تبدیل بارهای گسترده دینامیکی به نیروهای معادل گره‌ای بدون از دست رفتن کار مجازی.',
      summaryEn: 'Mapping distributed dynamic loads into work-equivalent nodal force vectors.',
    },
    {
      sectionRef: 'Sec. 18.10–18.11',
      titleFa: 'همگرایی FEM با حل دقیق و تحلیل محیط‌های پیوسته',
      titleEn: 'FEM Convergence & 2D/3D Structural Continua',
      summaryFa: 'مقایسه خطای فرکانس‌های طبیعی تیر طره‌ای با فصل ۱۷ و کاربرد در سدها، دیوارها و خاک.',
      summaryEn: 'Benchmarking FEM convergence against exact Chapter 17 beams and extending to dams and soils.',
    },
  ],
});

export const CHOPRA_CH19_AUDIO_EPISODE = createChopraRepoAudioEpisode({
  chapterNum: 19,
  slug: 'earthquake-response-elastic-buildings',
  durationSec: 931, // 15:31
  titleFa: 'پاسخ زلزله‌ای ساختمان‌های الاستیک خطی، نسبت سختی و مودهای بالاتر',
  titleEn: 'Earthquake Response of Linearly Elastic Buildings & Higher-Mode Effects',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل نوزدهم — از نسبت سختی تیر به ستون',
  subtitleFaCode: '$\\rho = \\frac{\\sum (EI_b/L_b)}{\\sum (EI_c/h)}$',
  subtitleFaSuffix: 'تا اثر دوره تناوب و مشارکت مودهای بالاتر در ساختمان‌های بلند.',
  subtitleEn:
    'Two-host educational deep dive into fundamental period, beam-to-column stiffness ratio ($\\rho$), and higher-mode contributions in tall buildings.',
  sections: [
    {
      sectionRef: 'Sec. 19.1–19.2',
      titleFa: 'خانواده قاب‌های ۵طبقه و تعریف پارامترهای $T_1$ و $\\rho$',
      titleEn: '5-Story Frame Family, Period $T_1$ & Ratio $\\rho$',
      summaryFa: 'تفاوت رفتار ساختمان برشی ($\\rho = \\infty$) با قاب خمشی انعطاف‌پذیر ($\\rho = 0$) در طیف طرح.',
      summaryEn: 'Contrasting shear-beam ($\\rho = \\infty$) and flexible-girder ($\\rho = 0$) building behavior.',
    },
    {
      sectionRef: 'Sec. 19.3',
      titleFa: 'اثر دوره تناوب و نسبت سختی بر ضرایب مشارکت مودال',
      titleEn: 'Influence of $T_1$ & $\\rho$ on Modal Contributions',
      summaryFa: 'نحوه افزایش سهم مودهای دوم و سوم در برش پایه و لنگر واژگونی ساختمان‌های بلند.',
      summaryEn: 'How higher-mode contributions grow in base shear and overturning moment for taller frames.',
    },
    {
      sectionRef: 'Sec. 19.4–19.6',
      titleFa: 'پاسخ مودهای بالاتر و توزیع ارتفاعی برش و لنگر طبقات',
      titleEn: 'Heightwise Variation of Shears & Moments',
      summaryFa: 'چرا نیروی طبقات بالایی در ساختمان‌های بلند بسیار فراتر از توزیع مثلثی ساده است.',
      summaryEn: 'Why upper-story shears exceed simple triangular distributions in long-period buildings.',
    },
    {
      sectionRef: 'Sec. 19.7',
      titleFa: 'معیار مهندسی انتخاب تعداد مودهای لازم در تحلیل',
      titleEn: 'How Many Modes to Include in Analysis',
      summaryFa: 'جمع‌بندی عملی برای رسیدن به دقت مطلوب در دریفت، برش و لنگر طبقات ساختمان‌های چندطبقه.',
      summaryEn: 'Practical criteria for modal truncation across drift, shear, and overturning demands.',
    },
  ],
});

export const CHOPRA_CH20_AUDIO_EPISODE = createChopraRepoAudioEpisode({
  chapterNum: 20,
  slug: 'inelastic-buildings-modal-pushover',
  durationSec: 1077, // 17:57
  titleFa: 'تحلیل زلزله‌ای ساختمان‌های غیرالاستیک، توزیع شکل‌پذیری و پوش‌آور مودال (MPA)',
  titleEn: 'Earthquake Analysis of Inelastic Buildings & Modal Pushover Analysis (MPA)',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل بیستم — از منحنی ظرفیت و',
  subtitleFaCode: '$V_b\\text{–}u_r \\;(\\text{MPA / NRHA})$',
  subtitleFaSuffix: 'تا توزیع تقاضای شکل‌پذیری در ارتفاع ساختمان.',
  subtitleEn:
    'Two-host educational deep dive into nonlinear response history analysis (NRHA), heightwise ductility demand, and modal pushover analysis (MPA).',
  sections: [
    {
      sectionRef: 'Sec. 20.1–20.2',
      titleFa: 'تاریخچه پاسخ غیرخطی (NRHA) و عوامل مؤثر بر تقاضا',
      titleEn: 'NRHA Equations & Factors Affecting Demands',
      summaryFa: 'نقش اثر $P\\text{–}\\Delta$، مدل هیسترزیس، میرایی و تشکیل مفاصل پلاستیک در پاسخ واقعی.',
      summaryEn: 'Effects of $P\\text{–}\\Delta$, hysteresis rules, damping, and hinge modeling in NRHA.',
    },
    {
      sectionRef: 'Sec. 20.3–20.4',
      titleFa: 'تقاضای دریفت طبقات، طبقه نرم و مقایسه SDF با MDF',
      titleEn: 'Story Drift Demands & Soft-Story Mechanisms',
      summaryFa: 'تمرکز تغییرشکل غیرخطی در طبقات پایین و تفاوت نیاز مقاومت ساختمان چندطبقه با معادل SDOF.',
      summaryEn: 'Concentration of inelastic drift and strength-demand differences between SDF and MDF.',
    },
    {
      sectionRef: 'Sec. 20.5–20.6',
      titleFa: 'انگیزه روش‌های تقریبی و تحلیل تاریخچه مودال نامتداخل (UMRHA)',
      titleEn: 'Approximate Methods & Uncoupled Modal RHA',
      summaryFa: 'تلاش برای حفظ شهود مودال و سرعت محاسباتی هنگام ورود سازه به ناحیه غیرالاستیک.',
      summaryEn: 'Retaining modal intuition while estimating inelastic seismic demands efficiently.',
    },
    {
      sectionRef: 'Sec. 20.7–20.8',
      titleFa: 'تحلیل پوش‌آور مودال (MPA) و ارزیابی دقت در برج‌ها',
      titleEn: 'Modal Pushover Analysis (MPA) & Evaluation',
      summaryFa: 'اجرای پوش‌آور مجزا برای هر مود و ترکیب پاسخ‌ها برای ثبت اثر مودهای بالاتر.',
      summaryEn: 'Combining individual-mode pushover responses to capture higher-mode inelastic effects.',
    },
    {
      sectionRef: 'Sec. 20.9',
      titleFa: 'روش MPA ساده‌شده و جمع‌بندی کاربرد طراحی',
      titleEn: 'Simplified MPA & Design Takeaways',
      summaryFa: 'تخمین سریع‌تر تغییرشکل بام و دریفت طبقات با محدودیت‌های کاربردی آن در مهندسی عمل.',
      summaryEn: 'Streamlined MPA estimation and practical limits for design-office workflows.',
    },
  ],
});

export const CHOPRA_CH21_AUDIO_EPISODE = createChopraRepoAudioEpisode({
  chapterNum: 21,
  slug: 'base-isolated-buildings',
  durationSec: 1431, // 23:51
  titleFa: 'دینامیک زلزله‌ای ساختمان‌های جداسازی‌شده از پایه',
  titleEn: 'Earthquake Dynamics of Base-Isolated Buildings',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل بیست‌ویکم — از افزایش دوره تناوب',
  subtitleFaCode: '$T_b \\gg T_f,\\; \\zeta_b \\approx 15\\%$',
  subtitleFaSuffix: 'تا کاهش برش و شتاب طبقات و کنترل جابه‌جایی جداساز.',
  subtitleEn:
    'Two-host educational deep dive into seismic base isolation, period elongation, superstructure force reduction, and isolator drift control.',
  sections: [
    {
      sectionRef: 'Sec. 21.1',
      titleFa: 'سیستم‌های جداسازی پایه (الاستومری، LRB و FPS)',
      titleEn: 'Seismic Isolation Systems: Elastomeric, LRB & FPS',
      summaryFa: 'معرفی سخت‌افزارهای متداول جداسازی لرزه‌ای و سازوکار انعطاف‌پذیری و اتلاف انرژی آن‌ها.',
      summaryEn: 'Overview of lead-rubber bearings (LRB), elastomeric pads, and friction pendulum sliders.',
    },
    {
      sectionRef: 'Sec. 21.2',
      titleFa: 'دینامیک ساختمان یک‌طبقه جداسازی‌شده (مدل ۲-DOF)',
      titleEn: 'Base-Isolated One-Story Building (2-DOF Model)',
      summaryFa: 'تغییر دوره تناوب اصلی ($T_b \\gg T_f$) و غالب شدن مود جسم صلب با تمرکز دریفت در تراز جداساز.',
      summaryEn: 'Period elongation ($T_b \\gg T_f$) and rigid-body superstructure motion across the isolator.',
    },
    {
      sectionRef: 'Sec. 21.3',
      titleFa: 'شرایط اثربخشی و محدودیت‌های جداسازی پایه',
      titleEn: 'Effectiveness & Limitations of Base Isolation',
      summaryFa: 'چرا جداسازی برای ساختمان‌های کوتاه روی خاک سخت عالی است و روی خاک نرم یا برج‌ها محدود می‌شود.',
      summaryEn: 'Why isolation excels for stiff low-rises on firm soil but loses effectiveness on soft soils.',
    },
    {
      sectionRef: 'Sec. 21.4',
      titleFa: 'ساختمان‌های چندطبقه جداسازی‌شده و میرایی غیرکلاسیک',
      titleEn: 'Multistory Isolated Buildings & Nonclassical Damping',
      summaryFa: 'تحلیل مودال و غیرکلاسیک ساختمان‌های واقعی دارای جداساز با اختلاف شدید میرایی پایه و روسازه.',
      summaryEn: 'Modal and nonclassical damping coupling between high-damping isolators and superstructure.',
    },
    {
      sectionRef: 'Sec. 21.5',
      titleFa: 'کاربردهای واقعی و ملاحظات جابه‌جایی درز انقطاع',
      titleEn: 'Real-World Applications & Moat Clearance',
      summaryFa: 'حفاظت از بیمارستان‌ها، موزه‌ها و ساختمان‌های حیاتی و اهمیت کنترل جابه‌جایی کل جداساز.',
      summaryEn: 'Protecting critical facilities and detailing seismic gaps for peak isolator displacement.',
    },
  ],
});

export const CHOPRA_CH22_AUDIO_EPISODE = createChopraRepoAudioEpisode({
  chapterNum: 22,
  slug: 'structural-dynamics-building-codes',
  durationSec: 1200, // 20:00
  titleFa: 'دینامیک سازه در آیین‌نامه‌های ساختمانی (IBC، NBCC، مکزیک و یوروکد ۸)',
  titleEn: 'Structural Dynamics in Building Codes (IBC, NBCC, Mexico & Eurocode 8)',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل بیست‌ودوم — از برش پایه طرح',
  subtitleFaCode: '$V_b = C_s W,\\; F_x = C_{vx}V_b$',
  subtitleFaSuffix: 'تا مقایسه مبانی دینامیکی آیین‌نامه‌های بین‌المللی زلزله.',
  subtitleEn:
    'Two-host educational deep dive comparing the dynamic foundations of IBC, NBCC, Mexico, and Eurocode 8 seismic base shear provisions.',
  sections: [
    {
      sectionRef: 'Sec. 22.1–22.4',
      titleFa: 'ضوابط نیروی لرزه‌ای در IBC، NBCC، مکزیک و یوروکد ۸',
      titleEn: 'Code Provisions: IBC, NBCC, Mexico & Eurocode 8',
      summaryFa: 'مرور ساختار طیف طرح، ضریب رفتار و فرمول‌های برش پایه در چهار آیین‌نامه معتبر بین‌المللی.',
      summaryEn: 'Comparing design spectra, reduction factors, and base shear formulas across four major codes.',
    },
    {
      sectionRef: 'Sec. 22.5a',
      titleFa: 'ریشه دینامیک سازه‌ای برش پایه ($V_b = C_s W$)',
      titleEn: 'Dynamic Basis of Code Base Shear',
      summaryFa: 'پیوند میان ضریب لرزه‌ای آیین‌نامه، طیف شبه شتاب، جرم مؤثر مود اول و شکل‌پذیری سازه.',
      summaryEn: 'Connecting code seismic coefficients to pseudo-acceleration spectra and first-mode mass.',
    },
    {
      sectionRef: 'Sec. 22.5b',
      titleFa: 'توزیع ارتفاعی نیروی جانبی و لنگر واژگونی',
      titleEn: 'Lateral Force Distribution & Overturning Moments',
      summaryFa: 'چرایی افزودن نیروی متمرکز تراز بام ($F_t$) برای جبران اثر مودهای بالاتر در ساختمان‌های بلند.',
      summaryEn: 'Why codes add top concentrated forces ($F_t$) to represent higher-mode shear effects.',
    },
    {
      sectionRef: 'Sec. 22.6–22.9',
      titleFa: 'ارزیابی انتقادی آیین‌نامه‌ها در برابر تحلیل دقیق',
      titleEn: 'Critical Evaluation vs. Exact Dynamic Analysis',
      summaryFa: 'مقایسه دقت برش پایه، برش طبقات و لنگر واژگونی آیین‌نامه‌ها در برابر تحلیل طیفی دقیق.',
      summaryEn: 'Benchmarking code shears and overturning moments against exact dynamic modal analysis.',
    },
  ],
});

export const CHOPRA_CH23_AUDIO_EPISODE = createChopraRepoAudioEpisode({
  chapterNum: 23,
  slug: 'building-evaluation-guidelines',
  durationSec: 859, // 14:19
  titleFa: 'دینامیک سازه در دستورالعمل‌های ارزیابی و بهسازی (ATC-40، FEMA 356 و ASCE 41)',
  titleEn: 'Structural Dynamics in Building Evaluation Guidelines (ATC-40, FEMA 356 & ASCE 41)',
  subtitleFaPrefix: 'گفت‌وگوی آموزشی دو‌نفره برای درک عمیق فصل بیست‌وسوم — از جابه‌جایی هدف',
  subtitleFaCode: '$\\delta_t = C_0 C_1 C_2 S_a (T_e/2\\pi)^2 g$',
  subtitleFaSuffix: 'تا ارزیابی عملکردی ساختمان‌های موجود و روش‌های بهسازی.',
  subtitleEn:
    'Two-host educational deep dive into performance-based seismic evaluation, target displacement, ATC-40, FEMA 356, and ASCE 41 guidelines.',
  sections: [
    {
      sectionRef: 'Sec. 23.1–23.2',
      titleFa: 'روش دینامیکی غیرخطی (NDP) و تخمین تغییرمکان بام',
      titleEn: 'Nonlinear Dynamic Procedure & Roof Displacement',
      summaryFa: 'جایگاه تحلیل غیرخطی در بهسازی ساختمان‌های موجود و برآورد تغییرمکان بام از مدل SDOF معادل.',
      summaryEn: 'Applying NDP in retrofit assessments and estimating roof drift from an equivalent SDF model.',
    },
    {
      sectionRef: 'Sec. 23.3a',
      titleFa: 'روش طیف ظرفیت در دستورالعمل ATC-40',
      titleEn: 'Capacity Spectrum Method (ATC-40)',
      summaryFa: 'تقاطع منحنی ظرفیت با طیف کاهش‌یافته بر پایه خطی‌سازی معادل و میرایی ویسکوز مؤثر.',
      summaryEn: 'Finding the performance point via equivalent linearization and effective viscous damping.',
    },
    {
      sectionRef: 'Sec. 23.3b',
      titleFa: 'روش ضرایب جابه‌جایی هدف در FEMA 356 و ASCE 41',
      titleEn: 'Displacement Coefficient Method (FEMA 356 / ASCE 41)',
      summaryFa: 'تفسیر فیزیکی ضرایب اصلاح $C_0, C_1, C_2$ برای محاسبه مستقیم جابه‌جایی هدف $\\delta_t$.',
      summaryEn: 'Physical meaning of modification factors $C_0, C_1, C_2$ for target displacement $\\delta_t$.',
    },
    {
      sectionRef: 'Sec. 23.4–23.5',
      titleFa: 'روش‌های استاتیکی غیرخطی (NSP) در برابر NRHA و MPA',
      titleEn: 'NSP Lateral Load Patterns vs. NRHA & MPA',
      summaryFa: 'انتخاب الگوهای بار جانبی پوش‌آور، محدودیت‌های روش‌های تک‌مودی و جمع‌بندی نهایی کتاب چوپرا.',
      summaryEn: 'Comparing NSP load patterns against NRHA and MPA to close out Chopra’s structural dynamics arc.',
    },
  ],
});

export const CHOPRA_ALL_AUDIO_EPISODES: readonly ChopraAudioEpisode[] = [
  CHOPRA_CH01_AUDIO_EPISODE,
  CHOPRA_CH02_AUDIO_EPISODE,
  CHOPRA_CH03_AUDIO_EPISODE,
  CHOPRA_CH04_AUDIO_EPISODE,
  CHOPRA_CH05_AUDIO_EPISODE,
  CHOPRA_CH06_AUDIO_EPISODE,
  CHOPRA_CH07_AUDIO_EPISODE,
  CHOPRA_CH08_AUDIO_EPISODE,
  CHOPRA_CH09_AUDIO_EPISODE,
  CHOPRA_CH10_AUDIO_EPISODE,
  CHOPRA_CH11_AUDIO_EPISODE,
  CHOPRA_CH12_AUDIO_EPISODE,
  CHOPRA_CH13_AUDIO_EPISODE,
  CHOPRA_CH14_AUDIO_EPISODE,
  CHOPRA_CH15_AUDIO_EPISODE,
  CHOPRA_CH16_AUDIO_EPISODE,
  CHOPRA_CH17_AUDIO_EPISODE,
  CHOPRA_CH18_AUDIO_EPISODE,
  CHOPRA_CH19_AUDIO_EPISODE,
  CHOPRA_CH20_AUDIO_EPISODE,
  CHOPRA_CH21_AUDIO_EPISODE,
  CHOPRA_CH22_AUDIO_EPISODE,
  CHOPRA_CH23_AUDIO_EPISODE,
] as const;

export function clampAudioTime(seconds: number, duration: number): number {
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 0;
  if (!Number.isFinite(seconds) || seconds <= 0) return 0;
  if (safeDuration > 0 && seconds >= safeDuration) return safeDuration;
  return seconds;
}

export function stepAudioTime(
  currentTime: number,
  deltaSec: number,
  duration: number
): number {
  const base = Number.isFinite(currentTime) ? currentTime : 0;
  const delta = Number.isFinite(deltaSec) ? deltaSec : 0;
  return clampAudioTime(base + delta, duration);
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '00:00';
  const totalSec = Math.floor(seconds);
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

export function computeProgressRatio(currentTime: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  if (!Number.isFinite(currentTime) || currentTime <= 0) return 0;
  return Math.min(1, Math.max(0, currentTime / duration));
}

export function getActiveAudioChapter(
  currentTime: number,
  chapters: readonly ChopraAudioChapter[] = CHOPRA_CH01_AUDIO_CHAPTERS
): ChopraAudioChapter {
  if (chapters.length === 0) {
    throw new Error('Chapters list must not be empty');
  }
  const t = Number.isFinite(currentTime) && currentTime >= 0 ? currentTime : 0;
  let active = chapters[0];
  for (let i = 0; i < chapters.length; i++) {
    // Allow 0.25s tolerance for floating-point seek precision
    if (t + 0.25 >= chapters[i].timeSec) {
      active = chapters[i];
    } else {
      break;
    }
  }
  return active;
}

export function findActiveAudioChapter(
  currentTime: number,
  chapters: readonly ChopraAudioChapter[]
): ChopraAudioChapter | null {
  if (chapters.length === 0) return null;
  return getActiveAudioChapter(currentTime, chapters);
}

export function getNextPlaybackRate(
  currentRate: number,
  rates: readonly number[] = CHOPRA_CH01_PLAYBACK_RATES
): number {
  if (rates.length === 0) return 1;
  const idx = rates.findIndex((r) => Math.abs(r - currentRate) < 0.01);
  if (idx === -1) return rates[0];
  return rates[(idx + 1) % rates.length];
}

/**
 * Generates deterministic, natural podcast speech envelope bar heights in [0.22, 1.0].
 * Pure function with zero randomness so layout stays identical across renders.
 */
export function generateWaveformBars(count: number): number[] {
  const safeCount = Math.max(8, Math.min(160, Math.floor(count)));
  const bars: number[] = [];
  for (let i = 0; i < safeCount; i++) {
    const p = i / Math.max(1, safeCount - 1);
    const phrase =
      0.5 +
      0.24 * Math.sin(p * Math.PI * 11 + 0.4) +
      0.17 * Math.cos(p * Math.PI * 23 - 0.9) +
      0.13 * Math.sin(p * Math.PI * 41 + 1.7);
    const taper = 0.72 + 0.28 * Math.sin(p * Math.PI);
    const h = Math.min(1, Math.max(0.22, phrase * taper));
    bars.push(Number(h.toFixed(3)));
  }
  return bars;
}
