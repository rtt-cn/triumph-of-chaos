"""Additional visual candidates found by inspecting isolated-zone screenshots."""
import csv,math
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont

ROOT=Path(__file__).resolve().parents[1]
BOARD=Image.open(ROOT/'assets/maps/ToCv2 Map Reduced v3.jpg').convert('RGB')
OUT=ROOT/'data/map-review'
ZONES={int(z['id'][-3:]):z for z in csv.DictReader((ROOT/'csv/spaces.csv').open(encoding='utf-8-sig',newline=''))}
FONT=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',17)
PAIRS='''
rail 164 165
rail 164 166
rail 165 168
rail 166 167
rail 179 180
rail 180 178
rail 213 212
rail 223 222
rail 304 305
rail 277 285
rail 277 276
rail 183 187
rail 226 224
rail 24 25
road1 81 80
road1 83 82
road1 83 117
road1 134 132
road1 148 149
road1 156 155
road1 156 157
road1 226 227
road1 226 228
road1 232 230
road1 244 242
road1 249 246
road2 18 20
road2 20 22
road2 20 21
road2 19 20
road2 19 15
road2 13 14
road2 13 15
road2 14 15
road2 15 16
road2 26 27
road2 31 32
road2 32 33
road2 218 217
road2 260 267
road2 260 266
road2 260 261
road2 261 262
road2 264 274
road2 264 266
road2 267 266
road2 286 285
road2 292 293
road2 292 291
road2 288 297
road2 298 297
road2 299 290
road2 12 11
road2 12 8
road2 29 28
road2 29 30
rail 58 38
rail 58 59
road1 76 77
road1 133 134
road1 158 157
road2 170 169
rail 171 184
road2 173 175
road2 174 172
road2 181 182
road2 186 174
road2 188 189
road2 193 204
road2 193 194
road2 214 213
road2 214 211
rail 219 220
road1 229 230
road1 229 228
road1 249 246
road2 295 296
road2 295 293
road2 299 290
road2 299 202
rail 183 185
special_arrow 1 3
special_arrow 163 164
road2 186 187
road2 186 184
road1 249 246
road1 249 255
road2 299 291
road2 299 53
road2 171 169
road2 171 172
'''
ROWS=[]
for line in PAIRS.strip().splitlines():
    typ,a,b=line.split();a=int(a);b=int(b)
    ROWS.append((typ,a,b))

def image_for(a,b):
    xa,ya=[round(float(ZONES[a][v])) for v in ['x','y']]
    xb,yb=[round(float(ZONES[b][v])) for v in ['x','y']]
    x0=max(0,min(xa,xb)-95);y0=max(0,min(ya,yb)-95)
    x1=min(BOARD.width,max(xa,xb)+95);y1=min(BOARD.height,max(ya,yb)+95)
    im=BOARD.crop((x0,y0,x1,y1))
    d=ImageDraw.Draw(im)
    for n,x,y in [(a,xa-x0,ya-y0),(b,xb-x0,yb-y0)]:
        d.rounded_rectangle((x-21,y-22,x+22,y-1),radius=3,fill='#fff9db',outline='#a00000',width=2)
        d.text((x-18,y-22),f'{n:03d}',font=FONT,fill='#990000')
    return im

if __name__=='__main__':
    for start in range(0,len(ROWS),8):
        sheet=Image.new('RGB',(1440,1040),'white')
        d=ImageDraw.Draw(sheet)
        for k,(typ,a,b) in enumerate(ROWS[start:start+8]):
            x=(k%2)*720;y=(k//2)*260
            im=image_for(a,b)
            im.thumbnail((710,220))
            sheet.paste(im,(x,y+27))
            d.text((x+5,y+3),f'{start+k+1:03d} {typ} {a:03d} {ZONES[a]["name"]} - {b:03d} {ZONES[b]["name"]}',font=FONT,fill='#111')
        sheet.save(OUT/f'manual_candidates_{start//8+1:02d}.jpg',quality=90)
    print(len(ROWS),'manual candidates')
