<div align="center">
  <img src="./public/images/university_crest.webp" width="88" height="88" alt="نشان دانشگاه عمران" />
  <h1>دانشگاه عمران · Daneshgahe Omran</h1>
  <p dir="rtl"><strong>آموزش رایگان مهندسی عمران، از مبانی تا دورهٔ کارشناسی ارشد</strong></p>
  <p>Learn civil engineering in Persian and English with 3D labs, worked examples and spaced review.</p>
  <p dir="rtl">
    <a href="https://daneshgaheomran.ai.studio/"><strong>ورود به دانشگاه</strong></a> ·
    <a href="https://daneshgaheomran.ai.studio/journey">مسیر یادگیری من</a> ·
    <a href="https://daneshgaheomran.ai.studio/faculties">دانشکده‌ها</a> ·
    <a href="https://daneshgaheomran.ai.studio/calculators">ماشین‌حساب‌ها</a> ·
    <a href="#quick-start" dir="ltr">Quick start</a>
  </p>
  <a href="https://github.com/mehvarrah/Daneshgahe-Omran/actions/workflows/ci.yml"><img src="https://github.com/mehvarrah/Daneshgahe-Omran/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI on main" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--only-1656a1" alt="GNU GPL v3.0 only" /></a>
</div>

<p align="center" dir="ltr">
  <a href="https://daneshgaheomran.ai.studio/faculty/fac04"><img src="./docs/screenshots/road-lab.png" width="29%" alt="حرکت باکت بیل مکانیکی در مرحلهٔ تخلیه، کارگاه سه‌بعدی راه‌سازی" /></a>
  &nbsp;
  <a href="https://daneshgaheomran.ai.studio/journey"><img src="./docs/screenshots/focus.png" width="29%" alt="اتاق تمرکز در حالت تاریک با تایمر پومودورو" /></a>
  &nbsp;
  <a href="https://daneshgaheomran.ai.studio/journey"><img src="./docs/screenshots/today.png" width="29%" alt="برنامهٔ امروز با درس پیشنهادی، هدف روزانه و مرورهای موعددار" /></a>
</p>

<div dir="rtl">

## از کجا شروع کنم؟

زبان نمایش را روی فارسی، انگلیسی یا هر دو تنظیم کنید. بدون ثبت‌نام می‌توانید درس بخوانید، آزمایش انجام دهید و تست بزنید. پیشرفت مهمان در همان مرورگر ذخیره می‌شود. برای ادامهٔ مطالعه روی دستگاه‌های دیگر، در نسخه‌هایی که حساب کاربری فعال است وارد حساب خود شوید.

| هدف شما | پیشنهاد شروع |
| --- | --- |
| آشنایی با مهندسی عمران | در [چرا پل را درست همین‌جا ساختند؟](https://daneshgaheomran.ai.studio/civil-intro) بررسی کنید که خاک، جریان آب و وزن عابران چه اثری بر طراحی یک پل دارند. |
| مطالعهٔ روزانه | در [مسیر یادگیری من](https://daneshgaheomran.ai.studio/journey) درس امروز را شروع کنید، تایمر تمرکز را روشن کنید و سؤال‌های موعددار را با مرور فاصله‌دار **FSRS** تمرین کنید. |
| فهم رفتار سازه | در [تحلیل سازه](https://daneshgaheomran.ai.studio/faculty/fac02) یک قاب دوبعدی بسازید، تکیه‌گاه را تغییر دهید و نمودارهای برش و لنگر را مقایسه کنید. |
| آمادگی کنکور ارشد | در بخش «آزمون» [مسیر یادگیری](https://daneshgaheomran.ai.studio/journey) آزمون زمان‌دار بدهید. سپس در دفترچهٔ اشتباهات و بخش مهندسی معکوس، سؤال‌های مشابه را پیدا کنید. |
| مطالعهٔ پیشرفته | دورهٔ هفت‌درسی [روش اجزای محدود](https://daneshgaheomran.ai.studio/faculty/fac02/f2_msc_fem_foundations) را از صورت ضعیف و روش گالرکین تا همگرایی مش و تحلیل غیرخطی دنبال کنید. |

[فهرست دانشگاه](./src/data/home_catalog_lite.ts) شامل **۱۴ دانشکده** و **۴۵۰ زیرموضوع** است. ۴۳۴ زیرموضوع فعال‌اند و ۱۶ مورد از ابزارهای مشترک استفاده می‌کنند. [بانک کنکور عمران](./src/data/arshad/arshad_1264_questions.ts) نیز **۱٬۵۶۰ سؤال** از آزمون‌های کد ۱۲۶۴ در سال‌های ۱۳۹۴ تا ۱۴۰۵ را پوشش می‌دهد.

## از آزمایشگاه خاک تا کارگاه راه‌سازی

**آیا تعداد عبور غلتک برای تأیید تراکم خاک کافی است؟** برای بررسی این پرسش، دو آزمایشگاه را کنار هم به کار ببرید.

1. در [مکانیک خاک و پی](https://daneshgaheomran.ai.studio/faculty/fac03)، آزمایش تراکم پروکتور را اجرا کنید. از روی منحنی، رطوبت بهینه و بیشینهٔ چگالی خشک را پیدا کنید.
2. در [راه‌سازی](https://daneshgaheomran.ai.studio/faculty/fac04)، از تب «استودیو» وارد «کارگاه سه‌بعدی ماشین‌آلات» شوید. غلتک تک‌درام را انتخاب کنید و در مرحلهٔ «اعمال بار» حرکت را متوقف کنید. کدام قطعه نیرو را به لایه منتقل می‌کند؟
3. برای کنترل تراکم نسبی، چگالی خشک اندازه‌گیری‌شده در محل را بر بیشینهٔ چگالی خشک آزمایش مرجع تقسیم کنید و حاصل را در ۱۰۰ ضرب کنید. این درصد را با مشخصات پروژه بسنجید. تعداد عبورها به‌تنهایی معیار پذیرش نیست.

در کارگاه، **بیل مکانیکی، بولدوزر، گریدر، کامیون کمپرسی، غلتک، فینیشر و تراشندهٔ آسفالت** را بررسی کنید. برای هر دستگاه چهار مرحلهٔ کاری، سه قطعهٔ قابل انتخاب و یک تمرین وجود دارد. می‌توانید مدل را بچرخانید، سرعت پخش را کم کنید یا مستقیماً به مرحلهٔ دلخواه بروید.

در کنار این کارگاه، **۸ ایستگاه سه‌بعدی خاک**، **۱۹ مدل اتصال فولادی** و **۲۸ ابزار محاسباتی** در دسترس‌اند. زمان‌بندی و حرکت مدل‌ها آموزشی است. برای تصمیم‌های اجرایی از نقشه‌ها، ضوابط پروژه و نتایج آزمایش‌های معتبر استفاده کنید.

</div>

## Quick start

Use **Node.js 24 LTS** and npm. The [CI workflow](./.github/workflows/ci.yml) also runs on Node.js 22. The commands below use a POSIX shell.

```bash
git clone https://github.com/mehvarrah/Daneshgahe-Omran.git
cd Daneshgahe-Omran
npm ci
npm run dev -- --host 127.0.0.1
```

Open [the university](http://127.0.0.1:3000/) or go straight to [the learning journey](http://127.0.0.1:3000/journey). The development server runs Vite and the Express API on the same port.

<div dir="rtl">

برای اجرای محلی به پایگاه دادهٔ خارجی نیاز ندارید. اگر `AUTH_ENABLED` و `DATABASE_URL` تنظیم نشده باشند، سرور توسعه داده‌های حساب‌های آزمایشی را در `.omran-local-data/` نگه می‌دارد. این پوشه و فایل `.env` را خصوصی نگه دارید.

</div>

### Accounts and deployment

- **PostgreSQL 16** — Follow the [database setup guide](./docs/backend/DEPLOYMENT.md) and [environment example](./.env.example). Set `AUTH_ENABLED=true` and `STORAGE_MODE=postgres`. Use `DATABASE_URL` for the application and a separate `DATABASE_MIGRATOR_URL` for migrations.
- **Guest preview** — After `npm run build`, run `HOST=127.0.0.1 AUTH_ENABLED=false NODE_ENV=production npm start` to serve the built app locally. Check [API health](http://127.0.0.1:3000/api/v1/health).
- **Public deployment** — Review the [release checklist](./docs/backend/PRODUCTION_READINESS_AND_DEPLOYMENT.md) and [backup and recovery guide](./docs/backend/BACKUP_AND_RESTORE_RUNBOOK.md) before enabling accounts.

### Codebase

| Area | Where to look |
| --- | --- |
| React 19, TypeScript, Vite and Tailwind CSS | [App shell](./src/app/) · [UI components](./src/components/) · [Routing](./src/lib/routing/) |
| Lessons, exam questions and review scheduling | [Faculty content](./src/data/faculties/) · [Exam archive](./src/data/arshad/) · [Journey logic](./src/lib/journey/) |
| Three.js labs and engineering tools | [Soil](./src/components/soil-lab/) · [Road machinery](./src/components/road-lab/) · [2D frames](./src/components/frame2d/) · [Formula intelligence](./src/lib/formula_intelligence/) |
| Accounts and progress sync | [Express server](./server.ts) · [Backend modules](./backend/modules/) · [Database](./backend/db/) |

Podcasts, PDFs and lesson illustrations are served from the separate [media repository](https://github.com/mehvarrah/daneshkade-omran-media). The [media resolver](./src/platform/media/media_resolver.ts) tries jsDelivr first and GitHub Raw as a fallback. Set `VITE_MEDIA_BASE_URL` and `VITE_MEDIA_FALLBACK_BASE_URL` to use your own media host.

### Verification

```bash
npm run check
npm run build
```

`check` runs TypeScript, unit and backend tests, calculator benchmarks, content checks, server-side UI rendering and schema validation. PostgreSQL integration tests run separately with `npm run test:backend:pg` with `TEST_DATABASE_URL` pointing to a dedicated test database.

<div dir="rtl">

## مشارکت و گزارش خطا

[اصول و چارچوب‌های دانشگاه عمران](./docs/UNIVERSITY_PRINCIPLES.md) هدف آموزشی، روش کنترل علمی و معیار تحویل را با مثال توضیح می‌دهد. برای کار با ایجنت‌ها، از [مهارت عمومی دانشگاه](./.agents/skills/omran-university/SKILL.md) شروع کنید و سپس [مهارت تخصصی مرتبط](./.agents/skills/README.md) را انتخاب کنید.

برای تغییر درس یا آزمایشگاه، از [راهنمای ۱۴ دانشکده](./src/data/faculties/AGENTS.md) به دستور کار دانشکدهٔ مربوط بروید. هر راهنما محل داده و ابزار، نکات علمی و یک نمونه برای کنترل نتیجه را مشخص می‌کند. [دانشکدهٔ استاتیک و مقاومت مصالح](./src/data/faculties/fac01/AGENTS.md) نمونه‌های آموزش مرحله‌ای بردارها، گشتاور و خرپا را دارد.

برای گزارش [اشکال علمی یا نرم‌افزاری](https://github.com/mehvarrah/Daneshgahe-Omran/issues)، نام درس یا آزمایشگاه، ورودی‌ها و واحدها، نتیجهٔ مشاهده‌شده و نتیجهٔ مورد انتظار را بنویسید. برای اصلاح پاسخ کنکور، سال، شمارهٔ سؤال و منبع کلید را هم ذکر کنید. پیش از ارسال تصویر، اطلاعات شخصی را بپوشانید.

برای تغییر کد یا محتوای درسی، [راهنمای مشارکت](./CONTRIBUTING.md)، [نقشهٔ مخزن](./docs/REPOSITORY_STRUCTURE.md) و [معماری](./docs/architecture/ARCHITECTURE.md) را بخوانید. برای هماهنگی کار هم‌زمان، [راهنمای ایجنت‌ها](./AGENTS.md)، [دفتر هماهنگی](./docs/MULTI_AGENT_SYNC.md) و [گزارش‌های مستقل](./docs/handoffs/README.md) را بررسی کنید.

## مجوز

کد پروژه تحت مجوز [GNU GPL نسخهٔ ۳](./LICENSE) با شناسهٔ `GPL-3.0-only` منتشر شده است. جزئیات مربوط به کتابخانه‌ها، فونت‌ها، رسانه‌ها و مراجع علمی در [فهرست منابع و مجوزها](./docs/ATTRIBUTION_AND_LICENSES.md) آمده است.

</div>
