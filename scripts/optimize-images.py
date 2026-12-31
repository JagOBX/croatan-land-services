#!/usr/bin/env python3
"""Write AVIF siblings and recompress oversized WebP job photos."""

from pathlib import Path
from PIL import Image
import io

ROOT = Path(__file__).resolve().parents[1]
TARGETS = {
    640: 120 * 1024,
    800: 150 * 1024,
    960: 200 * 1024,
    1200: 220 * 1024,
    1400: 250 * 1024,
    1920: 320 * 1024,
}


def width_of(path: Path, image: Image.Image) -> int:
    stem = path.stem
    for width in TARGETS:
        if stem.endswith(f"-{width}"):
            return width
    return image.size[0]


def encode(image: Image.Image, fmt: str, quality: int) -> bytes:
    buf = io.BytesIO()
    if fmt == "WEBP":
        image.save(buf, "WEBP", quality=quality, method=6)
    else:
        image.save(buf, "AVIF", quality=quality)
    return buf.getvalue()


def best_under(image: Image.Image, fmt: str, budget: int, minimum: int, maximum: int) -> bytes:
    chosen = encode(image, fmt, minimum)
    for quality in range(maximum, minimum - 1, -2):
        data = encode(image, fmt, quality)
        if len(data) <= budget:
            return data
        chosen = data
    return chosen


def process(path: Path) -> None:
    image = Image.open(path).convert("RGB")
    width = width_of(path, image)
    budget = TARGETS.get(width, 250 * 1024)
    avif = best_under(image, "AVIF", budget, 28, 58)
    path.with_suffix(".avif").write_bytes(avif)

    current = path.stat().st_size
    if current > budget:
        webp = best_under(image, "WEBP", budget, 40, 72)
        if len(webp) < current:
            path.write_bytes(webp)
    print(f"{path.relative_to(ROOT)} webp={path.stat().st_size} avif={len(avif)} budget={budget}")


def main() -> None:
    folders = [ROOT / "images" / "jobs", ROOT / "images" / "areas"]
    for folder in folders:
        for path in sorted(folder.glob("*.webp")):
            process(path)
    logo = ROOT / "images" / "logo-header.webp"
    if logo.exists():
        image = Image.open(logo).convert("RGB")
        avif = encode(image, "AVIF", 60)
        if len(avif) < logo.stat().st_size:
            logo.with_suffix(".avif").write_bytes(avif)
            print(f"{logo.relative_to(ROOT)} avif={len(avif)}")


if __name__ == "__main__":
    main()
