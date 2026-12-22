"""Photographs of real coins, cut out and brought to one light, for the map and the end of a reign.
The sources and licences are in ui/look/art/coin-credits.json. The untouched photos are kept in .cache/coins and fetched again if they are missing.
Run: python3 scripts/look/coin_photos.py [name ...]
Before the game is ever sold: --free puts in the versions that are free for any use (ui/look/art/coins-free)."""
import json, os, shutil, sys, urllib.request
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
SRC, OUT, N = f'{ROOT}/.cache/coins', f'{ROOT}/ui/look/art/coins', 720
CREDITS = json.load(open(f'{ROOT}/ui/look/art/coin-credits.json'))['coins']
# where the coin lies in its photo, as shares of the photo's width: middle x, middle y, half width, half height, tilt
AT = {'town-leontini': (.506, .458, .247, .238, 0), 'town-catana': (.483, .487, .375, .378, 0), 'town-messana': (.7605, .273, .162, .162, 0), 'town-gela': (.500, .490, .355, .350, 0),
      'town-acragas': (.500, .488, .362, .336, 0), 'town-motya': (.2225, .253, .156, .175, 0), 'town-panormus': (.500, .492, .316, .310, 0),
      'dolphins': (.494, .496, .252, .246, 0), 'gorgon': (.484, .490, .262, .246, 0), 'helmet': (.510, .485, .260, .260, 0), 'grain': (.493, .503, .390, .390, 0)}
GOLD = {'gorgon', 'helmet'}
def load(k):
    f = f'{SRC}/{CREDITS[k]["file"]}'
    if not os.path.exists(f):
        os.makedirs(SRC, exist_ok=True)
        open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(CREDITS[k]['image'], headers={'User-Agent': 'coin-photo-search/1.0'}), timeout=60).read())
    return cv2.imread(f)
def cut(k):
    im = load(k); W = im.shape[1]; x, y, rx, ry, a = AT[k]; x, y, rx, ry = [v * W for v in (x, y, rx, ry)]
    side = 2 * max(rx, ry) * 1.16; M = np.float32([[N / side, 0, N / 2 - x * N / side], [0, N / side, N / 2 - y * N / side]])
    c = cv2.warpAffine(im, M, (N, N), flags=cv2.INTER_AREA if side > N else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT); q = N / side
    m = np.full((N, N), cv2.GC_BGD, np.uint8); e = lambda s, v: cv2.ellipse(m, (N // 2, N // 2), (int(rx * q * s), int(ry * q * s)), a, 0, 360, int(v), -1)
    e(1.10, cv2.GC_PR_BGD); e(1.0, cv2.GC_PR_FGD); e(.86, cv2.GC_FGD)
    cv2.grabCut(cv2.GaussianBlur(c, (0, 0), 2), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    s = ((m == 1) | (m == 3)).astype(np.uint8); l, n = ndi.label(s); s = (l == 1 + int(np.argmax(ndi.sum(s, l, range(1, n + 1))))).astype(np.uint8); s = ndi.binary_fill_holes(s).astype(np.uint8)
    s = cv2.morphologyEx(s, cv2.MORPH_OPEN, cv2.getStructuringElement(2, (91, 91)))   # the museum's pins go
    s = (cv2.GaussianBlur(s.astype(np.float32), (0, 0), 7) > .5).astype(np.uint8); s = cv2.erode(s, np.ones((5, 5), np.uint8))
    return c.astype(np.float32) / 255, s
def light(k):
    c, s = cut(k); on = s > 0; L = c @ np.float32([.114, .587, .299])
    big = lambda v, r: cv2.GaussianBlur(np.where(on, v, 0).astype(np.float32), (0, 0), r) / np.maximum(cv2.GaussianBlur(s.astype(np.float32), (0, 0), r), .02)
    L = L / np.maximum(big(L, 130), .05); lo, md, hi = np.percentile(L[on], [.4, 50, 99.6])   # even out the room's light, keep the coin's
    v = np.clip((L - lo) / (hi - lo), 0, 1); v = v ** (np.log(.42) / np.log(max(.05, (md - lo) / (hi - lo))))
    v = v + (v - big(v, 26)) * .22; v = np.clip(v, 0, 1.1)
    yy, xx = np.mgrid[0:N, 0:N] / N - .5; v = v * (1.03 - .34 * (xx + yy) * .8)               # one lamp, upper left
    d = cv2.distanceTransform(s, cv2.DIST_L2, 5); v = v * (.62 + .38 * np.clip(d / 16, 0, 1))
    stops = np.float32([[.075, .065, .055], [.37, .35, .325], [.73, .71, .675], [1, .985, .95]]) if k not in GOLD else np.float32([[.10, .05, .015], [.53, .36, .12], [.91, .72, .33], [1, .95, .72]])
    t = np.clip(v, 0, 1) * 3; i = np.clip(t.astype(int), 0, 2); f = (t - i)[..., None]; rgb = stops[i] * (1 - f) + stops[i + 1] * f
    a = cv2.GaussianBlur(s.astype(np.float32), (0, 0), 1.2); out = (np.clip(np.dstack([rgb, a]), 0, 1) * 255 + .5).astype(np.uint8)
    ys, xs = np.where(s); r = max(xs.max() - xs.min(), ys.max() - ys.min()) / 2 + 6; cx, cy = (xs.max() + xs.min()) / 2, (ys.max() + ys.min()) / 2
    return Image.fromarray(out, 'RGBA').transform((420, 420), Image.AFFINE, (2 * r / 420, 0, cx - r, 0, 2 * r / 420, cy - r), Image.BICUBIC)
if __name__ == '__main__':
    if '--free' in sys.argv:
        for f in os.listdir(f'{ROOT}/ui/look/art/coins-free'): shutil.copy(f'{ROOT}/ui/look/art/coins-free/{f}', OUT)
        sys.exit()
    for k in sys.argv[1:] or AT: light(k).save(f'{OUT}/{k}.webp', quality=88, method=5)
