// MiniSOC - Présentation PFE
// Generates a professional 7-slide dark cybersecurity PowerPoint
// Run: node minisoc-presentation.js

const pptxgen = require("pptxgenjs");

// ─── PALETTE ────────────────────────────────────────────────────────────────
const C = {
  bg:        "0A0E1A",   // Deep navy background
  bgPanel:   "111827",   // Slightly lighter panel
  bgCard:    "161D2E",   // Card/section background
  accent:    "00D4FF",   // Electric cyan (primary accent)
  accentAlt: "7C3AED",   // Deep violet (secondary accent)
  accentGreen:"10B981",  // Emerald (positive)
  headline:  "FFFFFF",   // White headlines
  bodyText:  "CBD5E1",   // Slate 300 – body text
  muted:     "64748B",   // Slate 500 – captions
  border:    "1E293B",   // Border line color
  tag:       "1E3A5F",   // Dark blue chip background
};

const TITLE_FONT   = "Trebuchet MS";
const BODY_FONT    = "Calibri";

// Helper – fresh shadow object every call
const makeShadow = (opacity = 0.25) => ({
  type: "outer", color: "000000", blur: 10, offset: 3, angle: 135, opacity
});

// ─── BACKGROUND ─────────────────────────────────────────────────────────────
function setDarkBg(slide) {
  // Full dark background
  slide.addShape(slide.pres ? slide.pres.shapes.RECTANGLE : null, {});
  slide.background = { color: C.bg };
}

// ─── SHARED HEADER BAR ──────────────────────────────────────────────────────
function addHeaderBar(slide, pres, labelRight) {
  // top cyan strip
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 10, h: 0.07, fill: { color: C.accent }, line: { color: C.accent, width: 0 }
  });
  // MiniSOC wordmark top-left
  slide.addText("MiniSOC", {
    x: 0.35, y: 0.12, w: 2.5, h: 0.32,
    fontSize: 11, fontFace: TITLE_FONT, bold: true, color: C.accent, margin: 0
  });
  // Label top-right (slide tag)
  if (labelRight) {
    slide.addText(labelRight, {
      x: 7.5, y: 0.12, w: 2.2, h: 0.32, align: "right",
      fontSize: 9, fontFace: BODY_FONT, color: C.muted, italic: true, margin: 0
    });
  }
  // thin separator line below header
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0.5, w: 10, h: 0.015, fill: { color: C.border }, line: { color: C.border, width: 0 }
  });
}

// ─── SLIDE TITLE ────────────────────────────────────────────────────────────
function addSlideTitle(slide, title, y = 0.65) {
  slide.addText(title, {
    x: 0.5, y, w: 9, h: 0.52,
    fontSize: 26, fontFace: TITLE_FONT, bold: true, color: C.headline, margin: 0
  });
}

// ─── TECH CHIP ──────────────────────────────────────────────────────────────
function addChip(slide, pres, label, x, y, color = C.tag, textColor = C.accent) {
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w: 1.55, h: 0.32,
    fill: { color }, line: { color: textColor, width: 1 },
    shadow: makeShadow(0.12)
  });
  slide.addText(label, {
    x: x + 0.08, y: y + 0.04, w: 1.4, h: 0.24,
    fontSize: 9.5, fontFace: BODY_FONT, bold: true, color: textColor,
    align: "center", margin: 0
  });
}

// ─── FEATURE CARD ──────────────────────────────────────────────────────────
function addFeatureCard(slide, pres, icon, title, body, x, y, w = 2.65, h = 1.35) {
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w, h,
    fill: { color: C.bgCard },
    line: { color: C.border, width: 1 },
    shadow: makeShadow(0.2)
  });
  // left accent bar
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w: 0.045, h,
    fill: { color: C.accent }, line: { color: C.accent, width: 0 }
  });
  // icon circle
  slide.addShape(pres.shapes.OVAL, {
    x: x + 0.14, y: y + 0.2, w: 0.36, h: 0.36,
    fill: { color: C.accent, transparency: 80 }, line: { color: C.accent, width: 1 }
  });
  slide.addText(icon, {
    x: x + 0.12, y: y + 0.2, w: 0.38, h: 0.36,
    fontSize: 14, align: "center", valign: "middle", color: C.accent, margin: 0
  });
  slide.addText(title, {
    x: x + 0.6, y: y + 0.18, w: w - 0.75, h: 0.3,
    fontSize: 11, fontFace: TITLE_FONT, bold: true, color: C.headline, margin: 0
  });
  slide.addText(body, {
    x: x + 0.6, y: y + 0.5, w: w - 0.72, h: h - 0.62,
    fontSize: 9.5, fontFace: BODY_FONT, color: C.bodyText, margin: 0
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════════════════
async function build() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9";
  pres.author  = "MiniSOC";
  pres.title   = "MiniSOC – Présentation PFE";

  // ── SLIDE 1 – TITLE ─────────────────────────────────────────────────────
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };

    // Top cyan bar
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0, y: 0, w: 10, h: 0.07, fill: { color: C.accent }, line: { color: C.accent, width: 0 }
    });

    // Left accent panel
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0, y: 0, w: 3.0, h: 5.625,
      fill: { color: C.bgCard }, line: { color: C.bgCard, width: 0 }
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 2.98, y: 0, w: 0.045, h: 5.625,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 }
    });

    // Decorative circles (top-left panel)
    const circles = [
      { x: 0.3, y: 0.9,  r: 0.55, t: 70 },
      { x: 1.4, y: 1.8,  r: 0.9,  t: 82 },
      { x: 0.2, y: 3.1,  r: 0.7,  t: 75 },
      { x: 1.7, y: 3.9,  r: 0.45, t: 68 },
      { x: 0.8, y: 4.7,  r: 0.35, t: 60 },
    ];
    circles.forEach(c => {
      s.addShape(pres.shapes.OVAL, {
        x: c.x, y: c.y, w: c.r, h: c.r,
        fill: { color: C.accent, transparency: c.t },
        line: { color: C.accent, width: 0 }
      });
    });

    // Icon / logo letters in left panel
    s.addText("SOC", {
      x: 0.2, y: 2.0, w: 2.6, h: 1.0,
      fontSize: 52, fontFace: TITLE_FONT, bold: true,
      color: C.accent, align: "center", margin: 0
    });
    s.addText("PLATFORM", {
      x: 0.2, y: 2.9, w: 2.6, h: 0.36,
      fontSize: 9.5, fontFace: BODY_FONT, bold: true,
      color: C.muted, align: "center", charSpacing: 4, margin: 0
    });

    // Right side – main text
    s.addText("MiniSOC", {
      x: 3.4, y: 1.0, w: 6.3, h: 1.1,
      fontSize: 58, fontFace: TITLE_FONT, bold: true,
      color: C.headline, margin: 0
    });
    // Cyan underline accent
    s.addShape(pres.shapes.RECTANGLE, {
      x: 3.4, y: 2.1, w: 3.8, h: 0.055,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 }
    });
    s.addText("Plateforme de Surveillance Sécurité Centralisée", {
      x: 3.4, y: 2.22, w: 6.2, h: 0.52,
      fontSize: 16, fontFace: BODY_FONT, color: C.bodyText, italic: true, margin: 0
    });
    s.addText("Projet de Fin d'Études · Cybersécurité / SOC", {
      x: 3.4, y: 2.82, w: 6.0, h: 0.35,
      fontSize: 11, fontFace: BODY_FONT, color: C.muted, margin: 0
    });

    // Tech tags
    const tags = ["FastAPI", "React", "Wazuh", "OpenSearch", "PostgreSQL"];
    tags.forEach((t, i) => {
      addChip(s, pres, t, 3.4 + i * 1.65, 4.25, C.tag, C.accent);
    });

    // Bottom cyan bar
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0, y: 5.55, w: 10, h: 0.075,
      fill: { color: C.accentAlt }, line: { color: C.accentAlt, width: 0 }
    });
  }

  // ── SLIDE 2 – OBJECTIF ──────────────────────────────────────────────────
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };
    addHeaderBar(s, pres, "Contexte & Objectif");
    addSlideTitle(s, "Pourquoi MiniSOC ?");

    // Two column cards
    // Left – problem
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.4, y: 1.25, w: 4.35, h: 3.7,
      fill: { color: C.bgCard }, line: { color: C.border, width: 1 },
      shadow: makeShadow()
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.4, y: 1.25, w: 0.045, h: 3.7,
      fill: { color: "EF4444" }, line: { color: "EF4444", width: 0 }
    });
    s.addText("⚠", {
      x: 0.55, y: 1.35, w: 0.55, h: 0.55,
      fontSize: 20, align: "center", color: "EF4444", margin: 0
    });
    s.addText("Problème", {
      x: 1.2, y: 1.42, w: 3.2, h: 0.36,
      fontSize: 15, fontFace: TITLE_FONT, bold: true, color: C.headline, margin: 0
    });
    const problems = [
      "Alertes de sécurité dispersées, difficiles à corréler",
      "Absence de vue centralisée sur les événements",
      "Triage manuel lent et peu fiable",
      "Pas d'assistant IA pour analyser les incidents",
      "Solutions commerciales coûteuses et complexes",
    ];
    s.addText(problems.map((p, i) => ({
      text: "  " + p,
      options: { bullet: true, breakLine: i < problems.length - 1, fontSize: 10.5, color: C.bodyText }
    })), {
      x: 0.55, y: 2.05, w: 4.0, h: 2.6,
      fontFace: BODY_FONT, margin: 0
    });

    // Right – solution
    s.addShape(pres.shapes.RECTANGLE, {
      x: 5.25, y: 1.25, w: 4.35, h: 3.7,
      fill: { color: C.bgCard }, line: { color: C.border, width: 1 },
      shadow: makeShadow()
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 5.25, y: 1.25, w: 0.045, h: 3.7,
      fill: { color: C.accentGreen }, line: { color: C.accentGreen, width: 0 }
    });
    s.addText("✓", {
      x: 5.4, y: 1.35, w: 0.55, h: 0.55,
      fontSize: 22, align: "center", color: C.accentGreen, margin: 0
    });
    s.addText("Solution", {
      x: 6.05, y: 1.42, w: 3.2, h: 0.36,
      fontSize: 15, fontFace: TITLE_FONT, bold: true, color: C.headline, margin: 0
    });
    const solutions = [
      "Dashboard unifié : alertes, incidents, métriques",
      "Surveillance en temps réel via Wazuh + OpenSearch",
      "Triage guidé et gestion des incidents intégré",
      "Assistant IA pour l'analyse et les rapports",
      "Architecture moderne, open-source et extensible",
    ];
    s.addText(solutions.map((p, i) => ({
      text: "  " + p,
      options: { bullet: true, breakLine: i < solutions.length - 1, fontSize: 10.5, color: C.bodyText }
    })), {
      x: 5.4, y: 2.05, w: 4.0, h: 2.6,
      fontFace: BODY_FONT, margin: 0
    });

    // Arrow between
    s.addText("→", {
      x: 4.78, y: 2.8, w: 0.44, h: 0.55,
      fontSize: 20, align: "center", color: C.accent, bold: true, margin: 0
    });
  }

  // ── SLIDE 3 – FONCTIONNALITÉS ───────────────────────────────────────────
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };
    addHeaderBar(s, pres, "Fonctionnalités");
    addSlideTitle(s, "Ce que MiniSOC offre");

    const features = [
      { icon: "🔔", title: "Alertes temps réel", body: "Visualisation et filtrage des événements de sécurité en direct" },
      { icon: "📊", title: "Dashboard analytique", body: "KPIs, tendances, métriques de sécurité en un coup d'œil" },
      { icon: "🎯", title: "Gestion des incidents", body: "Triage, assignation et suivi du cycle de vie des incidents" },
      { icon: "🤖", title: "Assistant IA", body: "Analyse contextuelle et génération de rapports automatisée" },
      { icon: "📝", title: "Rapports", body: "Exports PDF/CSV, synthèses périodiques pour la direction" },
      { icon: "🌐", title: "Visibilité réseau", body: "Surveillance des flux, cartographie des assets et menaces" },
    ];

    // 2 × 3 grid
    const cols = [0.35, 3.6, 6.85];
    const rows = [1.25, 2.85];
    let idx = 0;
    for (const r of rows) {
      for (const c of cols) {
        addFeatureCard(s, pres, features[idx].icon, features[idx].title, features[idx].body, c, r, 2.9, 1.35);
        idx++;
      }
    }
  }

  // ── SLIDE 4 – ARCHITECTURE ──────────────────────────────────────────────
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };
    addHeaderBar(s, pres, "Architecture");
    addSlideTitle(s, "Comment ça fonctionne ?");

    // Flow nodes
    const nodes = [
      { label: "Endpoints\n& Systèmes", icon: "🖥", x: 0.25, color: "1E293B", border: C.muted },
      { label: "Wazuh\nAgent/Manager", icon: "🛡", x: 2.15, color: "1E3A5F", border: C.accentAlt },
      { label: "OpenSearch\n(Logs & Index)", icon: "🔍", x: 4.05, color: "172032", border: C.accent },
      { label: "FastAPI\nBackend", icon: "⚡", x: 5.95, color: "1A2A1F", border: C.accentGreen },
      { label: "React\nDashboard", icon: "💡", x: 7.85, color: "1E293B", border: "F59E0B" },
    ];

    const nodeW = 1.65, nodeH = 1.5, nodeY = 2.0;

    nodes.forEach((n) => {
      // Node box
      s.addShape(pres.shapes.RECTANGLE, {
        x: n.x, y: nodeY, w: nodeW, h: nodeH,
        fill: { color: n.color },
        line: { color: n.border, width: 1.5 },
        shadow: makeShadow(0.3)
      });
      // Colored top bar
      s.addShape(pres.shapes.RECTANGLE, {
        x: n.x, y: nodeY, w: nodeW, h: 0.055,
        fill: { color: n.border }, line: { color: n.border, width: 0 }
      });
      // Icon
      s.addText(n.icon, {
        x: n.x, y: nodeY + 0.15, w: nodeW, h: 0.55,
        fontSize: 24, align: "center", margin: 0
      });
      // Label
      s.addText(n.label, {
        x: n.x + 0.08, y: nodeY + 0.75, w: nodeW - 0.16, h: 0.65,
        fontSize: 9, fontFace: BODY_FONT, bold: true,
        color: C.headline, align: "center", margin: 0
      });
    });

    // Arrows between nodes
    const arrowY = nodeY + nodeH / 2 + 0.05;
    for (let i = 0; i < nodes.length - 1; i++) {
      const ax = nodes[i].x + nodeW + 0.04;
      const aw = nodes[i + 1].x - ax - 0.04;
      s.addShape(pres.shapes.LINE, {
        x: ax, y: arrowY, w: aw, h: 0,
        line: { color: C.accent, width: 1.5, endArrowType: "triangle" }
      });
    }

    // Labels under nodes
    const flowLabels = ["Logs & Events", "Collecte & Analyse", "Indexation", "API REST", "Interface SOC"];
    nodes.forEach((n, i) => {
      s.addText(flowLabels[i], {
        x: n.x, y: nodeY + nodeH + 0.14, w: nodeW, h: 0.3,
        fontSize: 8, fontFace: BODY_FONT, color: C.muted,
        align: "center", italic: true, margin: 0
      });
    });

    // Data flow label
    s.addText("Flux de données  →", {
      x: 0.25, y: 1.45, w: 5, h: 0.28,
      fontSize: 9.5, fontFace: BODY_FONT, color: C.accent, italic: true, margin: 0
    });

    // Bottom note
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.25, y: 4.3, w: 9.5, h: 0.62,
      fill: { color: C.bgCard }, line: { color: C.border, width: 1 }
    });
    s.addText("WebSocket temps réel  ·  REST API sécurisée  ·  PostgreSQL (app data)  ·  Redis (cache & rate-limiting)  ·  Auth JWT", {
      x: 0.35, y: 4.38, w: 9.3, h: 0.45,
      fontSize: 9.5, fontFace: BODY_FONT, color: C.bodyText, align: "center", margin: 0
    });
  }

  // ── SLIDE 5 – TECHNOLOGIES ──────────────────────────────────────────────
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };
    addHeaderBar(s, pres, "Stack Technique");
    addSlideTitle(s, "Technologies utilisées");

    const stacks = [
      {
        cat: "Frontend",
        color: "F59E0B",
        x: 0.35, y: 1.28, w: 2.1,
        items: ["React 18 + TypeScript", "shadcn/ui + Radix UI", "Zustand (state)", "TanStack Query", "Vite"]
      },
      {
        cat: "Backend",
        color: C.accentGreen,
        x: 2.6, y: 1.28, w: 2.1,
        items: ["FastAPI (Python)", "JWT + OAuth2", "SQLAlchemy ORM", "Pydantic v2", "Uvicorn / Gunicorn"]
      },
      {
        cat: "Sécurité / Logs",
        color: C.accentAlt,
        x: 4.85, y: 1.28, w: 2.1,
        items: ["Wazuh SIEM/EDR", "OpenSearch 2.x", "Alertes OSSEC", "Règles Sigma", "Threat Intel"]
      },
      {
        cat: "Données & Infra",
        color: C.accent,
        x: 7.1, y: 1.28, w: 2.55,
        items: ["PostgreSQL 15", "Redis (cache/jobs)", "Docker Compose", "REST + WebSocket", "CI-ready"]
      },
    ];

    stacks.forEach((st) => {
      // Column header
      s.addShape(pres.shapes.RECTANGLE, {
        x: st.x, y: st.y, w: st.w, h: 0.42,
        fill: { color: st.color }, line: { color: st.color, width: 0 }
      });
      s.addText(st.cat, {
        x: st.x + 0.1, y: st.y + 0.04, w: st.w - 0.2, h: 0.34,
        fontSize: 11, fontFace: TITLE_FONT, bold: true, color: "0A0E1A",
        align: "center", margin: 0
      });
      // Items
      s.addShape(pres.shapes.RECTANGLE, {
        x: st.x, y: st.y + 0.42, w: st.w, h: 3.55,
        fill: { color: C.bgCard }, line: { color: st.color, width: 1 }
      });
      s.addText(st.items.map((item, i) => ({
        text: item,
        options: { bullet: true, breakLine: i < st.items.length - 1, fontSize: 10, color: C.bodyText }
      })), {
        x: st.x + 0.14, y: st.y + 0.54, w: st.w - 0.28, h: 3.2,
        fontFace: BODY_FONT, margin: 0
      });
    });

    // Bottom integration label
    s.addText("Stack 100 % open-source · orienté production · modulaire et extensible", {
      x: 0.35, y: 5.0, w: 9.3, h: 0.3,
      fontSize: 9.5, fontFace: BODY_FONT, color: C.muted, align: "center", italic: true, margin: 0
    });
  }

  // ── SLIDE 6 – VALEUR / RÉSULTATS ────────────────────────────────────────
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };
    addHeaderBar(s, pres, "Apport & Valeur");
    addSlideTitle(s, "Valeur du projet");

    // Stat callouts top row
    const stats = [
      { val: "1", sub: "Dashboard unifié", color: C.accent },
      { val: "< 2s", sub: "Latence alertes temps réel", color: C.accentGreen },
      { val: "AI", sub: "Analyse & rapports assistés", color: C.accentAlt },
      { val: "∞", sub: "Évolutivité open-source", color: "F59E0B" },
    ];
    stats.forEach((st, i) => {
      const sx = 0.35 + i * 2.35;
      s.addShape(pres.shapes.RECTANGLE, {
        x: sx, y: 1.28, w: 2.1, h: 1.28,
        fill: { color: C.bgCard }, line: { color: st.color, width: 1 },
        shadow: makeShadow(0.18)
      });
      s.addShape(pres.shapes.RECTANGLE, {
        x: sx, y: 1.28, w: 2.1, h: 0.055,
        fill: { color: st.color }, line: { color: st.color, width: 0 }
      });
      s.addText(st.val, {
        x: sx, y: 1.38, w: 2.1, h: 0.62,
        fontSize: 34, fontFace: TITLE_FONT, bold: true,
        color: st.color, align: "center", margin: 0
      });
      s.addText(st.sub, {
        x: sx + 0.08, y: 2.02, w: 1.95, h: 0.44,
        fontSize: 9, fontFace: BODY_FONT, color: C.bodyText,
        align: "center", margin: 0
      });
    });

    // Value proposition blocks
    const props = [
      {
        icon: "🏢", title: "Pour l'équipe SOC",
        body: "Réduction du temps de triage · Priorisation des alertes critiques · Historique complet des incidents",
        x: 0.35, y: 2.82, w: 4.5, h: 1.55
      },
      {
        icon: "🎓", title: "Pour le jury PFE",
        body: "Architecture microservices moderne · Intégration IA · Stack production-ready · Sécurité by-design",
        x: 5.15, y: 2.82, w: 4.5, h: 1.55
      },
      {
        icon: "🚀", title: "Évolution vers un MVP réel",
        body: "Base solide pour déploiement · Connexion à des SIEM réels · Extension multi-tenant · SLA monitoring",
        x: 0.35, y: 4.55, w: 9.3, h: 0.8
      }
    ];

    props.forEach((p) => {
      s.addShape(pres.shapes.RECTANGLE, {
        x: p.x, y: p.y, w: p.w, h: p.h,
        fill: { color: C.bgCard }, line: { color: C.border, width: 1 },
        shadow: makeShadow(0.15)
      });
      s.addShape(pres.shapes.RECTANGLE, {
        x: p.x, y: p.y, w: 0.045, h: p.h,
        fill: { color: C.accent }, line: { color: C.accent, width: 0 }
      });
      s.addText(p.icon + "  " + p.title, {
        x: p.x + 0.18, y: p.y + 0.14, w: p.w - 0.3, h: 0.35,
        fontSize: 12, fontFace: TITLE_FONT, bold: true, color: C.headline, margin: 0
      });
      s.addText(p.body, {
        x: p.x + 0.18, y: p.y + 0.52, w: p.w - 0.3, h: p.h - 0.65,
        fontSize: 9.5, fontFace: BODY_FONT, color: C.bodyText, margin: 0
      });
    });
  }

  // ── SLIDE 7 – CONCLUSION ────────────────────────────────────────────────
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };

    // Top accent bar
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0, y: 0, w: 10, h: 0.07, fill: { color: C.accent }, line: { color: C.accent, width: 0 }
    });

    // Centered layout
    // Large decorative circle – bg element
    s.addShape(pres.shapes.OVAL, {
      x: 3.3, y: 0.5, w: 3.4, h: 3.4,
      fill: { color: C.accent, transparency: 93 },
      line: { color: C.accent, width: 1.5 }
    });
    s.addShape(pres.shapes.OVAL, {
      x: 3.75, y: 0.9, w: 2.5, h: 2.5,
      fill: { color: C.accentAlt, transparency: 92 },
      line: { color: C.accentAlt, width: 1 }
    });

    s.addText("MiniSOC", {
      x: 1, y: 1.2, w: 8, h: 0.85,
      fontSize: 44, fontFace: TITLE_FONT, bold: true,
      color: C.headline, align: "center", margin: 0
    });
    s.addText("Surveiller · Analyser · Réagir", {
      x: 1, y: 2.05, w: 8, h: 0.46,
      fontSize: 16, fontFace: BODY_FONT, color: C.accent,
      align: "center", italic: true, charSpacing: 2, margin: 0
    });

    // Summary bullets
    s.addText([
      { text: "Plateforme SOC complète, moderne et open-source", options: { bullet: true, breakLine: true, bold: true } },
      { text: "Wazuh + OpenSearch + FastAPI + React – stack production-ready", options: { bullet: true, breakLine: true } },
      { text: "IA intégrée pour l'analyse, triage et rapports", options: { bullet: true, breakLine: true } },
      { text: "Évolutif vers un vrai déploiement SOC en entreprise", options: { bullet: true } },
    ], {
      x: 1.5, y: 3.0, w: 7, h: 1.7,
      fontSize: 11, fontFace: BODY_FONT, color: C.bodyText,
      align: "center", margin: 0
    });

    // Questions box
    s.addShape(pres.shapes.RECTANGLE, {
      x: 3.0, y: 4.75, w: 4.0, h: 0.62,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
      shadow: makeShadow(0.3)
    });
    s.addText("Questions ?", {
      x: 3.0, y: 4.75, w: 4.0, h: 0.62,
      fontSize: 17, fontFace: TITLE_FONT, bold: true,
      color: C.bg, align: "center", valign: "middle", margin: 0
    });

    // MiniSOC watermark bottom
    s.addText("MiniSOC · Projet de Fin d'Études", {
      x: 0, y: 5.45, w: 10, h: 0.175,
      fontSize: 8.5, fontFace: BODY_FONT, color: C.muted,
      align: "center", italic: true, margin: 0
    });
    // Bottom violet bar
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0, y: 5.55, w: 10, h: 0.075,
      fill: { color: C.accentAlt }, line: { color: C.accentAlt, width: 0 }
    });
  }

  // ── WRITE FILE ─────────────────────────────────────────────────────────
  await pres.writeFile({ fileName: "MiniSOC_Presentation.pptx" });
  console.log("✅ MiniSOC_Presentation.pptx generated successfully!");
}

build().catch(err => {
  console.error("❌ Error:", err);
  process.exit(1);
});
