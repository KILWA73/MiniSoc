#!/usr/bin/env python3
"""
Universal PDF reader — auto-detects document type and applies the right strategy.

Usage:
  python scripts/read_pdf.py <path>                    # full read
  python scripts/read_pdf.py <path> --pages 10         # first N pages only
  python scripts/read_pdf.py <path> --tables           # focus on table extraction
  python scripts/read_pdf.py <path> --forms            # extract form fields
  python scripts/read_pdf.py <path> --rasterize        # force image output (scanned mode)
"""
import sys
import argparse
from pathlib import Path
from typing import Any, List, Optional, Tuple

try:
    import fitz  # type: ignore
except ImportError:
    fitz = None

try:
    import pdfplumber  # type: ignore
except ImportError:
    pdfplumber = None

try:
    from pypdf import PdfReader  # type: ignore
except ImportError:
    pypdf_reader = None
else:
    pypdf_reader = PdfReader


def detect_type(doc: Any) -> Tuple[str, float]:
    """Heuristic document type detection."""
    sample_pages = min(3, len(doc))
    text_chars = sum(len(doc[i].get_text()) for i in range(sample_pages))
    avg = text_chars / sample_pages if sample_pages else 0.0

    if avg < 50:
        return "scanned", avg

    page = doc[0]
    if page.rect.width > page.rect.height:
        return "slides", avg

    return "text", avg


def rasterize_pages(doc: Any, limit: int, out_dir: str = "/tmp") -> List[str]:
    """Save pages as PNG images for visual reading."""
    if not fitz:
        print("Install pymupdf: pip install pymupdf --break-system-packages -q")
        sys.exit(1)

    output_path = Path(out_dir)
    output_path.mkdir(parents=True, exist_ok=True)
    paths = []
    for i in range(min(limit, len(doc))):
        mat = fitz.Matrix(2.0, 2.0)  # type: ignore
        pix = doc[i].get_pixmap(matrix=mat)
        out = output_path / f"page_{i+1}.png"
        pix.save(str(out))
        paths.append(str(out))
        print(f"  Rasterized page {i+1} → {out}")
    return paths


def extract_text(doc: Any, limit: int) -> None:
    """Extract text page by page with per-page cap."""
    for i in range(min(limit, len(doc))):
        text = doc[i].get_text().strip()
        if text:
            print(f"\n--- Page {i+1} ---")
            print(text[:3000])


def extract_tables(path: str) -> None:
    """Extract tables using pdfplumber (more accurate than fitz for tables)."""
    if not pdfplumber:
        print("Install pdfplumber: pip install pdfplumber --break-system-packages -q")
        sys.exit(1)

    with pdfplumber.open(path) as pdf:  # type: ignore
        found: int = 0
        for i, page in enumerate(pdf.pages):
            tables = page.extract_tables()
            for j, table in enumerate(tables):  # type: ignore
                found += 1
                print(f"\n=== Page {i+1}, Table {j+1} ===")
                for row in table:
                    print([cell or "" for cell in row])
        if found == 0:
            print("No tables detected. Try Strategy A (text extraction) instead.")
        else:
            print(f"\nTotal tables found: {found}")
            print("Tip: offer to export to CSV if the user wants the data.")


def extract_forms(path: str) -> None:
    """Extract PDF form fields using pypdf."""
    if not pypdf_reader:
        print("Install pypdf: pip install pypdf --break-system-packages -q")
        sys.exit(1)

    reader = pypdf_reader(path)  # type: ignore
    fields = reader.get_fields()
    if fields:
        print("\n=== Form Fields ===")
        for name, field in fields.items():
            value = field.get("/V", "[empty]")
            field_type = field.get("/FT", "unknown")
            print(f"  [{field_type}] {name}: {value}")
    else:
        print("No form fields detected in this PDF.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Universal PDF reader")
    parser.add_argument("path", help="Path to PDF file")
    parser.add_argument("--pages", type=int, default=None,
                        help="Max pages to read (default: all)")
    parser.add_argument("--tables", action="store_true",
                        help="Extract tables using pdfplumber")
    parser.add_argument("--forms", action="store_true",
                        help="Extract form fields")
    parser.add_argument("--rasterize", action="store_true",
                        help="Force rasterization (for scanned PDFs)")
    args = parser.parse_args()

    if not fitz:
        print("Install pymupdf: pip install pymupdf --break-system-packages -q")
        sys.exit(1)

    path = args.path
    doc = fitz.open(path)  # type: ignore
    doc_type, avg_chars = detect_type(doc)
    total = len(doc)
    limit = args.pages or total

    print(f"PDF: {Path(path).name}")
    print(f"Pages: {total} | Detected type: {doc_type} | Avg chars/page: {avg_chars:.0f}")
    if doc.metadata:
        print(f"Metadata: title={doc.metadata.get('title', 'N/A')} | "
              f"author={doc.metadata.get('author', 'N/A')}")
    print("=" * 70)

    if args.tables:
        extract_tables(path)
    elif args.forms:
        extract_forms(path)
    elif args.rasterize or doc_type == "scanned":
        print(f"STRATEGY: Rasterizing pages for visual reading (type={doc_type})...")
        saved = rasterize_pages(doc, limit)
        print(f"\n{len(saved)} page image(s) saved.")
        print("Use 'view' tool on each /tmp/page_N.png to read content visually.")
    else:
        print(f"STRATEGY: Text extraction (type={doc_type})")
        extract_text(doc, limit)


if __name__ == "__main__":
    main()

