# ممیزی آزمایشگاه‌های تعاملی و شبیه‌سازهای سه‌بعدی (3D & WebGL Labs Audit)

در مخزن **۹ ماژول ایجادکننده `THREE.WebGLRenderer`** شناسایی و از نظر چرخه حیات WebGL، مدیریت حافظه GPU، پایداری چرخه ورود/خروج مکرر، احترام به `prefers-reduced-motion` و تجربه لمسی بررسی شدند (فاز ۹ — تکمیل عمیق).

---

## ۱. ماتریس ۱۰ شاخصه چرخه حیات تمام ۹ موتور WebGL

| # | ماژول (`src/...`) | LOC | `touchAction` | `ResizeObserver` | `ctxLost` | `ctxRestored` | `reducedMotion` | `softwareWebGL` | `visPause` | `cancelRAF` | `disposeGeoMat` | `renderLists` | امتیاز |
|---|---|---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| 1 | `components/animations/Advanced3DViewer.tsx` | 597 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **10/10** |
| 2 | `components/animations/TopicAnimationPlayer.tsx` | 1,218 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **10/10** |
| 3 | `components/mechanics/CantileverVideoReplica.tsx` | 1,015 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **10/10** |
| 4 | `components/mechanics/Mechanics3DViewer.tsx` | 4,096 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **10/10** |
| 5 | `components/structural/StructuralAnimationStudio.tsx` | 2,018 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **10/10** |
| 6 | `components/chopra/Chopra3DViewport.tsx` | 949 | ✅ | ✅ | ✅ | ✅ | ⚠️ (والد) | ✅ | ✅ | ✅ | ✅ | ✅ | **9/10** |
| 7 | `components/road-lab/scene.ts` | 232 | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | **9/10** |
| 8 | `lib/steel_connections_3d/engine.ts` | 1,199 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ⚠️ (تقاضامحور) | ✅ | ✅ | ✅ | **9/10** |
| 9 | `components/soil-lab/scene.ts` | 290 | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ⚠️ (تقاضامحور) | ✅ | ✅ | ✅ | **8/10** |

> **توضیح دقیق ردیف‌های ۶، ۸ و ۹:**
> - در `Chopra3DViewport.tsx`، وضعیت `isPlaying` از طریق prop به کامپوننت داده می‌شود (۶ کامپوننت والد چوپرا `prefersReducedMotion` را چک می‌کنند، اما خود `Chopra3DViewport` گارد داخلی ندارد).
> - در `soil-lab/scene.ts` و `steel_connections_3d/engine.ts`، رندر **تقاضامحور (on-demand)** است و در زمان بیکاری حلقه `requestAnimationFrame` پیوسته نمی‌چرخد؛ افزون بر این، `steel_connections_3d/engine.ts` در حالت Software WebGL pacing `28ms` دارد تا نخ اصلی مسدود نشود.
> - هر دو موتور `soil-lab/scene.ts` و `road-lab/scene.ts` شنونده `webglcontextlost` دارند اما **`webglcontextrestored`** را برای بازیابی خودکار بوم ثبت نکرده‌اند (`BUG-ARCH-001`).

---

## ۲. تست‌های زنده مرورگر و بررسی نشت حافظه (Headless Chromium — `390×844`)

1. **آزمایشگاه سه‌بعدی مکانیک خاک (`/faculty/fac03` → `soil-lab/scene.ts`) — تست ۳ چرخه مکرر ورود و خروج:**
   - رندر بوم `372×336px` با `touchAction: "none"` و **۰ خطای کنسول**.
   - سنجش `performance.memory.usedJSHeapSize` در ۳ چرخه پیاپی باز کردن و بستن کامل آزمایشگاه سه‌بعدی:
     - چرخه ۱: ورود `202 MB` → خروج `202 MB`
     - چرخه ۲: ورود `202 MB` → خروج `202 MB`
     - چرخه ۳: ورود `202 MB` → خروج `202 MB`
   - **نتیجه:** رشد حافظه کاملاً صفر (`0 MB delta`)؛ پاکسازی `kit.dispose(scene)` و `renderer.renderLists.dispose()` بدون نشت حافظه کار می‌کند.
2. **استودیو انیمیشن‌ها و اتصالات فولادی سه‌بعدی (`/animations`):**
   - بوم اولیه FEM و تب «اتصالات فولادی سه‌بعدی» (`360×305px`, `touchAction: "none"`) هر دو با **۰ خطای کنسول** و بدون کرش رندر شدند.
   - **نقص‌های UI/A11y تاییدشده روی `/animations`:**
     - **`BUG-A11Y-001` (P2):** فاقد تگ `<h1>` و دارای **۲۴ کنترل لمسی زیر ۴۰px** (نظیر لینک `خانه 23×21px`).
     - **`BUG-UI-005` (P2):** بریدگی سخت تب دوم «اتصالات فولادی سه‌بعد...» در عرض `390px`.
     - **`BUG-TYPO-001` (P2):** ۷ برچسب متنی ریز `10px`–`11px` خارج از فرمول‌ها.
3. **استودیو دینامیک سازه‌های چوپرا (`/calculators/chopra_dynamics`):**
   - بارگذاری با `<h1>` معتبر («استودیوی جامع دینامیک سازه‌های چوپرا (SDOF/MDOF/RHA/CQC)»)، **`0px` سرریز افقی** و **۰ خطای کنسول** در عرض `390×844`.
   - بوم سه‌بعدی `Chopra3DViewport` در نمای اولیه مانت نمی‌شود و به‌صورت تنبل در تب‌های تحلیلی مربوطه فعال می‌گردد (رویکرد خوب برای جلوگیری از مصرف GPU اضافه در بارگذاری اولیه).
4. **محدودیت تست سخت‌افزاری (`BLOCKED`):**
   - سنجش واقعی نرخ فریم (FPS) روی GPU گوشی‌های موبایل واقعی (iOS Safari / Android Chrome) و شرایط `webglcontextlost` ناشی از پس‌زمینه رفتن سیستم‌عامل به دلیل محیط Headless SwiftShader در حالت `BLOCKED` ثبت می‌شود.

---

## ۳. نکات معماری و یکپارچگی داده در آزمایشگاه‌های سه‌بعدی
- **`Mechanics3DViewer.tsx` (۴٬۰۹۶ خط)** و **`StructuralAnimationStudio.tsx` (۲٬۰۱۸ خط):** هر دو از نظر پاکسازی WebGL عالی‌اند (۱۰/۱۰)، اما اندازه بیش‌ازحد فایل واحد، نگهداری و تست واحد آن‌ها را پرریسک کرده است (`BUG-ARCH-001`).
- داده‌های ذخیره شده آزمایشگاه خاک (`soil-lab` runs) و تنظیمات چوپرا (`civil_uni_chopra_studio_v1`) و راهسازی خارج از پاکسازی خروج (`BUG-DATA-002`) و بکاپ JSON (`BUG-DATA-003`) هستند.
