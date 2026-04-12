---
name: diagram-generator
description: |
  Generate beautiful, professional UML diagrams and visual diagrams rendered as interactive SVG/HTML directly in the chat. Use this skill whenever the user asks to: - Draw, generate, create, or show any UML diagram (sequence, class, flowchart, activity, state, ER, component, use case, C4, deployment, timing, Gantt, mind map) - Visualize architecture, system design, data flow, workflows, processes - Create professional diagrams that look like those from Lucidchart, draw.io, PlantUML, or Mermaid live editor - Produce diagrams styled with dark themes, color-coded layers, or corporate visual styles - Say things like "diagram this", "show me the flow", "draw a class diagram", "make a sequence diagram", "visualize the architecture" Always use this skill — even for quick requests — to produce pixel-perfect, styled diagrams instead of plain text boxes.
---

> Load "references/styles.md" and "references/svg-patterns.md" before proceeding.



# Diagram Generator Skill

Generate professional, internet-quality UML and technical diagrams rendered as inline SVG — styled exactly like the best online tools (Mermaid, draw.io, PlantUML modern themes, Lucidchart).



## Step 1 — Understand the Request

Identify:
1. **Diagram type** — see the full list below
2. **Theme/style** — if not specified, pick the best fit (default: Modern Dark or Clean Light)
3. **Content** — entities, actors, classes, steps, flows from the user's description



## Step 2 — Choose a Diagram Type

| Type | When to use |
|---|---|
| **Sequence** | Object interactions over time, API calls, auth flows |
| **Class** | OOP structure, attributes, methods, inheritance |
| **Flowchart / Activity** | Process logic, decision trees, BPM |
| **State** | Object state transitions, finite state machines |
| **ER Diagram** | Database schema, entities & relationships |
| **Component** | System architecture, module dependencies |
| **Use Case** | Actor interactions with system features |
| **C4 Context** | System-level architecture overview |
| **Deployment** | Servers, containers, cloud infrastructure |
| **Mind Map** | Hierarchical idea trees |
| **Gantt** | Project timelines |
| **Network** | Infrastructure, nodes, connections |



## Step 3 — Apply a Visual Style

Read `references/styles.md` for the complete CSS/SVG specifications.

### Quick Style Reference

**Modern Dark** (default for technical/architecture diagrams)
- Background: `#1e1e2e`, Node fill: `#313244`, Accent: `#89b4fa` (blue), Text: `#cdd6f4`
- Borders: `#45475a`, Shadows, rounded corners (8px)

**Clean Light** (default for business/process diagrams)
- Background: `#ffffff`, Node fill: `#f8f9fa`, Accent: `#4285f4` (Google blue)
- Borders: `#dee2e6`, Light shadows, 6px radius

**Pastel Corporate** (presentations, stakeholder docs)
- Soft blues `#dbeafe`, greens `#dcfce7`, purples `#f3e8ff`, oranges `#ffedd5`
- White background, `#374151` text

**AWS / Cloud Style**
- Orange header `#ff9900`, Blue `#232f3e` dark panels, white labels

**GitHub Dark**
- `#0d1117` bg, `#161b22` cards, `#58a6ff` links, `#30363d` borders



## Step 4 — Render as SVG in the Visualizer

Use the `show_widget` tool to produce a **hand-crafted SVG** that matches the chosen style. Do NOT use Mermaid text — produce polished SVG directly.

### SVG Construction Rules

1. **Canvas**: always set `viewBox` properly; use `width="100%"` for responsiveness
2. **Fonts**: use `font-family: 'Segoe UI', system-ui, -apple-system, sans-serif`
3. **Arrows**: use `<defs><marker>` with `markerEnd` for clean arrowheads
4. **Shadows**: use `<filter id="shadow">` with `feDropShadow`
5. **Text**: center-align in nodes with `text-anchor="middle"` and `dominant-baseline="middle"`
6. **Spacing**: minimum 80px between nodes, 40px padding inside boxes
7. **Borders**: always use `rx` and `ry` for rounded corners (6–12px)
8. **Legends**: add a small legend box when color-coding means something
9. **Labels on arrows**: use `<text>` positioned at midpoint with background rect

### Sequence Diagram Rules
- Lifelines: vertical dashed lines (`stroke-dasharray="6,3"`)
- Actors: rectangle (system) or stick figure (human)
- Messages: horizontal arrows with labels above
- Activation boxes: narrow filled rectangles on lifelines
- Return messages: dashed arrows

### Class Diagram Rules
- 3-section box: name (header colored), attributes, methods
- Relationships: solid line (association), dashed (dependency), hollow triangle (inheritance), diamond (composition/aggregation)
- Label multiplicity (`1`, `*`, `0..1`) near endpoints

### Flowchart Rules
- Oval/rounded rect: start/end (colored differently)
- Rectangle: process
- Diamond: decision (always label YES/NO branches)
- Parallelogram: input/output
- Flow direction: top-to-bottom preferred

### ER Diagram Rules
- Rectangles with primary key underlined or bolded
- Crow's foot notation for cardinality
- Attribute ellipses optional — keep clean

### Component / Architecture Rules
- Use distinct colors per layer (frontend, backend, DB, external)
- Group with dashed boundary boxes labeled with layer name
- Use icons (simple SVG shapes) to indicate type (cylinder for DB, cloud shape for external)



## Step 5 — Quality Checklist

Before finalizing:
- [ ] All text is readable (min 12px, contrast ratio ≥ 4.5:1)
- [ ] Arrows don't overlap nodes
- [ ] Diagram fits in viewBox without clipping
- [ ] Color is used consistently (same color = same concept)
- [ ] Title is present
- [ ] Legend added if 3+ colors used for different meanings



## Examples

**User**: "Draw a sequence diagram for user login"
→ Read styles.md → Pick Modern Dark → SVG with Actor, LoginPage, AuthService lifelines → horizontal arrows for request/response

**User**: "Class diagram for an e-commerce system"
→ Clean Light style → Classes: Product, Order, Customer, Cart → inheritance, association arrows with multiplicity

**User**: "Architecture diagram for a microservices app"
→ AWS/Cloud or Modern Dark → Color-coded layers: API Gateway, Services, DB, Message Queue → component boxes with connecting arrows

**User**: "Flowchart for password reset flow"
→ Pastel Corporate → Start oval → decision diamonds → process boxes → labeled YES/NO branches



## Read Next

- `references/styles.md` — Full CSS variable specs, color palettes, and SVG patterns for each theme
- `references/svg-patterns.md` — Ready-to-use SVG snippets: arrows, shadows, lifelines, class boxes, etc.