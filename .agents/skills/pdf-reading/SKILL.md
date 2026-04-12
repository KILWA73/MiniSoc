---
name: pdf-reading
description: |
  Use this skill any time you need to READ, INSPECT, EXTRACT, or ANALYZE the CONTENTS of a PDF file. Triggers: "read this PDF", "what does this PDF say", "summarize this document", "extract the table from this PDF", "analyze this report", "what's in the attached PDF", user uploads a .pdf file and asks about its content, "get the text from this PDF", "OCR this scanned document", "extract form fields". This skill auto-detects document type and applies the correct strategy. Do NOT use for PDF creation, merging, splitting, or watermarking — use the `pdf` skill for those tasks.
---

> Load "references/strategies.md" before proceeding.



# PDF Reading — Content Extraction & Inspection

## Step 0 — Detect Document Type First

Run this before choosing an extraction strategy:

```python
import fitz  # pymupdf

doc = fitz.open("/mnt/user-data/uploads/file.pdf")
sample = min(3, len(doc))
total_chars = sum(len(doc[i].get_text()) for i in range(sample))
avg_chars = total_chars / sample if sample else 0

page0 = doc[0]
is_landscape = page0.rect.width > page0.rect.height

if avg_chars < 50:
    doc_type = "scanned"
elif is_landscape:
    doc_type = "slides"
else:
    doc_type = "text"

print(f"Pages: {len(doc)} | Type: {doc_type} | Avg chars/page: {avg_chars:.0f}")
```

| Detected Type | Strategy |
|---|---|
| `text` | Direct fitz text extraction |
| `scanned` | Rasterize → pass images to Claude (view tool) |
| `slides` | Page-by-page rasterization (landscape layout) |
| Contains tables | Use `pdfplumber` for table extraction |
| Contains form fields | Use `pypdf` form reader |



## Strategy A — Text Extraction (Text-Based PDFs)

```bash
pip install pymupdf --break-system-packages -q
```

```bash
python scripts/read_pdf.py /mnt/user-data/uploads/file.pdf
```

Or inline:
```python
import fitz

doc = fitz.open("/mnt/user-data/uploads/file.pdf")
print(f"Pages: {len(doc)} | Title: {doc.metadata.get('title', 'Unknown')}")
print("=" * 60)

for i, page in enumerate(doc):
    text = page.get_text().strip()
    if text:
        print(f"\n--- Page {i+1} ---")
        print(text[:3000])  # cap per page to preserve context
```



## Strategy B — Scanned PDFs (Image-Based)

When `avg_chars < 50`, no selectable text exists. Rasterize and read visually:

```python
import fitz

doc = fitz.open("/mnt/user-data/uploads/file.pdf")
for i, page in enumerate(doc):
    mat = fitz.Matrix(2.0, 2.0)   # 2x zoom for readability
    pix = page.get_pixmap(matrix=mat)
    out_path = f"/tmp/page_{i+1}.png"
    pix.save(out_path)
    print(f"Saved page {i+1} → {out_path}")
```

Then use the `view` tool on each `/tmp/page_N.png` to read content visually.  
Tell the user: "This is a scanned PDF — I'm reading it visually page by page."



## Strategy C — Table Extraction

```bash
pip install pdfplumber --break-system-packages -q
```

```python
import pdfplumber

with pdfplumber.open("/mnt/user-data/uploads/file.pdf") as pdf:
    for i, page in enumerate(pdf.pages):
        tables = page.extract_tables()
        for j, table in enumerate(tables):
            print(f"\n=== Page {i+1}, Table {j+1} ===")
            for row in table:
                print(row)
```

After extraction, offer: "Would you like me to export these tables to CSV?"



## Strategy D — Form Fields

```bash
pip install pypdf --break-system-packages -q
```

```python
from pypdf import PdfReader

reader = PdfReader("/mnt/user-data/uploads/form.pdf")
fields = reader.get_fields()
if fields:
    print("=== Form Fields ===")
    for name, field in fields.items():
        print(f"  {name}: {field.get('/V', '[empty]')}")
else:
    print("No form fields detected.")
```



## Large Documents — Sampling Strategy (>50 pages)

Do NOT read all pages. Follow this protocol:
1. Read page 1 (cover/title page)
2. Find and read the table of contents (usually pages 2–5)
3. Read first page of each major section
4. Read last page (conclusions or summary)
5. Answer the user's question; offer to re-read specific sections on demand

Always tell the user which pages you read: `"I read pages 1, 3–5, 12, 45, and the final page."`



## Output Format

End every PDF reading session with:
```
## PDF Summary — <filename>

- **Type:** [text / scanned / slides / form]
- **Pages:** N (read: M of N)
- **Key content:** [structured summary]
- **Tables found:** [count and page numbers, or "none"]
- **Next steps:** [offer to re-read specific pages or export data]
```