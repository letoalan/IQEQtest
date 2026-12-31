# Changelog

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

## [Unreleased]

### Changed (2026-12-30)
- Ajout du 4e thème pastel cyberpunk **Sw80** (`data-theme="sw80"`) dans `theme.css`, `theme.js`, les 5 pages HTML, les 9 dictionnaires i18n et les tests de contraste WCAG AA.
- Localisation complète de l'application en 9 langues (`fr`, `en`, `es`, `de`, `it`, `ar` avec `dir="rtl"`, `ru`, `zh`, `ja`) via `data/i18n/*.json`, `src/utils/i18n.js` et `src/ui/lang.js`, avec sélecteur de langue sur toutes les pages et re-rendu en direct.
- Multiplication par 4 des questions dans 6 banques JSON dédiées par type (`data/banks/qi-{verbal,series,matrices,rotation}.json` = 1 280 tâches QI ; `data/banks/qe-{comprehension,gestion}.json` = 184 items QE v2), pilotées par `data/banks/manifest.json` et `src/items/bank-loader.js` pour des parcours aléatoires extensibles.
- Implémentation complète de `qe-implementation.md` (QE v2 SJT à crédit partiel 0/1/2) : `src/items/qe/{bank,shuffle,pairing}.js`, `src/scoring/qe-{credit,profile,gap,flags}.js`, 46 items candidats `data/qe/items-v2.json`, schéma `data/qe/schema/item-v2.json`, modèle de panel, contrôles CI bloquants `scripts/check-items.js` et `scripts/simulate-cheaters.js`, et fiches OKF `docs/okf/qe/`.
- Doublement des deux banques d'items : QI porté à 320 tâches (80/domaine : `bank-a..d.js`, `qi-series`, `qi-matrices`, `qi-rotation`) et QE porté à 200 scénarios (100 compréhension + 100 gestion), offrant 20 passages entièrement distincts tout en conservant le délai minimal de 10 passages.
- Alignement des exercices et modalités QI sur l'ICAR-16 (4×4 = 16 items, ordre VR → LN → MR → R3D, 6 choix A–F, temps libre par défaut, navigation arrière et option « Je ne sais pas ») avec banque de 160 tâches (40/domaine).
- Extension de la banque QE à 100 scénarios (50 compréhension, 50 gestion) tirés par lots de 10.
- Ajout de `src/core/passage-pool.js` garantissant qu'une même tâche QI ou QE n'est pas reproposée avant 10 passages.
- Refonte complète du générateur 3D `src/items/qi-rotation.js` et découpage en sous-modules purs (`geometry.js`, `project.js`, `render-modes.js`, `paint.js`, `distractors.js`) avec rendu « médian », modes `standard`/`median`/`hc`, vérification d'asymétrie et tâches de symétrie horizontale.
- Ajout des fiches OKF `rotation-3d.md`, `rendu-graphique.md` et `voie-mediane.md` ainsi que la suite Vitest `tests/qi-rotation.test.js`.

## [1.0.0] - 2026-12-30
### Added
- Socle technique : ESLint (max 200 lignes), Prettier, Vitest, scripts `check-size`, `check-okf`, `log-entry`, workflow CI GitHub Pages.
- Bundle documentaire OKF (`docs/okf`) : concepts, items, limites, sources, décisions, charte graphique.
- Charte graphique en 3 thèmes (Nuit, Aube, Néon) avec persistance et accessibilité WCAG AA.
- Pages statiques : accueil (`index.html`), méthode (`methode.html`), tests QI et QE, résultats.
- Moteur de passation (`runner.js`, `timer.js`, `storage.js`), générateurs QI déterministes (24 items) et banque QE francophone (37 items).
- Scoring brut, profil par domaine, alpha de Cronbach et SEM multi-sessions, graphiques SVG avec hachures, export JSON/CSV et import comparatif.
