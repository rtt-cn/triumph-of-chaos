"""Locate ordinary printed circles and classify terrain from their fill colors."""
import csv
import json
import math
from pathlib import Path
import numpy as np
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
MAP=np.asarray(Image.open(ROOT/'assets/maps/ToCv2 Map Reduced v3.jpg').convert('RGB'))
ZONES=list(csv.DictReader((ROOT/'csv/spaces.csv').open(encoding='utf-8-sig',newline='')))
H,W=MAP.shape[:2]


def locate(z):
    cx,cy=round(float(z['x'])),round(float(z['y']))
    xs=np.arange(max(55,cx-100),min(W-55,cx+101),3)
    ys=np.arange(max(55,cy-100),min(H-55,cy+101),3)
    if not len(xs) or not len(ys): return None
    xx,yy=np.meshgrid(xs,ys)
    polygon=json.loads(z['polygon'])
    inside_polygon=np.zeros(xx.shape,dtype=bool)
    for (x1,y1),(x2,y2) in zip(polygon,polygon[1:]+polygon[:1]):
        inside_polygon ^= ((y1>yy)!=(y2>yy)) & (xx < (x2-x1)*(yy-y1)/(y2-y1+1e-9)+x1)
    best=None
    for radius in [37,40,43,46,49]:
        score=np.zeros(xx.shape,dtype=np.float32)
        for angle in np.arange(0,2*math.pi,math.pi/12):
            px=np.rint(xx+radius*math.cos(angle)).astype(int)
            py=np.rint(yy+radius*math.sin(angle)).astype(int)
            rgb=MAP[py,px].astype(np.int16)
            dark=(rgb.max(axis=2)<120).astype(np.float32)
            score+=dark
        # ordinary spaces have a bright face with a dark border
        # Sample the uncluttered lower half of the disc, away from its number.
        face=np.median(np.stack([MAP[yy+dy,xx+dx] for dx,dy in [(-14,14),(0,15),(14,14),(-10,24),(10,24)]]),axis=0)
        archetypes=np.array([[250,235,204],[173,208,133],[182,225,230],[175,216,238],[239,218,177]],dtype=float)
        distance=np.min(np.linalg.norm(archetypes[:,None,None,:]-face[None,:,:,:],axis=3),axis=0)
        palette=np.clip(1-distance/60,0,1)
        displacement=np.hypot(xx-cx,yy-cy)
        score=score/24+0.28*palette-0.002*displacement
        score[~inside_polygon]=-1
        at=np.unravel_index(score.argmax(),score.shape)
        candidate=(float(score[at]),int(xx[at]),int(yy[at]),radius)
        if best is None or candidate[0]>best[0]: best=candidate
    return best


def terrain(x,y):
    # Exclude printed number at the top and the border; sample the bottom interior.
    points=[]
    for dy in [12,18,24]:
        for dx in [-18,-10,0,10,18]:
            points.append(MAP[y+dy,x+dx])
    rgb=np.median(np.asarray(points),axis=0)
    r,g,b=rgb
    if b>r+13 and b>g+2: return 'swamp',rgb
    if g>r+10 and g>b+13: return 'forest',rgb
    if r>g+5 and g>b+10 and r>210: return 'clear_or_desert',rgb
    if b>r and r>120: return 'mountain_or_swamp',rgb
    return 'unknown',rgb


if __name__=='__main__':
    out=[]
    for z in ZONES:
        if z['kind'] not in ('space','sapce'):continue
        result=locate(z)
        if result:
            score,x,y,radius=result
            cat,rgb=terrain(x,y)
            out.append((z['id'],z['vassal_name'],round(score,3),x,y,radius,cat,*(int(v) for v in rgb)))
    with (ROOT/'data/map-review/terrain_candidates.csv').open('w',encoding='utf-8',newline='') as f:
        w=csv.writer(f);w.writerow(['id','name','circle_score','circle_x','circle_y','radius','terrain_candidate','r','g','b']);w.writerows(out)
    for v in out[:45]:print(*v)
