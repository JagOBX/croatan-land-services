#!/usr/bin/env python3
"""Resize and compress site images for their display sizes."""

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = Path("/opt/cursor/artifacts/assets")
JOBS = ROOT / "images" / "jobs"
JOBS.mkdir(parents=True, exist_ok=True)


def save_webp(im: Image.Image, dest: Path, quality: int) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    im.save(dest, "WEBP", quality=quality, method=6)
    print(f"{dest.relative_to(ROOT)}  {dest.stat().st_size} bytes  {im.size[0]}x{im.size[1]}")


def cover(im: Image.Image, size: tuple[int, int]) -> Image.Image:
    target_w, target_h = size
    src_w, src_h = im.size
    scale = max(target_w / src_w, target_h / src_h)
    resized = im.resize((round(src_w * scale), round(src_h * scale)), Image.Resampling.LANCZOS)
    left = (resized.width - target_w) // 2
    top = (resized.height - target_h) // 2
    return resized.crop((left, top, left + target_w, top + target_h))


jobs = {
    "hero-jobsite.jpg": ("hero.webp", (1920, 1080), 78),
    "tree-removal.jpg": ("tree-removal.webp", (1400, 788), 76),
    "grading.jpg": ("grading.webp", (1400, 788), 76),
    "land-clearing.jpg": ("land-clearing.webp", (1400, 788), 76),
    "demolition.jpg": ("demolition.webp", (1400, 788), 76),
}

for src_name, (dest_name, size, quality) in jobs.items():
    src = SRC / src_name
    if not src.exists():
        raise SystemExit(f"Missing generated image: {src}")
    im = Image.open(src).convert("RGB")
    save_webp(cover(im, size), JOBS / dest_name, quality)

logos = {
    "images/logo-dark.png": ("images/logo-dark.webp", 560),
    "images/logo-light.png": ("images/logo-light.webp", 560),
    "images/logo-mark-dark.png": ("images/logo-mark-dark.webp", 240),
    "images/logo-mark.png": ("images/logo-mark.webp", 240),
}

for src_name, (dest_name, width) in logos.items():
    im = Image.open(ROOT / src_name).convert("RGBA")
    height = round(im.height * (width / im.width))
    im = im.resize((width, height), Image.Resampling.LANCZOS)
    save_webp(im, ROOT / dest_name, 82)

# Keep a compact PNG favicon; rewrite apple icon from the mark.
mark = Image.open(ROOT / "images/logo-mark-dark.png").convert("RGBA")
apple = Image.new("RGBA", (180, 180), (18, 18, 16, 255))
fitted = mark.copy()
fitted.thumbnail((156, 156), Image.Resampling.LANCZOS)
apple.alpha_composite(fitted, ((180 - fitted.width) // 2, (180 - fitted.height) // 2))
apple.convert("RGB").save(ROOT / "apple-touch-icon.png", "PNG", optimize=True)
print("apple-touch-icon.png", (ROOT / "apple-touch-icon.png").stat().st_size)
