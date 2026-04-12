# Quality & Design Guidelines for PFE Reports

## 1. Input Analysis (`markitdown`)
To ingest the user's raw notes, previous theses, or datasets, ALWAYS use `markitdown`.
`python -m markitdown input_file.pdf > extracted_notes.md`
This ensures you have complete semantic access to the raw data before you begin writing chapters.

## 2. PFE Typography & Margins
- **Font:** Times New Roman or Arial. Size 12pt for body (size 24 in `docx-js` DXA).
- **Justification:** Body text MUST be Justified (`AlignmentType.JUSTIFIED`).
- **Headings:**
  - Chapitre (H1): Size 16pt, Bold. Start on a new page.
  - Section (H2): Size 14pt, Bold.
  - Sous-section (H3): Size 12pt, Bold.
- **Figures & Tables:** Every figure and table MUST have a centered caption below it (e.g., "Figure 1: Diagramme de cas d'utilisation").

## 3. Academic Lexicon (French)
Avoid casual language. Use standard transitions heavily prevalent in Maghreb/French PFE reports:
- *Introduction:* "Dans le cadre de notre projet de fin d'études..."
- *Transition:* "Il convient de noter que..." / "Par ailleurs..."
- *Conclusion:* "Pour conclure cette partie..."

## 4. Visual QA Loop
If possible, use `pdftoppm` to generate thumbnails of the final PDF and request a subagent to visually verify that the Table of Contents aligns correctly and that margins do not clip text.
