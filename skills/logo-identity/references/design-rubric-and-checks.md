# Logo Design Craft, 100-Point Agency Rubric & Failure Patterns

This reference governs `brand-strategist`, `creative-director`, and `art-director-critic`. It encodes real studio identity standards (Paul Rand, Pentagram, Wolff Olins) combined with strict anti-AI-slop guardrails.

---

## 1. The 7 Pillars of an Iconic Trademark (Paul Rand Framework)

Every enduring logo (Nike, Apple, Chase, IBM, Al Jazeera, Aramco, Stripe) satisfies seven tests:
1. **Simplicity**: Can an average person sketch it from memory in 5 seconds after seeing it once?
2. **Distinctiveness**: Does its silhouette stand out instantly in a sea of competitor app icons?
3. **Scalability (16px → Billboard)**: Does it hold unmistakable clarity at `16×16` favicon and `32×32` app icon without thin lines vanishing?
4. **Adaptability (Monochrome Test)**: Does it work in 100% single-color black on white, white on black, embroidered, embossed, or laser-etched?
5. **Memorability (Squint Test)**: If you blur the logo or squint hard, does a unique, memorable silhouette remain?
6. **Appropriateness**: Does its geometric personality match the brand's tone (warm vs. sharp, bold vs. refined) without being over-literal clipart?
7. **Timelessness**: Will it still look intentional and sharp in 10 years, free of short-lived 3D/glass/neon trends?

---

## 2. The LOGO-KILL Deal-Breaker Gate

Any draft triggering **even ONE** of the following fails immediately (`REVISE` if geometrically fixable in 1–2 edits; `KILL` if conceptually broken):

1. **Garbled / Hallucinated Text**: Any unintended letters, pseudo-Arabic squiggles, gibberish words, or watermarks inside an icon-only mark.
2. **Small-Scale Collapse**: At `32×32` app icon or `16×16` favicon on the Stress-Test Sheet, internal details merge into an unrecognizable blob or thin lines vanish completely.
3. **Non-Flat Rendering Violations**: Gradients, soft gray shading, 3D extrusions, glossy highlights, drop shadows, paper textures, or photorealistic mockup scenes during the monochrome stage.
4. **Cliché Violation**: Uses any symbol, trope, or visual cliché explicitly listed in `01-brief.json → forbidden_cliches`.
5. **Illustration Disguised as a Logo**: More than 4–5 disconnected visual elements, complex scenery, literal human faces/hands, or fine hatch lines.
6. **Edge Clipping / Awkward Framing**: Mark touches or clips the image border (`edge_touching: true` in `metrics.json`) or sits drastically off-center.
7. **Unintended Cultural / Optical Accident**: Silhouette accidentally resembles an offensive gesture, unrelated sensitive symbol, or misleading letter/number in Arabic or English.

---

## 3. The 10 Named AI Logo Failure Patterns

`art-director-critic` MUST cite exact named patterns (never vague comments like *"looks a bit generic"*):

| # | Pattern Name | What It Looks Like | Fix / Action |
|---|---|---|---|
| 1 | **Stock-Icon Generic** | Looks like a free Flaticon/Noun Project icon anyone could download in 2 seconds. | `KILL` — push a sharper metaphor or negative-space twist. |
| 2 | **Hairline Collapse** | Strokes or gaps thinner than ~5% of mark height that vanish at `32px` or `16px`. | `REVISE` — thicken all strokes & widen negative gaps by 35–50%. |
| 3 | **3D / Gradient Crutch** | Relies on shading, glow, or overlapping translucent ribbons to look interesting. | `REVISE` — flatten to pure solid `#000000` shapes on `#FFFFFF`. |
| 4 | **Clipart Mashup** | Glues two literal icons side by side (e.g., headphone + globe + speech bubble). | `KILL` — fuse into ONE unified geometric form instead of stacking icons. |
| 5 | **Garbled Faux-Type** | Image model sneaks malformed letters or fake calligraphy into the mark. | `REVISE` — strip all text/letterforms; keep pure symbol only. |
| 6 | **Blob Over-Density** | `fill_ratio > 0.62`; too much solid black ink makes the mark feel heavy/stuffy. | `REVISE` — carve stronger negative space to target `0.18–0.48` fill ratio. |
| 7 | **Spindly Under-Weight** | `fill_ratio < 0.10`; whisper-thin outline feels fragile and invisible on dark UI. | `REVISE` — convert wireframes to bold solid geometric masses. |
| 8 | **Fake Negative Space** | Attempts clever hidden imagery, but the viewer can't actually read either shape. | `REVISE` or `KILL` — simplify the primary silhouette first; secondary read must be effortless. |
| 9 | **Template Container Crutch** | Wraps a weak icon inside an unnecessary hexagon, shield, circle ring, or badge. | `REVISE` — remove the outer decorative border and let the core mark stand on its own. |
| 10 | **Optical Imbalance** | Geometrically centered in a box, yet visually leans left/right or feels top-heavy. | `REVISE` — rebalance mass distribution and symmetric/optical weight. |

---

## 4. The 100-Point Agency Scoring Rubric

Score every draft strictly out of 100 using both the Stress-Test Contact Sheet and `metrics.json`:

| Criterion | Max | 90–100% (Agency Grade) | 60–80% (Needs Polish) | < 60% (Fail) |
|---|---:|---|---|---|
| **1. Concept & Brief Alignment** | **20** | Embodies the brand promise & metaphor with instant wit and emotional fit. | Generally relevant, somewhat literal or predictable. | Off-brief, wrong mood, or violates brand guardrails. |
| **2. Silhouette & Simplicity** | **20** | Unmistakable in 1–3 unified shapes; passes the 5-second memory & squint blur test. | Clean enough, has 1–2 extra fiddly details to trim. | Cluttered, noisy, or illustration-like (> 5 parts). |
| **3. Scalability (16px – 512px)** | **20** | Crystal-clear at `32px` app icon and recognizable silhouette at `16px` favicon (Light & Dark). | Readable at `64px`, slightly soft or tight at `32px`/`16px`. | Breaks down or turns muddy at `32px`. |
| **4. Originality & Anti-Cliché** | **15** | Zero overlap with competitor tropes; feels ownable and trademarkable. | Familiar category language with a modest twist. | Direct cliché or visually indistinguishable from competitors. |
| **5. Geometric Craft & Optical Balance** | **10** | Crisp curves, intentional angles, balanced positive/negative mass, strong optical center. | Minor asymmetry, uneven stroke thickness, or slight tilt. | Wobbly geometry, crooked strokes, or awkward proportions. |
| **6. Vector & Monochrome Readiness** | **10** | Pure flat solid `#000000` on `#FFFFFF`, clean edges, `color_complexity` clean, ready for crisp `VTracer` conversion. | Minor gray anti-aliasing or tiny stray specks needing cleanup. | Gradients, shadows, textures, or broken shapes. |
| **7. Cultural & Bilingual Resonance** | **5** | Feels native, respectful, and modern across target cultures (incl. MENA/Arabic harmony when in scope). | Neutral global feel with no friction. | Cultural mismatch, cliché orientalism, or awkward optical read. |

### Verdict Thresholds
- **`PASS` (80–100 + zero LOGO-KILL triggers)**: Ready for founder review at Checkpoint 2.
- **`REVISE` (60–79, or single fixable LOGO-KILL, attempt < 3)**: Send surgical geometric edit instructions to `logo-designer` (Nano Banana iterative edit mode).
- **`KILL` (< 60, cliché violation, or failed after 3 attempts)**: Drop direction cleanly; do not waste more rounds polishing a weak foundation.

---

## 5. Quantitative Metric Benchmarks (`stress_test.py`)

Use `metrics.json` as an objective sanity check alongside visual inspection:
- **Ideal `fill_ratio` (within cropped mark box)**: `0.18 – 0.55` (sweet spot: `0.25 – 0.45`).
- **Ideal `aspect_ratio` (width / height of cropped mark)**: `0.75 – 1.35` (near-square marks sit best inside iOS/Android/Chrome app icon containers).
- **`edge_touching`**: MUST be `false` (at least `8%` margin on all sides; target `15–22%`).
- **`midtone_pixel_ratio`** (non-black, non-white pixels outside thin anti-aliasing edges): MUST be `< 0.08` for flat monochrome drafts (higher values indicate unwanted gradients/shading!).
- **`small_scale_edge_retention`** (32px silhouette clarity): Target `>= 0.70`.
