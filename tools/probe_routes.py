"""Probe straight route corridors between Vassal zone centers."""
import csv
import math
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
MAP = np.asarray(Image.open(ROOT / 'assets/maps/ToCv2 Map Reduced v3.jpg').convert('RGB'))
ZONES = list(csv.DictReader((ROOT / 'csv/spaces.csv').open(encoding='utf-8-sig', newline='')))
BY_NUMBER = {r['printed_number']: r for r in ZONES if r['printed_number']}


def score(a, b, gap=35):
    x1, y1, x2, y2 = [float(v) for v in (a['x'], a['y'], b['x'], b['y'])]
    dx, dy = x2-x1, y2-y1
    length = math.hypot(dx, dy)
    if length < 2*gap: return None
    ux, uy = dx/length, dy/length
    xs = np.arange(gap, length-gap, 3)
    result=[]
    for shift in range(-9,10,3):
        xx = np.rint(x1+xs*ux-shift*uy).astype(int)
        yy = np.rint(y1+xs*uy+shift*ux).astype(int)
        rgb = MAP[yy,xx]
        dark = (rgb.max(axis=1)<85)
        cream = (rgb[:,0]>180)&(rgb[:,1]>165)&(rgb[:,2]>135)&(rgb[:,0]>rgb[:,2]+12)
        white = (rgb.min(axis=1)>185)&((rgb.max(axis=1)-rgb.min(axis=1))<55)
        result.append((dark,cream,white))
    dark,cream,white=(np.stack([s[i] for s in result]).max(axis=0) for i in range(3))
    return round(length), round(dark.mean(),3),round(cream.mean(),3),round(white.mean(),3)


if __name__=='__main__':
    for a,b in [('701','702'),('701','703'),('701','704'),('701','707'),('701','710'),('701','714'),('703','704'),('703','122'),('705','704'),('705','706'),('805','806'),('805','803'),('714','715'),('711','712'),('712','713'),('724','725')]:
        if a in BY_NUMBER and b in BY_NUMBER:
            print(a,b,score(BY_NUMBER[a],BY_NUMBER[b]))
