"""Produce image-linked OCR candidates for leader cards; manual review remains required."""
from __future__ import annotations

import json
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parents[1]
TESSERACT = Path(r"C:\Program Files\Tesseract-OCR\tesseract.exe")


def read_region(image: Image.Image, box: tuple[int, int, int, int], psm: int, whitelist: str | None = None) -> str:
    crop = image.crop(box).resize(((box[2] - box[0]) * 5, (box[3] - box[1]) * 5), Image.Resampling.LANCZOS)
    crop = ImageEnhance.Contrast(ImageOps.autocontrast(ImageOps.grayscale(crop))).enhance(1.8)
    with tempfile.TemporaryDirectory() as directory:
        target = Path(directory) / "crop.png"
        crop.save(target)
        command = [str(TESSERACT), str(target), "stdout", "--psm", str(psm), "-l", "eng"]
        if whitelist:
            command.extend(["-c", f"tessedit_char_whitelist={whitelist}"])
        result = subprocess.run(command, check=True, capture_output=True, text=True, encoding="utf-8", errors="replace")
        return result.stdout.strip()


def main() -> None:
    rows = []
    for path in sorted((ROOT / "assets/cards/leader").glob("LC-*.png")):
        with Image.open(path) as source:
            image = source.convert("RGB")
            width, height = image.size
            rows.append({
                "id": path.stem.lower(),
                "image": path.relative_to(ROOT).as_posix(),
                "review_status": "unverified_ocr",
                "title_candidate": read_region(image, (165, 12, 317, 60), 7),
                "ratings_candidate": read_region(image, (315, 17, width, height - 12), 6, "WPRCE0123456789"),
                "body_candidate": read_region(image, (166, 57, 320, height - 15), 6),
                "lower_left_candidate": read_region(image, (5, 195, 168, height - 5), 6),
            })
    target = ROOT / "data/leader-ocr-candidates.json"
    target.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"OCR candidates: {len(rows)} leader faces -> {target}")


if __name__ == "__main__":
    main()
