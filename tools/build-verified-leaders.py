"""Build the image-checked gameplay transcription of all leader-card faces.

The source rows below were checked against the 45 original LC images. Historical
biography OCR is kept separately in leader-ocr-candidates.json and is not used
as a rule. Card numbers on the right are W/P/R/C/E thresholds, not movement.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# id | printed title | W P R C E | portrait affiliation | printed rule refs
ROWS = """
lc-brn-anselme|d’Anselme|2 1 1 2 1|France|
lc-brn-archduke|Archduke Wilhelm|2 1 2 1 1|Ukraine|
lc-brn-eichhorn|Eichhorn|2 2 3 2 2|Central Powers|
lc-brn-graves|Graves|3 1 3 3 1|USA|
lc-brn-haller|Haller|3 3 3 4 1|Poland|
lc-brn-ironside|Ironside|3 2 3 2 2|Britain|
lc-brn-kappel|Kappel|3 4 3 3 4|Soc Rev/WHITEs|12.71;13.6
lc-brn-makhno|Makhno|5 5 3 3 5|Makhno|8.422;7.25
lc-brn-mannerheim|Mannerheim|3 3 3 3 3|Finland|
lc-brn-pavlenko|Omelianovych-Pavlenko|4 2 3 3 2|West Ukraine|
lc-brn-petliura|Petliura|2 1 2 2 1|Ukraine|
lc-brn-pilsudski|Pilsudski|3 3 4 4 3|Poland|
lc-brn-syrovy|Syrovy|3 3 4 3 3|Czech Legion|
lc-brn-vdgoltz|von der Goltz|2 2 2 2 2|Whites/Green|12.71;13.1
lc-red-antonov|Antonov-Ovseyenko|3 3 3 3 3|Trotsky|
lc-red-blyukher|Blyukher|3 5 4 3 5||
lc-red-brusilov|Brusilov|4 4 4 4 3||12.71
lc-red-budyenny|Budyenny|4 5 4 4 5|Stalin|8.422
lc-red-egorov|Egorov|2 2 3 2 2|Stalin|
lc-red-frunze|Frunze|3 4 2 3 4|Stalin|
lc-red-gaikhan|Ghai-Khan|3 5 4 3 5|Trotsky|8.422
lc-red-lenin|Lenin|2 1 1 2 1||12.5;12.71;11.3
lc-red-mironov|Mironov|3 3 2 3 3||
lc-red-satlin|Stalin|2 1 2 3 1|Stalin|
lc-red-stalin|Zhukov|2 2 2 4 2|Stalin|
lc-red-trotsky|Trotsky|3 4 4 4 3|Trotsky|7.32;7.33;11.3;12.6
lc-red-tuhkachevsky|Tukhachevsky|2 4 3 3 4|Trotsky|
lc-red-vatzetis|Vatzetis|2 3 3 4 2|Trotsky|
lc-red-voroshilov|Voroshilov|2 1 2 2 1|Stalin|
lc-wh-archduke|Archduke Wilhelm|2 1 2 1 1|Ukraine|
lc-wh-belsky|Belsky|3 3 3 3 3|WHITEs|
lc-wh-bogo|Bogayevsky|2 3 3 2 3|Don Cossacks|12.71
lc-wh-denikin|Denikin|4 3 4 4 3|AFSR|11.52
lc-wh-dutov|Dutov|2 3 3 2 3|Siberian Cossacks|
lc-wh-gadja|Gajda|3 2 3 3 2|Siberian|13.71
lc-wh-khanzin|Khanzhin|3 4 3 4 4|Siberian|
lc-wh-kolchak|Kolchak|2 2 2 2 1|Siberian|12.71;11.52
lc-wh-koshelev|Koshelev|2 2 2 2 2|WHITEs|
lc-wh-krasnov|Krasnov|3 4 3 3 4|Don Cossacks|8.422;12.71
lc-wh-mmaevski|Mai-Maevski|3 3 3 4 4|AFSR|12.71
lc-wh-reenov|Ivano-Reenov|2 2 1 1 2|Siberian Cossacks|
lc-wh-tokmakov|Tokmakov|2 3 3 4 3|Insurrectionist|
lc-wh-tsar|Tsar Nicholas II|2 1 1 2 1|WHITEs|11.4;12.71;13.1
lc-wh-wrangel|Wrangel|4 5 4 4 5|AFSR|7.32;8.422;7.33;13.9
lc-wh-yudenich|Yudenich|3 2 3 4 2|North|13.42
""".strip()

SPECIAL = {
    "lc-brn-kappel": "Coffin alternate state; Socialist Revolutionary rules apply.",
    "lc-brn-makhno": "Cavalry surprise and Makhno activation rules apply.",
    "lc-brn-vdgoltz": "May become Green; von der Goltz special rules apply.",
    "lc-red-brusilov": "May switch to WHITE in alternate state.",
    "lc-red-budyenny": "Cavalry surprise rule applies.",
    "lc-red-gaikhan": "Cavalry surprise rule applies.",
    "lc-red-lenin": "Leader loss, wounded state and Lenin death rules apply.",
    "lc-red-trotsky": "Unit repair, propaganda, death and Trotsky rail rules apply.",
    "lc-wh-belsky": "May command any WHITE units; has no camp, so In Fighting does not affect him.",
    "lc-wh-bogo": "Don Cossack non-cooperation alternate state applies.",
    "lc-wh-denikin": "Leader IP purchase modifier applies.",
    "lc-wh-gadja": "Gajda Putsch rule applies.",
    "lc-wh-kolchak": "Drug-use alternate state and IP purchase modifier apply.",
    "lc-wh-koshelev": "May command any WHITE units; has no camp, so In Fighting does not affect him.",
    "lc-wh-krasnov": "Cavalry surprise and Don Cossack non-cooperation rules apply.",
    "lc-wh-mmaevski": "Debauchery alternate state applies.",
    "lc-wh-tsar": "Replacement-step bonus, captured state and Tsar special rules apply.",
    "lc-wh-wrangel": "Unit repair, cavalry surprise, propaganda and WHITE Tide rules apply.",
    "lc-wh-yudenich": "Baltic Sea rule applies.",
}


def main() -> None:
    output = {}
    for line in ROWS.splitlines():
        identifier, title, ratings_text, affiliation, refs_text = line.split("|")
        values = list(map(int, ratings_text.split()))
        assert len(values) == 5 and all(1 <= value <= 5 for value in values), identifier
        output[identifier] = {
            "title": title,
            "ratings": dict(zip(("W", "P", "R", "C", "E"), values)),
            "affiliation": affiliation or None,
            "rule_refs": refs_text.split(";") if refs_text else [],
            "special_text": SPECIAL.get(identifier),
            "review_status": "verified",
            "transcription_scope": "gameplay text; historical biography OCR remains provisional",
            "rules_meaning_ref": "docs/cards/LEADER_RULE_ANALYSIS.md",
            "source_ref": f"assets/cards/leader/LC-{identifier[3:].replace('-', '-', 1)}.png",
        }
    assert len(output) == 45
    # Source names preserve Vassal spelling and capitalization; resolve from OCR inventory.
    candidates = json.loads((ROOT / "data/leader-ocr-candidates.json").read_text(encoding="utf-8"))
    for row in candidates:
        output[row["id"]]["source_ref"] = row["image"]
    output["lc-wh-archduke"].update({"playable": False, "variantOf": "lc-brn-archduke"})
    target = ROOT / "data/verified-leaders.json"
    target.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    document = ROOT / "docs/cards/LEADER_RULE_ANALYSIS.md"
    contents = document.read_text(encoding="utf-8")
    first = contents.index("<!-- LEADER_TABLE_START -->") + len("<!-- LEADER_TABLE_START -->")
    last = contents.index("<!-- LEADER_TABLE_END -->")
    lines = ["", "| Card ID | Printed name | Affiliation | W | P | R | C | E | Printed references |",
             "| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |"]
    for identifier, record in output.items():
        rating = record["ratings"]
        refs = ", ".join(record["rule_refs"])
        source = record["source_ref"]
        name = f"[{record['title']}](../../{source})"
        lines.append(f"| `{identifier}` | {name} | {record['affiliation'] or '—'} | "
                     f"{rating['W']} | {rating['P']} | {rating['R']} | {rating['C']} | {rating['E']} | {refs} |")
    document.write_text(contents[:first] + "\n".join(lines) + "\n" + contents[last:], encoding="utf-8")
    print(f"Verified gameplay fields for {len(output)} leader faces -> {target}")


if __name__ == "__main__":
    main()
