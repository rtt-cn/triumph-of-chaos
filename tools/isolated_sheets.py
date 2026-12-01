"""Contact sheets for zones absent from the confirmed route graph."""
import csv
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'data/map-review'
rows=list(csv.DictReader((ROOT/'csv/map_unresolved_zones.csv').open(encoding='utf8',newline='')))
for start in range(0,len(rows),6):
    shot=Image.new('RGB',(1920,1040),'white')
    for k,r in enumerate(rows[start:start+6]):
        x=(k%3)*640;y=(k//3)*520
        shot.paste(Image.open(ROOT/r['zone_crop']),(x,y))
    shot.save(OUT/f'isolated_{start//6+1:02d}.jpg',quality=88)
print(len(rows),'zones in', (len(rows)+5)//6,'sheets')
