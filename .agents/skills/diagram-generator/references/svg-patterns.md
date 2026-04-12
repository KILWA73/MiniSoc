# SVG Patterns & Ready-to-Use Templates

Copy-paste these complete SVG scaffolds for each diagram type. Replace placeholder values with actual content.

---

## Sequence Diagram Template (Modern Dark, 3 actors)

```xml
<svg viewBox="0 0 700 500" xmlns="http://www.w3.org/2000/svg" width="100%">
  <defs>
    <filter id="s">
      <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="rgba(0,0,0,0.5)"/>
    </filter>
    <marker id="a" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
      <polygon points="0 0,10 3.5,0 7" fill="#89b4fa"/>
    </marker>
    <marker id="ad" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
      <polygon points="0 0,10 3.5,0 7" fill="#bac2de"/>
    </marker>
  </defs>
  <!-- Background -->
  <rect width="700" height="500" fill="#1e1e2e"/>
  <!-- Title -->
  <text x="350" y="28" fill="#cdd6f4" font-size="16" font-weight="700"
    font-family="'Segoe UI',system-ui,sans-serif" text-anchor="middle">Diagram Title</text>

  <!-- Actor 1 box: x=120 -->
  <rect x="60" y="44" width="120" height="40" rx="6" fill="#313244" stroke="#89b4fa" stroke-width="1.5" filter="url(#s)"/>
  <text x="120" y="68" fill="#cdd6f4" font-size="13" font-weight="600" font-family="'Segoe UI',system-ui,sans-serif" text-anchor="middle">Actor1</text>
  <!-- Lifeline 1 -->
  <line x1="120" y1="84" x2="120" y2="470" stroke="#585b70" stroke-width="1" stroke-dasharray="6,3"/>

  <!-- Actor 2 box: x=350 -->
  <rect x="290" y="44" width="120" height="40" rx="6" fill="#313244" stroke="#cba6f7" stroke-width="1.5" filter="url(#s)"/>
  <text x="350" y="68" fill="#cdd6f4" font-size="13" font-weight="600" font-family="'Segoe UI',system-ui,sans-serif" text-anchor="middle">Actor2</text>
  <line x1="350" y1="84" x2="350" y2="470" stroke="#585b70" stroke-width="1" stroke-dasharray="6,3"/>

  <!-- Actor 3 box: x=580 -->
  <rect x="520" y="44" width="120" height="40" rx="6" fill="#313244" stroke="#a6e3a1" stroke-width="1.5" filter="url(#s)"/>
  <text x="580" y="68" fill="#cdd6f4" font-size="13" font-weight="600" font-family="'Segoe UI',system-ui,sans-serif" text-anchor="middle">Actor3</text>
  <line x1="580" y1="84" x2="580" y2="470" stroke="#585b70" stroke-width="1" stroke-dasharray="6,3"/>

  <!-- Message 1: Actor1 → Actor2 at y=130 -->
  <line x1="125" y1="130" x2="345" y2="130" stroke="#89b4fa" stroke-width="1.5" marker-end="url(#a)"/>
  <rect x="180" y="116" width="90" height="16" rx="3" fill="#1e1e2e" opacity="0.85"/>
  <text x="225" y="127" fill="#bac2de" font-size="11" font-style="italic" font-family="'Segoe UI',system-ui,sans-serif" text-anchor="middle">request()</text>

  <!-- Activation box on Actor2 -->
  <rect x="345" y="130" width="10" height="80" fill="#cba6f7" opacity="0.7"/>

  <!-- Message 2: Actor2 → Actor3 at y=160 -->
  <line x1="355" y1="160" x2="575" y2="160" stroke="#a6e3a1" stroke-width="1.5" marker-end="url(#a)"/>
  <rect x="415" y="146" width="90" height="16" rx="3" fill="#1e1e2e" opacity="0.85"/>
  <text x="460" y="157" fill="#bac2de" font-size="11" font-style="italic" font-family="'Segoe UI',system-ui,sans-serif" text-anchor="middle">query()</text>

  <!-- Message 3: Actor3 → Actor2 return (dashed) at y=200 -->
  <line x1="575" y1="200" x2="356" y2="200" stroke="#bac2de" stroke-width="1.5" stroke-dasharray="6,3" marker-end="url(#ad)"/>
  <rect x="415" y="186" width="90" height="16" rx="3" fill="#1e1e2e" opacity="0.85"/>
  <text x="460" y="197" fill="#bac2de" font-size="11" font-style="italic" font-family="'Segoe UI',system-ui,sans-serif" text-anchor="middle">result</text>

  <!-- Message 4: Actor2 → Actor1 return (dashed) at y=220 -->
  <line x1="345" y1="220" x2="126" y2="220" stroke="#bac2de" stroke-width="1.5" stroke-dasharray="6,3" marker-end="url(#ad)"/>
  <rect x="180" y="206" width="90" height="16" rx="3" fill="#1e1e2e" opacity="0.85"/>
  <text x="225" y="217" fill="#bac2de" font-size="11" font-style="italic" font-family="'Segoe UI',system-ui,sans-serif" text-anchor="middle">response</text>
</svg>
```

---

## Flowchart Template (Clean Light)

```xml
<svg viewBox="0 0 500 600" xmlns="http://www.w3.org/2000/svg" width="100%">
  <defs>
    <filter id="s"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(60,64,67,0.2)"/></filter>
    <marker id="a" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
      <polygon points="0 0,10 3.5,0 7" fill="#4285f4"/>
    </marker>
  </defs>
  <rect width="500" height="600" fill="#ffffff"/>
  <text x="250" y="30" fill="#202124" font-size="16" font-weight="700"
    font-family="'Segoe UI',system-ui,sans-serif" text-anchor="middle">Flow Title</text>

  <!-- Start (oval) -->
  <ellipse cx="250" cy="70" rx="70" ry="25" fill="#34a853" stroke="#2d9248" stroke-width="1.5" filter="url(#s)"/>
  <text x="250" y="75" fill="#fff" font-size="13" font-weight="600" font-family="'Segoe UI',system-ui,sans-serif" text-anchor="middle">Start</text>
  <line x1="250" y1="95" x2="250" y2="125" stroke="#4285f4" stroke-width="1.5" marker-end="url(#a)"/>

  <!-- Process box -->
  <rect x="170" y="125" width="160" height="50" rx="6" fill="#f8f9fa" stroke="#4285f4" stroke-width="1.5" filter="url(#s)"/>
  <text x="250" y="155" fill="#202124" font-size="13" font-weight="600" font-family="'Segoe UI',system-ui,sans-serif" text-anchor="middle">Process Step</text>
  <line x1="250" y1="175" x2="250" y2="210" stroke="#4285f4" stroke-width="1.5" marker-end="url(#a)"/>

  <!-- Decision diamond -->
  <polygon points="250,210 340,255 250,300 160,255" fill="#fff3cd" stroke="#fbbc04" stroke-width="1.5" filter="url(#s)"/>
  <text x="250" y="259" fill="#202124" font-size="12" font-weight="600" font-family="'Segoe UI',system-ui,sans-serif" text-anchor="middle">Decision?</text>
  <!-- YES path -->
  <line x1="250" y1="300" x2="250" y2="340" stroke="#4285f4" stroke-width="1.5" marker-end="url(#a)"/>
  <text x="264" y="324" fill="#34a853" font-size="11" font-weight="600" font-family="'Segoe UI',system-ui,sans-serif">YES</text>
  <!-- NO path -->
  <line x1="340" y1="255" x2="420" y2="255" stroke="#4285f4" stroke-width="1.5" marker-end="url(#a)"/>
  <text x="350" y="248" fill="#ea4335" font-size="11" font-weight="600" font-family="'Segoe UI',system-ui,sans-serif">NO</text>

  <!-- End (oval) -->
  <ellipse cx="250" cy="370" rx="70" ry="25" fill="#ea4335" stroke="#d03010" stroke-width="1.5" filter="url(#s)"/>
  <text x="250" y="375" fill="#fff" font-size="13" font-weight="600" font-family="'Segoe UI',system-ui,sans-serif" text-anchor="middle">End</text>
</svg>
```

---

## Class Diagram Template (Pastel Corporate)

Key pattern for each class box:
- Header rect (colored, `rx=8`), body rect covers the lower radius
- Divider line between attributes and methods
- Relationship arrows use specific markers per type

Colors per domain:
- Entity/Model: blue header `#3b82f6`
- Controller: purple header `#8b5cf6`
- Service: green header `#10b981`
- Repository/DAO: orange header `#f59e0b`
- External: gray header `#6b7280`

---

## Architecture Diagram Template (AWS Style)

Layer colors with dashed boundary boxes:
- Frontend: `#e8f5e9` / `#43a047`
- Backend / API: `#e3f2fd` / `#1976d2`
- Database: `#fff3e0` / `#f57c00`
- Message Queue: `#fce4ec` / `#c62828`
- External: `#f3e5f5` / `#7b1fa2`

Shapes:
- Service box: `rect rx=6`
- Database: cylinder (ellipse + rect + ellipse)
- Queue: parallelogram or rounded rect
- Load Balancer: hexagon or wide rect
- Cloud/External: dashed boundary

---

## ER Diagram Template (Clean Light)

Table box pattern:
```xml
<!-- Table header -->
<rect x="X" y="Y" width="W" height="32" rx="6" fill="#4285f4"/>
<text x="X+W/2" y="Y+21" fill="white" font-size="13" font-weight="700" text-anchor="middle">TableName</text>
<!-- Rows: alternating #f8f9fa / #ffffff -->
<rect x="X" y="Y+32" width="W" height="24" fill="#f8f9fa"/>
<text x="X+10" y="Y+48" fill="#202124" font-size="11" font-family="monospace">🔑 id: INT PK</text>
<rect x="X" y="Y+56" width="W" height="24" fill="#ffffff"/>
<text x="X+10" y="Y+72" fill="#202124" font-size="11" font-family="monospace">  name: VARCHAR</text>
```

Crow's foot notation (render at line endpoints):
- One: single vertical tick `|`
- Many: three lines (fork shape)
- Zero-or-one: circle + tick
- Zero-or-many: circle + fork
