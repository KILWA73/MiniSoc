# Template docx-js — Rapport PFE Marocain

Ce fichier contient le squelette docx-js complet pour produire un rapport PFE
conforme aux normes marocaines. Lire `/mnt/skills/public/docx/SKILL.md` en
parallèle pour les règles de base (listes, tableaux, images, etc.).

## Installation

```bash
npm install -g docx
```

## Squelette principal

```javascript
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, VerticalAlign, PageNumber, PageBreak, LevelFormat,
  NumberFormat, TabStopType, TabStopPosition, ImageRun
} = require('docx');
const fs = require('fs');

// ─── CONSTANTES ──────────────────────────────────────────────────────────────
const FONT = "Times New Roman";
const CODE_FONT = "Courier New";
const A4_WIDTH  = 11906; // DXA
const A4_HEIGHT = 16838; // DXA
const MARGIN_TOP    = 1440; // 1 inch
const MARGIN_BOTTOM = 1440;
const MARGIN_LEFT   = 2160; // 1.5 inch (reliure)
const MARGIN_RIGHT  = 1440;
const CONTENT_WIDTH = A4_WIDTH - MARGIN_LEFT - MARGIN_RIGHT; // 8306 DXA

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function body(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: 360, after: 120 }, // 1.5 interligne, 6pt après
    children: [new TextRun({ text, font: FONT, size: 24, ...opts })]
  });
}

function heading1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 480, after: 240 },
    children: [new TextRun({ text, font: FONT, size: 32, bold: true })]
  });
}

function heading2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 360, after: 180 },
    children: [new TextRun({ text, font: FONT, size: 28, bold: true })]
  });
}

function heading3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 240, after: 120 },
    children: [new TextRun({ text, font: FONT, size: 24, bold: true })]
  });
}

function caption(text) {
  // Légende Figure/Tableau
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 200 },
    children: [new TextRun({ text, font: FONT, size: 20, italics: true })]
  });
}

function codeBlock(text) {
  return new Paragraph({
    spacing: { before: 120, after: 120 },
    border: {
      left: { style: BorderStyle.SINGLE, size: 6, color: "2E75B6", space: 6 }
    },
    shading: { fill: "F5F5F5", type: ShadingType.CLEAR },
    children: [new TextRun({ text, font: CODE_FONT, size: 20 })]
  });
}

function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}

// ─── EN-TÊTE ET PIED DE PAGE ──────────────────────────────────────────────────

function makeHeader(etablissement) {
  return new Header({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "AAAAAA", space: 4 } },
        children: [new TextRun({
          text: `${etablissement} — Rapport de Projet de Fin d'Études`,
          font: FONT, size: 18, italics: true, color: "555555"
        })]
      })
    ]
  });
}

function makeFooter() {
  return new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ font: FONT, size: 18, children: [PageNumber.CURRENT] })
        ]
      })
    ]
  });
}

// ─── PAGE DE GARDE ────────────────────────────────────────────────────────────

function pageDeGarde(data) {
  // data = { universite, ecole, filiere, titre, sousTitre, etudiant, cne,
  //          encadrantAcad, encadrantPro, entreprise, anneeUniv }
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 480 },
      children: [new TextRun({ text: `[LOGO_UNIVERSITE] ${data.universite}  |  ${data.ecole} [LOGO_ECOLE]`,
        font: FONT, size: 22, bold: true })] }),

    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 960, after: 240 },
      children: [new TextRun({ text: "Rapport de Projet de Fin d'Études",
        font: FONT, size: 28, bold: true })] }),

    data.filiere && new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 960 },
      children: [new TextRun({ text: `Filière : ${data.filiere}`, font: FONT, size: 24 })] }),

    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 480, after: 240 },
      children: [new TextRun({ text: data.titre, font: FONT, size: 36, bold: true })] }),

    data.sousTitre && new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 960 },
      children: [new TextRun({ text: data.sousTitre, font: FONT, size: 28, italics: true })] }),

    new Paragraph({ alignment: AlignmentType.LEFT, spacing: { before: 480, after: 120 },
      children: [new TextRun({ text: `Réalisé par : ${data.etudiant}`, font: FONT, size: 24 }),
                 new TextRun({ text: `  (CNE : ${data.cne})`, font: FONT, size: 22, color: "555555" })] }),

    new Paragraph({ alignment: AlignmentType.LEFT, spacing: { after: 120 },
      children: [new TextRun({ text: `Encadrant académique : ${data.encadrantAcad}`, font: FONT, size: 24 })] }),

    data.encadrantPro && new Paragraph({ alignment: AlignmentType.LEFT, spacing: { after: 480 },
      children: [new TextRun({ text: `Encadrant professionnel : ${data.encadrantPro}`, font: FONT, size: 24 })] }),

    data.entreprise && new Paragraph({ alignment: AlignmentType.LEFT, spacing: { after: 480 },
      children: [new TextRun({ text: `Entreprise d'accueil : ${data.entreprise}`, font: FONT, size: 24 })] }),

    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 960 },
      border: { top: { style: BorderStyle.SINGLE, size: 4, color: "AAAAAA", space: 4 } },
      children: [new TextRun({ text: `Année Universitaire ${data.anneeUniv}`, font: FONT, size: 24, bold: true })] }),

    pageBreak()
  ].filter(Boolean);
}

// ─── TABLEAU STANDARD ────────────────────────────────────────────────────────

function stdTable(headers, rows) {
  // headers: string[], rows: string[][]
  const colW = Math.floor(CONTENT_WIDTH / headers.length);
  const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
  const borders = { top: border, bottom: border, left: border, right: border };

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map(h => new TableCell({
      borders,
      width: { size: colW, type: WidthType.DXA },
      shading: { fill: "1F4E79", type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [new Paragraph({ alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: h, font: FONT, size: 22, bold: true, color: "FFFFFF" })] })]
    }))
  });

  const dataRows = rows.map((row, ri) => new TableRow({
    children: row.map(cell => new TableCell({
      borders,
      width: { size: colW, type: WidthType.DXA },
      shading: { fill: ri % 2 === 0 ? "FFFFFF" : "EBF3FB", type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [new Paragraph({ children: [new TextRun({ text: cell, font: FONT, size: 22 })] })]
    }))
  }));

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: headers.map(() => colW),
    rows: [headerRow, ...dataRows]
  });
}

// ─── DOCUMENT PRINCIPAL ────────────────────────────────────────────────────────

async function generatePFEReport(reportData) {
  // reportData.sections = tableau de sections, chacune avec { type, content }
  // Adapté selon le contenu réel du rapport généré

  const header = makeHeader(reportData.etablissement || "[Établissement]");
  const footer = makeFooter();

  const doc = new Document({
    styles: {
      default: { document: { run: { font: FONT, size: 24 } } },
      paragraphStyles: [
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal",
          run: { size: 32, bold: true, font: FONT, color: "1F4E79" },
          paragraph: { spacing: { before: 480, after: 240 }, outlineLevel: 0 } },
        { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal",
          run: { size: 28, bold: true, font: FONT, color: "2E75B6" },
          paragraph: { spacing: { before: 360, after: 180 }, outlineLevel: 1 } },
        { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal",
          run: { size: 24, bold: true, font: FONT },
          paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 2 } },
      ]
    },
    numbering: {
      config: [
        { reference: "bullets", levels: [{
          level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]},
        { reference: "numbers", levels: [{
          level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]}
      ]
    },
    sections: [{
      properties: {
        page: {
          size: { width: A4_WIDTH, height: A4_HEIGHT },
          margin: { top: MARGIN_TOP, bottom: MARGIN_BOTTOM, left: MARGIN_LEFT, right: MARGIN_RIGHT }
        }
      },
      headers: { default: header },
      footers: { default: footer },
      children: [
        // Insérer ici les éléments générés par les helpers ci-dessus
        // Ex: ...pageDeGarde(reportData.coverPage),
        //     heading1("Introduction Générale"),
        //     body("..."),
        //     stdTable(["Colonne 1", "Colonne 2"], [["Val 1", "Val 2"]]),
        //     caption("Tableau 1.1 : Environnement de développement"),
        // etc.
      ]
    }]
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync("rapport_pfe.docx", buffer);
  console.log("✅ rapport_pfe.docx généré avec succès");
}

generatePFEReport({ etablissement: "[Établissement]" });
```

## Validation

```bash
python /mnt/skills/public/docx/scripts/office/validate.py rapport_pfe.docx
```

## Notes importantes

- **Police** : Times New Roman pour tout le corps (norme académique marocaine)
- **Interligne** : 1.5 (`line: 360` en DXA)
- **Marge gauche** : 1.5 pouces (reliure spirale ou thermocollée)
- **Justification** : `AlignmentType.JUSTIFIED` pour tout le corps
- **Couleurs titres** : Bleu marine `1F4E79` (Heading1), bleu `2E75B6` (Heading2)
- **Code** : `Courier New` 10pt avec bordure gauche bleue et fond gris clair
- Ne jamais utiliser `\n` — utiliser des Paragraphes séparés
- Ne jamais utiliser de bullets unicode — utiliser `LevelFormat.BULLET`
