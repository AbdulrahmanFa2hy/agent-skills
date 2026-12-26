# Terminology Glossary Template & Programmer-Jargon Anti-Patterns

Maintain **one canonical term** per concept across web, mobile, extensions, docs, and
notifications. Mixing synonyms (`الباقة` vs `الاشتراك` vs `الخطة` or `الرصيد` vs `الكوتا`)
quietly erodes product trust.

## 1. Unified Product Glossary Starter (Adapt Per Project)

Before writing a large feature or page, verify or extend these canonical pairs for the active
project:

| Concept | Canonical AR | Canonical EN | Avoid |
| :--- | :--- | :--- | :--- |
| Workspace / Project | `المشروع` / `مساحة العمل` | `Project` / `Workspace` | `البروجيكت` / `الوورك سبيس` |
| Plan / Subscription | `الباقة` | `Plan` | Mixing `الخطة` and `الباقة` on the same page |
| Quota / Remaining Balance | `الرصيد المتبقي` | `Remaining balance` / `Remaining credits` | `الكوتا` / `التوكنز` |
| Export / Download | `تصدير` / `تحميل` | `Export` / `Download` | `داونلود` / `إخراج ملف` |
| Settings / Preferences | `الإعدادات` | `Settings` | `التفضيلات` (unless clearly distinct) |
| Permissions | `الأذونات` / `الصلاحيات` | `Permissions` | `البيرمشنز` |
| Retry action | `إعادة المحاولة` / `جرّب مرة أخرى` | `Try again` | `إعادة الإرسال` / `Refresh` |
| Cancel / Dismiss | `إلغاء` / `إغلاق` | `Cancel` / `Close` | `تجاهل` (unless actually discarding edits) |
| Syncing | `جاري المزامنة...` | `Syncing...` | `جاري التحديث التلقائي للبيانات` |
| Processing / Preparing | `جاري التجهيز...` | `Preparing...` | `جاري التخزين المؤقت...` |

> **Project Rule**: Add domain-specific terms (e.g., medical, fintech, media, e-commerce) to the
> project's own glossary file once so every screen uses the exact same Arabic and English words.

---

## 2. Programmer-Jargon Anti-Patterns (Never Ship These)

| ❌ Programmer / Negative Copy | Why It Hurts UX | ✅ User-Centered Replacement (AR / EN) |
| :--- | :--- | :--- |
| `جاري تأخير البث 20 ثانية لتجهيز المعالجة... (18ث)` | Opens with negative word "تأخير" (delay) — makes waiting feel slower and broken. | **Primary AR**: `جاري تجهيز البث ومزامنته... (18ث)`<br>**Subtext AR**: `يعمل البث بفارق 20 ثانية لضمان دقة المزامنة`<br>**Primary EN**: `Preparing stream and syncing... (18s)`<br>**Subtext EN**: `Runs 20s behind live for smooth sync` |
| `جاري التخزين المؤقت...` | Cold technical translation of "Buffering". | AR: `جاري المزامنة...` / `جاري التجهيز...`<br>EN: `Syncing...` / `Loading...` |
| `حدث خطأ غير متوقع (500)` | Scary, unhelpful, leaks HTTP internals. | AR: `تعذّر إكمال الطلب حالياً. جرّب مرة أخرى بعد لحظات.`<br>EN: `We couldn't complete this right now. Try again in a moment.` |
| `فشل استدعاء مزود الخدمة (Upstream timeout)` | Leaks backend vendor orchestration. | AR: `استغرقت المعالجة وقتاً أطول من المعتاد. أعد المحاولة الآن.`<br>EN: `This took longer than usual. Please try again.` |
| `انتهت الكوتا الخاصة بك` | Non-Arabic loanword + dead-end phrasing. | AR: `انتهى رصيدك في الباقة الحالية. اختر باقة أعلى للمتابعة.`<br>EN: `You've used all credits on your current plan. Upgrade to continue.` |
| `الإدخال غير صالح` / `الرابط غير صالح` *(alone)* | Blames user without showing what IS valid. | AR: `أدخل رابطاً صحيحاً (مثل https://example.com) للمتابعة.`<br>EN: `Enter a valid link (for example, https://example.com) to continue.` |
| `محتوى محمي بـ DRM — غير مدعوم` | Jargon ("DRM") without recovery path. | AR: `هذا الملف محمي ولا يمكن معالجته مباشرة. يمكنك رفع نسخة لديك صلاحية استخدامها.`<br>EN: `This file is protected and can't be processed directly. Upload an authorized copy instead.` |
| `تم رفض الإذن` | Cold and abrupt. | AR: `لإرسال إشعار عند اكتمال المهمة، اسمح بالإشعارات من إعدادات الجهاز.`<br>EN: `Enable notifications in device settings to get alerted when processing finishes.` |
| `لا توجد بيانات` | Robotic empty state with no guidance. | AR: `لا توجد مشاريع بعد. أنشئ أول مشروع أو ارفع ملفاً للبدء.`<br>EN: `No projects yet. Create your first project or upload a file to get started.` |
| Claiming steps that aren't running (e.g., "Analyzing images..." on a text-only request) | Breaks user trust once noticed. | Describe ONLY the actual pipeline steps executing for the current mode. |
