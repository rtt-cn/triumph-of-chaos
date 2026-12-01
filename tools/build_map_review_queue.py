"""List zones with no confirmed incident route, without inferring any edge."""
import csv
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
with (ROOT/'csv/map_regions.csv').open(encoding='utf8',newline='') as f:regions=list(csv.DictReader(f))
with (ROOT/'csv/edges.csv').open(encoding='utf-8-sig',newline='') as f:edges=list(csv.DictReader(f))
covered={v for e in edges for v in (e['a'],e['b'])}
rows=[{'id':r['id'],'printed_number':r['printed_number'],'name':r['name'],'kind':r['kind'],'zone_crop':r['zone_crop'],'reason':'no_confirmed_incident_edge'} for r in regions if r['id'] not in covered]
with (ROOT/'csv/map_unresolved_zones.csv').open('w',encoding='utf8',newline='') as f:
    w=csv.DictWriter(f,rows[0].keys());w.writeheader();w.writerows(rows)
print(len(rows),'zones to inspect further')
