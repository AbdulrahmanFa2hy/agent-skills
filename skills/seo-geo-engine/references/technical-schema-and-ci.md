# Technical SEO, Schema `@graph`, Crawlers & CI Guards

> Grounded in: Google Search Central, Bing Webmaster Guidelines, OpenAI/Anthropic/Perplexity
> official crawler docs, LearnGEO technical modules, Tasadr technical architecture, and modern
> SSR frameworks (Next.js App Router, Astro, Remix, SvelteKit).

---

## 1. AI Crawler & `robots.txt` Policy

Confirm the site owner's AI crawler posture first (Default recommended for SaaS visibility: allow
search/grounding crawlers on public pages; optionally allow or block training crawlers per owner
policy; ALWAYS block private/account routes such as `/app`, `/dashboard`, `/api`, `/auth`,
`/login`, `/signup`, `/checkout`, `/share`):

- **Staging / Preview Safety Gate:** Gate indexing behind an explicit production env flag (e.g.,
  `PUBLIC_SEO_INDEXING=1`). When unset (dev/staging/preview), emit `User-agent: *` + `Disallow: /`,
  an empty sitemap, and `<meta name="robots" content="noindex, nofollow">` on all pages.
- **Explicit Bot Coverage (when indexing is enabled):**
  - Search & Grounding: `Googlebot`, `Bingbot`, `Applebot`, `OAI-SearchBot`, `ChatGPT-User`,
    `PerplexityBot`, `Perplexity-User`, `Claude-SearchBot`, `Claude-User`, `MistralAI-User`, `YouBot`
  - Model Training & Grounding Extensions (allow or disallow per owner policy): `GPTBot`,
    `ClaudeBot`, `anthropic-ai`, `Google-Extended`, `Applebot-Extended`, `Amazonbot`,
    `Meta-ExternalAgent`, `cohere-ai`
- **Runtime Freshness Rule (Next.js App Router):** Declare `export const dynamic = 'force-dynamic'`
  on `robots.ts`, `sitemap.ts`, and `llms.txt/route.ts` if indexing depends on runtime env toggles
  so staging/prod switches never serve stale build-time caches.
- **Private Route Defense-in-Depth:** Every private route (`/app/*`, `/login`, `/signup`,
  `/checkout`, `/admin/*`) MUST explicitly export `robots: { index: false, follow: false }` so
  enabling public indexing can NEVER leak private screens into search indexes.
- **Anthropic Precedence Reminder:** In Anthropic's crawler parser, an explicit
  `User-agent: ClaudeBot` allow rule overrides a later shared disallow rule. Update named and
  shared rules together.

---

## 2. Server-Side Rendering (SSR) & JavaScript Rule

- Live-fetcher tests show `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, and
  `PerplexityBot` **do NOT execute JavaScript** (only Googlebot, Bingbot, and Applebot render JS
  reliably).
- **Mandatory Rules:**
  1. All primary copy, pricing tables, comparison tables, FAQs, and `<script type="application/ld+json">`
     MUST exist in the initial server HTML response (`curl -s <url>`).
  2. Never inject JSON-LD via client-side `useEffect` or tag managers.
  3. Always escape `<` as `\u003c` inside `JSON.stringify(graph)` to prevent script-tag XSS.

---

## 3. JSON-LD: One `@graph`, Zero Loose Ends

- **Honest Evidence:** Controlled studies (Ahrefs 1,885 pages; Chen & Koudas U of Toronto 158,099
  answers) found ~0 direct AI citation lift from adding JSON-LD alone. Write JSON-LD cleanly for
  **Google entity indexing, AI Overviews/AI Mode entity grounding, Rich Results, and Bing Copilot
  grounding** — never sell it as a magic citation hack.
- **5 Mandatory Graph Invariants:**
  1. **Single `@graph` per page** with `@context: "https://schema.org"`.
  2. **Stable `@id` URI fragments:**
     - Organization: `${origin}/#organization`
     - WebSite: `${origin}/#website`
     - SoftwareApplication / Product: `${origin}/#software`
     - WebPage: `${origin}${canonicalPath}#webpage`
  3. **Zero Loose Ends:** EVERY `{ "@id": ref }` referenced anywhere in the page's `@graph` MUST
     be defined as a full node inside THAT SAME PAGE's `@graph` (crawlers reading one page do not
     fetch `#organization` from the homepage).
  4. **One Primary Node Per Type:** Max 1 `Organization`, 1 `WebSite`, 1 `WebPage`, 1
     `SoftwareApplication` per page.
  5. **Visible-Content Truth Only:** Never mark up `FAQPage`, `BreadcrumbList`, `Review`, or
     `AggregateRating` unless that exact content is visibly rendered on the page. Import all
     `Offer` / `UnitPriceSpecification` prices directly from the app's single pricing module so
     markup can never drift from visible UI.

---

## 4. Sitemap, `<lastmod>`, Canonicals & `hreflang`

- **Honest `<lastmod>`:**
  - Google's trust in `<lastmod>` is **binary (all or nothing)**. Stamping `new Date()`, build
    timestamps, or identical fake dates across all routes makes Google discard ALL `<lastmod>` values.
  - Set `lastModified` ONLY from a verified substantive content edit date. Omit `lastModified`
    completely on routes without a recorded substantive edit date — an omitted date is valid and
    honest.
- **Strict ISO `hreflang`:**
  - Emit `alternates.languages` (`ar`, `en`, `x-default`, or valid region codes like `ar-SA`)
    ONLY between genuine equivalent translated pages.
  - NEVER invent non-ISO codes (e.g., `ar-egyptian` or `ar-gulf`).
- **Canonical Discipline:** Every indexable public page emits a self-referencing canonical URL.

---

## 5. `llms.txt` Truth Policy

- Major consumer AI search products do not guarantee reading `/llms.txt` for answer selection, and
  Google Search explicitly ignores it. Primary real consumers are coding agents and developer tools.
- Keep `/llms.txt` lightweight and **100% auto-generated** from the app's pricing/route constants
  so it stays permanently truthful at near-zero maintenance cost and never exposes private routes.

---

## 6. The 4 Mandatory CI Checks

Silent SEO/GEO failures break zero UI components, so automate them against **built output** in CI
using `scripts/audit-geo-html.mjs`:
1. **Substance in Built SSR HTML:** Assert real headline & value text exist in rendered HTML
   before JS runs.
2. **Robots & Indexing Integrity:** Assert private routes (`/app/*`, `/login`, `/signup`,
   `/checkout`) ALWAYS carry `noindex` and are excluded from `sitemap.xml` and `llms.txt`.
3. **Sitemap & Graph Completeness:** Assert expected public route count, valid canonicals, strict
   ISO `hreflang`, honest `<lastmod>` (no uniform fake timestamp across all routes), and valid
   JSON-LD `@graph` with **zero loose `@id` ends**.
4. **Price & Fact Sync:** Assert JSON-LD `Offer` prices and `/llms.txt` numbers match the live
   pricing module.
- **NEVER Call an LLM in CI:** AI answers vary across runs; flaky tests get disabled. Run live AI
  visibility checks manually or on a schedule against a measured Noise Floor instead.
