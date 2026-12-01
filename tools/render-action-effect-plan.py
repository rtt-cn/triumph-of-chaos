"""Render the independently authored 110-card test contract as a review table."""
from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "test/fixtures/action-event-contracts.txt"
TARGET = ROOT / "docs/cards/ACTION_EFFECT_TEST_PLAN.md"


def main() -> None:
    records = []
    for line in SOURCE.read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        code, kind, target, branch, die, quantity, meaning = line.split("|")
        side = "Red" if code[0] == "R" else "White"
        number = int(code[1:])
        image = f"../../assets/cards/action/AC-{side}-{number}.png"
        assert (ROOT / f"assets/cards/action/AC-{side}-{number}.png").exists()
        records.append((code, kind, target, branch.strip(), die, quantity, meaning, image))
    assert len(records) == 110
    lines = [
        "# Action-card effect hypotheses and executable test contracts",
        "",
        "This is the card-by-card prediction for all **110 AC faces**. The linked",
        "Vassal image is the source; the [Rulebook](../rules/source-text/rulebook.md)",
        "defines the operations, and the [Rule FAQ](../rules/source-text/errata-faq.md)",
        "is the sole amendment authority. The predictions are deliberately",
        "independent of production code in `test/fixtures/action-event-contracts.txt`.",
        "Each row has one core state change to verify; multi-effect events",
        "also have branch and rule-specific behavior tests in `test/action-events.test.cjs`.",
        "",
        "The contract expects a PoG-like card-specific event object with",
        "`canPlay` and `apply`. Each card test applies its deterministic branch",
        "and die result to a game fixture, then checks the changed domain state.",
        "Political-only R54–R55/W54–W55 expose `politicalValue` instead of an",
        "Action Phase event. Metadata-only event registration cannot satisfy",
        "the suite.",
        "",
        "## Interpretation decisions and remaining uncertainty",
        "",
        "- The FAQ says **W25** in its forced-attack exclusion. The W25 image",
        "  is Far East Recruitment; [W26](../../assets/cards/action/AC-White-26.png)",
        "  is the forced-attack card. Tests apply the exclusion to W26 as the",
        "  contextually matching card and assert W25 is a partisan event. This is",
        "  an explicit inference from the card faces and FAQ wording.",
        "- [R39](../../assets/cards/action/AC-Red-39.png) is titled “End of RED",
        "  In Fighting?” but its printed operative text attempts to end **WHITE**",
        "  In Fighting. The effect test follows operative text.",
        "- R1–R3, R24, W4–W5, W7, W17 and R35 have branch selection; only the",
        "  selected branch may execute. Deterministic d6 inputs cover the named",
        "  outcome; boundary and alternative tests are added for critical cards.",
        "- R54–R55 and W54–W55 are Political Phase cards. Influence's printed",
        "  base values are 1 on 1–3, 2 on 4–5 and 3 on 6, before card-specific",
        "  DRMs. They cannot be action events.",
        "- Event text beyond the image-checked R1–R3, R45 and W1 remains a",
        "  **most likely reading** from segmented OCR and targeted image review.",
        "  The tests are intentionally red until each event is implemented and",
        "  checked against its full image. Ambiguous unit abbreviations must be",
        "  matched to counter IDs before an event can become fully verified.",
        "",
        "## Second review of test completeness",
        "",
        "`npm run test:audit` confirms 110/110 numbered AC contracts and 31/31",
        "effect families with state assertions. The action-event suite has 110",
        "card-specific checks plus 42 multi-branch, timing, prerequisite and",
        "FAQ checks; its initial run is 152/152 failing because the event module",
        "does not exist yet. No test is skipped or marked TODO.",
        "",
        "The suite does not yet prove every secondary effect or every d6",
        "outcome on every card. Exact counter identity, map placement and",
        "multi-turn persistence need further checks when handlers are built.",
        "A passing per-card test will establish the primary state effect, not",
        "by itself certify the full printed event. The five fully image-checked",
        "events remain distinguished from the other event hypotheses.",
        "",
    ]
    for side, heading in (("R", "RED"), ("W", "WHITE")):
        lines += [f"## {heading} action cards", "",
                  "| Card | Predicted executable effect | Core test assertion |",
                  "| --- | --- | --- |"]
        for code, kind, target, branch, die, quantity, meaning, image in records:
            if not code.startswith(side):
                continue
            core = f"`{kind}` → {target}"
            if branch:
                core += f"; branch `{branch}`"
            if die != "1":
                core += f"; d6={die}"
            lines.append(f"| [{code}]({image}) | {meaning} | {core} |")
        lines.append("")
    TARGET.write_text("\n".join(lines), encoding="utf-8")
    print(f"Wrote {len(records)} effect hypotheses -> {TARGET}")


if __name__ == "__main__":
    main()
