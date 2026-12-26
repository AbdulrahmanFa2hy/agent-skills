# Agent Skills — Brand, Identity, UX Copy & SEO/GEO Systems

A curated collection of reusable, multi-agent **Agent Skills** built for **Global + Bilingual Arabic/English (MENA)** software products, startups, and SaaS teams.

Compatible with **Claude Code**, **Antigravity**, **Codex**, **Cursor**, **Windsurf**, **GitHub Copilot**, and any tool supporting the open [Agent Skills](https://agentskills.io) standard (`skills/<skill-name>/SKILL.md`).

---

## Quick Install (Pick All or Only What You Need)

Install **all 4 skills** into any project (interactive picker included):

```bash
npx skills add AbdulrahmanFa2hy/agent-skills
```

Or install **only the specific skill(s)** you need for a project:

```bash
# Brand Naming (Strategist -> Creative Namer -> Brand Critic -> Availability Verifier)
npx skills add AbdulrahmanFa2hy/agent-skills --skill brand-naming

# Logo & Visual Identity (Strategist -> Creative Director -> Designer -> Critic -> Production)
npx skills add AbdulrahmanFa2hy/agent-skills --skill logo-identity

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

## Included Skills

| Skill | Architecture | What It Does | Bundled Scripts |
| :--- | :--- | :--- | :--- |
| **[`brand-naming`](./skills/brand-naming/SKILL.md)** | 4 isolated specialists (`naming-strategist` → `creative-namer` → `brand-critic` → `availability-verifier`) | Competitive naming whitespace, Arabic/MENA & English divergent naming, SMILE/SCRATCH/Abercrombie adversarial elimination, and passive domain/App Store/GitHub/npm/USPTO clearance. | `scripts/screen-names.mjs` |
| **[`logo-identity`](./skills/logo-identity/SKILL.md)** | 5 isolated specialists (`brand-strategist` → `creative-director` → `logo-designer` → `art-director-critic` → `production-and-type`) | Competitor visual cliché audit, monochrome-first symbol design (Nano Banana / Parametric SVG), pixel stress-testing (`16×16` to squint-blur), SVG vectorization, WCAG tokens, AR/EN typography lockups, and interactive `brand_kit.html`. | `scripts/stress_test.py`<br>`scripts/vectorize.py`<br>`scripts/build_brand_kit.mjs` |
| **[`ux-copywriter`](./skills/ux-copywriter/SKILL.md)** | Inline + dedicated `ux-copywriter` subagent escalation | Bilingual Arabic (`فصحى معاصرة دافئة`) + English UI microcopy, loading/progressive states, error recovery, consent/destructive flows, surface character budgets, zero-dependency typed i18n patterns, and PR Copy Audits. | — |
| **[`seo-geo-engine`](./skills/seo-geo-engine/SKILL.md)** | 5 isolated specialists (`geo-researcher` → `geo-architect` → `geo-sme-writer` → `geo-tech-optimizer` → `geo-red-team-critic`) | Evidence-backed BOFU SEO & AI-search visibility (GEO) for Arabic & English markets, anti-slop gates, BLUF 40–60w passages, JSON-LD `@graph` validation (zero loose `@id` ends), 4-Pass GEO Audits, and Noise Floor measurement. | `scripts/audit-geo-html.mjs` |

---

## Prerequisites & Optional Tools

All skills work immediately for Markdown workflows and agent orchestration. Optional local runtimes unlock bundled helper scripts:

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
    └── ux-copywriter/
        ├── SKILL.md
        └── references/
```

---

## License

MIT — see [LICENSE](./LICENSE).
