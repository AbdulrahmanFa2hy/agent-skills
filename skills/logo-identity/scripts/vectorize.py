#!/usr/bin/env python3
"""
Clean Monochrome Logo Vectorizer & Color Variant Exporter.

Takes an approved flat monochrome logo PNG (from Nano Banana or sketch),
auto-crops & hard-thresholds it to eliminate anti-alias halo noise,
vectorizes it to clean cubic spline SVG paths via VTracer, strips any
background rectangle, normalizes viewBox to 0 0 512 512, and exports:
  - icon-mono-black.svg (#000000)
  - icon-mono-white.svg (#FFFFFF)
  - icon-primary.svg    (<primary hex>)
  - icon-dark.svg       (<dark-accent hex>)
  - icon-primary-1024.png (transparent PNG for exact mockup reference)
  - icon-primary-on-light-1024.png (on light surface)
  - icon-dark-on-dark-1024.png     (on dark surface)
"""

import argparse
import re
import tempfile
from pathlib import Path
from PIL import Image, ImageOps
import vtracer


def hex_to_rgb(hex_str: str) -> tuple[int, int, int]:
    h = hex_str.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def clean_monochrome_canvas(input_path: Path, threshold: int = 165, pad_ratio: float = 0.12) -> Image.Image:
    raw = Image.open(input_path).convert("RGBA")
    bg = Image.new("RGBA", raw.size, (255, 255, 255, 255))
    rgb = Image.alpha_composite(bg, raw).convert("RGB")
    gray = rgb.convert("L")
    w, h = gray.size

    # Auto-detect inverted dark background
    corners = [
        gray.getpixel((0, 0)),
        gray.getpixel((w - 1, 0)),
        gray.getpixel((0, h - 1)),
        gray.getpixel((w - 1, h - 1)),
    ]
    if (sum(corners) / 4.0) < 128:
        gray = ImageOps.invert(gray)

    # Hard-threshold foreground mask (255 = ink)
    mask = gray.point(lambda p: 255 if p < threshold else 0, mode="L")
    bbox = mask.getbbox()
    if bbox is None:
        raise ValueError(f"No foreground mark detected in {input_path}")

    crop_gray = gray.crop(bbox)
    cw, ch = crop_gray.size
    size = 1024
    inner = int(size * (1.0 - 2.0 * pad_ratio))
    scale = min(inner / max(1, cw), inner / max(1, ch))
    nw, nh = max(1, int(round(cw * scale))), max(1, int(round(ch * scale)))

    resized = crop_gray.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("L", (size, size), 255)
    canvas.paste(resized, ((size - nw) // 2, (size - nh) // 2))

    # Crisp 1-bit monochrome (0 = black ink, 255 = pure white background)
    clean_bw = canvas.point(lambda p: 0 if p < threshold else 255, mode="L").convert("RGB")
    return clean_bw


def clean_and_recolor_svg(svg_text: str, fill_hex: str, source_size: int = 1024) -> str:
    # Extract all <path .../> elements
    paths = re.findall(r"<path\b[^>]*/>", svg_text, flags=re.IGNORECASE | re.DOTALL)
    kept_paths = []
    for p in paths:
        # Skip white/background paths if any
        fill_match = re.search(r'fill="([^"]+)"', p, flags=re.IGNORECASE)
        if fill_match:
            fval = fill_match.group(1).strip().lower()
            if fval in ("#ffffff", "#fff", "white", "#fefefe", "#fdfdfd"):
                continue
        # Replace fill with target hex
        if fill_match:
            p_clean = re.sub(r'fill="[^"]+"', f'fill="{fill_hex}"', p, flags=re.IGNORECASE)
        else:
            p_clean = p.replace("<path", f'<path fill="{fill_hex}"', 1)
        kept_paths.append("  " + p_clean.strip())

    scale = 512.0 / float(source_size)
    body = "\n".join(kept_paths)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img">\n'
        f'  <g transform="scale({scale:.6f})">\n'
        f"{body}\n"
        f"  </g>\n"
        f"</svg>\n"
    )


def export_colored_pngs(clean_bw: Image.Image, out_dir: Path, primary_hex: str, dark_accent_hex: str, light_bg: str, dark_bg: str):
    gray = clean_bw.convert("L")
    # Alpha mask: 255 where ink (dark), 0 where white
    alpha = ImageOps.invert(gray)

    # Primary transparent PNG (1024x1024)
    pr, pg, pb = hex_to_rgb(primary_hex)
    primary_rgba = Image.new("RGBA", clean_bw.size, (pr, pg, pb, 255))
    primary_rgba.putalpha(alpha)
    primary_rgba.save(out_dir / "icon-primary-1024.png", "PNG")

    # Primary on Light Surface (1024x1024)
    lr, lg, lb = hex_to_rgb(light_bg)
    on_light = Image.alpha_composite(Image.new("RGBA", clean_bw.size, (lr, lg, lb, 255)), primary_rgba).convert("RGB")
    on_light.save(out_dir / "icon-primary-on-light-1024.png", "PNG")

    # Dark Accent on Dark Surface (1024x1024)
    dr, dg, db = hex_to_rgb(dark_accent_hex)
    dark_rgba = Image.new("RGBA", clean_bw.size, (dr, dg, db, 255))
    dark_rgba.putalpha(alpha)
    sr, sg, sb = hex_to_rgb(dark_bg)
    on_dark = Image.alpha_composite(Image.new("RGBA", clean_bw.size, (sr, sg, sb, 255)), dark_rgba).convert("RGB")
    on_dark.save(out_dir / "icon-dark-on-dark-1024.png", "PNG")


def vectorize_logo(
    input_path: Path,
    out_dir: Path,
    primary_hex: str,
    dark_accent_hex: str,
    light_bg: str,
    dark_bg: str,
    threshold: int,
    filter_speckle: int,
):
    out_dir.mkdir(parents=True, exist_ok=True)
    clean_bw = clean_monochrome_canvas(input_path, threshold=threshold)

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_png = Path(tmpdir) / "clean_bw.png"
        tmp_svg = Path(tmpdir) / "traced.svg"
        clean_bw.save(tmp_png, "PNG")

        if hasattr(vtracer, "Config") and hasattr(vtracer, "convert_file"):
            cfg = vtracer.Config.bw()
            cfg.mode = "spline"
            cfg.filter_speckle = filter_speckle
            cfg.corner_threshold = 60
            cfg.length_threshold = 4.0
            cfg.max_iterations = 10
            cfg.splice_threshold = 45
            cfg.path_precision = 3
            cfg.optimize = 1
            vtracer.convert_file(str(tmp_png), str(tmp_svg), config=cfg)
        else:
            vtracer.convert_image_to_svg_py(
                str(tmp_png),
                str(tmp_svg),
                colormode="binary",
                hierarchical="stacked",
                mode="spline",
                filter_speckle=filter_speckle,
                corner_threshold=60,
                length_threshold=4.0,
                max_iterations=10,
                splice_threshold=45,
                path_precision=3,
            )
        raw_svg = tmp_svg.read_text(encoding="utf-8")

    variants = {
        "icon-mono-black.svg": "#000000",
        "icon-mono-white.svg": "#FFFFFF",
        "icon-primary.svg": primary_hex,
        "icon-dark.svg": dark_accent_hex,
    }
    for fname, color in variants.items():
        (out_dir / fname).write_text(clean_and_recolor_svg(raw_svg, color, source_size=clean_bw.size[0]), encoding="utf-8")

    export_colored_pngs(clean_bw, out_dir, primary_hex, dark_accent_hex, light_bg, dark_bg)
    print(f"Vectorized successfully into {out_dir}")
    for fname in list(variants.keys()) + ["icon-primary-1024.png", "icon-primary-on-light-1024.png", "icon-dark-on-dark-1024.png"]:
        print(f"  - {out_dir / fname}")


def main():
    parser = argparse.ArgumentParser(description="Clean monochrome PNG and convert to multi-variant SVGs via VTracer.")
    parser.add_argument("--input", required=True, help="Approved flat monochrome logo PNG")
    parser.add_argument("--output-dir", required=True, help="Output directory (e.g., <sprint-dir>/04-production)")
    parser.add_argument("--primary", default="#1B4DFF", help="Primary brand hex color")
    parser.add_argument("--dark-accent", default="#5C85FF", help="Dark-mode accent hex color")
    parser.add_argument("--light-bg", default="#FAFAF9", help="Light canvas hex color")
    parser.add_argument("--dark-bg", default="#0E1117", help="Dark canvas hex color")
    parser.add_argument("--threshold", type=int, default=165, help="Monochrome threshold (0-255)")
    parser.add_argument("--filter-speckle", type=int, default=12, help="VTracer speckle filter size")
    args = parser.parse_args()

    vectorize_logo(
        Path(args.input),
        Path(args.output_dir),
        args.primary,
        args.dark_accent,
        args.light_bg,
        args.dark_bg,
        args.threshold,
        args.filter_speckle,
    )


if __name__ == "__main__":
    main()
