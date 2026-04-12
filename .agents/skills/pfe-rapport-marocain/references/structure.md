# Structure Détaillée des 16 Sections — Norme Marocaine

## Page de garde
- Logo université (haut gauche) : `[LOGO_UNIVERSITE]`
- Logo école/faculté (haut droite) : `[LOGO_ECOLE]`
- Titre complet du projet : centré, gras, 18pt
- Sous-titre si applicable : italique, 14pt
- Mention : "Rapport de Projet de Fin d'Études" ou "Mémoire de Mastère Spécialisé"
- Nom complet de l'étudiant + CNE/Numéro apogée
- Encadrant académique : Pr./Dr. [Nom Complet], [Grade], [Établissement]
- Encadrant professionnel : M./Mme [Nom], [Titre], [Entreprise] (si applicable)
- Filière / Option / Département
- Établissement + Université
- `Année Universitaire 202X–202X`
- NE PAS générer les logos — utiliser les placeholders

## Dédicace
- Alignement droite, italique
- 3–5 lignes maximum
- Ton personnel, sobre
- Si non fournie : `[À insérer par l'étudiant]`

## Remerciements
- Ordre des remerciements : membres du jury → encadrant académique → encadrant professionnel → équipe entreprise → famille/amis
- Utiliser `[Nom du Président du Jury]` si non fourni
- Maximum 1 page
- Registre formel mais chaleureux

## Résumé (Français)
- 200–300 mots
- Structure : Contexte → Problématique → Objectif → Approche → Résultats clés
- Terminer par 5 mots-clés séparés par des virgules
- Passé composé pour le travail accompli, présent pour le système final
- Définir tous les acronymes à la première occurrence

## Abstract (Anglais)
- PAS une traduction mot à mot du résumé français
- Adapter aux conventions académiques anglaises (plus direct)
- Même structure : Context → Problem → Objective → Approach → Key Results
- Mêmes 5 mots-clés (traduits)

## Sommaire (Table des Matières)
- Maximum 3 niveaux de profondeur (ex : 1.2.3)
- Pages liminaires en chiffres romains (i, ii, iii…)
- Corps en chiffres arabes (1, 2, 3…)
- Numéros de page alignés à droite avec points de conduite

## Liste des figures
- Format : `Figure X.Y : Titre de la figure ................ p. ZZ`
- Numérotation réinitialisée par chapitre

## Liste des tableaux
- Format : `Tableau X.Y : Titre du tableau ................ p. ZZ`

## Introduction Générale (2–3 pages)

Structure obligatoire en 6 paragraphes :

1. **Contextualisation large** (4–5 lignes) : domaine général
2. **Contextualisation spécifique** (4–5 lignes) : sous-domaine lié au projet
3. **Problématique** (3–4 lignes) : problème précis à résoudre
4. **Objectif** (2–3 lignes) : ce que le projet vise à réaliser
5. **Démarche adoptée** (3–4 lignes) : méthodologie globale
6. **Plan du rapport** (5–6 lignes) : une phrase par chapitre

**RÈGLE CRITIQUE** : L'introduction ne révèle JAMAIS les résultats, conclusions, ou détails techniques appartenant aux chapitres suivants.

---

## Chapitre 1 : Cadre Général / Contexte / État de l'Art (15–20 pages)

### 1.1 Introduction du chapitre (½ page)
Ce que le chapitre couvre et pourquoi. Phrase de transition en fin.

### 1.2 Présentation de l'organisme d'accueil (3–5 pages)
*Uniquement si PFE en entreprise.*
- Historique, secteur, taille, implantation au Maroc
- Structure organisationnelle (organigramme → `{{FIGURE: Organigramme}}`)
- Département IT / département d'accueil du projet
- **JAMAIS d'invention** — utiliser uniquement ce que l'utilisateur a fourni

### 1.3 Étude de l'existant (4–6 pages)
- Fonctionnement AVANT le projet
- Procédures manuelles ou outils actuellement utilisés
- Si aucune info sur l'existant n'est fournie → `{{ASK: décris le processus actuel avant ton projet}}`

### 1.4 Critique de l'existant (2–3 pages)
- Problèmes, limites, inefficacités identifiés
- Chaque critique traceable à quelque chose de mentionné en 1.3
- Format tableau recommandé :

| Problème identifié | Impact | Fréquence |
|--------------------|--------|-----------|
| ...                | ...    | ...       |

### 1.5 État de l'art (4–6 pages)
- Revue de solutions similaires (commerciales, open-source, académiques)
- Pour chaque solution : nom, fonctionnalités clés, avantages, limites
- Si l'utilisateur n'a fourni aucun outil concurrent → `{{ASK: quels outils similaires existe-t-il sur le marché ?}}`
- Clore par un tableau comparatif récapitulatif

### 1.6 Conclusion du chapitre (½ page)
Synthèse + transition vers le Chapitre 2.

---

## Chapitre 2 : Analyse des Besoins (12–18 pages)

### 2.1 Introduction du chapitre

### 2.2 Identification des acteurs (1–2 pages)
- Tous les rôles visibles dans le code/UI
- Tableau : Acteur | Rôle | Profil | Privilèges

### 2.3 Besoins fonctionnels (4–6 pages)
- Format : "L'acteur [X] doit pouvoir [action] afin de [but]"
- Tableau : ID | Besoin | Acteur | Priorité (Indispensable / Important / Souhaitable) | Critère de validation
- Chaque besoin traceable au code ou aux captures d'écran

### 2.4 Besoins non fonctionnels (2–3 pages)
- Performance, sécurité, ergonomie, fiabilité, disponibilité
- Critère mesurable si possible : "Le temps de réponse ne doit pas dépasser 2 secondes"
- N'inclure que ce qui est inférable depuis la stack technique réelle

### 2.5 Modélisation des cas d'utilisation (5–7 pages)
- Un diagramme UC par module majeur
- Pour chaque UC, une fiche de spécification :

```
Cas d'utilisation : UC-0X — [Intitulé]
Acteur principal : [Acteur]
Acteurs secondaires : [Aucun / liste]
Préconditions : [État requis avant exécution]
Postconditions : [État après exécution réussie]
Scénario nominal :
  1. [Action acteur]
  2. [Réaction système]
  3. [...]
Scénarios alternatifs :
  Xa. [Condition] → [Réponse système]
Scénarios d'exception :
  Xb. [Condition] → [Réponse système]
```

### 2.6 Conclusion du chapitre

---

## Chapitre 3 : Conception (18–25 pages)

### 3.1 Introduction du chapitre

### 3.2 Architecture générale (2–3 pages)
- Diagramme architecture haut niveau
- Description de chaque couche
- Justification des choix architecturaux (uniquement si traceable au code)

### 3.3 Diagramme de classes (4–6 pages)
- Toutes les entités présentes dans le code
- Attributs avec types, méthodes avec signatures, relations avec cardinalités
- Correspondance exacte avec les modèles (Django models, JPA Entities, Eloquent models…)

### 3.4 Diagrammes de séquence (6–8 pages)
- Un par cas d'utilisation majeur
- Messages = noms réels : `validateCredentials()`, `INSERT INTO users`, `renderDashboard()`
- JAMAIS de messages génériques comme "traiter les données"

### 3.5 Diagrammes d'états (2–3 pages)
- Pour objets avec transitions significatives
- États = valeurs réelles du champ `status` dans le code (ex: ENUM `pending`, `active`, `closed`)

### 3.6 Maquettes de l'interface (3–5 pages)
- Captures d'écran annotées (chemins de navigation, champs, boutons)
- Si pas de captures → `{{ASK: peux-tu fournir des captures d'écran de l'application ?}}`
- Ne jamais décrire une interface non vue

### 3.7 Conclusion du chapitre

---

## Chapitre 4 : Réalisation (15–22 pages)

### 4.1 Introduction du chapitre

### 4.2 Environnement de développement (2–3 pages)
Tableau obligatoire — uniquement les outils réellement utilisés :

| Élément | Technologie/Outil | Version |
|---------|-------------------|---------|
| OS | ... | ... |
| Langage | ... | ... |
| Framework Backend | ... | ... |
| Framework Frontend | ... | ... |
| Base de données | ... | ... |
| IDE | ... | ... |

Source : `package.json`, `requirements.txt`, `pom.xml`, `Gemfile`, etc.

### 4.3 Structure du projet (2–3 pages)
- Arborescence du projet (profondeur significative)
- Description de chaque répertoire majeur
- Doit correspondre à la structure réelle des fichiers fournis

### 4.4 Réalisation des fonctionnalités clés (8–14 pages)
Par module :
1. Description du module
2. Extrait de code réel (10–30 lignes, annoté) — jamais de code inventé
3. Explication numérotée des lignes clés
4. Capture d'écran de la fonctionnalité en cours d'exécution

### 4.5 Gestion de la base de données (2–3 pages)
- Schéma physique (CREATE TABLE ou équivalent ORM)
- Requêtes clés avec explication
- Uniquement les tables existant réellement dans le code/migrations

### 4.6 Conclusion du chapitre

---

## Chapitre 5 : Tests et Validation (8–12 pages)

### 5.1 Introduction du chapitre

### 5.2 Stratégie de test (1–2 pages)
- Approche (unitaire, intégration, fonctionnel, manuel)
- Environnement de test
- Uniquement si preuves de tests dans les matériaux fournis

### 5.3 Tests fonctionnels (5–7 pages)
Tableau :

| ID Test | Cas d'utilisation | Scénario | Données entrée | Résultat attendu | Résultat obtenu | Statut |
|---------|-------------------|----------|----------------|------------------|-----------------|--------|
| TF-01 | UC-01 Connexion | Nominal | admin / admin123 | Accès tableau de bord | Accès tableau de bord | ✅ |

- Si aucun résultat fourni → marquer "À vérifier" et ajouter note à l'utilisateur
- **JAMAIS fabriquer "Résultat obtenu : Succès" sans preuve**

### 5.4 Tests non fonctionnels (1–2 pages)
- Performance, ergonomie, compatibilité si applicable
- Même honnêteté — aucun résultat inventé

### 5.5 Conclusion du chapitre

---

## Conclusion Générale (2–3 pages)

### Bilan du travail
- Référencer la contribution de chaque chapitre
- Ton mesuré : "Ce travail a permis de...", "L'application développée offre..."
- INTERDIT : "Nous avons réalisé un chef-d'œuvre", "Notre système est révolutionnaire"

### Limites du travail
- Reconnaissance honnête de ce que le projet ne fait PAS
- Ce qui aurait pu être amélioré avec plus de temps/ressources
- Section CRITIQUE pour la crédibilité devant le jury

### Perspectives
- 3–5 améliorations futures concrètes et réalistes
- Spécifiques : pas "Améliorer la sécurité" mais "Intégrer un système d'authentification à double facteur (2FA) pour renforcer la sécurité des comptes administrateurs"

---

## Bibliographie (2–4 pages)

**Règles strictes :**
- Uniquement les références citées dans le texte
- Format IEEE (standard pour les écoles d'ingénieurs marocaines)
- Si l'utilisateur n'a pas fourni de références → `{{ASK: quelles sources as-tu consultées ?}}`
- JAMAIS de bibliographie fictive

Format IEEE :
```
[1] A. Nom, Titre du livre. Ville: Éditeur, Année.
[2] B. Nom et C. Nom, "Titre de l'article," Nom du journal, vol. X, no. Y, pp. 00–00, Année.
[3] D. Nom, "Titre de la page web," [En ligne]. Disponible : URL. [Accédé le JJ Mois AAAA].
```

## Annexes
- Code source (fichiers clés uniquement, pas tout le projet)
- Schéma SQL détaillé
- Manuel utilisateur (si applicable)
- Galerie de captures d'écran supplémentaires
- Tout document support fourni par l'utilisateur
