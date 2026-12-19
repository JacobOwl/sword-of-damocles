# Contact sheets: every new face grouped by sheet and town, Carthage's existing five beside the new Carthaginians.
import json, sys, os
from PIL import Image, ImageDraw, ImageFont
looks = json.load(open(sys.argv[1])); src = sys.argv[2]; out = sys.argv[3]; size = int(sys.argv[4])
REPO = __import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__), '../../../..'))
existing = {p['id']: p for p in json.load(open(f'{REPO}/ui/art/carthage-looks.json'))['people']}
draft = {p['id']: p for p in json.load(open(f'{REPO}/docs/drafts/portraits/looks-new.json'))['people']}
groups = [('Carthage: the five faces it already has', [('himilcon', 'ui'), ('magon', 'ui'), ('hanno', 'ui'), ('bomilcar', 'ui'), ('magonSon', 'draft')])]
order = []
for p in looks['people']:
    g = 'Carthage: new faces' if '-' not in p['id'] else p['id'].split('-')[0].capitalize()
    if not order or order[-1][0] != g: order.append((g, []))
    order[-1][1].append((p['id'], 'new'))
groups += order
names = {p['id']: p['name'] for p in looks['people']}
names.update({k: v['name'] for k, v in existing.items()}); names['magonSon'] = "Magon's son"
def img(i, where):
    if where == 'ui': path = f'{REPO}/ui/art/portraits/{i}.webp'
    elif where == 'draft': path = f'{REPO}/docs/drafts/portraits/{i}.webp'
    else: path = f'{src}/{i}.webp'
    im = Image.open(path).convert('RGBA')
    return im if im.size[0] == size else im.resize((size, size), Image.LANCZOS)
cols = 8 if size >= 128 else 13
pad = max(6, size // 12); lab = 34 if size >= 128 else 0; head = 40 if size >= 128 else 22
fs = ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf', 15 if size >= 128 else 11)
fh = ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf', 22 if size >= 128 else 13)
cw, ch = size + pad, size + lab + pad
H = pad
for g, items in groups: H += head + ((len(items) + cols - 1) // cols) * ch
W = pad + cols * cw
sheet = Image.new('RGBA', (W, H), (239, 228, 200, 255)); d = ImageDraw.Draw(sheet)
y = pad
def short(n):
    n = n.replace(' son of ', ', son of ').replace(' daughter of ', ', daughter of ')
    return n
for g, items in groups:
    d.text((pad, y + 8), g, font=fh, fill=(43, 29, 18)); y += head
    for k, (i, where) in enumerate(items):
        x = pad + (k % cols) * cw; yy = y + (k // cols) * ch
        sheet.alpha_composite(img(i, where), (x, yy))
        if lab:
            nm = names[i]; parts = nm.split(' son of ') if ' son of ' in nm else nm.split(' daughter of ') if ' daughter of ' in nm else [nm]
            l1 = parts[0]; l2 = ('son of ' if ' son of ' in nm else 'daughter of ') + parts[1] if len(parts) > 1 else ''
            for j, t in enumerate([l1, l2]):
                if not t: continue
                while d.textlength(t, font=fs) > size and len(t) > 4: t = t[:-2] + '…'
                d.text((x + size / 2, yy + size + 2 + j * 16), t, font=fs, fill=(43, 29, 18), anchor='ma')
    y += ((len(items) + cols - 1) // cols) * ch
sheet.convert("RGB").quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(out, optimize=True)
print(out, sheet.size)
