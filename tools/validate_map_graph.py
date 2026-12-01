"""Check the asserted map graph and its visual provenance."""
import csv
from collections import Counter, defaultdict
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]

def read(path, encoding='utf-8-sig'):
    with (ROOT/path).open(encoding=encoding,newline='') as f:return list(csv.DictReader(f))

spaces=read('csv/spaces.csv')
regions=read('csv/map_regions.csv','utf8')
edges=read('csv/edges.csv')
ids={r['id'] for r in spaces}
assert len(spaces)==len(ids)==len(regions)==308
assert {r['id'] for r in regions}==ids
assert Counter(r['kind'] for r in spaces)=={'space':272,'box':34,'region':2}
assert all(r['name'] and (ROOT/r['zone_crop']).is_file() and (ROOT/r['source_tile']).is_file() for r in regions)
assert all(r['name'] for r in spaces)
seen=set();adj=defaultdict(set)
for e in edges:
    a,b=e['a'],e['b']
    assert a in ids and b in ids and a!=b
    assert a<b and (a,b) not in seen
    assert e['type'] in {'rail','road1','road2','special_arrow'}
    assert e['review_status']=='confirmed_visual'
    assert (ROOT/e['source_crop']).is_file()
    seen.add((a,b));adj[a].add(b);adj[b].add(a)
print('Regions:',len(regions),'confirmed edges:',len(edges),'route types:',dict(Counter(e['type'] for e in edges)))
print('Regions with >=1 confirmed edge:',len(adj),'without:',len(ids)-len(adj))
