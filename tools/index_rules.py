"""Index printed rule numbers to exact PDF pages in the extracted source corpus."""

import csv
import re
from pathlib import Path

from pypdf import PdfReader


ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    "rulebook": ROOT / "sources/pdf/ToCv2 Rulebook MAY 2020 v2.3.pdf",
    "supplement": ROOT / "sources/pdf/ToCv2 Supplement MAY 2020 v2.3p.pdf",
}
HEADING = re.compile(r"^\s*((?:[1-9]|1[0-9])\.\d{1,3})\s+([^\n]{3,100})")


def main():
    rows = []
    seen = set()
    for doc, path in SOURCES.items():
        for page_no, page in enumerate(PdfReader(path).pages, 1):
            if page_no <= 2:
                continue
            for line in (page.extract_text() or "").splitlines():
                match = HEADING.match(line)
                if not match:
                    continue
                section, title = match.groups()
                # Supplement p.7 prints a contents outline immediately before
                # the actual 15.1 text. Later 15.x headings are references here.
                if doc == "supplement" and page_no == 7 and (
                    section.startswith(("15.2", "15.3", "15.4", "15.5", "15.6"))
                    or (section.startswith("15.1") and section != "15.1")
                ):
                    continue
                key = (doc, section)
                if key in seen:
                    continue
                seen.add(key)
                rows.append(
                    {
                        "document": doc,
                        "section": section,
                        "heading_as_extracted": title.strip(),
                        "pdf_page": page_no,
                        "text_anchor": f"docs/rules/source-text/{doc}.md#pdf-page-{page_no}",
                    }
                )
    path = ROOT / "data/rule_sections.csv"
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    print(f"Indexed {len(rows)} numbered sections")


if __name__ == "__main__":
    main()
