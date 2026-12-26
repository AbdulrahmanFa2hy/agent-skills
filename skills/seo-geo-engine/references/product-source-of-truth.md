# Product Source of Truth — Template & Verification Checklist

> **Rule:** Every agent in `seo-geo-engine` MUST treat the active project's verified Source of
> Truth as the sole factual authority for product claims. Any claim not grounded in the codebase,
> pricing contracts, or legal docs is FORBIDDEN and causes an instant Red-Team Critic VETO (`0/100`).
>
> On any new project, populate this template (e.g., at `docs/seo/product-source-of-truth.md`)
> directly from the repository before running `geo-sme-writer` or `geo-red-team-critic`.

---

## 1. Canonical Entity & Positioning

- **Canonical Arabic Name** *(if bilingual)*: `[Arabic Brand Name]`
- **Canonical English / Latin Name**: `[English Brand Name]`
- **Canonical Bilingual Pair**: `[Arabic Name (English Name)]`
- **Primary Domain**: `https://example.com`
- **Category**: `[Exact product category — e.g., B2B invoicing SaaS, AI video editor]`
- **Disambiguating Description (What it IS and IS NOT)**:
  - **AR:** `[Product] منصة برمجية لـ... — وليست [common misconception].`
  - **EN:** `[Product] is a software platform for... — it is not [common misconception].`
- **Official Support & Billing Email**: `support@example.com`
- **Editorial Standard Anchor**: `/about#editorial-standard` (or equivalent)
- **Verified External `sameAs` Profiles**: Driven strictly from verified env/config URLs; NEVER fabricate placeholder social links.

---

## 2. Feature Flags & Compliance / Review Gates

Document any feature flag that toggles public capabilities or sensitive terminology:
- **Flag Name(s):** `[e.g., NEXT_PUBLIC_FEATURE_X]`
- **When Disabled:** List exact terms/features that MUST NOT appear on public pages, FAQs, JSON-LD, or `/llms.txt`.
- **When Enabled:** State exact consent, permission, or disclosure wording required.

---

## 3. Core Modes / Workflows (Verified From Code)

| Capability | Mode / Tier A | Mode / Tier B |
|---|---|---|
| **Primary Use Case** | `[Verified behavior]` | `[Verified behavior]` |
| **Speed / Processing** | `[Verified behavior]` | `[Verified behavior]` |
| **Key Limits** | `[Exact limits from code]` | `[Exact limits from code]` |
| **Export / Integrations** | `[Supported formats]` | `[Supported formats]` |
| **Best For** | `[Ideal buyer/workflow]` | `[Ideal buyer/workflow]` |

---

## 4. Verified Pricing, Quotas, Billing & Refunds

- **Code Source Files:** `[e.g., src/config/pricing.ts, src/content/legal.ts]`
- **Last Verified Date:** `YYYY-MM-DD`
- **Pricing Unit / Credits Model:** `[Explain exact billing unit clearly]`

| Plan | Monthly | Annual | Included Quota / Limits | Key Gates |
|---|---|---|---|---|
| **Free / Trial** | `$0` | — | `[Exact quota & duration]` | `[Card required? Yes/No]` |
| **Starter** | `$X/mo` | `$Y/yr` | `[Exact quota]` | `[Exact limits]` |
| **Pro** | `$X/mo` | `$Y/yr` | `[Exact quota]` | `[Exact limits]` |
| **Enterprise** | `Custom` | `Custom` | `[Custom terms]` | `[Contact path]` |

- **Payment Gateways / MoR:** `[e.g., Stripe / Polar / Paddle / local wallets — exact verified list]`
- **Refund & Cancellation Policy:** `[Exact window, usage cap, and renewal rules from legal docs]`

---

## 5. Honest Capability & Beta Disclosures

- **Live GA Features:** `[List strictly verified production capabilities]`
- **Beta / Experimental Features:** `[Must be labeled honestly as Beta / تجريبي]`
- **Planned / Coming Soon:** `[NEVER market as live; label explicitly or omit]`

---

## 6. Hard Boundaries — What the Product Does NOT Do (NEVER Claim!)

1. **No prohibited or non-compliant behavior** (list platform policy boundaries, e.g., DRM, scraping, store policies).
2. **No unverified latency, uptime, or accuracy SLAs** unless backed by a dated benchmark artifact in the repository.
3. **No fake customer testimonials, fake star ratings, or unapproved customer logos** (never fabricate `AggregateRating` schema).
4. **No guaranteed AI search rankings or citations** (never promise users that any single edit guarantees ChatGPT/Gemini citations).
5. **No invented `hreflang` codes** (use strictly valid ISO 639-1 / ISO 3166-1 codes such as `ar`, `en`, `ar-SA`, `x-default`).
