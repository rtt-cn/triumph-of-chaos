"""Render region OCR as a browsable, image-linked card research document."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ROWS = json.loads((ROOT / "data/action-ocr-regions.json").read_text(encoding="utf-8"))
VERIFIED_VALUES = json.loads((ROOT / "data/verified-action-values.json").read_text(encoding="utf-8"))

FAQ = {
    "R1": "People's Armies branch blocks R24 as next event.",
    "R2": "Replace die table: 1 POL 1L; 2–4 no effect; 5–6 UKR 1R. People's Armies branch blocks R44 as next event.",
    "R3": "People's Armies branch blocks R20 as next event.",
    "R4": "Switch Side target exclusions apply.", "R29": "Switch Side target exclusions apply.",
    "W15": "Switch Side target exclusions apply.", "W40": "Switch Side target exclusions apply.",
    "R10": "Shift RED Reinforcement Track 1R.", "R11": "Shift RED Reinforcement Track 1R.",
    "R22": "Printed section 16 means §13.3.", "W23": "Printed section 16 means §13.3.",
    "R39": "Printed section 16 means §13.5.", "W39": "Printed section 16 means §13.5.",
    "R30": "Cannot force attack on uncontrolled Czech Legion or Socialist Revolutionaries.",
    "W25": "Cannot force attack on uncontrolled Czech Legion or Socialist Revolutionaries.",
    "R34": "No-activation restriction has WHITE 1–2 attempt and RED release rule.",
    "R38": "No-activation restriction has WHITE 1–2 attempt and RED release rule.",
    "R40": "No-activation restriction has WHITE 1–2 attempt and RED release rule.",
    "W1": "Delete printed Soc Rev / RED Far East 1L shift; add 1 RS per WHITE controlled Britain, France and USA each turn.",
    "W4": "Czech Legion FCM lock is irreversible, including against W1.",
    "W6": "Delete +1 DRM if W2 played.",
    "W7": "Central Powers FCM may be WHITE controlled, WHITE influenced or neutral for VDG prerequisite.",
    "W24": "Prereq R34 unplayed and Kolchak absent; W4 no longer required; allows WHITE Finland control in Political Phase.",
    "W29": "VDG deployment is armies 1/2, leader and corps 1/2; no elite counter.",
    "W38": "Prereq W28, Britain, Astrakhan or Transcaucasia, WHITE VC lead, R38 unplayed.",
    "W45": "Delete Polish Levy die roll.",
}


def main() -> None:
    document = [
        "# Action cards: segmented image OCR",
        "",
        "These are **unverified extraction candidates**, not approved event text.",
        "Always compare with the linked original face and apply the [Rule FAQ](../rules/source-text/errata-faq.md#pdf-page-7).",
        "The [rules analysis](ACTION_TEXT_ANALYSIS.md) explains terms and all FAQ corrections.",
        "The structured counterpart is `data/action-ocr-regions.json`.",
        "",
    ]
    for row in ROWS:
        side, number = row["id"].split("-")[1:]
        label = ("R" if side == "red" else "W") + str(int(number))
        value = VERIFIED_VALUES[row["id"]]
        printed_value = str(value["value"]) if value["value"] is not None else "variable Influence"
        document += [f"## {label} — `{row['id']}`", "",
                     f"[Original card face](../../{row['source_ref']}) · Verified card value: **{printed_value}**", ""]
        if label in FAQ:
            document += [f"**FAQ correction:** {FAQ[label]}", ""]
        for title, key in (("Title / conditions", "heading_candidate"),
                           ("Main text", "body_candidate"),
                           ("Lower strip", "bottom_candidate")):
            document += [f"**{title}**", "", "```text", row[key], "```", ""]
    target = ROOT / "docs/cards/action-region-transcript.md"
    target.write_text("\n".join(document), encoding="utf-8")
    print(f"Wrote {len(ROWS)} image-linked AC research blocks -> {target}")


if __name__ == "__main__":
    main()
