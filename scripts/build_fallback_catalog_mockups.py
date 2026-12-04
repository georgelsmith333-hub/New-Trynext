from __future__ import annotations

import hashlib
import json
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "generated-product-images" / "fallback"
OUT.mkdir(parents=True, exist_ok=True)
MANIFEST = ROOT / "artifacts/api-server/src/catalog/productDraftProposals.ts"

source = MANIFEST.read_text()
start = source.index("export const productDraftProposalManifest = ") + len("export const productDraftProposalManifest = ")
end = source.index(" as const;", start)
manifest = json.loads(source[start:end])

COLORS = [
    (218, 91, 76), (22, 110, 117), (238, 178, 67), (42, 52, 73),
    (45, 130, 95), (154, 69, 89), (233, 129, 58), (70, 103, 153),
]
BG = (246, 241, 232)
INK = (31, 34, 39)


def rng_for(slug: str) -> random.Random:
    return random.Random(int(hashlib.sha256(slug.encode()).hexdigest()[:12], 16))


def mix(a, b, t):
    return tuple(int(a[i] * (1 - t) + b[i] * t) for i in range(3))


def canvas(seed: str):
    r = rng_for(seed)
    im = Image.new("RGB", (1024, 1024), BG)
    px = im.load()
    accent = COLORS[r.randrange(len(COLORS))]
    accent2 = COLORS[r.randrange(len(COLORS))]
    for y in range(1024):
        for x in range(1024):
            edge = ((x - 512) ** 2 + (y - 470) ** 2) ** 0.5 / 720
            px[x, y] = mix(BG, (222, 211, 198), min(0.28, edge * 0.14))
    return im, ImageDraw.Draw(im), r, accent, accent2


def motif(draw, box, concept, r, c1, c2, family):
    x0, y0, x1, y1 = box
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    w, h = x1 - x0, y1 - y0
    key = concept.lower()
    palette = [c1, c2, mix(c1, (255, 255, 255), 0.7), INK]
    # Repeating rhythm gives every concept a different, useful print composition.
    if any(k in key for k in ("river", "current", "wave", "delta", "flow")):
        for i in range(5):
            pts = []
            for j in range(13):
                xx = x0 + j * w / 12
                yy = cy + i * h / 9 + math.sin(j / 1.7 + i) * h / 13
                pts.append((xx, yy))
            draw.line(pts, fill=palette[i % len(palette)], width=max(5, w // 55))
        for _ in range(4):
            bx = r.randint(x0 + 25, x1 - 25); by = r.randint(y0 + 25, y1 - 25)
            draw.polygon([(bx, by), (bx + 35, by + 10), (bx + 8, by + 19)], fill=c2)
    elif any(k in key for k in ("tea", "café", "coffee", "morning", "ritual", "break")):
        for i in range(3):
            yy = y0 + int(h * (0.25 + i * 0.25))
            draw.arc((x0 + 30, yy - 35, x1 - 30, yy + 45), 180, 360, fill=palette[i], width=max(6, w // 45))
        draw.ellipse((cx - w // 8, cy - h // 12, cx + w // 8, cy + h // 12), fill=c1, outline=INK, width=5)
        draw.arc((cx + w // 10, cy - h // 14, cx + w // 4, cy + h // 10), 270, 90, fill=INK, width=7)
        for i in range(5):
            xx = x0 + 55 + i * 45
            draw.line((xx, y0 + 30, xx + 20, y0 + 5), fill=c2, width=6)
    elif any(k in key for k in ("rain", "monsoon", "cloud")):
        for i in range(5):
            xx = x0 + 55 + i * (w - 110) // 4
            draw.line((xx, y0 + 60, xx - 35, y1 - 40), fill=palette[i % 4], width=max(6, w // 45))
        draw.ellipse((cx - 150, y0 + 30, cx + 150, y0 + 150), fill=c2)
        draw.ellipse((cx - 210, y0 + 70, cx - 25, y0 + 175), fill=c2)
    elif any(k in key for k in ("tiger", "bengal", "block", "heritage", "old town", "folk")):
        for i in range(7):
            yy = y0 + 30 + i * (h - 60) // 6
            draw.line((x0 + 20, yy, x1 - 20, yy + r.randint(-28, 28)), fill=palette[i % 4], width=max(7, w // 35))
        for _ in range(5):
            xx = r.randint(x0 + 30, x1 - 30); yy = r.randint(y0 + 30, y1 - 30)
            draw.regular_polygon((xx, yy, r.randint(18, 40)), n_sides=4, rotation=45, fill=c2)
    elif any(k in key for k in ("city", "dhaka", "street", "transit", "grid", "bicycle", "coordinates", "route")):
        for i in range(5):
            xx = x0 + 35 + i * (w - 70) // 4
            bh = r.randint(int(h * .35), int(h * .85))
            draw.rectangle((xx, y1 - 45 - bh, xx + r.randint(38, 90), y1 - 45), fill=palette[i % 4])
            for wy in range(y1 - 90 - bh, y1 - 65, 28):
                draw.rectangle((xx + 12, wy, xx + 23, wy + 9), fill=mix(BG, palette[(i + 1) % 4], .25))
        draw.line((x0 + 20, y1 - 30, x1 - 20, y0 + 80), fill=INK, width=8)
        draw.ellipse((cx - 30, cy + 50, cx + 30, cy + 110), outline=c2, width=8)
    elif any(k in key for k in ("sun", "sunrise", "good energy", "good days", "light", "orbit")):
        draw.ellipse((cx - 110, cy - 110, cx + 110, cy + 110), fill=c1)
        for i in range(12):
            a = i * math.pi / 6
            draw.line((cx + math.cos(a) * 145, cy + math.sin(a) * 145, cx + math.cos(a) * 225, cy + math.sin(a) * 225), fill=c2, width=9)
        draw.arc((x0 + 35, y0 + 180, x1 - 35, y1 + 120), 195, 345, fill=palette[2], width=12)
        draw.arc((x0 + 65, y0 + 210, x1 - 65, y1 + 90), 195, 345, fill=palette[3], width=7)
    else:
        for _ in range(9):
            xx = r.randint(x0 + 25, x1 - 25); yy = r.randint(y0 + 25, y1 - 25)
            size = r.randint(20, 80)
            if r.random() > .5:
                draw.ellipse((xx - size, yy - size, xx + size, yy + size), outline=palette[r.randrange(4)], width=8)
            else:
                draw.line((xx - size, yy + size, xx + size, yy - size), fill=palette[r.randrange(4)], width=8)


def render(draft):
    slug, family, concept = draft["slug"], draft["family"], draft["designConcept"]
    im, draw, r, c1, c2 = canvas(slug)
    # Soft product shadow.
    shadow = Image.new("RGBA", im.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(shadow)
    if family in ("cap",): shadow_box = (170, 740, 850, 885)
    elif family in ("mug",): shadow_box = (230, 760, 820, 900)
    elif family in ("white-sublimation-water-bottle",): shadow_box = (360, 820, 690, 900)
    else: shadow_box = (180, 835, 850, 925)
    sd.ellipse(shadow_box, fill=(30, 30, 30, 70)); shadow = shadow.filter(ImageFilter.GaussianBlur(28)); im = Image.alpha_composite(im.convert("RGBA"), shadow); draw = ImageDraw.Draw(im)
    if family in ("short-sleeve-t-shirt", "long-sleeve-shirt", "hoodie"):
        base = (30, 34, 42) if r.random() > .35 else (232, 226, 213)
        cx = 512
        if family == "hoodie":
            draw.polygon([(320, 220), (420, 170), (604, 170), (704, 220), (820, 370), (700, 435), (665, 850), (359, 850), (324, 435), (204, 370)], fill=base)
            draw.ellipse((417, 125, 607, 330), fill=base, outline=INK, width=7)
            draw.rectangle((360, 610, 664, 765), fill=mix(base, (0, 0, 0), .1), outline=INK, width=6)
            box = (365, 315, 659, 590)
        else:
            draw.polygon([(385, 210), (300, 250), (150, 355), (230, 500), (335, 435), (350, 850), (674, 850), (689, 435), (794, 500), (874, 355), (724, 250), (639, 210)], fill=base)
            draw.ellipse((430, 170, 594, 300), outline=INK, width=8)
            box = (350, 330, 674, 640)
        motif(draw, box, concept, r, c1, c2, family)
    elif family == "cap":
        base = (38, 53, 57) if r.random() > .35 else (215, 197, 165)
        draw.ellipse((205, 275, 820, 700), fill=base, outline=INK, width=8)
        draw.polygon([(225, 560), (790, 555), (925, 735), (770, 785), (280, 720)], fill=mix(base, (0, 0, 0), .08), outline=INK)
        draw.line((350, 320, 512, 250, 680, 320), fill=mix(base, (255, 255, 255), .35), width=5)
        motif(draw, (415, 410, 610, 560), concept, r, c1, c2, family)
    elif family == "mug":
        base = (242, 238, 225) if r.random() > .25 else (205, 120, 76)
        draw.rounded_rectangle((250, 285, 745, 795), radius=70, fill=base, outline=INK, width=8)
        draw.ellipse((250, 250, 745, 360), fill=base, outline=INK, width=8)
        draw.ellipse((300, 275, 695, 340), fill=(55, 40, 34))
        draw.ellipse((690, 405, 855, 650), outline=INK, width=34)
        motif(draw, (300, 390, 695, 700), concept, r, c1, c2, family)
    else:
        draw.rounded_rectangle((345, 180, 675, 835), radius=105, fill=(247, 246, 237), outline=INK, width=8)
        draw.rectangle((397, 120, 623, 220), fill=(245, 245, 235), outline=INK, width=8)
        draw.ellipse((397, 100, 623, 160), fill=(40, 44, 49), outline=INK, width=6)
        motif(draw, (380, 315, 640, 720), concept, r, c1, c2, family)
    return im.convert("RGB").resize((1200, 1200), Image.Resampling.LANCZOS)


existing = {p.stem for p in (ROOT / "generated-product-images").glob("*.jpg")}
existing |= {p.stem for p in (ROOT / "generated-product-images" / "pollinations").glob("*.jpg")}
existing |= {p.stem for p in (ROOT / "generated-product-images" / "fallback").glob("*.jpg")}
created = 0
for draft in manifest["drafts"]:
    if draft["slug"] in existing:
        continue
    out = OUT / f"{draft['slug']}.jpg"
    render(draft).save(out, quality=92, optimize=True)
    created += 1

print(f"created={created}")
print(f"fallback_total={len(list(OUT.glob('*.jpg')))}")
