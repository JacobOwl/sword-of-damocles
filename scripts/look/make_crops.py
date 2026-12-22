"""Where each head sits in its picture, and the dyed cloth behind it, so that a small tile is filled by the face. Writes ui/look/art/men/tiles.json."""
import glob, json, os
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../ui/look/art/men')
# muted ancient dyes; none is the red of danger
DYE = dict(indigo='#3b4c63', woad='#64777f', olive='#64653f', saffron='#a0763a', murex='#61404f', walnut='#64482f', linen='#ab9a78', sea='#3b5c53')
CLOTH = dict(aristus='walnut', leptines='indigo', dexippus='olive', magius='murex', theodorus='sea', philistus='saffron', andron='walnut', arcesilaus='linen', eucles='olive', damon='sea', thearides='indigo', argeius='linen', bodostor='murex',
             hipparinus='murex', exaenetus='sea', philoxenus='indigo', archylus='linen', crinippus='woad', antisthenes='olive', timocrates='linen', polyxenus='saffron', zoippus='woad', pharacidas='linen', heloris='olive', telines='murex',
             aristotle='indigo', menes='sea', telesides='walnut', biton='linen', marsyas='saffron')
out = {}
for f in sorted(glob.glob(f'{D}/*.webp')):
    a = np.array(Image.open(f).convert('RGBA'))[..., 3] > 110; i = os.path.basename(f)[:-5]; n = len(a)
    rows = np.where(a.sum(1) > 6)[0]; top, bot = rows[0], rows[-1]; w = a.sum(1); near = slice(top, top + int(n * .45))
    wide = np.percentile(w[near], 80); cols = np.where(a[near].sum(0) > 25)[0]; cx = (cols[0] + cols[-1]) / 2
    tall = min(max(wide * 1.42, n * .5), bot - top); z = min(n * .98 / tall, n * 1.0 / wide)
    out[i] = dict(z=round(float(z), 2), x=round(float((n / 2 - cx) / n * 100), 1), y=round(float((n / 2 - top - tall / 2) / n * 100), 1), **({'cloth': DYE[CLOTH[i]]} if i in CLOTH else {}))
json.dump(out, open(f'{D}/tiles.json', 'w'), indent=0, sort_keys=True)
