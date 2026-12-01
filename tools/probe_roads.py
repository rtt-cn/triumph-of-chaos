"""Measure local color contrast of pale road strokes between nearby spaces."""
import csv,math
from pathlib import Path
import numpy as np
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
MAP=np.asarray(Image.open(ROOT/'assets/maps/ToCv2 Map Reduced v3.jpg').convert('RGB'))
ZONES=list(csv.DictReader((ROOT/'csv/spaces.csv').open(encoding='utf-8-sig',newline='')))
BY_NUMBER={z['printed_number']:z for z in ZONES if z['printed_number']}


def road_score(a,b):
    x1,y1,x2,y2=[float(v) for v in (a['x'],a['y'],b['x'],b['y'])]
    dx,dy=x2-x1,y2-y1;length=math.hypot(dx,dy)
    if not 95<length<570:return None
    ux,uy=dx/length,dy/length
    t=np.arange(50,length-50,3)
    if not len(t):return None
    def mask(shift):
        xx=np.rint(x1+t*ux-shift*uy).astype(int)
        yy=np.rint(y1+t*uy+shift*ux).astype(int)
        rgb=MAP[yy,xx].astype(np.int16)
        return (rgb[:,0]>195)&(rgb[:,1]>180)&(rgb[:,2]>145)&(rgb[:,0]>rgb[:,2]+8)
    measures=[]
    for shift in range(-24,25,3):
        core=np.stack([mask(shift+s) for s in [-3,0,3]]).any(axis=0)
        flanks=np.stack([mask(shift+s) for s in [-19,-16,16,19]]).mean(axis=0)
        contrast=float((core-flanks).mean())
        coverage=float(core.mean())
        # continuous paint is more compelling than occasional background flecks
        measures.append((contrast,coverage,shift))
    return length,max(measures)


if __name__=='__main__':
    for a,b in [('805','806'),('803','804'),('703','122'),('701','704'),('705','704'),('705','706'),('701','710'),('724','725'),('711','712'),('715','714')]:
        if a in BY_NUMBER and b in BY_NUMBER:print(a,b,road_score(BY_NUMBER[a],BY_NUMBER[b]))
    rows=[]
    for i,a in enumerate(ZONES):
        for b in ZONES[i+1:]:
            v=road_score(a,b)
            if v and v[1][0]>.18:
                rows.append(dict(a=a['id'],b=b['id'],a_name=a['vassal_name'],b_name=b['vassal_name'],distance=round(v[0]),contrast=round(v[1][0],3),coverage=round(v[1][1],3),shift=v[1][2]))
    with (ROOT/'data/map-review/road_candidates.csv').open('w',encoding='utf8',newline='') as f:
        writer=csv.DictWriter(f,rows[0].keys());writer.writeheader();writer.writerows(sorted(rows,key=lambda r:-r['contrast']))
    print('candidates',len(rows))
