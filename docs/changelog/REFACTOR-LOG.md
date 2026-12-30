# Journal de refactorisation

| Date | Module | Raison | Impact |
|---|---|---|---|
| 2026-12-30 | Architecture initiale | Découpage strict en modules <= 200 lignes dès la conception (core, items, scoring, ui, export, utils) | Conformité immédiate à `check-size.js` et ESLint `max-lines` |
| 2026-12-30 | `src/pages/test-page.js` | Dépassement de 200 lignes (208 lignes détectées par `check-size.js`) | Extraction des gabarits intro/pause vers `src/ui/test-views.js` |
| 2026-12-30 | `src/items/qi-rotation.js` | Enrichissement du moteur 3D (rendu médian, 3 modes, asymétrie, distracteurs) | Découpage en 5 sous-modules purs dans `src/items/rotation/` (tous <= 200 lignes) |
