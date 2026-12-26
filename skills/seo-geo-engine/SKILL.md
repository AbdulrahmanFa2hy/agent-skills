---
name: seo-geo-engine
description: >-
  Multi-agent SEO & Generative Engine Optimization (GEO) system for bilingual (Arabic +
  English) or single-language SaaS and web products, with 5 isolated specialists,
  adversarial Red-Team critique, and built-HTML verification (Researcher -> Architect ->
  SME Writer -> Technical/GEO Optimizer -> Red-Team Critic). Use whenever planning,
  auditing, writing, optimizing, or refreshing public marketing, pricing, comparison,
  use-case, help, or bilingual (AR/EN) search & AI-visibility pages, robots.txt,
  sitemap.xml, JSON-LD @graph, llms.txt, or measuring AI citation visibility.
---

# SEO & GEO Multi-Agent Engine

Build high-intent, citation-worthy **Arabic-first + independent English** (or single-language)
SaaS and web pages and technical search/AI foundations using **5 isolated specialist subagents**
governed by evidence, verified product truth, and zero programmatic slop.

---

## Non-Negotiable Principles

1. **Zero Programmatic SEO Slop (Hard Rule):** NEVER mass-generate template-swap pages (e.g.,
   duplicating the same text across cities, audiences, or synonym variants). Publish a new page
   ONLY when it answers a **distinct, high-intent buyer or user question** with genuine
   Information Gain (original product facts, verified comparisons, real examples, or workflows).
   Search Quality Rater Guidelines classify scaled low-value pages as `Scaled Content Abuse`
   (`Lowest` rating), and LearnGEO research shows extra pages on the same question dilute passage
   extraction rather than helping.
2. **Every Language Is a Separate AI Market:** Cross-language citation studies (LearnGEO, 7
   markets, 4 models, 1,344 calls) proved only **4%–11%** of cited domains overlap across
   languages (vs. 72%–74% same-language self-agreement). Write Arabic pages natively for Arab
   users (Saudi, UAE, Egypt, MENA — using natural MSA + authentic buyer phrasing in headings/FAQs)
   and write English pages natively for English-speaking audiences. NEVER ship literal translations.
3. **Never Generate and Critique in the Same Mind:** Separate authoring (`geo-sme-writer` +
   `geo-tech-optimizer`) from adversarial fact-checking (`geo-red-team-critic`). Pass drafts to
   the critic blind to the writer's self-praise.
4. **Product Source-of-Truth (Hard Veto):** Before starting a sprint on any project, build or
   verify the project's **Product Source of Truth** (using
   [references/product-source-of-truth.md](./references/product-source-of-truth.md) as the schema
   and grounding every claim in the repo's actual code, pricing config, legal docs, and feature
   flags). Any unverified claim, invented metric, or planned feature marketed as live triggers an
   **instant FAIL (0/100)**.
5. **Pair with `ux-copywriter`, Never Duplicate It:** If the workspace also has the
   `ux-copywriter` skill installed, use it to govern warm Modern Standard Arabic, English
   transcreation, UI microcopy, and Copy Audits. Follow the Conflict Resolution Matrix below so
   GEO directness and UX/Conversion clarity reinforce each other.
6. **Evidence Over Hype:** Treat Schema `@graph` and `llms.txt` accurately per empirical evidence —
   write clean SSR `@graph` for Google/Bing entity resolution & rich results (never promise direct
   AI citation lifts from schema alone), keep `llms.txt` auto-generated from code/contracts so it
   never drifts, and NEVER fake `<lastmod>` or `dateModified`.

---

## Mode Detection

Select the mode from the user's request:

- **Mode A — New High-Intent Page Sprint (Default for new content):**
  Run Step 0 (Project Source-of-Truth grounding) + all 5 specialists (`geo-researcher` →
  `geo-architect` → `geo-sme-writer` → `geo-tech-optimizer` → `geo-red-team-critic`) +
  `ux-copywriter` handoff on Landing/Pricing/Comparison pages. Max **2 critique rounds**; escalate
  to Human-in-the-Loop (HITL) if < 85/100.
- **Mode B — 4-Pass GEO & Technical Audit (Stop-at-First-Failure):**
  Follow LearnGEO's fixed-order audit: `01 Reachability` → `02 Extraction` → `03 Resolution` →
  `04 Association`. Produce **one verdict per pass** (`Passing` | `Failing with evidence` |
  `Not yet assessable because an earlier pass failed`). **Stop at the first failing pass** and
  fix it before auditing downstream passes. Run `scripts/audit-geo-html.mjs` against built HTML or
  live URLs for Passes 1–2.
- **Mode C — Page Refresh & Prompt Gap Closing:**
  Compare an existing page against competitors currently cited by ChatGPT/Gemini/Perplexity/Google
  AI Mode for a target buyer question, patch ONLY factual gaps (pricing, specs, direct answers,
  tables, FAQs), update `dateModified` / `<lastmod>` **only when substance changed**, and re-run
  `geo-red-team-critic`.
- **Mode D — AI Visibility Measurement Protocol (No Blended Scores):**
  Design a per-market, per-engine prompt sheet (10–15 native buyer questions), measure each
  engine's **Noise Floor** first (3 fresh runs/question on the same day, Jaccard similarity,
  excluding ONLY pairs where both runs cited zero sources), and record verbatim excerpts + cited
  links per engine (`Cited with link` | `Mentioned without link` | `Absent` | `No answer`).

---

## Step 0 — Project Grounding (Required on Any New Project)

Before invoking the 5 specialists in a new repository, inspect the codebase (`README.md`, pricing
constants, routes, legal pages, feature flags) and populate a concise **Project Source of Truth**
following the template in [references/product-source-of-truth.md](./references/product-source-of-truth.md)
(save it in the project's docs, e.g. `docs/seo/product-source-of-truth.md`, or pass it directly
in the specialist handoffs).

---

## The 5 Isolated Specialist Subagents

Spawn each specialist as an isolated subagent (`define_subagent` + `invoke_subagent`, or
`delegate_task` if cross-provider) using the prompts and handoff templates in
[references/specialist-agents.md](./references/specialist-agents.md). **Isolate references per
agent** — never dump every reference file into every prompt:

| # | Subagent Role | Core Job | Exclusive References Loaded |
|---|---|---|---|
| 1 | **`geo-researcher`** | BOFU intent, Query Fan-Out (5 buyer question types), competitor citation gap per market/language | Project Source of Truth, `positioning-and-bofu.md`, `search_web` |
| 2 | **`geo-architect`** | Unique-intent gate (blocks cannibalization/slop), H1–H3 question outline, HTML tables, internal links, page-type routing | `positioning-and-bofu.md`, `geo-citation-rules.md`, current site routes |
| 3 | **`geo-sme-writer`** | Native Arabic (or independent English) draft: BLUF 40–60w answers, original examples, honest tradeoffs, zero fluff | Project Source of Truth, `geo-citation-rules.md`, `few-shot-examples.md`, `ux-copywriter` voice rules (if present) |
| 4 | **`geo-tech-optimizer`** | Extraction check, semantic HTML tables, visible-only JSON-LD `@graph` (zero loose `@id` ends), canonical/`hreflang`, honest `<lastmod>` | `technical-schema-and-ci.md`, `scripts/audit-geo-html.mjs` |
| 5 | **`geo-red-team-critic`** | Blind 100-pt rubric audit + Hard Veto on hallucinations/unverified claims + QRG & Anti-Patterns check | Project Source of Truth, `critic-rubric-and-gates.md`, repo product/legal docs |

### Debate Pattern (Sensitive Commercial & Comparison Pages)
For Homepage, Pricing, or any `Competitor vs. Product` page, run **`geo-red-team-critic`**
(SEO/GEO + Truth lawyer) in parallel with **`ux-copywriter`** (Customer/PMM + Usability lawyer),
then merge both sets of line-level feedback in a single revision pass.

---

## Conflict Resolution Matrix (GEO vs. Copywriting vs. UX Writing)

When frameworks conflict, apply this explicit priority order by page type:

| Page Type | Who Starts | Primary Priority | Secondary Layer |
|---|---|---|---|
| **Commercial Landing & Pricing** (`/`, `/en`, `/pricing`) | PMM + `geo-researcher` | **Hero & CTAs:** Conversion Copywriting + UX Clarity (Demand Curve + `ux-copywriter`) | **Below Hero:** Explicit pricing tables, capability specs, direct 40–60w summary answers & JSON-LD `@graph` |
| **Comparison & Alternatives** (`/compare`, `vs` pages) | `geo-researcher` + `geo-architect` | **GEO Direct Answer + Objective HTML Table** (criteria before verdict; honest "when the alternative fits better") | Conversion CTA + `ux-copywriter` scannability audit |
| **Educational Guides & Workflows** | `geo-researcher` + `geo-architect` | **GEO BLUF (40–60 words directly under every H2/H3)** + original real-world examples | Subtle mid/end CTA from `ux-copywriter` |
| **Help, Docs & Legal/Privacy** (`/privacy`, `/terms`, `/refund`) | Technical / `ux-copywriter` | **UX Clarity & Factual Honesty** (numbered steps, plain language, zero jargon) | Clean headings, canonical, JSON-LD `WebPage`, internal links |

---

## Built-HTML Verification Script

Run `scripts/audit-geo-html.mjs` (relative to this skill directory) against built prerendered HTML
or any live public URL before shipping:

```bash
node <skill-dir>/scripts/audit-geo-html.mjs --dir .next/server/app
node <skill-dir>/scripts/audit-geo-html.mjs --file dist/index.html --require-jsonld
node <skill-dir>/scripts/audit-geo-html.mjs --url http://127.0.0.1:3000/
```

---

## Quarterly Maintenance Cadence

AI search retrieval and crawler rules evolve rapidly. Once per quarter (or immediately after any
pricing, feature, or crawler-policy change):
1. Re-sync the project's Source of Truth with live code contracts, pricing, and feature flags.
2. Review crawler & citation updates in [references/geo-citation-rules.md](./references/geo-citation-rules.md) and [references/technical-schema-and-ci.md](./references/technical-schema-and-ci.md).
3. Re-measure the per-engine Noise Floor before publishing any quarterly visibility delta.
