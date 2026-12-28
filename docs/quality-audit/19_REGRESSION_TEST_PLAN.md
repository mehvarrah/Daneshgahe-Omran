# برنامه تست رگرسیون (Regression Test Plan)

برای اطمینان از اینکه هیچ‌یک از ۲۶ نقص شناسایی‌شده پس از اصلاح دوباره بازنگردند، اضافه شدن تست‌های هدفمند زیر در سه لایه (Unit، Backend/PG و Playwright E2E) توصیه می‌شود.

## ۱. تست‌های واحد (Unit / `npm run test:unit`)

| هدف تست | باگ مرتبط | سناریوی دقیق ادعا (Assertion) |
| --- | --- | --- |
| ایزوله‌سازی پیش‌نویس یادداشت و پاکسازی خروج | `BUG-DATA-001`, `BUG-DATA-002` | ثبت پیش‌نویس یادداشت و تمام ۹ کلید آزمون برای `userA` → اجرای `logout()` → تایید صفر کلید دارای `::userA` و عدم نمایش متن `userA` برای `userB` |
| پوشش کامل بکاپ JSON (Round-trip) | `BUG-DATA-003` | پرکردن تمام کلیدهای `STORAGE_REGISTRY` (پادکست، Frame2D، چوپرا، سیالات، خاک، مهندسی معکوس) → export → clear → import → تطابق ۱۰۰٪ |
| پارسر عدد و رد `mode` نامعتبر ماشین‌حساب‌ها | `BUG-CALC-001` | `parseCalcNumber("1,250.5") === 1250.5` و `parseCalcNumber("۱٬۲۵۰٫۵") === 1250.5`؛ فراخوانی `calcHighwayLab/Surveying/Special/Geotech('unknown', {})` باید `{ ok: false }` برگرداند |
| تصحیح سوالات حذفی/مخدوش ارشد | `BUG-EXAM-001` | `gradeArshadExtractedExam` روی سوال `cancelled`/`disputed` (`q_1405_65`, `q_1405_68`) نمره منفی اعمال نکند |
| اعتبار LaTeX خام بدون sanitizer | `BUG-MATH-001` | تمام ۱٬۵۶۰ سوال ارشد بدون خطای `ParseError` مستقیماً توسط `katex.renderToString` پارس شوند |
| قفل زمان و دیالوگ آزمون سفارشی | `BUG-EXAM-003`, `BUG-EXAM-004` | انتخاب گزینه پس از `deadlineMs` نادیده گرفته شود؛ بازشدن با `initialSubject` هنگام وجود draft بدون تایید پاک نکند |
| گارد حجم چانک و precache سرویس‌ورکر | `BUG-PERF-001`, `BUG-PWA-001` | تست پس‌ازبیلد تایید کند هیچ چانک غیر Three.js بالای `650 kB` نیست و `dist/sw.js` حداقل چانک‌های `index-*.js` و `vendor-react-*.js` را در precache دارد |

## ۲. تست‌های بک‌اند و PostgreSQL (`test:backend` و `test:backend:pg`)

| هدف تست | باگ مرتبط | سناریوی دقیق |
| --- | --- | --- |
| پایداری پیش از پاسخ `local_store` | `BUG-BACKEND-001` | شبیه‌سازی خطای `EACCES`/`ENOSPC` در نوشتن فایل → درخواست POST/PUT باید کد `503` برگرداند نه `200` |
| ذخیره نمره منفی سنجش در PostgreSQL | `BUG-BACKEND-002` | درج رکورد `exam_attempts` با `score = -33.33` و `-16.67` در PostgreSQL زنده بدون خطای constraint و بازخوانی دقیق همان مقدار |

## ۳. تست‌های مرورگر E2E (`scripts/verify_browser_e2e.mjs` / Playwright)

| هدف تست | باگ مرتبط | سناریوی دقیق |
| --- | --- | --- |
| بوت آفلاین سرد روی `vite preview` | `BUG-PWA-001` | بارگذاری اولیه → انتظار برای `serviceWorker.ready` → `context.setOffline(true)` → `page.reload()` → تایید رندر `<h1>` بدون خطای صفحه |
| ساختار `<h1>` و اندازه لمس موبایل `390×844` | `BUG-A11Y-001`, `BUG-MOB-001` | پیمایش تمام ۱۵ مسیر → تایید `document.querySelectorAll('h1').length === 1` و صفر دکمه قابل کلیک زیر `40px` (به جز skip-link) |
| نبود متن ریز غیر-KaTeX | `BUG-TYPO-001` | پیمایش `/podcasts` و `/animations` → صفر عنصر متنی غیر `.katex` با `fontSize < 12px` |
| عدم تداخل توست PWA در حالت مطالعه | `BUG-UI-008` | ورود به حالت مطالعه کتابی و تزریق رویداد `offlineReady` → تایید عدم نمایش توست روی متن |
| بریده‌نشدن تب `/animations` و تناسب `FacultyScene` | `BUG-UI-005`, `BUG-UI-001` | بررسی `scrollWidth <= clientWidth` روی تب‌ها و تطابق نسبت تصویر `FacultyScene` |
| اجرای ماتریس چندمرورگره و موبایل واقعی | پوشش `BLOCKED` | اجرا در CI/آزمایشگاه روی Firefox، WebKit/Safari و یک گوشی اندروید و یک iPhone فیزیکی |
