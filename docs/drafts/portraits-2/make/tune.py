# Picks the free features (tune.py) so that faces in the same town, in Carthage, or sharing a name differ most at 64 px.
import json, sys, random, itertools, copy
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from dist import d as dist   # same scoring as the report
import design2
looks = json.load(open(sys.argv[1])); out = sys.argv[2]
P = looks['people']
REPO = __import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__), '../../../..'))
fixed = json.load(open(f'{REPO}/ui/art/carthage-looks.json'))['people'] + [p for p in json.load(open(f'{REPO}/docs/drafts/portraits/looks-new.json'))['people'] if p['id'] == 'magonSon']
town = json.load(open(f'{REPO}/docs/drafts/town-casts.json'))['people']
group_of = {p['id']: p['group'] for p in town}
for p in P:
    lock, _, _ = design2.L[p['id']]
    p.update(lock)
init = copy.deepcopy(P)
def grp(p): return 'carthage' if '-' not in p['id'] else p['id'].split('-')[0]
def given(p): return p['name'].replace('the ', '').split(' ')[0]
CL = {'P': ['cream', 's4', 's3', 'sand', 'gold', 'ochre', 'terracotta', 'seaLight', 'greek', 'olive'],
      'G': ['cream', 's4', 's3', 'sand', 'gold', 'ochre', 'red', 'terracotta', 'seaLight', 'greek', 'olive']}
HC = {'band': ['cream', 'gold', 's3', 'seaLight', 'ochre', 'sand', 'red', 'terracotta', 'olive', 'greek'],
      'pilos': ['ochre', 'sand', 's2', 's3', 'terracotta', 'olive', 'cream'],
      'wreath': ['olive', 'gold', 'ochre'], 'veil': ['cream', 'sand', 's3', 'seaLight', 'ochre', 'terracotta', 'greek'],
      'sakkos': ['gold', 'ochre', 'seaLight', 'terracotta', 's3', 'cream'], 'helmet': ['b3'], 'none': ['olive']}
CREST = ['red', 'cream', 'gold', 's4', 'seaLight', 'terracotta', 'greek', 'ochre', 'sand']
def domains(p):
    lock = design2.L[p['id']][0]
    punic = p['field'] == 'punic' and group_of.get(p['id'], 'punic') in ('punic', 'libyan')
    greek = not punic and p['skin'] != 'deep' and group_of.get(p['id']) != 'libyan'
    D = {}
    if p['age'] == 'young': hc = ['black', 'brown']
    elif p['age'] == 'grown': hc = ['black', 'brown', 'grey']
    else: hc = ['grey', 'white']
    if p['field'] != 'punic': hc = [h for h in hc if h != 'brown']  # brown hair vanishes into the bronze field at 64 px
    D['hairCol'] = hc
    if p['sex'] == 'm':
        D['hair'] = ['curls', 'long'] if p['age'] == 'young' else ['curls', 'long', 'receding', 'bald']
        if p['id'] == 'catana-magius': D['beard'] = ['none', 'short']
        else: D['beard'] = ['none', 'short'] if p['age'] == 'young' else ['short', 'full', 'long']
    if greek and p['id'] not in ('naxos-sikelheadman',): D['skin'] = ['olive', 'fair']
    D['clothes'] = CL['P' if p['field'] == 'punic' else 'G']
    D['headCol'] = HC[p['head']]
    if p['head'] == 'helmet': D['crest'] = CREST
    return {k: v for k, v in D.items() if k not in lock}
allp = P + fixed
def target(a, b):
    same = grp(a) == grp(b) or given(a) == given(b)
    return 2.1 if same else 1.25
pairs = [(a, b, target(a, b)) for a, b in itertools.combinations(allp, 2) if not (a in fixed and b in fixed)]
by = {id(p): [] for p in allp}
for t in pairs: by[id(t[0])].append(t); by[id(t[1])].append(t)
def cost_of(p):
    c = sum(max(0, T - dist(a, b)) ** 2 for a, b, T in by[id(p)])
    c += 0.03 * sum(1 for k in ('hairCol', 'hair', 'beard', 'clothes', 'headCol', 'crest', 'skin') if p.get(k) != init[P.index(p)].get(k))
    # fair skin only now and then, as in the census (8%)
    c += 0.15 if p.get('skin') == 'fair' else 0
    return c
def total(): return sum(max(0, T - dist(a, b)) ** 2 for a, b, T in pairs)
rnd = random.Random(7)
print('start', round(total(), 2))
for it in range(40):
    changed = 0
    order = P[:]; rnd.shuffle(order)
    for p in order:
        for k, vals in domains(p).items():
            best, bv = (cost_of(p), p.get(k)) if p.get(k) in vals else (float('inf'), p.get(k))
            for v in vals:
                old = p.get(k); p[k] = v
                c = cost_of(p)
                if c < best - 1e-9: best, bv = c, v
                p[k] = old
            if bv != p.get(k): p[k] = bv; changed += 1
    if not changed: break
print('end', round(total(), 2), 'passes', it + 1)
json.dump(looks, open(out, 'w'), ensure_ascii=False, indent=1)
