"""Build contact sheets for the visually accepted low-contrast route pass."""
import csv
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'data/map-review'
rows = [r for r in csv.DictReader((OUT / 'route_review_audit.csv').open(encoding='utf8', newline=''))
        if r['cohort'] in {'rail_extra', 'road_extra'} and r['decision'] == 'accepted']
font = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 16)
for start in range(0, len(rows), 10):
    sheet = Image.new('RGB', (1400, 1750), '#fff')
    draw = ImageDraw.Draw(sheet)
    for i, row in enumerate(rows[start:start+10]):
        a, b = sorted((row['a'], row['b']))
        photo = Image.open(OUT / 'confirmed' / f'{a}_{b}.jpg')
        photo.thumbnail((1360, 145))
        y = 175 * i
        draw.text((8, y), f"{row['cohort']} #{row['sheet_ordinal']}: {a} - {b}", font=font, fill='#111')
        sheet.paste(photo, (10, y+24))
    sheet.save(OUT / f'extra_accepted_{start//10+1:02d}.jpg', quality=92)
print(len(rows), 'accepted extra route images')
