#!/usr/bin/env node
/**
 * Zero-dependency SVG Lockups & Interactive Brand Kit Generator.
 *
 * Reads <sprint-dir>/04-production/{icon-*.svg, palette.json, brand_meta.json}
 * and any mockups in <sprint-dir>/05-mockups/*.png, then generates:
 *   - lockup-en.svg
 *   - lockup-ar.svg (when brand_name_ar is present)
 *   - lockup-bilingual.svg (when both EN & AR are present)
 *   - lockup-stacked.svg
 *   - brand_kit.html (interactive agency brand guidelines showcase)
 */

import fs from "node:fs";
import path from "node:path";

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      const k = argv[i].slice(2);
      args[k] = argv[i + 1];
      i++;
    }
  }
  return args;
}

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function relLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const chan = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * chan[0] + 0.7152 * chan[1] + 0.0722 * chan[2];
}

function contrastRatio(hexA, hexB) {
  const l1 = relLuminance(hexA);
  const l2 = relLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return +((lighter + 0.05) / (darker + 0.05)).toFixed(2);
}

function wcagBadge(ratio) {
  if (ratio >= 7.0) return `AAA (${ratio}:1)`;
  if (ratio >= 4.5) return `AA (${ratio}:1)`;
  if (ratio >= 3.0) return `AA Large/Icon (${ratio}:1)`;
  return `Low (${ratio}:1)`;
}

function extractSvgInner(svgText) {
  const match = svgText.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  return match ? match[1].trim() : svgText;
}

function buildFontStyleBlock(fonts) {
  const url = fonts?.google_fonts_url;
  return url ? `<style>@import url('${escapeXml(url)}');</style>` : "";
}

function buildLockupEn(iconInner, meta, palette, inkColor) {
  const nameEn = meta.brand_name_en || "Brand";
  const fontEn = meta.fonts?.latin_family || "Plus Jakarta Sans";
  const weightEn = meta.fonts?.latin_weight || 700;
  const trackingEn = meta.fonts?.latin_tracking || "-0.025em";
  const estWidth = Math.max(360, 150 + nameEn.length * 36);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${estWidth} 120" width="${estWidth}" height="120" role="img" aria-label="${escapeXml(nameEn)} logo">
  ${buildFontStyleBlock(meta.fonts)}
  <g transform="translate(16, 16) scale(0.171875)">
    ${iconInner}
  </g>
  <text x="126" y="77" fill="${inkColor}" font-family="'${escapeXml(fontEn)}', system-ui, sans-serif" font-size="54" font-weight="${weightEn}" letter-spacing="${trackingEn}">${escapeXml(nameEn)}</text>
</svg>
`;
}

function buildLockupAr(iconInner, meta, palette, inkColor) {
  const nameAr = meta.brand_name_ar || meta.brand_name_en || "العلامة";
  const fontAr = meta.fonts?.arabic_family || "Readex Pro";
  const weightAr = meta.fonts?.arabic_weight || 700;
  const scaleAr = meta.fonts?.arabic_scale || 1.1;
  const fontSize = Math.round(52 * scaleAr);
  const estWidth = Math.max(360, 160 + nameAr.length * 34);
  const iconX = estWidth - 104;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${estWidth} 120" width="${estWidth}" height="120" role="img" aria-label="${escapeXml(nameAr)} شعار">
  ${buildFontStyleBlock(meta.fonts)}
  <g transform="translate(${iconX}, 16) scale(0.171875)">
    ${iconInner}
  </g>
  <text x="${iconX - 26}" y="79" text-anchor="start" direction="rtl" unicode-bidi="plaintext" fill="${inkColor}" font-family="'${escapeXml(fontAr)}', system-ui, sans-serif" font-size="${fontSize}" font-weight="${weightAr}" letter-spacing="0">${escapeXml(nameAr)}</text>
</svg>
`;
}

function buildLockupBilingual(iconInner, meta, palette, inkColor, mutedColor) {
  const nameEn = meta.brand_name_en || "Brand";
  const nameAr = meta.brand_name_ar || "";
  const fontEn = meta.fonts?.latin_family || "Plus Jakarta Sans";
  const fontAr = meta.fonts?.arabic_family || "Readex Pro";
  const weightEn = meta.fonts?.latin_weight || 700;
  const weightAr = meta.fonts?.arabic_weight || 700;
  const trackingEn = meta.fonts?.latin_tracking || "-0.025em";
  const scaleAr = meta.fonts?.arabic_scale || 1.1;
  const width = Math.max(460, 170 + Math.max(nameEn.length * 32, nameAr.length * 34));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 136" width="${width}" height="136" role="img" aria-label="${escapeXml(nameEn)} ${escapeXml(nameAr)} logo">
  ${buildFontStyleBlock(meta.fonts)}
  <g transform="translate(18, 22) scale(0.1796875)">
    ${iconInner}
  </g>
  <text x="132" y="64" fill="${inkColor}" font-family="'${escapeXml(fontEn)}', system-ui, sans-serif" font-size="44" font-weight="${weightEn}" letter-spacing="${trackingEn}">${escapeXml(nameEn)}</text>
  <text x="132" y="108" direction="rtl" text-anchor="end" unicode-bidi="plaintext" fill="${mutedColor}" font-family="'${escapeXml(fontAr)}', system-ui, sans-serif" font-size="${Math.round(32 * scaleAr)}" font-weight="${weightAr}" letter-spacing="0">${escapeXml(nameAr)}</text>
</svg>
`;
}

function buildLockupStacked(iconInner, meta, palette, inkColor, mutedColor) {
  const nameEn = meta.brand_name_en || "Brand";
  const nameAr = meta.brand_name_ar || "";
  const fontEn = meta.fonts?.latin_family || "Plus Jakarta Sans";
  const fontAr = meta.fonts?.arabic_family || "Readex Pro";
  const weightEn = meta.fonts?.latin_weight || 700;
  const weightAr = meta.fonts?.arabic_weight || 700;
  const trackingEn = meta.fonts?.latin_tracking || "-0.025em";
  const scaleAr = meta.fonts?.arabic_scale || 1.1;
  const hasAr = Boolean(nameAr);
  const height = hasAr ? 256 : 210;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 ${height}" width="360" height="${height}" role="img" aria-label="${escapeXml(nameEn)} stacked logo">
  ${buildFontStyleBlock(meta.fonts)}
  <g transform="translate(124, 18) scale(0.21875)">
    ${iconInner}
  </g>
  <text x="180" y="182" text-anchor="middle" fill="${inkColor}" font-family="'${escapeXml(fontEn)}', system-ui, sans-serif" font-size="44" font-weight="${weightEn}" letter-spacing="${trackingEn}">${escapeXml(nameEn)}</text>
  ${hasAr ? `<text x="180" y="228" text-anchor="middle" direction="rtl" unicode-bidi="plaintext" fill="${mutedColor}" font-family="'${escapeXml(fontAr)}', system-ui, sans-serif" font-size="${Math.round(32 * scaleAr)}" font-weight="${weightAr}" letter-spacing="0">${escapeXml(nameAr)}</text>` : ""}
</svg>
`;
}

function buildBrandKitHtml({ meta, palette, iconPrimarySvg, iconDarkSvg, iconMonoBlackSvg, iconMonoWhiteSvg, lockups, mockups }) {
  const p = palette;
  const fonts = meta.fonts || {};
  const cPrimaryLight = contrastRatio(p.primary.hex, p.light_surface.hex);
  const cDarkAccent = contrastRatio(p.dark_accent.hex, p.dark_surface.hex);
  const cInkLight = contrastRatio(p.ink_dark.hex, p.light_surface.hex);
  const cInkDark = contrastRatio(p.ink_light.hex, p.dark_surface.hex);

  const swatchCards = Object.entries(p)
    .map(([key, token]) => {
      const textOnSwatch = contrastRatio("#FFFFFF", token.hex) >= 4.5 ? "#FFFFFF" : "#111318";
      return `
      <button class="swatch" onclick="copyHex('${token.hex}', this)" title="Click to copy ${token.hex}">
        <div class="swatch-color" style="background:${token.hex};color:${textOnSwatch}">
          <span>${token.hex}</span>
        </div>
        <div class="swatch-meta">
          <strong>${escapeXml(token.name)}</strong>
          <small>${escapeXml(token.usage || key)}</small>
        </div>
      </button>`;
    })
    .join("\n");

  const mockupCards = mockups.length
    ? mockups
        .map(
          (m) => `
      <figure class="mockup-card">
        <img src="../05-mockups/${escapeXml(m.file)}" alt="${escapeXml(m.label)}" loading="lazy" />
        <figcaption>${escapeXml(m.label)}</figcaption>
      </figure>`
        )
        .join("\n")
    : `<p class="muted">No mockup PNGs found in <code>05-mockups/</code> yet.</p>`;

  const dosList = (meta.dos || []).map((d) => `<li>${escapeXml(d)}</li>`).join("\n");
  const dontsList = (meta.donts || []).map((d) => `<li>${escapeXml(d)}</li>`).join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeXml(meta.brand_name_en)}${meta.brand_name_ar ? ` · ${escapeXml(meta.brand_name_ar)}` : ""} — Brand Identity Kit</title>
  ${fonts.google_fonts_url ? `<link rel="stylesheet" href="${escapeXml(fonts.google_fonts_url)}" />` : ""}
  <style>
    :root {
      --primary: ${p.primary.hex};
      --secondary: ${p.secondary.hex};
      --dark-accent: ${p.dark_accent.hex};
      --bg: ${p.light_surface.hex};
      --card: #FFFFFF;
      --ink: ${p.ink_dark.hex};
      --muted: ${p.muted_ink.hex};
      --border: rgba(17, 19, 24, 0.10);
      --font-en: '${fonts.latin_family || "Plus Jakarta Sans"}', system-ui, sans-serif;
      --font-ar: '${fonts.arabic_family || "Readex Pro"}', system-ui, sans-serif;
    }
    [data-theme="dark"] {
      --bg: ${p.dark_surface.hex};
      --card: #161B24;
      --ink: ${p.ink_light.hex};
      --muted: #9AA4B2;
      --border: rgba(244, 245, 247, 0.12);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: var(--font-en);
      line-height: 1.55;
      transition: background 0.2s ease, color 0.2s ease;
    }
    .wrap { max-width: 1120px; margin: 0 auto; padding: 40px 24px 80px; }
    header {
      display: flex; justify-content: space-between; align-items: center; gap: 16px;
      padding-bottom: 28px; border-bottom: 1px solid var(--border); flex-wrap: wrap;
    }
    .brand-title { display: flex; align-items: center; gap: 16px; }
    .brand-title svg { width: 52px; height: 52px; }
    .ar { font-family: var(--font-ar); direction: rtl; letter-spacing: 0 !important; }
    .theme-btn {
      border: 1px solid var(--border); background: var(--card); color: var(--ink);
      padding: 10px 16px; border-radius: 999px; cursor: pointer; font: inherit; font-weight: 600;
    }
    h1 { margin: 0; font-size: 28px; letter-spacing: -0.02em; }
    h2 { margin: 48px 0 16px; font-size: 20px; letter-spacing: -0.015em; }
    .muted { color: var(--muted); }
    .grid { display: grid; gap: 20px; }
    .grid-2 { grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
    .grid-4 { grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); }
    .card {
      background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 24px;
    }
    .stage {
      display: flex; align-items: center; justify-content: center; min-height: 160px;
      border-radius: 12px; padding: 24px; border: 1px solid var(--border);
    }
    .stage.light { background: ${p.light_surface.hex}; color: ${p.ink_dark.hex}; }
    .stage.dark { background: ${p.dark_surface.hex}; color: ${p.ink_light.hex}; }
    .stage svg { max-width: 100%; height: auto; }
    .scale-strip { display: flex; align-items: flex-end; gap: 28px; flex-wrap: wrap; padding: 16px 0; }
    .scale-item { display: flex; flex-direction: column; align-items: center; gap: 8px; }
    .clearspace-box {
      display: inline-flex; padding: 40px; border: 1.5px dashed var(--primary); position: relative; border-radius: 12px;
    }
    .clearspace-inner { width: 80px; height: 80px; border: 1px dotted var(--muted); display: flex; align-items: center; justify-content: center; }
    .clearspace-inner svg { width: 80px; height: 80px; }
    .clearspace-label { position: absolute; top: 8px; left: 50%; transform: translateX(-50%); font-size: 11px; color: var(--primary); font-weight: 700; }
    .swatch {
      text-align: left; border: 1px solid var(--border); background: var(--card); color: var(--ink);
      border-radius: 14px; overflow: hidden; padding: 0; cursor: pointer; font: inherit;
    }
    .swatch-color { height: 92px; padding: 14px; display: flex; align-items: flex-end; font-weight: 700; font-size: 14px; }
    .swatch-meta { padding: 12px 14px; display: flex; flex-direction: column; gap: 4px; }
    .swatch-meta small { color: var(--muted); font-size: 12px; }
    .pill-row { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 12px; }
    .pill { font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 999px; border: 1px solid var(--border); background: var(--card); }
    .mockup-card { margin: 0; background: var(--card); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; }
    .mockup-card img { width: 100%; display: block; object-fit: cover; }
    .mockup-card figcaption { padding: 12px 16px; font-size: 13px; color: var(--muted); font-weight: 600; }
    .dos ul, .donts ul { margin: 8px 0 0; padding-left: 20px; }
    .dos li { margin-bottom: 8px; }
    .donts li { margin-bottom: 8px; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div class="brand-title">
        <div class="logo-slot-primary">${iconPrimarySvg}</div>
        <div>
          <h1>${escapeXml(meta.brand_name_en)}${meta.brand_name_ar ? ` · <span class="ar">${escapeXml(meta.brand_name_ar)}</span>` : ""}</h1>
          <div class="muted">${escapeXml(meta.tagline_en || "")}${meta.tagline_ar ? ` — <span class="ar">${escapeXml(meta.tagline_ar)}</span>` : ""}</div>
        </div>
      </div>
      <button class="theme-btn" onclick="toggleTheme()">Toggle Light / Dark</button>
    </header>

    <section>
      <h2>1. Brand Concept & Strategic Rationale</h2>
      <div class="grid grid-2">
        <div class="card">
          <strong>English Story</strong>
          <p class="muted">${escapeXml(meta.concept_story_en || "")}</p>
          ${meta.critic_score ? `<div class="pill-row"><span class="pill">Art Director Critic Score: ${meta.critic_score}/100</span></div>` : ""}
        </div>
        ${meta.concept_story_ar ? `<div class="card ar"><strong>الفكرة البصرية</strong><p class="muted">${escapeXml(meta.concept_story_ar)}</p></div>` : ""}
      </div>
    </section>

    <section>
      <h2>2. Primary Mark & Monochrome Variants</h2>
      <div class="grid grid-4">
        <div class="card">
          <div class="stage light">${iconPrimarySvg.replace(/width="512" height="512"/, 'width="112" height="112"')}</div>
          <p class="muted" style="margin:12px 0 0;font-size:13px">Primary (Light Surface)</p>
        </div>
        <div class="card">
          <div class="stage dark">${iconDarkSvg.replace(/width="512" height="512"/, 'width="112" height="112"')}</div>
          <p class="muted" style="margin:12px 0 0;font-size:13px">Dark Mode Accent</p>
        </div>
        <div class="card">
          <div class="stage light">${iconMonoBlackSvg.replace(/width="512" height="512"/, 'width="112" height="112"')}</div>
          <p class="muted" style="margin:12px 0 0;font-size:13px">Monochrome Black</p>
        </div>
        <div class="card">
          <div class="stage dark">${iconMonoWhiteSvg.replace(/width="512" height="512"/, 'width="112" height="112"')}</div>
          <p class="muted" style="margin:12px 0 0;font-size:13px">Monochrome White</p>
        </div>
      </div>
    </section>

    <section>
      <h2>3. Typography Lockups (True Vector Fonts)</h2>
      <div class="grid grid-2">
        <div class="card">
          <div class="stage light">${lockups.en}</div>
          <p class="muted" style="margin:12px 0 0;font-size:13px"><code>lockup-en.svg</code> — Horizontal LTR</p>
        </div>
        ${lockups.ar ? `<div class="card"><div class="stage light">${lockups.ar}</div><p class="muted" style="margin:12px 0 0;font-size:13px"><code>lockup-ar.svg</code> — Horizontal RTL</p></div>` : ""}
        ${lockups.bilingual ? `<div class="card"><div class="stage light">${lockups.bilingual}</div><p class="muted" style="margin:12px 0 0;font-size:13px"><code>lockup-bilingual.svg</code> — Bilingual Companion</p></div>` : ""}
        <div class="card">
          <div class="stage light">${lockups.stacked}</div>
          <p class="muted" style="margin:12px 0 0;font-size:13px"><code>lockup-stacked.svg</code> — Centered Vertical</p>
        </div>
      </div>
    </section>

    <section>
      <h2>4. Scalability & Safe-Zone Blueprint</h2>
      <div class="grid grid-2">
        <div class="card">
          <strong>Digital Size Scale (16px → 96px)</strong>
          <div class="scale-strip">
            ${[16, 24, 32, 48, 64, 96]
              .map(
                (sz) =>
                  `<div class="scale-item"><div style="width:${sz}px;height:${sz}px">${iconPrimarySvg.replace(/width="512" height="512"/, `width="${sz}" height="${sz}"`)}</div><small class="muted">${sz}px</small></div>`
              )
              .join("")}
          </div>
        </div>
        <div class="card" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px">
          <div class="clearspace-box">
            <span class="clearspace-label">0.5x H clearspace</span>
            <div class="clearspace-inner">${iconPrimarySvg}</div>
          </div>
          <small class="muted">Minimum clearspace = 0.5× icon height on all four sides.</small>
        </div>
      </div>
    </section>

    <section>
      <h2>5. Color System & WCAG Contrast Verification</h2>
      <div class="grid grid-4">${swatchCards}</div>
      <div class="pill-row">
        <span class="pill">Primary on Light: ${wcagBadge(cPrimaryLight)}</span>
        <span class="pill">Dark Accent on Dark: ${wcagBadge(cDarkAccent)}</span>
        <span class="pill">Dark Ink on Light: ${wcagBadge(cInkLight)}</span>
        <span class="pill">Light Ink on Dark: ${wcagBadge(cInkDark)}</span>
      </div>
    </section>

    <section>
      <h2>6. Bilingual Typography Pairing</h2>
      <div class="grid grid-2">
        <div class="card">
          <small class="muted">Latin Display / Wordmark</small>
          <div style="font-size:34px;font-weight:${fonts.latin_weight || 700};letter-spacing:${fonts.latin_tracking || "-0.025em"};margin:8px 0">${escapeXml(fonts.latin_family || "Plus Jakarta Sans")}</div>
          <p class="muted">Aa Bb Cc Dd Ee Ff Gg 0123456789 — Tracking: ${escapeXml(fonts.latin_tracking || "-0.025em")}</p>
        </div>
        ${fonts.arabic_family ? `<div class="card ar">
          <small class="muted">الخط العربي المعتمد (نسبة التكبير البصري ${fonts.arabic_scale || 1.1}x)</small>
          <div style="font-size:36px;font-weight:${fonts.arabic_weight || 700};margin:8px 0">${escapeXml(fonts.arabic_family)}</div>
          <p class="muted">أ ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن هـ و ي — مسافة الحروف: 0 دائماً</p>
        </div>` : ""}
      </div>
    </section>

    <section>
      <h2>7. Real-World Brand Mockups</h2>
      <div class="grid grid-2">${mockupCards}</div>
    </section>

    <section>
      <h2>8. Usage Do's & Don'ts</h2>
      <div class="grid grid-2">
        <div class="card dos">
          <strong style="color:#16A34A">DO</strong>
          <ul>${dosList}</ul>
        </div>
        <div class="card donts">
          <strong style="color:#DC2626">DON'T</strong>
          <ul>${dontsList}</ul>
        </div>
      </div>
    </section>
  </div>
  <script>
    function toggleTheme() {
      const root = document.documentElement;
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    }
    function copyHex(hex, btn) {
      navigator.clipboard?.writeText(hex);
      const span = btn.querySelector('.swatch-color span');
      const old = span.textContent;
      span.textContent = 'Copied ' + hex;
      setTimeout(() => { span.textContent = old; }, 1200);
    }
  </script>
</body>
</html>
`;
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.dir) {
    console.error("Usage: node build_brand_kit.mjs --dir <sprint-dir>");
    process.exit(1);
  }
  const sprintDir = path.resolve(args.dir);
  const prodDir = path.join(sprintDir, "04-production");
  const mockupsDir = path.join(sprintDir, "05-mockups");

  const palette = JSON.parse(fs.readFileSync(path.join(prodDir, "palette.json"), "utf8"));
  const meta = JSON.parse(fs.readFileSync(path.join(prodDir, "brand_meta.json"), "utf8"));

  const iconPrimarySvg = fs.readFileSync(path.join(prodDir, "icon-primary.svg"), "utf8");
  const iconDarkSvg = fs.readFileSync(path.join(prodDir, "icon-dark.svg"), "utf8");
  const iconMonoBlackSvg = fs.readFileSync(path.join(prodDir, "icon-mono-black.svg"), "utf8");
  const iconMonoWhiteSvg = fs.readFileSync(path.join(prodDir, "icon-mono-white.svg"), "utf8");

  const iconInner = extractSvgInner(iconPrimarySvg);
  const ink = palette.ink_dark.hex;
  const muted = palette.muted_ink.hex;

  const lockupEn = buildLockupEn(iconInner, meta, palette, ink);
  fs.writeFileSync(path.join(prodDir, "lockup-en.svg"), lockupEn, "utf8");

  let lockupAr = null;
  let lockupBilingual = null;
  if (meta.brand_name_ar) {
    lockupAr = buildLockupAr(iconInner, meta, palette, ink);
    fs.writeFileSync(path.join(prodDir, "lockup-ar.svg"), lockupAr, "utf8");

    lockupBilingual = buildLockupBilingual(iconInner, meta, palette, ink, muted);
    fs.writeFileSync(path.join(prodDir, "lockup-bilingual.svg"), lockupBilingual, "utf8");
  }

  const lockupStacked = buildLockupStacked(iconInner, meta, palette, ink, muted);
  fs.writeFileSync(path.join(prodDir, "lockup-stacked.svg"), lockupStacked, "utf8");

  const mockups = [];
  if (fs.existsSync(mockupsDir)) {
    for (const file of fs.readdirSync(mockupsDir).filter((f) => /\.(png|jpg|jpeg|webp)$/i.test(f)).sort()) {
      mockups.push({
        file,
        label: file.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      });
    }
  }

  const html = buildBrandKitHtml({
    meta,
    palette,
    iconPrimarySvg,
    iconDarkSvg,
    iconMonoBlackSvg,
    iconMonoWhiteSvg,
    lockups: { en: lockupEn, ar: lockupAr, bilingual: lockupBilingual, stacked: lockupStacked },
    mockups,
  });
  // Keep a hand-authored UI guide intact when the sprint uses a separate logo reference.
  const htmlPath = path.join(prodDir, meta.separate_logo_reference ? "logo_reference.html" : "brand_kit.html");
  fs.writeFileSync(htmlPath, html, "utf8");

  console.log("Brand Kit built successfully:");
  console.log("  -", path.join(prodDir, "lockup-en.svg"));
  if (lockupAr) console.log("  -", path.join(prodDir, "lockup-ar.svg"));
  if (lockupBilingual) console.log("  -", path.join(prodDir, "lockup-bilingual.svg"));
  console.log("  -", path.join(prodDir, "lockup-stacked.svg"));
  console.log("  -", htmlPath);
}

main();
