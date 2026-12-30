---
type: item-type
title: Format SJT à crédit partiel (QE v2)
status: active
version: 0.2.0
limits: [./limites.md]
updated: 2026-12-30
---
# Format SJT à crédit partiel

Chaque item v2 (`data/qe/items-v2.json`, schéma `data/qe/schema/item-v2.json`) suit un format de test de jugement situationnel (SJT) :

- **Crédit partiel (0 / 1 / 2)** : `2` = très efficace, `1` = acceptable, `0` = inefficace. Le score correspond au pourcentage du crédit maximal (`somme / (2 × N)`).
- **Dilemmes (≥ 40 %)** : plusieurs options plausibles à niveau ≥ 1, chacune associant un coût et un bénéfice.
- **Appariement `devrait` / `feriez`** : un sous-ensemble d'items appariés permet d'afficher un écart exploratoire entre norme perçue et tendance comportementale déclarée.
- **Contrôles CI bloquants** : `scripts/check-items.js` et `scripts/simulate-cheaters.js` vérifient l'absence d'indice de longueur, de biais de position (10 000 graines), de mots absolus et de doublons de formulation.
