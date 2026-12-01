"""Normalize all module location labels and publish image terrain proposals."""
import csv
import re
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
SPACE_PATH=ROOT/'csv/spaces.csv'
spaces=list(csv.DictReader(SPACE_PATH.open(encoding='utf-8-sig',newline='')))
terrain={r['id']:r for r in csv.DictReader((ROOT/'data/map-review/terrain_candidates.csv').open(encoding='utf8',newline=''))}
kind_alias={'space':'space','sapce':'space','box':'box','bpx':'box','region':'region'}
regions=[]
for z in spaces:
    parsed=re.match(r'^(?:Space|Sapce|Box|Bpx|Region)\s+(?:(\d+)\s+)?(.+)$',z['vassal_name'])
    if not parsed: raise ValueError(z['vassal_name'])
    z['name']=parsed.group(2)
    z['kind']=kind_alias[z['kind']]
    if z['name']=='Uryupinsk' and not z['printed_number']:
        z['printed_number']='333'  # printed face visible in rail_low_02, row 26
        z['review_status']='module_name;map_printed_number;geometry'
    else:
        z['review_status']='module_name;geometry'
    proposal=terrain.get(z['id'])
    cat=proposal['terrain_candidate'] if proposal and float(proposal['circle_score'])>=.55 else ''
    col=int(float(z['x'])//1700)+1
    row=int(float(z['y'])//1350)+1
    regions.append({
        'id':z['id'],'printed_number':z['printed_number'],'name':z['name'],'kind':z['kind'],
        'x':z['x'],'y':z['y'],'terrain_candidate':cat,
        'terrain_status':'image_candidate' if cat else 'unresolved',
        'circle_x':proposal['circle_x'] if proposal else '',
        'circle_y':proposal['circle_y'] if proposal else '',
        'circle_score':proposal['circle_score'] if proposal else '',
        'source_tile':f'data/map-review/tile_{row}_{col}.png',
        'source_vassal':z['source'],
    })
with SPACE_PATH.open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.DictWriter(f,spaces[0].keys());w.writeheader();w.writerows(spaces)
with (ROOT/'csv/map_regions.csv').open('w',encoding='utf8',newline='') as f:
    w=csv.DictWriter(f,regions[0].keys());w.writeheader();w.writerows(regions)
print('Labeled',len(regions),'regions; terrain proposals',sum(r['terrain_status']=='image_candidate' for r in regions))
