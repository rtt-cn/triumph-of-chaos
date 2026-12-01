"""OCR every PDF page as a second extraction layer for image/vector text.

This is a completeness aid, not authoritative rule text. Embedded-text output
in source-text is normally more accurate; graphical tables may exist only here.
"""

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess
import tempfile


ROOT = Path(__file__).resolve().parents[1]
PDFTOPPM = Path(r"C:\Users\about\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\poppler\Library\bin\pdftoppm.exe")
TESSERACT = Path(r"C:\Program Files\Tesseract-OCR\tesseract.exe")
SOURCES = {
    "rulebook": "ToCv2 Rulebook MAY 2020 v2.3.pdf",
    "supplement": "ToCv2 Supplement MAY 2020 v2.3p.pdf",
    "errata-faq": "ToCv2 Errata FAQ MAY 2020 v2.3p.pdf",
    "playaids": "Triumph of Chaos Playaids v2.3p May 20 2020b.pdf",
}


def ocr(path: Path) -> str:
    result = subprocess.run(
        [str(TESSERACT), str(path), "stdout", "--psm", "11", "-l", "eng"],
        check=True,
        capture_output=True,
    )
    return result.stdout.decode("utf-8", errors="replace").strip()


def main() -> None:
    out_dir = ROOT / "docs/rules/ocr-backup"
    out_dir.mkdir(parents=True, exist_ok=True)
    for slug, name in SOURCES.items():
        with tempfile.TemporaryDirectory() as temp:
            prefix = Path(temp) / "page"
            subprocess.run(
                [str(PDFTOPPM), "-r", "120", "-png", str(ROOT / "sources/pdf" / name), str(prefix)],
                check=True,
                capture_output=True,
            )
            pages = sorted(Path(temp).glob("page-*.png"))
            with ThreadPoolExecutor(max_workers=4) as pool:
                texts = list(pool.map(ocr, pages))
        lines = [
            f"# Supplemental OCR: {name}",
            "",
            "This is unverified OCR of the rendered pages. Compare with the PDF.",
            "It may recover text inside diagrams omitted by embedded-text extraction.",
            "",
        ]
        for i, content in enumerate(texts, 1):
            lines.extend([f"## PDF page {i}", "", "```text", content, "```", ""])
        (out_dir / f"{slug}.md").write_text("\n".join(lines), encoding="utf-8")
        print(f"{slug}: {len(pages)} pages")


if __name__ == "__main__":
    main()
