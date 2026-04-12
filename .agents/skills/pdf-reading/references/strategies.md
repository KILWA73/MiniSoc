# PDF Reading Strategies — Reference

Full strategy guide for each detected document type.

---

## Type Detection Reference

| Avg chars/page | Layout | Detected As |
|---|---|---|
| < 50 | Any | `scanned` — no selectable text |
| ≥ 50 | Landscape (W > H) | `slides` — presentation format |
| ≥ 50 | Portrait (H > W) | `text` — standard document |

**Always detect before choosing a strategy.** Do not assume.

---

## Strategy A — Text Documents (Default)

**When:** `avg_chars ≥ 50`, portrait orientation  
**Libraries:** `pymupdf` (fitz)  
**Install:** `pip install pymupdf --break-system-packages -q`

**Best for:** Reports, articles, contracts, books, academic papers

**Approach:**
1. Read metadata (title, author, creation date)
2. Read pages up to limit (default: all; >50 pages → use sampling)
3. Cap output at 3,000 chars/page to preserve context
4. Report page numbers with headings

**Limitations:** Cannot extract tables accurately — use Strategy C for table-heavy PDFs.

---

## Strategy B — Scanned PDFs (Image-Based)

**When:** `avg_chars < 50` — no selectable text  
**Libraries:** `pymupdf` for rasterization; Claude's `view` tool for reading  
**Install:** `pip install pymupdf --break-system-packages -q`

**Best for:** Photocopied documents, old scans, photos of pages, fax outputs

**Approach:**
1. Rasterize each page at 2x resolution (Matrix(2.0, 2.0))
2. Save to `/tmp/page_N.png`
3. Use `view` tool on each image
4. Read content visually and summarize

**Tell the user:** "This PDF contains no extractable text — I'm reading it visually, page by page."

**Limitations:**
- Handwritten content is unreliable
- Complex tables in scans are harder to extract accurately
- Very long scanned documents (>20 pages) should be sampled

---

## Strategy C — Table Extraction

**When:** User asks for tables, financial data, schedules, or structured grids  
**Libraries:** `pdfplumber`  
**Install:** `pip install pdfplumber --break-system-packages -q`

**Best for:** Financial statements, data tables, comparison grids, invoices

**Approach:**
1. Open with pdfplumber
2. Call `page.extract_tables()` on each page
3. Print each table with page/table index
4. Offer to export to CSV

**Why pdfplumber over fitz?** `pdfplumber` uses spatial analysis to detect cell boundaries — much more accurate than fitz's raw text stream for tables.

**Limitations:**
- Won't work on scanned table PDFs (use Strategy B + visual reading)
- Very complex merged-cell tables may parse incorrectly

---

## Strategy D — Slide Decks

**When:** `page.rect.width > page.rect.height` (landscape pages)  
**Libraries:** `pymupdf` for both text and rasterization  

**Best for:** PowerPoint exports, presentation decks, training materials

**Approach:**
1. Detect landscape orientation
2. Extract text per slide (usually sparse — 50–200 chars per slide)
3. If text is sparse, rasterize and use view tool for visual context
4. Summarize by slide number with key point per slide

**Tip:** For slide decks, always offer to extract speaker notes separately (stored in annotation layers).

---

## Strategy E — PDF Forms

**When:** User asks about form fields, filled-in data, checkboxes, or form values  
**Libraries:** `pypdf`  
**Install:** `pip install pypdf --break-system-packages -q`

**Best for:** Government forms, application forms, invoices with input fields

**Approach:**
1. Call `PdfReader.get_fields()`
2. Print field name, type (`/FT`), and current value (`/V`)
3. If no fields → tell user this is not an interactive form PDF

---

## Large Document Sampling Protocol (>50 pages)

For documents over 50 pages, never read everything. Follow this order:

| Read Order | Pages | Why |
|---|---|---|
| 1 | Page 1 | Cover — title, date, author, context |
| 2 | Pages 2–5 | Table of contents (if present) |
| 3 | First page of each section | Section overview |
| 4 | Last page | Conclusions, summary, recommendations |
| 5 | On demand | User asks about specific section → re-read |

Always tell the user: `"This is a N-page document. I read pages 1, 3–5, and [last page]. Ask me to go deeper into any section."`

---

## Output Template

```
## PDF Summary — <filename>

- **Type:** [text / scanned / slides / form]
- **Pages:** N total (read: M pages)
- **Title:** [from metadata or inferred]
- **Author:** [if available]

### Key Content
[Structured summary by section, with page references]

### Tables Found
[Count and page numbers, or "None detected"]

### Next Steps
- Read specific section? → Tell me which pages or section title
- Export tables to CSV? → I can do that
- Read form fields? → Confirm if this is a fillable form
```
