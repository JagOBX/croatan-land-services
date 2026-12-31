#!/usr/bin/env python3
"""Inpaint private signs and plates with LaMa, then write responsive job photos."""

from __future__ import annotations

import os
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from simple_lama_inpainting import SimpleLama

ROOT = Path(__file__).resolve().parents[1]
UPLOADS = Path("/home/ubuntu/.cursor/projects/agent/uploads")
GBP = Path("/tmp/gbp-photos")
JOBS = ROOT / "images" / "jobs"
VERIFY = Path("/tmp/inpaint-crops")

os.environ.setdefault("LAMA_MODEL", "/home/ubuntu/.cache/torch/hub/checkpoints/big-lama.pt")

SOURCES = {
    "job-01": UPLOADS / "job-01_c9a1.jpg",
    "job-02": UPLOADS / "job-02_8e26.jpg",
    "job-03": UPLOADS / "job-03_5b16.jpg",
    "job-04": UPLOADS / "job-04_2ada.jpg",
    "job-05": UPLOADS / "job-05_ccd5.jpg",
    "job-06": UPLOADS / "job-06_4327.jpg",
    "job-07": UPLOADS / "job-07_abfa.jpg",
    "job-08": UPLOADS / "job-08_3e9a.jpg",
    "job-09": UPLOADS / "job-09_dd72.jpg",
    "job-10": UPLOADS / "job-10_b6da.jpg",
    "job-11": UPLOADS / "job-11_04f7.jpg",
    "job-12": UPLOADS / "job-12_3db3.jpg",
    "photo1": GBP / "photo1.bin",
    "photo2": GBP / "photo2.bin",
    "photo3": GBP / "photo3.bin",
    "photo4": GBP / "photo4.bin",
}

# Tight boxes around readable house numbers, plates, and contractor labels.
RECT_MASKS = {
    "job-03": [
        ("trash-sign", (278, 1148, 382, 1226)),
        ("deck-sign", (1118, 1010, 1230, 1092)),
    ],
    "job-04": [
        ("deck-sign", (1328, 318, 1468, 398)),
    ],
    "job-05": [
        ("deck-sign", (1636, 436, 1790, 530)),
        ("trash-sign", (492, 616, 590, 700)),
    ],
    "job-06": [
        ("dumpster-label", (1308, 698, 1470, 762)),
    ],
    "photo1": [
        ("truck-plate", (1450, 1328, 1510, 1370)),
    ],
    "photo2": [
        ("parking-sign", (368, 1628, 532, 1832)),
        ("stair-sign", (1628, 1298, 1762, 1402)),
    ],
    "photo3": [
        ("dumpster-label", (3168, 898, 3308, 968)),
        ("dumpster-white-sticker", (3264, 976, 3318, 1024)),
        ("dumpster-sticker", (3368, 918, 3444, 972)),
        ("white-truck-plate", (1904, 748, 1970, 800)),
    ],
    "photo4": [
        ("deck-sign", (3298, 1668, 3542, 1778)),
        ("gate-sign", (918, 2098, 1028, 2172)),
    ],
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
    "truck-and-trailer": "photo1",
    "loader-beach-house": "photo2",
    "driveway-loader": "photo3",
    "sand-driveway": "photo4",
}

WIDTHS = {
    "hero": [800, 1200, 1920],
    "about": [640, 800, 960, 1400],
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


def dilate_mask(mask: Image.Image, radius: int) -> Image.Image:
    arr = np.array(mask)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (radius * 2 + 1, radius * 2 + 1))
    return Image.fromarray(cv2.dilate(arr, kernel))


def rect_mask(size: tuple[int, int], box: tuple[int, int, int, int], dilate: int = 10) -> Image.Image:
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).rectangle(box, fill=255)
    return dilate_mask(mask, dilate)


def blue_sign_mask(im: Image.Image) -> Image.Image:
    """Mask the blue 194 house-number sign on the leafy driveway photo."""
    arr = np.asarray(im)
    region = (1550, 1950, 2000, 2666)
    x1, y1, x2, y2 = region
    sub = arr[y1:y2, x1:x2]
    red = sub[:, :, 0].astype(np.int16)
    green = sub[:, :, 1].astype(np.int16)
    blue = sub[:, :, 2].astype(np.int16)
    local = ((blue > 70) & (blue > red + 18) & (blue > green + 8)).astype(np.uint8) * 255
    close = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))
    local = cv2.morphologyEx(local, cv2.MORPH_CLOSE, close)
    count, labels, stats, _ = cv2.connectedComponentsWithStats(local, 8)
    if count < 2:
        raise RuntimeError("Blue 194 sign mask was empty")
    largest = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    local = np.where(labels == largest, 255, 0).astype(np.uint8)
    contours, _ = cv2.findContours(local, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    filled = np.zeros_like(local)
    hull = cv2.convexHull(max(contours, key=cv2.contourArea))
    cv2.drawContours(filled, [hull], -1, 255, cv2.FILLED)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))
    filled = cv2.dilate(filled, kernel)
    rows = np.where(filled.max(axis=1) > 0)[0]
    filled[max(0, rows.min() - 4) : min(filled.shape[0], rows.max() + 5), max(0, filled.shape[1] - 18) :] = 255
    mask = np.zeros(arr.shape[:2], dtype=np.uint8)
    mask[y1:y2, x1:x2] = filled
    return Image.fromarray(mask)


def clone_job01_sign(im: Image.Image, mask: Image.Image) -> Image.Image:
    """Replace the blue 194 sign with nearby mulch and curb texture."""
    src = np.asarray(im.convert("RGB"))
    mask_arr = np.asarray(mask)
    h, w = src.shape[:2]
    bbox = mask.getbbox()
    if not bbox:
        raise RuntimeError("Blue 194 sign mask was empty")

    curb_poly = np.array(
        [
            [1984, 1975],
            [1999, 1975],
            [1999, 2665],
            [1862, 2665],
            [1892, 2510],
            [1924, 2370],
            [1952, 2230],
            [1972, 2090],
        ],
        dtype=np.int32,
    )
    curb = np.zeros((h, w), dtype=np.uint8)
    cv2.fillPoly(curb, [curb_poly], 255)
    curb = cv2.bitwise_and(curb, mask_arr)
    mulch = cv2.bitwise_and(mask_arr, cv2.bitwise_not(curb))

    out = src.copy()
    mask_bool = mask_arr > 0
    mulch_bool = mulch > 0
    curb_bool = curb > 0

    offset = 320
    for y in range(h):
        for x in np.where(mulch_bool[y])[0]:
            xx = int(x) - offset
            while xx >= 0 and mask_bool[y, xx]:
                xx -= 1
            if xx >= 0:
                out[y, int(x)] = src[y, xx]

    below_y0 = min(h - 1, bbox[3] + 2)
    below_y1 = min(h, below_y0 + 28)
    patch_h = max(1, below_y1 - below_y0)
    concrete_left = 1968
    for y in range(bbox[1], bbox[3]):
        tile = (y - bbox[1]) // patch_h
        src_y = below_y0 + ((y - bbox[1]) % patch_h)
        if tile % 2 == 1:
            src_y = below_y1 - 1 - ((y - bbox[1]) % patch_h)
        src_y = min(h - 1, max(0, src_y))
        for x in np.where(curb_bool[y])[0]:
            src_x = int(x) if int(x) >= concrete_left else concrete_left + ((concrete_left - int(x)) % max(1, w - concrete_left))
            src_x = min(w - 1, max(concrete_left, src_x))
            out[y, int(x)] = src[src_y, src_x]

    edge_band = cv2.morphologyEx(curb, cv2.MORPH_GRADIENT, np.ones((9, 9), np.uint8))
    edge_band = cv2.bitwise_and(edge_band, mask_arr)
    blurred = cv2.GaussianBlur(out, (0, 0), 1.15)
    out[edge_band > 0] = blurred[edge_band > 0]

    feather = cv2.GaussianBlur(mask_arr, (0, 0), 3.4).astype(np.float32) / 255.0
    comp = out.astype(np.float32) * feather[..., None] + src.astype(np.float32) * (1.0 - feather[..., None])
    interior = cv2.erode(mask_arr, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0
    comp[interior] = out[interior]
    return Image.fromarray(np.clip(comp, 0, 255).astype(np.uint8))


def blend_inpaint(base: Image.Image, result: Image.Image, mask: Image.Image) -> Image.Image:
    if result.size != base.size:
        result = result.crop((0, 0, base.width, base.height))
    feather = mask.filter(ImageFilter.GaussianBlur(radius=3))
    return Image.composite(result.convert("RGB"), base, feather)


def inpaint_mask(lama: SimpleLama, im: Image.Image, mask: Image.Image, pad: int = 96, full_image: bool = False) -> Image.Image:
    bbox = mask.getbbox()
    if not bbox:
        raise RuntimeError("Inpaint mask is empty")
    if full_image:
        return blend_inpaint(im, lama(im, mask), mask)
    x1, y1, x2, y2 = bbox
    cx1 = max(0, x1 - pad)
    cy1 = max(0, y1 - pad)
    cx2 = min(im.width, x2 + pad)
    cy2 = min(im.height, y2 + pad)
    crop = im.crop((cx1, cy1, cx2, cy2))
    crop_mask = mask.crop((cx1, cy1, cx2, cy2))
    blended = blend_inpaint(crop, lama(crop, crop_mask), crop_mask)
    out = im.copy()
    out.paste(blended, (cx1, cy1))
    return out


def save_crop_pair(name: str, before: Image.Image, after: Image.Image, box: tuple[int, int, int, int]) -> None:
    pad = 40
    x1, y1, x2, y2 = box
    crop_box = (
        max(0, x1 - pad),
        max(0, y1 - pad),
        min(before.width, x2 + pad),
        min(before.height, y2 + pad),
    )
    before.crop(crop_box).save(VERIFY / f"{name}-before.jpg", quality=92)
    after.crop(crop_box).save(VERIFY / f"{name}-after.jpg", quality=92)


def load_clean(lama: SimpleLama, key: str) -> Image.Image:
    source = Image.open(SOURCES[key]).convert("RGB")
    cleaned = source.copy()
    if key == "job-01":
        mask = blue_sign_mask(source)
        bbox = mask.getbbox()
        if not bbox:
            raise RuntimeError("Blue 194 sign mask was empty")
        cleaned = clone_job01_sign(cleaned, mask)
        save_crop_pair("job-01-194-sign", source, cleaned, bbox)
        print(f"cloned job-01 blue sign {bbox}")
    for label, box in RECT_MASKS.get(key, []):
        mask = rect_mask(cleaned.size, box)
        cleaned = inpaint_mask(lama, cleaned, mask)
        save_crop_pair(f"{key}-{label}", source, cleaned, box)
        print(f"inpainted {key} {label} {box}")
    return cleaned


def write_variants(stem: str, im: Image.Image, widths: list[int]) -> None:
    master = resize_width(im, max(widths))
    save_webp(master, JOBS / f"{stem}.webp", 76)
    for width in widths:
        save_webp(resize_width(im, width), JOBS / f"{stem}-{width}.webp", 72)


def main() -> None:
    import sys

    JOBS.mkdir(parents=True, exist_ok=True)
    VERIFY.mkdir(parents=True, exist_ok=True)
    only = [arg for arg in sys.argv[1:] if not arg.startswith("-")]
    keys = only or list(SOURCES)
    unknown = [key for key in keys if key not in SOURCES]
    if unknown:
        raise SystemExit(f"Unknown photo keys: {', '.join(unknown)}")
    lama = SimpleLama(device=__import__("torch").device("cpu"))
    cleaned = {key: load_clean(lama, key) for key in keys}
    if only:
        service_widths = [640, 800, 960, 1400]
        for stem, key in OUTPUTS.items():
            if key not in cleaned or stem == "hero":
                continue
            source = cleaned[key]
            if stem == "about":
                source = source.crop((0, 280, 1280, 1240))
            write_variants(stem, source, WIDTHS.get(stem, service_widths))
        if "job-03" in cleaned:
            hero = cleaned["job-03"]
            write_variants("hero", hero.crop((0, 760, 2000, 1885)), [800, 1200, 1920])
        return

    hero = cleaned["job-03"]
    hero_crop = hero.crop((0, 760, 2000, 1885))
    write_variants("hero", hero_crop, [800, 1200, 1920])

    service_widths = [640, 800, 960, 1400]
    for stem, key in OUTPUTS.items():
        if stem == "hero":
            continue
        source = cleaned[key]
        if stem == "about":
            source = source.crop((0, 280, 1280, 1240))
        write_variants(stem, source, WIDTHS.get(stem, service_widths))

    og_path = ROOT / "og.jpg"
    print(f"og.jpg left unchanged  {og_path.stat().st_size} bytes")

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
