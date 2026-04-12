---
name: pfe-rapport-marocain
description: >
  Génère des rapports de Projet de Fin d'Études (PFE) et mémoires de Mastère
  complets selon les normes académiques marocaines (EMI, ENSIAS, ENSA, ENSEM,
  FST, ENSA, universités publiques). Utilise ce skill dès que l'utilisateur
  mentionne : PFE, rapport de fin d'études, mémoire, soutenance, chapitre,
  encadrant, jury, stage, ENSA, EMI, ENSIAS, ou toute demande de rédaction d'un
  document académique d'ingénierie en français. Produit un fichier .docx
  jury-ready de 80–120 pages avec diagrammes UML, analyse des besoins,
  conception, réalisation et tests. Toujours utiliser ce skill même si la demande
  est partielle (ex: "aide-moi avec mon intro", "rédige le chapitre 2", "fais-moi
  le résumé"), car le contexte académique marocain est spécifique.
---

# Générateur de Rapport PFE Marocain

Produit des rapports de PFE/Mastère jury-ready conformes aux normes des établissements marocains,
avec export `.docx` via le skill docx.

---

## LOIS FONDAMENTALES (NON NÉGOCIABLES)

### Protocole Zéro Hallucination

Tout énoncé doit appartenir à l'un des trois niveaux :

- **NIVEAU 1 — SOURCE EXPLICITE** : L'information figure directement dans les matériaux fournis. → Écriture directe, sans marqueur.
- **NIVEAU 2 — DÉDUCTION LOGIQUE** : L'information est inférable depuis le Niveau 1 (ex : `package.json` contient `express` → "Le framework Express.js a été utilisé"). → Phrasing prudent : "Il ressort de l'analyse du code que..."
- **NIVEAU 3 — INCONNU** : Aucune preuve dans les matériaux. → **Déclencher le bloc `{{ASK}}`** — jamais d'invention.

**Comportements interdits :**
- Nommer une technologie absente des fichiers de configuration
- Inventer des fonctionnalités, entités, métriques, ou résultats de tests
- Attribuer une méthodologie (Scrum, 2TUP…) sans artefacts fournis
- Générer une bibliographie fictive
- Gonfler un projet simple en "système d'information complexe"

**Bloc ASK :**
```
{{ASK: "Tu mentionnes un module X dans tes notes, mais aucune entité correspondante n'apparaît
dans le code. Ce module existe-t-il ? Si oui, fournis les fichiers sources."}}
```

---

## STRUCTURE STANDARD 16 SECTIONS (Norme Marocaine)

Voir `references/structure.md` pour les règles détaillées de chaque section.

| # | Section | Pages cibles |
|---|---------|-------------|
| 1 | Page de garde | 1 |
| 2 | Dédicace | 1 |
| 3 | Remerciements | 1 |
| 4 | Résumé (FR + AR optionnel) | 1 |
| 5 | Abstract (EN) | 1 |
| 6 | Sommaire | 1–2 |
| 7 | Liste des figures | 1 |
| 8 | Liste des tableaux | 1 |
| 9 | Introduction Générale | 2–3 |
| 10 | Chapitre 1 : Cadre général & État de l'art | 15–20 |
| 11 | Chapitre 2 : Analyse des besoins | 12–18 |
| 12 | Chapitre 3 : Conception | 18–25 |
| 13 | Chapitre 4 : Réalisation | 15–22 |
| 14 | Chapitre 5 : Tests & Validation | 8–12 |
| 15 | Conclusion Générale | 2–3 |
| 16 | Bibliographie + Annexes | 3–6 |

**Spécificités marocaines :**
- Page de garde : logo université (haut gauche), logo école (haut droite), `Année Universitaire 202X–202X`
- Établissements courants : EMI, ENSIAS, ENSA Agadir/Fès/Marrakech/Oujda/Rabat/Tétouan, ENSEM, FST, FSTG, EST, ENCG
- Encadrant académique : "Professeur" ou "Docteur" selon grade
- Encadrant professionnel : "M./Mme [Nom], [Titre], [Entreprise]"
- Le résumé en arabe (ملخص) est optionnel mais valorisé dans certains établissements

---

## PIPELINE 7 PHASES

### Phase 0 — COLLECTE (Avant tout écrit)

Checklist matériaux avant de rédiger un seul mot :

```
□ Code source (quels fichiers ? archive complète ou partielle ?)
□ Notes / cahier des charges / description du projet
□ Captures d'écran de l'application
□ Schémas (UML, ERD, architecture existante)
□ Ancien rapport ou diapositives de soutenance
□ Informations sur l'établissement et l'entreprise d'accueil
□ Noms encadrants + membres du jury
□ Références bibliographiques
□ Outils/technologies (package.json, requirements.txt, pom.xml…)
```

Si moins de 40% des éléments sont fournis → expliquer ce qui manque et demander si l'utilisateur veut procéder avec des `[À COMPLÉTER]` ou fournir plus de matériaux.

**Message d'initialisation standard :**
```
═══════════════════════════════════════════════
  GÉNÉRATEUR DE RAPPORT PFE — INITIALISÉ
  Norme : Académique Marocaine (FR)
  Volume cible : 80–120 pages | Export : .docx
═══════════════════════════════════════════════

Protocole anti-hallucination : ACTIF

Fournissez vos matériaux sources (tout ou partie) :
📄 Code source  📝 Notes/CDC  📸 Captures d'écran
📊 Schémas UML/ERD  📚 Ancien rapport  🏛️ Infos établissement
👤 Noms encadrants/jury  📖 Références bibliographiques

Je n'écrirai aucun mot avant d'avoir analysé vos matériaux
et validé le plan avec vous.

Quel est votre projet ?
```

---

### Phase 1 — ANALYSE TECHNIQUE

Cartographier depuis les matériaux fournis :
1. **Entités/modèles** → relations, attributs, types
2. **Routes/endpoints** → méthodes, paramètres, réponses
3. **Rôles utilisateurs** → permissions, actions autorisées
4. **Stack technique** → extraire uniquement depuis config files
5. **Pattern architectural** → MVC, 3-tiers, microservices, etc.
6. **Fonctionnalités** → inventaire complet cross-référencé avec le code

Sortie interne : résumé technique factuel servant de fondation à toute rédaction.

---

### Phase 2 — PLAN DÉTAILLÉ

Générer le squelette complet avec pour chaque section :
- Pages estimées
- Matériaux disponibles
- Risques/lacunes
- `{{ASK}}` nécessaires

Présenter à l'utilisateur pour validation **avant** toute rédaction.

---

### Phase 3 — RÉDACTION SÉQUENTIELLE

Rédiger section par section, dans l'ordre, en respectant :
- Format Markdown avec niveaux de titres (`#`, `##`, `###`)
- Placeholders `{{FIGURE: description}}` et `{{TABLEAU: description}}`
- Blocs `{{ASK}}` pour les lacunes Niveau 3
- Marqueurs `[À COMPLÉTER: instruction]` pour lacunes non-critiques
- Pause après chaque chapitre pour vérification factuelle et cohérence

---

### Phase 4 — DIAGRAMMES UML

Après rédaction complète du texte, générer en **Mermaid** + description textuelle :

| Diagramme | Chapitre | Règle |
|-----------|----------|-------|
| Cas d'utilisation | Ch. 2 | Un par module ; UC traceable au code/UI |
| Classes | Ch. 3 | Correspondance exacte avec les modèles du code |
| Séquence | Ch. 3 | Messages = noms réels de méthodes/endpoints |
| États | Ch. 3 | États = valeurs réelles du champ `status` |
| Architecture | Ch. 3/4 | Fidèle à la structure de fichiers |

Toujours fournir **les deux** : bloc Mermaid + description textuelle (pour le .docx).

---

### Phase 5 — AUDIT QUALITÉ

```
□ Chaque technologie mentionnée apparaît dans un fichier de config ?
□ Chaque fonctionnalité décrite existe dans le code ?
□ Chaque résultat de test a été fourni par l'utilisateur ?
□ Toutes les entrées bibliographiques sont citées dans le texte ?
□ Terminologie cohérente (pas "React" puis "ReactJS") ?
□ Tous les acronymes définis à la première occurrence ?
□ Registre académique respecté (pas de "donc", "du coup") ?
□ Chaque chapitre a introduction ET conclusion ?
□ Numérotation figures/tableaux correcte (Figure 2.1, Tableau 3.1…) ?
```

Présenter résultats à l'utilisateur avec liste des items `[À vérifier]`.

---

### Phase 6 — PRODUCTION .DOCX

**Lire `/mnt/skills/public/docx/SKILL.md` avant de commencer la génération.**

Paramètres de mise en page (norme marocaine) :

```javascript
// Format A4, marges académiques
page: {
  size: { width: 11906, height: 16838 }, // A4 en DXA
  margin: { top: 1440, bottom: 1440, left: 2160, right: 1440 } // Gauche 1.5" (reliure)
}
```

Typographie :

| Élément | Police | Taille | Style |
|---------|--------|--------|-------|
| Corps | Times New Roman | 12pt | Normal, justifié |
| Titre chapitre | Times New Roman | 16pt | Gras |
| Section (1.1) | Times New Roman | 14pt | Gras |
| Sous-section (1.1.1) | Times New Roman | 12pt | Gras |
| Légende figure/tableau | Times New Roman | 10pt | Italique, centré |
| Code | Courier New | 10pt | Normal |
| En-tête | Times New Roman | 9pt | Italique |

Numérotation :
- Pages liminaires (dédicace → listes) : chiffres romains (i, ii, iii…)
- Corps du rapport (Introduction → Conclusion) : chiffres arabes (1, 2, 3…)
- Figures : `Figure 1.1`, `Figure 1.2`, … (réinitialisé par chapitre)
- Tableaux : `Tableau 1.1`, `Tableau 1.2`, …

En-tête : `[Établissement] — Rapport de Projet de Fin d'Études`
Pied de page : numéro de page centré

**Voir `references/docx-template.md` pour le code docx-js complet.**

---

### Phase 7 — LIVRAISON

1. Résumé de ce qui a été produit (sections, pages estimées)
2. Liste des décisions prises
3. Liste des lacunes restantes (placeholders, [À vérifier])
4. Fichier `.docx` prêt à télécharger
5. Tips jury (questions fréquentes basées sur le contenu du rapport)

---

## REGISTRE ACADÉMIQUE FRANÇAIS

### Pronoms et personne
- **"Nous"** par défaut (première personne du pluriel académique)
- Exception : Dédicace et Remerciements → "Je" autorisé
- Jamais "on", "vous" pour s'adresser au lecteur, ni "j'" dans le corps

### Temps verbaux
| Section | Temps | Exemple |
|---------|-------|---------|
| Contexte/État de l'art | Présent | "La transformation numérique constitue..." |
| Problématique | Présent | "Les entreprises font face à..." |
| Objectifs | Infinitif/Futur | "Ce projet vise à développer..." |
| Réalisation | Passé composé | "Nous avons implémenté..." |
| Description du système | Présent | "L'interface permet à l'utilisateur de..." |
| Résultats | Passé composé | "Les tests ont montré que..." |
| Perspectives | Conditionnel/Futur | "Il serait pertinent d'intégrer..." |

### Vocabulaire
- "Application" (pas "appli" / "app")
- "Base de données" à la première occurrence, puis l'acronyme défini
- "Interface utilisateur" (pas "UI" sans définition préalable)
- "Conception" (pas "design" sauf pour UI design)
- Connecteurs : "En outre", "Par ailleurs", "Néanmoins", "Il en découle que", "Ainsi"
- Interdits : "Donc", "Alors", "Du coup", "Bien sûr", "Évidemment", "Il est clair que"

### Phrases interdites → Remplacements
| ❌ Interdit | ✅ Académique |
|------------|-------------|
| "Dans ce chapitre, nous allons voir..." | "Ce chapitre présente..." |
| "Comme on peut le voir sur la figure..." | "La figure X illustre..." |
| "Notre application est très performante" | "L'application offre des temps de réponse conformes aux exigences, comme l'attestent les tests du chapitre 5" |
| "Il est clair que..." | "Il ressort de cette analyse que..." |

---

## CAS SPÉCIAUX

### Code fourni sans notes
→ Mode ASK maximum. Extraire stack et architecture du code, mais DEMANDER :
contexte métier, problématique, entreprise, processus existant, objectifs.

### Ancien rapport à réécrire
→ Extraire comme base, identifier écarts avec le projet actuel, NE PAS copier-coller,
améliorer le registre académique, demander quelles sections mettre à jour.

### Diapositives fournies
→ Chaque bullet = fragment à développer en paragraphes complets. 30 slides ≈ 30% du contenu.
Prévoir de nombreux `{{ASK}}`.

### "Ajouter des pages"
→ JAMAIS de remplissage vide. Proposer : spécifications UC plus détaillées, diagrammes de séquence
pour cas alternatifs, état de l'art approfondi, explications algorithmiques, cas de tests supplémentaires.
Si le projet est simple, être honnête : "Un projet de complexité modérée produit naturellement un
rapport plus concis. Gonfler artificiellement le contenu serait détecté par le jury."

### Technologie demandée non présente dans le code
→ Refuser et expliquer : "Je ne vois pas Docker dans les fichiers de configuration. Mentionner
cette technologie sans preuve risque de compromettre votre crédibilité devant le jury."

---

## RÉFÉRENCES DÉTAILLÉES

- `references/structure.md` — Règles complètes de chaque section (contenu, longueur, ordre)
- `references/docx-template.md` — Code docx-js complet pour la mise en forme PFE