"""Extract action-card text by image region; output remains OCR candidates.

Some cards put conditions in narrow columns around artwork. The independent
regions preserve evidence that whole-card OCR can omit. Never mark a card
verified from this script alone.
"""
from __future__ import annotations

import json
import re
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parents[1]
TESSERACT = Path(r"C:\Program Files\Tesseract-OCR\tesseract.exe")


def ocr(image: Image.Image, box: tuple[int, int, int, int], psm: int, whitelist: str | None = None) -> str:
    region = image.crop(box)
    region = region.resize((region.width * 5, region.height * 5), Image.Resampling.LANCZOS)
    region = ImageEnhance.Contrast(ImageOps.autocontrast(ImageOps.grayscale(region))).enhance(1.6)
    with tempfile.TemporaryDirectory() as directory:
        filename = Path(directory) / "region.png"
        region.save(filename)
        command = [str(TESSERACT), str(filename), "stdout", "-l", "eng", "--psm", str(psm)]
        if whitelist:
            command.extend(["-c", f"tessedit_char_whitelist={whitelist}"])
        result = subprocess.run(command, capture_output=True, text=True, check=True,
                                encoding="utf-8", errors="replace")
        return re.sub(r"\n{3,}", "\n\n", result.stdout.replace("\r", "")).strip()


def extract(path: Path) -> dict:
    match = re.fullmatch(r"AC-(Red|White)-(\d+)\.png", path.name)
    assert match, path
    side, number = match.group(1).lower(), int(match.group(2))
    with Image.open(path) as original:
        image = original.convert("RGB")
        width, height = image.size
        return {
            "id": f"action-{side}-{number:02d}",
            "source_ref": path.relative_to(ROOT).as_posix(),
            "review_status": "unverified_ocr",
            # The small white CV digit is best treated as one character.
            # AC 55 prints an Influence icon instead: its value is rolled.
            "value_candidate": "variable" if number == 55 else ocr(
                image, (10, 10, min(34, width), min(39, height)), 10, "12345"),
            "heading_candidate": ocr(image, (8, 63, width - 8, min(166, height)), 11),
            "body_candidate": ocr(image, (8, 145, width - 8, height - 2), 11),
            "bottom_candidate": ocr(image, (8, max(0, height - 82), width - 8, height - 2), 6),
        }


def main() -> None:
    images = sorted(path for path in (ROOT / "assets/cards/action").glob("AC-*.png")
                    if re.fullmatch(r"AC-(Red|White)-\d+\.png", path.name))
    with ThreadPoolExecutor(max_workers=4) as pool:
        rows = list(pool.map(extract, images))
    assert len(rows) == 110
    rows.sort(key=lambda row: (row["id"].split("-")[1], int(row["id"].split("-")[2])))
    target = ROOT / "data/action-ocr-regions.json"
    target.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Extracted {len(rows)} action faces -> {target}")


if __name__ == "__main__":
    main()
