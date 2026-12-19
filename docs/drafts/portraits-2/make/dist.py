# How alike two looks read at 64 px, from the features that survive at that size. Lists the closest pairs.
import json, sys, itertools
REPO = __import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__), '../../../..'))
ex = json.load(open(f'{REPO}/ui/art/carthage-looks.json'))['people'] + [p for p in json.load(open(f'{REPO}/docs/drafts/portraits/looks-new.json'))['people'] if p['id'] == 'magonSon']
for p in ex: p['_old'] = True
tone = {'black': 0, 'brown': 0.15, 'auburn': 0.45, 'grey': 1.3, 'white': 2}
fam = {'cream': 'L', 's4': 'L', 's3': 'L', 'sand': 'L', 'gold': 'Y', 'ochre': 'Y', 'g4': 'Y', 'terracotta': 'R', 'red': 'R', 'blood': 'R',
       'sea': 'B', 'seaLight': 'B', 'greek': 'B', 'olive': 'G', 'purpleLight': 'P', 'punic': 'P'}
beardv = {'none': 0, 'short': 1, 'full': 1.6, 'long': 2.2}
def d(a, b):
    if a['sex'] != b['sex']: return 9
    x = 0
    ha, hb = a['head'], b['head']
    if ha != hb: x += 0.5 if {ha, hb} == {'band', 'none'} else 1.4
    elif ha != 'none' and a.get('headCol') != b.get('headCol'): x += 0.25
    if ha == hb == 'helmet' and a.get('crest') != b.get('crest'): x += 0.2
    x += min(1.2, abs(tone[a['hairCol']] - tone[b['hairCol']]) * 0.7)
    if a['sex'] == 'm': x += abs(beardv[a['beard']] - beardv[b['beard']]) * 0.45 + (0.5 if (a['beard'] == 'none') != (b['beard'] == 'none') else 0)
    sa, sb = a['hair'], b['hair']
    if sa != sb: x += 0.6 if 'long' in (sa, sb) else 0.2 if {sa, sb} == {'bald', 'receding'} else 0.4
    ca, cb = a['clothes'], b['clothes']
    if ca != cb: x += 0.7 if fam.get(ca) != fam.get(cb) else 0.25
    if a['skin'] != b['skin']: x += 1.0 if 'deep' in (a['skin'], b['skin']) else 0.3
    if (a['age'] == 'young') != (b['age'] == 'young'): x += 0.3
    if a['field'] != b['field']: x += 1.0
    return round(x, 2)
def report(path):
    L = json.load(open(path))['people']
    grp = lambda p: 'carthage' if '-' not in p['id'] else p['id'].split('-')[0]
    allp = L + ex
    rows = []
    for a, b in itertools.combinations(allp, 2):
        if a.get('_old') and b.get('_old'): continue
        same = grp(a) == grp(b) or a['name'].split(' ')[0] == b['name'].split(' ')[0]
        rows.append((d(a, b), same, a['id'], b['id']))
    rows.sort()
    print('closest pairs in the same group or with the same name (want >= 1.6):')
    for r in [r for r in rows if r[1]][:15]: print('  ', r)
    print('closest pairs anywhere (want >= 1.0):')
    for r in rows[:12]: print('  ', r)

if __name__ == '__main__':
    report(sys.argv[1])
