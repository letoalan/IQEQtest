---
type: decision
title: Architecture statique sans backend ni collecte
status: active
version: 0.1.0
limits: [../limites/non-normalise.md]
updated: 2026-12-30
---
# Décision 001 – Site statique sans backend

- **Contexte** : diffusion ouverte sur GitHub Pages, respect strict de la vie privée.
- **Décision** : aucune base de données, aucun tracker, aucun appel réseau externe. Les sessions sont stockées dans `localStorage` et exportables en JSON/CSV par l'utilisateur.
- **Conséquence** : la fidélité (alpha de Cronbach) nécessite l'import de plusieurs passations pour être calculée ; sur une passation unique, le système affiche explicitement « effectif insuffisant ».
