"""Produce review tiles and line-corridor candidates from the original ToC board."""
import csv
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
MAP_PATH = ROOT / 'assets/maps/ToCv2 Map Reduced v3.jpg'
OUT = ROOT / 'data/map-review'
OUT.mkdir(parents=True, exist_ok=True)
ZONES = list(csv.DictReader((ROOT / 'csv/spaces.csv').open(encoding='utf-8-sig', newline='')))
IMAGE = Image.open(MAP_PATH).convert('RGB')
PIXELS = np.asarray(IMAGE)
FONT = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 21)


def corridor(a, b):
    x1,y1,x2,y2=[float(v) for v in (a['x'],a['y'],b['x'],b['y'])]
    dx,dy=x2-x1,y2-y1
    length=math.hypot(dx,dy)
    if length<80 or length>560: return None
    ux,uy=dx/length,dy/length
    t=np.arange(38,length-38,4)
    if len(t)<3: return None
    scores=[]
    for shift in range(-24,25,3):
        xx=np.rint(x1+t*ux-shift*uy).astype(int)
        yy=np.rint(y1+t*uy+shift*ux).astype(int)
        valid=(xx>=0)&(yy>=0)&(xx<PIXELS.shape[1])&(yy<PIXELS.shape[0])
        if not valid.all(): continue
        rgb=PIXELS[yy,xx]
        dark=(rgb.max(axis=1)<86)
        cream=(rgb[:,0]>195)&(rgb[:,1]>180)&(rgb[:,2]>145)&(rgb[:,0]>rgb[:,2]+10)
        white=(rgb.min(axis=1)>195)&((rgb.max(axis=1)-rgb.min(axis=1))<45)
        scores.append((dark,cream,white))
    if not scores: return None
    measures=[]
    for k in range(3):
        layer=np.stack([x[k] for x in scores])
        # small positional deviations for curved routes
        measures.append(float(layer.any(axis=0).mean()))
    return length,*measures


def tiles():
    w,h=IMAGE.size
    tw,th=1700,1350
    for col in range(math.ceil(w/tw)):
        for row in range(math.ceil(h/th)):
            x0,y0=col*tw,row*th
            tile=IMAGE.crop((x0,y0,min(w,x0+tw),min(h,y0+th)))
            d=ImageDraw.Draw(tile)
            for z in ZONES:
                x,y=round(float(z['x']))-x0,round(float(z['y']))-y0
                if 0<=x<tile.width and 0<=y<tile.height:
                    label=z['id'].removeprefix('zone-')
                    d.rounded_rectangle((x-25,y-32,x+26,y-6),radius=4,fill='#ffffe0',outline='#8b0000',width=2)
                    d.text((x-21,y-31),label,font=FONT,fill='#870000')
            tile.save(OUT/f'tile_{row+1}_{col+1}.png')


def candidates():
    result=[]
    for i,a in enumerate(ZONES):
        for b in ZONES[i+1:]:
            v=corridor(a,b)
            if v is None: continue
            length,dark,cream,white=v
            if dark>=0.35 or cream>=0.72 or white>=0.75:
                result.append(dict(a=a['id'],b=b['id'],a_name=a['vassal_name'],b_name=b['vassal_name'],distance=round(length),dark=round(dark,3),cream=round(cream,3),white=round(white,3)))
    with (OUT/'route_candidates.csv').open('w',encoding='utf-8',newline='') as f:
        writer=csv.DictWriter(f,result[0].keys());writer.writeheader();writer.writerows(sorted(result,key=lambda r:-r['dark']))
    print(len(result),'candidates')


if __name__=='__main__':
    tiles()
    candidates()
