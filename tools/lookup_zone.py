"""Look up Vassal named map zones at a pixel in the original 6675x5175 map.

Usage: python tools/lookup_zone.py X Y
The result can be empty or multiple names because Vassal polygons may not
cover every pixel and can overlap. It is not a movement-graph lookup.
"""

import csv
import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def on_segment(x, y, ax, ay, bx, by):
    cross = (x - ax) * (by - ay) - (y - ay) * (bx - ax)
    return abs(cross) < 1e-8 and min(ax, bx) <= x <= max(ax, bx) and min(ay, by) <= y <= max(ay, by)


def contains(points, x, y):
    if len(points) < 3:
        return False
    inside = False
    for i, (ax, ay) in enumerate(points):
        bx, by = points[(i + 1) % len(points)]
        if on_segment(x, y, ax, ay, bx, by):
            return True
        if (ay > y) != (by > y):
            crossing = ax + (y - ay) * (bx - ax) / (by - ay)
            if x < crossing:
                inside = not inside
    return inside


def main():
    if len(sys.argv) != 3:
        raise SystemExit("Usage: python tools/lookup_zone.py X Y")
    x, y = map(float, sys.argv[1:])
    with (ROOT / "data/vassal_zones.csv").open(encoding="utf-8-sig", newline="") as stream:
        rows = list(csv.DictReader(stream))
    matches = [row["name"] for row in rows if contains(json.loads(row["polygon"]), x, y)]
    print(json.dumps({"pixel": [x, y], "zones": matches}, ensure_ascii=False))


if __name__ == "__main__":
    main()
