"""Create PoG-style, review-gated ToC CSV data sources from Vassal inventory."""

import csv
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "csv"
OUT.mkdir(exist_ok=True)


def read(name):
    with (ROOT / "data" / name).open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def write(name, rows, fields):
    with (OUT / name).open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)


zones = []
for index, source in enumerate(read("vassal_zones.csv"), 1):
    match = re.search(r"\b\d+\b", source["name"])
    zones.append(
        {
            "id": f"zone-{index:03d}",
            "printed_number": match.group() if match else "",
            "vassal_name": source["name"],
            "name": "",
            "kind": source["name"].split(" ")[0].lower(),
            "region": "",
            "terrain": "",
            "vc": "",
            "rc": "",
            "supply_source": "",
            "port": "",
            "x": source["center_x"],
            "y": source["center_y"],
            "polygon": source["polygon"],
            "review_status": "geometry_only",
            "source": source["source"],
        }
    )
write("spaces.csv", zones, list(zones[0]))

write(
    "edges.csv",
    [],
    ["a", "b", "type", "movement_conditions", "sr_allowed", "source_crop", "review_status"],
)

pieces = []
for source in read("vassal_piece_slots.csv"):
    pieces.append(
        {
            "id": source["gpid"],
            "vassal_name": source["vassal_name"],
            "camp": "",
            "faction": "",
            "type": "",
            "full_stats": "",
            "reduced_stats": "",
            "images": source["images"],
            "review_status": "identity_only",
            "source": source["source"],
        }
    )
write("pieces.csv", pieces, list(pieces[0]))

cards = []
for source in read("cards.csv"):
    cards.append(
        {
            "id": source["id"],
            "category": source["category"],
            "side": source["side"],
            "number": source["number"],
            "era": "",
            "value": "",
            "title": "",
            "event_effect": "",
            "prerequisites": "",
            "remove_after_event": "",
            "image": source["image"],
            "ocr_candidate": source["ocr_candidate"],
            "ocr_bottom_focus": source["ocr_bottom_focus"],
            "review_status": source["review_status"],
            "errata_refs": "",
        }
    )
write("cards.csv", cards, list(cards[0]))
print(f"spaces={len(zones)} pieces={len(pieces)} cards={len(cards)}; edges await tracing")
