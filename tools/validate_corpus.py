"""Check material counts, copied-image hashes, and generated source coverage."""

import csv
import hashlib
from collections import Counter
from pathlib import Path

from pypdf import PdfReader


ROOT = Path(__file__).resolve().parents[1]


def rows(path):
    with (ROOT / path).open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


assets = rows("data/asset_inventory.csv")
assert len(assets) == 1227
for asset in assets:
    source, copy = ROOT / asset["source"], ROOT / asset["asset"]
    assert source.is_file() and copy.is_file(), asset
    assert digest(source) == digest(copy) == asset["sha256"], asset["source"]

cards = rows("csv/cards.csv")
assert Counter(x["category"] for x in cards) == {"action": 110, "political": 66, "leader": 45}
assert len({x["id"] for x in cards}) == len(cards)
assert all((ROOT / x["image"]).is_file() and x["ocr_candidate"] for x in cards)

spaces = rows("csv/spaces.csv")
assert len(spaces) == len({x["id"] for x in spaces}) == 308
assert len(rows("data/vassal_piece_slots.csv")) == len(rows("csv/pieces.csv")) == 517

pages = rows("data/pdf_pages.csv")
assert len(pages) == 74
for doc, group in Counter(x["document"] for x in pages).items():
    path = ROOT / next(x["source_pdf"] for x in pages if x["document"] == doc)
    assert len(PdfReader(path).pages) == group
    for directory in ["source-text", "ocr-backup"]:
        text = (ROOT / "docs/rules" / directory / f"{doc}.md").read_text(encoding="utf-8")
        assert sum(line.startswith("## PDF page ") for line in text.splitlines()) == group, (doc, directory)

full = (ROOT / "docs/rules/AI_RULES_EN.md").read_text(encoding="utf-8")
assert full.count("### PDF page ") >= 74
assert "Numbered-section locator" in full
print("Validated 1227 assets, 221 card faces, 308 zones, 517 piece slots and 74 PDF pages.")
