# UX Copy Scenario Playbook (7 Core Product Scenarios)

## 1. Wait, Loading & Progressive States (Truthful Labor Illusion)

Never show a frozen spinner for > 5 seconds without honest progress feedback, and never invent
fake steps that are not actually running.

### A. Async / File Processing
- **Single-line (compact UI)**:
  - AR: `جاري تجهيز الملف... ({remainSec}ث)`
  - EN: `Preparing your file... ({remainSec}s)`
- **Progressive Stages (when wait > 5s, tie strictly to real pipeline phases)**:
  1. Stage 1 (Upload / Read): AR `جاري قراءة الملف...` | EN `Reading your file...`
  2. Stage 2 (Core processing): AR `جاري معالجة المحتوى...` | EN `Processing content...`
  3. Stage 3 (Finalize / Sync): AR `جاري التجهيز النهائي...` | EN `Wrapping up...`

### B. Live / Streaming Buffer Tradeoffs
- **Primary (Positive action + countdown)**:
  - AR: `جاري تجهيز البث... ({remainSec}ث)`
  - EN: `Preparing live stream... ({remainSec}s)`
- **Secondary Subtext (Honest transparency, smaller/muted)**:
  - AR: `يعمل البث بفارق {targetSec} ثانية لضمان دقة المزامنة`
  - EN: `Stream runs {targetSec}s behind live for accurate sync`

---

## 2. Error States & Recovery (Formula: What Happened + Next Action)

Never leave the user at a dead end. Always pair an error with a concrete recovery button or hint:

| Failure Case | AR Copy | EN Copy | Recovery CTA |
| :--- | :--- | :--- | :--- |
| **Protected / Private resource** | `هذا المحتوى خاص أو محمي ولا يمكن الوصول إليه مباشرة. يمكنك رفع ملف لديك صلاحية استخدامه.` | `This content is private or protected and can't be accessed directly. Upload an authorized file instead.` | `رفع ملف` / `Upload file` |
| **Empty / Unreadable input** | `لم نجد محتوى قابلاً للمعالجة في هذا الملف. تأكّد من الصيغة وجرّب ملفاً آخر.` | `We couldn't find readable content in this file. Check the format and try another file.` | `اختيار ملف آخر` / `Choose another file` |
| **Network drop mid-task** | `انقطع الاتصال مؤقتاً. أعد المحاولة للاستئناف من نفس الخطوة.` | `Connection dropped briefly. Try again to resume from this step.` | `استئناف` / `Resume` |
| **Timeout / Overloaded upstream** | `استغرقت العملية وقتاً أطول من المعتاد. جرّب مرة أخرى بعد لحظات.` | `This took longer than usual. Please try again in a moment.` | `إعادة المحاولة` / `Try again` |
| **Validation error (form field)** | `أدخل بريداً إلكترونياً صحيحاً لإرسال رابط التفعيل.` | `Enter a valid email address so we can send your confirmation link.` | Inline field focus |
| **Session expired** | `انتهت جلستك لحماية حسابك. سجّل الدخول للمتابعة من حيث توقّفت.` | `Your session expired to keep your account safe. Sign in to continue.` | `تسجيل الدخول` / `Sign in` |

---

## 3. Trust, Privacy, Consent & Destructive Actions

- **Rights / Authorization Confirmation**:
  - AR: `تأكّد من امتلاكك صلاحية استخدام هذا المحتوى قبل المتابعة.`
  - EN: `Make sure you have permission to use this content before continuing.`
- **Account / Data Deletion**:
  - State **exact impact** + **irreversibility** + **explicit confirmation verb** (never generic
    "OK" / "نعم" / "Confirm"):
  - AR Body: `سيُحذف حسابك وجميع بياناتك ومشاريعك نهائياً ولا يمكن استعادتها.`
  - EN Body: `Your account, data, and projects will be permanently deleted and cannot be recovered.`
  - AR Button: `حذف الحساب نهائياً` | EN Button: `Delete account permanently`
- **Permission Reassurance (Browser Extension / Mobile OS)**:
  - Explain **minimum scope** + **what you do NOT access**:
  - AR: `نصل فقط إلى الصفحة المفتوحة لتشغيل الأداة، ولا نقرأ سجل التصفح.`
  - EN: `We only access the active tab to run the tool — never your browsing history.`

---

## 4. Billing, Quotas & Free Trials

- **Approaching limit (≤ 15% left)**:
  - AR: `تبقّى {remainingAmount} في رصيدك. يمكنك الترقية في أي وقت لضمان استمرار العمل دون انقطاع.`
  - EN: `{remainingAmount} left in your balance. Upgrade anytime to keep working without interruption.`
- **Quota exhausted**:
  - AR: `انتهى رصيد باقتك الحالية. رقّ باقتك لإكمال هذا الإجراء.`
  - EN: `You've used all credits on your current plan. Upgrade to finish this task.`
- **Zero-cost reassurance (prevent fear of surprise charges)**:
  - AR: `المعاينة مجانية — لا يُخصم من رصيدك إلا عند بدء المعالجة الفعلية.`
  - EN: `Previewing is free — credits are only used when you start processing.`

---

## 5. Empty States & Onboarding

Formula: **1-sentence friendly state + value/next step + 1 primary CTA**:
- Empty Dashboard:
  - AR: `لا توجد مشاريع بعد. أنشئ أول مشروع أو ارفع ملفاً لتبدأ خلال ثوانٍ.`
  - EN: `No projects yet. Create your first project or upload a file to get started in seconds.`
- Empty Search Results:
  - AR: `لم نعثر على نتائج مطابقة لـ «{query}». جرّب كلمات أبسط أو أزل بعض الفلاتر.`
  - EN: `No results found for "{query}". Try broader terms or clear a filter.`

---

## 6. Surface Character & Layout Budgets

| Surface | Max Budget | Rules |
| :--- | :--- | :--- |
| **Overlay / Compact HUD** | Primary ≤ 55 chars (1 line); optional subtext ≤ 65 chars | Ultra-compact, never block primary content |
| **Extension Popup / Menu** | Labels ≤ 28 chars; hints ≤ 70 chars | Scannable in < 2 seconds, 2–3 word buttons |
| **Mobile UI & Bottom Sheets** | CTA ≤ 22 chars; body ≤ 110 chars | Thumb-friendly verbs, clear hierarchy, RTL-safe |
| **OS Push Notifications** | Title ≤ 40 chars; Body ≤ 90 chars | **ZERO emojis**, immediate context + tap outcome |
| **Web App / Studio** | Concise labels + crisp 1-line helper tips | Precision terminology matching project Glossary |
| **Marketing / Pricing / SEO** | Scannable H1 ≤ 60 chars; value-first subhead | Fact-checked against product truth & live tiers |

---

## 7. Accessibility Copy

- Every icon-only button or status indicator MUST provide a clear `aria-label` (web/extension) or
  `accessibilityLabel` (mobile) in both AR and EN.
- Never rely on color, dots, or animation alone — pair with explicit status text (e.g.,
  `متصل الآن` / `Connected`, `جاري الحفظ` / `Saving`).
- Live countdowns or fast-ticking timers should avoid spamming screen readers every second: update
  `aria-live="polite"` on meaningful stage transitions rather than every 1s tick.
