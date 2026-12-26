# Arabic & Bilingual (AR + EN) Typography Pairing, Lockups & Color Tokens

Never trust an image generator to render final Arabic (or high-precision Latin) brand typography inside a logo image. Image models frequently break Arabic cursive joins, misplace dots (`نقاط`), distort baseline alignment, or produce uneven Latin kerning.

Instead, follow the **Strict Separation Protocol**:
1. Generate & vectorize the **Symbol / Icon ONLY** (`icon-*.svg`).
2. Pair the clean vector icon with **true vector fonts** programmatically in `scripts/build_brand_kit.mjs` to produce pixel-perfect lockups (`lockup-en.svg`, `lockup-ar.svg`, `lockup-bilingual.svg`, `lockup-stacked.svg`).

---

## 1. Curated Free / Open-Source Arabic + English Font Pairings (Google Fonts)

Choose **one** pairing that matches the brand's personality from `01-brief.json`:

| Brand Personality | Arabic Font (Google Fonts) | English Companion | Arabic Scale Compensation | Best For |
|---|---|---|---|---|
| **Modern Tech / Precision SaaS** | `IBM Plex Sans Arabic` (600 / 700) | `IBM Plex Sans` or `Plus Jakarta Sans` (700) | `1.08x` | AI tools, developer platforms, B2B SaaS, productivity apps |
| **Warm Consumer / Media / Audio** | `Readex Pro` (600 / 700) | `Plus Jakarta Sans` or `Outfit` (700) | `1.10x` | Consumer apps, audio/video/podcast platforms, streaming, education |
| **Bold Editorial / Contemporary MENA** | `Alexandria` (700 / 800) | `Space Grotesk` or `Sora` (700) | `1.12x` | Creator platforms, modern media, fintech, premium youth brands |
| **Geometric Clean / Friendly Startup** | `Cairo` (700 / 800) | `Manrope` or `DM Sans` (700) | `1.14x` | Broad MENA consumer SaaS, commerce, marketplaces |
| **Soft Approachable / Everyday App** | `Rubik` (600 / 700) | `Rubik` (700) | `1.06x` | Unified single-family bilingual apps with friendly rounded geometry |

> **Why Arabic Scale Compensation (`1.06x – 1.14x`) matters:** Arabic glyphs have shorter visual body height (no uppercase cap-height like Latin) and more ascender/descender movement. Setting the Arabic wordmark at `1.08x – 1.14x` the nominal pixel size of the English wordmark achieves true **optical weight parity** side-by-side!

---

## 2. Lockup Architecture & Optical Geometry Rules

Define `H` = height of the primary vector icon inside the lockup:

1. **Clearspace (Safe Zone)**: Minimum empty space around the entire logo = **`0.5 × H`** on all 4 sides. No text, borders, or UI elements may enter this zone.
2. **Icon-to-Wordmark Gap**:
   - Horizontal lockup: **`0.30 × H` to `0.38 × H`**.
   - Stacked vertical lockup: **`0.25 × H`**.
3. **Directionality (LTR vs RTL)**:
   - **English Horizontal (`lockup-en.svg`)**: Icon on the **LEFT**, English wordmark on the **RIGHT** (LTR reading flow).
   - **Arabic Horizontal (`lockup-ar.svg`)**: Icon on the **RIGHT**, Arabic wordmark on the **LEFT** (natural RTL reading flow — icon leads the eye!).
   - **Bilingual Lockup (`lockup-bilingual.svg`)**: Two agency-proven patterns:
     - *Pattern A (Balanced Center/Lead Icon)*: Icon on the left (or right for AR-first), stacked primary name + secondary companion script cleanly aligned on a shared optical vertical axis, separated by a crisp subtle rhythm.
     - *Pattern B (Horizontal Split)*: `Arabic Name  |  [Icon]  |  English Name` or `[Icon]  English · عربي` with a subtle hairline divider (`opacity: 0.25`).
4. **Wordmark Tracking (Letter-Spacing)**:
   - **Latin wordmark**: Tight editorial tracking (`-0.02em` to `-0.03em`) makes modern geometric sans-serifs feel like bespoke logotypes rather than raw system text.
   - **Arabic wordmark**: **ALWAYS `letter-spacing: 0`!** Adding positive or negative letter-spacing in CSS/SVG breaks Arabic cursive letter connections (`اتصال الحروف`).
5. **Minimum Sizes**:
   - **Icon Only**: `16px` digital favicon / `24px` mobile UI / `5mm` print.
   - **Full Horizontal Lockup**: `96px` wide minimum digital / `24mm` print. Below `96px` wide, switch automatically to Icon Only.

---

## 3. Color System & WCAG Accessibility Contract

Every identity must ship with a disciplined, high-contrast token set in `04-production/palette.json`:

```json
{
  "primary": { "name": "Brand Primary", "hex": "#1B4DFF", "usage": "Primary icon on light backgrounds, key CTA buttons" },
  "secondary": { "name": "Brand Secondary", "hex": "#FF6B35", "usage": "Warm accent, highlights, live/active indicators" },
  "dark_accent": { "name": "Dark Mode Accent", "hex": "#5C85FF", "usage": "Primary icon & active accents on dark UI surfaces" },
  "light_surface": { "name": "Light Canvas", "hex": "#FAFAF9", "usage": "Primary light background" },
  "dark_surface": { "name": "Dark Canvas", "hex": "#0E1117", "usage": "Primary dark-mode studio background" },
  "ink_dark": { "name": "Primary Ink", "hex": "#111318", "usage": "Headings, wordmarks on light backgrounds" },
  "ink_light": { "name": "Light Ink", "hex": "#F4F5F7", "usage": "Headings, wordmarks on dark backgrounds" },
  "muted_ink": { "name": "Muted Ink", "hex": "#5C6473", "usage": "Secondary captions, taglines" }
}
```

### Accessibility Checks (`build_brand_kit.mjs` computes & displays these automatically)
- `ink_dark` on `light_surface`: **>= 12:1** (WCAG AAA)
- `ink_light` on `dark_surface`: **>= 12:1** (WCAG AAA)
- `primary` on `light_surface`: **>= 4.5:1** (AA text) or **>= 3.0:1** (AA graphical mark / large text)
- `dark_accent` on `dark_surface`: **>= 4.5:1** (AA text & crisp glowing readability in dark mode)

---

## 4. `brand_meta.json` Schema (for `scripts/build_brand_kit.mjs`)

```json
{
  "brand_name_en": "Example",
  "brand_name_ar": "مثال",
  "tagline_en": "One crisp line in English",
  "tagline_ar": "سطر تعريفي واضح بالعربية",
  "bilingual_mode": "ar_en",
  "primary_language": "ar",
  "fonts": {
    "arabic_family": "Readex Pro",
    "arabic_weight": 700,
    "arabic_scale": 1.10,
    "latin_family": "Plus Jakarta Sans",
    "latin_weight": 700,
    "latin_tracking": "-0.025em",
    "google_fonts_url": "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Readex+Pro:wght@500;600;700&display=swap"
  },
  "concept_story_en": "2–3 crisp sentences explaining the symbol's geometry and strategic meaning.",
  "concept_story_ar": "جملتان تشرحان الفكرة الهندسية والمعنى الاستراتيجي للشعار.",
  "critic_score": 88,
  "dos": [
    "Use the standalone icon below 96px width (favicons, mobile nav, extension toolbar).",
    "Maintain at least 0.5x icon height clearspace around all lockups.",
    "Use the dark-mode accent or pure white mark on dark surfaces."
  ],
  "donts": [
    "Never apply letter-spacing to the Arabic wordmark.",
    "Never stretch, rotate, add drop shadows, or outline the mark.",
    "Never place the primary color icon on clashing or low-contrast backgrounds."
  ]
}
```
