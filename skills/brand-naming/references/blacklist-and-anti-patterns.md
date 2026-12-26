# Strict Negative Constraints — AI Cliché Blacklist & Anti-Patterns

**Purpose**: LLMs have massive statistical gravity toward ~80 overused "startup" words and suffixes. Every candidate containing a blacklisted root, suffix, or pattern below is **AUTO-REJECTED** by both `creative-namer` (before output) and `brand-critic` (during elimination), unless the user explicitly requested a specific word.

---

## 1. Banned AI Cliché Words (Zero Tolerance)

Never generate or pass names built from these exhausted LLM defaults:

### Overused "Tech / Futuristic" Defaults
`Nova`, `Aura`, `Nexus`, `Lumina`, `Lumio`, `Velora`, `Vanta`, `Nexa`, `Zyra`, `Fluxo`, `Aether`, `Ether`, `Zenith`, `Apex`, `Vertex`, `Vortex`, `Catalyst`, `Synergy`, `Quantum`, `Pulse` *(when combined generically)*, `Prism`, `Spark` *(generic compounds)*, `Elevate`, `Ascend`, `Evolve`, `Innovate`, `Forge` *(generic compounds like CodeForge/NameForge)*, `Craft` *(generic compounds)*, `Flow` *(generic compounds like TaskFlow/DataFlow)*, `Sync` *(generic compounds)*, `Sphere`, `Verse`, `Matrix`, `Orbit`, `Cortex`, `Synapse`, `Omni`, `Hyper`, `Ultra`, `Meta`, `Neuro`, `Cognit*`, `Sentien*`, `Vibe` *(generic compounds)*, `Zen`, `Kineti*`, `Stratos`, `Helios`, `Orion`, `Solis`, `Veritas`.

### Overused Arabic Cliché Defaults
`تيك / تك (Tech)`، `سمارت (Smart)`، `برو (Pro)`، `بلس (Plus)`، `سوليوشنز (Solutions)`، `جروب (Group)`، `هَب (Hub)`، `ديجيتال (Digital)`، `المتكامل`، `الشامل`، `المستقبل`، `الرائد`، `الذكي`، `السريع`، `الحديث`، `إبداع` *(كاسم وحده مستهلك جداً)*، `تطوير`، `إنجاز` *(مستهلك جداً في السوق العربي)*، `آفاق` *(مستهلك جداً)*، `رؤية` *(مستهلك جداً)*، `أول / الأوائل`.

---

## 2. Banned Prefixes & Suffixes (Dated & Commodity Patterns)

| Pattern | Why It's Banned |
|---|---|
| Suffixes: `-ify`, `-ly`, `-ster`, `-ble`, `-zy`, `-io` (baked into name), `-oo`, `-er` (dropped vowel like `Tumblr`, `Flickr`) | Peaked 2008–2016; signals pre-Series A legacy or generic template |
| Suffixes: `Hub`, `Lab` / `Labs`, `Works`, `Tech`, `Solutions`, `Systems`, `Platform`, `Suite`, `Pro`, `Plus`, `Max`, `HQ` *(as brand name; fine only as domain/handle fallback)*, `App`, `Bot`, `GPT`, `AI` *(as lazy tack-on)* | Commodity signal; weak/unprotectable trademark; zero emotional pull |
| Prefixes: `Smart-`, `Quick-`, `Fast-`, `Easy-`, `Insta-`, `Auto-`, `Digi-`, `Cyber-`, `Cloud-`, `Net-`, `Web-`, `e-`, `i-`, `My-`, `Open-` *(OpenAI shadow risk)*, `Super-`, `Ultra-`, `Hyper-`, `NextGen-` | Descriptor Trap or dated 2000s/2010s SaaS cliché |
| Suffixes: `-X` / `-EX` / `-IX` / `-OX` *(arbitrary tack-on like `InnovateX`, `BrandX`)* | Forced "coolness" — fails SCRATCH (Annoying / Tame) |

---

## 3. Structural Auto-Reject Rules

1. **Hyphens or Digits in the Brand Name** (`Fast-Dub`, `Voice2Go`, `24/7App`) unless mathematically/culturally iconic and explicitly requested.
2. **Over 12 Characters or Over 3 Syllables** (hard ceiling: 12 chars; target: 4–8 chars, 2 syllables).
3. **Double-Letter Misspelling Hacks** (`Dribbble`, `Fiverr`, `Kwik`, `Phast`, `Zync`) — fails the Radio Test and SCRATCH (Spelling-Challenged).
4. **Purely Descriptive Category Labels** (`ArabicVideoDubber`, `OnlineInvoiceMaker`) — Abercrombie Tier 1–2, untrade-markable.
5. **Competitor Shadow / Giant Proximity**: Any phonetic or visual near-match to Google, Apple, Meta, Microsoft, Amazon, OpenAI, Anthropic, Stripe, Vercel, Linear, Notion, Figma, Spotify, Netflix, ElevenLabs, HeyGen, or any competitor identified in Phase 2.
6. **Tashkeel-Dependent Ambiguity (Arabic)**: Any Arabic word whose unvoweled form easily misreads as a negative, unrelated, or confusing word.
7. **Unverified Cliché Disguise**: Simply taking a banned word and swapping one vowel (`Lumina` → `Lumena`, `Nexus` → `Nexis`, `Vanta` → `Vanto`) STILL counts as a blacklist violation!

---

## 4. What To Do Instead (Escape Hatch for `creative-namer`)

Whenever you catch yourself drifting toward any pattern above, immediately switch to:
- **Concrete Real-World Metaphors** (nature, acoustics, architecture, navigation, craft tools, astronomy, textiles, physics)
- **Out-of-Context Short Real Words** (like *Stripe*, *Loom*, *Slack*, *Arc*, *Linear*)
- **Authentic Arabic Triliteral Roots** with clean Latin equivalents (see `arabic-bilingual-rules.md`)
- **Fresh Phonetic Coinage via Sound Symbolism** (2 crisp syllables, clear spelling, zero `-ify`/`-ly`/`-ora` crutches)
- **Naming Evolution Trees** branching away from the obvious root into genuinely distinct words
