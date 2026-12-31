#!/usr/bin/env python3
"""Create smaller WebP variants, favicon sizes, and a multi-size favicon.ico."""

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


def save_webp(im: Image.Image, dest: Path, quality: int) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    im.save(dest, "WEBP", quality=quality, method=6)
    print(f"{dest.relative_to(ROOT)}  {dest.stat().st_size} bytes  {im.size[0]}x{im.size[1]}")


def resize_width(im: Image.Image, width: int) -> Image.Image:
    if im.width == width:
        return im.copy()
    height = round(im.height * (width / im.width))
    return im.resize((width, height), Image.Resampling.LANCZOS)


jobs = {
    "images/jobs/hero.webp": [800, 1200, 1920],
    "images/jobs/tree-removal.webp": [640, 800, 960, 1400],
    "images/jobs/grading.webp": [640, 800, 960, 1400],
    "images/jobs/land-clearing.webp": [640, 800, 960, 1400],
    "images/jobs/gravel-driveway.webp": [640, 800, 960, 1400],
    "images/jobs/debris-removal.webp": [640, 800, 960, 1400],
    "images/jobs/site-preparation.webp": [640, 800, 960, 1400],
    "images/jobs/about.webp": [640, 800, 960, 1400],
    "images/jobs/sand-before.webp": [640, 800, 960, 1400],
    "images/jobs/sand-progress.webp": [640, 800, 960, 1400],
    "images/jobs/lot-before-a.webp": [640, 800, 960, 1400],
    "images/jobs/lot-before-b.webp": [640, 800, 960, 1400],
    "images/jobs/truck-and-trailer.webp": [640, 800, 960, 1400],
    "images/jobs/loader-beach-house.webp": [640, 800, 960, 1400],
    "images/jobs/driveway-loader.webp": [640, 800, 960, 1400],
    "images/jobs/sand-driveway.webp": [640, 800, 960, 1400],
}

for src_name, widths in jobs.items():
    src = ROOT / src_name
    original = Image.open(src).convert("RGB")
    stem = src.with_suffix("")
    for width in widths:
        dest = Path(f"{stem}-{width}.webp")
        quality = 72
        save_webp(resize_width(original, width), dest, quality)

logo = Image.open(ROOT / "images/logo.png").convert("RGB")


def icon(size: int) -> Image.Image:
    canvas = Image.new("RGB", (size, size), (255, 255, 255))
    fitted = logo.copy()
    fitted.thumbnail((size, size), Image.Resampling.LANCZOS)
    canvas.paste(fitted, ((size - fitted.width) // 2, (size - fitted.height) // 2))
    return canvas


icon(32).save(ROOT / "favicon.png", "PNG", optimize=True)
icon(48).save(ROOT / "favicon-48.png", "PNG", optimize=True)
print("favicon.png", (ROOT / "favicon.png").stat().st_size)
print("favicon-48.png", (ROOT / "favicon-48.png").stat().st_size)

ico_sizes = [16, 32, 48]
icons = [icon(size) for size in ico_sizes]
icons[0].save(ROOT / "favicon.ico", format="ICO", sizes=[(size, size) for size in ico_sizes], append_images=icons[1:])
print("favicon.ico", (ROOT / "favicon.ico").stat().st_size)
