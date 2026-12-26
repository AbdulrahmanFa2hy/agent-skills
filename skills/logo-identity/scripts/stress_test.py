#!/usr/bin/env python3
"""
Objective Visual Stress-Test Generator for Logo Identity Critic Subagent.

Takes a monochrome (or colored) logo PNG and produces:
1. A high-resolution Contact Sheet PNG showing:
   - Full scale on Light (#FFFFFF) and Dark (#0F1115)
   - App icon squircle tiles at 96px, 64px, and 32px (Light & Dark)
   - Favicon 16x16 (actual size + 6x nearest-neighbor pixel zoom)
   - Pure B&W threshold silhouette + Squint-Blur memorability test
   - Quantitative diagnostic metrics bar
2. A JSON metrics report for objective critic gating.
"""

import argparse
import json
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps


def load_font(size: int):
    candidates = [
        "C:/Windows/Fonts/segoeui.ttf",
        "C:/Windows/Fonts/arial.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
    ]
    for fp in candidates:
        if Path(fp).exists():
            try:
                return ImageFont.truetype(fp, size)
            except Exception:
                pass
    return ImageFont.load_default()


def flatten_to_white(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    bg = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
    return Image.alpha_composite(bg, rgba).convert("RGB")


def get_pixels(img: Image.Image) -> list:
    if hasattr(img, "get_flattened_data"):
        return list(img.get_flattened_data())
    return list(img.getdata())


def compute_metrics_and_mask(rgb: Image.Image, threshold: int = 180):
    gray = rgb.convert("L")
    w, h = gray.size
    pixels = get_pixels(gray)
    total = len(pixels)

    # Detect whether background is dark or light from corners
    corners = [
        gray.getpixel((0, 0)),
        gray.getpixel((w - 1, 0)),
        gray.getpixel((0, h - 1)),
        gray.getpixel((w - 1, h - 1)),
    ]
    dark_bg = (sum(corners) / 4.0) < 128
    if dark_bg:
        gray = ImageOps.invert(gray)
        pixels = get_pixels(gray)

    # Binary foreground mask (255 = mark ink, 0 = background)
    mask = gray.point(lambda p: 255 if p < threshold else 0, mode="L")
    bbox = mask.getbbox()
    if bbox is None:
        return mask, None, {
            "error": "Empty or blank image (no dark foreground detected).",
            "fill_ratio": 0.0,
            "aspect_ratio": 0.0,
            "edge_touching": False,
            "min_margin_pct": 0.0,
            "midtone_pixel_ratio": 0.0,
            "small_scale_edge_retention": 0.0,
            "dark_background_detected": dark_bg,
        }

    x0, y0, x1, y1 = bbox
    bw, bh = max(1, x1 - x0), max(1, y1 - y0)

    # Margin & edge touching
    margin_px = min(x0, y0, w - x1, h - y1)
    min_margin_pct = round((margin_px / max(1, min(w, h))) * 100.0, 2)
    edge_touching = margin_px <= max(2, int(min(w, h) * 0.01))

    # Ink fill ratio inside bounding box
    cropped_mask = mask.crop(bbox)
    crop_pixels = get_pixels(cropped_mask)
    ink_count = sum(1 for p in crop_pixels if p > 127)
    fill_ratio = round(ink_count / max(1, len(crop_pixels)), 4)

    # Midtone / gradient complexity (pixels strictly between 35 and 220, excluding thin 1px anti-alias edges)
    midtone_count = sum(1 for p in pixels if 35 < p < 220)
    # Approximate perimeter via edge filter to separate anti-alias edges from true gradients
    edges = mask.filter(ImageFilter.FIND_EDGES)
    edge_count = sum(1 for p in get_pixels(edges) if p > 127)
    excess_midtones = max(0, midtone_count - int(edge_count * 2.5))
    midtone_pixel_ratio = round(excess_midtones / max(1, total), 4)

    # Small-scale retention at 32x32 (measure how well ink mass & contrast survive downscaling)
    pad = int(max(bw, bh) * 0.12)
    sq_size = max(bw, bh) + 2 * pad
    norm = Image.new("L", (sq_size, sq_size), 255)
    norm.paste(gray.crop(bbox), ((sq_size - bw) // 2, (sq_size - bh) // 2))
    small32 = norm.resize((32, 32), Image.Resampling.LANCZOS)
    up32 = small32.resize((128, 128), Image.Resampling.NEAREST)
    ref128 = norm.resize((128, 128), Image.Resampling.LANCZOS)
    ref_bin = [1 if p < threshold else 0 for p in get_pixels(ref128)]
    up_bin = [1 if p < threshold else 0 for p in get_pixels(up32)]
    inter = sum(1 for a, b in zip(ref_bin, up_bin) if a == 1 and b == 1)
    union = sum(1 for a, b in zip(ref_bin, up_bin) if a == 1 or b == 1)
    retention = round(inter / max(1, union), 4)

    flags = []
    if edge_touching:
        flags.append("EDGE_TOUCHING: mark clips canvas border")
    elif min_margin_pct < 8.0:
        flags.append(f"TIGHT_MARGIN: only {min_margin_pct}% margin (target 15-22%)")
    if fill_ratio > 0.62:
        flags.append(f"BLOB_OVER_DENSITY: fill_ratio={fill_ratio} (>0.62)")
    elif fill_ratio < 0.12:
        flags.append(f"SPINDLY_UNDER_WEIGHT: fill_ratio={fill_ratio} (<0.12)")
    if midtone_pixel_ratio > 0.08:
        flags.append(f"GRADIENT_OR_SHADING_DETECTED: midtone_ratio={midtone_pixel_ratio} (>0.08)")
    if retention < 0.68:
        flags.append(f"SMALL_SCALE_LOSS: 32px IoU retention={retention} (<0.68)")
    aspect = round(bw / bh, 3)
    if aspect < 0.65 or aspect > 1.55:
        flags.append(f"NON_SQUARE_PROPORTION: aspect={aspect} (ideal 0.75-1.35)")

    metrics = {
        "image_size": [w, h],
        "mark_bbox": [x0, y0, x1, y1],
        "fill_ratio": fill_ratio,
        "aspect_ratio": aspect,
        "edge_touching": edge_touching,
        "min_margin_pct": min_margin_pct,
        "midtone_pixel_ratio": midtone_pixel_ratio,
        "small_scale_32px_iou": retention,
        "dark_background_detected": dark_bg,
        "automated_warnings": flags,
    }
    return mask, bbox, metrics


def make_centered_square(img: Image.Image, bbox, size: int, bg_color, pad_ratio: float = 0.16) -> Image.Image:
    if bbox is None:
        return Image.new("RGB", (size, size), bg_color)
    crop = img.crop(bbox)
    cw, ch = crop.size
    inner = int(size * (1.0 - 2.0 * pad_ratio))
    scale = min(inner / max(1, cw), inner / max(1, ch))
    nw, nh = max(1, int(round(cw * scale))), max(1, int(round(ch * scale)))
    resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (size, size), bg_color)
    canvas.paste(resized, ((size - nw) // 2, (size - nh) // 2))
    return canvas


def draw_squircle_tile(canvas: Image.Image, x: int, y: int, tile_size: int, mark_img: Image.Image, bg_color, border_color):
    tile = mark_img.resize((tile_size, tile_size), Image.Resampling.LANCZOS)
    mask = Image.new("L", (tile_size, tile_size), 0)
    md = ImageDraw.Draw(mask)
    radius = max(4, int(tile_size * 0.22))
    md.rounded_rectangle((0, 0, tile_size - 1, tile_size - 1), radius=radius, fill=255)
    canvas.paste(tile, (x, y), mask)
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle((x, y, x + tile_size - 1, y + tile_size - 1), radius=radius, outline=border_color, width=1)


def generate_stress_sheet(input_path: Path, output_path: Path, metrics_path: Path | None):
    raw = Image.open(input_path)
    rgb = flatten_to_white(raw)
    mask, bbox, metrics = compute_metrics_and_mask(rgb)

    # Prepare light & dark renders seamlessly using foreground mask (no dark-box seam!)
    if metrics.get("dark_background_detected"):
        light_src = ImageOps.invert(rgb)
    else:
        light_src = rgb

    # Remap dark render cleanly onto #0F1115 / #11141C using grayscale ink intensity
    ink_alpha = ImageOps.invert(light_src.convert("L"))
    dark_card_bg = Image.new("RGBA", rgb.size, (15, 17, 21, 255))
    white_ink = Image.new("RGBA", rgb.size, (255, 255, 255, 255))
    white_ink.putalpha(ink_alpha)
    dark_src = Image.alpha_composite(dark_card_bg, white_ink).convert("RGB")

    # Pure binary silhouette (strict black on white)
    sil_l = ImageOps.invert(mask)  # black ink (0) on white (255)
    sil_rgb = sil_l.convert("RGB")

    # Sheet layout (1320 x 880)
    W, H = 1320, 880
    sheet = Image.new("RGB", (W, H), (243, 244, 246))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(20)
    f_head = load_font(15)
    f_small = load_font(12)

    # Header bar
    draw.rectangle((0, 0, W, 56), fill=(17, 24, 39))
    draw.text((24, 16), f"LOGO STRESS-TEST CONTACT SHEET  |  {input_path.name}", fill=(249, 250, 251), font=f_title)

    # Helper to draw card
    def card(x, y, w, h, title):
        draw.rounded_rectangle((x, y, x + w, y + h), radius=12, fill=(255, 255, 255), outline=(220, 224, 232), width=1)
        draw.text((x + 14, y + 10), title, fill=(31, 41, 55), font=f_head)

    # Row 1: Large Light (320px), Large Dark (320px), Pure Silhouette + Squint Blur
    card(24, 72, 370, 380, "1. Full Scale — Light (#FFFFFF)")
    lg_light = make_centered_square(light_src, bbox, 320, (255, 255, 255), 0.14)
    sheet.paste(lg_light, (49, 114))
    draw.rectangle((49, 114, 369, 434), outline=(229, 231, 235), width=1)

    card(412, 72, 370, 380, "2. Inverted — Dark (#0F1115)")
    # Remap pure black background in dark_src to #0F1115 cleanly
    dark_canvas = make_centered_square(dark_src, bbox, 320, (15, 17, 21), 0.14)
    sheet.paste(dark_canvas, (437, 114))

    card(800, 72, 496, 380, "3. Pure B&W Silhouette & Squint-Blur Test")
    sil_sq = make_centered_square(sil_rgb, bbox, 216, (255, 255, 255), 0.14)
    blur_sq = sil_sq.filter(ImageFilter.GaussianBlur(radius=7))
    sheet.paste(sil_sq, (824, 126))
    draw.rectangle((824, 126, 1040, 342), outline=(229, 231, 235), width=1)
    draw.text((870, 352), "Hard 1-Bit Silhouette", fill=(75, 85, 99), font=f_small)

    sheet.paste(blur_sq, (1058, 126))
    draw.rectangle((1058, 126, 1274, 342), outline=(229, 231, 235), width=1)
    draw.text((1095, 352), "Squint Blur (Memorability)", fill=(75, 85, 99), font=f_small)

    # Row 2 Left: App Icons (96px, 64px, 32px) Light & Dark
    card(24, 470, 560, 270, "4. App Icon Scalability — 96px / 64px / 32px (Light & Dark)")
    light_tile_src = make_centered_square(light_src, bbox, 256, (255, 255, 255), 0.18)
    dark_tile_src = make_centered_square(dark_src, bbox, 256, (17, 20, 28), 0.18)

    # Light strip
    draw.rounded_rectangle((44, 512, 564, 622), radius=10, fill=(241, 245, 249))
    draw_squircle_tile(sheet, 66, 519, 96, light_tile_src, (255, 255, 255), (203, 213, 225))
    draw_squircle_tile(sheet, 206, 535, 64, light_tile_src, (255, 255, 255), (203, 213, 225))
    draw_squircle_tile(sheet, 314, 551, 32, light_tile_src, (255, 255, 255), (203, 213, 225))
    draw.text((380, 558), "Light UI (96 / 64 / 32px)", fill=(71, 85, 105), font=f_small)

    # Dark strip
    draw.rounded_rectangle((44, 632, 564, 728), radius=10, fill=(15, 23, 42))
    draw_squircle_tile(sheet, 66, 638, 84, dark_tile_src, (17, 20, 28), (71, 85, 105))
    draw_squircle_tile(sheet, 206, 648, 64, dark_tile_src, (17, 20, 28), (71, 85, 105))
    draw_squircle_tile(sheet, 314, 664, 32, dark_tile_src, (17, 20, 28), (71, 85, 105))
    draw.text((380, 672), "Dark UI (84 / 64 / 32px)", fill=(203, 213, 225), font=f_small)

    # Row 2 Right: 16x16 Favicon (Actual + 6x Zoom)
    card(602, 470, 694, 270, "5. Browser Tab / Favicon Extreme Test (16x16px Actual + 6x Pixel Zoom)")
    fav16_light = light_tile_src.resize((16, 16), Image.Resampling.LANCZOS)
    fav16_dark = dark_tile_src.resize((16, 16), Image.Resampling.LANCZOS)
    fav16_light_zoom = fav16_light.resize((96, 96), Image.Resampling.NEAREST)
    fav16_dark_zoom = fav16_dark.resize((96, 96), Image.Resampling.NEAREST)

    # Simulated browser tab (Light)
    draw.rounded_rectangle((624, 520, 880, 558), radius=8, fill=(241, 245, 249), outline=(203, 213, 225))
    sheet.paste(fav16_light, (638, 531))
    draw.text((664, 532), "Brand — Browser Tab (16px)", fill=(30, 41, 59), font=f_small)

    # Simulated browser tab (Dark)
    draw.rounded_rectangle((624, 574, 880, 612), radius=8, fill=(15, 23, 42), outline=(51, 65, 85))
    sheet.paste(fav16_dark, (638, 585))
    draw.text((664, 586), "Brand — Dark Tab (16px)", fill=(226, 232, 240), font=f_small)

    # 6x zoomed 16px pixel grids
    sheet.paste(fav16_light_zoom, (930, 522))
    draw.rectangle((930, 522, 1026, 618), outline=(148, 163, 184), width=1)
    draw.text((926, 628), "16px Zoom (Light)", fill=(71, 85, 105), font=f_small)

    sheet.paste(fav16_dark_zoom, (1076, 522))
    draw.rectangle((1076, 522, 1172, 618), outline=(71, 85, 105), width=1)
    draw.text((1074, 628), "16px Zoom (Dark)", fill=(71, 85, 105), font=f_small)

    draw.text((624, 656), "Critic check: Is the silhouette still unmistakable at 16px?", fill=(100, 116, 139), font=f_small)
    draw.text((624, 678), "Watch for hairline collapse, muddy gaps, or stray noise dots.", fill=(100, 116, 139), font=f_small)

    # Footer Metrics Bar
    draw.rounded_rectangle((24, 758, W - 24, 860), radius=12, fill=(17, 24, 39))
    summary = (
        f"METRICS  |  Fill Ratio: {metrics['fill_ratio']} (ideal 0.18-0.55)   •   "
        f"Aspect: {metrics['aspect_ratio']} (ideal 0.75-1.35)   •   "
        f"Min Margin: {metrics['min_margin_pct']}%   •   "
        f"Midtone/Gradient Noise: {metrics['midtone_pixel_ratio']} (<0.08)   •   "
        f"32px IoU Retention: {metrics['small_scale_32px_iou']}"
    )
    draw.text((42, 774), summary, fill=(243, 244, 246), font=f_small)

    warnings = metrics.get("automated_warnings", [])
    if warnings:
        warn_text = "WARNINGS: " + "  |  ".join(warnings[:3])
        draw.text((42, 808), warn_text, fill=(252, 165, 165), font=f_head)
    else:
        draw.text((42, 808), "AUTOMATED HYGIENE CHECK: PASS (Clean flat monochrome geometry, safe margins, healthy ink density)", fill=(134, 239, 172), font=f_head)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(output_path, "PNG")

    if metrics_path is not None:
        metrics_path.parent.mkdir(parents=True, exist_ok=True)
        metrics_path.write_text(json.dumps(metrics, indent=2, ensure_ascii=False), encoding="utf-8")

    return metrics


def main():
    parser = argparse.ArgumentParser(description="Generate a logo visual stress-test contact sheet and metrics JSON.")
    parser.add_argument("--input", required=True, help="Path to source logo PNG")
    parser.add_argument("--output", required=True, help="Path to write stress-test contact sheet PNG")
    parser.add_argument("--metrics", help="Optional path to write metrics JSON")
    args = parser.parse_args()

    metrics = generate_stress_sheet(
        Path(args.input),
        Path(args.output),
        Path(args.metrics) if args.metrics else None,
    )
    print(json.dumps(metrics, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
