# Nano Banana (`image-generator`) Prompting Playbook for Logos & Mockups

Antigravity's built-in **`image-generator` subagent** is powered by **Nano Banana** and supports both **from-scratch generation** and **reference-based iterative editing**. Follow these strict templates so every output behaves like an agency design artifact instead of random AI art.

---

## 1. Monochrome Flat Icon Generation (Stage 1 — Draft v1)

### Mandatory Guardrails (Include in EVERY Icon Prompt)
1. **Pure Monochrome Flat**: *"Pure solid flat #000000 jet black graphic symbol on a completely flat #FFFFFF pure white background."*
2. **Explicit Negative Constraints**: *"ZERO gradients, ZERO gray tones, ZERO drop shadows, ZERO 3D effects, ZERO gloss, ZERO textures, ZERO mockups, ZERO frames or outer borders."*
3. **Strict No-Text Guardrail** (unless generating an intentional 1-letter geometric monogram): *"ZERO text, ZERO words, ZERO letters, ZERO typography, ZERO numbers, ZERO watermarks."*
4. **Scale & Vector Discipline**: *"Bold uniform visual weight, thick clean geometric strokes (at least 8% of mark width), generous internal negative space, crisp vector-sharp edges, maximum 2 to 3 unified geometric shapes, centered with 20% empty white margin on all four sides, engineered to stay unmistakable at 16x16 favicon size."*
5. **Style Anchor**: *"Minimalist Swiss / Pentagram-style trademark symbol, timeless modernist geometric identity mark."*

### Prompt Template (v1 Generation)
```text
Generate a minimalist modern trademark icon ONLY (no text, no brand name) for a [CATEGORY] brand.

CONCEPT & GEOMETRY:
[2–3 concrete geometric sentences describing the exact single unified form, negative-space interaction, angles, curves, and symmetry — NEVER vague buzzwords like "innovative" or "futuristic".]

STRICT VISUAL RULES:
- Pure solid flat #000000 black mark centered on a completely flat, solid #FFFFFF pure white background.
- Generous 20% empty white margin around the entire mark; nothing touches or clips the edges.
- Bold, confident, uniform stroke/shape weight (minimum stroke thickness >= 8% of mark height) with generous negative-space gaps so it stays razor-sharp when shrunk to a 16x16 favicon or 32x32 app icon.
- Built from at most 2–3 clean unified geometric forms with crisp hard edges (like a Swiss modernist vector logo by Paul Rand or Pentagram).
- ABSOLUTELY NO text, NO letters, NO words, NO Arabic or Latin script, NO gradients, NO gray shading, NO 3D bevels, NO drop shadows, NO textures, NO circles/badges/boxes framing the icon, NO mockup presentation.
- Square 1:1 composition, flat 2D orthographic view.

Save the output PNG to: <exact-absolute-path-to-03-drafts/dirN_v1.png>
```

---

## 2. Surgical Iterative Editing (Stage 2 — Revisions v2 & v3)

**CRITICAL ADVANTAGE OF NANO BANANA:** When `art-director-critic` returns `REVISE`, DO NOT discard a strong silhouette and roll the dice from scratch! Pass the exact path of `dir{n}_v{k}.png` into `image-generator` and ask it to **edit that exact image** with surgical geometric fixes.

### Prompt Template (Iterative Edit)
```text
Edit the existing monochrome logo image at: <exact-absolute-path-to-03-drafts/dirN_vK.png>

PRESERVE:
- Keep the exact core silhouette, visual concept, and clean flat 2D #000000-on-#FFFFFF monochrome style of the existing mark.

SURGICAL GEOMETRIC FIXES (apply ONLY these changes):
1. [Exact directive #1 from art-director-critic — e.g., "Increase all stroke thicknesses by ~40% so thin lines do not vanish at 32x32 pixels."]
2. [Exact directive #2 — e.g., "Widen the negative-space gap between the two curves so they remain clearly separated at small icon sizes."]
3. [Exact directive #3 — e.g., "Remove the small stray interior dot and recenter the entire mark with a clean 20% white margin on all sides."]

STRICT CONSTRAINTS:
- Keep pure flat #000000 black on pure flat #FFFFFF white ONLY.
- Add ZERO gradients, ZERO shadows, ZERO 3D effects, ZERO text, ZERO decorative outer rings or frames.
- Square 1:1 flat 2D view.

Save the edited PNG to: <exact-absolute-path-to-03-drafts/dirN_v{K+1}.png>
```

---

## 3. Production Brand Mockups (Stage 3 — Post-Approval Only)

Only generate mockups **AFTER** the founder approves the final mark and `production-and-type` has exported crisp `04-production/icon-primary-1024.png` (and dark variant).

**GOLDEN RULE FOR MOCKUPS:** Always attach the finalized `icon-primary-1024.png` as the **exact visual reference** and explicitly forbid altering, redrawing, or misspelling the mark.

### Mockup 1 — App Icon & Digital Touchpoint (`05-mockups/mockup-app-icon.png`)
```text
Using the EXACT brand icon from <abs-path/04-production/icon-primary-1024.png> without changing a single curve or proportion:
Create a clean, ultra-refined studio product presentation showing this exact icon inside a modern rounded-square iOS/Android app icon tile resting on a sleek minimalist dark-slate surface alongside a crisp light-mode app icon variant.
- Palette: match primary brand color [PRIMARY_HEX], dark surface [DARK_SURFACE_HEX], light surface [LIGHT_SURFACE_HEX].
- Lighting: subtle realistic studio softbox lighting, minimal clean depth, Apple/Linear product-design aesthetic.
- DO NOT alter, distort, add extra shapes to, or place random garbled text on the icon.
- Landscape 16:9 composition, clean editorial showcase.
Save to: <abs-path/05-mockups/mockup-app-icon.png>
```

### Mockup 2 — SaaS / Product UI Header Context (`05-mockups/mockup-web-header.png`)
```text
Using the EXACT brand icon from <abs-path/04-production/icon-primary-1024.png> without modifying its geometry:
Create a sleek editorial presentation of a modern laptop/tablet screen displaying a clean, minimalist dark-mode software product interface header and hero badge featuring this exact logo icon prominently in the top brand emblem and subtle hero watermark.
- Palette: [DARK_SURFACE_HEX] canvas, [PRIMARY_HEX] / [DARK_ACCENT_HEX] subtle UI highlights.
- Keep UI chrome clean and abstract (clean geometric skeleton cards/controls, NO garbled small text!).
- Minimalist Scandinavian/Pentagram case-study photography aesthetic.
- Landscape 16:9 composition.
Save to: <abs-path/05-mockups/mockup-web-header.png>
```

### Mockup 3 — Tactile Brand Collateral (`05-mockups/mockup-brand-card.png`)
```text
Using the EXACT brand icon from <abs-path/04-production/icon-primary-1024.png> without altering its geometry:
Create a refined overhead flat-lay brand identity photograph featuring two thick, heavy-stock matte architectural brand cards (one in deep [DARK_SURFACE_HEX] with the icon cleanly debossed/printed in [DARK_ACCENT_HEX] or crisp white, and one in warm [LIGHT_SURFACE_HEX] with the icon printed in [PRIMARY_HEX]).
- Clean natural directional daylight casting soft minimalist shadows on a neutral architectural stone/linen surface.
- NO garbled tiny text, NO fake phone numbers or messy layouts — focus purely on the crisp, unmistakable iconic mark and tactile brand materiality.
- Landscape 16:9 composition.
Save to: <abs-path/05-mockups/mockup-brand-card.png>
```
