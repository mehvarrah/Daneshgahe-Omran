# راهنمای عملیاتی پشتیبان‌گیری رمزنگاری‌شده خودکار، بازیابی و تحلیل RPO/RTO
# Automated Encrypted Backups, Restore Runbook, Anti-Resurrection & RPO/RTO Cost Analysis

**آخرین به‌روزرسانی / Last Updated:** 2026-12-22  
**فرمت رمزنگاری آرشیو / Archive Format:** `OMRANBK1-AES256GCM` (AES-256-GCM + AAD + Gzip + HKDF-SHA256 / scrypt + SHA-256 Manifest)  
**حداکثر نگهداری پشتیبان / Bounded Retention:** ۳۰ روز (`DATA_RETENTION_POLICY.encryptedBackupRetentionDays = 30`)  
**دروازه پیش از پذیرش کاربر واقعی / Pre-Launch Gate:** تا زمانی که اجرای واقعی `npm run backend:restore-drill` روی سرور/پایگاه‌داده هدف با موفقیت پاس نشود و زمان اندازه‌گیری‌شده در `docs/backend/STATUS.md` ثبت نگردد، **هیچ داده واقعی دانشجویی پذیرفته نمی‌شود**.

---

## ۱. تحلیل صریح RPO / RTO و هزینه (RPO, RTO & Cost Analysis)

معماری پشتیبان‌گیری دانشگاه عمران **کاملاً قابل حمل و بدون وابستگی به گوگل یا هیچ ابر اختصاصی** طراحی شده است (قابل اجرا روی هر VPS لینوکسی + فضای ذخیره‌سازی سازگار با S3 مانند آروان‌کلود، Cloudflare R2، Hetzner Object Storage، Backblaze B2 یا MinIO شخصی).

| سطح / Tier | مکانیزم / Mechanism | RPO (حداکثر داده ازدست‌رفته) | RTO (زمان بازیابی کامل) | برآورد هزینه ماهانه (تا ۱۰۰٬۰۰۰ کاربر) | کاربرد پیشنهادی |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **سطح ۱ (پایه — آماده اجرا)** | بکاپ شبانه خودکار `pg_dump --format=custom` + رمزنگاری `AES-256-GCM` + کپی خارج از سرور (`S3`/حجم مجزا) + دفتر سنگ‌قبر (`tombstones-latest.enc`) | **≤ ۲۴ ساعت** (قابل کاهش به ۶ ساعت با Cron هر ۶ ساعت) | **≤ ۱۵ دقیقه** | **$0 تا $5 / ماه** (فضای شیء ۵ تا ۵۰ گیگابایت روی R2 / آروان / Hetzner / B2) | راه‌اندازی اولیه و رشد تا ده‌ها هزار کاربر |
| **سطح ۲ (PITR پیشرفته)** | سطح ۱ + آرشیو پیوسته WAL (`infra/backup/postgresql-pitr.conf.example` با WAL-G / pgBackRest روی باکت S3 رمزنگاری‌شده) | **≤ ۵ دقیقه** (`archive_timeout = 300s`) | **≤ ۲۰ دقیقه** | **$5 تا $15 / ماه** (حجم WAL + اسنپ‌شات پایه هفتگی + ترافیک خروجی بسیار کم) | مرحله تولید با ترافیک بالا و همگام‌سازی فشرده |

### محاسبه تقریبی حجم داده (Capacity Estimate)
- هر دانشجوی فعال با یادداشت‌ها، تاریخچه مطالعه و ۳ پروژه قاب ۲بعدی ≈ **۱۵ تا ۴۰ کیلوبایت** (قبل از فشرده‌سازی).
- برای **۱۰٬۰۰۰ دانشجو:** حجم کل پایگاه‌داده ≈ **۱۵۰ تا ۴۰۰ مگابایت** → پس از `pg_dump --format=custom` و `gzip` ≈ **۴۰ تا ۱۱۰ مگابایت** در روز → ۳۰ روز نگهداری ≈ **۱.۲ تا ۳.۳ گیگابایت** کل فضای خارج از سرور!

---

## ۲. تولید و نگهداری امن کلید رمزنگاری (Key Generation & Cold Escrow)

1. تولید کلید ۲۵۶ بیتی روی محیط امن (هرگز کلید را در Git یا `.env` داخل مخزن نگذارید):
   ```bash
   openssl rand -hex 32
   ```
2. قرار دادن کلید در فایل محیطی محافظت‌شده با دسترسی `0600` (فقط خواندنی توسط کاربر سرویس `omran`):
   ```bash
   sudo mkdir -p /etc/daneshgahe-omran /var/backups/daneshgahe-omran
   sudo chmod 700 /etc/daneshgahe-omran /var/backups/daneshgahe-omran
   # قرار دادن DATABASE_BACKUP_URL، BACKUP_ENCRYPTION_KEY، BACKUP_S3_BUCKET_URI و تنظیمات هشدار در:
   # /etc/daneshgahe-omran/backup.env  (chmod 600)
   ```
3. **نگهداری آفلاین (Cold Key Escrow):** یک کپی از `BACKUP_ENCRYPTION_KEY` را در مدیر رمز آفلاین (مانند KeePassXC رمزنگاری‌شده در دو مکان فیزیکی مجزا) ذخیره کنید؛ بدون این کلید، آرشیوهای `OMRANBK1` به‌هیچ‌وجه قابل رمزگشایی نیستند.
4. کلیدهای ضعیف یا پیش‌فرض (`change_me` یا کمتر از ۲۴ کاراکتر) به‌صورت خودکار توسط `validateBackupKeyMaterial` رد می‌شوند.

---

## ۳. فعال‌سازی زمان‌بندی خودکار و هشدار خطا (Automation & Alerting)

### الف) نصب با `systemd` (پیشنهادی روی VPS لینوکس)
```bash
sudo cp infra/backup/systemd/omran-backup.service /etc/systemd/system/
sudo cp infra/backup/systemd/omran-backup.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now omran-backup.timer
sudo systemctl list-timers omran-backup.timer
```
*(جایگزین ساده‌تر: استفاده از `infra/backup/omran-backup.cron.example` با قفل `flock` برای جلوگیری از اجرای هم‌زمان.)*

### ب) هشدار خودکار خرابی بدون نشت اطلاعات (PII-Free Failure Alerting)
در فایل `/etc/daneshgahe-omran/backup.env` حداقل یکی از کانال‌های زیر را تنظیم کنید:
- `BACKUP_ALERT_EMAIL` (+ تنظیمات SMTP موجود) برای ارسال ایمیل هشدار.
- `BACKUP_ALERT_WEBHOOK_URL` (`https://...`) برای ارسال وب‌هوک JSON به سامانه مانیتورینگ.
- تمام پیام‌های خطا پیش از ارسال از فیلتر `redactBackupErrorMessage` عبور می‌کنند تا هیچ آدرس پایگاه‌داده (`postgresql://...`)، گذرواژه (`PGPASSWORD`)، کلید ۲۵۶ بیتی یا هش کاربری در لاگ یا هشدار نشت نکند.

---

## ۴. مکانیزم ضدباززایی حساب‌های حذف‌شده (Tombstone Anti-Resurrection)

در هر نوبت بکاپ (`npm run backend:backup`) دو بسته مجزای رمزنگاری‌شده و دارای `manifest.json` ذخیره و به فضای خارج از سرور ارسال می‌شود:
1. آرشیو پایگاه‌داده (`omran-pg-<timestamp>.enc` + `.manifest.json`) با حداکثر نگهداری ۳۰ روزه.
2. **دفتر سنگ‌قبر (`tombstones-latest.enc` + `.manifest.json`)** که صرفاً شامل هش‌های یک‌طرفه `SHA-256` (`user_id_hash`, `email_hash`) و زمان حذف (`deleted_at`) است و هیچ ایمیل یا داده شخصی به متن ساده ندارد.

هنگام بازیابی از یک بکاپ قدیمی‌تر (`B0` متعلق به پیش از حذف حساب کاربر)، دستور `npm run backend:restore` به‌صورت خودکار:
1. ابتدا یکپارچگی `SHA-256` و احراز اصالت `AES-256-GCM` آرشیو و دفتر سنگ‌قبر را پیش از دست زدن به پایگاه‌داده هدف بررسی می‌کند.
2. بکاپ `B0` را در یک تراکنش روی پایگاه‌داده خالی بازگردانی می‌کند.
3. آخرین دفتر سنگ‌قبر (`tombstones-latest.enc`) را با `deleted_account_tombstones` ادغام کرده و در یک تراکنش اتمیک، هر حساب باززایی‌شده‌ای را که شناسه یا ایمیل هش‌شده آن (با `created_at <= deleted_at`) در دفتر سنگ‌قبر باشد، به‌همراه همه نشست‌ها، یادداشت‌ها و پروژه‌هایش (`ON DELETE CASCADE`) **پیش از باز کردن ترافیک برنامه** پاک می‌کند.

---

## ۵. روش گام‌به‌گام بازیابی اضطراری (Disaster Restore Procedure)

> **هشدار ایمنی:** ابزار `npm run backend:restore` به‌طور پیش‌فرض از بازنویسی پایگاه‌داده غیرخالی جلوگیری می‌کند. همواره ابتدا روی یک پایگاه‌داده **کاملاً خالی جدید** بازیابی کنید، سلامت داده را بسنجید و سپس اتصال برنامه را جابه‌جا کنید.

1. دریافت آرشیو و دفتر سنگ‌قبر از فضای خارج از سرور (`s3 cp` / `rclone copyto`) به مسیر امن با دسترسی `0600`.
2. ساخت یک پایگاه‌داده خالی تازه روی سرور PostgreSQL 16:
   ```bash
   psql -h 127.0.0.1 -U omran_admin -d postgres -v ON_ERROR_STOP=1 \
     -c "CREATE DATABASE omran_recovered OWNER omran_migrator;"
   ```
3. اجرای بازیابی تأییدشده همراه با اعمال خودکار سنگ‌قبرها:
   ```bash
   RESTORE_TARGET_DATABASE_URL="postgresql://omran_migrator:<PASS>@127.0.0.1:5432/omran_recovered" \
   BACKUP_ENCRYPTION_KEY="<256-BIT-HEX-KEY>" \
   RESTORE_ARCHIVE_PATH="/var/backups/daneshgahe-omran/omran-pg-YYYY-MM-DDTHH-MM-SSZ.enc" \
   RESTORE_TOMBSTONE_ARCHIVE_PATH="/var/backups/daneshgahe-omran/tombstones-latest.enc" \
   npm run backend:restore
   ```
4. بررسی خروجی JSON (`plaintextSha256` و `tombstoneEnforcement.resurrectedUserIdsPurged`) و تست سلامت `/api/v1/ready` پیش از تغییر نام پایگاه‌داده و بازگشایی ترافیک.

---

## ۶. اجرای تمرین بازیابی واقعی (Real PostgreSQL 16 Restore Drill)

تمرین بازیابی کامل به‌صورت خودکار هم در خط لوله CI گیت‌هاب (`.github/workflows/ci.yml` ← شغل `backend-postgres`) و هم به‌صورت محلی با Docker Compose قابل اجراست:

```bash
# ۱. بالا آوردن PostgreSQL 16 محلی
docker compose up -d postgres

# ۲. اجرای مایگریشن‌ها روی پایگاه‌داده مبدأ و ساخت پایگاه‌داده کاملاً خالی برای بازیابی
DATABASE_MIGRATOR_URL="postgresql://omran_migrator:omran_local_migrator_only@127.0.0.1:5432/omran_dev" \
  npm run backend:migrate

PGPASSWORD=omran_local_admin_only psql -h 127.0.0.1 -U omran_admin -d postgres -v ON_ERROR_STOP=1 \
  -c "DROP DATABASE IF EXISTS omran_restore_drill; CREATE DATABASE omran_restore_drill OWNER omran_migrator;"

# ۳. اجرای تمرین واقعی: بکاپ رمزنگاری‌شده T0 ← حذف حساب در T1 ← بازیابی B0 روی دیتابیس خالی + ضدباززایی + بررسی UTF-8 فارسی
DRILL_SOURCE_DATABASE_URL="postgresql://omran_migrator:omran_local_migrator_only@127.0.0.1:5432/omran_dev" \
DRILL_BLANK_TARGET_DATABASE_URL="postgresql://omran_migrator:omran_local_migrator_only@127.0.0.1:5432/omran_restore_drill" \
  npm run backend:restore-drill
```

زمان‌های اندازه‌گیری‌شده (`backupMs`, `restoreMs`, `tombstoneEnforceMs`, `totalMs`) از خروجی JSON را در `docs/backend/STATUS.md` ثبت کنید و این تمرین را حداقل **ماهانه یک‌بار** تکرار نمایید.
