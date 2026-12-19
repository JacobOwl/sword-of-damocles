import json, itertools, numpy as np, sys
from PIL import Image
L=json.load(open(sys.argv[1]))['people']; D=sys.argv[2]
R=__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__), '../../../..'))
items=[(p['id'],f'{D}/{p["id"]}.webp') for p in L]+[(i,f'{R}/ui/art/portraits/{i}.webp') for i in ['himilcon','magon','hanno','bomilcar']]+[('magonSon',f'{R}/docs/drafts/portraits/magonSon.webp')]
V={i:np.asarray(Image.open(f).convert('RGB').resize((64,64),Image.LANCZOS).resize((16,16),Image.BOX),dtype=float) for i,f in items}
grp=lambda i:'carthage' if '-' not in i else i.split('-')[0]
rows=sorted((np.abs(V[a]-V[b]).mean(),a,b) for a,b in itertools.combinations(V,2) if grp(a)==grp(b))
print('closest in-group pairs by picture at 64 px:'); [print(' ',round(r[0],1),r[1],r[2]) for r in rows[:8]]
