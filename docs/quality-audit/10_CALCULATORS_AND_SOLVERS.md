# ممیزی ماشین‌حساب‌ها و حل‌گرهای مهندسی (Calculators & Solvers Audit)

«دانشگاه عمران» شامل **۲۸ ماشین‌حساب مهندسی SI** (در `CALCULATORS`)، تحلیلگر قاب و خرپای دوبعدی مبتنی بر اجزای محدود (`Frame2D` در `src/lib/structural/frame2d_engine.ts` با ۸ مدل پیش‌فرض در `FRAME_2D_PRESETS`) و ۴ مجموعه آزمایشگاه محاسباتی چندحالته در `src/lib/civil_calculators/` است.

---

## ۱. نتایج تست‌های خودکار، تحلیلی و مرورگر زنده (فاز ۸ — تکمیل عمیق)

### الف) پوشش زنده تمام ۲۸ ماشین‌حساب در مرورگر موبایل (`390×844`)
هر **۲۸ از ۲۸** مسیر `/calculators/<id>` در Headless Chromium روی عرض `390×844` به‌صورت زنده باز و بررسی شد:
- **سرریز افقی (`scrollWidth > innerWidth`):** **۰ مورد از ۲۸** (همگی `0px` سرریز)
- **نشت مقادیر خراب در DOM (`NaN` / `Infinity` / `undefined`):** **۰ مورد از ۲۸**
- **عنوان معنایی `<h1>`:** **۲۸ از ۲۸** دارای `<h1>` معتبر
- **خطای کنسول جاوااسکریپت:** **۰ خطا**

### ب) راستی‌آزمایی تحلیلی حل‌گر اجزای محدود `solveFrame2D`
1. **تمام ۸ مدل پیش‌فرض (`FRAME_2D_PRESETS`):** **`8/8`** با `ok: true` حل شدند (`portal_frame`, `warren_truss`, `gable_roof`, `continuous_beam`, `gerber_hinge_beam`, `cantilever_bracket`, `hydrostatic_wall`, `two_story_frame`).
2. **معیار تحلیلی ۱ — تیر طره‌ای (`Cantilever`):** $L=4\text{ m}$, $E=200\text{ GPa}$, $I=10{,}000\text{ cm}^4$ ($EI=20{,}000\text{ kN}\cdot\text{m}^2$) با بار متمرکز انتهایی $P=-10\text{ kN}$:
   - واکنش قائم: `ry_kN = 10.0000` (تحلیلی: $10\text{ kN}$ — خطا `0%`)
   - لنگر گیرداری: `rmz_kNm = 40.0000` (تحلیلی: $40\text{ kN}\cdot\text{m}$ — خطا `0%`)
   - خیز نوک تیر: `uy_mm = -10.666666666666666` (تحلیلی: $-\frac{PL^3}{3EI} = -10.666667\text{ mm}$ — دقت ۱۵ رقم اعشار)
   - دوران نوک تیر: `theta_mrad = -4.0000` (تحلیلی: $-\frac{PL^2}{2EI} = -4.0000\text{ mrad}$ — خطا `0%`)
3. **معیار تحلیلی ۲ — تیر دوسر ساده با بار گسترده یکنواخت (`Simply Supported UDL`):** $L=6\text{ m}$, $w=12\text{ kN/m}$, $EI=40{,}000\text{ kN}\cdot\text{m}^2$ با تکیه‌گاه `pin` + `roller_y`:
   - واکنش تکیه‌گاه‌ها: `R1_y = 36`, `R3_y = 36` (تحلیلی: $36\text{ kN}$، مانده تعادل `sumFyResidual_kN = 0`)
   - حداکثر لنگر وسط دهانه: `maxAbsM_kNm = 54.00000000000003` (تحلیلی: $\frac{wL^2}{8} = 54\text{ kN}\cdot\text{m}$)
   - خیز وسط دهانه: `mid_uy_mm = -5.062500000000002` (تحلیلی: $-\frac{5wL^4}{384EI} = -5.0625\text{ mm}$)
4. **مقاومت در برابر ورودی‌های مرزی و ناسازگار (`solveFrame2D`):**
   - سازه ناپایدار بدون تکیه‌گاه (`0 supports`): `ok: false` با پیام دقیق «تعداد واکنش‌های تکیه‌گاهی و فنری (0) کمتر از ۳ است؛ سازه از نظر خارجی ناپایدار است.»
   - عضو با طول صفر (`L = 0`): `ok: false` با پیام «طول عضو AB تقریباً صفر است.»
   - مدول الاستیسیته صفر (`E_GPa = 0`): `ok: false` با پیام «مشخصات مصالح/مقطع عضو AB باید مثبت باشد.»
   - ورودی `undefined`: در خط `592` فایل `frame2d_engine.ts` قبل از گارد ورودی، خطای `TypeError: Cannot read properties of undefined (reading 'analysisMode')` پرتاب می‌کند.

### پ) آزمون‌های خودکار و اعتبارسنجی ورودی‌های مرزی در آزمایشگاه‌های مهندسی
- سوئیت اختصاصی `npm run test:calculators`: **۹۹۰ از ۹۹۰ ادعا پاس**.
- بررسی تحلیلی `calcHighwayLab` (قوس افقی): `R_min = 437.445 m` با دقت کامل با فرمول AASHTO مطابقت دارد؛ ورودی‌های مرزی `V_kmh = 0` و `V_kmh = -80` هر دو با `ok: false` و پیام فارسی دقیق رد شدند.
- بررسی ورودی‌های مرزی `calcGeotechLab`: مقادیر نامعتبر `B_m = 0`، `FS = 0` و `phi_deg = 90` همگی با `ok: false` رد شدند.
- `parseCalcNumber`: ارقام فارسی ساده (`"۱۲۵۰.۵" -> 1250.5`)، اعداد منفی (`"-42.3" -> -42.3`)، صفر (`"0" -> 0`) و رشته‌های غیرعددی (`"abc"`, `"Infinity"`, `"NaN"`, `""` -> `NaN`) درست عمل می‌کنند.

---

## ۲. نقص‌های تاییدشده (`BUG-CALC-001` — P2)

### الف) خطای `NaN` برای اعداد دارای جداکننده هزارگان یا ممیز کاما/فارسی
آزمایش مستقیم `parseCalcNumber` در `src/lib/calculators/calc_input_utils.ts`:
- `parseCalcNumber("1,250.5") => NaN`
- `parseCalcNumber("۱٬۲۵۰٫۵") => NaN`
- `parseCalcNumber("12,5") => NaN`

کاربرانی که اعداد را از اکسل، جداول آیین‌نامه‌ای یا کیبورد فارسی (ممیز `٫` و جداکننده هزارگان `٬`) کپی می‌کنند با خطای ورودی مواجه می‌شوند.

### ب) بازگشت خروجی علمی جعلی با `ok: true` برای `mode` نامعتبر در ۴ آزمایشگاه
اجرای مستقیم هر ۴ تابع زیر با `mode = 'bogus_mode'` و شیء ورودی خالی، به جای برگرداندن خطا (`ok: false`)، در شاخه `else` نهایی افتاده و نتیجه مهندسی نامرتبط با `ok: true` برگرداند:
1. `calcHighwayLab('bogus_mode', {})` → برگرداندن تحلیل هزینه–فایده اقتصادی FHWA CBA (`ok: true`)!
2. `calcSurveyingLab('bogus_mode', {})` → برگرداندن مخرج مقیاس عکس هوایی `1 : 5143` (`ok: true`)!
3. `calcSpecialStructuresLab('bogus_mode', {})` → برگرداندن نیروی نصف‌النهاری لبه گنبد `70.5 kN/m` (`ok: true`)!
4. `calcGeotechLab('bogus_mode', {})` → برگرداندن ظرفیت باربری Prandtl–Vesic (`ok: true`)!

---

## ۳. سایر نکات فنی و معماری
- `solveFrame2D(undefined)` در خط `592` فایل `src/lib/structural/frame2d_engine.ts` فاقد گارد ورودی `null`/`undefined` است و `TypeError` پرتاب می‌کند.
- ذخیره خودکار `FRAME2D_AUTOSAVE_KEY` و `civil_uni_chopra_studio_v1` در بکاپ JSON (`BUG-DATA-003`) و پاکسازی خروج از حساب (`BUG-DATA-002`) لحاظ نشده است.
- کامپوننت `EngineeringCalculatorsView.tsx` به **۳٬۱۶۲ خط** رسیده است (`BUG-ARCH-001`) و بهتر است به ماژول‌های مجزا بر اساس دانشکده تفکیک شود.
