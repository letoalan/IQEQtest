# Plan d'implémentation – Tests de QI et de QE (site statique, GitHub Pages)

Version 1.1 (plan complet, charte graphique intégrée) – 30 décembre 2026 – Modèle économique retenu : gratuit + don.

## 1. Cadrage

- **Objectif** : diffuser la connaissance sur la mesure de l'intelligence cognitive et émotionnelle, avec une démarche rigoureuse et ludique.
- **Public** : tout public, outil généraliste, francophone.
- **Statut des résultats** : indicatif et documenté. Aucune valeur diagnostique, faute d'étalonnage. La landing l'explique.
- **Durée** : 20 minutes par test.
- **Données** : aucune collecte. Tout reste dans le navigateur. Export JSON/CSV à l'initiative de l'utilisateur.
- **Contraintes techniques** : JS en modules ES, ESLint, modules de 200 lignes maximum, GitHub Pages, sans backend.

## 2. Décisions de conception

| Sujet | Décision |
|---|---|
| QI – items | Génération originale par règles (matrices SVG, suites, verbal, rotation). Pas de reprise des items ICAR (licence académique). ICAR sert de référence méthodologique. |
| QE – modèle | Modèle de compétences (capacité) : compréhension (type STEU-B, 19 items) et gestion (type STEM-B, 18 items). |
| QE – licence | Licence « libre avec attribution » à confirmer par écrit auprès des auteurs avant tout usage commercial. |
| QE – langue | Traduction française non validée : limite affichée sur la landing et dans les résultats. |
| Scoring | Score brut, % de réussite, profil par domaine, fidélité (alpha) et écart-type de mesure. Pas de QI standardisé. |
| Charte graphique | Trois thèmes commutables : Nuit (sombre), Aube (clair), Néon (coloré). Détails en section 12. |
| Documentation | Bundle OKF (Markdown + YAML) dans `docs/okf`, version fixée dans `okf.version`. |

## 3. Arborescence

```
/
├─ index.html              landing
├─ methode.html            logique d'évaluation et limites
├─ test-qi.html
├─ test-qe.html
├─ resultats.html
├─ src/
│  ├─ core/       runner.js, timer.js, storage.js, router.js
│  ├─ items/      qi-matrices.js, qi-series.js, qi-verbal.js, qi-rotation.js, qe-bank.js
│  ├─ scoring/    raw.js, reliability.js, profile.js
│  ├─ ui/         theme.css, theme.js, question.js, progress.js, results-chart.js, a11y.js
│  ├─ export/     json.js, csv.js, import.js
│  └─ utils/      rng.js, svg.js, i18n.js
├─ assets/fonts/  polices WOFF2 auto-hébergées
├─ data/          items-qe.json, params-qi.json, schema/*.json
├─ docs/
│  ├─ okf/        concepts, items, limites, sources, decisions
│  ├─ wiki/
│  ├─ journal-prompts/   AAAA-MM-JJ-sujet.md
│  └─ changelog/  CHANGELOG.md, REFACTOR-LOG.md
├─ tests/
├─ scripts/       check-size.js, check-okf.js, log-entry.js
├─ .github/workflows/ci.yml
├─ eslint.config.js, package.json, okf.version
```

Règle : un module = une responsabilité, 200 lignes maximum. Au-delà, on découpe et on consigne la refactorisation.

## 4. Phases et calendrier

### Phase 0 – Socle (1 j)
- Dépôt, package.json, ESLint (`max-lines: 200`), Prettier, Vitest, husky.
- Conventional Commits et script `npm run log`.
- Bundle OKF initial et gabarits de fiches.
- Workflow CI et déploiement Pages.
- **Livrable** : « hello world » déployé, CI verte.

### Phase 1 – Documentation scientifique (1,5 j)
- Fiches OKF : construits (g, raisonnement fluide, compréhension et gestion des émotions), limites, sources.
- Rédaction des textes de la landing et de `methode.html`.
- Registre des licences et attributions (STEU/STEM, Condon & Revelle pour la méthode).
- **Livrable** : bundle OKF validé par `check-okf.js`.

### Phase 2 – Landing et méthode (1 j)
- Sections : accroche, deux entrées (QI, QE), ce que mesurent les tests, logique d'évaluation, limites, confidentialité, sources, don.
- Limites obligatoires : pas d'étalonnage, non clinique, traduction non validée, passation non supervisée, biais culturels, résultat = fourchette.
- Sélecteur de thème dans l'en-tête, thème par défaut selon `prefers-color-scheme`.
- **Livrable** : pages statiques accessibles.

### Phase 3 – Moteur de test (3 j)
- `runner.js` : machine à états (intro, question, pause, fin).
- Minuteur, sauvegarde automatique et reprise dans `localStorage`.
- Générateurs QI avec graine fixe (reproductibilité) :
  - matrices : règles de transformation (rotation, progression, XOR) rendues en SVG ;
  - suites : arithmétiques, géométriques, alternées, littérales ;
  - verbal : analogies et déductions ;
  - rotation : figures composées de cubes.
- Banque QE en JSON (schéma versionné), ordre des options aléatoire.
- Format cible : QI environ 24 items à 50 s ; QE environ 37 items.
- **Livrable** : deux tests jouables de bout en bout.

### Phase 4 – Scoring, résultats, exports (2 j)
- Score brut, % de réussite, profil par domaine.
- Alpha de Cronbach calculé sur les réponses de la session (avec avertissement si l'effectif est trop faible), puis SEM et fourchette.
- Graphique radar ou barres en SVG.
- Export JSON (schéma versionné), CSV, import pour comparer des passations.
- **Livrable** : page de résultats et exports validés par schéma.

### Phase 5 – Ergonomie et accessibilité (1,5 j)
- Mobile first, WCAG AA, clavier, `prefers-reduced-motion`.
- Mode sans chrono, taille de police réglable, consignes en langage simple.
- Ton ludique (progression, micro-animations) et résultats sobres.
- `theme.js` (moins de 200 lignes) : choix du thème, persistance, `prefers-color-scheme`. Jetons dans `src/ui/theme.css`.
- **Livrable** : audit Lighthouse et axe sans erreur bloquante.

### Phase 6 – Qualité et publication (2 j)
- Tests unitaires : scoring, générateurs, import/export.
- Test de non-régression des graines.
- Tests d'utilisabilité avec 5 à 10 personnes. Les données servent à une première analyse d'items (difficulté, discrimination), sans valeur de norme.
- Tests automatiques des contrastes (axe) sur les trois thèmes et captures de non-régression visuelle.
- Relecture éthique, mentions légales, politique de confidentialité.
- **Livrable** : version 1.0.0, tag et changelog.

**Total estimé** : environ 12 jours de travail.

## 5. Gabarit de fiche OKF

```markdown
---
type: item-type
title: Matrices à règles
status: draft
version: 0.1.0
sources: [../sources/condon-revelle-2014.md]
limits: [../limites/non-normalise.md]
updated: 2026-12-30
---
# Matrices à règles
Description du générateur, des règles, des paramètres de difficulté et des tests associés.
```

## 6. Schéma JSON des résultats (v1)

```json
{
  "schemaVersion": "1.0.0",
  "test": "qi",
  "startedAt": "2026-12-30T11:00:00Z",
  "durationSec": 1180,
  "seed": 482913,
  "responses": [
    { "itemId": "mat-014", "family": "matrices", "answer": 3, "correct": true, "rtMs": 41200 }
  ],
  "scores": {
    "raw": 15,
    "max": 24,
    "percent": 62.5,
    "byDomain": { "matrices": 5, "series": 4, "verbal": 3, "rotation": 3 }
  },
  "reliability": { "alpha": null, "sem": null, "note": "effectif insuffisant" },
  "disclaimer": "Indicatif, non normé, non diagnostique."
}
```

## 7. Configuration ESLint (extrait)

```js
export default [{
  rules: {
    'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
    'max-lines-per-function': ['warn', 40],
    'no-unused-vars': 'error',
    complexity: ['warn', 10]
  }
}];
```

## 8. Workflow CI (principe)

1. `npm ci`
2. `npm run lint`
3. `node scripts/check-size.js` (modules ≤ 200 lignes)
4. `node scripts/check-okf.js` (YAML, liens, version)
5. `npm test`
6. Déploiement sur GitHub Pages depuis `main`

## 9. Journalisation

- **Journal des prompts** : un fichier par session, avec date, objectif, prompt, sortie retenue, décision.
- **Changelog** : format Keep a Changelog, alimenté par `npm run log`.
- **Journal de refactorisation** : date, module, raison (dépassement de taille, duplication), impact.

## 10. Risques et parades

| Risque | Parade |
|---|---|
| Validité psychométrique faible | Libellé « indicatif », fourchettes, limites visibles |
| Licence STEU/STEM | Confirmation écrite des auteurs avant monétisation |
| Traduction non validée | Mention explicite, versionnage de la traduction |
| Items QI mal calibrés | Graines fixes, analyse d'items après tests d'usage |
| Dérive de la spécification OKF | Version fixée, journal de migration |
| Surinterprétation par le public | Message d'interprétation prudent, renvoi vers un psychologue |

## 11. Monétisation

- **Phase actuelle** : don (GitHub Sponsors ou Ko-fi), aucun paiement sur le site.
- **Ensuite** : kit éducatif pour enseignants, après vérification de licence.

## 12. Charte graphique


Direction : futuriste, sobre dans les résultats, ludique dans la progression. Trois thèmes au choix, commutables par l'utilisateur et mémorisés dans `localStorage` (par défaut : `prefers-color-scheme`).

### 12.1. Principes
- Style « interface de laboratoire du futur » : grille fine, lueurs (glow) discrètes, angles légèrement coupés, données mises en avant.
- Couleur = information : cyan pour le QI (raisonnement), violet pour le QE (émotions), ambre/vert pour les états (progression, réussite). Jamais la couleur seule : toujours icône ou texte.
- Résultats : fond calme, pas d'effet lumineux, pas de formulation spectaculaire.
- Respect de `prefers-reduced-motion` : animations désactivées.

### 12.2. Thèmes

| Jeton | Sombre (« Nuit ») | Clair (« Aube ») | Coloré (« Néon ») |
|---|---|---|---|
| --bg | #0B1020 | #F5F8FF | #2A0A5E |
| --surface | #141B33 | #FFFFFF | #3A1280 |
| --text | #E6EDF7 | #101828 | #FFFFFF |
| --muted | #9AA8C7 | #475569 | #CDBBFF |
| --accent (QI) | #4DE3FF | #0050C8 | #FFD84D |
| --accent2 (QE) | #B388FF | #6A2FD6 | #5CFFB0 |
| --ok | #5CFFB0 | #0B7A4B | #5CFFB0 |
| --warn | #FFD84D | #8A5A00 | #FFD84D |
| --danger | #FF6B8A | #B3123F | #FF9AB3 |
| --on-accent | #04121A | #FFFFFF | #2A0A5E |

### 12.3. Contrastes vérifiés (WCAG, ratio calculé)
Seuil AA : 4,5 pour le texte courant, 3 pour le grand texte et les composants.

| Paire | Ratio |
|---|---|
| sombre txt/bg | 16.1 |
| sombre accent/bg | 12.4 |
| sombre accent2/bg | 7.1 |
| sombre muted/bg | 7.9 |
| clair txt/bg | 16.7 |
| clair accent/bg | 6.6 |
| clair accent2/bg | 6.6 |
| clair muted/bg | 7.1 |
| color txt/bg | 16.1 |
| color accent/bg | 11.6 |
| color accent2/bg | 12.6 |
| color muted/bg | 9.3 |
| sombre btn txt/accent | 12.4 |
| clair btn txt/accent | 7.0 |
| color btn txt/accent | 11.6 |

### 12.4. Typographie
- Titres : « Space Grotesk » ou « Orbitron » (titres courts uniquement). Texte : « Inter ». Données et chronomètre : « JetBrains Mono ».
- Polices auto-hébergées (`/assets/fonts`, WOFF2) : pas de requête externe, cohérent avec « aucune collecte ».
- Échelle : 14 / 16 / 20 / 28 / 40 px, interligne 1,5 pour le texte. Taille de base réglable par l'utilisateur.

### 12.5. Composants
- **Cartes** : rayon 12 px, bordure 1 px `--accent` à 30 % d'opacité, coin supérieur droit coupé (`clip-path`).
- **Boutons** : pleins (`--accent` + `--on-accent`) ou fantômes. Focus visible : anneau 3 px décalé de 2 px.
- **Barre de progression** : segmentée, un segment par item, remplie avec dégradé `--accent` vers `--accent2`.
- **Chronomètre** : police mono, discret, masquable (mode sans chrono).
- **Graphiques** : radar ou barres en SVG, mêmes jetons, étiquettes textuelles, motifs (hachures) en plus de la couleur.
- **Items QI (SVG)** : tracés `currentColor`, épaisseur 2 px, formes distinguables sans couleur.

### 12.6. Jetons CSS (`src/ui/theme.css`)
```css
:root, [data-theme="nuit"] {
  --bg:#0B1020; --surface:#141B33; --text:#E6EDF7; --muted:#9AA8C7;
  --accent:#4DE3FF; --accent2:#B388FF; --ok:#5CFFB0; --warn:#FFD84D;
  --danger:#FF6B8A; --on-accent:#04121A;
  --radius:12px; --glow:0 0 16px color-mix(in srgb, var(--accent) 35%, transparent);
}
[data-theme="aube"] {
  --bg:#F5F8FF; --surface:#FFFFFF; --text:#101828; --muted:#475569;
  --accent:#0050C8; --accent2:#6A2FD6; --ok:#0B7A4B; --warn:#8A5A00;
  --danger:#B3123F; --on-accent:#FFFFFF; --glow:none;
}
[data-theme="neon"] {
  --bg:#2A0A5E; --surface:#3A1280; --text:#FFFFFF; --muted:#CDBBFF;
  --accent:#FFD84D; --accent2:#5CFFB0; --ok:#5CFFB0; --warn:#FFD84D;
  --danger:#FF9AB3; --on-accent:#2A0A5E;
}
@media (prefers-color-scheme: light) { :root:not([data-theme]) { color-scheme: light; } }
@media (prefers-reduced-motion: reduce) { * { animation:none !important; transition:none !important; } }
body { background:var(--bg); color:var(--text); font:16px/1.5 Inter, system-ui, sans-serif; }
```

### 12.7. Intégration au plan
- **Phase 2** : la landing utilise le thème par défaut et le sélecteur de thème dans l'en-tête.
- **Phase 5** : `theme.js` (moins de 200 lignes) gère le choix, la persistance et `prefers-color-scheme`.
- **Phase 6** : tests automatiques des contrastes (axe) sur les trois thèmes, captures de non-régression visuelle.
- **Documentation** : fiche OKF `docs/okf/design/charte-graphique.md`, entrée au changelog.
