# Distilled GEO & AI Citation Rules (Evidence-Backed IF-THEN Reference)

> Every rule below traces to a named, dated source and states its methodological scope.
> Sources: Aggarwal et al. (`arXiv:2311.09735`, ACM SIGKDD 2024), Kevin Indig (*Growth Memo* ×
> Semrush & AirOps, 2025–2026), SparkToro (Rand Fishkin, 2024–2026), Ahrefs (75k-brand &
> schema studies, 2025–2026), LearnGEO (Emad Sharaki, 2026), and Tasadr Observatory (2026).

---

## 1. Core Empirical Facts Every Agent Must Know

1. **Citation Lift Levers (`Aggarwal et al., arXiv:2311.09735` on GEO-bench — directional, NOT a site forecast):**
   - Quotation addition: **+40.9%** PAWC (`+28.0%` subjective impression)
   - Statistics addition: **+30.6%** PAWC (`+22.8%` subjective impression)
   - Fluency optimization: **+28.0%** PAWC
   - Cite authoritative sources: **+27.5%** PAWC
   - **Keyword stuffing:** **−8.3%** penalty (actively hurts generative visibility).
2. **Ghost Citations vs. Explicit Brand Naming (`Growth Memo × Semrush, 2025–2026`):**
   - **62%** of AI citations are "ghost citations" (link cited, brand never named in answer text).
   - ChatGPT cites links heavily (87%) but names brands rarely (20.7%); Gemini names brands heavily (83.7%) but cites links less often (21.4%). Correlation between most-cited and most-mentioned is slightly negative (`-0.229`).
   - **IF-THEN Rule:** IF writing a key definition, spec, or answer block, THEN name the product's canonical brand name naturally inside the first 1–2 sentences so the passage cannot be quoted anonymously without carrying the brand entity.
3. **Query Fan-Out (`Growth Memo × AirOps, 2025–2026`):**
   - **85%** of retrieved pages are never cited; ~**1/3** of cited pages win via **fan-out sub-queries** (pricing, compatibility, limitations, alternatives, security) rather than the seed prompt.
   - **IF-THEN Rule:** IF targeting any commercial topic, THEN dedicate one clear H2/H3 section per fan-out sub-question rather than repeating the seed keyword.
4. **Cross-Language & Cross-Engine Separation (`LearnGEO, 2026`; `Tasadr Egypt Study, 2026`):**
   - Asking the same question in two languages overlaps on only **4%–11%** of cited domains (vs. **72%–74%** same-language reruns).
   - ChatGPT vs. Perplexity native search overlaps on only **~6%–11%** of domains; in Tasadr's Egypt study (2,037 answers), **81.3%** of domains were cited by **only one engine** (Perplexity averaged 14.0 sites/answer vs. 3.1 for ChatGPT and 3.1 for Gemini).
   - OpenAI declined to search the web on **76%–86%** of calls in LearnGEO's study → off-site brand/entity authority (what models already know) matters alongside live retrieval.
   - **IF-THEN Rule:** NEVER blend Arabic & English or blend multiple engines into one visibility score; optimize and measure each market/language and engine separately.
5. **Zero-Click & Non-Deterministic Lists (`SparkToro, 2024–2026`):**
   - US zero-click rate reached **68%** in early 2026; identical AI prompts return the exact same brand list **<1%** of the time (same order ~1 in 1,000).
   - **IF-THEN Rule:** NEVER track "Rank #2 in ChatGPT." Measure **Visibility Share** (appearances across repeated runs) against a measured **Noise Floor**.
6. **Arabic SaaS Opportunity (`Tasadr Observatory, 2026` — 1,192 Arabic buying questions across KSA, UAE, Kuwait, Egypt):**
   - In 38/48 sector-market cells, third-party platforms/directories led citations. **B2B Software / SaaS was the major exception:** vendor websites led in KSA (14/62), UAE (7/17), and Kuwait (4/8), with citations spread across **1,180 distinct domains** (zero monopoly).
   - In Egypt, **50%** of buyer questions (90/180) were phrased in Egyptian colloquial; Gulf questions used MSA with local phrasing (`وش أفضل`, `إيش أحسن`).
   - Over 1/3 of B2B answers still cited directories/comparison platforms and LinkedIn (13/102) → consistent off-site profiles (App Stores, G2, Capterra, LinkedIn, GitHub) reinforce on-site authority.

---

## 2. The 7 Rules for Quotable Arabic & English Passages (Tasadr + Microsoft + LearnGEO)

Apply to every informational, comparison, pricing, and FAQ section:

1. **Question Headings:** Write H2/H3 as the exact question a buyer asks — not a vague marketing slogan. (In Arabic, keep body prose in clean warm MSA while naturally reflecting buyer terms in headings/FAQs where appropriate.)
2. **Answer First (BLUF 40–60 Words):** Place a complete, self-contained 1–2 sentence answer (40–60 words) immediately under the heading. Test: if copied alone with zero surrounding paragraphs, does it fully answer the heading?
3. **Define Before Explaining:** Introduce every product concept or term with a clean `«س هو...»` / `"X is..."` sentence. Use one consistent canonical definition across pages and `llms.txt`.
4. **Numbers & Conditions Over Adjectives:** Write explicit specs, quotas, and prices (`"$19/mo for up to 500 invoices"`) — NEVER vague hype (`"affordable competitive plans"`).
5. **Structured HTML for Comparisons & Steps:** Use semantic `<table>` for pricing/feature comparisons, `<ol>` for sequential workflows, and `<ul>` for feature sets — LLMs extract facts cleanly from tables with far lower hallucination risk.
6. **One Question Per Section:** Never cram two buyer intents into one H2; split them cleanly so passage retrieval scores high relevance.
7. **Attribution & Freshness Honesty:** State who maintains the page (e.g., `[Brand] Team`), cite sources + dates on every external claim, and display a `Last updated` date ONLY when substantive content changed.

---

## 3. The 4-Pass GEO Audit Protocol (LearnGEO — Stop at First Failure)

Run in strict order; each pass returns ONLY `Passing`, `Failing with evidence`, or `Not yet assessable`:
1. **Pass 1 — Reachability:** Real server/CDN crawler logs (not simulations alone), Google/Bing index coverage, HTTP 200, and full text present in SSR HTML before JS runs.
2. **Pass 2 — Extraction:** Pull a mid-page passage from top commercial routes; verify it answers a distinct buyer question cleanly on its own.
3. **Pass 3 — Resolution:** Ask assistants directly about the brand (in both AR and EN); verify one canonical name, consistent description across web/stores/social, and explicit category framing on-site.
4. **Pass 4 — Association:** Run native non-branded category prompts per market/engine; record who appears instead of the brand and what facts their cited pages contain.

---

## 4. Noise Floor Measurement Protocol (LearnGEO)

Before claiming any GEO improvement:
1. Pick 3 representative questions per market and engine.
2. Run each question **3 times in fresh sessions on the same day**.
3. For each pair of runs, compute Jaccard similarity: `|shared cited domains| / |union of distinct cited domains|`.
4. **Critical Arithmetic Trap:** Exclude ONLY pairs where **neither run cited any source** (0 vs 0). Keep pairs where one run cited sources and the other cited none (that is real variance). Including 0-vs-0 pairs distorted LearnGEO's own noise floor by **14 points**.
5. Record each answer's state per engine: `Cited with link` | `Mentioned without link` | `Absent` | `No answer` (never penalize `No answer`).
6. Re-measure the noise floor on every measurement day — never treat an old floor as permanent.
