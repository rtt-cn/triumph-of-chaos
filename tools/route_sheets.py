"""Render narrow, full resolution corridor screenshots for candidate routes."""
import csv
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'data/map-review'
BOARD=Image.open(ROOT/'assets/maps/ToCv2 Map Reduced v3.jpg').convert('RGB')
ZONES={z['id']:z for z in csv.DictReader((ROOT/'csv/spaces.csv').open(encoding='utf-8-sig',newline=''))}
FONT=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',15)


def crop(a,b):
    a,b=ZONES[a],ZONES[b]
    x1,y1,x2,y2=[float(v) for v in (a['x'],a['y'],b['x'],b['y'])]
    dx,dy=x2-x1,y2-y1
    d=math.hypot(dx,dy)
    ux,uy=dx/d,dy/d
    width=round(d)+100
    # Each pixel in output corresponds to one source pixel; 50-pixel endpoints.
    return BOARD.transform((width,150),Image.Transform.AFFINE,(ux,-uy,x1-50*ux+75*uy,uy,ux,y1-50*uy-75*ux),resample=Image.Resampling.BILINEAR)


def sheets(rows,prefix,per_sheet=16):
    for start in range(0,len(rows),per_sheet):
        selected=rows[start:start+per_sheet]
        sheet=Image.new('RGB',(1200,170*len(selected)), '#fff')
        d=ImageDraw.Draw(sheet)
        for k,r in enumerate(selected):
            im=crop(r['a'],r['b'])
            im.thumbnail((1100,140))
            sheet.paste(im,(20,170*k+25))
            d.text((20,170*k+3),f"{start+k+1:03d} {r['a']} {r['a_name']} -- {r['b']} {r['b_name']}  dark={r['dark']}",font=FONT,fill='#111')
        sheet.save(OUT/f'{prefix}_{start//per_sheet+1:02d}.jpg',quality=90)


if __name__=='__main__':
    rows=list(csv.DictReader((OUT/'route_candidates.csv').open(encoding='utf-8',newline='')))
    high=[r for r in rows if float(r['dark'])>=0.9]
    sheets(high,'rail_high')
    print(len(high),'high dark route candidates')
