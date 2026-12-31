# گزارش ممیزی فاز صفر و طرح مهاجرت دانشکده استاتیک و مقاومت مصالح (CE-100 / fac01)

## وضعیت فعلی درس‌های مرحله‌ای

این گزارش سابقهٔ ممیزی اولیه را حفظ می‌کند. برای تغییر بعدی، [راهنمای دانشکده](../src/data/faculties/fac01/AGENTS.md) و [سرفصل جاری](../src/data/faculties/fac01/fac01_core_curriculum.ts) را ملاک قرار دهید. طبق سرفصل فعلی، ST-103 گشتاور و ST-104 تعادل است. شماره‌گذاری گزارش اولیه وضعیت پیش از اصلاح را نشان می‌دهد.

| درس | محتوای مستقل | استودیو |
| --- | --- | --- |
| ST-102 | [بردارها](../src/data/faculties/fac01/fac01_vector_lesson.ts) | تجزیه، جمع و تصویر نیرو |
| ST-103 | [گشتاور](../src/data/faculties/fac01/fac01_moment_lesson.ts) | وارینیون، زوج، انتقال بار و گشتاور فضایی |
| ST-105 | [خرپا](../src/data/faculties/fac01/fac01_truss_lesson.ts) | گره‌ها، مقاطع، کرمونا و بار متحرک |

هر سه درس از [قالب مرحله‌ای](../src/components/mechanics/study/GuidedCourse.tsx) و [آزمون ساختار مشترک](../src/data/faculties/fac01/guided_reading.test.ts) استفاده می‌کنند. درس‌های دینامیک که دادهٔ آن‌ها در همین پوشه است، در [علوم پایه](../src/data/faculties/fac14/AGENTS.md) نمایش داده می‌شوند.

## سابقهٔ ممیزی

> **تاریخ ممیزی:** ۲۰۲۶-۱۲-۱۷  
> **دامنه:** دانشکده `fac01` (`CE-100: استاتیک و مقاومت مصالح`) و تمام مسیرها، داده‌ها، کامپوننت‌ها، محاسبه‌گرها و انیمیشن‌های مرتبط در پروژه «دانشگاه عمران» (`Daneshgahe-Omran`).  
> **وضعیت Git در محیط اجرا:** مخزن `.git` در فضای کانتینر موجود نیست (فایل‌ها به‌صورت workspace مستقیم بارگذاری شده‌اند)؛ بنابراین هیچ عملیات Git مخربی انجام نشده و تمام تغییرات آینده به‌صورت فازبه‌فاز و قابل بازگشت طراحی می‌شوند.

---

## ۱. وضعیت پایه (Baseline) — نتایج واقعی اجرای آزمون‌ها

تمام ۶ لایه کنترل کیفیت پروژه (`npm run check`) و اجرای زنده مرورگر (Playwright Chromium روی `http://localhost:3000`) پیش از هر تغییری اجرا شد:

| بررسی | دستور | نتیجه واقعی |
|---|---|---|
| TypeScript Type-Check | `npm run typecheck` (`tsc --noEmit`) | **۰ خطا** |
| آزمون‌های واحد | `npm run test:unit` | **۲۵۵ / ۲۵۵ موفق** |
| آزمون محاسبه‌گرهای مهندسی | `npm run test:calculators` | **۹۹۰ / ۹۹۰ موفق** |
| آزمون محتوای ۱۶ فصل و ۱۶۴ ماژول | `npm run test:content` | **۳٬۳۱۳ / ۳٬۳۱۳ موفق** (۱۶۴ ماژول، ۳۴ مسئله حل‌شده، ۲۲ سوال آزمون) |
| آزمون رندر SSR نماها | `npm run test:ui` | **۸۳۸ / ۸۳۸ موفق** |
| آزمون اسکیما، لینک‌ها و منابع | `npm run test:schema` | **۳٬۵۶۰ / ۳٬۵۶۰ موفق** |
| کنسول مرورگر (`#faculty/fac01`, `#ch01`, `#faculty/fac01/f1_statics_basics`) | `playwright-cli console` | **۰ خطا، ۰ هشدار** |

> **جمع کل گاردهای خودکار فعال:** **۸٬۹۵۶ assertion سبز** که باید در تمام فازهای آینده بدون حذف یا تضعیف هیچ تستی حفظ یا ارتقا یابند.

---

## ۲. نقشه دارایی‌های فعلی CE-100 (~۳۰٬۲۸۷ خط کد و داده)

### الف) مسیرهای (Routes) پراکنده و موازی فعلی در `src/lib/hash_route.ts`
دانشکده `fac01` برخلاف دانشکده‌های جدیدتر (`fac02`..`fac13`) که زیر `#faculty/facXX/...` متمرکزند، در **۹ مسیر سطح‌بالای جداگانه** پخش شده است:
1. `#faculty/fac01` و `#faculty/fac01/<lessonId>` → `FacultiesPortalView.tsx` + `UniversityLessonView.tsx`
2. `#civil-intro` / `#prechapter` → `CivilIntroView.tsx` (۶۳۳ خط)
3. `#intro` → `MechanicsIntroView.tsx` (۱٬۰۱۷ خط)
4. `#chapters` → `ChaptersDirectoryView.tsx` (۲۴۶ خط — فهرست مجزای ۱۶ فصل سبک MecMovies)
5. `#ch01` .. `#ch16` → `ChapterStudioView.tsx` (۸۷۲ خط)
6. `#player/<chId>/<file>?idx=<n>` → `NativeModulePlayer.tsx` (۱٬۸۷۹ خط)
7. `#appendices` → `AppendicesReference.tsx` (۱٬۲۳۴ خط)
8. `#assignments` و `#solved` → `NativeAssignmentsView.tsx` (۸۶۸ خط) + `SolvedProblemsBank.tsx` (۶۶۲ خط)
9. `#advanced` → `AdvancedTopicsView.tsx` (۱٬۹۵۴ خط — شامل کمانش ستون‌ها و معیارهای شکست که در ۱۶ فصل اصلی نبودند)

### ب) بقایای شناسایی‌شده از کلون اولیه (MecMovies)
1. **نام بسته و کلیدهای ذخیره‌سازی:**
   - `package.json`: `"name": "mecmovies"`
   - کلیدهای `localStorage`: `mecmovies_completed_v1`, `mecmovies_saved_v1`, `mecmovies_lang_mode_v1`, `mecmovies_theme_v1`, `mecmovies_solved_bank_v1`, `mecmovies_exam_history_v1` و فایل خروجی `mecmovies-progress-YYYY-MM-DD.json`. *(مهاجرت بدون تخریب: پشتیبانی همزمان خواندن کلید قدیم + ذخیره با پیشوند دانشگاهی `daneshgahe_omran_*`)*
2. **داده و ساختار فصلی:**
   - `src/data/mecmovies.json` با ۱۶ فصل و ۱۶۴ آیتم `movies` (شامل یک ورودی تکراری مستند `ch12/m12_14_dup`) و ۴ آیتم `assignments`.
   - پوشه `public/assignments/` شامل ۵ فایل HTML استاتیک قدیمی (`index.html`, `calendar.html`, `checkpoints.html`, `exercises.html`, `finalexam.html`) که در `verify_schema_links.ts` چک می‌شوند.
3. **واژگان و الگوی رابط کاربری MecMovies:**
   - برچسب‌های `Try One` (`حل تمرین (Try One)`، `خودتان امتحان کنید (Try One)`، `فهرست تمرین‌ها و Try One`) در `ChapterStudioView.tsx`، `NativeModulePlayer.tsx`، `NativeAssignmentsView.tsx` و `translations_fa.ts`.
   - ناهماهنگی شدید ظاهری بین درس‌نامه‌های استاتیک (`UniversityLessonView` با پوسته روشن/تاریک یکپارچه دانشگاه) و فصل‌های مقاومت مصالح (`ChapterStudioView` با فیلترهای Try One/Checkpoint و جعبه سه‌بعدی سیاه `#07111A` در `Mechanics3DViewer.tsx` وسط صفحه روشن، به همراه متن انگلیسی خام `Load / Phase Intensity: 5%`).
4. **نبود زیرساخت مدرن دانشکده (`CoreCurriculum` و `Bibliography`):**
   - برخلاف `fac02`, `fac03`, `fac04`, `fac05`, `fac06`, `fac08`, `fac12` که هرکدام فایل `facXX_core_curriculum.ts` و `FACXX_BIBLIOGRAPHY` دارند، دانشکده `fac01` هنوز فاقد `fac01_core_curriculum.ts`، فاقد کتاب‌شناسی استاندارد ثبت‌شده در `UniversityLessonView` و فاقد هاب جامع دانشکده (`StaticsMechanicsCoreHub`) است.

---

## ۳. ممیزی علمی و آموزشی (استاتیک و مقاومت مصالح)

### الف) شکاف‌های علمی بخش استاتیک (`src/data/faculties/fac01/fac01_statics_lessons.ts`)
در حال حاضر استاتیک فقط **۷ درس** (`ST-101` تا `ST-107`، ۸۷۶ خط) دارد که در مقایسه با مراجع معیار دانشگاهی (Hibbeler *Statics*, Beer–Johnston *Vector Mechanics*, Meriam–Kraige, Pytel–Kiusalaas, Bedford–Fowler, MIT OCW 2.001/1.050) دارای کاستی‌های زیر است:

1. **خطای ترتیب پیش‌نیاز آموزشی:** در سایدبار و `university_faculties.ts`، درس `ST-103` (تعادل اجسام صلب) **پیش از** `ST-104` (گشتاور و زوج نیرو) قرار گرفته؛ در حالی که معادله تعادل $\sum M = 0$ مستقیماً به گشتاور و زوج نیرو وابسته است.
2. **ماژول‌های کاملاً غایب در استاتیک (بدون `hasLesson: true`):**
   - **ماژول ۰ تکمیلی (واحدها، تحلیل ابعادی، قرارداد علامت یکپارچه و نقشه مسیر استاتیک → مقاومت مصالح)** — فقط مقدمه‌ای کوتاه در `ST-101` دارد.
   - **بردارها و تعادل سه‌بعدی (3D Cartesian Vectors, Direction Cosines, Dot/Cross Product, 3D Equilibrium & Improper Constraints)** — در `ST-102` و `ST-103` صرفاً دوبعدی است.
   - **گشتاور حول محور و تقلیل دستگاه نیرو–زوج معادل (`u · (r × F)` و Wrench/Equivalent Systems)** — در `ST-104` پوشش داده نشده.
   - **ST-108 — بارهای گسترده، مرکز سطح، مرکز جرم و سطوح مرکب با حفره** — در `fac01` درس‌نامه ندارد (`f1_centroid` صرفاً به ضمائم قدیمی لینک می‌دهد).
   - **ST-109 — ممان دوم سطح (ممان اینرسی)، قضیه محورهای موازی، سطوح مرکب و محورهای اصلی مقدماتی** — درس‌نامه ندارد (`f1_inertia` فقط به ماشین‌حساب لینک می‌دهد).
   - **ST-110 — اصل کار مجازی و پایداری تعادل (Virtual Work & Energy Methods in Statics)** — کاملاً غایب.
   - **ST-111 — جمع‌بندی مهندسی، مسیر انتقال نیرو (Load Path) و مطالعه موردی سازه‌های واقعی** — کاملاً غایب.
   - **اصطکاک پیشرفته (گوه‌ها، پیچ‌های رزوه مربعی و تسمه $T_2 = T_1 e^{\mu\beta}$)** — در `ST-107` غایب است.
3. **کمبود تمرین و ارزیابی:** هر درس استاتیک فعلاً فقط **۱ تمرین** دارد (فاقد تمرین‌های ۳‌سطحی پایه/محاسباتی/چالشی و فاقد آزمونک مفهومی درون‌درسی).

### ب) ممیزی بخش مقاومت مصالح و هم‌پوشانی‌ها
| موضوع | محل‌های فعلی (تکرار/پراکندگی) | تصمیم معماری (ماتریس یکپارچه‌سازی) |
|---|---|---|
| مرکز سطح و ممان اینرسی | `f1_centroid`/`f1_inertia` + `ch16` (۶ ماژول) + `#appendices` (`AppendicesReference`) | **مرجع علمی اصلی (Canonical):** درس‌های `ST-108` و `ST-109` در استاتیک؛ **ابزار و جداول مرجع:** `#appendices` + `section_inertia`؛ در `ch16` لینک آموزشی روشن به `ST-108`/`ST-109` و حفظ سازگاری ماژول‌ها. |
| کمانش ستون‌ها و تئوری‌های شکست | جداشده در `#advanced` (`AdvancedTopicsView`) و لینک‌خورده زیر بخش «ج» در `fac01` | پیوند شفاف و یکپارچه در مسیر رسمی مقاومت مصالح `fac01` (به‌عنوان سرفصل‌های مستقل پس از بارگذاری مرکب و تبدیل تنش) بدون حذف `#advanced`. |
| پیش‌مقدمه و فصل ۰ | دو صفحه جداگانه `#civil-intro` و `#intro` خارج از ساختار واحد درس‌نامه | حفظ مسیر برای سازگاری، تبدیل به ورودی‌های هم‌هویت با راهنمای شروع سریع CE-100 بدون تکرار متن پایه. |
| چسبندگی بصری سایدبار | در نمای زنده (`p0-statics-lesson-desktop.png`) عدد ردیف به عنوان فارسی چسبیده (`01مبانی`) | اصلاح فاصله‌گذاری RTL (`gap-2` / `tabular-nums`) در `FacultySidebarNav`. |

---

## ۴. ممیزی انیمیشن‌ها، نمودارها و محاسبه‌گرها

1. **`StaticsLessonDiagram.tsx` (۲۶۵ خط):**
   - فقط ۷ SVG ایستا بدون تعامل و بدون پشتیبانی از `prefers-reduced-motion`.
   - **نقص کنتراست در تم تاریک:** مقادیر `fill="#0f172a"` و `fill="#334155"` به‌صورت ثابت روی زمینه `dark:bg-[#0B1722]` نوشته شده‌اند و در حالت شب ناخوانا می‌شوند.
   - نیازمند بازطراحی به نمودارهای تعاملی و انیمیشنی با اسلایدر پارامترهای فیزیکی (بردارها، گشتاور و بازوی عمودی، نمودار جسم آزاد و واکنش‌ها، خرپا با کشش/فشار و اعضای صفرنیرو، بار گسترده و مرکز سطح، ممان اینرسی، اصطکاک و آستانه لغزش، کار مجازی).
2. **`Mechanics3DViewer.tsx` (۴٬۳۶۲ خط) و `ChapterStudioView.tsx`:**
   - کادر سه‌بعدی در `ChapterStudioView` روی تم روشن همواره پس‌زمینه مشکی `#07111A` دارد و برچسب انگلیسی خام `Load / Phase Intensity` نمایش می‌دهد؛ باید با تم روشن/تاریک دانشگاه (هم‌تراز `SteelConnections3DLab`) و زبان فارسی/دوزبانه هماهنگ شود.
3. **`statics_calculator.ts` (۳۲۳ خط):**
   - موتور محاسباتی خالص و تمیز با ۴ حالت (`resultant`, `moment_couple`, `rigid_eq`, `friction`). باید با توابع خالص و تست‌شده برای **بردار و گشتاور سه‌بعدی ($r \times F$ و گشتاور حول محور)**، **مرکز سطح و ممان اینرسی مرکب (قضیه محورهای موازی)**، **کنترل معینی خرپا ($m+r$ در برابر $2j$)** و **کار مجازی** توسعه یابد.

---

## ۵. برنامه اجرایی فازبه‌فاز (فاز ۱ تا فاز ۷)

| فاز | هدف و محدوده دقیق | فایل‌های اصلی درگیر | معیار پذیرش و تست |
|---|---|---|---|
| **فاز ۱ — معماری اطلاعات و تجربه یادگیری** | تدوین `fac01_core_curriculum.ts` (سرفصل نهایی ۲مسیره: **مسیر الف: استاتیک ۱۱ ماژول ST-100..ST-110** + **مسیر ب: مقاومت مصالح یکپارچه**)، قرارداد یکسان علامت و نمادها، کتاب‌شناسی مرجع (`FAC01_BIBLIOGRAPHY`)، نقشه پیش‌نیازها | `src/data/faculties/fac01/fac01_core_curriculum.ts`, `src/data/university_faculties.ts`, `src/components/lesson/UniversityLessonView.tsx` | تعریف دقیق مرز استاتیک و مقاومت مصالح؛ اصلاح ترتیب گشتاور قبل از تعادل جسم صلب؛ پاس‌شدن `npm run check` |
| **فاز ۲ — یکپارچه‌سازی هویت و پوسته دانشگاه** | حذف واژگان کلون (`Try One` → «تمرین تعاملی مرحله‌ای»)، یکپارچه‌سازی بصری `ChapterStudioView` و `NativeModulePlayer` با Design System دانشگاه (تم روشن/تاریک، RTL، اصلاح فاصله شماره درس سایدبار `01 مبانی`)، مهاجرت امن کلیدهای `localStorage` با حفظ داده کاربران فعلی | `src/app/views/ChapterStudioView.tsx`, `src/components/views/NativeModulePlayer.tsx`, `src/components/views/NativeAssignmentsView.tsx`, `src/components/faculty/FacultySidebarNav.tsx`, `src/data/translations_fa.ts` | هیچ صفحه CE-100 ظاهر کلون نداشته باشد؛ صفر خطای کنسول و رگرسیون موبایل/دسکتاپ |
| **فاز ۳ — پاک‌سازی و سامان‌دهی محتوا** | تعریف نسخه مرجع (Canonical) برای مباحث هم‌پوشان (مرکز سطح/ممان اینرسی، مقدمه‌ها، کمانش/شکست)، ارجاع‌دهی آموزشی به‌جای تکرار متن، اصلاح لینک‌های متقابل استاتیک ↔ مقاومت مصالح، مستندسازی تصمیم‌های ادغام | `src/data/university_faculties.ts`, `src/lib/study_progress.ts`, `src/components/faculty/FacultiesPortalView.tsx`, `docs/FAC01_STATICS_MOM_AUDIT_AND_PLAN.md` | صفر لینک شکسته؛ `verify_schema_links` و `verify_all_16_chapters` صددرصد سبز |
| **فاز ۴ — بازنویسی و ارتقای علمی استاتیک** | ارتقای علمی ۷ درس موجود (افزودن 3D، گشتاور حول محور، معینی خرپا، گوه‌ها/پیچ‌ها/تسمه، تمرین‌های ۳سطحی و آزمونک مفهومی) + نگارش ۴ درس جدید (`ST-108` بار گسترده و مرکز سطح، `ST-109` ممان دوم سطح و محورهای موازی، `ST-110` کار مجازی، `ST-111` مسیر بار و مطالعه موردی) + توسعه موتور محاسباتی خالص `statics_calculator.ts` و آزمون واحد | `src/data/faculties/fac01/fac01_statics_lessons.ts`, `src/data/faculties/fac01/fac01_statics_advanced_lessons.ts`, `src/lib/mechanics/statics_calculator.ts`, `src/lib/mechanics/statics_calculator.test.ts` | انطباق مستند با Hibbeler, Beer–Johnston, Meriam–Kraige, Pytel–Kiusalaas, Bedford–Fowler؛ تست واحد عددی با جواب مرجع |
| **فاز ۵ — بازنویسی و تکمیل مقاومت مصالح** | پیوند صریح پیش‌نیازهای هر فصل مقاومت مصالح به درس متناظر در استاتیک (مثلاً خمش ↔ `ST-109`، دیاگرام برش/لنگر ↔ `ST-103`/`ST-108`)، افزودن قرارداد علامت واحد، فرضیات اعتبار و حدود کاربرد در `chapter_lessons_full.ts` و `chapters_rich.ts`، ادغام روان کمانش، شکست و روش‌های انرژی در مسیر یادگیری | `src/data/chapter_lessons_full.ts`, `src/data/chapters_rich.ts`, `src/components/views/ChapterStudyGuide.tsx` | تمام ۱۶ فصل + کمانش و شکست دارای پیوند استاتیک، فرضیات شفاف و `verify_all_16_chapters` سبز |
| **فاز ۶ — بازطراحی انیمیشن‌ها و ابزارهای تعاملی** | بازطراحی کامل `StaticsLessonDiagram.tsx` به نمایشگرهای تعاملی SVG با کنترل پارامتر، انیمیشن هدفمند، پشتیبانی کامل تم روشن/تاریک و `prefers-reduced-motion` + fallback ایستا؛ هماهنگ‌سازی تم روشن/تاریک و برچسب‌های فارسی `Mechanics3DViewer` | `src/components/mechanics/StaticsLessonDiagram.tsx`, `src/components/StaticsInteractiveLab.tsx`, `src/components/mechanics/Mechanics3DViewer.tsx` | خوانایی ۱۰۰٪ در Light و Dark؛ کارکرد لمسی روان در موبایل؛ کاهش بار پردازشی در `prefers-reduced-motion` |
| **فاز ۷ — کنترل کیفیت نهایی و انتشار** | اجرای کامل `npm run build` و `npm run check`، بررسی مرورگر واقعی در دسکتاپ (`1440×900`) و موبایل (`390×844`) در هر دو تم روشن و تاریک، بررسی RTL و KaTeX و رگرسیون سایر دانشکده‌ها | کل پروژه و مستندات `docs/` | تحقق تمام ۱۲ معیار پذیرش نهایی بدون خطای جدید |

---

## ۶. تصمیم‌های معماری کلیدی (شفاف‌سازی پیش از ورود به فاز ۱)

1. **حفظ سازگاری کامل مسیرها و پیشرفت کاربران:** مسیرهای `#ch01..#ch16`، `#player/...`، `#appendices`، `#assignments` و `#advanced` و داده‌های ذخیره کاربر در `localStorage` حفظ و به‌صورت شفاف پشتیبانی می‌شوند تا هیچ لینک یا رکوردی از دست نرود.
2. **حفظ ۳٬۳۱۳ گارد محتوایی ۱۶ فصل و ۱۶۴ ماژول:** در حین تبدیل ظاهر و اصطلاحات از الگوی MecMovies (`Try One`) به هویت «دانشگاه عمران»، ساختار داده `mecmovies.json` فقط تا جایی که تست‌های رسمی و مسیرهای موجود آسیب نبینند بازآرایی و لایه‌بندی می‌شود.
3. **مرز علمی شفاف دو درس در یک دانشکده:** در `CE-100`، «استاتیک» (مکانیک اجسام صلب، ۱۱ ماژول `ST-101`..`ST-111`) به‌عنوان پایه و پیش‌نیاز مستقیمِ «مقاومت مصالح» (مکانیک اجسام تغییرشکل‌پذیر، ۱۶ فصل + کمانش و معیارهای شکست) ارائه می‌شود بدون آنکه سرفصل‌ها در هم ادغام یا تکرار شوند.

---

## ۷. وضعیت نهایی اجرای فازهای ۱ تا ۷ (تکمیل‌شده)

| فاز | وضعیت | خلاصه خروجی‌های پیاده‌سازی و تأییدشده |
|---|---|---|
| **فاز ۱ تا ۵** | **تکمیل‌شده** | تدوین `fac01_core_curriculum.ts` (مسیر ۲بخشی استاتیک + مقاومت مصالح، قرارداد علامت، کتاب‌شناسی و واژه‌نامه)، حذف واژگان کلون `Try One`، یکپارچه‌سازی `StaticsMechanicsCoreHub`، نگارش کامل ۱۱ درس استاتیک (`ST-101` تا `ST-111`) همراه با `statics_calculator.ts` و آزمون‌های واحد، و افزودن `fac01_mom_validity.ts` برای هر ۱۶ فصل مقاومت مصالح |
| **فاز ۶ — انیمیشن‌ها و ابزارهای تعاملی** | **تکمیل‌شده** | جداسازی کامل منطق فیزیکی هر ۱۱ نمودار استاتیک در `src/lib/mechanics/statics_diagram_math.ts` (+۹ آزمون واحد)، ارتقای هر ۱۱ نمودار `StaticsLessonDiagram.tsx` به کنترل پارامتریک، پخش/توقف انیمیشن با احترام به `prefers-reduced-motion`، برچسب‌های فارسی/دوزبانه و کنتراست کامل Light/Dark؛ ارتقای `Mechanics3DViewer.tsx` و `TopicAnimationPlayer.tsx` به پیش‌فرض `prefers-reduced-motion`، توقف واقعی GPU در حالت Pause (on-demand)، `ResizeObserver`، `touchAction = 'none'` و آزادسازی کامل `renderLists` و DOM بوم |
| **فاز ۷ — کنترل کیفیت نهایی** | **تکمیل‌شده** | عبور کامل `npm run check` (جمعاً **۹٬۰۲۶ assertion موفق و ۰ خطا** شامل `325` آزمون واحد، `990` آزمون محاسبه‌گر، `3,313` آزمون ۱۶ فصل، `838` رندر SSR و `3,560` اسکیما/لینک)، بیلد موفق تولید (`vite build`) و بررسی بصری مرورگر Chromium روی دسکتاپ (`1440×900` Light/Dark) و موبایل (`390×844` بدون اسکرول افقی و با صفر خطای اجرایی اپلیکیشن) |

