"""Assemble one full-detail, page-indexed English AI rules document."""

import csv
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
RULES = ROOT / "docs/rules"
PARTS = [
    ("Rulebook", "rulebook"),
    ("Supplement", "supplement"),
    ("Errata and FAQ", "errata-faq"),
    ("Player aids (image OCR; verify visually)", "playaids"),
]


def main() -> None:
    output = [(RULES / "AI_RULES_OVERVIEW_EN.md").read_text(encoding="utf-8")]
    output += [
        "\n# Complete source text and page index\n",
        "The following source appendices retain every extracted PDF page in order.",
        "The appendix for playaids is unverified OCR. Text in an image, chart,",
        "or graphic may be missed by extraction; consult the corresponding PDF.\n",
    ]
    for title, slug in PARTS:
        content = (RULES / "source-text" / f"{slug}.md").read_text(encoding="utf-8")
        output.append(f"\n## Source appendix: {title}\n")
        output.append(content.replace("## PDF page", "### PDF page"))
    output += ["\n## Numbered-section locator\n", "| Source | Section | Extracted heading | PDF page |", "|---|---|---|---:|"]
    with (ROOT / "data/rule_sections.csv").open(encoding="utf-8-sig", newline="") as stream:
        for row in csv.DictReader(stream):
            heading = row["heading_as_extracted"].replace("|", "\\|")
            output.append(f"| {row['document']} | {row['section']} | {heading} | {row['pdf_page']} |")
    (RULES / "AI_RULES_EN.md").write_text("\n".join(output), encoding="utf-8")
    print(f"Wrote {RULES / 'AI_RULES_EN.md'}")


if __name__ == "__main__":
    main()
