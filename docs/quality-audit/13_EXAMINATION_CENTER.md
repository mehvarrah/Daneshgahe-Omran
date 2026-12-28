# ممیزی مرکز آزمون ارشد ۱۲۶۴ و آزمون‌ساز سفارشی (Examination Center Audit)

این ممیزی شامل بررسی کامل `arshad_1264_engine.ts`، `arshad_scientific_audit.ts`، `arshad_1264_audit_catalog.ts`، `timed_exam.ts`، `useTimedExam.ts`، `Arshad1264ExamCenter.tsx`، `custom_exam.ts`، `custom_exam_draft.ts` و `CustomExamBuilder.tsx` است.

## ۱. تصویر آماری بانک سوالات ارشد ۱۲۶۴
- **تعداد کل:** ۱۲ سال (`۱۳۹۴` تا `۱۴۰۵`)، **۱٬۵۶۰ سوال**، **۷۲ ماموریت**.
- **تطابق کلیدهای ۱۴۰۰–۱۴۰۵ با `OFFICIAL_KEYS`:** ۰ اختلاف.
- **توزیع اعتبار کلیدها:**
  - کلید نهایی رسمی (`1404–1405`): **۲۲۰ سوال (`14.1%`)**
  - کلید اولیه (`1400–1403`): **۵۳۰ سوال (`34.0%`)**
  - کلید استنباطی از دفترچه (`1394–1399` — `solved_from_booklet`): **۸۱۰ سوال (`51.9%`)**
- **پوشش ممیزی علمی:** **۱۵ از ۱٬۵۶۰ سوال (`0.96%`)**.

## ۲. نقص‌های تاییدشده در مرکز آزمون

### الف) `BUG-EXAM-001` (P1 — بالا): تصحیح سوالات مخدوش ۱۴۰۵ بدون حذف/اصلاح
- دو سوال `q_1405_65` و `q_1405_68` دارای مغایرت علمی تاییدشده در کاتالوگ ممیزی هستند، اما `gradeArshadExtractedExam()` (`arshad_1264_engine.ts:317-442`) برخلاف `gradeArshadExam()` هیچ منطقی برای کلید `cancelled`/`null` ندارد و همچنان به کاربر نمره منفی می‌دهد.

### ب) `BUG-EXAM-003` (P1 — بالا): نقض ایمنی تایمر و قفل گزینه‌ها در `CustomExamBuilder.tsx`
- خطوط `280–290`، `465–476` و `517–540`:
  1. کلیک روی گزینه‌ها پیش از `setSelections` بررسی نمی‌کند که `finishedRef.current` فعال یا `Date.now() >= deadlineMs` شده است.
  2. افکت تایمر فقط `setInterval(tick, 1000)` دارد و فاقد شنونده `visibilitychange` / `pageshow` برای بازگشت از پس‌زمینه موبایل است.
  3. تابع `finalizeExam()` هنگام اتمام خودکار وقت، دیالوگ‌های `submitConfirmRef` و `abandonConfirmRef` را نمی‌بندد و ممکن است دیالوگ روی کارنامه نهایی باز بماند.

### پ) `BUG-EXAM-002` (P2 — متوسط): ۱۰۰٪ `solutionEn` و ۱۰۰٪ `promptEn` درس زبان فارسی خام است
- `copiedSolutionEnCount = 1,560` از `1,560` و `enSameAsFa = 340` از `340` (`bilingualCount = 0`). علاوه‌بر شکستن تجربه `EN` (متن فارسی داخل کادر LTR)، باعث دو برابر شدن حجم پاسخ‌های تشریحی در باندل جاوااسکریپت نیز شده است.

### ت) `BUG-EXAM-004` (P2 — متوسط): حذف بی‌صدای پیش‌نویس آزمون سفارشی
- در `CustomExamBuilder.tsx:159-167` هنگام باز شدن با `initialSubject`، پیش‌نویس آزمون نیمه‌تمام قبلی بدون هیچ هشداری توسط `clearCustomExamDraft(owner)` پاک می‌شود.

### ث) `BUG-BACKEND-002` (P2 — متوسط) و کد مرده (`BUG-ARCH-001`)
- نمره‌های منفی سنجش (`-33.33%` تا `-0.01%`) در کلاینت تولید می‌شوند اما جدول PostgreSQL دارای `CHECK (score >= 0)` است.
- در `arshad_1264_engine.ts:530-532`، تابع استفاده‌نشده `clearArshadDraft` به جای `removeSafe()` رشته `"null"` می‌نویسد و توابع legacy (`readArshadDraft`, `saveArshadDraft`, `appendArshadAttempt`) کد مرده هستند.
