---
name: logo-identity
description: >-
  Multi-agent brand identity and logo design agency system with isolated specialists,
  adversarial visual critique, objective stress-testing, and clean SVG vector production
  (Brand Strategist -> Creative Director -> Logo Designer [Nano Banana / Parametric SVG]
  -> Art Director Critic [Vision + Stress-Test Loop] -> Production & Typography).
  Use whenever the user wants to design a new logo or visual identity, audit or refine
  an existing logo, generate bilingual Arabic/English brand lockups, vectorize a monochrome
  mark, or build a complete Brand Kit HTML presentation with realistic mockups.
---

# Logo & Brand Identity — Multi-Agent Agency System

Produce studio-grade logos and visual identities (or ruthless logo audits) using **5 isolated specialist subagents**, real competitor research, Antigravity's built-in **Nano Banana (`image-generator`)**, objective multi-scale pixel stress-testing, clean SVG vectorization (`VTracer`), and real **Arabic + English typography lockups** — never raw AI clipart or garbled text-in-image outputs.

## Core Philosophy

1. **Never generate and critique in the same mind.** `logo-designer` and `art-director-critic` are strictly isolated subagents. The critic reviews renders **blind** to designer rationales, judging purely against the Creative Brief and objective stress-test evidence.
2. **Visual Whitespace before drawing.** Never draw a single pixel until `brand-strategist` audits 8–12 competitors and locks down a `forbidden_cliches` list.
3. **Monochrome Flat First.** Every concept begins as pure flat `#000000` black on `#FFFFFF` white (zero gradients, zero 3D, zero shadows). If a mark fails in pure black-and-white silhouette, color will not save it.
4. **Objective Stress-Testing (Never Trust 1024px Alone).** Before the critic scores any draft, run `scripts/stress_test.py` to generate a single visual contact sheet with `16×16` favicon, `32×32` & `64×64` app icons, light/dark inversion, and squint-blur silhouette tests — plus quantitative fill/edge/complexity metrics.
5. **Separate the Mark from Typography.** Especially for Arabic and Bilingual (AR + EN) brands, never let an image model render final typography. Nano Banana generates the **symbol/icon ONLY** (zero text). `production-and-type` pairs the clean vectorized SVG mark with real Arabic and Latin fonts in geometrically balanced lockups.
6. **Hybrid Vector Paths.**
   - **Path A (Nano Banana → Iterative Edit → VTracer SVG):** Best for symbolic, organic, sculptural, and negative-space marks.
   - **Path B (Parametric Geometric SVG → Rasterized Preview):** Best for razor-sharp geometric monograms, grid-based emblems, and mathematical symbols (zero raster-tracing artifacts).
7. **Bounded Loops + Human Checkpoints.** Maximum **3 critique-and-edit iterations** per direction to prevent wasted cycles. Pause at **2 lightweight checkpoints** so the user steers strategy and picks their favorite monochrome winner before full vector, color, and mockup production.

---

## Mode Detection

Auto-detect the right workflow from the user's request:

- **Mode A — Full Logo & Identity Sprint (Default)**: User wants a new logo / brand identity from scratch → Run **Phases 1 → 6** with all 5 specialists.
- **Mode B — Logo Audit & Critique**: User supplies an existing logo image/SVG and asks *"is this logo good?"*, *"audit my logo"*, or *"what's wrong with it?"* → Run `brand-strategist` (competitive visual context) + `scripts/stress_test.py` + `art-director-critic` (Audit Mode: 100-pt Scorecard + Named Failure Patterns + Verdict: `KEEP + POLISH` / `MINOR REFINEMENT` / `MODERNIZE` / `FULL REDESIGN`).
- **Mode C — Production & Identity Expansion**: User already has an approved monochrome icon/sketch and wants clean SVG vectorization, color tokens, Arabic/English typography lockups, mockups, and `brand_kit.html` → Jump straight to **Phase 6 (`production-and-type`)**.

---

## The 5 Isolated Specialist Subagents

Spawn each specialist as a **fresh, isolated subagent** (`define_subagent` + `invoke_subagent`) using the exact prompts and contracts in [references/specialist-agents.md](./references/specialist-agents.md):

| # | Subagent | Core Responsibility | Artifact Output |
|---|----------|---------------------|-----------------|
| 1 | **`brand-strategist`** | Live competitor visual audit (8–12 competitors), cliché extraction, positioning, 3 visual metaphors, Creative Brief | `01-brief.json` |
| 2 | **`creative-director`** | Translates brief into 3–4 radically distinct visual directions (Abstract, Negative Space, Geometric Monogram, Cultural/Organic), selects Path A vs Path B, writes strict geometric specs | `02-concepts.md` |
| 3 | **`logo-designer`** | Executes clean monochrome flat icon drafts via built-in `image-generator` (Nano Banana) or parametric SVG (Path B); performs surgical iterative edits from critic feedback | `03-drafts/dir{n}_v{k}.png` (+ `.svg` if Path B) |
| 4 | **`art-director-critic`** | Blind adversarial visual review: runs `scripts/stress_test.py`, inspects contact sheet via Vision (`read_file`), scores 100-pt rubric, issues `PASS` / `REVISE` / `KILL` | `03-drafts/dir{n}_v{k}_stress.png` + `dir{n}_v{k}_critique.json` |
| 5 | **`production-and-type`** | Vectorizes approved mark (`scripts/vectorize.py`), builds WCAG-checked color tokens + AR/EN font pairing, assembles SVG lockups & `brand_kit.html` (`scripts/build_brand_kit.mjs`), generates realistic mockups via `image-generator` | `04-production/*` + `05-mockups/*` |

> **Built-in Nano Banana Advantage:** Antigravity includes a native `image-generator` subagent powered by Nano Banana (supports both generation and iterative editing). No external API key or custom MCP server is required. If a nested subagent cannot invoke `image-generator` directly, the Coordinator invokes `image-generator` directly using the exact prompt/edit brief produced by `logo-designer` or `production-and-type`.

---

## Sprint Workspace Layout

Store every sprint cleanly in a dedicated directory (default: `docs/branding/logo-sprint-<slug>/` or a user-specified folder; use `.local/` if the user asks for private exploratory drafts):

```text
<sprint-dir>/
├── 01-brief.json
├── 02-concepts.md
├── 03-drafts/
│   ├── dir1_v1.png
│   ├── dir1_v1_stress.png
│   ├── dir1_v1_critique.json
│   └── ...
├── 04-production/
│   ├── icon-mono-black.svg
│   ├── icon-mono-white.svg
│   ├── icon-primary.svg
│   ├── icon-dark.svg
│   ├── icon-primary-1024.png
│   ├── lockup-en.svg
│   ├── lockup-ar.svg
│   ├── lockup-bilingual.svg
│   ├── lockup-stacked.svg
│   ├── palette.json
│   ├── brand_meta.json
│   └── brand_kit.html
└── 05-mockups/
    ├── mockup-app-icon.png
    ├── mockup-web-header.png
    └── mockup-brand-card.png
```

---

## End-to-End Workflow (Mode A — Full Logo Sprint)

### Phase 1 — Discovery Interview (Coordinator — NO drawing yet!)

Skip anything already documented in the workspace (e.g., `README.md`, `product-positioning-brief.md`, or `brand-naming` output). Ask only missing high-leverage questions (1 short batch):
1. **Brand Name(s)**: Exact English spelling, Arabic script (if bilingual), and optional tagline.
2. **Product & Audience**: One-line promise + core target audience & regions (Global, MENA, Egypt, GCC, etc.).
3. **Brand Personality & Archetype**: 3–5 adjectives (e.g., *warm, razor-sharp, human, authoritative*) + price/market tier.
4. **Primary Touchpoints**: Where will the logo live most? (App icon `16–64px`, browser extension icon, web header, physical print/packaging, podcast cover).
5. **Hard Preferences / Constraints**: Colors to embrace or avoid, 2–3 admired brand identities (any industry), and whether the mark must work standalone as a symbol.

### Phase 2 — Competitive Visual Strategy (`brand-strategist`)

Invoke **`brand-strategist`** with the Discovery inputs and `<sprint-dir>`.
- Uses `search_web` to audit 8–12 direct/indirect/aspirational competitors' visual identities (symbols, colors, typography mood).
- Writes `<sprint-dir>/01-brief.json` containing positioning, audience, 3–4 non-cliché **Visual Metaphors**, `forbidden_cliches`, color whitespace, and touchpoint constraints.

> **Human Checkpoint 1 (Quick Confirm):** Present a crisp 8-line summary of the Visual Whitespace, Forbidden Clichés, and Metaphors. Confirm or tweak before launching design exploration (skip only if the user explicitly asked for an uninterrupted end-to-end run).

### Phase 3 — Concept Direction Architecture (`creative-director`)

Invoke **`creative-director`** with `<sprint-dir>/01-brief.json`.
- Designs **3–4 radically distinct visual directions** (never 4 slight variations of the same cliché):
  - At least 1 **Pure Abstract / Iconic Symbol** (Path A or B)
  - At least 1 **Negative-Space / Clever Dual-Meaning Mark** (Path A)
  - At least 1 **Geometric Monogram / Lettermark** (Path B parametric SVG or Path A)
  - Optional 4th **Cultural / Modern Arabic-Inspired Geometric Mark** (when Arabic/MENA is in scope)
- Writes `<sprint-dir>/02-concepts.md` with exact geometric construction notes, monochrome flat rules, and Nano Banana prompt briefs (following [references/nano-banana-prompting.md](./references/nano-banana-prompting.md)).

### Phase 4 — Generation ↔ Adversarial Critique Loop (`logo-designer` ↔ `art-director-critic`)

For each direction (`dir1` .. `dirN`), run the **isolated feedback loop** (max **3 versions** per direction: `v1` → `v2` → `v3`):

1. **Draft (`logo-designer`)**:
   - **Path A**: Generate pure flat monochrome `#000000` on `#FFFFFF` icon-only PNG via `image-generator` (Nano Banana) using the strict prompt rules. Save to `<sprint-dir>/03-drafts/dir{n}_v{k}.png`.
   - **Path B**: Author clean parametric `<svg>` on a `512×512` viewBox, save `.svg`, and render to `dir{n}_v{k}.png` for objective pixel testing.
2. **Stress-Test + Blind Critique (`art-director-critic`)**:
   - Run the local stress-test script:
     ```powershell
     python .agents/skills/logo-identity/scripts/stress_test.py --input <sprint-dir>/03-drafts/dir{n}_v{k}.png --output <sprint-dir>/03-drafts/dir{n}_v{k}_stress.png --metrics <sprint-dir>/03-drafts/dir{n}_v{k}_metrics.json
     ```
   - Inspect `dir{n}_v{k}_stress.png` with Vision (`read_file`, `MediaResolution: "high"`) and read `metrics.json`.
   - Score on the **100-Point Agency Rubric** in [references/design-rubric-and-checks.md](./references/design-rubric-and-checks.md) and write `dir{n}_v{k}_critique.json` with verdict:
     - **`PASS` (≥ 80/100, zero LOGO-KILL triggers)** → Lock direction as a **Monochrome Survivor**.
     - **`REVISE` (60–79/100, attempt < 3)** → Emit 2–4 surgical geometric edit instructions (e.g., *"increase stroke weight by ~40%", "remove thin interior lines", "center mark with 20% white margin"*). Send back to `logo-designer` for **iterative visual editing** of `dir{n}_v{k}.png` (Nano Banana edit mode, preserving the core silhouette!) to create `v{k+1}`.
     - **`KILL` (< 60/100 or failed after v3)** → Retire direction and record exact failure pattern.

> **Human Checkpoint 2 (Winner Selection):** Show the user the passing **Monochrome Survivors** (embed their PNGs + Stress-Test sheets + Critic scores and 2-line rationale for each, plus our #1 agency recommendation). Let the user pick **1 winner** (or request a targeted tweak) **before** Phase 5 production.

### Phase 5 — Vector Production, Color System, Typography & Brand Kit (`production-and-type`)

Invoke **`production-and-type`** on the user's chosen winner:
1. **Clean Vectorization** (Path A; skip tracing if Path B already produced pure geometric SVG, and still run color variant export):
   ```powershell
   python .agents/skills/logo-identity/scripts/vectorize.py --input <winner.png> --output-dir <sprint-dir>/04-production --primary "<#HEX>" --dark-accent "<#HEX>"
   ```
   Inspect the rendered SVG/PNG output via `read_file` to verify clean smooth curves and zero stray dots.
2. **Color & Typography Architecture** (following [references/arabic-typography-pairing.md](./references/arabic-typography-pairing.md)):
   - Write `<sprint-dir>/04-production/palette.json` (Primary, Secondary/Accent, Dark-Mode Accent, Light/Dark Surfaces, Ink tokens, verified WCAG contrast ratios).
   - Write `<sprint-dir>/04-production/brand_meta.json` (Brand Name EN & AR, Taglines, Selected Arabic + Latin font pairing, Optical sizing ratios, Usage Do's & Don'ts).
3. **Real-World Mockups (`image-generator`)**:
   - Using `04-production/icon-primary-1024.png` (and/or dark variant) as an **exact visual reference**, generate 3 cohesive mockups in `05-mockups/`:
     - `mockup-app-icon.png` (iOS/Android home-screen & browser toolbar context)
     - `mockup-web-header.png` (clean dark & light SaaS product UI header / hero badge)
     - `mockup-brand-card.png` (minimalist editorial brand collateral / physical card or studio merch)
4. **Assemble SVG Lockups & Interactive Brand Kit**:
   ```powershell
   node .agents/skills/logo-identity/scripts/build_brand_kit.mjs --dir <sprint-dir>
   ```
   Produces `lockup-en.svg`, `lockup-ar.svg`, `lockup-bilingual.svg`, `lockup-stacked.svg`, and the complete interactive `<sprint-dir>/04-production/brand_kit.html`.

### Phase 6 — Executive Delivery (Coordinator)

Present a crisp agency handoff:
1. **Funnel Summary**: Directions explored → Critic revisions → Surviving monochrome candidates → Selected winner.
2. **Visual Showcase**: Embed the final colored icon, key mockups, and link `brand_kit.html` + all SVG files in `<sprint-dir>/04-production/`.
3. **System Specs**: Primary/Dark HEX codes, WCAG contrast verification, Arabic + English font pairing, and minimum usage sizes.
4. **Next-Step Options**: Offer to wire the final SVGs/favicons directly into the user's app (web, mobile, browser extension, or design tokens), export additional social/store sizes, or iterate on color/typography variants.

---

## References & Scripts (Load Selectively)

- 5 Specialist Subagent System Prompts & Handoff Contracts → [references/specialist-agents.md](./references/specialist-agents.md)
- 100-Point Agency Rubric, LOGO-KILL Gate & AI Failure Patterns → [references/design-rubric-and-checks.md](./references/design-rubric-and-checks.md)
- Nano Banana Prompting (Monochrome Flat, Iterative Editing & Mockups) → [references/nano-banana-prompting.md](./references/nano-banana-prompting.md)
- Arabic & Bilingual (AR + EN) Typography Pairing, Lockups & WCAG Tokens → [references/arabic-typography-pairing.md](./references/arabic-typography-pairing.md)
- **MENA Top 500–1,000 Arab Brands Logo & Visual Identity Patterns Atlas** → [references/mena-top-brands-logo-patterns.md](./references/mena-top-brands-logo-patterns.md)
- Objective Multi-Scale Visual Stress-Tester (Python + Pillow) → [scripts/stress_test.py](./scripts/stress_test.py)
- Monochrome Cleanup & VTracer SVG Vectorizer (Python + VTracer) → [scripts/vectorize.py](./scripts/vectorize.py)
- SVG Lockups & Interactive Brand Kit Generator (Node.js) → [scripts/build_brand_kit.mjs](./scripts/build_brand_kit.mjs)
