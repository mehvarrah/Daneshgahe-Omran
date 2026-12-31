# CE-100 · استاتیک و مقاومت مصالح · fac01

[راهنمای مشترک دانشکده‌ها](../AGENTS.md) را اجرا کنید. برای بررسی مسیر، از `/faculty/fac01?lesson=f1_moments` شروع کنید.

## فایل‌های مرتبط

- [ترتیب درس‌ها و پیش‌نیازها](fac01_core_curriculum.ts)
- [ثبت و تجمیع درس‌ها](fac01_statics_lessons.ts)
- [قالب مشترک آموزش مرحله‌ای](../../../components/mechanics/study/GuidedCourse.tsx)
- [تست متن، تمرین و KaTeX](guided_reading.test.ts)
- [تست ترتیب و پوشش سرفصل](fac01_core_curriculum.test.ts)

## الگوی درس‌های مرجع

| درس | محتوای مرجع | رابط و کنترل علمی |
| --- | --- | --- |
| ST-102 · `f1_vectors` | [بردارها](fac01_vector_lesson.ts) و [گام‌ها](vector_reading.ts) | [استودیو](../../../components/mechanics/vectors/VectorCourse.tsx) و [تست جمع و تصویر](../../../lib/mechanics/vector_lesson.test.ts) |
| ST-103 · `f1_moments` | [گشتاور](fac01_moment_lesson.ts) و [گام‌ها](moment_reading.ts) | [استودیو](../../../components/mechanics/moments/MomentCourse.tsx) و [تست وارینیون و زوج](../../../lib/mechanics/moment_lesson.test.ts) |
| ST-105 · `f1_trusses` | [خرپا](fac01_truss_lesson.ts) و [گام‌ها](truss_reading.ts) | [استودیو](../../../components/mechanics/truss/TrussCourse.tsx) و [تست تعادل، مقطع و کرمونا](../../../lib/mechanics/truss/analysis.test.ts) |

## توسعهٔ درس بعدی

1. کد درس را از سرفصل بخوانید. ST-103 گشتاور است و ST-104 تعادل. کلیدهای قدیمی تمرین را با شمارهٔ درس بازنویسی نکنید. برای `f1_dynamics*` به [علوم پایه](../fac14/AGENTS.md) رجوع کنید.
2. محتوای درس را در یک ماژول داده نگه دارید. گام‌ها را با [ReadingUnit و readingText](guided_reading.ts) بسازید تا متن قابل جست‌وجو و درس مصور یکی باشند. در بازطراحی مشابه، پوشش ۹ گام، ۵ تمرین، ۴ سؤال سطح‌بندی‌شده و ۴ کارت را در تست مشترک بررسی کنید.
3. به `GuidedCourse` شکل، استودیو و تابع تبدیل انتخاب فعلی به تنظیمات مثال را بدهید. ورودی تنبل را در [ثبت آزمایشگاه](../../../components/lesson/lesson_lab_registry.tsx) و نگاشت `GUIDED_LESSONS` را در [نمای درس](../../../components/lesson/UniversityLessonView.tsx) به‌روز کنید. نمودار قبلی، پادکست و محاسبه‌گر مرتبط را نگه دارید.
4. روی شکل جسم آزاد، جهت مثبت، واحد و مجهول را مشخص کنید. در مقاومت مصالح، نیروی داخلی را از تنش و تغییرشکل جدا کنید و فرض‌های هندسی و رفتاری را بنویسید. در خرپا، قرارداد علامت کشش و فشار را بین حل گره، برش و چندضلعی نیرو عوض نکنید.

## کنترل نمونه

در ST-103 نیروی `(12, −20) kN` در `(3, 1.5) m` باید حول مبدأ `−78 kN·m` بدهد. با نصف کردن نیرو گشتاور نصف می‌شود و فاصلهٔ عمود ثابت می‌ماند. پس از تغییر قالب مشترک، بارگذاری مثال، تغییر گزینه، بازگشت و تمرین را در هر سه درس بررسی کنید.
