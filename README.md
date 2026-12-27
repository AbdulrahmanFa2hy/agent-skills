# Agent Skills — Brand, Identity, UI, UX Copy, SEO/GEO & Code Review

A curated collection of reusable, multi-agent **Agent Skills** built for **Global + Bilingual Arabic/English (MENA)** software products, startups, and SaaS teams.

The standalone skills work with **Claude Code**, **Antigravity**, **Codex**, **Cursor**, **Windsurf**, **GitHub Copilot**, and any tool supporting the open [Agent Skills](https://agentskills.io) standard (`skills/<skill-name>/SKILL.md`).

---

## Quick Install (Pick All or Only What You Need)

Choose from **9 skills** with the interactive picker. The [skills CLI](https://github.com/vercel-labs/skills) requires Node.js 22.20 or newer.

```bash
npx skills add AbdulrahmanFa2hy/agent-skills
```

Or install **only the specific skill(s)** you need for a project:

```bash
# Brand Naming (Strategist -> Creative Namer -> Brand Critic -> Availability Verifier)
npx skills add AbdulrahmanFa2hy/agent-skills --skill brand-naming

# Logo & Visual Identity (Strategist -> Creative Director -> Designer -> Critic -> Production)
npx skills add AbdulrahmanFa2hy/agent-skills --skill logo-identity

# Progressive disclosure for expressive, low-clutter interfaces
npx skills add AbdulrahmanFa2hy/agent-skills --skill progressive-disclosure-ui

# Bilingual Arabic + English UX Writing & Conversion Copywriting
npx skills add AbdulrahmanFa2hy/agent-skills --skill ux-copywriter

# Multi-Agent SEO & Generative Engine Optimization (GEO)
npx skills add AbdulrahmanFa2hy/agent-skills --skill seo-geo-engine
```

Install multiple skills in one command:

```bash
npx skills add AbdulrahmanFa2hy/agent-skills --skill brand-naming --skill logo-identity
```

> **Global install (available across all projects):** append `-g` (e.g., `npx skills add AbdulrahmanFa2hy/agent-skills -g`).

---

## Codebase review in T3 Code

Install all four skills together for your user account. Select the agents you use for the parent and child threads.

```bash
npx skills add AbdulrahmanFa2hy/agent-skills -g --skill review-codebase fix-codebase verify-codebase codebase-orchestrator
```

Use the first three skills independently, or let `codebase-orchestrator` coordinate them in a T3 Code chat. The coordinator requires Node.js 18+, T3 cross-provider delegation, and access to the selected models. Start with a dry run in the project you want to review.

```text
$codebase-orchestrator dry-run
$codebase-orchestrator
$codebase-orchestrator review=neon reviewAccount=Work fix=neon fixAccount=Personal rounds=4
$codebase-orchestrator status
$codebase-orchestrator resume
```

Replace `Work` and `Personal` with your provider instance names. The defaults are GPT-6.3 Astra for review and verification and Gemini Neon for repairs. Verification follows the review selection unless you set `verify`. A round starts with a repair attempt and includes independent verification. The default limit is 3 rounds, configurable from 1 to 6.

Only the repair stage edits source and tests. Run on a backed-up working copy. The skills write English reports and use your preferred language in chat.

### Review records and recovery

The four skills share a [record format](./skills/codebase-orchestrator/records.md). Use the installed helper from the project root. In the examples, replace `<ledger>` with the path to the installed `codebase-orchestrator/scripts/ledger.cjs`.

```bash
node "<ledger>" focus
node "<ledger>" focus BUG-001
node "<ledger>" handoff
```

`focus` shows pending work, related issues and the requested evidence. The coordinator compresses historical snapshots and stores identical content once. See [archive operations](./skills/codebase-orchestrator/archive.md) for legacy conversion, restoration and the exact Git allowlist.

Reports stay local by default. For an authorized private project backup, the parent can save just `OVERVIEW.md`, `COVERAGE.md`, `FINDINGS.md`, `FIX-PLAN.md`, `VERIFICATION.md` and `HISTORY.md` inside `.code-review/` after a completed cycle. Review the staged content first. The `handoff` check does not stage, commit or push files. Keep the checkpoint, archives, locks and restored copies local. A fresh clone can read the reports and start a new local run. Never publish project reports to this public repository.

## Included Skills

| Skill | Architecture | What It Does | Bundled Scripts |
| :--- | :--- | :--- | :--- |
| **[`brand-naming`](./skills/brand-naming/SKILL.md)** | 4 isolated specialists (`naming-strategist` → `creative-namer` → `brand-critic` → `availability-verifier`) | Competitive naming whitespace, Arabic/MENA & English divergent naming (backed by a **600+ real MENA brand corpus**), SMILE/SCRATCH/Abercrombie adversarial elimination, and passive domain/App Store/GitHub/npm/USPTO clearance. | `scripts/screen-names.mjs` |
| **[`logo-identity`](./skills/logo-identity/SKILL.md)** | 5 isolated specialists (`brand-strategist` → `creative-director` → `logo-designer` → `art-director-critic` → `production-and-type`) | Competitor visual cliché audit, monochrome-first symbol design (Nano Banana / Parametric SVG), pixel stress-testing (`16×16` to squint-blur), SVG vectorization, WCAG tokens, AR/EN typography lockups, and interactive `brand_kit.html`. | `scripts/stress_test.py`<br>`scripts/vectorize.py`<br>`scripts/build_brand_kit.mjs` |
| **[`progressive-disclosure-ui`](./skills/progressive-disclosure-ui/SKILL.md)** | Standalone | Design uncluttered flows with direct interactions, details on demand, expressive themes and RTL/LTR checks. | — |
| **[`ux-copywriter`](./skills/ux-copywriter/SKILL.md)** | Inline + dedicated `ux-copywriter` subagent escalation | Bilingual Arabic (`فصحى معاصرة دافئة`) + English UI microcopy, loading/progressive states, error recovery, consent/destructive flows, surface character budgets, zero-dependency typed i18n patterns, and PR Copy Audits. | — |
| **[`seo-geo-engine`](./skills/seo-geo-engine/SKILL.md)** | 5 isolated specialists (`geo-researcher` → `geo-architect` → `geo-sme-writer` → `geo-tech-optimizer` → `geo-red-team-critic`) | Evidence-backed BOFU SEO & AI-search visibility (GEO) for Arabic & English markets, anti-slop gates, BLUF 40–60w passages, JSON-LD `@graph` validation (zero loose `@id` ends), 4-Pass GEO Audits, and Noise Floor measurement. | `scripts/audit-geo-html.mjs` |
| **[`review-codebase`](./skills/review-codebase/SKILL.md)** | Reviewer | Reviews existing project files without a PR and records evidence, coverage and a repair plan. | — |
| **[`fix-codebase`](./skills/fix-codebase/SKILL.md)** | Implementer | Repairs confirmed issues in batches and records test results. | — |
| **[`verify-codebase`](./skills/verify-codebase/SKILL.md)** | Independent verifier | Checks repairs against the original behavior and reopens failed fixes. | — |
| **[`codebase-orchestrator`](./skills/codebase-orchestrator/SKILL.md)** | T3 Code coordinator | Delegates the three stages, enforces the round limit and saves checkpoints. | [`scripts/ledger.cjs`](./skills/codebase-orchestrator/scripts/ledger.cjs) |

### MENA & Arabic Brand Naming Reference Corpus (600+ Real Arab Tech Brands)

Need inspiration when naming a new Arabic or bilingual app? Browse the curated corpus bundled inside `brand-naming`:

- **Overview & Statistical Summary (AR)**: [`skills/brand-naming/references/mena-brands-corpus-summary.md`](./skills/brand-naming/references/mena-brands-corpus-summary.md)
- **Part 1 — 374 MENA B2B SaaS, Fintech, AI, Cloud, ERP, Commerce & Logistics Brands**: [`skills/brand-naming/references/mena-b2b-saas-corpus.md`](./skills/brand-naming/references/mena-b2b-saas-corpus.md)
- **Part 2 — 332 MENA Consumer, Media, EdTech, Books, Podcasts, Arabic AI & Global Benchmarks**: [`skills/brand-naming/references/mena-consumer-media-edtech-corpus.md`](./skills/brand-naming/references/mena-consumer-media-edtech-corpus.md)
- **Quick Pattern Guide (EN)**: [`skills/brand-naming/references/mena-saas-patterns.md`](./skills/brand-naming/references/mena-saas-patterns.md)

---

## Prerequisites & Optional Tools

The T3 Code coordinator requires Node.js 18+ for its local ledger. Other bundled helpers use the following tools.

- **Node.js 20+** — runs `screen-names.mjs`, `build_brand_kit.mjs`, and `audit-geo-html.mjs` (zero npm dependencies required).
- **Python 3.10+ (`pillow`, `vtracer`)** — optional, used by `logo-identity` for multi-scale favicon stress sheets (`stress_test.py`) and raster-to-SVG tracing (`vectorize.py`).
- **MCP Servers (optional)** — `brand-naming` automatically leverages `instant` and `domain-radar` MCP servers for bulk domain/USPTO checks when configured.

---

## Repository Layout

```text
agent-skills/
├── README.md
├── LICENSE
└── skills/
    ├── brand-naming/
    │   ├── SKILL.md
    │   ├── references/
    │   └── scripts/
    ├── logo-identity/
    │   ├── SKILL.md
    │   ├── references/
    │   └── scripts/
    ├── seo-geo-engine/
    │   ├── SKILL.md
    │   ├── references/
    │   └── scripts/
    ├── codebase-orchestrator/
    │   ├── SKILL.md
    │   ├── records.md
    │   ├── archive.md
    │   └── scripts/
    │       ├── ledger.cjs
    │       └── ledger.test.cjs
    ├── fix-codebase/
    │   └── SKILL.md
    ├── review-codebase/
    │   └── SKILL.md
    ├── verify-codebase/
    │   └── SKILL.md
    ├── progressive-disclosure-ui/
    │   └── SKILL.md
    └── ux-copywriter/
        ├── SKILL.md
        └── references/
```

---

## License

MIT — see [LICENSE](./LICENSE).
