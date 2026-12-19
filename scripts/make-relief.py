"""Makes the island map's shaded relief, ui/art/relief.json (a JPEG as a data URL, plus its source line).

Thread 56 (2026-12-18), Jacob: "Build it" (docs/look/2026-12-18-look-better.md, Mockup A).
Elevation: AWS Terrain Tiles, Terrarium format, zoom 9 (SRTM and other public data, credited in the JSON).
The tiles are fetched once into .cache/terrain/ (git-ignored); after that the script runs offline.
Safe to rerun: same tiles in, same bytes out (the paper grain uses a fixed seed).

Run: python3 scripts/make-relief.py   (needs numpy, scipy and Pillow)

The frame matches ui/components/island-art.ts: x = LEFT + (lon - box.w) * cos(37.5) * K, y = (box.n - lat) * K.
Only the land is used: the game clips the picture to the Natural Earth coast it already draws.
"""
import base64, io, json, math, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, ".cache", "terrain")
OUT = os.path.join(ROOT, "ui", "art", "relief.json")
box = json.load(open(os.path.join(ROOT, "ui", "art", "sicily.json")))["box"]
K, LEFT, SCALE = 260, 70, 2
COS = math.cos(math.radians(37.5))
W = round((box["e"] - box["w"]) * COS * K) + LEFT
H = round((box["n"] - box["s"]) * K)
Z = 9
URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"


def tile_xy(lon, lat):
    r = math.radians(lat)
    n = 2 ** Z
    return (lon + 180) / 360 * n, (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * n


lon0 = box["w"] - LEFT / (COS * K)
lon1, lat0, lat1 = box["e"], box["n"], box["s"]
tx0, ty0 = tile_xy(lon0, lat0)
tx1, ty1 = tile_xy(lon1, lat1)
xs, ys = range(int(tx0), int(tx1) + 1), range(int(ty0), int(ty1) + 1)

os.makedirs(CACHE, exist_ok=True)
mosaic = np.zeros((len(ys) * 256, len(xs) * 256), np.float32)
for i, x in enumerate(xs):
    for j, y in enumerate(ys):
        f = os.path.join(CACHE, f"{Z}_{x}_{y}.png")
        if not os.path.exists(f):
            subprocess.run(["curl", "-sf", "-o", f, URL.format(z=Z, x=x, y=y)], check=True)
        a = np.asarray(Image.open(f).convert("RGB")).astype(np.float32)
        mosaic[j * 256:(j + 1) * 256, i * 256:(i + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

# Resample into the map's frame (plate carree scaled by cos 37.5, as the game draws).
ow, oh = W * SCALE, H * SCALE
px = (np.arange(ow) + .5) / SCALE
py = (np.arange(oh) + .5) / SCALE
lon = lon0 + px / (COS * K)
lat = lat0 - py / K
tx = ((lon + 180) / 360 * 2 ** Z - xs[0]) * 256
r = np.radians(lat)
ty = ((1 - np.log(np.tan(r) + 1 / np.cos(r)) / np.pi) / 2 * 2 ** Z - ys[0]) * 256
TX, TY = np.meshgrid(tx, ty)
E = ndimage.map_coordinates(mosaic, [TY - .5, TX - .5], order=1, mode="nearest")

# Hillshade: light from the upper left, as the rest of the page.
m_per_px = 111320 / (K * SCALE)  # metres per pixel, north-south
gy, gx = np.gradient(ndimage.gaussian_filter(E, .7), m_per_px)
slope = np.arctan(2.0 * np.hypot(gx, gy))
aspect = np.arctan2(-gx, gy)
az, alt = math.radians(315), math.radians(42)
hs = np.clip(np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(az - aspect), 0, 1)
flat = math.sin(alt)

# Colours: the map's land (#e2d1a4) in the lowlands, a warmer ochre high up; shade around it.
low = np.array([226, 209, 164], np.float32)
high = np.array([206, 178, 128], np.float32)
e = np.clip(E / 1600, 0, 1)[..., None] ** .8
base = low * (1 - e) + high * e
shade = (hs / flat)[..., None]
img = base * (.62 + .38 * shade)
img = np.where(shade > 1, base + (255 - base) * (shade - 1) * .5, img)
rng = np.random.default_rng(56)
img += ndimage.gaussian_filter(rng.normal(0, 1, (oh, ow)), 1.1)[..., None] * 4
img[E <= 0] = low  # the sea floor: flat (the game clips to the coast anyway, and flat compresses well)
img = np.clip(img, 0, 255).astype(np.uint8)

buf = io.BytesIO()
Image.fromarray(img).save(buf, "JPEG", quality=80, optimize=False, progressive=False)
data = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
out = {
    "source": "Shaded from AWS Terrain Tiles (Terrarium, zoom 9): SRTM and other public elevation data, via Mapzen. Today's land: a drawing aid, not evidence.",
    "credit": "Elevation: AWS Terrain Tiles (SRTM, public domain; Mapzen)",
    "w": W, "h": H, "scale": SCALE,
    "href": data,
}
with open(OUT, "w") as fh:
    json.dump(out, fh, indent=1)
    fh.write("\n")
print(f"Wrote {os.path.relpath(OUT, ROOT)}: {ow}x{oh}, {len(buf.getvalue()) // 1024} KB")
