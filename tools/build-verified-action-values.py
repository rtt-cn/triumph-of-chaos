"""Store visually checked CV values from the 110 original action-card faces."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# Read left-to-right on the two `data/action-cv-*.png` contact sheets, which
# were generated directly from the corresponding full-resolution card faces.
VALUES = {
    "red": """5 4 4 2 2 2 3 2 4 4 4 4 5 3 3 5 5 5 3 4 5 5 4 4 4 3 4 3 5 4 3 5 5 5 2 4 5 5 5 4 2 3 3 4 3 3 4 3 4 4 3 3 4 1 variable""",
    "white": """5 4 4 3 4 2 4 5 2 3 3 2 2 4 2 5 4 4 4 3 3 5 2 4 3 3 5 5 5 4 4 5 5 4 3 3 5 5 5 3 5 3 4 4 5 4 4 5 4 4 3 3 4 1 variable""",
}


def main() -> None:
    candidates = json.loads((ROOT / "data/action-ocr-regions.json").read_text(encoding="utf-8"))
    by_id = {row["id"]: row for row in candidates}
    output = {}
    disagreements = []
    for side, line in VALUES.items():
        values = line.split()
        assert len(values) == 55, (side, len(values))
        for number, text in enumerate(values, 1):
            identifier = f"action-{side}-{number:02d}"
            candidate = by_id[identifier]
            value = None if text == "variable" else int(text)
            assert value is None or 1 <= value <= 5
            output[identifier] = {
                "value": value,
                "value_type": "variable_influence" if value is None else "fixed",
                "value_review_status": "verified_visual",
                "source_ref": candidate["source_ref"],
            }
            if candidate["value_candidate"] != text:
                disagreements.append(f"{identifier}: OCR {candidate['value_candidate']!r} -> image {text}")
    target = ROOT / "data/verified-action-values.json"
    target.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Verified {len(output)} action CVs; {len(disagreements)} OCR disagreements")
    for disagreement in disagreements:
        print(disagreement)


if __name__ == "__main__":
    main()
