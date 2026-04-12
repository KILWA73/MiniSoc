const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, TableOfContents, AlignmentType, PageNumber, Header, Footer, ImageRun, LevelFormat, Table, TableRow, TableCell, BorderStyle, WidthType, ShadingType, PageOrientation } = require('docx');

const inputFile = process.argv[2];
if (!inputFile) {
    console.error("Usage: node build_pfe.js <data.json>");
    process.exit(1);
}

let data;
try {
    data = JSON.parse(fs.readFileSync(inputFile, 'utf-8'));
} catch (e) {
    console.error("Failed to parse input JSON");
    process.exit(1);
}

const children = [];
const meta = data.project_metadata || {};

// Standard content width for A4 with 1" margins (2880 DXA for margins)
const CONTENT_WIDTH = 11906 - 2834; // approx 9072 DXA (2.5cm = 1417 DXA * 2)

// Utility for adding a standard section
const addSection = (title, content, headingLevel = HeadingLevel.HEADING_1) => {
    if (!content) return;
    children.push(new Paragraph({
        text: title,
        heading: headingLevel,
        pageBreakBefore: true
    }));
    children.push(new Paragraph({
        children: [new TextRun(content)],
        spacing: { before: 240, after: 240 },
        alignment: AlignmentType.JUSTIFIED
    }));
};

// 1. Title Page
children.push(new Paragraph({
    text: meta.institution || "Nom de l'Institution",
    heading: HeadingLevel.HEADING_2,
    alignment: AlignmentType.CENTER,
    spacing: { before: 400, after: 1200 }
}));

if (meta.logo_path && fs.existsSync(meta.logo_path)) {
    children.push(new Paragraph({
        children: [new ImageRun({
            type: "png",
            data: fs.readFileSync(meta.logo_path),
            transformation: { width: 100, height: 100 },
            altText: { title: "Logo", description: "Institution Logo", name: "Logo" }
        })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 1200 }
    }));
}

children.push(new Paragraph({
    text: "MÉMOIRE DE PROJET DE FIN D'ÉTUDES",
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { before: 1200, after: 400 }
}));

children.push(new Paragraph({
    text: meta.title || "Titre du PFE",
    heading: HeadingLevel.TITLE,
    alignment: AlignmentType.CENTER,
    spacing: { before: 400, after: 1200 }
}));

children.push(new Paragraph({
    text: "Réalisé par: " + (meta.author || "Auteur"),
    alignment: AlignmentType.CENTER,
    spacing: { after: 1200 }
}));

if (meta.supervisors) {
    children.push(new Paragraph({
        text: "Sous la direction de: " + meta.supervisors.join(", "),
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 }
    }));
}

if (meta.academic_year) {
    children.push(new Paragraph({
        text: "Année Académique: " + meta.academic_year,
        alignment: AlignmentType.CENTER,
        spacing: { before: 2400 }
    }));
}

// 2. Front Matter
const fm = data.front_matter || {};
addSection("Dédicace", fm.dedication);
addSection("Remerciements", fm.acknowledgements);
addSection("Résumé", fm.abstract_fr);
addSection("Abstract", fm.abstract_en);

// 3. Table of Contents - CRITICAL: HeadingLevel only, no custom styles
children.push(new Paragraph({
    text: "Sommaire",
    heading: HeadingLevel.HEADING_1,
    pageBreakBefore: true
}));
children.push(new TableOfContents("Table des matières", {
    hyperlink: true,
    headingStyleRange: "1-3",
}));

// 4. Main Chapters
if (data.chapters) {
    data.chapters.forEach(chap => {
        children.push(new Paragraph({
            text: chap.title,
            heading: HeadingLevel.HEADING_1,
            pageBreakBefore: true
        }));
        
        if (chap.blocks) {
            chap.blocks.forEach(block => {
                if (block.type === 'paragraph') {
                    children.push(new Paragraph({
                        children: [new TextRun(block.text)],
                        spacing: { before: 120, after: 120 },
                        alignment: AlignmentType.JUSTIFIED
                    }));
                } else if (block.type === 'heading2') {
                    children.push(new Paragraph({
                        text: block.text,
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 240, after: 120 }
                    }));
                } else if (block.type === 'heading3') {
                    children.push(new Paragraph({
                        text: block.text,
                        heading: HeadingLevel.HEADING_3,
                        spacing: { before: 240, after: 120 }
                    }));
                } else if (block.type === 'list') {
                    const ref = block.style === 'number' ? 'numbers' : 'bullets';
                    block.items.forEach(item => {
                        children.push(new Paragraph({
                            children: [new TextRun(item)],
                            numbering: { reference: ref, level: 0 },
                            spacing: { before: 60, after: 60 },
                            alignment: AlignmentType.JUSTIFIED
                        }));
                    });
                } else if (block.type === 'table') {
                    // CRITICAL: Dual widths (columnWidths + cell width)
                    const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
                    const borders = { top: border, bottom: border, left: border, right: border };
                    const colCount = block.rows[0].length;
                    const colWidth = Math.floor(CONTENT_WIDTH / colCount);
                    
                    children.push(new Table({
                        width: { size: CONTENT_WIDTH, type: WidthType.DXA },
                        columnWidths: Array(colCount).fill(colWidth),
                        rows: block.rows.map(row => new TableRow({
                            children: row.map(cell => new TableCell({
                                borders,
                                width: { size: colWidth, type: WidthType.DXA },
                                shading: { fill: cell.header ? "D5E8F0" : "FFFFFF", type: ShadingType.CLEAR },
                                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                                children: [new Paragraph({ 
                                    text: cell.text, 
                                    alignment: cell.header ? AlignmentType.CENTER : AlignmentType.LEFT 
                                })]
                            }))
                        })),
                        spacing: { before: 240, after: 240 }
                    }));
                } else if (block.type === 'image' || block.type === 'diagram') {
                    try {
                        const path = block.path;
                        if (fs.existsSync(path)) {
                            const ext = path.split('.').pop().toLowerCase();
                            const imgType = (ext === 'jpg' || ext === 'jpeg') ? "jpeg" : "png";
                            
                            children.push(new Paragraph({
                                children: [new ImageRun({
                                    type: imgType,
                                    data: fs.readFileSync(path),
                                    transformation: { width: block.width || 400, height: block.height || 300 },
                                    altText: { title: block.type === 'diagram' ? "Diagramme" : "Figure", description: block.caption || "Image", name: block.type === 'diagram' ? "Diagramme" : "Figure" }
                                })],
                                alignment: AlignmentType.CENTER,
                                spacing: { before: 240, after: 120 }
                            }));
                            if (block.caption) {
                                children.push(new Paragraph({
                                    children: [new TextRun({ text: block.caption, italics: true, size: 20 })],
                                    alignment: AlignmentType.CENTER,
                                    spacing: { after: 240 }
                                }));
                            }
                        }
                    } catch (err) {
                        console.error("Warning: Could not load " + block.type + " " + block.path);
                    }
                }
            });
        }
    });
}


// 5. Back Matter
const bm = data.back_matter || {};
addSection("Conclusion Générale", bm.conclusion);

if (bm.bibliography && bm.bibliography.length > 0) {
    children.push(new Paragraph({
        text: "Bibliographie",
        heading: HeadingLevel.HEADING_1,
        pageBreakBefore: true
    }));
    bm.bibliography.forEach((ref, idx) => {
        children.push(new Paragraph({
            children: [
                new TextRun({ text: `[${idx + 1}] `, bold: true }),
                new TextRun(`${ref.authors}, `),
                new TextRun({ text: `"${ref.title}"`, italics: true }),
                new TextRun(`, ${ref.publisher}, ${ref.year}.`),
                ref.url ? new TextRun({ text: ` Disponible sur: ${ref.url}`, color: "0000FF" }) : new TextRun("")
            ],
            spacing: { before: 120, after: 60 },
            alignment: AlignmentType.JUSTIFIED
        }));
    });
}

if (bm.appendices) {
    bm.appendices.forEach(app => {
        addSection(app.title, app.content);
    });
}

// DOCX Generation with "Perfect Docs" Configuration
const doc = new Document({
    numbering: {
        config: [
            {
                reference: "bullets",
                levels: [{
                    level: 0,
                    format: LevelFormat.BULLET,
                    text: "•",
                    alignment: AlignmentType.LEFT,
                    style: { paragraph: { indent: { left: 720, hanging: 360 } } }
                }]
            },
            {
                reference: "numbers",
                levels: [{
                    level: 0,
                    format: LevelFormat.DECIMAL,
                    text: "%1.",
                    alignment: AlignmentType.LEFT,
                    style: { paragraph: { indent: { left: 720, hanging: 360 } } }
                }]
            }
        ]
    },
    styles: {
        default: {
            document: {
                run: { font: "Arial", size: 24 }, // Arial is universally supported/perfect
                paragraph: { spacing: { line: 360 } }
            }
        },
        paragraphStyles: [
            // IMPORTANT: Overriding built-in Heading IDs for TOC compatibility
            { 
                id: "Heading1", 
                name: "Heading 1", 
                basedOn: "Normal", 
                next: "Normal", 
                quickFormat: true, 
                run: { size: 32, bold: true, color: "000000", font: "Arial" }, 
                paragraph: { spacing: { before: 480, after: 240 }, outlineLevel: 0 } 
            },
            { 
                id: "Heading2", 
                name: "Heading 2", 
                basedOn: "Normal", 
                next: "Normal", 
                quickFormat: true, 
                run: { size: 28, bold: true, color: "000000", font: "Arial" }, 
                paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1 } 
            },
            { 
                id: "Heading3", 
                name: "Heading 3", 
                basedOn: "Normal", 
                next: "Normal", 
                quickFormat: true, 
                run: { size: 24, bold: true, color: "000000", font: "Arial" }, 
                paragraph: { spacing: { before: 180, after: 120 }, outlineLevel: 2 } 
            }
        ]
    },
    sections: [{
        properties: {
            page: {
                size: { width: 11906, height: 16838 }, // A4
                margin: { top: 1417, right: 1417, bottom: 1417, left: 1417 } // 2.5cm
            }
        },
        headers: {
            default: new Header({
                children: [
                    new Paragraph({
                        children: [new TextRun({ text: meta.title || "Rapport PFE", italics: true, color: "666666", size: 18 })],
                        alignment: AlignmentType.RIGHT
                    })
                ]
            })
        },
        footers: {
            default: new Footer({
                children: [
                    new Paragraph({
                        children: [
                            new TextRun("Page "),
                            new TextRun({ children: [PageNumber.CURRENT] }),
                            new TextRun(" sur "),
                            new TextRun({ children: [PageNumber.TOTAL_PAGES] })
                        ],
                        alignment: AlignmentType.CENTER
                    })
                ]
            })
        },
        children: children
    }]
});

const outputFileName = data.output_file || "pfe_perfect_rapport.docx";
Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync(outputFileName, buffer);
    console.log("✅ Perfect DOCX generated successfully at " + outputFileName);
}).catch(err => {
    console.error("Packer Error:", err);
});


