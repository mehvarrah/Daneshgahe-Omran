# راهنمای آمادگی انتشار تولید، استقرار قابل حمل و برنامه بازگشت امن
# Production Release Readiness, Portable Staging Deployment & Safe Rollback Plan

**آخرین به‌روزرسانی / Last Updated:** 2026-12-22  
**وضعیت انتشار عمومی / Public Rollout Gate:** `AUTH_ENABLED="false"` (پیش‌فرض حالت مهمان) — **فعال‌سازی عمومی حساب‌های کاربری صرفاً پس از تأیید صریح مالک پروژه انجام می‌شود.**

---

## ۱. معماری استقرار تک‌دامنه و کاملاً مستقل (Portable Single-Domain Deployment)

دانشگاه عمران بدون هیچ وابستگی به گوگل (بدون Firebase، بدون Google Fonts CDN، بدون Google Analytics، بدون Google Cloud SDK) روی **هر سرور لینوکسی (VPS / Bare Metal)** یا کانتینر استاندارد اجرا می‌شود:

```text
Internet (HTTPS 443)
   │
   ▼  [Caddy (infra/deploy/Caddyfile.example) OR Nginx (infra/deploy/nginx-site.conf.example)]
   │  • TLS 1.2/1.3 + HSTS + X-Frame-Options: DENY + no-store on /api/v1/*
   │
   ▼  127.0.0.1:3000 [Node.js 22 LTS — systemd: infra/deploy/omran-server.service.example]
   │  • Serves built dist/ SPA + self-hosted Vazirmatn font + /api/v1/*
   │  • Structured PII-free JSON request logs to journald/stdout
   │
   ▼  127.0.0.1:5432 [PostgreSQL 16 LTS — loopback-only]
   │  • Runtime role: omran_app (DML only — no DDL / no DROP)
   │  • Migration role: omran_migrator (DDL only — used solely by `npm run backend:migrate`)
   │
   └─► Off-Host Encrypted Backups (Phase 10 — systemd timer / cron → S3-compatible / mounted volume)
```

---

## ۲. گام‌های استقرار در محیط آزمایشی (Staging) و تولید (Production)

1. **آماده‌سازی پایگاه‌داده PostgreSQL 16 (فقط روی `127.0.0.1:5432`):**
   - اجرای نقش‌های کم‌دسترسی (`omran_migrator` و `omran_app`) مطابق `infra/postgres/01-init-roles.sh`.
   - ساخت فایل `/etc/daneshgahe-omran/server.env` با دسترسی `0600` (مالک `root:omran`) شامل `APP_URL=https://<domain>`، `TRUST_PROXY=true`، `DATABASE_URL` (نقش `omran_app`)، `DATABASE_SSL=prefer` یا `require`، تنظیمات SMTP و ابتدا `AUTH_ENABLED=false`.
2. **ساخت و اجرای مایگریشن‌ها با نقش جداگانه `omran_migrator`:**
   ```bash
   npm ci
   npm run build
   DATABASE_MIGRATOR_URL="postgresql://omran_migrator:<PASS>@127.0.0.1:5432/omran_prod" \
     npm run backend:migrate
   ```
3. **راه‌اندازی سرویس Node.js و پروکسی معکوس HTTPS:**
   - نصب `infra/deploy/omran-server.service.example` در `/etc/systemd/system/daneshkade-omran.service`.
   - نصب `infra/deploy/Caddyfile.example` (یا `nginx-site.conf.example`) با دامنه واقعی.
4. **آزمون سلامت پیش از بازگشایی حساب‌ها (Pre-Activation Smoke Checks):**
   ```bash
   curl -fsS https://<domain>/api/v1/health
   curl -fsS https://<domain>/api/v1/ready
   TEST_DATABASE_URL="postgresql://omran_app:<PASS>@127.0.0.1:5432/omran_prod" npm run backend:explain-check
   ```
5. **اجرای الزامی تمرین بازیابی واقعی فاز ۱۰ روی سرور هدف:**
   - اجرای `npm run backend:restore-drill` روی پایگاه‌داده خالی مجزا (`omran_restore_drill`) و ثبت زمان‌های واقعی در `docs/backend/STATUS.md`.

---

## ۳. برنامه مایگریشن‌های سازگار با نسخه قبل و بازگشت امن بدون قطعی (Forward-Compatible Migrations & Safe Rollback)

برای آنکه هر انتشار را بتوان در کمتر از **۶۰ ثانیه** بدون از دست رفتن داده به نسخه قبلی برگرداند:

### قواعد الزامی SQL (Expand / Contract Pattern)
1. **فقط تغییرات افزایشی (Additive-First):** مایگریشن‌های جدید صرفاً مجاز به افزودن جدول، افزودن ستون Nullable یا دارای `DEFAULT`، و افزودن ایندکس `CONCURRENTLY` هستند تا نسخه قبلی کد اپلیکیشن همچنان بدون خطا روی اسکیما جدید کار کند.
2. **هرگز مایگریشن اجراشده را ویرایش نکنید:** `backend/db/migrator.ts` چک‌سام `SHA-256` هر فایل `.sql` را در `schema_migrations` ذخیره می‌کند و هر تغییری در فایل‌های قدیمی را رد می‌کند.
3. **حذف ستون یا تغییر نام فقط در انتشار دوم:** پس از اطمینان از پایداری انتشار جدید (حداقل یک چرخه کامل بکاپ)، ستون قدیمی حذف می‌شود.

### دستورالعمل بازگشت اضطراری (Emergency Rollback Playbook)
1. **مدارشکن فوری حالت مهمان (< ۱۰ ثانیه):** در صورت مشاهده هر مشکل در لایه حساب‌ها، کافی است در `/etc/daneshgahe-omran/server.env` مقدار `AUTH_ENABLED=false` قرار داده شود و سرویس ری‌استارت گردد (`sudo systemctl restart daneshkade-omran`). تمام آموزش‌ها، آزمایشگاه‌ها، Frame 2D و حالت مهمان بلافاصله و بدون هیچ قطعی ادامه می‌یابند و مسیرهای خصوصی پاسخ استاندارد `503` برمی‌گردانند.
2. **بازگشت کد به تگ قبلی (< ۶۰ ثانیه):**
   ```bash
   git checkout <previous-release-tag>
   npm ci && npm run build
   sudo systemctl restart daneshkade-omran
   ```
   *(چون مایگریشن‌ها سازگار با عقب هستند، نیازی به `DOWN` مخرب نیست.)*
3. **بازگشت پایگاه‌داده (صرفاً در خرابی داده):** استفاده از `docs/backend/BACKUP_AND_RESTORE_RUNBOOK.md` بخش ۵ همراه با اعمال خودکار `tombstones-latest.enc`.

---

## ۴. مشاهده‌پذیری بدون داده شخصی (PII-Free Observability)

میدل‌ور `backend/http/observability.ts` در حالت `NODE_ENV=production` برای هر درخواست API دقیقاً یک خط JSON ساختاریافته به `stdout`/`journald` می‌نویسد:

```json
{"ts":"2026-12-22T11:40:00.000Z","level":"info","requestId":"req_a1b2c3d4e5f6","method":"GET","route":"/api/v1/projects/:id","status":200,"durationMs":4.12}
```

- **هرگز ثبت نمی‌شود:** ایمیل، رمز عبور، کوکی نشست، کوئری جستجو (`?q=...`)، متن یادداشت‌های خصوصی، ورودی پروژه‌ها و UUID واقعی کاربر/پروژه (همگی به `:id` نرمال‌سازی می‌شوند).
- بررسی زنده در VPS: `journalctl -u daneshkade-omran -f` یا ارسال به Loki/Vector بدون نیاز به هیچ سرویس ابری خارجی.

---

## ۵. چک‌لیست تأیید نهایی مالک پیش از انتشار عمومی (Owner Sign-Off Gate)

- [x] تست‌های امنیتی، IDOR، CSRF، هدرها و لاگ بدون PII پاس شدند (`security_idor_phase11.test.ts`).
- [x] تست بار مصنوعی هم‌زمان بدون خطا و با تأخیر پایین پاس شد (`load_phase11.test.ts`).
- [x] تست استقلال کامل از گوگل (مسدودسازی تمامی دامنه‌های گوگل در بک‌اند و مرورگر Chromium) با `0` درخواست به گوگل پاس شد.
- [x] گردش‌کار CI با سرویس واقعی PostgreSQL 16 (مایگریشن + تست یکپارچه + تمرین بازیابی فاز ۱۰ + ممیزی `EXPLAIN ANALYZE` فاز ۱۱) پیکربندی شد.
- [ ] اجرای واقعی `npm run backend:restore-drill` و `npm run backend:explain-check` روی محیط Staging/Docker مالک و ثبت نتایج در `STATUS.md`.
- [ ] تأیید صریح مالک برای تغییر `AUTH_ENABLED="false"` ← `AUTH_ENABLED="true"` در تولید.
