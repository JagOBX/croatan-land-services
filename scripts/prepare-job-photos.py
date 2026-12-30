#!/usr/bin/env python3
"""Blur customer house numbers, strip metadata, and write responsive job photos."""

from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
UPLOADS = Path("/home/ubuntu/.cursor/projects/agent/uploads")
JOBS = ROOT / "images" / "jobs"
VERIFY = Path("/tmp/job-blur-verify")

SOURCES = {
    "job-01": "job-01_c9a1.jpg",
    "job-02": "job-02_8e26.jpg",
    "job-03": "job-03_5b16.jpg",
    "job-04": "job-04_2ada.jpg",
    "job-05": "job-05_ccd5.jpg",
    "job-06": "job-06_4327.jpg",
    "job-07": "job-07_abfa.jpg",
    "job-08": "job-08_3e9a.jpg",
    "job-09": "job-09_dd72.jpg",
    "job-10": "job-10_b6da.jpg",
    "job-11": "job-11_04f7.jpg",
    "job-12": "job-12_3db3.jpg",
}

# Boxes are expanded past the readable digits so edges cannot be reconstructed.
BLUR_BOXES = {
    "job-01": [(1600, 1980, 2000, 2666)],
    "job-03": [(1060, 990, 1280, 1135), (230, 1110, 420, 1245)],
    "job-04": [(1260, 320, 1510, 470)],
    "job-05": [(1560, 430, 1860, 590), (470, 580, 660, 780)],
    "job-06": [(1270, 680, 1510, 870)],
}

OUTPUTS = {
    "hero": "job-03",
    "grading": "job-11",
    "land-clearing": "job-12",
    "tree-removal": "job-07",
    "gravel-driveway": "job-02",
    "debris-removal": "job-04",
    "site-preparation": "job-01",
    "about": "job-08",
    "sand-before": "job-05",
    "sand-progress": "job-06",
    "lot-before-a": "job-09",
    "lot-before-b": "job-10",
}

WIDTHS = {
    "hero": [800, 1200, 1920],
    "about": [640, 960, 1400],
}


def save_webp(im: Image.Image, dest: Path, quality: int) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    im.save(dest, "WEBP", quality=quality, method=6)
    print(f"{dest.relative_to(ROOT)}  {dest.stat().st_size} bytes  {im.size[0]}x{im.size[1]}")


def resize_width(im: Image.Image, width: int) -> Image.Image:
    if im.width <= width:
        return im.copy()
    height = round(im.height * (width / im.width))
    return im.resize((width, height), Image.Resampling.LANCZOS)


def blur_box(im: Image.Image, box: tuple[int, int, int, int]) -> None:
    region = im.crop(box)
    radius = max(18, min(region.size) // 4)
    blurred = region.filter(ImageFilter.GaussianBlur(radius=radius))
    # Second pass so letter shapes do not survive the first blur.
    blurred = blurred.filter(ImageFilter.GaussianBlur(radius=radius))
    im.paste(blurred, box)


def cover_crop(im: Image.Image, width: int, height: int, focus=(0.5, 0.45)) -> Image.Image:
    target = width / height
    src_ratio = im.width / im.height
    if src_ratio > target:
        crop_w = round(im.height * target)
        left = round((im.width - crop_w) * focus[0])
        left = max(0, min(left, im.width - crop_w))
        box = (left, 0, left + crop_w, im.height)
    else:
        crop_h = round(im.width / target)
        top = round((im.height - crop_h) * focus[1])
        top = max(0, min(top, im.height - crop_h))
        box = (0, top, im.width, top + crop_h)
    return im.crop(box).resize((width, height), Image.Resampling.LANCZOS)


def load_clean(job: str) -> Image.Image:
    im = Image.open(UPLOADS / SOURCES[job]).convert("RGB")
    for box in BLUR_BOXES.get(job, []):
        blur_box(im, box)
    return im


def write_variants(stem: str, im: Image.Image, widths: list[int]) -> None:
    master = resize_width(im, max(widths))
    save_webp(master, JOBS / f"{stem}.webp", 76)
    for width in widths:
        quality = 72 if width <= 800 else 76
        save_webp(resize_width(im, width), JOBS / f"{stem}-{width}.webp", quality)


def main() -> None:
    JOBS.mkdir(parents=True, exist_ok=True)
    VERIFY.mkdir(parents=True, exist_ok=True)
    cleaned = {job: load_clean(job) for job in SOURCES}

    for job, boxes in BLUR_BOXES.items():
        for index, box in enumerate(boxes, 1):
            cleaned[job].crop(box).save(VERIFY / f"{job}-{index}.jpg", quality=90)

    # Landscape hero crop keeps the loader and cleared oceanfront driveway in frame.
    hero = cleaned["job-03"]
    hero_crop = hero.crop((0, 760, 2000, 1885))
    write_variants("hero", hero_crop, [800, 1200, 1920])

    service_widths = [640, 960, 1400]
    for stem, job in OUTPUTS.items():
        if stem == "hero":
            continue
        source = cleaned[job]
        if stem == "about":
            # Tighter crop keeps the truck logo and phone number readable on small screens.
            source = source.crop((0, 280, 1280, 1240))
        write_variants(stem, source, WIDTHS.get(stem, service_widths))

    og = cover_crop(cleaned["job-08"], 1200, 630, focus=(0.28, 0.42))
    og_path = ROOT / "og.jpg"
    og.save(og_path, "JPEG", quality=82, optimize=True, progressive=True)
    print(f"og.jpg  {og_path.stat().st_size} bytes  {og.size[0]}x{og.size[1]}")

    for old in [
        "demolition.webp",
        "demolition-640.webp",
        "demolition-960.webp",
        "demolition-1400.webp",
    ]:
        path = JOBS / old
        if path.exists():
            path.unlink()
            print(f"removed {path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
