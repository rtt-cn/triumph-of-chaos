"""Build a traceable ToC research corpus from the supplied PDFs and Vassal module.

Run from the repository root with Python and pypdf/lxml/Pillow installed.
The original Vassal directory is kept intact so its references still work.
"""

from __future__ import annotations

import csv
import hashlib
import json
import re
import shutil
import subprocess
import tempfile
import zipfile
from collections import Counter
from pathlib import Path

from lxml import etree
from PIL import Image
from pypdf import PdfReader


ROOT = Path(__file__).resolve().parents[1]
MODULE = ROOT / "TofC_v2.1_r2"
IMAGE_DIR = MODULE / "images"
PDF_DIR = ROOT / "sources" / "pdf"
TEXT_DIR = ROOT / "docs" / "rules" / "source-text"
ASSET_DIR = ROOT / "assets"
DATA_DIR = ROOT / "data"

PDFS = {
    "rulebook": "ToCv2 Rulebook MAY 2020 v2.3.pdf",
    "supplement": "ToCv2 Supplement MAY 2020 v2.3p.pdf",
    "errata-faq": "ToCv2 Errata FAQ MAY 2020 v2.3p.pdf",
    "playaids": "Triumph of Chaos Playaids v2.3p May 20 2020b.pdf",
}
PDFTOPPM = Path(r"C:\Users\about\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\poppler\Library\bin\pdftoppm.exe")
TESSERACT = Path(r"C:\Program Files\Tesseract-OCR\tesseract.exe")


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def write_csv(path: Path, rows: list[dict], fields: list[str]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)


def pdf_text() -> list[dict]:
    PDF_DIR.mkdir(parents=True, exist_ok=True)
    TEXT_DIR.mkdir(parents=True, exist_ok=True)
    rows = []
    for slug, name in PDFS.items():
        source = ROOT / name if (ROOT / name).exists() else PDF_DIR / name
        target = PDF_DIR / name
        if source != target:
            shutil.copy2(source, target)
        reader = PdfReader(source)
        out = [
            f"# {name}",
            "",
            f"Source PDF: `sources/pdf/{name}`",
            "",
            "Each `## PDF page N` heading gives the exact PDF page index (one-based).",
            "Printed page numbers may differ. Text is mechanically extracted; tables and",
            "two-column layout require comparison with the PDF before implementation.",
            "",
        ]
        for i, page in enumerate(reader.pages, 1):
            content = (page.extract_text() or "").replace("\x00", "")
            method = "embedded_text"
            if len(content.strip()) < 100 and PDFTOPPM.exists() and TESSERACT.exists():
                with tempfile.TemporaryDirectory() as temp:
                    prefix = Path(temp) / "page"
                    subprocess.run(
                        [str(PDFTOPPM), "-f", str(i), "-l", str(i), "-r", "250", "-singlefile", "-png", str(source), str(prefix)],
                        check=True,
                        capture_output=True,
                    )
                    result = subprocess.run(
                        [str(TESSERACT), str(prefix.with_suffix(".png")), "stdout", "--psm", "11", "-l", "eng"],
                        check=True,
                        capture_output=True,
                    )
                    content = result.stdout.decode("utf-8", errors="replace")
                    method = "ocr_unverified"
            # Preserve the original extracted line ordering and characters.
            out.extend((f"## PDF page {i}", "", f"Extraction: `{method}`", "", "```text", content.rstrip(), "```", ""))
            rows.append(
                {
                    "document": slug,
                    "pdf_page": i,
                    "source_pdf": f"sources/pdf/{name}",
                    "text_file": f"docs/rules/source-text/{slug}.md",
                    "characters": len(content),
                    "replacement_characters": content.count(chr(0xFFFD)),
                    "method": method,
                }
            )
        (TEXT_DIR / f"{slug}.md").write_text("\n".join(out), encoding="utf-8")
    write_csv(DATA_DIR / "pdf_pages.csv", rows, list(rows[0]))
    return rows


def leaf(tag: str) -> str:
    return tag.rsplit(".", 1)[-1]


def board_for(element: etree._Element) -> str:
    parent = element
    while parent is not None:
        if leaf(parent.tag) == "Board":
            return parent.get("name", "")
        parent = parent.getparent()
    return ""


def parse_vassal() -> tuple[dict, set[str], set[str]]:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    root = etree.parse(str(MODULE / "buildFile")).getroot()
    boards = [e for e in root.iter() if leaf(e.tag) == "Board"]
    board_images = {e.get("image") for e in boards if e.get("image")}
    board_rows = [
        {"board": e.get("name", ""), "image": e.get("image", "")}
        for e in boards
    ]
    write_csv(DATA_DIR / "vassal_boards.csv", board_rows, ["board", "image"])

    zone_rows = []
    for e in root.iter():
        if leaf(e.tag) != "Zone":
            continue
        points = []
        for pair in e.get("path", "").split(";"):
            try:
                x, y = pair.split(",")
                points.append([int(x), int(y)])
            except ValueError:
                pass
        center = [
            round(sum(p[axis] for p in points) / len(points), 2) if points else ""
            for axis in (0, 1)
        ]
        zone_rows.append(
            {
                "board": board_for(e),
                "name": e.get("name", ""),
                "center_x": center[0],
                "center_y": center[1],
                "polygon": json.dumps(points, separators=(",", ":")),
                "source": "TofC_v2.1_r2/buildFile:Zone@path",
            }
        )
    write_csv(
        DATA_DIR / "vassal_zones.csv",
        zone_rows,
        ["board", "name", "center_x", "center_y", "polygon", "source"],
    )

    names = {p.name for p in IMAGE_DIR.iterdir() if p.is_file()}
    card_rows = []
    card_images = set()
    for e in root.iter():
        if leaf(e.tag) != "CardSlot":
            continue
        raw = e.text or ""
        referenced = sorted(name for name in names if name in raw and name.startswith(("AC-", "PC-", "LC-")))
        fronts = [name for name in referenced if "Back" not in name]
        image = fronts[0] if fronts else ""
        if image:
            card_images.add(image)
        card_rows.append(
            {
                "vassal_name": e.get("entryName", ""),
                "gpid": e.get("gpid", ""),
                "image": image,
                "deck": image.split("-")[0].lower() if image else "unknown",
                "card_text": "",
                "text_status": "image_only_untranscribed",
                "source": "TofC_v2.1_r2/buildFile:CardSlot",
            }
        )
    write_csv(
        DATA_DIR / "vassal_card_slots.csv",
        card_rows,
        ["vassal_name", "gpid", "image", "deck", "card_text", "text_status", "source"],
    )

    piece_images = set()
    piece_rows = []
    for e in root.iter():
        if leaf(e.tag) == "PieceSlot":
            raw = e.text or ""
            refs = sorted(name for name in names if name in raw)
            piece_images.update(refs)
            piece_rows.append(
                {
                    "vassal_name": e.get("entryName", ""),
                    "gpid": e.get("gpid", ""),
                    "images": "|".join(refs),
                    "source": "TofC_v2.1_r2/buildFile:PieceSlot",
                }
            )
    write_csv(DATA_DIR / "vassal_piece_slots.csv", piece_rows, ["vassal_name", "gpid", "images", "source"])

    save_rows = []
    for path in sorted(MODULE.iterdir()):
        if path.is_file() and zipfile.is_zipfile(path):
            with zipfile.ZipFile(path) as archive:
                save_rows.append(
                    {
                        "file": path.name,
                        "entries": "|".join(archive.namelist()),
                        "saved_game_bytes": len(archive.read("savedGame")) if "savedGame" in archive.namelist() else 0,
                        "format": "Vassal zipped save; savedGame begins with encoded !VCSK stream",
                    }
                )
    write_csv(DATA_DIR / "vassal_saved_games.csv", save_rows, list(save_rows[0]))

    report = {
        "module_name": root.get("name"),
        "module_version": root.get("version"),
        "element_counts": dict(Counter(leaf(e.tag) for e in root.iter())),
        "boards": board_rows,
        "zone_count": len(zone_rows),
        "zone_count_by_board": dict(Counter(z["board"] for z in zone_rows)),
        "card_slot_count": len(card_rows),
        "card_decks": dict(Counter(c["deck"] for c in card_rows)),
        "piece_slot_count": sum(leaf(e.tag) == "PieceSlot" for e in root.iter()),
        "map_graph_found": False,
        "map_graph_note": "Zone polygons encode hit regions, not movement adjacency; verify every edge separately.",
    }
    (DATA_DIR / "vassal_inventory.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    return report, board_images, piece_images


def asset_inventory(board_images: set[str], piece_images: set[str]) -> list[dict]:
    previous = DATA_DIR / "asset_inventory.csv"
    if previous.exists():
        with previous.open(encoding="utf-8-sig", newline="") as stream:
            for row in csv.DictReader(stream):
                path = (ROOT / row["asset"]).resolve()
                if ASSET_DIR.resolve() in path.parents and path.is_file():
                    path.unlink()
    rows = []
    for source in sorted(IMAGE_DIR.iterdir()):
        if not source.is_file():
            continue
        name = source.name
        if name == "ToCv2 Map Reduced v3.jpg":
            kind = "maps"
        elif name.startswith("AC-"):
            kind = "cards/action"
        elif name.startswith("PC-"):
            kind = "cards/political"
        elif name.startswith("LC-"):
            kind = "cards/leader"
        elif "PC Back" in name:
            kind = "cards/political"
        elif name in board_images or re.search(r"(chart|aid|rein|felt|table|pool|track)", name, re.I):
            kind = "aids"
        elif name.startswith("Mkr-InFight-") or name.startswith(("VC Disc", "Red VC", "White VC", "WhiteVC", "Red Resouce", "White Resouce", "Red-Infighting")):
            kind = "markers"
        elif name.startswith(("Finland", "FinTank", "PolishC", "Red-IL-", "CP-Ge-A-", "Sib-L-")) or re.match(r"r\d+\.gif$", name):
            kind = "counters"
        elif name in piece_images:
            kind = "counters"
        else:
            kind = "ui"
        target = ASSET_DIR / kind / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)
        with Image.open(source) as image:
            width, height = image.size
        rows.append(
            {
                "source": f"TofC_v2.1_r2/images/{name}",
                "asset": target.relative_to(ROOT).as_posix(),
                "category": kind,
                "width": width,
                "height": height,
                "bytes": source.stat().st_size,
                "sha256": sha256(source),
            }
        )
    write_csv(DATA_DIR / "asset_inventory.csv", rows, list(rows[0]))
    return rows


def main() -> None:
    pages = pdf_text()
    report, board_images, piece_images = parse_vassal()
    assets = asset_inventory(board_images, piece_images)
    print(f"PDF pages: {len(pages)}")
    print(f"Assets: {len(assets)} {dict(Counter(a['category'] for a in assets))}")
    print(f"Zones: {report['zone_count']} {report['zone_count_by_board']}")
    print(f"Card slots: {report['card_slot_count']} {report['card_decks']}")


if __name__ == "__main__":
    main()
