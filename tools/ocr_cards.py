"""Create image-linked, explicitly unverified card text candidates.

Tesseract is a discovery aid here. Its output must be checked against every
original image and the living errata before any rule effect is coded.
"""

from __future__ import annotations

import csv
import re
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageEnhance, ImageOps


ROOT = Path(__file__).resolve().parents[1]
TESSERACT = Path(r"C:\Program Files\Tesseract-OCR\tesseract.exe")
GROUPS = {
    "action": ROOT / "assets/cards/action",
    "political": ROOT / "assets/cards/political",
    "leader": ROOT / "assets/cards/leader",
}


def identify(path: Path, category: str) -> tuple[str, str, str]:
    match = re.match(r"^(?:AC|PC)-([A-Za-z]+)-(\d+)\.png$", path.name)
    if match:
        return match.group(1).lower(), match.group(2), f"{category}-{match.group(1).lower()}-{int(match.group(2)):02d}"
    return "", "", path.stem.lower().replace(" ", "-")


def ocr(job: tuple[str, Path]) -> dict:
    category, path = job
    side, number, card_id = identify(path, category)
    with Image.open(path) as original:
        original = original.convert("RGB")
        image = original.copy()
        image = image.resize((image.width * 4, image.height * 4), Image.Resampling.LANCZOS)
        image = ImageOps.autocontrast(ImageOps.grayscale(image))
        image = ImageEnhance.Contrast(image).enhance(1.6)
    with tempfile.TemporaryDirectory() as temp:
        preprocessed = Path(temp) / "card.png"
        image.save(preprocessed)
        result = subprocess.run(
            [str(TESSERACT), str(preprocessed), "stdout", "--psm", "11", "-l", "eng"],
            capture_output=True,
            check=True,
        )
        focus = ""
        if category == "action":
            # Many action cards put the operative text in a dark strip at the
            # foot; whole-card OCR often loses it amid the central artwork.
            bottom = original.crop((0, int(original.height * 0.77), original.width, original.height))
            bottom = ImageOps.autocontrast(ImageOps.grayscale(bottom.resize((bottom.width * 6, bottom.height * 6))))
            bottom_path = Path(temp) / "bottom.png"
            bottom.save(bottom_path)
            focus_result = subprocess.run(
                [str(TESSERACT), str(bottom_path), "stdout", "--psm", "6", "-l", "eng"],
                capture_output=True,
                check=True,
            )
            focus = focus_result.stdout.decode("utf-8", errors="replace").strip()
    return {
        "id": card_id,
        "category": category,
        "side": side,
        "number": number,
        "image": path.relative_to(ROOT).as_posix(),
        "ocr_candidate": result.stdout.decode("utf-8", errors="replace").strip(),
        "ocr_bottom_focus": focus,
        "review_status": "unverified_ocr",
    }


def main() -> None:
    jobs = []
    for category, directory in GROUPS.items():
        jobs.extend(
            (category, path)
            for path in directory.glob("*.png")
            if "back" not in path.stem.lower()
        )
    jobs.sort(key=lambda pair: pair[1].name)
    with ThreadPoolExecutor(max_workers=4) as pool:
        rows = list(pool.map(ocr, jobs))
    out = ROOT / "data/cards.csv"
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    md = [
        "# ToC card OCR candidates",
        "",
        "Every block below is raw OCR from the named Vassal image, not an approved card transcription.",
        "Compare with the linked image and `docs/rules/source-text/errata-faq.md` before coding.",
        "The CSV at `data/cards.csv` is the machine-readable counterpart.",
        "",
    ]
    for row in rows:
        md.extend(
            [
                f"## {row['id']}",
                "",
                f"Image: [`{Path(row['image']).name}`](../../{row['image']})",
                "",
                "```text",
                row["ocr_candidate"],
                "```",
                "",
            ]
        )
        if row["ocr_bottom_focus"]:
            md.extend(["Focused lower-strip OCR:", "", "```text", row["ocr_bottom_focus"], "```", ""])
    target = ROOT / "docs/cards/ocr-candidates.md"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text("\n".join(md), encoding="utf-8")
    print(f"OCR candidates: {len(rows)} ({', '.join(sorted({r['category'] for r in rows}))})")


if __name__ == "__main__":
    main()
