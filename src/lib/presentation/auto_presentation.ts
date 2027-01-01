import { resolveMediaRepoUrls } from '../../platform/media/media_resolver';
import {
  EXTRA_AUTO_PRESENTATIONS,
  F12_B1_LIMITS_DECK,
  F12_B5_INTEGRAL_DECK,
  F1_BENDING_DECK,
  F1_EQUILIBRIUM_DECK,
  F1_TRUSSES_DECK,
} from './auto_presentation_decks_extra';
import {
  F12_E1_ODE_DECK,
  F1_CENTROID_INERTIA_DECK,
  F1_TORSION_SHEAR_DECK,
  F3_COMPACTION_SOIL_DECK,
  F4_FLEX_PAVE_DECK,
  NEXT_FIVE_AUTO_PRESENTATIONS,
} from './auto_presentation_decks_next5';
import type {
  AutoPresentationDeck,
  AutoPresentationLessonId,
  AutoPresentationStage,
  RelatedPresentationLink,
  StageAudioUrls,
} from './auto_presentation_types';

export * from './auto_presentation_types';
export * from './auto_presentation_solvers';
export * from './auto_presentation_solvers_next5';
export * from './auto_presentation_motion';
export * from './auto_presentation_focus_sync';

export const AUTO_PRESENTATION_ORDER: readonly AutoPresentationLessonId[] = [
  'f12_b2',
  'f1_statics_basics',
  'f1_stress_strain',
  'f12_b1',
  'f12_b5',
  'f1_equilibrium',
  'f1_trusses',
  'f1_bending',
  'f12_e1',
  'f1_centroid',
  'f1_torsion',
  'f3_compaction',
  'f4_flex_pave',
];

// =============================================================================
// EXISTING 3 BEGINNER DECKS (5 STAGES EACH — PRESERVED UNCHANGED)
// =============================================================================

const F12_B2_DECK: AutoPresentationDeck = {
  lessonId: 'f12_b2',
  facultyId: 'fac12',
  simulatorKind: 'derivative',
  titleFa: 'مشتق از صفر؛ از سرعت‌سنج تا شیب خط مماس',
  titleEn: 'Derivatives from Zero: Speedometer to Tangent Slope',
  subtitleFa: 'ارائهٔ خودکار تعاملی ۵ مرحله‌ای با نمودار زندهٔ سهمی y = x²',
  subtitleEn: '5-stage interactive narrated walkthrough on the parabola y = x²',
  stages: [
    {
      id: 'stage-01',
      index: 1,
      titleFa: 'مشتق یعنی سرعت لحظه‌ای تغییر',
      titleEn: 'Derivative as Instantaneous Rate of Change',
      analogyFa:
        'وقتی با ماشین سفر می‌کنی، سرعت متوسط کل مسیر یک عدد است؛ اما عقربهٔ سرعت‌سنج دقیقاً «همین لحظه» نشان می‌دهد چقدر تند می‌روی. مشتق همان سرعت‌سنج ریاضی است.',
      analogyEn:
        'Average trip speed summarizes the whole drive, but the speedometer tells you how fast you are changing right at this instant. The derivative is that mathematical speedometer.',
      formulaLatex: "f'(x) = \\lim_{\\Delta x \\to 0} \\frac{f(x + \\Delta x) - f(x)}{\\Delta x}",
      formulaCaptionFa: 'نسبت تغییر خروجی به تغییر بسیار کوچک ورودی',
      formulaCaptionEn: 'Ratio of output change to an infinitesimally small input step',
      takeawayFa: 'هر جا در مهندسی صحبت از «نرخ تغییر» یا «شیب» شد، پای مشتق در میان است.',
      takeawayEn: 'Whenever engineering asks for a rate of change or slope, a derivative is at work.',
      narrationCueFa: 'توضیح صوتی مرحله ۱: مقایسهٔ سرعت متوسط با سرعت لحظه‌ای و مفهوم شهودی مشتق.',
      narrationCueEn: 'Stage 1 narration: Comparing average speed with instantaneous speed.',
      audioPath: 'presentation/fac12-math/f12_b2/stage-01.wav',
      estimatedDurationSec: 18,
      preset: { kind: 'derivative', x0: 1.0, dx: 1.0, highlightMode: 'slope' },
    },
    {
      id: 'stage-02',
      index: 2,
      titleFa: 'از خط قاطع تا خط مماس',
      titleEn: 'From Secant Line to Tangent Line',
      analogyFa:
        'دو پین روی یک مسیر خمیده بگذار و نخ را بینشان بکش؛ این خط قاطع است. حالا پین دوم را آرام آرام به اولی بچسبان؛ نخ دقیقاً روی شیب مسیر در همان نقطه می‌خوابد و می‌شود خط مماس.',
      analogyEn:
        'Stretch a string between two pins on a curved ramp (a secant). Slide the second pin right onto the first—the string aligns with the exact local slope (the tangent).',
      formulaLatex: 'm_{\\mathrm{sec}} = \\frac{\\Delta y}{\\Delta x} \\;\\xrightarrow{\\Delta x \\to 0}\\; m_{\\mathrm{tan}} = \\frac{dy}{dx}',
      formulaCaptionFa: 'با کوچک شدن فاصلهٔ افقی Δx، شیب خط قاطع به شیب خط مماس همگرا می‌شود',
      formulaCaptionEn: 'As horizontal step Δx shrinks, the secant slope converges to the tangent slope',
      takeawayFa: 'لغزندهٔ Δx را کم کن تا ببینی خط قاطعِ خط‌چین دقیقاً روی خط مماس می‌نشیند.',
      takeawayEn: 'Drag the Δx slider toward zero to watch the dashed secant lock onto the tangent.',
      narrationCueFa: 'توضیح صوتی مرحله ۲: تبدیل تدریجی خط قاطع به خط مماس با کوچک کردن Δx.',
      narrationCueEn: 'Stage 2 narration: Watching the secant line converge onto the tangent as Δx shrinks.',
      audioPath: 'presentation/fac12-math/f12_b2/stage-02.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'derivative', x0: 1.2, dx: 0.75, highlightMode: 'secant' },
    },
    {
      id: 'stage-03',
      index: 3,
      titleFa: 'قانون توان روی سهمی y = x²',
      titleEn: 'Power Rule on the Parabola y = x²',
      analogyFa:
        'روی تپهٔ سهمی‌شکل y = x² هرچه یک قدم جلوتر بروی، شیب زیر پایت دو برابر تندتر می‌شود: در x = 1 شیب ۲ است و در x = 2 شیب به ۴ می‌رسد.',
      analogyEn:
        'Climbing the parabolic hill y = x², every step forward makes the slope twice your x-position: slope is 2 at x = 1 and 4 at x = 2.',
      formulaLatex: '\\frac{d}{dx}(x^2) = 2x, \\qquad \\frac{d}{dx}(x^n) = n\\,x^{n-1}',
      formulaCaptionFa: 'توان می‌آید جلو و یکی از توان کم می‌شود',
      formulaCaptionEn: 'Bring the exponent down in front and reduce the power by one',
      takeawayFa: 'نقطهٔ x₀ را در نمودار جابه‌جا کن و ببین عدد شیب مماس همیشه دقیقاً برابر 2x₀ است.',
      takeawayEn: 'Slide x₀ along the curve and verify the tangent slope always equals 2x₀.',
      narrationCueFa: 'توضیح صوتی مرحله ۳: شهود قانون توان و بررسی رابطهٔ مستقیم شیب 2x روی سهمی.',
      narrationCueEn: 'Stage 3 narration: Power rule intuition and checking slope 2x along y = x².',
      audioPath: 'presentation/fac12-math/f12_b2/stage-03.wav',
      estimatedDurationSec: 19,
      preset: { kind: 'derivative', x0: 1.5, dx: 0.12, highlightMode: 'power_rule' },
    },
    {
      id: 'stage-04',
      index: 4,
      titleFa: 'نقطهٔ بی‌شیب؛ کف دره و قله',
      titleEn: 'Zero Slope: Valleys and Peaks',
      analogyFa:
        'یک تیله را داخل کاسه رها کن؛ درست در پایین‌ترین نقطه، کف کاسه کاملاً افقی است و شیب صفر می‌شود. مشتق دقیقاً همین نقاط کمینه و بیشینه را برایمان پیدا می‌کند.',
      analogyEn:
        'A marble resting at the very bottom of a bowl sits on a perfectly level spot where slope equals zero. Setting the derivative to zero pinpoints these minima and maxima.',
      formulaLatex: "f'(x_0) = 0 \\;\\implies\\; 2x_0 = 0 \\;\\implies\\; x_0 = 0",
      formulaCaptionFa: 'در نقطهٔ بحرانی، خط مماس کاملاً افقی است (شیب صفر)',
      formulaCaptionEn: 'At a stationary point, the tangent line becomes completely horizontal',
      takeawayFa: 'در مهندسی عمران برای پیدا کردن بیشترین لنگر خمشی تیر، مشتق لنگر را صفر می‌گذاریم.',
      takeawayEn: 'In structural design, peak bending moment occurs where its derivative is zero.',
      narrationCueFa: 'توضیح صوتی مرحله ۴: یافتن نقاط کمینه و بیشینه با صفر قرار دادن مشتق.',
      narrationCueEn: 'Stage 4 narration: Locating minima and maxima where the derivative vanishes.',
      audioPath: 'presentation/fac12-math/f12_b2/stage-04.wav',
      estimatedDurationSec: 18,
      preset: { kind: 'derivative', x0: 0.0, dx: 0.15, highlightMode: 'turning_point' },
    },
    {
      id: 'stage-05',
      index: 5,
      titleFa: 'پیوند مشتق با سازه و تیرهای عمرانی',
      titleEn: 'How Derivatives Power Civil Engineering',
      analogyFa:
        'وقتی روی یک پل راه می‌روی، تیر زیر پایت کمی خم می‌شود. شیب آن خمش، مشتقِ تغییرمکان است و نیروی برشی داخل تیر، دقیقاً مشتقِ لنگر خمشی است.',
      analogyEn:
        'When a bridge girder bends under load, its rotation angle is the derivative of deflection, and internal shear force is the derivative of bending moment.',
      formulaLatex: '\\theta(x) = \\frac{dv}{dx}, \\qquad V(x) = \\frac{dM}{dx}',
      formulaCaptionFa: 'v تغییرمکان تیر، θ زاویهٔ دوران، M لنگر خمشی و V نیروی برشی است',
      formulaCaptionEn: 'v is beam deflection, θ is slope rotation, M is moment, and V is shear',
      takeawayFa: 'با درک شهودی مشتق، دروازهٔ تحلیل سازه، مقاومت مصالح و دینامیک برایت باز می‌شود.',
      takeawayEn: 'Visual mastery of derivatives unlocks structural analysis, mechanics, and dynamics.',
      narrationCueFa: 'توضیح صوتی مرحله ۵: کاربرد واقعی مشتق در شیب خیز تیر و رابطهٔ برش و لنگر.',
      narrationCueEn: 'Stage 5 narration: Connecting derivatives to beam slope, shear, and bending moment.',
      audioPath: 'presentation/fac12-math/f12_b2/stage-05.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'derivative', x0: -1.4, dx: 0.1, highlightMode: 'beam_slope' },
    },
  ],
};

const F1_STATICS_BASICS_DECK: AutoPresentationDeck = {
  lessonId: 'f1_statics_basics',
  facultyId: 'fac01',
  simulatorKind: 'statics_equilibrium',
  titleFa: 'استاتیک از صفر؛ از هل دادن تا تعادل سازه',
  titleEn: 'Statics from Zero: From Pushes to Structural Equilibrium',
  subtitleFa: 'ارائهٔ خودکار تعاملی ۵ مرحله‌ای با شبیه‌ساز زندهٔ بردار نیرو و تعادل',
  subtitleEn: '5-stage interactive narrated walkthrough with live force & equilibrium diagram',
  stages: [
    {
      id: 'stage-01',
      index: 1,
      titleFa: 'نیرو یعنی هل دادن یا کشیدن با جهت مشخص',
      titleEn: 'Force Is a Push or Pull with Direction',
      analogyFa:
        'تصور کن دو نفر می‌خواهند یک جعبهٔ سنگین را جابه‌جا کنند؛ دانستن اینکه «چقدر زور می‌زنند» کافی نیست، باید بدانیم دقیقاً «به کدام سمت» هل می‌دهند. به همین دلیل نیرو یک بردار است.',
      analogyEn:
        'Knowing how hard two workers push a heavy crate is not enough—direction decides where it moves. That is why every force is a vector with magnitude and angle.',
      formulaLatex: '\\vec{F} = (F,\\; \\theta), \\qquad 1\\,\\mathrm{kN} = 1000\\,\\mathrm{N}',
      formulaCaptionFa: 'هر نیرو با بزرگی (کیلونیوتن) و زاویهٔ جهت‌گیری تعریف می‌شود',
      formulaCaptionEn: 'Every force is defined by magnitude (kN) and line-of-action angle',
      takeawayFa: 'در کارگاه عمران، بارهای سازه‌ای را معمولاً بر حسب کیلونیوتن (kN) بیان می‌کنیم.',
      takeawayEn: 'Structural loads in civil engineering are standardly measured in kilonewtons (kN).',
      narrationCueFa: 'توضیح صوتی مرحله ۱: چرا نیرو یک کمیت برداری است و یکای کیلونیوتن چه معنایی دارد.',
      narrationCueEn: 'Stage 1 narration: Why force is a vector and what a kilonewton represents.',
      audioPath: 'presentation/fac01-statics/f1_statics_basics/stage-01.wav',
      estimatedDurationSec: 18,
      preset: { kind: 'statics_equilibrium', force1KN: 60, angleDeg: 0, force2KN: 40, leverArmM: 2.0, highlightMode: 'push_pull' },
    },
    {
      id: 'stage-02',
      index: 2,
      titleFa: 'تجزیهٔ نیروی کج به دو اثر افقی و عمودی',
      titleEn: 'Resolving an Angled Force into Components',
      analogyFa:
        'وقتی چمدان چرخ‌دار را با دستهٔ کج می‌کشی، دستت هم‌زمان دو کار می‌کند: بخشی از زور تو چمدان را جلو می‌برد (افقی) و بخش دیگر آن را کمی به بالا می‌کشد (عمودی).',
      analogyEn:
        'Pulling a rolling suitcase by an angled handle does two jobs at once: one part moves it forward horizontally, and the other lifts it vertically.',
      formulaLatex: 'F_x = F\\cos\\theta, \\qquad F_y = F\\sin\\theta',
      formulaCaptionFa: 'مؤلفهٔ افقی با کسینوس و مؤلفهٔ عمودی با سینوس زاویه به دست می‌آید',
      formulaCaptionEn: 'Horizontal component uses cosine; vertical component uses sine',
      takeawayFa: 'زاویهٔ θ را در شبیه‌ساز تغییر بده و ببین مؤلفه‌های Fₓ و Fᵧ چطور با هم عوض می‌شوند.',
      takeawayEn: 'Adjust the angle slider θ to see how Fx and Fy trade off in real time.',
      narrationCueFa: 'توضیح صوتی مرحله ۲: شکستن نیروی مایل به مؤلفه‌های افقی و قائم روی محورها.',
      narrationCueEn: 'Stage 2 narration: Splitting an inclined force onto horizontal and vertical axes.',
      audioPath: 'presentation/fac01-statics/f1_statics_basics/stage-02.wav',
      estimatedDurationSec: 19,
      preset: { kind: 'statics_equilibrium', force1KN: 80, angleDeg: 37, force2KN: 64, leverArmM: 2.0, highlightMode: 'components' },
    },
    {
      id: 'stage-03',
      index: 3,
      titleFa: 'نمودار جسم آزاد (FBD)؛ عکس رادیولوژی سازه',
      titleEn: 'Free-Body Diagram: The Structural X-Ray',
      analogyFa:
        'قبل از محاسبه، مهندس عضو سازه‌ای را در ذهنش از ستون‌ها و دیوارها جدا می‌کند و جای هر تکیه‌گاه، فلشِ نیرویی را می‌گذارد که تکیه‌گاه به عضو وارد می‌کند.',
      analogyEn:
        'Before writing equations, an engineer isolates the member from its supports and draws an arrow for every push or pull the outside world exerts on it.',
      formulaLatex: '\\vec{R} = \\sum \\vec{F} = R_x\\,\\hat{i} + R_y\\,\\hat{j}, \\qquad R = \\sqrt{R_x^2 + R_y^2}',
      formulaCaptionFa: 'برآیند نیروها نشان می‌دهد خالصِ کشش یا فشار وارد بر جسم چقدر است',
      formulaCaptionEn: 'The resultant vector summarizes the net external force acting on the body',
      takeawayFa: '۹۰ درصد خطاهای استاتیک از رسم نکردن درست نمودار جسم آزاد (FBD) شروع می‌شود.',
      takeawayEn: 'Most statics mistakes disappear as soon as the Free-Body Diagram is drawn cleanly.',
      narrationCueFa: 'توضیح صوتی مرحله ۳: روش رسم نمودار جسم آزاد و جمع برداری نیروها.',
      narrationCueEn: 'Stage 3 narration: Isolating a body and computing the net resultant force.',
      audioPath: 'presentation/fac01-statics/f1_statics_basics/stage-03.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'statics_equilibrium', force1KN: 70, angleDeg: 30, force2KN: 45, leverArmM: 2.5, highlightMode: 'fbd' },
    },
    {
      id: 'stage-04',
      index: 4,
      titleFa: 'تعادل انتقالی؛ وقتی طناب‌کشی قفل می‌شود',
      titleEn: 'Translational Equilibrium: Locked Tug-of-War',
      analogyFa:
        'در مسابقهٔ طناب‌کشی وقتی دو تیم با زور مساوی در جهت مخالف می‌کشند، پرچم وسط طناب حتی یک میلی‌متر تکان نمی‌خورد. ساختمان هم دقیقاً به همین شکل ساکن می‌ماند.',
      analogyEn:
        'In a tug-of-war where both teams pull with equal strength, the center ribbon never budges. A standing building stays still for the exact same reason.',
      formulaLatex: '\\sum F_x = 0, \\qquad \\sum F_y = 0',
      formulaCaptionFa: 'جمع نیروهای افقی و جمع نیروهای عمودی هر دو باید دقیقاً صفر باشند',
      formulaCaptionEn: 'Both horizontal and vertical external forces must sum to zero',
      takeawayFa: 'نیروی مقابل F₂ را در شبیه‌ساز برابر با مؤلفهٔ افقی F₁ تنظیم کن تا جسم به تعادل برسد.',
      takeawayEn: 'Match opposing force F₂ to the horizontal pull Fx to bring the body into equilibrium.',
      narrationCueFa: 'توضیح صوتی مرحله ۴: شرط صفر شدن برآیند نیروها در تعادل استاتیکی.',
      narrationCueEn: 'Stage 4 narration: Why net horizontal and vertical forces must vanish for stillness.',
      audioPath: 'presentation/fac01-statics/f1_statics_basics/stage-04.wav',
      estimatedDurationSec: 19,
      preset: { kind: 'statics_equilibrium', force1KN: 60, angleDeg: 0, force2KN: 60, leverArmM: 2.0, highlightMode: 'force_balance' },
    },
    {
      id: 'stage-05',
      index: 5,
      titleFa: 'تعادل دورانی؛ الاکلنگ و قانون لنگر',
      titleEn: 'Rotational Equilibrium: Seesaw & Moment',
      analogyFa:
        'روی الاکلنگ، یک کودک سبک‌تر اگر دورتر از تکیه‌گاه بنشیند می‌تواند فرد سنگین‌تر را در تعادل نگه دارد؛ چون اثر چرخانندگی نیرو برابر است با «نیرو ضربدر بازوی اهرم».',
      analogyEn:
        'On a seesaw, a lighter child sitting farther from the pivot balances a heavier adult sitting closer, because turning effect equals force times lever arm.',
      formulaLatex: 'M = F \\cdot d, \\qquad \\sum M_O = 0',
      formulaCaptionFa: 'لنگر M برابر حاصل‌ضرب نیروی عمود در فاصلهٔ عمودی d تا تکیه‌گاه است',
      formulaCaptionEn: 'Moment M equals perpendicular force multiplied by lever-arm distance d',
      takeawayFa: 'سه معادلهٔ ΣFₓ=0، ΣFᵧ=0 و ΣM=0 ستون فقرات تحلیل همهٔ سازه‌های عمرانی هستند.',
      takeawayEn: 'Together, ΣFx = 0, ΣFy = 0, and ΣM = 0 form the backbone of all civil structures.',
      narrationCueFa: 'توضیح صوتی مرحله ۵: مفهوم گشتاور (لنگر) و تکمیل سه شرط تعادل در صفحه.',
      narrationCueEn: 'Stage 5 narration: Moment arm intuition and the three equations of planar equilibrium.',
      audioPath: 'presentation/fac01-statics/f1_statics_basics/stage-05.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'statics_equilibrium', force1KN: 50, angleDeg: 30, force2KN: 43, leverArmM: 3.0, highlightMode: 'moment_balance' },
    },
  ],
};

const F1_STRESS_STRAIN_DECK: AutoPresentationDeck = {
  lessonId: 'f1_stress_strain',
  facultyId: 'fac01',
  chapterId: 'ch01',
  simulatorKind: 'stress_strain',
  titleFa: 'تنش و کرنش؛ رفتار واقعی مصالح زیر بار',
  titleEn: 'Stress & Strain: How Real Materials Respond to Load',
  subtitleFa: 'ارائهٔ خودکار تعاملی ۵ مرحله‌ای با نمودار زندهٔ تنش–کرنش (σ–ε)',
  subtitleEn: '5-stage interactive narrated walkthrough with live stress–strain (σ–ε) curve',
  stages: [
    {
      id: 'stage-01',
      index: 1,
      titleFa: 'تنش؛ شدت نیرو روی هر میلی‌متر مربع',
      titleEn: 'Stress: Force Intensity per Unit Area',
      analogyFa:
        'روی برف نرم، با کفش پاشنه‌باریک فرو می‌روی اما با کفش برفی پهن روی سطح می‌مانی. وزن تو ثابت است، ولی هرچه سطح مقطع بزرگ‌تر شود، فشار داخلی یا همان «تنش» کمتر می‌شود.',
      analogyEn:
        'Snowshoes keep you above soft snow where narrow heels sink right in. Your weight is identical, but spreading load over a larger area slashes internal stress.',
      formulaLatex: '\\sigma = \\frac{P}{A} \\qquad (1\\,\\mathrm{MPa} = 1\\,\\mathrm{N/mm^2})',
      formulaCaptionFa: 'P نیروی محوری، A مساحت سطح مقطع و σ تنش محوری است',
      formulaCaptionEn: 'P is axial load, A is cross-sectional area, and σ is normal stress',
      takeawayFa: 'مساحت مقطع A را در شبیه‌ساز بزرگ کن و ببین تنش σ زیر همان بار ثابت چقدر افت می‌کند.',
      takeawayEn: 'Increase area A in the simulator and watch stress σ drop under the same load.',
      narrationCueFa: 'توضیح صوتی مرحله ۱: چرا نیرو به‌تنهایی کافی نیست و تنش σ = P/A معیار واقعی مصالح است.',
      narrationCueEn: 'Stage 1 narration: Why force alone is not enough and why stress σ = P/A governs.',
      audioPath: 'presentation/fac01-statics/f1_stress_strain/stage-01.wav',
      estimatedDurationSec: 19,
      preset: { kind: 'stress_strain', loadKN: 100, areaCm2: 10, modulusGPa: 200, yieldMPa: 240, highlightMode: 'load_area' },
    },
    {
      id: 'stage-02',
      index: 2,
      titleFa: 'کرنش؛ درصد کشیدگی نسبت به طول اولیه',
      titleEn: 'Strain: Relative Stretch per Original Length',
      analogyFa:
        'اگر یک کشِ ۱۰ سانتی‌متری را ۱ سانتی‌متر بکشی خیلی کش آمده (۱۰٪)، اما اگر یک کابل ۱۰ متری ۱ سانتی‌متر کش بیاید اصلاً به چشم نمی‌آید (۰٫۱٪). این نسبت بی‌بُعد همان «کرنش» است.',
      analogyEn:
        'Stretching a 10 cm band by 1 cm is a huge 10% stretch, whereas 1 cm on a 10 m cable is only 0.1%. That dimensionless stretch ratio is strain.',
      formulaLatex: '\\varepsilon = \\frac{\\Delta L}{L_0}',
      formulaCaptionFa: 'ΔL تغییر طول میله و L₀ طول اولیهٔ آن است (بدون واحد)',
      formulaCaptionEn: 'ΔL is elongation and L₀ is original length (dimensionless ratio)',
      takeawayFa: 'کرنش به ما اجازه می‌دهد کشیدگی یک آرماتور کوتاه و یک کابل پل بلند را منصفانه مقایسه کنیم.',
      takeawayEn: 'Strain lets engineers fairly compare deformation across specimens of any length.',
      narrationCueFa: 'توضیح صوتی مرحله ۲: تعریف کرنش محوری و تفاوت تغییر طول مطلق با کرنش نسبی.',
      narrationCueEn: 'Stage 2 narration: Axial strain definition and relative vs absolute elongation.',
      audioPath: 'presentation/fac01-statics/f1_stress_strain/stage-02.wav',
      estimatedDurationSec: 18,
      preset: { kind: 'stress_strain', loadKN: 140, areaCm2: 10, modulusGPa: 200, yieldMPa: 240, highlightMode: 'strain' },
    },
    {
      id: 'stage-03',
      index: 3,
      titleFa: 'قانون هوک و مدول الاستیسیته (E)',
      titleEn: 'Hooke’s Law & Elastic Modulus (E)',
      analogyFa:
        'در ناحیهٔ امن، میلهٔ فولادی دقیقاً مثل یک فنر خیلی سفت عمل می‌کند: بار را دو برابر کنی، کشیدگی هم دو برابر می‌شود و به محض برداشتن بار، میله کامل به طول اول برمی‌گردد.',
      analogyEn:
        'Within its elastic zone, a steel rod behaves like an ultra-stiff spring: double the stress gives double the strain, and removing the load returns it completely.',
      formulaLatex: '\\sigma = E\\,\\varepsilon, \\qquad \\Delta L = \\frac{P\\,L_0}{E\\,A}',
      formulaCaptionFa: 'E شیب بخش خطی نمودار تنش–کرنش است (برای فولاد حدود 200 GPa)',
      formulaCaptionEn: 'E is the slope of the linear stress–strain segment (~200 GPa for steel)',
      takeawayFa: 'هرچه مدول E بیشتر باشد، خط اول نمودار پرشیب‌تر است و مصالح زیر بار کمتر تغییرشکل می‌دهد.',
      takeawayEn: 'Higher modulus E produces a steeper initial line and stiffer structural behavior.',
      narrationCueFa: 'توضیح صوتی مرحله ۳: رابطهٔ خطی تنش و کرنش و معنای فیزیکی مدول یانگ E.',
      narrationCueEn: 'Stage 3 narration: Linear proportionality between stress and strain via Young’s modulus.',
      audioPath: 'presentation/fac01-statics/f1_stress_strain/stage-03.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'stress_strain', loadKN: 180, areaCm2: 10, modulusGPa: 200, yieldMPa: 240, highlightMode: 'hooke' },
    },
    {
      id: 'stage-04',
      index: 4,
      titleFa: 'نقطهٔ تسلیم و تغییرشکل ماندگار (پلاستیک)',
      titleEn: 'Yield Point & Permanent Plastic Deformation',
      analogyFa:
        'یک گیرهٔ کاغذ را کمی خم کن؛ برمی‌گردد سر جایش (الاستیک). اما اگر زیادی خمش کنی، دیگر صاف نمی‌شود و خمیده می‌ماند؛ یعنی از «نقطهٔ تسلیم» عبور کرده و وارد ناحیهٔ پلاستیک شده است.',
      analogyEn:
        'Bend a paperclip slightly and it springs back (elastic). Bend it too far and it stays permanently kinked—it has crossed the yield stress into plastic deformation.',
      formulaLatex: '\\sigma \\le \\sigma_y \\;(\\text{Elastic}), \\qquad \\sigma > \\sigma_y \\;(\\text{Plastic})',
      formulaCaptionFa: 'σ_y تنش تسلیم مصالح است؛ مرز میان رفتار بازگشت‌پذیر و تغییرشکل ماندگار',
      formulaCaptionEn: 'σ_y is the yield stress separating recoverable and permanent deformation',
      takeawayFa: 'بار P را از ۲۴۰ کیلونیوتن بالاتر ببر تا نقطهٔ کار روی نمودار از قلهٔ خطی عبور کرده و وارد ناحیهٔ پلاستیک شود.',
      takeawayEn: 'Push load P past 240 kN to move the operating point beyond yield into the plastic zone.',
      narrationCueFa: 'توضیح صوتی مرحله ۴: تشخیص مرز تسلیم و اهمیت شکل‌پذیری فولاد در سازه‌های زلزله‌خیز.',
      narrationCueEn: 'Stage 4 narration: Crossing the yield threshold into permanent plastic deformation.',
      audioPath: 'presentation/fac01-statics/f1_stress_strain/stage-04.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'stress_strain', loadKN: 270, areaCm2: 10, modulusGPa: 200, yieldMPa: 240, highlightMode: 'yield_plastic' },
    },
    {
      id: 'stage-05',
      index: 5,
      titleFa: 'ضریب اطمینان؛ چرا هیچ‌وقت لبِ مرز طراحی نمی‌کنیم',
      titleEn: 'Factor of Safety in Real Structural Design',
      analogyFa:
        'سیم‌بکسل آسانسور را هیچ‌وقت دقیقاً به اندازهٔ وزن مسافران نمی‌سازند؛ آن را چند برابر قوی‌تر می‌گیرند تا حتی در بارهای پیش‌بینی‌نشده، تنش واقعی همیشه با حاشیهٔ امن زیر تسلیم بماند.',
      analogyEn:
        'An elevator cable is never sized to barely hold its rated passengers—it carries a generous safety margin so real working stress stays well below yielding.',
      formulaLatex: '\\sigma_{\\mathrm{allow}} = \\frac{\\sigma_y}{\\mathrm{FS}}, \\qquad \\sigma \\le \\sigma_{\\mathrm{allow}}',
      formulaCaptionFa: 'FS ضریب اطمینان (مثلاً ۱٫۶۷) و σ_allow تنش مجاز طراحی است',
      formulaCaptionEn: 'FS is the factor of safety and σ_allow is the allowable working stress',
      takeawayFa: 'در طراحی سازه، هدف نگه داشتن عضو در ناحیهٔ خطیِ امن است تا هم ایمن باشد و هم اقتصادی.',
      takeawayEn: 'Safe, economical design keeps service loads comfortably inside the linear elastic range.',
      narrationCueFa: 'توضیح صوتی مرحله ۵: جمع‌بندی تنش مجاز، ضریب اطمینان و کاربرد در طراحی اعضای کششی و فشاری.',
      narrationCueEn: 'Stage 5 narration: Allowable stress, factor of safety, and safe design wrap-up.',
      audioPath: 'presentation/fac01-statics/f1_stress_strain/stage-05.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'stress_strain', loadKN: 144, areaCm2: 10, modulusGPa: 200, yieldMPa: 240, highlightMode: 'safety_factor' },
    },
  ],
};

export const CORE_AUTO_PRESENTATIONS: readonly AutoPresentationDeck[] = [
  F12_B2_DECK,
  F1_STATICS_BASICS_DECK,
  F1_STRESS_STRAIN_DECK,
];

export const AUTO_PRESENTATIONS: readonly AutoPresentationDeck[] = [
  ...CORE_AUTO_PRESENTATIONS,
  ...EXTRA_AUTO_PRESENTATIONS,
  ...NEXT_FIVE_AUTO_PRESENTATIONS,
];

const PRESENTATION_BY_LESSON: Record<AutoPresentationLessonId, AutoPresentationDeck> = {
  f12_b2: F12_B2_DECK,
  f1_statics_basics: F1_STATICS_BASICS_DECK,
  f1_stress_strain: F1_STRESS_STRAIN_DECK,
  f12_b1: F12_B1_LIMITS_DECK,
  f12_b5: F12_B5_INTEGRAL_DECK,
  f1_equilibrium: F1_EQUILIBRIUM_DECK,
  f1_trusses: F1_TRUSSES_DECK,
  f1_bending: F1_BENDING_DECK,
  f12_e1: F12_E1_ODE_DECK,
  f1_centroid: F1_CENTROID_INERTIA_DECK,
  f1_torsion: F1_TORSION_SHEAR_DECK,
  f3_compaction: F3_COMPACTION_SOIL_DECK,
  f4_flex_pave: F4_FLEX_PAVE_DECK,
};

const PRESENTATION_BY_CHAPTER: Record<string, AutoPresentationDeck> = {
  ch01: F1_STRESS_STRAIN_DECK,
  ch06: F1_TORSION_SHEAR_DECK,
  ch08: F1_BENDING_DECK,
};

/**
 * Cross-links for topics that span two lessons or chapters:
 * mounts the primary deck on its manifest lesson/chapter,
 * and shows a clean direct entry card on the companion lesson/chapter.
 */
export const RELATED_AUTO_PRESENTATION_LINKS: readonly RelatedPresentationLink[] = [
  {
    sourceKind: 'lesson',
    sourceId: 'f12_b4',
    targetDeckId: 'f12_b5',
    targetKind: 'lesson',
    targetFacultyId: 'fac12',
    targetId: 'f12_b5',
    targetRoute: '/faculty/fac12?lesson=f12_b5',
    titleFa: 'ارائهٔ خودکار تعاملی ۹ مرحله‌ای انتگرال معین (ریمان و بار گسترده)',
    titleEn: '9-Stage Interactive Definite Integral Presentation (Riemann & Loads)',
    descriptionFa:
      'این ارائهٔ تعاملی با شبیه‌ساز زندهٔ مستطیل‌های ریمان، بارهای گسترده و مرکز جرم برآیند در درس انتگرال معین (B5) قرار دارد.',
    descriptionEn:
      'Explore the 9-stage interactive Riemann sum & distributed-load centroid presentation mounted on Definite Integral (B5).',
    stageCount: 9,
  },
  {
    sourceKind: 'lesson',
    sourceId: 'f2_truss_analysis',
    targetDeckId: 'f1_trusses',
    targetKind: 'lesson',
    targetFacultyId: 'fac01',
    targetId: 'f1_trusses',
    targetRoute: '/faculty/fac01?lesson=f1_trusses',
    titleFa: 'ارائهٔ خودکار تعاملی ۹ مرحله‌ای خرپاها (گره‌ها و اعضای صفرنیرو)',
    titleEn: '9-Stage Interactive Trusses Presentation (Joints & Zero-Force)',
    descriptionFa:
      'ارائهٔ شهودی و شبیه‌ساز زندهٔ کشش، فشار و عضو صفرنیرو در درس پایهٔ خرپاها (دانشکدهٔ استاتیک) آماده است.',
    descriptionEn:
      'Open the 9-stage interactive truss solver (tension, compression & zero-force members) in Statics Trusses.',
    stageCount: 9,
  },
  {
    sourceKind: 'chapter',
    sourceId: 'ch07',
    targetDeckId: 'f1_bending',
    targetKind: 'chapter',
    targetFacultyId: 'fac01',
    targetId: 'ch08',
    targetRoute: '/chapter/ch08',
    titleFa: 'ارائهٔ خودکار تعاملی ۹ مرحله‌ای خمش تیرها (نمودار V-M، تنش و خیز)',
    titleEn: '9-Stage Interactive Beam Bending Presentation (V-M, Stress & Deflection)',
    descriptionFa:
      'شبیه‌ساز زندهٔ تیر ساده با نمودارهای برش V، لنگر M، خیز و تنش خمشی σ = My/I در فصل ۸ (خمش تیرها) در دسترس است.',
    descriptionEn:
      'Launch the 9-stage interactive beam simulator (V-M diagrams, deflection & σ = My/I) in Chapter 8 (Bending).',
    stageCount: 9,
  },
  {
    sourceKind: 'lesson',
    sourceId: 'f2_det_beams_nvm',
    targetDeckId: 'f1_bending',
    targetKind: 'chapter',
    targetFacultyId: 'fac01',
    targetId: 'ch08',
    targetRoute: '/chapter/ch08',
    titleFa: 'ارائهٔ خودکار تعاملی ۹ مرحله‌ای خمش تیرها (V-M، تنش σ = My/I و خیز)',
    titleEn: '9-Stage Interactive Beam Bending Presentation (V-M, σ = My/I & Deflection)',
    descriptionFa:
      'برای مرور شهودی نمودارهای برش و لنگر، تنش خمشی و خیز تیر ساده با شبیه‌ساز زنده، به فصل ۸ (خمش تیرها) بروید.',
    descriptionEn:
      'Jump to Chapter 8 (Beam Bending) for the 9-stage interactive shear, moment, stress & deflection walkthrough.',
    stageCount: 9,
  },
  {
    sourceKind: 'lesson',
    sourceId: 'f12_e2',
    targetDeckId: 'f12_e1',
    targetKind: 'lesson',
    targetFacultyId: 'fac12',
    targetId: 'f12_e1',
    targetRoute: '/faculty/fac12?lesson=f12_e1',
    titleFa: 'ارائهٔ خودکار تعاملی ۹ مرحله‌ای معادلات دیفرانسیل (از مرتبه اول تا SDOF)',
    titleEn: '9-Stage Interactive Differential Equations Presentation (1st-Order to SDOF)',
    descriptionFa:
      'ارائهٔ تعاملی معادلات دیفرانسیل با شبیه‌ساز زندهٔ افت نمایی و سیستم یک درجه آزادی (m، k، ζ) در درس E1 قرار دارد.',
    descriptionEn:
      'Explore the 9-stage interactive ODE & SDOF vibration simulator mounted on Differential Equations (E1).',
    stageCount: 9,
  },
  {
    sourceKind: 'lesson',
    sourceId: 'f1_inertia',
    targetDeckId: 'f1_centroid',
    targetKind: 'lesson',
    targetFacultyId: 'fac01',
    targetId: 'f1_centroid',
    targetRoute: '/faculty/fac01?lesson=f1_centroid',
    titleFa: 'ارائهٔ خودکار تعاملی ۹ مرحله‌ای مرکز سطح و ممان اینرسی (مقطع تی‌شکل)',
    titleEn: '9-Stage Interactive Centroid & Moment of Inertia Presentation',
    descriptionFa:
      'ارائهٔ ۹ مرحله‌ای مرکز سطح، قضیهٔ اشتاینر، مدول مقطع S و شبیه‌ساز زندهٔ مقطع تی‌شکل در درس ST-108 آماده است.',
    descriptionEn:
      'Open the 9-stage interactive Centroid, Steiner theorem, and T-section designer in ST-108.',
    stageCount: 9,
  },
  {
    sourceKind: 'chapter',
    sourceId: 'ch16',
    targetDeckId: 'f1_centroid',
    targetKind: 'lesson',
    targetFacultyId: 'fac01',
    targetId: 'f1_centroid',
    targetRoute: '/faculty/fac01?lesson=f1_centroid',
    titleFa: 'ارائهٔ خودکار تعاملی ۹ مرحله‌ای مرکز سطح و ممان اینرسی (ST-108)',
    titleEn: '9-Stage Interactive Centroid & Moment of Inertia Presentation (ST-108)',
    descriptionFa:
      'برای مرور شهودی و شبیه‌ساز زندهٔ مقطع تی‌شکل، ȳ، I_x و تنش خمشی، ارائهٔ تعاملی ST-108 را باز کنید.',
    descriptionEn:
      'Launch the 9-stage interactive T-section centroid, inertia & bending stress studio in ST-108.',
    stageCount: 9,
  },
  {
    sourceKind: 'chapter',
    sourceId: 'ch09',
    targetDeckId: 'f1_torsion',
    targetKind: 'chapter',
    targetFacultyId: 'fac01',
    targetId: 'ch06',
    targetRoute: '/chapter/ch06',
    titleFa: 'ارائهٔ خودکار تعاملی ۹ مرحله‌ای تنش برشی و پیچش (τ = VQ/It و Tr/J)',
    titleEn: '9-Stage Interactive Shear Stress & Torsion Presentation',
    descriptionFa:
      'ارائهٔ ۹ مرحله‌ای با شبیه‌ساز دوگانهٔ سهمی برش تیر، شار برشی میخ‌ها و پیچش شفت توپر/توخالی در فصل ۶ در دسترس است.',
    descriptionEn:
      'Open the 9-stage interactive beam shear & circular shaft torsion presentation in Chapter 6.',
    stageCount: 9,
  },
  {
    sourceKind: 'lesson',
    sourceId: 'f5_shear_torsion',
    targetDeckId: 'f1_torsion',
    targetKind: 'chapter',
    targetFacultyId: 'fac01',
    targetId: 'ch06',
    targetRoute: '/chapter/ch06',
    titleFa: 'ارائهٔ خودکار تعاملی ۹ مرحله‌ای مبانی تنش برشی و پیچش (فصل ۶)',
    titleEn: '9-Stage Interactive Shear Stress & Torsion Foundations (Ch. 6)',
    descriptionFa:
      'مرور شهودی تنش برشی تیر، شار برشی و پیچش شفت‌های دایره‌ای با شبیه‌ساز زنده در فصل ۶ مقاومت مصالح آماده است.',
    descriptionEn:
      'Review beam shear flow and shaft torsion interactively in Mechanics of Materials Chapter 6.',
    stageCount: 9,
  },
  {
    sourceKind: 'lesson',
    sourceId: 'f4_rigid_pave',
    targetDeckId: 'f4_flex_pave',
    targetKind: 'lesson',
    targetFacultyId: 'fac04',
    targetId: 'f4_flex_pave',
    targetRoute: '/faculty/fac04?lesson=f4_flex_pave',
    titleFa: 'ارائهٔ خودکار تعاملی ۹ مرحله‌ای روسازی راه (ESAL و پیاز تنش)',
    titleEn: '9-Stage Interactive Road Pavement Presentation (ESAL & Stress Bulb)',
    descriptionFa:
      'ارائهٔ ۹ مرحله‌ای لایه‌های روسازی، قانون توان چهارم ESAL و شبیه‌ساز پیاز تنش زیر چرخ در درس روسازی انعطاف‌پذیر (CE-405) قرار دارد.',
    descriptionEn:
      'Open the 9-stage interactive pavement layers, ESAL 4th-power & stress-bulb simulator in CE-405.',
    stageCount: 9,
  },
];

export function getAutoPresentationForLesson(lessonId: string): AutoPresentationDeck | null {
  if (lessonId in PRESENTATION_BY_LESSON) {
    return PRESENTATION_BY_LESSON[lessonId as AutoPresentationLessonId];
  }
  return null;
}

export function getAutoPresentationForChapter(chapterId: string): AutoPresentationDeck | null {
  return PRESENTATION_BY_CHAPTER[chapterId] ?? null;
}

export function getRelatedAutoPresentationLink(
  sourceKind: 'lesson' | 'chapter',
  sourceId: string
): RelatedPresentationLink | null {
  return (
    RELATED_AUTO_PRESENTATION_LINKS.find(
      (link) => link.sourceKind === sourceKind && link.sourceId === sourceId
    ) ?? null
  );
}

export function resolveStageAudioUrls(stage: Pick<AutoPresentationStage, 'audioPath'>): StageAudioUrls {
  return resolveMediaRepoUrls(stage.audioPath);
}
