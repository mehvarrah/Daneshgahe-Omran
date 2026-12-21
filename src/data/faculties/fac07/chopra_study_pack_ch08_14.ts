import type { ChopraChapterStudyPack } from './chopra_study_pack_types';

export const CHOPRA_STUDY_PACK_CH08_14: Record<string, ChopraChapterStudyPack> = {
  f7_ch08: {
    lessonId: 'f7_ch08',
    partId: 'part1_sdof',
    chapterLabelFa: 'فصل ۸ چوپرا',
    chapterLabelEn: 'Chopra Ch. 8',
    summaryOverviewFa:
      'فصل ۸ سازه‌های با جرم گسترده یا مجموعه‌های صلب–فنری را با فرض یک تابع شکل $\\psi(x)$ به SDOF تعمیم‌یافته تقلیل می‌دهد و با اصل کار مجازی و روش انرژی ریلی، کران بالایی برای فرکانس طبیعی اول ارائه می‌کند.',
    summaryOverviewEn:
      'Chapter 8 models distributed-mass structures and rigid-body assemblages as generalized SDOF systems via an assumed shape ψ(x) and Rayleigh’s upper-bound quotient.',
    keyFormulas: [
      { formulaLatex: '\\tilde{m}=\\int_0^L m(x)\\psi^2\\,dx, \\quad \\tilde{k}=\\int_0^L EI(x)(\\psi\'\')^2\\,dx', meaningFa: 'جرم و سختی تعمیم‌یافته تیر/برج', unitsFa: 'ton, kN/m' },
      { formulaLatex: '\\omega_1^2 \\le \\tilde{\\omega}^2 = \\frac{\\tilde{k}}{\\tilde{m}} = \\frac{g\\sum w_j u_j}{\\sum w_j u_j^2}', meaningFa: 'کران بالای مربع بسامد زاویه‌ای اول با خیز واقعی تحت نیروهای افقی برابر با وزن طبقات', unitsFa: 'rad²/s²' },
    ],
    examTrapsFa: [
      'فرکانس ریلی برای هر تابع شکل مجاز $\\psi(x)$ همواره کران بالای فرکانس دقیق اول است ($\\tilde{\\omega} \\ge \\omega_1$).',
      'تابع شکل باید شرایط مرزی هندسی را ارضا کند (مثلاً در پایه گیردار $\\psi(0)=\\psi\'(0)=0$).',
      'اگر مود اول تیر دو دهانه پادمتقارن باشد، بارگذاری متقارن نمی‌تواند شکل مناسبی برای آن بسازد.',
    ],
    audioTracks: [
      { id: 'a_ch08_1', titleFa: 'بخش ۱: تقلیل برج پیوسته به یک مختصات تعمیم‌یافته', durationEstMin: 2.0, narrationFa: 'با فرض یک تابع شکل خمشی برای برج یا دودکش، تمام نقاط به تغییرمکان نوک قفل می‌شوند و با اصل کار مجازی به یک معادله تک‌درجه‌آزادی با جرم و سختی تعمیم‌یافته می‌رسیم.' },
      { id: 'a_ch08_2', titleFa: 'بخش ۲: دقت شگفت‌انگیز روش انرژی ریلی', durationEstMin: 1.8, narrationFa: 'برای قاب پنج‌طبقهٔ کتاب، شکل خطی بسامد را حدود شش درصد زیاد برآورد می‌کند. با خیز حاصل از نیروهای جانبی برابر با وزن طبقات، خطا به حدود شش‌دهم درصد می‌رسد. این اعداد به همین مثال مربوط‌اند.' },
    ],
    flashcards: [
      { id: 'fc_08_1', category: 'conceptual', frontFa: 'چرا فرکانس ریلی همواره کران بالای $\\omega_1$ است؟', frontEn: 'Why is Rayleigh’s frequency an upper bound?', hintFa: 'قیود کینماتیکی.', backFa: 'اجبار سیستم به شکل ثابت $\\psi(x)$ معادل اعمال قید داخلی است که سیستم را صلب‌تر کرده و $\\tilde{\\omega} \\ge \\omega_1$ می‌دهد.', backEn: 'Assumed shape imposes constraints that stiffen the system (ω̃ ≥ ω_1).' },
      { id: 'fc_08_2', category: 'formula', frontFa: 'فرمول ریلی بر حسب خیز استاتیکی حاصل از نیروهای جانبی برابر با وزن طبقات $u_j$؟', frontEn: 'Rayleigh formula using actual lateral deflections under forces equal to floor weights u_j?', hintFa: 'کار وزن‌ها.', backFa: '$\\omega_1 \\approx \\sqrt{g\\sum w_j u_j / \\sum w_j u_j^2}$.', backEn: 'ω_1 ≈ √(g·Σw_j u_j / Σw_j u_j²).' },
      { id: 'fc_08_3', category: 'definition', frontFa: 'نیروی اینرسی اضافی اجسام صلب (ضمیمه ۸) چیست؟', frontEn: 'Additional inertia for rigid bodies (App. 8)?', hintFa: 'دوران.', backFa: 'گشتاور اینرسی دورانی $I_G \\ddot{\\theta}$ حول مرکز جرم.', backEn: 'Rotational inertia moment I_G·θ̈.' },
      { id: 'fc_08_4', category: 'comparison', frontFa: 'چرا $\\psi=1-\\cos(\\pi x/2L)$ بهتر از $x/L$ برای تیر طره‌ای است؟', frontEn: 'Why 1-cos(πx/2L) beats x/L for cantilevers?', hintFa: 'شیب پایه و انحنا.', backFa: '$x/L$ شیب صفر پایه را نقض کرده و $\\psi\'\'=0$ می‌دهد؛ اما تابع کسینوسی شرایط مرزی را ارضا می‌کند.', backEn: 'x/L violates zero base slope and has zero curvature.' },
    ],
    mcqs: [
      { id: 'q_08_1', chapterId: 'f7_ch08', chapterLabelFa: 'فصل ۸', difficulty: 'easy', questionFa: 'اگر دو شکل مجاز در روش ریلی فرکانس‌های $8.42$ و $8.19\\,\\text{rad/s}$ بدهند، کدام دقیق‌تر است؟', questionEn: 'Which Rayleigh estimate is more accurate: 8.42 or 8.19 rad/s?', hintFa: 'کران بالا.', optionsFa: ['$8.19\\,\\text{rad/s}$ (مقدار کمتر)', '$8.42\\,\\text{rad/s}$', 'میانگین دو عدد', 'قابل تشخیص نیست'], correctIndex: 0, explanationFa: 'چون هر دو کران بالا هستند، عدد کوچک‌تر قطعاً به مقدار دقیق نزدیک‌تر است.' },
      { id: 'q_08_2', chapterId: 'f7_ch08', chapterLabelFa: 'فصل ۸', difficulty: 'medium', questionFa: 'کدام مشتق $\\psi(x)$ در انتگرال سختی تعمیم‌یافته خمشی $\\tilde{k}$ می‌آید؟', questionEn: 'Which derivative appears in flexural k̃?', hintFa: 'انحنای تیر.', optionsFa: ['مشتق دوم $\\psi\'\'(x)$ به توان دو', 'خود $\\psi(x)$', 'مشتق اول $\\psi\'(x)$', 'مشتق سوم'], correctIndex: 0, explanationFa: '$\\tilde{k} = \\int_0^L EI(\\psi\'\')^2 dx$.' },
      { id: 'q_08_3', chapterId: 'f7_ch08', chapterLabelFa: 'فصل ۸', difficulty: 'hard', questionFa: 'یک سر میلهٔ صلب و یکنواخت با جرم کل $M$ به مفصل ثابت متصل است. اگر جابه‌جایی عرضی سر آزاد مختصات تعمیم‌یافته باشد، جرم تعمیم‌یافته چقدر است؟', questionEn: 'What is the generalized mass of a uniform rigid bar of mass M pinned at one end, using the transverse tip displacement as coordinate?', hintFa: '$\\int (M/L)(x/L)^2 dx$.', optionsFa: ['$M/3$', '$M/2$', '$M$', '$M/4$'], correctIndex: 0, explanationFa: '$\\tilde{m} = M/3 = I_O/L^2$.' },
    ],
    computationalProblem: {
      id: 'p_08',
      titleFa: 'محاسبه $T_1$ ساختمان دوطبقه با روش ریلی',
      statementFa: 'ساختمان دوطبقه‌ای با $W_1=W_2=500\\,\\text{kN}$ تحت وزن‌های افقی، تغییرمکان‌های $u_1=1.2\\,\\text{cm}$ و $u_2=2.8\\,\\text{cm}$ دارد. $\\omega_1$ و $T_1$ را بیابید.',
      givenFa: '$w=500\\,\\text{kN},\\; u_1=0.012\\,\\text{m},\\; u_2=0.028\\,\\text{m}$',
      stepsFa: [
        'گام ۱: $\\sum w_j u_j = 20.0$ و $\\sum w_j u_j^2 = 0.464$.',
        'گام ۲: $\\omega_1 = \\sqrt{9.81(20)/0.464} = 20.56\\,\\text{rad/s} \\Rightarrow T_1 = 0.306\\,\\text{s}$.',
      ],
      finalAnswerFa: '$\\omega_1 = 20.56\\,\\text{rad/s}$ و $T_1 = 0.306\\,\\text{s}$.',
    },
    essayQuestion: {
      id: 'e_08',
      questionFa: 'محدودیت اصلی تقلیل یک برج بسیار بلند به سیستم SDOF تعمیم‌یافته در تحلیل زلزله چیست؟',
      keyPointsFa: ['نادیده گرفتن مود دوم و بالاتر', 'احتمال کم‌برآوردی برش در نیمه بالایی برج', 'نیاز به تحلیل چندمودی MDOF برای برج‌های بلند'],
      modelAnswerFa: 'SDOF تعمیم‌یافته فقط شکل مود اول را می‌بیند و سهم قابل توجه مودهای دوم و سوم را در برش و لنگر طبقات بالایی برج‌های بلند حذف می‌کند.',
    },
  },

  f7_ch09: {
    lessonId: 'f7_ch09',
    partId: 'part2_mdof',
    chapterLabelFa: 'فصل ۹ چوپرا',
    chapterLabelEn: 'Chopra Ch. 9',
    summaryOverviewFa:
      'فصل ۹ معادله ماتریسی حرکت MDOF، روش مستقیم تشکیل ماتریس سختی $\\mathbf{k}$ و انعطاف‌پذیری $\\mathbf{f}$، چگالش استاتیکی درجات آزادی دورانی بی‌جرم، پلان‌های نامتقارن سه‌بعدی $(u_x, u_y, u_\\theta)$ و تحریک چندتکیه‌گاهی پل‌ها را تدوین می‌کند.',
    summaryOverviewEn:
      'Chapter 9 formulates MDOF matrix equations of motion, lateral stiffness condensation, 3D unsymmetric-plan coupling (u_x, u_y, u_θ), and multiple-support bridge excitation.',
    keyFormulas: [
      { formulaLatex: '\\mathbf{m}\\ddot{\\mathbf{u}} + \\mathbf{c}\\dot{\\mathbf{u}} + \\mathbf{k}\\mathbf{u} = -\\mathbf{m}\\boldsymbol{\\iota}\\ddot{u}_g(t)', meaningFa: 'معادله ماتریسی حرکت MDOF در زلزله', unitsFa: 'بردار kN' },
      { formulaLatex: '\\hat{\\mathbf{k}}_{tt} = \\mathbf{k}_{tt} - \\mathbf{k}_{t0}\\mathbf{k}_{00}^{-1}\\mathbf{k}_{0t}', meaningFa: 'چگالش استاتیکی سختی جانبی', unitsFa: 'kN/m' },
    ],
    examTrapsFa: [
      'پس از چگالش استاتیکی قاب خمشی واقعی، ماتریس $\\hat{\\mathbf{k}}_{tt}$ دیگر سه‌قطری نیست و تمام درایه‌ها غیرصفر می‌شوند.',
      'در پلان نامتقارن با مبدأ در مرکز جرم، $\\mathbf{m}$ قطری اما $\\mathbf{k}$ کوپل جانبی–پیچشی است.',
      'در تحریک غیرهم‌زمان پایه‌های پل، پاسخ کل شامل بخش شبه‌استاتیکی + دینامیکی است.',
    ],
    audioTracks: [
      { id: 'a_ch09_1', titleFa: 'بخش ۱: از معادله تک‌طبقه به دستگاه ماتریسی MDOF', durationEstMin: 2.0, narrationFa: 'در ساختمان چندطبقه، حرکت هر طبقه روی طبقات مجاور نیرو وارد می‌کند. ستون جی‌ام ماتریس سختی، نیروهای لازم برای جابه‌جایی واحد طبقه جی در حالی که بقیه طبقات قفل‌اند را نشان می‌دهد.' },
      { id: 'a_ch09_2', titleFa: 'بخش ۲: چگالش استاتیکی و کوپلینگ پلان نامتقارن', durationEstMin: 1.8, narrationFa: 'با چگالش استاتیکی، دوران‌های بی‌جرم گره‌ها بدون افت دقت حذف می‌شوند. در پلان نامتقارن نیز فاصله مرکز سختی از مرکز جرم باعث ایجاد پیچش سه‌بعدی زیر زلزله مستقیم می‌شود.' },
    ],
    flashcards: [
      { id: 'fc_09_1', category: 'definition', frontFa: 'بردار تأثیر $\\boldsymbol{\\iota}$ در معادله زلزله چیست؟', frontEn: 'What is influence vector ι?', hintFa: 'جابه‌جایی درجات آزادی برای حرکت واحد زمین.', backFa: 'بردار تغییرمکان شبه‌استاتیکی درجات آزادی ناشی از حرکت واحد تکیه‌گاه در جهت زلزله.', backEn: 'Quasi-static DOF displacements due to unit support motion.' },
      { id: 'fc_09_2', category: 'formula', frontFa: 'ماتریس سختی ساختمان برشی دوطبقه با سختی $k_1, k_2$؟', frontEn: '2-story shear building stiffness matrix?', hintFa: '$k_{11}=k_1+k_2$.', backFa: '$\\begin{bmatrix} k_1+k_2 & -k_2 \\\\ -k_2 & k_2 \\end{bmatrix}$.', backEn: '[[k1+k2, -k2], [-k2, k2]].' },
      { id: 'fc_09_3', category: 'conceptual', frontFa: 'شرط دقیق بودن چگالش استاتیکی چیست؟', frontEn: 'When is static condensation exact?', hintFa: 'جرم و بار روی درجات حذف‌شده.', backFa: 'صفر بودن جرم (اینرسی) و بار خارجی روی درجات آزادی حذف‌شده.', backEn: 'Zero inertia and zero external load on condensed DOFs.' },
      { id: 'fc_09_4', category: 'comparison', frontFa: 'بخش شبه‌استاتیکی و دینامیکی در پل‌های چندتکیه‌گاهی؟', frontEn: 'Quasi-static vs. dynamic part in multi-support bridges?', hintFa: 'جابه‌جایی نسبی پایه‌ها.', backFa: 'شبه‌استاتیکی از اختلاف جابه‌جایی پایه‌ها (حتی بدون اینرسی) و دینامیکی از نیروهای اینرسی می‌آید.', backEn: 'Quasi-static from differential support motion; dynamic from inertia.' },
    ],
    mcqs: [
      { id: 'q_09_1', chapterId: 'f7_ch09', chapterLabelFa: 'فصل ۹', difficulty: 'easy', questionFa: 'در ساختمان برشی سه‌طبقه با سختی هر طبقه $k$، درایه $k_{11}$ چقدر است؟', questionEn: 'In uniform 3-story shear building, what is k_11?', hintFa: 'ستون‌های طبقه ۱ و ۲.', optionsFa: ['$2k$', '$k$', '$3k$', '$-k$'], correctIndex: 0, explanationFa: '$k_{11} = k_1 + k_2 = 2k$.' },
      { id: 'q_09_2', chapterId: 'f7_ch09', chapterLabelFa: 'فصل ۹', difficulty: 'medium', questionFa: 'در پلان نامتقارن با مبدأ در مرکز جرم، کدام ماتریس کوپل (غیرقطری) است؟', questionEn: 'At CM origin for unsymmetric plan, which matrix is coupled?', hintFa: 'خروج از مرکزیت $e$.', optionsFa: ['ماتریس سختی $\\mathbf{k}$ کوپل و $\\mathbf{m}$ قطری است', 'هر دو قطری‌اند', 'فقط $\\mathbf{m}$ کوپل است', 'هر دو تکین‌اند'], correctIndex: 0, explanationFa: 'ماتریس جرم در CM قطری است ولی $k_{x\\theta} = -e k_x$ غیرصفر است.' },
      { id: 'q_09_3', chapterId: 'f7_ch09', chapterLabelFa: 'فصل ۹', difficulty: 'hard', questionFa: 'استفاده از مدل تیر صلب ($12EI/h^3$) برای قاب خمشی با تیرهای نرم چه خطایی می‌دهد؟', questionEn: 'Error of rigid-beam model on flexible-beam frame?', hintFa: 'سختی و دوره تناوب.', optionsFa: ['سازه بیش‌ازحد صلب و دوره تناوب کمتر از واقع برآورد می‌شود', 'دوره تناوب بیش‌ازحد بلند می‌شود', 'جرم کل کم می‌شود', 'هیچ خطایی ندارد'], correctIndex: 0, explanationFa: 'نادیده‌گرفتن دوران گره‌ها سازه را غیرواقعی صلب و $T_1$ را کوتاه‌تر نشان می‌دهد.' },
    ],
    computationalProblem: {
      id: 'p_09',
      titleFa: 'تشکیل ماتریس‌های $\\mathbf{m}$ و $\\mathbf{k}$ دوطبقه',
      statementFa: 'برای ساختمان برشی دوطبقه با $m_1=40,\\; m_2=20\\,\\text{ton}$ و $k_1=6000,\\; k_2=4000\\,\\text{kN/m}$، ماتریس‌های $\\mathbf{m}$ و $\\mathbf{k}$ را بنویسید.',
      givenFa: '$m_1=40,\\; m_2=20,\\; k_1=6000,\\; k_2=4000$',
      stepsFa: [
        'گام ۱: $\\mathbf{m} = \\text{diag}(40, 20)\\,\\text{ton}$.',
        'گام ۲: $k_{11}=10000,\\; k_{12}=k_{21}=-4000,\\; k_{22}=4000\\,\\text{kN/m}$.',
      ],
      finalAnswerFa: '$\\mathbf{k} = \\begin{bmatrix}10000 & -4000\\\\ -4000 & 4000\\end{bmatrix}\\,\\text{kN/m}$.',
    },
    essayQuestion: {
      id: 'e_09',
      questionFa: 'چرا در پل‌های طویل، تحلیل با تحریک یکنواخت پایه‌ها ممکن است غیرمحافظه‌کارانه باشد؟',
      keyPointsFa: ['تأخیر موج بین پایه‌ها', 'تفاوت شرایط خاک پایه‌ها', 'نیروهای شبه‌استاتیکی ناشی از جابه‌جایی نسبی تکیه‌گاه‌ها'],
      modelAnswerFa: 'اختلاف جابه‌جایی آنی پایه‌ها در پل‌های طویل نامعین، لنگرها و برش‌های شبه‌استاتیکی بزرگی ایجاد می‌کند که در تحلیل پایه یکنواخت نادیده گرفته می‌شوند.',
    },
  },

  f7_ch10: {
    lessonId: 'f7_ch10',
    partId: 'part2_mdof',
    chapterLabelFa: 'فصل ۱۰ چوپرا',
    chapterLabelEn: 'Chopra Ch. 10',
    summaryOverviewFa:
      'فصل ۱۰ مسئله مقدار ویژه $[\\mathbf{k}-\\omega_n^2\\mathbf{m}]\\boldsymbol{\\phi}_n=\\mathbf{0}$، تعامد شکل مودها نسبت به $\\mathbf{m}$ و $\\mathbf{k}$، نرمال‌سازی مودها، تعداد نقاط عطف و کوپلینگ مودهای پیچشی–جانبی را اثبات و تحلیل می‌کند.',
    summaryOverviewEn:
      'Chapter 10 solves [k - ω_n² m]φ_n = 0, proves mass/stiffness orthogonality, normalizes mode shapes, and analyzes coupled torsional eigenmodes.',
    keyFormulas: [
      { formulaLatex: '\\det(\\mathbf{k}-\\omega_n^2\\mathbf{m})=0, \\quad \\boldsymbol{\\phi}_n^T\\mathbf{m}\\boldsymbol{\\phi}_r=0 \\;(\\omega_n\\neq\\omega_r)', meaningFa: 'معادله مشخصه و تعامد مودها نسبت به جرم', unitsFa: '—' },
      { formulaLatex: '\\mathbf{u}(t) = \\sum_{n=1}^N \\boldsymbol{\\phi}_n q_n(t) = \\mathbf{\\Phi}\\mathbf{q}(t)', meaningFa: 'بسط مودال در مختصات مودال', unitsFa: 'm' },
    ],
    examTrapsFa: [
      'تعامد مودها با وزن ماتریس جرم ($\\boldsymbol{\\phi}_n^T\\mathbf{m}\\boldsymbol{\\phi}_r=0$) است، نه الزاماً ضرب داخلی معمولی.',
      'مود $n$-ام در ساختمان برشی دقیقاً $n-1$ نقطه عطف دارد.',
      'مقیاس مطلق شکل مود دلخواه است و فقط نسبت طبقات معنادار است.',
    ],
    audioTracks: [
      { id: 'a_ch10_1', titleFa: 'بخش ۱: شکل مودها؛ الگوهای ذاتی ارتعاش ساختمان', durationEstMin: 2.0, narrationFa: 'ساختمان ان‌طبقه دارای ان فرکانس و شکل مود طبیعی است. در مود اول تمام طبقات هم‌جهت حرکت می‌کنند و در مودهای بالاتر نقاط عطف پدیدار می‌شوند.' },
      { id: 'a_ch10_2', titleFa: 'بخش ۲: تعامد مودها؛ کلید گسسته‌سازی معادلات', durationEstMin: 1.8, narrationFa: 'به دلیل تعامد نسبت به جرم و سختی، مودهای طبیعی هیچ انرژی با هم مبادله نمی‌کنند و این ویژگی اجازه می‌دهد کل ساختمان به نوسانگرهای مستقل شکسته شود.' },
    ],
    flashcards: [
      { id: 'fc_10_1', category: 'conceptual', frontFa: 'وقتی جرم طبقات نابرابر است، آیا $\\boldsymbol{\\phi}_1^T\\boldsymbol{\\phi}_2=0$ است؟', frontEn: 'If floor masses differ, is φ_1^T φ_2 = 0?', hintFa: 'وزن‌دهی با $\\mathbf{m}$.', backFa: 'خیر! $\\boldsymbol{\\phi}_1^T\\mathbf{m}\\boldsymbol{\\phi}_2=0$ برقرار است.', backEn: 'No; φ_1^T m φ_2 = 0 holds.' },
      { id: 'fc_10_2', category: 'definition', frontFa: 'نرمال‌سازی جرم–واحد چیست؟', frontEn: 'Mass-orthonormal scaling?', hintFa: '$M_n=1$.', backFa: 'مقیاس‌گذاری طوری که $\\boldsymbol{\\phi}_n^T\\mathbf{m}\\boldsymbol{\\phi}_n=1$ و $\\boldsymbol{\\phi}_n^T\\mathbf{k}\\boldsymbol{\\phi}_n=\\omega_n^2$ شود.', backEn: 'φ_n^T m φ_n = 1 and φ_n^T k φ_n = ω_n².' },
      { id: 'fc_10_3', category: 'formula', frontFa: 'فرکانس‌های ساختمان برشی دوطبقه یکنواخت؟', frontEn: 'Frequencies of uniform 2-story shear building?', hintFa: 'نسبت طلایی.', backFa: '$\\omega_1=0.618\\sqrt{k/m}$ و $\\omega_2=1.618\\sqrt{k/m}$.', backEn: '0.618√(k/m) and 1.618√(k/m).' },
      { id: 'fc_10_4', category: 'comparison', frontFa: 'چه زمانی کوپلینگ جانبی–پیچشی شدیدترین حالت را دارد؟', frontEn: 'When is torsional coupling strongest?', hintFa: 'نسبت $\\Omega = \\omega_\\theta/\\omega_x$.', backFa: 'نزدیک $\\Omega \\approx 1.0$؛ دو فرکانس کوپل‌شده بسیار نزدیک هم می‌شوند.', backEn: 'Near Ω ≈ 1.0.' },
    ],
    mcqs: [
      { id: 'q_10_1', chapterId: 'f7_ch10', chapterLabelFa: 'فصل ۱۰', difficulty: 'easy', questionFa: 'مود سوم یک ساختمان برشی ۵ طبقه چند نقطه عطف دارد؟', questionEn: 'Nodes in Mode 3 of 5-story shear building?', hintFa: '$n-1$.', optionsFa: ['۲ نقطه', '۳ نقطه', '۱ نقطه', 'صفر'], correctIndex: 0, explanationFa: 'مود $n$-ام دقیقاً $n-1=2$ نقطه تغییر علامت دارد.' },
      { id: 'q_10_2', chapterId: 'f7_ch10', chapterLabelFa: 'فصل ۱۰', difficulty: 'medium', questionFa: 'با $m_1=2m, m_2=m$ و $\\boldsymbol{\\phi}_1=[0.5, 1]^T$، شکل مود دوم (بام=۱) چیست؟', questionEn: 'Find φ_2 (roof=1) given m1=2m, m2=m, φ1=[0.5,1]^T.', hintFa: '$2m(0.5)\\phi_{12}+m(1)(1)=0$.', optionsFa: ['$[-1.0,\\; 1.0]^T$', '$[-0.5,\\; 1.0]^T$', '$[-2.0,\\; 1.0]^T$', '$[+1.0,\\; 1.0]^T$'], correctIndex: 0, explanationFa: 'از تعامد جرمی: $\\phi_{12} = -1.0$.' },
      { id: 'q_10_3', chapterId: 'f7_ch10', chapterLabelFa: 'فصل ۱۰', difficulty: 'hard', questionFa: 'برای فرکانس‌های تکراری ($\\omega_1=\\omega_2$ در برج متقارن)، شکل مودها چگونه هستند؟', questionEn: 'Mode shapes for repeated eigenvalues?', hintFa: 'زیرفضای دوبعدی.', optionsFa: ['یکتا نیستند ولی همیشه می‌توان دو مود متعامد به $\\mathbf{m}$ ساخت', 'وجود ندارند', 'متعامد نمی‌شوند', 'فقط یک مود داریم'], correctIndex: 0, explanationFa: 'هر ترکیب خطی آن‌ها بردار ویژه است و با گرام–اشمیت متعامد می‌شوند.' },
    ],
    computationalProblem: {
      id: 'p_10',
      titleFa: 'حل مقدار ویژه و تعامد ساختمان دوطبقه یکنواخت',
      statementFa: 'برای $m_1=m_2=m$ و $k_1=k_2=k$، فرکانس‌ها و شکل مودها را یافته و تعامد را کنترل کنید.',
      givenFa: '$\\mathbf{m}=m\\mathbf{I},\\; \\mathbf{k}=k\\begin{bmatrix}2&-1\\\\-1&1\\end{bmatrix}$',
      stepsFa: [
        'گام ۱: $\\lambda^2-3\\lambda+1=0 \\Rightarrow \\lambda_1=0.382,\\; \\lambda_2=2.618$.',
        'گام ۲: $\\boldsymbol{\\phi}_1=[0.618, 1]^T,\\; \\boldsymbol{\\phi}_2=[-1.618, 1]^T$.',
        'گام ۳: $\\boldsymbol{\\phi}_1^T\\mathbf{m}\\boldsymbol{\\phi}_2 = m(0.618(-1.618)+1) = 0$.',
      ],
      finalAnswerFa: '$\\omega_1=0.618\\sqrt{k/m}$، $\\omega_2=1.618\\sqrt{k/m}$ و تعامد دقیق صفر.',
    },
    essayQuestion: {
      id: 'e_10',
      questionFa: 'بررسی سه مود اول در نرم‌افزار چه عیوب سازه‌ای را پیش از تحلیل زلزله فاش می‌کند؟',
      keyPointsFa: ['مود اول پیچشی (ضعف سختی پیچشی)', 'طبقه نرم در همکف', 'نزدیکی $T_1$ به دوره غالب خاک'],
      modelAnswerFa: 'مود اول پیچشی نشانه ضعف سختی محیطی پلان است و تمرکز تغییرشکل در همکف وجود طبقه نرم را قبل از بارگذاری لرزه‌ای آشکار می‌سازد.',
    },
  },

  f7_ch11: {
    lessonId: 'f7_ch11',
    partId: 'part2_mdof',
    chapterLabelFa: 'فصل ۱۱ چوپرا',
    chapterLabelEn: 'Chopra Ch. 11',
    summaryOverviewFa:
      'فصل ۱۱ ساخت ماتریس میرایی کلاسیک $\\mathbf{c}$ از روی نسبت‌های میرایی مودال $\\zeta_n$ را با میرایی رایلی ($a_0\\mathbf{m}+a_1\\mathbf{k}$)، سری کاگی و روش مستقیم سوپرپوزیشن مودال آموزش می‌دهد.',
    summaryOverviewEn:
      'Chapter 11 constructs classical damping matrices from modal damping ratios via Rayleigh damping, Caughey series, and modal superposition.',
    keyFormulas: [
      { formulaLatex: '\\mathbf{c}=a_0\\mathbf{m}+a_1\\mathbf{k} \\implies \\zeta_n=\\frac{a_0}{2\\omega_n}+\\frac{a_1\\omega_n}{2}', meaningFa: 'میرایی رایلی بر حسب فرکانس', unitsFa: 'بی‌بعد' },
      { formulaLatex: 'a_0=\\zeta\\frac{2\\omega_i\\omega_j}{\\omega_i+\\omega_j}, \\quad a_1=\\zeta\\frac{2}{\\omega_i+\\omega_j}', meaningFa: 'ضرایب رایلی برای میرایی یکسان در دو مود مرجع', unitsFa: '1/s, s' },
    ],
    examTrapsFa: [
      'در رایلی، میرایی مودهای بین $\\omega_i$ و $\\omega_j$ اندکی **کمتر** از $\\zeta$ هدف و بالای $\\omega_j$ بسیار **بیشتر** است.',
      'میرایی صرفاً متناسب با سختی مودهای بالا را بیش‌ازحد سرکوب می‌کند.',
      'شرط کاگی–اوکلی برای کلاسیک بودن: $\\mathbf{c}\\mathbf{m}^{-1}\\mathbf{k} = \\mathbf{k}\\mathbf{m}^{-1}\\mathbf{c}$.',
    ],
    audioTracks: [
      { id: 'a_ch11_1', titleFa: 'بخش ۱: چرا میرایی رایلی استاندارد نرم‌افزارهاست؟', durationEstMin: 2.0, narrationFa: 'لرد رایلی پیشنهاد داد ماتریس میرایی را ترکیبی خطی از جرم و سختی بسازیم تا هم در مختصات مودال قطری شود و هم میرایی مودهای اصلی نزدیک پنج درصد بماند.' },
      { id: 'a_ch11_2', titleFa: 'بخش ۲: انتخاب درست دو فرکانس مرجع در رایلی', durationEstMin: 1.8, narrationFa: 'فرکانس اول رایلی را روی مود اول و فرکانس دوم را روی بالاترین مودی بگذارید که مجموع جرم مؤثر به نود درصد می‌رسد تا نه مودهای میانی کم‌میرا شوند و نه مودهای مهم سرکوب شوند.' },
    ],
    flashcards: [
      { id: 'fc_11_1', category: 'formula', frontFa: 'نسبت میرایی مودال $\\zeta_n$ در مدل رایلی؟', frontEn: 'Rayleigh modal damping ζ_n?', hintFa: 'دو جمله معکوس و خطی.', backFa: '$\\zeta_n = a_0/(2\\omega_n) + a_1\\omega_n/2$.', backEn: 'ζ_n = a_0/(2ω_n) + a_1ω_n/2.' },
      { id: 'fc_11_2', category: 'conceptual', frontFa: 'در رایلی با $\\zeta_1=\\zeta_3=5\\%$، میرایی مود ۲ کمتر از ۵٪ است یا بیشتر؟', frontEn: 'In Rayleigh with ζ_1=ζ_3=5%, is ζ_2 < 5% or > 5%?', hintFa: 'تقعر رو به بالا.', backFa: 'کمتر از ۵٪ (کمینه در میانگین هندسی $\\sqrt{\\omega_1\\omega_3}$ رخ می‌دهد).', backEn: 'Less than 5% (minimum at √(ω_1·ω_3)).' },
      { id: 'fc_11_3', category: 'definition', frontFa: 'شرط کاگی–اوکلی برای میرایی کلاسیک چیست؟', frontEn: 'Caughey–O’Kelly classical damping condition?', hintFa: 'جابه‌جایی ماتریسی.', backFa: '$\\mathbf{c}\\mathbf{m}^{-1}\\mathbf{k} = \\mathbf{k}\\mathbf{m}^{-1}\\mathbf{c}$.', backEn: 'c·m⁻¹·k = k·m⁻¹·c.' },
      { id: 'fc_11_4', category: 'comparison', frontFa: 'سری کاگی در برابر سوپرپوزیشن مودال برای ۵ مود؟', frontEn: 'Caughey vs. modal superposition for 5 modes?', hintFa: 'بدشرطی توان‌های $\\omega$.', backFa: 'سری کاگی برای بیش از ۳–۴ مود بدشرط عددی می‌شود؛ سوپرپوزیشن مودال کاملاً پایدار است.', backEn: 'Caughey becomes ill-conditioned; modal superposition stays stable.' },
    ],
    mcqs: [
      { id: 'q_11_1', chapterId: 'f7_ch11', chapterLabelFa: 'فصل ۱۱', difficulty: 'easy', questionFa: 'برای $\\zeta=0.05$ در $\\omega_1=5$ و $\\omega_2=15\\,\\text{rad/s}$، ضریب $a_1$ چقدر است؟', questionEn: 'Find a_1 for ζ=0.05, ω_1=5, ω_2=15.', hintFa: '$2\\zeta/(\\omega_1+\\omega_2)$.', optionsFa: ['$0.005\\,\\text{s}$', '$0.050\\,\\text{s}$', '$0.375\\,\\text{s}$', '$0.010\\,\\text{s}$'], correctIndex: 0, explanationFa: '$a_1 = 0.10 / 20 = 0.005\\,\\text{s}$.' },
      { id: 'q_11_2', chapterId: 'f7_ch11', chapterLabelFa: 'فصل ۱۱', difficulty: 'medium', questionFa: 'در میرایی صرفاً متناسب با سختی ($a_1\\mathbf{k}$)، میرایی مودهای بالاتر چگونه است؟', questionEn: 'Higher-mode damping under stiffness-proportional damping?', hintFa: 'خطی با $\\omega_n$.', optionsFa: ['خطی با $\\omega_n$ افزایش می‌یابد', 'کاهش می‌یابد', 'ثابت می‌ماند', 'صفر می‌شود'], correctIndex: 0, explanationFa: '$\\zeta_n = a_1\\omega_n/2$ خطی رشد می‌کند.' },
      { id: 'q_11_3', chapterId: 'f7_ch11', chapterLabelFa: 'فصل ۱۱', difficulty: 'hard', questionFa: 'کمینه منحنی میرایی رایلی در چه فرکانسی رخ می‌دهد؟', questionEn: 'Frequency of minimum Rayleigh damping?', hintFa: 'میانگین هندسی.', optionsFa: ['$\\sqrt{\\omega_i\\omega_j}$', '$(\\omega_i+\\omega_j)/2$', '$\\omega_i$', '$\\infty$'], correctIndex: 0, explanationFa: 'مشتق $\\zeta(\\omega)$ در $\\omega = \\sqrt{a_0/a_1} = \\sqrt{\\omega_i\\omega_j}$ صفر می‌شود.' },
    ],
    computationalProblem: {
      id: 'p_11',
      titleFa: 'محاسبه ضرایب رایلی و $\\zeta_2$',
      statementFa: 'برای $\\omega_1=6,\\; \\omega_2=16,\\; \\omega_3=24\\,\\text{rad/s}$ و $\\zeta_1=\\zeta_3=5\\%$، ضرایب رایلی و $\\zeta_2$ را بیابید.',
      givenFa: '$\\omega_1=6,\\; \\omega_2=16,\\; \\omega_3=24,\\; \\zeta=0.05$',
      stepsFa: [
        'گام ۱: $a_0 = 0.480\\,\\text{s}^{-1}$ و $a_1 = 0.003333\\,\\text{s}$.',
        'گام ۲: $\\zeta_2 = 0.480/32 + 0.003333(16)/2 = 4.17\\%$.',
      ],
      finalAnswerFa: '$a_0=0.480$، $a_1=0.00333$ و $\\zeta_2 = 4.17\\%$.',
    },
    essayQuestion: {
      id: 'e_11',
      questionFa: 'چرا در تحلیل غیرخطی، استفاده از میرایی بر مبنای سختی اولیه می‌تواند نتایج غیرایمن بدهد؟',
      keyPointsFa: ['افت سختی مماسی پس از تسلیم', 'ایجاد نیروی میرایی مصنوعی بزرگ در مفاصل پلاستیک', 'ترجیح سختی مماسی یا میرایی مودال کنترل‌شده'],
      modelAnswerFa: 'پس از تسلیم، سختی واقعی افت می‌کند ولی $a_1\\mathbf{k}_0$ نیروهای میرایی مصنوعی بزرگی تولید کرده و تغییرمکان غیرخطی را کمتر از واقع نشان می‌دهد.',
    },
  },

  f7_ch12: {
    lessonId: 'f7_ch12',
    partId: 'part2_mdof',
    chapterLabelFa: 'فصل ۱۲ چوپرا',
    chapterLabelEn: 'Chopra Ch. 12',
    summaryOverviewFa:
      'فصل ۱۲ با تبدیل مودال $\\mathbf{u}=\\mathbf{\\Phi}\\mathbf{q}$ معادلات MDOF کلاسیک را به $N$ نوسانگر مستقل می‌شکند، روش اصلاح استاتیکی مودهای حذف‌شده را معرفی می‌کند و پاسخ هارمونیک و میراگر جرمی تنظیم‌شده (TMD) را تحلیل می‌نماید.',
    summaryOverviewEn:
      'Chapter 12 decouples classically damped MDOF systems into N modal SDOFs, introduces static correction for modal truncation, and analyzes Tuned Mass Dampers (TMD).',
    keyFormulas: [
      { formulaLatex: '\\ddot{q}_n+2\\zeta_n\\omega_n\\dot{q}_n+\\omega_n^2 q_n=\\frac{\\boldsymbol{\\phi}_n^T\\mathbf{p}(t)}{M_n}', meaningFa: 'معادله مودال مستقل مود $n$-ام', unitsFa: 'm/s²' },
      { formulaLatex: 'r(t)=\\sum_{n=1}^J r_n^{st}\\omega_n^2 D_n(t)+\\left(r^{st}-\\sum_{n=1}^J r_n^{st}\\right)f(t)', meaningFa: 'اصلاح استاتیکی مودهای حذف‌شده', unitsFa: 'کمیت پاسخ' },
    ],
    examTrapsFa: [
      'برای دقت برش و شتاب نسبت به تغییرمکان به مودهای بیشتری نیاز است (یا اصلاح استاتیکی).',
      'گسسته‌سازی مودال فقط برای سیستم خطی با میرایی کلاسیک معتبر است.',
      'TMD روی باد هارمونیک بسیار مؤثر ولی در زلزله پهن‌باند اثر محدودتری دارد.',
    ],
    audioTracks: [
      { id: 'a_ch12_1', titleFa: 'بخش ۱: شکستن ساختمان چندطبقه به نوسانگرهای مستقل', durationEstMin: 2.0, narrationFa: 'با رفتن به مختصات مودال، تمام دانش نوسانگر تک‌درجه‌آزادی مستقیماً برای هر مود ساختمان چندطبقه اجرا شده و پاسخ‌ها با هم جمع می‌شوند.' },
      { id: 'a_ch12_2', titleFa: 'بخش ۲: ترفند اصلاح استاتیکی برای مودهای بالاتر', durationEstMin: 1.8, narrationFa: 'به جای حل دینامیکی ده‌ها مود بالا که تقریباً استاتیکی رفتار می‌کنند، سهم باقی‌مانده بار آن‌ها را با یک حل استاتیکی ساده اضافه می‌کنیم.' },
    ],
    flashcards: [
      { id: 'fc_12_1', category: 'formula', frontFa: 'جرم و نیروی تعمیم‌یافته مود $n$-ام؟', frontEn: 'Generalized modal mass M_n and force P_n?', hintFa: 'ضرب $\\boldsymbol{\\phi}_n^T$.', backFa: '$M_n = \\boldsymbol{\\phi}_n^T\\mathbf{m}\\boldsymbol{\\phi}_n$ و $P_n = \\boldsymbol{\\phi}_n^T\\mathbf{p}(t)$.', backEn: 'M_n = φ_n^T m φ_n, P_n = φ_n^T p(t).' },
      { id: 'fc_12_2', category: 'conceptual', frontFa: 'چرا نیروها به مودهای بیشتری نسبت به تغییرمکان نیاز دارند؟', frontEn: 'Why do forces require more modes than displacements?', hintFa: 'نسبت $1/\\omega_n^2$.', backFa: 'تغییرمکان با $1/\\omega_n^2$ سریع افت می‌کند، اما نیروها و شتاب‌ها سهم مودهای بالا را حفظ می‌کنند.', backEn: 'Displacements decay as 1/ω_n², whereas forces and accelerations retain higher-mode weight.' },
      { id: 'fc_12_3', category: 'definition', frontFa: 'روش اصلاح استاتیکی چیست؟', frontEn: 'What is Static Correction?', hintFa: 'جایگزینی مودهای بالای $J$.', backFa: 'حل دینامیکی $J$ مود اول و افزودن پاسخ استاتیکی بخش باقی‌مانده بار.', backEn: 'Dynamic solve of first J modes plus static response of truncated force residual.' },
      { id: 'fc_12_4', category: 'comparison', frontFa: 'عملکرد TMD در باد در برابر زلزله؟', frontEn: 'TMD under wind vs. earthquake?', hintFa: 'باریک‌باند در برابر پهن‌باند.', backFa: 'در باد هارمونیک فوق‌العاده مؤثر؛ در زلزله پهن‌باند و ضربه‌ای اثر محدودتر.', backEn: 'Excellent for narrow-band wind; limited for broad-band impulsive earthquakes.' },
    ],
    mcqs: [
      { id: 'q_12_1', chapterId: 'f7_ch12', chapterLabelFa: 'فصل ۱۲', difficulty: 'easy', questionFa: 'اگر نیروی خارجی بر شکل مود دوم عمود باشد ($\\boldsymbol{\\phi}_2^T\\mathbf{p}=0$)، پاسخ مود دوم از سکون چقدر است؟', questionEn: 'Mode 2 response from rest if φ_2^T p = 0?', hintFa: '$P_2=0$.', optionsFa: ['دقیقاً صفر', 'بیشینه تشدید', 'برابر مود اول', 'وابسته به میرایی'], correctIndex: 0, explanationFa: 'نیروی مودال $P_2=0$ پس $q_2(t) \\equiv 0$.' },
      { id: 'q_12_2', chapterId: 'f7_ch12', chapterLabelFa: 'فصل ۱۲', difficulty: 'medium', questionFa: 'کدام کمیت بدون اصلاح استاتیکی به مودهای بیشتری نیاز دارد؟', questionEn: 'Which quantity needs more modes without static correction?', hintFa: 'شتاب و برش.', optionsFa: ['شتاب طبقات و برش تکیه‌گاه', 'تغییرمکان بام', 'دوره مود اول', 'جرم کل'], correctIndex: 0, explanationFa: 'شتاب‌ها و برش‌های طبقات بالا سهم زیادی از مودهای بالاتر می‌گیرند.' },
      { id: 'q_12_3', chapterId: 'f7_ch12', chapterLabelFa: 'فصل ۱۲', difficulty: 'hard', questionFa: 'در TMD نامیرای تنظیم‌شده ($\\omega_a=\\omega_s$) تحت تحریک $\\omega=\\omega_s$، دامنه سازه اصلی چقدر است؟', questionEn: 'Main mass amplitude with undamped tuned TMD at ω = ω_s?', hintFa: 'جاذب ارتعاش.', optionsFa: ['دقیقاً صفر', 'بی‌نهایت', 'دو برابر', 'نصف استاتیکی'], correctIndex: 0, explanationFa: 'جاذب نامیرا در فرکانس تنظیم‌شده حرکت جرم اصلی را کاملاً خنثی می‌کند.' },
    ],
    computationalProblem: {
      id: 'p_12',
      titleFa: 'محاسبه جرم و نیروی مودال دوطبقه',
      statementFa: 'با $m_1=m_2=10\\,\\text{ton}$، $\\boldsymbol{\\phi}_1=[0.618, 1]^T$ و $\\mathbf{p}_o=[0, 100]^T\\,\\text{kN}$، مقادیر $M_1$ و $P_{1o}$ را بیابید.',
      givenFa: '$m=10,\\; \\boldsymbol{\\phi}_1=[0.618, 1]^T,\\; \\mathbf{p}_o=[0, 100]^T$',
      stepsFa: [
        'گام ۱: $M_1 = 10(0.618^2 + 1^2) = 13.82\\,\\text{ton}$.',
        'گام ۲: $P_{1o} = 0.618(0) + 1(100) = 100\\,\\text{kN}$.',
      ],
      finalAnswerFa: '$M_1=13.82\\,\\text{ton}$ و $P_{1o}=100\\,\\text{kN}$.',
    },
    essayQuestion: {
      id: 'e_12',
      questionFa: 'چرا شرط میرایی کلاسیک برای مستقل شدن معادلات مودال الزامی است؟',
      keyPointsFa: ['قطری بودن همیشگی $\\mathbf{M}, \\mathbf{K}$', 'غیرقطری ماندن $\\mathbf{C} = \\mathbf{\\Phi}^T\\mathbf{c}\\mathbf{\\Phi}$ در میرایی غیرکلاسیک', 'کوپل شدن سرعت‌های مودها'],
      modelAnswerFa: 'تعامد مودها $\\mathbf{M}$ و $\\mathbf{K}$ را قطری می‌کند، اما تنها در صورت کلاسیک بودن $\\mathbf{c}$ ماتریس $\\mathbf{C}$ نیز قطری شده و معادلات مستقل می‌شوند.',
    },
  },

  f7_ch13: {
    lessonId: 'f7_ch13',
    partId: 'part2_mdof',
    chapterLabelFa: 'فصل ۱۳ چوپرا',
    chapterLabelEn: 'Chopra Ch. 13',
    summaryOverviewFa:
      'فصل ۱۳ تحلیل تاریخچه زمانی مودال (RHA) و تحلیل طیف پاسخ (RSA) را با تعریف ضریب مشارکت $\\Gamma_n$، جرم مؤثر مودال $M_n^*$ (قانون ۹۰٪) و قواعد ترکیب مودال ABSSUM، SRSS و CQC ارائه می‌کند.',
    summaryOverviewEn:
      'Chapter 13 develops MDOF RHA and RSA, modal participation factor Γ_n, effective modal mass M_n*, and ABSSUM/SRSS/CQC modal combination rules.',
    keyFormulas: [
      { formulaLatex: '\\Gamma_n = \\frac{L_n}{M_n}, \\quad M_n^* = \\frac{L_n^2}{M_n}, \\quad \\sum M_n^* = M_{\\text{total}}', meaningFa: 'ضریب مشارکت و جرم مؤثر مودال', unitsFa: 'بی‌بعد، ton' },
      { formulaLatex: 'r_o \\approx \\sqrt{\\sum_i \\sum_j \\rho_{ij} r_{io} r_{jo}} \\;(\\text{CQC})', meaningFa: 'ترکیب مودال کامل درجه دوم برای مودهای نزدیک', unitsFa: 'واحد پاسخ' },
    ],
    examTrapsFa: [
      'هر کمیت پاسخ (دریفت، برش، لنگر) باید مستقلاً ترکیب شود؛ هرگز دریفت را از تفاضل تغییرمکان‌های SRSS نگیرید.',
      'در CQC حفظ علامت جبری $r_{io}$ حیاتی است تا جملات متقاطع درست جمع یا کم شوند.',
      'جرم مؤثر $M_n^*$ مستقل از نحوه نرمال‌سازی شکل مود است.',
    ],
    audioTracks: [
      { id: 'a_ch13_1', titleFa: 'بخش ۱: جرم مؤثر مودال و معیار ۹۰ درصد آیین‌نامه', durationEstMin: 2.0, narrationFa: 'هر مود بخشی از جرم کل ساختمان را در برش پایه به حرکت درمی‌آورد و جمع جرم مؤثر همه مودها دقیقاً برابر جرم کل است؛ لذا معیار نود درصد تضمین می‌کند بخش عمده نیروی زلزله پوشش داده شده است.' },
      { id: 'a_ch13_2', titleFa: 'بخش ۲: SRSS در برابر CQC و دام بزرگ علامت مودها', durationEstMin: 2.0, narrationFa: 'برای مودهای دور از هم اس‌آراس‌اس کافی است، اما در پلان‌های نامتقارن با مودهای نزدیک باید از سی‌کیو‌سی با حفظ علامت جبری هر مود استفاده کرد و هر کمیت را جداگانه ترکیب نمود.' },
    ],
    flashcards: [
      { id: 'fc_13_1', category: 'conceptual', frontFa: 'چرا در RSA نباید تغییرمکان‌های SRSS را کم کرد تا دریفت به‌دست آید؟', frontEn: 'Why not subtract SRSS floor displacements for drift?', hintFa: 'حذف علامت و هم‌زمانی.', backFa: 'در SRSS علامت مودهای بالاتر از بین رفته است؛ ابتدا دریفت هر مود را حساب کرده سپس ترکیب کنید.', backEn: 'Modal signs are lost; compute modal drifts first, then combine.' },
      { id: 'fc_13_2', category: 'formula', frontFa: 'آیا جرم مؤثر $M_n^*$ به نحوه نرمال‌سازی شکل مود وابسته است؟', frontEn: 'Does M_n* depend on mode normalization?', hintFa: 'ساده‌شدن مقیاس در $L_n^2/M_n$.', backFa: 'خیر، کاملاً مستقل از مقیاس‌گذاری شکل مود است.', backEn: 'No; scale factors cancel in L_n²/M_n.' },
      { id: 'fc_13_3', category: 'comparison', frontFa: 'کاربرد SRSS در برابر CQC؟', frontEn: 'SRSS vs. CQC applicability?', hintFa: 'فاصله فرکانس‌ها.', backFa: 'SRSS برای مودهای جدا؛ CQC برای مودهای نزدیک (به‌ویژه پلان‌های نامتقارن پیچشی) و حالت عمومی.', backEn: 'SRSS for well-separated modes; CQC for closely spaced/torsional modes.' },
      { id: 'fc_13_4', category: 'definition', frontFa: 'ارتفاع مؤثر مودال $h_n^*$ چیست؟', frontEn: 'Effective modal height h_n*?', hintFa: 'نسبت لنگر واژگونی به برش پایه.', backFa: '$h_n^* = L_n^\\theta / L_n$؛ بازوی اثر برش پایه مود $n$ برای تولید لنگر واژگونی.', backEn: 'Lever arm converting modal base shear into overturning moment.' },
    ],
    mcqs: [
      { id: 'q_13_1', chapterId: 'f7_ch13', chapterLabelFa: 'فصل ۱۳', difficulty: 'easy', questionFa: 'در سازه دوطبقه با جرم کل $100\\,\\text{ton}$ و $M_1^*=85\\,\\text{ton}$، جرم مؤثر مود دوم چقدر است؟', questionEn: 'Find M_2* if total mass=100 t and M_1*=85 t.', hintFa: 'مجموع جرم‌ها.', optionsFa: ['$15\\,\\text{ton}$', '$85\\,\\text{ton}$', '$100\\,\\text{ton}$', 'نامعلوم'], correctIndex: 0, explanationFa: '$M_2^* = 100 - 85 = 15\\,\\text{ton}$.' },
      { id: 'q_13_2', chapterId: 'f7_ch13', chapterLabelFa: 'فصل ۱۳', difficulty: 'medium', questionFa: 'با $r_1=+100$، $r_2=-60$ و $\\rho_{12}=0.50$، مقدار CQC کدام است؟', questionEn: 'Compute CQC for r1=+100, r2=-60, ρ12=0.50.', hintFa: 'جمله متقاطع منفی است.', optionsFa: ['$87.2$', '$116.6$', '$140.0$', '$160.0$'], correctIndex: 0, explanationFa: '$\\sqrt{10000+3600-6000} = \\sqrt{7600} = 87.2$.' },
      { id: 'q_13_3', chapterId: 'f7_ch13', chapterLabelFa: 'فصل ۱۳', difficulty: 'hard', questionFa: 'چرا سهم مود دوم در برش طبقات بالا نسبتا بیشتر از برش پایه است؟', questionEn: 'Why is Mode 2 share larger in upper-story shear than base shear?', hintFa: 'خنثی‌شدن علامت‌های مخالف.', optionsFa: ['زیرا نیروهای هم‌علامت بالا جمع می‌شوند ولی در پایه نیروهای مخالف بخشی از هم را خنثی می‌کنند', 'زیرا جرم بام دو برابر است', 'زیرا $A_1=0$ است', 'زیرا SRSS دو برابر می‌کند'], correctIndex: 0, explanationFa: 'تغییر علامت شکل مود ۲ باعث خنثی‌شدن جزئی در پایه ولی تمرکز برش در طبقات فوقانی می‌شود.' },
    ],
    computationalProblem: {
      id: 'p_13',
      titleFa: 'محاسبه جرم مؤثر و برش پایه SRSS دوطبقه',
      statementFa: 'در دوطبقه یکنواخت ($m=50\\,\\text{ton}$) با $A_1=0.50g$ و $A_2=0.80g$، $M_1^*$، $M_2^*$ و $V_{b,\\text{SRSS}}$ را بیابید.',
      givenFa: '$m=50,\\; A_1=0.50g,\\; A_2=0.80g$',
      stepsFa: [
        'گام ۱: $M_1^* = 94.7\\,\\text{ton}$ و $M_2^* = 5.3\\,\\text{ton}$.',
        'گام ۲: $V_{b1} = 464.5\\,\\text{kN}$، $V_{b2}=41.6\\,\\text{kN} \\Rightarrow V_b = \\sqrt{464.5^2+41.6^2} = 466.4\\,\\text{kN}$.',
      ],
      finalAnswerFa: '$M_1^*=94.7\\,\\text{ton}$، $M_2^*=5.3\\,\\text{ton}$ و $V_b = 466.4\\,\\text{kN}$.',
    },
    essayQuestion: {
      id: 'e_13',
      questionFa: 'چرا معیار ۹۰٪ جرم مؤثر برای برش پایه کافی ولی برای برخی پاسخ‌های موضعی ناکافی است؟',
      keyPointsFa: ['پوشش برش پایه کل', 'سهم مودهای بالا در دال‌های کنسولی و طبقات بالا', 'کنترل همگرایی کمیت‌های موضعی'],
      modelAnswerFa: '۹۰٪ جرم مؤثر برش پایه را تضمین می‌کند، اما ارتعاش بالکن‌ها، برش طبقات بالا یا پیچش موضعی ممکن است نیازمند مودهای بالاتر باشد.',
    },
  },

  f7_ch14: {
    lessonId: 'f7_ch14',
    partId: 'part2_mdof',
    chapterLabelFa: 'فصل ۱۴ چوپرا',
    chapterLabelEn: 'Chopra Ch. 14',
    summaryOverviewFa:
      'فصل ۱۴ سیستم‌های با میرایی غیرکلاسیک (مانند ساختمان مجهز به میراگر هیدرولیکی موضعی، جداساز پایه یا اندرکنش خاک–سازه) را تحلیل می‌کند. در اینجا $\\mathbf{\\Phi}^T\\mathbf{c}\\mathbf{\\Phi}$ قطری نمی‌شود و با انتقال به فضای حالت $2N$ مرتبه اول، مقادیر و بردارهای ویژه مختلط (مزدوج) به دست می‌آیند که به صورت «موج پیش‌رونده با اختلاف فاز بین طبقات» نوسان می‌کنند.',
    summaryOverviewEn:
      'Chapter 14 treats nonclassically damped systems (localized viscous dampers, base isolation, SSI) in 2N state-space, yielding complex-conjugate eigenvalues and phase-lagged traveling-wave modes.',
    keyFormulas: [
      { formulaLatex: '\\mathbf{A}\\dot{\\mathbf{z}} + \\mathbf{B}\\mathbf{z} = \\mathbf{F}(t), \\quad \\mathbf{z} = \\begin{bmatrix}\\mathbf{u}\\\\ \\dot{\\mathbf{u}}\\end{bmatrix} \\in \\mathbb{R}^{2N}', meaningFa: 'فرمول‌بندی متقارن فضای حالت $2N$ برای میرایی غیرکلاسیک', unitsFa: 'm, m/s' },
      { formulaLatex: '\\lambda_n, \\bar{\\lambda}_n = -\\zeta_n\\omega_n \\pm i\\omega_n\\sqrt{1-\\zeta_n^2}', meaningFa: 'جفت مقادیر ویژه مختلط مزدوج در صفحه آرگاند', unitsFa: '1/s' },
    ],
    examTrapsFa: [
      'در میرایی غیرکلاسیک، طبقات دیگر هم‌زمان از صفر عبور نمی‌کنند (موج پیش‌رونده به جای موج ایستا).',
      'حذف درایه‌های خارج قطری $\\mathbf{C}$ (تقریب کلاسیک) وقتی میراگرهای موضعی قوی یا مودهای نزدیک داریم خطای بزرگی ایجاد می‌کند.',
      'اندازه مسئله مقدار ویژه از $N$ به $2N$ دو برابر می‌شود.',
    ],
    audioTracks: [
      { id: 'a_ch14_1', titleFa: 'بخش ۱: چرا میراگر موضعی معادلات مودال را به هم می‌ریزد؟', durationEstMin: 2.0, narrationFa: 'وقتی در طبقه همکف یک ساختمان میراگر هیدرولیکی قوی نصب می‌کنیم، میرایی دیگر به صورت یکنواخت در کل سازه پخش نیست. در نتیجه ماتریس میرایی با مودهای نامیرا قطری نمی‌شود و وارد دنیای میرایی غیرکلاسیک می‌شویم.' },
      { id: 'a_ch14_2', titleFa: 'بخش ۲: مودهای مختلط و تفاوت موج ایستا با موج پیش‌رونده', durationEstMin: 2.0, narrationFa: 'در فضای حالت دو‌ان، شکل مودها اعداد مختلط می‌شوند. معنای فیزیکی عدد مختلط بسیار زیباست: هر طبقه علاوه بر دامنه، یک زاویه فاز دارد؛ یعنی طبقات با تأخیر فازی نسبت به هم از صفر عبور می‌کنند و شکل ارتعاش شبیه موج پیش‌رونده می‌شود.' },
    ],
    flashcards: [
      { id: 'fc_14_1', category: 'conceptual', frontFa: 'تفاوت فیزیکی مود حقیقی (کلاسیک) با مود مختلط (غیرکلاسیک) چیست؟', frontEn: 'Real (classical) vs. complex (nonclassical) mode behavior?', hintFa: 'عبور هم‌زمان از صفر.', backFa: 'در مود حقیقی همه طبقات هم‌زمان به صفر و اوج می‌رسند (موج ایستا)؛ در مود مختلط طبقات اختلاف فاز دارند (موج پیش‌رونده).', backEn: 'Real modes form standing waves; complex modes exhibit interstory phase lag (traveling waves).' },
      { id: 'fc_14_2', category: 'formula', frontFa: 'فرکانس طبیعی و نسبت میرایی از مقدار ویژه مختلط $\\lambda_n = -a + ib$ چگونه به دست می‌آید؟', frontEn: 'Extract ω_n and ζ_n from complex pole λ = -a + ib?', hintFa: 'اندازه و بخش حقیقی.', backFa: '$\\omega_n = |\\lambda_n| = \\sqrt{a^2+b^2}$ و $\\zeta_n = a / |\\lambda_n|$.', backEn: 'ω_n = √(a²+b²), ζ_n = a / ω_n.' },
      { id: 'fc_14_3', category: 'definition', frontFa: 'بردار حالت $\\mathbf{z}(t)$ در فضای حالت $2N$ چیست؟', frontEn: 'State vector z(t) in 2N state space?', hintFa: 'جابه‌جایی و سرعت.', backFa: '$\\mathbf{z}(t) = [\\mathbf{u}(t)^T,\\; \\dot{\\mathbf{u}}(t)^T]^T$ که معادله مرتبه دوم را به دستگاه $2N$ معادله مرتبه اول تبدیل می‌کند.', backEn: 'Stacked displacement and velocity vector [u; u̇] of length 2N.' },
      { id: 'fc_14_4', category: 'comparison', frontFa: 'سه مثال عملی سازه‌های دارای میرایی غیرکلاسیک؟', frontEn: 'Three engineering examples of nonclassical damping?', hintFa: 'میراگر، جداساز، خاک.', backFa: '۱) ساختمان با میراگر ویسکوز موضعی، ۲) سازه جداسازی‌شده از پایه (تفاوت $\\zeta_b$ و $\\zeta_s$)، ۳) اندرکنش خاک–سازه (SSI).', backEn: '1) Supplemental localized dampers, 2) Base-isolated buildings, 3) Soil–Structure Interaction.' },
    ],
    mcqs: [
      { id: 'q_14_1', chapterId: 'f7_ch14', chapterLabelFa: 'فصل ۱۴', difficulty: 'easy', questionFa: 'در تحلیل فضای حالت یک ساختمان ۵ طبقه با میرایی غیرکلاسیک، ابعاد مسئله مقدار ویژه چقدر است؟', questionEn: 'State-space eigenproblem dimension for a 5-DOF building?', hintFa: '$2N$.', optionsFa: ['$10 \\times 10$', '$5 \\times 5$', '$25 \\times 25$', '$2 \\times 2$'], correctIndex: 0, explanationFa: 'با تعریف $\\mathbf{z}=[\\mathbf{u}; \\dot{\\mathbf{u}}]$ ابعاد دقیقاً $2N = 10$ است.' },
      { id: 'q_14_2', chapterId: 'f7_ch14', chapterLabelFa: 'فصل ۱۴', difficulty: 'medium', questionFa: 'اگر مقدار ویژه مختلط یک مود $\\lambda = -3 + 4i$ باشد، فرکانس $\\omega_n$ و نسبت میرایی $\\zeta_n$ کدام است؟', questionEn: 'Find ω_n and ζ_n from λ = -3 + 4i.', hintFa: '$|\\lambda|=\\sqrt{9+16}=5$.', optionsFa: ['$\\omega_n=5\\,\\text{rad/s}$ و $\\zeta_n=60\\%$', '$\\omega_n=4$ و $\\zeta_n=75\\%$', '$\\omega_n=7$ و $\\zeta_n=43\\%$', '$\\omega_n=3$ و $\\zeta_n=80\\%$'], correctIndex: 0, explanationFa: '$\\omega_n=\\sqrt{3^2+4^2}=5$ و $\\zeta_n=3/5=0.60$.' },
      { id: 'q_14_3', chapterId: 'f7_ch14', chapterLabelFa: 'فصل ۱۴', difficulty: 'hard', questionFa: 'کدام ویژگی مشخصه ارتعاش آزاد یک مود مختلط در سیستم غیرکلاسیک است؟', questionEn: 'Signature behavior of a complex mode in free vibration?', hintFa: 'اختلاف فاز بین طبقات.', optionsFa: ['طبقات با اختلاف فاز از موقعیت تعادل عبور می‌کنند (موج پیش‌رونده)', 'همه طبقات دقیقاً هم‌زمان صفر می‌شوند', 'دامنه نوسان افزایش می‌یابد', 'فقط طبقه اول نوسان می‌کند'], correctIndex: 0, explanationFa: 'مختلط بودن مؤلفه‌های بردار ویژه به معنی اختلاف فاز مکانی بین درجات آزادی است.' },
    ],
    computationalProblem: {
      id: 'p_14',
      titleFa: 'استخراج $\\omega_n$، $\\omega_D$ و $\\zeta_n$ از قطب مختلط فضای حالت',
      statementFa: 'قطب مود اول یک ساختمان با میراگر هیدرولیکی برابر $\\lambda_1 = -1.20 + 5.88i\\,\\text{s}^{-1}$ است. $\\omega_1$، $\\omega_{D1}$ و $\\zeta_1$ را بیابید.',
      givenFa: '$\\lambda_1 = -1.20 + 5.88i$',
      stepsFa: [
        'گام ۱: $\\omega_{D1} = \\text{Im}(\\lambda_1) = 5.88\\,\\text{rad/s}$.',
        'گام ۲: $\\omega_1 = \\sqrt{1.20^2 + 5.88^2} = \\sqrt{36.01} = 6.00\\,\\text{rad/s}$.',
        'گام ۳: $\\zeta_1 = 1.20 / 6.00 = 0.20 = 20\\%$.',
      ],
      finalAnswerFa: '$\\omega_1 = 6.00\\,\\text{rad/s}$، $\\omega_{D1} = 5.88\\,\\text{rad/s}$ و $\\zeta_1 = 20\\%$.',
    },
    essayQuestion: {
      id: 'e_14',
      questionFa: 'چه زمانی تقریب حذف درایه‌های خارج قطری ماتریس $\\mathbf{C}$ در مهندسی مجاز و چه زمانی خطرساز است؟',
      keyPointsFa: ['مجاز در فرکانس‌های کاملاً جدا و میرایی غیرکلاسیک ملایم', 'خطای شدید در مودهای نزدیک (پیچشی) یا میراگرهای موضعی بسیار قوی', 'ضرورت تحلیل مستقیم یا فضای حالت در موارد بحرانی'],
      modelAnswerFa: 'اگر فرکانس‌های طبیعی فاصله زیادی داشته باشند و میراگر موضعی خیلی بزرگ نباشد، تقریب قطری خطای کوچکی دارد؛ اما در حضور مودهای نزدیک یا میراگرهای سنگین، حذف کوپلینگ میرایی پاسخ را به‌شدت تحریف می‌کند.',
    },
  },
};
