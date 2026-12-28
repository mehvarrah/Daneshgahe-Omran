# ممیزی معماری، مرزهای لایه و نگهداری‌پذیری (Architecture Audit)

## ۱. سلامت مرزهای لایه‌ای (Automated Guards)
تمامی قوانین معماری تعریف‌شده در `AGENTS.md` و `src/contracts/architecture_boundaries.test.ts` در تست‌های خودکار سبز هستند:
- عدم وجود وابستگی چرخه‌ای بین `contracts/` → `platform/` → `data/` → `lib/` → `components/` → `app/`.
- رعایت قوانین تصاویر (`.webp`/`.avif`)، فونت خودمیزبان (`Vazirmatn-Variable.woff2`)، ممنوعیت `transition-all` و گاردهای WebGL.
- تفکیک تمیز ۱٬۱۰۲ فایل `src/` و ۸۳ فایل `backend/` همراه با ۱۵۸ فایل تست.

## ۲. بدهی‌های معماری تاییدشده (`BUG-ARCH-001` — P3 و ریشه‌های ساختاری)

### الف) تمرکز بیش‌ازحد در ۵ فایل غول‌پیکر (Monoliths)
| فایل | تعداد خطوط | ریسک مهندسی |
| --- | ---: | --- |
| `src/components/journey/journey.css` | **۵٬۹۸۰** | سیستم طراحی موازی جدا از شِل دانشگاه (`BUG-UI-002`) و تعارض بالای ادغام |
| `src/components/mechanics/Mechanics3DViewer.tsx` | **۴٬۰۹۶** | اختلاط ۸ صحنه سه‌بعدی، هندسه‌ها و UI در یک فایل واحد |
| `src/components/calculators/EngineeringCalculatorsView.tsx` | **۳٬۱۶۲** | تجمیع رابط ۲۸ ماشین‌حساب در یک کامپوننت |
| `src/components/lesson/UniversityLessonView.tsx` | **۳٬۱۴۸** | تجمیع حالت عادی، حالت مطالعه کتابی، یادداشت‌ها، تمرین‌ها و نوار ابزار |
| `src/index.css` | **۲٬۴۶۰** | حجم بالای قوانین سراسری CSS |

### ب) گسست پیکربندی بیلد پس از ریفکتور پوشه‌ها (`BUG-PERF-001`)
انتقال `arshad_1264_*.ts` و `journey_drills.ts` به زیرپوشه‌های جدید بدون به‌روزرسانی `vite.config.ts` و بدون وجود تست خودکار اندازه چانک باعث بازگشت بی‌صدای مگاچانک `1.90 MB` شد.

### پ) نبود رجیستری مرکزی ذخیره‌سازی (`BUG-DATA-001`, `BUG-DATA-002`, `BUG-DATA-003`)
پراکندگی کلیدهای `localStorage` در بیش از ۱۵ ماژول بدون ثبت در یک رجیستری مرکزی مستقیماً منجر به نشت یادداشت‌ها در خروج، پاکسازی ناقص حساب و بکاپ ناقص JSON شده است.

### ت) سایر موارد بهداشت کد و مستندات
- **کد مرده در `src/lib/journey/arshad_1264_engine.ts:530-532`:** تابع استفاده‌نشده `clearArshadDraft` که به جای `removeSafe()` رشته `"null"` می‌نویسد و توابع legacy ذخیره/خواندن.
- **عدم یکپارچگی در `src/components/soil-lab/scene.ts`:** استفاده از regex دستی به جای `detectSoftwareWebGL()` و نبود `webglcontextrestored`.
- **مستند منقضی `docs/architecture/ARCHITECTURE.md`:** هنوز تعداد دانشکده‌ها را **۱۳** و مسیر لودر را `src/lib/faculty_lessons_loader.ts` (مسیر واقعی: `src/lib/faculty/faculty_lessons_loader.ts` و **۱۴** دانشکده) ذکر کرده است.
