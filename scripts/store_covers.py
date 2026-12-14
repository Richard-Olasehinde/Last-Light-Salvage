#!/usr/bin/env python3
"""Exact-dimension CrazyGames store covers for Last Light: Breach.

Renders titled masters plus textless "clean" masters at:
  1920x1080 (16:9), 800x1200 (2:3), 800x800 (1:1) — JPG + PNG each.

Art source is the approved in-game key art (assets/ui/cover.jpg).
Run: npm run store:covers
"""
from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / "assets" / "ui" / "cover.jpg"
OUT = ROOT / "release" / "store-media"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

BG = (11, 18, 24)
TEAL = (105, 227, 195)
AMBER = (255, 176, 32)
WHITE = (236, 244, 244)
MUTED = (150, 170, 176)


def cover_fill(im: Image.Image, w: int, h: int) -> Image.Image:
    """Scale + center-crop to exactly fill w x h (no distortion)."""
    scale = max(w / im.width, h / im.height)
    nw, nh = math.ceil(im.width * scale), math.ceil(im.height * scale)
    resized = im.resize((nw, nh), Image.LANCZOS)
    left = (nw - w) // 2
    top = (nh - h) // 2
    return resized.crop((left, top, left + w, top + h))


def spaced(draw: ImageDraw.ImageDraw, xy, text: str, font, fill, spacing: int):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        x += draw.textlength(ch, font=font) + spacing
    return x


def spaced_width(draw: ImageDraw.ImageDraw, text: str, font, spacing: int) -> float:
    if not text:
        return 0.0
    return sum(draw.textlength(c, font=font) for c in text) + spacing * (len(text) - 1)


def vignette(im: Image.Image, strength: int = 120) -> Image.Image:
    """Subtle dark edge falloff for depth."""
    w, h = im.size
    mask = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse((-w * 0.25, -h * 0.35, w * 1.25, h * 1.35), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(min(w, h) // 6))
    dark = Image.new("RGB", (w, h), (4, 7, 10))
    return Image.composite(im, dark, mask.point(lambda p: 255 - (255 - p) * strength // 255))


def bottom_fade(im: Image.Image, frac: float = 0.55, alpha: int = 225) -> Image.Image:
    w, h = im.size
    grad = Image.new("L", (1, h), 0)
    for y in range(h):
        start = int(h * (1 - frac))
        t = 0 if y < start else (y - start) / max(1, h - start)
        grad.putpixel((0, y), int((t**1.6) * alpha))
    grad = grad.resize((w, h))
    dark = Image.new("RGB", (w, h), BG)
    return Image.composite(dark, im, grad)


def title_block(im: Image.Image, scale: float, tagline: bool = True) -> Image.Image:
    """LAST LIGHT / BREACH wordmark, bottom-left, with amber rule."""
    d = ImageDraw.Draw(im)
    w, h = im.size
    pad = int(w * 0.055)
    f_last = ImageFont.truetype(FONT_BOLD, int(64 * scale))
    f_breach = ImageFont.truetype(FONT_BOLD, int(112 * scale))
    f_tag = ImageFont.truetype(FONT_REG, int(24 * scale))

    y = h - pad - int((112 + 64 + (44 if tagline else 0) + 40) * scale)
    # amber rule
    rule_w = int(150 * scale)
    d.rectangle((pad, y, pad + rule_w, y + int(7 * scale)), fill=AMBER)
    y += int(28 * scale)
    spaced(d, (pad, y), "LAST LIGHT", f_last, WHITE, spacing=int(10 * scale))
    y += int(76 * scale)
    spaced(d, (pad, y), "BREACH", f_breach, TEAL, spacing=int(12 * scale))
    if tagline:
        y += int(126 * scale)
        spaced(d, (pad, y), "TAKE THE CITY BACK.", f_tag, MUTED, spacing=int(6 * scale))
    return im


def build(size: tuple[int, int], titled: bool, name: str, out: Path) -> None:
    w, h = size
    art = cover_fill(Image.open(ART).convert("RGB"), w, h)
    im = vignette(art)
    im = bottom_fade(im, frac=0.62 if h > w else 0.5, alpha=230)
    if titled:
        scale = w / 1920 * 1.35 if w >= 1600 else w / 800 * 0.92
        if h > w:  # portrait gets a slightly larger stack
            scale = w / 800 * 0.98
        im = title_block(im, scale)
    im = im.filter(ImageFilter.SMOOTH)
    out.mkdir(parents=True, exist_ok=True)
    im.save(out / f"{name}.jpg", quality=92, subsampling=0)
    im.save(out / f"{name}.png")
    print(f"  {name}.{{jpg,png}}  {w}x{h}")


def main() -> None:
    if not ART.exists():
        raise SystemExit(f"missing key art: {ART}")
    print("store covers ->", OUT)
    dims = [
        ("breach-cover-16x9-1920x1080", (1920, 1080)),
        ("breach-cover-2x3-800x1200", (800, 1200)),
        ("breach-cover-1x1-800x800", (800, 800)),
    ]
    for name, size in dims:
        build(size, True, name, OUT)
    clean = OUT / "clean"
    for name, size in dims:
        build(size, False, name, clean)
    print("done")


if __name__ == "__main__":
    main()
