import type { AutoPresentationDeck } from './auto_presentation_types';

// =============================================================================
// 1. LIMITS & CONTINUITY (f12_b1 — 9 stages)
// =============================================================================

export const F12_B1_LIMITS_DECK: AutoPresentationDeck = {
  lessonId: 'f12_b1',
  facultyId: 'fac12',
  simulatorKind: 'limit_continuity',
  titleFa: 'حد و پیوستگی؛ نزدیک شدن بدون رسیدن',
  titleEn: 'Limits & Continuity: Approaching Without Arriving',
  subtitleFa: 'ارائهٔ خودکار تعاملی ۹ مرحله‌ای با نمودار زندهٔ حد چپ و راست، ناپیوستگی‌ها و نوار ε–δ',
  subtitleEn: '9-stage interactive walkthrough with live left/right approach, discontinuities, and ε–δ band',
  stages: [
    {
      id: 'stage-01',
      index: 1,
      titleFa: 'حد یعنی پیش‌بینی مقصد از رفتار همسایه‌ها',
      titleEn: 'A Limit Predicts the Destination from Neighbors',
      analogyFa:
        'فرض کن جاده دقیقاً در کیلومتر ۲ یک چالهٔ کوچک دارد و نمی‌توانی روی خودِ نقطهٔ ۲ بایستی؛ اما اگر از سمت کیلومتر ۱٫۹۹ و ۲٫۰۱ به آن نگاه کنی، کاملاً می‌فهمی جاده به چه ارتفاعی می‌رسد.',
      analogyEn:
        'Imagine a tiny pothole right at kilometer 2 so you cannot stand on x = 2 itself—yet looking from 1.99 and 2.01 tells you exactly what elevation the road aims for.',
      formulaLatex: '\\lim_{x \\to a} f(x) = L',
      formulaCaptionFa: 'وقتی x به a نزدیک می‌شود (بدون آنکه مساوی a شود)، مقدار تابع به L نزدیک می‌شود',
      formulaCaptionEn: 'As x approaches a (without equaling a), f(x) approaches L',
      takeawayFa: 'حد به «رفتار اطراف نقطه» کار دارد، نه به اینکه دقیقاً در خود نقطه چه اتفاقی افتاده است.',
      takeawayEn: 'Limits inspect the neighborhood around a, not the single point x = a itself.',
      commonTrapFa: 'دام رایج: فکر کردن اینکه اگر f(a) تعریف نشده باشد، پس حد هم وجود ندارد!',
      commonTrapEn: 'Common trap: Assuming f(a) must be defined for the limit to exist.',
      narrationCueFa: 'روایت مرحله ۱: چرا حد به همسایه‌های نقطه نگاه می‌کند نه به خودِ نقطه.',
      narrationCueEn: 'Stage 1 narration: Why limits inspect neighbors rather than the point itself.',
      narrationScriptFa:
        'سلام! بیا حد رو خیلی ساده بفهمیم. تصور کن روی یه جاده داری نزدیکِ کیلومتر ۲ می‌شی. برای حد اصلاً مهم نیست دقیقاً روی نقطهٔ ۲ آسفالت سالمه یا چاله افتاده؛ مهم اینه وقتی خیلی خیلی نزدیکِ ۲ می‌شی، ارتفاع جاده داره به چه عددی نزدیک می‌شه. این پیش‌بینیِ دقیق همسایه‌ها، همون حدِ تابعه!',
      narrationScriptEn:
        'Limits look at how a function behaves right next to x = a, even if the point x = a itself is missing.',
      audioPath: 'presentation/fac12-math/f12_b1/stage-01.wav',
      estimatedDurationSec: 18,
      preset: { kind: 'limit_continuity', xApproach: 1.4, mode: 'continuous', epsilon: 0.5, showEpsilonDelta: false },
    },
    {
      id: 'stage-02',
      index: 2,
      titleFa: 'حد چپ و حد راست؛ قرار ملاقات از دو طرف جاده',
      titleEn: 'Left-Hand & Right-Hand Limits Must Agree',
      analogyFa:
        'دو مهندس از دو سرِ یک پل به سمت وسط حرکت می‌کنند. اگر هر دو به یک ارتفاع یکسان برسند، پل به هم می‌چسبد؛ اما اگر یکی نیم‌متر بالاتر باشد، قرار ملاقاتشان شکست می‌خورد.',
      analogyEn:
        'Two crews build a bridge deck from opposite banks. If both sides meet at the exact same elevation, the two-sided limit exists; if they miss vertically, it does not.',
      formulaLatex: '\\lim_{x \\to a^-} f(x) = \\lim_{x \\to a^+} f(x) = L',
      formulaCaptionFa: 'شرط وجود حد دوجانبه، برابری دقیق حد چپ (a⁻) و حد راست (a⁺) است',
      formulaCaptionEn: 'A two-sided limit exists if and only if left and right limits match',
      takeawayFa: 'لغزندهٔ x را یک بار از چپ (مثلاً ۱٫۹) و یک بار از راست (۲٫۱) به ۲ نزدیک کن و عددها را بسنج.',
      takeawayEn: 'Slide x from below 2 and above 2 to compare the two one-sided trends.',
      commonTrapFa: 'دام رایج: فقط از سمت راست عدد گذاشتن و چک نکردن سمت چپ در توابع چندضابطه‌ای.',
      commonTrapEn: 'Common trap: Checking only one side on a piecewise function.',
      narrationCueFa: 'روایت مرحله ۲: شرط طلایی برابری حد چپ و حد راست.',
      narrationCueEn: 'Stage 2 narration: The two-sided agreement condition.',
      narrationScriptFa:
        'حالا حواست باشه: برای اینکه بگیم تابع تو نقطهٔ ۲ حد داره، باید هم از سمت چپ یعنی ۱٫۹۹ و هم از سمت راست یعنی ۲٫۰۱ به یه عدد واحد برسیم. مثل دو سر یه پل که وسط رودخونه باید دقیقاً هم‌تراز به هم برسن. اگه چپ و راست یه چیز دیگه بگن، کلِ حد وجود نداره.',
      narrationScriptEn:
        'For the two-sided limit to exist, approaching from the left and from the right must aim at the exact same height.',
      audioPath: 'presentation/fac12-math/f12_b1/stage-02.wav',
      estimatedDurationSec: 19,
      preset: { kind: 'limit_continuity', xApproach: 2.15, mode: 'continuous', epsilon: 0.5, showEpsilonDelta: false },
    },
    {
      id: 'stage-03',
      index: 3,
      titleFa: 'رفع ابهام ۰/۰ و ناپیوستگی حفره‌ای (رفع‌شدنی)',
      titleEn: '0/0 Indeterminate Form & Removable Hole',
      analogyFa:
        'در کسر (x² − 4)/(x − 2) اگر مستقیم ۲ بگذاری، ماشین‌حساب خطای ۰/۰ می‌دهد؛ مثل یک پل سالم که فقط یک پیچ وسطش افتاده. با ساده‌سازی جبری، می‌فهمیم جای خالی دقیقاً در ارتفاع ۴ است.',
      analogyEn:
        'Plugging x = 2 directly into (x² − 4)/(x − 2) gives 0/0, like a smooth road missing one manhole cover. Factoring reveals the road clearly aims for height 4.',
      formulaLatex: '\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2} = \\lim_{x \\to 2} (x + 2) = 4',
      formulaCaptionFa: 'عامل مشترک (x − 2) برای x ≠ 2 ساده می‌شود و مقدار حد برابر ۴ به دست می‌آید',
      formulaCaptionEn: 'Canceling (x − 2) for x ≠ 2 uncovers the true limit value 4',
      takeawayFa: 'در ناپیوستگی رفع‌شدنی، حد کاملاً وجود دارد؛ فقط نقطهٔ روی خودِ ۲ جا افتاده یا جابه‌جا شده است.',
      takeawayEn: 'At a removable discontinuity, the limit exists—only the point f(a) is missing or shifted.',
      commonTrapFa: 'دام رایج: تصور اینکه عبارت ۰/۰ یعنی جواب صفر یا بی‌نهایت است! ۰/۰ یعنی «هنوز باید ساده‌سازی کنی».',
      commonTrapEn: 'Common trap: Thinking 0/0 equals 0 or ∞; it means indeterminate—simplify first.',
      narrationCueFa: 'روایت مرحله ۳: معنای واقعی ابهام ۰/۰ و حفرهٔ رفع‌شدنی روی نمودار.',
      narrationCueEn: 'Stage 3 narration: Decoding 0/0 and removable holes.',
      narrationScriptFa:
        'وقتی تو امتحان به ۰ تقسیم بر ۰ می‌رسی، نترس و سریع نگو جواب صفره یا بی‌نهایته! ۰ به ۰ یعنی فعلاً نقاب زده و باید ساده‌ش کنی. تو نمودار ببین: رو خودِ ۲ یه حفرهٔ توخالی افتاده، اما هر دو طرف دارن دقیقاً به ارتفاع ۴ اشاره می‌کنن. پس حدش کاملاً وجود داره و مساوی ۴ می‌شه.',
      narrationScriptEn:
        'An indeterminate 0/0 form means algebra is hiding the limit. Look at the hole at (2, 4): both sides still converge cleanly to 4.',
      audioPath: 'presentation/fac12-math/f12_b1/stage-03.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'limit_continuity', xApproach: 1.85, mode: 'removable', epsilon: 0.5, showEpsilonDelta: false },
    },
    {
      id: 'stage-04',
      index: 4,
      titleFa: 'ناپیوستگی پرشی؛ وقتی نمودار پله می‌سازد',
      titleEn: 'Jump Discontinuity: Step Change in Value',
      analogyFa:
        'مثل نمودار نیروی برشی یک تیر دقیقاً زیر یک بار متمرکز: یک میلی‌متر قبل از بار، برش ۱٫۵ است و یک میلی‌متر بعد از بار ناگهان می‌پرد روی ۳٫۵! این پلهٔ ناگهانی، ناپیوستگی پرشی است.',
      analogyEn:
        'Just like a beam shear diagram under a point load, the value jumps abruptly from 1.5 on the left to 3.5 on the right—a classic jump discontinuity.',
      formulaLatex: '\\lim_{x \\to 2^-} f(x) = 1.5 \\;\\neq\\; 3.5 = \\lim_{x \\to 2^+} f(x)',
      formulaCaptionFa: 'هر دو حد یک‌طرفه متناهی هستند، اما چون با هم برابر نیستند، حد دوجانبه وجود ندارد',
      formulaCaptionEn: 'Both one-sided limits are finite, but unequal, so the two-sided limit does not exist',
      takeawayFa: 'در نمودار حالت «پرشی (Jump)» را ببین: با عبور x از ۲، نقطه ناگهان ۲ واحد به بالا می‌پرد.',
      takeawayEn: 'Slide x across 2 in Jump mode to watch f(x) leap across the vertical step.',
      commonTrapFa: 'دام رایج: میانگین گرفتن از حد چپ و راست! وقتی چپ و راست برابر نیستند، حد کل وجود ندارد.',
      commonTrapEn: 'Common trap: Averaging left and right limits—when they disagree, the limit simply does not exist.',
      narrationCueFa: 'روایت مرحله ۴: ناپیوستگی پرشی و مثال واقعی جهش نیروی برشی در تیر.',
      narrationCueEn: 'Stage 4 narration: Jump discontinuities and shear jumps in civil beams.',
      narrationScriptFa:
        'حالا حالت «پرشی» رو تو نمودار نگاه کن. از سمت چپ که میای ارتفاع ۱٫۵ هست، اما به محض اینکه از ۲ رد می‌شی یهو می‌پره روی ۳٫۵! دقیقاً مثل نمودار برشِ یه تیر درست زیر یه ستون یا بار متمرکز. اینجا دیگه نمی‌تونی از دو عدد میانگین بگیری؛ چون چپ و راست هم‌عقیده نیستن، حد دوجانبه وجود نداره.',
      narrationScriptEn:
        'In jump mode, the left limit is 1.5 and the right limit is 3.5. Because they disagree, the two-sided limit does not exist.',
      audioPath: 'presentation/fac12-math/f12_b1/stage-04.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'limit_continuity', xApproach: 2.1, mode: 'jump', epsilon: 0.5, showEpsilonDelta: false },
    },
    {
      id: 'stage-05',
      index: 5,
      titleFa: 'ناپیوستگی بی‌نهایت و مجانب قائم',
      titleEn: 'Infinite Discontinuity & Vertical Asymptote',
      analogyFa:
        'وقتی مخرج کسر به صفر نزدیک می‌شود (مثل تقسیم یک وزن ثابت روی سطحی که تقریباً صفر شده)، عدد خروجی بی‌وقفه سر به فلک می‌کشد و نمودار مثل دیوار به خط قائم می‌چسبد.',
      analogyEn:
        'Dividing a non-zero number by a tiny shrinking denominator makes the output explode skyward along a vertical asymptote.',
      formulaLatex: '\\lim_{x \\to 2} \\frac{0.6}{(x - 2)^2} = +\\infty',
      formulaCaptionFa: 'خط قائم x = 2 مجانب قائم نمودار است و مقدار تابع بی‌کران رشد می‌کند',
      formulaCaptionEn: 'The vertical line x = 2 is a vertical asymptote where f(x) grows without bound',
      takeawayFa: 'در مهندسی، نزدیک شدن به مجانب قائم هشدارِ پدیدهٔ بحرانی مثل تشدید (رزونانس) یا تمرکز تنش است.',
      takeawayEn: 'In civil engineering, asymptotes warn of physical blow-ups like resonance or stress singularities.',
      commonTrapFa: 'دام رایج: اشتباه گرفتن شکل عدد/۰ (بی‌نهایت / مجانب) با ابهام ۰/۰ (قابل ساده‌سازی).',
      commonTrapEn: 'Common trap: Confusing nonzero/0 (vertical asymptote) with indeterminate 0/0.',
      narrationCueFa: 'روایت مرحله ۵: رشد بی‌کران کنار مجانب قائم و معنای مهندسی آن.',
      narrationCueEn: 'Stage 5 narration: Vertical asymptotes and engineering singularities.',
      narrationScriptFa:
        'یه حالت دیگه هم داریم: وقتی مخرج داره صفر می‌شه ولی صورت صفر نیست! مثل حالت «بی‌نهایت» تو نمودار. هرچی به x مساوی ۲ نزدیک‌تر می‌شی، نمودار مثل موشک می‌ره بالا و هیچ عدد متناهی جلوشو نمی‌گیره. تو مهندسی زلزله، وقتی فرکانس زلزله به فرکانس سازه نزدیک می‌شه، دامنهٔ ارتعاش دقیقاً همین رفتار مجانبی رو داره.',
      narrationScriptEn:
        'When the denominator approaches zero while the numerator stays nonzero, the curve shoots toward infinity along a vertical asymptote.',
      audioPath: 'presentation/fac12-math/f12_b1/stage-05.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'limit_continuity', xApproach: 1.7, mode: 'infinite', epsilon: 0.5, showEpsilonDelta: false },
    },
    {
      id: 'stage-06',
      index: 6,
      titleFa: 'سه شرط پیوستگی؛ کشیدن نمودار بدون برداشتن خودکار',
      titleEn: 'Three Conditions of Continuity',
      analogyFa:
        'تابع زمانی در یک نقطه پیوسته است که بتوانی خودکارت را بدون برداشتن از روی کاغذ از آن رد کنی: هم نقطه وجود داشته باشد، هم حد وجود داشته باشد، هم این دو دقیقاً یکی باشند.',
      analogyEn:
        'Continuity means drawing past x = a without lifting your pen: f(a) is defined, the limit exists, and the limit equals f(a).',
      formulaLatex: '\\text{(1) } f(a) \\text{ defined}, \\quad \\text{(2) } \\lim_{x\\to a} f(x) \\text{ exists}, \\quad \\text{(3) } \\lim_{x\\to a} f(x) = f(a)',
      formulaCaptionFa: 'فقط اگر هر سه شرط هم‌زمان برقرار باشند، تابع در نقطهٔ a پیوسته است',
      formulaCaptionEn: 'Continuity at x = a requires all three conditions simultaneously',
      takeawayFa: 'در حالت «رفع‌شدنی»، شرط ۱ و ۲ برقرارند اما چون f(2) = 1.5 ≠ 4، شرط سوم می‌شکند و تابع ناپیوسته است.',
      takeawayEn: 'In Removable mode, conditions 1 and 2 hold, but f(2) = 1.5 ≠ 4 breaks condition 3.',
      commonTrapFa: 'دام رایج: فکر کردن اینکه صرفِ وجود حد یا صرفِ تعریف بودن f(a) برای پیوستگی کافی است.',
      commonTrapEn: 'Common trap: Assuming existence of the limit alone guarantees continuity.',
      narrationCueFa: 'روایت مرحله ۶: چک‌لیست سه‌گانهٔ پیوستگی و مقایسهٔ آن با حفرهٔ جابه‌جاشده.',
      narrationCueEn: 'Stage 6 narration: The 3-point continuity checklist.',
      narrationScriptFa:
        'خب پیوستگی دقیقاً یعنی چی؟ خیلی خودمونی بگم: یعنی وقتی با خودکار داری نمودار رو می‌کشی، سرِ نقطهٔ ۲ مجبور نشی خودکار رو از رو کاغذ برداری! برای این کار سه تا شرط لازمه: اول اینکه خودِ f(2) تعریف شده باشه، دوم اینکه حدش وجود داشته باشه، و سوم از همه مهم‌تر اینکه مقدار حد دقیقاً همون f(2) باشه.',
      narrationScriptEn:
        'Continuity means no pen lift at x = a: f(a) exists, the limit exists, and both numbers match.',
      audioPath: 'presentation/fac12-math/f12_b1/stage-06.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'limit_continuity', xApproach: 1.9, mode: 'continuous', epsilon: 0.5, showEpsilonDelta: false },
    },
    {
      id: 'stage-07',
      index: 7,
      titleFa: 'شهود اپسیلون–دلتا (ε–δ)؛ بازی تلرانس مهندسی',
      titleEn: 'Epsilon–Delta (ε–δ) Intuition: Engineering Tolerance',
      analogyFa:
        'کارفرما به تو می‌گوید: «خطای ارتفاع سقف نباید از ε میلی‌متر بیشتر شود.» تو محاسبه می‌کنی: «پس اگر موقعیت افقی را در بازهٔ δ حول نقطهٔ هدف نگه دارم، تضمین می‌کنم خطا داخل ε بماند.»',
      analogyEn:
        'Think of ε as a client’s output tolerance band: for any ε > 0 they demand, you must find an input precision δ > 0 keeping f(x) inside that target band.',
      formulaLatex: '\\forall \\varepsilon > 0,\\; \\exists \\delta > 0:\\; 0 < |x - a| < \\delta \\implies |f(x) - L| < \\varepsilon',
      formulaCaptionFa: 'نوار سبز افقی (ε) تلرانس خروجی و نوار آبی عمودی (δ) دقت ورودی لازم است',
      formulaCaptionEn: 'Horizontal ε band = output tolerance; vertical δ band = required input precision',
      takeawayFa: 'لغزندهٔ ε را کوچک کن تا ببینی نوار δ چطور باریک‌تر می‌شود تا نقطه داخل هدف بماند.',
      takeawayEn: 'Shrink ε with the slider and watch the valid δ corridor tighten automatically.',
      commonTrapFa: 'دام رایج: برعکس گرفتن ترتیب ε و δ! همیشه اول تلرانس خروجی ε تعیین می‌شود، بعد δ بر حسب ε پیدا می‌شود.',
      commonTrapEn: 'Common trap: Reversing the order—ε is chosen first, and δ is found in response to ε.',
      narrationCueFa: 'روایت مرحله ۷: ترجمهٔ مهندسی تعریف دقیق اپسیلون–دلتا به زبان تلرانس.',
      narrationCueEn: 'Stage 7 narration: Understanding ε–δ as input/output engineering tolerances.',
      narrationScriptFa:
        'خیلی‌ها از فرمول اپسیلون-دلتا می‌ترسن، ولی برای یه مهندس عمران مثل آب خوردنه! اپسیلون یعنی «حداکثر خطای مجاز خروجی» که کارفرما می‌خواد؛ دلتا یعنی «دقت ورودی» که تو باید تنظیم کنی. الان نوار سبز و آبی رو تو نمودار ببین: هرچقدر اپسیلون رو تنگ‌تر کنی، کافیه دلتا رو متناسب باهاش کوچیک کنی تا خروجی همچنان توی محدودهٔ امن بمونه.',
      narrationScriptEn:
        'Think of epsilon as the allowable output error and delta as the input precision needed to guarantee it.',
      audioPath: 'presentation/fac12-math/f12_b1/stage-07.wav',
      estimatedDurationSec: 22,
      preset: { kind: 'limit_continuity', xApproach: 1.75, mode: 'continuous', epsilon: 0.45, showEpsilonDelta: true },
    },
    {
      id: 'stage-08',
      index: 8,
      titleFa: 'قضیه مقدار میانی (IVT)؛ عبور حتمی از تراز صفر',
      titleEn: 'Intermediate Value Theorem (IVT): Guaranteed Crossing',
      analogyFa:
        'اگر صبح دمای کارگاه منفی ۳ درجه بود و ظهر مثبت ۵ درجه شد، چون دما پیوسته تغییر می‌کند، حتماً دست‌کم یک لحظه در میانهٔ روز دما دقیقاً صفر درجه بوده است!',
      analogyEn:
        'If a continuous function starts below zero and ends above zero, it cannot teleport—it must cross zero at least once in between.',
      formulaLatex: 'f \\in C([a,b]),\\; f(a)\\cdot f(b) < 0 \\implies \\exists\\, c\\in(a,b):\\; f(c) = 0',
      formulaCaptionFa: 'تغییر علامت یک تابع پیوسته، وجود ریشه در بازه را قطعی می‌کند (مبنای روش نصف‌کردن)',
      formulaCaptionEn: 'A sign change in a continuous function guarantees a root (basis of bisection solvers)',
      takeawayFa: 'در تحلیل سازه، وقتی نیروی برشی پیوسته از مثبت به منفی می‌رود، حتماً یک نقطهٔ برش صفر (حداکثر لنگر) دارد.',
      takeawayEn: 'When continuous beam shear switches from positive to negative, zero shear (peak moment) is guaranteed.',
      commonTrapFa: 'دام رایج: به کار بردن قضیه مقدار میانی روی تابعِ دارای ناپیوستگی پرشی که می‌تواند بدون عبور از صفر بپرد!',
      commonTrapEn: 'Common trap: Applying IVT across a jump discontinuity, which can leap right over zero.',
      narrationCueFa: 'روایت مرحله ۸: چرا پیوستگی وجود ریشه و محل حداکثر لنگر را تضمین می‌کند.',
      narrationCueEn: 'Stage 8 narration: Why continuity guarantees zero-crossings.',
      narrationScriptFa:
        'یه نتیجهٔ فوق‌العاده از پیوستگی، قضیهٔ مقدار میانیه. وقتی یه منحنی پیوسته یه طرف منفی باشه و یه طرف مثبت، دیگه نمی‌تونه از رو محور افقی بپره؛ حتماً یه جایی قطعش می‌کنه! تو حل عددی معادلات و حتی پیدا کردن محل صفر شدن برش تو تیر، دقیقاً همین پیوستگی بهمون تضمین می‌ده که جواب واقعاً وجود داره.',
      narrationScriptEn:
        'By the Intermediate Value Theorem, any continuous curve switching sign must cross zero—powering numerical root-finders.',
      audioPath: 'presentation/fac12-math/f12_b1/stage-08.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'limit_continuity', xApproach: 2.0, mode: 'continuous', epsilon: 0.35, showEpsilonDelta: true },
    },
    {
      id: 'stage-09',
      index: 9,
      titleFa: 'پیوند حد و پیوستگی با مشتق، انتگرال و مهندسی عمران',
      titleEn: 'How Limits Power Derivatives, Integrals & Engineering',
      analogyFa:
        'حد، موتور پنهان کل حسابان است: وقتی گام Δx به صفر میل کند می‌شود «مشتق»، و وقتی تعداد مستطیل‌ها n به بی‌نهایت میل کند می‌شود «انتگرال».',
      analogyEn:
        'Limits are the engine of all calculus: letting step Δx → 0 yields the derivative, and letting rectangle count n → ∞ yields the integral.',
      formulaLatex: "f'(x) = \\lim_{\\Delta x\\to 0}\\frac{\\Delta y}{\\Delta x}, \\qquad \\int_a^b f(x)\\,dx = \\lim_{n\\to\\infty}\\sum_{i=1}^n f(x_i^*)\\Delta x",
      formulaCaptionFa: 'همهٔ مفاهیم بعدی حسابان (مشتق، انتگرال و معادلات دیفرانسیل) بر پایهٔ حد بنا شده‌اند',
      formulaCaptionEn: 'Derivatives, integrals, and differential equations all stand on the foundation of limits',
      takeawayFa: 'در مدل‌سازی سازه و خاک نیز پیوستگی تغییرمکان‌ها (سازگاری) شرط کلیدی تحلیل درست است.',
      takeawayEn: 'In structures and geotech, displacement continuity (compatibility) is equally foundational.',
      commonTrapFa: 'دام رایج: حفظ کردن فرمول‌های حد بدون دیدن نمودار؛ همیشه اول نوع رفتار نقطه (پیوسته، حفره، پرش، مجانب) را تشخیص بده.',
      commonTrapEn: 'Common trap: Memorizing limit tricks blindly without identifying the local graph behavior first.',
      narrationCueFa: 'روایت مرحله ۹: جمع‌بندی نقش حد و پیوستگی به عنوان زیربنای مشتق و انتگرال.',
      narrationCueEn: 'Stage 9 narration: Connecting limits to derivatives, integrals, and compatibility.',
      narrationScriptFa:
        'عالی بود! الان دیگه پایهٔ کل حسابان دستته. هر وقت تو درس‌های بعدی اسم مشتق، انتگرال یا سازگاری تغییرمکان در تیرها اومد، یادت باشه همه‌شون از همین ایدهٔ نزدیک شدنِ کنترل‌شده یعنی «حد» ساخته شدن. می‌تونی دوباره با حالت‌های پیوسته، حفره‌ای، پرشی و بی‌نهایت بازی کنی تا کاملاً تو ذهنت بشینه.',
      narrationScriptEn:
        'Now you have the bedrock of calculus: both derivatives and integrals are built directly on limits.',
      audioPath: 'presentation/fac12-math/f12_b1/stage-09.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'limit_continuity', xApproach: 1.95, mode: 'removable', epsilon: 0.4, showEpsilonDelta: true },
    },
  ],
};

// =============================================================================
// 2. INTEGRAL (f12_b4 — 9 stages; cross-linked from f12_b5)
// =============================================================================

export const F12_B4_INTEGRAL_DECK: AutoPresentationDeck = {
  lessonId: 'f12_b4',
  facultyId: 'fac12',
  simulatorKind: 'integral_riemann',
  titleFa: 'انتگرال از صفر؛ از جمع مستطیل‌ها تا قضیه بنیادی',
  titleEn: 'Integrals from Zero: Riemann Rectangles to Fundamental Theorem',
  subtitleFa: 'ارائهٔ خودکار تعاملی ۹ مرحله‌ای با شبیه‌ساز زندهٔ مجموع ریمان، انباشت و پیوند مشتق↔انتگرال',
  subtitleEn: '9-stage interactive walkthrough with live Riemann sums, accumulation, and FTC visualization',
  stages: [
    {
      id: 'stage-01',
      index: 1,
      titleFa: 'انتگرال یعنی جمع کردن خرده‌اثرها روی یک بازه',
      titleEn: 'Integration Means Accumulating Tiny Pieces',
      analogyFa:
        'اگر سرعت خودرو ثابت باشد، مسافت می‌شود سرعت ضربدر زمان. اما اگر سرعت لحظه‌به‌لحظه تغییر کند، مسیر را به ثانیه‌های ریز می‌شکنیم و تکه‌مسافت‌ها را روی هم جمع می‌زنیم؛ این دقیقاً یعنی انتگرال.',
      analogyEn:
        'When speed varies continuously, you slice the trip into tiny time intervals, multiply each speed by dt, and add up every tiny distance—that accumulation is the integral.',
      formulaLatex: '\\text{Total} = \\int_a^b f(x)\\,dx',
      formulaCaptionFa: 'نماد ∫ در اصل حرف S کشیده برای کلمهٔ Sum (مجموع پیوسته) است',
      formulaCaptionEn: 'The integral sign ∫ is an elongated S standing for continuous summation',
      takeawayFa: 'هر وقت نرخ تغییر را داری و «مقدار کل انباشته‌شده» را می‌خواهی (مساحت، حجم، بار کل)، انتگرال می‌گیری.',
      takeawayEn: 'Whenever you know a rate and want total accumulation (area, load, displacement), integrate.',
      commonTrapFa: 'دام رایج: فکر کردن اینکه انتگرال فقط یک بازی جبری با فرمول‌هاست؛ در اصل جمع پیوستهٔ مساحت زیر نمودار است.',
      commonTrapEn: 'Common trap: Treating integration as pure symbol manipulation without seeing accumulation.',
      narrationCueFa: 'روایت مرحله ۱: چرا نماد انتگرال همان جمعِ پیوستهٔ تکه‌های بسیار ریز است.',
      narrationCueEn: 'Stage 1 narration: Why integration is continuous accumulation.',
      narrationScriptFa:
        'بیا انتگرال رو بدون ترس و خیلی واقعی بفهمیم. علامتِ کشیدهٔ انتگرال در واقع همون حرف S انگلیسی برای Sum یعنی «جمع» هست! وقتی نرخ یک پدیده مثل بارِ روی تیر یا دبیِ آب مدام عوض می‌شه، دیگه نمی‌شه یه ضرب ساده کرد؛ باید تیکه‌تیکه‌ش کنیم و همه‌ش رو روی هم جمع بزنیم. این جمعِ دقیقِ پیوسته، می‌شه انتگرال.',
      narrationScriptEn:
        'The integral sign is literally an elongated S for Sum—adding up infinitely many tiny slices of a varying quantity.',
      audioPath: 'presentation/fac12-math/f12_b4/stage-01.wav',
      estimatedDurationSec: 19,
      preset: { kind: 'integral_riemann', upperB: 2.0, subdivisionsN: 4, rule: 'left', highlightFtc: false },
    },
    {
      id: 'stage-02',
      index: 2,
      titleFa: 'تقریب با مستطیل‌های ریمان (چپ و راست)',
      titleEn: 'Riemann Rectangles: Left vs Right Endpoints',
      analogyFa:
        'برای اندازه‌گیری مساحت یک زمینِ لبه‌منحنی، می‌توانی داخلش نوارهای مستطیلی کنار هم بچینی. اگر ارتفاع هر نوار را از لبهٔ چپ بگیری (روی منحنی صعودی) کمی کمتر از واقعیت می‌شود و اگر از لبهٔ راست بگیری کمی بیشتر.',
      analogyEn:
        'Tiling a curved plot with rectangular strips: on a rising curve, left-edge heights underestimate area while right-edge heights overestimate it.',
      formulaLatex: 'S_n = \\sum_{i=1}^{n} f(x_i^*)\\,\\Delta x, \\qquad \\Delta x = \\frac{b - a}{n}',
      formulaCaptionFa: 'عرض هر مستطیل Δx و ارتفاع آن مقدار تابع در نقطهٔ نمونهٔ xᵢ* است',
      formulaCaptionEn: 'Each strip has width Δx and height f(xᵢ*) sampled inside subinterval i',
      takeawayFa: 'در شبیه‌ساز بین «چپ» و «راست» جابه‌جا شو و ببین مجموع چپ زیرِ مقدار دقیق و مجموع راست بالای آن است.',
      takeawayEn: 'Toggle Left and Right rules to see how they bracket the exact area.',
      commonTrapFa: 'دام رایج: تصور اینکه روش چپ همیشه کمتر از مقدار دقیق است! این فقط برای توابع صعودی برقرار است؛ روی تابع نزولی برعکس می‌شود.',
      commonTrapEn: 'Common trap: Assuming left sums always underestimate—on decreasing functions, left sums overestimate.',
      narrationCueFa: 'روایت مرحله ۲: مقایسهٔ مستطیل‌های چپ و راست و خطای پله‌ای.',
      narrationCueEn: 'Stage 2 narration: Comparing left and right Riemann approximations.',
      narrationScriptFa:
        'نگاه کن به مستطیل‌های تو نمودار! الان با ۴ تا مستطیل داریم مساحت زیر منحنی رو تخمین می‌زنیم. چون منحنی رو به بالاست، اگه ارتفاع هر مستطیل رو از سمت چپ بگیری، یه کم جا خالی می‌مونه و جواب کمتر می‌شه؛ اگه از سمت راست بگیری، از منحنی می‌زنه بیرون و بیشتر می‌شه. مساحت واقعی همیشه دقیقاً بین این دو تا گیر کرده.',
      narrationScriptEn:
        'On an increasing curve, left rectangles sit slightly below the exact area while right rectangles extend slightly above it.',
      audioPath: 'presentation/fac12-math/f12_b4/stage-02.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'integral_riemann', upperB: 2.0, subdivisionsN: 4, rule: 'right', highlightFtc: false },
    },
    {
      id: 'stage-03',
      index: 3,
      titleFa: 'روش نقطهٔ میانی؛ لغو هوشمند خطاها',
      titleEn: 'Midpoint Rule: Canceling Over and Under Errors',
      analogyFa:
        'اگر ارتفاع هر مستطیل را از وسطِ هر نوار برداری، گوشهٔ بیرون‌زده در یک طرف تقریباً گوشهٔ خالی طرف دیگر را پر می‌کند و خطا به‌شدت کوچک می‌شود.',
      analogyEn:
        'Sampling height at each strip’s midpoint balances the tiny overshoot on one half against the tiny gap on the other, slashing error dramatically.',
      formulaLatex: 'M_n = \\sum_{i=1}^{n} f\\!\\left(\\frac{x_{i-1}+x_i}{2}\\right)\\Delta x',
      formulaCaptionFa: 'نقطهٔ میانی با همان تعداد مستطیل n، تقریب بسیار دقیق‌تری از چپ و راست می‌دهد',
      formulaCaptionEn: 'The midpoint rule achieves much smaller error for the same number of strips n',
      takeawayFa: 'دکمهٔ «میانی» را بزن و افت چشمگیر عددِ خطا را در جعبهٔ خروجی ببین.',
      takeawayEn: 'Select Midpoint in the simulator and watch the error readout drop sharply.',
      commonTrapFa: 'دام رایج: اشتباه گذاشتن نقطهٔ نمونه در فرمول میانی؛ نقطهٔ اول x₀ + Δx/2 است نه x₀.',
      commonTrapEn: 'Common trap: Starting midpoint samples at x₀ instead of x₀ + Δx/2.',
      narrationCueFa: 'روایت مرحله ۳: چرا روش میانی با همان تعداد مستطیل بسیار دقیق‌تر است.',
      narrationCueEn: 'Stage 3 narration: Why midpoint sampling balances out local error.',
      narrationScriptFa:
        'حالا یه ترفند مهندسی باحال: به جای لبهٔ چپ یا راست، بیا ارتفاع هر مستطیل رو از «دقیقاً وسط» هر نوار برداریم. تو نمودار ببین چه اتفاقی می‌افته! یه تیکه کوچیک بیرون می‌زنه و تقریباً همون‌قدر هم خالی می‌مونه، پس خطاها همدیگه رو خنثی می‌کنن و عدد تقریب خیلی سریع به جواب دقیق نزدیک می‌شه.',
      narrationScriptEn:
        'Using the midpoint of each strip cancels most of the local geometric error immediately.',
      audioPath: 'presentation/fac12-math/f12_b4/stage-03.wav',
      estimatedDurationSec: 19,
      preset: { kind: 'integral_riemann', upperB: 2.0, subdivisionsN: 6, rule: 'midpoint', highlightFtc: false },
    },
    {
      id: 'stage-04',
      index: 4,
      titleFa: 'وقتی n به بی‌نهایت می‌رود؛ تولد انتگرال معین',
      titleEn: 'Letting n → ∞: Birth of the Definite Integral',
      analogyFa:
        'مثل زوم کردن روی یک عکس پیکسلی: با ۴ مستطیل لبه‌ها پله‌پله است، اما با ۲۴ یا ۱۰۰ مستطیل، پله‌ها آن‌قدر ریز می‌شوند که شکل دقیقاً هموار و برابر مساحت واقعی می‌شود.',
      analogyEn:
        'Like increasing screen resolution: as strip count n grows, stair-steps vanish and the Riemann sum locks onto the exact definite integral.',
      formulaLatex: '\\int_a^b f(x)\\,dx = \\lim_{n\\to\\infty} \\sum_{i=1}^{n} f(x_i^*)\\,\\Delta x',
      formulaCaptionFa: 'در حدِ مستطیل‌های بی‌نهایت باریک، چپ و راست و میانی همگی به یک عدد یکتا می‌رسند',
      formulaCaptionEn: 'In the limit n → ∞, left, right, and midpoint sums all converge to the exact area',
      takeawayFa: 'لغزندهٔ تعداد مستطیل‌ها (n) را تا ۳۲ بالا ببر و نزدیک شدن خطا به صفر را تماشا کن.',
      takeawayEn: 'Slide n up to 32 and watch the error shrink toward zero.',
      commonTrapFa: 'دام رایج: فراموش کردن اینکه وقتی منحنی زیر محور x می‌رود، انتگرال مساحتِ «علامت‌دار» (منفی) حساب می‌کند.',
      commonTrapEn: 'Common trap: Forgetting that definite integrals compute signed area (negative below the x-axis).',
      narrationCueFa: 'روایت مرحله ۴: همگرایی مجموع ریمان به انتگرال دقیق با افزایش n.',
      narrationCueEn: 'Stage 4 narration: Convergence of Riemann sums as n grows large.',
      narrationScriptFa:
        'حالا لغزندهٔ n رو ببر سمت بالا! هرچی تعداد مستطیل‌ها بیشتر می‌شه و عرضشون باریک‌تر می‌شه، اون لبه‌های پله‌ای محو می‌شن و عدد خطا نزدیک صفر می‌شه. اگه تو ذهنمون تعداد مستطیل‌ها رو بی‌نهایت کنیم، دیگه هیچ فرقی بین چپ و راست و میانی نمی‌مونه؛ همه‌شون به یه عدد دقیق می‌رسن که همون انتگرال معینه.',
      narrationScriptEn:
        'As you increase n toward 32, the stair-step error collapses and every rule converges to the exact definite integral.',
      audioPath: 'presentation/fac12-math/f12_b4/stage-04.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'integral_riemann', upperB: 2.0, subdivisionsN: 24, rule: 'midpoint', highlightFtc: false },
    },
    {
      id: 'stage-05',
      index: 5,
      titleFa: 'تابع انباشت A(b)؛ مساحت به‌عنوان یک تابع زنده',
      titleEn: 'The Accumulation Function A(b)',
      analogyFa:
        'تصور کن یک پردهٔ عمودی را از x = 0 آرام به سمت راست می‌کشی؛ هرچه پرده جلوتر برود (b بزرگ‌تر شود)، مساحتِ رنگ‌شدهٔ پشت پرده بیشتر می‌شود. پس خودِ مساحت، تابعی از b است.',
      analogyEn:
        'Slide a vertical curtain rightward from 0 to b: the shaded area accumulated behind the curtain grows smoothly as a function A(b).',
      formulaLatex: 'A(b) = \\int_0^b \\left(0.5t^2 + 0.5\\right)dt = \\frac{b^3}{6} + 0.5b',
      formulaCaptionFa: 'به‌ازای هر کران بالای b، تابع انباشت مقدار کل مساحت تا نقطهٔ b را می‌دهد',
      formulaCaptionEn: 'For any upper limit b, the accumulation function returns total area up to b',
      takeawayFa: 'لغزندهٔ کران بالا (b) را جابه‌جا کن و ببین مساحت دقیق با تغییر b چطور سریع‌تر رشد می‌کند.',
      takeawayEn: 'Drag the upper limit b to watch accumulated area grow nonlinearly.',
      commonTrapFa: 'دام رایج: یکی گرفتن متغیرِ داخلی انتگرال (t) با کرانِ بیرونی (b)؛ t فقط متغیر شمارش درون بازه است.',
      commonTrapEn: 'Common trap: Confusing the dummy integration variable t with the upper limit b.',
      narrationCueFa: 'روایت مرحله ۵: تبدیل مساحت زیر منحنی به یک تابع پویا بر حسب کران بالا b.',
      narrationCueEn: 'Stage 5 narration: Viewing area as a living accumulation function A(b).',
      narrationScriptFa:
        'حالا به جای اینکه کران بالا رو ثابت بذاریم، بیاین کرانِ b رو مثل یه پرده بکشیم جلو! هرچقدر b رو بیشتر می‌کنی، مساحتِ جمع‌شده پشتش بزرگ‌تر می‌شه. یعنی خودِ مساحت، یه تابعِ زنده بر حسب b هست که بهش می‌گیم «تابع انباشت». همین ایدهٔ ساده ما رو مستقیم وصل می‌کنه به شگفت‌انگیزترین قضیهٔ ریاضی!',
      narrationScriptEn:
        'Treating the right boundary b as a movable slider turns area into a smooth accumulation function A(b).',
      audioPath: 'presentation/fac12-math/f12_b4/stage-05.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'integral_riemann', upperB: 2.5, subdivisionsN: 16, rule: 'midpoint', highlightFtc: false },
    },
    {
      id: 'stage-06',
      index: 6,
      titleFa: 'قضیه بنیادی حسابان (بخش ۱)؛ مشتقِ مساحت = ارتفاع منحنی!',
      titleEn: 'Fundamental Theorem (Part 1): Derivative of Area = Height',
      analogyFa:
        'وقتی پردهٔ b را فقط یک میلی‌متر (db) جلو می‌بری، مساحتِ اضافه‌شده یک نوار باریک است با ارتفاع f(b). پس نرخ رشد مساحت، دقیقاً برابر ارتفاعِ خود منحنی در لبهٔ b است!',
      analogyEn:
        'Nudging the right boundary by a sliver db adds a thin strip of area f(b)·db, so the rate at which area grows is literally the height f(b)!',
      formulaLatex: '\\frac{d}{db}\\left(\\int_0^b f(t)\\,dt\\right) = f(b)',
      formulaCaptionFa: 'مشتق و انتگرال دو عمل معکوس یکدیگرند: A′(b) دقیقاً برابر f(b) است',
      formulaCaptionEn: 'Differentiation and integration undo each other: A′(b) = f(b)',
      takeawayFa: 'نوار برجستهٔ لبهٔ راست نمودار را ببین: عرضش db و ارتفاعش f(b) است، پس dA/db = f(b).',
      takeawayEn: 'Look at the highlighted right edge strip: its height f(b) is the exact growth rate of area.',
      commonTrapFa: 'دام رایج: جدا فرض کردن دنیای مشتق و انتگرال! این دو دقیقاً دو روی یک سکه‌اند.',
      commonTrapEn: 'Common trap: Treating derivatives and integrals as unrelated chapters instead of inverses.',
      narrationCueFa: 'روایت مرحله ۶: پیوند شگفت‌انگیز مشتق و انتگرال از طریق نوار مرزی dA = f(b)db.',
      narrationCueEn: 'Stage 6 narration: Why the derivative of accumulated area equals the curve height f(b).',
      narrationScriptFa:
        'اینجا نقطهٔ اوج حسابانه! به اون نوارِ رنگیِ باریک در لبهٔ راستِ نمودار نگاه کن. وقتی b رو یه ذره تکون می‌دی، چقدر به مساحت اضافه می‌شه؟ به اندازهٔ ارتفاع همون نوار، یعنی f(b)! این یعنی سرعتِ تغییرِ مساحت، دقیقاً خودِ ارتفاع تابع هست. به زبان ریاضی: مشتقِ انتگرال می‌شه خودِ تابع!',
      narrationScriptEn:
        'Look at the glowing right-edge slice: nudging b adds area at rate f(b), proving differentiation reverses integration.',
      audioPath: 'presentation/fac12-math/f12_b4/stage-06.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'integral_riemann', upperB: 2.2, subdivisionsN: 16, rule: 'midpoint', highlightFtc: true },
    },
    {
      id: 'stage-07',
      index: 7,
      titleFa: 'قضیه بنیادی (بخش ۲) و پادمشتق (انتگرال نامعین)',
      titleEn: 'Fundamental Theorem (Part 2) & Antiderivatives',
      analogyFa:
        'به‌جای اینکه هزاران مستطیل را یکی‌یکی جمع بزنی، فقط کافی است ببینی «چه تابعی مشتقش شده f(x)» (پادمشتق F)، بعد اختلاف F را در ابتدا و انتهای بازه حساب کنی!',
      analogyEn:
        'Instead of summing thousands of strips, find any antiderivative F with F′ = f and simply subtract F(b) − F(a)!',
      formulaLatex: '\\int_a^b f(x)\\,dx = F(b) - F(a), \\qquad \\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C',
      formulaCaptionFa: 'در انتگرال نامعین همیشه ثابتِ دلخواه +C ظاهر می‌شود (چون مشتق هر عدد ثابت صفر است)',
      formulaCaptionEn: 'Indefinite integrals always carry +C because the derivative of any constant is zero',
      takeawayFa: 'برای f(x) = 0.5x² + 0.5 داریم F(x) = x³/6 + 0.5x؛ پس روی [0, 3] جواب دقیق می‌شود 4.5 + 1.5 = 6.0.',
      takeawayEn: 'For f(x) = 0.5x² + 0.5 on [0, 3], F(3) − F(0) = 27/6 + 1.5 = 6.00 exactly.',
      commonTrapFa: 'دام رایج: فراموش کردن +C در انتگرال نامعین (که در معادلات تیر همان شرایط مرزی تکیه‌گاه است!).',
      commonTrapEn: 'Common trap: Dropping +C in indefinite integrals—in beam equations, those constants enforce support boundary conditions.',
      narrationCueFa: 'روایت مرحله ۷: محاسبهٔ سریع انتگرال معین با پادمشتق و چرایی ثابت +C.',
      narrationCueEn: 'Stage 7 narration: Evaluating definite integrals via antiderivatives and why +C matters.',
      narrationScriptFa:
        'حالا خبر خوب: لازم نیست هر دفعه برای مساحت، هزار تا مستطیل بکشی! کافیه بپرسی مشتقِ کدوم تابع می‌شه f(x)؟ اون می‌شه پادمشتق یا F. بعد فقط F(b) منهای F(a) رو حساب می‌کنی و تمام! فقط حواست باشه تو انتگرال نامعین هیچ‌وقت +C رو جا نذاری، چون تو مهندسی همون +C شرایط تکیه‌گاه تیر رو مشخص می‌کنه.',
      narrationScriptEn:
        'Using an antiderivative turns infinite summation into a single subtraction F(b) − F(a)—just never drop +C in indefinite form.',
      audioPath: 'presentation/fac12-math/f12_b4/stage-07.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'integral_riemann', upperB: 3.0, subdivisionsN: 20, rule: 'midpoint', highlightFtc: true },
    },
    {
      id: 'stage-08',
      index: 8,
      titleFa: 'ابزارهای کلیدی انتگرال‌گیری؛ تغییر متغیر و جزءبه‌جزء',
      titleEn: 'Core Techniques: u-Substitution & Integration by Parts',
      analogyFa:
        'تغییر متغیر (u-sub) دقیقاً برعکسِ قاعدهٔ زنجیره‌ای مشتق است (جمع‌وجور کردن عبارت تو در تو)، و انتگرال‌گیری جزءبه‌جزء برعکسِ مشتق حاصل‌ضرب است.',
      analogyEn:
        'u-Substitution reverses the chain rule by packaging inner expressions, while integration by parts reverses the product rule.',
      formulaLatex: '\\int f(g(x))\\,g\'(x)\\,dx = \\int f(u)\\,du, \\qquad \\int u\\,dv = u\\,v - \\int v\\,du',
      formulaCaptionFa: 'تغییر متغیر برای توابع مرکب و جزءبه‌جزء برای ضرب دو تابعِ هم‌جنس‌نبوده (مثل x·eˣ)',
      formulaCaptionEn: 'Use u-sub for composite functions and integration by parts for products like x·eˣ',
      takeawayFa: 'همیشه بعد از پیدا کردن جواب انتگرال، از آن مشتق بگیر؛ اگر به عبارت اول رسیدی، جوابت ۱۰۰٪ درست است.',
      takeawayEn: 'Differentiate your final antiderivative to check your work—if you recover the integrand, it is 100% verified.',
      commonTrapFa: 'دام رایج: تغییر دادن متغیر به u در انتگرال معین بدون عوض کردن کران‌های a و b (یا برنگرداندن u به x).',
      commonTrapEn: 'Common trap: Substituting u in a definite integral while forgetting to update the limits a and b.',
      narrationCueFa: 'روایت مرحله ۸: منطق تغییر متغیر و جزءبه‌جزء و ترفند کنترل جواب با مشتق‌گیری.',
      narrationCueEn: 'Stage 8 narration: Intuition behind u-substitution and integration by parts.',
      narrationScriptFa:
        'وقتی انتگرال یه کم شلوغ‌تر می‌شه، دو تا ابزار نجات‌بخش داری: اول «تغییر متغیر» که برعکسِ قاعدهٔ زنجیره‌ایه و عبارت‌های تودرتو رو ساده می‌کنه؛ دوم «جزءبه‌جزء» که برعکسِ مشتقِ ضربه. بهترین عادت مهندسی اینه که آخر کار از جوابت یه مشتق سریع بگیری؛ اگه برگشتی سرِ تابع اول، مطمئن باش بی‌نقص حل کردی.',
      narrationScriptEn:
        'u-Substitution undoes the chain rule and integration by parts undoes the product rule—always differentiate your result to verify.',
      audioPath: 'presentation/fac12-math/f12_b4/stage-08.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'integral_riemann', upperB: 2.0, subdivisionsN: 12, rule: 'midpoint', highlightFtc: false },
    },
    {
      id: 'stage-09',
      index: 9,
      titleFa: 'کاربرد عمرانی؛ زنجیرهٔ انتگرال در تیر، حجم خاک و زلزله',
      titleEn: 'Civil Engineering Power: Beams, Earthwork & Earthquakes',
      analogyFa:
        'در یک تیر ساختمان، انتگرالِ بار گسترده می‌شود نیروی برشی، انتگرالِ برش می‌شود لنگر خمشی، و دو بار انتگرالِ لنگر می‌شود خیز (تغییرشکل) تیر! حتی جابه‌جایی زمین در زلزله، انتگرال شتاب‌نگاشت است.',
      analogyEn:
        'In a beam, integrating distributed load gives shear, integrating shear gives moment, and integrating moment twice gives deflection!',
      formulaLatex: 'V(x) = -\\int w(x)\\,dx, \\qquad M(x) = \\int V(x)\\,dx, \\qquad I_x = \\int y^2\\,dA',
      formulaCaptionFa: 'از نمودار برش و لنگر تا ممان اینرسی مقطع و حجم خاک‌برداری راه، همه با انتگرال حساب می‌شوند',
      formulaCaptionEn: 'Shear, moment, deflection, section inertia, and earthwork volumes all rely on integrals',
      takeawayFa: 'برای تمرین بیشتر روی کاربردهای تجمعی و قضیه بنیادی، درس B5 را هم در کنار این ارائه مرور کن.',
      takeawayEn: 'Continue to lesson B5 for deeper definite-integral and civil accumulation applications.',
      commonTrapFa: 'دام رایج: دقت نکردن به واحدهای محور افقی و عمودی؛ واحد انتگرال همیشه «واحد محور y ضربدر واحد محور x» است.',
      commonTrapEn: 'Common trap: Ignoring units—an integral’s unit is always (y-axis unit) × (x-axis unit).',
      narrationCueFa: 'روایت مرحله ۹: کاربردهای واقعی انتگرال در تحلیل تیرها، ممان اینرسی و مهندسی عمران.',
      narrationCueEn: 'Stage 9 narration: Real civil engineering applications of integration.',
      narrationScriptFa:
        'ببین انتگرال تو مهندسی عمران چه غوغایی می‌کنه! از بارِ روی تیر انتگرال می‌گیری می‌شه نیروی برشی؛ از برش انتگرال می‌گیری می‌شه لنگر خمشی؛ از شتابِ زلزله انتگرال می‌گیری می‌شه سرعت و تغییرمکان؛ حتی مساحتِ مقطع و ممان اینرسی هم انتگرالن! حالا هر وقت علامت انتگرال رو دیدی، مستقیم تصویرِ جمع شدنِ نوارها تو ذهنت میاد.',
      narrationScriptEn:
        'From beam shear and bending moments to moments of inertia and earthquake velocity, integration is everywhere in civil engineering.',
      audioPath: 'presentation/fac12-math/f12_b4/stage-09.wav',
      estimatedDurationSec: 22,
      preset: { kind: 'integral_riemann', upperB: 2.6, subdivisionsN: 28, rule: 'midpoint', highlightFtc: true },
    },
  ],
};

// =============================================================================
// 3. FORCE EQUILIBRIUM (f1_equilibrium — 9 stages)
// =============================================================================

export const F1_EQUILIBRIUM_DECK: AutoPresentationDeck = {
  lessonId: 'f1_equilibrium',
  facultyId: 'fac01',
  simulatorKind: 'force_equilibrium_2d',
  titleFa: 'تعادل نیروها؛ وقتی جسم صلب نه می‌لغزد و نه می‌چرخد',
  titleEn: 'Force Equilibrium: Zero Translation & Zero Rotation',
  subtitleFa: 'ارائهٔ خودکار تعاملی ۹ مرحله‌ای با شبیه‌ساز زندهٔ نمودار جسم آزاد (FBD) و کنترل ΣFx، ΣFy و ΣM',
  subtitleEn: '9-stage interactive walkthrough with live 2D rigid-body FBD and ΣFx, ΣFy, ΣM checks',
  stages: [
    {
      id: 'stage-01',
      index: 1,
      titleFa: 'تعادل یعنی آرامش کامل سازه زیر بار',
      titleEn: 'Equilibrium Means Complete Rest Under Load',
      analogyFa:
        'وقتی پل زیر وزن کامیون‌ها هیچ حرکتی نمی‌کند، معنایش این نیست که نیرویی وارد نشده؛ بلکه تکیه‌گاه‌ها دقیقاً به اندازهٔ بارها و در جهت مخالف فشار می‌آورند تا همهٔ نیروها همدیگر را خنثی کنند.',
      analogyEn:
        'A bridge staying still under heavy trucks does not mean zero forces—it means support reactions cancel every external load completely.',
      formulaLatex: '\\sum \\vec{F} = \\vec{0}, \\qquad \\sum \\vec{M}_O = \\vec{0}',
      formulaCaptionFa: 'هم برآیند نیروها (حرکت انتقالی) و هم برآیند گشتاورها (دوران) باید صفر باشند',
      formulaCaptionEn: 'Both net force (translation) and net moment (rotation) must vanish',
      takeawayFa: 'سازهٔ ساکن یعنی دو قفل هم‌زمان: قفل جابه‌جایی (ΣF = 0) و قفل چرخش (ΣM = 0).',
      takeawayEn: 'Static equilibrium requires locking both translation (ΣF = 0) and rotation (ΣM = 0).',
      commonTrapFa: 'دام رایج: فکر کردن اینکه اگر ΣF = 0 شد، پس جسم حتماً در تعادل است! (زوج نیرو می‌تواند جسم را بچرخاند!)',
      commonTrapEn: 'Common trap: Assuming ΣF = 0 alone guarantees equilibrium—a force couple has ΣF = 0 yet still rotates the body.',
      narrationCueFa: 'روایت مرحله ۱: تفاوت نبود نیرو با خنثی شدن نیروها در تعادل استاتیکی.',
      narrationCueEn: 'Stage 1 narration: Static equilibrium as exact force and moment cancellation.',
      narrationScriptFa:
        'سلام به دنیای تعادل سازه‌ها! وقتی یه ساختمان یا پل سر جاش ثابت وایساده، معنیش این نیست که نیرویی بهش وارد نمی‌شه؛ اتفاقاً کلی بارِ سنگین روشه، اما تکیه‌گاه‌ها دقیقاً همون‌قدر واکنش نشون می‌دن که جسم نه سر بخوره و نه بچرخه. تو این ۹ مرحله با هم این سه تا معادلهٔ طلایی رو زنده امتحان می‌کنیم.',
      narrationScriptEn:
        'A motionless structure is under constant load—equilibrium means its supports cancel every push, pull, and twist.',
      audioPath: 'presentation/fac01-statics/f1_equilibrium/stage-01.wav',
      estimatedDurationSec: 19,
      preset: { kind: 'force_equilibrium_2d', force1KN: 60, angleDeg: 60, loadPosM: 2.0, haKN: 30, vaKN: 26, vbKN: 26, focusMode: 'full_balance' },
    },
    {
      id: 'stage-02',
      index: 2,
      titleFa: 'گام اول و حیاتی: رسم نمودار جسم آزاد (FBD)',
      titleEn: 'Step 1 Always: Draw the Free-Body Diagram',
      analogyFa:
        'مثل جدا کردن یک مهرهٔ شطرنج برای بررسی همهٔ تهدیدها: تیر را در ذهن از دیوار و تکیه‌گاه‌ها جدا می‌کنیم و به‌جای هر تکیه‌گاه، فلشِ واکنش‌هایش را می‌گذاریم.',
      analogyEn:
        'Isolate the rigid member from its supports and replace each connection with the exact reaction arrows it can provide.',
      formulaLatex: '\\text{Pin } A \\to (H_A,\\; V_A), \\qquad \\text{Roller } B \\to (V_B)',
      formulaCaptionFa: 'تکیه‌گاه مفصلی (A) دو واکنش (افقی و قائم) و تکیه‌گاه غلطکی (B) یک واکنش قائم دارد',
      formulaCaptionEn: 'A pin support supplies 2 reactions (HA, VA); a roller support supplies 1 perpendicular reaction (VB)',
      takeawayFa: 'تعداد مجهولات اینجا ۳ تاست (HA، VA، VB) و ما دقیقاً ۳ معادلهٔ تعادل داریم؛ پس سازه «معین» است.',
      takeawayEn: 'Three unknown reactions match our three planar equilibrium equations—making the beam statically determinate.',
      commonTrapFa: 'دام رایج: کشیدنِ واکنش افقی برای تکیه‌گاه غلطکی! غلطک روی زمین آزادانه می‌غلتد پس نیروی افقی ندارد.',
      commonTrapEn: 'Common trap: Adding a horizontal reaction at a roller support—rollers cannot resist parallel motion.',
      narrationCueFa: 'روایت مرحله ۲: جایگزینی تکیه‌گاه مفصلی و غلطکی با نیروهای واکنش در FBD.',
      narrationCueEn: 'Stage 2 narration: Replacing pin and roller supports with reaction arrows in an FBD.',
      narrationScriptFa:
        'قبل از اینکه حتی یه دونه فرمول بنویسی، باید «نمودار جسم آزاد» بکشی. تو شبیه‌ساز ببین: تیر رو از زمین جدا کردیم؛ جای تکیه‌گاه مفصلی سمت چپ (A) دو تا فلشِ افقی و عمودی گذاشتیم، و جای تکیه‌گاه غلطکی سمت راست (B) فقط یه فلش عمودی، چون غلطک تو جهت افقی آزادِ که بلغزه.',
      narrationScriptEn:
        'Before writing any equation, isolate the body: replace the pin at A with HA and VA, and the roller at B with VB.',
      audioPath: 'presentation/fac01-statics/f1_equilibrium/stage-02.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'force_equilibrium_2d', force1KN: 50, angleDeg: 53, loadPosM: 2.0, haKN: 30, vaKN: 20, vbKN: 20, focusMode: 'fbd' },
    },
    {
      id: 'stage-03',
      index: 3,
      titleFa: 'تجزیهٔ نیروی مایل روی محورهای x و y',
      titleEn: 'Resolving Inclined Forces onto x and y Axes',
      analogyFa:
        'نیروی مایل مثل طنابی است که تیر را هم به سمت راست می‌کشد و هم به سمت پایین فشار می‌دهد. تا آن را به دو مؤلفهٔ افقی و قائم نشکنی، نمی‌توانی با واکنش‌های تکیه‌گاه جمع و تفریقش کنی.',
      analogyEn:
        'An angled load simultaneously pulls sideways and presses downward—resolve it into Fx and Fy so it speaks the same language as support reactions.',
      formulaLatex: 'F_{1x} = F_1\\cos\\theta, \\qquad F_{1y} = F_1\\sin\\theta',
      formulaCaptionFa: 'زاویهٔ θ نسبت به افق است: مؤلفهٔ مجاور کسینوس و مؤلفهٔ مقابل سینوس می‌گیرد',
      formulaCaptionEn: 'With θ measured from horizontal, Fx uses cos θ and Fy uses sin θ',
      takeawayFa: 'برای F₁ = 50 kN و زاویهٔ ۵۳ درجه (مثلث ۳-۴-۵)، مؤلفهٔ افقی ۳۰ و مؤلفهٔ قائم ۴۰ کیلونیوتن است.',
      takeawayEn: 'At F₁ = 50 kN and θ = 53° (3-4-5 triangle), Fx ≈ 30 kN and Fy ≈ 40 kN.',
      commonTrapFa: 'دام رایج: جابه‌جا کردن سینوس و کسینوس وقتی زاویه نسبت به خط قائم داده شده باشد.',
      commonTrapEn: 'Common trap: Swapping sin and cos when the angle is given from the vertical instead of horizontal.',
      narrationCueFa: 'روایت مرحله ۳: شکستن نیروی مایل به دو مؤلفهٔ افقی و قائم برای ورود به معادلات تعادل.',
      narrationCueEn: 'Stage 3 narration: Resolving angled loads into horizontal and vertical components.',
      narrationScriptFa:
        'این نیروی آبی که با زاویه داره به تیر وارد می‌شه، دو تا اثر هم‌زمان داره: یه بخشش افقیه و می‌خواد تیر رو ببره راست، یه بخشش عمودیه و می‌خواد تیر رو فشار بده پایین. با کسینوس و سینوس تجزیه‌ش می‌کنیم؛ مثلاً زاویه ۵۳ درجه با نیروی ۵۰ کیلونیوتن، می‌شه ۳۰ افقی و ۴۰ عمودی!',
      narrationScriptEn:
        'Resolve the angled load into Fx = F1 cos θ and Fy = F1 sin θ so horizontal and vertical balances separate cleanly.',
      audioPath: 'presentation/fac01-statics/f1_equilibrium/stage-03.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'force_equilibrium_2d', force1KN: 50, angleDeg: 53, loadPosM: 2.0, haKN: 30, vaKN: 20, vbKN: 20, focusMode: 'fbd' },
    },
    {
      id: 'stage-04',
      index: 4,
      titleFa: 'معادلهٔ اول: تعادل افقی (ΣFx = 0)',
      titleEn: 'Equation 1: Horizontal Balance (ΣFx = 0)',
      analogyFa:
        'اگر نیروی مایل با زور ۳۰ کیلونیوتن تیر را به راست می‌کشد، مفصل A باید دقیقاً ۳۰ کیلونیوتن به سمت چپ نگهش دارد؛ وگرنه تیر از روی تکیه‌گاه سر می‌خورد.',
      analogyEn:
        'If the angled load pulls 30 kN rightward, pin A must pull exactly 30 kN leftward—otherwise the beam slides off its supports.',
      formulaLatex: '\\sum F_x = 0 \\;\\implies\\; F_1\\cos\\theta - H_A = 0 \\;\\implies\\; H_A = F_1\\cos\\theta',
      formulaCaptionFa: 'قرارداد علامت استاندارد: سمت راست مثبت (+x) و سمت چپ منفی (−x)',
      formulaCaptionEn: 'Standard sign convention: rightward is +x, leftward is −x',
      takeawayFa: 'در شبیه‌ساز لغزندهٔ HA را جابه‌جا کن تا ΣFx دقیقاً صفر شود و تیک تعادل افقی سبز شود.',
      takeawayEn: 'Slide HA until ΣFx reaches zero and horizontal balance locks in.',
      commonTrapFa: 'دام رایج: فراموش کردن علامت منفیِ نیروهایی که خلاف جهت محور +x هستند.',
      commonTrapEn: 'Common trap: Dropping the minus sign on forces pointing opposite to +x.',
      narrationCueFa: 'روایت مرحله ۴: قفل کردن لغزش افقی با معادلهٔ ΣFx = 0.',
      narrationCueEn: 'Stage 4 narration: Preventing horizontal sliding via ΣFx = 0.',
      narrationScriptFa:
        'بریم سراغ اولین معادله: جمع نیروهای افقی باید صفر بشه! الان تو شبیه‌ساز عمداً نیروی افقیِ مفصل A رو کم گذاشتیم؛ می‌بینی که ΣFx دیگه صفر نیست و تیر می‌خواد بلغزه سمت راست. لغزندهٔ HA رو بیار بالا تا دقیقاً برابر F₁x بشه و تعادل افقی قفل بشه.',
      narrationScriptEn:
        'Watch ΣFx in the simulator: when HA is too small, a net horizontal push slides the beam right. Match HA to Fx to lock it.',
      audioPath: 'presentation/fac01-statics/f1_equilibrium/stage-04.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'force_equilibrium_2d', force1KN: 60, angleDeg: 60, loadPosM: 2.0, haKN: 10, vaKN: 26, vbKN: 26, focusMode: 'fx' },
    },
    {
      id: 'stage-05',
      index: 5,
      titleFa: 'معادلهٔ دوم: تعادل قائم (ΣFy = 0)',
      titleEn: 'Equation 2: Vertical Balance (ΣFy = 0)',
      analogyFa:
        'اگر یک تختهٔ ۶۰ کیلویی را دو نفر بلند کنند، جمع زور دو نفر حتماً باید ۶۰ کیلو باشد تا تخته سقوط نکند—ولی هنوز معلوم نیست سهم هر نفر دقیقاً چقدر است!',
      analogyEn:
        'Two people carrying a heavy plank must together lift its full vertical weight (VA + VB = Fy), though vertical balance alone does not tell each person’s share.',
      formulaLatex: '\\sum F_y = 0 \\;\\implies\\; V_A + V_B - F_1\\sin\\theta = 0',
      formulaCaptionFa: 'جمع واکنش‌های رو به بالای تکیه‌گاه‌ها باید برابر کل بار رو به پایین باشد',
      formulaCaptionEn: 'Total upward support reactions must equal total downward vertical load',
      takeawayFa: 'چون هر دو مجهول VA و VB در معادلهٔ ΣFy حضور دارند، برای جدا کردن سهم هرکدام به معادلهٔ لنگر نیاز داریم.',
      takeawayEn: 'Because both VA and VB appear in ΣFy = 0, we need moments to find each reaction individually.',
      commonTrapFa: 'دام رایج: تقسیم کردن مساوی بار بین دو تکیه‌گاه حتی وقتی بار وسط دهانه نیست!',
      commonTrapEn: 'Common trap: Splitting load 50/50 between supports even when the load is off-center.',
      narrationCueFa: 'روایت مرحله ۵: معادلهٔ تعادل عمودی و چرایی ناکافی بودن آن به‌تنهایی.',
      narrationCueEn: 'Stage 5 narration: Vertical balance and why off-center loads need moments.',
      narrationScriptFa:
        'معادلهٔ دوم می‌گه جمع نیروهای عمودی باید صفر بشه؛ یعنی زورِ رو به بالای A به علاوهٔ B باید دقیقاً برابر فشارِ رو به پایین بار باشه. ولی یه نکته مهم: اگه بار دقیقاً وسط تیر نباشه و بره نزدیکِ B، دیگه سهم A و B برابر نیست! برای همین به معادلهٔ سوم یعنی لنگر نیاز داریم.',
      narrationScriptEn:
        'Upward reactions VA + VB must balance the downward pull, but when the load shifts off-center, their individual shares differ.',
      audioPath: 'presentation/fac01-statics/f1_equilibrium/stage-05.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'force_equilibrium_2d', force1KN: 60, angleDeg: 90, loadPosM: 3.0, haKN: 0, vaKN: 20, vbKN: 20, focusMode: 'fy' },
    },
    {
      id: 'stage-06',
      index: 6,
      titleFa: 'معادلهٔ سوم: تعادل گشتاور (ΣMA = 0)؛ کلید طلایی حل!',
      titleEn: 'Equation 3: Moment Balance (ΣMA = 0)',
      analogyFa:
        'اگر محور لنگرگیری را دقیقاً روی مفصل A بگذاری، بازوی نیروهای HA و VA صفر می‌شود و خودبه‌خود از معادله حذف می‌شوند! تنها مجهول باقی‌مانده VB است که فوری به دست می‌آید.',
      analogyEn:
        'Taking moments right about pin A gives HA and VA zero lever arm, eliminating them instantly so you solve directly for VB!',
      formulaLatex: '\\sum M_A = 0 \\;\\implies\\; V_B \\cdot L - (F_1\\sin\\theta)\\cdot x_1 = 0 \\;\\implies\\; V_B = \\frac{F_{1y}\\,x_1}{L}',
      formulaCaptionFa: 'قرارداد علامت استاندارد: چرخش پادساعتگرد (+) و چرخش ساعتگرد (−)',
      formulaCaptionEn: 'Standard convention: counter-clockwise moment is positive (+), clockwise is negative (−)',
      takeawayFa: 'هرچه بار به تکیه‌گاه B نزدیک‌تر شود (x₁ بیشتر شود)، سهم VB بزرگ‌تر و سهم VA کوچک‌تر می‌شود.',
      takeawayEn: 'Moving load position x₁ closer to B shifts a proportionally larger share onto VB.',
      commonTrapFa: 'دام رایج: اشتباه گذاشتن جهت ساعتگرد و پادساعتگرد یا ضرب کردن نیرو در فاصلهٔ غیرعمودی.',
      commonTrapEn: 'Common trap: Mixing up clockwise vs CCW signs or multiplying by a non-perpendicular distance.',
      narrationCueFa: 'روایت مرحله ۶: انتخاب هوشمند نقطهٔ لنگرگیری روی مفصل A برای حذف دو مجهول.',
      narrationCueEn: 'Stage 6 narration: Taking moments about pin A to isolate VB immediately.',
      narrationScriptFa:
        'حالا ترفند طلایی تمام مهندس‌ها رو ببین! همیشه نقطهٔ لنگرگیری رو بذار روی تکیه‌گاهی که بیشترین مجهول رو داره، یعنی مفصل A. این‌طوری بازوی HA و VA صفر می‌شه و می‌پرن بیرون! فقط VB می‌مونه که خیلی تمیز با یه تقسیم ساده به دست میاد. هرچی بار بره سمت B، سهم VB بیشتر می‌شه.',
      narrationScriptEn:
        'Summing moments about pin A knocks out both HA and VA automatically, giving VB in one clean division.',
      audioPath: 'presentation/fac01-statics/f1_equilibrium/stage-06.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'force_equilibrium_2d', force1KN: 80, angleDeg: 90, loadPosM: 3.0, haKN: 0, vaKN: 40, vbKN: 40, focusMode: 'moment' },
    },
    {
      id: 'stage-07',
      index: 7,
      titleFa: 'وقتی ΣF = 0 است اما جسم هنوز می‌چرخد!',
      titleEn: 'When ΣF = 0 Yet the Body Still Rotates!',
      analogyFa:
        'وقتی فرمان ماشین را با دو دست در دو جهت مخالف می‌چرخانی، مجموع نیروهای دستت صفر است (فرمان کنده نمی‌شود) اما فرمان می‌چرخد! در تیر هم اگر VA و VB جمعشان درست باشد ولی جایشان غلط باشد، لنگر نامتعادل می‌ماند.',
      analogyEn:
        'Turning a steering wheel pushes equally up on one side and down on the other: net force is zero, yet net moment spins the wheel.',
      formulaLatex: '\\sum F_x = 0,\\; \\sum F_y = 0, \\quad \\sum M_A \\neq 0 \\implies \\text{Unbalanced (Rotates)}',
      formulaCaptionFa: 'تعادل نیروها بدون تعادل گشتاور باعث چرخش (واژگونی) سازه می‌شود',
      formulaCaptionEn: 'Zero net force without zero net moment still produces rotational tipping',
      takeawayFa: 'در وضعیت فعلی شبیه‌ساز ببین: ΣFx = 0 و ΣFy = 0 است، اما ΣMA ≠ 0! دکمهٔ «تنظیم تعادل دقیق» را بزن تا چرخش قفل شود.',
      takeawayEn: 'Notice ΣFx = 0 and ΣFy = 0 right now, yet ΣMA ≠ 0—adjust VA and VB or click Auto-Balance to stop rotation.',
      commonTrapFa: 'دام رایج: چک کردن ΣFx و ΣFy و رها کردن ΣM؛ در طراحی دیوار حائل، کنترل واژگونی همان ΣM است!',
      commonTrapEn: 'Common trap: Stopping after ΣF checks—overturning stability of retaining walls depends on ΣM.',
      narrationCueFa: 'روایت مرحله ۷: مشاهدهٔ زندهٔ حالتی که نیروها متعادلند ولی لنگر باعث چرخش می‌شود.',
      narrationCueEn: 'Stage 7 narration: Seeing net moment cause rotation even when ΣF = 0.',
      narrationScriptFa:
        'یه آزمایش جالب تو شبیه‌ساز ببین! الان هم جمع نیروهای افقی صفره، هم جمع نیروهای عمودی صفره—بار ۸۰ تایی رو ۴۰ و ۴۰ تقسیم کردیم—ولی چون بار رفته نزدیکِ تکیه‌گاه B، هنوز لنگر نامتعادله و تیر می‌خواد بچرخه! پس هیچ‌وقت بدون صفر شدن لنگر نگو جسم در تعادله.',
      narrationScriptEn:
        'Even with ΣFx = 0 and ΣFy = 0, splitting an off-center 80 kN load 40/40 leaves an unbalanced moment that tips the beam.',
      audioPath: 'presentation/fac01-statics/f1_equilibrium/stage-07.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'force_equilibrium_2d', force1KN: 80, angleDeg: 90, loadPosM: 3.0, haKN: 0, vaKN: 40, vbKN: 40, focusMode: 'moment' },
    },
    {
      id: 'stage-08',
      index: 8,
      titleFa: 'برآیند غیرصفر و آزمون استقلال کنترل (ΣMB = 0)',
      titleEn: 'Resultant Check & Independent Verification (ΣMB = 0)',
      analogyFa:
        'مهندس حرفه‌ای بعد از محاسبهٔ VA و VB، یک بار هم حول نقطهٔ دیگر (مثلاً B) لنگر می‌گیرد. اگر ΣMB هم دقیقاً صفر شد، دیگر جای هیچ خطای محاسباتی باقی نمی‌ماند.',
      analogyEn:
        'After solving with ΣMA = 0 and ΣFy = 0, check moments about B as an independent audit—if ΣMB = 0 too, your reactions are verified.',
      formulaLatex: 'R = \\sqrt{(\\sum F_x)^2 + (\\sum F_y)^2} = 0, \\qquad \\sum M_B = 0',
      formulaCaptionFa: 'وقتی برآیند R و لنگر حول هر نقطهٔ دلخواه صفر شود، تعادل ۱۰۰٪ تأیید شده است',
      formulaCaptionEn: 'Zero resultant force plus zero moment about a second point confirms 100% accuracy',
      takeawayFa: 'برای بار ۸۰ kN در x = 3 m روی تیر ۴ متری: VB = 80×3/4 = 60 kN و VA = 20 kN — کنترل حول B: 20×4 − 80×1 = 0 ✓',
      takeawayEn: 'Check: for 80 kN at 3 m on a 4 m span, VB = 60 kN, VA = 20 kN, and ΣMB = 20(4) − 80(1) = 0.',
      commonTrapFa: 'دام رایج: فکر کردن اینکه ΣMB = 0 یک معادلهٔ چهارم مستقل برای حل ۴ مجهول است! نه، فقط برای کنترل است.',
      commonTrapEn: 'Common trap: Thinking ΣMB = 0 gives a 4th independent equation in 2D—in planar statics only 3 equations are independent.',
      narrationCueFa: 'روایت مرحله ۸: راستی‌آزمایی مستقل واکنش‌ها با لنگرگیری حول تکیه‌گاه دوم.',
      narrationCueEn: 'Stage 8 narration: Double-checking solved reactions with ΣMB = 0.',
      narrationScriptFa:
        'یه عادت فوق‌العاده برای اینکه تو امتحان و کارگاه هیچ‌وقت سوتی ندی: وقتی با لنگر حول A جواب VB و بعد VA رو پیدا کردی، یه لحظه حول نقطهٔ B هم لنگر بگیر. ببین الان ۲۰ ضربدر ۴ می‌شه ۸۰ و ۸۰ ضربدر ۱ هم می‌شه ۸۰، پس دقیقاً صفره! فقط یادت باشه این معادله برای کنترله و معادلهٔ چهارم مستقل حساب نمی‌شه.',
      narrationScriptEn:
        'Verify your solved reactions by taking moments about B—if it vanishes too, your math is airtight.',
      audioPath: 'presentation/fac01-statics/f1_equilibrium/stage-08.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'force_equilibrium_2d', force1KN: 80, angleDeg: 90, loadPosM: 3.0, haKN: 0, vaKN: 20, vbKN: 60, focusMode: 'full_balance' },
    },
    {
      id: 'stage-09',
      index: 9,
      titleFa: 'از تعادل تکیه‌گاه‌ها تا تحلیل خرپا و خمش تیرها',
      titleEn: 'From Support Equilibrium to Trusses & Beam Bending',
      analogyFa:
        'یافتن واکنش‌های تکیه‌گاهی دقیقاً گامِ صفرِ تحلیل هر خرپا، قاب و تیر است. وقتی تعادل کل سازه را بستی، می‌توانی هر گره یا مقطع داخلی را ببری و نیروی داخل اعضا را پیدا کنی.',
      analogyEn:
        'Solving global support reactions is Step Zero of every truss, beam, and frame analysis—once the whole body is balanced, any cut piece is balanced too.',
      formulaLatex: '\\sum F_x = 0, \\quad \\sum F_y = 0, \\quad \\sum M_O = 0',
      formulaCaptionFa: 'هر زیربخشِ بریده‌شده از یک سازهٔ در تعادل نیز خودش در تعادل کامل است',
      formulaCaptionEn: 'Every free-body cut from a structure in equilibrium must also be in equilibrium',
      takeawayFa: 'در گام بعدی مسیر یادگیری (خرپاها و خمش تیرها) دقیقاً همین ۳ معادله را روی گره‌ها و مقاطع تیر اعمال می‌کنیم.',
      takeawayEn: 'Next in trusses and beam bending, you apply these exact three equations to joints and internal cuts.',
      commonTrapFa: 'دام رایج: شروع به تحلیل گره‌های خرپا یا رسم نمودار برش تیر قبل از کنترل درستی واکنش‌های تکیه‌گاهی.',
      commonTrapEn: 'Common trap: Jumping into member forces or shear diagrams before verifying global support reactions.',
      narrationCueFa: 'روایت مرحله ۹: جمع‌بندی و پل به تحلیل خرپاها و نمودارهای داخلی تیر.',
      narrationCueEn: 'Stage 9 narration: Bridging global equilibrium to trusses and internal beam forces.',
      narrationScriptFa:
        'دمت گرم! الان هر سه تا معادلهٔ تعادل صفحه‌ای رو نه فقط حفظ کردی، بلکه با دست خودت لمسش کردی. یادت باشه تو مهندسی سازه، اصل طلایی اینه: اگه کل یه سازه در تعادل باشه، هر تیکه‌ای که ازش ببری هم در تعادله. با همین کلید می‌ریم سراغ خرپاها و خمش تیرها!',
      narrationScriptEn:
        'Because every cut piece of a balanced structure is also in equilibrium, these three equations unlock trusses and beams next.',
      audioPath: 'presentation/fac01-statics/f1_equilibrium/stage-09.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'force_equilibrium_2d', force1KN: 70, angleDeg: 60, loadPosM: 2.5, haKN: 35, vaKN: 22.7, vbKN: 37.9, focusMode: 'full_balance' },
    },
  ],
};

// =============================================================================
// 4. TRUSSES (f1_trusses — 9 stages; cross-linked from f2_truss_analysis)
// =============================================================================

export const F1_TRUSSES_DECK: AutoPresentationDeck = {
  lessonId: 'f1_trusses',
  facultyId: 'fac01',
  simulatorKind: 'truss_joints',
  titleFa: 'خرپا از صفر؛ مثلث‌های شکست‌ناپذیر، کشش، فشار و اعضای صفر',
  titleEn: 'Trusses from Zero: Triangles, Tension, Compression & Zero-Force Members',
  subtitleFa: 'ارائهٔ خودکار تعاملی ۹ مرحله‌ای با شبیه‌ساز زندهٔ خرپای ۶گرهی، روش گره‌ها و تشخیص عضو صفرنیرو',
  subtitleEn: '9-stage interactive walkthrough with live 6-joint truss solver, tension/compression & zero-force member',
  stages: [
    {
      id: 'stage-01',
      index: 1,
      titleFa: 'چرا پل‌ها و سقف سوله‌ها پر از مثلث است؟',
      titleEn: 'Why Bridges & Roofs Are Built from Triangles',
      analogyFa:
        'اگر چهار نی را با سوزن به شکل مربع وصل کنی، با یک اشارهٔ انگشت کج می‌شود؛ اما یک مثلث بدون تغییر طول اضلاعش اصلاً تغییرشکل نمی‌دهد! خرپا یعنی چیدن هوشمند همین مثلث‌ها.',
      analogyEn:
        'Pin four straws into a square and it collapses sideways; pin three into a triangle and it locks rigid without bending. A truss chains triangles together.',
      formulaLatex: 'm + r = 2j \\quad (9 + 3 = 2\\times 6 = 12)',
      formulaCaptionFa: 'معیار معین بودن استاتیکی خرپای صفحه‌ای: m تعداد اعضا، r واکنش‌ها و j تعداد گره‌ها',
      formulaCaptionEn: 'Static determinacy check for planar trusses: m members + r reactions = 2j joints',
      takeawayFa: 'در خرپای شبیه‌ساز ما ۶ گره، ۹ عضو و ۳ واکنش داریم (9 + 3 = 12)؛ پس کاملاً معین و پایدار است.',
      takeawayEn: 'Our simulator truss has 6 joints, 9 members, and 3 reactions (9 + 3 = 12): stable and statically determinate.',
      commonTrapFa: 'دام رایج: فکر کردن اینکه m + r = 2j به‌تنهایی پایداری هندسی را تضمین می‌کند (چیدمان بد مثلث‌ها می‌تواند مکانیزم بسازد).',
      commonTrapEn: 'Common trap: Assuming m + r = 2j guarantees geometric stability—poor member layout can still form a mechanism.',
      narrationCueFa: 'روایت مرحله ۱: راز صلبیت مثلث و شرط معین بودن خرپا.',
      narrationCueEn: 'Stage 1 narration: Why triangles stay rigid and how m + r = 2j works.',
      narrationScriptFa:
        'تا حالا دقت کردی چرا اسکلت پل‌های فلزی، دکل‌های برق و سقف سوله‌ها همه‌شون از مثلث ساخته شدن؟ چون مثلث تنها شکل هندسیه که بدون خم شدنِ اضلاعش، اصلاً کج نمی‌شه! خرپا از همین جادوی مثلث استفاده می‌کنه تا با کمترین وزن فولاد، دهانه‌های خیلی بزرگ رو پوشش بده.',
      narrationScriptEn:
        'Triangles cannot rack sideways without stretching or crushing a bar, letting trusses span huge distances with minimal steel.',
      audioPath: 'presentation/fac01-statics/f1_trusses/stage-01.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'truss_joints', bottomLoadKN: 60, topCenterLoadKN: 0, trussHeightM: 2.5, focusJoint: 'all' },
    },
    {
      id: 'stage-02',
      index: 2,
      titleFa: 'فرض کلیدی عضو دو نیرویی؛ فقط کشش یا فشار خالص!',
      titleEn: 'Two-Force Members: Pure Tension or Pure Compression',
      analogyFa:
        'در خرپای ایده‌آل، همهٔ بارها فقط به گره‌های مفصلی وارد می‌شوند و وزن خود میله ناچیز است؛ پس هیچ میله‌ای خم نمی‌شود—یا مثل طناب کشیده می‌شود (کشش +) یا مثل ستون فشرده می‌شود (فشار −).',
      analogyEn:
        'Because ideal truss loads act only at pinned joints, bars never bend—each carries pure axial tension (+) or compression (−).',
      formulaLatex: 'N > 0 \\;(\\text{Tension}), \\qquad N < 0 \\;(\\text{Compression})',
      formulaCaptionFa: 'نیروی کششی (آبی) از گره بیرون می‌کشد و نیروی فشاری (قرمز/نارنجی) به گره فشار می‌آورد',
      formulaCaptionEn: 'Tension pulls away from joints; compression pushes into joints',
      takeawayFa: 'در رنگ‌بندی شبیه‌ساز ببین: یال پایینی در کشش (+) و یال بالایی در فشار (−) کار می‌کند.',
      takeawayEn: 'Notice the truss chord behavior: bottom chord is in tension (+), top chord is in compression (−).',
      commonTrapFa: 'دام رایج: وارد کردن بار وسطِ طول یک میله در مدل خرپا؛ بار میان‌دهانه باعث خمش شده و دیگر عضو خرپایی خالص نیست.',
      commonTrapEn: 'Common trap: Placing loads mid-member—that induces bending, violating the pure truss assumption.',
      narrationCueFa: 'روایت مرحله ۲: چرا اعضای خرپا فقط نیروی محوری کششی یا فشاری دارند.',
      narrationCueEn: 'Stage 2 narration: Pure axial tension and compression in pinned truss members.',
      narrationScriptFa:
        'راز سادگیِ تحلیل خرپا تو یه فرض کلیدیه: تمام گره‌ها مفصلی‌ان و بارها فقط روی گره‌ها می‌شینن. نتیجه چیه؟ هیچ میله‌ای خم نمی‌شه! هر عضو یا داره کشیده می‌شه که با علامت مثبت و رنگ آبی نشونش می‌دیم، یا داره فشرده می‌شه که با علامت منفی و رنگ نارنجی می‌بینیش.',
      narrationScriptEn:
        'With loads applied only at pinned joints, every bar stays free of bending—carrying either pure tension or pure compression.',
      audioPath: 'presentation/fac01-statics/f1_trusses/stage-02.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'truss_joints', bottomLoadKN: 60, topCenterLoadKN: 0, trussHeightM: 2.5, focusJoint: 'all' },
    },
    {
      id: 'stage-03',
      index: 3,
      titleFa: 'گام اول تحلیل: یافتن واکنش‌های تکیه‌گاهی خرپا',
      titleEn: 'Step 1: Global Support Reactions of the Truss',
      analogyFa:
        'قبل از اینکه وارد گره‌ها بشوی، کل خرپا را مثل یک جعبهٔ صلب واحد ببین. با بار متقارن ۶۰ کیلونیوتن در وسط دهانه، هر تکیه‌گاه دقیقاً نصف بار (۳۰ کیلونیوتن) را تحمل می‌کند.',
      analogyEn:
        'Treat the entire truss as one rigid body first: a symmetric 60 kN midspan load produces 30 kN upward at both A and C.',
      formulaLatex: 'R_{Ax} = 0, \\qquad R_{Ay} = R_{Cy} = \\frac{P_B + P_E}{2}',
      formulaCaptionFa: 'تعادل کلی خرپا نقطهٔ شروع حل گرهٔ اول (تکیه‌گاه A) را آماده می‌کند',
      formulaCaptionEn: 'Global reactions unlock the first solvable joint at support A',
      takeawayFa: 'لغزندهٔ بار گرهٔ B را تغییر بده و ببین واکنش‌های RAy و RCy و همهٔ نیروهای اعضا هم‌زمان متناسب تغییر می‌کنند.',
      takeawayEn: 'Slide load PB and watch reactions RAy, RCy and all member forces scale proportionally.',
      commonTrapFa: 'دام رایج: شروع روش گره‌ها از یک گرهٔ میانی که ۳ یا ۴ عضو مجهول دارد و گیر کردن در معادلات!',
      commonTrapEn: 'Common trap: Starting Method of Joints at a middle joint with 3+ unknown members.',
      narrationCueFa: 'روایت مرحله ۳: محاسبهٔ واکنش‌های تکیه‌گاه‌های A و C پیش از رفتن به گره‌ها.',
      narrationCueEn: 'Stage 3 narration: Solving external reactions before entering individual joints.',
      narrationScriptFa:
        'همیشه اول از بیرون به کل خرپا نگاه کن و واکنش تکیه‌گاه‌ها رو دربیار. الان بار ۶۰ کیلونیوتن دقیقاً وسط خرپا رو گره B نشسته، پس مفصل A و غلطک C هرکدوم ۳۰ کیلونیوتن رو به بالا تحمل می‌کنن. حالا گره A فقط دو تا عضو مجهول داره و آمادهٔ حله!',
      narrationScriptEn:
        'Solve global reactions first: with 60 kN centered at B, supports A and C take 30 kN each, leaving only two unknowns at joint A.',
      audioPath: 'presentation/fac01-statics/f1_trusses/stage-03.wav',
      estimatedDurationSec: 19,
      preset: { kind: 'truss_joints', bottomLoadKN: 60, topCenterLoadKN: 0, trussHeightM: 2.5, focusJoint: 'A' },
    },
    {
      id: 'stage-04',
      index: 4,
      titleFa: 'روش گره‌ها در گرهٔ A؛ حل با فقط دو معادله!',
      titleEn: 'Method of Joints at Node A: Two Equations Only',
      analogyFa:
        'وقتی یک گره را جدا می‌کنی، همهٔ میله‌ها از یک نقطه رد می‌شوند؛ پس دیگر معادلهٔ لنگر لازم نیست! فقط ΣFy = 0 و ΣFx = 0 را می‌نویسی و دو عضو AD و AB فوری حل می‌شوند.',
      analogyEn:
        'All member lines at a joint are concurrent, so ΣFy = 0 and ΣFx = 0 alone solve both AD and AB right away.',
      formulaLatex: '\\sum F_y = 0 \\implies N_{AD} = -\\frac{R_{Ay}}{\\sin\\alpha}, \\qquad \\sum F_x = 0 \\implies N_{AB} = R_{Ay}\\cot\\alpha',
      formulaCaptionFa: 'عضو مایل AD تحت فشار (−) است و عضو افقی AB آن را در کشش (+) نگه می‌دارد',
      formulaCaptionEn: 'Sloped leg AD carries compression (−) while bottom chord AB pulls in tension (+)',
      takeawayFa: 'گرهٔ A در شبیه‌ساز برجسته شده است: واکنش رو به بالای RAy توسط مؤلفهٔ عمودی عضو فشاری AD خنثی می‌شود.',
      takeawayEn: 'At highlighted joint A, upward reaction RAy is balanced directly by the vertical component of compressed bar AD.',
      commonTrapFa: 'دام رایج: اشتباه گذاشتن جهت فرض کشش در گره؛ همیشه مجهول‌ها را «بیرون از گره (کشش)» فرض کن تا جواب منفی خودکار یعنی فشار!',
      commonTrapEn: 'Common trap: Guessing random arrow directions—always draw unknown members pulling away from the joint so negative means compression.',
      narrationCueFa: 'روایت مرحله ۴: حل گرهٔ تکیه‌گاهی A با ΣFy = 0 و ΣFx = 0.',
      narrationCueEn: 'Stage 4 narration: Solving joint A for members AD and AB.',
      narrationScriptFa:
        'بیا بریم داخل گره A! چون همهٔ نیروها از یک نقطه می‌گذرن، فقط دو تا معادله داریم: افقی و عمودی. از ΣFy شروع می‌کنیم: واکنش A به سمت بالاست، پس عضو مایل AD باید رو به پایین فشار بیاره—یعنی AD فشاریه! بعد از ΣFx می‌بینیم عضو پایینی AB داره می‌کشه تا گره نره سمت چپ؛ پس AB کششیه.',
      narrationScriptEn:
        'At joint A, ΣFy = 0 immediately proves sloped member AD is in compression, and ΣFx = 0 proves bottom chord AB is in tension.',
      audioPath: 'presentation/fac01-statics/f1_trusses/stage-04.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'truss_joints', bottomLoadKN: 60, topCenterLoadKN: 0, trussHeightM: 2.5, focusJoint: 'A' },
    },
    {
      id: 'stage-05',
      index: 5,
      titleFa: 'پیشروی به گرهٔ D؛ انتقال نیرو به یال بالایی و قطری',
      titleEn: 'Advancing to Joint D: Top Chord & Diagonal',
      analogyFa:
        'مثل حل جدول سودوکو: حالا که نیروی AD معلوم شد، گرهٔ D هم فقط دو مجهول (DB و DE) دارد! نیروی فشاری AD به گره D می‌رسد و به یال بالایی DE (فشار) و قطر DB (کشش) منتقل می‌شود.',
      analogyEn:
        'Like unlocking the next Sudoku cell, knowing AD leaves only DB and DE unknown at joint D.',
      formulaLatex: 'N_{DB} = +\\frac{R_{Ay}}{\\sin\\alpha}\\;(\\text{T}), \\qquad N_{DE} = -2\\,R_{Ay}\\cot\\alpha\\;(\\text{C})',
      formulaCaptionFa: 'یال بالایی DE بیشترین نیروی فشاری خرپا را تحمل می‌کند (دو برابر نیروی کششی AB)',
      formulaCaptionEn: 'Top chord DE carries the peak compression—twice the magnitude of AB',
      takeawayFa: 'چون یال بالایی DE در فشار زیاد است، در طراحی واقعی فولادی باید حتماً از نظر «کمانش» کنترل شود.',
      takeawayEn: 'Because top chord DE takes peak compression, real steel trusses check it carefully against buckling.',
      commonTrapFa: 'دام رایج: انتقال ندادن جهت واقعی عضو معلوم (AD) هنگام رفتن از گره A به گره D (فشار به هر دو گره فشار وارد می‌کند).',
      commonTrapEn: 'Common trap: Flipping a known compression force when moving to the opposite end of the bar.',
      narrationCueFa: 'روایت مرحله ۵: حل گرهٔ بالایی D و شناخت یال فشاری بحرانی.',
      narrationCueEn: 'Stage 5 narration: Advancing to joint D to find diagonal DB and top chord DE.',
      narrationScriptFa:
        'حالا که AD حل شد، می‌ریم سراغ گره D. عضو AD با فشار میاد تو گره D؛ برای اینکه گره تو راستای عمودی تعادل داشته باشه، قطرِ DB باید به سمت پایین بکشه، پس DB کششیه! و برای تعادل افقی، یال بالایی DE مجبوره فشار سنگینی رو تحمل کنه. تو طراحی واقعی، حواسمون خیلی به کمانش همین یال بالاییه.',
      narrationScriptEn:
        'Moving to joint D, compression from AD forces diagonal DB into tension and top chord DE into heavy compression.',
      audioPath: 'presentation/fac01-statics/f1_trusses/stage-05.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'truss_joints', bottomLoadKN: 60, topCenterLoadKN: 0, trussHeightM: 2.5, focusJoint: 'D' },
    },
    {
      id: 'stage-06',
      index: 6,
      titleFa: 'شکار اعضای صفرنیرو؛ قاعدهٔ طلایی گرهٔ Tشکل (گره E)',
      titleEn: 'Spotting Zero-Force Members: The T-Joint Rule at E',
      analogyFa:
        'به گرهٔ E در بالای وسط خرپا نگاه کن: دو میلهٔ DE و EF در یک خط افقی‌اند و میلهٔ عمودی BE به آن‌ها عمود شده. وقتی هیچ بار خارجی روی E نباشد، میلهٔ BE هیچ کاری در راستای عمودی ندارد؛ پس نیروی آن دقیقاً صفر است!',
      analogyEn:
        'At top center joint E, collinear chords DE and EF are horizontal while post BE meets them vertically. With no external load at E, ΣFy = 0 forces N_BE = 0 instantly!',
      formulaLatex: '\\text{Joint } E \\;(P_E = 0): \\quad \\sum F_y = 0 \\implies N_{BE} = 0, \\quad N_{DE} = N_{EF}',
      formulaCaptionFa: 'قانون عضو صفرنیرو: ۳ عضو در یک گره بدون بار خارجی که ۲ تای آن‌ها هم‌راستا باشند → عضو سوم صفر است',
      formulaCaptionEn: 'Zero-force rule: 3 bars at an unloaded joint with 2 collinear → the 3rd bar has zero force',
      takeawayFa: 'در شبیه‌ساز ببین عضو خط‌چین خاکستری BE برابر ۰٫۰ kN است—در کنکور و طراحی این قاعده ۵ دقیقه زمان می‌خرد!',
      takeawayEn: 'Look at dashed gray bar BE = 0.0 kN right now—spotting zero-force bars saves huge time on exams.',
      commonTrapFa: 'دام رایج: فکر کردن اینکه عضو صفرنیرو را باید از سازه حذف کرد! خیر—برای جلوگیری از کمانش یال فشاری و بارهای دیگر حیاتی است.',
      commonTrapEn: 'Common trap: Thinking zero-force members are useless and removable—they brace compression chords and handle alternate load cases.',
      narrationCueFa: 'روایت مرحله ۶: تشخیص فوری عضو صفرنیرو BE در گرهٔ E و علت حذف نکردن آن در واقعیت.',
      narrationCueEn: 'Stage 6 narration: Identifying zero-force member BE and why real trusses still keep it.',
      narrationScriptFa:
        'این یکی از معروف‌ترین نکات کنکوری و مهندسیه! به گره E بالا وسط نگاه کن: دو تا میلهٔ DE و EF تو یه خطِ صافن، و میلهٔ عمودی BE بهشون عمود شده. چون الان هیچ باری روی E نیست، اگه ΣFy بنویسی، نیروی BE دقیقاً می‌شه صفر! اما یادت باشه تو واقعیت حذفش نمی‌کنن، چون طول کمانشِ یال بالا رو نصف می‌کنه.',
      narrationScriptEn:
        'At unloaded T-joint E, vertical post BE has exactly zero force—yet real structures keep it to brace the top chord against buckling.',
      audioPath: 'presentation/fac01-statics/f1_trusses/stage-06.wav',
      estimatedDurationSec: 22,
      preset: { kind: 'truss_joints', bottomLoadKN: 60, topCenterLoadKN: 0, trussHeightM: 2.5, focusJoint: 'E' },
    },
    {
      id: 'stage-07',
      index: 7,
      titleFa: 'بیدار شدن عضو صفرنیرو با تغییر الگوی بارگذاری!',
      titleEn: 'Waking Up a Zero-Force Member Under New Loads',
      analogyFa:
        'عضو صفرنیرو مثل بازیکن ذخیره در فوتبال است: زیر بارِ فعلی استراحت می‌کند، اما به محض اینکه یک بار مستقیم روی گرهٔ E بنشیند، فوری وارد بازی می‌شود و دقیقاً همان بار را در فشار تحمل می‌کند.',
      analogyEn:
        'A zero-force member is on standby: place a vertical load PE directly on joint E, and post BE immediately wakes up with compression N_BE = −PE.',
      formulaLatex: 'P_E > 0 \\;\\implies\\; N_{BE} = -P_E \\;(\\text{Compression})',
      formulaCaptionFa: 'به محض وجود بار خارجی روی گرهٔ Tشکل، دیگر قانون عضو صفرنیرو برقرار نیست',
      formulaCaptionEn: 'As soon as an external load acts at the T-joint, the member is no longer zero-force',
      takeawayFa: 'لغزندهٔ بار بالایی PE را کم و زیاد کن و تبدیل شدن BE از خاکستری (صفر) به نارنجی (فشار) را زنده ببین!',
      takeawayEn: 'Adjust top load PE and watch bar BE flip live from zero-force (gray) to compression (orange).',
      commonTrapFa: 'دام رایج: برچسب زدن یک عضو به عنوان «همیشه صفرنیرو» بدون بررسی سایر ترکیب‌های بارگذاری (باد، برف، بار متحرک).',
      commonTrapEn: 'Common trap: Labeling a bar permanently zero-force without checking wind, snow, or moving-load cases.',
      narrationCueFa: 'روایت مرحله ۷: فعال شدن عضو BE با اعمال بار روی گرهٔ بالایی E.',
      narrationCueEn: 'Stage 7 narration: Watching member BE activate when top load PE is applied.',
      narrationScriptFa:
        'حالا ببین چرا گفتیم عضو صفرنیرو رو نباید حذف کرد! تو شبیه‌ساز یه بارِ ۲۰ کیلونیوتنی گذاشتیم روی گره E. درجا عضو BE از حالت خاکستریِ صفر بیدار شد و رفت زیر فشار منفی ۲۰ کیلونیوتن! پس «صفرنیرو بودن» فقط مالِ یک الگوی بارگذاریِ خاصه، نه همیشه.',
      narrationScriptEn:
        'Apply 20 kN at joint E and member BE immediately switches from zero-force to −20 kN compression—proving why it stays in the structure.',
      audioPath: 'presentation/fac01-statics/f1_trusses/stage-07.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'truss_joints', bottomLoadKN: 60, topCenterLoadKN: 20, trussHeightM: 2.5, focusJoint: 'E' },
    },
    {
      id: 'stage-08',
      index: 8,
      titleFa: 'روش مقاطع (ریتر) و اثر جادویی ارتفاع خرپا (H)',
      titleEn: 'Method of Sections & Why Truss Depth H Matters',
      analogyFa:
        'اگر فقط نیروی یک میله در وسط یک پل ۵۰ متری را بخواهی، لازم نیست از سر پل ۳۰ گره حل کنی! خرپا را از وسط ببر (حداکثر ۳ عضو) و لنگر بگیر. ضمناً هرچه ارتفاع H خرپا بیشتر باشد، بازوی اهرم بزرگ‌تر و نیروی یال‌ها کمتر می‌شود.',
      analogyEn:
        'Need just one middle bar? Slice through at most 3 members (Method of Sections) and take moments. Deeper trusses (larger H) give a larger lever arm and slash chord forces!',
      formulaLatex: '|N_{\\text{chord}}| = \\frac{M_{\\text{cut}}}{H} \\;\\propto\\; \\frac{1}{H}',
      formulaCaptionFa: 'نیروی یال‌های بالا و پایین با ارتفاع خرپا (H) نسبت معکوس دارد',
      formulaCaptionEn: 'Top and bottom chord forces are inversely proportional to truss depth H',
      takeawayFa: 'لغزندهٔ ارتفاع خرپا (H) را از ۱٫۵ تا ۴ متر تغییر بده و افت شدید نیروی یال‌های DE و AB را ببین!',
      takeawayEn: 'Increase truss height H from 1.5 m to 4.0 m and watch top/bottom chord forces drop dramatically.',
      commonTrapFa: 'دام رایج: بریدن بیش از ۳ عضو مجهول در یک مقطع ریتر که باعث می‌شود با ۳ معادلهٔ تعادل حل نشود.',
      commonTrapEn: 'Common trap: Cutting more than 3 unknown members in a single section cut.',
      narrationCueFa: 'روایت مرحله ۸: میانبر روش مقاطع ریتر و تأثیر مستقیم ارتفاع خرپا بر کاهش نیروها.',
      narrationCueEn: 'Stage 8 narration: Method of Sections shortcut and the 1/H depth effect.',
      narrationScriptFa:
        'یه نکتهٔ طراحی فوق‌العاده! لغزندهٔ «ارتفاع خرپا» یعنی H رو ببر بالا و عددِ نیروی یال بالا رو نگاه کن. هرچی خرپا عمیق‌تر و بلندتر می‌شه، نیروی یال‌های بالا و پایین شدیداً کم می‌شه—دقیقاً چون بازوی اهرم بین دو یال بزرگ‌تر شده! و برای پیدا کردن مستقیم همین نیروها، با روش مقاطع فقط کافیه ۳ تا عضو رو ببری و لنگر بگیری.',
      narrationScriptEn:
        'Slide truss depth H upward and watch chord forces drop like 1/H—Method of Sections reveals this directly via M/H.',
      audioPath: 'presentation/fac01-statics/f1_trusses/stage-08.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'truss_joints', bottomLoadKN: 60, topCenterLoadKN: 0, trussHeightM: 3.5, focusJoint: 'all' },
    },
    {
      id: 'stage-09',
      index: 9,
      titleFa: 'کنترل نهایی گرهٔ آخر (گره B) و پل به تحلیل سازه',
      titleEn: 'Closing Check at Joint B & Next Steps',
      analogyFa:
        'در پایان حل خرپا، همیشه یک گرهٔ آخر باقی می‌ماند که همهٔ اعضایش معلوم شده‌اند (اینجا گرهٔ B). اگر ΣFx = 0 و ΣFy = 0 در گرهٔ آخر خودبه‌خود برقرار شد، تحلیل کل خرپا بی‌خطا است.',
      analogyEn:
        'When every bar meeting the final joint B is already solved, checking ΣFy = 0 at B acts as an automatic proof of accuracy.',
      formulaLatex: '\\sum F_y\\big|_B = N_{DB}\\sin\\alpha + N_{FB}\\sin\\alpha + N_{BE} - P_B = 0',
      formulaCaptionFa: 'تقارن خرپا و بارگذاری نیز کار محاسبه را نصف می‌کند و کنترل خطا را آسان می‌سازد',
      formulaCaptionEn: 'Symmetry cuts calculation work in half and makes error checks effortless',
      takeawayFa: 'در تحلیل سازه (CE-200) از همین مفهوم برای خرپاهای نامعین و محاسبهٔ خیز گره‌ها با کار مجازی استفاده می‌کنیم.',
      takeawayEn: 'In Structural Analysis (CE-200), this exact foundation extends to indeterminate trusses and virtual-work deflections.',
      commonTrapFa: 'دام رایج: چک نکردن علامت کشش/فشار روی گرهٔ پایانی که سریع‌ترین راه کشف خطای محاسباتی است.',
      commonTrapEn: 'Common trap: Skipping the final-joint closure check that catches sign errors immediately.',
      narrationCueFa: 'روایت مرحله ۹: کنترل بستن نیروها در گرهٔ B و اتصال به درس تحلیل خرپا در دانشکده سازه.',
      narrationCueEn: 'Stage 9 narration: Final equilibrium check at joint B and bridge to Structural Analysis.',
      narrationScriptFa:
        'آفرین! آخرین مرحله همیشه مرحلهٔ کنترل مهندسیه: تو گره B که همهٔ اعضاش از چپ و راست حساب شدن، جمع نیروهای عمودی خودبه‌خود می‌شه صفر—یعنی همهٔ حساب‌کتاب‌ها دقیقه! از این به بعد چه تو درس استاتیک و چه تو تحلیل سازه، هر خرپایی ببینی فوری اعضای کششی، فشاری و صفرنیروش رو تشخیص می‌دی.',
      narrationScriptEn:
        'Closing the check at joint B verifies every member force in the truss—preparing you directly for Structural Analysis.',
      audioPath: 'presentation/fac01-statics/f1_trusses/stage-09.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'truss_joints', bottomLoadKN: 80, topCenterLoadKN: 0, trussHeightM: 2.5, focusJoint: 'B' },
    },
  ],
};

// =============================================================================
// 5. BEAM BENDING (f1_bending / ch08 — 9 stages; cross-linked from ch07 & f2_det_beams_nvm)
// =============================================================================

export const F1_BENDING_DECK: AutoPresentationDeck = {
  lessonId: 'f1_bending',
  facultyId: 'fac01',
  chapterId: 'ch08',
  simulatorKind: 'beam_bending',
  titleFa: 'خمش تیرها؛ از بارگذاری و نمودار V-M تا تنش σ = My/I و خیز',
  titleEn: 'Beam Bending: Loads, Shear V, Moment M, Flexural Stress & Deflection',
  subtitleFa: 'ارائهٔ خودکار تعاملی ۹ مرحله‌ای با شبیه‌ساز زندهٔ تیر ساده، نمودارهای V و M، خیز و تنش خمشی',
  subtitleEn: '9-stage interactive walkthrough with live simply supported beam, V(x), M(x), deflection & σ = My/I',
  stages: [
    {
      id: 'stage-01',
      index: 1,
      titleFa: 'تیر زیر بار چگونه خم می‌شود؟ (فشار بالا، کشش پایین)',
      titleEn: 'How a Beam Bends: Compression on Top, Tension Below',
      analogyFa:
        'یک خط‌کش پلاستیکی را روی دو کتاب بگذار و وسطش را به پایین فشار بده: سطح بالای خط‌کش جمع و فشرده می‌شود (فشار)، سطح پایینش کش می‌آید (کشش) و یک خطِ وسط اصلاً تغییر طول نمی‌دهد (تار خنثی).',
      analogyEn:
        'Press down on the middle of a ruler resting across two books: top fibers squeeze together (compression), bottom fibers stretch (tension), and the middle line stays unstressed (neutral axis).',
      formulaLatex: '\\sigma = -\\frac{M\\,y}{I} \\qquad (\\sigma_{\\max} = \\frac{M_{\\max}\\,c}{I})',
      formulaCaptionFa: 'در خمش مثبت (لبخندی): بالای تار خنثی فشاری و پایین تار خنثی کششی است',
      formulaCaptionEn: 'In positive sagging bending: compression above the neutral axis, tension below it',
      takeawayFa: 'دلیل قرار دادن میلگرد فولادی در پایینِ وسط تیر بتنی همین است: بتن در کشش ضعیف است و پایین تیر کشیده می‌شود!',
      takeawayEn: 'That is why reinforced concrete beams place main steel rebar near the bottom at midspan—to carry bending tension.',
      commonTrapFa: 'دام رایج: فکر کردن اینکه کل مقطع تیر زیر یک تنش یکنواخت است؛ تنش خمشی در تار خنثی صفر و در لبه‌های بالا و پایین بیشینه است.',
      commonTrapEn: 'Common trap: Treating bending stress as uniform—it is zero at the neutral axis and peaks at the outer fibers.',
      narrationCueFa: 'روایت مرحله ۱: درک شهودی فشار در بالای تیر، کشش در پایین و تار خنثی.',
      narrationCueEn: 'Stage 1 narration: Visualizing top compression, bottom tension, and the neutral axis.',
      narrationScriptFa:
        'یه خط‌کش رو تصور کن که دو سرش روی دو تا تکیه‌گاهه و از وسط بهش فشار میاری. وقتی خط‌کش مثل یه لبخند به پایین خم می‌شه، بالای مقطع داره فشرده می‌شه و پایینش داره کش میاد؛ دقیقاً وسطش هم یه خطِ آرومه که نه کش میاد نه فشرده می‌شه—بهش می‌گیم «تار خنثی»! همین دلیل اصلیه که تو تیر بتنی، میلگردها رو پایینِ وسط دهانه می‌ذارن.',
      narrationScriptEn:
        'When a simply supported beam sags like a smile, top fibers compress, bottom fibers stretch, and the neutral axis carries zero stress.',
      audioPath: 'presentation/fac01-statics/f1_bending/stage-01.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'beam_bending', pointLoadKN: 24, loadPosM: 3.0, udlKNm: 0, sectionHeightMm: 300, focusDiagram: 'beam' },
    },
    {
      id: 'stage-02',
      index: 2,
      titleFa: 'گام اول تحلیل تیر: واکنش‌های تکیه‌گاه زیر بار متمرکز و گسترده',
      titleEn: 'Step 1: Support Reactions for Point & Distributed Loads',
      analogyFa:
        'بار گسترده (مثل وزن خود تیر یا سقف روی آن) معادل یک بار کلِ w·L در وسط دهانه عمل می‌کند، و بار متمرکز P سهمش را به نسبتِ معکوس فاصله بین دو تکیه‌گاه تقسیم می‌کند.',
      analogyEn:
        'A uniform load w shares wL/2 equally to each support, while a point load P splits inversely by distance: RA = P(L−a)/L.',
      formulaLatex: 'R_A = \\frac{P(L - a)}{L} + \\frac{wL}{2}, \\qquad R_B = \\frac{P\\,a}{L} + \\frac{wL}{2}',
      formulaCaptionFa: 'در تیر ۶ متری با P = 12 kN در وسط و w = 0، هر واکنش دقیقاً ۶ کیلونیوتن است',
      formulaCaptionEn: 'Benchmark check: L = 6 m, P = 12 kN at midspan (w = 0) gives RA = RB = 6 kN',
      takeawayFa: 'در شبیه‌ساز محل بار متمرکز (a) را جابه‌جا کن و تغییر لحظه‌ای واکنش‌های RA و RB را ببین.',
      takeawayEn: 'Slide load position a along the 6 m span to watch RA and RB rebalance live.',
      commonTrapFa: 'دام رایج: اشتباه گذاشتن a به‌جای (L − a) در فرمول RA؛ هرچه بار به A نزدیک‌تر باشد، RA بزرگ‌تر است.',
      commonTrapEn: 'Common trap: Swapping a and (L − a) in RA—the closer P gets to A, the larger RA becomes.',
      narrationCueFa: 'روایت مرحله ۲: محاسبهٔ واکنش‌های تکیه‌گاهی تیر زیر ترکیب بار متمرکز و گسترده.',
      narrationCueEn: 'Stage 2 narration: Computing support reactions for combined point and uniform loads.',
      narrationScriptFa:
        'قبل از کشیدن نمودارهای داخلی، مثل همیشه اول واکنش‌های تکیه‌گاه A و B رو حساب می‌کنیم. بار گسترده چون یکنواخته نصف‌نصف بین دو تکیه‌گاه تقسیم می‌شه؛ اما بار متمرکز هرچی به یه تکیه‌گاه نزدیک‌تر باشه، سهم بزرگ‌تری رو دوش اون تکیه‌گاه می‌ندازه. مثلاً با تیر ۶ متری و بار ۱۲ تایی وسط، هر واکنش می‌شه ۶ کیلونیوتن.',
      narrationScriptEn:
        'Uniform load splits evenly between A and B, while point load P loads whichever support it sits closer to.',
      audioPath: 'presentation/fac01-statics/f1_bending/stage-02.wav',
      estimatedDurationSec: 20,
      preset: { kind: 'beam_bending', pointLoadKN: 12, loadPosM: 3.0, udlKNm: 0, sectionHeightMm: 300, focusDiagram: 'beam' },
    },
    {
      id: 'stage-03',
      index: 3,
      titleFa: 'نمودار نیروی برشی V(x)؛ جهش ناگهانی زیر بار متمرکز',
      titleEn: 'Shear Force Diagram V(x): Jumps & Slopes',
      analogyFa:
        'نیروی برشی مثل قیچی است که می‌خواهد مقطع تیر را عمودی ببرد. وقتی از چپ تیر راه می‌افتی، با RA بالا می‌روی، زیر بار گسترده با شیب −w پایین می‌آیی و درست زیر بار متمرکز P یک پله به اندازهٔ P سقوط می‌کنی.',
      analogyEn:
        'Walk left-to-right across the beam: jump up by RA, descend linearly with slope −w under uniform load, and drop sharply by P right at the point load.',
      formulaLatex: '\\frac{dV}{dx} = -w(x), \\qquad \\Delta V\\big|_{x=a} = -P',
      formulaCaptionFa: 'شیب نمودار برش برابر منفی بار گسترده است و زیر هر بار متمرکز جهش قائم داریم',
      formulaCaptionEn: 'Slope of V(x) equals −w(x); each point load creates a vertical step of −P',
      takeawayFa: 'نمودار برش (V) را ببین: در تکیه‌گاه‌ها بیشترین برش را داریم و در محل تغییر علامت برش (V = 0)، لنگر اوج می‌گیرد!',
      takeawayEn: 'Look at the V(x) plot: shear peaks at supports and crosses zero right where bending moment hits its maximum.',
      commonTrapFa: 'دام رایج: بستن اشتباه نمودار برش در انتهای راست؛ همیشه در x = L مقدار V باید دقیقاً با RB به صفر برگردد.',
      commonTrapEn: 'Common trap: Failing to verify closure—at the right support x = L, adding RB must bring shear back to zero.',
      narrationCueFa: 'روایت مرحله ۳: خواندن نمودار نیروی برشی، شیب بار گسترده و جهش زیر بار متمرکز.',
      narrationCueEn: 'Stage 3 narration: Tracing shear force V(x), slope −w, and point-load jumps.',
      narrationScriptFa:
        'حالا به نمودار دوم یعنی نیروی برشی V نگاه کن! از چپ با واکنش RA می‌پریم بالا، بعد به خاطر بار گسترده آروم‌آروم با شیب منفی w میایم پایین، و درست زیر بار متمرکز P یه پلهٔ ناگهانی سقوط می‌کنیم. مهم‌ترین نقطهٔ این نمودار کجاست؟ دقیقاً جایی که برش از خط صفر رد می‌شه!',
      narrationScriptEn:
        'Trace V(x) left to right: up by RA, sloping down at −w, stepping down by P—and watch closely where it crosses zero.',
      audioPath: 'presentation/fac01-statics/f1_bending/stage-03.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'beam_bending', pointLoadKN: 24, loadPosM: 2.5, udlKNm: 6, sectionHeightMm: 300, focusDiagram: 'shear' },
    },
    {
      id: 'stage-04',
      index: 4,
      titleFa: 'نمودار لنگر خمشی M(x)؛ مساحت زیر نمودار برش!',
      titleEn: 'Bending Moment Diagram M(x): Area Under V(x)',
      analogyFa:
        'تغییر لنگر بین دو نقطه دقیقاً برابر «مساحت زیر نمودار برش» بین آن دو نقطه است! به همین دلیل، هرجا برش مثبت است لنگر صعودی است، و درست در نقطهٔ V = 0 لنگر به قلهٔ Mmax می‌رسد.',
      analogyEn:
        'Because dM/dx = V(x), bending moment climbs wherever shear is positive and reaches its peak Mmax right where shear crosses zero.',
      formulaLatex: '\\frac{dM}{dx} = V(x) \\;\\implies\\; M_{\\max} \\;\\text{at}\\; V(x) = 0',
      formulaCaptionFa: 'در تکیه‌گاه‌های ساده (مفصل و غلطک انتهایی)، لنگر خمشی دقیقاً صفر است: M(0) = M(L) = 0',
      formulaCaptionEn: 'At simple end supports (pin and roller), bending moment is strictly zero: M(0) = M(L) = 0',
      takeawayFa: 'فرمول‌های طلایی تیر ساده: برای بار متمرکز وسط Mmax = PL/4 و برای بار گسترده Mmax = wL²/8.',
      takeawayEn: 'Benchmark formulas: Mmax = PL/4 for midspan point load, and Mmax = wL²/8 for uniform load.',
      commonTrapFa: 'دام رایج: کشیدن نمودار لنگر به صورت خط صاف زیر بار گسترده! زیر بار گسترده V خطی است پس M حتماً سهمی (درجه ۲) است.',
      commonTrapEn: 'Common trap: Drawing a straight M(x) line under uniform load—linear V(x) integrates to a parabolic M(x).',
      narrationCueFa: 'روایت مرحله ۴: رابطهٔ مشتق/انتگرالی V و M و فرمول‌های مرجع PL/4 و wL²/8.',
      narrationCueEn: 'Stage 4 narration: Why M(x) is the area under V(x) and peaks at V = 0.',
      narrationScriptFa:
        'اینجا مشتق و انتگرال که قبلاً خوندیم زنده می‌شن! شیبِ نمودار لنگر دقیقاً همون نیروی برشیه. پس هرجا برش مثبته، لنگر می‌ره بالا؛ هرجا برش صفر می‌شه، لنگر می‌رسه به قلهٔ Mmax؛ و وقتی برش منفی می‌شه، لنگر برمی‌گرده پایین تا تو تکیه‌گاهِ انتهایی دقیقاً صفر بشه. دو تا عدد طلایی رو یادت نگه دار: PL چهارم و wL دو هشتم!',
      narrationScriptEn:
        'Because dM/dx = V, bending moment peaks right where shear vanishes—giving PL/4 for midspan load and wL²/8 for uniform load.',
      audioPath: 'presentation/fac01-statics/f1_bending/stage-04.wav',
      estimatedDurationSec: 22,
      preset: { kind: 'beam_bending', pointLoadKN: 0, loadPosM: 3.0, udlKNm: 10, sectionHeightMm: 300, focusDiagram: 'moment' },
    },
    {
      id: 'stage-05',
      index: 5,
      titleFa: 'برهم‌نهی بارها؛ ترکیب بار متمرکز و بار گسترده',
      titleEn: 'Superposition: Combining Point & Distributed Loads',
      analogyFa:
        'در رفتار خطی الاستیک، لازم نیست هر بار پیچیده‌ای را از صفر حل کنی: اثر بار متمرکز (نمودار مثلثی) و اثر بار گسترده (نمودار سهمی‌شکل) را جداگانه حساب کن و خیلی ساده با هم جمع بزن!',
      analogyEn:
        'In linear elastic beams, responses simply add: total moment is the triangular moment from P plus the parabolic moment from w.',
      formulaLatex: 'M_{\\text{total}}(x) = M_P(x) + M_w(x), \\qquad M_{\\text{mid}} = \\frac{PL}{4} + \\frac{wL^2}{8}',
      formulaCaptionFa: 'اصل برهم‌نهی (Superposition) در صورت تغییرشکل کوچک و رفتار خطی مصالح کاملاً دقیق است',
      formulaCaptionEn: 'Superposition is exact for linear elastic materials under small deflections',
      takeawayFa: 'در شبیه‌ساز هم P و هم w را غیرصفر بگذار و ببین نمودار M ترکیبِ سهمی با شکستگیِ تیز زیر بار P می‌شود.',
      takeawayEn: 'Set both P > 0 and w > 0 to see the curved parabola develop a sharp peak right under P.',
      commonTrapFa: 'دام رایج: جمع زدنِ Mmax دو بارِ نامتقارن وقتی محل بیشینه‌شان یکی نیست! فقط می‌توانی در یک نقطهٔ x یکسان جمع بزنی.',
      commonTrapEn: 'Common trap: Adding peak moments that occur at different x locations—superposition adds values at the same x.',
      narrationCueFa: 'روایت مرحله ۵: جمع‌بندی خطی اثر بارهای مختلف با اصل برهم‌نهی.',
      narrationCueEn: 'Stage 5 narration: Combining point and uniform load diagrams via superposition.',
      narrationScriptFa:
        'توی ساختمون واقعی، یه تیر هم وزنِ سقفِ روش (بار گسترده) رو تحمل می‌کنه، هم ممکنه یه تیر فرعی وسطش بشینه (بار متمرکز). به لطف «اصل برهم‌نهی»، کافیه لنگرِ مثلثیِ بار متمرکز رو با لنگرِ سهمیِ بار گسترده جمع بزنی! فقط یادت باشه جمع کردن دو تا ماکزیمم وقتی درسته که هر دو تو یک نقطهٔ x اتفاق بیفتن.',
      narrationScriptEn:
        'Linear superposition lets you sum point-load and uniform-load effects at any cross-section x.',
      audioPath: 'presentation/fac01-statics/f1_bending/stage-05.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'beam_bending', pointLoadKN: 24, loadPosM: 3.0, udlKNm: 8, sectionHeightMm: 300, focusDiagram: 'moment' },
    },
    {
      id: 'stage-06',
      index: 6,
      titleFa: 'فرمول خمش σ = My/I؛ چگونه لنگر به تنش تبدیل می‌شود؟',
      titleEn: 'Flexure Formula σ = My/I: From Moment to Stress',
      analogyFa:
        'تنش خمشی مثل یک مثلث دوطرفه روی ارتفاع مقطع است: در وسط (تار خنثی، y = 0) تنش صفر است و هرچه به لبهٔ بالا یا پایین دورتر شوی (y = c = h/2)، تنش خطی بزرگ‌تر می‌شود تا به σmax برسد.',
      analogyEn:
        'Bending stress varies linearly across the depth: zero at the neutral axis (y = 0) and peaking at top and bottom outer fibers (y = ±c).',
      formulaLatex: '\\sigma_{\\max} = \\frac{M_{\\max}\\,c}{I} = \\frac{M_{\\max}}{S}, \\qquad S = \\frac{I}{c} = \\frac{b\\,h^2}{6}',
      formulaCaptionFa: 'S مدول مقطع (Section Modulus) است؛ هرچه S بزرگ‌تر باشد، تنش خمشی کمتر می‌شود',
      formulaCaptionEn: 'S = I/c is the section modulus—larger S directly reduces peak flexural stress',
      takeawayFa: 'تنش خمشی σmax را در خروجی شبیه‌ساز ببین و با واحد MPa (= N/mm²) بسنج.',
      takeawayEn: 'Check the live σmax readout in MPa and compare it against material yield strength.',
      commonTrapFa: 'دام رایج: خطای تبدیل واحد در σ = Mc/I! یادت باشد 1 kN·m = 10⁶ N·mm تا جواب مستقیماً بر حسب MPa درآید.',
      commonTrapEn: 'Common trap: Unit conversion mistakes—multiply M in kN·m by 10⁶ to get N·mm before dividing by S in mm³.',
      narrationCueFa: 'روایت مرحله ۶: تبدیل لنگر به تنش خطی روی مقطع و دقت در واحدهای SI.',
      narrationCueEn: 'Stage 6 narration: Linear stress profile across beam depth and SI unit care.',
      narrationScriptFa:
        'حالا سؤال اصلی طراحی: آیا این تیر زیر این لنگر می‌شکنه یا سالم می‌مونه؟ جوابش تو فرمول مشهور σ مساوی M ضربدر y تقسیم بر I هست! تو تار خنثی تنش صفره و تو لبه‌های بالا و پایین به بیشترین مقدارش می‌رسه. فقط یه هشدار مهم: موقع عددگذاری یادت نره لنگرِ کیلونیوتن‌متر رو ضربدر یک میلیون کنی تا تنش دقیق بر حسب مگاپاسکال دربیاد!',
      narrationScriptEn:
        'The flexure formula σ = Mc/I turns bending moment into peak fiber stress—remember 1 kN·m = 10⁶ N·mm for MPa.',
      audioPath: 'presentation/fac01-statics/f1_bending/stage-06.wav',
      estimatedDurationSec: 22,
      preset: { kind: 'beam_bending', pointLoadKN: 30, loadPosM: 3.0, udlKNm: 8, sectionHeightMm: 260, focusDiagram: 'stress' },
    },
    {
      id: 'stage-07',
      index: 7,
      titleFa: 'جادوی ارتفاع مقطع (h) و ممان اینرسی I = bh³/12',
      titleEn: 'The Magic of Beam Depth: I = bh³/12',
      analogyFa:
        'چرا تیرآهن را همیشه «ایستاده» (عمودی) می‌گذارند نه خوابیده؟ چون ارتفاع مقطع در ممان اینرسی به توانِ ۳ می‌رسد! دو برابر کردن ارتفاع تیر، سختی‌اش را ۸ برابر و تنش خمشی‌اش را ۴ برابر کاهش می‌دهد!',
      analogyEn:
        'Try bending a ruler flat versus on its edge! Because I = bh³/12 scales with depth cubed, doubling height makes a beam 8× stiffer and cuts stress by 4×.',
      formulaLatex: 'I = \\frac{b\\,h^3}{12} \\;\\implies\\; \\sigma_{\\max} \\propto \\frac{1}{h^2}, \\quad \\delta_{\\max} \\propto \\frac{1}{h^3}',
      formulaCaptionFa: 'افزایش ارتفاع h مؤثرترین و اقتصادی‌ترین راه کاهش هم‌زمان تنش و خیز تیر است',
      formulaCaptionEn: 'Increasing depth h is dramatically more effective than widening width b',
      takeawayFa: 'لغزندهٔ ارتفاع مقطع (h) را از ۲۰۰ به ۴۰۰ میلی‌متر ببر و سقوط ۴ برابری تنش و ۸ برابری خیز را زنده ببین!',
      takeawayEn: 'Double section height h from 200 mm to 400 mm and watch σ drop 4× and deflection drop 8×!',
      commonTrapFa: 'دام رایج: عریض کردن تیر (افزایش b) به‌جای افزایش ارتفاع (h) در خمش؛ عرض فقط اثر خطی دارد ولی ارتفاع توان ۲ و ۳ دارد!',
      commonTrapEn: 'Common trap: Adding width b instead of depth h—width improves stiffness linearly, while depth cubes it.',
      narrationCueFa: 'روایت مرحله ۷: چرا تیرها عمیق و Iشکل ساخته می‌شوند (اثر توان سوم ارتفاع h³).',
      narrationCueEn: 'Stage 7 narration: Why beams are tall (and I-shaped)—the cubic power of depth h³.',
      narrationScriptFa:
        'یه آزمایش باحال با لغزندهٔ «ارتفاع مقطع h» انجام بده! ارتفاع تیر رو از ۲۰۰ ببر روی ۴۰۰ میلی‌متر؛ ببین چی می‌شه: تنش خمشی یهو یک‌چهارم می‌شه و خیز تیر می‌شه یک‌هشتم! به همین خاطره که مهندس‌ها هیچ‌وقت تیرآهن رو خوابیده نمی‌ذارن و شکل I می‌سازن تا بیشترین مصالح رو دورترین جا از تار خنثی بچینن.',
      narrationScriptEn:
        'Double the height slider h from 200 to 400 mm: stress drops by 4× and deflection plunges by 8× because I scales with h³.',
      audioPath: 'presentation/fac01-statics/f1_bending/stage-07.wav',
      estimatedDurationSec: 22,
      preset: { kind: 'beam_bending', pointLoadKN: 30, loadPosM: 3.0, udlKNm: 8, sectionHeightMm: 400, focusDiagram: 'stress' },
    },
    {
      id: 'stage-08',
      index: 8,
      titleFa: 'خیز (تغییرشکل) تیرها و معادلهٔ منحنی الاستیک',
      titleEn: 'Beam Deflection & the Elastic Curve Equation',
      analogyFa:
        'تیر ممکن است اصلاً نشکند (تنش ایمن باشد)، اما آن‌قدر شکم بدهد که گچ سقف ترک بخورد یا آدم روی کف احساس لرزش کند! برای همین آیین‌نامه خیز را معمولاً به L/360 یا L/240 محدود می‌کند.',
      analogyEn:
        'A beam can be strong enough not to break yet still sag too much—cracking ceilings or feeling bouncy. Codes therefore cap service deflection (like L/360).',
      formulaLatex: 'EI\\,\\frac{d^2v}{dx^2} = M(x), \\qquad \\delta_{\\text{mid}} = \\frac{PL^3}{48EI} + \\frac{5wL^4}{384EI}',
      formulaCaptionFa: 'خیز به توان ۳ و ۴ طول دهانه (L³ و L⁴) حساس است؛ کمی بزرگ‌تر شدن دهانه، خیز را شدیداً بالا می‌برد',
      formulaCaptionEn: 'Deflection scales with L³ and L⁴—making long spans strongly governed by serviceability',
      takeawayFa: 'خط‌چین آبی خیز را زیر تیر ببین و عدد δmax را با حدِ متعارف L/360 (برای ۶ متر ≈ ۱۶٫۷ میلی‌متر) مقایسه کن.',
      takeawayEn: 'Compare live δmax (mm) against the classic L/360 service limit (~16.7 mm for a 6 m span).',
      commonTrapFa: 'دام رایج: طراحی تیر فقط بر اساس مقاومت (تنش) و فراموش کردن کنترل خیز در دهانه‌های بلند.',
      commonTrapEn: 'Common trap: Checking only strength (σ) and forgetting serviceability deflection limits on long spans.',
      narrationCueFa: 'روایت مرحله ۸: کنترل بهره‌برداری (خیز) و حساسیت شدید آن به طول دهانه L.',
      narrationCueEn: 'Stage 8 narration: Serviceability deflection control and sensitivity to span L.',
      narrationScriptFa:
        'یادت باشه در طراحی تیر دو تا امتحان داریم: اول «مقاومت» یعنی تیر نشکنه؛ دوم «بهره‌برداری» یعنی بیش از حد شکم نده! تو فرمول خیز نگاه کن: طول دهانه با توان ۳ و ۴ اومده! یعنی اگه دهانهٔ یه سقف بلند باشه، خیلی وقت‌ها قبل از اینکه تنش به خطر بیفته، خیزِ تیر طراحی رو کنترل می‌کنه.',
      narrationScriptEn:
        'Strength alone is not enough—long beams are often governed by deflection because δ grows with L³ and L⁴.',
      audioPath: 'presentation/fac01-statics/f1_bending/stage-08.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'beam_bending', pointLoadKN: 36, loadPosM: 3.0, udlKNm: 10, sectionHeightMm: 220, focusDiagram: 'deflection' },
    },
    {
      id: 'stage-09',
      index: 9,
      titleFa: 'چک‌لیست مهندس سازه برای طراحی کامل یک تیر',
      titleEn: 'Structural Engineer’s Complete Beam Checklist',
      analogyFa:
        'از امروز هر تیری جلوی تو گذاشتند، مسیرت کاملاً شفاف است: ۱) واکنش‌ها، ۲) نمودار برش V، ۳) نمودار لنگر M، ۴) تنش خمشی σ = Mc/I، و ۵) کنترل خیز δmax.',
      analogyEn:
        'Every beam design follows one unified five-step chain: Reactions → Shear V(x) → Moment M(x) → Flexural Stress σ = Mc/I → Deflection δmax.',
      formulaLatex: 'w(x) \\xrightarrow{\\int} V(x) \\xrightarrow{\\int} M(x) \\xrightarrow{M c / I} \\sigma_{\\max} \\;\\&\\; \\delta_{\\max}',
      formulaCaptionFa: 'کل زنجیرهٔ مقاومت مصالح و تحلیل سازه در همین یک خط خلاصه می‌شود',
      formulaCaptionEn: 'The complete beam mechanics workflow unified in one continuous chain',
      takeawayFa: 'برای تسلط بیشتر، فصل ۷ (۴۸ تیر و نمودار V-M) و درس تیرهای معین در دانشکده تحلیل سازه دقیقاً مکمل همین ارائه‌اند.',
      takeawayEn: 'Pair this presentation with Chapter 7 (V-M diagrams) and CE-200 Determinate Beams for full mastery.',
      commonTrapFa: 'دام رایج: پریدن مستقیم روی فرمول σ = Mc/I بدون اطمینان از محل واقعی Mmax و بدون کنترل واحدها.',
      commonTrapEn: 'Common trap: Plugging into σ = Mc/I without confirming the true Mmax location and consistent units.',
      narrationCueFa: 'روایت مرحله ۹: جمع‌بندی زنجیرهٔ ۵ مرحله‌ای تحلیل و طراحی تیرهای خمشی.',
      narrationCueEn: 'Stage 9 narration: Wrapping up the complete 5-step beam bending workflow.',
      narrationScriptFa:
        'تبریک می‌گم! الان دیگه کل نقشهٔ راه تحلیل تیر دستته: از بار می‌رسی به واکنش، از واکنش به نمودار برش، از مساحت برش به لنگر ماکزیمم، بعدش با Mc تقسیم بر I تنش رو چک می‌کنی و آخرش خیز تیر رو کنترل می‌کنی. با لغزنده‌های بالا می‌تونی هر حالتی رو تست کنی و مثل یه مهندس واقعی رفتار تیر رو حس کنی.',
      narrationScriptEn:
        'You now own the complete 5-step beam workflow from loads and reactions to V, M, flexural stress, and deflection.',
      audioPath: 'presentation/fac01-statics/f1_bending/stage-09.wav',
      estimatedDurationSec: 21,
      preset: { kind: 'beam_bending', pointLoadKN: 24, loadPosM: 3.0, udlKNm: 6, sectionHeightMm: 320, focusDiagram: 'beam' },
    },
  ],
};

export const EXTRA_AUTO_PRESENTATIONS: readonly AutoPresentationDeck[] = [
  F12_B1_LIMITS_DECK,
  F12_B4_INTEGRAL_DECK,
  F1_EQUILIBRIUM_DECK,
  F1_TRUSSES_DECK,
  F1_BENDING_DECK,
];
