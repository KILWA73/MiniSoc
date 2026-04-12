# Diagram Style Reference

Full CSS/SVG specifications for every supported visual theme.

---

## Theme 1: Modern Dark (Catppuccin-inspired)
> Best for: Architecture, technical docs, developer audiences

```
Background:       #1e1e2e
Surface/Card:     #313244
Surface Alt:      #45475a
Border:           #585b70
Primary Accent:   #89b4fa   (blue)
Secondary:        #cba6f7   (purple)
Success:          #a6e3a1   (green)
Warning:          #f9e2af   (yellow)
Error:            #f38ba8   (red)
Info:             #89dceb   (teal)
Text Primary:     #cdd6f4
Text Secondary:   #bac2de
Text Muted:       #a6adc8
Shadow:           rgba(0,0,0,0.4)
```

SVG Filter (shadow):
```xml
<filter id="shadow-dark" x="-10%" y="-10%" width="120%" height="130%">
  <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="rgba(0,0,0,0.5)"/>
</filter>
```

Arrow marker (dark):
```xml
<defs>
  <marker id="arrow-dark" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
    <polygon points="0 0, 10 3.5, 0 7" fill="#89b4fa"/>
  </marker>
  <marker id="arrow-dashed-dark" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
    <polygon points="0 0, 10 3.5, 0 7" fill="#bac2de"/>
  </marker>
</defs>
```

---

## Theme 2: Clean Light (Google Material-inspired)
> Best for: Business diagrams, presentations, non-developer audiences

```
Background:       #ffffff
Surface/Card:     #f8f9fa
Surface Alt:      #e9ecef
Border:           #dee2e6
Primary Accent:   #4285f4   (Google blue)
Secondary:        #34a853   (green)
Tertiary:         #fbbc04   (yellow)
Danger:           #ea4335   (red)
Purple:           #9334e6
Text Primary:     #202124
Text Secondary:   #5f6368
Text Muted:       #9aa0a6
Shadow:           rgba(60,64,67,0.15)
```

SVG Filter (shadow):
```xml
<filter id="shadow-light" x="-10%" y="-10%" width="120%" height="130%">
  <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(60,64,67,0.2)"/>
</filter>
```

Arrow marker (light):
```xml
<defs>
  <marker id="arrow-light" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
    <polygon points="0 0, 10 3.5, 0 7" fill="#4285f4"/>
  </marker>
</defs>
```

---

## Theme 3: Pastel Corporate
> Best for: Executive decks, stakeholder presentations, product diagrams

```
Background:       #f9fafb
Layer Blue:       #dbeafe  (border: #93c5fd, text: #1e40af)
Layer Green:      #dcfce7  (border: #86efac, text: #166534)
Layer Purple:     #f3e8ff  (border: #d8b4fe, text: #6b21a8)
Layer Orange:     #ffedd5  (border: #fdba74, text: #9a3412)
Layer Pink:       #fce7f3  (border: #f9a8d4, text: #9d174d)
Layer Gray:       #f3f4f6  (border: #d1d5db, text: #374151)
Text Primary:     #111827
Text Secondary:   #374151
Border subtle:    #e5e7eb
```

---

## Theme 4: GitHub Dark
> Best for: README documentation, open-source projects

```
Background:       #0d1117
Surface:          #161b22
Surface Alt:      #21262d
Border:           #30363d
Primary Accent:   #58a6ff   (blue link)
Success:          #3fb950
Warning:          #d29922
Error:            #f85149
Purple:           #bc8cff
Text Primary:     #c9d1d9
Text Secondary:   #8b949e
```

---

## Theme 5: AWS Architecture
> Best for: Cloud infrastructure, DevOps, system deployment diagrams

```
Background:       #f8f8f8 or #ffffff
AWS Orange:       #ff9900
AWS Dark:         #232f3e
AWS Blue:         #1a73e8
Category EC2:     #f0a30a   (compute - orange)
Category S3:      #277116   (storage - green)
Category RDS:     #2e73b8   (database - blue)
Category Lambda:  #ff9900   (serverless - orange)
Category VPC:     #8c4fff   (networking - purple)
Category SQS:     #d62d20   (messaging - red)
Border dashed:    stroke-dasharray="8,4"
```

---

## Standard Diagram Dimensions

| Diagram Type | Width | Height | Node W | Node H |
|---|---|---|---|---|
| Sequence (3 actors) | 700 | 500+ | 120 | 50 |
| Sequence (5 actors) | 900 | 600+ | 120 | 50 |
| Class (3-5 classes) | 800 | 500 | 160 | auto |
| Flowchart (10 nodes) | 500 | 700 | 150 | 50 |
| ER (4-6 tables) | 800 | 600 | 180 | auto |
| Architecture (layers) | 900 | 600 | varies | 60 |
| Mind Map | 800 | 600 | varies | 40 |

---

## Typography

```
Font stack:    'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif
Mono stack:    'JetBrains Mono', 'Cascadia Code', 'Fira Code', monospace

Title:         16px bold
Node label:    13px medium (600 weight)
Sub-label:     11px regular
Arrow label:   11px italic
Attribute:     12px regular, monospace for types
```

---

## Common SVG Patterns

### Rounded Rectangle Node
```xml
<rect x="X" y="Y" width="W" height="H" rx="8" ry="8"
  fill="FILL" stroke="BORDER" stroke-width="1.5"
  filter="url(#shadow)"/>
<text x="CX" y="CY" fill="TEXT" font-size="13"
  font-family="'Segoe UI', system-ui, sans-serif"
  font-weight="600" text-anchor="middle"
  dominant-baseline="middle">Label</text>
```

### Diamond (Decision)
```xml
<polygon points="CX,TOP  RIGHT,CY  CX,BOTTOM  LEFT,CY"
  fill="FILL" stroke="BORDER" stroke-width="1.5"/>
```

### Cylinder (Database)
```xml
<ellipse cx="CX" cy="TOP+10" rx="W/2" ry="10" fill="FILL" stroke="BORDER" stroke-width="1.5"/>
<rect x="LEFT" y="TOP+10" width="W" height="H" fill="FILL" stroke="BORDER" stroke-width="1.5"/>
<ellipse cx="CX" cy="TOP+H+10" rx="W/2" ry="10" fill="FILL" stroke="BORDER" stroke-width="1.5"/>
```

### Dashed Boundary Box (Layer/Group)
```xml
<rect x="X" y="Y" width="W" height="H" rx="10"
  fill="none" stroke="COLOR" stroke-width="1.5"
  stroke-dasharray="8,4"/>
<text x="X+12" y="Y-8" fill="COLOR" font-size="11"
  font-weight="600">Layer Name</text>
```

### Lifeline (Sequence Diagram)
```xml
<!-- Actor box -->
<rect x="AX-60" y="40" width="120" height="40" rx="6"
  fill="SURFACE" stroke="ACCENT" stroke-width="1.5"/>
<text x="AX" y="65" text-anchor="middle" fill="TEXT" font-size="13" font-weight="600">Actor</text>
<!-- Dashed lifeline -->
<line x1="AX" y1="80" x2="AX" y2="BOTTOM"
  stroke="BORDER" stroke-width="1" stroke-dasharray="6,3"/>
<!-- Activation box -->
<rect x="AX-5" y="ACTIVATION_TOP" width="10" height="ACTIVATION_H"
  fill="ACCENT" opacity="0.8"/>
```

### Arrow with Label
```xml
<!-- Solid arrow -->
<line x1="X1" y1="Y" x2="X2" y2="Y"
  stroke="ACCENT" stroke-width="1.5"
  marker-end="url(#arrow)"/>
<!-- Label background -->
<rect x="LX-30" y="LY-10" width="60" height="18" rx="3"
  fill="BACKGROUND" opacity="0.9"/>
<text x="LX" y="LY+4" fill="TEXT" font-size="11"
  font-style="italic" text-anchor="middle">label()</text>
```

### Class Box (3-section UML)
```xml
<!-- Header -->
<rect x="X" y="Y" width="W" height="35" rx="8" ry="8"
  fill="ACCENT" stroke="BORDER" stroke-width="1.5"/>
<!-- Body rect (covers bottom radius of header) -->
<rect x="X" y="Y+25" width="W" height="H-25"
  fill="SURFACE" stroke="BORDER" stroke-width="1.5"/>
<!-- Divider line attributes/methods -->
<line x1="X" y1="Y+35+ATTR_H" x2="X+W" y2="Y+35+ATTR_H"
  stroke="BORDER" stroke-width="1"/>
<!-- Class name -->
<text x="X+W/2" y="Y+19" fill="WHITE" font-size="13"
  font-weight="700" text-anchor="middle">ClassName</text>
<!-- Attribute row -->
<text x="X+12" y="Y+35+14" fill="TEXT" font-size="11"
  font-family="monospace">- attribute: Type</text>
<!-- Method row -->
<text x="X+12" y="Y+35+ATTR_H+14" fill="TEXT" font-size="11"
  font-family="monospace">+ method(): void</text>
```

### Inheritance Arrow (hollow triangle)
```xml
<defs>
  <marker id="inherit" markerWidth="12" markerHeight="10"
    refX="11" refY="5" orient="auto">
    <polygon points="0 0, 12 5, 0 10"
      fill="BACKGROUND" stroke="BORDER" stroke-width="1.5"/>
  </marker>
</defs>
<line x1="X1" y1="Y1" x2="X2" y2="Y2"
  stroke="BORDER" stroke-width="1.5"
  marker-end="url(#inherit)"/>
```
