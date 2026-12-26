# Red-Team Critic Scoring Rubric, Hard Vetoes & Anti-Patterns

> Used exclusively by `geo-red-team-critic` during blind adversarial evaluation.
> Grounded in: Google Search Quality Rater Guidelines (Scaled Content Abuse & Freshness),
> LearnGEO, Tasadr, and Aggarwal et al. (`arXiv:2311.09735`).

---

## 1. Hard Veto Triggers (INSTANT FAIL — Score `0/100`)

Reject the draft IMMEDIATELY before scoring if ANY single trigger is present:

1. **Product Hallucination / Capability Overclaim:** Claims a `planned` or `beta` feature is
   live GA, ignores an active feature flag / compliance gate, claims unsupported platform
   capabilities, or contradicts the project's verified Source of Truth.
2. **Pricing or Policy Mismatch:** Any price, credit/quota count, trial duration, refund rule,
   or payment gateway disagrees with the project's live pricing config or legal pages.
3. **Invented Metrics or Unsourced Competitor Claims:** Fabricated latency/accuracy SLAs
   ("99.9% accuracy in 2 seconds"), made-up percentages, fake customer testimonials/ratings, or
   competitor comparisons lacking a public source + observation date.
4. **Scaled Content Abuse / Duplicate Intent:** Thin template-swap copy that merely replaces a
   city/industry/dialect/synonym without genuinely distinct intent and Information Gain.
5. **Fake Freshness (QRG Violation):** Bumping `dateModified` / `<lastmod>` or writing
   "Updated [Month Year]" without substantive content edits.
6. **Hidden or Broken Markup:** JSON-LD containing invisible FAQs/breadcrumbs/ratings, loose `@id`
   references not defined on the same page, or invented `hreflang` codes.

---

## 2. 100-Point Scoring Rubric (Pass Gate: `>= 85/100` + Zero Hard Vetoes)

| Pillar | Weight | What Earns Full Marks | Common Deductions |
|---|---:|---|---|
| **1. Product Truth & Compliance** | **30** | 100% alignment with the project's Source of Truth; explicit honest tradeoffs (when the product IS and IS NOT the right fit); verified dates on any external claim. | Minor ambiguity on feature gating (-5); missing tradeoff disclosure on comparison (-8); any factual error = **HARD VETO**. |
| **2. GEO Extractability & Citation Readiness** | **25** | Clear 40–60 word BLUF answer directly under each H2/H3 question; brand named naturally to prevent ghost citations; clean HTML `<table>` for specs/prices; Query Fan-Out covered (1 question/section). | Buried answer after intro fluff (-8); anonymous passage with no brand anchor (-4); wall of prose instead of comparison table (-6); two intents mixed in one section (-4). |
| **3. Information Gain & E-E-A-T Depth** | **25** | Original real-world examples, concrete workflows, transparent pricing/unit math, or evaluation criteria not found in generic top-5 results; zero generic filler; zero keyword stuffing. | Rehashed "101" definitions everyone writes (-10); keyword stuffing (-8); unsupported superlatives (-5); missing original example (-6). |
| **4. Technical Quality & Arabic / UX Readability** | **20** | Native warm MSA Arabic (or idiomatic English, never literal translation); NN/g Layer-Cake headings; F-Pattern scannability; valid `@graph` matching visible text; self-referencing canonical & clean RTL/BiDi tokens. | Stiff translated Arabic (-8); vague marketing headings that hide meaning (-5); dense paragraphs > 4 lines (-4); missing/invalid canonical or `@graph` issue (-6). |

---

## 3. Anti-Patterns Blacklist (Automatic Deductions / Rewrite Required)

### Forbidden Arabic AI Clichés & Fluff
- «في عالم اليوم المتسارع...» / «في عصر الذكاء الاصطناعي الحديث...»
- «نحن روّاد في مجال...» / «نسعى دائماً لإرضاء عملائنا...»
- «حل شامل ومتكامل لكل احتياجاتك» (بدون تحديد لمن ولماذا)
- «بأسعار تنافسية ومناسبة للجميع» (بدل ذكر الرقم الحقيقي)
- «دقة 100%» / «بضغطة زر واحدة وبشكل سحري»
- مصطلحات كودية داخلية في النصوص التسويقية أو الواجهات: «فشل غير متوقع»، «خادم»، «API error»

### Forbidden English AI Clichés & Fluff
- "In today's fast-paced digital landscape..." / "In the ever-evolving world of AI..."
- "All-in-one game-changing / revolutionary / cutting-edge solution"
- "Unlock the power of..." / "Seamlessly elevate your..."
- "Contact us for pricing" when public self-serve tiers exist
- Generic button labels ("Submit", "Click here", "Learn more" without context)

---

## 4. Loop Termination & Escalation Policy

- **Round 1 `< 85`:** Return concrete, quote-referenced fix instructions routed to the exact owner
  (`geo-sme-writer` for prose/facts/BLUF; `geo-tech-optimizer` for HTML/tables/Schema).
- **Round 2 `< 85`:** Do NOT loop a third time automatically. Emit `ESCALATE_TO_HUMAN` with:
  (a) current score breakdown, (b) unresolved blockers, and (c) exact human decision or missing
  product proof needed.
