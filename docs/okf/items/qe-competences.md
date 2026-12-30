---
type: item-type
title: Scénarios de compétences émotionnelles (QE)
status: active
version: 0.1.0
sources: [../sources/maccann-roberts-2008.md]
limits: [../limites/non-normalise.md, ../limites/traduction-non-validee.md]
updated: 2026-12-30
---
# Scénarios de compétences émotionnelles (QE)

Banque JSON versionnée (`data/items-qe.json`) comprenant 200 items originaux :
- 100 items de compréhension émotionnelle (`comprehension`) ;
- 100 items de gestion émotionnelle (`gestion`).

Chaque passage tire 10 items (5 compréhension + 5 gestion) via `src/core/passage-pool.js` afin qu'une même tâche ne soit reproposée qu'après au moins 10 passages (jusqu'à 20 passages entièrement distincts). L'ordre des options est mélangé de façon reproductible à partir de la graine de session.
