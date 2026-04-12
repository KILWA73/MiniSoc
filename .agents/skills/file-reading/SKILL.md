---
name: file-reading
description: |
  Use this skill the moment a file path appears under /mnt/user-data/uploads/, inside an uploaded_files block, inside a file_path tag, or when the user says "the file I uploaded", "the attached document", or "the file I sent". This skill is a router: it tells you WHICH tool or library to use for each file type (pdf, docx, xlsx, csv, json, images, zip, epub, pptx) so you always read content correctly. Trigger BEFORE attempting to open any uploaded file. Do NOT use this skill if the file content is already visible in a <documents> block — you already have it; skip directly to answering.
---

> Load "references/format-map.md" before proceeding.



# File Reading — Format Router

## Step 0 — Is the content already in context?

> **Check first:** Is the file content visible in a `<documents>` or similar block?  
> - YES → Skip this skill. Read from context directly.  
> - NO → Continue to Step 1.



## Step 1 — Identify the extension

| Extension | Tool/Library | Notes |
|---|---|---|
| `.pdf` | Use `pdf-reading` skill; fallback: `pymupdf` / `fitz` | Never `cat` |
| `.docx`, `.doc` | `pandoc` → markdown, or `python-docx` | Never `cat` |
| `.xlsx`, `.xls`, `.ods` | `pandas.read_excel()` or `openpyxl` | Never `cat` |
| `.csv`, `.tsv` | `pandas.read_csv()` | Safe as text |
| `.json`, `.jsonl` | `json.load()` or `jq` | Safe as text |
| `.txt`, `.md`, `.html`, `.py`, `.js`, `.ts`, `.yaml`, `.toml`, `.xml` | `view` tool or `cat` | Plain text — safe |
| `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.bmp` | Pass directly as image to Claude | Never `cat` |
| `.zip`, `.tar.gz`, `.tar.bz2` | `unzip -l` (inspect first), then extract | Always list before extracting |
| `.epub` | `ebooklib` or extract as zip → parse `content.opf` | Treat as zip |
| `.pptx`, `.ppt` | Use `pptx` skill if available; fallback: `python-pptx` | Never `cat` |
| `.db`, `.sqlite`, `.sqlite3` | `sqlite3` Python module | Use `sql-database` skill |



## Step 2 — Apply the tool

### PDF Files
```bash
pip install pymupdf --break-system-packages -q
python3 -c "
import fitz
doc = fitz.open('/mnt/user-data/uploads/file.pdf')
for i, p in enumerate(doc):
    print(f'=== Page {i+1} ===')
    print(p.get_text()[:3000])
"
```
→ See `pdf-reading` skill for full strategy (scanned, tables, forms).

### Spreadsheets (.xlsx / .csv)
```python
import pandas as pd

# xlsx
df = pd.read_excel("/mnt/user-data/uploads/file.xlsx", sheet_name=None)
for sheet, data in df.items():
    print(f"=== Sheet: {sheet} ===")
    print(data.head(10).to_string())
    print(f"Shape: {data.shape}")

# csv
df = pd.read_csv("/mnt/user-data/uploads/file.csv")
print(df.head(10).to_string())
print(f"Columns: {list(df.columns)} | Shape: {df.shape}")
```

### JSON / JSONL
```python
import json
with open("/mnt/user-data/uploads/file.json") as f:
    data = json.load(f)
print(json.dumps(data, indent=2)[:5000])
```

### ZIP Archives
```bash
# Always inspect before extracting
unzip -l /mnt/user-data/uploads/file.zip

# Extract only after reviewing manifest
unzip /mnt/user-data/uploads/file.zip -d /tmp/extracted/
# Then route each extracted file through this same decision tree
```

### Images
> Do NOT `cat` or `open()` an image file as text.  
> Pass it directly as an image attachment to Claude using the `view` tool.



## Safety Rules (Always Apply)

- **Never `cat` a binary file** (PDF, DOCX, XLSX, PPTX, image) — output is garbage and wastes context.
- **Never assume a file is empty** — verify with `wc -l` or `ls -lh` first.
- **For large files (>5 MB or >1,000 rows):** sample first. Use `head()`, `--pages N`, or chunk reading.
- **For ZIP archives:** always run `unzip -l` to inspect manifest before extracting.
- **For images:** always use the visual `view` tool — never read bytes as text.



## References

See `references/format-map.md` for the complete extension → tool mapping table with edge cases.