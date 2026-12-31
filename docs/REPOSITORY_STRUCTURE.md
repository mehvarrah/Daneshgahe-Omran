# نقشهٔ ساختار مخزن — دانشگاه عمران

راهنمای انسان و عامل تازه‌وارد: هر چیز کجاست و فایل تازه کجا باید برود.
قانون کلی: **هیچ پوشه‌ای انبار فایل‌های بی‌ربط نیست**؛ هر فایل در پوشهٔ موضوعی خودش است.

## ریشهٔ مخزن
فقط فایل‌های استاندارد پروژه: `package.json`، `vite.config.ts`، `tsconfig.json`، `index.html`، `server.ts`، `netlify.toml`، `docker-compose.yml`، `README.md`، `CONTRIBUTING.md`، `LICENSE` و راهنمای عامل‌ها (`AGENTS.md` و هم‌خانواده‌ها). فایل تازه‌ای در ریشه نگذار مگر ابزارها مجبورش کنند.

## src/
| پوشه | چیست |
|---|---|
| `src/app/` | پوستهٔ برنامه و مسیریابی؛ `layout/` هدر و ناوبری، `views/` صفحه‌های مسیر |
| `src/components/` | کامپوننت‌های React در پوشه‌های موضوعی؛ نقشهٔ کامل در `src/components/README.md` |
| `src/contracts/` | تایپ‌های مشترک بین لایه‌ها؛ فقط از خودش import می‌کند |
| `src/platform/` | زیرساخت مرورگر: `media/`، `storage/`، `webgl/`، `i18n/`، `math/`، `loading/`، `preferences/`، `design/`، `seo/`؛ فقط از `contracts` و خودش import می‌کند |
| `src/lib/` | منطق خالص بدون DOM در پوشه‌های دامنه‌ای: `journey/`، `routing/`، `faculty/`، `learning/`، `reader/`، `search/`، `calculators/` و دامنه‌های مهندسی |
| `src/data/` | دادهٔ خالص: `faculties/facXX/` درس‌های هر دانشکده، `arshad/` بانک سؤال کنکور ارشد، `journey/` کاتالوگ مسیر یادگیری، `chapters/` فصل‌های مکانیک، و کاتالوگ‌های مشترک در ریشهٔ data |

## راهنمای کار روی دانشکده‌ها

[فهرست راهنماهای دانشکده‌ها](../src/data/faculties/AGENTS.md) به ۱۴ فایل `AGENTS.md` در پوشه‌های `fac01` تا `fac14` وصل است. در تغییر نمای درس یا محاسبه‌گر هم راهنمای دانشکده را بخوانید. [علوم پایه](../src/data/faculties/fac14/AGENTS.md) محتوای خود را از سه پوشه می‌خواند و [زبان](../src/data/faculties/fac13/AGENTS.md) مرکز جداگانه دارد.

برای ردیابی درس، [کاتالوگ](../src/data/university_faculties.ts) را به [بارگذار](../src/lib/faculty/faculty_lessons_loader.ts) و [نمای درس](../src/components/lesson/UniversityLessonView.tsx) دنبال کنید. برای درس‌های مرحله‌ای از [قالب مشترک](../src/components/mechanics/study/GuidedCourse.tsx) و [نمونه‌های استاتیک](../src/data/faculties/fac01/AGENTS.md) استفاده کنید.

## backend/
سرور و ماژول‌هایش (`modules/`، `db/`، `backup/`، `infra/`، `readiness/`)؛ ورودی `backend/index.ts`.

## public/
فایل‌هایی که عیناً سرو می‌شوند: `favicon.ico`، آیکون‌ها، `robots.txt`، `sitemap.xml`، `llms.txt`، `openapi.json`، `_headers` و پوشه‌های `images/` و `fonts/`. مدیای سنگین اینجا نیست؛ در مخزن مدیاست.

## docs/
[دفتر هماهنگی](MULTI_AGENT_SYNC.md)، [گزارش‌های مستقل](handoffs/README.md)، [بایگانی قبلی](MULTI_AGENT_SYNC_ARCHIVE.md)، `architecture/` تصمیم‌های معماری، `backend/` مستندات سرور، `licenses/` متن مجوزهای ثالث و همین نقشه.

## scripts/
اسکریپت‌های راستی‌آزمایی (`verify_*`) و اجرای تست؛ منطق محصول اینجا نیست.

## قبل از پوش
`npm run lint` و همهٔ تست‌ها (`test:unit`، `test:backend`، `test:calculators`، `test:content`، `test:ui`، `test:schema`) و `npm run build` باید سبز باشند.
