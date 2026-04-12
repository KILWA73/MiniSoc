# Format Map — File Extension → Tool Reference

Complete extension → tool mapping for the `file-reading` skill.

---

## Category 1 — Documents

| Extension | Library/Tool | Install | Notes |
|---|---|---|---|
| `.pdf` | `fitz` (pymupdf) | `pip install pymupdf` | Text PDFs; scanned→rasterize |
| `.pdf` (tables) | `pdfplumber` | `pip install pdfplumber` | Table extraction only |
| `.pdf` (forms) | `pypdf` | `pip install pypdf` | Form fields |
| `.docx` | `python-docx` | `pip install python-docx` | Full OOXML access |
| `.docx` (text only) | `pandoc` | system install | `pandoc file.docx -t markdown` |
| `.doc` | `pandoc` | system install | Old binary Word — pandoc only |
| `.odt` | `pandoc` | system install | LibreOffice format |
| `.rtf` | `pandoc` | system install | Rich text |
| `.txt` | `cat` / `view` | built-in | Plain text, always safe |
| `.md`, `.rst` | `cat` / `view` | built-in | Markup, treat as text |

---

## Category 2 — Spreadsheets

| Extension | Library/Tool | Install | Notes |
|---|---|---|---|
| `.xlsx`, `.xlsm` | `pandas.read_excel()` | `pip install openpyxl` | Modern Excel (OOXML) |
| `.xls` | `pandas.read_excel()` | `pip install xlrd` | Old binary Excel (xlrd required) |
| `.ods` | `pandas.read_excel()` | `pip install odfpy` | LibreOffice spreadsheet |
| `.csv` | `pandas.read_csv()` | built-in pandas | Always try UTF-8 first |
| `.tsv` | `pandas.read_csv(sep='\t')` | built-in pandas | Tab-separated |

**Encoding issues with CSV:**
```python
# Try these in order until one works:
pd.read_csv(path, encoding='utf-8')
pd.read_csv(path, encoding='latin-1')
pd.read_csv(path, encoding='cp1252')    # Windows Excel export
```

---

## Category 3 — Data & Config

| Extension | Library/Tool | Install | Notes |
|---|---|---|---|
| `.json` | `json.load()` | built-in | Standard library |
| `.jsonl` | `json.loads()` line by line | built-in | One JSON object per line |
| `.yaml`, `.yml` | `yaml.safe_load()` | `pip install pyyaml` | MUST use safe_load, not load |
| `.toml` | `tomllib` (Py 3.11+) or `tomli` | `pip install tomli` | Config files |
| `.xml` | `xml.etree.ElementTree` | built-in | Use defusedxml to prevent XXE |
| `.ini`, `.cfg` | `configparser` | built-in | Configuration files |
| `.env` | `python-dotenv` | `pip install python-dotenv` | Environment variable files |

---

## Category 4 — Images

| Extension | View Method | Notes |
|---|---|---|
| `.png`, `.jpg`, `.jpeg` | Pass directly as image to Claude | NEVER cat |
| `.webp`, `.gif`, `.bmp` | Pass directly as image to Claude | NEVER cat |
| `.tiff`, `.tif` | Pillow → convert to PNG first | `pip install Pillow` |
| `.svg` | Read as text (it's XML) | View source directly |
| `.heic`, `.heif` | `pillow-heif` plugin | `pip install pillow-heif` |

---

## Category 5 — Archives

| Extension | Inspect Tool | Extract Tool | Notes |
|---|---|---|---|
| `.zip` | `unzip -l file.zip` | `unzip file.zip -d /tmp/out/` | Most common |
| `.tar.gz`, `.tgz` | `tar tzf file.tar.gz` | `tar xzf file.tar.gz -C /tmp/out/` | Unix convention |
| `.tar.bz2` | `tar tjf file.tar.bz2` | `tar xjf file.tar.bz2 -C /tmp/out/` | |
| `.tar.xz` | `tar tJf file.tar.xz` | `tar xJf file.tar.xz -C /tmp/out/` | |
| `.7z` | `7z l file.7z` | `7z x file.7z -o /tmp/out/` | `pip install py7zr` for Python |
| `.rar` | `unrar l file.rar` | `unrar x file.rar /tmp/out/` | Requires `unrar` system package |

**Rule:** Always inspect manifest BEFORE extracting. Never extract to current directory.

---

## Category 6 — Code & Notebooks

| Extension | Action | Notes |
|---|---|---|
| `.py`, `.js`, `.ts`, `.go`, `.rs` | `cat` / `view` | Plain text, safe |
| `.ipynb` | `cat` + parse JSON | JSON format — use `json.load()` to read cells |
| `.html`, `.css` | `cat` / `view` | Plain text |
| `.sql` | `cat` / `view` | Plain text |
| `.sh`, `.bash` | `cat` / `view` | Plain text |

---

## Category 7 — Presentations

| Extension | Library/Tool | Install | Notes |
|---|---|---|---|
| `.pptx` | `python-pptx` | `pip install python-pptx` | Modern PowerPoint |
| `.ppt` | `pandoc` | system install | Old binary format — limited support |
| `.key` | Not supported | — | Apple Keynote — not extractable |

---

## Category 8 — E-books & Other

| Extension | Library/Tool | Install | Notes |
|---|---|---|---|
| `.epub` | `ebooklib` | `pip install ebooklib` | Or unzip and parse OPF |
| `.mobi`, `.azw` | `ebook-convert` | Calibre CLI | Convert to epub first |
| `.db`, `.sqlite` | `sqlite3` | built-in | Start with `sqlite3 file.db .tables` |

---

## Decision Flowchart (Quick Reference)

```
File uploaded?
├── Content already in <documents> block? → Skip skill, read from context
├── Extension = .pdf → pdf-reading skill
├── Extension = .docx/.doc → pandoc or python-docx
├── Extension = .xlsx/.xls/.csv/.tsv → pandas
├── Extension = .json/.jsonl → json.load()
├── Extension = .txt/.md/.py etc → cat / view
├── Extension = .png/.jpg/.webp etc → view tool (as image)
├── Extension = .zip/.tar.gz → unzip -l (list first!)
├── Extension = .pptx → pptx skill or python-pptx
└── Unknown → ask user for format before proceeding
```
