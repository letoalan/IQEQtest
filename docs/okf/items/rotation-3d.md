---
type: item-type
title: Rotation et symétrie 3D de cubes (rendu médian)
status: active
version: 0.2.0
sources: [../sources/condon-revelle-2014.md]
limits: [../limites/rendu-graphique.md, ../limites/non-normalise.md]
decisions: [../decisions/voie-mediane.md]
updated: 2026-12-30
---
# Rotation et symétrie 3D de cubes

Module principal : `src/items/qi-rotation.js`, découpé en sous-modules purs dans `src/items/rotation/` (`geometry.js`, `project.js`, `render-modes.js`, `paint.js`, `distractors.js`).

## Génération et distracteurs
- **Figure de base** : chaîne de 8 à 10 cubes comportant 3 coudes, vérifiée asymétrique par code (aucun plan de symétrie propre).
- **Tâche `symmetry-horizontal`** : la bonne réponse est la réflexion par un plan horizontal (`z → −z`) conservant les coordonnées `x–y`.
- **Distracteurs** (toujours distincts, jamais de miroir gauche-droite) :
  1. rotation de 180° autour de l'axe vertical ;
  2. bonne réponse avec un seul cube déplacé d'une case (piège de détail) ;
  3. figure inchangée.

## Rendu et accessibilité
- Voir [Décision – Voie médiane](../decisions/voie-mediane.md) et [Limite – Rendu graphique](../limites/rendu-graphique.md).
- Trois modes (`standard`, `median`, `hc`) à luminances relatives identiques, contrastes vérifiés (≥ 1,8:1 entre faces adjacentes, ≥ 3:1 contre le fond) et invariance vérifiée après conversion en niveaux de gris.
