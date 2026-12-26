# Voice, Tone & Bilingual Craft (AR + EN)

## 1. Default Brand Voice Baseline

Adapt to the project's documented brand personality if one exists; otherwise default to a
**calm, capable, respectful product companion**:
- **Clear (`واضح`)**: Plain words first. One idea per sentence.
- **Warm (`دافئ`)**: Human and encouraging without being overly casual, jokey, or childish.
- **Trustworthy (`موثوق`)**: Honest about time, limits, privacy/rights, and errors — never hides
  tradeoffs, never exaggerates.
- **Effortless (`سلس`)**: Focuses on what the user gains or can do next, never on server internals.

### Arabic Standard: فصحى معاصرة بسيطة ودافئة
- Style benchmark: **Apple / Google / Notion Arabic UI**.
- Universally natural across Egypt, Gulf, Levant, and Maghreb users — avoid stiff bureaucratic
  phrasing and avoid localized slang in core UI chrome (unless the product explicitly uses a
  regional dialect as its brand identity).
- Prefer active, gentle verbs over stiff nominalizations:
  - Good: `ابدأ الآن` / `جرّب مرة أخرى` / `اختر اللغة` / `احفظ التغييرات`
  - Avoid: `قم بالبدء في العملية` / `يرجى إعادة المحاولة لاحقاً` / `الرجاء القيام باختيار اللغة`
- Avoid filler politeness prefixes (`يرجى`، `فضلاً`، `عزيزي المستخدم`، `نعتذر عن أي إزعاج`) in
  microcopy — respect the user's time with direct kindness.

### English Standard: Clean, Modern Product English
- Concise, sentence-case UI labels (`Start export`, `Try again`, `Syncing changes...`).
- Transcreate rather than translate literally:
  - AR: `ثوانٍ ويكون ملفك جاهزاً... (15ث)`
  - EN: `Your file will be ready in a moment... (15s)` *(not "Seconds and your file is ready")*

---

## 2. Tone Spectrum (Adapts to User Emotion)

| Context | User Feeling | Tone Target | Example (AR / EN) |
| :--- | :--- | :--- | :--- |
| **Waiting / Preparing** | Impatient, unsure if stuck | Calm, reassuring, progress-oriented | AR: `جاري تجهيز المشروع ومزامنة التغييرات... (15ث)`<br>EN: `Preparing your project and syncing... (15s)` |
| **Success / Completion** | Relieved, excited | Warm, concise, action-ready | AR: `اكتمل التصدير — جاهز للتحميل`<br>EN: `Export ready — download now` |
| **Error / Interruption** | Frustrated, blocked | Empathetic, honest, immediately actionable | AR: `انقطع الاتصال مؤقتاً. أعد المحاولة للاستئناف من نفس الخطوة.`<br>EN: `Connection dropped briefly. Try again to pick up where you left off.` |
| **Destructive / Warning** | Cautious, protective | Direct, firm, zero drama | AR: `سيُحذف حسابك وجميع مشاريعك نهائياً ولا يمكن التراجع.`<br>EN: `Your account and all saved projects will be permanently deleted.` |
| **Marketing / Upgrade** | Curious, evaluating | Value-led, confident, factual | AR: `أنجز عملك في دقائق مع تحكّم كامل بالتفاصيل والتصدير الفوري.`<br>EN: `Finish in minutes with full creative control and instant exports.` |

---

## 3. RTL, BiDi & Typography Hygiene

1. **Numbers & Countdowns**:
   - Use compact units in tight UI: `(18ث)` in AR, `(18s)` in EN.
   - Keep digits consistent (Western `0-9` is the cleanest default for SaaS timers, timestamps
     `02:15`, percentages `75%`, and quotas `12 دقيقة` across Arabic locales).
2. **Mixed-Language Strings**:
   - Keep English product/format names (`YouTube`, `PDF`, `MP4`, `CSV`, `Google`, `Apple`) clean
     without unnecessary quotation marks.
   - Avoid starting an Arabic sentence with an English word when possible (prevents BiDi
     punctuation inversion); lead with an Arabic anchor word (e.g., `الصق رابط الملف...` instead
     of `URL رابط الصق...`).
3. **Punctuation**:
   - Use Arabic comma `،` and Arabic question mark `؟` in Arabic strings; standard `,` and `?` in
     English.
   - No exclamation marks (`!`) in errors, warnings, or routine status labels; use sparingly only
     for genuine celebrations.
   - Ellipsis `...` on active ongoing states (`جاري حفظ التغييرات...`), no trailing period on
     buttons, badges, or single-line labels.
4. **Emoji Policy**:
   - **External OS Notifications (Android/iOS Push)**: **ZERO emojis** — keep system notifications
     editorial, calm, and clean across all OS versions.
   - **In-app UI chrome (HUDs, Editors, Errors, Modals)**: Prefer clean SVG icons over raw emojis.
   - **Marketing / Onboarding**: Minimal and purposeful only if the design explicitly uses them.
