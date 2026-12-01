"""Export only routes manually verified on full-resolution corridor sheets.

The ordinal exclusions refer to the generated cohort sheets. They record
visual review decisions rather than turning a pixel score into an asserted
map edge. Candidate ordering is checked below before applying them.
"""
import csv
import hashlib
from pathlib import Path
from PIL import ImageDraw, ImageFont
from route_sheets import OUT, ZONES, crop
from manual_map_pairs import ROWS as MANUAL_ROWS, image_for

ROOT=Path(__file__).resolve().parents[1]
EVIDENCE=OUT/'confirmed'
EVIDENCE.mkdir(exist_ok=True)
FONT=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',18)

candidate_sources={
    'route_candidates.csv':'289feecf02b112954fcf2ca7b4062fa150f78f71d596eb0e96462bfadecff4bf',
    'road_candidates.csv':'2963983dbc53d75f4315d4959703d6ce87430e9608dd00cd4d03215d5335baaf',
}
for name,expected_hash in candidate_sources.items():
    actual_hash=hashlib.sha256((OUT/name).read_bytes()).hexdigest()
    assert actual_hash==expected_hash, f'{name} changed; review corridor-sheet ordinals again.'
rail_rows=list(csv.DictReader((OUT/'route_candidates.csv').open(encoding='utf8',newline='')))
road_rows=list(csv.DictReader((OUT/'road_candidates.csv').open(encoding='utf8',newline='')))
dark={(r['a'],r['b']):float(r['dark']) for r in rail_rows}
cohorts={
    'rail_high':[r for r in rail_rows if float(r['dark'])>=.9],
    'rail_mid':[r for r in rail_rows if .8<=float(r['dark'])<.9],
    'rail_low':[r for r in rail_rows if .7<=float(r['dark'])<.8],
    'rail_extra':[r for r in rail_rows if .6<=float(r['dark'])<.7],
    'road_high':[r for r in road_rows if dark.get((r['a'],r['b']),0)<.5 and float(r['contrast'])>.5],
    'road_mid':[r for r in road_rows if dark.get((r['a'],r['b']),0)<.5 and .4<=float(r['contrast'])<=.5],
    'road_extra':[r for r in road_rows if dark.get((r['a'],r['b']),0)<.5 and .35<=float(r['contrast'])<.4],
}
expected_cohort_lengths={'rail_high':121,'rail_mid':61,'rail_low':53,
                         'rail_extra':68,'road_high':47,'road_mid':79,
                         'road_extra':110}
assert {name:len(rows) for name,rows in cohorts.items()} == expected_cohort_lengths, \
    'Candidate ordering/count changed; regenerate sheets and review ordinals.'
# Third node in the pictured corridor, non-route graphics, or unresolved link.
reject={
    'rail_high':{31,53,82,83,89,90,92,93,99,100,101,103,108,109,112,113,119},
    'rail_mid':{1,3,5,13,16,17,19,21,22,24,26,27,32,33,34,39,40,42,44,50,51,56,57,60,61},
    'rail_low':{1,4,6,8,9,10,11,13,17,19,21,22,23,25,27,28,30,31,34,35,37,38,39,40,41,42,43,45,46,49,50,51,52,53},
    'rail_extra':set(range(1,69)) - {5,6,11,14,37,48,55,57,66,67,68},
    'road_high':{15,16,28,35,46},
    'road_mid':set(range(1,80)) - {5,8,10,13,14,15,16,18,20,22,24,25,28,29,33,34,35,36,38,39,42,43,44,45,49,50,51,52,53,55,56,57,58,59,64,65,66,71,72,73,74,76,77,78},
    'road_extra':set(range(1,111)) - {3,4,8,13,19,20,21,33,39,41,43,51,53,55,64,65,75,76,80,82,84,86,88,93,95,96,99,101,102,107,109},
}
# The corridor is real, but its legend type differs from the cohort label.
override={('rail_high',94):'road1',('road_high',40):'rail',
          ('rail_extra',66):'road1',
          ('rail_extra',67):'road1',('rail_extra',68):'road2',
          ('road_extra',96):'rail'}
road2={11,26,30,33,45}
road_mid_road2={8,13,14,15,18,24,33,35,38,50,51,64,66,71,73,76,77}
road_extra_road2={4,8,19,33,43,55,76,86,88,93,101}
edges={}
audit=[]
for cohort,rows in cohorts.items():
    for ordinal,row in enumerate(rows,1):
        a,b=row['a'],row['b']
        key=tuple(sorted((a,b)))
        if ordinal in reject[cohort]:
            audit.append((cohort,ordinal,a,b,'rejected'))
            continue
        road2_ordinals={'road_high':road2,'road_mid':road_mid_road2,'road_extra':road_extra_road2}
        typ=override.get((cohort,ordinal),'rail' if cohort.startswith('rail') else ('road2' if ordinal in road2_ordinals[cohort] else 'road1'))
        if key in edges:
            audit.append((cohort,ordinal,a,b,'duplicate'))
            continue
        photo=crop(a,b)
        banner=ImageDraw.Draw(photo)
        banner.rectangle((0,0,photo.width,25),fill='#fff9db')
        banner.text((6,2),f"{a} {row['a_name']}  -  {b} {row['b_name']}  [{typ}]",font=FONT,fill='#161616')
        filename=f'{a}_{b}.jpg'
        photo.save(EVIDENCE/filename,quality=94)
        edges[key]={
            'a':key[0],'b':key[1],'type':typ,
            'movement_conditions':'',
            'sr_allowed':'',
            'source_crop':f'data/map-review/confirmed/{filename}',
            'review_status':'confirmed_visual',
        }
        audit.append((cohort,ordinal,a,b,'accepted'))

# Additional direct routes checked on original-resolution isolated-zone images.
# Their screenshot ordinal is stable in manual_map_pairs.py.
manual_reject={10,12,26,30,32,52,53,55,63,67,72,76,79,80}
for ordinal,(typ,na,nb) in enumerate(MANUAL_ROWS,1):
    a,b=f'zone-{na:03d}',f'zone-{nb:03d}'
    key=tuple(sorted((a,b)))
    if ordinal in manual_reject:
        audit.append(('manual',ordinal,a,b,'rejected'))
        continue
    if key in edges:
        audit.append(('manual',ordinal,a,b,'duplicate'))
        continue
    photo=image_for(na,nb)
    filename=f'{key[0]}_{key[1]}.jpg'
    photo.save(EVIDENCE/filename,quality=94)
    condition=('Rule 13.42; special arrow, movement eligibility pending' if typ=='special_arrow' else '')
    edges[key]={
        'a':key[0],'b':key[1],'type':typ,
        'movement_conditions':condition,'sr_allowed':'',
        'source_crop':f'data/map-review/confirmed/{filename}',
        'review_status':'confirmed_visual',
    }
    audit.append(('manual',ordinal,a,b,'accepted'))

expected_evidence={f"{a}_{b}.jpg" for a,b in edges}
for stale in EVIDENCE.glob('*.jpg'):
    if stale.name not in expected_evidence:
        stale.unlink()

with (ROOT/'csv/edges.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.DictWriter(f,fieldnames=['a','b','type','movement_conditions','sr_allowed','source_crop','review_status'])
    w.writeheader();w.writerows(edges[k] for k in sorted(edges))
with (OUT/'route_review_audit.csv').open('w',encoding='utf8',newline='') as f:
    w=csv.writer(f);w.writerow(['cohort','sheet_ordinal','a','b','decision']);w.writerows(audit)
print('Confirmed',len(edges),'edges by type:',{t:sum(e['type']==t for e in edges.values()) for t in ['rail','road1','road2']})
