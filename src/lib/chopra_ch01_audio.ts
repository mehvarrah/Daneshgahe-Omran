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
  chapters: readonly ChopraAudioChapter[];
}

export const CHOPRA_CH01_AUDIO_URL =
  '/assets/aistudio/____1___________________________________d61e389f.m4a';

export const CHOPRA_CH01_AUDIO_DOWNLOAD_NAME =
  'chopra-ch01-dalembert-equation-of-motion.m4a';

export const CHOPRA_CH01_AUDIO_DEFAULT_DURATION_SEC = 1014; // 16:54

export const CHOPRA_CH02_AUDIO_URL =
  '/assets/aistudio/____2____________________________________679a7677.m4a';

export const CHOPRA_CH02_AUDIO_DOWNLOAD_NAME =
  'chopra-ch02-free-vibration-damping-pdelta.m4a';

export const CHOPRA_CH02_AUDIO_DEFAULT_DURATION_SEC = 1089; // 18:09

export const CHOPRA_CH03_AUDIO_URL =
  '/assets/aistudio/____3___________________________________________cea1f9ff.m4a';

export const CHOPRA_CH03_AUDIO_DOWNLOAD_NAME =
  'chopra-ch03-harmonic-periodic-fourier.m4a';

export const CHOPRA_CH03_AUDIO_DEFAULT_DURATION_SEC = 1070; // 17:50

export const CHOPRA_CH04_AUDIO_URL =
  '/assets/aistudio/____4_______________________________________ba6062b9.m4a';

export const CHOPRA_CH04_AUDIO_DOWNLOAD_NAME =
  'chopra-ch04-duhamel-step-pulse-shock.m4a';

export const CHOPRA_CH04_AUDIO_DEFAULT_DURATION_SEC = 868; // 14:28

export const CHOPRA_CH05_AUDIO_URL =
  '/assets/aistudio/____5___________________________________________cf17bcdc.m4a';

export const CHOPRA_CH05_AUDIO_DOWNLOAD_NAME =
  'chopra-ch05-numerical-time-stepping-newmark-nonlinear.m4a';

export const CHOPRA_CH05_AUDIO_DEFAULT_DURATION_SEC = 1178; // 19:38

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

export const CHOPRA_CH01_AUDIO_EPISODE: ChopraAudioEpisode = {
  id: 'chopra-ch01',
  chapterBadge: 'CH. 1',
  gradientId: 'ch01-audio-wave',
  testId: 'chopra-ch01-audio-player',
  audioUrl: CHOPRA_CH01_AUDIO_URL,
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
