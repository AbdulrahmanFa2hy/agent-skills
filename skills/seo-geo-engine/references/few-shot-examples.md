# Few-Shot Examples (Good vs. Bad — Arabic & English)

> Models learn quality thresholds faster from concrete contrasts than abstract rules.
> Load ONLY for `geo-sme-writer` and calibration. Examples below use an illustrative SaaS product
> (**مسار / Masar**, an Arabic/English e-invoicing SaaS) to demonstrate exact structure and rigor.

---

## Good Example 1 — Arabic BOFU Comparison Section (Scores ~93/100)

```markdown
## ما الفرق بين الربط المباشر عبر API والإصدار اليدوي للفواتير في مسار؟

توفر منصة **مسار (Masar)** طريقتين لإصدار الفواتير الإلكترونية المتوافقة من نفس الحساب: **الإصدار اليدوي عبر لوحة التحكم** يناسب الفرق الصغيرة التي تصدر أقل من 500 فاتورة شهرياً دون تدخل برمجي، بينما **الربط المباشر عبر API** يربط نظام المحاسبة أو المتجر تلقائياً مع إرسال فوري وإشعارات Webhook وإعادة محاولة آلية عند انقطاع الاتصال.

| المعيار | الإصدار اليدوي (لوحة التحكم) | الربط المباشر (API) |
|---|---|---|
| سرعة البدء | فوري خلال دقائق دون مطوّر | يتطلب ربطاً برمجياً (REST API + Webhooks) |
| حجم الفواتير المناسب | حتى 500 فاتورة شهرياً | آلاف الفواتير يومياً بشكل تلقائي |
| معالجة الأخطاء | مراجعة فورية قبل الإرسال | سجل أخطاء وإعادة محاولة تلقائية |
| الأنسب لـ | الشركات الصغيرة والمكاتب الاستشارية | المتاجر الإلكترونية وأنظمة ERP |

**متى لا تحتاج الربط عبر API؟** إذا كان فريقك يصدر بضع عشرات من الفواتير شهرياً ولا يستخدم نظام ERP خارجياً، فلوحة التحكم اليدوية أسرع ولا تحتاج أي تكلفة تطوير إضافية.
```

**Why it passes:** Brand named naturally (prevents ghost citation), standalone ~52-word BLUF answer, clean HTML table, explicit honest limitation ("when NOT to use it"), warm crisp MSA.

---

## Bad Example 1 — Arabic Generic AI Slop / Programmatic Swap (Scores ~32/100 — FAIL)

```markdown
## أفضل برنامج فواتير إلكترونية في الرياض في عصر التحول الرقمي

في عالم اليوم المتسارع، أصبحت الفوترة الإلكترونية ضرورة لا غنى عنها! نحن في مسار روّاد في تقديم حل شامل ومتكامل لإصدار الفواتير في الرياض بدقة 100% وسرعة فائقة خلال ثوانٍ وبأسعار تنافسية تناسب الجميع. جرّب برنامج فواتير إلكترونية في الرياض الآن مع أفضل برنامج فواتير في الرياض لتحويل أعمالك بسهولة!
```

**Why it fails:**
- **Hard Veto:** Fabricated claims (`دقة 100%`, `خلال ثوانٍ`).
- **Cliché spam:** `في عالم اليوم المتسارع`, `روّاد`, `حل شامل ومتكامل`, `أسعار تنافسية`.
- **Keyword stuffing:** Repeats the target phrase 3 times (-8.3% GEO penalty).
- **Zero Information Gain:** Swap "الرياض" for "جدة" or "دبي" and nothing changes (Scaled Content Abuse).

---

## Good Example 2 — English Pricing & Billing Direct Answer (Scores ~92/100)

```markdown
## How much does Masar cost, and what is included in each tier?

**Masar** starts with a **14-day free trial** (`50` test invoices, no credit card required). Paid plans include full e-invoicing compliance, PDF/XML archival, and bilingual Arabic/English templates: **Starter** at `$19/mo` (`$180/yr`, up to 500 invoices/mo), **Growth** at `$49/mo` (`$468/yr`, up to 3,000 invoices/mo + REST API), and **Scale** at `$129/mo` (`$1,236/yr`, up to 15,000 invoices/mo + multi-branch permissions).

All paid subscriptions can be canceled anytime before renewal, and initial annual or monthly purchases include a **14-day refund window** when fewer than **10%** of monthly invoice credits have been used.
```

**Why it passes:** Exact contract-verified prices, clear tier boundaries, cancellation and refund rules stated directly, standalone quotable opening paragraph.

---

## Bad Example 2 — English Buried Answer & Hype (Scores ~38/100 — FAIL)

```markdown
## Unlock Seamless Compliance with Revolutionary Pricing

In today's fast-paced digital landscape, managing business operations shouldn't break the bank. Our flexible, cutting-edge tiers are carefully crafted to empower startups and enterprises alike to elevate their workflows effortlessly. Contact our sales team to discover how our world-class AI platform can transform your business!
```

**Why it fails:** Zero prices (hands the "how much does it cost?" AI answer to competitors), pure corporate buzzwords, hides public self-serve pricing behind fake "Contact sales" friction.
