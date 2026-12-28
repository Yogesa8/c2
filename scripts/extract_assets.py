"""Cut every mould, the logo, the QR code and the children out of the two source images.

Usage:  python scripts/extract_assets.py [slug ... | brand | casts | og | studio [slug ...]]   (nothing = everything)
Needs:  pip install pillow numpy scipy "rembg[cpu]"

Crop boxes are written in 1536x1024 coordinates and scaled to the real image size.
"""
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "moulds"
CASTS = ROOT / "public" / "casts"
STUDIO = ROOT / "public" / "studio"
BRAND = ROOT / "public" / "brand"
REF_W = 1536
SCALE = 2      # gentle 2x Lanczos: smooth edges on retina, not a fake "HD" version
PAD = 12       # transparent padding in the saved file
GROW = 6       # extra source pixels around each box so nothing is cut off

BOXES = {
    # space
    "earth": (80, 35, 248, 200), "astronaut": (275, 15, 440, 198),
    "rocket": (470, 10, 622, 200), "ufo": (464, 370, 634, 508),
    # vehicles
    "yellow-bus": (635, 45, 836, 172), "red-jeep": (852, 40, 1056, 170),
    "teal-car": (1084, 42, 1284, 172), "steam-engine": (1288, 42, 1476, 180),
    "pink-car": (74, 206, 250, 360), "blue-train": (290, 194, 434, 368),
    "blue-race-car": (70, 536, 290, 666), "orange-racer": (326, 542, 546, 662),
    "red-racer": (612, 540, 820, 666), "airplane": (1112, 648, 1374, 824),
    # animals
    "penguin": (470, 204, 620, 362), "purple-elephant": (648, 206, 792, 352),
    "lion-face": (836, 198, 984, 354), "orange-cat": (1052, 196, 1210, 346),
    "koala": (1255, 206, 1418, 350), "turtle": (292, 368, 436, 516),
    "teddy-bear": (670, 360, 810, 508), "octopus": (862, 360, 1018, 516),
    "elephant-face": (1270, 370, 1454, 526), "lion": (50, 806, 174, 982),
    "hippo": (190, 820, 292, 982), "rabbit": (306, 820, 396, 982),
    "tiger": (408, 826, 508, 980), "elephant": (506, 830, 654, 980),
    "camel": (650, 822, 794, 978), "puppy": (796, 826, 896, 980),
    "monkey": (900, 824, 1018, 980), "cow": (1022, 820, 1126, 980),
    "donkey": (1144, 808, 1230, 982), "fox": (1240, 834, 1362, 980),
    "bull": (1360, 818, 1480, 980),
    # fantasy
    "unicorn": (78, 358, 238, 524), "dinosaur": (1080, 366, 1230, 532),
    # fruits
    "pineapple": (908, 518, 1032, 680), "apple": (1094, 532, 1236, 674),
    "strawberry": (1304, 528, 1428, 672), "pear": (112, 666, 230, 814),
    "orange": (304, 674, 434, 814), "grapes": (506, 674, 644, 820),
    "watermelon": (694, 682, 862, 810), "orange-slice": (912, 680, 1052, 816),
}

_session = None


def session():
    global _session
    if _session is None:
        import onnxruntime as ort
        from rembg import new_session
        opts = ort.SessionOptions()
        opts.intra_op_num_threads = 4
        _session = new_session("isnet-general-use", sess_opts=opts)
    return _session


def scaled(box, img, grow=0):
    k = img.width / REF_W
    x1, y1, x2, y2 = (v * k for v in box)
    return (max(0, round(x1 - grow)), max(0, round(y1 - grow)),
            min(img.width, round(x2 + grow)), min(img.height, round(y2 + grow)))


def main_component(alpha):
    """Keep the piece nearest the middle of the crop; drops slivers of neighbours."""
    solid = alpha > 110
    lab, n = ndi.label(solid)
    if n == 0:
        return alpha
    h, w = alpha.shape
    best, score = 1, -1.0
    for i, (size, com) in enumerate(zip(
            ndi.sum(solid, lab, range(1, n + 1)),
            ndi.center_of_mass(solid, lab, range(1, n + 1))), start=1):
        off = abs(com[0] / h - .5) + abs(com[1] / w - .5)
        s = size * (1 - min(off, .95))
        if s > score:
            best, score = i, s
    keep = ndi.binary_fill_holes(lab == best)
    near = ndi.binary_dilation(keep, iterations=3)
    out = np.where(near, alpha, 0)
    out[ndi.binary_erosion(keep, iterations=3)] = 255
    return out.astype(np.uint8)


def clean_edges(rgb, alpha):
    """Pull the mask in slightly and repaint edge pixels from inside the mould (no wood fringe)."""
    a = np.asarray(Image.fromarray(alpha).filter(ImageFilter.MinFilter(3))
                   .filter(ImageFilter.GaussianBlur(.8))).astype(float)
    inner = ndi.binary_erosion(a > 200, iterations=2)
    idx = ndi.distance_transform_edt(~inner, return_distances=False, return_indices=True)
    fixed = np.where(inner[..., None], rgb, rgb[idx[0], idx[1]])
    return fixed, np.clip((a - 40) * 255 / 190, 0, 255).astype(np.uint8)


# Small see-through gaps the model fills in: wood-coloured pixels inside are cleared.
# Fractions of the crop: x1, y1, x2, y2
GAPS = {"steam-engine": (.18, .38, .50, .66)}


def punch_gaps(slug, rgb, alpha):
    if slug not in GAPS:
        return alpha
    h, w = alpha.shape
    x1, y1, x2, y2 = GAPS[slug]
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    wood = (r - b > 35) & (r - b < 110) & (r - g > 15) & (r - g < 62) & (r > 95)
    zone = np.zeros_like(wood)
    zone[int(y1 * h):int(y2 * h), int(x1 * w):int(x2 * w)] = True
    hole = ndi.binary_dilation(ndi.binary_opening(wood & zone, iterations=2), iterations=2)
    soft = ndi.gaussian_filter(hole.astype(float), .8)
    return (alpha * (1 - soft)).astype(np.uint8)


def clear_wood(rgb, alpha):
    """White plaster is nearly grey, wood (even in shadow) is strongly tinted: clear the tint."""
    r, b = rgb[..., 0].astype(float), rgb[..., 2].astype(float)
    tint = ndi.gaussian_filter((r - b) / np.maximum(r, 1), 1)
    lab, n = ndi.label((tint > .32) & (alpha > 60))
    area = ndi.sum(lab > 0, lab, range(n + 1))
    wood = ndi.binary_dilation((area > 260)[lab] & (lab > 0), iterations=2)   # real gaps, not pinholes
    if not wood.any():
        return alpha
    solid = ndi.binary_opening((alpha > 128) & ~wood, iterations=7)     # drops crumbs and slivers
    lab, n = ndi.label(solid)
    solid = lab == 1 + np.argmax(ndi.sum(solid, lab, range(1, n + 1)))
    soft = np.clip((ndi.gaussian_filter(solid.astype(float), 2.2) - .3) / .4, 0, 1)
    return (soft * 255).astype(np.uint8)


def finish(rgb, alpha):
    ys, xs = np.where(alpha > 16)
    img = Image.fromarray(np.dstack([rgb, alpha]).astype(np.uint8), "RGBA")
    img = img.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    out = Image.new("RGBA", (img.width + PAD * 2, img.height + PAD * 2), (0, 0, 0, 0))
    out.paste(img, (PAD, PAD))
    return out


def cut(img, slug, grow=GROW, scale=SCALE, white=False):
    from rembg import remove
    crop = img.crop(scaled(BOXES[slug], img, grow))
    crop = crop.resize((crop.width * scale, crop.height * scale), Image.LANCZOS)
    alpha = np.asarray(remove(crop, session=session(), only_mask=True))
    alpha = main_component(alpha)
    alpha = clear_wood(np.asarray(crop), alpha) if white else punch_gaps(slug, np.asarray(crop), alpha)
    rgb, alpha = clean_edges(np.asarray(crop), alpha)
    return finish(rgb, alpha)


# card.png, in real pixels of the 1344x896 file
CARD_W = 1344
LOGO = (335, 151, 125)                 # centre x, centre y, radius
QR = (775, 444, 967, 649)
SCENE = (24, 484, 658, 716)            # both children at the painting table
# watercolour splashes and leaves that touch the scene: painted out as background
SCENE_CUT = [
    [(24, 484), (46, 484), (46, 560), (50, 625), (72, 660), (76, 716), (24, 716)],
    [(658, 484), (640, 484), (646, 560), (647, 716), (658, 716)],
    [(560, 484), (658, 484), (658, 535), (622, 512), (600, 500)],
]
SCENE_SEEDS = [(150, 540), (550, 600), (380, 705)]


def scene(card):
    """The card behind the children is flat cream, so flood it away instead of guessing with AI."""
    crop = card.crop(SCENE)
    crop = crop.resize((crop.width * SCALE, crop.height * SCALE), Image.LANCZOS)
    rgb = np.asarray(crop).astype(float)
    ox, oy = SCENE[:2]
    cut_mask = Image.new("L", crop.size, 0)
    d = ImageDraw.Draw(cut_mask)
    for poly in SCENE_CUT:
        d.polygon([((x - ox) * SCALE, (y - oy) * SCALE) for x, y in poly], fill=255)
    cream = (rgb.min(axis=2) > 222) | (np.asarray(cut_mask) > 0)
    lab, _ = ndi.label(cream)
    # background = cream that reaches the top or side edges; eyes, kitten, palette stay
    edge = set(np.unique(np.r_[lab[0], lab[:, 0], lab[:, -1]])) - {0}
    fg = ndi.binary_opening(~np.isin(lab, list(edge)), iterations=1)
    lab, _ = ndi.label(fg)
    ids = {lab[(y - oy) * SCALE, (x - ox) * SCALE] for x, y in SCENE_SEEDS} - {0}
    alpha = (np.isin(lab, list(ids)) * 255).astype(np.uint8)
    rgb, alpha = clean_edges(np.asarray(crop), alpha)
    return Image.fromarray(np.dstack([rgb, alpha]).astype(np.uint8), "RGBA")


def brand():
    card = Image.open(ROOT / "card.png").convert("RGB")
    k = card.width / CARD_W

    cx, cy, r = (v * k for v in LOGO)
    logo = card.crop((round(cx - r), round(cy - r), round(cx + r), round(cy + r)))
    logo = logo.resize((logo.width * 2, logo.height * 2), Image.LANCZOS)
    big = Image.new("L", (logo.width * 4, logo.height * 4), 0)
    ImageDraw.Draw(big).ellipse((6, 6, big.width - 7, big.height - 7), fill=255)
    logo.putalpha(big.resize(logo.size, Image.LANCZOS))
    logo.save(BRAND / "logo.webp", quality=92, method=6)
    for size, name in ((64, "favicon.png"), (180, "apple-touch-icon.png")):
        logo.resize((size, size), Image.LANCZOS).save(ROOT / "public" / name)

    # The QR code is copied pixel for pixel (lossless, no resize, no redraw).
    card.crop(tuple(round(v * k) for v in QR)).save(BRAND / "instagram-qr.png")

    scene(card).save(BRAND / "kids-painting.webp", quality=90, method=6)


def make_cast(slug):
    """The unpainted version: grey + very bright, but local contrast kept so eyes, seams
    and brush texture stay readable, with a soft shadow baked in underneath."""
    im = Image.open(OUT / f"{slug}.webp").convert("RGBA")
    arr = np.asarray(im).astype(float)
    a = arr[..., 3] / 255
    grey = arr[..., :3] @ [.299, .587, .114]
    weight = ndi.gaussian_filter(a, 14) + 1e-3
    base = ndi.gaussian_filter(grey * a, 14) / weight
    detail = np.clip(grey - base, -110, 60)
    tone = np.clip(240 + detail * .62 + (base - 140) * .05, 118, 255)
    rim = np.clip(ndi.distance_transform_edt(a > .5) / 9, 0, 1)
    tone = tone * (.90 + .10 * rim)
    t = (255 - tone)[..., None]
    rgb = 255 - t * [1.02, .92, .66]          # shade towards soft blue, like plaster
    shadow = np.roll(ndi.gaussian_filter(a, 4), (5, 2), axis=(0, 1)) * .34
    alpha = a + shadow * (1 - a)
    mix = (a / np.maximum(alpha, 1e-3))[..., None]
    out = np.dstack([rgb * mix + np.array([60, 62, 110]) * (1 - mix), alpha * 255])
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGBA").save(
        CASTS / f"{slug}.webp", quality=88, method=6)
    return slug, [im.width, im.height]


def studio_cast(img, slug):
    """Real unpainted mould from mould-white.png for the Paint Studio: grey, brightened, and
    with slightly deeper relief so eyes and seams still show through paint."""
    arr = np.asarray(cut(img, slug, scale=3, white=True)).astype(float)
    a = arr[..., 3]
    grey = arr[..., :3] @ [.299, .587, .114]
    light = np.percentile(grey[a > 200], 60)
    tone = np.clip(247 + (grey - light) * 1.35, 70, 255)
    out = Image.fromarray(np.dstack([tone, tone, tone, a]).astype(np.uint8), "RGBA")
    out.save(STUDIO / f"{slug}.webp", quality=88, method=4)
    return slug, [out.width, out.height]


def studio(slugs):
    STUDIO.mkdir(parents=True, exist_ok=True)
    img = Image.open(ROOT / "mould-white.png").convert("RGB")
    session()
    with ThreadPoolExecutor(4) as pool:
        sizes = dict(pool.map(lambda s: studio_cast(img, s), slugs))
    f = ROOT / "src" / "data" / "studioSizes.json"
    old = json.loads(f.read_text()) if f.exists() else {}
    f.write_text(json.dumps({**old, **sizes}, indent=1) + "\n")
    contact_sheet([STUDIO / f"{s}.webp" for s in BOXES if (STUDIO / f"{s}.webp").exists()],
                  "contact-sheet-white.png")


OG = {
    "animals": ("lion", "penguin", "tiger", "octopus"), "vehicles": ("yellow-bus", "red-jeep", "steam-engine", "airplane"),
    "space": ("rocket", "earth", "astronaut", "ufo"), "fruits": ("pineapple", "strawberry", "watermelon", "grapes"),
    "fantasy": ("unicorn", "dinosaur", "unicorn", "dinosaur"), "gifts": ("teddy-bear", "rocket", "lion-face", "strawberry"),
    "guide": ("turtle", "elephant", "puppy", "fox"),
}


def og_pages():
    folder = ROOT / "public" / "og"
    folder.mkdir(exist_ok=True)
    logo = Image.open(BRAND / "logo.webp").resize((400, 400), Image.LANCZOS)
    for key, slugs in OG.items():
        card = Image.new("RGB", (1200, 630), "#FFFBF0")
        card.paste(logo, (400, 115), logo)
        for slug, (cx, cy) in zip(slugs, ((205, 170), (995, 170), (205, 465), (995, 465))):
            m = Image.open(OUT / f"{slug}.webp")
            m.thumbnail((290, 270))
            card.paste(m, (cx - m.width // 2, cy - m.height // 2), m)
        card.save(folder / f"{key}.jpg", quality=86)


def og_image():
    card = Image.new("RGB", (1200, 630), "#FFFBF0")
    logo = Image.open(BRAND / "logo.webp")
    card.paste(logo, (350, 65), logo)
    for slug, x, y in (("rocket", 60, 40), ("dinosaur", 70, 330), ("unicorn", 880, 40),
                       ("lion", 930, 320)):
        m = Image.open(OUT / f"{slug}.webp")
        card.paste(m, (x, y), m)
    card.save(ROOT / "public" / "og-image.jpg", quality=88)


def contact_sheet(files, name="contact-sheet.png"):
    cols, cell = 9, 200
    rows = -(-len(files) // cols)
    sheet = Image.new("RGB", (cols * cell, rows * cell), (255, 0, 200))
    d = ImageDraw.Draw(sheet)
    for i, f in enumerate(files):
        im = Image.open(f).convert("RGBA")
        im.thumbnail((cell - 10, cell - 26))
        x, y = i % cols * cell, i // cols * cell
        sheet.paste(im, (x + (cell - im.width) // 2, y + 4), im)
        d.text((x + 6, y + cell - 16), f.stem, fill="white")
    sheet.save(ROOT / "scripts" / name)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    BRAND.mkdir(parents=True, exist_ok=True)
    CASTS.mkdir(parents=True, exist_ok=True)
    if sys.argv[1:] == ["og"]:
        return og_pages()
    if sys.argv[1:2] == ["studio"]:
        return studio(sys.argv[2:] or list(BOXES))
    src = Image.open(ROOT / "mould.png").convert("RGB")
    todo = sys.argv[1:] or list(BOXES)
    if any(s in BOXES for s in todo):
        session()

    def job(slug):
        cut(src, slug).save(OUT / f"{slug}.webp", quality=90, method=6)

    with ThreadPoolExecutor(3) as pool:
        list(pool.map(job, [s for s in todo if s in BOXES]))
    if not sys.argv[1:] or "brand" in todo:
        brand()
        og_image()
        og_pages()
    with ThreadPoolExecutor(4) as pool:
        sizes = dict(pool.map(make_cast, BOXES))
    (ROOT / "src" / "data").mkdir(exist_ok=True)
    (ROOT / "src" / "data" / "sizes.json").write_text(json.dumps(sizes, indent=1) + "\n")
    if not sys.argv[1:]:
        studio(list(BOXES))
    contact_sheet([OUT / f"{s}.webp" for s in BOXES])


if __name__ == "__main__":
    main()
