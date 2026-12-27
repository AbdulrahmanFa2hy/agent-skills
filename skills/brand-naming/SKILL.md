---
name: brand-naming
description: >-
  Multi-agent strategic brand, product, and startup naming system with adversarial
  specialist critique (Strategist -> Creative Namer -> Brand Critic -> Availability
  Verifier). Use whenever the user wants to name or rename a company, product, app,
  SaaS, feature, or brand; audit or evaluate existing brand name candidates; analyze
  competitor naming whitespace; or check domain, app store, social handle, and USPTO
  trademark availability. Built for both English-global and Bilingual Arabic/English
  (MENA + Global) brands.
---

# Brand Naming — Multi-Agent Agency System

Produce agency-grade brand names (or ruthless brand name audits) using **4 isolated specialist subagents that challenge and critique each other**, backed by real-time passive domain, app-store, and trademark verification — never single-prompt AI clichés.

## Core Philosophy

1. **Never generate and critique in the same mind.** Divergent ideation requires boldness; evaluation requires ruthless skepticism. Separating `creative-namer` from `brand-critic` eliminates sycophancy and AI blandness.
2. **Never propose names before context and competitive whitespace.** A name that scores 85/100 in isolation can score 40/100 next to competitors.
3. **Never raise hopes on unscreened names.** Only verified, PASSING survivors reach the final shortlist. Dead candidates are counted in the funnel tally so the user sees the real filtering work.
4. **Passive checks only (anti-front-running).** Never instruct users or tools to type unowned names into registrar search boxes (GoDaddy/Namecheap). Use `instant` MCP, `domain-radar` MCP, passive DNS/RDAP, and read-only public APIs.
5. **Bilingual MENA + Global Native.** When Arabic or MENA markets are in scope, Arabic roots, cross-dialect safety (Egyptian, Gulf, Levantine, Maghrebi), and clean AR↔EN transliteration are first-class scoring criteria — not afterthoughts.

---

## Mode Detection

Auto-detect which workflow to run from the user's request:

- **Mode A — Full Naming Sprint (Default)**: User wants new name candidates for a product, startup, company, or feature → Run **Phases 1 → 6** with all 4 specialists.
- **Mode B — Brand Audit / Candidate Evaluation**: User already has 1+ existing names and asks *"is my name good?"*, *"should I rebrand?"*, or *"rank these options"* → Skip Phase 3 (`creative-namer`); run `naming-strategist` (competitive context) + `brand-critic` (Audit Scorecard + Severity + Verdict: `KEEP + OPTIMIZE` / `MINOR REFRESH` / `MODERATE REBRAND` / `FULL REBRAND`) + `availability-verifier` (digital footprint & trademark exposure). If verdict is `FULL REBRAND`, offer to immediately launch Mode A with the audit findings pre-loaded.
- **Mode C — Hybrid (Brief + Existing Favorites)**: Run Mode A AND feed the user's existing names anonymously into `brand-critic` alongside generated candidates so they face the exact same ruthless scrutiny.
- **Mode D — Fast Check (`--check` / quick availability lookup)**: User explicitly asks to verify 1–5 specific names only → Run `availability-verifier` + optional mini-SCRATCH check.

---

## The 4 Specialist Subagents

Spawn each specialist as a **fresh, isolated subagent** (`define_subagent` + `invoke_subagent`, or `delegate_task` if cross-provider) using the exact system prompts and handoff templates in [references/specialist-agents.md](./references/specialist-agents.md):

| # | Subagent Role | Core Job | Key Tools / References |
|---|---------------|----------|------------------------|
| 1 | **`naming-strategist`** | Competitive landscape map (8–12 competitors), saturation vs. whitespace, Creative Brief, 3–4 Creative Territories | `search_web`, `frameworks-and-rubric.md`, `arabic-bilingual-rules.md` |
| 2 | **`creative-namer`** | Pure divergent generation: 30–40 bold candidates across territories & Naming Matrix, zero clichés | `frameworks-and-rubric.md`, `arabic-bilingual-rules.md`, `blacklist-and-anti-patterns.md` |
| 3 | **`brand-critic`** | Adversarial elimination: SCRATCH deal-breakers, 10 Weakness Patterns, Abercrombie legal strength, AR/MENA dialect check, 100-pt rubric | `frameworks-and-rubric.md`, `arabic-bilingual-rules.md`, `blacklist-and-anti-patterns.md` |
| 4 | **`availability-verifier`** | Cold factual clearance: Broad-before-Narrow web collision sweep, App Stores, `instant` MCP (bulk domains + USPTO phonetic/fuzzy TM), `domain-radar` MCP (live DNS/WHOIS), passive script | `search_web`, `instant` MCP, `domain-radar` MCP, `scripts/screen-names.mjs` |

> **Critical Isolation Rule**: NEVER pass `creative-namer`'s rationales as "truth" to `brand-critic` without telling `brand-critic` to challenge them. Better yet, pass candidate names + territory tags + the Creative Brief only, so `brand-critic` judges each name on cold first-impression merit (just like a real customer!).

---

## End-to-End Workflow (Mode A — Full Naming Sprint)

### Phase 1 — Discovery Interview (Coordinator, NO names yet!)

Never generate names in Turn 1 unless the user already supplied a complete brief or explicitly requested an immediate sprint with assumptions.

Ask focused, high-leverage questions (max 2 short batches, skipping anything already clear from a README or prompt):
1. **Product & Value**: One-line description of what it does + who it serves.
2. **Category & Competitors**: Market category + 2–5 direct/aspirational competitors.
3. **Target Markets & Languages**: English-only, Arabic-only, or **Bilingual AR + EN**? Which regions (e.g., Egypt, Saudi/GCC, global)?
4. **Personality, Price Tier & Expansion**: Vibe/adjectives (3–5 words), positioning (indie / mid / premium / enterprise), and 5-year expansion scope (avoid Scope Prison).
5. **Hard Constraints**: Required TLDs (`.com` mandatory or `.ai`/`.io`/`.app`/`.sa` okay?), max length/syllables, PASS-blocking channels (Domain / Apple App Store / Google Play / US Trademark / GitHub / Socials), words/patterns to avoid, and 2–3 admired brand names in *any* industry.

Echo back a tight **6-line Creative Brief** and confirm before launching Phase 2 (or proceed immediately if the user said "assume sensibly and go").

### Phase 2 — Competitive Whitespace & Territories (`naming-strategist`)

Invoke **`naming-strategist`** with the Creative Brief. It returns:
1. **Competitor Landscape Map** (8–12 direct/indirect/aspirational names classified by Style, Phonetics, Length, Era).
2. **Saturated Patterns (AVOID)** vs. **Naming Whitespace (EXPLORE)**.
3. **3–4 Creative Territories** (strategic angles — e.g., Speed/Precision, Warm Human Craft, Cultural Root, Iconic Metaphor — with phonetic targets and, when bilingual, an Arabic/Bilingual root angle).

*Checkpoint (optional for interactive sessions)*: Show the 3–4 Creative Territories briefly so the user can approve, drop, or add an angle before generation — or proceed straight to Phase 3 if the user asked for an end-to-end sprint.

### Phase 3 — Divergent Generation (`creative-namer`)

Invoke **`creative-namer`** with the Creative Brief + Competitor Avoid List + Approved Creative Territories.
- Generates **30–40 distinct candidates** spread across territories and across the 2-Axis Naming Matrix (Real-Word, Compound, Coined × Suggestive, Abstract, Evocative).
- Applies Lexicon Sound Symbolism, semantic blending, root mining (Latin/Greek and/or Arabic triliteral roots `جذور ثلاثية`), and evolution trees.
- Strictly obeys [references/blacklist-and-anti-patterns.md](./references/blacklist-and-anti-patterns.md) — zero `-ify`, `-ly`, `Nova`, `Aura`, `Nexus`, `Lumina`, `Hub`, `Solutions`, `SmartAI*`.
- **Do NOT display this raw unvetted list to the user yet.**

### Phase 4 — Adversarial Critique & Elimination (`brand-critic`)

Invoke **`brand-critic`** with the Creative Brief + Competitor Landscape + raw candidate list (blind to `creative-namer`'s hype).
- Kills any candidate triggering a **SCRATCH** deal-breaker, **Blacklist violation**, **Arabic/Dialect red flag**, or **Critical Weakness Pattern**.
- Scores remaining candidates on **SMILE (0–5)**, **Abercrombie Trademark Strength (1–5)**, and the **100-Point 8-Factor Rubric**.
- Cuts the pool ruthlessly down to the **12–15 strongest survivors** (all ≥ 72/100) + produces a **Kill Summary** explaining the exact failure modes.

#### Critique Loop (Max 1 Rescue Round)
- If **fewer than 8 candidates** survive with score ≥ 75/100, feed `brand-critic`'s exact rejection patterns back to **`creative-namer`** for a focused **Round 2 batch (15–20 new candidates)** fixing those exact flaws, then re-run `brand-critic` on Round 2.

### Phase 5 — Live Passive Availability & Trademark Verification (`availability-verifier`)

Invoke **`availability-verifier`** on the 12–15 `brand-critic` survivors. It executes in **strict Broad-before-Narrow order**:

1. **Step 5a — Broad Gut Check (MANDATORY FIRST, no market keyword)**:
   - `search_web` bare `"<name>"` and `"<name> app"` + `"<name>" site:play.google.com` + `"<name>" site:apps.apple.com`.
   - Kills exact-name collisions on any app store, prominent global brands, or same/adjacent-category entities. Tiny unrelated far-off entities are **reported, never hidden**.
2. **Step 5b — Bulk Domain & USPTO Trademark Check (`instant` MCP)**:
   - Call `instant` → `check_domain_availability` in **one batch call** (up to 50 `<slug>.<tld>` domains).
   - Call `instant` → `search_trademarks` in both `fuzzy` and `phonetic` modes for top survivors; inspect any live conflict in related Nice classes with `get_trademark_details`.
   - Remember: `isRegistered: null` means **UNKNOWN (not available)** — verify live!
   - If a stellar root is taken on `.com`, optionally call `instant` → `generate_domain_variations` or `search_domains` to test clean TLD/modifier options.
3. **Step 5c — Live Passive Confirmation (`domain-radar` MCP + Local Script)**:
   - Cross-check the top 8–10 finalists with `domain-radar` → `check_brand_domains` (live DNS + native WHOIS) so daily-index lag in `instant` never causes a false positive.
   - Run the bundled zero-dependency passive screener for App Store API + GitHub + npm + PyPI + IANA RDAP:
     ```powershell
     node .agents/skills/brand-naming/scripts/screen-names.mjs --tlds com,ai,io,app,dev <slug1> <slug2> ...
     ```
   - Check key social handles (`x.com`, `instagram.com`, `github.com`, `linkedin.com`) via `search_web` as needed.

> **Veto Power**: If a candidate fails any PASS-blocking channel from Phase 1, `availability-verifier` marks it `FAIL` and removes it from the final shortlist. If fewer than 5 finalists pass, trigger **1 targeted rescue loop** (`creative-namer` → `brand-critic` → `availability-verifier`) focusing on the cleanest surviving phonetic/root territories.

### Phase 6 — Executive Presentation (Coordinator)

Keep the primary reply tight, decisive, and scannable:
1. **Funnel Summary**: `Generated N → Critic cleared M → Verifier passed K` (briefly noting top elimination reasons).
2. **Top 5–7 Verified Survivors Table**: Name (+ Arabic script if bilingual) | Territory & Matrix Type | SMILE + Score/100 | Abercrombie Legal Tier | Verified Domains (index + live) | App Store / Broad Web / TM Signal | Key Handles.
3. **Deep Dive on Top 3**: 2–3 sentence strategic brand narrative, sample tagline, phonetic/bilingual note, and any honest trade-off/risk.
4. **My #1 Recommendation**: Pick **one** clear winner with honest strategic reasoning (no fence-sitting).
5. **Action & Guardrails**:
   - **Register immediately** before typing the winner into any third-party registrar search box (anti-front-running).
   - **Legal disclaimer**: Automated USPTO/web checks are a screening signal, **not formal legal trademark clearance** — consult IP counsel in your target jurisdictions (USPTO, EUIPO, SAIP, Egypt IP Authority, UAE MoE) before incorporation or major ad spend.
   - Offer next steps: *"Want to see the full eliminated list, run a Round 2 pivot, test a custom name, or export a permanent `NAMING.md` report?"*

---

## References (Load Selectively)

- Core frameworks, SMILE & SCRATCH, Abercrombie Spectrum, Sound Symbolism, 100-pt Rubric, 10 Weakness Patterns, Audit Verdicts → [references/frameworks-and-rubric.md](./references/frameworks-and-rubric.md)
- Arabic & Bilingual (AR + EN) naming rules, Transliteration Matrix, Cross-Dialect Safety Check → [references/arabic-bilingual-rules.md](./references/arabic-bilingual-rules.md)
- **MENA SaaS Corpus Training Patterns (600+ real Arab SaaS & Media winners: winning Arabic *awzan*, expressive/compound/double-read molds, dialect flips)** → [references/mena-saas-patterns.md](./references/mena-saas-patterns.md)
- **Full MENA & Arabic Brand Names Reference Corpus (706 cataloged / 600+ unique real Arab tech brands)**:
  - Arabic Executive Summary & Index → [references/mena-brands-corpus-summary.md](./references/mena-brands-corpus-summary.md)
  - Part 1 — 374 MENA B2B SaaS, Fintech, Cloud, AI, ERP, Commerce & Logistics Brands → [references/mena-b2b-saas-corpus.md](./references/mena-b2b-saas-corpus.md)
  - Part 2 — 332 MENA Consumer, Media, EdTech, Publishing, Podcasts, Arabic AI & Global Benchmarks → [references/mena-consumer-media-edtech-corpus.md](./references/mena-consumer-media-edtech-corpus.md)
- Strict AI Cliché Blacklist & Anti-Patterns → [references/blacklist-and-anti-patterns.md](./references/blacklist-and-anti-patterns.md)
- System Prompts & Handoff Contracts for all 4 Specialist Subagents + Audit Mode → [references/specialist-agents.md](./references/specialist-agents.md)
- Cross-Platform Passive Screening Script (DNS + RDAP + App Store + GitHub + npm + PyPI) → [scripts/screen-names.mjs](./scripts/screen-names.mjs)
