# ممیزی یکپارچگی داده، ذخیره‌سازی و امنیت جلسه (Data Integrity Audit)

این بخش حیاتی‌ترین یافته کل ممیزی (`BUG-DATA-001` با شدت **P0**) را شامل می‌شود و وضعیت ذخیره محلی (`localStorage`)، ایزوله‌سازی چندکاربره، خروج از حساب و پشتیبان‌گیری JSON را پوشش می‌دهد.

## ۱. بحرانی‌ترین نقص — `BUG-DATA-001` (P0): نشت پیش‌نویس یادداشت درس بین حساب‌های کاربری
- **فایل‌های مرتبط:**
  - `src/components/lesson/UniversityLessonView.tsx` (`332-339`, `366-371`, `469-477`)
  - `src/lib/learning/study_progress.ts` (`7-15`, `169-192`)
  - `src/components/account/AccountSessionContext.tsx` (`646-678`)
- **مسیر دقیق نشت:**
  1. پیشوند `daneshkade_note_draft_v1_` فاقد `userId` است.
  2. هنگام خروج کاربر A (`logout` یا `logoutAll`)، این کلید حذف نمی‌شود.
  3. کاربر B پس از ورود در همان مرورگر، درس مشترک را باز می‌کند؛ خط `332` پیش‌نویس کاربر A را بارگذاری می‌کند و خط `368` به عمد از بازنویسی آن توسط یادداشت سرور کاربر B جلوگیری می‌کند!
  4. در صورت فشردن ذخیره، متن خصوصی کاربر A در حساب سرور کاربر B ثبت می‌شود.

## ۲. پاکسازی ناقص در زمان خروج از حساب — `BUG-DATA-002` (P1)
تابع `purgeJourneyUserCache(userId)` در `src/platform/storage/journey_sync_store.ts:135-140` فقط ۳ پیشوند را حذف می‌کند:
- `omran_journey_user_v1::`
- `omran_journey_ops_v1::`
- `omran_journey_meta_v1::`

اما **کلیدهای باقی‌مانده پس از logout** عبارتند از:
- **۹+ کلید دارای پسوند `::userId` که پاک نمی‌شوند:**
  `omran_arshad_timed_v2::`, `omran_arshad_submissions_v1::`, `omran_custom_exam_draft_v1::`, `omran_custom_exam_report_v1::`, `omran_konkoor_reverse_v1::`, `omran_konkoor_reverse_quiz_draft_v1::`, `omran_journey_focus_v1::`, `omran_arshad_audit_notes_v1::`, `omran_journey_arshad_bridge_v1::`.
- **۸+ کلید سراسری فاقد تفکیک مالک (Unscoped):**
  `daneshkade_note_draft_v1_*`, `daneshkade_english_state_v1`, `omran_podcast_library_v1`, `daneshkade_fluids_assessment_v1`, `civil_uni_chopra_studio_v1`, `fac10_*`, `FRAME2D_AUTOSAVE_KEY`, آزمایش‌های `soil-lab` و `FAC04_STORAGE_KEYS`.

## ۳. پوشش ناقص فایل پشتیبان JSON — `BUG-DATA-003` (P2)
فایل خروجی بکاپ (`ProgressBackupPayload` در `safe_storage.ts:17-32` و `App.tsx:1020-1140`) هشت مخزن فعال زیر را شامل نمی‌شود:
1. کتابخانه و پیشرفت پادکست (`omran_podcast_library_v1`)
2. ارزیابی سیالات (`daneshkade_fluids_assessment_v1`)
3. استودیو دینامیک چوپرا (`civil_uni_chopra_studio_v1`)
4. ذخیره‌سازی‌های دانشکده ۱۰ (`fac10_*`)
5. ذخیره خودکار مدل قاب دوبعدی (`FRAME2D_AUTOSAVE_KEY`)
6. داده‌های اجرای آزمایشگاه خاک (`soil-lab`)
7. وضعیت مهندسی معکوس کنکور (`omran_konkoor_reverse_v1`)
8. تاریخچه قدیمی ارشد (`omran_arshad_1264_history_v1`)

## ۴. الگوی پیشنهادی اصلاح ساختاری
ایجاد یک **رجیستری مرکزی کلیدهای ذخیره‌سازی (`src/platform/storage/storage_registry.ts`)** که برای هر کلید سه ویژگی را اجباری کند:
1. `scope`: `'user' | 'device_pref'`
2. `purgeOnLogout`: `boolean`
3. `includeInBackup`: `boolean`

با این الگو، هر سه نقص `BUG-DATA-001`، `BUG-DATA-002` و `BUG-DATA-003` به‌صورت ریشه‌ای و پایدار برطرف می‌شوند.
