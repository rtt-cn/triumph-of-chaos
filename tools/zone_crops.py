"""Capture the original board around each of its 308 Vassal locations."""
import csv
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parents[1]
BOARD=Image.open(ROOT/'assets/maps/ToCv2 Map Reduced v3.jpg').convert('RGB')
ZONES=list(csv.DictReader((ROOT/'csv/spaces.csv').open(encoding='utf-8-sig',newline='')))
OUT=ROOT/'data/map-review/zones'
OUT.mkdir(exist_ok=True)
FONT=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',16)
TITLE=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',20)
for z in ZONES:
    x,y=round(float(z['x'])),round(float(z['y']))
    x0=max(0,min(BOARD.width-640,x-320));y0=max(0,min(BOARD.height-520,y-260))
    shot=BOARD.crop((x0,y0,x0+640,y0+520))
    d=ImageDraw.Draw(shot)
    d.rectangle((0,0,640,30),fill='#fff8df')
    d.text((7,3),f"{z['id']}  {z['printed_number']} {z['name']}  ({z['kind']})",font=TITLE,fill='#1c1c1c')
    for neighbor in ZONES:
        nx,ny=round(float(neighbor['x']))-x0,round(float(neighbor['y']))-y0
        if 0<=nx<640 and 32<=ny<520:
            d.rounded_rectangle((nx-22,ny-23,nx+22,ny-3),radius=3,fill='#fff8df',outline='#a00000',width=1)
            d.text((nx-18,ny-23),neighbor['id'][-3:],font=FONT,fill='#9b0000')
    shot.save(OUT/f"{z['id']}.jpg",quality=90)

regions_path=ROOT/'csv/map_regions.csv'
rows=list(csv.DictReader(regions_path.open(encoding='utf8',newline='')))
for r in rows:r['zone_crop']=f"data/map-review/zones/{r['id']}.jpg"
with regions_path.open('w',encoding='utf8',newline='') as f:
    w=csv.DictWriter(f,rows[0].keys());w.writeheader();w.writerows(rows)
print(len(rows),'zone screenshots')
