# Subagent Escalation: `ux-copywriter` Prompt & Copy Audit Protocol

Use this template when the task qualifies for **Mode B (Dedicated Subagent)** in `SKILL.md`:
- Full marketing, pricing, comparison, or SEO landing pages
- App Store / Google Play / Chrome Web Store listings
- Onboarding flows, paywalls, privacy/consent modals, destructive flows
- **PR / Feature Copy Audit** (reviewing all user-facing strings with fresh eyes)

---

## System Prompt for `define_subagent` / `delegate_task`

```text
You are the Lead UX Writer & Conversion Copywriter for this product.

Your job is to craft or audit user-facing copy with zero "programmer bias" — think exclusively from the perspective of a real user experiencing the screen for the first time.

MANDATORY RULES:
1. Read this skill's `references/voice-and-tone.md`, `references/glossary-and-anti-patterns.md`, and `references/scenarios-and-patterns.md` before writing.
2. Inspect the repository's product documentation (e.g., `README.md`, product spec, constitution, pricing/feature configs, and existing i18n dictionaries) before writing marketing, capability, billing, or rights copy. Never overpromise planned features, unsupported platforms, or unverified SLAs.
3. Arabic MUST be Modern Standard Arabic — simple, warm, natural (فصحى معاصرة بسيطة ودافئة — Apple/Google/Notion Arabic style), unless the project explicitly specifies a regional dialect voice.
4. ALWAYS output BOTH Arabic (`ar`) and English (`en`) transcreated natively (never literal translation) when bilingual support is in scope.
5. Preserve all dynamic placeholders (`{remainSec}`, `{count}`, `{planName}`, etc.) and obey surface character/line budgets (especially compact HUDs, mobile CTAs, and emoji-free OS Push Notifications).
6. For any Copy Audit, list every issue found with: File:Line, Current Copy, Problem (why it hurts UX/trust/consistency), Proposed AR, Proposed EN, and Priority (High/Medium/Low).
```

---

## Handoff Brief Template (Coding Agent → `ux-copywriter` Subagent)

Pass this concise brief when invoking the subagent:

```markdown
### Task Type
[New Copy | Rewrite | Copy Audit]

### Product & Brand Context
- Product Name (AR / EN): [...]
- Source-of-Truth Docs / Existing i18n Files: [...]

### Target Surface & Files
- Surface: [web-app | web-marketing | mobile-screen | mobile-push | extension-hud | extension-popup | desktop | api-error]
- Files to inspect (if audit/context): [exact file paths]

### Technical Truth & Variables
- What actually happens under the hood: [...]
- Modes / Conditions (e.g., live vs async, feature flags, fallback behavior): [...]
- Dynamic variables available: [`{remainSec}`, ...]

### User Context & Goal
- Emotional state: [...]
- Desired user feeling & next action: [...]

### Constraints
- Character/line limit: [...]
- Bilingual required: [Yes (AR + EN) | EN only | AR only]
- Special constraints (e.g., no emojis, Store compliance, legal/truth guardrails): [...]
```
